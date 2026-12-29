'use strict';

/**
 * Day-2 Operations & Compliance MCP Tool Handlers (Phase 4 Wave 2 extraction
 * from alloflow-remediation-mcp-stdio.cjs).
 *
 * Encapsulates the 17 opt-in Day-2 and Compliance tool handlers behind a pure
 * dependency-injected factory so each handler can be unit-tested independently
 * of the stdio/HTTP transport loop.
 */

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const EpubValidation = require('./remediation_epub_validation.cjs');
const MessyPdfAutoRescue = require('./messy_pdf_auto_rescue.cjs');
const OcrRoutingPolicy = require('./ocr_routing_policy.cjs');
const Day2IntakeQueue = require('./day2_intake_queue.cjs');
const ReviewWorkbenchBuilder = require('./review_workbench_builder.cjs');
const ReviewHotspotAnalyzer = require('./review_hotspot_analyzer.cjs');
const DecisionModelAdapter = require('./decision_model_adapter.cjs');
const CmsAdapters = require('./cms_adapters.cjs');
const FillableForm = require('./remediation_fillable_form.cjs');
const SitePdfMonitor = require('./site_pdf_monitor.cjs');
const VisualFidelity = require('./remediation_visual_fidelity.cjs');
const ComplianceEvidenceBinder = require('./compliance_evidence_binder.cjs');
const OcrTessdataManager = require('./ocr_tessdata_manager.cjs');

const DAY2_TOOL_HANDLER_NAMES = Object.freeze([
  'day2_inspect_pdf_heuristics',
  'day2_plan_ocr_route',
  'day2_intake_queue',
  'day2_build_review_workbench',
  'day2_plan_cms_sync',
  'day2_check_runtime_prerequisites',
  'day2_auto_rescue_messy_pdf',
  'day2_run_local_ocr',
  'day2_run_remediation',
  'day2_analyze_review_hotspots',
  'day2_generate_speech_walkthrough',
  'day2_evaluate_decision_rubric',
  'create_accessible_form',
  'day2_monitor_site_pdfs',
  'day2_evaluate_visual_fidelity',
  'day2_build_title_ii_evidence_binder',
  'day2_list_ocr_language_packs',
]);

function createDay2ToolHandlers(deps) {
  const {
    Driver,
    assertAllowedKeys,
    invalidParams,
    enforceAllowedRoot,
    atomicWriteBytes,
    authorizedReadBoundedFileSync,
    readBoundedJsonFileSync,
    serverDir = __dirname,
  } = deps;

  return {
    async day2_inspect_pdf_heuristics(args) {
      assertAllowedKeys(args, ['text', 'has_images', 'has_fonts', 'page_count', 'preview_repair'], 'arguments');
      if (typeof args.text !== 'string') throw invalidParams('arguments.text must be a string');
      if (args.text.length > 500000) throw invalidParams('arguments.text exceeds 500,000 characters');
      const result = Driver.analyzeMessyPdfHeuristics({
        text: args.text,
        hasImages: args.has_images === true,
        hasFonts: args.has_fonts !== false,
        pageCount: args.page_count,
        previewRepair: args.preview_repair === true,
      });
      return Object.assign({}, result, { advisoryOnly: true, complianceClaim: false });
    },

    async day2_plan_ocr_route(args) {
      assertAllowedKeys(args, ['doc_signals', 'allow_external_vision', 'contains_student_records', 'opt_in_zero_retention_vision'], 'arguments');
      if (!args.doc_signals || typeof args.doc_signals !== 'object' || Array.isArray(args.doc_signals)) {
        throw invalidParams('arguments.doc_signals must be an object');
      }
      const containsStudentRecords = Boolean(args.contains_student_records || args.doc_signals.containsStudentRecords);
      const plan = Driver.planDocumentOcrRoute(args.doc_signals, {
        allowExternalVision: args.allow_external_vision === true,
        containsStudentRecords,
        optInZeroRetentionVision: args.opt_in_zero_retention_vision === true,
      });
      return Object.assign({}, plan, { advisoryOnly: true, complianceClaim: false });
    },

    async day2_intake_queue(args) {
      assertAllowedKeys(args, ['action', 'root_dir', 'dry_run', 'id', 'stage', 'decision', 'reviewer', 'role', 'notes'], 'arguments');
      if (typeof args.root_dir !== 'string' || !args.root_dir.trim()) throw invalidParams('arguments.root_dir is required');
      const rootDir = enforceAllowedRoot(path.resolve(args.root_dir), 'arguments.root_dir');
      const action = String(args.action || '');
      if (action === 'init') {
        const res = Day2IntakeQueue.initWorkspace(rootDir);
        return { ok: true, action, rootDir: res.rootDir, counts: res.counts, disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER };
      }
      if (action === 'ingest') {
        const res = await Day2IntakeQueue.scanAndIngest(rootDir, { dryRun: args.dry_run === true });
        return { ok: true, action, rootDir: res.rootDir, dryRun: res.dryRun, ingestedCount: res.ingested.length, duplicateCount: res.duplicates.length, rejectedCount: res.rejected.length, counts: res.counts, disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER };
      }
      if (action === 'stale_check') {
        const res = Day2IntakeQueue.detectAndInvalidateStaleArtifacts(rootDir, args.id || null);
        return Object.assign({ ok: true, action, rootDir, disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER }, res);
      }
      if (action === 'decide') {
        try {
          const res = Day2IntakeQueue.recordReviewDecision(rootDir, {
            id: args.id,
            stage: args.stage,
            decision: args.decision,
            reviewer: args.reviewer,
            role: args.role,
            notes: args.notes,
          });
          return { ok: true, action, rootDir: res.rootDir, id: res.item.id, qualityGate: res.item.qualityGate, stage: args.stage || 'reviewer', decisionRecordPath: res.decisionRecordPath, counts: res.counts, disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER };
        } catch (e) {
          throw invalidParams((e && e.message) || String(e));
        }
      }
      if (action === 'verify_log') {
        const res = Day2IntakeQueue.verifyAuditLogChain(rootDir);
        return Object.assign({ ok: Boolean(res.valid), action, rootDir, disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER }, res);
      }
      if (action === 'render') {
        const state = Day2IntakeQueue.loadState(rootDir);
        Day2IntakeQueue.writeQueueArtifacts(rootDir, state);
        return { ok: true, action, rootDir, totalItems: state.items.length, disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER };
      }
      if (action === 'status') {
        const state = Day2IntakeQueue.loadState(rootDir);
        return { ok: true, action, rootDir, updatedAt: state.updatedAt, totalItems: state.items.length, connectorBoundary: Day2IntakeQueue.CONNECTOR_BOUNDARY, disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER };
      }
      throw invalidParams('Unknown day2_intake_queue action: ' + action);
    },

    async day2_build_review_workbench(args) {
      assertAllowedKeys(args, ['root_dir', 'output_path', 'title', 'subtitle'], 'arguments');
      if (typeof args.root_dir !== 'string' || !args.root_dir.trim()) throw invalidParams('arguments.root_dir is required');
      const rootDir = enforceAllowedRoot(path.resolve(args.root_dir), 'arguments.root_dir');
      const outputPath = enforceAllowedRoot(
        path.resolve(args.output_path ? String(args.output_path) : path.join(rootDir, 'WORKBENCH.html')),
        'arguments.output_path'
      );
      if (!/\.html?$/i.test(outputPath)) throw invalidParams('arguments.output_path must end in .html or .htm');
      const state = Day2IntakeQueue.loadState(rootDir);
      const html = ReviewWorkbenchBuilder.buildReviewWorkbenchHtml(state, {
        title: args.title,
        subtitle: args.subtitle,
      });
      const bytes = Buffer.from(html, 'utf8');
      atomicWriteBytes(outputPath, bytes, 0o600, true);
      return {
        ok: true,
        outputPath,
        bytes: bytes.length,
        itemCount: Array.isArray(state.items) ? state.items.length : 0,
        csp: ReviewWorkbenchBuilder.WORKBENCH_CSP,
        complianceClaim: false,
        disclaimer: ReviewWorkbenchBuilder.ADVISORY_DISCLAIMER,
      };
    },

    async day2_plan_cms_sync(args) {
      assertAllowedKeys(args, ['adapter', 'options', 'apply'], 'arguments');
      const rawOpts = args.options && typeof args.options === 'object' && !Array.isArray(args.options) ? args.options : {};
      if (args.apply === true || rawOpts.apply === true) {
        throw invalidParams('Live CMS apply is disabled fail-closed in this offline MCP tool; use dry-run plan output instead.');
      }
      const adapter = String(args.adapter || '');
      // Always override env: {} so MCP callers cannot probe host process.env CMS credentials.
      const opts = Object.assign({}, rawOpts, { apply: false, env: {} });
      try {
        let plan;
        if (adapter === 'finalsite') plan = CmsAdapters.planFinalsiteSync(opts);
        else if (adapter === 'wordpress') plan = CmsAdapters.planWordPressSync(opts);
        else if (adapter === 'static_hub') plan = CmsAdapters.planStaticHubDeploy(opts);
        else if (adapter === 'drive_plan') plan = CmsAdapters.normalizeDriveIntakeItem(opts.url || '', opts);
        else throw new Error('Unsupported adapter: ' + adapter);
        return {
          ok: true,
          adapter,
          liveRequestSent: false,
          complianceClaim: false,
          plan,
          disclaimer: CmsAdapters.ADVISORY_DISCLAIMER,
        };
      } catch (e) {
        throw invalidParams((e && e.message) || String(e));
      }
    },

    async day2_check_runtime_prerequisites(args, ctx) {
      assertAllowedKeys(args || {}, [], 'arguments');
      const probeCmd = (bin, cmdArgs) => {
        try {
          const res = spawnSync(bin, cmdArgs, { encoding: 'utf8', timeout: 8000, windowsHide: true, shell: false });
          if (res.error) return { available: false, error: String(res.error.code || res.error.message || 'spawn_error') };
          const text = (String(res.stdout || '') + '\n' + String(res.stderr || '')).trim();
          return { available: res.status === 0, exitCode: res.status, firstLine: (text.split(/\r?\n/)[0] || '').slice(0, 160) };
        } catch (e) {
          return { available: false, error: String((e && e.message) || e).slice(0, 160) };
        }
      };
      const javaRt = typeof EpubValidation.javaRuntimeAsync === 'function'
        ? await EpubValidation.javaRuntimeAsync(process.env.ALLOFLOW_MCP_JAVA_BIN || null, { signal: ctx && ctx.signal, timeoutMs: 8000 })
        : EpubValidation.javaRuntime(process.env.ALLOFLOW_MCP_JAVA_BIN || null, { timeoutMs: 8000 });
      const javaProbe = {
        available: Boolean(javaRt && javaRt.present),
        ...(javaRt && javaRt.version ? { version: javaRt.version } : {}),
        ...(javaRt && javaRt.present ? { binary: path.basename(String(javaRt.java || 'java')) } : {}),
        ...(!(javaRt && javaRt.present) ? { error: (javaRt && javaRt.error) || 'java_not_found' } : {}),
      };
      const tesseract = OcrRoutingPolicy.detectTesseractRuntime();
      let python = { available: false, pdfplumber: false, pypdfium2: false, error: 'not_found' };
      const pyCheck = 'import json,sys\nout={"version":sys.version.split()[0]}\nfor m in ("pdfplumber","pypdfium2"):\n try:\n  __import__(m)\n  out[m]=True\n except Exception:\n  out[m]=False\nprint(json.dumps(out))';
      for (const pyBin of ['python', 'python3']) {
        try {
          const r = spawnSync(pyBin, ['-c', pyCheck], { encoding: 'utf8', timeout: 8000, windowsHide: true, shell: false });
          if (!r.error && r.status === 0) {
            const parsed = JSON.parse(String(r.stdout || '{}').trim() || '{}', function (k, v) { return (k === '__proto__' || k === 'constructor' || k === 'prototype') ? undefined : v; });
            python = { available: true, binary: pyBin, version: parsed.version || null, pdfplumber: Boolean(parsed.pdfplumber), pypdfium2: Boolean(parsed.pypdfium2) };
            break;
          }
        } catch (_) {}
      }
      let playwrightInstalled = false;
      let chromiumInfo = null;
      for (const pwMod of ['playwright-core', 'playwright']) {
        try { require.resolve(pwMod); playwrightInstalled = true; break; } catch (_) {}
      }
      if (!playwrightInstalled) {
        playwrightInstalled = fs.existsSync(path.join(serverDir, 'runtime', 'node_modules', 'playwright-core'))
          || fs.existsSync(path.join(serverDir, 'runtime', 'node_modules', 'playwright'))
          || fs.existsSync(path.join(serverDir, '..', 'node_modules', 'playwright-core'))
          || fs.existsSync(path.join(serverDir, '..', 'node_modules', 'playwright'));
      }
      try {
        if (typeof Driver.resolveChromium === 'function') {
          const c = Driver.resolveChromium();
          if (c && c.chromium) playwrightInstalled = true;
          chromiumInfo = c && typeof c === 'object'
            ? { found: Boolean(c.installed), installed: Boolean(c.installed), executablePath: c.executablePath ? path.basename(c.executablePath) : null }
            : null;
        }
      } catch (_) {}
      const verapdfCandidates = [
        Driver.ASSETS_ROOT && path.join(Driver.ASSETS_ROOT, 'verapdf', 'verapdf-cli.jar'),
        path.resolve(serverDir, '..', 'assets', 'verapdf', 'verapdf-cli.jar'),
        path.resolve(serverDir, '..', '..', 'verapdf', 'verapdf-cli.jar'),
      ].filter(Boolean);
      const verapdfJarExists = verapdfCandidates.some((p) => fs.existsSync(p));
      const verapdfCli = verapdfJarExists ? { available: javaProbe.available, source: 'bundled_jar' } : probeCmd('verapdf', ['--version']);
      const bundledEpubDir = path.join(serverDir, 'vendor', 'epubcheck');
      const bundledEpubJar = fs.existsSync(path.join(bundledEpubDir, 'epubcheck.jar'));
      const epubcheck = bundledEpubJar ? { available: javaProbe.available, source: 'bundled_jar' } : probeCmd('epubcheck', ['--version']);
      return {
        ok: true,
        checkedAt: new Date().toISOString(),
        prerequisites: {
          node: { available: true, version: process.version },
          java: javaProbe,
          playwrightChromium: { playwrightInstalled, chromium: chromiumInfo },
          tesseract,
          python,
          verapdf: verapdfCli,
          epubcheck,
        },
        advisoryOnly: true,
        complianceClaim: false,
      };
    },

    async day2_auto_rescue_messy_pdf(args) {
      assertAllowedKeys(args, ['html_path', 'pdf_path', 'output_html_path', 'enable_table_rescue', 'enable_de_kerning', 'force_table_rescue', 'expects_tables'], 'arguments');
      if (typeof args.html_path !== 'string' || !args.html_path.trim()) throw invalidParams('arguments.html_path is required');
      const inputHtmlPath = enforceAllowedRoot(path.resolve(args.html_path), 'arguments.html_path');
      if (!/\.html?$/i.test(inputHtmlPath)) throw invalidParams('arguments.html_path must end in .html or .htm');
      if (!fs.existsSync(inputHtmlPath)) throw invalidParams('arguments.html_path does not exist');
      let pdfPath = null;
      if (args.pdf_path !== undefined && args.pdf_path !== null && String(args.pdf_path).trim() !== '') {
        pdfPath = enforceAllowedRoot(path.resolve(String(args.pdf_path)), 'arguments.pdf_path');
        if (!/\.pdf$/i.test(pdfPath)) throw invalidParams('arguments.pdf_path must end in .pdf');
      }
      let outputHtmlPath = null;
      if (args.output_html_path !== undefined && args.output_html_path !== null && String(args.output_html_path).trim() !== '') {
        outputHtmlPath = enforceAllowedRoot(path.resolve(String(args.output_html_path)), 'arguments.output_html_path');
        if (!/\.html?$/i.test(outputHtmlPath)) throw invalidParams('arguments.output_html_path must end in .html or .htm');
      }
      const rawHtml = authorizedReadBoundedFileSync(inputHtmlPath, 25 * 1024 * 1024, 'utf8');
      const res = MessyPdfAutoRescue.runMessyPdfAutoRescue({
        html: rawHtml,
        pdfPath: pdfPath || undefined,
        pdfMeta: { expectsTables: args.expects_tables === true },
        enableTableRescue: args.enable_table_rescue !== false,
        enableDeKerning: args.enable_de_kerning !== false,
        forceTableRescue: args.force_table_rescue === true,
      });
      let written = false;
      if (outputHtmlPath) {
        atomicWriteBytes(outputHtmlPath, Buffer.from(res.html, 'utf8'), 0o600, true);
        written = true;
      }
      return {
        ok: true,
        inputHtmlPath,
        outputHtmlPath,
        written,
        bytes: Buffer.byteLength(res.html, 'utf8'),
        rescued: Boolean(res.rescued),
        gateStatus: res.gateStatus,
        deKerning: res.deKerning,
        tableRescue: res.tableRescue,
        advisoryOnly: true,
        complianceClaim: false,
      };
    },

    async day2_run_local_ocr(args) {
      assertAllowedKeys(args, ['doc_signals', 'pdf_path', 'page_image_paths', 'output_html_path', 'contains_student_records', 'min_confidence_for_orientation_retry', 'min_draft_confidence'], 'arguments');
      if (!args.doc_signals || typeof args.doc_signals !== 'object' || Array.isArray(args.doc_signals)) {
        throw invalidParams('arguments.doc_signals must be an object');
      }
      let pdfPath = undefined;
      if (args.pdf_path !== undefined && args.pdf_path !== null && String(args.pdf_path).trim() !== '') {
        pdfPath = enforceAllowedRoot(path.resolve(String(args.pdf_path)), 'arguments.pdf_path');
        if (!/\.pdf$/i.test(pdfPath)) throw invalidParams('arguments.pdf_path must end in .pdf');
      }
      let pages = undefined;
      if (Array.isArray(args.page_image_paths)) {
        pages = args.page_image_paths.map((p, i) => enforceAllowedRoot(path.resolve(String(p || '')), `arguments.page_image_paths[${i}]`));
      }
      let outputHtmlPath = null;
      if (args.output_html_path !== undefined && args.output_html_path !== null && String(args.output_html_path).trim() !== '') {
        outputHtmlPath = enforceAllowedRoot(path.resolve(String(args.output_html_path)), 'arguments.output_html_path');
        if (!/\.html?$/i.test(outputHtmlPath)) throw invalidParams('arguments.output_html_path must end in .html or .htm');
      }
      const containsStudentRecords = Boolean(
        args.contains_student_records === true ||
        args.doc_signals.containsStudentRecords === true ||
        args.doc_signals.containsStudentRecord === true ||
        args.doc_signals.isFerpa === true ||
        args.doc_signals.ferpaProtected === true ||
        args.doc_signals.containsIep === true ||
        args.doc_signals.contains504 === true
      );
      const res = await OcrRoutingPolicy.executeOcrRoute({
        docSignals: args.doc_signals,
        pdfPath,
        pages,
        containsStudentRecords,
        allowExternalVision: false,
        optInZeroRetentionVision: false,
        minConfidenceForOrientationRetry: args.min_confidence_for_orientation_retry,
        minDraftConfidence: args.min_draft_confidence,
      });
      let written = false;
      if (outputHtmlPath && typeof res.html === 'string' && res.html.trim()) {
        atomicWriteBytes(outputHtmlPath, Buffer.from(res.html, 'utf8'), 0o600, true);
        written = true;
      }
      return {
        ok: Boolean(res.ok),
        qualityGate: String(res.qualityGate || 'OCR_PENDING'),
        route: String(res.route || 'HUMAN_TRANSCRIPTION'),
        reason: res.reason || res.blockedReason || undefined,
        meanConfidence: (res.meanConf ?? res.meanConfidence) !== undefined ? (res.meanConf ?? res.meanConfidence) : undefined,
        orientationAudit: res.orientationAudit || undefined,
        externalEgressPerformed: false,
        fabricatedText: false,
        outputHtmlPath,
        written,
        advisoryOnly: true,
        complianceClaim: false,
      };
    },

    async day2_run_remediation(args) {
      assertAllowedKeys(args, ['root_dir', 'ids', 'dry_run', 'rebuild_stale', 'allow_local_ocr'], 'arguments');
      if (typeof args.root_dir !== 'string' || !args.root_dir.trim()) throw invalidParams('arguments.root_dir is required');
      const rootDir = enforceAllowedRoot(path.resolve(args.root_dir), 'arguments.root_dir');
      const dryRun = args.dry_run === true;
      const res = await Day2IntakeQueue.remediateQueuedItems(rootDir, {
        ids: Array.isArray(args.ids) ? args.ids.map(String) : undefined,
        dryRun,
        rebuildStale: args.rebuild_stale === true,
        allowLocalOcr: args.allow_local_ocr === true,
      });
      return Object.assign({}, res, {
        ok: true,
        rootDir,
        dryRun,
        complianceClaim: false,
        disclaimer: Day2IntakeQueue.ADVISORY_DISCLAIMER,
      });
    },

    async day2_analyze_review_hotspots(args) {
      assertAllowedKeys(args, ['html_path', 'output_html_path', 'max_items'], 'arguments');
      if (typeof args.html_path !== 'string' || !args.html_path.trim()) {
        throw invalidParams('arguments.html_path is required');
      }
      const inputHtmlPath = enforceAllowedRoot(path.resolve(args.html_path), 'arguments.html_path');
      if (!/\.html?$/i.test(inputHtmlPath)) throw invalidParams('arguments.html_path must end in .html or .htm');
      let hsStat;
      try { hsStat = fs.lstatSync(inputHtmlPath); } catch (_) { hsStat = null; }
      if (!hsStat || hsStat.isSymbolicLink() || !hsStat.isFile()) {
        throw invalidParams('arguments.html_path does not exist or is not a regular file');
      }
      let outputHtmlPath = null;
      if (args.output_html_path !== undefined && args.output_html_path !== null && String(args.output_html_path).trim() !== '') {
        outputHtmlPath = enforceAllowedRoot(path.resolve(String(args.output_html_path)), 'arguments.output_html_path');
        if (!/\.html?$/i.test(outputHtmlPath)) throw invalidParams('arguments.output_html_path must end in .html or .htm');
      }
      const rawHtml = authorizedReadBoundedFileSync(inputHtmlPath, 25 * 1024 * 1024, 'utf8');
      const maxItems = args.max_items !== undefined ? Number(args.max_items) : undefined;
      const report = ReviewHotspotAnalyzer.analyzeReviewHotspots(rawHtml, maxItems !== undefined ? { maxItems } : {});
      let written = false;
      let bytes = null;
      if (outputHtmlPath) {
        const overlayHtml = ReviewHotspotAnalyzer.injectReviewHotspotOverlay(rawHtml, report);
        const buf = Buffer.from(overlayHtml, 'utf8');
        atomicWriteBytes(outputHtmlPath, buf, 0o600, true);
        written = true;
        bytes = buf.length;
      }
      return {
        ok: true,
        inputHtmlPath,
        outputHtmlPath,
        written,
        bytes,
        totalHotspots: report.totalHotspots,
        reviewTier: report.reviewTier,
        estimatedReviewMinutes: report.estimatedReviewMinutes,
        report,
        advisoryOnly: true,
        complianceClaim: false,
      };
    },

    async day2_generate_speech_walkthrough(args) {
      assertAllowedKeys(args, ['html_path', 'output_html_path', 'output_json_path', 'max_items'], 'arguments');
      if (typeof args.html_path !== 'string' || !args.html_path.trim()) {
        throw invalidParams('arguments.html_path is required');
      }
      const inputHtmlPath = enforceAllowedRoot(path.resolve(args.html_path), 'arguments.html_path');
      if (!/\.html?$/i.test(inputHtmlPath)) throw invalidParams('arguments.html_path must end in .html or .htm');
      let hsStat;
      try { hsStat = fs.lstatSync(inputHtmlPath); } catch (_) { hsStat = null; }
      if (!hsStat || hsStat.isSymbolicLink() || !hsStat.isFile()) {
        throw invalidParams('arguments.html_path does not exist or is not a regular file');
      }
      let outputHtmlPath = null;
      if (args.output_html_path !== undefined && args.output_html_path !== null && String(args.output_html_path).trim() !== '') {
        outputHtmlPath = enforceAllowedRoot(path.resolve(String(args.output_html_path)), 'arguments.output_html_path');
        if (!/\.html?$/i.test(outputHtmlPath)) throw invalidParams('arguments.output_html_path must end in .html or .htm');
      }
      let outputJsonPath = null;
      if (args.output_json_path !== undefined && args.output_json_path !== null && String(args.output_json_path).trim() !== '') {
        outputJsonPath = enforceAllowedRoot(path.resolve(String(args.output_json_path)), 'arguments.output_json_path');
        if (!/\.json$/i.test(outputJsonPath)) throw invalidParams('arguments.output_json_path must end in .json');
      }
      const rawHtml = authorizedReadBoundedFileSync(inputHtmlPath, 25 * 1024 * 1024, 'utf8');
      const maxItems = args.max_items !== undefined ? Number(args.max_items) : undefined;
      const hotspots = ReviewHotspotAnalyzer.analyzeReviewHotspots(rawHtml, maxItems !== undefined ? { maxItems } : {});
      const walkthrough = ReviewHotspotAnalyzer.buildSpeechWalkthrough(rawHtml, { hotspots });
      let writtenHtml = false;
      if (outputHtmlPath) {
        const renderedHtml = ReviewHotspotAnalyzer.renderSpeechWalkthroughHtml(walkthrough);
        atomicWriteBytes(outputHtmlPath, Buffer.from(renderedHtml, 'utf8'), 0o600, true);
        writtenHtml = true;
      }
      let writtenJson = false;
      if (outputJsonPath) {
        atomicWriteBytes(outputJsonPath, Buffer.from(JSON.stringify(walkthrough, null, 2), 'utf8'), 0o600, true);
        writtenJson = true;
      }
      return {
        ok: true,
        inputHtmlPath,
        outputHtmlPath,
        outputJsonPath,
        writtenHtml,
        writtenJson,
        title: walkthrough.title,
        lang: walkthrough.lang,
        wordCount: walkthrough.wordCount,
        readingTime: walkthrough.readingTime,
        chapterCount: walkthrough.chapters.length,
        chapters: walkthrough.chapters.map((c) => ({
          id: c.id,
          label: c.label,
          itemCount: c.itemCount,
          wordCount: c.wordCount,
          wpm150Seconds: c.wpm150Seconds,
          wpm325Seconds: c.wpm325Seconds,
          flaggedCount: c.flaggedCount,
        })),
        totalHotspots: walkthrough.hotspots ? walkthrough.hotspots.totalHotspots : 0,
        reviewTier: walkthrough.hotspots ? walkthrough.hotspots.reviewTier : 'quick_pass_2m',
        scope: walkthrough.scope,
        advisoryOnly: true,
        complianceClaim: false,
      };
    },

    async day2_evaluate_decision_rubric(args) {
      assertAllowedKeys(args, ['html_path', 'html', 'rubric', 'provider', 'enable_decision_model', 'contains_student_record', 'is_ferpa', 'is_public_non_ferpa'], 'arguments');
      const hasHtmlPath = args.html_path !== undefined && args.html_path !== null && String(args.html_path).trim() !== '';
      const hasInlineHtml = typeof args.html === 'string' && args.html.trim().length > 0;
      if (!hasHtmlPath && !hasInlineHtml) {
        throw invalidParams('Provide either arguments.html_path (path to an HTML file) or a non-empty arguments.html string');
      }
      let html = '';
      if (hasHtmlPath) {
        const inputHtmlPath = enforceAllowedRoot(path.resolve(String(args.html_path)), 'arguments.html_path');
        if (!/\.html?$/i.test(inputHtmlPath)) throw invalidParams('arguments.html_path must end in .html or .htm');
        let st;
        try { st = fs.lstatSync(inputHtmlPath); } catch (_) {
          throw invalidParams('arguments.html_path does not exist or is not readable');
        }
        if (st.isSymbolicLink() || !st.isFile()) {
          throw invalidParams('arguments.html_path must be a regular non-symlink file');
        }
        html = authorizedReadBoundedFileSync(inputHtmlPath, 25 * 1024 * 1024, 'utf8');
      } else {
        if (Buffer.byteLength(args.html, 'utf8') > 25 * 1024 * 1024) {
          throw invalidParams('arguments.html exceeds 25 MiB limit');
        }
        html = args.html;
      }
      const rubricMap = {
        document_triage: DecisionModelAdapter.DOCUMENT_TRIAGE_RUBRIC,
        image_role: DecisionModelAdapter.IMAGE_DECORATIVE_VS_CONTENT_QUESTIONS,
        qa_risk: DecisionModelAdapter.QA_RISK_RUBRIC_QUESTIONS,
      };
      const rubricKey = args.rubric === undefined ? 'document_triage' : String(args.rubric);
      if (!Object.prototype.hasOwnProperty.call(rubricMap, rubricKey)) {
        throw invalidParams('arguments.rubric must be document_triage, image_role, or qa_risk');
      }
      const enableDecisionModel = args.enable_decision_model === true;
      const res = await DecisionModelAdapter.evaluateDecisions({
        html,
        rubric: rubricMap[rubricKey],
        provider: args.provider !== undefined ? String(args.provider) : undefined,
        enableDecisionModel,
        env: enableDecisionModel ? process.env : Object.assign({}, process.env, { ALLOFLOW_ENABLE_DECISION_MODEL: '0' }),
        containsStudentRecord: args.contains_student_record === true,
        isFerpa: args.is_ferpa === true,
        isPublicNonFerpa: args.is_public_non_ferpa === undefined ? undefined : args.is_public_non_ferpa === true,
      });
      return {
        ok: true,
        provider: res.providerUsed,
        model: res.model,
        routingReason: res.routingReason,
        externalEgressAttempted: Boolean(res.externalEgressAttempted),
        fallbackUsed: Boolean(res.fallbackUsed),
        fallbackReason: res.fallbackReason || null,
        advisoryOnly: true,
        complianceClaim: false,
        canAutoApprovePublish: false,
        humanReviewRequired: true,
        offlineBaseline: res.offlineBaseline,
        decisions: res.decisions,
        disclaimer: 'Advisory probability-gated triage only — never replaces deterministic PDF/UA, axe-core, IBM Equal Access, or human assistive-technology review, and never auto-approves publication.',
      };
    },

    async create_accessible_form(args) {
      assertAllowedKeys(args, ['title', 'subtitle', 'org_name', 'lang', 'dir', 'accent_color', 'back_href', 'back_label', 'source_url', 'source_finding_note', 'privacy_note', 'include_low_vision_toolbar', 'output_html_path', 'sections'], 'arguments');
      if (!Array.isArray(args.sections) || args.sections.length === 0) {
        throw invalidParams('arguments.sections must be a non-empty array');
      }
      if (args.sections.length > 50) {
        throw invalidParams('arguments.sections exceeds max 50 sections');
      }
      let fieldCount = 0;
      for (const sec of args.sections) {
        if (!sec || typeof sec !== 'object' || Array.isArray(sec)) {
          throw invalidParams('Each section in arguments.sections must be an object');
        }
        if (sec.fields !== undefined) {
          if (!Array.isArray(sec.fields)) throw invalidParams('section.fields must be an array');
          fieldCount += sec.fields.length;
        }
      }
      if (fieldCount > 200) throw invalidParams('Total fields across sections exceeds max 200');
      let outputHtmlPath = null;
      if (args.output_html_path !== undefined && args.output_html_path !== null && String(args.output_html_path).trim() !== '') {
        outputHtmlPath = enforceAllowedRoot(path.resolve(String(args.output_html_path)), 'arguments.output_html_path');
        if (!/\.html?$/i.test(outputHtmlPath)) throw invalidParams('arguments.output_html_path must end in .html or .htm');
      }
      const html = FillableForm.generateAccessibleFillableFormHtml({
        title: args.title,
        subtitle: args.subtitle,
        orgName: args.org_name,
        lang: args.lang,
        dir: args.dir,
        accentColor: args.accent_color,
        backHref: args.back_href,
        backLabel: args.back_label,
        sourceUrl: args.source_url,
        sourceFindingNote: args.source_finding_note,
        privacyNote: args.privacy_note,
        includeLowVisionToolbar: args.include_low_vision_toolbar === true,
        sections: args.sections,
      });
      const bytesBuf = Buffer.from(html, 'utf8');
      let written = false;
      if (outputHtmlPath) {
        atomicWriteBytes(outputHtmlPath, bytesBuf, 0o600, true);
        written = true;
      }
      return {
        ok: true,
        html,
        outputHtmlPath,
        written,
        sectionCount: args.sections.length,
        fieldCount,
        bytes: bytesBuf.length,
        advisoryOnly: true,
        complianceClaim: false,
      };
    },

    async day2_monitor_site_pdfs(args) {
      assertAllowedKeys(args, ['mode', 'seed_url', 'allowed_hosts', 'max_pages', 'max_pdfs', 'previous_snapshot_path', 'current_snapshot_path', 'queue_root_dir', 'source_label', 'dry_run'], 'arguments');
      const mode = String(args.mode || '').trim();
      if (!['discover', 'diff', 'enqueue'].includes(mode)) {
        throw invalidParams('arguments.mode must be discover, diff, or enqueue');
      }
      if (mode === 'discover') {
        if (typeof args.seed_url !== 'string' || !args.seed_url.trim()) {
          throw invalidParams('arguments.seed_url is required for discover mode');
        }
        const snapshot = await SitePdfMonitor.discoverSitePdfs({
          seedUrl: args.seed_url,
          allowedHosts: Array.isArray(args.allowed_hosts) ? args.allowed_hosts : undefined,
          maxPages: args.max_pages !== undefined ? Number(args.max_pages) : 10,
          maxPdfs: args.max_pdfs !== undefined ? Number(args.max_pdfs) : 100,
        });
        return { ok: true, mode, snapshot, advisoryOnly: true, complianceClaim: false };
      }
      if (!args.previous_snapshot_path || !args.current_snapshot_path) {
        throw invalidParams('previous_snapshot_path and current_snapshot_path are required for diff/enqueue mode');
      }
      const prevPath = enforceAllowedRoot(path.resolve(String(args.previous_snapshot_path)), 'arguments.previous_snapshot_path');
      const currPath = enforceAllowedRoot(path.resolve(String(args.current_snapshot_path)), 'arguments.current_snapshot_path');
      for (const [label, snapPath] of [['arguments.previous_snapshot_path', prevPath], ['arguments.current_snapshot_path', currPath]]) {
        let st;
        try { st = fs.lstatSync(snapPath); } catch (_) {
          throw invalidParams(label + ' does not exist');
        }
        if (st.isSymbolicLink() || !st.isFile()) {
          throw invalidParams(label + ' must be a regular non-symlink file');
        }
      }
      const delta = SitePdfMonitor.diffSitePdfSnapshots(
        readBoundedJsonFileSync(prevPath, 8 * 1024 * 1024, true),
        readBoundedJsonFileSync(currPath, 8 * 1024 * 1024, true),
      );
      if (mode === 'diff') {
        return { ok: true, mode, delta, advisoryOnly: true, complianceClaim: false };
      }
      const dryRun = args.dry_run !== false;
      const queueRootDir = args.queue_root_dir
        ? enforceAllowedRoot(path.resolve(String(args.queue_root_dir)), 'arguments.queue_root_dir')
        : null;
      const enqueue = SitePdfMonitor.enqueueDeltaToDay2Queue({
        delta,
        queueRootDir,
        sourceLabel: args.source_label || 'site-monitor',
        dryRun,
      });
      return { ok: true, mode, delta, enqueue, advisoryOnly: true, complianceClaim: false };
    },

    async day2_evaluate_visual_fidelity(args) {
      assertAllowedKeys(args, ['mode', 'original_layout_available', 'web_companion_available', 'min_ssim', 'width', 'height', 'original_rgba_base64', 'tagged_rgba_base64', 'edge_px'], 'arguments');
      const mode = args.mode || (args.original_rgba_base64 ? 'evaluate' : 'plan');
      if (mode === 'plan') {
        const plan = VisualFidelity.buildDualOutputPlan({
          originalLayoutAvailable: args.original_layout_available !== false,
          webCompanionAvailable: args.web_companion_available !== false,
          minSsim: args.min_ssim,
        });
        return { ok: true, mode: plan.mode, plan, advisoryOnly: true, complianceClaim: false };
      }
      if (!args.original_rgba_base64 || !args.tagged_rgba_base64 || !args.width || !args.height) {
        throw invalidParams('width, height, original_rgba_base64, and tagged_rgba_base64 are required for evaluate mode');
      }
      const w = Math.floor(Number(args.width));
      const h = Math.floor(Number(args.height));
      if (!Number.isSafeInteger(w) || !Number.isSafeInteger(h) || w < 1 || h < 1 || w > 4096 || h > 4096 || (w * h) > 4194304) {
        throw invalidParams('width and height must be positive integers up to 4096 (max 4,194,304 pixels)');
      }
      const origB64 = String(args.original_rgba_base64);
      const tagB64 = String(args.tagged_rgba_base64);
      if (origB64.length > 24 * 1024 * 1024 || tagB64.length > 24 * 1024 * 1024) {
        throw invalidParams('RGBA base64 payloads exceed 24 MiB limit');
      }
      const origBuf = Buffer.from(origB64, 'base64');
      const tagBuf = Buffer.from(tagB64, 'base64');
      const expectedBytes = w * h * 4;
      if (origBuf.length !== expectedBytes || tagBuf.length !== expectedBytes) {
        throw invalidParams(`RGBA buffer length mismatch: expected ${expectedBytes} bytes for ${w}x${h}`);
      }
      const evaluation = VisualFidelity.evaluateDualOutputFidelity({
        originalPages: [{ rgba: origBuf, width: w, height: h }],
        taggedPages: [{ rgba: tagBuf, width: w, height: h }],
        minSsim: args.min_ssim,
        edgePx: args.edge_px,
      });
      return { ...evaluation, mode: evaluation.mode, ok: evaluation.ok, advisoryOnly: true, complianceClaim: false };
    },

    async day2_build_title_ii_evidence_binder(args) {
      assertAllowedKeys(args || {}, ['package_dir', 'queue_dir', 'org_name', 'contact_email', 'output_path'], 'arguments');
      if (!args.package_dir && !args.queue_dir) {
        throw invalidParams('Pass at least one of arguments.package_dir or arguments.queue_dir');
      }
      const packageDir = args.package_dir
        ? enforceAllowedRoot(path.resolve(String(args.package_dir)), 'arguments.package_dir')
        : undefined;
      const queueDir = args.queue_dir
        ? enforceAllowedRoot(path.resolve(String(args.queue_dir)), 'arguments.queue_dir')
        : undefined;
      for (const [label, dirVal] of [['arguments.package_dir', packageDir], ['arguments.queue_dir', queueDir]]) {
        if (!dirVal) continue;
        let st;
        try { st = fs.lstatSync(dirVal); } catch (_) {
          throw invalidParams(label + ' does not exist');
        }
        if (st.isSymbolicLink() || !st.isDirectory()) {
          throw invalidParams(label + ' must be an existing non-symlink directory');
        }
      }
      let outputPath;
      if (args.output_path !== undefined && args.output_path !== null && String(args.output_path).trim() !== '') {
        outputPath = enforceAllowedRoot(path.resolve(String(args.output_path)), 'arguments.output_path');
        if (!/\.html?$/i.test(outputPath)) throw invalidParams('arguments.output_path must end in .html or .htm');
      } else {
        const baseDir = packageDir || queueDir;
        outputPath = enforceAllowedRoot(path.join(baseDir, 'TITLE_II_EVIDENCE_BINDER.html'), 'output_path');
      }
      const res = ComplianceEvidenceBinder.generateTitleIIEvidenceBinder({
        packageDir,
        queueDir,
        orgName: args.org_name !== undefined ? String(args.org_name).slice(0, 200) : undefined,
        contactEmail: args.contact_email !== undefined ? String(args.contact_email).slice(0, 200) : undefined,
        outputPath,
      });
      return {
        ok: Boolean(res && res.ok),
        htmlPath: res.htmlPath || null,
        manifestPath: res.manifestPath || null,
        bytes: Buffer.byteLength(String(res.html || ''), 'utf8'),
        advisoryOnly: true,
        complianceClaim: false,
        manifest: res.manifest,
      };
    },

    async day2_list_ocr_language_packs(args) {
      assertAllowedKeys(args || {}, ['include_missing'], 'arguments');
      const includeMissing = args && args.include_missing !== false;
      const inv = OcrTessdataManager.listAvailableOcrPacks();
      const rawPacks = Array.isArray(inv && inv.packs) ? inv.packs : [];
      const packs = includeMissing ? rawPacks : rawPacks.filter((p) => p && p.available);
      return {
        ok: true,
        allowlistedCodes: Array.isArray(inv && inv.allowedLangs) ? inv.allowedLangs.slice() : OcrTessdataManager.ALLOWED_TESSDATA_LANGS.slice(),
        availableCount: rawPacks.filter((p) => p && p.available).length,
        packs: packs.map((p) => ({
          lang: p.lang,
          found: Boolean(p.available),
          source: p.source || null,
          format: p.format || null,
          bytes: p.bytes || 0,
          sha256: p.sha256 || null,
        })),
        advisoryOnly: true,
        complianceClaim: false,
      };
    },
  };
}

module.exports = {
  DAY2_TOOL_HANDLER_NAMES,
  createDay2ToolHandlers,
};

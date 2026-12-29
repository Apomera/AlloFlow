'use strict';

/**
 * Declarative AlloFlow Remediation MCP Tool Catalog (Wave 44).
 * Flat extraction from alloflow-remediation-mcp-stdio.cjs (zero circular deps):
 * TOOLS (50 default), OPT_IN_DAY2_TOOLS (15 opt-in), TOOLSET_GROUPS, privacy
 * classification sets, and OUTPUT_SCHEMAS.
 */

const AccessibleHtmlEdit = require('./accessible_html_edit.cjs');
const Verification = require('./remediation_verification.cjs');

const SUPPORTED_OCR_LANGUAGE_BASES = Object.freeze([
  'en', 'es', 'fr', 'de', 'it', 'pt', 'nl', 'ru', 'uk', 'pl',
  'tr', 'sv', 'da', 'nb', 'no', 'fi', 'cs', 'sk', 'ro', 'hu', 'el', 'bg',
  'hr', 'sr', 'he', 'ar', 'fa', 'ps', 'ur', 'hi', 'bn', 'pa', 'gu', 'ta',
  'te', 'kn', 'ml', 'th', 'lo', 'km', 'my', 'vi', 'id', 'ms', 'tl', 'ja',
  'ko', 'am', 'ti', 'sw', 'so', 'ht', 'zh',
]);
const OCR_LANGUAGE_SCHEMA_PATTERN = '^(?:$|(?:' + SUPPORTED_OCR_LANGUAGE_BASES.join('|') + ')(?:-[a-z]{2,4})?)$';
const OCR_LANGUAGE_INPUT_SCHEMA = Object.freeze({
  type: 'string',
  description: "lower-case ISO/BCP 47 OCR tag (e.g. 'es', 'zh-hant'); '' for auto.",
  maxLength: 12,
  pattern: OCR_LANGUAGE_SCHEMA_PATTERN,
});
const BATCH_LIMIT_AUDIT = 200;
const SCOREBOARD_STEM = 'accessibility-audit-scoreboard';
const TRIAGE_BANDS = ['scanned', 'needs-work', 'review', 'likely-ok', 'failed'];

// ── Tools ───────────────────────────────────────────────────────────────────

const TOOLS = [
  {
    name: 'remediation_capabilities',
    title: 'Check environment',
    description: 'Report keyless/AI readiness, Chromium, Java, modules, dataHandling, toolsets, and client capabilities. Call first; read-only.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { title: 'Check remediation environment', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'remediation_verify_key',
    title: 'Test Gemini key',
    description: 'Test Gemini key via model list (no doc content/quota).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { title: 'Test whether the Gemini key actually works', readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'remediation_selftest',
    title: 'Self-test install',
    description: 'Run full pipeline in headless Chromium with a scripted loopback model; NO Gemini key, no quota (~20-60s).',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { title: 'Prove this install can actually remediate', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'generate_resource_pack',
    title: 'Generate resource pack',
    description: 'Render resource pack JSON to standalone HTML offline (no key).',
    inputSchema: {
      type: 'object', required: ['resource_pack_json', 'output_path'],
      properties: {
        resource_pack_json: { type: 'string' },
        output_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Generate an AlloFlow resource pack', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'export_accessible_office',
    title: 'Export accessible HTML to Word or ODT',
    description: 'Convert accessible HTML into structured .docx or .odt offline (no API key, no Chromium when Node fast path succeeds).',
    inputSchema: {
      type: 'object', required: ['file_path', 'format'],
      properties: {
        file_path: { type: 'string' },
        format: { type: 'string', enum: ['docx', 'odt'] },
        output_dir: { type: 'string' },
        title: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Export accessible HTML to Word or ODT', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'export_alt_format',
    title: 'Export alt formats or bundle',
    description: 'Export accessible HTML to epub, daisy, brf, simulated before_after preview, or multi-format bundle (including Large Print) offline.',
    inputSchema: {
      type: 'object', required: ['file_path', 'format'],
      properties: {
        file_path: { type: 'string' },
        format: { type: 'string', enum: ['epub', 'daisy', 'brf', 'before_after', 'bundle'] },
        output_dir: { type: 'string' },
        title: { type: 'string' },
        dry_run: { type: 'boolean' },
        formats: { type: 'array', items: { type: 'string', enum: ['html', 'large_print', 'pdfua2', 'brf', 'epub', 'before_after'] } },
        low_vision_toolbar: { type: 'boolean' },
        udl_reader_bar: { type: 'boolean' },
        original_path: { type: 'string' },
        original_findings: { type: 'array', maxItems: 20, items: { type: 'string', maxLength: 300 } },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Export to ePub 3, DAISY 3, Braille, or Bundle', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'fix_contrast',
    title: 'Repair colour contrast',
    description: 'Deterministic WCAG AA colour-contrast repair on local HTML offline; reports styleFixes applied.',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        output_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Repair colour contrast', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'generate_conformance_report',
    title: 'Generate conformance report',
    description: 'Render Accessibility Conformance Report HTML from audit JSON + optional veraPDF/tagged PDF offline.',
    inputSchema: {
      type: 'object', required: ['audit_json', 'output_path'],
      properties: {
        audit_json: { type: 'string' },
        verapdf_json: { type: 'string' },
        tagged_pdf: { type: 'string' },
        accessible_html: { type: 'string' },
        output_path: { type: 'string' },
        document_name: { type: 'string' },
        source_pdf: { type: 'string' },
        source_verapdf_json: { type: 'string' },
        format: { type: 'string', enum: ['html', 'earl', 'sarif', 'openacr'] },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Generate conformance report', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'describe_images',
    title: 'Generate image alt text',
    description: 'Write alt text and decorative/equation/chart labels for images in HTML via Gemini Vision.',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        output_path: { type: 'string' },
        cap: { type: 'number', minimum: 1, maximum: 40 },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Generate image alt text', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'transcribe_media',
    title: 'Transcribe audio or video',
    description: 'Transcribe local audio/video in speech/visual/dual/synthesis mode via Gemini.',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        mode: { type: 'string', enum: ['speech', 'visual', 'dual', 'synthesis'] },
        output_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Transcribe audio or video', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'translate_accessible_html',
    title: 'Translate accessible HTML',
    description: 'Translate accessible HTML to target_language preserving structure/images (Gemini).',
    inputSchema: {
      type: 'object', required: ['file_path', 'target_language'],
      properties: {
        file_path: { type: 'string' },
        target_language: { type: 'string', maxLength: 120 },
        expect_sha256: { type: 'string', pattern: '^[a-f0-9]{64}$' },
        output_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Translate accessible HTML', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'redact_document',
    title: 'Redact PII from HTML',
    description: 'Redact exact target strings from local HTML and re-scan for leaks offline.',
    inputSchema: {
      type: 'object', required: ['file_path', 'targets'],
      properties: {
        file_path: { type: 'string' },
        targets: { type: 'array', items: { type: 'string', minLength: 1 }, minItems: 1 },
        output_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Redact PII from HTML', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'extract_document_text',
    title: 'Extract document text',
    description: 'Extract PDF/Office text offline. Optionally save a private PDF picture review HTML with downloadable crops and their table cells.',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        output_path: { type: 'string' },
        visual_review_path: { type: 'string' },
        visual_start: { type: 'integer', minimum: 1 },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Extract document text', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'detect_form_fields',
    title: 'Find fillable blanks',
    description: 'Detect fillable blanks in local HTML offline; pair with apply_form_fields.',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: { file_path: { type: 'string' } },
      additionalProperties: false,
    },
    annotations: { title: 'Find fillable blanks', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'apply_form_fields',
    title: 'Apply form fields',
    description: 'Convert accepted detect_form_fields candidates into labelled HTML inputs offline.',
    inputSchema: {
      type: 'object', required: ['file_path', 'accepted'],
      properties: {
        file_path: { type: 'string' },
        accepted: {
          type: 'object', minProperties: 1, maxProperties: 500,
          additionalProperties: {
            type: 'object', properties: { label: { type: 'string', maxLength: 200 } }, additionalProperties: false,
          },
        },
        output_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Apply form fields', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'simplify_accessible_html',
    title: 'Rewrite in plain language',
    description: 'Rewrite accessible HTML in plain language preserving structure (Gemini).',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        output_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Rewrite in plain language', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'audit_two_engines',
    title: 'Audit with two engines',
    description: 'Run axe-core and IBM Equal Access locally on HTML and report disagreements offline (optional include_layout_audit adds live Chromium contrast, 320px Reflow, and 24px Target Size checks).',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        include_layout_audit: { type: 'boolean' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Audit with two engines', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'check_document_structure',
    title: 'Check structure and plain text',
    description: 'Check heading hierarchy (WCAG 1.3.1), optionally write plain text (output_path), or apply deterministic zero-prose-mutation HTML structural repair (repair: true) offline.',
    inputSchema: {
      type: 'object', required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        output_path: { type: 'string' },
        repair: { type: 'boolean' },
        repaired_html_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Check structure and plain text', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'remediation_setup',
    title: 'One-time environment setup',
    description: 'Download Playwright Chromium (~200MB) when chromiumInstalled is false. Idempotent; no key.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false },
    annotations: { title: 'One-time environment setup', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'pdf_audit',
    title: 'Audit a PDF for accessibility',
    description: 'Accessibility audit on local PDF/DOCX/PPTX/image/text/spreadsheet (Gemini key; read-only).',
    inputSchema: {
      type: 'object',
      required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        ocr_language: OCR_LANGUAGE_INPUT_SCHEMA,
      },
      additionalProperties: false,
    },
    annotations: { title: 'Audit a PDF for accessibility', readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'audit_html',
    title: 'Audit an HTML file for accessibility',
    description: 'Audit local HTML (<5MB) with axe + Equal Access and optional AI rubric. Compare pictures and tables locally with source_pdf_path.',
    inputSchema: {
      type: 'object',
      required: ['file_path'],
      properties: { file_path: { type: 'string' }, source_pdf_path: { type: 'string' } },
      additionalProperties: false,
    },
    annotations: { title: 'Audit an HTML file for accessibility', readOnlyHint: true, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'pdf_validate_ua',
    title: 'Validate PDF/UA or WTPDF conformance',
    description: 'Offline PDF/UA-1/2 or WTPDF 1.0 (wt1a/wt1r) byte check via veraPDF + Java (NO Gemini key). Pass file_path (single) or file_paths (1-50 batched).',
    inputSchema: {
      type: 'object',
      properties: {
        file_path: { type: 'string' },
        file_paths: { type: 'array', minItems: 1, maxItems: 50, items: { type: 'string' } },
        profile: { type: 'string', enum: ['ua1', 'ua2', 'wt1a', 'wt1r'] },
        chunk_size: { type: 'integer', minimum: 1, maximum: 50 },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Validate PDF/UA or WTPDF conformance', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'pdf_release_held_tagged_pdf',
    title: 'Release held tagged PDF',
    description: 'Release held tagged PDF after human confirms coverageRelease items (supports elicitation if confirmed_by omitted).',
    inputSchema: {
      type: 'object',
      required: ['report_path', 'coverage_fingerprint'],
      properties: {
        report_path: { type: 'string' },
        confirmed_by: { type: 'string', minLength: 2, maxLength: 200 },
        coverage_fingerprint: { type: 'string', pattern: '^[a-f0-9]{16}$' },
        note: { type: 'string', maxLength: 1000 },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Release held tagged PDF', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'outline_accessible_html',
    title: 'Outline accessible HTML',
    description: 'List structural items (e0..) and htmlSha256 for edit_accessible_html offline.',
    inputSchema: {
      type: 'object',
      required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        kinds: { type: 'array', minItems: 1, maxItems: AccessibleHtmlEdit.OUTLINE_KINDS.length, items: { type: 'string', enum: AccessibleHtmlEdit.OUTLINE_KINDS.slice() } },
        text_contains: { type: 'string', maxLength: 200 },
        max_items: { type: 'integer', minimum: 1, maximum: 2000 },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Outline accessible HTML', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'edit_accessible_html',
    title: 'Edit accessible HTML',
    description: 'Atomic structural HTML edits offline; never rewords; writes -edited.html.',
    inputSchema: {
      type: 'object',
      required: ['file_path', 'operations'],
      properties: {
        file_path: { type: 'string' },
        operations: {
          type: 'array', minItems: 1, maxItems: 100,
          items: {
            type: 'object',
            required: ['op'],
            properties: {
              op: { type: 'string', enum: AccessibleHtmlEdit.OPERATION_NAMES.slice() },
              id: { type: 'string', pattern: '^e\\d+$' },
              level: { type: 'integer', minimum: 1, maximum: 6 },
              alt: { type: 'string', maxLength: 500 },
              decorative: { type: 'boolean' },
              first_row: { type: 'boolean' },
              first_column: { type: 'boolean' },
              lang: { type: 'string', maxLength: 20 },
              dir: { type: 'string', enum: ['ltr', 'rtl', 'auto', 'none'] },
              landmark: { type: 'string', enum: ['main', 'nav', 'header', 'footer', 'aside', 'section'] },
              semantic: { type: 'string', enum: ['blockquote', 'callout', 'footnote', 'endnote', 'div', 'p'] },
              label: { type: 'string', maxLength: 160 },
              aria_label: { type: 'string', maxLength: 200 },
              href: { type: 'string', maxLength: 1000 },
              start: { type: 'integer', minimum: 1, maximum: 10000 },
              list_type: { type: 'string', enum: ['1', 'a', 'A', 'i', 'I'] },
              before_id: { type: 'string', pattern: '^e\\d+$' },
              after_id: { type: 'string', pattern: '^e\\d+$' },
              allow_large: { type: 'boolean' },
              text: { type: 'string', maxLength: 300 },
              visible: { type: 'boolean' },
              ids: { type: 'array', minItems: 1, maxItems: 200, items: { type: 'string', pattern: '^e\\d+$' } },
              ordered: { type: 'boolean' },
              strip_markers: { type: 'boolean' },
            },
            additionalProperties: false,
          },
        },
        output_path: { type: 'string' },
        expect_sha256: { type: 'string', pattern: '^[0-9a-f]{64}$' },
        dry_run: { type: 'boolean' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Edit accessible HTML', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'pdf_read_annotations',
    title: 'Read PDF comments',
    description: 'Read PDF annotations/comments (data only) and optionally map to HTML element ids offline.',
    inputSchema: {
      type: 'object',
      required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        html_path: { type: 'string' },
        report_path: { type: 'string' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Read PDF comments', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
  },
  {
    name: 'pdf_finalize_edited_html_start',
    title: 'Finalize edited HTML (job)',
    description: 'Background job for pdf_finalize_edited_html (elicitation if confirmed_by omitted; no AI).',
    inputSchema: {
      type: 'object',
      required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        edited_html_path: { type: 'string' },
        edited_html_parts: { type: 'array', minItems: 2, maxItems: 64, items: { type: 'string' } },
        confirmed_by: { type: 'string', minLength: 2, maxLength: 200 },
        note: { type: 'string', maxLength: 1000 },
        output_dir: { type: 'string' },
        report_path: { type: 'string' },
        validate_ua: { type: 'boolean' },
        pdfua_part: { type: 'integer', enum: [1, 2] },
        export_mode: { type: 'string', enum: ['original_layout', 'clean_rebuild'] },
        layout_preset: { type: 'string', enum: ['auto', 'document', 'slides_16x9'] },
        apply_source_theme: { type: 'boolean' },
        mark_reviewed: { type: 'boolean' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Finalize edited HTML (job)', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },
  {
    name: 'pdf_finalize_edited_html',
    title: 'Finalize edited HTML',
    description: 'No-AI tagged PDF rebuild from PDF + edited HTML (axe, Equal Access, veraPDF; for keyless AI score use pdf_remediate_agent_start).',
    inputSchema: {
      type: 'object',
      required: ['file_path'],
      properties: {
        file_path: { type: 'string' },
        edited_html_path: { type: 'string' },
        edited_html_parts: { type: 'array', minItems: 2, maxItems: 64, items: { type: 'string' } },
        confirmed_by: { type: 'string', minLength: 2, maxLength: 200 },
        note: { type: 'string', maxLength: 1000 },
        output_dir: { type: 'string' },
        report_path: { type: 'string' },
        validate_ua: { type: 'boolean' },
        pdfua_part: { type: 'integer', enum: [1, 2] },
        export_mode: { type: 'string', enum: ['original_layout', 'clean_rebuild'] },
        layout_preset: { type: 'string', enum: ['auto', 'document', 'slides_16x9'] },
        apply_source_theme: { type: 'boolean' },
        mark_reviewed: { type: 'boolean' },
      },
      additionalProperties: false,
    },
    annotations: { title: 'Finalize edited HTML', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
  },  (() => {
    const REMEDIATE_OPTION_PROPS = {
      effort: { type: 'string', enum: ['standard', 'thorough'] },
      output_dir: { type: 'string' },
      target_score: { type: 'number', minimum: 50, maximum: 100 },
      fix_passes: { type: 'number', minimum: 0, maximum: 5 },
      polish_passes: { type: 'number', minimum: 0, maximum: 3 },
      tagged_pdf: { type: 'boolean' },
      auto_continue: { type: 'boolean' },
      auto_continue_rounds: { type: 'number', minimum: 1, maximum: 5 },
      validate_ua: { type: 'boolean' },
      pdfua_part: { type: 'integer', enum: [1, 2] },
      export_mode: { type: 'string', enum: ['original_layout', 'clean_rebuild'] },
      layout_preset: { type: 'string', enum: ['auto', 'document', 'slides_16x9'] },
      sanitize_active_content: { type: 'boolean' },
      ocr_language: OCR_LANGUAGE_INPUT_SCHEMA,
      page_range: { type: 'string', pattern: '^[0-9]{1,4}(-[0-9]{1,4})?$' },
    };
    const JOB_ID_SCHEMA ={ type: 'object', required: ['job_id'], properties: { job_id: { type: 'string', minLength: 1, maxLength: 200 } }, additionalProperties: false };
    const RESULT_DOC = 'PDF/Office/images/text -> -accessible.html, -tagged.pdf, -remediation-report.json (Gemini).';
    return [
      {
        name: 'pdf_remediate',
        title: 'Remediate a PDF (synchronous)',
        description: 'Sync remediation (prefer pdf_remediate_start for long docs). ' + RESULT_DOC,
        inputSchema: {
          type: 'object', required: ['file_path'],
          properties: Object.assign({ file_path: { type: 'string' } }, REMEDIATE_OPTION_PROPS),
          additionalProperties: false,
        },
        annotations: { title: 'Remediate a PDF (synchronous)', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      },
      {
        name: 'pdf_remediate_start',
        title: 'Start a remediation job',
        description: 'Start background remediation; poll remediation_job_status. ' + RESULT_DOC,
        inputSchema: {
          type: 'object', required: ['file_path'],
          properties: Object.assign({ file_path: { type: 'string' } }, REMEDIATE_OPTION_PROPS),
          additionalProperties: false,
        },
        annotations: { title: 'Start a remediation job', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      },
      {
        name: 'pdf_batch_remediate_start',
        title: 'Start a folder batch job',
        description: 'Background batch remediation for up to 60 files in dir_path (non-recursive). ' + RESULT_DOC,
        inputSchema: {
          type: 'object', required: ['dir_path'],
          properties: Object.assign({
            dir_path: { type: 'string' },
            skip_existing: { type: 'boolean' },
          }, REMEDIATE_OPTION_PROPS),
          additionalProperties: false,
        },
        annotations: { title: 'Start a folder batch job', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      },
      {
        name: 'pdf_batch_audit_start',
        title: 'Triage a folder (audit only)',
        description: 'Triage up to ' + BATCH_LIMIT_AUDIT + ' files (1-3 minutes vs 5-30 minutes remediation) into scanned/needs-work/review/likely-ok; writes ' + SCOREBOARD_STEM + '.json/.csv.',
        inputSchema: {
          type: 'object', required: ['dir_path'],
          properties: {
            dir_path: { type: 'string' },
            output_dir: { type: 'string' },
            skip_existing: { type: 'boolean' },
            ocr_language: OCR_LANGUAGE_INPUT_SCHEMA,
          },
          additionalProperties: false,
        },
        annotations: { title: 'Triage a folder (audit only)', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      },
      {
        name: 'pdf_remediate_from_scoreboard_start',
        title: 'Remediate what the triage flagged',
        description: 'Remediate files flagged by pdf_batch_audit_start in selected bands (default: needs-work).',
        inputSchema: {
          type: 'object',
          properties: Object.assign({
            scoreboard_path: { type: 'string' },
            dir_path: { type: 'string' },
            bands: { type: 'array', items: { type: 'string', enum: TRIAGE_BANDS } },
            skip_existing: { type: 'boolean' },
          }, REMEDIATE_OPTION_PROPS),
          additionalProperties: false,
        },
        annotations: { title: 'Remediate what the triage flagged', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      },
      {
        name: 'remediation_job_status',
        title: 'Job status',
        description: 'Status, progress, and recent log lines for a job. Read-only.',
        inputSchema: JOB_ID_SCHEMA,
        annotations: { title: 'Job status', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      },
      {
        name: 'remediation_job_result',
        title: 'Job result',
        description: 'Completed summary and output paths for a finished job. Read-only.',
        inputSchema: JOB_ID_SCHEMA,
        annotations: { title: 'Job result', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      },
      {
        name: 'remediation_job_diagnostics',
        title: 'Run diagnostics',
        description: 'Privacy-safe numeric call ledger, timings, models, and throttles for a job or latest run. Read-only.',
        inputSchema: { type: 'object', properties: { job_id: { type: 'string', minLength: 1, maxLength: 200 } }, additionalProperties: false },
        annotations: { title: 'Run diagnostics', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      },
      {
        name: 'remediation_job_cancel',
        title: 'Cancel job',
        description: 'Cancel a queued/running job and release the single-flight lane.',
        inputSchema: JOB_ID_SCHEMA,
        annotations: { title: 'Cancel job', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      },
      {
        name: 'pdf_remediate_agent_start',
        title: 'Start client-model run',
        description: 'Keyless AI remediation/review via client model (polling or sampling, no Gemini key). Pass file_path/dir_path (+ edited_html_path).',
        inputSchema: {
          type: 'object',
          properties: Object.assign(
            {
              file_path: { type: 'string' },
              dir_path: { type: 'string' },
              google_url: { type: 'string' },
              edited_html_path: { type: 'string' },
              edited_html_parts: { type: 'array', minItems: 2, maxItems: 64, items: { type: 'string' } },
              confirmed_by: { type: 'string', minLength: 2, maxLength: 200 },
              note: { type: 'string', maxLength: 1000 },
              report_path: { type: 'string' },
              mark_reviewed: { type: 'boolean' },
              apply_source_theme: { type: 'boolean' },
              skip_existing: { type: 'boolean' },
              narration: { type: 'string', enum: ['none','accessible','natural'] },
              narration_voice: { type: 'string' },
              narration_provider:{type:'string',enum:['auto','kokoro','piper','gemini'],default:'auto'},
              narration_language:{type:'string'},
              readalong_epub: { type: 'boolean' },
              repeat_table_headers: { type: 'boolean' },
              max_run_minutes: { type: 'number', minimum: 1, maximum: 180 },
            },
            REMEDIATE_OPTION_PROPS,
          ),
          additionalProperties: false,
        },
        annotations: { title: 'Start client-model run', readOnlyHint: false, destructiveHint: false, openWorldHint: true },
      },
      {
        name: 'remediation_agent_requests',
        title: 'Fetch agent requests',
        description: 'Long-poll pending keyless model requests (prompt paging + vision images) or fetch final report.',
        inputSchema: {
          type: 'object', required: ['run_id'],
          properties: {
            run_id: { type: 'string', minLength: 1, maxLength: 200 },
            wait_seconds: { type: 'number', minimum: 0, maximum: 30 },
            include_images: { type: 'boolean' },
            request_id: { type: 'string', minLength: 1, maxLength: 200 },
            prompt_offset: { type: 'integer', minimum: 0 },
            image_index: { type: 'integer', minimum: 0, maximum: 1000 },
          },
          additionalProperties: false,
        },
        annotations: { title: 'Fetch agent requests', readOnlyHint: true, destructiveHint: false, openWorldHint: false },
      },
      {
        name: 'remediation_agent_respond',
        title: 'Answer agent request',
        description: 'Deliver one raw model reply (prefer remediation_agent_respond_batch).',
        inputSchema: {
          type: 'object', required: ['run_id', 'request_id', 'text'],
          properties: {
            run_id: { type: 'string', minLength: 1, maxLength: 200 },
            request_id: { type: 'string', minLength: 1, maxLength: 200 },
            text: { type: 'string', minLength: 1, maxLength: 3000000 },
          },
          additionalProperties: false,
        },
        annotations: { title: 'Answer agent request', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      },
      {
        name: 'remediation_agent_cancel',
        title: 'Cancel agent run',
        description: 'Cancel a keyless agent-bridge or narration run and release the single-flight lane.',
        inputSchema: {
          type: 'object', required: ['run_id'],
          properties: { run_id: { type: 'string', minLength: 1, maxLength: 200 } },
          additionalProperties: false,
        },
        annotations: { title: 'Cancel a client-model remediation', readOnlyHint: false, destructiveHint: false, openWorldHint: false },
      },
    ];
  })(),

  {
    name:'document_narration_preflight',title:'Narration preflight',
    description:'Offline preflight of local HTML file or folder (up to 60 files) for language blocks, voice routes, and duration.',
    inputSchema:{type:'object',additionalProperties:false,properties:{file_path:{type:'string'},dir_path:{type:'string'},narration:{type:'string',enum:['accessible','natural'],default:'accessible'},narration_provider:{type:'string',enum:['auto','kokoro','piper','gemini'],default:'auto'},narration_voice:{type:'string',default:'auto'},narration_language:{type:'string',default:'auto'},repeat_table_headers:{type:'boolean',default:false}}},
    annotations:{title:'Narration preflight',readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false},
  },
  {
    name:'document_narration_voices',title:'List narration voices',
    description:'List bundled Kokoro/Piper voices offline.',
    inputSchema:{type:'object',additionalProperties:false,properties:{language:{type:'string'}}},
    annotations:{title:'List narration voices',readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false},
  },
  {
    name:'remediation_agent_runs',title:'List saved agent runs',
    description:'List recent saved keyless/narration runs (including resumable runs). Read-only.',
    inputSchema:{type:'object',additionalProperties:false,properties:{limit:{type:'integer',minimum:1,maximum:100,default:20}}},
    annotations:{title:'List saved agent runs',readOnlyHint:true,destructiveHint:false,idempotentHint:true,openWorldHint:false},
  },
  {
    name: 'document_narrate_start', title: 'Start document narration',
    description: 'Start local Kokoro/Piper narration (WAV/MP3/HTML/EPUB) for file_path or dir_path. Poll remediation_agent_requests.',
    inputSchema: {type:'object',additionalProperties:false,properties:{
      file_path:{type:'string'},dir_path:{type:'string'},output_dir:{type:'string'},narration:{type:'string',enum:['accessible','natural'],default:'accessible'},
      expect_sha256:{type:'string',pattern:'^[a-f0-9]{64}$'},
      narration_voice:{type:'string',default:'auto'},narration_provider:{type:'string',enum:['auto','kokoro','piper','gemini'],default:'auto'},narration_language:{type:'string',default:'auto'},max_run_minutes:{type:'number',minimum:1,maximum:180,default:180},readalong_epub:{type:'boolean',default:true},repeat_table_headers:{type:'boolean',default:false}}},
    annotations:{title:'Start document narration',readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:true},
  },
  {
    name:'remediation_agent_resume',title:'Resume saved keyless work',
    description:'Resume an interrupted keyless/narration run, replaying saved replies and completed outputs.',
    inputSchema:{type:'object',required:['run_id'],additionalProperties:false,properties:{run_id:{type:'string'}}},
    annotations:{title:'Resume saved keyless work',readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:true},
  },
  {
    name:'remediation_agent_respond_batch',title:'Answer pending requests',
    description:'Submit 1-32 pending keyless replies and fetch next requests/images in one round trip.',
    inputSchema:{type:'object',required:['run_id','responses'],additionalProperties:false,properties:{run_id:{type:'string'},wait_seconds:{type:'number',minimum:0,maximum:30},responses:{type:'array',minItems:1,maxItems:32,items:{type:'object',required:['request_id','text'],additionalProperties:false,properties:{request_id:{type:'string'},text:{type:'string',minLength:1,maxLength:3000000}}}}}},
    annotations:{title:'Answer pending requests',readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false},
  },
  {
    name:'check_document_facts',title:'Check document facts',
    description:'Inspect accessible HTML for fact/arithmetic/date flags or save candidate flags to -fact-flags.json. Never edits HTML.',
    inputSchema:{type:'object',required:['file_path'],additionalProperties:false,properties:{file_path:{type:'string'},reference_path:{type:'string'},flags:{type:'array',maxItems:80,items:{type:'object'}}}},
    annotations:{title:'Check document facts',readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false},
  },
  {
    name:'apply_text_correction',title:'Apply one wording correction',
    description:'Apply ONE human-confirmed wording edit to HTML (-corrected.html + -edits.json). Requires clean_rebuild PDF.',
    inputSchema:{type:'object',required:['file_path','expect_sha256','quote','replacement'],additionalProperties:false,properties:{file_path:{type:'string'},expect_sha256:{type:'string',pattern:'^[a-f0-9]{64}$'},quote:{type:'string',minLength:1,maxLength:500},replacement:{type:'string',minLength:1,maxLength:500},flag_fingerprint:{type:'string',pattern:'^[a-f0-9]{16}$'},flag_id:{type:'string',maxLength:64},confirmed_by:{type:'string',minLength:2,maxLength:200},note:{type:'string',maxLength:500}}},
    annotations:{title:'Apply one wording correction',readOnlyHint:false,destructiveHint:false,idempotentHint:false,openWorldHint:false},
  },
  {
    name:'pdf_remediate_build_batch_index',title:'Build batch review hub',
    description:'Build 00_START_HERE.html and check changes offline. Showcase extras add a private HTML/ZIP editor and optional package audit. Never publishes.',
    inputSchema:{type:'object',required:['dir_path'],additionalProperties:false,properties:{dir_path:{type:'string'},output_dir:{type:'string'},title:{type:'string',maxLength:160},subtitle:{type:'string',maxLength:600},accent_color:{type:'string',maxLength:16},contact_email:{type:'string',maxLength:200},noindex:{type:'boolean'},write_index_html:{type:'boolean'},write_readme:{type:'boolean'},include_showcase_extras:{type:'boolean'},include_website_kit:{type:'boolean'},audit_showcase_package:{type:'boolean'},check_freshness:{type:'boolean'},reviewed_versions:{type:'array',maxItems:500,items:{type:'string',pattern:'^[a-f0-9]{64}$'}},rebuild_version:{type:'string',pattern:'^[a-f0-9]{64}$'},website_base_url:{type:'string',maxLength:2048}}},
    annotations:{title:'Build batch review hub',readOnlyHint:false,destructiveHint:false,idempotentHint:true,openWorldHint:false},
  },
].flat();

// Opt-in Bar 2 Day-2 operations tools. Kept outside default TOOLS (50) so existing
// clients and MCPB manifest parity remain 100% unchanged unless ALLOFLOW_MCP_TOOLSETS
// explicitly includes "day2".
const OPT_IN_DAY2_TOOLS = [
  {
    name: 'day2_inspect_pdf_heuristics', title: 'Inspect messy PDF heuristics',
    description: 'Read-only deterministic detection for kerning/faux-bold, CID corruption, and scanned cues (preserves calendar/Snellen rows; never certifies conformance).',
    inputSchema: { type: 'object', required: ['text'], additionalProperties: false, properties: { text: { type: 'string', maxLength: 500000 }, has_images: { type: 'boolean' }, has_fonts: { type: 'boolean' }, page_count: { type: 'number', minimum: 0 }, preview_repair: { type: 'boolean' } } },
    annotations: { title: 'Inspect messy PDF heuristics', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_plan_ocr_route', title: 'Plan fail-closed OCR route',
    description: 'Deterministic offline OCR routing policy (missing packs disclosed explicitly; blocks external vision for student records; zero fabricated OCR text).',
    inputSchema: { type: 'object', required: ['doc_signals'], additionalProperties: false, properties: { doc_signals: { type: 'object' }, allow_external_vision: { type: 'boolean' }, contains_student_records: { type: 'boolean' }, opt_in_zero_retention_vision: { type: 'boolean' } } },
    annotations: { title: 'Plan fail-closed OCR route', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_intake_queue', title: 'Manage Day-2 intake queue',
    description: 'Local folder-backed intake queue (init, ingest, stale_check, decide, status, verify_log, render) with 3-stage role-gated sign-off and tamper-evident audit log.',
    inputSchema: { type: 'object', required: ['action', 'root_dir'], additionalProperties: false, properties: { action: { type: 'string', enum: ['init', 'ingest', 'stale_check', 'decide', 'status', 'verify_log', 'render'] }, root_dir: { type: 'string' }, dry_run: { type: 'boolean' }, id: { type: 'string', maxLength: 200 }, stage: { type: 'string', enum: ['drafter', 'reviewer', 'legal_approver'] }, decision: { type: 'string', enum: ['approved', 'rejected', 'needs_rework'] }, reviewer: { type: 'string', maxLength: 200 }, role: { type: 'string', maxLength: 100 }, notes: { type: 'string', maxLength: 4000 } } },
    annotations: { title: 'Manage Day-2 intake queue', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'day2_build_review_workbench', title: 'Build offline Review Workbench HTML',
    description: 'Generate self-contained zero-egress WORKBENCH.html from queue_state.json for non-technical human reviewers (fail-closed legal_approver guard, CSP-locked).',
    inputSchema: { type: 'object', required: ['root_dir'], additionalProperties: false, properties: { root_dir: { type: 'string' }, output_path: { type: 'string' }, title: { type: 'string', maxLength: 160 }, subtitle: { type: 'string', maxLength: 400 } } },
    annotations: { title: 'Build offline Review Workbench HTML', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_plan_cms_sync', title: 'Plan fail-closed CMS sync (dry-run)',
    description: 'Offline dry-run planner for Finalsite, WordPress, static hub (Cloudflare/Squarespace), or Google Drive intake URLs. Live apply writes remain disabled fail-closed.',
    inputSchema: { type: 'object', required: ['adapter', 'options'], additionalProperties: false, properties: { adapter: { type: 'string', enum: ['finalsite', 'wordpress', 'static_hub', 'drive_plan'] }, options: { type: 'object' }, apply: { type: 'boolean' } } },
    annotations: { title: 'Plan fail-closed CMS sync (dry-run)', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_check_runtime_prerequisites', title: 'Check offline runtime prerequisites',
    description: 'Read-only runtime doctor probing Node, Java, Playwright/Chromium, local Tesseract, Python (pdfplumber/pypdfium2), veraPDF, and epubcheck availability (zero egress, never installs or certifies).',
    inputSchema: { type: 'object', additionalProperties: false, properties: {} },
    annotations: { title: 'Check offline runtime prerequisites', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_auto_rescue_messy_pdf', title: 'Auto-rescue messy PDF HTML/tables',
    description: 'Path-guarded offline de-kerning (preserving weekday/Snellen/code/math) and optional pdfplumber table recovery into accessible draft HTML (zero fabricated text; never certifies conformance).',
    inputSchema: { type: 'object', required: ['html_path'], additionalProperties: false, properties: { html_path: { type: 'string' }, pdf_path: { type: 'string' }, output_html_path: { type: 'string' }, enable_table_rescue: { type: 'boolean' }, enable_de_kerning: { type: 'boolean' }, force_table_rescue: { type: 'boolean' }, expects_tables: { type: 'boolean' } } },
    annotations: { title: 'Auto-rescue messy PDF HTML/tables', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_run_local_ocr', title: 'Run local offline OCR route',
    description: 'Path-guarded strictly offline Tesseract OCR with 90/180/270 orientation rescue. Hard-blocks external vision and student/FERPA docs; keeps so/ach/ln/rw fail-closed without fabricating text.',
    inputSchema: { type: 'object', required: ['doc_signals'], additionalProperties: false, properties: { doc_signals: { type: 'object' }, pdf_path: { type: 'string' }, page_image_paths: { type: 'array', items: { type: 'string' } }, output_html_path: { type: 'string' }, contains_student_records: { type: 'boolean' }, min_confidence_for_orientation_retry: { type: 'number', minimum: 0, maximum: 100 }, min_draft_confidence: { type: 'number', minimum: 0, maximum: 100 } } },
    annotations: { title: 'Run local offline OCR route', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'day2_run_remediation', title: 'Run Day-2 queue auto-remediation',
    description: 'Path-guarded turnkey remediation over queued Day-2 intake items (dry-run, stale rebuild, opt-in local OCR). Never auto-approves; keeps OCR_DRAFT_NEEDS_PROOFREAD blocked until human sign-off.',
    inputSchema: { type: 'object', required: ['root_dir'], additionalProperties: false, properties: { root_dir: { type: 'string' }, ids: { type: 'array', items: { type: 'string' } }, dry_run: { type: 'boolean' }, rebuild_stale: { type: 'boolean' }, allow_local_ocr: { type: 'boolean' } } },
    annotations: { title: 'Run Day-2 queue auto-remediation', readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
  },
  {
    name: 'day2_analyze_review_hotspots', title: 'Analyze human-review hotspots in HTML',
    description: 'Path-guarded deterministic detector for draft alt text, rescued tables, low-confidence OCR, form controls, ungrouped radios/checkboxes, kerning artifacts, placeholders, and external links. Optionally writes an accessible collapsible overlay HTML; never certifies conformance.',
    inputSchema: { type: 'object', required: ['html_path'], additionalProperties: false, properties: { html_path: { type: 'string' }, output_html_path: { type: 'string' }, max_items: { type: 'number', minimum: 10, maximum: 200 } } },
    annotations: { title: 'Analyze human-review hotspots in HTML', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_generate_speech_walkthrough', title: 'Generate simulated speech walkthrough',
    description: 'Path-guarded chapter-tagged simulated screen-reader speech walkthrough (150 WPM / 325 WPM) with optional offline HTML and JSON outputs. Advisory only; never substitutes for human NVDA/JAWS/VoiceOver testing or certifies conformance.',
    inputSchema: { type: 'object', required: ['html_path'], additionalProperties: false, properties: { html_path: { type: 'string' }, output_html_path: { type: 'string' }, output_json_path: { type: 'string' }, max_items: { type: 'number', minimum: 10, maximum: 200 } } },
    annotations: { title: 'Generate simulated speech walkthrough', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_evaluate_decision_rubric', title: 'Evaluate advisory decision rubric',
    description: 'Zero-egress-by-default provider-agnostic decision triage (offline_heuristic default, opt-in gemini-decision-1 or gpt-6-luna with strict FERPA/student-record hard block). Advisory only; never auto-approves publish or certifies conformance.',
    inputSchema: { type: 'object', additionalProperties: false, properties: { html_path: { type: 'string' }, html: { type: 'string', maxLength: 500000 }, rubric: { type: 'string', enum: ['document_triage', 'image_role', 'qa_risk'] }, provider: { type: 'string', enum: ['auto', 'offline_heuristic', 'gemini_decision', 'openai_decision'] }, enable_decision_model: { type: 'boolean' }, contains_student_record: { type: 'boolean' }, is_ferpa: { type: 'boolean' }, is_public_non_ferpa: { type: 'boolean' } } },
    annotations: { title: 'Evaluate advisory decision rubric', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'create_accessible_form', title: 'Create accessible fillable HTML5 form',
    description: 'Generate a local-only WCAG 2.2 AA fillable HTML5 intake/referral form from a structured sections spec with fieldset/legend, explicit labels, aria-describedby hints, live error summary, Print/Save PDF, and Download .txt summary. Optionally writes inside ALLOFLOW_MCP_ALLOWED_ROOTS; never transmits form data or certifies conformance.',
    inputSchema: {
      type: 'object',
      required: ['sections'],
      additionalProperties: false,
      properties: {
        title: { type: 'string', maxLength: 240 },
        subtitle: { type: 'string', maxLength: 500 },
        org_name: { type: 'string', maxLength: 200 },
        lang: { type: 'string', maxLength: 32 },
        dir: { type: 'string', enum: ['ltr', 'rtl'] },
        accent_color: { type: 'string', maxLength: 16 },
        back_href: { type: 'string', maxLength: 500 },
        back_label: { type: 'string', maxLength: 200 },
        source_url: { type: 'string', maxLength: 1000 },
        source_finding_note: { type: 'string', maxLength: 1000 },
        privacy_note: { type: 'string', maxLength: 1000 },
        include_low_vision_toolbar: { type: 'boolean' },
        output_html_path: { type: 'string' },
        sections: {
          type: 'array',
          minItems: 1,
          maxItems: 50,
          items: {
            type: 'object',
            additionalProperties: false,
            properties: {
              id: { type: 'string', maxLength: 80 },
              legend: { type: 'string', maxLength: 240 },
              description: { type: 'string', maxLength: 1000 },
              fields: {
                type: 'array',
                maxItems: 80,
                items: {
                  type: 'object',
                  additionalProperties: false,
                  properties: {
                    id: { type: 'string', maxLength: 80 },
                    name: { type: 'string', maxLength: 80 },
                    label: { type: 'string', maxLength: 300 },
                    type: { type: 'string', enum: ['text', 'email', 'tel', 'date', 'number', 'url', 'textarea', 'select', 'checkbox', 'checkbox-group', 'radio-group'] },
                    required: { type: 'boolean' },
                    hint: { type: 'string', maxLength: 500 },
                    autocomplete: { type: 'string', maxLength: 80 },
                    rows: { type: 'number', minimum: 1, maximum: 20 },
                    min: { type: 'number' },
                    max: { type: 'number' },
                    maxlength: { type: 'number', minimum: 1, maximum: 10000 },
                    options: {
                      type: 'array',
                      maxItems: 200,
                      items: {
                        oneOf: [
                          { type: 'string', maxLength: 200 },
                          { type: 'object', additionalProperties: false, properties: { value: { type: 'string', maxLength: 200 }, label: { type: 'string', maxLength: 300 } } },
                        ],
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    annotations: { title: 'Create accessible fillable HTML5 form', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_monitor_site_pdfs', title: 'Monitor site PDFs for delta changes',
    description: 'SSRF/XXE-guarded sitemap and HTML PDF discovery, snapshot diffing, and dry-run Day-2 queue bridge. Advisory only.',
    inputSchema: {
      type: 'object',
      required: ['mode'],
      additionalProperties: false,
      properties: {
        mode: { type: 'string', enum: ['discover', 'diff', 'enqueue'] },
        seed_url: { type: 'string', maxLength: 1000 },
        allowed_hosts: { type: 'array', maxItems: 20, items: { type: 'string', maxLength: 200 } },
        max_pages: { type: 'number', minimum: 1, maximum: 50 },
        max_pdfs: { type: 'number', minimum: 1, maximum: 500 },
        previous_snapshot_path: { type: 'string' },
        current_snapshot_path: { type: 'string' },
        queue_root_dir: { type: 'string' },
        source_label: { type: 'string', maxLength: 80 },
        dry_run: { type: 'boolean' },
      },
    },
    annotations: { title: 'Monitor site PDFs for delta changes', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: true },
  },
  {
    name: 'day2_evaluate_visual_fidelity', title: 'Evaluate dual-output visual fidelity',
    description: 'Zero-dep dual-output brand-preserved PDF planner and RGBA SSIM/edge-clipping gate. Advisory only; never certifies conformance.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        mode: { type: 'string', enum: ['plan', 'evaluate'] },
        original_layout_available: { type: 'boolean' },
        web_companion_available: { type: 'boolean' },
        min_ssim: { type: 'number', minimum: 0.5, maximum: 1 },
        width: { type: 'number', minimum: 1, maximum: 4096 },
        height: { type: 'number', minimum: 1, maximum: 4096 },
        original_rgba_base64: { type: 'string', maxLength: 25165824 },
        tagged_rgba_base64: { type: 'string', maxLength: 25165824 },
        edge_px: { type: 'number', minimum: 1, maximum: 16 },
      },
    },
    annotations: { title: 'Evaluate dual-output visual fidelity', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];
const OPT_IN_DAY2_TOOL_NAMES = new Set(OPT_IN_DAY2_TOOLS.map((t) => t.name));

// Additional opt-in compliance & offline OCR inspection tools (enabled via ALLOFLOW_MCP_TOOLSETS=...,compliance).
// Kept outside default TOOLS (50) and OPT_IN_DAY2_TOOLS (15) so existing 50/65 tool-count contracts remain unchanged.
const OPT_IN_COMPLIANCE_TOOLS = [
  {
    name: 'day2_build_title_ii_evidence_binder',
    title: 'Build DOJ Title II Evidence Binder',
    description: 'Generate an offline, printable, zero-JS WCAG 2.2 AA TITLE_II_EVIDENCE_BINDER.html + manifest JSON from a showcase package and/or Day-2 queue directory. Advisory only; never certifies conformance.',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        package_dir: { type: 'string' },
        queue_dir: { type: 'string' },
        org_name: { type: 'string', maxLength: 200 },
        contact_email: { type: 'string', maxLength: 200 },
        output_path: { type: 'string' },
      },
    },
    annotations: { title: 'Build DOJ Title II Evidence Binder', readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
  {
    name: 'day2_list_ocr_language_packs',
    title: 'List offline OCR language packs',
    description: 'Read-only inventory of allowlisted offline Tesseract tessdata_fast packs across bundled vendor/tessdata, local cache, and ALLOFLOW_TESSDATA_DIR (zero network egress).',
    inputSchema: {
      type: 'object',
      additionalProperties: false,
      properties: {
        include_missing: { type: 'boolean' },
      },
    },
    annotations: { title: 'List offline OCR language packs', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  },
];
const OPT_IN_COMPLIANCE_TOOL_NAMES = new Set(OPT_IN_COMPLIANCE_TOOLS.map((t) => t.name));
const ALL_OPT_IN_TOOLS = OPT_IN_DAY2_TOOLS.concat(OPT_IN_COMPLIANCE_TOOLS);
const ALL_OPT_IN_TOOL_NAMES = new Set(ALL_OPT_IN_TOOLS.map((t) => t.name));
const ALL_REGISTERED_TOOLS = TOOLS.concat(ALL_OPT_IN_TOOLS);

// Opt-in toolset filtering (ALLOFLOW_MCP_TOOLSETS=core,audit,export,edit,fact_review,agent,narration,authoring,jobs,setup,day2,compliance,quick,auditor).
// Unset or 'all' exposes the default 50 tools so existing clients and MCPB manifest parity remain 100% unchanged.
const TOOLSET_GROUPS = {
  setup: ['remediation_capabilities', 'remediation_verify_key', 'remediation_selftest', 'remediation_setup'],
  core: ['pdf_remediate', 'pdf_remediate_start', 'pdf_batch_remediate_start', 'pdf_batch_audit_start', 'pdf_remediate_from_scoreboard_start', 'pdf_release_held_tagged_pdf', 'pdf_remediate_build_batch_index'],
  jobs: ['remediation_job_status', 'remediation_job_result', 'remediation_job_diagnostics', 'remediation_job_cancel'],
  agent: ['pdf_remediate_agent_start', 'remediation_agent_requests', 'remediation_agent_respond', 'remediation_agent_respond_batch', 'remediation_agent_runs', 'remediation_agent_resume', 'remediation_agent_cancel', 'pdf_remediate_build_batch_index'],
  audit: ['pdf_audit', 'audit_html', 'audit_two_engines', 'pdf_validate_ua', 'check_document_structure', 'extract_document_text', 'pdf_read_annotations', 'check_document_facts'],
  edit: ['outline_accessible_html', 'edit_accessible_html', 'apply_text_correction', 'pdf_finalize_edited_html', 'pdf_finalize_edited_html_start', 'fix_contrast', 'redact_document', 'detect_form_fields', 'apply_form_fields'],
  fact_review: ['check_document_facts', 'apply_text_correction', 'pdf_finalize_edited_html', 'pdf_finalize_edited_html_start'],
  export: ['export_accessible_office', 'export_alt_format', 'generate_conformance_report', 'pdf_remediate_build_batch_index'],
  narration: ['document_narration_preflight', 'document_narration_voices', 'document_narrate_start', 'remediation_agent_runs', 'remediation_agent_requests', 'remediation_agent_resume', 'remediation_agent_cancel'],
  authoring: ['generate_resource_pack', 'describe_images', 'transcribe_media', 'translate_accessible_html', 'simplify_accessible_html'],
  day2: OPT_IN_DAY2_TOOLS.map((t) => t.name),
  compliance: OPT_IN_COMPLIANCE_TOOLS.map((t) => t.name),
  // Low-token curated workflow presets (~3.5K-4.5K tokens instead of ~15.5K for all 50 tools).
  quick: [
    'remediation_capabilities', 'remediation_setup', 'remediation_selftest',
    'pdf_remediate_agent_start', 'remediation_agent_requests', 'remediation_agent_respond_batch',
    'remediation_agent_runs', 'remediation_agent_resume', 'remediation_agent_cancel',
    'pdf_validate_ua', 'pdf_remediate_build_batch_index',
  ],
  auditor: [
    'remediation_capabilities', 'remediation_setup',
    'pdf_audit', 'audit_html', 'audit_two_engines', 'pdf_validate_ua',
    'check_document_structure', 'extract_document_text', 'pdf_read_annotations', 'check_document_facts',
  ],
};
const TOOLSET_ALIASES = Object.freeze({
  remediate: 'core',
  remediation: 'core',
  narrate: 'narration',
  agent_bridge: 'agent',
  keyless: 'quick',
});
function parseActiveToolsets(raw) {
  const rawStr = String(raw || '').trim();
  if (!rawStr || /^\$\{user_config\.[^}]+\}$/i.test(rawStr)) return null;
  const tokens = rawStr
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter((s) => s && !/^\$\{user_config\.[^}]+\}$/i.test(s));
  if (!tokens.length) return null;
  if (tokens.includes('all')) {
    const extras = tokens.filter((t) => t !== 'all');
    if (!extras.length) return null;
    const valid = new Set(['setup', 'core', 'jobs', 'agent', 'audit', 'edit', 'fact_review', 'export', 'narration', 'authoring']);
    const unknown = [];
    for (const tok of extras) {
      if (Object.prototype.hasOwnProperty.call(TOOLSET_GROUPS, tok)) valid.add(tok);
      else if (Object.prototype.hasOwnProperty.call(TOOLSET_ALIASES, tok)) valid.add(TOOLSET_ALIASES[tok]);
      else unknown.push(tok);
    }
    if (unknown.length) {
      process.stderr.write('[alloflow-remediation-mcp] WARNING: Unknown ALLOFLOW_MCP_TOOLSETS token(s): ' + unknown.join(', ') + ' — failing closed to setup tools only.\n');
      return new Set(['setup']);
    }
    return valid;
  }
  const valid = new Set();
  const unknown = [];
  for (const tok of tokens) {
    if (Object.prototype.hasOwnProperty.call(TOOLSET_GROUPS, tok)) {
      valid.add(tok);
    } else if (Object.prototype.hasOwnProperty.call(TOOLSET_ALIASES, tok)) {
      const target = TOOLSET_ALIASES[tok];
      valid.add(target);
      process.stderr.write('[alloflow-remediation-mcp] WARNING: ALLOFLOW_MCP_TOOLSETS alias "' + tok + '" is deprecated; use "' + target + '" instead.\n');
    } else {
      unknown.push(tok);
    }
  }
  if (unknown.length) {
    process.stderr.write('[alloflow-remediation-mcp] WARNING: Unknown ALLOFLOW_MCP_TOOLSETS token(s): ' + unknown.join(', ') + ' — failing closed to setup tools only.\n');
    return new Set(['setup']);
  }
  valid.add('setup'); // Always retain capabilities/setup discovery tools
  return valid;
}

// Ensure every registered tool explicitly declares `annotations.title` and `annotations.idempotentHint`.
const IDEMPOTENT_WRITE_TOOLS = new Set(['remediation_setup', 'remediation_job_cancel', 'remediation_agent_cancel', 'pdf_remediate_build_batch_index']);
for (const tool of ALL_REGISTERED_TOOLS) {
  if (!tool.annotations) tool.annotations = {};
  if (!tool.annotations.title) tool.annotations.title = tool.title || tool.name;
  if (typeof tool.annotations.idempotentHint !== 'boolean') {
    tool.annotations.idempotentHint = Boolean(tool.annotations.readOnlyHint || IDEMPOTENT_WRITE_TOOLS.has(tool.name));
  }
}

const GEMINI_REQUIRED_TOOL_NAMES = Object.freeze([
  'describe_images',
  'transcribe_media',
  'translate_accessible_html',
  'simplify_accessible_html',
  'audit_html',
  'pdf_audit',
  'pdf_remediate',
  'pdf_remediate_start',
  'pdf_batch_audit_start',
  'pdf_batch_remediate_start',
  'pdf_remediate_from_scoreboard_start',
]);
const GEMINI_REQUIRED_TOOL_SET = new Set(GEMINI_REQUIRED_TOOL_NAMES);
// Listed above because they DO send content to Gemini when a key exists; these still run in a
// reduced, model-free form without one (audit_html: axe + Equal Access, AI rubric not-run).
const GEMINI_OPTIONAL_TOOL_NAMES = Object.freeze(['audit_html']);
const KEYLESS_TOOL_NAMES = Object.freeze(
  TOOLS.map((tool) => tool.name).filter((name) => !GEMINI_REQUIRED_TOOL_SET.has(name))
);

// Keyless is an account/cost classification, not a privacy classification. Keep these
// dependency-download exceptions explicit so clients can distinguish "no document egress"
// from "no network request at all". The remaining keyless tools use only local files,
// bundled assets, local processes, and (for selftest) loopback HTTP.
const PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_NAMES = Object.freeze([
  'remediation_setup',
  'document_narrate_start',
  'pdf_remediate_agent_start',
  'remediation_agent_resume',
  'pdf_finalize_edited_html',
  'pdf_finalize_edited_html_start',
]);
const PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_SET = new Set(PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_NAMES);

// A third network shape, distinct from both: contacts the Gemini API using ONLY the
// configured key, to test whether that key works. No document content is sent, so
// listing it under geminiDocumentEgressToolNames would be a false privacy claim, and
// listing it as offline would be a false network claim.
// Self-serve setup, returned in tool output rather than left in a README the
// assistant relaying this may never have read. The ordering is deliberate: both
// recommended options keep the key OUT of any file an assistant routinely reads,
// which the `claude mcp add --env` / `claude_desktop_config.json` "env" route
// does not.
const KEY_SETUP_HINT = [
  'A Gemini key is OPTIONAL; full keyless AI remediation already uses your client model. To choose Gemini instead:',
  '(1) get a free key at https://aistudio.google.com/app/apikey (no credit card, about two minutes);',
  '(2) supply it EITHER by setting the GEMINI_API_KEY environment variable in your OS/shell,',
  'OR by writing GEMINI_API_KEY=<value> into a file OUTSIDE this repository and setting',
  'ALLOFLOW_MCP_ENV_PATH to that file path;',
  '(3) call remediation_verify_key to confirm it works.',
  'Do NOT paste the key into this conversation, and avoid putting it in an MCP client config',
  '"env" block — both leave the secret in text an assistant can read.',
  'Free-tier prompts may be used by the provider to improve their products and have daily caps,',
  'so prefer the no-key tools for student-identifiable documents.',
].join(' ');

const CREDENTIAL_CHECK_TOOL_NAMES = Object.freeze(['remediation_verify_key']);
const CREDENTIAL_CHECK_TOOL_SET = new Set(CREDENTIAL_CHECK_TOOL_NAMES);

const OFFLINE_TOOL_NAMES = Object.freeze(
  KEYLESS_TOOL_NAMES.filter(
    (name) => !PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_SET.has(name) && !CREDENTIAL_CHECK_TOOL_SET.has(name)
  )
);

// Explicit privacy classification for every opt-in Day-2 & Compliance tool so enabling
// ALLOFLOW_MCP_TOOLSETS=all,day2[,compliance] never leaves any active tool unclassified.
const OPT_IN_CONDITIONAL_EGRESS_TOOL_NOTES = Object.freeze({
  day2_monitor_site_pdfs: 'In mode="discover", fetches public HTTPS sitemaps/HTML pages on explicitly allowlisted hosts (no local document text sent); modes "diff" and "enqueue" are strictly offline.',
  day2_evaluate_decision_rubric: 'Defaults strictly offline (offline_heuristic). Only when enable_decision_model=true AND non-FERPA/non-student document, sends bounded rubric features to the opted-in decision model.',
});
const OPT_IN_OFFLINE_TOOL_NAMES = Object.freeze(
  ALL_OPT_IN_TOOLS.map((t) => t.name).filter((name) => !Object.prototype.hasOwnProperty.call(OPT_IN_CONDITIONAL_EGRESS_TOOL_NOTES, name))
);
const OPT_IN_NETWORK_CAPABLE_TOOL_NAMES = Object.freeze(
  Object.keys(OPT_IN_CONDITIONAL_EGRESS_TOOL_NOTES)
);

function classifyActiveTools(listedTools) {
  const names = (Array.isArray(listedTools) ? listedTools : TOOLS).map((t) => (typeof t === 'string' ? t : t.name));
  const activeSet = new Set(names);
  const geminiRequired = names.filter((n) => GEMINI_REQUIRED_TOOL_SET.has(n));
  const keyless = names.filter((n) => !GEMINI_REQUIRED_TOOL_SET.has(n));
  const publicDep = names.filter((n) => PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_SET.has(n));
  const credCheck = names.filter((n) => CREDENTIAL_CHECK_TOOL_SET.has(n));
  const conditionalOptIn = names.filter((n) => Object.prototype.hasOwnProperty.call(OPT_IN_CONDITIONAL_EGRESS_TOOL_NOTES, n));
  const offline = keyless.filter(
    (n) => !PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_SET.has(n)
      && !CREDENTIAL_CHECK_TOOL_SET.has(n)
      && !Object.prototype.hasOwnProperty.call(OPT_IN_CONDITIONAL_EGRESS_TOOL_NOTES, n)
  );
  const conditionalNotes = {};
  if (activeSet.has('document_narrate_start')) {
    conditionalNotes.document_narrate_start = 'When narration_provider="gemini" is explicitly selected, narration segment text is sent to the Google Gemini TTS API.';
  }
  if (activeSet.has('pdf_remediate_agent_start')) {
    conditionalNotes.pdf_remediate_agent_start = 'When google_url is passed, the public Google file ID is fetched from docs.google.com / drive.google.com / *.googleusercontent.com; when narration_provider="gemini" is selected, narration segment text is sent to the Google Gemini TTS API.';
  }
  for (const n of conditionalOptIn) {
    conditionalNotes[n] = OPT_IN_CONDITIONAL_EGRESS_TOOL_NOTES[n];
  }
  return {
    keylessToolNames: keyless,
    geminiRequiredToolNames: geminiRequired,
    offlineToolNames: offline,
    publicDependencyDownloadToolNames: publicDep,
    credentialCheckToolNames: credCheck,
    conditionalOptInNetworkToolNames: conditionalOptIn,
    conditionalDocumentEgressToolNames: conditionalNotes,
  };
}

// Fail closed if a future tool (default or opt-in) is added without a data-handling classification.
const PRIVACY_CLASSIFIED_TOOL_NAMES = new Set([
  ...OFFLINE_TOOL_NAMES,
  ...PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_NAMES,
  ...CREDENTIAL_CHECK_TOOL_NAMES,
  ...GEMINI_REQUIRED_TOOL_NAMES,
]);
if (PRIVACY_CLASSIFIED_TOOL_NAMES.size !== TOOLS.length || TOOLS.some((tool) => !PRIVACY_CLASSIFIED_TOOL_NAMES.has(tool.name))) {
  throw new Error('Every MCP tool must have exactly one data-handling classification.');
}
const ALL_PRIVACY_CLASSIFIED_NAMES = new Set([
  ...PRIVACY_CLASSIFIED_TOOL_NAMES,
  ...OPT_IN_OFFLINE_TOOL_NAMES,
  ...OPT_IN_NETWORK_CAPABLE_TOOL_NAMES,
]);
if (ALL_PRIVACY_CLASSIFIED_NAMES.size !== ALL_REGISTERED_TOOLS.length || ALL_REGISTERED_TOOLS.some((tool) => !ALL_PRIVACY_CLASSIFIED_NAMES.has(tool.name))) {
  throw new Error('Every registered default and opt-in MCP tool must have exactly one data-handling classification.');
}

// ── Output schemas ──────────────────────────────────────────────────────────
// Every tool returns structuredContent, and until now none said what shape it had — so a caller
// had to guess that `verdict`, `aiVerificationIncomplete` and `integrityWarning` even exist.
// Publishing the shape is what makes the honesty surfaces consumable instead of decorative.
//
// Deliberately permissive: additionalProperties stays open (the pipeline's summary carries more
// than is worth pinning here) and `required` lists only fields present on EVERY branch. The job
// tools answer either a payload or an in-band {ok:false,error}, which share no field, so they
// declare properties and require nothing — a schema that lied about a branch would be worse than
// no schema at all.
const obj = (properties, required) => ({ type: 'object', properties, ...(required && required.length ? { required } : {}) });
const strictObj = (properties, required, nullable) => ({
  type: nullable ? ['object', 'null'] : 'object',
  properties,
  additionalProperties: false,
  ...(required && required.length ? { required } : {}),
});
const S_NUM = { type: 'number' };
const S_STR = { type: 'string' };
const S_BOOL = { type: 'boolean' };
const S_NULLABLE_NUM = { type: ['number', 'null'], minimum: 0, maximum: 1000000 };
const S_NULLABLE_BOOL = { type: ['boolean', 'null'] };
const S_JOB_START = obj({ jobId: S_STR, status: S_STR, files: S_NUM, note: S_STR }, ['jobId', 'status']);
const S_AUDIT = obj({
  score: S_NUM,
  summary: S_STR, documentLanguage: { type: ['string', 'null'] },
  isScanned: S_BOOL, hasSearchableText: S_BOOL, pageCount: { type: ['number', 'null'] },
  hasVectorMath: S_BOOL,
  issueCounts: obj({ critical: S_NUM, serious: S_NUM, moderate: S_NUM, minor: S_NUM }),
  issues: { type: 'array', items: obj({ issue: S_STR, wcag: S_STR, severity: S_STR }) },
});
const S_REMEDIATE = obj({
  input: S_STR,
  files: obj({ accessibleHtml: S_STR, taggedPdf: S_STR, heldTaggedPdf: S_STR, report: S_STR, completionManifest: S_STR }),
  resources: { type: 'array' },
  verdict: strictObj({
    level: { type: 'string', enum: ['ready', 'caution', 'review'] },
    reviewCount: S_NUM,
    cautionCount: S_NUM,
  }, ['level', 'reviewCount', 'cautionCount'], true),
  beforeScore: { type: ['number', 'null'] }, afterScore: { type: ['number', 'null'] },
  aiVerificationIncomplete: S_NULLABLE_BOOL,
  contentCoverage: {}, integrityWarning: {},
  ...Verification.CANDIDATE_REJECTION_SCHEMA,
  verificationState: { type: ['string', 'null'], enum: ['complete', 'complete-for-tested-scope', 'partial', 'review-required', 'unavailable', null] },
  remainingAxeViolations: S_NULLABLE_NUM,
  remainingEqualAccessFailures: S_NULLABLE_NUM,
  taggedPdfDelivery: strictObj({
    ok: S_BOOL,
    code: {
      type: 'string',
      enum: ['verified', 'typeset-content-dropped', 'roundtrip-unavailable', 'roundtrip-failed', 'validator-unavailable', 'validator-error', 'validator-failed', 'validator-not-requested', 'ocr-text-layer-incomplete', 'delivery-verdict-unavailable', 'image_descriptions_require_review'],
    },
  }, ['ok', 'code'], true),
  taggedPdfExportMode: { type: ['string', 'null'], enum: ['original_layout', 'clean_rebuild', null] },
  taggedPdfReadingNotes: { type: 'array', items: S_STR },
  verificationChecks: {}, verification: {},
  activeContentScanVerified: S_NULLABLE_BOOL,
  activeContentDetected: S_NULLABLE_BOOL,
  imageReview: {}, layoutReview: {}, sourceHtmlSha256: S_STR,
  pdfUa: {}, reviewRequired: S_BOOL, deliveryStatus: S_STR,
  comprehensiveQa: {}, autoMessyPdfAudit: {}, note: S_STR,
}, ['input', 'files']);
const S_JOB_VIEW = obj({
  ok: S_BOOL, error: S_STR, jobId: S_STR, kind: S_STR,
  status: { type: 'string', enum: ['queued', 'running', 'completed', 'failed', 'cancelled', 'interrupted'] },
  createdAt: S_STR, startedAt: { type: ['string', 'null'] }, finishedAt: { type: ['string', 'null'] },
  progress: obj({}), resultAvailable: S_BOOL, partial: S_BOOL, result: {},
});

const OUTPUT_SCHEMAS = {
  remediation_capabilities: obj({
    ready: S_BOOL,
    readyMeans: S_STR,
    fullAiPipelineReady: S_BOOL,
    keylessModeAvailable: S_BOOL,
    keylessToolNames: { type: 'array', items: S_STR },
    geminiRequiredToolNames: { type: 'array', items: S_STR },
    dataHandling: obj({}),
    onboarding: obj({}),
    geminiKeyPresent: S_BOOL,
    connectorVersion: S_STR,
    javaAvailable: S_BOOL,
    playwrightAvailable: S_BOOL,
    chromiumInstalled: S_BOOL,
    vendorAssets: obj({}),
    pipelineModulesPresent: obj({}),
    activeToolsets: { type: 'array', items: S_STR },
    availableToolsets: { type: 'array', items: S_STR },
    networkEgress: { type: 'array', items: S_STR },
  }, ['ready']),
  remediation_verify_key: obj({
    state: { type: 'string', enum: ['no-key', 'valid', 'valid-but-quota-exhausted', 'invalid', 'unreachable'] },
    keyWorks: S_NULLABLE_BOOL,
    checked: S_BOOL, checkedAt: S_STR,
    geminiKeySource: S_STR,
    detail: S_STR,
    setup: S_STR,
    documentContentSent: S_BOOL,
  }, ['state', 'keyWorks', 'checked', 'documentContentSent']),
  remediation_selftest: obj({
    ok: S_BOOL,
    stage: S_STR,
    hint: S_STR, error: S_STR, durationMs: S_NUM, modelCalls: S_NUM,
    checks: obj({ browserLaunched: S_BOOL, modulesBooted: S_BOOL, auditAccepted: S_BOOL, remediationStarted: S_BOOL, contentPreserved: S_BOOL }),
    beforeScore: {}, afterScore: {}, note: S_STR,
  }, ['ok', 'stage']),
  remediation_setup: obj({ ok: S_BOOL, installed: S_BOOL, alreadyInstalled: S_BOOL, error: S_STR, note: S_STR }, ['ok']),
  audit_two_engines: obj({
    input: S_STR, axe: {}, equalAccess: {}, equalAccessError: {type:['string','null']}, checks: {}, engineErrors: {}, scope: S_STR,
    onlyAxe: { type: 'array', items: S_STR }, onlyEqualAccess: { type: 'array', items: S_STR },
    disagreements: S_NUM, layoutAudit: {}, note: S_STR,
  }, ['input', 'axe']),
  check_document_structure: obj({
    input: S_STR, output: S_STR, repairedOutput: S_STR, structuralRepair: {}, characters: S_NUM, headingCounts: {},
    headingSkips: S_NUM,
    headingIssue: {}, reviewStatus: S_STR, note: S_STR,
  }, ['input', 'characters']),
  pdf_read_annotations: obj({
    input: S_STR, pages: { type: ['number', 'null'] }, annotationCount: S_NUM, annotations: { type: 'array' }, html: {}, scanReading: {}, markedUpCopy: S_BOOL, note: S_STR, next: S_STR,
  }, ['input', 'annotationCount', 'annotations']),
  outline_accessible_html: obj({
    input: S_STR, htmlSha256: S_STR, bytes: S_NUM, document: {}, items: { type: 'array' }, matching: S_NUM, truncated: S_BOOL, note: S_STR, imageReview: {}, layoutReview: {},
  }, ['input', 'htmlSha256', 'items']),
  edit_accessible_html: obj({
    input: S_STR, inputSha256: S_STR, output: S_STR, editLog: S_STR, htmlSha256: S_STR, bytes: S_NUM, applied: S_NUM, changes: { type: 'array' },
    words: {}, headingSkips: { type: 'array' }, warnings: { type: 'array' }, dryRun: S_BOOL, note: S_STR, next: S_STR, imageReview: {}, layoutReview: {},
  }, ['input', 'applied', 'changes']),
  redact_document: obj({
    input: S_STR, output: S_STR, redactionCount: S_NUM, redacted: {},
    clean: S_BOOL,
    leaks: { type: 'array' }, note: S_STR,
  }, ['input', 'output', 'clean']),
  extract_document_text: obj({
    input: S_STR, output: S_STR, kind: S_STR, characters: S_NUM,
    method: { type: ['string', 'null'] }, error: S_STR, mediaImages: S_NUM, text: S_STR, note: S_STR,
    sourceImages: {}, visualReview: {}, sourceTables: {}, wordControls: {}, reviewRequired: S_BOOL,
    pageCount: { type: ['number', 'null'] }, isScanned: S_NULLABLE_BOOL,
    textLayerUsable: S_BOOL, hasVectorMath: S_BOOL,
  }, ['input', 'kind', 'characters']),
  detect_form_fields: obj({
    input: S_STR, count: S_NUM, unlabelled: S_NUM, blanks: { type: 'array' }, note: S_STR,
  }, ['input', 'count']),
  apply_form_fields: obj({ input: S_STR, output: S_STR, applied: S_NUM, bytes: S_NUM }, ['input', 'output']),
  simplify_accessible_html: obj({ input: S_STR, output: S_STR, bytes: S_NUM, note: S_STR }, ['input', 'output']),
  transcribe_media: obj({
    input: S_STR, output: S_STR, mode: S_STR, words: S_NUM, note: S_STR,
  }, ['input', 'output']),
  translate_accessible_html: obj({
    input: S_STR, output: S_STR, targetLanguage: S_STR, translationRecord: S_STR, bytes: S_NUM, note: S_STR,
  }, ['input', 'output']),
  fix_contrast: obj({
    input: S_STR, output: S_STR, changed: S_BOOL,
    styleFixes: { type: ['number', 'null'] },
    axeBefore: {}, axeAfter: {}, contrastFindings: {},
    evidence: S_STR,
  }, ['input', 'output']),
  generate_conformance_report: obj({
    output: S_STR, bytes: S_NUM, format: S_STR, generator: S_STR, pdfUaIncluded: S_BOOL, pdfUaProfile: S_STR, disclaimer: S_STR, note: S_STR,
  }, ['output']),
  generate_resource_pack: obj({
    input: S_STR, output: S_STR, bytes: S_NUM, resourcesRequested: S_NUM,
    worksheet: S_BOOL, modelFree: S_BOOL, generator: S_STR, note: S_STR,
  }, ['input', 'output', 'resourcesRequested']),
  describe_images: obj({
    input: S_STR, output: S_STR, classified: S_NUM, equations: S_NUM, charts: S_NUM,
    visionCalls: S_NUM, dedupedCopies: S_NUM, note: S_STR, imageReview: {}, layoutReview: {}, imageRetry: {},
  }, ['input', 'output']),
  export_accessible_office: obj({
    input: S_STR, output: S_STR, format: { type: 'string', enum: ['docx', 'odt'] },
    bytes: S_NUM, counts: {}, note: S_STR,
  }, ['input', 'output', 'format']),
  export_alt_format: obj({
    input: S_STR, output: { type: ['string', 'null'] }, format: { type: 'string', enum: ['epub', 'daisy', 'brf', 'before_after', 'bundle'] },
    dryRun: S_BOOL, bytes: S_NUM, modelFree: S_BOOL,
    valid: S_BOOL, reviewRequired: S_BOOL, deliveryStatus: S_STR,
    manifestPath: S_STR, artifacts: {}, warnings: { type: 'array' }, note: S_STR,
  }, ['input', 'output', 'format']),
  pdf_audit: S_AUDIT,
  pdf_validate_ua: obj({
    input: S_STR, mode: { type: 'string', enum: ['single', 'batch'] }, standard: S_STR, validator: S_STR,
    compliant: S_BOOL, failedChecks: S_NUM, failedRuleCount: S_NUM, failedRules: { type: 'array' }, passedChecks: S_NUM, passedRuleCount: S_NUM, validatorVersion: S_STR, profile: S_STR, transport: S_STR,
    totalFiles: S_NUM, compliantCount: S_NUM, nonCompliantCount: S_NUM, errorCount: S_NUM, results: { type: 'array' },
    inputSha256: { type: 'string', pattern: '^[a-f0-9]{64}$' },
    inputBytes: S_NUM, validatedAt: S_STR, validationDurationMs: S_NUM, note: S_STR,
  }, ['compliant', 'inputSha256', 'inputBytes', 'validatedAt']),
  // (2026-11-09) Same result as a run (see pdf_remediate's schema), declared compactly: the full schema was sent twice in
  // every tool list (6 KB each).
  pdf_finalize_edited_html: obj({
    input: S_STR, files: {}, verdict: {}, verdictReasons: {}, contentCoverage: {}, fidelityNotes: { type: 'array' }, personEdit: {},
    taggedPdfDelivery: {}, taggedPdfError: S_STR, pdfUa: {}, heldTaggedPdf: {}, coverageRelease: {}, deliveryExplanation: {},
    comprehensiveQa: {}, autoMessyPdfAudit: {},
  }, ['input', 'files']),
  pdf_release_held_tagged_pdf: obj({
    released: S_BOOL, alreadyReleased: S_BOOL, code: S_STR, message: S_STR, taggedPdf: S_STR, report: S_STR,
    verdict: {}, deliveryStatus: S_STR, confirmedBy: S_STR, deliveryExplanation: {},
  }, ['released']),
  pdf_remediate: S_REMEDIATE,
  pdf_remediate_start: S_JOB_START,
  pdf_finalize_edited_html_start: S_JOB_START,
  pdf_batch_audit_start: S_JOB_START,
  pdf_batch_remediate_start: S_JOB_START,
  pdf_remediate_from_scoreboard_start: obj({
    jobId: S_STR, status: S_STR, files: S_NUM, note: S_STR,
    selectedFrom: S_NUM,
    bands: { type: 'array', items: S_STR }, scoreboard: S_STR,
    missingFromDisk: S_NUM,
  }, ['jobId', 'status']),
  remediation_job_status: S_JOB_VIEW,
  remediation_job_result: S_JOB_VIEW,
  audit_html: obj({
    fileName: S_STR, score: { type: ['number', 'null'] },
    issueCount: S_NULLABLE_NUM, issues: { type: 'array', items: obj({ issue: S_STR, wcag: S_STR, severity: S_STR }) },
    axeViolations: S_NULLABLE_NUM, equalAccessFailures: S_NULLABLE_NUM,
    verificationState: S_STR, requiresManualReview: S_BOOL, note: S_STR, imageReview: {}, layoutReview: {}, sourceComparison: {},
    aiEngine: { type: 'string', enum: ['gemini', 'claude', 'openai', 'ollama', 'openai-compatible', 'not-run'] },
  }),
  remediation_job_diagnostics: obj({ ok: S_BOOL, error: S_STR, jobId: S_STR, source: { type: 'string', enum: ['job', 'last-run'] }, capturedAt: S_STR, fileName: S_STR, diagnostics: {} }, ['ok']),
  remediation_job_cancel: obj({ ok: S_BOOL, error: S_STR, jobId: S_STR, status: S_STR, wasRunning: S_BOOL, killedRun: S_BOOL, durabilityWarning: S_STR }),
  pdf_remediate_agent_start: obj({
    runId: S_STR,
    status: { type: 'string', enum: ['running'] },
    modelTransport: { type: 'string', enum: ['agent-bridge'] },
    note: S_STR,
  }, ['runId', 'status', 'modelTransport']),
  remediation_agent_requests: obj({
    runId: S_STR,
    status: { type: 'string', enum: ['running', 'completed', 'failed', 'cancelled', 'interrupted'] },
    modelCallsSoFar: S_NUM, pendingCount: S_NUM,
    pendingRequests: {
      type: 'array',
      items: obj({
        requestId: S_STR,
        kind: { type: 'string', enum: ['text', 'vision'] },
        promptOffset: S_NUM,
        promptTotalChars: S_NUM,
        promptNextOffset: { type: ['number', 'null'] },
        prompt: S_STR,
      }, ['requestId', 'kind', 'prompt']),
    },
    imagesTruncated: S_BOOL,
    omittedImages: { type: 'array' },
    result: {}, error: S_STR, note: S_STR,
  }, ['runId', 'status', 'pendingRequests']),
  remediation_agent_respond: obj({
    ok: S_BOOL, runId: S_STR, answered: S_STR,
    satisfiedCalls: S_NUM,
    clientLatencySeconds: S_NUM,
    remainingPending: S_NUM, note: S_STR,
  }, ['ok']),
  remediation_agent_cancel: obj({ ok: S_BOOL, runId: S_STR, status: S_STR, killedRun: S_BOOL, error: S_STR, note: S_STR }, ['ok']),
};

OUTPUT_SCHEMAS.remediation_capabilities.properties.agentBridge = {};
OUTPUT_SCHEMAS.remediation_capabilities.properties.modelBackend = {};
OUTPUT_SCHEMAS.remediation_capabilities.properties.narration = {};
OUTPUT_SCHEMAS.document_narration_preflight = obj({epubVerification:{},files:{type:'array',items:{}},total:S_NUM,ready:S_NUM,blocked:S_NUM,note:S_STR},['files','total','ready','blocked','note']);
OUTPUT_SCHEMAS.document_narration_voices = obj({voices:{type:'array',items:{}},kokoro:{},defaultProvider:S_STR,notes:{type:'array',items:S_STR}},['voices','kokoro','defaultProvider','notes']);
OUTPUT_SCHEMAS.remediation_agent_runs = obj({runs:{type:'array',items:{}},note:S_STR},['runs','note']);
OUTPUT_SCHEMAS.document_narrate_start = obj({runId:S_STR,status:S_STR,note:S_STR},['runId','status']);
OUTPUT_SCHEMAS.remediation_agent_resume = OUTPUT_SCHEMAS.document_narrate_start;
OUTPUT_SCHEMAS.remediation_agent_respond_batch = obj({runId:S_STR,status:S_STR,modelCallsSoFar:S_NUM,pendingCount:S_NUM,pendingRequests:{type:'array'},result:{},error:S_STR,note:S_STR},['runId','status']);
OUTPUT_SCHEMAS.check_document_facts = obj({input:S_STR,htmlSha256:S_STR,reviewStatus:S_STR,sensitivity:{},deterministicFlags:{type:'array'},flags:{type:'array'},droppedCount:S_NUM,flagCount:S_NUM,flagsFile:S_STR,blockCount:S_NUM,blocks:{type:'array'},instructions:S_STR,note:S_STR},['input','htmlSha256']);
OUTPUT_SCHEMAS.apply_text_correction = obj({input:S_STR,inputSha256:S_STR,output:S_STR,editLog:S_STR,htmlSha256:S_STR,before:S_STR,after:S_STR,confirmedBy:S_STR,note:S_STR,next:S_STR},['input','output','htmlSha256','before','after']);
OUTPUT_SCHEMAS.pdf_remediate_build_batch_index = obj({ok:S_BOOL,startHerePath:S_STR,indexPath:{type:['string','null']},readmePath:{type:['string','null']},showcasePortal:{},showcasePackageAudit:{},websiteKit:{},freshness:{},rebuild:{},linksChecked:S_NUM,brokenLinksCount:S_NUM,jsonFilesFound:S_NUM,skippedExisting:{type:'array'},noindex:S_BOOL,summary:{},documentQaSummary:{type:'array'},documentQaSummaryOmitted:S_NUM,needsReviewDocuments:{type:'array'},needsReviewDocumentsOmitted:S_NUM,note:S_STR},['ok','startHerePath','linksChecked','brokenLinksCount','summary']);
OUTPUT_SCHEMAS.remediation_agent_requests.properties.progress = {};
OUTPUT_SCHEMAS.remediation_agent_requests.properties.resumable = S_BOOL;
OUTPUT_SCHEMAS.day2_inspect_pdf_heuristics = obj({ advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_plan_ocr_route = obj({ advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_intake_queue = obj({ ok: S_BOOL, action: S_STR, rootDir: S_STR, disclaimer: S_STR }, ['ok', 'action', 'rootDir']);
OUTPUT_SCHEMAS.day2_build_review_workbench = obj({ ok: S_BOOL, outputPath: S_STR, bytes: S_NUM, itemCount: S_NUM, csp: S_STR, complianceClaim: S_BOOL, disclaimer: S_STR }, ['ok', 'outputPath', 'bytes', 'itemCount', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_plan_cms_sync = obj({ ok: S_BOOL, adapter: S_STR, liveRequestSent: S_BOOL, complianceClaim: S_BOOL, plan: {}, disclaimer: S_STR }, ['ok', 'adapter', 'liveRequestSent', 'complianceClaim', 'plan']);
OUTPUT_SCHEMAS.day2_check_runtime_prerequisites = obj({ ok: S_BOOL, checkedAt: S_STR, prerequisites: {}, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'prerequisites', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_auto_rescue_messy_pdf = obj({ ok: S_BOOL, inputHtmlPath: S_STR, outputHtmlPath: { type: ['string', 'null'] }, written: S_BOOL, rescued: S_BOOL, gateStatus: S_STR, deKerning: {}, tableRescue: {}, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'inputHtmlPath', 'written', 'rescued', 'gateStatus', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_run_local_ocr = obj({ ok: S_BOOL, qualityGate: S_STR, route: S_STR, externalEgressPerformed: S_BOOL, fabricatedText: S_BOOL, outputHtmlPath: { type: ['string', 'null'] }, written: S_BOOL, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'qualityGate', 'externalEgressPerformed', 'fabricatedText', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_run_remediation = obj({ ok: S_BOOL, rootDir: S_STR, dryRun: S_BOOL, complianceClaim: S_BOOL, disclaimer: S_STR }, ['ok', 'rootDir', 'dryRun', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_analyze_review_hotspots = obj({ ok: S_BOOL, inputHtmlPath: S_STR, outputHtmlPath: { type: ['string', 'null'] }, written: S_BOOL, bytes: { type: ['number', 'null'] }, totalHotspots: S_NUM, reviewTier: S_STR, estimatedReviewMinutes: S_NUM, report: {}, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'inputHtmlPath', 'written', 'totalHotspots', 'reviewTier', 'estimatedReviewMinutes', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_generate_speech_walkthrough = obj({ ok: S_BOOL, inputHtmlPath: S_STR, outputHtmlPath: { type: ['string', 'null'] }, outputJsonPath: { type: ['string', 'null'] }, writtenHtml: S_BOOL, writtenJson: S_BOOL, title: S_STR, lang: S_STR, wordCount: S_NUM, readingTime: {}, chapterCount: S_NUM, chapters: { type: 'array', items: {} }, totalHotspots: S_NUM, reviewTier: S_STR, scope: S_STR, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'inputHtmlPath', 'writtenHtml', 'writtenJson', 'wordCount', 'readingTime', 'chapterCount', 'totalHotspots', 'reviewTier', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_evaluate_decision_rubric = obj({ ok: S_BOOL, provider: S_STR, model: { type: ['string', 'null'] }, routingReason: S_STR, externalEgressAttempted: S_BOOL, fallbackUsed: S_BOOL, fallbackReason: { type: ['string', 'null'] }, advisoryOnly: S_BOOL, complianceClaim: S_BOOL, canAutoApprovePublish: S_BOOL, humanReviewRequired: S_BOOL, offlineBaseline: {}, decisions: {}, disclaimer: S_STR }, ['ok', 'provider', 'fallbackUsed', 'advisoryOnly', 'complianceClaim', 'canAutoApprovePublish', 'humanReviewRequired', 'offlineBaseline', 'decisions', 'disclaimer']);
OUTPUT_SCHEMAS.create_accessible_form = obj({ ok: S_BOOL, html: S_STR, outputHtmlPath: { type: ['string', 'null'] }, written: S_BOOL, sectionCount: S_NUM, fieldCount: S_NUM, bytes: S_NUM, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'html', 'written', 'sectionCount', 'fieldCount', 'bytes', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_monitor_site_pdfs = obj({ ok: S_BOOL, mode: S_STR, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'mode', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_evaluate_visual_fidelity = obj({ ok: S_BOOL, mode: S_STR, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'mode', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_build_title_ii_evidence_binder = obj({ ok: S_BOOL, htmlPath: { type: ['string', 'null'] }, manifestPath: { type: ['string', 'null'] }, bytes: S_NUM, advisoryOnly: S_BOOL, complianceClaim: S_BOOL, manifest: {} }, ['ok', 'advisoryOnly', 'complianceClaim']);
OUTPUT_SCHEMAS.day2_list_ocr_language_packs = obj({ ok: S_BOOL, allowlistedCodes: { type: 'array', items: S_STR }, availableCount: S_NUM, packs: { type: 'array', items: {} }, advisoryOnly: S_BOOL, complianceClaim: S_BOOL }, ['ok', 'allowlistedCodes', 'availableCount', 'packs', 'advisoryOnly', 'complianceClaim']);
for (const t of ALL_REGISTERED_TOOLS) {
  if (OUTPUT_SCHEMAS[t.name]) t.outputSchema = OUTPUT_SCHEMAS[t.name];
  else throw new Error('Tool ' + t.name + ' has no outputSchema — every tool here returns structuredContent, so add one.');
}

module.exports = {
  SUPPORTED_OCR_LANGUAGE_BASES,
  OCR_LANGUAGE_SCHEMA_PATTERN,
  OCR_LANGUAGE_INPUT_SCHEMA,
  BATCH_LIMIT_AUDIT,
  SCOREBOARD_STEM,
  TRIAGE_BANDS,
  TOOLS,
  OPT_IN_DAY2_TOOLS,
  OPT_IN_DAY2_TOOL_NAMES,
  OPT_IN_COMPLIANCE_TOOLS,
  OPT_IN_COMPLIANCE_TOOL_NAMES,
  ALL_OPT_IN_TOOLS,
  ALL_OPT_IN_TOOL_NAMES,
  ALL_REGISTERED_TOOLS,
  TOOLSET_GROUPS,
  TOOLSET_ALIASES,
  parseActiveToolsets,
  IDEMPOTENT_WRITE_TOOLS,
  GEMINI_REQUIRED_TOOL_NAMES,
  GEMINI_REQUIRED_TOOL_SET,
  GEMINI_OPTIONAL_TOOL_NAMES,
  KEYLESS_TOOL_NAMES,
  PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_NAMES,
  PUBLIC_DEPENDENCY_DOWNLOAD_TOOL_SET,
  KEY_SETUP_HINT,
  CREDENTIAL_CHECK_TOOL_NAMES,
  CREDENTIAL_CHECK_TOOL_SET,
  OFFLINE_TOOL_NAMES,
  OPT_IN_OFFLINE_TOOL_NAMES,
  OPT_IN_NETWORK_CAPABLE_TOOL_NAMES,
  OPT_IN_CONDITIONAL_EGRESS_TOOL_NOTES,
  PRIVACY_CLASSIFIED_TOOL_NAMES,
  ALL_PRIVACY_CLASSIFIED_NAMES,
  classifyActiveTools,
  OUTPUT_SCHEMAS,
  obj,
  strictObj,
  S_NUM,
  S_STR,
  S_BOOL,
  S_NULLABLE_NUM,
  S_NULLABLE_BOOL,
  S_JOB_START,
  S_AUDIT,
  S_REMEDIATE,
};

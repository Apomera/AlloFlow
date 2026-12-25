# Privacy — AlloFlow PDF Remediation connector

_Last updated: 2026-12-20._

This connector runs **entirely on your machine**. There is no AlloFlow server, account,
telemetry, or analytics of any kind.

## What data goes where

| Data | Destination | Why |
| --- | --- | --- |
| Documents processed with Gemini-powered tools (full or derived content) | **Google Gemini API**, under the API key **you** provide (or your configured `ALLOFLOW_MCP_MODEL_BACKEND` provider: `claude`, `openai`, `ollama`, `lmstudio`, `localai`, or `custom`) | The pipeline's OCR, audits, and fixes are AI calls |
| Narration segment text when `narration_provider: "gemini"` is explicitly selected | **Google Gemini TTS API** (`generativelanguage.googleapis.com/v1beta/interactions`), under **your** Gemini key | Opt-in cloud TTS; default `auto` stays local via Kokoro/Piper |
| Public Google Docs/Sheets/Slides/Drive file IDs when `google_url` is passed to `pdf_remediate_agent_start` | **`docs.google.com`**, **`drive.google.com`**, and **`*.googleusercontent.com`** (HTTPS only, up to 25 MB) | Optional intake of publicly shared Google Workspace exports |
| Optional NotoSans font fallback (only when a script is missing from bundled fonts) | **`cdn.jsdelivr.net`** / **`fastly.jsdelivr.net`** | Public font files; no document text is sent |
| Document-derived prompts and rendered page images processed with `pdf_remediate_agent_start` | **Your MCP client's conversation and its model provider** (for example, Anthropic when Claude is the client) | In agent-bridge mode the client's model answers the pipeline instead of Gemini; no Gemini key is used, but this moves the model-processing boundary rather than removing it |
| Background-job records (arguments, paths, status, capped logs, result/error metadata) | **Your local disk only**, under `~/.alloflow-mcp/jobs` by default | Lets status and results survive a client/server restart |
| Nothing | AlloFlow / the connector author | The connector has no backend |
| Core validation, pipeline, and Office/alt-format export libraries | **Your local machine** | The veraPDF Java CLI, EPUBCheck, DAISY Ace, core browser libraries, and Office/EPUB/DAISY/BRF exporters run locally offline with zero document egress |
| Output files (accessible HTML, tagged PDF, report JSON) | **Your local disk only**, at paths you choose | The deliverables |
| EPUB validation reports (raw EPUBCheck and Ace JSON) | **Your local disk only**, beside the EPUB | Independent evidence; these raw reports can quote short document snippets |

## Your API key

- Stored by your MCP client (e.g. Claude Desktop's encrypted user-config), injected into the
  connector as an environment variable at launch.
- Never written to disk by the connector, never logged, never included in tool results
  (capability reports name only the key's *source*, e.g. `env:GEMINI_API_KEY`).

## Student records / FERPA

Gemini-powered tools send document content to the Gemini API under your personal or institutional
key. Agent-bridge remediation instead surfaces document-derived prompts and page images to the MCP
client conversation, where the client's model provider processes them. A personal AI Studio key is
**not** covered by a school's Google Workspace for Education agreement, and a consumer model
subscription is not automatically covered by an institutional education agreement either. Do not
process documents containing student personally identifiable information unless your institution's
agreements cover the provider and account used for the selected path — or scrub the documents first.

## Local footprint

- Reads only the files/folders you pass to tools; writes outputs with collision-safe names
  (never overwrites) to the folder you choose.
- Background-job records persist as local JSON under `~/.alloflow-mcp/jobs` (override with
  `ALLOFLOW_MCP_STATE_DIR`) so a restarted connector can still report status and results.
  Job metadata JSON contains tool arguments (including local paths and options), timestamps,
  status, capped log lines, and result/error metadata — never the Gemini API key. While a
  resumable remediation job is in flight (or paused on throttling), compressed checkpoints
  (`<jobId>.checkpoint.json.gz`, up to 16 MB) persist extracted/OCR'd document text and
  intermediate HTML locally on your disk so restart recovery can resume cleanly; checkpoints
  are removed when the job finishes or when you delete the state directory.
- Background-job records older than 30 days are deleted when the connector next starts.
  Keyless run records expire for resumption after 30 days and remain on disk until removed. Finished records may
  be evicted sooner when the bounded job store fills. To remove them immediately, stop the
  connector and delete its state directory.
- Headless Chromium runs with a fresh, isolated browser context per document.
- EPUB validation runs the bundled EPUBCheck (local Java) and DAISY Ace (local Node + Chromium)
  against a private immutable snapshot of the EPUB, then deletes that snapshot. Neither validator
  makes a network request for the document. The raw JSON reports copied to your output folder can
  contain short document snippets around each finding; treat them as document content.
- Agent-bridge runs save paths, settings and progress in a separate agent-runs directory. Their
  document-derived prompts and optional rendered page images are returned through MCP tool results
  to the client conversation; output artifacts remain on the local disk.
- `pdf_validate_ua` uses the packaged local veraPDF Java CLI and an immutable private copy of the
  selected PDF. Its result binds to that copy's SHA-256 and byte count. The legacy browser-based
  validator downloads CheerpJ/pdf-lib and is disabled unless a direct driver integration explicitly
  opts in with `ALLOFLOW_MCP_ALLOW_BROWSER_VERAPDF_EGRESS=1`; the MCP tool does not silently enable it.
- `outline_accessible_html` and `edit_accessible_html` send nothing anywhere. They read an accessible HTML file from your disk,
  parse it in a local headless browser page that loads no network resource and runs no model, and `edit_accessible_html` writes
  a new `<name>-edited.html` and a small `-edits.json` log beside it. They never change the input file.
- `check_document_facts` and `apply_text_correction` run strictly locally with no model call or network egress. They flag numeric, date, and privacy-sensitivity passages for human review and record a single human-confirmed wording correction with a hash-bound edit log.
- `export_alt_format` (`format: "before_after"` or `format: "bundle"` with optional low-vision reading controls), `generate_conformance_report` (`format: "html" | "earl" | "sarif" | "openacr"`), and bundled `remediation_compliance_exports.cjs` (EARL 1.0 JSON-LD, SARIF 2.1.0, OpenACR draft JSON, and `alloflow.doc_validation.v1` normalizers) run strictly offline with zero telemetry or network egress. Generated HTML views enforce strict `Content-Security-Policy` headers, and advisory compliance exports never certify legal conformance.
- `alloflow-remediation-mcp doctor --support-bundle <path>` writes a zero-egress local diagnostics JSON using `O_NOFOLLOW` symlink checks, redacting home directory paths to `~` and never including API keys, document text, or prompts.
- A run on a scanned PDF also writes `<name>-scan-reading.json` beside its other outputs: the machine reading of each page
  (its text and word positions), which holds the same text as the accessible HTML. It stays on your disk; it is what lets
  `pdf_finalize_edited_html` tag an edited version of the scan later without a model. Delete it with the other outputs.
- `pdf_read_annotations` sends nothing anywhere: it reads the comments in a PDF on your disk (and, when given, the
  accessible HTML and the run's scan reading) in a local headless browser page with no model, and writes no files.
- `pdf_finalize_edited_html` sends nothing to any model: its page refuses every model call. It reads the original PDF
  and the edited accessible HTML from your disk, runs axe-core, IBM Equal Access, the PDF checks and veraPDF locally,
  and writes `<name>-reviewed-*` files beside the original. Like the other tagging tools it may fetch a public font
  file for a script the bundled fonts do not cover; no document text is sent. The report records the name you gave as
  the person who edited and approved the version, as stated to AlloFlow and not verified by it.

## Optional HTTP transport

By default the connector speaks only over stdio to the host that launched it. Started with `--http`
it also listens on 127.0.0.1 and requires a bearer token on every request. Nothing changes about
where documents go until you publish that port beyond the machine (for example through a tunnel so
ChatGPT can reach it): from then on anyone holding the token can call every tool, and keyless
processing routes document text and page images through that host's model provider. HOSTS.md lists
the precautions (fresh token, `ALLOFLOW_MCP_ALLOWED_ROOTS`, stop the tunnel afterwards).

## Optional local narration

Kokoro and Piper narration use local inference. Public JavaScript libraries and model weights may be downloaded from jsDelivr, unpkg, cdnjs (ONNX Runtime), Hugging Face and its CDN. Document text is not intentionally included in those dependency requests. A private Chromium profile caches model assets under the MCP state directory. Generated section audio, which contains document content, is cached under narration-cache to support resume and remains until the owner removes it. Keyless run records under `agent-runs` store local paths, settings, progress, and results; while a keyless run is in flight or paused for resumption, an accompanying `<runId>.answers.jsonl` answer journal (up to 64 MB) caches client model replies locally so resumed runs can replay identical prompts without re-asking. That journal contains document-derived text/HTML, is removed automatically once the run completes without failures, and is swept at boot after expiry (or immediately if you delete the state directory). Completed narration is also written to the requested output directory. Both accessible and natural narration use the same boundary. Voice discovery reads the bundled catalog and returns model-card links without downloading anything. Saved-run discovery reads local run metadata only.


Narration preflight uses a temporary Chromium context with all network requests blocked.
It reads the selected HTML documents and bundled helper assets, returning language/voice
routes, source hashes, rough audio-duration estimates and readiness metadata to the client.
It does not fetch voice models or synthesize audio. Multilingual synthesis uses the same
local processing and public-dependency boundary described above.

Completed-output indexes persist under `narration-completions` in the state directory.
They contain source and output paths, options fingerprints, artifact hashes and
coverage/result metadata, with no additional document text or audio. They remain
until the owner removes them. Reuse verifies every artifact locally before returning
the existing output paths; no browser or dependency request is needed for that path.

Section caches can now be reused across documents and edits within the same local
state directory. Keys bind exact speech, voice, language, mode and runtime; cached
audio still contains document content. No shared or remote cache is used. Coverage
reports contain counts, hashes, token offsets, document targets and extraction
metadata, without adding raw source passages or model prompts. Narration reports
can carry upstream source-coverage metadata from the remediation report.

## Opt-in Day-2 & Compliance tools (`ALLOFLOW_MCP_TOOLSETS`)

When enabled via `ALLOFLOW_MCP_TOOLSETS` (`day2`, `compliance`), all opt-in tools are
classified explicitly in `remediation_capabilities.dataHandling`:

- **Strictly offline opt-in tools** (`day2_inspect_pdf_heuristics`, `day2_plan_ocr_route`,
  `day2_intake_queue`, `day2_build_review_workbench`, `day2_plan_cms_sync`,
  `day2_check_runtime_prerequisites`, `day2_auto_rescue_messy_pdf`, `day2_run_local_ocr`,
  `day2_run_remediation`, `day2_analyze_review_hotspots`, `day2_generate_speech_walkthrough`,
  `create_accessible_form`, `day2_evaluate_visual_fidelity`,
  `day2_build_title_ii_evidence_binder`, `day2_list_ocr_language_packs`): local filesystem
  and local runtime checks only, zero network egress.
- **Conditionally network-capable opt-in tools** (`conditionalOptInNetworkToolNames`):
  - `day2_monitor_site_pdfs`: in `mode="discover"`, fetches public HTTPS sitemaps/HTML on
    explicitly allowlisted hosts (no local document text sent); `diff` and `enqueue` are offline.
  - `day2_evaluate_decision_rubric`: defaults strictly offline (`offline_heuristic`); sends
    bounded rubric features only when `enable_decision_model=true` on non-FERPA / non-student
    documents.

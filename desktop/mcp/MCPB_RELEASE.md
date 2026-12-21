# AlloFlow Remediation MCP for Claude Desktop

This is the local-first AlloFlow document-remediation connector. It runs on your computer; it does
not require an AlloFlow account, institution account, Cloudflare Worker, or paid AlloFlow service.

## Install

1. Download alloflow-remediation.mcpb from this release.
2. In Claude Desktop, open Settings > Extensions and install or drag in the downloaded file.
3. Ask Claude to run remediation_capabilities.
4. If Chromium is not installed, ask Claude to run remediation_setup once.
5. The Gemini key is optional. Deterministic tools such as PDF/UA validation, text extraction,
   redaction, structure checks, contrast repair, form conversion, alternative-format export, and
   resource-pack generation work without it.
6. Full remediation can also run without a Gemini key through the agent-bridge tools. In that mode,
   document-derived prompts and rendered page images pass through the MCP client conversation to
   that client's model provider. Review the provider/account boundary before using student records.

## What's new in 0.14.0

- **WTPDF 1.0 & compliance exports:** `pdf_validate_ua` adds opt-in veraPDF 1.30.2 WTPDF 1.0 checks
  (`wt1a` Accessibility and `wt1r` Reuse, reported separately from ISO 14289 PDF/UA). Opt-in
  `wtpdfDeclarations` XMP plumbing writes allow-listed `pdfd:declarations` URIs (`wtpdf#accessibility1.0`,
  `wtpdf#reuse1.0`; default empty byte-identical). `generate_conformance_report` adds `format: "earl" | "sarif" | "openacr"`
  alongside `html` via `remediation_compliance_exports.cjs` (`alloflow.doc_validation.v1` normalization,
  W3C EARL 1.0 JSON-LD, OASIS SARIF 2.1.0, and conservative 10-criterion GSA OpenACR draft JSON).
- **ISO 32005 tagging fixes & PDF core hardening:** `normalizeDefinitionListsForPdfUa` prevents Chromium
  `<dl>` / `<dl><div>` `Document-Span` violations, and `finalizeTaggedPdfBytes` adds a deterministic
  `/LI -> /LBody` struct-tree normalizer (with `/P` and `/ParentTree` updates) for `list-style: none`
  lists (`LI-Span`, `LI-P`, `8.2.5.25`). Added `/ObjStm` inflate, `/RoleMap` cycle guard, balanced
  `/ParentTree` `/Nums` traversal, compressed-xref guards, and `wtpdfDeclarations` inspection.
- **Playwright-only DAISY Ace runtime & OCR alignment:** Replaced Puppeteer in `@daisy/ace` with
  `remediation_ace_playwright_runner.cjs` and `disabled-puppeteer` (`-25.81 MB`, `-23` packages),
  aligned `vendor/tesseract-core-simd-lstm.wasm.js` to `5.1.1`, enforced `veraPDF` CLI integrity and
  `--require-optional-assets` in `build_mcpb.cjs` / `verify_mcpb_artifact.cjs`, and shipped a
  consolidated `THIRD_PARTY_NOTICES.md` (`THIRD_PARTY_NOTICES_BUNDLE.md`) keeping `vendor/manifest.json`
  hashes intact (`59/59`).
- **Accessible HTML / DocBuilder & narration bridge:** Expanded `accessible_html_edit.cjs` to 18
  zero-rewording ops (plus `extractDocumentBuilderBlocks`, recursive wrapper descent, and `<tfoot>`
  grid round-trip), added EPUB Accessibility 1.1 metadata checks, and added single-pass SSML
  escaping with `lexicon: "edu-stem"` in `remediation_narration_plan.cjs`.
- **Bilingual reference alignment & scroll sync:** `injectBilingualReviewEditor` strips non-content
  English reader/audio/download/low-vision toolbars from `#allo-bi-en-body`, adds a sticky pane header
  with a toggleable **Sync scroll** control (`aria-pressed="true"`), aligns matching `<section>` /
  `<article>` / slide or heading anchors by piecewise linear interpolation (with bottom-spacer room
  and `min-width: 0` grid safety), and fixes `services/alloflow-remote-mcp` staging
  (`source_masthead_extractor.cjs` added to `baseSourceFiles` + `123`-file runner contract refresh).
- **Fallback BRF typography & diacritic honesty:** `remediation_bundle_export.cjs` normalizes smart
  quotes, dashes, ellipsis, NBSP, bullets, and common fractions (`1/2`, `1/4`, `3/4`) and simplifies
  Latin diacritics via NFD with an explicit `diacriticsSimplified` count and transcriber warning
  (matching `document_exporters_module.js`; Spanish UDHR `208 → 0` dropped, USGS Water Cycle
  `702 → 371`, PWD 2025 CCR `116 → 90`), while keeping `©` and non-Latin scripts honestly dropped.
  Remote MCP `remediation_capabilities` also exposes additive `wtpdfProfiles: ["wt1a", "wt1r"]` and
  `iso32005Normalization: true`.
- **Showcase, launcher & WCAG 2.2 AA hardening:** Added `aria-sort` clickable headers, empty-state rows,
  `/` search shortcut, and formula-safe RFC-4180 CSV export to `remediation_batch_index.cjs` and
  `remediation_showcase_builder.cjs`; honest `N/A` / `unverified` badges, `file://`-safe URL guards,
  `--allo-lv-scale` low-vision controls, YOB/WOB SVG overrides, honest Grade 1 NABCC warnings,
  `ALLOFLOW_DISABLE_SOURCE_MASTHEAD=1`, `doctor --support-bundle`, and `cache-prune`.

## What's new in 0.13.8

- **Coverage credit for headings the PDF cuts apart:** Large display headings that the PDF's text stores in
  pieces ("Many T" … "hanks to O" … "ur Generous Donors", or a two-page title split at the fold) now count as
  covered when the accessible version prints the whole word in a heading. Body text is not joined this way.
- **Coverage credit for layered captions:** A caption drawn in stacked layers, which the PDF's text repeats
  two to four times on one line, counts once.
- **Coverage credit for form choices:** "Check one" choices shown as radio buttons, and Wingdings check boxes
  that the PDF's text reads as the letter "q", count as covered, one per control.
- **Coverage credit for list numbers:** A numbered item now matches when the PDF sets a space before a comma.
- **Number check:** An em dash that sets off an amount ("Teacher Grants Program — $35,000") is no longer read
  as a minus sign.
- **Tagged PDF layout:** Headings now stay with the text that follows them when a page breaks, unless the
  document's own print styles say otherwise.

## What's new in 0.13.7

- **Coverage credit for repeated table headers:** When a PDF prints a table's header again on each page and
  its text is read column by column, the header's later copies no longer count as missing words. The first
  copy is still checked, and a header the accessible version leaves out is still reported.
- **Coverage credit for list numbers:** A numbered item's number now counts as covered when the PDF types
  "--" or straight quotes where the accessible version prints a dash or curly quotes.

## What's new in 0.13.6

- **Page margins in the tagged PDF:** Documents whose print styles removed all page padding printed text
  to the very edge of the page. The tagged PDF now gets a half-inch margin by default; a document that
  sets its own page margins keeps them.
- **Math read aloud as units:** Units in equations are now spoken as units ("0.1 volts", "10 to the
  negative 2 seconds", "5 ohms", "percent") instead of "normal V" or "tilde". Quantum states read as
  "ket" and "bra", an isotope such as ¹³³Cs as "Cs 133", and particle physics notation (charges,
  theta star, inverse femtobarns) reads naturally. A letter with a subscript, such as an Omega frequency,
  is not mistaken for a unit.
- **Scanner page notes no longer hold a document:** The small page-description files that Adobe Scan
  attaches to a PDF are recognized as harmless and no longer count as active content.
- **Coverage credit:** Diamond and hexagon bullets, and words split across two lines in the PDF, now
  count as covered by the accessible version.

## What's new in 0.13.5

- **Look-alike characters in the text layer:** When a PDF's stored text has a look-alike character where the
  print is right ("lnstagram" for Instagram, "50l(c)(3)" for 501(c)(3)) and the edited HTML spells the word
  correctly, the coverage and number checks now accept it instead of holding the tagged PDF. Only one narrow
  swap per word is accepted (l/I/1, O/0, rn/m), at most 10 per document, and each is listed first among the
  review items as corrected automatically, not confirmed by a person.
- **Tables stored column by column:** Some PDFs store a table's row labels first and then each year's column.
  The number check now also reads such a page in its printed rows, so a correct accessible table is no longer
  held. Every figure is still checked.
- **Number check fixes:** an amount followed by a comma ("$66,000, roughly") is one number, and a page number
  followed by "In" on the next page is no longer read as inches.
- **Reports name the person** who confirmed each wording correction.

## What's new in 0.13.4

- **Scan readings in the number check:** When finishing edited HTML for a scanned PDF, the number
  check now strips the scan reading's table and bold markup first, as the in-app check already did.
  A table row such as "| Operation and Management | $13,353 |" followed by "In Kind" no longer
  reads differently from the same row in the HTML, so correct amounts are not held for review.

## What's new in 0.13.3

- **Lines cut in two by a clip edge stay one line:** When a page clips a line so that its right half
  is drawn separately, the reading-order step could treat the two halves as two columns and read
  every left half before every right half. A column split is now vetoed when most right-side lines
  begin exactly where a left-side line ends, on the same baseline.
- **Hidden text and ligatures:** Text a PDF never paints (invisible render mode, or glyphs drawn
  outside the page) is left out of extraction. Calibri ligature glyphs (fi, fl, ff, ffi), an en
  dash a font maps to "fi", check-box glyphs, and kerned or letter-spaced words are read as the
  words the page shows.
- **OCR markup:** Table and bold markup left in OCR text is stripped before coverage is compared.
- **Link chains are navigation:** A link whose `/Next` chain holds only page jumps and web, mail or
  phone addresses is no longer flagged as active content.
- **Letter-spaced chart axes:** Axis labels drawn one letter at a time no longer count as changed
  measurements in the numeric-fidelity check.

## What's new in 0.13.2

- **A blank page no longer makes a document a "scan":** A page with almost no text counted as a
  scanned page, and a document was treated as a scan when half its pages were. A two-page memo
  whose back page holds only the repeated letterhead logo was therefore refused as a scan
  (`finalize_scanned_needs_reading`) although its text layer is complete. A near-empty page whose
  images cover under a quarter of the page, and that draws at most a few rules, is now reported in
  `blankPages` and left out of that count. A page-sized image, outlined text with no text layer,
  and grouped or repeated images whose area cannot be measured still count as scanned pages.
- Checked against 150 real district PDFs: only the two affected memos changed; every genuine scan
  is still detected.

## What's new in 0.13.1

- **Batch Review Hub (`pdf_remediate_build_batch_index`):** After a folder of two or more documents
  is remediated, this offline tool writes one review page (`00_START_HERE.html`, a matching
  `index.html` and a `README.txt`) with search, category filters and links to each document's
  report, original, tagged PDF, accessible HTML and unsigned review copy. Its totals are read
  from the files on disk: the connector's own `-remediation-report.json`, HTML check reports and
  the PDF bytes. No API key, no network request, no model.
- **Nothing held is hidden:** A tagged PDF the connector held (`-tagged-held-for-review.pdf`) or
  marked `-tagged-review-required.pdf` is listed as a held PDF and the document is flagged
  *Needs Review* with the report's own reason. So is a document with an incomplete AI review, no
  validator result, no tagged PDF, or an existing person-reviewed stamp. The all-clear banner
  appears only when every listed document passed.
- **Does not overwrite your files:** An `index.html` or `README.txt` that the tool did not write
  is left in place and reported; pass `output_dir` to write the hub elsewhere.
- 0.13.0 was not published as a release, so its changes below are new in this download too.

## What's new in 0.13.0

- **PDF/UA-2 (ISO 14289-2:2024) with native MathML:** Opt into `pdfua_part: 2` across tagged PDF
  export (`original_layout` and `clean_rebuild`), `validate_pdf_ua`, and the portable skill scripts.
  Outputs emit PDF 2.0 (`/Namespace http://iso.org/pdf2/ssn`), MathML `/AF` associated files on
  `/Formula` structure elements, `/Outlines` `/SD`+`/SE`, and internal `/Link` `/SD` references,
  verified locally with bundled `veraPDF --flavour ua2` (`pdfua_part: 1` remains the default).
- **Explicit export modes & offline fonts:** Choose `export_mode: "original_layout"` (in-place
  tagging) or `"clean_rebuild"` (re-rendered accessible layout) on finalize/remediate tools. Stage 7
  missing-font substitution now bundles 16 verified offline LiberationSans, Tinos, DejaVuSerif, and DejaVuSansMono fonts.
- **Modern MCP protocol capabilities:** Adds `resources/templates/list`, `resources/read`, and
  `resources/subscribe` (`alloflow://jobs/{job_id}/status|events|result`), `completion/complete`,
  `logging/setLevel` + `notifications/message`, `elicitation/create` confirmation prompts on
  high-impact PDF release/finalization tools, `roots/list` workspace-boundary awareness,
  `ALLOFLOW_MCP_TOOLSETS` filtering (including `fact_review` for `check_document_facts`, `apply_text_correction`, and `pdf_finalize_edited_html*`), and live `sampling/createMessage` with automatic polling-bridge
  fallback if the host rejects or times out mid-run.
- **Playwright-only Ace runtime & aligned OCR/notices (2026-12-20):** DAISY Ace runs through the first-party Playwright runner (`remediation_ace_playwright_runner.cjs`) with `@alloflow/disabled-puppeteer` replacing Puppeteer (`-25.81 MB` / `-23` packages in `runtime/node_modules`); `vendor/tesseract-core-simd-lstm.wasm.js` is aligned to `5.1.1`; `pdf_validate_ua` adds opt-in veraPDF 1.30.2 WTPDF 1.0 profiles (`wt1a` Accessibility, `wt1r` Reuse); and the bundle ships the consolidated `THIRD_PARTY_NOTICES.md` (`THIRD_PARTY_NOTICES_BUNDLE.md`) covering fonts, Speech Rule Engine, veraPDF, and disabled stubs.
- **Spreadsheet & HTML/alt-text hardening:** Per-sheet truncation disclosures (`truncatedSheets`),
  250-page large-table cap, and contextual button/link label repairs.

## Requirements

Claude Desktop supplies the Node runtime for this extension; other MCP hosts need Node 22.12 or newer
on PATH. PDF/UA validation (veraPDF) and EPUB validation (EPUBCheck) need a local Java runtime;
`remediation_capabilities` reports whether Java, Chromium, EPUBCheck and Ace are available
(`javaAvailable` comes from a real `java -version`, so the macOS stub that exists without a runtime
reports false), and `connectorVersion` shows which build is running.
Chromium is a one-time download through `remediation_setup`.

## Folder processing and narration

Ask the client to remediate a folder using the keyless bridge, with thorough effort and
accessible narration. It handles the model-reply loop, processes up to 60 supported files
sequentially, and can resume saved runs after restart. Completed outputs are verified before reuse.
The client conversation must stay active for model requests.

Both accessible narration (structure announced) and natural narration (continuous reading)
are available. Automatic selection uses Kokoro for English and Piper for other configured
languages after public model downloads. Ask for `document_narration_voices` to see language and
style support; accessible announcements currently cover 16 languages (`en`, `es`, `fr`, `de`, `pt`, `it`, `ar`, `fa`, `ru`, `uk`, `vi`, `zh`, `nl`, `pl`, `tr`, `sv`), with natural narration
for other configured languages. `remediation_agent_runs` finds saved work after restart.
Outputs include MP3, WAV, HTML with audio controls, and an EPUB containing synchronized audio.
Existing accessible HTML, including a folder of up to 60 documents, can be narrated
directly without a model-reply loop. `document_narration_preflight` checks language
and voice readiness locally before synthesis. Language-tagged blocks and inline
phrases switch voices automatically. Retrying a folder reuses hash-verified final
audio packages without creating duplicate downloads. Failed files and the retry
action are listed in the batch summary.

Editing a paragraph regenerates its changed speech while reusing unchanged clips.
Coverage checks flag potential source omissions, extraction uncertainty, missing
HTML speech and undescribed visuals. Review-required source coverage pauses
narration and tagged-PDF delivery; it does not silently produce a complete claim.
Both accessible and natural listening styles remain available.

## Independent verification and review statuses

A generated tagged PDF is delivered as `-tagged.pdf` only when the bundled veraPDF check passes on
the emitted bytes. Otherwise it is written as `-tagged-review-required.pdf` with
`deliveryStatus: review-required` and the reason recorded in the remediation report. EPUBs are
checked by the bundled EPUBCheck 5.3.0 and DAISY Ace 1.4.6; raw JSON reports are written beside
the EPUB. Every check reports `passed`, `failed`, `review-required`, `unavailable` or `skipped`.
A missing runtime is reported as `unavailable`, never as a pass. `audit_html` runs the AI rubric,
axe-core and IBM Equal Access and reports each engine separately.

Original-layout tagged PDFs are also gated by the Document Safety scan of the source: PDFs with
active content (JavaScript, launch actions, embedded files, action triggers) are disclosed and
withheld for review, and a source the scanner cannot fully examine is withheld rather than
assumed clean. Since 0.11.0 bookmarks, empty or passive forms and open-at-page actions are
examined instead of refused, which is what most born-digital PDFs need to reach delivery.

These are automated, machine-verifiable checks with a defined scope. A passing result is
`complete-for-tested-scope` and still requires human review of reading order, tables, forms,
language, descriptions and audio. Nothing this connector produces is a WCAG, PDF/UA or Title II
compliance certification.

## Privacy boundary

Deterministic local tools make no model-provider request, although their returned results still enter
the MCP client conversation. Tools described as requiring Gemini send the selected document or
derived content to Google's Gemini API under the user's own key. The keyless agent-bridge path sends
document-derived prompts and page images to the MCP client's model provider instead of Gemini.
Installing this extension does not make either third-party path FERPA compliant. Review PRIVACY.md
before using model-dependent tools with education records.

## Verify the download

Compare the file with SHA256SUMS.txt (`sha256sum -c SHA256SUMS.txt`). A local `node desktop/mcp/build_mcpb.cjs`
writes the same file beside the bundle, so a bundle shared directly for a pilot can be checked the same way. GitHub CLI users can additionally verify that GitHub Actions
built the exact bytes from this repository:

    gh attestation verify alloflow-remediation.mcpb -R Apomera/AlloFlow

The CycloneDX file covers packaged npm dependencies. vendor-manifest.json records the SHA-256 and
byte count of every separately bundled browser-runtime asset; THIRD_PARTY_NOTICES.md documents those
third-party components.

## Accepted dependency advisories

The release build audits the dependencies actually packaged and fails on any high or critical
advisory that has not been reviewed. Reviewed advisories are recorded in
desktop/mcp/audit_allowlist.json with the reason they are not reachable or are mitigated in this
connector, who reviewed them, and an expiry after which the release fails again until they are
re-reviewed. The build log prints every accepted advisory.

This source candidate has no accepted advisories. The earlier 0.11.3 bundle accepted two
extract-zip advisories reached through DAISY Ace. The candidate removes that upstream extractor:
its fallback rejects before I/O, while generated EPUBs use a bounded first-party extractor and
Ace receives an already verified directory. Browser installation uses Playwright. This is a
disabled fallback, not a patch to upstream extract-zip.

The candidate has not been published. Assign a new connector version and release tag before
publishing changed bundle bytes; do not replace an existing release under the same version.

## Registry discovery

This release is also the install source for the official MCP Registry entry
io.github.Apomera/alloflow-remediation. Registry discovery installs these same checksum-bound MCPB
bytes; it does not route documents through an AlloFlow or Cloudflare server. Registry publication is
a separate explicit maintainer action after the GitHub release has passed provenance verification.

## Other hosts

HOSTS.md covers Claude Code, OpenAI Codex CLI, Cursor, VS Code, Gemini CLI and, through the optional
Streamable HTTP transport, ChatGPT developer mode. The .mcpb is a zip archive; any host that can run
`node` can use the extracted `server/alloflow-remediation-mcp-stdio.cjs`.

## Pilot guide

PILOT_GUIDE.md in the repository describes a supervised colleague pilot: setup, fixtures, example
prompts, the human review checklist and how to record issues.

## First useful requests

- Audit this document for accessibility and explain what can be checked locally.
- Extract the text from this document without uploading it anywhere.
- Validate this PDF for PDF/UA-1, PDF/UA-2, or WTPDF 1.0 (`wt1a`/`wt1r`) locally.
- Redact these exact student identifiers from this accessible HTML and verify they are gone.
- Convert this accessible HTML to EPUB, DAISY, or uncontracted Braille.
- Remediate this document thoroughly. Before sending anything to Gemini, tell me what will leave my
  computer and ask for confirmation.
- Remediate this document using the agent bridge. Before starting, tell me which document content
  will enter this conversation and which model provider processes it.

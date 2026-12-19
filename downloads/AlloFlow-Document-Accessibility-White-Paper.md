# Evidence-Aware Document Accessibility Remediation in AlloFlow

Architecture, standards context, privacy boundaries, delivery paths, and the limits of automated assurance.

Revision 1.2 — Updated December 18, 2026 (originally prepared August 13, 2026)

This paper is technical information, not legal advice or a conformance certification.

## Executive summary

Document remediation is not simply file conversion. An accessible result must preserve the source while exposing meaningful headings, lists, tables, links, image alternatives, language, reading order, navigation, and interaction to people using different sensory and input modes. Automated tools can identify and repair some failures, but they cannot decide whether every description is useful, every table conveys its intended relationships, or every page remains faithful to the author.

AlloFlow treats remediation as a staged, evidence-producing workflow. It assesses and extracts the source; rebuilds semantic HTML; applies deterministic and AI-supported repairs; checks the exact HTML with multiple evidence sources; stops or reverts when an improvement loop plateaus or regresses; then creates a native tagged PDF and, when the local validator is available, runs veraPDF against the final PDF bytes.

AlloFlow is designed to produce a more accessible, reviewable document package with source-bound evidence. It does not claim that automation alone establishes WCAG, PDF/UA, Section 508, or legal compliance.

## Standards and current public-sector timeline

The Web Content Accessibility Guidelines are a shared international technical standard for making digital content more accessible to people with disabilities. WCAG 2 organizes its requirements under four principles: content should be perceivable, operable, understandable, and robust. Testable success criteria are grouped at Levels A, AA, and AAA. W3C encourages use of WCAG 2.2.

AlloFlow's engineering work is aimed toward WCAG 2.2 Level AA. That engineering target should not be confused with the legal baseline selected in a regulation or with a product-wide conformance claim.

The U.S. Department of Justice's 2024 Title II rule adopted WCAG 2.1 Level AA as the technical standard for covered web content and mobile applications provided by state and local governments. An interim final rule effective April 20, 2026 extended the compliance dates:

- April 26, 2027 for public entities with a population of 50,000 or more.
- April 26, 2028 for public entities with a population below 50,000 and special district governments.

The rule contains definitions, exceptions, and entity-specific considerations. Institutions should consult current official guidance and counsel. DOJ also emphasizes that accessibility obligations under Title II continue independently of these dates.

## The remediation problem

Conventional documents often encode appearance more reliably than meaning. A heading may be only large bold text. A table may be positioned words. A scanned PDF may contain no text layer. Reading order can diverge from visual order. Form fields can be unlabeled. Images may lack useful text alternatives.

A robust process must address:

- Extraction risk: text or relationships can be lost, duplicated, or placed in the wrong order.
- Semantic risk: a visually plausible output can expose weak structure to assistive technology.
- Transformation risk: a proposed fix can alter meaning or introduce a new defect.
- Assurance risk: a clean automated scan can be mistaken for complete accessibility evidence.

## Pipeline architecture

```text
PDF / DOCX / PPTX / XLSX / Image / Public Google Doc URL
        ↓
source assessment + active-content object-graph scan + chunk planning (16+ pp) + OCR when needed
        ↓
semantic HTML rebuild (scoped tables, WCAG H43 complex-table IDs, split-table merging)
        ↓
deterministic repair → AI-diagnosed surgical repair → complex rewrite only when needed
        ↓
fresh rubric review + axe-core + IBM Equal Access + numeric/wording fidelity on exact HTML bytes
        ↓
bounded keep-best loop with plateau stop and regression rollback
        ↓
reviewable HTML (+ optional low-vision toolbar, Before/After transcript, multi-format bundle) + native tagged PDF (PDF/UA-1 or PDF/UA-2)
        ↓
internal PDF preflight + 11-checkpoint PAC 2024 / Matterhorn tag-tree audit + optional local veraPDF (PDF/UA-1 & PDF/UA-2) / EPUBCheck / DAISY Ace
        ↓
human source comparison and assistive-technology review
```

### Assessment, active-content scanning, and chunked extraction

The pipeline identifies the source format, page characteristics, text availability, images, links, and likely reading-order or structure risks. Text-native pages are extracted directly; image-based pages can be routed through OCR. For PDFs longer than 15 pages, the local connector emits a balanced `chunkPlan` (tightening chunk sizes for equation-dense documents, merging short orphan tails, and snapping to section boundaries) so multi-section HTML can be stitched back together with automatic split-table merging across chunk boundaries. Before delivering an original-layout PDF, an indirect object-graph scanner inspects for active content; an opt-in sanitizer can strip benign InDesign/Acrobat viewer triggers (`/OpenAction`, `/AA`, `/JavaScript`, `/Screen`) into a separate working copy without mutating the source while continuing to fail closed on high-risk structures (`/Launch`, `/SubmitForm`, `/ImportData`, `/EmbeddedFiles`, `/RichMedia`, `/GoToE`). Extraction remains an evidence source, not an authority: recovered tokens, signed values, and reading order must be compared with the source.

### Semantic rebuild and complex tables

The primary intermediate representation is semantic HTML. This creates an inspectable structure for headings, paragraphs, lists, tables, figures, links, language, navigation, and accessible names. Simple data tables receive explicit `scope` attributes; complex tables with multi-row headers or spanning cells (`colspan` / `rowspan`) are resolved through a 2D occupancy grid that emits WCAG 1.3.1 Technique H43 `id` and `headers` associations in HTML and carries them into the exported PDF tag tree (`StructTreeRoot /IDTree`, `/TH /Scope`, `/TH /ID`, and `/TD /Headers`). Deterministic fixes are preferred because they are reproducible; more invasive AI-supported repair is reserved for defects that require diagnosis or rewriting.

### Bounded improvement

Verification results feed a keep-best loop. The process can apply a candidate repair, re-run evidence, keep an improvement, revert a regression, and stop when results plateau.

### Output, PDF/UA-1 & PDF/UA-2 modes, and multi-format bundles

The pipeline produces accessible HTML, a source-bound evidence report, and native tagged PDF outputs in either `original_layout` mode (preserving visual pages, embedding offline substitute fonts, and applying an incremental Matterhorn tag-tree post-pass) or `clean_rebuild` mode (Chromium HarfBuzz/BiDi + MathML re-typesetting, 16:9 slide-deck preservation, and optional AcroForm widget overlays for flat forms), targeting either PDF/UA-1 (ISO 14289-1) or PDF/UA-2 (ISO 14289-2:2024). Office, image, and text-family inputs (markdown, plain text, CSV/TSV, spreadsheets, and public Google Docs/Sheets/Slides/Drive links) produce accessible HTML rather than pretending generic conversion reconstructs an editable Office source. Editable and alternate exports include DOCX, ODT, EPUB 3, DAISY 3, uncontracted Grade-1 BRF, Before/After screen-reader transcripts, optional local Kokoro/Piper (or opt-in Gemini) neural narration with synchronized read-along EPUB, and one-shot multi-format accessible bundles with SHA-256 manifests and turnkey organization review portals, each with a disclosed validation boundary.

## Evidence model

Complete application-level HTML evidence combines a rubric-based accessibility review with axe-core and IBM Equal Access checks. These are not interchangeable scores. The rubric can address contextual requirements that rule engines may not decide; rule engines provide deterministic findings for supported machine-testable patterns.

Evidence is tied to the artifact being delivered. AlloFlow binds verification to the exact HTML output and, in the portable workflow, binds the repair plan to a SHA-256 digest of the source. Stamped reports and worksheets make stale or altered evidence detectable.

A tagged PDF and browser-accessible HTML are different artifacts. Every PDF output receives internal structural preflight and Stage 1B offline PAC 2024 / Matterhorn tag-tree inspection across 11 structural checkpoints (catalog `/Lang`, XMP PDF/UA identification, `DisplayDocTitle`, `/MarkInfo /Marked true`, `/Tabs /S`, `/TH /Scope` and complex-table `StructTreeRoot /IDTree` + `/TD /Headers`, `/Figure` alt text, link `/Contents` and `/F 4` Print flags, heading hierarchy, and multi-page `/Outlines` bookmarks). When local Java and veraPDF are available, the final PDF bytes also receive independent PDF/UA-1 (ISO 14289-1) or PDF/UA-2 (ISO 14289-2) validation. Generated EPUB 3 packages can be validated locally with W3C EPUBCheck 5.3.0 and DAISY Ace 1.4.6. Passing these checks evaluates only machine-checkable rules; it does not prove every description is meaningful or every reading-order choice matches author intent.

A qualified reviewer still compares source and output; checks reading order, tables, equations, forms, and image descriptions; tests keyboard and assistive-technology use where relevant; and resolves cautions that automation cannot decide.

## Delivery paths

### Application pipeline

The full AlloFlow application presents an interactive document workflow with preview, audit, repair, verification, export, and review controls. Its AI and storage boundaries depend on the selected runtime.

### Portable Agent Skill v0.2.9

The portable Skill is the simplest public remediation distribution. A user attaches a document in a compatible AI workspace. The selected host model analyzes it and creates a strict, source-bound repair plan. Bundled scripts perform deterministic rebuild and validation, then produce HTML, tagged PDF when local capability is present, a scoped report, and a privacy receipt. A fresh-context second reader or human reviewer verifies the result. Source files are never overwritten; automatic rebuild is blocked for interactive forms, signed documents, certificates, and legal records.

The neutral Skill is the ordinary direct-use package. The OpenAI package supports the publisher and submission flow, while the Claude Code wrapper supports that plugin environment. They are versioned, checksum-listed assets in the `portable-v0.2.9` GitHub Release, not the Claude Desktop MCP connector. Baseline scripts require Python 3.9 or newer; tagged PDF needs local Node, Playwright, and Chromium capability; PDF/UA validation needs a separate local Java and veraPDF setup.

### Local MCP connector

The local MCP connector exposes 50 tools for remediation, auditing, extraction, redaction, active-content sanitization, form conversion, PDF/UA-1 & PDF/UA-2 validation, Before/After transcripts, multi-format accessible bundles, narration, and turnkey batch review hubs (with optional `ALLOFLOW_MCP_TOOLSETS` filtering, live `resources/subscribe` job updates, `sampling/createMessage` keyless model turns, and `elicitation/create` confirmation gates). It includes a canonical companion Skill and a universal setup launcher (`npx -y alloflow-remediation-mcp setup`) for Claude Desktop, Antigravity, Codex CLI, Claude Code, Cursor, Gemini CLI, and VS Code. Offline document tools keep document data local. Setup and some export helpers can download public dependencies without intentionally sending document content; credential checking sends only the key. Keyless agent-bridge remediation routes prompts and page images through the user's MCP host model, while direct Gemini remediation or opt-in Gemini TTS sends document content only when configured with the user's own key.

Versioned MCPB binaries (currently `mcpb-v0.13.8`) are published as GitHub Releases and indexed on the official MCP Registry as `io.github.Apomera/alloflow-remediation`. Each release is built in CI from a tagged commit and must pass parity tests, dependency audits, and clean-room artifact verification before publication; it ships with a SHA-256 checksum record, a CycloneDX SBOM, offline Standard-14 substitute fonts, and a GitHub build-provenance attestation binding the downloadable bytes to the workflow that produced them.

### Institution-owned remote pilot architecture

The repository contains a fail-closed remote MCP design using institution-owned Cloudflare infrastructure for OAuth, opaque identifiers, private storage, durable workflows, isolated containers, quotas, and retention. It has not been provisioned as a public service and is separate from the Cloudflare Pages browser application.

## Privacy boundaries

- Portable Skill: the attachment is processed by the chosen host agent under its terms and settings. Bundled scripts make no document request to AlloFlow, Cloudflare, a remote MCP, another model API, or telemetry.
- Local MCP: offline document tools keep document data local, and default audio narration (`narration_provider: "auto"`) runs locally via Kokoro or Piper. Some setup and export helpers fetch public dependencies without intentionally sending document content; credential checking sends only the key. Public Google Docs/Sheets/Slides/Drive intake (`google_url`) fetches only unauthenticated public URLs from trusted Google hosts with redirect and size bounds. Agent-bridge remediation passes prompts and page images through the MCP host's model; direct Gemini remediation and opt-in Gemini TTS (`narration_provider: "gemini"`) send derived content only when explicitly requested with the user's key. Local job metadata and clip caches persist on disk until cleared (job records up to 30 days).
- Cloudflare-hosted browser app: Cloudflare Pages delivers static application assets. Ordinary web configuration, including a configured provider key, is stored in that browser's unencrypted local storage; shared or student devices should be avoided and keys removed after use. AI requests go to the selected provider. Cloudflare Pages is not the remediation document service.
- Packaged Electron Desktop: provider keys can use OS-backed encrypted storage, and supported local models can avoid a remote model provider for compatible operations.

No path should be used for protected content solely because it is described as local or portable. Institutions must approve the host, account, provider, retention, device, storage, and human workflow together.

## Case-study evidence

Repository test reports provide examples under specific conditions, not general accuracy estimates.

A dated five-document corpus report recorded agreement between two PDF/UA validation pathways across all five tested outputs and zero failed rules in those runs, alongside corroborating axe-core and IBM Equal Access results on the tested HTML.

A 126-page case recorded 1,663 of 1,663 verification items in its round report. A separate 40-page, 17-image teacher-guide case recorded 388 of 388 items after verification exposed seven authoring discrepancies and they were corrected. These examples show why an evaluator must be able to block or revise output—not merely produce a positive score.

In December 2026, the local MCP pipeline was exercised at scale against publicly posted Maine K-12 school-district, education-foundation, and public-university documents (spanning hundreds of real-world PDFs across strategic plans, multilingual family notices, financial reports, board policies, program handbooks, and institutional guides, using zero student records or private files). Running real public-sector layouts at volume exposed failure modes rarely seen in synthetic fixtures—including clip-split single lines misread as two columns, letter-spaced chart axes, look-alike OCR glyphs, em dashes parsed as minus signs, multi-page split tables, complex spanning-header grids, and benign Adobe InDesign viewer triggers—each of which was converted into deterministic checks, repairs, and automated regression tests. These batch packages serve as inspectable engineering records and human review queues, not statistical accuracy guarantees or compliance certifications.

## Current limitations and non-claims

- Automated output is not a legal opinion, accessibility certification, or substitute for an organization's conformance evaluation.
- A zero-finding axe, Equal Access, Matterhorn tag-tree, or veraPDF run covers only the machine-checkable rules and rendered state tested.
- AI review can be inconsistent and must be corroborated by deterministic checks and people.
- OCR can misrecognize characters, order, mathematical notation, or language; right-to-left scripts (such as Arabic) require native-reader verification of reading order and letter shaping.
- Alternative-text quality, dense symbolic equations, multi-series scientific plots, source fidelity, and reading-order intent require human judgment.
- EPUB validation in the local MCP connector uses bundled W3C EPUBCheck 5.3.0 (requiring local Java) and DAISY Ace 1.4.6 (requiring local Node and Chromium) when available; browser-only exports and environments without those runtimes fall back to structural checks and report validators as unavailable rather than passing.
- DAISY 3 output is not currently backed by a contracted DAISY validator.
- BRF output is uncontracted Grade 1 and requires qualified review; Grade 2 UEB is not claimed.
- AI-assisted runs depend on the operator's own provider key, host model, and quota. Under provider rate limiting, a run can apply and verify repairs yet still fail to produce a final whole-document score.
- The remote institutional MCP is code for a pilot architecture, not a live public service.

## Adoption guidance

1. Inventory active, archived, duplicate, exempt-candidate, and high-impact content with counsel and accessibility leadership.
2. Prioritize documents people need to participate, apply, learn, communicate, or receive support.
3. Pair remediation with accessible templates, procurement requirements, training, and publishing gates.
4. Approve the complete host/provider/device data path before uploading protected documents.
5. Keep the source digest, output digest, check versions, findings, cautions, and review record together.
6. Include disabled users and assistive-technology testing; technical checks cannot represent the full experience.

## References

- U.S. DOJ, [First Steps Toward Complying with the Title II Web and Mobile App Rule](https://www.ada.gov/resources/web-rule-first-steps/).
- U.S. DOJ, [Fact Sheet on the Title II Web and Mobile App Rule](https://www.ada.gov/resources/2024-03-08-web-rule/).
- U.S. DOJ, [2026 Interim Final Rule extending compliance dates](https://www.ada.gov/assets/pdfs/2026-ifr.pdf).
- W3C WAI, [WCAG 2 Overview](https://www.w3.org/WAI/standards-guidelines/wcag/).
- W3C WAI, [WCAG 2 at a Glance](https://www.w3.org/WAI/standards-guidelines/wcag/glance/).
- AlloFlow, [current remediation pipeline architecture](https://github.com/Apomera/AlloFlow/blob/main/PIPELINE_ARCHITECTURE.md).
- AlloFlow, [generated WCAG capability map](https://github.com/Apomera/AlloFlow/blob/main/docs/wcag_sc_coverage.md).
- AlloFlow, [interim accessibility conformance report](https://github.com/Apomera/AlloFlow/blob/main/VPAT-2.5-WCAG-AlloFlow.md).
- AlloFlow, [portable remediation architecture and trust model](https://github.com/Apomera/AlloFlow/blob/main/docs/alloflow-portable-remediation.md).
- AlloFlow, [local MCP privacy policy](https://github.com/Apomera/AlloFlow/blob/main/desktop/mcp/PRIVACY.md).
- AlloFlow, [five-document cross-validation report](https://github.com/Apomera/AlloFlow/blob/main/mcp-testing/CROSS-VALIDATION-2026-08-04.md).
- AlloFlow, [Round 11: 126-page verification record](https://github.com/Apomera/AlloFlow/blob/main/mcp-testing/corpus/round-11/ROUND-11.md).
- AlloFlow, [Round 12: 40-page image-rich verification record](https://github.com/Apomera/AlloFlow/blob/main/mcp-testing/corpus/round-12/ROUND-12.md).
- AlloFlow, [portable remediation v0.2.9 release](https://github.com/Apomera/AlloFlow/releases/tag/portable-v0.2.9).

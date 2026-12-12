# AlloFlow document remediation review

**12 December 2026 · Local staging working tree · Engineering and product assessment**

> **Update after implementation.** This review records the original behavior. See the [fixes, verification results and remaining limits](audits/2026-12-12-document-remediation/implementation.md) for the current local changes.

A teacher asks students how the temperature changed from **−5 °C to 3 °C**. The visible worksheet gives an 8-degree rise. In a controlled test, the accessible HTML and PDF replacement text gave an **8-degree drop**. Both AlloFlow engine builds scored that version **100**, marked verification complete and returned a ready verdict. The page looked unchanged.

**Make preservation of the learner's task the first priority.** Fix the signed-value check, prevent silent file replacement in batches, and make outstanding review follow the actual download. Before a desktop demo, also verify the local package can open the workflow. The existing validators, review tools and recovery logic provide a useful base for all four changes.

[Reproduction steps and artifact hashes](audits/2026-12-12-document-remediation/reproduction.md) · [Current teacher workflow](teacher-guide/chapters/19-make-a-document-accessible.md) · [Human acceptance protocol](document-export-at-acceptance.md)

## Decisions in priority order

Priorities are my recommendations. **P0** means address before relying on the affected workflow for unattended distribution. **P1** means the next reliability milestone. **P2** means improvements to measure in a pilot. Effort is relative to the current codebase and excludes independent human validation.

| Priority | Decision | Who benefits | First proof of completion | Effort |
| --- | --- | --- | --- | --- |
| P0 | [Compare signed measurements and their context in the source, HTML and final PDF](#1-preserve-the-answer-students-can-derive) | A student gets the same question and answer in each reading mode | Moving a minus is held in both builds. An unchanged temperature passes. | Medium |
| P0 | [Reserve all final batch filenames and reconcile the archive](#2-deliver-every-file-and-report-outstanding-work-consistently) | A teacher gets every lesson in a mixed folder | Three colliding source names yield three distinct verified bodies in any order | Small |
| P0 | [Use a single review decision across UI, ZIP, CSV and report](#2-deliver-every-file-and-report-outstanding-work-consistently) | A reviewer can trust the count of outstanding items | An expert hold appears in all outputs and never contributes to a ready count | Small first fix, medium for all routes |
| Before local demo | [Rebuild the desktop package from matching inputs in isolation and exercise the actual route](#4-make-desktop-delivery-a-real-acceptance-check) | A presenter can open remediation | Clean Chromium loads the packaged dialog and deferred scripts with integrity enabled | Small to medium |
| P1 | [Bind evidence to each exported version and correct alternate-format losses](#3-check-what-the-learner-receives-in-each-format) | Students using EPUB, Word, audio or braille receive usable equivalents | Reopen the bytes, verify format checks and complete the same classroom task | Medium |
| P1 | [Align intake limits and give shared devices an explicit storage policy](#5-make-intake-and-retention-predictable) | Teachers can predict what loads and what stays on a device | Queued counts match preflight. Expired documents stay expired after reopening. | Small to medium |
| P2 | [Focus review on high-impact differences and collect human outcomes](#6-enhancements-worth-a-pilot) | Teachers spend time on issues that change instruction | Measure errors that escape review, completion of learner tasks and reviewer time | Medium to large |

## What to do with a lesson today

- For calculations, dates, answer choices and charts, compare the original against the **downloaded** HTML and the PDF's accessible reading order. Try the actual question with a reader. A matching screenshot alone missed the temperature error.
- Give each source a distinct simple stem such as `Science_001` before a batch run. Reconcile every filename and open the saved result for each source. Inspect **Expert Review** even when **Fully Verified** says yes.
- Check that students can still perform the required action. For a worksheet, try selecting, typing, saving and reopening an answer. For an audio or braille version, check one numbered instruction, one formula and any language switch.
- On shared machines, use synthetic or approved material. Treat project auto-save, recent work and resumable batches as separate storage controls.

## What the pipeline does today

| Stage | Current implementation and strengths | Where to inspect |
| --- | --- | --- |
| Intake | File type and size checks, sequential reads, document identity, cancellation, page ranges and resumable batches. Browser intake includes PDFs, Office documents, images, Markdown, spreadsheets and delimited text. Capabilities differ by route. | [Batch view](../remediation_modules/view/05_pdf_audit_view_core.jsx#L3075), [ownership and exported API](../remediation_modules/pipeline/06_core_lock_and_exports.js#L114) |
| Source evidence | Extracts PDF text by page, fields and existing structure. OCR can reconcile recognized words and page positions with vision output. Native text, OCR and inferred descriptions have different reliability. | [Extraction](../remediation_modules/pipeline/02_office_and_pdf_extractors.js#L530), [form data](../remediation_modules/pipeline/02_office_and_pdf_extractors.js#L1030), [OCR](../remediation_modules/pipeline/02_office_and_pdf_extractors.js#L3597) |
| Baseline and repair | Audit establishes a baseline. The engine can fall back to slices, build structured content and apply deterministic repairs. It checks individual AI proposals and their reassembly against earlier content, preserving evidence of rejected edits. | [Audit](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L1352), [repair](../remediation_modules/pipeline/01b_core_orchestration_head.js#L7494), [reassembly](../remediation_modules/pipeline/03b_core_fix_loop.js#L1347), [repair loop](../remediation_modules/pipeline/03b_core_fix_loop.js#L3798) |
| Verification | AI audit, axe and IBM Equal Access contribute separate evidence. Source coverage, reading order, tables, numbers and OCR quality can raise fidelity concerns independently. The engine binds final HTML to a digest. | [Fidelity](../remediation_modules/pipeline/03b_core_fix_loop.js#L8134), [verification and binding](../remediation_modules/pipeline/03b_core_fix_loop.js#L8940), [evidence module](../accessibility_evidence_module.js) |
| Human review | Diff, repair history, review guides, evidence and attestations support checking the result against the original. The workspace can distinguish a completed job from a reviewed one. | [Preservation review](document-remediation-review.md), [workspace](../remediation_workspace_component.jsx#L8), [MCP source excerpts](../desktop/mcp/remediation_headless_driver.cjs#L2936) |
| Delivery | Original-layout tagging and typeset exports have artifact checks. Shared exporters generate other formats. The desktop connector adds independent PDF/UA and EPUB evidence where available. Batch delivery assembles HTML, optional PDFs and reports. | [Tagger](../remediation_modules/pipeline/04_reports_and_inplace_tagging.js#L1325), [batch](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3354), [connector PDF evidence](../desktop/mcp/remediation_verification.cjs#L109), [EPUB validation](../desktop/mcp/remediation_epub_validation.cjs#L272) |

Three execution paths matter. The browser requests a smaller pipeline followed by deferred PDF repair and tagging scripts. The desktop connector runs the full pipeline in an isolated Chromium page and has fast Node exporters. The [portable Python path](alloflow-portable-remediation.md) consumes a source and repair plan and has its own limits. A successful check on one path covers only what it exercised.

## 1. Preserve the answer students can derive

**Reproduced end to end in the driver.** I generated a one-page, born-digital worksheet. The only changed model response moved one minus sign between two readings. Scripted audits stayed constant to isolate deterministic detection. I compared a correct control and the altered version using both the standalone pipeline and the three browser scripts preloaded in the same driver. The runs allowed two fix passes, used a target of 95, disabled polishing and auto-continue, and made eight scripted calls each. These tests measure whether AlloFlow catches a specific supplied error. They do not estimate the frequency of model errors.

| Observation | Control | Minus moved |
| --- | --- | --- |
| Source and printed PDF | −5 then 3 | −5 then 3 |
| Accessible HTML and paragraph `/ActualText` in the saved PDF | −5 then 3 | 5 then −3 |
| Implied change | +8 °C | −8 °C |
| Score and engine verdict | 100, complete, ready | 100, complete, ready |
| Missing tokens and fidelity notes | 0, none | 0, none |
| Delivery verdict | Verified | Verified |
| veraPDF 1.30.2, PDF/UA-1 | 106 rules, 480 checks passed | 106 rules, 480 checks passed |

The original and all four output PNGs had the same SHA-256 at 100 dpi. I reopened the PDFs and compared page text with the structure tree. The discrepancy is present in the saved bytes. I did not test what a particular reader would announce. The [PDF Association explains replacement text and reader differences](https://pdfa.org/glossary-of-accessibility-terminology-in-pdf/). [veraPDF documents its machine-verifiable scope](https://docs.verapdf.org/validation/).

**Why it escaped**

- The [numeric inventory](../remediation_modules/pipeline/01_pure_helpers_and_policies.js#L3110) counts unsigned values and deliberately drops single digits to avoid page and list noise. The [loss check](../remediation_modules/pipeline/01_pure_helpers_and_policies.js#L4734) compares frequencies. In direct tests it flagged 15 changing to 16, but missed −15 and 23 changing to 15 and −23, and missed the same two values trading owners.
- The [wording normalizer](../remediation_modules/pipeline/01_pure_helpers_and_policies.js#L4619) retains a hyphen between numerals but drops a leading sign. The [tagger's comparison](../remediation_modules/pipeline/04_reports_and_inplace_tagging.js#L5229) consequently reported no wording difference. Global [token coverage](../desktop/mcp/remediation_narration_plan.cjs#L742) also found no missing token when the minus moved.
- An HTML digest identifies the exact version checked. It cannot identify a mistake already present when the engine first constructed that version. A later faithful repair can preserve the mistaken extraction.
- A separate AI-free edited-HTML test reproduced the discrepancy with overall verification still **partial**. Removing the only minus or adding a negation triggered existing holds. Keep those controls. The defect is narrower than a general failure to detect changed text.

**Recommended change** — Compare a measurement as a signed value plus unit, local label and source location. Start with paragraphs and table cells. Match ordinary hyphens and Unicode minus signs in numeric context, preserve single-digit data, and treat list markers, page numbers, dates, ranges and decimal separators explicitly. Flag ambiguous associations for a person. Do not automatically rewrite an uncertain scan.

Run the comparison when creating the first structured version, after manual changes and on the final tag tree. Reuse the existing wording hold and source excerpts. Show the teacher “Page 1, sunrise. Printed −5 °C. Accessible version 5 °C.” Include a direct link to the relevant passage, and invalidate that review when the passage changes.

**Regression set** — Add the two temperature examples to [wording hold tests](../tests/remediation_wording_differs_hold.test.js) and the scripted end-to-end fixture. Include unchanged negative values, added and moved signs, swapped cells, decimal commas, non-Latin digits, comparison operators, exponents and a real numbered list. Require the correct control to pass and the changed material to be held even when other engines return a perfect score.

## 2. Deliver every file and report outstanding work consistently

### Silent overwrite in a completed batch

**Reproduced** in a real browser ZIP reopened with CRC verification and in the desktop-style save payload. I supplied completed queue records with unique HTML and intercepted the download. No file was written to a teacher folder.

| Source in queue order | Chosen base | Surviving HTML |
| --- | --- | --- |
| `Lesson.pdf` | `Lesson` | First lesson |
| `Lesson.docx` | `Lesson-2` | Missing |
| `Lesson-2.pdf` | `Lesson-2` | Third lesson |

Telemetry reported three processed records. The archive had two HTML files. The [allocator](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3363) counts duplicate original names after normalization but never reserves the name it generated. The third file therefore takes the second file's slot. Both [save paths](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3539) consume the same ZIP entries. The PDF loops use the same mapping, though this probe only demonstrated a lost HTML entry.

**Fix** — Reserve each complete output path in a single case-insensitive set before adding it. Resolve conflicts with the next free suffix. Account for every derivative, including `_typeset_tagged.pdf`, plus fixed report names. Before announcing success, match every expected source ID and output kind to exactly one entry and digest, or to an explicit reason an output was withheld. Test case changes, names reduced to underscores, numbered suffixes, different folder order and repeat downloads.

### The report clears a review the workspace keeps open

**Reproduced** using a constructed record with clean engine checks, a valid HTML binding, score 100, `needsExpertReview: true` and a numeric fidelity concern. This is a reporting test, independent of the temperature fixture.

| Surface | Result for the same record |
| --- | --- |
| [Workspace](../remediation_workspace_component.jsx#L8) and [live count](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3163) | Excludes the item from fully verified. The live review counter separately considers manual review only. |
| Distribution and release helpers | Review required, PDF release gate declined |
| [ZIP summary](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3354) | 1 processed, 1 fully verified, 0 review required |
| [Exported CSV and HTML report](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3494) | Fully Verified Yes, Manual Review No, Expert Review Yes. The report says “Processed · fully verified”. |

**Fix** — Use the workspace's conservative interpretation in every formatter now. Treat manual review and expert review as separate reasons in a single outstanding-review set. Count the union once. Keep completed work available for correction and label drafts clearly. Reserve “ready” for the tested scope and exact output.

### One decision for each output

These functions answer different questions. The [browser single PDF flow](../remediation_modules/view/05_pdf_audit_view_core.jsx#L1545) adds a severe content hold below 80% character coverage or for refusal text. The [distribution verdict](../remediation_modules/pipeline/01_pure_helpers_and_policies.js#L9354) raises review below 90% and for specific fidelity findings. The [batch PDF loop](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3472) checks the PDF delivery verdict. The [connector](../desktop/mcp/remediation_headless_driver.cjs#L2804) also checks a release gate and later combines independent validator evidence. Some routes deliberately allow a person to take a draft. Preserve that choice and show its limits.

Two additional risks emerged in direct API tests. They need regression tests even though I did not observe these exact records coming from a normal teacher session.

- A score-only object `{afterScore: 100}` returned `ready` and `distribution_ready` from the two helpers. A stale record marked complete could also get through. For a distribution decision, require current evidence and represent missing evidence explicitly.
- A constructed record with two Equal Access failures under `secondEngineAudit` could return `success` from [remediationOutcome](../remediation_modules/pipeline/01_pure_helpers_and_policies.js#L9217), which reads `equalAccessAudit`. The [internal caller](../remediation_modules/pipeline/03b_core_fix_loop.js#L8976) supplies that name, while the [returned record](../remediation_modules/pipeline/03b_core_fix_loop.js#L9045) exposes the other. Normalize once at the API boundary and test a round trip.

**Bind the saved version.** The engine already [hashes the verified HTML](../remediation_modules/pipeline/03b_core_fix_loop.js#L8951). [Batch export sanitizes again](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3380). On both automatically generated weather documents, the sanitizer changed 4,780 characters to 4,888 and the original binding failed. The serialized body and its text were unchanged in these two samples. This is a provenance gap, with no demonstrated content loss in that step. Keep sanitization. Produce a canonical safe version before verification when feasible. Otherwise record the transformation, run affected checks on the derivative and hash the exact bytes written.

Extend the [existing evidence model](../accessibility_evidence_module.js) and [connector's byte validation](../desktop/mcp/remediation_verification.cjs#L99) with a small record per artifact. A document can be ready as HTML and still need review as audio.

| Record | Contents |
| --- | --- |
| Identity | Source digest and selected pages, parent version, output kind, exporter and options, final byte count and digest |
| Evidence | Checks run, scope, validator versions, missing checks, concerns with source locations and human decisions tied to the current version |
| Decision | Processing status, separately whether the artifact is a draft, needs review, is blocked, or is ready for the tested scope. Include the specific reason and next action. |

Use the same record to render the dialog, batch totals, download contents, connector response and saved report. A changed source, version, export option or validator scope must invalidate affected evidence. Include those inputs in [tagged PDF cache reuse](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L3400), which currently compares item ID and HTML stamp. I did not observe an actual stale PDF cache hit.

## 3. Check what the learner receives in each format

I exported a synthetic garden lesson with Spanish, Arabic, a temperature table, instructions beginning at item 4, a checked box, a prefilled observation, superscript and subscript, and a MathML fraction. The evidence below comes from reopened files or the actual speech plan. It does not establish reader usability.

| Format | What survived | What needs attention |
| --- | --- | --- |
| DOCX | Language runs, script formatting, static checkbox, field text and native fraction | Both list items use a numbering definition starting at 1. No override restores 4. I inspected XML. Word layout remains untested because LibreOffice was unavailable. |
| ODT and DAISY text | Observation text and a linearized fraction | Neither saved list retained its starting value. Test the spoken mathematical meaning in a reader. |
| EPUB 3 | `start="4"`, MathML, language markup, static checkbox and observation text | A form label referenced the input after it was converted to text. Built-in validation returned valid. EPUBCheck 5.3.0 failed with `RSC-005`. Changing just that label to a span yielded zero errors and warnings. |
| Accessible narration plan | English, Spanish and Arabic runs. Changing a MathML numerator or a negative sign changed the planned text. | No warning when “Frost present” changed to “No frost observed”, a checked box became unchecked, item 4 became 1, or superscript and subscript became ordinary digits. Each pair had identical spoken text. The table read row values without repeating the column names. |
| Grade 1 BRF fallback | Reported unsupported characters explicitly | The 12 Arabic letters were dropped. This concerns the tested connector fallback. The browser has a separate liblouis path. |

The mixed lesson's coverage check **blocked** on an undescribed MathML fraction, even though the segment plan contained linearized text. I repeated the comparisons with that fraction replaced by “three quarters”. Coverage then reported **27 of 27 eligible units matched**, no issues, and two interface controls excluded. The value, checkbox, starting number and script differences still disappeared from the planned speech. The measurement describes eligible text. It cannot establish that a learner has all of the information needed to answer.

**Focused fixes**

1. Convert [controls and their labels](../remediation_modules/view/03_epub_daisy_braille_narration.js#L394) together when producing a static version. Verify every surviving reference against an allowed target. Keep the visible prompt, meaningful state and value. When completing the task requires input, offer a fillable alternative. The [connector already invokes independent validation](../desktop/mcp/alloflow-remediation-mcp-stdio.cjs#L4889) after the structural check. Surface its outcome wherever the format is offered and extend the browser self-check. [EPUBCheck checks publication conformance](https://www.w3.org/publishing/epubcheck/).
2. Compute ordered list labels once from the document's start, direction, per-item overrides and nesting. Use them in [Office conversion](../remediation_modules/view/02_docx_odt_pptx_exporters.js#L647), DAISY and [narration](../remediation_modules/view/04_doc_modes_and_diagnostics.jsx#L591). The [source coverage check](../desktop/mcp/remediation_narration_plan.cjs#L571) already understands several of these cases. Reuse its rules.
3. Distinguish an empty answer slot, a meaningful prefilled value and a private student response. The [planner excludes interactive controls](../desktop/mcp/remediation_narration_plan.cjs#L74) and builds language runs separately. Its simple text helper retained the field value while the actual segment plan lost it. Preview **the segments that will be synthesized**. Add an explicit option for reading table values with row and column labels, plus pronunciation checks for exponents, chemical notation and fractions.
4. When an output drops an entire language or cannot preserve interaction, explain which part is affected before download and recommend a usable format. Keep the [Grade 1 warning](../desktop/mcp/remediation_node_exporters.cjs#L233) and test any alternative braille table with proficient readers.

## 4. Make desktop delivery a real acceptance check

**Reproduced on the local package.** The [desktop runtime](../desktop/runtime/alloflow-desktop-runtime.cjs#L6195) serves `desktop/app-build` under `/app/`. I mapped those exact files into a clean, isolated Chromium context at `/app/?mode=remediation`. With native script integrity enabled and external requests blocked, the packaged shell requested the standalone pipeline and audit view. Both failed integrity verification, the registry reported failures, and the app said the audit window could not load. The [desktop build check](../desktop/scripts/check-desktop-app-build.cjs#L28) passed on that same snapshot.

The root and all three inspected desktop copies of the six modules below were byte-identical. The source host and generated React source contained current integrity values. The compiled entries `main.af80a211.js` in app-build and `main.9267b6bf.js` in web-app/build still referenced the standalone pipeline and lacked the matching digests. Recopying the modules alone cannot resolve that mismatch.

A separate, in-memory build of the current React source opened the workspace. The real [lazy loader](../AlloFlowANTI.txt#L18159) obtained the browser pipeline, PDF remediation and tagging functions. This was an isolated source comparison using esbuild and existing CSS. Other shell modules also showed integrity errors in the isolation test. The AI-disabled profile correctly refused to process a document through the app. I used the scripted driver for the successful remediation tests. No published installer, live CDN or user session was tested.

| Local file | SHA-256 prefix | Raw bytes | Gzip bytes |
| --- | --- | ---: | ---: |
| `doc_pipeline_module.js` | `bd1d498a05d1` | 5,213,199 | 1,421,551 |
| `doc_pipeline_browser_module.js` | `3c23e71a5b06` | 2,936,568 | 750,421 |
| `pdf_remediation_module.js` | `3f275e76bf29` | 311,680 | 90,200 |
| `pdf_tagging_module.js` | `4375f78f9a7a` | 229,851 | 65,247 |
| `view_pdf_audit_module.js` | `931c8b16a8f9` | 1,995,638 | 451,888 |
| `document_exporters_module.js` | `bc230262dba6` | 238,623 | 60,437 |

The browser pipeline and audit view together account for **4.93 MB raw, 1.20 MB gzip** before additional dependencies. All three pipeline scripts total 905,868 gzip bytes. These are local compression measurements. Minification also differs between builds. Network transfer, parse time, cold start and peak memory need separate measurements.

**Recommended release check**

1. Build an isolated package from one consistent revision, including all slices, generated modules and pins. Use the existing desktop build path. Keep integrity checks enabled.
2. Validate every requested hash against the emitted main entry and actual served bytes. Open `/app/?mode=remediation` cold and after a cache update. Fail on missing registration, integrity errors or a missing dialog.
3. Exercise the real lazy imports, retry and fallback. Process the one-page fixture with a local scripted transport, open the result and inspect the saved artifact. Include cancellation during a deferred import and verify a later document cannot receive the earlier result.
4. Add the split build script, all three outputs and a successful split scenario to the maintained [validation manifest](../dev-tools/remediation_validation.json). Keep the [split-specific tests](../tests/doc_pipeline_browser.test.js) and the [existing independent veraPDF job](../.github/workflows/verify.yml#L564). The latter catches new rule failures. The signed-value example needs an additional semantic assertion.

**Repair the recovery test harness.** The [recovery spec](../tests/e2e/remediation_batch_recovery.spec.ts#L5) extracts source fragments and calls them with a partial dependency list. The original three tests stopped at an undefined [translation helper](../remediation_modules/pipeline/01_pure_helpers_and_policies.js#L3). Supplying that helper alone let two pass. The third recovered a completed file as pending because a missing [JSON reviver](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L943) was caught as a read failure. Repeating with both real helpers passed reload and retry, multi-tab ownership and unavailable storage. Use a shared fixture that exercises the built module, and retain a negative test for genuinely unreadable records. These results do not establish a production recovery failure.

## 5. Make intake and retention predictable

**Selection and memory.** The [preflight](../remediation_modules/view/05_pdf_audit_view_core.jsx#L3202) uses a 60-file ceiling, device-dependent per-file limits of 32, 64 or 96 MiB, and 200 MiB when device memory is unknown. The [browser reader](../remediation_modules/view/05_pdf_audit_view_core.jsx#L3102) independently refuses anything above 50 MiB. With an 8 GB profile and file sizes of 60, 40 and 40 MiB, preflight accepted 60 and 40 and rejected the third under its 128 MiB aggregate limit. The reader then rejected 60. Only **one of two eligible 40 MiB files** entered the queue. This used real intake functions with file metadata and a stub reader, without allocating large documents.

Compute one effective limit per input route before reserving space. If a read or conversion fails, reclaim its reservation and reconsider waiting items. Preserve the current sequential reads. Show counts by reason and let the teacher process remaining files as a second batch. Test file picker, drop, folder, resume and unknown-memory cases against the same examples.

**Recent work and shared devices.** In a fresh browser profile I seeded a synthetic November 1 record and disabled project auto-save. The app restored it on December 12 and renewed its saved timestamp while that setting stayed off. The [recent-work effect](../AlloFlowANTI.txt#L30027) saves a result containing source text, final text, HTML and audit data where available, retaining up to five entries by count. The [restore path](../AlloFlowANTI.txt#L30084) reads the latest record without an age test. [Project auto-save](../remediation_modules/view/05_pdf_audit_view_core.jsx#L5998) controls a different operation.

The [IndexedDB retention helper](../remediation_modules/pipeline/01b_core_orchestration_head.js#L3053) defaults to 24 hours unless longer retention is enabled. The [recent-work delete action](../AlloFlowANTI.txt#L30428) clears localStorage records and resets the workspace while announcing all cached remediations were deleted. That handler does not demonstrate deletion of the separate [audit and resume stores](../remediation_modules/pipeline/02b_core_audit_and_batch.js#L217). I did not inspect a real user's stored documents or run a deletion test against them.

Offer three clear choices before intake, such as **This session only**, **Resume for 24 hours** and **Keep a project**. Record creation, last access and expiry separately. Opening a file should not renew the expiry unless the user chooses to keep it. Describe what a delete command covers and report completion per store, including partial failures. Test restoration, expiry, quota failure, multiple tabs and deletion using only synthetic profiles.

## 6. Enhancements worth a pilot

### Give teachers a shorter review path

Build on the current diff, source excerpts and preservation review. Start with the choice of learner task. The same worksheet might need to be read, filled in, edited, listened to or kept visually aligned with a printed packet. Suggest formats that preserve the selected task and identify what becomes static. Keep translation and simplification as separately named derivatives linked to the faithful version.

Order the review queue by possible impact on the learner. Put changed numbers, negations, missing passages, ambiguous reading order, mislabeled inputs and uncertain chart meaning above cosmetic issues. For each item show a short source excerpt or page crop, the proposed version and what the selected format will expose. Reuse the existing source references where available. If a match is ambiguous, show the page without automatically focusing a guessed element.

Offer **Keep source**, **Correct**, and **Mark for specialist** with a reason and an undo option. Recheck changed passages, then recheck the document-wide heading order, references, reading sequence, duplicate IDs and final bytes. Preserve task-level review history locally according to the selected storage setting.

### Measure success using classroom tasks

Start with six synthetic cases and two independent reviewers per case, including people who use the relevant assistive technology. This pilot would surface usability defects. A population-wide accuracy estimate would require a larger representative sample. Reuse the [existing acceptance packet](document-export-at-acceptance.md) and [fidelity protocol](document-remediation-fidelity-validation.md). Record the exact file hash, app and reader versions, device, method, outcome and reviewer disagreements. Follow [W3C's PDF reading and tab order test guidance](https://www.w3.org/WAI/WCAG22/Techniques/pdf/PDF3).

| Case | Task that must survive | Evidence to capture |
| --- | --- | --- |
| Temperature worksheet | Identify both readings and calculate the change | Same answer from the source, HTML, PDF text and narration |
| Two-column passage with a sidebar | Read paragraphs in sequence and navigate by heading | Missing, repeated or interleaved passages and focus order |
| Table with row and column headers | Find a measurement by location and time | Correct cell and both header associations |
| Scanned worksheet with a chart | Find a value and explain the trend | OCR substitutions, labels, chart data and description quality |
| Fillable worksheet | Locate, fill, toggle, reset and revisit controls with the keyboard | Labels, selections, focus, persistence and any lost interaction |
| Multilingual STEM lesson | Follow item 4, understand the units and read the fraction | Language switching, direction, list marker, mathematics and any dropped characters |

Track these measures per **output format and document type**, including the number of tested files. An untested or unavailable check needs its own category.

- **Incorrectly cleared outputs** — Of the outputs judged ready by the system and independently reviewed, how many had a material error? Hold a release for a known wrong answer, missing file or undisclosed loss of required interaction in the regression set.
- **Unnecessary review** — Of those held, how many were acceptable without change? Track this alongside missed errors to avoid pushing every case to a teacher.
- **Task completion and review effort** — Correct unaided completions, time to find the issue, reviewer minutes per document, unresolved items and rework after export.
- **Delivery reliability** — Unique expected versus actual files, missing checks, failed resumes, duplicate processing, and successful cold opens of a packaged workflow.
- **Performance** — Time and calls by extraction, OCR, audit, repair, verification and export. Record retries and peak memory by pages and input type. Instrument the existing [repair monitor](../remediation_modules/pipeline/07_pdf_repair_monitor.js#L308) with counts and durations only. Avoid document contents in aggregate metrics.

### Get more value from the current benchmarks

The [document benchmark](document-remediation-benchmark.md) already separates local structural runs, a scripted pipeline and live providers. Keep those results separate. The local calibration run found **zero human-reviewed cases**. All 13 synthetic expectations matched. That validates the policy examples, without establishing the real-world accuracy of a 95 or 100 score.

The [telemetry microbenchmark](../dev-tools/benchmark_remediation_telemetry.cjs#L88) reported `salvageRan: false`. Its table mutation replaces 81 with 81. It passes a configuration object where [the salvage helper](../remediation_modules/pipeline/01_pure_helpers_and_policies.js#L9483) expects an acceptance function. A probe with a test predicate exercised the branch and kept one of two changes. Pass the real acceptance callback, require that it ran, and assert which safe change survived before using those timings. Keep no-op behavior as a separate control.

After the correctness fixes, measure cold and warm module loading, first useful review, per-page latency and repeat export. If large batches dominate, test incremental parsing and bounded export buffering first. If long unchanged documents dominate, reuse verified passage evidence only for unchanged content, context and policy versions. Keep a full-document final check. Avoid raising model concurrency or lowering thresholds until measurements identify the bottleneck.

## Validation and limits

I reviewed the local `staging` working tree based on `aa25ea9944`, including pre-existing uncommitted changes. Some inputs to the split build, exporter and repair monitor were untracked. A clean checkout at that commit may behave differently. The [pipeline manifest](../remediation_modules/pipeline_manifest.cjs) matched all ten slices and the [view manifest](../remediation_modules/view_manifest.cjs) matched all five. The [appendix](audits/2026-12-12-document-remediation/reproduction.md) identifies the assembled versions and reproducible probes.

| Evidence | Observed outcome | Interpretation |
| --- | --- | --- |
| Vitest | 1,748 distinct tests across 78 files passed across serial runs, including the 49 files in the maintained unit list | Three workers timed out starting. Isolated reruns resolved those timeouts and Windows issues creating junctions, confirming subprocess cleanup and running DAISY Ace. This was not a single uninterrupted CI run. |
| Chromium | 134 of 137 original tests passed across six selected files. All three failures were batch recovery tests. All three passed in an isolated diagnostic with the two omitted dependencies supplied. | The repository suite still fails as written. The diagnostic changed no test assertions or application behavior. |
| Export acceptance | All 72 automated checks in the acceptance fixture passed across five artifacts. I also inspected the rendered table, the eight-step water-cycle list and its separate notes page. | The acceptance template remained pending human testing. These checks are included in the browser suite above. |
| Offline pipeline self-test | All 11 checks passed on standalone and preloaded split scripts, eight scripted calls per run, score 85 to 100 | Confirms a functioning controlled path, including tagging, evidence binding and active-content scan. No live-model quality estimate. |
| Local portable benchmark | Six of six expected outcomes. Reading, worksheet, table, simulated scan and figure required review. The form was blocked. | One trial per case, plan-driven with PDF generation and veraPDF disabled for that benchmark. |
| Automated workspace check | Initial remediation dialog at 1,366 × 850 reported zero violations and zero incomplete findings under the selected axe WCAG tags | One interface state. No inference about every state, keyboard flow or final artifact. |
| Independent files | Reopened HTML, ZIP, PDF structure, DOCX, ODT, EPUB and DAISY. Compared renders, validator output, BRF fallback text and narration segments. | The strongest counterexamples are repeatable. Prevalence in real documents remains unknown. |

No product code, generated deliverables, shared Git index or deployment was changed as part of this review. The probes used synthetic content and local test assets. I did not use real student files, a live model, paid services, a protected session or a deployed environment. Human screen-reader, braille, voice pronunciation and Word-layout acceptance remain open.

**Recommended first work package** — Pair each of the three P0 defects with a failing regression example, ship the smallest correction for each, then run the same examples through a rebuilt desktop package and the actual browser loading path. Only then expand review automation. A passing score becomes more useful when a teacher can trace it to the exact file and the task a student is expected to complete.

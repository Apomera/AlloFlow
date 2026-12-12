# Document remediation follow-up

**12 December 2026 · Local work on staging**

[Original findings](../../document-remediation-deep-dive-2026-12-12.md) · [Reproduction before the fixes](reproduction.md) · [Human acceptance protocol](../../document-export-at-acceptance.md)

## What changes for a teacher

A score of **100** can still accompany a change to the answer. In the winter worksheet, the printed readings were **−5 °C at sunrise and 3 °C at midday**. The accessible copy that moved the minus sign to midday used to pass. The same case now **requires review** and the automatic connector withholds the tagged PDF. The unchanged version produced a tagged PDF. Traversing the saved structure tree in reading order returned the title, both original readings and the question.

Before sharing a document, compare the source with the exact download. Check the signed values, units and row labels. Answer the original question using the accessible reading order alone. For the sample above the answer is **a rise of 8 °C**. Recheck a new version even if an earlier copy passed.

- **Before distributing a batch**, count the documents and review the reasons in the report. A completed repair may still need a human decision. Repeated names receive separate paths. If the expected files and the archive disagree, AlloFlow stops the export before saving a partial batch.
- **When a number is flagged**, check the highlighted value and its source excerpt. Where the association is unambiguous, the review also shows the observed value. A repeated number can have several possible matches. Check its row and column before deciding. An outstanding expert hold stays visible after reopening a saved result.
- **On a shared device**, set **Save work on this device** before choosing files. **This tab only** prevents new automatic document copies and recovery downloads in this workflow. Save explicitly before leaving. The setting is remembered. It leaves earlier copies, manual downloads and provider policies alone.
- **Resume for 24 hours** lets you reopen recent results on the device. Opening a result leaves its original expiry intact. A separate opt-in may keep audit caches and progress longer. **Resume and download a project** is also available for single documents. Delete downloaded files separately.
- **To open help with the keyboard**, tab from the activity log to the help button and press Enter. Escape closes help and leaves the document workspace open.
- **For alternate formats**, check the actual list numbering, form responses and language. Static forms need an accessible way for students to respond. A braille file ending in `-REVIEW.brf` may have lost characters. Arrange a review by a proficient reader and provide a usable alternative before distribution.

## What the checks establish

| Area | Change and evidence | Remaining boundary |
| --- | --- | --- |
| [Numbers and review](../../../tests/e2e/remediation_signed_readings_golden.spec.ts) | The standalone and split builds both detect the moved sign even though verification completed and the whole-token check found nothing missing. [Focused tests](../../../tests/remediation_delivery_contract.test.js) cover values joined to labels, units, prices, fractions, decimals label swaps and a mathematical minus attached to a variable. The [PDF wording checks](../../../tests/remediation_wording_differs_hold.test.js) include raised and lowered digits and right-to-left text. | Matching is conservative and the unit list is limited. A hyphen may be a range, an identifier or subtraction. Check formulas and tightly joined text manually. The check cannot establish that two formulas are equivalent. |
| [Charts and repeated readings](../../../tests/numeric_fidelity_axis_scale.test.js) | A caption can summarize a scale with both bounds. The detector checks the sign and unit before crediting interior ticks. The same number as a separate observation must still be present. Repeating a heading on multiple pages differs from recording that temperature at two separate times. | The detector looks for evenly spaced runs of six or more readings. It has no way to confirm what the graphic itself means. Verify the chart, the labels and a data point manually. |
| [Archives and reports](../../../tests/remediation_delivery_contract.test.js) | Real ZIP files reopen with each expected body across all six orderings of three colliding names. A held item stays held across reports. The manifest identifies the bytes saved and records changes during sanitization. Tagged output depends on the current source, HTML and export settings. | Integrity establishes which bytes were examined. It cannot establish classroom equivalence. A reviewed draft may still be downloaded for correction. |
| [Intake](../../../tests/chatgpt_phase3_reliability.test.js) and [recovery](../../../tests/e2e/remediation_batch_recovery.spec.ts) | The browser applies its reader ceiling during selection. Failed reads free capacity. In the 60, 40, 40 MiB metadata case, both eligible 40 MiB files can enter the queue. Five Chromium cases exercise reload, retry, competing tabs, unavailable storage, private work and expired progress. | The intake example uses file metadata and a simulated reader. It does not measure peak RAM. Recent results, audit and progress stores, and downloaded files have different lifetimes. |
| [Office and reading formats](../../../tests/remediation_export_semantics.test.js) | Reopened DOCX, ODT and DAISY files retain list starts and restarts. The lesson retains the first instruction at 4. The Word paragraphs both reference numbering ID 2, whose level-zero definition starts at 4. The document also contains a native fraction with numerator 3 and denominator 4. Its static EPUB keeps safe visible field text and removes invalid label references. EPUBCheck 5.3.0 reports zero errors and warnings. | Native Word layout, reading systems, keyboard tasks and braille output still require human checks. The fallback can still drop unsupported characters. |
| [Narration](../../../desktop/mcp/remediation_narration_plan.cjs) | Changing a visible response, checked state, list start, script position or negative sign now changes planned speech. The mixed lesson with the fraction written out in words matched 31 of 31 eligible units. The undescribed MathML case stays blocked even though the prose matched. The separate braille fallback reported 12 omitted characters. | This checks planned text. No voice was synthesized. Pronunciation and table comprehension remain open. |

### What happened to the worksheet

An independent run before the final chart and math changes used the [embedded-font version](reproduction.md#1-signed-measurements-in-an-original-layout-pdf). The standalone and split engines each returned a tagged PDF for the unchanged lesson. Each passed **480 checks across 106 rules** in veraPDF’s PDF/UA-1 profile. Rendered at 100 dpi, both pages matched the original pixel for pixel. I also traversed each saved structure tree with pypdf and compared the text in child order. The review packet contains the unchanged split-engine file.

The moved-sign variants still earned 100 and had no missing whole tokens. Both produced a numeric finding and a review verdict. The connector returned `content_coverage_requires_review` and no tagged bytes. Pixel comparisons and automated conformance checks address different questions from the one students need to answer.

## Desktop checks

The [desktop verifier](../../../desktop/scripts/check-desktop-app-build.cjs) now examines the release embedded in the compiled application and the files served with it. The [regression test](../../../tests/desktop_app_build_parity.test.js) includes a stale compiled entry. A match between source and public copies alone could previously conceal that defect.

**The existing desktop package needs a rebuild before a demo.** The check on `desktop/app-build` rejected the compiled main script because it lacks the current loader identity. Updating the individual modules alone leaves this failure in place.

An earlier temporary keyless production build passed the desktop verifier for 801 assets and all 51 service worker digests. Both [Chromium smoke tests](../../../tests/e2e/remediation_edition_smoke.spec.ts) passed. A separate check exercised the deferred modules on a cold open, a reload with the service worker in control and a disconnected reload. The private setting survived and the signed-reading check caught the moved sign. This was before the last narrow-screen heading and numeric refinements. I did not replace the shared desktop build, test a final installer or deploy anything.

On a stable copy of staging with adequate space, run `node dev-tools/check_desktop_build_space.cjs`, then `npm --prefix desktop run web:build:isolated`. The build command replaces the local generated package. Verify that package and repeat the route tests before using it.

## Verification scope

All **1,591 unit tests** across 76 suites passed. Of the 545 Chromium tests, **543 passed together**. The two signed-reading tests stopped at missing offline dependencies in my isolated copy. After I restored the complete set of files listed in `desktop/mcp/vendor/manifest.json`, including the third-party notices and English OCR data, **both passed separately**. The combined command retained its failed status. I did not repeat the entire suite.

The [validation manifest](../../../dev-tools/remediation_validation.json) now includes chart, page-slicing and link tests. The isolated run used a local staging snapshot based on `aa25ea99440c` with uncommitted changes. All 560 tracked paths were unchanged. The command used one worker per phase with Chromium tracing disabled.

## Using the review packet

Extract the complete ZIP and open `Start-here.html`. The [acceptance protocol](../../document-export-at-acceptance.md) describes the underlying reading, timetable and form fixtures. The packet adds a winter worksheet, an image-only chart and a multilingual garden lesson. It includes answer keys under expandable headings, a blank review record and SHA-256 hashes of the example files.

1. Choose a learner task and one file. Ask two reviewers to try it independently using the intended reading system. Record the actual answer or action, any help needed and time spent before revealing the expected result.
2. For the chart, first produce an accessible version in the workflow under evaluation. The scan is intentionally image-only. For the form, compare keyboard behavior against the original. Check label, value, focus, reset and the ability to complete a new response.
3. Compare the two records. Keep any disagreement. An incorrect answer, a missing file or a lost required action should hold that version for correction. Keep untested combinations separate. These six checks can reveal a defect but cannot estimate real-world accuracy.

The packet is for review. Some static formats replace interactive controls with their visible state. The English grade-one braille fallback omitted characters in the multilingual example, so that output is excluded. No file with a moved minus sign is included.

## How to repeat the checks

From the repository root, run `node _build_doc_pipeline_module.js --check` and `node _build_view_pdf_audit_module.js --check`. To exercise the full selection, run `npm run verify:remediation -- --max-workers=1`. Add `--report-dir` with a fresh path on a shared checkout. The [validation manifest](../../../dev-tools/remediation_validation.json) lists the entry points and the inputs whose identity must stay fixed during that run.

- The [signed-reading case](../../../tests/e2e/remediation_signed_readings_golden.spec.ts) builds the source locally and changes only the scripted response. It reads the saved PDF’s structure tree in child order and compares the title, both complete readings and the question. The [embedded-font fixture](reproduction.md#1-signed-measurements-in-an-original-layout-pdf) supports a separate check with pypdf and veraPDF. On the changed case, check that no tagged output is returned before attempting to open a PDF.
- The [nine-page case](../../../tests/e2e/remediation_polish_preservation_golden.spec.ts) checks the three requested page ranges and reopens each PDF attachment. The transformed lesson has to retain every page, the original link and both table rows. A safe style change must survive.
- The [telemetry benchmark](../../../dev-tools/benchmark_remediation_telemetry.cjs) now sends three edits through the real acceptance callback. It rejects the two changes that transpose table values and keeps a title correction.
- For the local package, use `node desktop/scripts/check-desktop-app-build.cjs` and run `npx playwright test tests/e2e/remediation_edition_smoke.spec.ts --project=chromium --workers=1 --retries=0`. The [route tests](../../../tests/e2e/remediation_edition_smoke.spec.ts) also accept `ALLOFLOW_REMEDIATION_APP_BUILD` for a separate candidate.

All data in these tests was synthetic or from local test fixtures. Scripted responses make the change reproducible. No live model, real student file, speech engine, external teacher session or human assistive technology trial was used.

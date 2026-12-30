# Checking link destinations and table entries after remediation

**19 December 2026 · Local staging work**

A student choosing the morning workshop can land on the evening registration form even when every word and both links survive. A timetable can keep every course and meeting day while swapping Tuesday and Thursday. AlloFlow now flags those changes for review even at 100% word coverage.

## Reviewing a document

1. Open **Source locations** in the review notice. Enter or Space expands the list. It shows up to eight locations per type of issue and the full count. Locations refer to the original. For a page range, check the indicated source page.
2. For a link, compare the name a reader announces, the printed words and the address. Inspect the address before following it. Check which form or section the student would reach. The link number counts distinct measured destinations, so repeated links may share a number.
3. For a table, count the heading row as row 1. Read the entry together with its row and column headings. In the example schedule, the student should still find Drawing on Tuesday and Music on Thursday. A changed row order alone is fine.
4. Correct the accessible copy and check it again against the original. If AlloFlow cannot repeat the comparison after a project is reopened, reload the original and run the check again. Confirming a list of words does not resolve a link or table issue.
5. Open the exact download and try the task again with the intended reading tools. A review draft may still be useful for editing. Keep drafts out of material distributed to students.

## What changed in the test documents

| Example | Correct reading | What triggered review |
| --- | --- | --- |
| Registration PDF | The morning and evening links retained their original form addresses after tagging. | Exchanging only the destinations left every word in place. Both affected links were flagged. |
| Workshop PDF | Drawing meets Tuesday. Music meets Thursday. | Exchanging the days flagged rows 2 and 3 in column 2. Correcting the days cleared the finding. |
| Word and Excel schedules | Each course name links to its own registration form. Both files reached 100% text coverage. | Swapping the links and meeting days produced two link findings and two cell findings per file. |

Excel adds a separate list of links below the sheet. The character comparison discounts that list only when it exactly repeats existing cell labels. It still checks the destinations. A worksheet note, a new link label or an instruction added to that line continues to count toward coverage.

## How the check works

| Step | Evidence and decision |
| --- | --- |
| Extraction | Capture external PDF destinations, available label pairs and simple table grids for the selected pages. Also recognize supported inline links and pipe tables in extracted text. Exclude recognized markup and destination syntax from the readable character count. |
| Repair | Restore a link only where the source label identifies its destination. An ambiguous repeated label stays available for review. Reject a strict repair that moves a known accessible name to another link. |
| Comparison | Check readable named links, including email and phone actions. Preserve case-sensitive paths, queries and fragments. Compare simple cells by heading and row key, allowing rows and columns to move. Check explicit header references. One output schedule cannot satisfy two copies. |
| Recheck | A changed HTML version requires fresh evidence. The desktop editor re-extracts the input. An expired comparison or an exceeded comparison limit requires review. Correcting the source mismatch clears that finding while independent issues remain. |
| Delivery | A missing or misdirected action, a changed cell or an incomplete comparison can hold a single document or a batch item for review. The connector withholds automatic PDF output on the affected edits in both layout modes. |
| Saved PDF | The original-layout writer reopens the bytes and compares external actions by page, rectangle and occurrence. For unsigned input, it also compares the intended annotation descriptions and link alternatives and verifies that the reading tree leads back to the right annotations. |

### Evidence boundaries

- New location records contain ordinals and fixed reasons. The additional PDF comparison data lives in memory with the result. Saved project markers and counts cannot reconstruct it. The project itself can still contain the source text and accessible document. Handle it as sensitive material.
- The comparison has limits of 4,096 distinct destinations or labels, 50,000 source cells and 500 simple tables, with separate output and matching budgets. Complex spans, repeated row keys, ambiguous link names, renamed labels, external styles and uncertain PDF layout still need human judgment. An inferred grid with no identifiable match relies on the existing flattening checks.
- The saved-file check covers supported external URI actions. Internal navigation, the accuracy of the source itself, alternate formats and a viewer's actual spoken output need their own checks. Signed input skips link retagging. The action check cannot establish signature validity.
- These examples use synthetic documents, sample addresses and local scripted responses. The tests inspect link targets without visiting them. They cannot establish standards conformance, live model performance or usability with a particular screen reader.

## Validation results

The local staging build passed **2,275 checks** on 19 December 2026. All 1,722 Vitest cases in 82 files and 553 Chromium cases in 30 files passed with one worker, zero skips and zero retries. The runner verified that its 579 recorded inputs, tool versions and Git revision stayed unchanged.

The separate connector calibration passed all **286 checks**, including cancellation, deadline expiry, restart and reuse of completed results. Its selection overlaps the main suite. Another **16 PDF cases** passed, including wrapped links and separate links to the same destination. A final check after rebuilding found no changed validation inputs in either maintained suite.

The scoped application build reproduced the pipeline, review view and sidebar modules. Source assembly, pipeline integrity and browser delivery checks passed. The three host copies agreed on the 803 approved assets. The six changed scripts matched their desktop public copies. The local manifest leaves the remote fallback unset until a published revision contains the matching files.

## Reproducing the checks

Use the [validation setup](../remediation-validation.md). The [source comparison tests](../../tests/remediation_source_relationships.test.js) exercise both module builds. The [PDF workflow tests](../../tests/e2e/remediation_source_relationships_golden.spec.ts) generate a timetable and registration forms. The [saved-file tests](../../tests/e2e/remediation_saved_link_actions_golden.spec.ts) alter one property at a time after serialization.

```powershell
node node_modules/vitest/vitest.mjs run tests/remediation_source_relationships.test.js tests/aifix_source_associations.test.js tests/doc_pipeline_source_link_reattach.test.js --pool=threads --maxWorkers=1
node node_modules/@playwright/test/cli.js test tests/e2e/remediation_source_relationships_golden.spec.ts tests/e2e/remediation_saved_link_actions_golden.spec.ts --project=chromium --workers=1 --retries=0
node dev-tools/remediation_validation.cjs --max-workers=1 --report-dir test-results/remediation-source-checks
node dev-tools/mcp_calibration_validation.cjs --report-dir test-results/remediation-connector-checks
node node_modules/@playwright/test/cli.js test tests/e2e/pdf_source_artifact_prose_and_wrapped_links.spec.ts tests/e2e/pdf_tagged_rules_and_named_links.spec.ts --project=chromium --workers=1 --retries=0
```

In both module builds, the intact PDF passed and all seven altered versions were withheld from verified delivery. The alterations exchanged destinations, moved a click area, misdirected a parent reference, removed a link, removed a description, exchanged descriptions or exchanged tag alternatives.

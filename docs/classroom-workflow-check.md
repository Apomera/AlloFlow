# Two classroom tasks to test with teachers

**Draft walkthrough. No sessions have been run for this checklist.** It grants no approval to recruit, collect data, send material to a provider or publish results. Keep the separate [research protocol](umaine_collaboration/02_PILOT_PROTOCOL.md) in draft.

Use the same build and fictional materials for the teacher walkthrough and the screen reader checks. A maintainer can rehearse alone. If a small usability round is approved, invite three to five teachers, including people who routinely use screen readers. Let people use their familiar commands. Record whether anyone needed assistance. Never use a student record, a real class link or a personal document.

## Task 1 — Help a reader with a science passage

**Prompt to read aloud**  
“A reader wants to understand how plants make food. Keep the original available, find one helpful word explanation, and check what the learner would receive. Show how to return to the original.”

For the observer, start at Teacher → Lesson Map → **See a finished lesson** and use the built-in Photosynthesis example. Use the existing supports and student preview. Leave sharing off. If testing generation of an adapted companion, make a separate record with the approved configuration. Using a prepared lesson does not measure generation quality or authoring time.

Check that the reader can find the first sentence, reach a word explanation, close it, and resume in the right place. Compare the explanation with the source. Check that the original and any companion are clearly named and that the student preview contains no teacher-only notes or answers.

## Task 2 — Make a worksheet easier to navigate

**Prompt to read aloud**  
“Use this [fictional rainfall worksheet](teacher-guide/chapters/practice/rainfall-practice-worksheet.pdf). Find the accessibility problem, review a repair, and show how a learner can read the measurement for Wednesday. Tell us whether you would share the result and why.”

For the observer, follow the [worksheet walkthrough](teacher-guide/chapters/19-make-a-document-accessible.md). In the full teacher workspace, upload the PDF, review the audit, and use the repair controls only if the required processing is already approved. If setup prevents repair, mark that step **Blocked**. Save locally and reopen the output in the intended reader. Record the format and reader. Check each exported format separately.

Confirm that the instruction to use the same gauge at the same time survives. The five rows from Monday to Friday must still read **0, 6, 2, 0, 4 mm**. Check all three questions and make sure no answers were added. A reader moving across the table should hear the day, column heading and measurement in context. Check whether the result remains a draft or has been held for review.

## Repeat with assistive technology

Use a fresh record from the [manual accessibility plan](accessibility-manual-test-plan.md) for each run. Record the build, OS, browser, assistive technology and version, plus the file reader for exports. Use a session code in shared notes. Leave names, audio, screen captures and personal details out of public issues.

| Workflow | Keyboard alone | NVDA on Windows with Chrome or Edge | VoiceOver on macOS with Safari |
| --- | --- | --- | --- |
| Photosynthesis supports and student preview | Not tested | Not tested | Not tested |
| Rainfall intake, repair and reopened output | Not tested | Not tested | Not tested |

1. Navigate by headings and controls. Check whether each action has a useful name, role and state. Try moving backward as well as forward.
2. Open and close the relevant dialog. Record where focus lands, whether it stays visible and where it returns. Check that reading can continue from the prior location.
3. Listen for progress, completion, mistakes and recovery instructions. Record the expected and actual announcement at the step where they differ. Check that a retry works without starting over.
4. Mark each step **Pass**, **Fail**, **Blocked**, **Not tested** or **Not applicable**, with a reason for any omission. File a [public accessibility report](https://github.com/Apomera/AlloFlow/issues/new/choose) using fictional details only when authorized. Retest on the fixed build. Keep automated results separate from human evidence in the [draft conformance report](../VPAT-2.5-WCAG-AlloFlow.md).

## Observation record

Copy one row per attempt. Start timing when the task is given and stop at a reviewed result or when the participant stops. Record processing waits separately. Count corrections needed for meaning, missing content and navigation. Note the first blocked step and the help required.

| Session code | Task and setup | Step reached | Outcome | Elapsed / waiting | Corrections | First difficulty and assistance | Issue / retest |
| --- | --- | --- | --- | --- | --- | --- | --- |
| | | | | | | | |

To estimate time saved, compare equivalent work with the teacher's usual method, alternate which method goes first and include review time in both. Record each paired difference as usual time minus AlloFlow time. Without a comparable baseline, report elapsed time only. Include unfinished attempts and slower outcomes. Summarize task completion, corrections, assistance and unresolved barriers with the number of attempts. These observations cannot establish learning gains or whole-product conformance.

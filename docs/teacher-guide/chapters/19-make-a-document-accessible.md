# Make a document accessible: the remediation workflow

Schools run on inherited documents: the scanned packet, the district PDF, the worksheet someone made in 2009. AlloFlow's remediation workflow turns a document like that into an accessible version, shows its evidence, and keeps you, the human, as the last step. This chapter is the teacher's view; the [white paper](https://alloflow-cdn.pages.dev/whitepaper.html) covers the same pipeline for a district evaluation.

## The shape of the workflow

1. **Choose how work is saved, then upload the document.** On a shared computer, set **Save work on this device** before selecting files. You can upload PDFs (including scanned or image-based ones, which are routed through text recognition), Word and PowerPoint files, photos and screenshots of a page, and text-family files (markdown, plain text, CSV or TSV, and spreadsheets). Anything that is not already a PDF is rebuilt as accessible HTML plus the alternate formats, rather than being forced back into a page layout it never had.
2. **Read the audit.** The tool checks the document against accessibility rules and shows what it found, before anything is changed.
3. **Run Make Accessible.** AlloFlow applies built-in rules to repair the document structure. Some repairs may use AI. The tool checks each pass and can undo changes that lower the score. Compare the result with the original, especially headings, tables, numbers, and image descriptions.
4. **Review the result against the source.** This step is yours and it is not optional. A document can score **100** and still change the answer students derive. AlloFlow compares signed values, units, and wording against the source and holds mismatches for human review; inspect every flagged item and confirm nothing was dropped or distorted.
5. **Export what you need**: accessible HTML, a tagged PDF, and alternate formats including DOCX, ODT, EPUB 3, DAISY 3, and braille (UEB Grade 2 when available, or Grade-1 BRF fallback, which appends **`-REVIEW.brf`** if unsupported characters are omitted), each with its own stated validation boundary.

## Choose how work is saved on this device

Before choosing files in the document workspace, set **Save work on this device**. Your choice is remembered across visits, and each option has a clear boundary:

- **This tab only**: prevents new automatic document copies and recovery downloads in this workflow. Use this on a shared or public computer, and save explicitly before closing the tab. It leaves earlier copies already in storage, manual downloads, and AI provider policies alone.
- **Resume for 24 hours**: lets you reopen recent results on this device. Recent work may include original source text and expires after 24 hours; reopening a saved result leaves its original expiry intact rather than extending the clock. A separate opt-in may keep audit caches and page or batch progress longer.
- **Resume and download a project** (available for single documents): combines 24-hour resume with automatically downloading a `.alloflow.json` project file after each completed page range. Downloaded project files stay on your device until you delete them separately.

Recent results, audit and progress caches, and downloaded files have different lifetimes. See [Saving, loading, and managing storage](24-saving-and-storage.md) for cleanup habits on shared devices.

## Worked example: keep the rainfall data, improve access

**Classroom goal:** students read a table and support an answer with measurements. You are changing how they access the worksheet, while keeping its data and questions intact.

[Download the fictional Rainfall notebook practice PDF](practice/rainfall-practice-worksheet.pdf). It is a one-page, text-based PDF with no accessibility tags, created for this exercise. It contains no real student information. It is the **input to repair**, not a verified accessible handout; a scanned worksheet would also require text recognition.

![The fictional Rainfall notebook source worksheet, with a learning goal, a five-row rainfall table, and three questions with answer lines. The exact data and questions are transcribed below.](../assets/document-practice/rainfall-practice-source.png)

*Practice source, created September 4, 2026. A neat-looking page can still lack document structure. This image shows the original worksheet, not a completed repair.*

### 1. Establish what must survive

Before uploading, make a short source checklist. The worksheet says to use the same rain gauge and record rainfall at the same time each day. Its measurements are:

| Day | Rainfall (mm) |
| --- | --- |
| Monday | 0 |
| Tuesday | 6 |
| Wednesday | 2 |
| Thursday | 0 |
| Friday | 4 |

The three questions are:

1. Which day had the most rainfall? Include the measurement.
2. How much more rain fell on Tuesday than on Wednesday?
3. How much rain fell during the whole week? Show your calculation.

**Teacher checkpoint:** preserve both zeroes, all five day labels, the unit **mm**, and all three questions. Do not accept an attractive redesign that silently drops a row, changes a measurement, or fills in the answers for students.

### 2. Upload and choose the repair route

Open **Full Platform**, choose **Teacher** if the role prompt appears, and use **Source Material → Upload** to attach the practice PDF. Wait for file intake and the audit controls to finish loading before starting work.

![AlloFlow launch screen showing Guided Mode and Full Platform workspace choices, with Learning Tools and Educator Tools below and AI Backend Settings at the upper right.](../assets/document-practice/workspace-choice.png)

*Local app capture, September 4, 2026. Choose Full Platform for this walkthrough. AI Backend Settings is available from the launch screen; your Canvas host may present setup differently.*

Use **Make Accessible** for the one-click workflow, or **Run Audit** if you want to inspect the opening findings first. If the app requests an AI connection, connect an approved AI service before proceeding. A missing connection is a setup condition, not evidence that the document failed an accessibility check.

![Audit start controls with rainfall-practice-worksheet.pdf uploaded, showing Make Accessible, collapsed pipeline and output settings, an unchecked Run fresh box, Run Audit, and Skip to Text Extraction.](../assets/document-practice/audit-start-controls.png)

*Local app capture, September 4, 2026, focused on the audit choices after uploading the fictional worksheet. No audit or repair has run in this view.*

Check the filename before proceeding. **Run Audit** lets you review findings before choosing **Fix & Verify**; **Make Accessible** starts the combined workflow. **Skip to Text Extraction** supplies text for content generation and does not complete an accessibility repair. Leave the optional pipeline and output settings collapsed for this first walkthrough. Any remediation time shown by the app is an estimate, not a measured result for this example.

For this first practice run, keep the tab visible. Use **Run fresh** only when you need to repeat the processing rather than reopen cached findings. This chapter does not supply a measured audit score or a precomputed repair result for the sample; review the evidence from your own run.

### 3. Review meaning and access together

When a result is available, compare it with the original. A useful review records the specific item you checked rather than only the overall score.

| Check | What to inspect in this worksheet | Example reason to revise or hold the result |
| --- | --- | --- |
| Completeness | The title, learning goal, two collection instructions, five data rows, and three questions are present. | The Friday row or the final question is missing. |
| Data fidelity | Monday 0, Tuesday 6, Wednesday 2, Thursday 0, Friday 4; all amounts remain in millimetres. | A zero became a blank, or the unit changed to centimetres. |
| Reading order | Read the title, goal, instructions, table, and questions in a sensible sequence. | A response line or footer interrupts a question. |
| Table meaning | Day and rainfall remain associated; inspect the actual file's table headers with appropriate reading or inspection tools. | Measurements are read as an unexplained list with no day or unit. |
| Response access | The student can reach the questions and has a usable way to answer. | A paper answer line is presented as though it were a working digital input. |
| Learning demand | The worksheet still asks students to compare and total measurements. | The repaired student copy includes worked answers or rewrites the task into a different skill. |

For your own content check, the answers are **Tuesday, 6 mm**; **4 mm more**; and **12 mm in total**. Keep this check key separate from the student handout.

An example review note might read: “All five measurements and all three questions match the source. Reading order is sensible. Digital response fields still need checking.” That note describes a limited observation; it does not certify the document or stand in for testing the exported file.

### 4. Reopen the copy students will receive

Choose a format that suits the activity, then open the downloaded file outside the editor. For a web handout, check text enlargement, a narrow viewport, keyboard access, and the intended reading tools. For a tagged PDF, inspect that exported PDF's structure and reading order. If the worksheet uses plain answer lines, decide whether students will write on paper, use an approved annotation tool, or receive a separate accessible response form.

Keep the source, reviewed student copy, and available evidence report together with a clear version label. If a check is incomplete, preserve that limitation when sharing the result for further review. See [Documents and printing](15-documents-and-printing.md) for format choices and preview habits.

## Check signed values, batch reports, and alternate formats

Before sharing any repaired file, compare the source against the exact copy students will open:

- **Signed values, units, and wording checks.** A score of **100** can still accompany a change to the answer. For example, moving a minus sign between **−5 °C** at sunrise and **3 °C** at midday reverses an 8 °C rise into an 8 °C drop. AlloFlow checks signed values, units, currency symbols, fractions, decimals, comparison operators, exponents, subscripts, and local labels across the source, accessible HTML, and tagged PDF reading order, flagging mismatches as **requires review** (and withholding automatic tagged PDF release in the connector).
- **Inspecting a flagged number.** Check the highlighted value and its source excerpt; where the match is unambiguous, the review also shows the observed value. A repeated number can match several locations, so check its row and column before deciding. Answer the original student question using the accessible reading order alone, and recheck a new version even if an earlier copy passed. Because matching is conservative and the unit list is limited (a hyphen may mark a range, an identifier, or subtraction), check formulas, charts, and tightly joined text manually.
- **Before distributing a batch.** Count the documents and review the reasons in the report. A completed repair can still carry an outstanding manual or expert review hold, which stays visible after reopening a saved result. Repeated source filenames receive separate paths; if the expected files and the archive disagree, AlloFlow stops the export rather than saving a partial batch.
- **Alternate formats and `-REVIEW.brf` braille files.** Verify actual list numbering (including lists starting past 1), language switches, and how students will answer forms — static exports replace interactive form controls with their visible state, so students need an accessible way to respond. For braille, AlloFlow prefers UEB Grade 2 when available; if the uncontracted Grade-1 fallback omits unsupported characters (such as non-Latin scripts like Arabic or specialized symbols), AlloFlow saves the file ending in **`-REVIEW.brf`** and reports the omitted character count. Do not distribute a `-REVIEW.brf` file as-is: arrange review by a proficient braille reader and provide a usable alternative (such as accessible HTML, DOCX, EPUB, or narration) first.
- **Keyboard help in the document workspace.** To open help with the keyboard, tab from the activity log to the help button and press Enter. Pressing Escape closes help and leaves the document workspace open.

## While a run is going

A thorough run on a long document takes a while, and there are three things worth knowing.

- **Leave the tab visible.** Browsers slow down background tabs on purpose, so a minimized or hidden window makes the same run take noticeably longer. The tool tells you when this is happening and welcomes you back, but the fastest run is the one you leave on screen.
- **Use "Run fresh" when you want a true re-test.** Finished runs are cached so you can reopen them instantly. That is usually what you want, but if you are checking whether a change helped, tick the fresh-run option so the document is genuinely processed again instead of replayed from cache.
- **If something looks wrong, export the diagnostic bundle** before you close the run. It captures what actually happened during processing, which is the difference between "it seemed slow" and a report someone can act on.

## Doing this without the app

If your school approves a compatible desktop AI assistant, you can install a connector that lets the assistant work with documents on your computer. Ask it to check a file, repair it or export a copy. Review what the assistant, AI service and activity logs can retain before opening a private file.

Built-in tools can extract text and check structure without an AI key. AI-assisted repairs may send the document to an outside service. Check with your technology team before connecting an account. See [For your IT department](17-for-your-it-department.md).

## What the evidence report is for

Every run produces a report bound to the exact files it describes: what was found, what was fixed, what remains, and which checkers said so at which versions. Keep it with the document. If anyone ever asks "how do you know this version is accessible," the answer is a report, not a recollection.

## Honest expectations

- **This is repair with evidence, not magic.** The pipeline claims bounded, checkable improvement with a human decision at the end. It does not claim "guaranteed compliant," and neither should you.
- **Structure is the hard part.** Reading order, table structure, and meaningful alt text are where automated tools most need your review, because correctness there depends on what the document *means*.
- **Reopening a finished run depends on your storage setting.** With **Resume for 24 hours** (or **Resume and download a project**), recent results stay available on the device for 24 hours and reopening a result does not extend its original expiry. Choose **This tab only** on a shared device to prevent new automatic copies, and clear earlier local caches or manual downloads separately.

## Confidential documents

In **AI Backend Settings**, you can choose an AI model running on the same computer. Ask IT to confirm where the model runs, whether the assistant sends usage reports or saves requests, and where the repaired files go. See [Privacy and responsible AI](07-privacy-and-responsible-ai.md) for handling guidance.

## Where this connects

- Structural plain-language edits to documents you are *authoring* use the same engine via the Expert Workbench, covered in [Documents and printing](15-documents-and-printing.md).
- For born-accessible materials you generate rather than inherit, see [Accessibility and UDL](04-accessibility-and-udl.md); remediation is for the documents that arrive already broken.

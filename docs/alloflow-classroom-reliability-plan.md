# AlloFlow classroom reliability and teacher workflows

Teachers and students should be able to recover their work when storage runs low or the app crashes. Teachers should also have a clear way to start a lesson, review what a learner tried and choose what to teach next.

## In scope

**Storage and recovery come first.** Teachers and students need to be able to reopen their work before they can reliably use it in the next lesson.

- **Storage and recovery.** Every Packet editor supports editable drafts with optional media. Students can save privately in offline practice, classroom stations and Guided Reading. They choose whether to add a password and share a recovery code with a teacher. Teachers receive the full finished writing at hand-in.
- **Teacher guide.** Show five shortcuts in Lesson Map to new teachers. Remember their choice to show or hide the guide. Keep the existing Quick Start wizard and full tool library within reach.
- **Resource navigation.** Start Lesson Map beside the title. Let teachers click or drag it into a side tab and remember their choice. Keep activity controls clear.
- **Word help.** Show added explanations in regular, upright text on a lightly tinted background. Preserve the author’s original emphasis.
- **Connect work across lessons.** Teachers confirm each learner once per class. AlloFlow connects matching work and flags uncertain returns.
- **Follow up on learning.** Include reading and math from the start. AlloFlow analyzes the work, explains what changed and suggests next steps using separate checks for each subject. Teachers confirm conclusions about progress and decide whether to change instruction.
- **Portable offline teaching kit.** Teachers can bring a folder to a new computer or prepare a tablet once while connected. After setup, they can review work, confirm progress and create the next reading and math activities entirely offline. Keep private class records separate from the reusable kit.
- **Device support.** Provide the full teacher workflow on Windows, Mac, Chromebook, iPad and Android tablets. Students can practice, save, resume and hand in work on all of these devices and on phones.
- **Classroom readiness.** Test whether teachers can complete a lesson and recover work with their usual access tools. Use the [classroom pilot guide](./packets-rti-pilot.md) and [accessibility checks](./classroom-workflow-check.md) as starting points.
- **Release checks.** Verify that the app teachers open loads the same versions of the tools that passed review.

## Tradeoffs and safeguards

The guide and word styling mainly change the interface. Recovery, matching and offline updates change what gets saved, who can open it and which results count. These are risks identified in source review. No loss of real work was observed or investigated.

| Benefit | What could go wrong | Proposed safeguard and remaining cost |
| --- | --- | --- |
| Recover more work | More recordings and longer histories compete with lessons for limited space. A download can fail after the teacher requests it. | Keep automatic saves small. Show omissions and file size, let teachers choose attachments and verify the new copy before replacing the last usable one. Verification takes an extra step. |
| Resume privately | A shared Downloads folder can expose a draft. A password can lock out its owner. | Keep a private folder option and a separate recovery code. Explain that the app cannot make a shared folder private or recover a copy if both credentials are lost. |
| Keep complete writing | A short QR return can hide the full answer. Full responses can also contain identifying details. | Mark summaries, keep one completed attempt and open full writing only in teacher review. A long answer may require a separate file transfer. |
| Connect lessons offline | Two classes can reuse a code. Two devices can hold different edits to the same teacher file. | Require a reliable assignment match. Hold conflicts for review and preserve both originals. Teachers still need to carry the current private file between devices. |
| Recommend a next lesson | Rehearsal can look like mastery. Automatically changing support could remove an access tool. | Show what the learner saw, the help used and what is missing. Keep teacher confirmation, even when this adds a review step. |
| Keep navigation visible | A title bar can wrap, a side tab can take reading space and a drag can interrupt scrolling. | Offer a single tap and keyboard controls, keep the step picker local to Sequence Builder and check the space left for the activity at high zoom. |
| Teach without a connection | Setup and safe updates need space. A device can remove saved site data, and an older kit may not understand a new return. | Check the actual files and version, retain the working kit during updates and keep class files separate. Restoring removed tablet tools can require another connection. |

## Proposed implementation phases and verification

**The first milestone covers phases 1–3.** Start with one unfinished Comprehension lesson and one fictional class. Use copies of fictional files from the previous release to check compatibility throughout. No classroom data is needed.

| Phase | What should work | Evidence to collect before relying on it |
| --- | --- | --- |
| **1. Protect existing work and recover teacher drafts** | Save and reopen an unfinished Comprehension lesson, then extend recovery to every Packet editor. Separate cache cleanup from resetting work. | Force a failed second save. Recover the first copy, keep current edits available and export them for another device. Repeat with missing media and incomplete questions. Extend the [workspace](../tests/canvas_workspace_recovery.test.js), [draft](../tests/packets_class_draft.test.js) and [reopen](../tests/packets_make_reopen.test.js) checks. |
| **2. Resume privately** | Support the four unfinished activities in ordinary offline practice, stations and Guided Reading wherever each activity appears. | Check each applicable combination. Pause twice, try both protection choices, recover with a code and switch learners. Attempts, help, scores and queued results must stay intact. Extend [shared device](../tests/packets_reading_handoff.test.js) and [reading recovery](../tests/packets_reading_reliability.test.js) checks. |
| **3. Hand in complete writing** | Keep private drafts out of results. Accept a full return even if a QR summary arrived first. | Use the same 1,400-character response in CSV and JSON. Import QR and full files in both orders. Reopen the teacher file and compare every character, with one counted attempt. Check the [two results readers](../tests/packets_results_page.test.js). |
| **4. Improve lesson navigation and word help** | Show the guide to new teachers, move the map out of the activity and style only the added explanations. | Verify all five shortcuts and independent preferences. Reach all seven steps, change resources, move the map and listen to the original text without losing edits or emphasis. Extend [map navigation](../tests/lesson_map_layout_fold_2026_12_10.test.js) and [read aloud](../tests/original_reader_listen_supports.test.js) checks. |
| **5. Link work to the right learner** | Use the private teacher file to connect confirmed assignments after reliable hand-in works. | Reuse one code in two classes. Import a duplicate and a correction, undo a link and reopen offline on a second device. Confirm each history and count using the [class return checks](../tests/packets_class_returns.test.js). |
| **6. Review reading and math together** | Use confirmed histories to explain suggested next steps and let the teacher decide. | Compare one retry, a later check and an unfamiliar task in each subject. Leave one suggestion pending, revise another and verify both after reopening. Extend the [reading](../tests/packets_reading_evidence_v2.test.js) and [math](../tests/packets_math_instruction_2026_12_20.test.js) checks. |
| **7. Package the complete offline routine** | Combine both subjects and review tools in the computer folder and one-time tablet setup. Keep teacher files separate. | Extend [kit](../tests/packets_reading_kit.test.js) and [launcher](../tests/packets_open_page.test.js) checks. On actual devices, complete the disconnected routine below through two restarts, including a new activity and a return. Repeat after an interrupted update. |
| **8. Verify classroom delivery** | Verify the version teachers and students will actually open, using the device, accessibility and pilot checks below. | Record a result for each route. Separate simulated, real-device and educator evidence. Leave any untested route clearly marked. Resolve lost work, unintended disclosure, wrong learner links and access barriers before recommending classroom use. |

**Check device feasibility during phase 1.** Before expanding to every editor, try one private save and reopen on a managed Chromebook, an iPad and an Android tablet. Test file selection after an offline restart, blocked pop-ups and disabled browser storage. Try ordinary practice, Guided Reading, Continue and Your turn with their own openers. Document any missing route before relying on it for the full kit.

**Independent work.** The guide and word help can proceed alongside recovery. Trace the Canvas controls before moving the map. The guide can use existing destinations until phases 5–6 add the new review behavior. The full kit depends on both subjects. Check each phase in the app as it becomes available.

**Set file rules before adding new saves.** Follow the [Packet format guide](./packets-file-formats.md). Keep a private draft, a finished return and a teacher record distinguishable. Define the class, assignment, activity version and attempt references before writing returns. Keep the roster and learner history on the teacher side. Update readers before offering new files. Use a new version where an older reader could misinterpret the work, and separate browser storage keys so an older app cannot overwrite the new record.

**Check upgrades and rollback.** Reopen older files with the new app and save a separate copy. Test older readers with newer examples. Where a reader cannot understand a file, preserve the original and direct the teacher to a compatible version. Keep incompatible files away from older readers that silently discard fields. If a rollout fails, stop producing the affected format and keep a working way to read files already issued.

## First milestone — recover unfinished work

### Teacher drafts and workspace recovery

A teacher writes a passage in Comprehension and runs out of browser storage before finishing the first question. The teacher needs to keep editing or take the unfinished lesson to another device. A student activity file requires a valid question, so it cannot always serve as a draft.

| Situation | Proposed behavior | How to check it |
| --- | --- | --- |
| The browser rejects a save in any Packet editor that keeps local drafts. | Keep edits on screen, show “Unsaved” and offer **Retry** and **Save Complete Draft**. | Reopen a draft in a fresh session and compare the passage, unfinished questions and settings. A blocked download must leave the warning visible. |
| Only part of a workspace fits. | Show “Partly saved” and list any missing media or Builder draft. Keep the warning visible until a full save succeeds. | Force a partial save with sample content. Check that the message matches what can be reopened. |
| Someone clears the cache after a crash. | Remove only known, replaceable files. Keep a full reset separate and clearly describe its effects. | Use fictional profiles, drafts, progress, preferences and an unrelated database. Confirm they survive cache cleanup. |
| The storage report reaches its scan limit. | Mark the totals as partial and keep preferences out of the cache estimate. | Put a large item after the first 250 entries and check the label. |

**Proposed safeguards.** An editable teacher draft can hold incomplete questions or an unfinished data table. Leave out teacher access codes, student identifiers and raw writing samples pasted into Grammar for analysis. If a file is damaged or belongs to another editor, keep the current lesson open and unchanged.

The [workspace recovery code](../AlloFlowANTI.txt) already detects partial saves. The [shared Packet helper](../packets_studio_helpers.js) can report a failed browser write. [Packets Class](../packets_class_draft.js) already distinguishes a requested download from a confirmed save. These are starting points for the proposal.

**Protect the last successful save.** The [crash cleanup](../AlloFlowANTI.txt) clears browser storage broadly and restores selected entries. The [results page](../packets-results.js) can remove the previous local copy after a failed write or an unreadable restore. Limit cleanup to known, replaceable items. Honor an explicit **Remove them from this device** request separately. Keep an unreadable original available for recovery and label any older usable copy with its save time.

**End a teacher session deliberately.** Locking a results download leaves the optional browser copy unprotected. The [results page](../packets-results.js) also keeps an unlock session that appears to survive **Start over**. The proposed default is to keep protected work in the current tab and ask before storing any additional copy on the device. Show where each copy exists. Clear unlock state and recovery codes on exit or class change. Test with two fictional teachers and both settings of **Keep these results on this device**. The next teacher must authenticate independently to reopen the protected file.

### Editable drafts in all Packet editors

**Every Packet editor is in scope.** A teacher can save unfinished work privately, reopen it in the matching editor and continue editing. This must work before the lesson passes the checks required to give it to students.

**Lightweight automatic saves.** Keep original text, layouts, lesson order and settings where the editor already stores work. Show when a save fails or omits anything. Preserve promises to keep some content in the tab. For example, [Read Along](../packets-read-along.html) keeps the passage and recordings in the open tab until the teacher deliberately saves a file.

**Save Complete Draft.** Let teachers include pictures, recordings and imported activities in a draft they choose to save. Automatic saves should avoid duplicating large files on each edit. A teacher can keep a smaller copy if they do not need the attachments.

**Proposed example.** A teacher changes two button labels on a communication board with six pictures and three recordings. The browser keeps the labels and layout. The teacher chooses **Save Complete Draft**, reviews the nine attachments and includes them. On another device the board reopens with the pictures and sounds on the right buttons.

| Check with fictional work | Expected result |
| --- | --- |
| Reopen an incomplete [Comprehension](../packets-comprehension.js) question or [STEM Lab](../packets-stem-lab.js) data table. | Restore what the teacher entered and let them finish it. Keep student delivery checks in place. |
| Reopen [Grammar](../packets-grammar.js) corrections, [Morphology](../packets-morphology.js) lists and [Maze](../packets-maze.js) passages. | Restore the edited materials and choices. Exclude the separate raw writing sample used for analysis. |
| Reopen a [communication board](../packets-aac.js) and [playlist](../packets-playlist.js) with and without attachments. | Preserve labels and activity order. Restore selected files, mark missing attachments in their original positions and keep imported activities inactive until reviewed. Never substitute starter activities for missing imports. |
| Choose a lesson with [Vocabulary](../packets-vocab.html) pictures or [Class](../packets-class.html) materials. | Include only the selected lesson assets. Keep the full word library, class roster, private links and results out of ordinary drafts. Preserve the existing separate class file. |
| Save a large [pasted activity](../packets-compile.js), block a download or try a damaged file. | Keep current edits intact. Explain the problem and offer a retry. Do not label a partial copy complete. |

**Proposed acceptance check.** Make a list of all current Packet editors before implementation. For each one, record what it keeps automatically, what requires an explicit save and what it excludes. Reopen a draft offline in a fresh session and compare what came back. Check media choices in every editor that accepts attachments.

### Save and Continue Later

**The first milestone covers these four offline reading activities.** Students choose when to save work in progress. Reopening restores the same question without checking the answer, offering new help, adding an attempt or changing a grade. The next learner starts fresh.

| Activity | What must come back | How to check it |
| --- | --- | --- |
| [Written responses](../packet_comprehension_builder.js) | The exact unfinished text, including inserted quotations. | Pause in the middle of a sentence. Reopen it, finish the sentence and check that the earlier draft stays private. |
| [Graphic organizers](../packet_comprehension_builder.js) | The evidence in each filled space and the spaces left empty. | Pause with part of the organizer filled. Resume and move one piece before checking the answer. |
| [Grammar corrections](../packet_grammar_builder.js) | The corrections already chosen for each part of a sentence. | Resume with one correction left. No answer should be marked right or wrong until the student checks it. |
| [Word building](../packet_morphology_builder.js) | The chosen word parts in their original order. | Pause midword, resume, change the order and finish. Only the student's deliberate check counts as a try. |

A choice that submits immediately has no unfinished step. Pausing a practice activity is separate from finishing it. A pause must never send a result, change a grade or give the next student access to the draft.

### Where students can pause

**The first milestone covers offline practice, classroom stations and Guided Reading.** All three offer private saving, optional password protection and recovery that the student controls. Use the save format each setting already supports where possible.

| Setting | Expected behavior | Check with a fictional lesson |
| --- | --- | --- |
| [Offline practice](./packets-reading-school-guide.md) | Reopen the matching activity and private pause file. Restore the unfinished step and any earlier submitted answers. | Pause twice, reopen the latest file without a network connection and continue without repeating completed steps. |
| [Classroom stations](../word_sounds_take_home_loader.js) | Let the student save and end the turn before someone else takes over. Keep unfinished work separate from the queue of completed QR results. | Pause a partly filled organizer. Switch students, check the clean start and verify that existing results remain in the queue. Resume the first student's draft privately. Repeat with a full queue. |
| [Guided Reading](../packet_pathway_builder.js) | Extend the existing **Pause and save a copy** option. The student can protect the Continue file and reopen it offline. | Reopen the saved copy and check the book page, unfinished response, Story Check progress and recorded help. Verify that starting a fresh copy exposes no earlier answers. |

**Boundary.** The first milestone leaves [Class assignments](../packets_class.js) and [connected links](../packets-lesson.js) unchanged. Their catalog lacks the four selected activities. A reading file labeled with a learner code still counts as offline practice. Existing rules for timed assessments stay in place.

**Check the launcher before changing the pause format.** The [student opener](../packets-open.js) recognizes a private reading turn by the declared storage location and a specific pause format. The [activity builder](../word_sounds_take_home_loader.js) currently handles stations separately. Verify that a new format still opens privately with **Keep my scores on this device** enabled. Try an older launcher as well. A pause must leave all 15 completed returns in a full station queue untouched. If an older launcher cannot do this safely, direct staff to the compatible opener before distribution.

### A student pauses on a shared device

A student quotes a sentence about photosynthesis, writes half an explanation and needs to leave class. The student should be able to pick up from that sentence. The next person to use the device should see a clean start.

**What happens today.** [Offline reading practice](./packets-reading-school-guide.md) keeps the current turn in the open tab. A pause file contains submitted answers and recorded help. The activity checks the lesson, version, form and learner code on reopening. The [shared device guidance](./packets-reading-errata.md) explains that anyone with the file can read it. Clearing the turn leaves the downloaded file on the device.

**Offer both private folders and optional passwords.** Students can save in their own private folder without creating another password. A student who chooses password protection must be able to reopen the protected file offline. The learner code still serves only to match the activity and learner.

| Situation | Proposed behavior |
| --- | --- |
| A private folder is available. | Offer **Save and Continue Later** with an optional **Protect with a password** choice. Ask the student to check the file before clearing the turn. |
| The download folder is shared. | Explain the risk before saving. Offer password protection or help from a teacher to find a private location. If protection fails, keep the work open and offer a retry. Never silently create an unprotected copy. |
| Downloads are blocked or the disk is full. | Keep the answer editable and explain that it will be lost if the tab closes. Offer retry or teacher help. The teacher can help the student finish or transfer work to paper before clearing. |
| A student reopens a protected file. | Ask for the password before displaying any writing. A wrong password leaves both the file and any open work unchanged. Clear the password field on exit. |

**Proposed safeguard.** Offer **Verify saved copy** before clearing the turn, following the [existing file check](../packets-rti.html). Let the student select the downloaded file and check that it opens and matches the current answers without replacing their work. If an older file is selected, explain what is missing and keep the latest edits on screen. Protecting a new copy leaves earlier downloads unchanged.

### Forgotten passwords

**Students control recovery.** When students protect a draft with a password, they receive a separate recovery code. They can use it to reopen the saved draft offline if they forget the password. The learner code used to match an activity cannot unlock a protected file.

**Teacher help is optional.** The student can choose to give a teacher a copy of the recovery code. Teachers receive no automatic access through a class roster, assignment link or mailbox. Explain before sharing that a person who has both the code and the file can read the unfinished work.

**Proposed experience.** Show the recovery code once and ask the student to keep it separately from the draft. Offer the student a way to write it down privately for a trusted teacher. Hide the code when the student leaves. Explain that losing both the password and recovery code can mean losing access to the protected copy.

[Packets Class](../packets-class.html) and [Add up results](../packets-results.html) already offer recovery codes when a teacher locks a file. [Workspace recovery](../view_canvas_recovery_dialog_source.jsx) offers a similar choice. These are examples for the proposed student experience.

### How to check recovery

Use fictional work and pause twice. After the first pause, edit the answer and check that the unsaved warning returns. Block the second download and verify that the live answer is still present. Confirm the student can reopen the latest valid file. A mismatched file must leave the current work untouched.

Try both a private folder and a protected file. Check a wrong password, a damaged file and a successful offline retry. Use a fictional student to try both keeping the recovery code and entrusting a copy to a teacher. Check that the correct code reopens the file without submitting work and that a class code alone cannot open it.

After clearing, use Back and open a new turn. Neither should expose the first learner’s work, password or recovery code. Confirm older pause files still open, the [activity launcher](../packets-open.js) and [file verifier](../packets_verify_core.js) recognize the new files, and a reader that cannot restore the draft warns before opening it.

### Full written responses for teacher review

**The teacher receives the complete finished response when the student hands it in.** Keep unfinished writing and earlier draft versions out of results, scores and progress reports. A teacher who opens a pause file by mistake should see guidance for resuming the activity. The file must leave class records unchanged.

**Current evidence.** The latest local [activity recorder](../word_sounds_take_home_loader.js) and [teacher results reader](../packets_results_reader.js) now accept the [writing editor’s](../packet_comprehension_builder.js) full 1,400 characters for Written Synthesis. The CSV reader now keeps that response together even when it contains a vertical bar. These changes address the earlier 80 and 260 character limits in those paths. Confirm the full handoff in a matching classroom build before deciding what still needs work.

**Proposed checks**

- Save a draft, reopen it, revise the last sentence and hand in the finished response. Compare the student's text with what the teacher can open at 80, 81, 260, 261 and 1,400 characters.
- Check both spreadsheet (CSV) and JSON results. Include quotation marks, a line break, a sentence in another language and the literal text ` | `. Confirm that each response reaches the teacher as one piece of writing.
- The [compact QR format](../packets_qr_crypto.js) currently limits each response to 260 characters. If the whole answer will not fit, label the QR result as a summary and offer a complete file before the student leaves. A teacher must be able to open the full text.

**Test both import orders.** The QR writer can shorten the text before it checks whether the return fits. The [results page](../packets-results.js) may then keep that first copy when a full file arrives because the QR was never marked short. Check a legacy QR without the flag, a labeled summary and a complete file, including a restart between imports. Prefer the verified full response for the same attempt. If two answers genuinely disagree, preserve them for review. A missing ending cannot be reconstructed from a QR alone.

**Check the teacher’s other route.** The [dashboard importer](../student_analytics_module.js) shortens response fields to 40 characters and splits CSV responses at a spaced vertical bar. Verify that any view presented as the complete answer preserves the writing. Label summary views and give teachers a way to open the full response from the private file without duplicating it into unrelated reports.

## Teacher guide in Lesson Map

**Show the guide automatically to new teachers.** After a teacher chooses **Show guide** or **Hide guide**, remember that choice. Keep the guide easy to reopen. A saved lesson should never override an explicit choice to show the guide.

[Open the teacher guide preview](./alloflow-classroom-reliability/teacher-guide-preview.html) · [Editable source](./alloflow-classroom-reliability/teacher-guide-source.txt)

The preview illustrates the first visit and one possible return with saved work. The sample lesson and styling are illustrative. The preview simulates destinations and does not open real student files.

**Preserve familiar routes.** Keep [Continue last workspace and Full Workspace](../view_launch_pad_source.jsx) available. A teacher with returned files can choose **Review work** before loading new material. Today [Lesson Map](../view_lesson_map_source.jsx) shows return controls after loading material. [Quick Start](../quickstart_source.jsx) remains the wizard for preparing materials.

| Shortcut | Where it leads |
| --- | --- |
| Create a lesson | Connected Lesson, a sample or the existing Quick Start wizard. |
| Adapt materials | Source and reading supports in Lesson Map or [Find a tool](../view_sidebar_panels_source.jsx). |
| Assign practice | Choose delivery and check returns, or [Share & Collect](../view_assignment_center_source.jsx). |
| Review work | [Add up results](../packets-results.js) for Packet files, the Submission Inbox for class returns or the [Teacher Dashboard](../teacher_source.jsx) for saved student work. |
| Plan next steps | Practice groups, the dashboard’s follow-up planner or the [Educator Hub](../view_educator_hub_modal_source.jsx) reteaching routine. |

**Proposed preference behavior.** Follow the browser profile that already remembers the teacher’s workspace. Check the existing preference before the [role selection code](../AlloFlowANTI.txt) updates it. Store only whether the guide is open or closed. Teachers who share a browser profile would share this setting. If the browser blocks storage, the toggle still works for the current tab.

| Scenario | Expected result |
| --- | --- |
| New teacher with no previous preference | Show the five tasks. Review work opens without a new lesson. |
| Teacher hides the guide, closes the app and returns | Keep it collapsed, with **Show guide** available. Show it again on future visits if the teacher turns it back on. |
| Existing teacher with no guide preference | Preserve the familiar starting view, the saved lesson and any Full Workspace preference. Offer the guide inside Lesson Map. |
| Student, parent, independent learner or specialist | Leave their start screen unchanged. Check the selected role because several roles share teacher controls. |

**Proposed check.** Try all five shortcuts by keyboard and on a narrow screen. Confirm that closing the guide returns focus to its toggle and that going back preserves an open lesson. Test both preference changes after restarting the app. The preview was checked at 320 and 736 pixels. The actual app still needs these checks.

## Resource navigation and reading

[Try the resource layout and word help](./alloflow-classroom-reliability/lesson-navigation-preview.html) · [Editable source](./alloflow-classroom-reliability/lesson-navigation-source.txt)

The preview uses three samples from the photosynthesis lesson. It illustrates the two chosen map positions and one sequence step at a time. The direction switch mirrors the controls and keeps the English passage in its original direction.

In **Original with supports**, **Regular** shows the chosen style. The other styles are for comparison in this preview. The sample explanations and illustrations are examples.

### Keep Lesson Map clear of the activity

The Gemini Canvas screenshot shows Lesson Map covering the first few numbers in Sequence Builder. In Lesson Images the same control sits in a wide margin. The [map arrows](../view_lesson_map_source.jsx) switch resources. The seven numbers appear to correspond to the seven steps in [Follow One Carbon Atom](../allopacks/current/photosynthesis_grade7.allopack.json).

**What needs checking.** The [app](../AlloFlowANTI.txt) places the compact map inside the scrolling activity area. The [local Sequence Builder](../view_timeline_source.jsx) has seven cards for this example. The exact numbered strip and **Back to top** control in the screenshot have yet to be traced to the matching Canvas build. Confirm what supplies them before changing the layout.

**Start beside the resource title.** Place the compact Lesson Map and its resource arrows in the title bar. Keep the step numbers in Sequence Builder. Other resources need no space for those numbers.

**Let the teacher click or drag between two positions.** The map can collapse into a side tab on the left, or on the right when the app language reads right to left. Selecting the tab or dragging it back restores the title controls. Both actions must also work by keyboard. Canceling a drag leaves the map in place. Verify a [single tap without dragging](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html) on touchscreens, including while the page is scrolled.

**Remember the teacher’s choice.** Keep the selected position across resources and visits. If the teacher changes the app language, move a saved side tab to the appropriate edge. Keep the position separate from the teacher guide’s show or hide setting.

**Proposed layout.** Preserve Annotate, List, Documents and other tools. Wrap controls below a long title and give the expanded map its own row. Reserve space for the side tab. On a phone, place the tab at the start of the title row so the lesson keeps its full width. Keep the map reachable when a resource hides its heading.

**Proposed handling of saved preferences.** [Lesson Map](../view_lesson_map_source.jsx) already remembers whether the map controls are expanded and returns keyboard focus after a change. Keep this setting separate from the new choice of title or side. Use the same browser profile for the position. If storage fails, remember it for the current tab. A shared profile would share this preference.

**Keep scrolling predictable.** The current controls use their location inside the scrolling pane to keep focused content visible. Moving them into the title bar changes that relationship. Check that changing resources still starts at the intended place, while moving the map leaves the current reading position intact.

| Preview scenario | Proposed check in the app |
| --- | --- |
| Scroll through Sequence Builder. | Keep all seven step destinations and **Back to top** accessible. Use a labeled step picker if the numbers cannot fit. A step jump should leave the resource unchanged. |
| Switch to Lesson Images or reading. | Leave out the Steps row and its space. Move the map without covering an image field or losing the reading position, annotation or unsaved edit. |
| Move the map by click, touch, keyboard or drag. | Restore focus to the visible map control. Check both app directions, long titles, narrow panes, zoom, the expanded map and [reading layouts](../app_styles_source.jsx) that currently depend on its position. |
| Close and reopen the app with the side tab selected. | Keep the tab on the correct side. Switch the app from English to Arabic. Restore the map to the title and reopen again. The teacher guide preference should remain unchanged. |

The preview was checked at window widths of 320, 645, 736 and 864 pixels, including switching resources and using the keyboard. Pointer dragging was checked in both directions on the wider layouts. Verify the real scrolling, touch behavior and focus in Canvas separately.

### Word help in Original with supports

The [demo passage](../allopacks/current/photosynthesis_grade7.allopack.json) shows the first “Photosynthesis” in bold and later mentions in regular text. The [reader](../view_simplified_source.jsx) inserts explanations alongside formatted words. An explanation can inherit emphasis from the surrounding text. The screenshot shows Sequence Builder, so the exact mixed styling in the live reading still needs checking.

**Use regular text on a tinted background for added explanations.** Keep explanations upright even when the source word is bold or italic. Preserve the original words and the author’s emphasis.

**Proposed presentation.** Retain parentheses so the explanation stays distinct when color is unavailable. Use the active reading theme for the tint and text. Keep the existing [dotted underline](../text_utility_helpers_source.jsx) on terms that open a definition. Respect a learner’s selected reading settings.

**Proposed check.** Attach the same explanation to a plain, bold and italicized word. Compare the original reading, side by side view and Immersive Reader. Verify that font preferences, focus, read aloud and high contrast still work. Hiding help should leave the exact source intact.

## Follow-up and evidence of learning

**Reading and math start together.** Teachers follow the same steps to review work and choose what to teach next. Each subject has its own criteria for interpreting a response.

**AlloFlow analyzes the work and recommends a next step.** Show the original response, how it changed, the help used and why the suggested activity fits. When the evidence is incomplete, explain what is missing and suggest a way to check it.

**Teachers confirm progress and changes to instruction.** A recommendation can prompt a review. Only the teacher can confirm a conclusion about learning, change a learner’s level or reduce teaching support. Keep the student’s usual access tools available.

**Proposed workflow.** Start in [Add up results](../packets-results.html) for ordinary returns. For a **Your turn** reading sample, open **Returns** in the matching [teacher reading plan](../packets-reading-plan.html). From either place the teacher can check the learner, compare attempts, revise a recommendation or request another sample.

### What the next activity could show

| Classroom example | First attempt and retry | Later check | What the teacher can compare |
| --- | --- | --- | --- |
| Reading | After a clue, the student explains why an event happened in a passage. | Ask for the cause in a passage the student has not seen. The current guide suggests about a week between samples. | Compare the explanation and help used. Record whether the student had already seen the text. |
| Math | After a prompt to make ten, the student corrects 8 + 5. | Revisit 8 + 5 the next day. Use 8 + 4 as a separate opportunity to apply the strategy. | Separate a correction, a later answer to the same fact and use of the strategy on a new fact. |

[Teacher reading plans](../packets-reading-plan.js) already show a reader’s work over time. The [reading guide](./packets-reading-school-guide.md) distinguishes help with the target skill from help with directions. [Math practice](../packets-math-teach.html) already offers a fresh fact and an optional next-day review. The [math evidence rules](../packets_math_instruction.js) distinguish correction, retention and transfer.

**What the current reports show.** The [growth report](../packets-results.js) can label a skill “Ready to fade” when its [score across dates](../packets_results_reader.js) rises from below 85% to at least 85%. It asks for teacher judgment before reducing help. Separately, the [reading checks](../packets_reading_plan.js) consider whether the student saw the material before or used a clue. The math tool lets teachers choose how many days of success to require for a fact.

**Example.** A student moves from 7 out of 10 to 9 out of 10 on familiar words. Show the change and suggest a check with unfamiliar words that use the same pattern. The teacher can ask for another sample and keep the current instruction in place.

**Proposed check.** Import both sets of results and leave the suggestion open. Reopen the teacher file and confirm that the scores remain visible and no teaching change has taken effect. Have the teacher revise the suggestion, confirm it and reopen again. Show the decision alongside its supporting work. Keep unconfirmed suggestions distinct in reports and exports.

**Proposed evidence rules.** Keep the first response, any correction and the later check visible. Show what help the activity displayed and what the learner requested when those details are available. Keep access tools such as larger print separate from clues to the answer. Leave written explanations for teacher review.

A [math group record](../packets_math_teach_studio.js) alone cannot establish an individual student’s earlier response. If the date, skill or learner is uncertain, keep the result available for review and leave the progress judgment open.

**Proposed check.** Start a follow-up while a teacher has an unfinished passage open. The [Comprehension editor](../packets-comprehension.js) can select the first matching passage and clear custom text when it receives a suggestion. Let the teacher confirm an unfamiliar passage and preserve the open draft and results even if the [new tab](../packets_handoff.js) fails to open.

### Connecting results to the right learner

Two classes might both use the code **Blue Heron 7**. The [results reader](../packets_results_reader.js) groups labels after removing spaces, punctuation and differences in capitalization. The [duplicate warning](../packets-results.js) covers a narrower case involving two words, the same day and the same activity. A matching label alone can put two students’ work together.

**What the files tell us.** An ordinary return identifies the activity and the attempt. It carries a learner label but lacks a lasting identifier for that learner in that class. [Packets Class](../packets-class.html) already asks teachers to check that each code still belongs to the same student.

**Confirm each learner once per class.** Automatically connect matching work across lessons. Flag uncertain matches and reused codes for teacher review. When another learner takes over a code, keep the earlier work with its original owner.

**Proposed design.** Keep a lasting learner record in the teacher’s private file. Give each new assignment a separate reference, following the [existing return checks](../packets_class_returns.js). Match the reference, activity version and learner code before linking a return. Files with only a label need teacher review. Let the teacher undo a link without losing either response.

**Offline review.** Today the teacher can open files in the browser, choose whether to keep results on the device and save a private results file with an optional passphrase. A proposed extension would keep confirmed matches in the teacher’s chosen results file. Keep the class checklist optional and verify that a learner’s activity never includes a peer’s identity or history.

**Proposed check.** Import two fictional classes with the same learner code, a duplicate return and a later correction. Verify that the two learners stay separate, the duplicate counts once and the correction leaves the first attempt intact. Reopen the saved results offline and check the links again.

**Proposed check for conflicting copies.** Save a private file, then edit separate copies on a laptop and a tablet while offline. One has a new return and the other a changed teaching decision. On opening the second copy, show its class, revision and differences from the open record. Keep both originals and ask the teacher to resolve conflicts before carrying changes into a new copy. A newer timestamp alone cannot identify the correct decision. The kit cannot detect a copy left on another device.

**Proposed recovery check.** The [importer](../packets-results.js) checks a [2 MiB file limit](../packets_results_reader.js) before unlocking results. Check the final size of both ordinary and locked files. Test just below, at and above the limit, including long responses in multiple languages. Keep limits on individual returns. For a growing class file, set a separate size limit for teacher records and verify that the whole history can be read back. Never offer a successful export that the same release cannot reopen. If a save fails, keep the last good copy and the current edits available.

### Portable offline teaching kit

**Complete the teaching routine offline on computers and tablets.** A teacher can open the kit without internet, review returns, compare work across lessons, confirm or revise the suggested next step and create new reading and math activities. A teacher can move the kit to a compatible computer that has never opened AlloFlow. On iPad and Android tablets, allow one connected setup. Further lessons, restarts and file transfers must work without reconnecting.

**Keep private records separate.** A teacher can copy the reusable kit for a colleague without including student work. To resume their own class, the teacher also brings the private teacher file and any new returns. A learner receives only the selected student activity.

| What the teacher brings | What it contains | Who needs it |
| --- | --- | --- |
| Reusable teaching kit | Review tools, reading and math editors, lesson materials and the files they need to run offline. | Teachers can share the unchanged kit. |
| Private teacher file | Confirmed matches, work history, observations, decisions and unfinished plans. Preserve passphrase protection when used. | Authorized staff working with that class. |
| Student activity | The assigned practice or check, with its selected access supports. | The intended learner. Exclude teacher notes, private drafts and other learners’ work. |

**What exists today.** The [reading kit](../dev-tools/build_packets_reading_kit.cjs) packages the teacher’s reading plans and related tools. The [math tool](../packets-math-teach.html) can save a teaching record, facts to revisit and an offline practice file. The [offline launcher](../packets-open-sw.js) saves the student opener only. The [current kit test](../tests/packets_reading_kit.test.js) simulates downloads and printing, so the real device checks below are essential. The [school site builder](../dev-tools/build_packets_site.cjs) already lists the files needed for results, locked files, ZIP imports and lesson editors.

**Proposed computer setup.** Give teachers one **Start here** page in an extracted folder. Include the tools and materials required for both subjects. Keep the folder usable on a second computer with a fresh browser profile and no connection.

**Prepare each tablet once while connected.** A teacher or school technician saves the reusable tools and materials on the device. Keep private student and class files out of the installation and update process. The proposed setup uses an approved HTTPS site. The [district setup guide](../packets_district_setup.js) describes how a school can host the [Packets site](../dev-tools/build_district_release.cjs) internally, so a school network could supply the kit without public internet access.

[Apple’s iPad instructions](https://support.apple.com/guide/ipad/bookmark-a-website-ipadc602b75b/ipados) and [Google’s Android instructions](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid&hl=en) describe opening a website as an app. AlloFlow would also need to [save the required files for offline use](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation). The existing student launcher does not prepare the teacher tools.

**Proposed readiness check.** Show the kit version, the space required and any missing files. If storage runs low or setup stops early, explain what remains to be saved. Confirm readiness only after an offline restart and a successful check of both subjects. Keep the previous working kit available through interrupted updates. If the device removes the tools, explain how to repeat setup and reopen the separately saved private file.

**Protect both offline tools.** The [student launcher](../packets-open.js) registers its offline support for its current directory. A [second registration for the same location](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerContainer/register) can replace the first. Give the teacher kit its own location. Install and update the tools in both orders, then verify that each still starts offline and never caches class files.

**Plan for storage loss.** A browser can [remove a site’s stored data when space runs low](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria). Test reopening the teacher’s separately saved file after restoring the kit. For the computer folder, avoid depending on [browser storage shared between local files](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage). Record the installed size, extra space needed during updates and time to open a representative lesson on the least capable device.

**Audio and access.** Show teachers which audio is included and how to try it before sharing. Check that the [reading editor](../packets-comprehension.js) can use included recordings on a disconnected device. If a required voice is missing, identify the affected task and offer an accessible alternative.

**When an editor cannot open.** Some [transfers](../packets_handoff.js) use temporary browser storage and a new tab. Offer **Save follow-up draft** and **Open draft** if a transfer fails. Follow the [existing Class example](../packets-class.js) and leave the review open. The [draft](../packets_class_draft.js) should carry the selected activity settings and materials while keeping the original results private.

**Proposed acceptance test.** Copy the extracted kit to a second, disconnected computer with a fresh browser profile. Prepare an iPad and an Android tablet once while connected, then disconnect all networks. Restart each device and keep it offline through the following steps, using fictional records.

1. Reopen a protected teacher file and import new returns, including a duplicate. Confirm that the previous class matches, decisions and counts survived.
2. Review an unfamiliar reading sample and a later math attempt. Confirm one recommendation, change the other and prepare both printable and digital activities.
3. Open each student copy offline. Verify the intended content and supports, then return the finished work. Save the teacher file and restart a second time. Reopen both subjects and verify the updated history without a connection or a fresh setup.
4. Repeat with a blocked popup, unavailable browser storage and a missing recording. Check that the teacher can recover each private draft. Verify that copying the reusable kit alone reveals no class data.

**Separate setup checks.** Try a tablet with too little free space and one with an interrupted download. Neither should report a complete installation. Interrupt an update and check that the prior version still opens offline. Remove only the test installation, repeat setup and reopen the same private file with its history intact.

## Classroom readiness and release checks

**Initial release targets.** Teachers need the complete workflow on computers and tablets. Students need the complete practice and return process on all devices, including phones.

| Device | Teacher tasks to verify | Student tasks to verify |
| --- | --- | --- |
| Windows, Mac and Chromebook | Prepare and edit a lesson, recover a draft, review returns and make the next activity offline. Include a Chromebook with school settings. | Open practice, pause privately, resume, finish and hand in work. |
| iPad and Android tablet | Prepare the tablet once while connected. Restart offline and complete the full teacher routine with touch, the on-screen keyboard and file selection. | Repeat the full student routine and take turns at a shared station. |
| iPhone and Android phone | The first release does not require full teacher editing on phones. | Complete the same student routine on a narrow screen with the keyboard open. |

The [school guide](./packets-reading-school-guide.md) asks staff to rehearse with fictional data on the least capable device. On a managed computer, use a staff profile to open the extracted kit, save a private file, reopen it from its actual save location, transfer it and print an activity.

**Mobile file checks.** The [student launcher](../packets-open.js) and [file verifier](../packets_verify_core.js) expect a recognized practice file. [Guided Reading and its Continue copy](../packet_pathway_builder.js) and [Your turn](../packets_reading_plan.js) use different formats. Provide a tested opening and recovery route for each. Keep the checks that reject unrelated files. Distinguish a private pause from an intentionally shared partial [Your turn sample](../packets_reading_plan.js). An incomplete sample cannot count as a finished observation.

The [student launcher](../packets-open.html) currently disables voice recording inside it. Where a task needs recording, verify a working alternative before assigning it. Test with a student copy and confirm that opening a teacher file by mistake reveals no class information.

**Proposed access checks.** Follow the [manual accessibility plan](./accessibility-manual-test-plan.md). Test keyboard use, NVDA on Windows, VoiceOver with Safari and touch with a mobile screen reader. Check 200% and 400% zoom, narrow screens, enlarged text, high contrast and English, Spanish and Arabic layouts. Record device simulations separately from tests on actual devices.

**Proposed classroom trial.** Follow the [pilot guide](./packets-rti-pilot.md) with fictional work and five educators, including an educator who uses assistive technology. Aim for four of five to complete the teaching routine unaided within ten minutes. Time recovery separately. All five should recover their work and distinguish a download from a return. Resolve any loss of work, exposure of private information or access barrier before a classroom trial.

**Proposed release checks.** Reuse the [classroom loader check](../dev-tools/check_classroom_release.cjs) and [Packets accessibility checks](../dev-tools/check_packets_a11y.cjs). Verify the versions teachers actually open in the browser, Gemini Canvas and the packaged desktop app. Check the portable kit, downloaded activities, shared stations and Guided Reading separately. Record the version, device, browser, access tools, outcome and any blocked or untested steps for each route. Check the actual scripts loaded from a clean profile and an upgraded one. Compare generated modules, mirrors, loader versions and cache entries. Repeat with the previous downloadable kit and one older student activity to catch a mix of incompatible versions.

**Evidence still needed.** The [classroom walkthrough](./classroom-workflow-check.md) lists the keyboard and screen reader checks as untested. The pilot guide’s linked local release record was missing at review. These are proposed criteria. Actual classroom readiness remains unverified.

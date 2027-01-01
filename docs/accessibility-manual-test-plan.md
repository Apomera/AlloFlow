# Accessibility Manual Test Plan

Use this plan for release-level accessibility evidence. Automated axe and source audits are useful gates, but they do not establish WCAG conformance or replace testing with assistive technology.

## Test record

| Field | Value |
|---|---|
| Release / commit | _Required_ |
| Build URL or package | _Required_ |
| Test dates | _Required_ |
| Tester(s) | _Required_ |
| Browser and version | _Required_ |
| Operating system | _Required_ |
| Assistive technology and version | _Required_ |
| Input method | Keyboard / touch / pointer / switch or adaptive controller |
| Result key | Pass / Fail / Blocked / Not tested / Not applicable |

Record failures as issues with the exact surface, steps, expected result, actual result, severity, evidence, and retest commit. A blocked or untested result is not a pass.

## Required environment matrix

| Environment | Minimum coverage | Status | Evidence / issue |
|---|---|---|---|
| Windows + Chrome or Edge + NVDA | Representative teacher and student workflows | Not tested | |
| macOS + Safari + VoiceOver | Representative teacher and student workflows | Not tested | |
| Keyboard only, no screen reader | Every workflow below | Not tested | |
| 200% browser zoom | Every workflow below | Not tested | |
| 400% browser zoom / 320 CSS-pixel reflow | Representative complex workflows | Not tested | |
| WCAG text-spacing override | Reading, forms, dialogs, and dashboards | Not tested | |
| Forced colors / high contrast | Navigation, forms, dialogs, charts, and status | Not tested | |
| Reduced motion | Games, dialogs, progress, and generated-content transitions | Not tested | |
| Mobile screen reader and touch | Launch, student join, reading, and one activity | Not tested | |

## Representative workflow matrix

For each workflow, verify headings and landmarks, accessible names and instructions, logical focus order, visible and unobscured focus, keyboard operation, status/error announcements, dialog focus lifecycle, reflow, contrast, target size, and recovery from errors.

| Workflow | Keyboard | NVDA | VoiceOver | Zoom/reflow | Contrast/motion | Issue / evidence |
|---|---|---|---|---|---|---|
| Launch and choose a mode | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Enter source material and generate a Fullpack | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Read simplified or immersive content with voice controls | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Complete a quiz and review errors | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Start and join a Live Session | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Open a STEM tool with canvas or visualization output | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Complete one SEL activity | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Build or edit a Symbol Studio board | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Use one BehaviorLens data-entry and export workflow | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Audit, remediate, and export a document or PDF | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Use Desktop settings and a local/provider configuration | Not tested | Not tested | Not tested | Not tested | Not tested | |
| Recover from an invalid field, failed provider call, and destructive-action prompt | Not tested | Not tested | Not tested | Not tested | Not tested | |

## Student lesson and return check

Use the Photosynthesis example with fictional data. Make separate records for Student View in the compiled app, a downloaded practice file and a graded copy. Include the build and lesson version, language, device, browser, access tools, result and exact blocked step. Leave unrun items marked **Not tested**.

1. Open the original as soon as its control appears. Follow the first sentence in reading order. Start, pause and resume listening. Open word help and close it. Check that focus and reading position return. Exit Focus view and return to the lesson.
2. In **Check Understanding**, use **Skip to the questions**, then Tab to Listen. Verify the whole focused control is visible, named and reachable. Check the question and choices in both directions through the tab order, with the phone keyboard open and closed. Check for obscured controls near notices, top bars and bottom actions.
3. In practice, choose a wrong answer. Confirm the clue is announced once in context. Retry and distinguish the first attempt from a corrected response. Explain a new example. Confirm the graded copy withholds the clue, key, staff notes and private draft. Check review, submission, status and error recovery.
4. Open the downloaded file offline. Repeat the response and save steps. Restore the work and check what a second learner sees on the same device. Reconnect and distinguish a downloaded file from a confirmed return. Verify that version, waiting, duplicate, incomplete and unscored states have distinct readable names.
5. Repeat with keyboard only, NVDA on Windows, VoiceOver on Safari, touch and a mobile screen reader. Check real browser zoom at 200% and 400%, 320 and 390 CSS-pixel widths, landscape, a 1366 × 768 laptop, enlarged text and forced colors. Record simulated layouts separately from device tests.
6. Ask fluent Spanish and Arabic reviewers to follow the whole task, including spoken directions, feedback, numbers, saving, reopening and recovery. Check mixed-direction text, pauses, missing voices, untranslated instructions and reading order. Record which content still needs an English reader and the alternative offered.

Record whether a teacher can complete the [fictional rehearsal](packets-rti-pilot.md#first-use-with-fictional-data) with the same supports. Link any issue to its exact version and retest the blocked step before closing it.

## Packets Wave 1 for blind and low-vision users

Test the exact local build named above with fictional data. Use separate records for an educator page, an exported student file, and its printed or editable copy. Include a blind teacher, a low-vision learner and a teacher of students with visual impairments (TVI) in the review. Invite the Iris Network and Portland Public Schools teams to agree on the sample and preferred access tools before the session.

| Sample | Task and expected result | Result | Evidence or blocker |
|---|---|---|---|
| Guided Reading and Guided Math | Start a practice item with spoken directions. In Reading Comfort, enable **Screen reader mode (quiet audio)** while speech is playing. Verify that automatic audio stops, the optional reader closes and feedback stays available through the screen reader. Advance, then request an individual sound if supported. Check that directions and chimes stay quiet. | Not tested | |
| Comprehension, Morphology, Grammar, Quiz Export, SEL and Typing | On each page, open Reading Comfort by keyboard. The **Built-in Guided Reader** starts off. Turn it on, move to the next heading, return to the controls with Alt + Shift + G and open Elements Quick-Jump. Test a control, hidden panel and closed disclosure. Confirm the reader skips hidden answers. Try Read, Pause, Resume, Repeat and Escape. With no suitable local voice, check the message and continue by keyboard. | Not tested | |
| Finding practice | From Packets home, Literacy and Math, reach **Reading Comfort** and the built-in reader using Tab. Open Phonics & Sounds and Symbol Runner. Confirm the heading list matches the visible sections and the reader is silent on entry. In Typing, reach Reading Comfort after the session controls and before Teacher tools. | Not tested | |
| Display and focus | At 320 CSS pixels, turn on **Focus view** from **Display & focus**. Reach **Exit focus view** with Tab. Change the ruler between one, three and five lines. Move it by touch and Alt + Up or Down, then activate a link under it. With the menu open, press Escape twice. Check the menu closes first, focus returns and the ruler disappears. Repeat in forced colors. | Not tested | |
| Magnification and reflow | Try 125%, 150% and 200% text in the reader, then browser zoom at 300%, 400% and 500%. Repeat at 320 CSS pixels with high contrast and forced colors. Verify labels wrap, the focus ring remains visible above the reader and the last field is reachable. Close the reader and check the original text size. | Not tested | |
| Math practice and routines | Review a fraction, a mixed number and an exponent in the accessibility tree. Navigate native MathML. Try local Speech Rule Engine (SRE) output where installed, then repeat offline without it. Listen for duplicate speech. Open **Show visual model as text and table** and compare quantities with the graphic before and after revealing an answer. | Not tested | |
| Comprehension worksheets | In step 3, choose **APH Large Print · 20 pt (.docx)**. Verify 20-point body text, single column, 1.5 line spacing, one-inch margins, dark ink and font fallback. Open both Braille-Prep Linear files. Check heading order, paired passages, answer choices and evidence instructions. Compare against the teacher worksheet and verify neither the answer key nor teacher notes reach a student edition. Have a TVI review the actual transcription. | Not tested | |
| Bilingual station and family materials | Switch between English, Spanish and Arabic. Inspect real text nodes with matching `lang` and `dir`. With installed voices, check spoken language changes and punctuation around numbers. Switch back to English and listen for duplicated labels. | Not tested | |
| Story Trail practice | In a new sample lesson with **Screen reader mode** on, use **Browse & listen** with the keyboard. Move between the nine settings. Confirm that speech starts only on request. Choose Cave, find a clue by its description and answer one item. Pause on the next question. Reopen the file in the same browser with local storage available and check that the paused question resumes. Check the sound controls in light and dark forced colors with the app’s high contrast enabled. | Not tested | |
| Story Trail sound bridge | Use a phonics lesson with the bridge first and a recorded word such as *shut*. With **Auto-play word** on, listen for the word. Quickly choose **sh**, **u**, **t**. Check for all three sounds in order, a pause and then the word. Repeat at 0.75×. Switch automatic audio off and try **Hear word**. Undo or clear a partial answer and check that speech from that attempt stops. | Not tested | |
| Story Trail Village | Turn **Read aloud** on. Greet a companion and ask a visitor for a tip. Confirm that the spoken lines match the displayed words. Replay each line, then stop it. Turn **Screen reader mode** on. Confirm that only your screen reader speaks until you explicitly request a recording. Test focus after each change. | Not tested | |
| Word Sounds practice | In a fresh **Break it Down** take-home file, try a keyboard answer and press **Check** immediately after placing the final sound. Repeat in **Sound Mapping** with a tap and a drag. Confirm the final part finishes before feedback. At 400% check the prompt, tools, sound boxes and actions in reading order. In quiet mode check manual playback and Escape. | Not tested | |
| Story Trail smaller file | Choose **Download just this trail**. Open the file offline and navigate one setting by keyboard. Pause and resume in the same tab. Confirm the third stop leads to results, save them, then compare with the full file. Check that the smaller file offers no unavailable stories. | Not tested | |
| Story Trail shared reading | In an exported lesson with setting choice enabled, open **Browse & listen**. Choose a story outside the Village and open **Read together**. Use the page recording and the illustration description separately. Choose a path without seeing the image, try the other path and put the pictures in order using the keyboard. Request an example. Close the reading, check focus and confirm the saved questions and score are unchanged. Repeat with automatic audio off. | Not tested | |
| PAE reading support | In English and Arabic at 320 CSS pixels, open **Read step by step**. Check that only visible lesson text appears and the correct language is announced. Move forward and back, stop speech, and use **Find on page**. Check focus lands at the intended item. Repeat offline with no matching local voice and with Screen reader mode on. | Not tested | |
| PAE library | With a keyboard, change the guided path, choose a day, and answer twice. Check that feedback is announced once per answer and focus stays on the choice. Move forward, back, and finish a lesson. Confirm the new heading and progress are read. Use Left Arrow to move forward in Arabic. Check the selected card, hints and answer text in dark and high-contrast themes. | Not tested | |
| Selected controls | Leave the pointer on the selected subject in STEM Labs and the selected role in the pilot kit. Verify text and focus rings in light, high-contrast and forced colors. Change contrast with reduced motion on. Check that the text and its background change together. | Not tested | |
| PAE | Choose a language and a goal, start a short session, open all study tools and find the study receipt. Test Arabic at 320 and 375 pixels. Confirm that a receipt describes practice separately from staff verification. | Not tested | |
| Results, District Progress Console, Open and QR | At 400% import a synthetic CSV, JSON or ZIP from the keyboard without a camera. Try a malformed file and recover. Check status beside each import, filter, copy or save action, focus at each new step, captioned tables, column headers and keyboard scrolling. Verify that the status is announced once. | Not tested | |

Inspect meaningful SVGs in a real practice session and results view. Verify a useful name or adjacent equivalent and confirm decorative art is silent. The Phase 1 static check found **zero untagged SVGs** in its sample of root Packets and PAE HTML/JS files up to 2 MiB. The check looks for accessibility attributes. It cannot judge the quality of a description or cover every generated graphic.

For procurement, attach the [scoped review and budget worksheet](procurement-trust-pack/03_SCOPED_VPAT_ACR_RFQ_AND_GRANT_BUDGET.md) and the exact files used. Record automated checks separately from manual findings, including the browser, screen reader, voices and braille software used.

## WCAG 2.2 focus areas

- 2.4.11 Focus Not Obscured (Minimum): sticky headers, drawers, dialogs, and on-screen keyboards do not cover the focused control.
- 2.5.7 Dragging Movements: every drag interaction has a single-pointer and keyboard alternative.
- 2.5.8 Target Size (Minimum): small controls meet the size or spacing exceptions.
- 3.2.6 Consistent Help: help mechanisms appear in a consistent relative order where applicable.
- 3.3.7 Redundant Entry: previously supplied information is populated or selectable when required again in the same process.
- 3.3.8 Accessible Authentication (Minimum): authentication does not require a cognitive-function test without an allowed alternative.

## Release decision

Summarize tested scope, unresolved failures, blocked environments, output formats evaluated, and any workflows excluded. Do not state that the product conforms to WCAG 2.2 AA unless the evidence supports every applicable success criterion across the declared scope.


## September 12, 2026 automated audit evidence

*(Historical QA artifacts under `reports/` were pruned from the tracked working tree on December 11, 2026 in commit `15ca477574` per `.gitignore`; each cited `reports/...` path below remains recoverable from git history via `git show ba83134992:<path>`.)*

The September 12, 2026 automated audit (`reports/wcag-audit-2026-09-12/README.md`, git history `ba83134992`; see also the [archived v1.5 ACR](accessibility/archive/AlloFlow-ACR-v1.5-2026-09-12.md) and [current limited-scope audit](../a11y-audit/WCAG-2.2-current-audit.md)) records the v1.5 working-tree assessment. It includes source heuristics, existing regression suites, sampled Chromium axe/reflow/text-spacing probes, and a scripted AI Backend Settings keyboard check. Enter opened that dialog; 45 Tab steps remained inside it; Escape closed it and restored the trigger.

These results do not complete the manual matrix above. NVDA, VoiceOver, native browser zoom, media accessibility, authentication, complete teacher/student processes and generated-output review still need named testers and retained records. Catalog and source/generator loading placeholders must not be counted as evaluated content. Prioritize the confirmed Video Studio/Quick Start contrast findings, Video Studio ARIA, narrow catalog target spacing, and readiness-dependent Create-tab relationship when scheduling manual retests.


### September 12, 2026 remediation follow-up

The five-finding remediation report (`reports/wcag-audit-2026-09-12/remediation/README.md`, git history `ba83134992`) records 38 passing targeted regressions and local browser verification. Remaining manual tasks include populated Video Studio preflight announcements, speech-input/AT naming across header layouts and languages, true browser zoom, media accessibility and complete authenticated/live/export workflows. These remain open; automated results do not complete this manual plan.


### September 19, 2026 follow-up

See the v1.6 follow-up (`reports/wcag-audit-2026-09-19/README.md`, git history `ba83134992`; [archived v1.6 ACR](accessibility/archive/AlloFlow-ACR-v1.6-2026-09-19.md)) for keyboard-scroll, search-state and themed-fixture evidence. Manual follow-up should verify the new named chart/statistics regions with a screen reader and the search relationship during real typing, clearing and navigation. Screen readers, native zoom, complete workflows and export/media checks remain open. The original full regression run has not been repeated for v1.6.


## September 19 sidebar follow-up

See the local sidebar report (`reports/wcag-audit-2026-09-19/sidebar-followup/README.md`, git history `ba83134992`). Browser checks now cover delayed loading, switching, manual activation, mobile panel labels, History-menu Escape focus return and catalog control bounds at 320px with enlarged text spacing after a grid-sizing repair. Continue with NVDA/VoiceOver to confirm tab/panel announcements, atomic History count changes and loading/retry announcements. Review the four unresolved History gradient/background contrast nodes. Repeat full app theme, zoom, RTL and student-mode checks before treating this sample as release-level evidence.


## September 19 History contrast and reflow follow-up

See the History report (`reports/wcag-audit-2026-09-19/history-contrast/README.md`, git history `ba83134992`). Placeholders, Cancel/type badges and dark Save colors now meet the measured text-contrast threshold in sampled states. The new-unit form and resource titles fit at 320px with verified effective spacing in three themes. Continue native select-image contrast review, Move-to-unit popup/AT checks, long and localized titles, actual icons, zoom, and complete create/rename/save workflows. Three earlier gradient-backed text samples have supporting computed color measurements; retain broader manual review.

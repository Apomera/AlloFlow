# Virtual Dissection Lab improvement review

<!-- dissection-deep-layers-2026-12-26 -->
## Deep-layer artwork, guided walkthrough and see-through layers

- Muscle, skeleton and nervous layers for the frog, earthworm, fetal pig, perch and crayfish are now painted as anatomy instead of simple strokes: individual muscle bellies with fibers and tendons, separate bones with joints and growing cartilage, and paired nerves with ganglia. All twelve share one painter library (`DISSECTION_DEEP_LAYERS`), follow the specimen's own outline, use flat, outlined fills in high-contrast and accessible modes, and are cached as at most four bitmaps. Pins for these layers come from one target map and are tested against the painted tissue.
- Guided investigation now teaches. Each of the 26 layers opens with a question, visits structures in a teaching order, says where to look, and offers a zoom to that area. A missed choice points back to the place; a confirmed one explains what was seen and why it matters. A finished route closes with a wrap-up question whose sample answer stays hidden until requested. The walkthrough covers all 147 structures (`DISSECTION_GUIDE`), and no observation names its own structure.
- Evidence choices now describe what is visible. An authored `observationCue` still wins; other structures use the walkthrough's description instead of the opening words of their reference entry. Credit, XP and verification rules are unchanged.
- "See through to" draws one already-revealed muscle, skeleton or nervous layer over the current layer at a chosen strength. It is hidden during quizzes and practicals, and pins, labels and credit stay with the current layer.
- Smaller fixes: hidden structures no longer paint a dark disc over these deep layers, and the perch's dorsal spines stop at the fin edge.

Limits: walkthrough text is English source text, like the existing structure descriptions, and is not yet in the translation packs; only the 24 new interface strings are. The anatomy is simplified for teaching and still needs the qualified educator review described below.

Verification: unit tests: 3,216 of 3,217 lab tests pass; the remaining one needs the three copies of `stem_lab_module.js` to match and was failing on 2026-12-26 because of separate in-progress work on that module. Browser tests (Chrome): 425 tests across the lab specs that cover the guide, the layers and the drawing; 373 pass, 48 fail the same way on the version before this change (mostly expectations about older wording, text sizes and focus outlines), and 4 are a timing race in the exposure, material and observation-field specs that also occurs on the earlier version and passes when the test waits for the panel to open. Load, redraw and pan times are unchanged.
<!-- /dissection-deep-layers-2026-12-26 -->

<!-- dissection-surfaces-paths-2026-12-26 -->
## Repainted specimens, "Follow the flow", "Look closer", "Under the microscope" and "See it work"

- The outside of all seven specimens and the opened organs of the frog, earthworm, fetal pig, perch, crayfish, sheep eye and sheep heart are repainted with one shared brush (`createDissectionSurfaceBrush`, `DISSECTION_SURFACES`): rounded forms, wet highlights, vessels, folds and cut edges instead of flat shapes. The painters sit at the same places as the earlier teaching shapes, so pins, hit areas and credit did not move, except for a few skin, colon and bladder pins that now rest on the painted structure. For the frog, earthworm, pig, perch and crayfish, the high-contrast and accessible modes keep the earlier plain drawing of the organs.
- The frog's opening now runs back to the vent, so the bladder, large intestine and cloaca are inside it.
- Label leaders have a pale outline, so they can be followed over dark tissue, and all of them are drawn before the first label, so a leader never crosses another structure's name. The heart's chamber letters are larger, and its blood arrows stop short of the semilunar valves and continue past them, so the cusps stay visible.
- "Explore" sits above the layer opacity control. "Look closer" gives three details to notice on each of the 26 layers, with a zoom to each one.
- "Follow the flow" draws 29 routes on the specimens: blood, food, breath, waste, nerve signals, light, eye fluid and heartbeat. Each stop has a number, a name and one short explanation. Order is shown by numbers and direction by arrows, so color never carries the meaning alone, and the arrows hold still for reduced motion.
- Every route has four ways to study it: follow it, rebuild its order, predict what happens when one stop fails (each wrong idea gets its own reply), and compare the same job in other animals, including people.
- "Under the microscope" adds nine tissue drawings, at least one for each specimen (`DISSECTION_MICRO`, `DISSECTION_MICRO_ART`). They are inline SVG with a numbered key, a size and one question with a sample answer. A ring on the specimen shows where the sample comes from.
- The page is now a workbench. On a laptop the task sits beside the specimen instead of above it, and the bands above both are lower, so the specimen starts 612 px from the top of the lab on a 1366 x 768 screen (first 1,798, then 1,028), 722 px on a tablet of 820 px (first 2,150) and 1,222 px on a phone of 390 px (first 2,511). The structure finder and the quiz questions are beside the specimen too. An opened path comes first in the page, followed by the specimen; the working models, tissue drawings and comparisons take the full width. The four views (back, belly, side, inside) are one press away above the specimen and are not shown in assessments. The specimen chooser has small pictures cut out of the lab's own painted specimens (`DISSECTION_THUMBS`; when the art changes, make them again). The repeated "Quick specimen presets" list was removed. Breakpoints of the workbench follow the text size, so 200% text gets one column. Reading text is at least 14 px and controls at least 48 px high.
- Instruments can be picked up at the specimen. The full tray, with calibration and readiness, sits far below it, and "Prepare Scalpel" only opens that planner and never changes the setup. Students kept the probe in hand, so their cut was refused and looked like a touch fault. The small tray marks the tool in hand and the tool for the next step, works with the arrow keys, and is not shown in assessments or while a path is open.
- The layers stand beside the specimen, from the skin down, and the paths and close-ups (`Explore`) sit right under it. Up, Down, Left and Right all move through the layers. Below 45rem of lab width the layers are a strip above the specimen again.
- The page has three orders, chosen by window width. Wide: task column, then tray, layers, specimen, paths. Up to 980 px: layers, specimen, tray, paths, planning question. Up to 640 px the paths come after the question. The order in the page itself changes, so the keyboard and the screen agree, and `DissectionScreenWatch` draws the page again when a tablet is turned.
- On a wide screen "View & access" and "Tools" open in the task column, so the specimen stays in view while its display changes.
- The planning questions are written in plain words for each specimen (`DISSECTION_PLAN_WORDS`, `dissectionPlanQuestion`). Every choice has its own reason, so a wrong answer explains what would go wrong. The choices change place from layer to layer, and tests check that the right one is not given away by its length or its place.
- Guided investigation on a layer that is still covered used to answer with one line far below the specimen. Now a card at the top keeps the layer's question in view, names the next step, and turns into a start button as soon as a structure can be seen. It records nothing.
- What the lab says about a stroke stands directly under the specimen, before the tray and the paths, so a refused cut is explained where the student is looking.
- While a saved frame is compared with the live specimen, the layers move into a row above and both pictures get the same width. Before, the saved picture was 231 px wide on a laptop; now it is 343 px beside a live one of 350 px.
- Words are at least 14 px everywhere in the lab, and at least 16 px with Large text. The side column, the recall cards and the keyboard hints had stayed smaller, some at 9 to 13 px.
- In the drawing, the progress bar runs along the top edge. It used to run through the "NEXT" sign and cut off the tops of the letters.
- Names stand in the margin around the specimen, not on it (`dissectionMarginLabels`, `DISSECTION_MARGIN_FRAMES`). A straight line joins each name to its part, and no two names or lines cross. The plan is worked out once for each view and kept in `canvas._marginPlan`, so hovering or selecting never moves a name. A name without a free place shows its number instead. This also works on phones, where touch screens used to show numbers only. When zoomed in, in cross-section mode, and below 240 px of canvas width the earlier label columns are used.
- When a part is chosen, the other names stay readable. Hidden parts get a light, dashed card with "turn to see", "covered" or "partly covered". The depth note of a chosen part stands beside its name if there is room. A chosen part whose name has no place in the margin gets it in a free spot beside the body, and no other name covers it (`clearAroundActiveCard`; browser test `dissection-margin-names`). A chosen name never lies on the frog's brain, also when zoomed in or turned over.
- Practice questions ask what a part does in the words of the guide (`dissectionQuizClue`). The wrong answers come from the same layer first (`dissectionQuizChoices`), so a question cannot be solved by spotting the odd one out. After a wrong pick the panel says what the chosen part really does; after the answer it says how to find the right one.
- After an answer the right part is ringed and named on the specimen (`canvas._quizAnswerPart`). If it is hidden right now, the ring is dashed and the name says so. A timed practical shows none of this.
- During an assessment there is one question card: first in the side column on a wide screen, right under the specimen on a small one. The "Next best action" card is not shown beside it.
- An answered flash card adds "In short" and "How to find it", and the part on the card is ringed on the specimen if it can be seen (`canvas._cardPart`).
- Twelve "why" sentences of the guide were corrected. Two of them had said that the sheep lens changes its focus, which the lab's own lens note contradicts.
- The message at the instrument tip covers no name and no fixed panel. If its words do not fit, it tries one line each for tissue, tool and place, then the same three lines set closer together, and only then drops the tool line. This matters on a 320 px screen with Large text.
- Fullscreen has its own layout: on a wide screen the controls and the caption of a path stand beside the specimen, which gets the full height; on an upright phone they stand above it and use the height the specimen does not need. The shared shell lays every fullscreen stage out as one column with `!important`, so the stage says `display: grid !important` itself. A fullscreen picture narrower than 420 px shows only title, scale and layer (browser test `dissection-fullscreen-layout`).
- The name plan knows every fixed panel: title, next-step sign, direction panel, color key, scale, layer tag and the notice about numbered parts. If a panel moves or grows, its block in `placeNamesInMargin` has to follow.
- All menus of the lab share one arrow (last rules of the style block). The shell draws a light arrow in the dark theme, which cannot be seen on the lab's white fields.
- Structures that are still covered lie under a thin pale film, clipped to the opened body, instead of a dark brown disc. The marker and the word "covered" still say so, and high contrast keeps its solid mask and hatching. Number badges sit beside their own structure and keep clear of the other markers, of each other and of the words painted on the opened heart.
- In the contrast theme of the app every tool is drawn on black and its text turns yellow. A panel with a white background hides its own words there, so each light panel of the lab needs a line in the "App contrast theme" block of the style text; a unit test lists the ones that are missing. In the dark theme the app draws the lab on a white card and skips it, so no dark colors are needed.
- The guide column is narrow. Value cards sit in pairs or wrap by whole words; do not lay out four beside each other there.
- The layer list in the header is a text list with the same states as the layer buttons. It is part of "Workflow and progress", which starts folded, in Advanced too. It used to be a drawing that shrank with the page, to about 9 px letters on a desktop and 5 to 6 px on a phone, and it colored layers as revealed by position alone.
- "See it work" adds one hands-on model for each specimen (`DISSECTION_WORK`, `DissectionWorkModel`): heart valves, a frog's push breathing, gill flow, worm crawling, the claw as a lever, the first breath, and focusing. Each picture is calculated from a simple rule (a valve opens when the pressure behind it is higher; a worm segment keeps its volume) instead of playing a fixed animation. Students move a slider or change one condition, read the graph, and check two or three challenges, with a hint for a wrong try. Six models also have a choice that changes the outcome, such as nostrils stuck open. Play starts only on request and is replaced by steps for reduced motion. The slider and checks stay inside the panel and are not saved.
- While an activity is open, a caption beside the specimen repeats the current stop and has its own buttons. It also shows in fullscreen. Buttons that lead to the panel below leave fullscreen first.
- The tray follows the app theme. On a dark or high-contrast tray, the veil behind a route darkens instead of whitening, and the sheep eye's "Refracted light" caption switches between a dark and a light amber.
- Six structure notes were corrected: the sheep lens is no longer said to change shape (one study of 18 sheep, Piggins and Phillips 1996, found no sign of it; people's lenses do), the optic nerve count is now given as a human value, glaucoma is described as poor drainage, and the notes on earthworm bristles, the pig vagus nerve and crayfish giant fibers no longer make claims that do not hold.
- These activities record no credit, XP or evidence. They are hidden during quizzes, practicals, guided investigation, flashcards and comparison mode, and a route waits until its layer has been revealed.

Limits: the text of the routes, details, predictions, tissue drawings and working models is English source text inside the tool, not yet in the translation packs; only the 72 new interface strings are registered, and they are not yet translated. The routes, drawings and models are simplified for teaching. Each model says what it leaves out; its pressures, forces and distances are example numbers. A qualified educator should review the anatomy and physiology, above all the fetal circulation, the "what if" outcomes, the tissue drawings, the working models and the comparisons with people.

Verification: on the 2026-12-26 build, unit tests for the lab: 3,284 of 3,314 pass, counting one file that was run again after its expectations were corrected. Of the rest, 27 smoke tests cover other tools that were not in the test copy, 2 are skipped, and 1 (stable object identity) needs matching copies of `stem_lab_module.js`, which other work was changing. Browser tests (Chrome): the 29 anatomy specs pass 62 of 65, and the 3 failures (two crayfish antennal, one aortic valve distance) also fail on the version before this work. The other 113 specs hold 863 tests. One sweep passed 710 and failed 153. Of those, 139 also fail on an earlier version, 10 are timing races that pass on repeat or fail about as often on the earlier version, and 4 came from this work. Two of the 4 were tests that expected old pin positions, now updated. One was a moved belly skin pin that let a card cover a label on a 320 pixel phone, so the pin went back. One was a heart trace check: Chrome shifts soft shading once, by one color level, when it switches the canvas to CPU drawing after the first pixel read, so the test now takes one settling read before the same exact comparison. The sweep ran shortly before the last wording, veil and pin changes and was not repeated in full. On the final build, the specs those changes touch were run again, and so were 368 tests from 55 specs that had passed: 352 passed, 4 failed and 12 were skipped after a failure. Repeated side by side, those specs fail about as often on the earlier version (12 failures there, 9 here). Accessibility: 77 checks of the new views (axe WCAG A and AA, target size, page overflow) at 1280, 390 and 320 pixels, in high contrast, dark, forced colors and 200% text, with no findings. Drawing speed, in animation frames of the organs layer in a test browser without a graphics card, capped at 60 frames a second (17 ms): the frog takes 31 to 32 ms a frame (21 to 24 ms before), the pig 19 to 23 ms (20 to 22 before), and the other five 17 ms, which for the sheep heart is faster than before (27 to 28). Trimming the cached pictures or keeping them in ordinary memory did not make the frog faster, so neither was added. Opening the lab takes about 0.8 s, as before. Slow school laptops have not been tested.

Verification of "See it work", the workbench layout and the frog speed change: all 113 related unit files ran in a scratch copy with 3,335 of 3,365 tests passing. The 30 others: 27 smoke tests for tools that were not in the copy, one old failure ("one stable object identity", fails before this work too) and two skipped. The styles changed once more after that run; the unit files that check styles or cover the new parts were run again on the final file. In Chrome, 16 browser specs (117 tests) ran on the workbench. Failures that remain also occur in the version from before this work or come from the tests themselves: the touch-drag cut in `69-dissection-pointer-path` (the test never picked up the scalpel; corrected in the next round, below); the focus outline in `dissection-ux-cohesion`, which is read while it is still changing (it is right half a second later) and which the app shell sets to 2 px in forced colors; and the "1 of 27" structures in `dissection-mission-clarity`, where the pig has 28 (all 11 tests pass with 28). Six header tests that failed on text and button size before now meet the size rules. The whole page was checked at eleven combinations of size, mode and display setting, from 320 to 1366 px wide and with 200% text and high contrast: no accessibility rule violations and no sideways scrolling. Measured the same way on all three builds, before any click: the specimen starts at 1,028 px (original 1,798 px) on a 1366 px wide screen, of which the instrument tray takes 60 px, and at 1,480 px (original 2,511 px, last round 2,402 px) on a 390 px phone.

Checks for this round. Unit: all 114 dissection files, 3,380 tests, 3,349 passed, 2 skipped, 29 not passed: 27 smoke tests for tools that were not in the test copy, the old "one stable object identity" failure, and the page-wide axe scan, which ran out of its own three-minute limit on a busy laptop and passed alone with a longer one. Browser: the finger cut works on a phone and a tablet (3 of 3), label layout 5 of 5, layer navigation 9 of 9, layer review 19 of 20 (the replay of an older stroke fails 4 of 4 times on the original tool too). Four specs were updated: `69-dissection-pointer-path` never picked up the scalpel, `dissection-wcag-access` left out the white card the app draws in the dark theme, `dissection-technique-roadmap` read the focus ring before its animation ended, and `dissection-next-action-clarity` still described the card above the specimen instead of beside it. Not updated: `dissection-mission-clarity` expects 27 pig structures, but there were 28 before this work too; with 28 it passes 11 of 11. The forced-colors outline checks in `dissection-next-action-clarity` and `dissection-ux-cohesion` fail as they do on the original tool.

Checks after the change of layout and planning questions (2026-12-27): 3,399 unit tests in 115 files, 3,369 passed, 2 skipped, 28 failed. 27 of the failures are smoke tests for tools that were missing from the test copy; the other is the old "one stable object identity" test. 22 browser specs: 189 of 198 tests passed. The 9 failures are the same on the original tool: four in `dissection-overlay-layout`, four that measure the focus outline or the overflow with forced colors, and "replaying an older stroke". `dissection-control-shelves` and `dissection-monitor-handoff` still fail in most of their tests, as they do on the original tool, because they expect older button names and an older outline. Color contrast had no findings in the app's light, dark and contrast themes. The axe checks with high contrast, with Large text and on a phone found one thing, which is older: the check box `#diss-inquiry-understood` is 24 px. Not tried: a real tablet, a slow school computer, a screen reader.

Checks after the change of names, questions and fullscreen (2026-12-27): 3,414 unit tests in 116 files, 3,384 passed, 2 skipped, 28 failed. 27 of the failures are smoke tests for tools that were missing from the test copy; the other is the old "one stable object identity" test. The axe unit test needs 110 to 330 seconds on a busy laptop, before and after this change, so its limit of 180 seconds can run out; alone it passed. 33 browser specs: 266 of 287 tests passed. The 21 failures are older than this change: six in `dissection-mission-clarity` that expect 27 pig structures where there are 28, three in `dissection-overlay-layout`, two "living trace" tests in `dissection-footer` that look for the words MODEL TRACE, "specimen lighting leaves the surrounding tray unchanged", two that expect `aria-disabled` on a hidden part, five that measure the focus outline (some only on and off), one 5 px overflow with forced colors, and "replaying an older stroke". Names against each other and against the fixed panels: 0 overlaps in 468 views (seven specimens, all layers and views, on the page and in fullscreen). Color contrast had no findings in the app's light, dark and contrast themes, in fullscreen either. Not tried: a real tablet or phone, a slow school computer, a screen reader.
<!-- /dissection-surfaces-paths-2026-12-26 -->

<!-- dissection-frame-download-01a185f2 -->
## Original-image downloads in the saved-frame reader

- Download original image now saves the currently browsed frame without closing the larger reader. It reuses the validated PNG/JPEG/WebP download path and filenames, preserving the original image bytes.
- Polite feedback accurately reports a download request; refused requests can be retried. New-frame navigation and reopening clear temporary feedback. An undecodable saved image remains downloadable without deletion.
- Saved notes, captured observations, comparison reference and identification credit remain unchanged. Captured callbacks retire after frame/context changes, assessment entry, destructive confirmation or unmount.

Verification: all 192 cases in 13 suites, seven reader workflows (including four display/contrast profiles), and both browser journeys from an unchanged 179-file capture of the actual installed app pass. Both browsers reject intentionally corrupted script bytes through native SRI. A wrong-frame mutant and a broadened ownership-guard mutant fail as intended. Exact source/compiled preservation checks, all four runtime copies, three source pins, the coherent 17-resource write scope and 119 cache digests per build were verified at activation. A later current-build readback confirms both active compiled manifests still pin this Dissection version after peer updates.

Runtime: a7d56c59, 2,730,703 bytes. Final evidence: reports/dissection-frame-download-2026-11-01/VERIFICATION.json, SHA256 1ad81428c8e3cc2e8b88c628f33151424858b901fc0c06504686a894ceea5ea3. Initial ENOSPC failures and a second-package workspace-entry timeout are preserved; the failed package passed its bounded fresh-browser retry with the same assertions. These synthetic Chromium checks exclude Electron integration, authenticated services, service-worker upgrades and a complete anatomy/manual accessibility review. The work is local and unpublished.
<!-- /dissection-frame-download-01a185f2 -->

Updated: 2026-11-01

## Capture context inside the larger frame view

- The larger saved-frame reader now offers “Frame details and record at capture.” The open pane follows Previous/Next and shows the historical note, self-rated confidence, inspection status, and existing capture metadata for the displayed image. Later live edits remain separate; missing legacy records stay explicit.
- The native disclosure remains keyboard accessible when an image cannot display. It starts collapsed on reopening and stays open during frame browsing. Readable 16px text follows the selected theme and preserves multiline and bidirectional notes. Image bytes, comparison references, notes, progress, identification credit, and schema 21 remain unchanged.

Verification: 171 cases across 12 focused suites, six production browser workflows, and both actual compiled-app journeys passed. Coverage includes four display/contrast profiles, long RTL notes, legacy gaps, image errors, focus wrapping, and two real captures with different historical records. Four scoped axe checks found no violations. The wrong-record mutation fails its regression, and both compiled loaders reject corrupted script bytes. Exact reversal of all six source edits, three source-host inverses, compiled code/index/manifest/service-worker preservation, all four runtime copies, all 19 owned paths, and 101 cache digests per surface were verified. Final module: 6794b511, 2,728,982 bytes; mains: db8dd58a and 96478435. Evidence: reports/dissection-frame-context-2026-11-01/VERIFICATION.json, SHA256 ba55c003a477d7a154c16f9f026980d5bb1aa33b40954f9f9577671c0432b6f3. These local synthetic Chromium checks exclude Electron integration, authenticated services, service-worker upgrades, and a complete anatomy/accessibility review. Work remains uncommitted and unpublished.

## Browse saved frames within the reading view

- The larger frame view now offers Previous/Next controls and announces the frame position and captured layer/view. It starts from the chosen notebook frame, stays at the first/last boundary, and returns focus to the original opener after browsing elsewhere.
- Each new frame starts at fit-width with scroll reset. An undecodable image can be left through navigation without deleting it. Browsing keeps image bytes, the live comparison reference, notes, camera state, and progress unchanged; temporary navigation is not saved.
- Changed frame order, count, IDs, images, notebook/context, or destructive confirmation retires the view. Routine timer/note updates preserve the displayed frame and zoom. Single-frame notebooks retain the simpler controls; retained notebooks above capture capacity remain fully browsable.

Verification: 161 cases across eleven suites, five production browser workflows, and both actual compiled-app journeys passed. Coverage includes rapid queued navigation, zero-valued IDs, fit/error recovery, focus return, save/reload, four display/contrast profiles, and two real native captures with an unchanged comparison reference. A deliberately broken navigation callback fails its regression; both compiled loaders reject corrupted script bytes through SRI. Exact four-edit source reversal, source/compiled preservation checks, all four runtime copies, all 19 owned write resources, and 85 cache digests per compiled surface were verified. Four scoped axe checks found zero violations. Evidence: `reports/dissection-frame-browser-2026-11-01/VERIFICATION.json`. Local synthetic Chromium checks exclude Electron integration, authenticated services, service-worker updates, and full anatomy/accessibility review. Changes remain uncommitted and unpublished.

## Larger saved-frame reading view

- Evidence notebook frames now offer a larger native reading dialog with fit-width and 150%, 200%, and 300% display sizes. The original image stays unchanged. A focusable image area supports native keyboard scrolling; Escape and Close return focus to the frame button.
- Assessment entry, notebook collapse, frame replacement/removal, and specimen/layer/view/workspace changes close the view. Image errors and unavailable dialog support preserve the saved frame and its notebook download. Viewing controls are temporary and do not change notes or award observation/identification credit.
- Manual black-theme review found a white-on-white header that automated axe checks missed. The header now follows the contrast theme, and a computed text/background contrast assertion rejects the earlier styling.

Verification: 138 cases across ten suites, four production browser profiles (320px forced colors, 390px large text/high contrast, 1180px black contrast, and 1440px desktop), and both actual compiled-app journeys passed. Native workflows also retain capture-history, writing-view, starter Undo, autosave, and unchecked-identification safeguards. Deliberate constant-width and white-header regressions fail their checks; both compiled loaders reject corrupted script bytes through SRI. Exact source/compiled inverses, all four runtime copies, 19 required write resources, and 79 cache digests per compiled surface were verified. Evidence: `reports/dissection-frame-viewer-2026-11-01/VERIFICATION.json`. Local synthetic Chromium checks exclude Electron integration, authenticated services, service-worker updates, and full anatomy/accessibility review. Changes remain uncommitted and unpublished.

## Historical observation records in evidence frames

- New evidence captures retain the focused structure's note, self-rated confidence, and inspection status from capture time. Notebook and comparison disclosures show these values independently of later live edits, with preserved line breaks and automatic text direction. Capturing a draft does not grant inspection or identification credit.
- Text reports distinguish captured observations from current structure notes. Frames without recorded observations remain labeled “Not recorded”; legacy frames are not backfilled from live notes.
- Optional captured metadata is validated before stored work loads. Malformed records remain protected without overwriting saved bytes. Assessment modes hide captured notes and refuse new captures.

Verification: 117 tests across nine focused suites, two phone/desktop browser workflows, and two actual local compiled-app workflows passed. Both compiled loaders rejected deliberately corrupted script bytes; a separate live-note-backfill mutation failed the historical-note regression. Three source-host exact inverses, two compiled three-literal edit proofs, all four runtime copies, and 71 cache digests per compiled surface were verified. Scoped axe checks found zero violations. Evidence: `reports/dissection-captured-observations-2026-11-01/VERIFICATION.json`. These checks use synthetic local work and do not cover Electron integration, authenticated services, service-worker updates, or a full anatomy/accessibility review. Changes remain uncommitted and unpublished.

## Learning workflow and recovery follow-up

- Learning objectives now offer a direct action for the first missing inspection, note, confidence rating, or Guided identification check. Locked targets lead to layer preparation; navigation does not unlock anatomy or award observation credit. Actions pause during assessments and technique animations.
- Lab tools now offer a readable full-report preview, plain-text download, and manual text selection as alternatives to clipboard access. Reports include objective next steps and saved records awaiting inspection, distinguish reference functions from learner observations, and explicitly identify missing confidence or notes. Evidence images remain separate; text reports are not restorable session backups.
- Storage warning and protected-save states offer direct access to the current session report. Reference-bearing report exports are unavailable during assessments.
- Specimen hydration now uses a cancelable queue per mounted lab. Repeated renders coalesce pending loads, while resets, specimen switches, retries, newly restored state, and unmounts invalidate obsolete work. Reset marks the new specimen session loaded before subsequent notes are entered.
- Fullscreen focus follows actual native or CSS-fallback entry, including delayed browser rejection. Entry announcements wait for the visible transition, repeated pending requests are ignored, and lifecycle listeners are released on exit or unmount.

Behavioral coverage: `dissection_objective_handoff.test.js`, `dissection_report_export.test.js`, `dissection_load_lifecycle.test.js`, and `dissection_fullscreen_lifecycle.test.js`. Desktop and phone workflow coverage: `tests/e2e/dissection-learning-report.spec.ts`.

Verification for this follow-up: 346 focused regression cases verified across the integrated run and targeted reruns, plus two Chromium workflows at 390px and 1440px. The integrated run exposed two obsolete assertions, an assessment failure cascading from an earlier test's incomplete cleanup, and one keyboard-test timeout; the corrected assertions and affected tests passed on rerun. The unrestricted dissection sweep was stopped after resource-related timeouts, so this is not a full-suite certification. JavaScript syntax, scoped whitespace checks, and source/deployment-mirror byte parity passed.

## Observation review and interaction integrity

- Observation review now separates self-rated confidence, documentation, and checked identifications. Search-aware filters show structures that need a check or have a successful Guided/first-attempt assessment record. The list, larger reading view, and exported summary show the source of verification.
- Available unchecked observations can open a one-structure Guided check directly from the list or reading view. Navigation preserves notes, confidence, observation credit, and layer locks. Successful focused checks award identification credit without granting completion of a full Guided investigation.
- Assessment entry now clears teaching overlays, baseline comparison, replay state, and active gestures consistently for new assessments, missed-item review, and timed practicals. Pending reveals block entry, and restarting cannot reset an active practical.
- Saved annotation coordinates must be finite numbers within the model bounds, with complete previous-point pairs. Invalid records remain protected byte-for-byte. Defensive drawing skips malformed live marks and avoids drawing a connecting line across them; valid legacy marks remain supported.
- A late fullscreen rejection cannot activate CSS fullscreen after its stage is detached. Closing a dissection stage releases its own CSS lock without exiting another element's native fullscreen.

Focused coverage includes `dissection_observation_checks.test.js`, `dissection_annotation_integrity.test.js`, `dissection_assessment_entry.test.js`, and the expanded fullscreen lifecycle suite. `tests/e2e/dissection-observation-checks.spec.ts` covers desktop/phone review filters, accessible reading-view navigation, and evidence-preserving check handoffs.

Verification: 296/296 tests passed across 12 focused suites. All 10 observation-review Chromium workflows passed, including the new desktop/phone checks and scoped WCAG audits. The dissection deployment mirror and all three shared STEM runtime copies are byte-identical; scoped whitespace checks are clean.

## Guided follow-through and evidence repair

- Completing an observation's Guided check now focuses a result summary that separates checked identification from note/confidence completion. It offers the exact missing record action, the next available unchecked observation, and a return to the existing review search/filter. Locked observations remain locked, and finishing all inspected observations does not imply mastery of the whole specimen.
- Guided and keyboard feedback now preserves the actual outcome: first inspection, existing-record review, pending observation check, or verified identification. A generic inspection announcement no longer replaces the checkpoint instruction, and successful verification no longer leaves a stale “step has not advanced” message.
- Supported assessment review removes a missed item only after a correct response in that review session. Showing an answer keeps the item queued; unasked items remain for later batches, and first-attempt evidence is unchanged.
- Notebook identity repair preserves images and metadata while assigning stable distinct IDs to missing, duplicated, or DOM-colliding frame identities. Removing one frame removes one entry. Repair also preserves valid zero-valued IDs and the selected reference wherever the old reference identifies a frame unambiguously.

Focused coverage includes `dissection_observation_checks.test.js`, `dissection_review_resolution.test.js`, `dissection_evidence_identity.test.js`, and expanded keyboard tests. Desktop/phone browser checks exercise actual Guided completion, result focus, scoped accessibility, and return to the unchanged review filter.

Verification: 270/270 regression tests passed across 11 suites, plus all 10 desktop/phone observation-review browser workflows. Source/deployment-mirror byte parity, JavaScript syntax, and scoped whitespace checks passed.

## Recall continuity, notebook capacity, and fullscreen keys

- Flashcards can pause on a specific structure to find it in the specimen or review an existing evidence record. A visible resume control restores the same draft, self-ratings, card, answer visibility, and focused round. Recall drafts remain separate from observed evidence; navigation does not grant credit or unlock anatomy. Successful layer/specimen changes, confirmed reset, a new flashcard round, or explicit end clear the paused activity.
- Valid notebooks with more than six frames retain all existing frames during hydration, drawing, and autosave. Six remains the limit for new captures. Over-capacity guidance explains how many frames must be removed before capturing again; comparison and individual deletion continue to work, including the oldest selected frame. Explicit storage-quota fallback remains separate and visible.
- Plain Escape inside the active fullscreen stage exits fullscreen without also clearing selection or observation tools. Tab and Shift+Tab stay within visible enabled stage controls; modified shortcuts, editable controls, and unrelated labs retain their own behavior.

Focused coverage includes `dissection_flashcard_handoff.test.js`, expanded evidence-identity tests, and fullscreen lifecycle tests. The flashcard and fullscreen keyboard browser suites exercise both phone and desktop interactions.

Verification: 294/294 tests passed across 13 focused suites, plus all six desktop/phone flashcard and fullscreen browser scenarios. The dissection runtime and deployment mirror are byte-identical; JavaScript syntax and scoped whitespace checks passed.

## Technique restart review and repeat practice

- Starting a new technique attempt now checks whether the current work matches its saved baseline. Changed or legacy attempts open a review with save-and-restart, discard-and-restart, and cancel choices. Both normal save and save-and-restart explicitly identify replacement of the oldest attempt when the six-attempt archive is full. Unchanged saves do not add duplicate baselines. Cancel preserves the current work, and stale reviews cannot restart another layer, specimen, or changed attempt.
- Guided identifications and whole-investigation completion award XP only when first earned for the specimen's current progress. Repeated rounds remain available as practice, retain the original verification evidence, and explain why no additional XP was awarded. Duplicate submissions cannot advance a checkpoint or grant credit twice.
- Fullscreen exit stays outside the scrolling tool area. The controls retain their bounded scroll region on narrow and short screens, so the exit remains visible and usable after reaching the last tool.

Focused coverage includes `dissection_attempt_restart.test.js`, Guided credit regressions, and the existing fullscreen lifecycle tests. Browser workflows cover restart review at phone and desktop sizes, repeated Guided rounds, and fullscreen exit visibility on narrow, landscape, and large-text displays.

Verification: 283/283 tests passed across 15 focused suites. Nine Chromium workflows passed across the initial run and targeted reruns. The initial browser failures came from tests trying to use a collapsed technique panel, a directory hidden by the selected-record view, and a button's visible text instead of its accessible name; the corrected tests use the native panel and directory navigation. Restart reviews passed scoped WCAG checks at 390px and 1440px. Source/deployment-mirror byte parity, JavaScript syntax, and scoped whitespace checks passed.

## Assessment input and action boundaries

- Assessment responses now claim the displayed question or retry before state updates commit. Rapid wrong-then-correct inputs preserve the wrong first attempt, duplicate correct inputs grant credit once, and a deliberate supported retry remains available after feedback. Answer and Show answer share the same guard; question changes, assessment modes, and separate labs remain isolated.
- Clipboard results belong to the originating lab and copy request. Delayed results cannot replace newer action feedback after a specimen, layer, or learning-route change, and older requests cannot override newer copy outcomes. Routine timer updates still allow pending copies to complete normally.
- Undo waits until pending layer reveals, view transitions, and direct gestures finish, with an explanation beside the disabled control. Assessments also protect technique work. Stale Undo actions cannot alter a different specimen, layer, or newer attempt; practice on an already revealed layer still supports Undo.

Focused coverage includes `dissection_assessment_submission.test.js`, `dissection_clipboard_lifecycle.test.js`, and `dissection_undo_boundaries.test.js`. Browser workflows exercise rapid assessment inputs and supported retry, delayed clipboard outcomes, and Undo during a real layer reveal at phone and desktop sizes.

Verification: 261/261 tests passed across 17 focused suites, plus all five Chromium workflows across the initial run and a targeted clipboard rerun. The clipboard browser test initially used the visible button text instead of its accessible name; correcting the selector exercised the intended workflow successfully. JavaScript syntax, source/deployment-mirror byte parity, and scoped whitespace checks passed.

## Interrupted review and failed-reset recovery

- Correct supported-review responses now leave the missed-structure queue immediately, so leaving a batch or reloading the lab preserves completed review work. Each batch keeps a fixed set of up to five questions while the pending queue shrinks; unasked and answer-revealed items remain queued. First-attempt assessment evidence is unchanged.
- A failed specimen reset leaves active layer reveals and their timers intact. Timer and pending-save cleanup now follows successful deletion, so a refused reset neither stalls the current activity nor erases its work. Successful resets still prevent old callbacks from restoring deleted progress.
- Previous/Next structure navigation hands focus into the record when it reaches an end and disables its own button. Navigation between middle structures keeps the control focused for repeated keyboard use; Guided checks retain their checkpoint handoff.

Coverage includes `dissection_review_interruption.test.js`, `dissection_reset_failure.test.js`, recovery browser workflows, and terminal-structure keyboard navigation.

Verification: 206 distinct regression cases verified across the 203-case integrated run and targeted reruns. Two older focus fixtures lacked the captured review batch; after updating their setup, all 23 focus cases and three legacy review-summary regressions passed. All six browser workflows passed, including interrupted review at 390px/1440px, failed reset during a real reveal, both terminal navigation directions, and unchanged middle navigation. JavaScript syntax, source/deployment-mirror byte parity, and scoped whitespace checks passed.

## Completed-result consistency and protected navigation

- Completed assessments now save their supported-answer count alongside the completed score and total. Reports, certificates, and review summaries retain that count when a newer assessment starts or is abandoned. A known zero remains zero; older or invalid records without a trustworthy count say Not recorded.
- Specimen switching now checks saved bytes even when autosave has already finished. Same-page changes, deleted or incompatible records, and newly unavailable storage block departure before in-memory work is cleared. The existing report-export and protected-save recovery controls remain available.
- Layer selection and observation-edit handoffs wait for an active reveal to finish. Disabled actions explain the temporary restriction, and observation reading views remain open and readable. The legitimate reveal completes normally, then navigation becomes available again.

Coverage includes completed-result snapshot tests, specimen-switch conflict tests, observation reveal-navigation tests, and browser workflows for reports, recovery exports, and reveal-time navigation.

Verification: 163/163 tests passed across 16 focused suites. All six Chromium workflows passed across the initial run and targeted navigation rerun. Two navigation tests initially paused the test clock at an instant that had already elapsed; moving the pause slightly forward fixed the setup without changing application behavior. JavaScript syntax, source/deployment-mirror byte parity, and scoped whitespace checks passed.

## Notebook confirmation lifetime

- Canceled evidence removal and clear-all confirmations cannot later change the notebook. Reopening an action retires earlier callbacks, and an accepted action runs once.
- Confirmations belong to one lab, specimen, layer, reference selection, and notebook snapshot. Older actions cannot overwrite new frames or act after an assessment or context change. Success feedback updates with the actual notebook change.
- Normal confirmed removal retains reference fallback, focus recovery, notes, and other progress. The source and all three existing bundled copies are synchronized after checking destination hashes.

Evidence and direct-user work log: `reports/dissection-notebook-confirmation-2026-10-31/`. The two cancellation regressions failed on the original source before the fix. Focused unit cases cover cancellation, reopening, duplicate activation, stale contexts, independent labs, and persistence. Phone/desktop browser cases exercise keyboard cancellation and accepted actions with scoped accessibility checks.

Verification: 80 focused regression cases passed across seven suites and four selected legacy workflows. Both Chromium workflows passed at 390px/1440px, with zero violations in two scoped accessibility scans. Syntax, scoped whitespace checks, and exact parity of all four runtime copies passed. This was a direct user assignment under the newer handoff clarification; no Requiem reservation or acceptance is claimed.

## Separate annotation lines

- Annotation controls now include Start new line. The next point begins a separate stroke while all earlier marks remain; subsequent points continue that new stroke. Selecting the control again cancels the pending choice.
- Keyboard and pointer input share this behavior. Undo removes the last point without clearing earlier lines, and save/reload preserves disconnected geometry through the existing annotation format.
- The pending choice is session-only and clears when observation mode, view, layer, or specimen changes, or after a confirmed reset. It does not add observation or assessment credit.

Evidence and direct-user work log: `reports/dissection-annotation-lines-2026-10-31/`. Tests exercise independent strokes, cancel, Undo, geometry rendering, save/reload, and mode/view/layer transitions. Phone and desktop browser workflows cover both keyboard and pointer placement with scoped accessibility checks.

Verification: 89 focused regression cases passed (82 across seven suites, plus seven selected legacy annotation/ruler workflows). Both browser workflows passed at 390px/1440px with zero violations in two scoped accessibility scans. The initial new test assumed fixed undeformed anchor coordinates; the corrected check verifies the actual placed point and its connector. Syntax, scoped whitespace, and parity of all four runtime copies passed.

## Recover cleared observation marks

- Clear annotations and Clear observation marks now offer one session-only Undo clear marks action. It restores the exact drawing, including separate strokes, and moves keyboard focus back to the canvas.
- Recovery stays visible in Essentials after the empty drawing panel would otherwise disappear. New drawing, changed views/layers/specimens, a different loaded drawing, and confirmed resets retire the old recovery. Assessment controls cannot invoke it, and stale or duplicate actions cannot replace newer marks.
- Cleared and restored drawings save normally; the temporary recovery snapshot is excluded from stored progress. Notes, confidence, inspected structures, and assessment credit are unaffected.

Evidence and direct-user work log: `reports/dissection-clear-marks-undo-2026-10-31/`. Browser coverage exercises both clear controls with keyboard recovery at phone and desktop sizes, including a large-text/high-contrast phone and scoped accessibility checks.

Validation: 83/83 tests across eight suites and 2/2 Chromium workflows passed; both scoped axe audits reported zero violations. Runtime syntax, scoped diff checks and byte parity across all four dissection copies passed.

## Adjust a completed ruler end point

- Completed measurements now offer Adjust end point, including in Essentials and after returning to instruments. The start point stays fixed and the original measurement stays visible until a keyboard or pointer replacement is placed. Cancel end point change keeps the original pair.
- Starting adjustment focuses the canvas and explains the next action. Return to instruments, a new measurement, context changes, hydration and assessment entry retire the pending adjustment. Stale or duplicate controls cannot clear or change a newer measurement.
- This remains an approximate model distance. Annotation marks, notes, confidence, observation and assessment credit are unaffected; the temporary adjustment choice is excluded from saved progress.

Evidence and direct-user work log: `reports/dissection-ruler-endpoint-2026-10-31/`.

Validation: 102/102 tests across nine suites, two new Chromium workflows and all 14 existing point-workflow browser checks passed. The new phone/desktop workflows passed scoped axe audits. Syntax, scoped diff checks and four-copy byte parity passed.

## Review missing observation fields separately

- Review observations now offers Missing notes and Missing confidence alongside Finish records. Counts follow the current search, include only inspected structures, and distinguish missing confidence from a low self-rating or an unchecked identification.
- Each filter opens its own field directly from the list or larger reading view, including records missing both fields. Completing one field updates that backlog while keeping the other requirement visible. Locked layers remain readable and reveal transitions still block editing.
- Reading-view scope and exported observation summaries follow the selected filter. Filter navigation preserves notes, confidence, inspections and assessment credit; the filter remains temporary UI state.

Evidence and direct-user work log: `reports/dissection-record-filters-2026-10-31/`.

Validation: 108/108 tests across seven suites and 2/2 Chromium phone/desktop workflows passed, including scoped axe audits with zero violations. Runtime syntax, scoped whitespace and four-copy parity passed. The delivery blocker was subsequently resolved by the local activation below; the original report preserves its historical handoff evidence.

## Local main-app delivery restored

- The stale dissection integrity pin was reproduced through both actual compiled app entry points. After Weather and Nutrition released their loader scopes and Guided's current pass was confirmed read-only, this chat reserved the exact shared paths as direct-user work and updated only Dissection's asset record and dependent delivery/cache metadata.
- Three source-host changes and two compiled-shell updates have exact inverse proofs. Unrelated asset records, including Nutrition, remain unchanged. Original bundles/maps and nested outputs are preserved; no broad build or deployment was run.
- Both real app workflows now launch Dissection through native controls, inspect via keyboard, complete confidence and note fields, update both backlogs and autosave the synthetic record. Identification remains unchecked. Both browser SRI corruption controls reject altered bytes; the final intact runs pass. All four runtime copies retain the previously tested hash.

Activation evidence: `reports/dissection-delivery-2026-10-31/VERIFICATION.json`, exact scope/readback proofs under `host-pin/`, and actual app results under `compiled-smoke/`. Chromium used fresh local contexts with external network and service workers blocked; Electron bridge, authentication and native cache-upgrade behavior are outside browser smoke scope. Cache digests were validated independently for both surfaces.

## Larger evidence-note writing view

- Evidence notes offer Write in a larger view. The native dialog shows the same live note with automatic text direction, optional larger text, a scrollable writing area and a visible close control. Edits update the original field immediately and use the existing specimen autosave; closing keeps them.
- The dialog shows owner/specimen-scoped live save health, including storage failures and protected-record warnings. Text size and dialog state are temporary; note content retains the existing storage format. Notes do not verify identifications or change confidence/assessment credit.
- Plain Escape and Close writing view restore focus to the opener. Tab and Shift+Tab stay inside the dialog. Changing the structure/view/layer, starting an assessment or revealing a layer closes the view. Detached input cannot overwrite a newer note or another context; unrelated note edits are preserved.

Evidence: `reports/dissection-note-editor-2026-11-01/VERIFICATION.json`. Final validation passed 131 tests across eight suites, three Chromium writing-view profiles (320px short phone, large-text/high-contrast phone and desktop), and both actual compiled-app workflows using the new writing view. Scoped axe audits reported zero violations. A disposable stale-note mutation fails its regression; both browser SRI corruption controls reject altered script bytes. All four runtime copies match, exact delivery inverse checks pass and all62 cache digests per surface validate. Changes remain local and uncommitted.

## Evidence starters inside the writing view

- The larger evidence-note writing view offers the existing Observation, Location, Reasoning and Reference starters in a native disclosure. They insert at the caret, after any selected range, while preserving every existing character. Focus and the caret return to the insertion point so learners can finish the sentence themselves.
- Undo inserted starter restores the exact prior note for the most recent unchanged insertion. Typing, an independent note edit, closing or changing context retires that recovery. Text sizing does not consume it. These are writing aids; they do not check identification accuracy, assign confidence or award assessment credit.
- Starters and their recovery remain session UI state. Only the normal evidence-note text is saved. Failed or stale input cannot overwrite a newer note, and other structures' notes remain intact.

Evidence: `reports/dissection-writing-starters-2026-11-01/VERIFICATION.json`. Installed in all four runtime copies and both local desktop builds after serialized loader ownership. Final validation passed148 tests across9suites, two production phone/desktop workflows and both actual compiled-app insert/Undo/autosave/focus workflows. Scoped axe audits reported zero violations. A disposable suffix-loss mutant fails the text-preservation regression, both SRI corruption controls reject altered bytes, exact delivery inverses pass and all68 cache digests per surface validate. Changes remain local and uncommitted.

## Implemented

- Progress now loads and saves per specimen, including revealed layers, explored structures, assessment totals, active layer, annotations, investigation time, evidence notes, confidence ratings, and objectives.
- Debounced progress writes are keyed per specimen. A specimen switch flushes the departing record before loading the next one, reset cancels pending pre-reset writes so deleted progress cannot be recreated, and pending writes flush when the page is hidden or closed.
- A visible, polite save-health indicator reports saved, storage-limited, failed, and recovered states for the active specimen only. A conflict in an inactive specimen cannot replace the active specimen's status or recovery controls. If image-heavy evidence exceeds browser storage, the lab retries with the newest frame and then with text-only evidence so notes, procedure state, inquiry work, and assessment progress are retained whenever possible.
- Saved progress is now schema-gated and fail-closed. Future-version, malformed, empty-string, non-object, and unsafe nested records are preserved byte-for-byte instead of being replaced by defaults.
- Each writable specimen save tracks the exact bytes it loaded or last wrote. Before each write, the lab compares the stored bytes with that baseline; detected valid current-version changes, deletions, or creations from another tab pause local saving instead of knowingly overwriting the record. Storage events surface detected conflicts, and pagehide repeats the comparison as a missed-event fallback. This is best-effort conflict detection, not atomic concurrency control: `localStorage` has no compare-and-set operation, so another tab can still write between the final comparison and `setItem`, leaving near-simultaneous writes subject to last-writer-wins.
- Protected saves offer a nondestructive retry that keeps saving locked until the record is successfully reread and validated. A successful retry reloads the saved version; if storage becomes readable and no record exists, the lab keeps temporary-session work and resumes saving from it; a failed retry preserves that work in memory. Confirmed reset remains the explicit destructive alternative.
- Evidence capture no longer silently evicts the oldest frame when the six-frame notebook is full. Learners are directed to download or remove a frame first, and duplicate millisecond capture IDs are avoided.
- The evidence notebook now supports confirmed per-frame removal and confirmed clear-all cleanup. Reference selection is repaired after deletion, notes and non-image progress are preserved, focus returns to the notebook, and incomplete legacy frame metadata receives readable fallback labels.
- Delayed layer-reveal work is now owned and cancelable. Switching specimens, confirming reset, or unmounting the canvas clears pending reveal and transition timers so progress, XP, and visual state cannot leak into another specimen or reappear after reset.
- Technique comparison replay honors both the in-tool and operating-system reduced-motion preferences by showing a static full-path frame, and replay progress no longer produces dozens of live-region announcements.
- Timed-practical answers keep explanations hidden for both correct and incorrect responses, removing a correctness side channel and accurately describing when feedback is withheld.
- Timed practicals now use an absolute wall-clock deadline, resume accurately after canvas remounts or browser throttling, settle exactly once from the current assessment score, and end safely before Advanced-only controls are hidden by an Essentials workspace switch.
- The timed-practical control has a stable accessible name plus a non-live `timer` output, allowing screen-reader users to inspect the remaining duration without receiving an announcement every second.
- Learning objectives require observation, an evidence record, and verified understanding for every mapped structure. Invalid or ambiguous target mappings fail closed below demonstrated status; progress copy shows each denominator and names the structures still needing verification.
- Lab report, structure information, and completion-summary copy actions now report success only after the Clipboard API resolves; unavailable or rejected access produces visible, announced failure feedback.
- Specimen switching clears transient state before restoring that specimen's saved progress. Reset affects only the current specimen.
- Quiz order and distractors are deterministic within a session instead of changing during render. Questions alternate between function and diagram-location evidence.
- Learners can answer by accessible multiple choice or by selecting a structure on the canvas. Timed practical mode uses the live score and cleans up its timer.
- The canvas uses pointer events for mouse, touch, and pen; zoomed panning uses pointer capture. The redraw loop is throttled by the selected animation speed and records active investigation time.
- Sound effects have an explicit on/off preference. Print now invokes a clean print stylesheet. The misleading dorsal/ventral and nonfunctional print-mode controls were removed.
- Reports and completion summaries use the current specimen's actual revealed-layer, structure, quiz, time, evidence-note, and confidence data.
- The primary learning flow is framed as orient, predict, reveal, identify, record evidence, and compare. Virtual-practice safety and ethics limitations are stated.
- Selected structures provide an evidence-note field and a three-level confidence check.
- The advanced inquiry simulator now saves normalized hypotheses, explanations, and up to 20 logged approaches per specimen. Specimen changes and resets cannot leak inquiry work between specimens, and reports include the current model evidence.
- Inquiry sliders have explicit labels and value text, modeled outcomes use a polite live status, disclosures retain keyboard focus, and simulator actions meet the lab's minimum touch-target convention.
- Sheep-eye and sheep-heart copy was revised where human-specific measurements or anatomy had been presented as species-identical. Human clinical material is labeled separately from specimen anatomy.
- Primary route, evidence, scope, and mission strings now use translation keys with English fallbacks.

### Deep integrity follow-up

- Save queues, loaded-byte baselines, conflict state, and status messages are now owned by the rendered lab instance as well as the specimen key. Two same-specimen labs can initialize from identical bytes, but a stale instance cannot overwrite newer work from another lab; only the stale owner is protected, and its queued timers/access state are released on unmount.
- Persistence ownership now uses a stable object token created by the real plugin bridge. The host may recreate its deferred setter wrapper on every parent render without rotating the mounted lab's owner, multiplying pending queues, or falsely protecting its own latest work.
- Layer peel, layer reveal, technique demonstration, attempt replay, comparison replay, view-turn, and layer-browse timers now live in a registry on the originating canvas. Starting or unmounting a sibling lab cannot cancel another lab's work, and callbacks clear transient state only when their specimen and start token still match.
- Specimen changes require a complete departing snapshot. Transient write failures retain the pending snapshot for retry, storage-limited partial writes remain explicitly incomplete, and protected or unavailable saves prevent a silent specimen switch.
- Root-local keyboard and focus behavior no longer falls through to another lab. Skip links, return links, reset recovery, specimen navigation, fullscreen focus, and dynamic ID lookup stay within the originating root even when duplicate legacy IDs exist elsewhere in the document.
- Persisted learning checks, action metrics, points, tissue snapshots, and action-specific undo state are validated before use. Undo snapshots now serialize explicit defaults, restore only whitelisted fields, and preserve the earlier state when an action is repeated.
- Assessment review ignores retired target IDs, preserves items beyond a five-question batch, freezes practical targets, keeps first-attempt scoring honest, and withholds mastery completion when required objective evidence is missing.

## Verification

Focused Vitest coverage lives in:

- `tests/dissection_canvas_loop.test.js`
- `tests/dissection_lab_improvements.test.js`
- `tests/stem_widgets_smoke.test.js`

The source and deployment mirror are enforced as byte-identical by the focused regression suite:

- `stem_lab/stem_tool_dissection.js`
- `desktop/web-app/public/stem_lab/stem_tool_dissection.js`

Latest verification for this pass:

- `tests/dissection_lab_improvements.test.js`: 91 passed
- `tests/dissection_canvas_loop.test.js`: 3 passed
- `tests/microdissection_anatomy3d.test.js`: 70 passed
- `tests/stem_widgets_smoke.test.js`: 29 passed, 2 intentionally skipped
- Shared plugin-bridge hook-order suites: 11 passed
- Canonical module, desktop mirror, regression file, and shared smoke harness: JavaScript syntax clean
- Canonical and desktop dissection modules: byte-identical (SHA-256 `CDE3879C9DD0C239F71D7E5093A85733E52B0E4C550291164532885E1CFBA3E8`)
- Canonical plugin bridge and both desktop copies: byte-identical (SHA-256 `C0E251F0A79682D6AF78C87907B11A7D52E15C2DBCFA843B6630E58AD52111B2`)
- `git diff --check`: clean; existing line-ending conversion notices remain in unrelated files

## Focused comparative-anatomy correction

The fetal-pig, sheep-eye, and sheep-heart copy no longer describes another
species as a percentage match, anatomically identical, functionally identical,
or the closest equivalent to a human. Shared mammalian structures are stated
alongside concrete species differences, and the three specimen descriptions
are synchronized across the English source, all language-pack fallbacks, and
their deployment mirrors.

Sources used for this focused correction:

- U.S. Food and Drug Administration, [Xenotransplantation](https://www.fda.gov/vaccines-blood-biologics/xenotransplantation)
- Crick et al., [Anatomy of the pig heart: comparisons with normal human cardiac structure](https://pubmed.ncbi.nlm.nih.gov/9758141/)
- Nakakuki, [Bronchial tree, lobular division and blood vessels of the pig lung](https://pubmed.ncbi.nlm.nih.gov/7999892/)
- Shinozaki et al., [Topography of ganglion cells and photoreceptors in the sheep retina](https://pubmed.ncbi.nlm.nih.gov/20437529/)
- Hinton et al., [Profiling development of abdominal organs in the pig](https://pubmed.ncbi.nlm.nih.gov/36171243/)

This focused correction is not a substitute for the broader educator review
below.

## Remaining subject-matter review

The code now distinguishes specimen observations from human comparisons, but a qualified comparative-anatomy educator should still review every hard-coded structure description, landmark, numerical claim, and clinical correlation. That review should record sources and course-level suitability. It is intentionally not represented as complete by this engineering pass.

## Recommended follow-up

1. Run a short moderated usability session with keyboard-only, touch, and screen-reader users.
2. Have an anatomy educator sign off on specimen-specific content and add citations.
3. Feed the new `stem.dissection.*` keys through the normal translation extraction pipeline.
4. Consider a later module split separating specimen data, canvas rendering, persistence, and assessment logic; the current file remains large even though its high-risk state behavior is now covered.
5. If strict simultaneous multi-tab editing must be supported, migrate specimen records to transactional storage or add a cooperative locking protocol; the current `localStorage` compare-then-write guard cannot make the read/write pair atomic. Until then, avoid editing the same specimen in multiple tabs or windows at once.

# AlloFlow Packets: task board for helping agents (2026-11-13)

You are an AI coding agent (Claude, Codex or other) asked to help finish work on **AlloFlow Packets**: single-file HTML practice
files and short checks (Word Sounds, math, vocabulary) made by the `packets-*.html` pages in this repo. Owner: Aaron.
Repo: `C:\Users\cabba\OneDrive\Desktop\UDL-Tool-Updated`. Working notes and evidence live outside the repo in `C:\tmp\packets_build_1111\`.

Pick ONE task below, claim it (section 2), do it, verify it (section 5), and report (section 6).

## 1. Rules (Aaron's; non-negotiable)
- **Do not commit, push or deploy.** Aaron releases everything together. Uncommitted work in the tree is normal.
- **Many agents share this tree.** Read `CLAUDE.md` and `AGENTS.md` first. Never run `git checkout -- <path>`, `git restore`,
  `git reset --hard`, `git stash`, `git clean` or switch branches. Before overwriting a file you did not just write, diff it and
  keep everything that is only in the destination. Re-read a file right before each edit.
- **Do not start sub-agents of your own.** One heavy job at a time on this shared laptop (a Playwright run, a full test suite, a
  long generation): check node/chrome counts and free RAM first (PowerShell `Get-CimInstance Win32_Process` inside `Start-Job` +
  `Wait-Job -Timeout 20`); vitest with at most 2 workers, path first, `--testTimeout=90000`.
- **Wording on Packets pages and in files:** "check", never test/assessment/probe; "student", never "learner"; short plain
  sentences for busy teachers; the claim is "Runs without AI. No account." Never a bare "no AI": the recorded voices were made with AI
  voice tools (Kokoro, Gemini) and vocabulary meanings were checked with AI help, not by a person. No "FERPA compliant", "secure",
  "certified", "at grade level", norms or benchmarks.
- **Engine and pins:** the file engine `word_sounds_take_home_loader.js` embeds the adapters in `word_sounds_take_home/adapters/` and
  `check_adapters/`; after any adapter or engine edit run `node dev-tools/build_word_sounds_take_home.cjs` then `--check` (it writes 3
  desktop mirrors). Byte-pin tests (`tests/packet_check_mode.test.js` fixture, `tests/word_sounds_packet_pictures.test.js` sha/bytes)
  must be re-pinned WITH a dated note saying why. Do not edit `AlloFlowANTI.txt` unless the task says so.
- Decisions that are Aaron's: write them down with pros, cons and your recommendation; do not decide silently.

## 2. Claiming a task
Append a line to `C:\tmp\packets_build_1111\TASK_CLAIMS.txt`: `<task id> | <your name/session> | <start time> | claimed`.
Read the file first; if a task is claimed, pick another. When done: `... | done | <report path>`. If you stop early: `... | stopped | <notes path>`.

## 3. Being worked on RIGHT NOW (do not touch these files until they are marked done in TASK_CLAIMS.txt)
| Job | Files it owns | Notes / progress |
|---|---|---|
| R1 Re-voice the practice words (sentence method, 64 kbps), then `word_audio_kokoro_bank.json`, then a loudness pass on the Gemini "recorded" bank | `word_audio_shards/`, `word_audio_kokoro_bank.json`, the recorded bank files, `dev-tools/build_word_sounds_word_audio.cjs`, `dev-tools/repack_word_sounds_word_audio.cjs`, size texts on maker pages | `C:\tmp\packets_build_1111\audio2\FULL_RUN.txt`, `NOTES.txt` |
| R2 Same "word in a sentence, cut out" method in the APP's live Kokoro single-word voicing | `kokoro_tts_loader.js` (+ mirrors), app TTS call sites | `C:\tmp\packets_build_1111\app_tts\` |
| R3 Exhaustive audit: every question has exactly one correct answer present | `word_sounds_packet_builder.js`, `packet_*_builder.js`, adapters, the loader, byte pins, possibly `dev-tools/build_packets_vocab_bank.cjs` | `C:\tmp\packets_build_1111\answer_audit\RESULTS.txt` |

## 4. Open tasks (in Aaron's order of value)

### T1. Re-apply the held-out "makers" round  — START AFTER R3 is done (both touch the builders)
Goal: a round of maker-page work was stopped mid-way and held out of the last release. Re-apply it, finish it, ship-ready.
- Saved work: `C:\tmp\packets_build_1111\makers2\unshipped\` (13 files). Their state before that round: `makers2\backup\`.
  The diff between the two is that round's work. Status, what it did and the 23 test pins it left un-updated: `makers2\STATUS.txt`.
- Re-apply onto the CURRENT tree (other work has landed in some of these files since; merge by hand, never copy over blindly).
  Keep two edits made after the hold-out: `packets-check.html` says "about 0.7 MB" / "About 140 KB"; `packets-pictures.html` top
  link is "Make Word Sounds, math or vocabulary files" -> `packets.html`.
- Already done in that round (re-apply): Title / student code name / "Make one for each student" (.zip) / "Open a file I made" on
  the math check and math fact practice makers (`packets_reopen.js` readCheck / readMath); ready subtraction and division fact sets;
  clear check titles ("Missing Number, kindergarten, version A, untimed"); vocabulary step 2 behind one "Change" button on phones;
  paper copy says "Practice"; Word Sounds picker puts common words first.
- Not started (finish): Word Sounds asks for the stage first; "Include pictures" turns on when the teacher filters for words with
  pictures or most chosen words have one; one name everywhere ("AlloFlow Packets", tagline "Quick Practice & Checks"; the IT guide's
  "check a packet" -> "look inside a file"); fold the Word Sounds list of not-offered activities; "Medium matches Word Sounds" ->
  plain words; warn when a file will be over ~10 MB; vocabulary maker note that picture questions can't be answered with a screen
  reader. Engine side (the engine owner applies): `packets-open.html` title "Open a practice file or check"; `packets-open.js`
  `reopens: true` for math and check files.
- Done when: all 23 pins updated with dated notes, every maker looked at in Chromium at 375 px and 1280 px, `npm run check:packets-a11y` clean, packet tests green.

### T2. Science and social-studies vocabulary pass  — coordinate with R3 (it may touch the bank build)
Goal: the words teachers type most must be right. Known: "decomposer" is looked up as the verb "decompose" (the bank treats -er
nouns as verb forms); "consumer" has only the shopping meaning; "producer" leads with the business meaning; herbivore, carnivore,
omnivore, biome, symbiosis, chlorophyll are missing.
- Fix the -er rule in `dev-tools/build_packets_vocab_bank.cjs`; check a list of ~300 common K-8 science and social-studies unit words
  (school meaning first, fair wrong answers that match no meaning of the word, plain wording for young readers, US spelling).
- Tools and rules: `C:\tmp\packets_build_1111\vocab\curation_b5\progress.txt` (apply.cjs and helpers), `vocab\curation_tools\GUIDE.md`,
  `vocab\BANK_LAYOUT.md`, `data/packets_vocab_curation_en.json`, `tests/packets_vocab_bank.test.js`. Keep
  `data/vendor/vocab/README.md`'s "checked and corrected with AI assistance, not reviewed by a person" true (update the count).
  Identity words are "soft" (never a wrong answer), not "hard" (Aaron's decision). Bank stays under ~1.7 MB.
- Done when: `node dev-tools/build_packets_vocab_bank.cjs --check` passes, the vocab tests pass, and a list of words fixed/added is in `C:\tmp\packets_build_1111\vocab\science_pass\`.

### T3. "Quick Practice & Checks" in the main site menu  — any time, but best right before a release
Goal: the top menu of every site page links to `packets.html` as "Quick Practice & Checks". ~169 pages share the menu
(`<div class="nav-links" data-site-nav="primary">`), the mobile menu (`<!-- shared mobile nav:start -->`) and the no-JS menu.
`dev-tools/audit_promo_wave3.cjs` pins the exact primary links (`expectedPrimary`) and `dev-tools/build_tool_pages.cjs` writes the menu
for generated pages: update both, then every page. `tests/packets_site_pages.test.js` currently asserts the Packets link is in NO
navigation: update it with a dated note. Re-read each page right before writing (other sessions edit pages).
- Done when: `node dev-tools/audit_promo_wave3.cjs` passes and the packet site tests pass.

### T4. Teacher preview mode with edit toolbar  — AFTER T1 (Aaron likes it; design it first, short proposal to Aaron)
Goal: while previewing a file in the maker ("Try it"), each question shows a small teacher toolbar: Remove this question; Change the
wrong answers (swap / type your own); Change or turn off the picture; Fix the sound (record your own / flag for re-voicing); Next.
Changes go back to the maker (the "My words" device store in `packets_my_words.js` already keeps teachers' own words, sounds and
pictures) and are remembered. Touches the engine (a preview flag), every adapter's render, and the four makers.

### T5. Translation pass  — LAST (after T1-T4 stop adding words)
Every new on-screen key since 2026-11-11 into the 56 language packs (`lang/*.js` and `desktop/web-app/public/lang/*.js` must stay
identical: `node dev-tools/check_deploy_mirror.cjs --quiet`). Keys: `word_sounds.take_home_player_*` (registered in `ui_strings.js`
with English values), loader labels (tools_*, labels.open_here, hear_all*, done_practice, letter_tracing_*, two_tabs, continue_here,
saving_file, sound_failed, check_flag_two_tabs, check_flag_time_up_away, check_reason_time_up_away, check_flag_attempt_unknown,
check_review_no_code), `class_analytics.th_*` new keys (th_time_on_items_s/_m/_min, th_ck_why_time_up_away, th_ck_flag_two_tabs,
th_ck_flag_time_up_away, th_mf_*), `student_tools.magnifier*`; rename the two old labels "Play all the words" / "Hear all words" to
"Hear all"; add a short per-activity "8 of 10" end-screen label; fix the generic "include pictures" translations (Farsi, Dari,
Pashto, Urdu and others). Re-read each pack right before writing it.

### T6. Bring Packets strengths into the app's Word Sounds  — after T1
Letter Trace stroke guides with numbered start dots and the capital/lowercase choice (`STROKES` in
`word_sounds_take_home/adapters/letter_tracing.js`; the app's `LETTER_SVG_PATHS` only places a start dot); the vocabulary wrong-answer
checks (close meaning, length balance, a/an) in the app's quizzes; the Missing Letter rule in the player's fallback (no prepared
board); and the reverse: the app's one-tap answer cards (tap = hear + choose) for the files (ask Aaron first: it is a redesign).

### T7. Smaller backlog (any time, small, check the file owners in section 3 first)
From `C:\tmp\packets_build_1111\journey\FINDINGS.txt` (items 7-10), `results_review\FINDINGS.txt` (low items),
`robust\FINDINGS.txt` (low items), `polish_ws\FINDINGS.md` and `polish_mv\FINDINGS.md` (anything still listed as left).
Also: the six new `class_analytics.th_*` keys need registering in `ui_strings.js` (English values) — coordinate with T5.

### Packets classroom updates (2026-12-11)

- The home page asks for the goal, then the subject. Keep the full directory for direct links and browsers without scripting. The student file link stays on the first screen.
- The phonics, vocabulary, math practice, math check and read-along pages keep teaching notes folded. Phonics shows the current set before building. Math starts with the operation or skill. Read-along asks for the language before typing. Chromium checks covered 320, 375 and 1280 pixel widths, a seven-word build, saved math settings, check links and Arabic and Spanish text direction.
- Vocabulary review starts with a list of meanings. Missing definitions and conflicting answers open for editing. Other editors open on request. Question types, pictures and practice mode show their current settings on the final step. The 30-word starter took 2,775 vertical pixels in step 2 at 1280 px wide, down from 11,478. All 53 targeted tests passed. Chromium downloaded a sample check containing the edited meaning.
- Math practice shows an example from the chosen set and keeps answer timing and teaching options together. Math practice and checks group print and worksheet exports under **On paper**. The phonics language picker shows the current selection and keeps spoken directions and their review notice visible when closed. All 73 focused tests passed. Chromium checked desktop and phone layouts, downloaded HTML, Word and ZIP files, and verified Spanish and Arabic in a saved phonics file.
- The shared word-card presenter highlights the next action and keeps shortcuts folded. Preview shows question progress in the teacher menu. Word Sounds and vocabulary practice show successful words, with playback where a recording is available. Checks keep answers private.
- Read-along follows the teacher's language choice. English uses Kokoro. Arabic, Chinese, French, German, Portuguese, Spanish, Swahili and Vietnamese use Piper. Other choices keep microphone and text-only options. Voice downloads require a click.
- Local checks passed for the generated players, delivery copies, Packets site build, navigation, learner feedback, voice routing and presenter controls. Chromium loaded the verified Piper runtime and requested the Spanish voice configuration. Model downloads were blocked during testing. Audio quality was not assessed.

### Guided navigation and classroom use (2026-12-11)

- Follow a goal and subject from the home page. Use the links above the activity to revisit an earlier choice. The guide opens Maze in practice or check mode, Phonics in standard practice and literacy Quick Naming with letter sounds. Direct links and follow-up files keep their own settings.
- At the final step, **On a device** keeps the usual save and class options together. Open **More file options** for additional actions when available. **On paper** opens the print controls and available worksheets. The activity and current choices stay in place when switching.
- **Together** is selected automatically for makers opened through **Teach together**. Choose **Present activity** to open a new tab. The arrow at the top opens the teacher tools and exit control. Keep the maker tab open. The presentation is a preview and does not save student work.
- For a selected student or group, use **Use one shared file** before presenting. Return to **On a device** to restore the selection. The presentation checks for a student code on opening and on live file changes.
- Validation passed 323 tests across 21 suites and a 51-test rerun of four suites with expanded coverage. Chromium checked all three formats on 15 makers at 320 px, presentation entry, keyboard selection, Maze reload, Word export and sample follow-up ZIP contents. The standalone build passed and all nine changed browser files matched their three desktop copies.

### Class lists and returns (2026-12-11)

- In AlloFlow, open **Roster → Packets class list** and save a class or group. Larger classes have numbered sets of up to 40 students. The teacher's text file contains only code names, one per line. Keep it separate from the files sent to students.
- In Packets, one shared file remains the default. At the save step choose **On a device → Use a class or small group → Open class list**, or type code names. **Choose students** lets you select a smaller group. Use **Save this list** to keep the exact group for later. Unzip the student files and send each student only their own file.
- To make a shared copy after choosing a student or group, select **Use one shared file**. Restore the selection on the same save step or choose **Forget list**. Leaving the save step with Back clears the paused selection.
- In **Add up results**, choose the student files and one `Packets-class-list.txt` or `Packets-waiting.txt` together or in either order. Leave the list outside the ZIP. If you renamed your list, add results first and use **Who has turned it in? → Open class list**.
- Choose the activity and date range when needed. Count versions together only when they belong to the same assignment. Adding a new activity prompts a fresh choice after combining versions. A received result may be incomplete. Changed files are flagged and excluded from this count. **Save waiting list** makes a reusable text file for follow-up.
- Under **Who has turned it in? → Plan follow-up practice**, review students who missed an item or tried again on their latest counted result for each activity. Keep **One practice set** to choose up to 40 students yourself, or pick a suggested group when available.
- Suggestions use the **Try again** words or facts from each student's latest matching work. Shared items that distinguish groups come first. Each student appears once per subject. Students without a match can practice individually. Sets exceeding 40 split into balanced groups. When everyone fits the same set, the group menu stays out of the way.
- **Change students** moves a student to the current group. Clearing a box leaves the student outside all suggested groups. **Restore suggested groups** undoes group edits. The preview updates as the group changes. Selecting a different subject keeps the edits. Changing the activity, date range, results or class list starts a new plan.
- Open one group at a time. **Next group** takes you to another preview. An **opened** mark means a draft was opened, with no confirmation of saving or distribution. If you change students after opening a draft, reopen the affected groups. Earlier tabs keep their original lists. Download names include the set number.
- Phonics, vocabulary and math facts open in a new maker tab. Only practice settings, items and selected code names go into the temporary draft. The maker clears it on read. Nothing is sent to students. Vocabulary needs at least four words. Math starts with **Cover, copy, compare** so all previewed facts fit.
- The comparison list stays in the tab. It is left out of saved results, including when device storage is enabled. Reopen the teacher list to compare again. The workflow uses local files with no automatic class synchronization.
- Local validation passed 365 tests in 12 suites. Chromium exercised subgroup selection on 17 makers and the math download and returns workflow at desktop and phone widths. The two sample student files each contained only their own assigned code. The teacher module matched all three host manifests.
- Follow-up validation covered 258 tests in 11 suites. One batch test timed out, then all eight tests in that suite passed on rerun. Chromium verified reversible selection in the 15 makers with a shared-file option, checked the downloaded math files and exercised list-first, combined and conflicting imports.
- Practice from class returns passed 287 tests in 12 suites, including the standalone build, blocked tabs and a 41-student list. Chromium checked individual downloads and two-student ZIPs for all three makers using sample data. Each file contained only its assigned code. Both math files included all seven previewed facts.
- Differentiated practice passed 221 tests in 12 suites, plus a final rerun of the 98 results and site build tests. Chromium verified a 320 px layout, keyboard selection, changes to previously opened groups, a single-student download and six numbered ZIPs across three makers. All 18 files inside the ZIPs matched the preview and contained only their assigned code. All four browser files matched their three desktop copies.

### Make for my class (2026-12-11)

- In AlloFlow, open **Roster → Packets class list → Learning settings**. Set class defaults, then change just what a group or individual needs. **Save with learning settings** exports a teacher-only class file. The existing text list still works. Keep teacher files private.
- In Packets, choose **Make for my class** and open the teacher file, enter code names or try the sample. Each file holds up to 40 students. The page keeps the class in the current tab. Save settings to reuse changes.
- Choose **Add materials**. Keep individual focuses or choose one for today. Provide words, a passage or math facts as requested. An English passage can supply an editable word list. Review missing items and meanings. A language choice offers written help alongside English. It does not translate the lesson. Reading uses the full passage with a local device voice where available.
- **Save student files** works without a mailbox. Unzip the folder and share only each student's own file. The optional private-link pilot needs a trusted HTTPS site and full Class Mailbox v29 or later. The teacher shares each expiring link privately and saves a separate tracking file for reopening returns. Closing a link is available in the original tab. Anyone with the link can submit that student's work.
- Connected practice sends on completion, confirms receipt and retains manual retry and file fallback. Keep the page open if sending fails. Classroom returns refresh each minute while the tab is visible. The mailbox lists up to 300 recent submissions. Review the AlloFlow inbox when the list is incomplete. A follow-up opens a new tab and leaves the dashboard open.
- Local checks covered the classroom workflow, teacher handoff, classroom and mailbox tests, guide, site build and player. The four new accessibility states reported zero findings. Chromium exercised nine activities, three individual offline files, eight private links, two confirmed submissions, restored tracking, results export and follow-up. The local mailbox script used simulated Google services and fictional students. Live delivery, device compatibility at school and classroom load remain unverified.

### Teacher review of class practice (2026-12-12)

- Choose **Make for my class → Try a sample class → Review progress** for fictional examples. For a real class, open its teacher file and original CSV, JSON or ZIP results. Alternatively, start from **Class returns** and add prior results from the same class. Reconnecting with a tracking file requires the teacher class file to review settings. Keep each code name assigned to the same student.
- The latest matching practice per day counts for up to three days in the last 30. Suggestions need at least two days, three scored items per day and eight total. The first-try thresholds of at least 85% each day or at most 50% each day are provisional design choices. The teacher decides what to try. Older results without a level marker and summary bundles are for manual review. Results stay in the tab.
- Open **See practice results** for specific items and a separate follow-up. Choose a suggestion or **Adjust**, then **Review changes → Apply to this class**. Undo is available on the confirmation screen. Save the updated teacher file to retain settings. To bring changes back to AlloFlow, save the changes file and use **Roster → Packets class list → Learning settings → Review changes from Packets**. Only selected code names and before/after focus and difficulty travel in that file.
- Class practice has five degrees of challenge for finding, blending and segmenting sounds, four for rhyming, three for missing letters and vocabulary, and two for math recall. Syllable counting and passage reading stay fixed. Individual controls show what each option does. Class lessons sharing the same effective settings are prepared together.
- Local checks passed 81 tests in seven suites and six accessibility states with no findings. Chromium covered preview, one-word follow-up, manual adjustment, undo, ZIP duplicates, simulated mailbox handoff and two different days of offline CSV practice leading to a teacher-approved change in the next lesson. Used fictional students and simulated Google services. No live deployment.

### Follow-up and weekly review (2026-12-12)

- In **Review progress**, open **Weekly review** to jump to students who may need attention. It uses the last seven days of matching practice you opened and includes outstanding follow-ups. A group appears when at least two students retried the same item in the same activity. Choose members and edit the resulting draft in its own tab. Each student retains their personal settings.
- Open a student’s follow-up to see first tries before and since the last approved change. Results from a lesson begun before the decision cannot trigger the next recommendation. At a week without enough new work, check for missing results or use observations. Different tasks and supports can affect scores. **Keep current practice** closes the follow-up after confirmation. **Adjust → Explore related practice** offers teacher-selected alternatives. No activity changes until confirmed.
- **Save updated class** keeps the latest decision dates and practice settings. Earlier counts are opt-in. Open the saved class and new work together. With no saved counts, open the older results as well to compare. The separate AlloFlow changes file carries only changed settings. Student lessons and group drafts omit the review history. The sample demonstrates the comparison with GoldFinch and a shared item with RedPanda.
- Local verification passed 29 roster and decision tests, eight accessibility states, a Chromium workflow with fictional students, group drafts, CSV practice, saved files, a simulated mailbox and reopening a follow-up. The class-only site plan includes its five required sound banks. All eight browser deliverables match the three desktop copies. No deployment or live student records.

### Reopen the class and prepare the next lesson (2026-12-12)

- Choose **Open class file** and select a saved class together with local CSV, JSON or ZIP results. You can also select several tracking files from the same mailbox with that class. Check that codes still refer to the same students. Connection requires a separate teacher action. A single tracker can still be opened on its own.
- Class returns shows the latest receipt per lesson. Review progress considers all matching days, including repeat submissions, with the same duplication and eligibility checks as local results. Weekly review separates students without matching work from performance suggestions.
- After confirming settings, **Prepare practice** opens a separate editable draft for the students whose practice changed. It uses the teacher's materials when available. Otherwise, it reuses only words or facts shared by the students using that material. Review dates, scores and credentials stay out of the draft.
- Verified locally with 94 tests across seven suites and nine accessibility states without findings. Chromium covered opening multiple tracking files with a simulated mailbox, a two-day CSV review, mixed practice, an updated math lesson and preservation of individual supports. Seven browser files match all desktop copies. No live deployment or real student data.

### Lesson choices and trying a change (2026-12-12)

- **Add materials → Choose or adjust** starts with the full class. Select students by code name or usual practice. Individual lesson settings take priority over the lesson activity. **Reset today** restores the group and usual settings without clearing the materials.
- Packets checks the needed passage, English words and facts before preparing audio. Review shows the actual items and shared word meanings. Search narrows the review and its edit buttons. Sharing still includes the selected students. One file, ZIP and private links use that same selection.
- **Review progress → Review changes → Try for one lesson** opens a separate draft for the selected changes. The original class, selections and follow-ups stay in the review tab. Only **Apply to this class** updates future practice. Save the updated class file to keep it.
- Completed practice at a different identifiable activity or level appears separately. **Review these settings** fills in the editor for teacher review. These results never count toward a suggestion, group or comparison for the usual practice. Conflicting copies and unrecognized levels cannot fill in the editor.
- Local verification covered 102 class and build tests, 165 guide and runtime tests, and 15 accessibility states with zero findings. Chromium exercised two days of offline CSV work, a temporary trial, a teacher-approved change, one-student and group downloads and private links, and checking returns. All 11 browser files match the three desktop copies. Fictional students and simulated Google services only. No deployment.

### Class files, recordings and trial returns (2026-12-12)

- A new class list starts with one activity choice. Open **Class defaults** for level, item limit, language and reading supports. **Individual learning settings** shows eight code names at a time. Search all names or use **Next student**. **Review unsaved changes** shows affected follow-ups and can undo one student's settings or the class defaults.
- **Read a passage → Add a recording** opens Read-Along with just the passage and language. Use the microphone, English Kokoro or a supported Piper voice. **Use in class** brings matching audio back to the tab. Saved Read-Along HTML also works (12 MiB file, 6 MiB encoded audio). Check edited sentences. Private links store the selected clips with the lesson in the mailbox.
- **Save teacher copy** starts an assignment checklist for CSV, JSON or ZIP returns. Save new checkmarks as work arrives. The copy excludes scores and recordings. Above about 20 MB, **Save smaller ZIPs** uses the same numbering, IDs and checklist. Never send the class ZIP or teacher copy to a student.
- **Weekly review → Review individual lists** groups retries by student. A later first-try success retires an item. Targeted work contributes item evidence only. Review starts one student at a time when over four decisions are waiting.
- **Try for one lesson** keeps trial results separate from ordinary scores and suggestions. Compare items with the last regular lesson before the trial. **Keep current practice → Review decisions** can clear a trial without closing an earlier follow-up. Save the updated teacher file to remember the activity, level and last result date reviewed. Practice drafts and the AlloFlow changes export include students whose settings changed.
- Student reading directions stay separate from retry feedback. **Completed reading** shows the date of the latest verified return this week without scoring a passage. Word Practice only offers available meanings. Class opens without loading the English sound dictionaries.
- **Send feedback** opens a separate tab with a blank message under **Something else**. It omits the private lesson URL. Students see no feedback link during practice. If a lesson fails to open, the error screen offers the link for teachers.
- Local validation passed 816 tests across 44 suites. All 27 classroom accessibility states ran with zero findings. Chromium used fictional classes, synthetic WAV audio and an in-memory Class Mailbox. All 30 browser files matched their 90 desktop copies. Live delivery, microphone recording, voice quality and fluent review of new translations remain to be checked. No deployment.

### Private drafts, individual lists and progress evidence (2026-12-12)

- **Save lesson draft** keeps a private, unencrypted class snapshot, unfinished shared or individual materials and optional matching audio. Open the file by itself to edit again. **Use materials from a draft** previews selected shared materials with Undo. A failed audio decode offers a teacher-confirmed text recovery. See [teacher files](packets-file-formats.md#7-private-teacher-files-in-make-for-my-class-2026-12-12).
- **Choose or adjust** lets one student use a different list for today. Separate word and fact lists follow the code name across activity changes. For fewer than four vocabulary targets, extra words supply possible choices only. Review shows the actual alternatives. The saved roster stays unchanged.
- **See practice results** explains the daily first tries behind a suggestion and flags a repeated set only when the items match. **Try different words** or **Try different facts** opens regular practice at the current level. Teacher decisions stay in the original tab.
- **Show QR** on Class returns displays one private start link in the Class Mailbox pilot. Anyone who sees it can open the lesson. **I shared it** updates the handoff list. Receiving work still requires a matching result.
- Local verification passed 872 tests in 42 suites. All 32 class accessibility states ran with no findings. Chromium checked separate student ZIPs, six QR screen sizes, eight fictional links, two automatic returns and recovery with synthetic audio. The 36-page package passed using optional `PACKETS_TEST_MEDIA_FROM` with verified read-only Lab media due to limited disk space. Pictures matches the Results fallback menu. The 17 browser files match all 51 desktop copies. No deployment, real student data, live mailbox, device camera or live voice testing.

### One class lesson and late results (2026-12-12)

- **Weekly review** can include classmates with regular practice alongside individual retry lists. The option starts off. Check the code names, switch any retry back to shared materials or adjust the lesson before sharing. Tags in the review and separate return markers keep retries out of difficulty suggestions.
- **Add results** and the connected **Check for new returns** preserve unaffected choices, search and the current student. Changed evidence puts that choice on hold. Revisit it, skip for now or apply other choices first. A busy mailbox leaves the review intact. The dashboard keeps its existing one-minute checks. Review checks only on request.
- Vocabulary practice can use a single word. The bank supplies alternatives when available. Optional teacher suggestions stay out of target counts and other activities. The preview shows the answers actually included at each level.
- When a new tab or its storage is blocked, **Save lesson draft** offers a teacher file with optional matching sentence recordings. It keeps the trial or retry status. The review, results and private links stay behind.

- Assigned files and links show the student's code, one Start action and an explicit English choice when home-language help is available. Teacher previews use a non-roster label. Vocabulary hints use context when available. A confirmed mailbox receipt moves the spare download to the adult options.
- Checked the five-student synthetic example through desktop public, offline play and result download. Start fit all 20 file and simulated link layouts at 320 and 390 px. The mixed-lesson browser check passed. Across 21 targeted suites, 333 tests passed and two flagged the existing 10,860-byte voice engine against its 10,000-byte limit. The vocabulary HTML size checks passed. The new language text still needs fluent review. No live mailbox or student records were used.

### Deferred idea (2026-12-11) — optional screening for letter activities

Consider a teacher-controlled option to screen generated Word Scramble tile orders and Missing Letter distractors. Try a different order or letter first. Warn in teacher preview if a partial spelling could be distracting, while keeping legitimate words such as *analysis* and *assist* available. Check newly introduced strings even when the target already contains a flagged sequence (for example, changing the vowel in *passes*). Preserve the existing whole-word rules. No new filter is enabled or implemented.

### Not for agents (Aaron)
Real-phone test of `apomera.github.io/AlloFlow/packets-open.html` (sound on iPhone, saving, picking from Drive, two tabs, a timed check
with the phone asleep); the picture review sheet (`pictures\review.html`); the listening sheet (`pron\listening_sheet.html`);
choosing a custom domain (files print the open-page address forever); Reddit posts.

## 5. How to verify (before you report)
- `node --check` on every JS file you edited.
- `npx vitest run tests/packets_ tests/packet_check_mode.test.js tests/word_sounds_packet tests/word_sounds_take_home tests/packet_vocab tests/class_analytics_take_home --maxWorkers=2 --testTimeout=90000`
  (failures caused by a job in section 3 that is mid-way: say so, don't "fix" its files).
- `node dev-tools/build_word_sounds_take_home.cjs --check` if you touched adapters or the engine.
- `npm run check:packets-a11y` (heavy, run once) if you changed what students or teachers see.
- A real look in Chromium (Playwright is installed; `node_modules/playwright`) at 375 px and 1280 px for anything visual. Screenshots outside the repo.

## 6. Report
Write `C:\tmp\packets_build_1111\<task id>\REPORT.txt`: what you changed (files), what is left, test results, decisions for Aaron
(with pros, cons and a recommendation). Mark your line in TASK_CLAIMS.txt done. Do not commit.

## 7. Background, if you need it
- Full context and history: `C:\tmp\packets_build_1111\HANDOFF_2026-11-13.md`. File format: `C:\tmp\packets_build_1111\SPEC.md`.
- Live now: release `4626f606c7` (2026-11-13). Release how-to (for Aaron's coordinator only): the handoff's "Release how-to" section.

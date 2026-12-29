# Symbol Studio handoff for Gemini

27 December 2026 · Local AlloFlow staging · User requested a pause to conserve quota.

## Start here

Work in `C:/Users/cabba/OneDrive/Desktop/UDL-Tool-Updated/.tmp-steam-staging`, branch `staging`. The parent checkout is a different workspace. Read the user's AGENTS.md policy, CLAUDE.md and .agent/workflows/alloflow-scope.md. Multiple sessions share the uncommitted tree. Check current hashes, preserve unrelated diffs and coordinate real shared writes. No commit, Git staging, promotion or deployment was requested. Use fictional learners only. Do not use a real account, class or session.

The teacher walkthrough is [Symbol Studio in class](symbol-studio-classroom-guide.md). The user asked for the full usability review in priority order, then for a safe stop. Implementation is in the working tree. **Resume with validation.** Avoid replacing the working tree with an old snapshot.

## What changed, in order

1. **Learner separation and recovery.** Quick Board, Visual Pack and story names, language and settings follow the learner. Additive restore previews conflicts, covers access and personal templates, offers optional board versions, and reconnects imported sets, pins, routines and practice records when keeping both. New cloud writes check the owner and revision in a transaction. Review older copies before restoring. Full backups contain confidential readable data for all profiles. Cloud text copies omit media, packs, sets and routines.
2. **Faithful Quick Boards.** The shared player covers all eight modes in Present, offline HTML and Live AAC. Paper has a distinct layout. The reader contains focus and supports Escape, switch scanning and motor settings. Check Body Check’s ten levels and Transition’s single current step. Direct story and sequence readers also contain focus. Teacher planning prompts stay out of story titles.
3. **Evidence.** Word Garden separates suggested and available words, recorded communication selections, practice responses, teacher observations and manual goal trials. Check the date range and source in reports, exports and the editable home note. Preview should leave counts unchanged.
4. **Start Class.** Search and pin saved supports by learner, preview them, and set up communication access. Mobile has All tools. Quick Board modes appear before the optional builder. Stories offer blank writing, AI when available, three examples and the full template list.
5. **Practice and routines.** Pick 3–6 approved pictured words from a board page or other available sources. Review the exact wording, language and image. Match or listen, create independent story/sequence copies, or save a linked set. Save ordered routines, access communication mid-activity, pause, skip, resume locally and review a home activity. Saved places omit unsent messages and Body Check responses.

## Code and build boundaries

- `symbol_studio_module.js` is handwritten. Search for `prepareResourceRestore`, `studioCloudBody`, `connectStudioAccess`, `quickBoardModel`, `preparedStudioWords`, `studioProgress`, `supportIndex`, `lessonSignature`, `renderSupportLibrary`, `renderPracticeReview`, `openLesson` and `StudioReader`.
- `live_aac_source.jsx` and `_build_live_aac_module.js` generate `live_aac_module.js`. The builder reads the shared Quick Board player inside the Studio module. Rebuild Live AAC if that block changes. Inspect the builder's output paths before running it during other sessions’ work.
- The host adapter is beside `onSaveAACResource` in `AlloFlowANTI.txt`. The two module pins belong in `build.js` CONTENT_HASH_PINNED. All three host copies must agree with the approved public delivery manifest. Do not refresh all assets from mixed in-progress roots. Use `node dev-tools/mirror_deliverables.cjs <named files>` for scoped deliverables. Never copy the root marketing index into desktop.
- Canonical English lives in `i18n_src/en/core/_shared.json`. Generated outputs include `ui_strings.js` and its boot, core and studios splits. Locale changes are under `symbol_studio` and `live_aac` in Arabic and Latin American Spanish with `lang/manifest.json`. 573 new English labels, 686 additions per locale including existing gaps. Native-language review is pending.
- Tests live in `tests/symbol_studio_*.test.js`. In particular keep the new `symbol_studio_classroom_consistency.test.js`, backup resilience tests and updated golden snapshots. Several other Studio changes predate this pass.

## Verification at pause

Staging delivery `ebac6a2ad268` was verified against 805 public assets. At the handoff all three host copies matched `8cd5218248d1c7`, Studio `d4157348413c` and Live AAC `57a0e981bff4`. All 126 short pins passed. Canonical English matched the monolith and every generated split. The final filtered post-mirror run passed all eight selected suites, including the host adapter and mirror assertions. No broad test or compilation remains running in the Studio session.

The previous public pair was Studio 981ec962a077 and Live AAC 8cf9903cdcb0. The earlier desktop shell produced before this update does not exercise these changes. A later Visuals session may advance the host again.

- The broad pre-mirror run had 497 passes, seven deferred mirror checks and one obsolete generic print-title assertion. The test now expects the saved title and excludes the planning prompt. The follow-up run passed all 95 tests in classroom consistency, story library, printing, backup and golden suites. The old version first passed all 12 earlier snapshots. The new snapshots were reviewed and rechecked. Later reader CSS was checked in Chromium.
- Local isolated Chrome checks used fictional profiles, speech stubs and a simulated cloud adapter. They covered learner changes, preview versus recorded sessions, a multi-step routine, communication return, resume, practice, print preview, downloaded HTML, simulated Live AAC, keyboard and simulated switches. Last phone checks covered Spanish and Arabic and the reader controls through rotation. The narrow Arabic reader no longer wraps navigation into a hidden side column. Check a possible small overhang on the desktop Word Garden count badge when reviewing the whole app.
- No production cloud write, real student broadcast, physical switch, printer or human timing study. The 15-second pinned preview and 30-second practice setup are usability targets, and have not been measured with real educators.

## First steps if work resumes

1. Run one worker when memory allows. From the staging worktree use `node ../node_modules/vitest/vitest.mjs run tests/symbol_studio_ --maxWorkers=1 --no-file-parallelism --no-color` without a filter or snapshot update. Check the full post-mirror results, including the mirror checks. Then check `tests/connected_delivery_followup.test.js` and `tests/connected_delivery_host_delta.test.js` if relevant.
2. Reuse the next matching local production-mode /app/ build from Visuals if available. Verify the embedded hashes before pairing it with public. Open Educator Hub → Symbol Studio through the actual launcher. Use fresh browser storage and fictional profiles. Confirm Studio and Live AAC load without integrity errors. Test a two-page board containing a hidden word, a folder and three approved pictures. Pin a First–Then → board → practice routine, preview without evidence, then start, communicate, pause on a story or question, reload and resume. Verify the home activity and Word Garden evidence. Check 320×568 and 844×390, keyboard, large text, contrast and RTL.
3. For an authorized educator pilot, have a teacher or access partner try the physical input device, voice, printed pages and recovery on a second device. Check the word and picture matches, who owns each draft and how clearly the report explains each count.

Local reference folder on the original laptop is `C:/Users/cabba/.codex/visualizations/2026/12/27/01a2b59d-b87f-78d3-8bfc-baec9cdd3fb8`. It contains the earlier usability review, isolated screenshots and `studio-next` test logs and before-copies. Treat those as historical evidence. The code in staging is the working copy.

# AlloFlow educator tools — handoff to Gemini

**27 December 2026 · Local staging · Paused at the user's request to conserve quota**

## Start here

The five educator refinements are implemented. The last dashboard change passed its focused tests. **The remaining task is one end-to-end check of the new resource inventory in the compiled app.** Reuse a matching local build if available. No further feature expansion is requested at this handoff.

Work from the existing `.tmp-steam-staging` worktree inside `UDL-Tool-Updated`. Run `git branch --show-current` and `git status -sb` there before editing. At handoff, this was the shared `staging` branch at `5974e8e7be7c`, three commits behind the locally recorded origin/staging. All changes are uncommitted, with an empty Git index. Do not infer ownership from the full diff. Other sessions have substantial work in these same files. The changes are on this machine and will not appear in a fresh clone.

Read the current AGENTS.md, CLAUDE.md and .agent/workflows/alloflow-scope.md. Preserve the shared working tree and index. Do not pull, switch branches, reset, stage, commit, push, merge or deploy without explicit authorization. Keep live main, Firebase, the CDN and Canvas untouched. Use only synthetic learner records. No real accounts, student data, messages, API purchases or external sharing were used for these checks.

## Implemented scope

| Tool | Behavior to preserve | Primary files |
| --- | --- | --- |
| Communications Studio | Editable replies without AI, selectable facts, one-family preview and bilingual print, stale-copy protection, checks for changed quantities and units. Incoming text and staff observations stay out of the draft. Human translation review remains necessary. | `communications_studio_source.jsx`, `communications_studio_module.js`, `tests/communications_studio_drafting.test.js` |
| Assessment Center | Scheduled checks and separate team reviews, goal windows, support context, linking evidence and rescheduling. Preserve measured zero and distinguish missing evidence. | `student_analytics_module.js` |
| Dynamic Assessment | Separate independent attempts, teaching support, retries and a fresh transfer example. The teacher sheet can include answers and cues. The learner page omits them. | `dynamic_assessment_module.js` |
| Teacher Dashboard | Distinct learners versus attempts, exact question and answer versions, reversible groups, retry handoff, teacher decisions by response version, private and family export boundaries, keyboard and small-screen reviews. | `teacher_source.jsx`, `teacher_module.js`, `quiz_live_aggregators.js` |
| Lesson Directions | Choice rules, ordered activities, practice versus lesson order, paper paths, explanations and goals. A visit alone earns no game credit. Preserve project import, resume and learner isolation. | `view_directions_composer_source.jsx`, `view_directions_result_source.jsx`, `host_handlers_source.jsx`, `misc_handlers_source.jsx`, `tests/educator_choice_paths.test.js`, `tests/directions_objectives.test.js` |

No Symbol Search work was part of this request. Adjacent work on classroom activities, Writing Supports, Math, Symbol Studio and Live AAC belongs to other sessions.

## Most recent changes

- `TeacherReportPreview` keeps the focused iframe visible when tabbing, enlarging text or rotating. Leaving and returning preserves the inner reading position.
- The optional family topic stays visible when a keyboard reduces the layout or visual viewport. Preserve selected text, respect pinch zoom and clear unsent topics on learner changes. The shared coarse-pointer font rule lives in `app_styles_source.jsx`.
- `AllToolActivityPanel` counts resources in the imported history. An entirely unanswered file with one quiz and two glossaries previously claimed two tools were used. The panel now says **Resources in this file**, counts distinct resource types, and points teachers to learner responses for evidence. Preserve the original grade, completion, CSV headers, registry labels and third-party extensions. The 24 built-in display labels are localized in English, Latin American Spanish and Arabic. The wrapping heading fixes the observed Spanish overflow at 320 CSS pixels with doubled text.
- The new strings are under `teacher.grade_review` in `i18n_src/en/core/_shared.json`, `lang/spanish_latin_america.js` and `lang/arabic.js`. The transient `tools_used` key has been replaced by `file_inventory`, `resource_types`, `inventory_hint` and `resource_labels`. Do not reintroduce the earlier wording from screenshots or older tests.
- New regression coverage is in **`tests/teacher_report_frame_focus.test.js`**, an untracked file at handoff. Preserve it along with this document. It covers two frame sizes, two keyboard-resize modes, translated counts, unopened items, custom tools and stable registry labels.

## Verified state

The latest educator refresh had delivery `a34b18f435c2`, host `06eda3f7418ea52`, Teacher module `90d4c655251c`, source `6d28eb168d4d` and regression file `ae779f66b559` (SHA-256 prefixes). The delivery check verified 805 public assets, 125 short version references, seven mirrored files, identical host copies and 236,212 expected language keys. The active Studio and Live AAC public copies were preserved. Other sessions may legitimately advance the host, strings and delivery after this point. Never restore an older snapshot over their changes.

**131 tests passed across eight files** after the inventory change. The final isolated dashboard candidate passed unanswered-file checks in all three languages and 18 keyboard cases across 320, 390 and 844 pixel widths. The previous implementation failed the inventory regression. The new one passed.

The previous compiled build `6616b102a1c5` passed 17 browser scenarios in 19 contexts, including the mobile checks and six PDF exports across seven pages. Its inventory wording is obsolete. An earlier five-tool run recorded 2,522 tests, plus separate checks of 34 lesson-order/privacy cases and 26,800 decision combinations. These totals overlap. The latest inventory was not yet verified through a freshly compiled full app when the user requested the pause.

To repeat the focused suite from the staging worktree with this machine's installed dependencies, use one worker.

```powershell
node ../node_modules/vitest/vitest.mjs run --maxWorkers=1 --no-cache --configLoader=native tests/teacher_report_frame_focus.test.js tests/learning_review.test.js tests/teacher_dashboard_tabs_a11y.test.js tests/teacher_directions_evidence.test.js tests/teacher_reports_untrusted_student_html_2026_11_16.test.js tests/teacher_dashboard_csv_export.test.js tests/teacher_dashboard_quiz_followup.test.js tests/teacher_activity_evidence.test.js
```

## Finish the remaining check

1. Check whether the Visuals and Studio sessions have already produced a later matching local production-mode `/app/` build. Look for its `shell-result.json` and `shell-fixture/baseline.json`. Confirm the Teacher asset and localized keys before relying on it. Use the matching public files. Do not mix a previous shell with newer integrity-pinned modules.
2. Open the full teaching workspace. On a phone, go through **More → Tools → Educator Hub → Teacher Dashboard**. Import a synthetic submission with an empty answers object, one quiz and two glossaries. The local `educator-mobile-checks/untouched.cjs` fixture demonstrates the original failure. Its assertion expects the obsolete label, so update a private copy before using it as a passing test.
3. Expect two resource types, two glossaries and one quiz, a note about unopened resources, and no fabricated learner review. Verify translated labels in English, Spanish and Arabic. Compare the existing CSV headers. The corrected panel should fit without horizontal scrolling at 320 pixels with 200% text.
4. Import a separate synthetic response with one revision. Choose a teacher decision, select a word in the family topic, resize the viewport, type a replacement and preview the update. Check that the selected word was replaced and that learner IDs, raw answers and staff notes are absent. Return, change learners and confirm that the unsent topic clears.
5. If refreshing the evidence, replace the earlier mobile report’s “Tools used” screenshots and assertions. Check any print differences before reporting them. The tests use Chromium and simulated phone viewports, not physical phones or printers. No remote staging deployment was performed.

If a code fix is necessary, coordinate actual overlapping writes first. Keep the canonical sources, generated modules, public mirrors, loader pins and browser delivery manifest coherent. Use the project builder and `node dev-tools/mirror_deliverables.cjs <specific files>` for eligible deliverables. The root `index.html` is marketing content. Never copy it into desktop. The three app hosts are `AlloFlowANTI.txt`, `desktop/web-app/src/AlloFlowANTI.txt` and `desktop/web-app/src/App.jsx`. Scratch scripts with old digests or write modes are historical evidence. Do not rerun them blindly.

## Local evidence

On the same Windows account, look under `%USERPROFILE%/.codex/visualizations/2026/12/27/01a2b5da-cfbe-7521-82a5-94a2d8f48a08/`.

- `educator-inventory/` contains the final `release.json`, `labels-verified.json`, `focused-report.log`, `blank-*.log`, `phone-*.log`, `messages.json`, `ops.json` and isolated fixtures.
- `educator-mobile-checks/` contains the preceding compiled test fixtures, the unanswered-file reproduction and phone evidence. The old `full-phone.cjs` expects `tools_used`. Use the new key and assertions described above.
- `output/AlloFlow-Educator-Follow-Up.html` covers all five tools. `output/AlloFlow-Family-Learning-Update.pdf` is a synthetic family example. `output/AlloFlow-Teacher-Review-Verified.zip` covers the earlier report accessibility fix.

## Separate Portland, Maine feasibility discussion

The user asked about a district-controlled ReachMyTeach alternative across all features. No service was built or connected. The estimate assumes zero AlloFlow license fees under AGPLv3, with applicable source-sharing obligations. The FY27 board recommendation on page 84 allocated $35,000 for ReachMyTeach. The annual example used $7,700 of metered services and $2,000 of other bills, leaving $25,300 in potential recurring cash savings after full replacement if staffing stays flat. The actual contract, usage, features, transition expense and support workload are unverified. Do not present this as a guaranteed saving. The sourced brief is `output/PPS-Family-Communications.pdf`. The editable model is under `outputs/01a2b5da-cfbe-7521-82a5-94a2d8f48a08/PPS-Family-Communications.xlsx`. The data request is unsent. Do not contact the district or connect real systems without authorization.

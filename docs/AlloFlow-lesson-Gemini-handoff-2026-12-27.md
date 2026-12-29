# AlloFlow lesson experience · Gemini handoff

**Paused at the user's request on 27 December 2026, 20:20 UTC.** The five requested improvements are implemented on local staging. The combined build completed and the final browser run finished. No application edit, test or build is running for this task. No publication, commit, Git staging or index cleanup was performed. The user wants to conserve quota. Resume only when asked.

## Start with the current tree

The working directory is `C:\Users\cabba\OneDrive\Desktop\UDL-Tool-Updated\.tmp-steam-staging`. The parent checkout is a different working tree. The work is uncommitted and shared with other sessions. A fresh checkout of the commit alone will lack these changes. Read the current AGENTS.md, CLAUDE.md and .agent/workflows/alloflow-scope.md before making changes. See the [earlier reading and controls handoff](AlloFlow-visuals-Gemini-handoff-2026-12-27.md) for prior context. This note supersedes its build identifiers and outstanding tasks.

```powershell
Set-Location -LiteralPath 'C:\Users\cabba\OneDrive\Desktop\UDL-Tool-Updated\.tmp-steam-staging'
git branch --show-current
git rev-parse --short HEAD
git status --short -- AlloFlowANTI.txt app_styles_source.jsx lesson_navigation_helpers.js lesson_study_helpers.js view_sentence_frames_source.jsx teacher_source.jsx
Get-FileHash -LiteralPath AlloFlowANTI.txt,desktop/web-app/src/App.jsx,desktop/web-app/src/AlloFlowANTI.txt
```

At inspection, branch `staging` had HEAD `5974e8e7be`. The three host SHA-256 values started with `92085bc118268e`. Delivery `ebac6a2ad268` and build `91736808520b8abe7898` used `static/js/main.9c001ff9.js`. The last change was host-only, coalescing repeated tips. Delivery IDs alone cannot distinguish it. All 805 public assets, 126 short loader references and 25 lesson-related file pairs matched. All 229 checked interface labels matched the English, Arabic and Latin American Spanish copies. These identifiers describe a tested snapshot. If they have moved, examine the newer work and retain it.

## What changed and where

| Area | Behavior and primary sources |
| --- | --- |
| Writing and controls | `view_sentence_frames_source.jsx`, `view_fab_stack_source.jsx`, `app_styles_source.jsx` and `AlloFlowANTI.txt`. Full-width prompts, My draft, listening and dictation, inline errors, Student tools and unobstructed Start Activity. Help stays in Concept Sort and Sequence Builder. Escape restores focus. Identical passive reminders collapse during rapid switches. Paused notices, actions, warnings and errors remain available. |
| Practice feedback | `view_quiz_source.jsx` keeps the choice, clue, Listen, Try again and diagram link together. Preserve delayed, locked, graded, timed, live and withheld-answer safeguards. |
| Lesson images | `visual_panel_source.jsx`, `view_image_source.jsx` and `lesson_study_helpers.js`. Annotation tools collapse on learner entry. Diagram points have text alternatives. Resolve stable IDs only within learner-visible resources. A replaced image or ambiguous target must not suggest a stale link. |
| Navigation | `lesson_navigation_helpers.js`, `lesson_navigation_source.jsx`, `resource_clarity_footer_source.jsx`, Directions composer/result, Lesson Map and `host_handlers_source.jsx`. Continue follows the teacher's editable order. Goal practice and exploration are separate. Return restores the question, point or reading sentence. Preserve choice groups, the first-open Directions behavior and original versus adapted sentence markers. |
| Evidence | `student_interaction_source.jsx`, `host_handlers_source.jsx`, `utils_pure_source.jsx`, `teacher_source.jsx` and host. A started prompt is distinct from learner readiness, submission and teacher judgment. Edits invalidate stale readiness and review. A saved local file does not establish delivery. Teacher review connects attempts, learner-reported help, a revision, writing and an optional unscored application. Opening a support earns no credit. The family preview is opt-in, leaves out imported names, answers and staff notes, and sends nothing automatically. |

Preserve the `_build_first_wave_view_modules.js` includes for lesson helpers and the concurrent resource adjustment helpers. The latest shared build also includes the educator team's review labels and Studio/Live AAC work. The Math and Packets teams were preparing further isolated updates. Check with active writers before any shared refresh, particularly host handlers, Teacher, generated strings, public assets and loader pins. Use the project builders and `node dev-tools/mirror_deliverables.cjs <files...>` for reviewed browser assets. Never copy root index.html into desktop. Avoid blanket regeneration, reverting unrelated work or publishing without authorization.

## Reproduce the main path

1. In a local app build open the bundled Grade 7 Photosynthesis lesson and enter Student View. Data lives in `allopacks/current/photosynthesis_grade7.allopack.json`. The authored guide has 11 steps. Explore resources exposes the larger collection.
2. On **Inputs and living leaves**, select **Air**, then **Check**. Choose **Minerals and soil the roots ate**, listen to the clue, revisit the diagram and try again with carbon dioxide. The six picture resources contain 12 panels. Eight diagrams have 22 authored points. Of those, 18 link to a check and 20 to writing. Other lessons need their own point metadata.
3. Use **My thinking** to record what helped, a revised explanation and the optional new situation. In **Explain It Like a Scientist**, start a response, mark it ready, then edit it. Confirm that readiness clears. Mark it ready again and download a synthetic submission.
4. Import the file in the teacher dashboard. Inspect **Learning review** and make a judgment. Preview the family update, edit its topic and verify that the second preview replaces the old topic. No real learner data or external mailbox is needed.

## Evidence and limits

At 390px, the first writing prompt improved from 35px and 42 lines to 345px and two lines. Its field moved from y=1740 to y=313. With an audio failure, all nine test points on Start Activity were reachable at both 320px and 390px. The quick switch from Writing through Quiz to Concept Sort showed a single teacher reminder.

The final production-mode build passed 14 offline Chromium scenarios across 171 captured states in English, Arabic and Latin American Spanish. No page errors, missing assets or failed modules were recorded. The four regression groups included seven browser suites with 48 passing checks. Seven concurrent Math tests initially failed against older public Math files. All 44 Math feedback tests passed against the Math agent's matching private candidate. That result does not certify a later shared Math release. The final reminder and guide check passed 20 tests. Earlier, 600 checks across 101 bundled lessons passed using a private copy with missing sparse picture manifests read from the same HEAD.

A small repeatable check from the staging directory on this laptop is below. Run one worker or browser at a time and check machine capacity first.

```powershell
$vitest = Join-Path (Split-Path (node -p "require.resolve('vitest/package.json')")) 'vitest.mjs'
node $vitest run --maxWorkers=1 --no-file-parallelism tests/lesson_activity_notices.test.js tests/writing_review.test.js tests/lesson_study_links.test.js tests/lesson_picture_study.test.js tests/lesson_navigation.test.js tests/learning_review.test.js
```

Local QA records are under `C:\Users\cabba\.codex\visualizations\2026\12\26\01a2afee-8183-7061-a04a-4a054eeaf2a9\sequence`. Look for `notes.md`, `verified-ebac6a2ad268.json`, `run-*.json`, and `learning-ebac6a/shell-result.json`. The frozen app shell in `learning-ebac6a/staging-web` needs matching public assets and its sibling `shell-fixture/baseline.json`. These local QA files may be unavailable on another machine. Use current project build instructions there. Private sync scripts are tied to old inputs and must not be replayed.

## Next checks if the user resumes

- The quota stop comes before a redundant full replay of both games at 200% type, original-reading return, the complete 11-step route and editing a guide versus creating a copy on the last combined shell. Earlier snapshots and targeted tests covered these. Prioritize these if recent edits overlap. On this machine the private read-only browser harness takes commands such as `node <sequence>/observe.cjs cra journey English steps 320 640` from staging. Confirm `sequence/shell.txt` points at the desired snapshot first.
- Validate on physical phones with an actual on-screen keyboard and screen reader. Browser checks used touch emulation, viewport resizing and simulated audio failures. Native-language review and live mailbox delivery remain unverified. Keep English lesson content distinct from localized controls.
- Recheck the Math suite after that team integrates its pending candidate. Coordinate with any active Packets writer before touching shared delivery. No need to redo the five implementation phases or to promote staging.

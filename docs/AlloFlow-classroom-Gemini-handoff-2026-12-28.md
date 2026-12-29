# AlloFlow classroom reliability — Gemini handoff

**28 December 2026 · Snapshot at 07:08 UTC, with a language rebuild note at 07:10 UTC · Local staging only**

## Start here

Continue the approved implementation in the existing AlloFlow checkout. The user chose to transfer the work to Gemini because of quota. No additional planning interview is needed. Preserve all local work, including other contributors’ changes. Read `docs/alloflow-classroom-reliability-plan.md` for acceptance criteria. The most useful first step is to reconcile the Reading handoff and the editor files changed after the first mirror. Then complete private class review and offline teaching.

**The app is partway through an eight-phase plan.** The first local integration passed a series of focused checks. Cross-lesson matching, decisions and the portable teacher kit are unfinished. No commit, push, deployment, live classroom trial or access to real student records took place in this session.

### Locate the right work

- On the original computer, start in `%USERPROFILE%\OneDrive\Desktop\UDL-Tool-Updated\.tmp-steam-staging`. The surrounding repository was on `main`. The nested worktree is on `staging`. All paths below are relative to that worktree.
- Read `AGENTS.md`, `CLAUDE.md` and `.agent/workflows/alloflow-scope.md`. Check `git branch --show-current` and targeted `git diff -- <paths>` before editing. A fresh clone will lack the uncommitted changes. If you only have this document, request the current staging files before attempting edits.
- Keep the shared Git index intact. Do not checkout, stage, commit, reset, clean, push, merge, publish, delete prior test copies or touch live services. Use fictional test data. Coordinate only actual overlapping files with active contributors.
- Disk space fluctuated around 500–600 MiB near handoff. Check free space first. Keep tests small and single worker. The estimated full teaching kit alone is about 720 MiB. Avoid a full package build on this disk.
- The companion ZIP contains the plan, the 86-file integration list and hashes, the teacher draft inventory, two pending Reading patches, an unrun test draft, a text-only class-review prototype and copies of the unfinished kit sources. It is a supplement to the existing worktree. Never apply its contents wholesale over newer files.

## User decisions to preserve

1. Support editable teacher drafts in every Packet editor, with optional media. A partial save must say what is missing. A rejected save must keep both live edits and the last usable copy.
2. Give students private-folder saving plus optional password protection, with an offline recovery code they can choose to entrust to a teacher. Keep incomplete work separate from finished returns. Cover ordinary practice, classroom stations and Guided Reading. Keep existing connected assignment and timed assessment rules.
3. Show a five-shortcut guide to new teachers and remember visibility separately from Lesson Map position. Start the map near the resource title. Allow a click, keyboard action or drag to a side tab, mirrored in RTL. The seven numbered controls belong to Sequence Builder. Use regular upright tinted explanations and retain original bold or italic emphasis.
4. Start reading and math together. Confirm a learner once per class and automatically link only reliable matches. Teachers make conclusions about progress or changes in instruction. Preserve access tools.
5. Provide the full teacher routine on Windows, Mac, Chromebook, iPad and Android tablets. Students should also be able to use phones. Allow one connected setup on tablets. Computers should work from an extracted folder in a fresh profile. Keep private teacher files separate from the reusable kit.

## What is working and what is pending

| Phase | Current state | Next verification or implementation |
| --- | --- | --- |
| 1. Recovery | Crash cleanup targets replaceable caches. The storage report labels partial scans. Workspace recovery identifies missing media or Builder work. Results preserve earlier copies and have retry, download verification and lock-session handling. Teacher drafts are in 43 editor sources. | Finish the remaining editor integration, media and recovery checks below. |
| 2. Student resume | The four activity paths for writing, organizers, grammar and morphology are implemented in offline practice and stations. The launcher and verifier have been updated. Guided Reading passed a private preview. | Check the shared Reading builder and test handoff before applying patches. |
| 3. Full hand-in | Full writing, including a literal spaced vertical bar, is preserved in tested CSV and JSON paths. A shortened QR return is labeled and a verified full return can replace it without double-counting. Conflicting writing can be compared. | Verify end to end through the actual distributed player and the dashboard. Preserve both conflicting copies across file saves. |
| 4. Navigation and reading | Map, guide, reader styling, English splits and Spanish and Arabic catalogs are integrated locally. | Check the final compiled app and post-mirror parity, including a keyboard fix in progress elsewhere. |
| 5. Learner matching | Design and an unfinished text prototype only. There is no active `packets_learning_review.js`. | Build and test the private record reader before exposing any writer. |
| 6. Evidence and next steps | Existing subject tools remain. A new follow-up transfer API exists only in the root source and is untested. | Wire review, subject evidence, teacher choices and safe editor transfers. |
| 7. Offline kit | A partial builder and seven kit files exist. Only the dependency inventory has been scanned. | Finish the controller, smaller audio option, packaging, site integration and offline tests. |
| 8. Readiness | Focused automated checks and responsive browser fixtures passed. | Record integrated, physical-device, assistive-technology and educator checks separately. No classroom release recommendation yet. |

## Resume in this order

### 1. Reconcile work in flight

**Reading.** Another contributor has the narrow Continue change in a private preview and planned to bring it into the shared sources. At the last check, `packet_pathway_builder.js` did not contain `guidedPause` and `packets-reading-plan.html` did not load `packets_teacher_drafts.js`. Recheck both. Inspect `.tmp-student-pause-pathway.patch` and `.tmp-student-pause-pathway-tests.patch`. They use apply_patch format relative to staging. Apply only missing hunks. Check `tests/packets_private_pause.test.js` and `tests/packets_reading_evidence_v2.test.js`. The preview’s normalized player hash started with `9bc32eb22fd5c794`. Keep older recognized players working and verify the final generated program and its content policy. The student opener and its worker both use `alloflow-packets-open-shell-v6`.

The hyphenated planner, reading kit and `dev-tools/build_packets_site.cjs` had active changes elsewhere. Confirm the teacher helper loads before `packets-reading-plan.js` and is included under the reading kit’s `program/` directory. The separate underscore file `packets_reading_plan.js` contains the Your turn logic. Preserve existing reading recommendations, recorded help, zero WCPM, ungraded CER and the 1,400-character comprehension response.

**Teacher drafts.** Read `docs/packets-teacher-drafts.md`. The first mirror covered 38 editors. Recheck `packets_teacher_drafts.js` for its newer `local: false` option and the HTML and JS pairs for `packets-cat`, `packets-sound-check`, `packets-literacy-cbm`, `packets-math-routines` and `packets-story-trail`. Compare `.tmp-teacher-draft-tests-unrun.txt` against `tests/packets_teacher_drafts.test.js` before merging. A known gap in `packets-class.js` is retaining missing recording positions when a partial draft is saved a second time. Check `sharedDraft` and `renderClass` around `resetSession()`. Repeat across adapters. Exclude rosters, access codes, individual links and raw Grammar analysis samples. Use `active.prepareReady()` for media and `active.open(text, true)` for confirmed replacement.

**Results.** Main files are `packets-results.js`, its HTML and CSS, `packets_results_reader.js`, `packets_qr_crypto.js`, `packets-qr.js`, `word_sounds_take_home_loader.js` and `student_analytics_module.js`. The student limit is 2 MiB and the new teacher limit is 16 MiB, including the locked envelope. Test just below, at and above the limits. Verify a second teacher must authenticate after Start over or exit. A separate browser copy can remain unprotected and must be disclosed. Add explicit resume guidance when the teacher opens a pause file. Recheck 80, 81, 260, 261 and 1,400 characters, a newline, quotes, Unicode, literal ` | ` and both QR import orders across a restart.

### 2. Finish the private class record

The ZIP’s `drafts/packets_learning_review.WIP.js.txt` is design work. It passed a syntax parse only. A copy is in the staging worktree as `.tmp-classroom-review-wip.js.txt`. It contains preliminary class, learner, assignment, linkage, duplicate, evidence and recommendation functions. It lacks a complete validated file reader, merge view, UI, vault integration and tests. Reuse selectively. No new teacher file format was shipped.

- Use `packets_class_returns.js` and `packets_class.js` as the existing assignment model. Match an exact code, unique assignment reference, revision and available integrity checks to one confirmed class learner. Reused labels, changed returns, uncertain versions and missing identifiers require review. Undo must prevent immediate automatic relinking. Preserve the earlier owner’s history when a code changes hands.
- Keep private history separate from the legacy reader’s normalized label groups, which merge case, spaces and punctuation. Keep the original results, approvals, observations, revisions, unresolved conflicts and plans in a distinct versioned teacher record. Validate all nested sizes and references before replacing open work. Reuse `packets_rti_vault.js` for optional protection. Never silently downgrade a locked record. Keep old teacher files readable and learner files free of peer information.
- Compare divergent copies by class, revision, new returns and changed decisions. Keep both originals and require an explicit resolution. Save a new copy. A newer timestamp is insufficient.
- Test two classes with the same code, reassignment, a duplicate, a later correction, an undone link, a locked reopen on another device, and two offline copies edited differently.

### 3. Wire evidence and follow-up

Start in Add up results and in the matching reading plan’s Returns view. Use `packets_reading_plan.js` and `packets_math_instruction.js` as references. Keep first responses, retries, later retention and new-task transfer distinct. Separate displayed help, requested clues and access tools. Leave writing for teacher review. A group math record cannot prove an individual’s earlier answer. Distinguish an unconfirmed suggestion from a teacher decision in saved files and exports. Review the existing “Ready to fade” wording and keep score changes from automatically reducing support.

Check a reading change from 7/10 to 9/10 on familiar material, then an unfamiliar passage. For math compare a prompted correction to 8 + 5, an independent next-day retry and an unfamiliar 8 + 4. Save one pending suggestion and a revised teacher decision. Verify both after reopening.

`packets_handoff.js` now exposes `AlloPacketHandoff.followup` in root only. Inspect `supports`, `encode`, `decode`, `save`, `open`, `offer` and `mount` before use. Wire `packets_followup.js` and Results cards, including direct launch paths. Handle blocked tabs and blocked storage with **Save follow-up draft** and **Open draft**. Wire `#open-followup` and `#import-followup` in Comprehension, Math Practice, Make and Vocabulary. Isolate existing drafts from automatic recall and writes. Require the teacher to choose and confirm an unfamiliar passage before replacing anything. Transfer only selected materials and settings.

### 4. Complete the teaching kit and release checks

Inspect `dev-tools/build_packets_teaching_kit.cjs` and `teacher-kit/`. The folder has `index.html`, `kit-store.js`, `kit-data.js`, `kit-page.js`, `teacher-kit-sw.js`, `kit.css` and `kit.webmanifest`. Implement the missing `kit.js` controller for status, update checks, install, verify, cancel and rollback. Finish the small option without bulk audio and explain missing recordings. The initial inventory was 1,337 assets. Use `node dev-tools/build_packets_teaching_kit.cjs --plan` for metadata only.

Keep the teacher worker under its own `teacher-kit/` scope. Keep the student launcher independent. The extracted computer kit should open at `Start here.html` with a `program/` tree. Add an opt-in site hook after coordinating the site builder. Keep large ZIPs out of the hosted 25 MiB per-file route. Verify no class file or draft is cached. Test both installation orders, interruption, low storage, rollback, missing audio and two disconnected restarts with a fresh browser. Confirm a teacher can create, print and issue both subjects, collect new returns and reopen the protected file.

### 5. Verify the actual app

**Language rebuild check.** The four catalogs contain 28 new labels each. The Studio contributor found those entries missing from `i18n_src/en/core` and planned to add them alongside their own changes. Verify the canonical inputs and `lang/manifest.json` before rebuilding. Preserve the wording and order of the 28 labels, then confirm that the English core and boot splits still match.

The first integration at 07:02 UTC matched all three host files at SHA-256 prefix `6be6174739d6e1` and browser delivery release `4e88cb339eed`. It verified 807 approved assets and 86 local updates. These are historical checkpoints. Other contributors may have advanced them. Compare current files before writing. A keyboard focus fix, Studio catalog counts, and a combined production app check were pending with other contributors.

Use `node dev-tools/mirror_deliverables.cjs <reviewed files>` for browser assets. Never copy root `index.html` into any desktop directory. Preserve other contributors’ approved public bytes. Check regenerated modules, script pins, English splits, language metadata and the embedded delivery manifest against the actual public files and all three hosts. The only built-in mirror directory present at handoff was `desktop/web-app/public/`. The main host sources are `AlloFlowANTI.txt`, `desktop/web-app/src/AlloFlowANTI.txt` and `desktop/web-app/src/App.jsx`.

## Evidence already collected

**Follow-up from the broader Packets run at 07:13 UTC.** The contributor running that suite reported 5,320 passing checks and 27 flags. Of those, 23 involved source and public files being at different revisions during integration, three were I/O timeouts, and one was a playlist export containing 23 files where `tests/packets_wave51_docx_parity.test.js` expected 22. At 07:16 UTC the contributor reported that the wave51 playlist check passed. Twelve files still differed from their public copies — the HTML and JS pairs for cat, literacy-cbm, math-routines, sound-check and story-trail, plus `packets_handoff.js` and `packets_teacher_drafts.js`. These files were left for the next implementation pass. The contributor planned to check 17 other cases first. These counts cover overlapping checks. Verify remaining results before making changes. No further sync is scheduled by this session.

| Checks | Result and limits |
| --- | --- |
| Recovery and storage | 94 passed across seven files, including crash deletion boundaries, dictionary and scan limits, quota fallback and access checks. |
| Results, recommendations and QR | 149 passed across `tests/packets_results_page.test.js`, `tests/packets_results_recs_2026_11_17.test.js` and `tests/packets_sealed_qr_payload_2026_11_23.test.js`. JSDOM cannot establish real device downloads. |
| Teacher drafts | 37 focused tests passed. Separate JSDOM smoke checks covered 43 editors. Expanded scratch tests remain unrun. |
| Student pause | 12 private-turn, 3 handoff and 7 launcher cases passed in focused runs. Guided Reading was checked against the private preview. |
| Map and reader | 111 tests passed across five files. An isolated browser fixture exercised 320–1280 px, 200% text, short-screen layout, RTL dragging, keyboard and tap controls, seven steps, editor state and original emphasis. Final integrated app and live Canvas remain unverified. |

Run focused suites from the staging worktree, for example

```powershell
git branch --show-current
Get-PSDrive C
node ../node_modules/vitest/vitest.mjs run --maxWorkers=1 --no-file-parallelism --no-cache --testTimeout=45000 tests/packets_private_pause.test.js tests/packets_teacher_drafts.test.js
```

Use `docs/packets-rti-pilot.md` and `docs/classroom-workflow-check.md` for classroom checks. Report simulated, physical-device and educator evidence separately. Leave unavailable checks explicitly open.

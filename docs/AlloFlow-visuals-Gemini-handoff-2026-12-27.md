# AlloFlow visual changes · Gemini handoff

**Later checkpoint, 20:20 UTC.** Start with the [lesson experience handoff](AlloFlow-lesson-Gemini-handoff-2026-12-27.md) for the current build, validation and remaining checks. This earlier note records the reading and controls work.

27 December 2026 · Local `staging` workspace · Reading and floating controls first

## Start here

The user asked to implement the visual review on staging, reach a safe pause, and leave a handoff. The changes are present in the shared working tree. Start by checking this tree before changing anything. The branch tip alone does not contain the work.

```powershell
Set-Location -LiteralPath 'C:\Users\cabba\OneDrive\Desktop\UDL-Tool-Updated\.tmp-steam-staging'
git branch --show-current
git rev-parse HEAD
git diff --cached --stat
git diff --stat -- view_simplified_source.jsx app_styles_source.jsx allobot_source.jsx view_lesson_map_source.jsx
```

The expected branch is `staging`. At handoff its base was `5974e8e7be7c32948395baebc5b519b83f4a8d40`. The parent checkout is on `main`. Several sessions share this checkout. The review bundle contains no app source. If you have only the ZIP, you can review the screenshots and tests. Editing requires access to the local worktree or a user-provided copy of its uncommitted files. Re-read the live diffs, preserve other contributors’ changes and the index, and use the project’s `AGENTS.md`, `CLAUDE.md` and `.agent/workflows/alloflow-scope.md`. This work did not stage, commit, push, merge or deploy anything. Those actions need separate authorization.

## Review the result

Open `AlloFlow-staging.html` in a browser. It is a self-contained walkthrough with 17 sections and 34 screenshots. The first three sections cover reading, floating controls and touch. The last two show the saved avatar position and lab audio. Each screenshot opens at full size. Escape returns focus.

On this computer the review folder is

```text
C:\Users\cabba\.codex\visualizations\2026\12\26\01a2afee-8183-7061-a04a-4a054eeaf2a9\output
```

The same folder contains `AlloFlow-staging-notes.md`, `visual-tests.txt`, `visual-checks.json` and the earlier diagnosis in `pdf/AlloFlow-visual-review.pdf`. The walkthrough combines earlier comparisons and later staging checks. The handoff ZIP includes these files. The source changes live in the staging worktree.

## Behavior to preserve

| Area | What to try | Primary source files |
| --- | --- | --- |
| Original reading | Teacher or Family → Lesson Map → Photosynthesis → Read original with supports. The topic, Listen, Read along and All tools come first. Setup follows the passage. Urgent review messages stay visible. Pin Word meaning, Word sounds or Display. Escape should return to the trigger. | `view_simplified_source.jsx`, `app_styles_source.jsx` |
| Read along | Choose Oxygen in the drawing or its text equivalent and follow the matching sentence. Switching views preserves the 645-character sample and its narration offsets. The four-topic illustration is specific to the built-in English Photosynthesis text. | `view_simplified_source.jsx` |
| Lesson navigation | Open the finished example → Adapted Reading. Tap AlloBot once, then Next with the four actions open. Lesson Images should open. Check Back, More, keyboard focus and the return to Lesson Map. | `AlloFlowANTI.txt`, `allobot_source.jsx`, `view_fab_stack_source.jsx`, `view_header_source.jsx`, `view_lesson_map_source.jsx`, `resource_clarity_footer_source.jsx` |
| Student practice | Try a correct answer, then a clue. Keep the prompt, sound and four pictures together. The clue narrows the choices to two. My progress and Teacher Tools open separately. | `packets.html`, `packets-pathway.html`, `packets-pathway.css`, `packets-pathway.js` |
| Lab search | Student → Learning Tools → Explore a lab. Search for Water Cycle in English, Spanish and Arabic with AI off. Exact titles come first in the grid and local suggestions. Restricted stations must still filter results. | `view_learning_hub_modal_source.jsx`, `stem_lab/stem_lab_module.js` |
| Water Cycle | Toggle Labels, choose a stage, pause, change sunlight and rotate. The model redraws without losing state. Explore opens the field journey. The small surface-water fact is now readable outside the canvas. | `stem_lab/stem_tool_watercycle.js`, `i18n_src/en/stem/watercycle.json`, the Spanish and Arabic STEM packs |

### Why the mascot behaves differently inside a lab

A saved position previously covered the Engineering filter and the Labels button. The lab is a modal dialog. Its own speaker controls Listen. AlloBot becomes inert header artwork while the dialog owns focus. Dismissing Listen guidance keeps Listen on and returns focus to its speaker. Leaving the lab restores the saved avatar position and live controls. A global toast here used to appear over the next student screen. Keep guidance inside the lab.

### Reproduce an overlap

Use a clean profile and the built-in examples with AI disconnected. In a 390 × 844 viewport, let the deferred controls finish loading before measuring. Check `[data-lesson-map-to-activities]` during saving. In the finished example, sample the center and edges of `[data-lesson-map-rail-next]` with `[data-allobot-lesson-actions]` open. The click should land on the button or one of its children. Compare passage lines against the visible part of `#allo-resource`, including its footer.

For the lab test, drag the avatar before opening the lab. The observed failing position was 80 CSS pixels from the right and 225 from the top. Check `[data-stem-voice-slot]` and `[data-stem-listen-notice]` through rotation, dismissal and exit. The user’s position should survive all three.

## Verification

At the start of the 27 December recheck, all 71 reviewed files matched the previous receipt. A parallel update to Quiz and the shared English text then advanced the local delivery from `95d42196fba8` to `3c5c8c8bcac1`. Only the three synchronized app hosts changed among those 71 files. The reader, controls and lab fixes are still present. These short identifiers refer to delivery snapshots, independent of Git revisions.

- **1,008 tests passed in 58 files** on one Vitest worker. This run spanned the shared update. All 805 asset entries passed the integrity check afterward. The three host files agreed, the reader release check passed, the prop check found no missing inputs in 71 views, and all 24 Water Cycle bridge declarations matched.
- **The compiled app passed all three repeat checks** on `static/js/main.b4f967cb.js` with delivery `3c5c8c8bcac1`. The local production build included the final reader, AlloBot and lab changes. All 52 release records passed verification. Chromium replayed original reading, touch navigation and the Water Cycle return with zero page errors. The optional hosting configuration was absent and external requests were blocked.
- This receipt records the tested snapshot. Later changes in the shared worktree, including separate Symbol Studio edits, need their own validation. Compare the source fingerprints in `visual-checks.json` before assuming the live tree is identical.

- The 390 × 844 original reader showed 12 complete lines on opening, up from zero. At 320 × 720 with text doubled, usable reading height rose from 32 to 351 CSS pixels. The passage was scrolled into view for that comparison.
- All nine test points on Next remained reachable. The expanded controls each had a 44 × 44 pixel target. The save confirmation left Choose activities steady.
- All 246 available names sampled across four tools and 63 language packs matched the intended tool. This sampled existing translations. Other parts of the interface still contain English.
- The walkthrough passed 68 section and viewport combinations, including keyboard enlargement and return. These checks used local Chromium and synthetic content. Physical devices, live microphones, native-speaker review, screen-reader use and learning outcomes remain unverified.

## Recheck after any edits

Run only the relevant checks, with one heavy job at a time. These commands are read-only for source and delivery files.

```powershell
node dev-tools/build_browser_delivery_manifest.cjs --check --host=AlloFlowANTI.txt
node dev-tools/check_reader_release.cjs
node dev-tools/check_view_props.cjs
node dev-tools/campaign-adventure-pilot/build.cjs --check
$vitest = node -p "require('path').join(require('path').dirname(require.resolve('vitest')), 'vitest.mjs')"
node $vitest run --maxWorkers=1 --no-file-parallelism tests/reader_teacher_setup.test.js tests/allobot_runtime_behavior.test.js tests/allobot_mobile_touch_and_settings.test.js tests/stem_listen_host.test.js
```

The four test files above give a quick check. To repeat the full visual regression selection in PowerShell, set `$reviewFolder` to the folder containing `visual-tests.txt` and run the following from the staging worktree using the same `$vitest` variable.

```powershell
$cases = Get-Content -LiteralPath (Join-Path $reviewFolder 'visual-tests.txt')
node $vitest run --maxWorkers=1 --no-file-parallelism --testTimeout=45000 --hookTimeout=45000 @cases
```

Edit JSX sources and rebuild affected modules only. The reader, styles and avatar use `_build_view_simplified_module.js`, `_build_app_styles_module.js` and `_build_allobot_module.js`. The map and footer use `node _build_first_wave_view_modules.js LessonMapView ResourceContext`. The lab host is hand-maintained. Use `node dev-tools/mirror_deliverables.cjs` with the specific modified deliverables. The lab host has flat and nested public copies. Coordinate shared loader pins, language bundles and cache metadata with active writers. Check the actual app loading path after regenerating.

`AlloFlowANTI.txt` is the canonical host. Never copy the root marketing `index.html` into the desktop React shell. Keep the derived Water Cycle bridge in sync through its existing builder and preserve the historical evidence.

## Suggested next check

The next useful evidence would be a physical phone and a screen reader. Compare original and adapted reading at 200% text, use an Arabic interface with an English passage, and try the saved-position lab round trip. Record the view, viewport, text size and the actual obstructed control for any failure. Use synthetic material.

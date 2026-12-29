# Coaster Lab: physics lens, Lab tab, worlds and scenery

Date: 2026-12-26. Tool: `stem_lab/stem_tool_coasterlab.js` (web copy: `desktop/web-app/public/stem_lab/`).
Follows [coaster-physics-fit-2026-12-26.md](coaster-physics-fit-2026-12-26.md), which covers the physics model itself.

## What a student can do now

| Part | Where | What it does |
| --- | --- | --- |
| Physics lens | `L`, or the lens button | Walk the train anywhere on the track. Shows gravity, seat, side and speed arrows, the curve circle, the energy split and the sums. A tour stops at the key places and asks a question at each. |
| Energy wall | `E`, or the energy wall button | A see-through wall along the whole track. Purple up to the rails is height, blue above them is motion, orange at the top is heat. The dashed line is all the energy the train was given. The wall stops where the train runs out. With the lens open or a run going, a bar at the train shows the three parts in meters. |
| Big questions | Lab tab | 5 ghost races on the student's own track and 8 small experiments. Every one asks for a guess first. |
| Use the idea | After each test | One new problem with the same idea, with a hint instead of the answer. |
| In your own words | After each test | A short note, kept on the device. Grades K–2 are asked to tell a friend instead. |
| What did your change do? | Report tab | Compares each test run with an earlier one: what changed, whether it was a fair test, the numbers side by side and why they differ. After three finished runs it draws a graph. |
| Missions that coach | Missions tab | Each mission opens to show how close the last run came, a physics tip and a link to a matching question. |
| Links in Build | Build tab | Jump to Pieces, Energy, Challenge, Layouts, Train or Share. |
| A question for this ride | Report tab | After a full ride, a link to an untested question that fits what the ride did. |
| Mixed review | End of the Lab tab | Opens after 3 tested questions. Up to 5 everyday questions about ideas already tested. Ideas not reviewed yet come first. |
| Other worlds | Lab tab | Moon, Mars, Titan, Jupiter, with their own gravity and air. |
| Reading aloud | "Listen" buttons | Uses the app's voice when there is one, otherwise the browser's, and follows the app's mute setting. |
| Build one on your table | Lab tab | A foam-pipe loop and a marble. Students type in two heights and see how much energy their own track lost. |
| Reference | Lab tab | Real coasters against the student's, seven ideas from history, word bank, notes for teachers. |

`Copy my notes` collects results and the student's words as plain text. `New student` clears them for the next person and leaves the coaster and missions alone.

## How it is built

- **One physics model.** Races (`raceLap`), the forecast and the live ride (`stepSim`) use the same forces. Tests check that they agree.
- **Questions are data.** `LAB_QUESTIONS` holds the races and `BENCH` the experiments. `LAB_SHORT`, `LAB_NEXT` and `LAB_REVIEW` hold the short answers, the follow-ups and the review questions. A new question needs an entry in all of them, and the meter's `max` in the HTML must match the count. Tests fail if one is missing.
- **`young: { … }`** on a question replaces its wording for grades K–5. Choices must stay in the same order as the originals.
- **The answer is measured, not stored,** for the ghost races. It comes from running both trains, so it stays right on any track the student builds.
- **Saved data.** `coaster_lab_big_questions_v1`: `{ id: { matched, used, again?, words? } }`. Unknown or damaged entries are ignored.
- **Text is US English** inside the 3-D tool, like the rest of the engine. Only the wrapper goes through the translation files.

## Rules worth keeping

- **Lowest point of the first drop:** use `firstValley(t)`. An earlier version could pick a later valley, or one inside the brakes, and then marked the right answer to "Twice the drop" wrong on most tracks.
- **"1 g"** means normal weight on Earth in numbers and tables. Sentences about other worlds compare with weight there.
- **While a train runs,** the design, the world, the theme's sky and the guess are locked.
- **The brakes** cover the last `brakeLen()` meters. Anything that looks for a spot on the ride should stop before them.
- **Nothing that runs while the tool starts may read the grade.** `rideGradeSel` is declared far down, so reading it early stops the whole tool from opening. Unit tests never start the tool; only the browser tests do.
- **A stalled train stops its clock early.** Check `status` before comparing times.
- **Reasons in the run comparison are measured, not canned.** `runStory` only blames the drop, friction, speed or curve when that part moved in the direction of the result. If nothing fits, it gives no reason. A launched train has no lift, so its speed is never explained by a drop.
- **A fair test is one change.** Moving a node and tilting it count as two. A different or rebuilt track is never called fair.
- **Each part in `MISSION_HELP` repeats one condition of the mission's own `check`.** Change both together. A test compares them on 12,000 made-up rides.
- **Only ordinary test runs are listed.** Ride & Solve, Explore, inspections and Lab races are left out. The list lives in memory, holds 8 runs, and `New student` clears it.
- **Links in Build scroll the panel only.** `scrollIntoView` also scrolls the page and pushes the toolbar out of sight.

- **The energy wall, the dashboard and the lens must agree.** The wall follows the friction rule of the train being shown (`wallFriction`): inspection runs and the friction switch leave friction out, and then only the brakes make heat.
- **The path to the fair never comes within 6 m of the rails.** It goes around the outside of the course. If the station faces inward, it starts at a round lookout instead. With no clear way round, there is no path.
- **FX Lite skips the grass detail, cloud banks, path and fair,** and draws at most 90 trees and painted hills. `atmosphereGroup.visible = !fxLite` still holds for the rest.

## Drawing speed

Rail bolts, anchor bolts and flower petals are thinner than a pixel from far off, but took about a third of the drawing time. `updateTinyParts` moves them to an undrawn layer (`TINY_LAYER`) when they would be too small to see. `visible` still belongs to FX Lite, and ride photos always include them.

The new scenery (shaded trees, path, clouds, hills) was measured against the version before it, in the same software-rendered browser at 1440 x 960. Full: 744 to 751 draw calls, 266,000 to 354,000 triangles, 313 to 358 ms a frame. FX Lite: 366 to 369 draw calls, 81,000 to 98,000 triangles, about 125 to 142 ms. Graphics chips should notice much less, but that was not measured.

Earlier work, measured in one software-rendered browser window (912 x 505), overview, median of 7 frames: 276 ms before this work, 226 ms after, with 24% fewer triangles. The computer was busy, so treat these as rough. Not measured on a school laptop.

## The panel under the 3-D view

The clothoid and circular loop panel always presented the teardrop as a reduction in force. That fails when the train is far too fast for the loop: with a 60 m drop into a 10 m loop the tight top of the teardrop presses harder (27.5 g against 25.0 g), and the panel printed a "reduction" with two minus signs. `explainLoopPair` now describes what the numbers show, in plain words.

## Smaller fixes

- **The dashboard counts heat in the physics lens too.** It used to show 0% heat there, so the three shares did not add up.
- **Adding a piece quickly** could leave a blue preview floating over the finished track, because the hover timer (110 ms) was not cancelled by the click.
- **Typing on a phone:** turning the phone, or the keyboard opening, could slide the box a student was typing in out of view. The original tool did this too. The box now stays in view, unless the student scrolled away from it.
- **Answers are marked with ✓ and ✗** as well as color, and are clear in the high-contrast theme.
- **The dispatch countdown** sits below the ride strip. It used to cover the pause and speed buttons.
- **The speed button** says `Speed: full`, `half` or `quarter`.
- **The first track counts as ready-made.** Only layouts picked from the menu did before, so an untouched first track could earn design missions. A saved track that nobody changed counts as ready-made too.
- **The three graph titles** in the loop panel are shorter on a phone, where they used to overlap.
- **Plainer words** in the first-coaster guide and in Certify: "Make my guess" in place of "Commit hypothesis".
- **The report's three-step story** is stacked, because the side panel is too narrow for three columns.

## Validation (2026-12-26)

- Unit tests: 564 of 564 pass on the final version (all `tests/coaster*.test.js`). The computer was overloaded, so 18 files that could not start and one test that ran out of time were run again until all had finished.
- Browser tests: 57 coaster tests. The full run passed 55. One failure was a real bug (the blue preview left behind after adding a piece quickly), now fixed. The other ran out of time. After that one-line fix, the 14 tests that touch track pieces, the station and the energy wall were run again and all passed. The other 43 passed just before the fix and were not repeated.
- Speed was measured before the lookout and the last small fixes were added.
- Software-rendered Chrome only. Not tried on a real phone, a school laptop or a VR headset.

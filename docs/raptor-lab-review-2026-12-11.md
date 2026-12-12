# Raptor Lab review · 11 December 2026

**First priority — keep the bird, the next instruction and the controls in view together.** The flight scene already gives the student a landscape to read, a moving animal to follow and a clear horizon. At phone width a learner can start flying without seeing any of it.

## What I tested

Local Chrome through the repository's GlHarness with app styles and the canonical Raptor Lab module on staging. I sampled all 99 section IDs from the switcher at 390 × 800, inspected selected screens at 1280 × 800 and 390 × 800, switched the featured bird, searched, started a quiz and launched Free Hunt. I repeated the launch using touch emulation in an independently scrolling 390 × 800 panel. The desktop public module matched the source byte for byte.

The sweep sampled initial layouts after a short render delay. It found no document-level horizontal overflow. It cannot rule out clipped content, internal scrolling or late layout shifts. Measurements below are CSS pixels from those fixtures. This was not a full host, physical device, screen reader, performance or scientific validation. Screenshots are local review captures under `scratch/dive12-*.jpg`. No production behavior changed.

## 1 · Make the first flight usable

**Reproduction.** From a fresh hub choose Start a flight mission, keep the default Peregrine and Free Hunt, scroll to Start Flight and activate it. In document flow the button began at y = 2,693 on phone and 1,163 on desktop. Once setup collapsed, the phone canvas ended 107 px above the visible window. On desktop its top 96 px were missing. In the touch panel the focused element was CANVAS and its bottom was 76 px above the panel. The learner saw instruments and buttons while the simulation was already running.

**Likely mechanism.** In `stem_lab/stem_tool_raptorhunt.js` around lines 13603 and 13694 the start handler changes session state, announces readiness and later focuses the canvas with scrolling suppressed. Focus alone does not recover the lost position. The setup button is near line 16368.

* On explicit launch, bring the flight surface into the visible part of its scroll container after layout. Account for sticky host headers. Set focus once, announce readiness after initialization and keep timed goals idle until the scene is visible. Avoid moving the viewport on every simulation update or when using settings.
* After manually aligning the canvas, Scenic view obscured the first Flight School instruction on phone. It also occupied the tutorial corner on desktop. Put it in the view controls while coaching is open. Give the lesson one unobstructed instruction, one input hint and Skip. See lines 16432 and 16717.
* At 390 px, the 460 px scene was followed by a mission card and six instrument cards. Pause and flight buttons fell below the first screen. Put Pause and the current actions immediately beneath the scene. Keep the objective and one actionable cue visible. Move renderer FPS, camera, assist details and duplicate aim/range readouts to an expandable instrument panel. Preserve keyboard access, text equivalents and a persistent way to restore guidance.

**Pass condition.** From the real setup button, verify visible scene, unobstructed lesson, reachable Pause and primary action without scrolling at 390 × 800 and 1280 × 800. Repeat in a narrow host panel, landscape, keyboard-only and reduced motion. Check all five lesson steps, restart, change mission and return from fullscreen. Assert visible bounds and overlay intersections in the browser test. A focused canvas alone would pass the broken case.

## 2 · Shorten the route to a meaningful choice

| Observation | Design change | How to tell it worked |
| --- | --- | --- |
| On phone, the hub's first investigation heading was at 1,595 px and Explore by topic at 2,686 px. | Place the selected bird and a short choice of Fly, Investigate or Identify above statistics. Link directly to the existing collections. Keep Continue prominent on return. | A new learner can start a non-flight task on the first screen. |
| The hub promises a mission, but setup defaults to Free Hunt (no mission) and shows 12 choices before launch. | Offer a clear first choice between Flight Trail practice and Free Hunt. Show the selected bird, goal and Start together. Put all missions one tap away and retain the explanations of real behavior and model limits. | A student can predict what will happen before pressing Start. Returning users keep their last choice. |
| The two navigation blocks consumed about 420 px above phone activity content. Previous was disabled and Next wrapped to a separate row on the first activity. | Use a compact breadcrumb and title. Put switcher and global search behind labeled controls at narrow widths. Move sequential navigation to the end of the activity with destination names. | The first useful figure or action appears without scrolling. Keyboard focus still lands on the destination heading. |
| The roster measured 17,298 px and migration 13,118 px. No bird appeared on the first roster screen. | Default to compact illustrated rows on phones. Expand the chosen bird, retain Compare, and preserve search and scroll on return. For long references add local jump links and a return to the active experiment. | Find and compare two birds without losing the first selection. |

## 3 · Make search match classroom language

The global search near line 46301 checks section titles, collection names and descriptions. It found Wing-Loading Predictor for “wing loading” but returned zero results for each term below. The separate roster search cannot help a learner who has not found the roster.

| Query tested | Recommended first destination |
| --- | --- |
| peregrine | Peregrine Falcon in Species Roster |
| talons | Talon Mechanics |
| DDT | Conservation, with a recovery example |
| distance | Find the distant detail inside Vision Acuity Demo |

Use a small translated alias list and existing species names. Rank exact titles before aliases, then collection matches. Show the parent activity for nested results. Deep-link to the relevant control without silently changing a student's selected bird or starting an experiment. The distance investigation opener was at y = 2,894 on phone. Link it near the top of both vision activities too. Test Enter, Escape, destination focus, returning to the previous collection and a genuine no-results query.

## 4 · Let the illustration teach

* **Keep the midnight palette, warm launch button and original flight portraits.** The illustrated wing posture switch is one of the clearest interactions. Changing to Golden Eagle also updated the profile. Put the bird higher on mobile. Give the image more room by folding the hunt record and tour totals into a single progress line.
* **Make comparisons intentional.** The first three roster cards repeat the same sun, ridge and pose. Keep a common viewing angle for comparison, simplify the background and give each bird one labeled distinguishing feature. Offer a silhouette view with aligned wings and an explicit scale legend. Keep stylized portraits labeled as such.
* **Give charts a question.** The Vision Lab bars combine acuity, fovea count and field angle in a small right-hand label. Show the selected species against a fixed human reference first. Label the bar directly, highlight the difference and offer the other measures in a table. Keep numeric values available without color or hover. Use the Flight Physics paired bird selector as a design precedent.
* **Reduce competing text.** The hub stacks two introductory labels above the title. The quiz repeats its title, and many panels use uppercase micro-labels. Retain one title, one plain-language question and one primary action. Spend the saved space on readable chart labels, instructions and focus outlines. Check 200% zoom, forced colors and longer translations.

## 5 · Connect the science, the flight and assessment

**Resolve the internal discrepancy first.** Vision Lab's overview and the STEM menu present 4–8× human acuity. The same screen's chart includes 2× for the great horned owl and 2.6× for the peregrine. The overview also generalizes two foveas while the owl row shows one. See lines 2443–2459, 14875 and 31628, plus `stem_lab/stem_lab_module.js` around 9083. Audit the underlying measurements, comparison baselines and sources before changing values. Distinguish observations from illustrative simulation settings. Use one reviewed record per species across the chart, hub, flight view and quiz. This finding concerns conflicting messages within the product.

**Replace boilerplate with a reason to act.** 91 of 99 initial sections showed the same prediction prompt from line 46269, including glossaries and the quiz. Reuse the specific question already in an activity where possible. For reference pages explain what to look up. For a quiz explain the task. Remove the extra sentence where it adds nothing.

**Build on the existing three investigations, journal, flight moments and missed-question review.** For example, let a learner predict which posture changes a dive, compare two runs with the same starting conditions, pin a reading and explain the difference. Offer a sentence frame or selection of evidence as an alternative to a long written response. Include a non-timed route using a recorded example. Keep personal visual observations ungraded.

**Give teachers a short finish line.** The default quiz is 73 questions and the shortest difficulty band is 17. Add a three-to-five-question check tied to the just-completed investigation. Show one misconception, the evidence that helps resolve it and a link back to the relevant activity. Keep the full bank and missed-item review available. Separate sections opened from evidence collected and explanations completed. A printable local summary could show the question, conditions, observation and explanation without adding accounts or collecting new data.

## Suggested delivery order

1. Fix launch visibility and tutorial overlap. Add a real setup-to-flight regression test. Reconcile contradictory vision copy before teaching from it.
2. Compact the phone header and flight setup, expose investigations and add the four search routes. Recheck at phone, embedded panel and classroom laptop sizes.
3. Pilot the revised roster and vision comparison with one short investigation and exit check. Ask learners to find a peregrine, launch practice, pause and explain one observation. Record where they need help before scaling the design across the other activities.

The main module is 5,565,587 bytes uncompressed. Measure transfer, evaluation and first interaction on a classroom device before splitting it. If startup is costly, separate reference data or optional activities using the existing distance investigation as a precedent. Preserve offline behavior and desktop parity. File size alone does not establish a performance problem.

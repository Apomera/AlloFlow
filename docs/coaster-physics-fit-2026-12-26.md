# CoasterLab physics-fitted pieces and energy profile — 2026-12-26

**Track pieces fit the ride.** Pieces used to be one fixed shape squeezed into whatever segment was selected, and none of the loops they made stayed inside the lab's own limits. The Build tab now works out how fast the train is at the chosen node and sizes the piece to match, sliding the rest of the circuit along to make room (the station side never moves). Previews draw the track that will really be built, and say what riders would feel, whether the train still gets home with friction on, and why a piece does not fit. A piece that breaks a limit can still be added; the lab says so instead of refusing. Barrel roll is a new sixth piece.

**Energy profile.** A new Build card draws track height with the train's total-energy height over it, with and without friction. The gap is the train's speed. Node dots can be dragged, or moved with the arrow keys, and the note names the hardest climb and the energy to spare. The preflight adds a warning when only friction would stop the train.

**Engine fixes**
- Smoothing used a fixed number of samples, so adding a node anywhere flattened every hill and loop already built. Its width is now steady past 28 nodes. Every built-in circuit has 28 or fewer and is unchanged. A saved design with more than 28 nodes will ride a little taller, closer to where its nodes were placed.
- Roll drift from earlier turns no longer carries into a loop, where it tilted riders on track banked 0°.

**Smaller fixes**
- Suggested bank now uses how sharply the *heading* turns, with its direction. It used to treat a crest as a turn (57° on a straight Looper hill) and always leaned right. Steep and inverted nodes get no suggestion. "Use the suggested bank" applies it. In Engineer level it is hidden on the flagged turn until concept check 4 is solved.
- The starter circuit passes its own preflight.
- Chart axis labels are no longer clipped, and the "stay under 4 g" challenge bar moves.
- The report adds a height and energy chart. The CSV keeps its first four columns and appends height, time, and kinetic, potential and heat energy per kilogram.

Tests: `tests/coaster_physics_fit.test.js`, `tests/e2e/coaster-energy-profile.spec.ts`.

Validation:
- 492 unit tests passed across the 24 coaster suites.
- Browser: the final version passed 15 of 16 tests in the affected specs. The other coaster specs passed just before the last change, which was to the palette's hover handling. The one failure, the phone layout test in `coaster-camera-framing.spec.ts`, also fails on the previous version: its selector matches two "Quick Views" headings.
- Seven built-in circuits: no preflight finding added. The random generator gave the same clean rate over 80 seeds.
- Of 248 piece placements reported as fitting on six circuits, 5 still drew a new preflight finding.

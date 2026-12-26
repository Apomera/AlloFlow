# Story Trail and Mina’s ferry

See [the other five neighbors](PACKETS_STORY_TRAIL_VILLAGE.md) for the bakery, tower, moon garden, meadow and lighthouse lessons.

The first five changes below were built on the staging snapshot at `d48942696623`. The [five-neighbor guide](PACKETS_STORY_TRAIL_VILLAGE.md) describes the expanded village, the new student files and subsequent verification.

## Try a lesson

On a fresh [Story Trail](packets-story-trail.html) screen select **Mina’s ferry** beside **Start today’s trail**. Choose a job, then start. Assigned stations and student files stay on their assigned lesson.

To edit a lesson, expand **Teacher setup** and select **Plan a story adventure**. In **Explore lessons with**, choose **Mina · Ferry**. Then select **Mina’s ferry rescue**, **Harbor vocabulary** or **Ferry fraction bars**. The three illustrated panels preview the mission, a choice and its outcome. Select A or B to compare. Edit the objective, story prompts and both results if desired. The last line invites an evidence-based retelling.

Use **Valley route** to fix the landmarks or allow a student to choose. Both settings leave the story decision open. Set **Reading style** to **Field notebook** for a guided observation. The separate **Learner supports** controls set the starting display and narration. Select **Apply & preview trail**. Save a plan under **My saved trails**, share a station link or QR code, or choose **Download offline student trail**. Each offline HTML file includes the student experience and local recordings. Open it in a browser with scripts enabled.

## What changes during play

1. **Saving and reporting.** A missed item counts once. A later retry is separate practice. A first answer with a hint or model and an independent first answer are distinct. Empty portfolios have zero scored sessions. The Guided Reading and Math handoffs preserve the skill. The fractions link uses equivalent strips. Unsupported studio lessons explain where to continue.
2. **Story.** The first trip brings the ferry home through fog. A loose bell buoy and a lantern parade follow on the next two visits. A pennant gets a white flag and a whistle gets two short notes. Predict the reply, check the evidence, then replay the crossing from the wheelhouse or retell it with pictures, a partner or a sentence. Trying the other signal in the book leaves the saved ending intact.
3. **Practice.** The three lessons contrast sh and ch, use the word signal in a new context, and compare equal parts of the same whole. Both signals keep the same learning goal. The second stop uses a different sound or flag task, log entry or fraction model. The garden starts a new check tomorrow. Independent success schedules checks three and then seven days later. A hint or retry brings the next check forward. **My progress** → **Teacher** → **Schedule review** can change the timing.
4. **Cottage.** Finishing saves the result, journal entry, story and keepsake before decoration. **Decorate later** stores the item in the album. **Explore** opens books, the workbench, garden, map and observatory. Six neighbors have connected visits. Their recent story pages survive journal turnover.
5. **Authoring.** The Packets planner and three starters use the student renderer, shared lesson settings and existing print, backup and offline export paths. The React wrapper consumes the same engine. The planner itself lives on the Packets page.

## Shared devices and delivery

- Pick a made-up cottage code before starting. The default Explorer cottage is shared on that browser. Codes keep progress separate but anyone who knows the code can open it locally. Guest progress lasts for this visit. A station link omits the learner code.
- Use the same browser, file and code to resume a pause. Local storage can be unavailable or cleared. Save a cottage backup to move completed work. The backup includes recent detailed results and older summaries, not the current pause, mailbox credentials or an unsaved retelling. A results JSON is a different file.
- Stock ferry lessons use local recordings. Custom text can use an available device voice or partner reading. The teacher page loads local audio on demand. The offline file embeds lesson audio at export.
- Class Mailbox returns need the corresponding shared helper and a valid connection. If unavailable, download results. Classroom return tests used synthetic data and simulated receipts. No live classroom was contacted.
- Guided Reading and Guided Math can pass a lesson into Story Trail. Keep their sender pages, the shared results reader and Story Trail together when checking a release.

## Maintenance

Use `node dev-tools/build_story_trail_kokoro_bank.cjs --check` to check the bank, narration, student CSS and word recordings. Rebuild with the same command without `--check` after changing them. When new ferry lines are added, first generate and audition the new recordings with `dev-tools/prepare_story_trail_narration.py` using its local, pinned Amy voice and the `--harbor-only --extend` switches. The build consumes the reviewed JSON. Use `node dev-tools/mirror_deliverables.cjs <files...>` for changed browser assets.

## Initial ferry verification

On the staging-based worktree, all 282 tests across 10 suites passed with one worker. The scope was `tests/packets_story_trail`, `tests/story_trail_react_bridge`, `tests/packets_story_pathway` and `tests/packets_guided_pathway`. Final source syntax, Git whitespace and the voice bank check passed. The mirror helper verified 26 source and desktop pairs. The following dry run resolved 905 files for the three pages.

```sh
node dev-tools/build_packets_site.cjs --plan --pages=packets.html,packets-story-trail.html,packets-pathway.html
```

- Rebuilt each of 324 combinations of 18 routes, six visitors and three lessons twice. All 3,240 items had a selectable answer or the planks needed to construct it. Each visitor had three distinct episode titles with two different consequences per visit.
- Opened all three teacher-generated student files in Chromium with networking disabled. The three voyages played with 347 built-in narration lines and zero external requests. Reloaded mid-trail and again before decorating. Each sample had 10 originals, 9 first tries, 8 independent successes and 1 separate retry.
- Verified each QR image was generated and the linked lesson reopened with its assignments and route policy intact. Checked the fraction handoff through both local HTML entry points. A simulated combined classroom return reused the same submission ID across a failed receipt and retry.
- Automated accessibility checks covered the cottage, decision, helm, planner and a touch-sized 320-pixel view with 16 fraction pieces. Used keyboard, touch emulation and sample learners. No live classroom, manual screen-reader certification, complete site output build or release was performed.

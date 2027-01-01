# Typing Practice in Packets and the full AlloFlow platform

Product and engineering review · 1 January 2027 UTC · Local staging build

[What changed](#what-changed-in-local-staging) · [Walkthrough](#how-to-check-the-changes) · [Learner experience](#the-proposed-learner-experience) · [Teaching ideas](#where-to-deepen-the-learning) · [Teacher workflow](#a-clearer-teacher-workflow) · [Observed behavior](#what-the-local-build-did) · [Release tests](#delivery-order-and-acceptance-tests)

**Make the next useful action obvious, and make every saved result trustworthy.** Keep the same lesson engine in both products. Give a learner one clear place to start or resume, one place to look while typing, and one useful next step after practice. Put the full library, games, settings and reports within reach when someone needs them.

## What changed in local staging

A learner can now start F and J from the first screen. The same button resumes an unfinished lesson, shows an assigned passage or offers the next eligible lesson or tier check. **Supports** opens a short list of choices for the current session. **Choose practice** opens the library, settings and other activities. **My progress** opens the evidence behind the next step.

| Part of the journey | What to expect |
| --- | --- |
| During a lesson | The title shows the actual character count. The current line stays in view, the keyboard stays in place on a missed key, and the learner gets a short correction. Accuracy appears after the first attempt. Live speed can be hidden. It starts after five characters and about three active seconds. A repeated miss can bring up a finger cue. |
| After a lesson | The main button and Enter follow the same recommendation. Retrying the same text starts an empty attempt. A new sample can supply another qualifying text when mastery requires variety. Key practice from Progress leaves saved custom passages alone. |
| Save and resume | Packets remembers work under the learner code in this browser when storage works. In the full app, the profile can keep up to 200 recent session summaries on the device. The unfinished text stays in the current tab. A reload can restore it. Closing the tab can lose it. |
| Use classroom text | Open **Choose practice** and select **Custom Text**. In the full app, a teacher with lesson text can preview an excerpt, select **Use excerpt**, then edit it. **Practice once** works even with five saved texts. It records a result and leaves the library intact. |
| Set an assignment | A teacher can preview selected keys or custom text, check a practice link and download a supported take-home activity. Opening an assignment keeps the existing saved texts and their labels. A shared link can reveal the learner code, goals and custom text to anyone who has it. Use a code and classroom-safe text. |
| Return work | The default hand-in shares the latest drill. The learner can explicitly choose more history for the results file. A full backup is private and can include saved passages and unfinished text. These serve different purposes. |
| Interpret results | Accuracy can be useful on a practice-only entry even when speed is excluded. A benchmark rating uses up to the latest three eligible checks in the same band and report range. It shows the sample size. A short practice task cannot establish a grade rating. |
| Read key feedback | Letter groups reflect the selected keyboard layout. They do not identify which finger the learner actually used. Support comparisons describe recorded attempts and cannot establish the cause of a change. |

### What stays on the device

Use **Practice once** for a single reading passage or a spelling list. Students can try the same text again from the result screen. An unfinished attempt may retain its text to support resuming. The teacher results file contains a summary. Use **Full backup** only for private transfer or recovery.

Use **Save and practice** to keep a passage in the library. Packets uses the current learner code when storage is available. In the full app, keep a backup of saved texts before a reload. The local progress record deliberately leaves out the passage library. Editing one entry preserves other entries even if their texts match.

### How to check the changes

1. Use a fresh synthetic learner in [Packets](../packets-typing.html#student=DemoOak&zen=1) and open the full platform with `?tool=typingPractice`. Start F and J, type six characters, save and reload the same tab. Check for the same target and position. No session should count yet.
2. Finish the lesson, choose retry and wait without typing. The number of results should stay at one. Then try three qualifying Home Row samples across at least two different texts. Check that the next tier opens.
3. In Packets, try a take-home assignment. Make one correction and take a pause. Compare the result, delayed file download and teacher code. Check that a second learner cannot see a pending receipt from the first.
4. In the [temporary demo](../packets-typing.html#demo=1), compare the keyboard layout groups with the benchmark panel. The most recent three counted checks have a median of 23 net WPM and 93% accuracy. The 25 net WPM target still needs work despite a faster single attempt.
5. With five saved texts, open a [sample assignment](../packets-typing.html#student=DemoOak&zen=1&custom=river%20stone&customLabel=River%20words), type two characters and save. Open the same link again. Check that it resumes the same text, records one completion and keeps all five titles.
6. On a touch screen, try a lesson at 320 pixels wide. Enter a wrong letter, a correct letter and a space. Check the correction, the keyboard rows, the system keyboard control and the return to the menu. Include punctuation in another exercise to check the symbol keys.

### What still needs a classroom check

Confirm physical switch timing, mobile keyboard behavior, and announcements with learners using their own devices and screen readers. The first priority for translation was the ordinary start, correction and resume journey in Spanish, French and German. Advanced settings and specialist reports may still use English. The original evidence below describes the starting point for this work.

## Original review and design rationale

Before the changes, attempts could be lost, counted twice or left out of mastery. In both hosts I completed three different Home Row samples that satisfied both targets. Both continued to say **1 of 3** and kept Top Row locked. In a separate test, choosing **Drill again** added a result without a new keystroke. A simpler interface would still lead learners into the same dead end.

| Decision | Why it matters | First sign it works |
| --- | --- | --- |
| Fix attempt tracking, mastery, saving and exports together | The same practice can be counted twice, forgotten or reported differently. | One real attempt produces one consistent result. A learner can return to it under the stated storage policy. |
| Put the task above the tools | On a phone, getting to the first lesson and finding its Start button are two different scrolling problems. | The learner can see the activity, its purpose, Start or Resume, and Supports without scrolling at the reference sizes. |
| Let students practice and teachers plan from different views | A learner currently encounters tests, IEP tools and reporting controls alongside lessons. | Students see what to type. Teachers can preview exactly what a link will open and what will come back. |
| Make the existing coach guide the next action | The app already knows about recent mistakes, review dates, hand positions, progress and rest. | The recommendation, primary button and keyboard shortcut agree, including at a tier boundary. |

## What to preserve

- **Real instructional depth.** The shared module has 24 lessons, seven keyboard layouts, one-hand tracks, a tier progression, key and letter-pair analysis, spaced review, placement, timed tests and untimed benchmark checks. The lesson path and a tier check serve different purposes. Completing a lesson does not by itself clear a tier.
- **Learner control.** Preserve the unscored warmup, exact-text draft recovery, pause without a speed penalty, choice of stopping or continuing on mistakes, keyboard hints, reading ruler, speech, switch scanning, motor timing controls, reduced motion and opt-in celebrations. Keep keyboard, touch, composition input and alternative access first-class.
- **Different host strengths.** Packets offers account-free local practice, class codes, printed slips, links, offline options and teacher returns. STEAM Lab adds the surrounding workspace, pinning, snapshots, XP, teacher controls and optional generation where permitted. The core lesson, correction and coaching should work without AI.
- **A good existing example.** The benchmark preparation screen states that it is untimed, hides live speed and accuracy, and explains which input counts. Use the same plain explanation of purpose and evidence elsewhere.

## The proposed learner experience

### 1. Open directly to the right activity

Use one decision for the headline, button, keyboard action and accessible announcement. Reuse the existing coach and lesson selector. The table is ordered by priority. An explicit choice should never silently erase another draft.

| Situation | Main action | What else is visible |
| --- | --- | --- |
| An assigned activity matches a saved draft | **Resume River words** | “6 of 20 characters complete · Saved here” |
| New assigned activity, different draft | **Start River words** | “You also have a saved F and J lesson.” Offer to resume it. Keep the existing replacement confirmation until separate drafts are supported. |
| Returning to independent practice with a draft | **Resume F and J** | Progress and a quiet “Choose another activity” link |
| First independent visit | **Start F and J** | Two keycaps, one hand cue, “At your pace” and an optional “I already type” placement link. Derive keys and finger names from the actual layout. |
| Ready for a tier check | **Check Home Row** | “Two qualifying tries so far. Try a different sample.” Only say this when the recorded evidence supports it. |
| Independent return without a draft | **Practice D and K**, **Review J**, or **Take a break** | One short reason from the existing recommendation. Keep choice available. A break suggestion never locks the learner out. |
| The assignment cannot be opened | **Choose another activity** | Name the missing text, unavailable layout or unsupported setting. Keep prior work intact and offer a way back. |

For **Packets**, keep the learner code or “Local practice”, saving status, accessibility controls and a small “For teachers” entry in one compact header. Keep account and data-use details easy to inspect. Hide the authoring form on student links. Leave the full teacher builder reachable on the regular page.

For **STEAM Lab**, use the shell's existing title and navigation once. Move the promotional strip out of the active typing area on direct links. Keep Exit, Listen and Supports available. On small screens, collapse nonessential shell actions before shrinking the typing target or keyboard.

Under the primary action, offer **Choose practice**, **My progress** and **Supports**. Keep the library's search, filtering, sorting and favorites inside Choose practice. Use a single name for each destination. Today “Arcade” and “Battle Mode” lead to the same area, as do “Progress & IEP” and “Progress & Goals”. Put tests under **Check my skills**, reached from Choose practice, unless a teacher assigned one. Replace “No timers” with **“Practice at your pace. Timed tests are optional.”**

### 2. Make preparation short and useful

Combine the first lesson card with the essential preparation. Show **F and J**, a short line of sample text, “Find the bumps under your index fingers”, a visible **Start** and **Supports**. Keep the tactile key check optional. Move the model, posture illustration, full keyboard legend, detailed timing estimates and less common adjustments behind a single “Show me how” disclosure. For a benchmark, show what counts before Start.

Keep explicit activation so the learner has time to prepare and a touch device can focus the input from that action. The current Enter shortcut works from the preparation region, although the text says the button has focus. Make the visible action and keyboard instruction agree. One handler should respect composition events, open dialogs, focused controls and switch or eyes-free interaction.

### 3. Give the learner a stable place to type

Use a compact row with the lesson name, progress, **Pause** and **Supports**. Below it, keep the current phrase and a single next-key cue together. Show just enough preceding and upcoming text to maintain orientation, with the full passage available visually and to assistive technology. Keep the active character in view during zoom, text enlargement, wrapping, errors and keyboard resizing.

- **A first mistake** can say “Try Space with either thumb.” Reserve space for the cue so the target stays still. Pair the cue with the existing shape and color feedback. After repeated misses, offer the relevant finger or key-location hint. Avoid competing speech from the app, page reader and screen reader.
- **A visible keyboard** must stay usable for people who type with it. A compact key guide is an option for physical-keyboard users. Never collapse the actual input surface for touch or switch users. Preserve the key repeat, hold delay, bounce and sticky Shift controls.
- **Speed should be optional during practice.** Offer “Show speed” independently of benchmark rules. Keep test time visible when needed. Keep a count or short progress bar available without requiring a speed goal.
- **Supports** should open at the current task, with text size, line focus, keyboard, speech and mistake handling first. Link to all settings for layout, one-hand use, scanning, key timing and personal preferences. Preserve chosen supports and focus when the panel closes. An accommodation must be reachable before the first scored key.

### 4. Finish with evidence and a next step

Lead with a specific observation, the save or return state and one action. For example, “You found F and J correctly 9 times out of 10. Saved on this device.” Then **Try D and K**, with **Practice again** and **Done** secondary. For assigned work, use the configured return action first. For a practice-only attempt, say why it counts as practice and offer an appropriate retry.

Keep speed, net speed, accuracy, errors, rhythm and replay available under **See my practice**. Put the full progress history, filters, benchmark chart, notes, reports and exports in their respective student or educator views. Use plain support names. A default scanning interval should never make a learner appear to have used switch scanning.

## Where to deepen the learning

### Connect key practice to actual writing

Build a short sequence from the material the learner can already type. A learner mixing up D and F could practice those keys, then “dad” and “fall” once A and L are available, then a fresh phrase using the same keys. Later, offer a teacher-selected sentence from class. Check for the same difficulty on a new sample before declaring improvement. Never invent words just to fill a lesson stage.

The generator already knows the allowed keys and the steps it used. Return the text **with its actual step boundaries**. Today a percentage drives the “Meet Keys”, “Guided Reach” and “Real Words” labels. The F and J sample was entirely patterns, yet the last 35% is labeled “Real Words”. For that lesson use “Find F and J”, “Switch fingers” and “Add spaces”, or omit a stage if the text does not support it.

### Make adaptation understandable

| Evidence | One useful response | Limit |
| --- | --- | --- |
| Same neighbor key missed repeatedly | Offer a short D/F contrast, then retry the original word in context. | Use recent rates and enough opportunities. A single slip gets a cue. |
| Correct key with long pauses | Offer slow, untimed transitions between two familiar keys. | Compare with the learner's own timing in the same input mode. Do not treat intentional hold or scanning time as a deficit. |
| Previously learned keys due for review | Mix two or three into the next familiar task. | Keep the next lesson available and explain the choice. |
| Accuracy is high with hints | Offer one short try with fewer visual cues, then restore them on request. | Never silently withdraw a chosen support. |
| Several attempts close together | Surface the existing break suggestion before offering another run. | Preserve the draft. Reward returning and self-pacing without a streak penalty. |

Reuse the current error classifier, due dates, weak key and letter-pair ranking, keyboard fading and break logic. Add a brief **Why this practice?** explanation and an alternative. The learner should never need to understand a heatmap to get useful practice.

### Make both hosts useful with classroom material

- In Packets, bring the **actual vocabulary list** straight to preparation, with its label, a text preview and a way to choose another task. Preserve the original list and any draft. Do the same for shared custom drills.
- In STEAM Lab, let a teacher explicitly select a short excerpt from the current source or choose reviewed vocabulary. Preview line breaks, symbols and unfamiliar keys before assigning. Offer a choice between practicing the exact excerpt and a shorter selection. Do not silently copy source or student writing into a link. Optional generation can suggest a draft for review when available.
- Keep the interface language, the language of the practice text and the physical keyboard layout independent. Localize the **whole** first-run, error, pause, resume and return journey, including accessible names. A Spanish-speaking learner may use an English keyboard and read French passages.
- Keep games opt-in. After a learner chooses a game, offer the same focus keys or word list and a calm version where available. Keep game scores out of the benchmark series. Avoid a new rewards system on the practice page.

### How this could work across three visits

1. **During science**, a teacher selects “river” and “stone” from a reviewed list. The learner sees **Start River words** and a two-word preview. They pause after “rive”. Later, **Resume River words** restores those four letters and cues R. The teacher receives one completed attempt if the learner returns it.
2. **At the next practice**, suppose enough recent words show difficulty moving from E to R. Offer **Practice E to R** with a short explanation, “This move took extra tries in river and water.” Let the learner practice that movement, then retry “river” in context. If there is too little evidence, continue the lesson plan.
3. **Later in the week**, include a new, appropriate word such as “fern” if the other keys are familiar. Show whether the learner needed help with that same transition. The teacher can see whether the skill carried over. A short word exercise stays in practice history. A scheduled growth check still uses its own comparable sample.

## A clearer teacher workflow

**Choose the task → preview as a learner → choose how to share and return it.** The teacher should spend most of that time on the content.

1. **Choose the task.** Next lesson, selected keys, text or vocabulary, benchmark, or timed check. Reveal the text field immediately when Custom is selected. Ask for grade band and form only where they affect the activity. Require valid content before generating a custom assignment.
2. **Preview what will open.** Show the actual title, first line, layout, relevant supports, whether time is limited, what counts and what happens after completion. Explain any conflict with saved preferences. Allow a teacher to try the activity without recording student progress.
3. **Choose delivery.** Group links, QR slips, class sheets and projection together. Distinguish **Save this activity on this device** from **Download a take-home file**. A profile transfers settings. A backup can include sensitive notes, custom text, history and an unfinished draft. Keep both out of the ordinary student return path.
4. **Choose the return.** A connected room can offer **Send this result** and an explicit receipt. For an offline class, offer **Show teacher QR** or **Save result file**. Preview the scope and included fields. Default an assignment to its own result, with an explicit option for broader history. Keep a local copy if a transfer fails. Never call a download a confirmed submission.

The [link builder](../packets-typing.js) can put the learner code, preset, goals and up to 500 characters of custom text into the URL fragment. Anyone with that link can read those fields. Before copying, printing or projecting, show a short **Included in this link** summary. Default a class-wide link to shared content only. Use a pseudonymous code for individual slips, and flag shortened text in the preview. Separating teacher and learner controls makes navigation easier. It does not set access permissions.

For teacher review, separate **Participation** (practice attempts and active minutes), **Skill practice** (accuracy, errors and useful next keys), and **Growth checks** (eligible comparable benchmark samples, net WPM, accuracy, band, form and goal criterion). Show the one relevant follow-up, such as **Assign D and F practice**, alongside evidence. Keep raw reports, CSV, family notes and assistive technology trial details under Reports.

Do not use a fastest short exercise combined with average accuracy from other tasks as evidence of grade proficiency. Label any local target as a practice target and identify the sample used. An association between supports and performance can suggest something to try, but it cannot establish a cause. Preserve separate measures for words and characters per minute, and distinguish **listen and type** from **speech entered as text**.

## What the local build did

These measurements describe the earlier build before implementation.

These are reproducible observations from synthetic sessions. The WPM values below come from automated input. They test the rules and do not estimate human performance.

### Start, resume and reflow

The [Packets student entry](../packets.html) opens Focus view. Other links lead to the regular page. Both matter. The first lesson is visible on desktop in both hosts. The larger interruption happens **after** choosing the lesson.

| Screen | First lesson button, desktop | First lesson button, phone | Start drill after choosing F and J, desktop | Start drill, phone |
| --- | ---: | ---: | ---: | ---: |
| Packets regular page | 641 px | 969 px | 1,618 px | — |
| Packets Focus view, learner code | 440 px | 767 px | — | 2,452 px |
| Full platform, direct tool link | 473 px | 655 px | 1,830 px | 2,566 px |

These are button top positions relative to the visible viewport after the page's own scroll, at 1366 × 768 and 390 × 844. A dash means that combination was not measured. They describe the distance a pointer user must navigate. Enter started the lesson from the focused preparation region. The shortcut is explained at the bottom. [Preparation and keyboard handling](../stem_lab/stem_tool_typingpractice.js)

- The regular Packets menu rendered 18 drills. There were 67 rendered controls in the tool, including pinned-favorite actions, disclosures and offscreen controls. Focus view cut that to 20 but retained three quick choices, a separate coach pick, check-ins and a footer. These counts exclude the page header and do not describe simultaneous visibility.
- On a 390 px Focus screen, after saving 6 of 83 characters, **Continue Lesson 1** was at y=365 and **Resume** at y=828. A temporary toast covered part of the saved-work card. Resume restored the exact target. Completing it removed the draft and recorded one session. Continue instead prepares another run and can lead to a replacement decision. [Quick choices](../stem_lab/stem_tool_typingpractice.js) · [Draft handling](../stem_lab/stem_tool_typingpractice.js)
- In the full app's 390 px view the first 83-character prompt measured 1,189 px of content in a 323 px box. **62 character boxes extended outside it.** The same Packets prompt wrapped in 328 px with none outside. At character 22, a temporary browser-only `overflow-wrap: anywhere` change reduced 43 outside boxes to zero. Prefer breaks at real word boundaries, then a safe fallback for long tokens. Test the actual character positions, since the page itself showed no horizontal overflow. The direct-link promotion also covered part of the keyboard. [Space markers](../stem_lab/stem_tool_typingpractice.js) · [Typing area](../stem_lab/stem_tool_typingpractice.js) · [Shell banner](../AlloFlowANTI.txt)
- The platform settings panel had 112 rendered controls across 5,902 px inside a 617 px scrolling area. In the Packets demo, Progress occupied a 6,152 px page on the phone. These screens already have helpful jump links and disclosures. Keep those in the full views while promoting a much smaller task-specific set.

### Fix before extending the feature

**1. Start each attempt with fresh input.** After completing Home Row, choosing Drill again in **both** hosts immediately produced another scored summary with “Input method not detected”. In Packets the session count rose from three to four with no new typing. Different sample also immediately finished when the new text was shorter. The view can evaluate completion against prior input while the entry effect resets state. Assign each attempt a new identity independent of the text seed. Initialize input, timing and counters together. Only complete an initialized attempt with its own evidence. Deduplicate saves, XP and returns by that identity. Preserve same-text retry and intentional resume. [Completion condition](../stem_lab/stem_tool_typingpractice.js) · [Reset](../stem_lab/stem_tool_typingpractice.js) · [Save](../stem_lab/stem_tool_typingpractice.js) · [Retry](../stem_lab/stem_tool_typingpractice.js)

**2. Keep mastery evidence across renders.** Home Row requires 10 WPM and 80% accuracy on three of the last five comparable attempts, with at least two different texts among the successes. The Packets runs used distinct samples of 41, 40 and 42 characters with a reload between runs. The full platform used 19, 40 and 121 characters in one visit. All six exceeded both targets at 100% accuracy. Both hosts stayed at 1 of 3, with Top Row locked. The module initializes and writes an object keyed by drill, then replaces it with an array during render. Preserve a validated map and its per-drill arrays. Repair the retry issue alongside this fix so spurious results cannot unlock tiers. [Shape](../stem_lab/stem_tool_typingpractice.js) · [Normalization](../stem_lab/stem_tool_typingpractice.js) · [Rules](../stem_lab/stem_tool_typingpractice.js)

**3. Show exactly what was saved.** In the full platform, a direct tool link showed three sessions, then zero after a same-tab reload. I also opened the regular teacher workspace through **Learning Tools → STEAM Lab → search “typing” → Typing Practice**. After completing F and J, returning to All tools and reopening kept one session and 1/24 lessons. In a repeat run, reloading the page and choosing **Continue last workspace** returned me to zero sessions and 0/24 lessons. Typing Practice is absent from the general STEAM autosave list and the reviewed special cases. In Packets, simulated storage failure still produced “Draft saved” and “Session saved” while the stored record remained at preparation.

Give each host a save result the UI can use. Distinguish “Saved on this device”, “Available in this tab”, “Couldn't save · Download a copy” and “Sent to teacher”. Persist a bounded record under the correct learner and device policy. Exclude transient views, active timers and unnecessary text. Honor shared-device restrictions and keep private drafts out of teacher returns. [Host storage policy](../stem_lab/stem_lab_module.js) · [Saved keys](../stem_lab/stem_lab_module.js) · [Payload](../stem_lab/stem_lab_module.js) · [Packets writes](../packets-typing.js)

**4. Freeze the take-home result once.** I generated the downloadable file in the teacher builder, typed “salut” with one error and waited a few seconds. The finish screen and QR showed **51 WPM**. The saved JSON showed **12 WPM** and the same 83% accuracy. The file recomputes duration at download. Freeze end time, active duration, counts and measurement context at completion. Use one immutable result for display and every export. Source inspection also found that the file can say “IEP Goal met” after a single attempt. Reserve formal goal status for the existing benchmark series. [Finish screen](../packets-typing.js) · [Result calculation](../packets-typing.js) · [Download](../packets-typing.js) · [Benchmark rules](../stem_lab/stem_tool_typingpractice.js)

**5. Keep return formats faithful.** In the same file, one missed A became `a:1` in the QR code. I ran two synthetic QR payloads through the scanner's actual conversion function and imported the resulting CSV into the Packets reader. The route a teacher takes changes the meaning of the data.

| Input | Direct QR JSON import | Scanner → CSV → same reader |
| --- | --- | --- |
| Five-character task, 51 WPM, one missed A | Inferred 255 characters and read the miss as **1 ms**. Duration was zero. | Reported 255 characters, 1 ms, **zero errors** and **60 seconds**. |
| Practice only, `mc:false`, 92% accuracy | Excluded from comparison. Duration was zero. | Became **comparable**, with **60 seconds** recorded. |

Keep counts, key timings and estimates distinct. Represent missing values as unknown. For legacy take-home codes, ignore ambiguous key fields. Preserve practice-only status across all formats. The scanner omits the comparison flag. The separate root reader also treated the second fixture as comparable on direct import. [QR creation](../packets-typing.js) · [Loaded reader](../packets_runtime/packets_results_reader.js) · [Other reader](../packets_results_reader.js) · [Scanner conversion](../packets-qr.js) · [Scanner CSV](../packets-qr.js)

**6. Keep offline promises specific.** Saving the browser activity, disabling the network and reopening succeeded through the first two keystrokes. The Guided Reader script and stylesheet failed offline. The separate downloaded file displayed a QWERTY diagram under an AZERTY label. Selecting Next Lesson without custom text produced a prose passage in the file. That smaller implementation defines three keyboard maps and does not carry all seven layouts, scanning or the lesson plan. Cache and verify the reader assets, and show exactly what the standalone file supports before download. Offer the cached activity when required features cannot travel. [Actual cache client](../packets-offline-client.js) · [Cache list](../packets-offline-sw.js) · [Downloaded file](../packets-typing.js) · [Options passed](../packets-typing.js)

**7. Reconcile the class and learner views.** I sent one synthetic three-minute result through the shared session builder into a fresh in-memory district store for each of three activity types. All left the reading step at five. For the drill, the learner detail correctly showed 180 seconds, 95% accuracy and 31 WPM. The class row showed one session, zero minutes, a reading classification and `hasTyping: false`. For placement and benchmark, the class row identified typing and included three minutes in the general weekly total. The [class summary](../district-hub/store.cjs) skips ordinary drills before accumulating typing results. The [detail query](../district-hub/store.cjs) and [teacher view](../packets-district-console.js) deliberately handle the latest drill separately.

Classify by domain before computing reading minutes. Maintain a separate typing total with drill, placement and benchmark breakdowns. Distinguish **latest practice** from **latest growth check**. Keep the exclusion from reading goals and verify the same visibility rules in each supported district backend. [Session builder](../stem_lab/stem_tool_typingpractice.js) · [Existing district test](../tests/typing_district_hub_sync.test.js)

### Make the remaining choices consistent

| Observed problem | Recommended change |
| --- | --- |
| With the five first-tier lessons marked complete in a synthetic profile, **Continue Lesson 24 (Home Row)** opened **G and H, 5/24**. The selector returns no next lesson when a check is due. | Resolve an explicit tier-check state. Use that decision everywhere, including Enter and Alt+N. At the end of the path, offer review or a passage. [Selector](../stem_lab/stem_tool_typingpractice.js) · [Fallback](../stem_lab/stem_tool_typingpractice.js) |
| The first quick choice, the coach below the library and the welcome panel in More stats can recommend different activities. The welcome panel says to start with Home Row. | Show one coach choice at the top. Keep the welcome guidance beside that choice. [Welcome](../stem_lab/stem_tool_typingpractice.js) · [Coach](../stem_lab/stem_tool_typingpractice.js) · [Recommendation](../stem_lab/stem_tool_typingpractice.js) |
| A link in the format used by vocabulary and custom Share stored “river stone” but showed neither that text nor its title. Adding `autoStart=custom` to a valid custom launch reached preparation. The district's `focusKeys` parameter was ignored. | Give all assignment producers the same validated launch options. Preserve old library-only links. Route explicit assignments to the correct preview and show a recoverable message for invalid content. [Vocabulary](../packets-vocab.js) · [Share](../stem_lab/stem_tool_typingpractice.js) · [District](../packets-district-console.js) · [Parser](../packets-typing.js) |
| The standard summary printed internal names such as `scanSpeedMs` and `readableFont` although scanning and the alternate font were off. The QR summary can also combine current settings with past results. | Record supports actually active for the attempt. Keep configuration values separately. Localize the labels, use the selected reporting period and show the exact scope before sending. [Session fields](../stem_lab/stem_tool_typingpractice.js) · [Display](../stem_lab/stem_tool_typingpractice.js) · [QR summary](../packets-typing.js) |
| A fixture with J at 920 ms and F at 600 ms produced 200 ms for both in exported slow keys. That is the learner's overall reference median. Two upper tiers also export the same “Full Keyboard” label. | Export the per-key smoothed time, sample count and separate reference median under distinct fields. Derive tier labels from the curriculum. [Timing calculation](../stem_lab/stem_tool_typingpractice.js) · [Export](../stem_lab/stem_tool_typingpractice.js) |
| The Packets demo showed four history entries labeled benchmark but also “No benchmark checks yet”. Its example records lack the structured probe information used for growth. | Build demo records with the real completion format. Keep practice-only cases so teachers can see what is excluded. [Demo history](../packets-typing.js) · [Eligibility](../stem_lab/stem_tool_typingpractice.js) |
| At 320 px with Spanish UI and word bank selected, Spanish quick choices led into English lesson directions. | Finish priority journeys in each supported language before expanding the dictionaries. Verify the spoken language independently. [Language handling](../packets-typing.js) |

## Delivery order and acceptance tests

**First, protect existing work.** Test both hosts with three distinct qualifying Home Row samples, failed attempts, repeated identical text, pause, exit, discard, same-text retry, shorter new text and reload. Expect one result per completed attempt, zero extra results or XP on retry, a single unlock when earned and no loss of an unrelated draft. Verify one continuous learner, two isolated learner codes, denied storage and a shared-device session. Assess existing records conservatively. Never retroactively award mastery from ambiguous attempts.

**Then ship the simplified start and typing views together.** Use one shared component for the next activity and one for preparation, with host-specific controls outside the task. Verify visible Start, Resume, Supports, Pause and next key at 320, 390, 768 and 1366 px, with large text, zoom and an open software keyboard. Check keyboard order and return focus, touch, high contrast, reduced motion, one-hand mode, composition, switch scanning and a real screen reader. Require zero hidden active characters and zero overlays on required input.

**Then close the teacher loop.** Test a vocabulary list, focused keys, a benchmark and an unsupported file option end to end. Compare the finished screen, delayed JSON download, QR import, scanner CSV and teacher summary. Use a five-character sample with one error and a practice-only case. Require identical measured fields, no fabricated duration or character count, no error count interpreted as latency and no change of comparison eligibility. Confirm a private draft and unrelated history are absent from a single-assignment return.

**Finally test the instructional improvements with people.** Ask a new learner to begin, a returning learner to resume, a switch or touch user to adjust support, and a teacher to assign and interpret a check. Record whether each can do it without help, wrong starts, scrolling before the first action, confidence about what was saved and whether the teacher can explain which results count. Compare a practiced pattern with a later unfamiliar phrase. Use observed tasks with synthetic work before introducing any analytics. These proposed changes still need usability testing.

## Scope and evidence

I reviewed the local `staging` working tree and exercised the built React shell and Packets page in isolated Chromium contexts. The full workspace and the direct link used the local development origin on port 3000. Both loaded `main.af417b79.js` and `stem_lab/stem_tool_typingpractice.js?v=09ff22f6`. The [Packets page](../packets-typing.html) requested `packets_runtime/stem_lab/stem_tool_typingpractice.js` (SHA-256 prefix `a7cf6547`). The 71 differing lines all involved translation calls. The observed scoring paths were shared. Keep the two delivery paths, the offline worker, generated copies and loader pins aligned when implementing changes.

The measurements used fresh synthetic learners, the built-in demo and explicitly identified fixtures, with reduced motion. For the offline test I used a separate local server and the real service worker. The layout experiment changed one browser session only. No production deployment, live accounts, real class data, district submissions, AI calls or paid models were used. Mobile results are viewport checks. A physical tablet, assistive technology and classroom usability still require direct testing. The review does not establish accessibility conformance or educational efficacy.

### Automated checks before implementation

I ran 454 checks across 58 local typing test files. **423 passed and 31 failed.** The failures spanned 22 files. These totals count each test once, including a separate single-worker run of the two files omitted after worker startup timeouts. The selection covered `tests/typingpractice_*`, `tests/typing_*` and `tests/packets_typing_standalone_and_improvements.test.js`. This was the baseline before implementation and test updates.

- **Behavior to verify.** The district failure reproduced separately as described above. The [palette test](../tests/typingpractice_wcag_visual.test.js) measured 4.07 to 1 for Classroom success text against the secondary surface, below the project's 4.5 to 1 target. Check actual text on each surface and retain a non-color indication. A [key confidence label](../stem_lab/stem_tool_typingpractice.js) also uses 10 px text.
- **Tests that need maintenance.** The [Packets page check](../tests/packets_typing_standalone_and_improvements.test.js) expects five scripts and a different module path. The page loads seven. Three [CSV feedback checks](../tests/typingpractice_action_feedback.test.js) stop while assembling a function from source text. Their slice now includes unrelated functions. Other failures depend on exact wording, markup or state shape. A failed text match alone does not establish that a control is unusable.
- **Improve the safety net.** Keep checks on required delivery paths. Exercise rendered controls and real inputs in both hosts for focus, typing, retry, completion and resume. Run the same saved result through every return path. That would catch the reproduced issues even when labels, translations or implementation details change.

# AlloFlow UI complexity review 2: structural changes (2026-12-07)

Question asked: what can be deeply enhanced in the UI or UX, reducing complexity while keeping all functionality and clarity? Analysis only. Nothing was built.

This follows `docs/ui_complexity_review_2026-11-23.md`. That review listed small, local changes and could not use a browser. This one looks for places where the same thing is built several times, and it measured the deployed app.

## How it was checked

- **Browser.** The deployed app (`https://alloflow-cdn.pages.dev/app/`, `main` at 9570f74f3b, released 2026-12-07) was driven with Playwright: fresh profile, no AI key, 1366×768 and 390×844. Finished resources came from the Lesson Map's "See a finished lesson (no AI needed)" sample (18 resources). A "control" is a visible button, link, select, input, textarea or summary. "Reachable" means it is inside the viewport and a click at its centre lands on it.
- **Code.** Three read-only reviewers (teacher shell; finished resources and delivery; hubs and tools) read the working tree on `staging`, which includes other sessions' uncommitted work.
- **Labels on each item.**
  - **Measured**: seen in the browser.
  - **Read**: read in source by a reviewer.
  - **Script**: a pattern count with a few samples read. Treat it as an estimate.
  - **Re-checked**: read again by the lead after the reviewers reported.
- **One reviewer claim was rejected.** The header's Teach Live button does open the chooser dialog: ANTI ~49626 passes `startClassSession={() => setShowSessionStartOptions(true)}`.

Line numbers are for the working tree on 2026-12-07 and will drift. "ANTI" = `AlloFlowANTI.txt`. Every item is a proposal: revalidate before building.

Rules applied: keep every feature; main content and primary action first; secondary controls behind ONE disclosure that shows its current values; one name per thing; reuse existing strings (each new string costs 56 language packs); strong features stay visible (owner, 11-23).

## 1. Main finding

A finished resource opens with almost none of the resource on screen. **Measured** at 1366×768, teacher, sample lesson:

| Band (top to bottom) | y range | Controls |
|---|---|---|
| App header | 0-68 | 10 |
| Resource title bar (title, Annotate, List, Documents, Maximize) | ~93-162 | 4 |
| Lesson Map strip, three rows | ~195-358 | 16 |
| "Resource images (N) - upload or draw" fold | ~372-440 | not counted |
| Teacher notes: UDL Goal, "Needs AI" banner, Teacher setup (open) | ~440-600 | not counted |
| **The resource itself starts** | ~600-650 | |
| "Resource N of 18" pager (previous, next, hide) | 690-745 | 3 |

- Reachable controls on that first screen: Adapted Reading 49, Vocabulary 50, Quiz 48, Writing Scaffolds 44, FAQ 48, Lesson Images 57 (25 of them icon-only).
- Adapted Reading shows no line of the passage. Quiz shows no question. The first glossary card starts at about y 620.
- Student view on a laptop: 42 reachable controls, the passage title twice, and the first body line at about y 677, just above the pager.
- Phone (390×844): the Lesson Map strip fills about y 220-660 for a teacher. Neither teacher nor student sees a line of the passage on the first screen.

Every other item in this review is smaller than this one, because this screen is where a teacher spends the lesson.

## 2. Where the density is now

**Measured** unless marked. "11-23" is that review's figure, which was read from code.

| Surface | Now | 11-23 |
|---|---|---|
| Launch Pad, first screen | 12 reachable, 15 in the page; phone 8 reachable | 10 |
| Teacher landing (now the Lesson Map) | 26 reachable: header 11, main 13, floating 2; 8 icon-only | was the full workspace |
| Full workspace landing | 30 reachable of 42; "Show all tools" adds 38 | about 32 in the sidebar |
| Compact header | 10-11 | 8 |
| "Settings & more" open | header 68px → 267px (35% of the screen), 27 header controls, 21 new, 11 of the new ones icon-only | 24 + 3 |
| Header menus | engine pill 4, Start & setup 4, Help 3 | 5-7, 3-4 |
| Header Text dialog (titled "Typography") | 31 | 27 |
| Shared "Reading settings" dialog | 20, same settings | not counted |
| Voice dialog | 8 | 7-11 |
| Lesson Map with a lesson loaded | 136 controls; page 3,588px tall in a 650px scroller (5.5 screens) | did not exist |
| Finished resource, first screen | 44-57 reachable | title bar only was counted |
| Learning Tools / Educator Tools hubs | 53 / 68 controls; 16 / 22 cards; about 18 controls above the first card in each | 15 / 16 above |
| SEL Hub | blocked by a one-button dialog on first open; then 123 controls, about 23 above the first card | 26 above |
| STEAM Lab hub | 204 controls, 15 above the first tile | 17 above |
| Document Builder (**Read**) | 286 buttons, 37 selects, 36 checkboxes; opens with about 27-30 showing | 282 buttons |
| Live dock / Live Class Share (**Read**) | 52 buttons, no folds / 98 buttons | 44 |
| Tools drawing their own back button (**Script**) | 89 STEM + 45 SEL | 88 + 45 |

## 3. Structural changes, in recommended order

### D1. Content-first resource screen

**Evidence**
- Section 1. **Measured.**
- Three ways to move between resources are on screen at once: strip chips, strip ‹ › arrows, the bottom pager. "List" in the title bar is a fourth. **Measured.**
- The same action appears more than once: "Teach Live" in the header and in the strip; "Documents" in the title bar and "Print / Share" in the strip; "Full Workspace" in the header icon, the strip, the map header and the map's More menu. **Measured.**
- One resource has two names on one screen: title "Text Adaptation" with chip "Adapted Reading"; "Glossary" with "Vocabulary & Visuals"; "Assess" with "Check Understanding". **Measured.**
- Below the shared chrome, 13 resource views have 13 toolbars: about 10 Edit labels, 4 exit labels, Edit in a different position in each, whole-resource Regenerate in 2 views. **Read.** The inventory is in section 6.

**Proposal, stage 1 (chrome only)**
- Strip becomes one row: "← Lesson Map (5/6)", a resource picker showing the current name with ‹ ›, and one "More" holding Connect AI, Preview Walkthrough, Teach Live, Print / Share, Full Workspace.
- "Resource images" becomes a row inside Teacher setup or the title bar's menu.
- Teacher setup starts closed and shows its current values on the closed line.
- Keep one of the pager and the ‹ › arrows, not both.
- The title uses the same key as the chip.
- Target: the resource starts by about y 250 on a laptop, and a phone shows passage text on the first screen.

**Proposal, stage 2 (toolbars)**
- One order in all 13 views: [start or preview activity] [view switch] [Listen] [Edit] [Regenerate] [Deliver] [More].
- `KaraokeAudioControls` (`phase_k_helpers_source.jsx` ~6283) is already shared by 11 views and is the place to start. Today 5 views hide its play button and keep their own, and concept sort and DBQ show two Listen buttons. **Read.**

**For**: the largest measured gain; stage 1 removes nothing and needs few or no new strings; phones benefit most.
**Against**: the strip was added recently and on purpose, so shrinking it changes a fresh design; stage 2 is large (104 test files mention `handleToggleIsEditing`; quiz has 13 top-level actions and the reader's tap modes are a mode, not an action).

**Touches**: strip = `view_lesson_map_source.jsx` ~11538-11940 (`data-lesson-map-rail*`); images fold = `resource_image_controls_source.jsx` ~342; pager = ANTI ~52530; title bar = ANTI ~50446-50574.
**Tests**: `lesson_map`, `lesson_map_voice_scope` (rail); `main_resources_wave24_2026_11_20`, `pack_image_fields` (images fold).
**Size**: stage 1 small to medium; stage 2 large.

### D2. One teacher home

**Evidence**
- The Lesson Map is now the default Teacher door, but the choice is kept in four stores under three names: `alloflow_teacher_workspace` (guided | full), `alloflow_lesson_map_mode` (on | off), `alloflow_session_resume.workspace`, and the `guidedMode` / `lessonMapMode` state. **Read.**
- The resume stamp writes `guidedMode ? 'guided' : 'full'` (ANTI ~23390), so a Lesson Map session is recorded as "full". **Re-checked.**
- Reproduced in the browser: choose Teacher (Lesson Map), reload. The Launch Pad offers "Continue last workspace: Teacher - Full Platform", the Teacher card says "Create and adapt lessons in your full workspace", and Continue lands in the full workspace. **Measured.**
- The onboarding coach on the same screen still describes the Teacher door as Guided Mode (`onboarding_coach_source.jsx` ~720). **Read.**
- Header "Guided Mode" sets `guidedMode` and never clears `lessonMapMode`, so its banner would sit in the hidden sidebar. **Read**; the effect was not seen.
- The full workspace has five names: "Full Platform", "Full AlloFlow", "full workspace", "Full Workspace", "Full view". **Read.**

**Proposal**
- Step 1 (fix): the resume stamp records the Lesson Map, and the Launch Pad reads it.
- Step 2: one stored value `workspace: map | guided | full`, read by the Launch Pad, the coach, resume, the header toggle and Start & setup. Migrate the old keys once.
- Step 3: one name for the full workspace.

**For**: a returning teacher lands where they left; one switch replaces three; removes a class of state bugs.
**Against**: saved preferences must be migrated; Guided Mode progress restore depends on the current keys.

**Touches**: ANTI, `host_handlers_source.jsx` ~13841, `view_launch_pad_source.jsx`, `onboarding_coach_source.jsx`, `view_header_source.jsx`.
**Tests**: `launch_pad_roles`, `lesson_map*`, `header_compact*`.
**Strings**: the four Lesson Map door strings are unregistered today, so they need registering either way.
**Size**: step 1 small; steps 2-3 medium.

### D3. One display-settings editor

**Evidence**
- The header Text dialog has 31 controls and the shared "Reading settings" dialog has 20, for the same settings. **Measured.**
- Both write one model, `window.__alloReadingSettings` (ANTI ~21840). Only theme favourites and single-key shortcuts exist in the header copy alone. **Read.**
- The header copy has three names: button "Text", accessible name "Text Appearance Settings", dialog title "Typography". **Measured.**
- Settings are changed in at least 18 places and stored in about 40 localStorage keys. **Read.**

**Proposal**
- Step 1: the header "Text" button opens the shared dialog; add the two missing rows; remove the header copy. No new strings.
- Step 2, later: one Settings home with sections Display, Sound & speech, AI, Language, Lesson defaults, Class & students, Workspace. The header buttons, the engine pill, the Launch Pad utilities and the palette's `open_*_settings` commands become shortcuts into it.

**For**: 31 controls become 20 with headings; one place to maintain; step 1 costs no translation.
**Against**: the shared dialog is built from DOM with `aria-modal="false"`, while the header copy is a focus-trapped React portal that the palette's `open_text_settings` and the help keys `header_settings_text_*` point at. Step 2 is large, and the student and Canvas variants differ.

**Tests**: `header_popovers_a11y`, `header_settings_coverage`, `reading_settings_panel`, `builder_reading_settings`.
**Size**: step 1 small; step 2 large.

### D4. Hubs own the tool chrome

**Evidence**
- An open SEL tool (Coping Toolkit) shows "Back to tools", "Back to SEL tools" and "Close SEL Hub". **Measured.**
- An open STEAM tool (Number Line) shows "← All tools", the tool's own "Back" and "Close STEAM Lab", and its name three times in the first 210px. Its "Teacher controls" panel opens by default and pushes the number line off the first screen. **Measured.**
- SEL: no tool opts out of the standard shell, yet 45 of 72 draw their own back. 41 of those share one identical `header()` template with a raw-English "Back to SEL Hub". **Script**, 8 read.
- STEM: 89 of 151 draw their own back, with 27 label variants and 87 translation keys. `stem.common.back_to_tools` exists and is used twice. 13 tools already guard the button with `embedded`. **Script.**
- STEM tools hold 124,040 key/fallback pairs. 325 phrases have 10 or more keys each (6,325 redundant keys): "Reset" 140, "Menu" 129, "Clear" 102, "Next" 94, "Check" 84, "Read aloud" 72. **Script**, 13 read.
- The host already offers services most tools rebuild: 64 tools construct their own `SpeechSynthesisUtterance`; 4 use `renderTutorial`; 3 use `exploreDifficulty`; none use `saveLocal` while 72 write raw `localStorage`. **Script.**

**Proposal, in this order**
1. Back: remove the tool-level header in the 41 SEL tools by script. In STEM, add one ctx flag (not `embedded`, which also hides the title) and drop the tool's button when the host bar is showing.
2. Listen: reuse `StemListen` in the SEL host.
3. Help and level: optional `registerTool` fields read at the one wrap point.
4. A `stem.common.*` set of about 30 verbs, adopted as tools are touched for other reasons.

**For**: every tool gets the same four controls in the same place; mostly mechanical; no new strings, and the verb set removes strings from 56 packs.
**Against**: each file has four copies; about 44 STEM back buttons need hand edits; it was not established whether station or standalone Cloudflare-link launches show the host bar, and if they do not, the tool's button is the only way out; some languages need different words for one English verb, and pack pruning needs its own gate.

**Tests**: 12 files contain "Back to SEL Hub"; 4 pin `back-tool` / `back-header`; 13 mention the STEM back label or hook.
**Size**: large in file count, small per file.

### D5. A header that does not rearrange

**Evidence**
- "Settings & more" grows the header from 68px to 267px, adds 21 controls (11 icon-only) and moves the compact controls to new positions. Escape does not close it. **Measured.**
- Compact and expanded are two separate trees (`view_header_source.jsx` ~2188 and ~2462). **Read.**
- The command palette holds about 211 commands and opens only by Ctrl/Cmd+K; teachers have no visible way in. It lacks commands for the Student/Teacher toggle, Family Bridge, Speech setup and starting Guided Mode. **Read.**
- AlloBot is drawn over the top-right control in every state captured (section 4). **Measured.**

**Proposal**
- The compact bar stays exactly as it is. "Settings & more" opens a panel under it, grouped Settings / Tools / Help, with labelled rows and the palette's search field at the top. Escape closes it.
- Reserve a slot for AlloBot so it never covers a control.

**For**: nothing moves when the panel opens; icon-only controls gain labels; the palette becomes discoverable.
**Against**: tour steps target the expanded header (`tour-header-settings/tools/utils/actions`); a visible palette trigger needs one label; four commands must be added first.

**Tests**: `header_compact*`, `header_engine_status`, `view_header_reflow_a11y`.
**Size**: medium.

### D6. One "Deliver" flow

**Evidence**
- Delivery is built five times: Documents menu, full-pack card, Lesson Map step 4, Guided Mode readiness, Teach Live dialog. `openExportPreview(` has 32 call sites in 6 files; `setShowSessionStartOptions(true)` has 18. **Read.**
- The Document Builder door has 8 names ("Documents", "Document Builder", "Print / Share", "Print / PDF / Word", "Save / Deliver", "Open package builder" and others). The homework link has 5. **Read.**
- A finished single resource has no visible route to a homework link or to Share & Collect. `view_header_source.jsx` 318-319 takes `createHomeworkAssignmentLink` and `openRecentQrShares` and never uses them. **Re-checked.**
- The builder's Format choice (PDF / Worksheet / HTML / Slides) sits inside the closed "Document settings" panel, and the primary button reads "Print / Save as PDF" for both print and worksheet. **Read**, from defaults at `view_export_preview_source.jsx` ~3791.
- 24 per-view "Download … HTML" hooks with about 15 label variants and no shared helper. **Re-checked** for the count.

**Proposal**
- One Deliver sheet opened by the existing Documents button. It asks who it is for (class now / students later / paper or file / LMS), then how. The full pack, Lesson Map step 4 and Guided Mode render the same component. Reuse `fullpack.delivery_*` and `lesson_map.deliver_*`.
- In the builder, show the Format control beside the primary export button.
- One "Offline copy" item with a type parameter replaces the per-view download labels.

**Must keep**: role gates (independent and parent get no LMS or QR), quiz-only QTI, Homework QR expiry, hosted versus self-contained links, and the Drive / Google Form / H5P / docx / odt routes inside the builder's Export menu.

**For**: one vocabulary for delivery; the homework link becomes reachable from a resource.
**Against**: this direction has been reversed once. The 11-23 Documents menu put Homework QR and Share & Collect first; the menu is flat again and `tests/documents_menu_one_door.test.js` asserts "no Student QR clutter". **Needs an owner decision before any build** (section 8).

**Size**: large.

### D7. One hub component

**Evidence**
- About 18 controls sit above the first card in both the Learning and Educator hubs: Reading settings, Listen, Close, Search, Favorites, Manage favorites, role select, 5 section chips, 5 quick-access items, Collapse section. **Measured.**
- The two hubs are the same code twice, with every card hand-written and filtering done by scraping the DOM. The Leadership Hub is already data-driven. **Read.**
- At least seven catalog browsers are hand-built: Educator, Learning, STEM, SEL, Test Prep, Leadership, `library.html`. **Read.**
- Lumen has three names: "Lumen", "Lumen Study", "Lumen Research Canvas". **Read.**

**Proposal**: one data-driven hub for Educator and Learning first (card array, same `data-hub-*` hooks), built with the 11-23 item M5 layout: search, chips and one strip showing; role picker and Manage favorites behind "More options". Later, share the card and search row with STEM and SEL, which keep their own extras.

**For**: one place to fix; M5 comes with it.
**Against**: per-card launch handlers differ; `hub_personalization` reads live DOM titles.

**Tests**: `hub_personalization`, `hub_filter_behavior`, `educator_hub_modal_runtime_a11y`, `learning_hub_modal_runtime_a11y`, `educator_hub_role_scope`, `learning_hub_ai_only_cards`.
**Size**: medium.

### D8. One live console

**Evidence (Read; no live backend was available)**
- Two parallel live systems: session-code live (dock, 52 buttons, no folds) and Live Class Share (98 buttons). Each links to the other.
- Seven concepts exist in both under different names: quick check, groups, timer, send a page, pacing, ending, join card.
- "Present" means four things.

**Proposal**: one console with fixed sections (Join, Push, Check, Groups, Timer, End) whose contents depend on the connection. Start by aligning labels and section order across the two docks.

**For**: teachers learn one layout.
**Against**: cannot be tested here; the two backends differ in what they can do.

**Size**: large. Lowest priority.

## 4. Defects seen in the browser

All **Measured** on the deployed app.

| # | What | Where |
|---|---|---|
| 1 | AlloBot is drawn over the top-right control: "Settings & more" (compact), "Collapse" (expanded), "More" (phone), and STEAM Lab's More and Close. The controls still receive clicks. | every state captured |
| 2 | The "Saved to device" chip covers the previous-resource link in the bottom pager. | finished resource |
| 3 | A returning Lesson Map teacher is sent to the full workspace. | D2 |
| 4 | After the sample lesson loads, the first screen is nearly identical to the empty state: the lesson is below the fold. | Lesson Map |
| 5 | SEL Hub opens behind a "Choose what to keep and share" dialog. It is keyed in `sessionStorage`, so it returns every browser session (**Read**). | SEL Hub |
| 6 | A just-opened SEL tool shows "You have unsaved changes". Seen, not investigated. Fixed in the working tree: F4, section 12. | Coping Toolkit |
| 7 | Escape does not close "Settings & more". | header |
| 8 | The Reading tools button shows to a teacher who has no reading content yet. | teacher landing |
| 9 | "Cloudflare links (147)" is on the hub's first view. The code shows it to every role (**Read**). | STEAM Lab hub |

## 5. Smaller items found on the way

**Read** unless marked.

- Student reader: read-aloud and reading help appear as Read, Word meaning, Word sounds, Practice, Immersive Reader, Full-page, Aa Display, Original/Adapted/Both, Listen, Audio Read-Along, Read & reflect, plus the Student tools button and two more in the Save card (**Measured**). Reading supports now live in about 7 places.
- "Save audio" means two things: `common.save_audio` in 11 views and `simplified.save_audio` in the reader, beside "Download Audio".
- Reading level is set in the generator and again in the finished reader, three levels down (Teacher setup, then Teacher tools, then "Adjust text complexity").
- Test Prep: about 27 controls above the first pack; "In progress only" and "Started only" apply the same filter (checkbox removed in the working tree: F3, section 12); 143 `useState` in one component.
- Long flat tab bars in SEL tools: mindfulness 31, howl 27, emotions 25, advocacy 25, selfadvocacy 23. Only Zones has "More (N)" (**Script**).
- Mega menus are each solved differently: Printing Press shows 12 then "Show all", Road Ready shows 75 in 8 open groups, BirdLab shows all cards with chips, FisherLab uses areas and tabs.
- Roles: the XP pill shows to teachers in the expanded header; Family and Independent get "Re-run Setup Wizard"; a student's "?" has no menu.
- Guidance: 10 systems remain (the "Two roads" dialog went, the Lesson Map coach arrived). The arbiter `_alloGuideOnScreen` gates only the help tip and the bot intro.
- Bottom centre can hold up to seven different bars. Three "Return to…" pills remain.
- Voice Access is offered twice on the Launch Pad.
- Loader list: `stem_tool_forge.js` is listed twice; `stem_tool_timeline.js` is on disk but not loaded.
- The STEM plugin key includes the tool's tab, so a tool's `useState` resets when its sub-view changes (113 of 151 tools use `useState`).

**Names for one thing**

| Thing | Names in use |
|---|---|
| Setup wizard | Quick Start, Guided Quick Start, Setup Wizard, Re-run Setup Wizard, Quick Start Wizard, Start the lesson wizard |
| AI settings | AI, AI setup, AI Settings & Model Diagnostics, AI Model, Open AI settings, Active Engines |
| Display settings | Text, Text Appearance Settings, Typography, Reading settings, Reading & Display Settings |
| Educator tools | Educator tools, Educator Tools, Professional tools, Specialist |
| "Walkthrough" | the lesson preview and two observation tools |

**English in every language**
- Launch Pad: 7 keys, including `teacher_map_desc`, `teacher_map_link`, `door_family_map_desc`, `learn_independently_map_hint`.
- Reading tools button: 4 keys. Header: `common.home`, `common.more`. Project Settings: 2.
- Teach Live dialog: 16 strings.
- Reader offline-copy labels (`view_simplified_source.jsx` ~7747-7786); Document Builder ribbon tab names and format labels; Test Prep tab names; the palette's "No matching commands."

## 6. Toolbar inventory (teacher, finished resource)

**Read**, in source order. The title bar above every view except adventure and zen mode holds: title, stale badge, Annotate, List, Documents, Maximize.

| View | Top-level actions | Edit | Listen | Regenerate | Print / export |
|---|---|---|---|---|---|
| Adapted reader | Read, Word meaning, Word sounds, Explain, Practice▾, Immersive Reader, Full-page, Aa Display▾ | "Edit text", 2 levels down | "Listen" + "Audio Read-Along" | in rigor check | Display▾, then Reading Copy HTML |
| Quiz | Preview as student, Export QTI, Portfolio HTML, "Settings, preview and export", Launch live, Present questions, Edit, Review game, 5 more games | mid-row | shared bar + per item | per item | QTI, portfolio |
| Glossary | search, tier filters, Sort, Tools▾, Present & Export▾ | inside Tools▾ | per term | per example | Present & Export▾ (6) |
| Lesson plan | Edit, Listen, Save audio, Print / PDF, Print 1-page summary, 2 downloads | first | own | none | 3 print, 2 HTML |
| Timeline | Preview Activity, Edit Sequence, mask modes, reveal, Listen to sequence, Revise | second | own | "Revise" | portfolio |
| Concept sort | Preview Activity, Listen, Read aloud / Save audio, reasoning, portfolio | none (always inline) | two buttons | per card | portfolio |
| Brainstorm | portfolio, Read aloud / Save audio, Edit Activities | last | shared bar + per card | per card | portfolio |
| FAQ | Add question, Undo, Edit FAQ, Play all, Collapse / Expand, Self-Check Mode, study HTML | third | "Play all" | none | study HTML |
| Outline | View diagram, Listen, Study Sheet HTML, View in 3D, Free Forms, Edit Text, Regenerate | sixth | own | yes | study HTML |
| Image | Listen to description, description toggle; bottom bar: Download, Replace, Find, Regenerate | description only | own | yes | Download |
| Math | Read aloud / Save audio, portfolio | per problem | shared bar + per problem | none | portfolio |
| DBQ | Print Packet, Listen, Read aloud / Save audio, timer | none | two | none | Print Packet, portfolio |
| Sentence frames | Read aloud / Save audio, Reset, Listen draft, Copy, Portfolio, mode switch, Add, Edit Scaffolds | last | shared bar + draft | rubric only | portfolio |
| Analysis | Listen, Save audio, brief, Download Audio, Edit | last | own | "Recheck" | brief, audio |

Share appears in no view toolbar.

## 7. Status of 11-23 items

| Item | Now |
|---|---|
| S1, S3, S4, S5, S6, S8, S9, S10, S11, S12 | Built, still in the tree. S9: Live Class Share added a fourth join card with its own labels |
| S2 | Not re-checked |
| S7 | Not re-checked (Packets site) |
| "Two roads" dialog | Gone |
| M1 Documents button on a finished resource | Built (`data-output-documents-toggle`); seen in the deployed app; absent in adventure |
| M2 SEL Hub first view | Built |
| M3 STEM top bar | Built; AlloBot covers its More and Close |
| M4 Source panel | Built as the owner revised it |
| M5 Hub controls | Not built (D7) |
| M6 SEL tab bars | Not built; counts unchanged |
| M7 Live dock | Not built; 52 buttons now |
| M8 Glossary toolbar | Not built; Edit still inside Tools▾ |
| M9 Reader teacher tools | Not built; "Save audio" now collides in 11 more views |
| M10 Lesson Board | Appears built (`data-board-customize`); not read in full |
| M11 Mega menus | Partly, three different ways |
| M12 Teach Live | Mostly done: every entry opens one dialog with a recommended card and an "Other ways…" fold. Backend wording remains |
| M13 Text popover | Not built; 31 controls now (D3) |
| M14 Documents menu | Reversed on purpose; pinned by `tests/documents_menu_one_door.test.js` |
| M15 Concept sort icons | Not built |
| M16 Return pills | Not built; still three |
| M17 Generator panels | Not built (Math 10, DBQ 11, Image 9) |
| Large: one toolbar, one back button, stable header, shared slots, Word Sounds, naming | None built (D1, D4, D5) |
| Paper from a finished resource | 3 clicks now (was 5) |
| Document Builder hard-coded English buttons | 0 found by script (was about 122) |

## 8. Decisions for the owner

1. **D6 Deliver.** Should a finished resource offer a homework link and Share & Collect from its Documents button? The 11-23 build said yes; the menu was later made builder-only and a test pins that. Recommendation: yes, as a second step inside one Deliver sheet (audience first), so the first view stays as short as today's menu.
2. **D1 strip.** Is one row acceptable for the Lesson Map strip on a resource, with Teach Live, Print / Share and Full Workspace under "More"? Recommendation: yes. Each has another visible home on the same screen.
3. **D1 pager.** Keep the bottom pager or the strip's ‹ › arrows? Recommendation: keep the arrows beside the picker for teachers and the bottom pager for students, who have no strip.
4. **D2 name.** Which single name for the full workspace? Recommendation: "Full Workspace", which the Lesson Map strip already uses.
5. **D5 AlloBot.** Reserve a slot in the header row, or move the bot below the header? Recommendation: reserve the slot, so the header's last control ends before the bot. The bot sits at x 1278-1342, y 20-84 on a 1366px screen; directly below the header it would cover the title bar's Documents and Maximize buttons.

## 9. Recommended order

1. D1 stage 1, the D2 step-1 fix and D3 step 1. All are small, visible on every lesson, and need few or no new strings.
2. D4 step 1 for the 41 SEL tools (scripted), then the STEM flag.
3. D5 and D7.
4. D1 stage 2, after a decision on D6, since Deliver is one of the toolbar slots.
5. D8 when a live backend is available to test against.

## 10. Not determined

- Anything in a live session; the Document Builder, Guided Mode and Quick Start in a browser; translated UI; widths other than 1366 and 390.
- Uncommitted work in the tree was read but not run: the browser saw `main` as deployed.
- AI-generated resources: only the built-in sample lesson was opened (6 of its 18 resources at laptop size).
- Whether station or standalone launches show the STEM host bar.
- How many of the duplicate STEM keys are registered in the language packs.
- Word Sounds default-view control count; whether the quiz's duplicate buttons render together; whether the glossary "words to use" select is still doubled.
- What the app tour does when the Lesson Map hides the sidebar.
- **Script** counts were sample-read only.

## 11. Evidence

`C:\tmp\ui_deep_review_1207\`

- `browser\run1_desktop` … `run14_tools`: a PNG and a JSON control list for each state. Finished resources are in `run7_resources`, student and phone in `run8_student_desktop` and `run9_phone`, the return visit in `run10_return`, hubs in `run11_hubs`, settings dialogs in `run12_text_labs`, tools in `run13_tools` and `run14_tools`.
- `browser\measure.cjs` and `steps_*.cjs`: the read-only measurement scripts. Run as `node measure.cjs <repoRoot> <stepsModule> <outDir> [width] [height] [mobile]`.
- `laneA\report.md` (shell), `laneB\report.md` (resources and delivery), `laneC\report.md` (hubs and tools): the reviewers' full reports and their count scripts.

## 12. Build status (2026-12-07, uncommitted)

The owner asked for every clear defect that needs no judgment call. Each candidate was re-checked in the working tree first. Two qualified and were fixed (F1, F2). The owner then approved two recommendations, which were built the same day (F3, F4). The rest need a choice and were left.

**Fixed**

| # | Fix | Files |
|---|---|---|
| F1 | Return visit (D2 step 1, defect 3). The resume stamp now records a Lesson Map session as the guided door, not as "full", and re-stamps when the map is switched on or off. The Launch Pad names what Continue will open: "Teacher - Lesson Map" unless the teacher switched the map off, then "Teacher - Guided Mode". No new strings (`lesson_map.title` is registered). | `AlloFlowANTI.txt`, `view_launch_pad_source.jsx` + module and 3 mirrors |
| F2 | Starting, resuming or restarting Guided Mode from the header now leaves the Lesson Map. Before, the map kept hiding the sidebar that holds the Guided banner, so the teacher got a toast and no visible change. | `view_header_source.jsx` + module and 3 mirrors |
| F3 | Test Prep, Explore packs (owner approved 2026-12-07). The "In progress only" checkbox is removed. It applied the same filter as "Started only", and ticking it with "Not started only" gave an empty list. The two buttons stay. | `test_prep_hub_source.jsx` + module and 3 mirrors |
| F4 | SEL hub, defect 6 (owner approved 2026-12-07). Opening a tool no longer shows "Unsaved changes". The tool-open counter is out of the list that marks the hub as changed. It is still saved to the device and goes into the next project save. Tool data, snapshots, saved artifacts and XP still mark the hub as changed. | `sel_hub/sel_hub_module.js` + 3 mirrors |

- F1 moved the two Lesson Map `useState` lines up beside the resume state in `AlloFlowANTI.txt`. The stamp effect lists `lessonMapMode` as a dependency, and a dependency array is read during render, so the state must be declared first. A test pins the order.
- Tests: new `tests/lesson_map_resume_workspace.test.js` (15 cases, runs the real stamp effect and the real label code); `tests/header_guided_roles.test.js` (+6 cases); `tests/launch_pad_roles.test.js` (1 expectation updated, +3 cases, on the mounted component). These and `onboarding_host_flow` pass: 93 of 93.
- The ten neighbouring files (`header_compact*`, `lesson_map*`, `guided_exit_resume_discoverability`, `onboarding_host_flow`) pass. `guided_host_wiring` has 2 failures that assert on `view_guided_mode_banner_source.jsx` and `view_full_pack_run_source.jsx`, which this work did not touch.
- **Not done:** `node build.js` was not run, so `App.jsx` and `desktop/web-app/src/AlloFlowANTI.txt` do not have F1's shell half yet. That mirror already differed from the root by 476 lines of other sessions' work before this edit. Neither fix was seen in a browser: the machine had 0.4 GB of free memory, and the deployed shell cannot load local modules.
- F3 was rebuilt with `node _build_test_prep_hub_module.js --compile-only`. The rebuilt module differs from the previous build only in the removed checkbox lines; no pack or manifest file changed. `tests/test_prep_hub_study_tabs_smoke.test.js` now drives the "Started only" button where it used the checkbox. Five Test Prep hub test files: 90 of 91 pass. The one failure (`test_prep_hub_study_tools`, workshop self-check count 4 where 3 is expected) is the same on the pre-edit module.
- F4: new `tests/sel_hub_unsaved_ignores_tool_open.test.js` (9 cases, runs the real effect; the same check reports "changed" on the pre-edit file). The four-copy parity check passes. Of the 22 `sel_hub_*` test files, 18 pass. The 4 that fail (`shell_i18n`, `controls_a11y`, `teacher_split_export`, `review_browser`) assert on text or anchors that are equally missing in the pre-edit copies; `review_browser` was not re-run against the pre-edit file.
- F3 and F4 were not seen in a browser either.
- Pre-edit copies of every touched file: `C:\tmp\ui_deep_review_1207\fixes\pre\` (F1, F2) and `C:\tmp\ui_deep_review_1207\fixes\pre2\` (F3, F4).

**Re-checked and left, with what the check found**

| Item | Finding | Why it was left |
|---|---|---|
| Defect 2, save chip over the pager | The chip hides itself a few seconds after a save and passes clicks through, so the cover is brief. | Moving it is a layout choice. Owner agreed to leave it (2026-12-07) |
| Onboarding coach wording | Its "Open Guided Mode instead" is correct when the map is switched off, because the coach does not turn the map back on as the Launch Pad does. | The two doors behave differently; that is D2 |
| `stem_tool_forge.js` listed twice | No effect at run time: STEM tools load one at a time when opened. | Cosmetic; the second entry carries a deliberate comment |
| Defect 4, sample lesson below the fold | The map switches to its lesson branch and shows a banner in the working tree. | What to scroll to is a design choice |
| Defects 1, 5, 7, 8, 9 | Unchanged. | Each needs a decision (section 8) or changes intended behaviour |
| Unregistered strings | Registering them changes nothing a user sees until the language packs are re-run. | Belongs with a translation pass |

## 13. Accessibility pass (2026-12-07, uncommitted)

**How it was checked.** Six read-only browser runs on the deployed app (`main` 9570f74f3b) with Playwright and axe-core 4: the teacher journey at 1366x768, detail probes, and a 320 px wide run (the WCAG reflow width, the same as 400% zoom). Each screen got an axe scan (WCAG 2.0 to 2.2 A and AA, plus best practice), a Tab walk that records where focus lands and what covers it, and counts of small targets, heading skips and running animations. Scripts and results: `C:\tmp\ui_deep_review_1207\a11y\`.

**What passed.** No A or AA axe violation on the Launch Pad, Lesson Map, both hubs, SEL Hub, STEAM Lab or full workspace beyond the items below. Contrast is clean in light, dark and high-contrast themes on the resource screen. Reduced motion stops every animation. The text-spacing test clips nothing. Nothing scrolls sideways at 320 px. The Learning and Educator hub dialogs trap focus and return it to their trigger. Every focus stop had a visible indicator and a name.

**Fixed (owner asked for everything that needs no decision)**

| # | Finding in the browser | Fix | Files |
|---|---|---|---|
| A1 | Test Prep Hub: the tab bar got 10 to 12 px of the 52 px it needs on the Explore tab, at every window height from 600 to 1080. The tabs took focus but could not be seen. | `shrink-0` on the tab bar. With the class applied on the deployed page the bar measures 53 px on every tab, at 600, 768 and 1080 px high and at 320 px wide. | `test_prep_hub_source.jsx` |
| A2 | Test Prep Hub: the "IT, Cloud, Business & Trades" goal card cut its exam list off 100 px past the card (129 px at 1024 wide, 179 px at 320). The list has no spaces to wrap at. | `w-full break-words` on the card subtitle. No overflow at 1366, 1024 or 320 with the classes applied on the deployed page. The card grows taller to hold the text. | `test_prep_hub_source.jsx` |
| A3 | Previous and Next resource arrows were 22 and 23 px wide. axe: target size, serious. | `min-w-6 justify-center`. Both measure 24x44 and axe clears. | `view_lesson_map_source.jsx` |
| A4 | Heading levels skipped: h2 to h4 at "Adapted text · Target Level", and h1 to h4 at the student save panel title. | `aria-level` 3 and 2 on those two headings. The tags stay h4 because the app styles h1 to h3 differently from h4, so changing the tag would change the font and colour. axe heading-order clears on the resource screen. | `view_simplified_source.jsx`, `view_student_save_adventure_source.jsx` |
| A5 | The AI Guide button's `aria-controls` named a panel id that no element had. axe: critical when the guide is open. | The guide panel (open and collapsed forms) now carries `id="udl-guide-panel"`. | `view_misc_modals_source.jsx` |
| A6 | Phones: no h1 on the page. The compact header hid the brand mark that holds it with `display: none`. | The brand mark is now hidden from sight only. The h1 is back for screen readers; header height and page width are unchanged at 320 px. | `view_header_source.jsx` |
| A7 | "Settings & more" removed itself when pressed and focus fell to the page body. | The compact and expanded headers each render their own toggle. After a keyboard toggle, focus now moves to the other one. It does nothing if the toggle was not the focused control. | `view_header_source.jsx` |
| A8 | Choosing a role on the Launch Pad, and "View resource" on the Lesson Map, left focus on the page body. The next Tab went to AlloBot's controls and the skip links came seventh. | New rule in the shell: 300 ms after a role is chosen or the Lesson Map switches between map and resource, if focus is on the body and no modal is on screen, focus moves to the main region (the same target as the "Skip to Content" link). | `AlloFlowANTI.txt` |

- All six modules were rebuilt and mirrored. Each rebuilt module differs from its previous build only by these lines. No Test Prep pack or manifest file changed.
- A8 is in `AlloFlowANTI.txt` only. `node build.js` has still not been run, so `App.jsx` has neither A8 nor F1's shell half.
- Tests: new `tests/a11y_keyboard_and_structure_2026_12_07.test.js` (22 cases). It runs the real shell effect and mounts the real header. Against the pre-edit copies, the 14 cases that depend on a fix all fail.
- Neighbouring tests: 50 files for the touched modules; 35 pass. The other 15 hold 44 failing cases, and the same 44 fail against the pre-edit copies (run through `C:\tmp\ui_deep_review_1207\a11y\baseline\vitest.pre3.config.mjs`, which serves the pre-edit files). Test Prep hub files: 90 of 91, the same one failure as before.
- A1 to A4 and A6 were confirmed in a browser by applying the same classes or CSS to the deployed page. A5, A7 and A8 are JavaScript in the working tree and were not seen in a browser.
- A8 picks the main region as the place focus goes. A keyboard user may see the focus outline around the whole main area after a screen change, as happens today after "Skip to Content".
- Pre-edit copies: `C:\tmp\ui_deep_review_1207\fixes\pre3\`.

**Corrections to what was first reported**

- "Switching to Full Workspace or Student View already moves focus to the main content" was wrong. The test script's own mouse click put focus there. No such code existed, which is why A8 is a new rule and not a reuse.
- "Hub dialog names start with an emoji" was wrong. The emoji is already hidden from screen readers; the measuring script read visible text.
- "Focused reading controls are covered on the resource screen" at desktop width did not repeat on a second run. It is confirmed only at 320 px (below).
- The 19 px tall "Enter Language…" field passes: axe accepts it under the spacing exception.

**Decisions built (owner approved the recommendations)**

| # | Decision | What was built | Files |
|---|---|---|---|
| A9 | Resource strip at 320 px (was decision 1) | The strip is sticky from 640 px up only (`sm:sticky sm:top-0`). Below that it scrolls away with the page. The one-row collapse stays with D1. | `view_lesson_map_source.jsx` |
| A10 | Launcher over the reading area on phones (was decision 2, part c) | Below 768 px the reading area (`#allo-resource`) gets 4.75rem of bottom padding and the same scroll padding. Content can scroll clear of the Reading tools / Student tools launcher, and a control that scrolls into view on focus stops above it. The rule lives in the launcher's own style block, so it applies only where the launcher is on the page. | `view_fab_stack_source.jsx` |
| A11 | Escape on the expanded header (was decision 3) | Escape on a control in the expanded header collapses it, saves the choice like the toggle does, and puts focus on "Settings & more". It does nothing when a header menu or popover is open, in a text field or drop-down, in help mode, while the app tour is on screen, with a modifier key held, or when another handler already used the key. The "Less" button now carries `aria-keyshortcuts="Escape"`. No new text. | `view_header_source.jsx` |

- Measured at 320x640 on the deployed app, 44 focus stops on the teacher resource screen. Before: 22 stops under the strip, 6 off screen, 6 under the launcher. Strip not sticky: 0, 0 and 8. With the padding as well: none covered.
- The A10 rule itself, in Student View (40 stops): 8 stops under the launcher before, 1 after. The one left is a button that is already inside the reading area when it takes focus, so the browser does not scroll. It is half covered and can be scrolled clear, which was not possible before. Two more stops are covered by the glossary's own pop-up; that is a separate, older issue.
- On the Lesson Map at 320 px, 2 of 23 stops (the request box and Dictate) sit under the launcher. The same rule applies there; it was not measured there.
- A9 uses two Tailwind classes that are not in the last built stylesheet. Tailwind scans the built modules, so the next web build adds them. Until that build, the strip does not stick at any width.
- A11 was tested by mounting the real header (16 cases). It was seen in a browser only after the release (see the live-build notes below).
- Tests: `tests/a11y_keyboard_and_structure_2026_12_07.test.js` now has 40 cases. Against the pre-edit copies, the 5 new cases that depend on a fix fail.
- Neighbouring tests: 100 files for the three modules. 91 cases failed; against the pre-edit copies (`vitest.pre4.config.mjs`) 109 fail. Two failed only with the new files. One was A11's: an existing test forbids the text `role="menu"` in the header source, and the Escape guard's selector contained it. The selector was reworded and that file passes. The other is `export_parity_wave4_unblock_slides_standalones`: the printable Lesson Map page now says `lang="en"` where the test expects `lang="es"`. That comes from another session's print-page change, not from this pass.
- The Lesson Map and header sources were being edited by another session at the same time. Both sources differ from the pre-edit copies only by the lines above. The Lesson Map module also holds that session's changes.
- Pre-edit copies: `C:\tmp\ui_deep_review_1207\fixes\pre4\`.

**Correction: AlloBot has no edge tab**

Decision 2 recommended "start AlloBot tucked into its edge tab (the control exists)". That was wrong. "Tuck into edge tab" belongs to the Reading tools / Student tools launcher. AlloBot can be dragged and can be hidden, and has nothing else. The owner then chose the corrected option: rest AlloBot below the header on phones.

**A12. AlloBot's phone resting spot (built)**

- Measured on the deployed app at 320, 390, 600 and 700 px wide: in its default corner (24 px from the right, 20 px from the top) AlloBot covers fixed header buttons at every one of those widths. At 320 to 600 px they are "Switch to Full Workspace" and "More"; at 700 px "Switch to Full Workspace" and "Start & setup", and three buttons in Student View.
- Below 768 px, while AlloBot is still in that default corner, it now rests 10 px inside the top of the reading area (`#allo-resource`). At the same four widths that spot covered nothing fixed: either nothing, or one control that scrolls with the content.
- It is a render-time offset in `allobot_source.jsx`, like the existing lift for the generation hologram. The stored position stays `{x: 24, y: 20}`, so a wider window gets the corner back.
- A spot the user chose by dragging or with the arrow keys is kept at every width. Dragging and arrow keys start from where AlloBot is seen.
- It follows the reading area when the header or toolbars above it change height.
- It stays in the corner when there is no reading area on screen, or when the reading area starts below mid-screen. That happens with the header expanded on a phone (the header is then 573 to 841 px tall) and on a landscape phone. With the header expanded at 700 px, AlloBot still covers "Collapse".
- Desktop is unchanged. The desktop overlap is D5.
- Tests: 14 new cases in `tests/allobot_runtime_behavior.test.js`, which mounts the real component (79 of 79 pass). Against the pre-edit file 7 of them fail. Across the 28 test files that read the AlloBot files, 10 cases fail, and the same 10 fail against the pre-edit copies (`vitest.pre5.config.mjs`).
- An existing test pins the exact text of the arrow-key code; the first version of this edit broke it, and the edit was reshaped to keep that text.
- Before the release it was not seen in a browser: the deployed app could not load the working tree. It was seen there afterwards (see the live-build notes below).
- Pre-edit copies: `C:\tmp\ui_deep_review_1207\fixes\pre5\`.

**A9 to A12 on the live build (released the same day, `main` 66c1a2ce66)**

Four browser runs on the deployed app after the release: 320x640, 390x640 and 700x900 as a phone, and 1280x800 as a desktop. No page errors in any run. Logs and screenshots: `C:\tmp\ui_deep_review_1207\a11y\run10_live*`.

- A9: the resource strip is `static` at 320 and 390 px, and `sticky` at 700 and 1280 px.
- A10: the reading area has 76 px of bottom padding and scroll padding at 320, 390 and 700 px, and its usual 32 px at 1280 px.
- A11: with the header expanded and focus on a control inside it, Escape collapsed the header at all four widths and focus moved to the header's toggle. A second Escape did nothing.
- A12: AlloBot rested 10 px inside the top of the reading area at 320, 390 and 700 px, in the Lesson Map, a teacher resource and Student View. It covered no fixed control. The saved position stayed `{x:24, y:20}`.
- A12, what it sits on: controls that scroll with the content. At 320 px it covers the right half of the strip's "Next resource" arrow. In the Lesson Map with a lesson loaded it covers part of "View latest" (320, 390 px) or "Chat with AlloBot" (700 px).
- A12, limits confirmed: with the header expanded AlloBot went back to the corner; at 700 px it then covers "Collapse". At 1280 px it stays in the corner and covers "Settings & more" (D5, still open).

**Still open**

| # | Finding | Options | Recommendation |
|---|---|---|---|
| 4 | SEL Hub and Test Prep put a second `main` and `banner` landmark inside their dialogs (axe best practice, not a WCAG failure). | Change them to plain regions; or leave. | Leave (owner agreed). |
| 5 | Test Prep Hub at 320 px: its header takes 345 px of 640. | Collapse the read-aloud speed and text size controls behind one button on phones; or leave. | With the Test Prep density item in section 5 (owner agreed; not built). |
| 6 | Nobody has listened to this with a screen reader in this pass. | A 30 minute pass with NVDA on the teacher journey. | A person needs to do this before the next release; automated checks cannot judge what is announced. |

**Not checked:** screen reader output; individual tools inside SEL and STEAM (the script clicked a background button instead of a tool); the hubs at phone width; Windows forced-colors mode; the working tree as a whole in a browser.

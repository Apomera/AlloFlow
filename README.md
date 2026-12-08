<div align="center">
  <img src="./rainbow-book.jpg" alt="AlloFlow open-source AI classroom assistant logo" width="150"/>

  # AlloFlow (v1.2)
  **Adaptive Levels, Layers, & Outputs ➔ Flexible Learning Options for Whole-Student Education**

  [![License: AGPL v3](https://img.shields.io/badge/License-AGPL_v3-blue.svg)](LICENSE)
  [![Local-First Architecture](https://img.shields.io/badge/Architecture-Local--First-brightgreen.svg)](#-local-first-desktop-and-school-box)
  [![Privacy: FERPA-aligned deployment](https://img.shields.io/badge/Privacy-FERPA--aligned_deployment-red.svg)](#-privacy--ferpa-aligned-deployment)
  [![Accessibility: WCAG 2.2 AA-oriented](https://img.shields.io/badge/Accessibility-WCAG_2.2_AA--oriented-blue.svg)](#-accessibility)
  [![UDL Aligned](https://img.shields.io/badge/UDL-Aligned-purple.svg)](#-udl-alignment)
</div>

---

## 🚀 What is AlloFlow?

AlloFlow is an **open-source, privacy-first AI classroom assistant and instructional differentiation engine** built for educators, special education teams, and school psychologists. Use the keyless Google-managed Gemini Canvas path with no installation, or run AlloFlow Desktop for a local-first teacher-laptop workflow.

For reading, start with the selected original text and add optional supports. Create an adapted companion when it serves the learning goal, keeping the original available alongside it. AlloFlow also creates learning activities and other differentiated resources.

**No AlloFlow software subscription. Local classroom flows can run without student accounts or required PII. Cloud-provider terms, data handling, and costs depend on the deployment you choose.**

**Official AlloFlow website:** [apomera.github.io/AlloFlow](https://apomera.github.io/AlloFlow/)

**Official source repository:** [github.com/Apomera/AlloFlow](https://github.com/Apomera/AlloFlow)

**Official project facts:** [apomera.github.io/AlloFlow/about.html](https://apomera.github.io/AlloFlow/about.html) &mdash; maintained identity, version, license, privacy boundaries, and guidance for distinguishing the canonical project from forks.

**Search identity:** AlloFlow is a free open-source AI classroom assistant for differentiated instruction, UDL, accessibility, AAC communication, STEM/SEL tools, RTI, and local-first school deployments.

**Current inventory (verified November 29, 2026):** the repository registry check reports 154 STEM tool registrations and 72 SEL tool registrations; the STEM directory contains 152 plugin files. The broader July 3 codebase review remains the dated source for architecture and size estimates. AlloFlow Desktop is the everyday local-first path, while the Docker School Box stack is optional server/appliance infrastructure. See [docs/codebase_review_2026-07-03.md](./docs/codebase_review_2026-07-03.md), [docs/code_size_inventory_2026-07-03.csv](./docs/code_size_inventory_2026-07-03.csv), [docs/competitive_positioning_review_2026-07-03.md](./docs/competitive_positioning_review_2026-07-03.md), and [desktop/README.md](./desktop/README.md).

🔗 **[Launch AlloFlow](https://apomera.github.io/AlloFlow/launch.html)**

---

## ⚡ Quick Start

Start with whichever door fits your setup today:

### Door 1 — Offline Packets (no AI, no account, works offline)
- Open **[Quick Practice & Checks](https://apomera.github.io/AlloFlow/packets.html)** to run an Adaptive Sound Skills Check, Adaptive Word Reading Check, 1-minute literacy CBM fluency check, math fact practice, or Word Sounds packet in minutes. Files run locally with `connect-src 'none'` and return results as CSV or sealed QR — no logins and nothing stored on AlloFlow servers.

### Door 2 — Lesson Map (connected UDL lessons, with optional AI)
1. **[Click to launch](https://apomera.github.io/AlloFlow/launch.html)** — opens the Gemini Canvas path (eligible Google account required; built-in Gemini AI) or the standalone browser app.
2. **Enter the Teacher door** to open **Lesson Map** (the default teacher workspace). Click **See a finished lesson (no AI needed)** to inspect a complete Photosynthesis example pack before doing any work.
3. **Bring your lesson text** in Step 1, or choose **Read original with supports** to keep the grade-level text primary with word-by-word read-aloud, focus tools, and optional inline word explanations (opening the original requires no AI call).
4. **Add purposeful supports** — vocabulary & visuals, quick checks, writing starters, or an adapted preview companion kept alongside the original text.
5. **Review and deliver** via **Share to students by QR**, a standalone clickable `.html` lesson file, an offline packet, or print/PDF export.

**Reading walkthrough:** [Open the original, add word supports, compare versions, and check student delivery](./docs/reading-with-supports-walkthrough.md).

**Need several resources at once?** Inside Lesson Map, use **Build a Pack**, **AI Lesson Plan & Shared Focus**, or the **AlloBot planner bar** (which also previews plans offline when AI is not connected), and review every resource before sharing.

> 💡 For local-first use on a teacher laptop, see [desktop/README.md](./desktop/README.md). For school-owned server/appliance experiments, see [School Box](#-local-first-desktop-and-school-box) below.
>
> 🏫 **District decision-maker?** See the 2-page [Admin Brief](./AdminBrief.md) — cost comparison, privacy/compliance, and pilot-path summary.

### Agent-authored AlloPacks

An agent can author the same portable resource-pack structure without opening the AlloFlow UI. The local Agent Core MCP accepts agent-generated resource history, validates renderer-critical shapes and privacy safeguards, creates a teacher-review preview, and exports a .allopack.json payload. It does not silently call a model, read API keys, upload source text, publish content, or write arbitrary paths. See the [MCP connector guide](./desktop/mcp/README.md), the [AlloPack specification](./docs/ALLOPACK_FORMAT_SPEC.md), and the reusable [AlloFlow resource-pack authoring skill](./agent_skills/alloflow-resource-pack-authoring/SKILL.md).

---

## Product tour

- [Promotion site](https://apomera.github.io/AlloFlow/) -- overview, deployment paths, and current evidence
- [Official project facts](https://apomera.github.io/AlloFlow/about.html) -- canonical repository, current release, license, authorship, and deployment boundaries
- [Tool finder](https://apomera.github.io/AlloFlow/tools.html) -- search by goal, source requirement, AI need, and access path
- [Document remediation](https://apomera.github.io/AlloFlow/remediation.html) -- pipeline, evidence boundaries, portable Skill, and connector status
- [Ways to use AlloFlow](https://apomera.github.io/AlloFlow/ways-to-use.html) -- compare Gemini Canvas, browser, Desktop, Skill, and connector paths
- [Accessibility white paper](https://apomera.github.io/AlloFlow/whitepaper.html) -- standards context, architecture, privacy boundaries, and evidence
- [Feedback](https://apomera.github.io/AlloFlow/feedback.html) -- safe routes for ideas, bugs, accessibility barriers, and de-identified use stories
- [Feature catalog](https://apomera.github.io/AlloFlow/features.html) -- documented capabilities organized around UDL
- [Student experience](https://apomera.github.io/AlloFlow/students.html) -- learner-facing tools and accessibility supports
- [District brief](https://apomera.github.io/AlloFlow/for-districts.html) -- planning, privacy, accessibility, and pilot considerations

> Screenshots change quickly as the interface evolves. Use the current promotion pages and launch flow for the latest maintained product tour.

---

## ✨ Key Features

### 🎓 For Teachers

| Feature | Description |
|---------|-------------|
| **Original Reading & Supports** | Read the selected original unchanged with read-aloud, focus tools, and optional contextual word explanations; teachers can review and edit explanations |
| **Adapted Companions & Scaffolds** | Draft supplemental readings for a chosen complexity and language, compare Original / Adapted / Both, and add cloze passages or writing frames; review meaning and learner fit before sharing |
| **Fullpack Generation** | One click generates glossary, leveled reader, quiz, visual organizer, and lesson plan simultaneously |
| **Live Session (Classroom Sync)** | Push your screen to all student devices in real-time — Teacher Paced or Student Paced modes |
| **Group Differentiation** | Assign different resources to different student groups simultaneously during a live session |
| **Lesson Plan Builder** | Auto-synthesizes all generated resources into a scripted, standard-aligned lesson plan |
| **Standards Alignment** | Align to CCSS, NGSS, CASEL, or any state standard; AI audits its own output for compliance |
| **Smart Profiles** | Save configurations (e.g., "Grade 5 + ESL") for one-click switching across lessons |
| **Multimodal Input** | Source from text paste, URL, PDF/image OCR, audio/video transcription, or AI generation |
| **AlloStudio** | Born-accessible flyer/worksheet/digital-art studio with real text, explicit reading order, required alt/decorative image states, and provenance-aware process history |
| **Open Groove Studio** | Browser-based groovebox/composition studio for rhythm, synthesis, samples, notation concepts, and license-aware classroom music creation |
| **Cinematic Studio** | Agentic document → video generator: source-grounded storyboard JSON, captions + translation, and client-side rendering (WebCodecs / Remotion) — no render server required (Educator Hub → 🎬) |
| **Professional Development** | Community-authored PD modules with AI co-authoring, completion tracking, and certificates (Educator Hub → Community Catalog → Professional Development) |

### 🎮 For Students

| Feature | Description |
|---------|-------------|
| **Adventure Mode** | Choose-your-own-adventure RPG with XP, inventory, dynamic Imagen-generated scenes, and Storybook export |
| **Boss Battle** | Whole-class cooperative quiz game — correct answers deal damage to the boss |
| **Puzzle Challenge** | Team-based puzzle challenges with teacher-controlled hints and timed escape tracking |
| **Review Game** | Jeopardy-style competitive review with teams and real-time scoring |
| **Democracy Mode** | Class votes on the answer; majority response is submitted |
| **Gamification Engine** | XP, levels, streaks, and badges earned across all activities |
| **Interactive Glossary** | Memory Match, Word Search, Crossword, Bingo, Scramble — all generated instantly from the vocabulary list |
| **Immersive Reader** | RSVP speed reader, karaoke highlighting, bionic reading, and adjustable reading ruler |

### 🩺 For Special Educators & BCBAs

| Feature | Description |
|---------|-------------|
| **BehaviorLens** | Full FBA/BIP suite — ABC data collection, frequency/interval tracking, IOA calculator (5 methods), scatterplot analysis, preference assessments (MSWO, Paired, Free Operant) |
| **Quick-Fill AI** | Type a natural language observation; AI auto-structures it into Antecedent, Behavior, Consequence with function hypothesis |
| **Intervention Templates** | DRO protocols, token economies, behavior contracts, SMART goals, FCT templates, de-escalation toolkit |
| **Restorative Language** | Affirmative Glossary translates clinical ABA terms to person-first language throughout; Restorative Questions generated from each logged incident |
| **Symbol Studio** | Full AAC platform — AI-generated PCS-style symbols (Imagen + image-to-image), board builder, visual schedules, social stories (Carol Gray format), 8 Quick Board types, Symbol Quest (4 game modes), Symbol Search (auditory-to-visual training), Word Garden (vocabulary growth tracking), IEP goal tracking with auto-recorded trials, partner-assisted scanning, multilingual boards (14 languages), per-cell parent voice recording, up to 8 student profiles |
| **Word Sounds Studio** | 17 literacy activities across five strands — 6 phonemic awareness (counting, segmentation, isolation, blending, sound sort, manipulation), 4 syllable & rhyme, 3 phonics, 3 spelling, 1 handwriting with tiered adaptive difficulty and 6 achievement badges |
| **StoryForge** | 6-phase scaffolded creative writing with AI illustration (Imagen), narration (8 TTS voices), grading with custom rubrics, 18-language support, writing sprint timers, AI grammar/style coaching, revision tracking, and comic panel stickers |

### 🧠 For School Psychologists

| Feature | Description |
|---------|-------------|
| **Report Writer Wizard** | 10-step guided wizard for synthesizing standardized assessment data into bilingual psychoeducational reports with triangulated generation (N parallel passes, best-of-N by evidence coverage), self-healing dual-pass accuracy audit, score-text verification, and cross-section consistency checking |
| **Fact-Chunk Pipeline** | Immutable PII-scrubbing layer prevents AI hallucination or statistical misinterpretation during report generation; developmental norms cross-referencing (attention span, tantrum frequency, social play, vocabulary by age) |
| **17 Assessment Presets** | WISC-V, WIAT-4, BASC-3 (Parent & Teacher), Vineland-3, BRIEF-2, Conners-4, WJ-IV COG & ACH, KABC-II, DAS-II, CELF-5, KTEA-3, SRS-2, GARS-3, BOT-2 |
| **Student Analytics (RTI)** | Automated Tier 1/2/3 classification with aimline monitoring (4-week warning, 6-week critical alerts); ORF, Math Fluency, and Literacy CBM probes; Pearson correlation analysis; anomaly flagging; CSV export |
| **Math Fluency Probes** | K–8 DCPM arithmetic checks (addition, subtraction, multiplication, division) with error analysis and frustration detection |
| **PDF Accessibility Pipeline** | Upload any PDF → up to 10-auditor triangulated AI audit (user-configurable, with stakeholder-perspective variants: screen-reader user, disability-rights advocate, Section 508, Title II ADA, JAWS/NVDA tester, etc.) → statistical agreement analysis (ICC-like, Cronbach-like) → one-click WCAG remediation via Vision API + Tesseract.js OCR (Gemini Vision fallback) for scanned/encrypted PDFs → axe-core 4.10 verification → self-healing auto-fix loop with regression-revert + SEM-based plateau detection → **native tagged-PDF output** (real `/StructTreeRoot` via pdf-lib, font embedding per PDF/UA §7.21.4.1) → in-app structural checks plus optional independent **PDF/UA-1 (ISO 14289-1) validation** through the local veraPDF demo/QA workflow → preview/edit with themes, brand matching, and AI image tools → **PII redaction** (true text removal) and **fillable AcroForm worksheets** → export as accessible PDF, HTML, ePub3, DAISY, ODT, or audio |

---

## STEM Lab (152 Plugin Files / 154 Registered Tool IDs)

The STEM Lab is a dynamically-loaded suite of browser-based interactive tools. As verified by `node dev-tools/check_tool_registry.cjs` on November 29, 2026, the workspace contains **152 `stem_tool_*.js` files** and **154 registered STEM tool IDs**.

| Domain | Tools |
|--------|-------|
| **Math Fundamentals** | Fraction Lab, Area Model, Multiplication Table, Number Line, Math Manipulatives, Money Math, Coordinate Grid, Angle Explorer, 3D Volume Explorer, 3D Geometry Sandbox |
| **Advanced Math** | Function Grapher, Inequality Grapher, Calculus Visualizer, Algebra CAS, Graphing Calculator, Probability Explorer, Unit Converter, Logic Lab |
| **Life Science & Biology** | Cell Simulator, Human Anatomy, Brain Atlas, DNA Lab, Punnett Square, Virtual Dissection, Decomposer, Companion Planting Lab, Aquaculture & Ocean Lab, Ecosystem Simulator, Beehive Simulator |
| **Earth & Space Science** | Rocks & Minerals, Water Cycle, Climate Explorer, Plate Tectonics, Solar System, Universe Timelapse, Galaxy Explorer, Moon Mission |
| **Physics & Chemistry** | Wave Simulator, Physics Simulator, Circuit Builder, Chemical Equation Balancer, Molecule Builder, Titration Lab, Semiconductor Lab, Data Plotter |
| **Technology & CS** | Coding Playground, Cyber Defense Lab, Data Studio |
| **Creative & Design** | Architecture Studio, Art & Design Studio, Art Studio, Creative Studio, Game Studio |
| **Social Studies & Life** | Economics Lab, Life Skills Lab |
| **Simulation & Applied** | Kepler Colony, Behavior Shaping Lab, Flight Simulator, ATC Tower, Fire Ecology, Epidemic Simulator, World Builder, Science Lab, Geometry World |

Each tool supports **Generate Drill** for instant related practice sets and saves/restores state with the session.

Perception Lab offers seven visual experiments and three **Match by eye** activities for brightness, circle size, and line length. Learners can swap or remove surroundings, reveal drawing values, compare pinned settings at the same scale, and save observations with deletion undo and JSON export. See the [Perception Lab enhancement report](reports/artstudio-workspace/perception-deep/enhancements.md) for previews and verification.

Each matching activity also supports a **three-match study** with fixed surroundings, varied starting positions, and separate notes. After recording all three, learners can reveal their median and range, review a saved study, or repeat its settings. See the [repeated-study enhancement report](reports/artstudio-workspace/perception-repeat/enhancements.md) for verification and previews.

Saved studies can be compared under the same experiment and reference. Independent reveals, a shared-scale plot, median shifts, and changed-setting explanations help learners compare their observations. See the [study-comparison enhancement report](reports/artstudio-workspace/perception-compare/enhancements.md).

Complete saved studies also offer a one-setting repeat planner. It keeps the reference and actual starting positions, protects baseline records at the notebook limit, and opens the two studies for independent reveals after three new matches. See the [guided-study enhancement report](reports/artstudio-workspace/perception-guided/enhancements.md).

Exported Perception notebooks can now be reopened with a previewed import. It preserves existing observations, keeps repeated matches together, checks the 24-record limit, and offers Undo import. See the [notebook import enhancement report](reports/artstudio-workspace/perception-import/enhancements.md).

The Perception notebook also has a finder with observation and saved-study views, experiment/status filters, and search across visible notes, impressions, and titles. Repeated matches stay grouped, original notebook numbers remain visible, and open study comparisons are independent of the filters. See the [notebook finder enhancement report](reports/artstudio-workspace/perception-finder/enhancements.md).

Revealed Perception studies now include previews of their actual recorded drawings. Choose any of the three trials, inspect its impression and note, and compare independently selected A/B trials at the same scale. Preview controls preserve the current drawing and notebook. See the [recorded drawing enhancement report](reports/artstudio-workspace/perception-recorded-preview/enhancements.md).

Perception studies and ready A/B comparisons can now export standalone HTML reports containing every recorded drawing, full notes, settings, and results. Open the exported file in a browser to read or print it; incomplete or hidden studies cannot export. See the [portable study report enhancement report](reports/artstudio-workspace/perception-study-report/enhancements.md).

The Perception notebook now shows saved and available spaces and preserves existing observations when full. Delete a whole saved study through a title/count preview, then restore all its records with one guarded Undo. See the [notebook preservation enhancement report](reports/artstudio-workspace/perception-notebook-capacity/enhancements.md).

Recorded Perception drawings can be enlarged into a modal viewer with nearly full-window width, trial selection, measurement guides, and complete notes. Keyboard focus and saved-result visibility remain protected. See the [enlarged drawing enhancement report](reports/artstudio-workspace/perception-drawing-viewer/enhancements.md).

Compatible Perception studies can also open together in an enlarged A/B viewer, with independent trial choices, equal drawing scale, and responsive or manual stacking. See the [paired drawing enhancement report](reports/artstudio-workspace/perception-paired-viewer/enhancements.md).

Saved A/B reviews now offer **Switch drawings in one position**, with buttons and arrow keys for comparing complete recorded trials at a fixed position and scale. Independent trials, guides, and notes stay intact; saved data and complete reports are preserved. See the [stationary saved-drawing comparison report](reports/artstudio-workspace/perception-recorded-switch/enhancements.md).

Saved trial drawings now have **shared zoom and pan** in enlarged reviews, with Fit, keyboard navigation, and native mouse/touch dragging. A/B views stay aligned while preserving saved data and complete reports. See the [saved-drawing inspector report](reports/artstudio-workspace/perception-recorded-inspector/enhancements.md).

Enlarged saved drawings now show **Whole drawing** or the current cropped magnification beside the artwork, with a local Inspect/Fit action that keeps keyboard focus visible. See the [saved-drawing frame report](reports/artstudio-workspace/perception-recorded-frame/enhancements.md).

Saved study comparisons now use a responsive plot with readable labels and trial dots, a shared linear scale, and explicit range, median, and reference markers. See the [study comparison plot report](reports/artstudio-workspace/perception-study-plot/enhancements.md).

Individual study results now use responsive trial cards, with clear column labels, aligned values, and visible trial numbering on narrow screens and at larger text sizes. See the [study trial ledger report](reports/artstudio-workspace/perception-trial-ledger/enhancements.md).

Active three-match studies now show recorded, current, and upcoming steps beneath the results heading, with clear states for results awaiting reveal and revealed results. See the [active study progress report](reports/artstudio-workspace/perception-study-flow/enhancements.md).

A/B comparison details now keep result metrics and changed settings readable in compact, labelled rows on narrow screens and at enlarged text sizes. See the [comparison details report](reports/artstudio-workspace/perception-pair-details/enhancements.md).

Saved notebook observations now use responsive cards that separate the observation identity, recorded impression, full notes, and available actions. See the [notebook observation cards report](reports/artstudio-workspace/perception-notebook-cards/enhancements.md).

On narrow screens, a collapsible gallery now shows starting drawings for all seven experiments, with selection and keyboard focus preserved when switching experiments or resizing the workspace. See the [mobile experiment preview gallery report](reports/artstudio-workspace/perception-mobile-gallery/enhancements.md).

Current and reference drawing captions now identify the surroundings or cube face cue and whether guides are visible, using each drawing's own settings throughout normal, switched, sliding, and focused views. See the [drawing conditions report](reports/artstudio-workspace/perception-drawing-conditions/enhancements.md).

The live settings comparison table now stacks reference and current values into readable rows on narrow screens while preserving the existing comparison and hidden-value behavior. See the [drawing changes report](reports/artstudio-workspace/perception-drawing-changes/enhancements.md).

The current drawing now includes its impression prompt and a shortcut that opens the adjustment controls and focuses the selected or first impression choice. See the [impression shortcut report](reports/artstudio-workspace/perception-impression-shortcut/enhancements.md).

The impression choices now include Go to drawing, completing the keyboard and touch route between the drawing and its observation controls. Choice columns also adapt to narrow spaces and enlarged text. See the [drawing return report](reports/artstudio-workspace/perception-drawing-return/enhancements.md).

Magnified drawings now show a Cropped view indicator beside a direct Fit whole drawing shortcut, including when inspection controls are closed. The shortcut restores the full view and keyboard focus without changing saved experiment data. See the [live frame report](reports/artstudio-workspace/perception-live-frame/enhancements.md).

The drawing actions now share a clearer toolbar with labeled icons, a visible expanded inspection state, and responsive spacing. Comparison selection and closing controls sit above the action row, with guidance beneath. See the [scene toolbar report](reports/artstudio-workspace/perception-scene-toolbar/enhancements.md).

The live drawing inspector now groups zoom and pan controls in a compact responsive panel. Viewing tips open on demand, while a concise crop reminder remains visible when magnified. See the [inspector layout report](reports/artstudio-workspace/perception-inspector-layout/enhancements.md).

Experiment settings now appear in distinct adjustment cards with clearer current values, responsive exact-value and Reset rows, and visible focus and validation states. See the [adjustment cards report](reports/artstudio-workspace/perception-adjustment-cards/enhancements.md).

Perception Lab now has illustrated experiment choices, a clearer drawing workspace, compact recorded-drawing controls, and distinct results and note sections across responsive and accessible themes. See the [visual presentation enhancement report](reports/artstudio-workspace/perception-visual-presentation/enhancements.md).

Use **Focus experiment** to work in a nearly full-window Perception workspace with live controls, notes, matching studies, and pinned comparisons. Closing it preserves the drawing and returns keyboard focus to the workspace. See the [focused experiment enhancement report](reports/artstudio-workspace/perception-focus-workspace/enhancements.md).

Perception Lab can export the current drawing as a 2400 × 1440 PNG with an opaque white background, from either workspace. Exports preserve the captured frame and cancel safely when study or learner context changes. See the [PNG export enhancement report](reports/artstudio-workspace/perception-png-export/enhancements.md).

Perception Lab offers side-by-side, full-width stacked, and stationary switch-view layouts for live comparisons. The shared toolbar works in the focused workspace, preserves drawing colors and scale, and keeps dark-theme comparison tables readable. See the [live comparison enhancement report](reports/artstudio-workspace/perception-live-comparison/enhancements.md).

**Slide drawings** compares the current drawing with a reference from the same experiment in one view at the same scale. Drag the divider or use Arrow keys, Home, and End; buttons show either complete drawing or center the divider. It works with pinned, surroundings, and starting-view comparisons in both workspaces, including phones. Divider position is a local view preference; saved data and hidden measurements remain protected. SVG and PNG exports contain the complete current drawing. See the [slide comparison enhancement report](reports/artstudio-workspace/perception-slide-comparison/enhancements.md).

**Inspect drawing** adds 150%, 200%, and 300% magnification with bounded pan, direction controls, and keyboard navigation. Comparison drawings move together, including Slide drawings. The view works in both workspaces, preserves saved data and full exports, and returns to Fit for repeated studies. See the [drawing inspector enhancement report](reports/artstudio-workspace/perception-drawing-inspector/enhancements.md).

The drawing inspector now includes a **Current drawing overview** with an outlined viewing window. Select or drag in the miniature to navigate magnified details, or use Arrow keys and Enter. Comparison views stay aligned, and saved data and full exports remain unchanged. See the [drawing overview enhancement report](reports/artstudio-workspace/perception-drawing-overview/enhancements.md).

Perception Lab supports direct numeric entry and individual resets for all thirteen experiment settings. Values apply on Enter or blur; invalid entries leave the drawing unchanged, and repeated-study controls remain locked. See the [precision controls enhancement report](reports/artstudio-workspace/perception-precision-controls/enhancements.md).

The focused Perception workspace now keeps controls beside the drawing when space allows, with quick drawing/control navigation and room for enlarged text. Browse all seven experiments through its selector or Previous/Next controls while retaining each experiment's settings and notes. Browsing pauses moiré motion and stays locked until an active repeated study ends. See the [focused browsing enhancement report](reports/artstudio-workspace/perception-focus-browsing/enhancements.md).

Use **Compare surroundings** to inspect two live drawings at the same scale, with only their context differing. Both views follow your adjustments, preserve unrevealed matching values, and keep your saved pin available. The cube requires a face cue; tiles and grid views use explicit labels. The comparison works in all available layouts and both workspaces, and stays disabled throughout repeated studies. See the [surroundings comparison enhancement report](reports/artstudio-workspace/perception-context-comparison/enhancements.md).

Free **Match by eye** activities now enter at a different starting point rather than equal drawing values. **New starting point** lets learners make another fresh match; **Equalize drawing values** explicitly restores equality. Both clear the previous impression and reveal while preserving notes and surroundings. Saved matching values and controlled repeated-study starts are retained. See the [matching starting points enhancement report](reports/artstudio-workspace/perception-match-start/enhancements.md).

**Try one change** adds a fixed starting-view comparison for café wall, ambiguous cube, moiré, and Ponzo perspective. Learners choose a setting to explore, capture the current drawing, and compare their impressions while a change count distinguishes their chosen setting from other edits. Moiré capture pauses at the visible angle. The temporary starting view uses the existing comparison layouts, keeps the saved pin, and preserves ordinary observations and exports. See the [starting-view inquiry enhancement report](reports/artstudio-workspace/perception-inquiry/enhancements.md).

The inquiry guide now shows the chosen setting's starting and current values and provides **Adjust chosen setting** from both the guide and drawing. **Restore chosen setting** returns only that setting to the captured value; **Restore other settings** keeps the chosen change while returning the other changed settings. Notes, impressions, measurement guides, and the fixed starting view are preserved. See the [inquiry controls enhancement report](reports/artstudio-workspace/perception-inquiry-controls/enhancements.md).

The inquiry guide can now export a standalone **inquiry report** for café wall, ambiguous cube, moiré, and Ponzo perspective. It preserves both drawings at the same scale, all settings, impressions, and full notes; measurement-guide differences are identified separately. Reports capture the visible moiré frame and can be read or printed without changing the experiment or notebook. See the [inquiry report enhancement report](reports/artstudio-workspace/perception-inquiry-report/enhancements.md).

**Ponzo perspective** adds adjustable perspective rails around two equal-length bars. Compare surroundings, reveal aligned endpoint guides, capture a starting view, restore individual inquiry settings, and export a printable inquiry report. The seventh experiment is available in both workspaces and the notebook. See the [Ponzo expansion report](reports/artstudio-workspace/perception-ponzo/enhancements.md).

Saved observations now offer **Review observation** with a drawing-first layout, labeled impression and note panels, saved settings, and a full-width drawing option on wide screens. Reviews preserve saved measurement visibility and can export a standalone printable HTML report without changing the live experiment or notebook. See the [saved observation review enhancement report](reports/artstudio-workspace/perception-observation-review/enhancements.md).


---

## 💚 SEL Hub (72 Interactive Tools)

The SEL Hub provides **72 social-emotional learning tools** aligned with CASEL's core competencies and expanded AlloFlow categories such as self-direction, inner work, care of self, and stewardship:

| Competency | Tools |
|------------|-------|
| **Self-Awareness** | Emotions Explorer, Strengths Inventory, Journal, Zones of Regulation, Growth Mindset Workshop |
| **Self-Management** | Coping Strategies, Goals & Planning, Mindfulness, Transitions |
| **Social Awareness** | Perspective Taking, Compassion, Culture Explorer, Upstander Training |
| **Relationship Skills** | Friendship Builder, Conflict Resolution, Community, Teamwork, Restorative Circle |
| **Responsible Decision-Making** | Decisions Lab, Ethical Reasoning Lab, Civic Action & Hope, Safety, Social Skills, Advocacy |

Highlights include the **Growth Mindset Workshop** (Brain Science, Reframe Engine, Famous Yet Stories, AI Growth Coach, Letter to Future Me), **Restorative Circle** (5 circle types with Indigenous roots and talking pieces), **Ethical Reasoning Lab** (6 contemporary dilemmas, 6 ethical frameworks, stakeholder mapping), and **Culture Explorer** (80+ world cultures with AI-powered deep dives).

---

## 🔐 Privacy & FERPA-Aligned Deployment

**AlloFlow does not require accounts or keep permanent student portfolios on its servers.** Offline Packets run 100% locally in the browser. When a teacher opts into Live Classroom Sessions, session nicknames and responses are stored temporarily in Firebase (arcade submissions expire within 31 days); when cloud AI features are used, submitted text is sent to the configured AI provider (local/on-device AI options stay on the device). Optional teacher feedback and choices-only technical reports go to AlloFlow's private intake worker with 14-day expiry. See [docs/DATA_PRIVACY_POSTURE.md](./docs/DATA_PRIVACY_POSTURE.md).

AlloFlow is designed so schools can keep student data inside the browser, teacher device, or school-controlled infrastructure. Cloud use is explicit and deployment-dependent.

| Principle | Implementation |
|-----------|----------------|
| **No PII Required** | The tool does not require names, IDs, or identifying information |
| **On-Device Storage** | Most ordinary work persists in browser local storage or downloaded project files; live-session cloud paths are designed to avoid durable student records |
| **TeacherGate** | Clinical tools, grading rubrics, and answer keys are isolated behind educator verification |
| **Local Voice/ASR Options** | Desktop can run local voice and transcription paths; web deployments can fall back to browser/local options when available |
| **Local-First Options** | AlloFlow Desktop supports no-Docker local use and same-room LAN sessions; the Docker School Box stack is optional server/appliance infrastructure |

> For districts using **Google Workspace for Education**: Canvas/Firebase coverage and student-privacy obligations depend on the district's account, contracts, retention settings, and actual use. AlloFlow is built to support FERPA-aligned deployments, but final compliance is a district/legal determination.

---

## 🏫 Local-First: Desktop and School Box

> **Status as of August 1, 2026:** AlloFlow Desktop is the recommended local-first path for a teacher laptop or personal workstation. It serves the bundled app locally, manages keys and local AI settings, supports the built-in local engine, and can run same-room Desktop LAN sessions without Docker. The Docker School Box stack remains an optional server/appliance path for school-owned boxes, district/server experiments, and heavier air-gapped infrastructure.

For everyday local use:

```powershell
npm.cmd run desktop:check
npm.cmd run desktop:smoke
npm.cmd run desktop
```

For optional School Box server/appliance testing:

```bash
# Clone the repository
git clone https://github.com/apomera/AlloFlow.git

# Start the optional Docker server stack
docker-compose up -d
```

**What can run locally:**
- **AlloFlow Desktop** — bundled app hosting, local keys, diagnostics, built-in local engine, local ASR/TTS settings, and Desktop LAN sessions
- **Optional Docker School Box stack** — server/appliance services such as PocketBase, Ollama, Piper, SearXNG, Flux, and Nginx when a school wants managed local infrastructure
- **LM Studio / Ollama / LocalAI** — compatibility paths for users who already run those local providers
- **PocketBase** — local database replacing Firebase

Hardware needs depend on the local model and service profile. See [desktop/README.md](./desktop/README.md), [docker/README.md](./docker/README.md), and [DEPLOY_YOUR_OWN.md](./DEPLOY_YOUR_OWN.md).

---

## ♿ Accessibility

AlloFlow is built toward **WCAG 2.2 AA** with keyboard-first interaction patterns, automated audits, and per-tool accessibility gates. The current evidence set includes an interim v1.2 VPAT and a limited-scope WCAG 2.2 audit; neither is a product-wide certification. Compliance-sensitive deployments should still verify the exact workflow and exported artifacts they use.

- **Dyslexia Fonts** — OpenDyslexic, Lexend, Atkinson Hyperlegible
- **Bionic Reading** — bolds initial letters to guide decoding
- **Voice options** — word-for-word tracking through configured browser, cloud, Desktop, or optional local voice engines
- **Color Overlays** — Peach, Blue, Yellow tints for Irlen syndrome support
- **Reading Ruler** — mouse-following line isolation bar
- **High Contrast & Dark Mode**
- **Voice Dictation** — speech-to-text on all input fields
- **Keyboard-first coverage** — core navigation and audited workflows support standard keyboard interaction; use the published audit and report any tool-specific gaps

---

## 💵 Is It Really Free?

**The software:** yes — free and open-source under AGPL v3. **The Gemini API usage** depends on your deployment path:

| Path | Software cost | API cost | What You Need |
|------|---|---|---|
| **Gemini Canvas** | No AlloFlow license fee | Subject to Google's current terms and quotas | A Google account; uses the host-provided keyless path |
| **Firebase Hosting (Spark — free tier)** | No AlloFlow license fee | Hosting and AI-provider usage are subject to current free-tier limits | A Firebase project plus a securely configured AI-provider path |
| **Firebase Hosting (Blaze — pay-as-you-go)** | No AlloFlow license fee | Provider and hosting charges vary by usage | Relevant for heavier workflows; see [DEPLOY_YOUR_OWN.md](./DEPLOY_YOUR_OWN.md) and verify current provider pricing |
| **AlloFlow Desktop** | Free | $0 for local engine use; cloud providers optional | Teacher laptop/workstation; no Docker required |
| **School Box Server (optional Docker)** | Hardware cost only | $0 for local model paths; cloud providers optional | School-owned server/appliance stack |

---

## 🎯 UDL Alignment

Every feature maps to [CAST's UDL Guidelines](https://udlguidelines.cast.org/):

| UDL Principle | AlloFlow Tools |
|---------------|----------------|
| **Engagement** | Adventure Mode, Boss Battle, Puzzle Challenge, Democracy Mode, Symbol Quest, Symbol Search, StoryForge, Growth Mindset Workshop, Gamification Engine |
| **Representation** | Leveled Text, Bilingual Views, Glossary with Icons, STEM Lab (152 plugin files / 154 registered IDs), SEL Hub (72 tools), TTS (40+ languages), Color Overlays, Bionic Reading, Symbol Studio AAC boards |
| **Action & Expression** | Writing Scaffolds, StoryForge, Auto-Grader, Rubrics, Oral Fluency Coach, Dictation, QTI Export, Symbol Studio, Report Writer, PDF Pipeline |

---

## 📚 Documentation

| Resource | Link |
|----------|------|
| 🏫 Admin Brief (for districts) | [AdminBrief.md](./AdminBrief.md) |
| ♿ Interim Accessibility Conformance Report (VPAT® 2.5Rev WCAG) | [VPAT-2.5-WCAG-AlloFlow.md](./VPAT-2.5-WCAG-AlloFlow.md) |
| ♿ Current WCAG 2.2 audit | [a11y-audit/WCAG-2.2-current-audit.md](./a11y-audit/WCAG-2.2-current-audit.md) |
| ♿ Historical WCAG AA audit | [alloflow_wcag_aa_audit_report.md](./alloflow_wcag_aa_audit_report.md) |
| 📖 Complete User Manual | [AlloFlow Complete User Manual.md](./AlloFlow%20Complete%20User%20Manual.md) |
| Teacher Guide (searchable) | [guide/index.html](./guide/index.html) |
| Teacher Guide (offline / print) | [guide/offline.html](./guide/offline.html) |
| 🖨️ Quick Reference Cards | [QuickReferenceCards.md](./QuickReferenceCards.md) |
| 🏗️ Architecture Overview | [architecture.md](./architecture.md) |
| 🚀 Firebase Deployment | [DEPLOY_YOUR_OWN.md](./DEPLOY_YOUR_OWN.md) |
| 🔒 Security Policy | [SECURITY.md](./SECURITY.md) |
| 🤝 Contributing | [CONTRIBUTING.md](./CONTRIBUTING.md) |
| 🐛 Report Issues | [GitHub Issues](https://github.com/Apomera/AlloFlow/issues) |

---

## 🔧 For Developers

AlloFlow uses a **Hub-and-Spoke architecture** — a single orchestrator component (`App.jsx` / `AlloFlowANTI.txt`, ~31K lines in the current deploy copy) dynamically loads a large set of modules and plugin families on demand: STEM Lab (152 plugin files / 154 registered IDs), SEL Hub (72 tools), BehaviorLens, Report Writer, Symbol Studio, Word Sounds, Student Analytics, StoryForge, Cinematic Studio (doc→video), AlloStudio, Open Groove Studio, Professional Development, Doc Pipeline, Games, AI Backend, and more. Modules are served from the selected deployment's static asset host; `build.js` handles URL resolution. See [CONTRIBUTING.md](./CONTRIBUTING.md) for architecture rules and [architecture.md](./architecture.md) for a full technical overview.

```bash
# Cloud deployment (Firebase)
cd desktop/web-app
npm install
npm run build
firebase deploy

# Desktop local runtime
npm.cmd run desktop:check
npm.cmd run desktop:smoke
npm.cmd run desktop

# Run clinical logic test suite (no dependencies)
node tests/clinical_tests.js
```

### 🧪 Test Suite

AlloFlow includes **117 automated tests** covering clinical decision-making logic — the scoring algorithms, classification lookups, and data transformations that affect real student services. Tests are organized in three tiers:

- **Tier 1 (Clinical Decisions):** Score classification (standard + T-score), percentile calculation, PII scrubbing, RTI tier classification, developmental norms
- **Tier 2 (Learning Tracking):** Familiarity scoring, word growth levels, codename validation, Pearson correlation, aimline monitoring
- **Tier 3 (Data Quality):** Math fluency benchmarks, error analysis, doc pipeline issue normalization, assessment preset integrity

Run with `node tests/clinical_tests.js` — zero dependencies, just Node.js. See [tests/README.md](./tests/README.md) for full documentation.

---

## 🤝 Contributing

Contributions are welcome — especially new STEM/SEL tools, accessibility improvements, clinical test cases, and additional language support.

1. Read [CONTRIBUTING.md](./CONTRIBUTING.md) for architecture rules (Hub-and-Spoke pattern, Cloudflare CDN module resolution, plugin templates).
2. Read [architecture.md](./architecture.md) for a full technical overview.
3. Open a descriptive PR explaining which UDL checkpoint or clinical workflow your change enhances.

**Quick wins for new contributors:**
- Add a new STEM tool (`stem_lab/stem_tool_yourname.js`) — self-contained, no core file changes needed
- Add a new SEL tool (`sel_hub/sel_tool_yourname.js`) — same plugin pattern
- Add clinical test cases to `tests/clinical_tests.js` (verify expected values against assessment manuals)
- Improve i18n strings in `ui_strings.js` for an underrepresented language
- Add keyboard navigation to an existing game
- Fix an issue tagged `good first issue` on [GitHub Issues](https://github.com/Apomera/AlloFlow/issues)

---

## 📄 License & Credits

- **Software & code:** **GNU AGPL v3 (`AGPL-3.0-or-later`)** — free and open source under a strong copyleft license, supporting educational technology as a public good. See [LICENSE](./LICENSE) for the verbatim GNU AGPL v3 text and [NOTICE.md](./NOTICE.md) for the project copyright and SPDX notice.
- **Published educational AlloPacks & lesson media:** **Creative Commons Attribution 4.0 International (`CC-BY-4.0`)** — educational lesson content in [allopacks/](./allopacks/LICENSE.md) is licensed separately from the software (as declared in each pack's `allopack.license` field), keeping OER lessons freely reusable and compatible with AlloFlow's AGPL v3 software and standalone HTML exports.

© 2026 Aaron Pomeranz, PsyD

*AlloFlow is dedicated to my father, Dr. Robert Pomeranz: a teacher of English and biology, an OB/GYN who helped bring new lives into the world, and a lifelong sci-fi nerd who dreamed of repairing the world, and did, in his own way. The lines from Frost and Tolkien you may meet along the way are for him.*

<p align="center">
  <strong>Built by a school psychologist, for educators.</strong><br>
  <em>"Differentiation should be the default, not the exception."</em>
</p>

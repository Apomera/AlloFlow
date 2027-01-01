# AlloFlow Feature Inventory

> The [feature registry](docs/FEATURE_REGISTRY_INVENTORY.md) lists the names and counts behind this guide.
> Regenerate it with `node dev-tools/build_feature_registry_inventory.cjs` when the registries change.
> The inventory tests compare these records against the source. Test file totals are a dated snapshot.

> **Companion document:** This file describes *what* the codebase actually
> does (every feature, every tool, every discoverability path). For the
> architectural counterpart describing *how* the codebase is structured
> (container/presentational split, React Contexts, view-module CDN pattern,
> extraction toolchain, test + verify infrastructure), see
> [architecture.md](architecture.md). The two documents pair deliberately:
> feature inventory for product/educator review, architecture for engineering review.

> **January 1, 2027 snapshot**
> This build includes 152 STEM Lab tools, 72 SEL Hub tools, 101 AlloPacks, 420 command-palette entries,
> 34 panels, 26 resource types, 246 `build.js` CDN modules, 63 language packs and 8 Apps Script projects.
> The registry counted 11,703 unit test files and 2,009 end-to-end specs.
> [December Packets additions](#145-december-2026-packets-waves-19) cover guided practice, Story Trail, adult study,
> blind and low-vision access and district tools. See [§15.4](#154-platform--data-services) for deployment options.
> Sections dated earlier in the year describe those releases. The [July review](docs/codebase_review_2026-07-03.md)
> and [November review](docs/product_review_2026-11-09.md) provide historical context.

> **Deployment/privacy addendum - July 9, 2026:** the current local-first
> product framing is AlloFlow Desktop first, with Desktop LAN / Local Network
> for same-room classroom sessions and the Docker School Box stack as optional
> server/appliance infrastructure. Treat older "Docker air-gap" and
> "School Box" entries below as historical unless they are explicitly marked
> current. Public privacy wording should say "FERPA-aligned/supports" rather
> than "guaranteed compliant."

This guide was generated on May 9, 2026 and updated on January 1, 2027. The snapshot above gives current headline counts. Section 13.12 tracks the May changes, and the dated entries in §§3–13 describe earlier releases.
**Codebase scale:** November 27, 2026 recount with cloc 1.98 at commit `c44df57`: ~3.2M lines of hand-written product code (code lines only, without blanks or comments; ~3.7M physical lines) and ~2.1M lines of tests. Left out of the product count: tests, build and developer tools, docs and reports, vendored and minified libraries, language and wording packs, content packs and data files, deploy copies (`desktop/web-app/public/`, `app/`, and `desktop/web-app/src/App.jsx`, which `build.js` generates from `AlloFlowANTI.txt`), and the 166 root `*_module.js` files compiled from a matching `*_source.jsx`. This supersedes the July 3, 2026 review's ~2.70M canonical-ish figure, which used a different method.
**Monolith size:** 51,917 physical lines / 3,340,761 bytes as of November 27, 2026 (50,394 lines on November 20; down from 55,296 lines on August 13 as extraction continued: cold-path screens/surfaces, guided-mode config, persona workspace and other view modules moved to CDN modules; see `docs/anti_extraction_plan_2026-11-09.md`). Earlier extraction batches moved AppStyles, Live AAC, SharedActivity, and GuidedModeConfig into canonical core CDN modules; `AlloFlowANTI.txt` remains the Gemini Canvas orchestration source.
**Inventory scope:** 720+ grouped and granular entries in this evolving catalog; do not treat this taxonomy count as a count of distinct shipped tools
- ~95 monolith-level features across 16 categories + 25 deep-dive subsections (§3.17–§3.41)
- **152 STEM Lab tool files** (registry count, Dec 29 2026) across math, science, engineering, ecology, life skills, creative, strategy, technology, speech/music, and applied simulation domains. Some files register aliases or paired IDs, so registered plugin IDs can exceed the file count.
- **July 2026 additions surfaced by code review:** AlloStudio (`studio_module.js` / `studio_core.js`) is the born-accessible flyer, worksheet, and digital-art object editor with explicit reading order, alt/decorative image gates, and process/provenance history. Open Groove Studio (`music_studio/open_groove_core.js`, `open_groove_scheduler.js`, `open_groove_audio.js`, `open_groove_module.js`) is a browser-based groovebox/composition studio covering pads, rhythm, synthesis, samples, notation concepts, timing math, and license-aware audio assets.
- **72 SEL Hub tools** (+ 2 infrastructure files: `sel_hub_module.js` registry shell + `sel_safety_layer.js` shared safety infrastructure) mapped to CASEL competencies + Civic & Hope. §5.1–§5.6 cover the original set; §5.9 covers the June–November expansion (clinical skills, psychoeducation, person-centred planning). See §5.8 for the cross-cutting safety pipeline (defense-in-depth pre-flight regex gate layered on top of the assessSafety LLM checks).
- **New June 2026 subsystems** (built after the bulk of §3–§12 was written): Cinematic Studio (`cinematic_studio_module.js` — agentic document→video, client-side WebCodecs/Remotion), in-app Professional Development (`pd_core_module.js` + `catalog/pd/`), Research Hub + 3 Research Lanes (`research_lane_*_module.js`), Lumen, Dynamic Assessment, Live Polling, Translation Feedback (`translation_feedback_module.js`), Learning Web: Unit Path (legacy Throughline runtime in `mind_map_module.js`), footnotes + APA/MLA/Chicago `DOC_MODES`, PDF redaction + fillable AcroForm worksheets, native tagged-PDF output, in-app structural checks, and local veraPDF/PDF-UA QA workflows in the doc pipeline.
- ~290 deep-feature enumerations inside major subsystems (Doc Pipeline 35+ exports, Behavior Lens 15+, Symbol Studio 10+, AlloHaven 4+18, AlloBot Sage 19+5+3, Quiz subsystem 4 modes + AI grader + live aggregator, Adventure 7 components + handlers, Voice + TTS multi-provider, Adaptive Controller gamepad layer, 28 view modules, 20 infrastructure modules, **5 SEL Hub Rehearse tabs with multi-turn role-play + scene generation + break-character coach + end-reflect**, etc.)
**Inventory completeness:** every STEM and SEL tool is named (enforced by `tests/feature_inventory_coverage.test.js`), and the user-facing CDN modules are described in §3, §14 and §15. Section 15.5 groups the internal helpers among the 246 `build.js` modules. Remaining gaps are translation-string libraries, individual quest content, and per-tool internal sub-modes.
**Bugs fixed during this audit:** 6 net new (Report Writer never loaded, Immersive Reader null overwrites, Teacher Dashboard 10 components unregistered, WordSoundsReviewPanel duplicate registration, view_misc_modals null registrations, GeminiBridgeView deleted-but-consumed) + additional May 11-15 fixes (ExportPreviewView missing `history` prop, doc_pipeline missing `setError`/`pdfBatchSummary`, teacher `LearnerProgressView` missing `isTeacherMode`, word_sounds probe-mode `probeActivity` crash, Space Colony minimap `ctx` typo, Crisis Companion exit-button silent no-op, misleading "monitored for your safety" copy in 5 tools, **launch pad Learning Tools modal showed only after second click** (setTimeout race), **Physics target-destruction mode stale closure** (first-target-disappears + projectile-passes-through-targets, 2-in-1), **Skylab takeoff bleached ground + jolt + missing motion cue**, **Tier 1 bug-fix pass (May 15) on annotation-suite drag**: Rules-of-Hooks violation in NoteBubble/VoiceNoteBubble, drag flooding undo stack with intermediate positions, missing right/bottom drag clamp) — see §7
**Distribution model:** Runs as a Gemini Canvas artifact; districts pay $0 by riding existing Google Education Gemini quotas. **Primary CDN migrated to Cloudflare Pages** (`alloflow-cdn.pages.dev`, May 12 2026); jsdelivr/GitHub is fallback (25 MiB per-file cap; m4a/mp4/onnx gitignored).

---

## Prior audit references

This document is the project's first comprehensive feature inventory in a single file. Previously-existing audit artifacts focus on accessibility rather than feature coverage:

| Document | Date | Scope |
|---|---|---|
| [tool_conformance_ledger.md](tool_conformance_ledger.md) | Apr 26, 2026 | WCAG 2.1 AA per-tool compliance ledger (~80 STEM tools + sidebar) |
| [AXE_AUDIT.md](AXE_AUDIT.md) | Apr 27, 2026 | axe-core 4.10.3 testing across 7 scenarios |
| [VPAT-2.5-WCAG-AlloFlow.md](VPAT-2.5-WCAG-AlloFlow.md) | Apr 28, 2026 | Full VPAT 2.5 conformance documentation |
| [alloflow_wcag_aa_audit_report.md](alloflow_wcag_aa_audit_report.md) | Apr 2, 2026 | Comprehensive WCAG AA report |

This inventory complements those by adding **discoverability paths** (where in the UI to find each feature) which the accessibility ledgers do not include.

---

## Table of contents

1. [How to navigate this document](#1-how-to-navigate)
2. [Architectural primer](#2-architectural-primer)
3. [Monolith features (16 categories)](#3-monolith-features)
4. [STEM Lab tools (152 tool files)](#4-stem-lab-tools)
5. [SEL Hub tools (72 tools + safety/standards infrastructure)](#5-sel-hub-tools)
6. [Discoverability cheat sheet](#6-discoverability-cheat-sheet)
7. [Status & known gaps](#7-status--known-gaps)
8. [Architectural patterns by family](#8-architectural-patterns)
9. [Cross-references](#9-cross-references)
10. [Annotation Suite — cross-cutting feature (May 14-15 2026)](#10-annotation-suite)
11. [Doc Pipeline export-side capabilities (May 14-15 2026 expansion)](#11-doc-pipeline-export-side-capabilities)
12. [Physics + Flightsim refinements (May 14-15 2026)](#12-physics--flightsim-refinements)
13. [May 14 – May 17 2026 additions (historical)](#13-may-14--may-17-2026-additions-this-inventory-revision)
14. [September – December 2026 additions (Packets, Word Sounds, Class Analytics, platform)](#14-september--december-2026-additions)
15. [Teacher workflow, learning activities & platform services](#15-teacher-workflow-learning-activities--platform-services)

---

## 1. How to navigate

**Discoverability legend** — the click-paths below use these conventions:

| Notation | Meaning |
|---|---|
| Sidebar → X | Left-hand sidebar tool list (in teacher mode); click X to expand its config panel |
| Header → Y | Top header bar (gear icon, language picker, role switcher, etc.) |
| STEM Lab modal → Tile | The full-screen STEM Lab grid that opens when `showStemLab` is true |
| SEL Hub modal → Tile | Same shape for SEL Hub when `showSelHub` is true |
| `activeView === 'X'` | The right-pane content renderer keyed off the `activeView` state |
| Auto-trigger | Surfaces contextually based on user state (e.g., wizard on first launch) |

**Verifying a feature in code:**
```bash
# STEM Lab tool exists at:
ls stem_lab/stem_tool_<name>.js

# SEL Hub tool exists at:
ls sel_hub/sel_tool_<name>.js

# Find a monolith feature's render branch:
grep -n "activeView === 'X'" AlloFlowANTI.txt

# Find a sidebar tool config:
grep -n "expandedTools.includes('X')" AlloFlowANTI.txt
```

---

## 2. Architectural primer

AlloFlow is a **hub-and-spoke React app** that runs as a single Gemini Canvas artifact. The host monolith (`AlloFlowANTI.txt`, compiled to `App.jsx`) is the artifact itself; CDN modules load via `<script>` tags from the hashless Cloudflare Pages CDN (`alloflow-cdn.pages.dev/<file>`, with a `?v=<git-hash>` cache-buster). (Earlier builds used `cdn.jsdelivr.net/gh/Apomera/AlloFlow@<git-hash>/`; jsDelivr was dropped in 2026 after GitHub 429s.)

**Key state gates** (declared in `AlloFlowANTI.txt`):
- `activeView` — string keying which content view renders in the right pane (`'simplified'`, `'glossary'`, `'quiz'`, `'dbq'`, `'adventure'`, etc., 26 values)
- `expandedTools` — array of sidebar tool IDs currently expanded
- `showStemLab` / `showSelHub` — gate the two modal tool grids
- `isTeacherMode` / `isParentMode` / `isIndependentMode` / `isStudentLinkMode` — role gates that change the UI surface
- `showWizard`, `hasSelectedRole` — onboarding flow state

**Tool registries:**
- `window.StemLab.registerTool(id, config)` — STEM tools self-register on load
- `window.SelHub.registerTool(id, config)` — SEL tools same pattern
- `window.AlloModules.X` — top-level CDN module exports (e.g., `PdfAuditView`, `BridgeSendModal`, `GroupSessionModal`)

**Module loading** happens via `loadModule(name, url)` — script tags inserted into `<head>` with hashless Cloudflare Pages CDN URLs (`alloflow-cdn.pages.dev/<file>`, `?v=<git-hash>` cache-buster, rewritten by `build.js --mode=prod`). Core modules load eagerly; STEM/SEL plugins load lazily on first hub-open (`window.__alloEnsureStemPluginsLoaded` / `__alloEnsureSelPluginsLoaded`). Fallback to `raw.githubusercontent.com` if the CDN fails.

**Top-level CDN modules:** 98 (post-Round-8). Of these, 9 were created in May 2026 extraction sessions (this session). The rest are older.

---

## 3. Monolith features

Features defined in or directly orchestrated by `AlloFlowANTI.txt`. Many delegate the actual rendering to CDN view modules.

### 3.1 Content Input & Generation

| Feature | Purpose | Discoverability | Users | Module/View |
|---|---|---|---|---|
| **Source Text Input** | Accept teacher-pasted text, file upload, or URL as the lesson's source material | Sidebar → Source Input panel (always visible, first tool) → paste/upload OR toggle "Generate" | Teacher, Independent | Monolith, `activeView='input'` |
| **Generate Source Text (AI)** | Use Gemini to author original source material at specified reading level, tone, and length with optional citations | Source Input panel → toggle "Generate Source Text" → fill topic + form → Generate | Teacher | Inline; uses Gemini |
| **Generic Content Output View** | Routing fallback: renders the current generated content when no dedicated view exists (e.g., word-sounds output before user enters a specific subview) | Auto-routed when a generated item has no specific `activeView` mapping | All | Monolith, `activeView='output'` |

### 3.2 Text Analysis & Adaptation

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Analysis** | Decompose source: readability metrics, grammar issues, accuracy/fact-checking, discrepancy flags | Sidebar → Analysis (auto-runs on input change) | Teacher, Student (read-only) | `view_analysis_module.js`, `activeView='analysis'` |
| **Glossary** | Tier 1/2/3 vocabulary extraction with definitions, optional visual variants, AI enhancement | Sidebar → Glossary → set tier counts → Generate | Teacher (create), Student (reference) | `view_glossary_module.js`, `activeView='glossary'` |
| **Simplified Text** | Generate leveled versions (K-12 grade bands) of source text preserving meaning | Sidebar → Simplified → choose grade levels → Generate | Teacher (create), Student (read at level) | `view_simplified_module.js`, `activeView='simplified'` |

### 3.3 Phonics & Reading Fundamentals

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Word Sounds Studio** | AI-driven phonics: sound-spelling patterns, word families, sight words, blending drills, IPA-to-MP3 audio playback | Sidebar → Word Sounds (🔊) → focus phonemes/families → Generate | Teacher (design), Student (drills) | `word_sounds_module.js`, `view_word_sounds_preview_module.js` |

Underlying data: `WORD_SOUNDS_STRINGS`, `WORD_FAMILY_PRESETS`, `SOUND_MATCH_POOL`, `RIME_FAMILIES`, `IPA_TO_AUDIO`. Activities include Spelling Bee, Sound Sort, Letter Tracing (per REFLECTIVE_JOURNAL Entry 5 — independently surfaced by a prior agent).

### 3.4 Comprehension & Engagement

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **FAQ Generator** | Extract 5-15 anticipated student questions from source with AI answers at appropriate level | Sidebar → FAQ → set question count → Generate | Teacher, Student | `view_faq_module.js`, `activeView='faq'` |
| **Brainstorm** | Prompt students for prior knowledge / ideas with AI follow-up + voting on strongest contributions | Sidebar → Brainstorm (💡) → students enter ideas → AI evaluates | Student (primary) | `view_brainstorm_module.js`, `activeView='brainstorm'` |
| **UDL Guide / Socratic Dialogue** | Context-aware Socratic prompts + UDL scaffolding suggestions on demand | Sidebar → "UDL Advice" or `?` key | Teacher | `view_misc_modals_module.js`, `activeView='udl-advice'` |

### 3.5 Visual & Organizational Scaffolds

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Outline / Graphic Organizer** | Hierarchical outline OR visual organizer (concept map, fishbone, T-chart, Venn) | Sidebar → Outline → choose type → Generate | Teacher, Student | `view_outline_module.js`, `activeView='outline'` |
| **Image Generation** | Gemini Imagen-generated illustrations / diagrams / photos mapped to lesson sections | Sidebar → Image → set count + style → Generate | Teacher, Student | `view_image_module.js`, `activeView='image'` |
| **Sentence Frames** | Sentence starters / paragraph frames at specified Bloom's level | Sidebar → Sentence Frames (💬) → Generate | Teacher, Student | `view_sentence_frames_module.js`, `activeView='sentence-frames'` |

### 3.6 Narrative & Role-Play

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Adventure Mode** | AI-generated branching narrative, NPC dialogue, inventory system (Adventure Shop), XP/levels, multi-turn state | Sidebar → Adventure (🗺️) → set premise → Generate → Play Adventure | Teacher (design), Student (play), Parent (read-aloud) | `view_adventure_module.js`, `activeView='adventure'`; uses `ADVENTURE_GUARDRAIL`, `ADVENTURE_SHOP_ITEMS`, `NARRATIVE_GUARDRAILS` |
| **Persona Chat** | Student converses with AI-powered historical figure / literary character / domain expert / Socratic guide. Includes 16-handler system (`personas_module.js`): persona generation, single + panel chat, AI-generated portraits, retries, reflection prompts, **rapport / XP tracking** (relationship deepens with engagement), **quest completion** (specific learning objectives per persona), **harmony scoring** (live engagement quality meter) | Sidebar → Persona (👤) → select/generate persona → Start Chat | Student (primary), Teacher (setup) | `view_persona_chat_module.js`, `personas_module.js`, `persona_ui_module.js` (HarmonyMeter, CharacterColumn); `activeView='persona'` |

### 3.7 Assessment & Feedback

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Quiz / Exit Ticket** | MCQ + short-answer + matching at configurable difficulty/Bloom's level; modes: Exit Ticket, Pre-Check, Formative, Spaced Review | Sidebar → Quiz → choose mode → Generate | Teacher (design), Student (answer) | `view_quiz_module.js`, `activeView='quiz'` |
| **Math Fluency Probe** | Timed arithmetic drills with WCPM-analog metrics, error pattern flagging, history graphs | Sidebar → Math → Fluency Probe tab → set parameters → Start | Teacher (assign), Student (practice) | `view_math_module.js`, `activeView='math'` / `'math-fluency-maze'`; `FLUENCY_BENCHMARKS` |
| **Running Record / Fluency Assessment** | Live oral reading capture with sub/omit/insert/SC marking, accuracy %, RTI documentation | Header → Teacher Tools → Fluency Assessment OR sidebar during lesson | Teacher, Reading Specialist | `fluency_module.js`; `calculateRunningRecordMetrics()`, `analyzeFluencyWithGemini()`, `getBenchmarkComparison()` |

### 3.8 Higher-Order Thinking & Analysis

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Timeline / Sequencing** | Interactive timeline (linear, parallel, cyclical, nested) with cause-effect linking | Sidebar → Timeline → set mode → Generate | Teacher, Student | `view_timeline_module.js`, `activeView='timeline'`; `TIMELINE_MODE_DEFINITIONS` |
| **Concept Sort** | Draggable concept cards into categories with AI feedback | Sidebar → Concept Sort → define categories → student sorts → AI scores | Teacher (setup), Student | `view_concept_sort_module.js`, `activeView='concept-sort'` |
| **DBQ (Document-Based Questions)** | Primary-source documents + scaffolded analysis questions (attribution, bias, audience, purpose) + evidence-building | Sidebar → DBQ (📜) → set count + source type → Generate | Teacher, Student | `view_dbq_module.js`, `activeView='dbq'` |
| **Math Problem Solver** | AI step-by-step solver with error pattern recognition + graphing | Sidebar → Math → Problem Solver tab → upload/type → Solve | Student (primary), Teacher | `view_math_module.js` |

### 3.9 Lesson Synthesis

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Lesson Plan / Full-Pack Export** | Assemble all generated outputs into printable PDF/DOCX/HTML with pacing, standards, teacher notes, answer keys, family-guide variant | Sidebar → Lesson Plan → choose components + format + audience → Generate | Teacher, Student, Parent | `view_lesson_plan_module.js`, `activeView='lesson-plan'` |
| **Alignment Report** | Auto-map content to selected standards; flag gaps and redundancy | Sidebar → Alignment Report (✓) → auto-audit | Teacher, Administrator | `view_alignment_report_module.js`, `activeView='alignment-report'` |

### 3.10 Live Collaborative Learning

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Live Session** | Teacher launches session with code; students join with code+nickname; teacher controls pacing, sees live aggregated responses, can broadcast individual answers | Header → Live Session → Start (teacher); Join Session screen → enter code (student) | Teacher (orchestrator), Student (cohort) | `view_misc_panels_module.js` (group session), session orchestration in monolith |
| **Group Session Modal** | Teacher manages student groups within a live session: drag-drop resources between groups, create/delete groups, per-group profile (language, ttsSpeed, etc.) | Live session → Group Manager button | Teacher | `view_misc_panels_module.js` (Round 7); gates on `showGroupModal && activeSessionCode && sessionData` |
| **Student Dashboard** | Personal progress: quiz history, fluency trend, adventure progress, word-sounds streak, concept mastery | Student Mode → Dashboard (or default landing) | Student | `student_analytics_module.js`, `activeView='dashboard'` |
| **Teacher Dashboard / Educator Hub** | Class cohort analytics: per-student trends, concept-accuracy heatmap, recommended reteach topics, misconception clusters | Header → Dashboard / Educator Hub | Teacher, Coach, Admin | `student_analytics_module.js` + `view_misc_panels_module.js` |

### 3.11 Header & Navigation Controls

| Feature | Purpose | Discoverability | Users |
|---|---|---|---|
| **Quick-Start Wizard** | Guided first-time setup: topic → grade/standards → UDL prefs → pacing | First launch (auto) OR Header → ? → Restart Tour | Teacher (new users) |
| **Role Selection** | Pick Teacher / Student / Parent / Independent / Educator Hub mode | App launch → Role Selection dialog | All |
| **Language Picker** | UI language switcher; downstream Gemini outputs adapt | Header → globe icon → 40+ languages | All |
| **Theme & Display Settings** | Dark/light, font size, font family (incl. dyslexia-friendly), color overlays, reduced motion | Header → Settings → Display tab | All |
| **Audio Bank / Voice Config** | Upload pronunciation files; configure TTS voice (pitch/speed) | Header → Settings → Audio tab | Teacher (design), Student |
| **Font Picker / Typography** | Sans-serif / serif / OpenDyslexic / Atkinson Hyperlegible + spacing/height sliders | Header → Settings → Typography tab | All |
| **AI Backend Modal** | Switch AI provider (Gemini / OpenAI / Ollama / LocalAI / Anthropic) | Header (teacher mode) → AI Backend gear icon | Admin, Teacher (advanced) |
| **UI Language Selector (header)** | Same as Language Picker but always-visible widget in header | Header right side | All |

### 3.12 Help, Guidance & Onboarding

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Spotlight Tour** | 24-step interactive walkthrough of all tools with spotlight overlay + "Try It" prompts | Auto on first login OR Header → ? → Start Tour | All | `view_spotlight_tour_module.js`; gates on `runTour && tourRect` |
| **Help Mode** | Toggle-able mode where every button shows hover tooltip with purpose + keyboard shortcut | Header → Help Mode button OR `?` key | All | Inline; uses `data-help-key` attributes + CSS `.help-mode-active` |
| **AlloBot (in-app chatbot)** | Floating Gemini-backed support agent: answers feature questions, suggests tools, escalates to human support | Bottom-right floating avatar OR auto-appears when idle | All | `allobot_module.js` |
| **Help Search** | Searchable knowledge base (markdown pages) | Header → ? → Search Help OR Ctrl+K | All | `view_misc_modals_module.js` |

### 3.13 Special Features

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Puzzle Challenge** | 5-10 content-related puzzles in immersive game scenario; team or individual; timed variant | Sidebar → Puzzle Challenge OR Header → Games menu | Teacher, Student | `escape_room_module.js`; uses `escapeRoomState`, `escapeTimeLeft` |
| **Word Bank** | Persistent floating sidebar with current glossary terms + audio pronunciation | Always available once Glossary generated | Student | `view_sidebar_panels_module.js`; `wordBankPosition` (drag-positioning) |
| **History Panel** | Chronological log of session outputs with timestamps, version control, export, AI session-summary generation | Header → History | Teacher, Student, Parent | `firestore_sync_module.js` |
| **Project Settings** | Named projects with metadata (grade, standards, theme), save/load JSON, assign to cohort | Header → Save/Load/Settings | Teacher, Student | `view_project_settings_module.js`; `studentProjectSettings`, `persistedLessonDNA` |
| **PDF Accessibility Audit** | Upload PDF → audit for missing alt-text, contrast issues, semantic structure → automated remediation report → export remediated version | Header → Tools → PDF Audit OR Sidebar (teacher) | Teacher, Accessibility Specialist | `view_pdf_audit_module.js` (Round 4 extraction, ~7K source lines, 148 props) |
| **PDF Diff Viewer** | Side-by-side comparison of original vs. fix-and-verify remediated PDF | PDF Audit → Run Fix-and-Verify → Diff Modal | Teacher | `view_misc_panels_module.js` (Round 7); ReactDOM.createPortal pattern |
| **Export Preview & Customization** | Multi-format preview (PDF/DOCX/HTML/Slides/SCORM/Canvas/Blackboard) with branding customization, custom CSS, themes, presets, a11y inspect mode | Lesson Plan output → Download/Export button | Teacher | `view_export_preview_module.js` (Round 5, 50 props) |
| **Gemini Bridge / Send Modal (Teacher)** | Teacher-side bridge: send messages to paired student session with translation, voice options, image attach, chat history, F2F language settings | Teacher mode + active live session → Bridge Send icon | Teacher | `view_gemini_bridge_module.js` (Round 6, 47 props) |
| **Gemini Bridge / Receive Modal (Student)** | Student-side bridge: receive translated message + glossary terms + audio replay + karaoke / projection mode | Student session receives bridge message | Student | `view_gemini_bridge_module.js` (Round 6, 29 props) |
| **Study Timer** | Pomodoro-style focus mode with break reminders + streak tracking | Header → timer icon | Student (primary) | Inline; `studyTimeLeft`, `studyDuration`, `isStudyTimerRunning` |
| **Tour Overlay** | Highlighted spotlight overlay during guided tour | Auto when tour active | All | `view_misc_panels_module.js` (Round 7); gates on `runTour && tourRect` |
| **Accessibility Lab** | Teacher-facing accessibility verification suite: preview lessons as students with disabilities would experience them, run live audits, hear screen reader announcements, simulate common disabilities. Distinct from `a11yauditor` STEM tool (student-built sites) and `view_pdf_audit_module.js` (PDF remediation). | Educator Hub modal → Accessibility Lab card (rose/amber gradient) | Teacher, Accessibility Specialist | `accessibility_lab_module.js`; gates on `isAccessibilityLabOpen` |
| **Community Catalog** | Browse + Submit lesson catalog hosted on GitHub. Browse fetches manifest from raw.githubusercontent.com; filterable cards; download lesson JSON or load into current AlloFlow session. Also Submit tab for sharing back. | Educator Hub or Header → Community Catalog | Teacher, Community contributor | `catalog_module.js` |
| **PoetTree** | Poetry-writing workshop for middle-school + adolescent writers: form scaffolds, syllable counting, rhyme-scheme detection, Gemini-powered feedback on imagery, meter, revision opportunities. Designed specifically for King Middle School pilot. | Trigger via `setShowPoetTree(true)` from sidebar / launcher | Teacher (assign), Student (write) | `poet_tree_module.js`; gates on `showPoetTree` |
| **LitLab (Story Stage)** | Fiction performance + literary analysis: character voices, karaoke performance mode, grade-responsive literary analysis scaffolds. | Trigger via `setShowLitLab(true)` from launcher | Teacher (design), Student (perform) | `story_stage_module.js` (registers as LitLab); gates on `showLitLab` |
| **Immersive Reader** | Microsoft-style read-aloud overlay with text highlighting, picture dictionary, font/spacing controls, syllable + parts-of-speech support. Fullscreen overlay over the current generated content. | Sidebar / Header "Read Aloud" button when content is loaded | Student (primary), all | `immersive_reader_module.js`; `SpeedReaderOverlay` + `ImmersiveToolbar`; gates on `isImmersiveReaderActive` |
| **Launch Pad Splash** | Pre-role-selection splash screen: AlloFlow logo, mic permission banner, 4 mode-selection cards (Full / Guided / Learning Tools / Educator Tools), AI Backend Settings | Auto on app launch (before role chosen) | All | `view_launch_pad_module.js`; gates on `isAppReady && !hasSelectedMode` |
| **Curriculum Audit + Remediator** | Parses an audit's structured recommendations across 5 dimensions, maps each to a regeneration action, applies via confirm-before-apply modal. Optional batched Google-Search-grounded fact-check on flagged claims. Distinct from PDF Audit (which is for documents) — this is for the lesson content itself. | Trigger from generated-content panel after audit | Teacher | `audit_remediator_module.js` |
| **Saved STEM Stations** | Teachers save curated collections of STEM Lab tools as "stations" (like learning centers), revisit, and remove. Persisted to localStorage (`alloflow_stem_stations`). | Sidebar → STEM Stations panel (when ≥1 station exists) | Teacher | Inline at AlloFlowANTI.txt:23065+; gates on `activeStation` |
| **Saved SEL Stations** | Same pattern for SEL Hub tools — collected as stations, revisited as needed. | Sidebar → SEL Stations panel | Teacher | Inline at AlloFlowANTI.txt:23114+ |
| **Bookmarklet Audit Queue** | Teachers install a bookmarklet on their browser that captures URLs they want to audit; queued URLs surface in AlloFlow for processing. | Bookmarklet sends URLs → Sidebar → Bookmarklet Audit Queue panel | Teacher | Inline at AlloFlowANTI.txt:20144 + LMS bookmarklet endpoint at L2380 |
| **Error Reporter** | In-app error capture + one-click bug report. Hidden by default; surfaces a small fixed-position red "⚠ N errors" badge in bottom-right after first capture. Solves the "users in Canvas/LMS embed can't access browser DevTools" problem. | Auto-surfaces only after errors occur | All | `error_reporter_module.js` |
| **Voice Input (system-wide)** | Speech-to-text input usable across many features (lesson source, brainstorm, persona chat, Bridge mode). Uses Web Speech API + Gemini fallback. | Microphone icon on text inputs throughout app | All | `voice_module.js` (`window.AlloFlowVoice`) |
| **LTI 1.3 LMS Integration** | **Retired / Fail-closed (Not Active).** Prior experimental `ltiLogin` / `ltiLaunch` / `ltiSession` Firebase functions are retired and banned by `dev-tools/check_lti_surface.cjs` and `dev-tools/check_firebase_security.cjs` until verified district identity, tenant isolation, and durable session state exist. Active LMS workflow is the client-side Bookmarklet (`lms_bookmarklet.js`). | Active path: install `lms_bookmarklet.js` bookmarklet on any LMS page; LTI launch routes fail closed | Teacher | `lms_bookmarklet.js`; fail-closed boundary in `AlloFlowANTI.txt` and `desktop/web-app/functions/index.js` |
| **Class Roster Management** | Persistent cohort with student data: names, group assignments, XP totals, per-student profile (language, ttsSpeed, karaoke mode, communication mode). Persisted to `alloflow_roster_key` in localStorage; synced to Firestore for live sessions. | Teacher mode → Roster panel; auto-syncs in live sessions | Teacher | Inline AlloFlowANTI.txt:4675+; integrates with Group Session Modal |
| **Group Management (within Live Sessions)** | Create/delete student groups, assign students to groups, assign per-group resources (a different lesson item per group). Each group has its own profile: language preference, TTS speed, karaoke mode, visual density, communication mode (verbal / AAC), simplification level, DOK level. | Live Session → Group Session Modal | Teacher | Inline handlers `handleCreateGroup`, `handleAssignStudent`, `handleSetGroupResource`, `handleDeleteGroup`; data structure at AlloFlowANTI.txt:13442 |
| **Educator Hub launcher modal** | Dedicated launcher modal with card grid for educator-specific tools: BehaviorLens, ReportWriter, Symbol Studio, Print Export, AccessibilityLab. Different visual treatment from the SEL/STEM Hub modals to signal "professional clinical tools." | Header → Educator Tools button (teacher mode) | Teacher, Coach, Specialist | Inline at AlloFlowANTI.txt:25929-25970; gates on `showEducatorHub` |
| **Project Save / Load (JSON file)** | Download a complete project (lesson + history + state) as a `.alloflow` JSON file; re-upload to restore. Portable across devices/browsers. Supports auto-save during PDF audit work. | Header → Save / Load buttons | Teacher | `saveProjectToFile()`, `loadProjectFromJson()` at AlloFlowANTI.txt:13201, 14434 |
| **Draft Autosave** | 2-second-debounced autosave of work-in-progress: lesson content, generated outputs, in-flight remediation. Visual indicator ("Saving...") in UI. Survives page refresh; offline-tolerant. | Auto throughout app; status badge in header | All | `isDraftSaving` state + `saveAsync()` at AlloFlowANTI.txt:5380; cloudSync at L13197 |
| **Cloud Sync Status Indicator** | Live sync status visible in header: idle / syncing / error states with appropriate icons. Errors surface a "Retry" affordance. | Header right-side badge | All | `cloudSyncStatus` state at AlloFlowANTI.txt:2659; UI at L22900 |
| **Online / Offline Detection** | Detects `navigator.onLine` changes; switches to local-only mode when offline; queues sync operations for re-online; shows offline banner. | Auto on connection change | All | `isOnline` state at AlloFlowANTI.txt:4634 |
| **Drag-and-Drop System** | Extensive throughout app: reorder resources, drag terms between glossary tiers, drag students between groups, drag concept-sort cards. Touch-compatible. | Click + drag on supported elements | All | Multiple `onDragStart`/`onDragEnd`/`onDrop` handlers; `setDraggedResourceId` central state |
| **Keyboard Shortcuts** | Escape closes modals (universal); `?` toggles Help Mode; tour navigation arrows; context-specific keys (e.g., escape exits chunk reader, fluency probe Esc cancels). | Press the keys | All | Multiple `addEventListener('keydown', ...)` throughout monolith |
| **Reading Theme Swatches** | Swap content rendering theme: default / sepia / high-contrast / dark / cool / warm. Persisted per-user. | Header → Settings → Display → Reading Theme | All | `readingTheme` state + `setReadingTheme()` at AlloFlowANTI.txt:5153; persisted to `allo_reading_theme` |
| **Global Mute Button** | One-click mute of ALL app audio (SFX, TTS, AAC playback, ambient). Persists in localStorage (`alloflow-global-muted`). | Header → 🔇 button (always visible) | All | `GlobalMuteButton` component at AlloFlowANTI.txt:627 |
| **Microphone Permission Management** | Explicit permission flow with status indicator (granted / denied / unknown). Used by voice input, fluency probe, persona chat (voice mode). | Permission banner on Launch Pad; mic icon shows state | All | `micPermissionStatus` state at AlloFlowANTI.txt:2764; `useAudioRecorder` hook |
| **Multi-Provider TTS** | Three TTS backends with separate voice catalogs: **Gemini Voices** (~30 native voices, multilingual), **Kokoro Voices** (open-source, with quality toggle), **Edge TTS Voices** (Microsoft Edge browser TTS). Auto-fallback to Browser-TTS when others fail. Non-English language indicator surfaces when current voice doesn't match content language. | Header → Settings → Voice; auto-switches by content language | All | `voice_config_module.js` (extracted Round 3); UI controls inline in monolith Settings |
| **Web Search Grounding** | Fact-check AI claims against Google Search results before presenting (used in DBQ Web-Enhanced mode, Curriculum Audit, Persona Chat verification). | Auto when AI flag indicates uncertain claim | Teacher (verifies), Student (sees grounded answers) | `WebSearchProvider` (CDN-loaded) at AlloFlowANTI.txt:52, 72 |
| **Flashcard Quiz Mode** | Fifth quiz mode (in addition to Exit Ticket, Pre-Check, Formative, Spaced Review): traditional flashcard front/back with self-rating + optional auto-shuffle. | Sidebar → Quiz → Flashcard mode | Student (primary) | `isFlashcardQuizMode` state + handler at AlloFlowANTI.txt:2147, 4706 |
| **Print Mode** | Most tool outputs include `@media print` CSS for clean printing. Score sheets, fluency records, lesson plans, IEP-ready FBA reports all have dedicated print layouts. `window.print()` invocation in many places. | "🖨️ Print" buttons in output panels | Teacher | Throughout monolith + module HTML templates |
| **Source Generation Panel** | Detailed source-generation form (mode-toggleable from Source Input) | Source Input → Generate mode | Teacher | `view_misc_panels_module.js` (Round 7); gates on `showSourceGen` |
| **Fluency Mode Panel** | In-flow oral fluency capture UI (during live assessment) | Sidebar → Fluency Mode (during a generated content session) | Teacher | `view_misc_panels_module.js` (Round 7) |
| **Volume Builder (math output mode)** | Inline 3D cube/L-block visualization with drag-rotate, surface area, layer slicer (math-mode lesson output, distinct from `stem_tool_volume.js` standalone) | Math output type → "Volume Builder" | Teacher (design), Student (lesson) | `view_misc_panels_module.js` (Round 7); IIFE pattern |
| **Group Session Modal** | (See Live Collaborative Learning above) | | | |
| **UDL Guide Modal** | Same as Sidebar UDL Advice but as full modal for in-depth chats | UDL Guide chat trigger | Teacher | `view_misc_modals_module.js` (Round 5 Tier B) |

### 3.14 Content Engines (infrastructure, not user-facing)

| Component | Purpose | Module |
|---|---|---|
| **Doc Pipeline** | Multi-stage text processing: safety check → readability → vocab extraction → concept mapping → question gen → asset requests; PDF accessibility automation; chunk-based remediation; Tier 2 surgical fixes; export theme generation | `doc_pipeline_module.js` (~14K compiled lines, ~50 functions exported) |
| **Audio / Phoneme Pipeline** | IPA → MP3 mapping, phoneme blending, rhyme matching, grapheme-phoneme correspondence | `word_sounds_module.js`; `audio_banks_module.js` (this session — lazy Proxies for LETTER_NAME / INSTRUCTION / ISOLATION / PHONEME) |
| **Safety / Content Moderation** | Screens AI output for harmful content, profanity, misinformation, age-inappropriate content, bias, PII | `safety_checker_module.js`; integration in `ADVENTURE_GUARDRAIL`, `NARRATIVE_GUARDRAILS`, `RELEVANCE_GATE_PROMPT` |
| **Firestore Sync** | History persistence, sanitization (strip PII before cloud), hydration on load | `firestore_sync_module.js` |
| **Module Scope Extras** | Language utilities (getSpeechLangCode, languageToTTSCode, isRtlLang, getContentDirection), ErrorBoundary class, session asset upload/hydrate | `module_scope_extras_module.js` (this session, Round 4 Tier B) |
| **UI Language Selector (CDN component)** | Header language picker component | `ui_language_selector_module.js` (this session, Round 3 Tier A) |

### 3.15 Student-Facing Modes & Simplified Experiences

| Mode | Purpose | Discoverability | State |
|---|---|---|---|
| **Student Mode** | Simplified UI hiding teacher controls; focus on core learning tools in logical order | Role Selection → Student | `isTeacherMode=false` |
| **Student Link Mode** | Joined a teacher's live session via code | Join Session screen → enter code + nickname | `isStudentLinkMode=true` |
| **Independent Mode** | Self-directed learning; curated lesson library; goal-setting + streaks; daily nudges | Role Selection → Independent Learner | `isIndependentMode=true` |
| **Parent / Family Mode** | Caregiver-friendly UI: simplified adventure, family glossary, celebration-focused progress, suggested prompts | Role Selection → Parent | `isParentMode=true` |
| **Zen Mode** | Distraction-free reading mode (hides header) | Header → Zen toggle | `isZenMode=true` |

### 3.17 Games Bundle (17 interactive game components)

Loaded via `games_module.js` (auto-generated from `games_source.jsx`). Each game is a React component used inside Quiz, Adventure, or sidebar tool flows. Not standalone tools — surfaced contextually.

| Component | Purpose |
|---|---|
| `MemoryGame` | Match-pairs flip card game |
| `MatchingGame` | Drag-to-match pairs (terms ↔ definitions, etc.) |
| `TimelineGame` | Drag events into chronological order |
| `ConceptSortGame` | Drag concepts into categories (also rendered standalone via Concept Sort tool) |
| `VennGame` | Drag items into Venn diagram intersections |
| `CauseEffectSortGame` | Pair causes with effects |
| `PipelineBuilderGame` | Sequence steps in a process pipeline |
| `CrosswordGame` | Crossword puzzle from glossary terms |
| `SyntaxScramble` | Sentence-fragment unscramble |
| `BingoGame` | Teacher-facing bingo with content cells |
| `StudentBingoGame` | Student-facing bingo (during live session) |
| `WordScrambleGame` | Letter unscramble from word bank |
| `TChartSortGame` | Drag items into T-chart columns |
| `ConceptMapSortGame` | Drag items into concept-map nodes |
| `OutlineSortGame` | Drag items into outline structure |
| `FishboneSortGame` | Drag items into fishbone diagram causes |
| `ProblemSolutionSortGame` | Pair problems with solutions |

Discoverability: surfaced contextually within Quiz mode (game variants), Adventure puzzles, sidebar Concept Sort tool, and live-session game broadcasts.

### 3.20 Server-side Firebase Functions (2 active optional proxies; 11 institutional endpoints retired)

Default `desktop/web-app/firebase.json` is **hosting-only**. The optional backend in `desktop/web-app/functions/index.js` (deployed only via `desktop/web-app/firebase.functions.json`) intentionally exports **only 2 authenticated, POST-only proxies**, both requiring Firebase ID tokens, App Check, strict origin allowlists, and per-user Firestore rate limits:

| Endpoint | Status | Purpose |
|---|---|---|
| **`searchProxy`** | **Active (optional)** | Authenticated POST proxy for Web Search Grounding (Serper) — keeps `SERPER_API_KEY` server-side |
| **`sourceFetchProxy`** | **Active (optional)** | Authenticated POST public-page importer for Lumen — pins DNS, blocks private/reserved IPs, caps redirects/bytes/types |
| **`ltiLogin`**, **`ltiLaunch`**, **`ltiSession`** | **Retired / Fail-closed** | Prior experimental LTI 1.3 endpoints; removed and banned by `check_lti_surface.cjs` and `check_firebase_security.cjs` |
| **`lmsAuth`**, **`lmsScan`**, **`triggerLmsScan`**, **`scanResults`** | **Retired / Fail-closed** | Prior experimental LMS OAuth/scanning endpoints; removed and banned by `check_firebase_security.cjs` |
| **`logRemediation`**, **`dashboardData`**, **`accessible`**, **`storeRemediated`** | **Retired / Fail-closed** | Prior experimental institutional logging/dashboard/published-HTML endpoints; removed and banned by `check_firebase_security.cjs` |

**Current LMS posture:** Full LTI 1.3 is **not active** until verified district identity, tenant/course isolation, durable one-time session state, and emulator-backed authorization tests are built (see [DEPLOY_YOUR_OWN.md](DEPLOY_YOUR_OWN.md) and [LMS_INTEGRATION.md](LMS_INTEGRATION.md)). The active LMS helper is the zero-backend browser bookmarklet (`lms_bookmarklet.js`).

### 3.18 PDF Audit Modal — internal sub-features (22 distinct panels)

The PDF Audit modal (extracted Round 4, 7,189 lines) contains 22 distinct internal panels. Each is conditionally shown during different phases of the audit + remediation lifecycle:

| Sub-feature | Phase | What it does |
|---|---|---|
| **Batch Mode Toggle** | Pre-audit | Switch between Single PDF / Batch / Web-Mode |
| **Quick Downloads (pre-remediation)** | Pre-audit | Original-PDF download access before any work |
| **Knowbility Partner Introduction** | During audit wait | Educational content about Knowbility (a11y nonprofit partner) |
| **Why Accessibility Matters** | During audit wait | Educational content about WCAG impact (shown twice in flow — intro + post-benefits) |
| **Multi-session Page-Range Remediation Panel** | Long jobs | Resume large-document remediation across browser sessions |
| **Pipeline Step Tracker (basic)** | During processing | Real-time progress of audit stages |
| **Pipeline Step Tracker with contextual explanation** | During processing | Step tracker + paragraph explaining what each stage does |
| **Boring Palette Theme Suggestion** | Mid-flow | Detects monochrome originals; suggests color theme to add |
| **Live Chunk Review (inline)** | During processing | Per-chunk review surfaced immediately as chunks complete |
| **ADA Title II Legal Context** | During wait (timed) | Explains Title II compliance requirements for school districts |
| **Image Review + Metadata Panel** | During processing | Review extracted images, set alt-text, decorative flags |
| **Fidelity Verification Panel** | Mid-flow | Compares remediated against original for content drift |
| **Knowbility Partner Panel** | During wait | Detailed Knowbility consultation offering |
| **Resume Remediation Prompt** | Reload-recovery | Detected interrupted audit; offer to resume |
| **Live Chunk Review Panel (full)** | Per-chunk review | Approve/reject/request-fix per chunk with comments |
| **Fix & Verify Results Panel** | Post-remediation | Side-by-side score comparison (before/after) |
| **Chunk Map (with selective re-fix)** | Post-remediation | Per-section accessibility scores; re-run fix on specific sections |
| **Remediation Changelog** | Post-remediation | Audit trail of what was changed, by whom, when |
| **Plain Language Summary Generator** | Post-remediation | Generate teacher-friendly summary of changes for stakeholders |
| **Close-audit Confirm Dialog** | Modal close | Three-way Save / Discard / Cancel prompt protecting unsaved work |
| **Batch Queue Tracker** | Batch mode | Per-PDF progress across queued documents |
| **Auto-fix loop indicator** | Auto-mode | Visual feedback during multi-pass automated fix attempts |

Each panel has its own props, state, and accessibility live region.

### 3.19 Doc Builder Insert Blocks — 22 content templates

The Doc Builder (inside the PDF preview iframe) has a 22-template insert-block picker with 5 categories. Each block is a fully-styled HTML template with editable controls, accessibility attributes, and removal handles:

**Layout (3):** Columns, Divider, Page Break

**Content (7):** Callout (5 styles: info/warning/success/note/danger), Quote, Checklist, Numbered Steps, Accordion (collapsible), Q&A, Definition

**Educational (6):** Sentence Frame (ELL/EL scaffold), Objective (learning objective with measurable verbs), Vocab Card (with TTS pronunciation, image upload, audio upload, examples), Reflection (writing prompt), Rubric (with scale presets), Lesson Plan (full UDL template with 8 sections — Direct Instruction, Guided Practice, Independent Practice, Assessment, Closure, plus UDL Considerations)

**Interactive (1):** Data Table (editable spreadsheet)

**Media (5):** Image (upload OR URL with alt-text), Audio (upload), Video (YouTube/Vimeo embed), Math (KaTeX equation editor with formula library dropdown — quadratic formula, Pythagorean, etc.), Code (syntax highlighting via Prism)

Picker also includes: search/filter, recent-blocks (max 5 per session), category collapse/expand, keyboard navigation.

### 3.21 Doc Pipeline / PDF Audit — exported function inventory (35+ functions)

`doc_pipeline_module.js` is 14,656 lines and exports the largest API surface of any single CDN module. All exports are reachable from the PDF Audit modal and the Doc Builder; some are also reachable from the Expert Workbench command bar.

**Audit & Verification (6)**
- `runPdfAccessibilityAudit` — entry point for full audit pipeline
- `auditOutputAccessibility` — score post-remediation output
- `runAxeAudit` — run axe-core against current PDF preview
- `fixContrastViolations` — WCAG contrast auto-fix pass
- `fixAxeContrastViolationsTargeted` — targeted contrast fix on specific elements
- `sanitizeStyleForWCAG` — strip styles that block WCAG compliance

**Auto-fix loops (3)**
- `autoFixAxeViolations` — multi-pass automated fix attempt
- `refixChunk` — re-run remediation on a single chunk
- `getChunkState` — return per-chunk current state (pending/done/failed)

**3-tier surgical fix system (3)** *(competitor-distinguishing — no other ed-tech tool exposes this granularity)*
- **`runTier2SurgicalFixes`** — surgical, element-level fixes for individual axe violations
- **`runTier2_5SectionScopedFixes`** — section-scoped fixes when single-element fixes fail
- **`runTier3StructuralFix`** — full structural rewrite when section-scoped fixes don't converge

**Expert Workbench (2)** *(autonomous-agent layer — competitor-distinguishing)*
- **`runAutonomousRemediation`** — autonomous agent loop that self-orchestrates audit → fix → re-audit → escalate-tier until convergence
- **`processExpertCommand`** — natural-language command-bar interpreter (e.g., "fix all contrast issues in section 3", "rewrite the table on page 4 as a list")

**PDF Generation & Preview (5)**
- `fixAndVerifyPdf` — atomic fix + verify
- `generateAuditReportHtml` — produce shareable audit report
- `downloadAccessiblePdf` — emit final remediated PDF
- `createTaggedPdf` — produce PDF with proper PDF/UA structure tags
- `getPdfPreviewHtml` — render current state to in-iframe HTML
- `updatePdfPreview` — push HTML changes into preview iframe (the function whose missing prop caused the May 2026 production bug)

**Word Restoration (4)** *(handles OCR drift in original PDFs)*
- `applyWordRestoration` — apply reconstruction across document
- `applyWordRestorationInPlace` — in-place version that doesn't reflow
- `retargetMissingWordsViaGemini` — AI-assisted reconstruction of lost words
- `restoreSentencesDeterministic` — rule-based sentence reconstruction
- `detectAndHandleDuplicates` — dedupe duplicated phrases from OCR errors

**Multi-session support (4)** *(for documents too large for one browser session)*
- `multiSessionId` — current session identifier
- `loadMultiSession` — resume previously-saved session
- `clearMultiSession` — reset session state
- `mergeRangesToFullHtml` — stitch per-session ranges into unified output

**Custom Export Theming (3)**
- `generateCustomExportStyle` — AI-generated export theme from prompt or seed
- `EXPORT_THEMES` — backward-compat theme registry (legacy)
- **`STYLE_SEEDS`** — current theme registry: 8+ pre-built professional themes (`professional`, others) with `cssVars` definitions; user can pick before remediation OR let auto-detection suggest based on original document tone

**HTML Generation (2)**
- `parseMarkdownToHTML` — markdown → accessible HTML
- `generateResourceHTML` — generate resource pages (vocabulary, comprehension, etc.) as HTML

**Discoverability for the workbench features:** PDF Audit modal → Expert tab (or command bar at top of audit modal). Tier escalation is automatic in autonomous mode; manual mode lets the user choose Tier 2 / 2.5 / 3 per chunk via the chunk map.

### 3.22 Word Sounds Studio — internal modes & sub-features

> **Partly outdated (Nov 20 2026).** The UI name is now "Word Sounds", the module is 29,099 lines with setup split into `word_sounds_setup_module.js`, setup is plan-first, prep is AI-free via the Orton-Gillingham sound dictionary, and pictures are Mulberry/OpenMoji symbols. See [§14.2](#142-word-sounds-studio-overhaul-octnov-2026) for the current feature list and the itemised corrections to this section.

`word_sounds_module.js` is 24,623 lines (second-largest module). Beyond the activity tabs, it has substantial mode-switching logic that materially changes the student experience:

**Assessment modes**
- **Probe Mode** — psychometric probe administration (CBM-style fluency probes); auto-loads from `loadPsychometricProbes`; tracks first-word readiness and timing
- **Sequential Mode** — words drawn from a fixed teacher-set sequence; vs. **Random Mode** (default — words sampled from active grade band)
- **Parent Mode** — simplified parent-facing UI variant for home practice

**Display modes** (controlled via `imageVisibilityMode` state)
- **Smart Image Visibility** — auto-show/hide images based on word complexity + student progress
- **Always-On Images** — always show pictographic support
- **Always-Off Images** — text-only, for orthographic transfer
- **Smart Text Visibility** — independently controls text presentation

**Audio modes**
- **Sound-Only Mode** — text replaced with 🔊 prompt; student must respond by sound only (decoding skill isolation)
- **AAC Mode** — toggles Imagen-generated picture-symbols on response options for AAC users; pre-generates symbols for rhyme/blending/manipulation/syllable/isolation activities
- **Phoneme Audio Bank** — `loadWordAudioBank` integration for human-recorded phoneme audio (vs. TTS); persistence via `loadAudioFromStorage` / `saveAudioToStorage` / `removeAudioFromStorage`

**Activity types referenced** *(internal — not separately registered tools)*
- Rhyme matching, Blending, Phoneme manipulation, Syllable counting, Isolation (initial/medial/final phoneme), Tracing (handwriting capture)
- Achievement badges: First Sound, On Fire!, Unstoppable, Legendary, Perfect 10, Rhyme Master, Sound Detective, Counting Pro

**Linguistic infrastructure**
- `PHONEME_KEYWORDS` — Jolly-Phonics-aligned key-word mapping (e.g., 's' → "snake")
- `HOMOPHONE_CLUSTERS` + `HOMOPHONE_INDEX` — distractor-quality validation
- `SAME_PHONEME_CLUSTERS` + `PHONEME_KEY_OF` — phoneme-equivalence detection
- `RIME_FAMILIES` — onset-rime instructional families
- `GRADE_SUBTEST_BATTERIES` — pre-built K/1/2/3 fluency probe sets
- `estimateFirstPhoneme` / `estimateLastPhoneme` — heuristic phoneme estimation (digraphs, r-controlled, exception handling)

The "Spelling Bee / Sound Sort / Letter Tracing" activities flagged in REFLECTIVE_JOURNAL.md Entry 5 appear to map to (or have been renamed inside) the rhyme/blending/manipulation/tracing activity set. Worth a UI walkthrough to confirm naming surfaces correctly to teachers.

### 3.23 AI Backend Web Search Grounding (SearxNG provider)

`ai_backend_module.js` exposes a **`WebSearchProvider`** that grounds Gemini responses in live web results — used by Quiz fact-checking, persona research, lesson alignment verification, etc.

- Uses a **SearxNG** instance for search (privacy-respecting metasearch; no per-query API key)
- Falls back to the `searchProxy` Firebase function on the district's own project, when one is configured
- Health check: 2-second timeout against SearxNG; auto-fallback if unavailable
- Topic-extraction pipeline: pattern-match → quoted-string → shortest-meaningful-sentence
- Builds **grounding metadata** that gets attached to the Gemini call so the model cites sources
- Used by: Quiz misconception-distractor validation (Chunk 7), search-grounded teaching prompts, fact-check button on AI outputs

This is a **legitimate competitor-distinguishing feature** — most ed-tech AI tools either don't ground at all (hallucinate freely) or use OpenAI/Perplexity APIs that bill per query. AlloFlow's architecture costs $0 per district.

### 3.27 Quiz Subsystem — Mode Strategies, AI Helpers, Live Aggregators

The Quiz tool is more than a single assessment generator — it has a strategy registry that materially changes generation, render, and aggregation behavior per mode.

**`quiz_mode_strategies.js` — 4 distinct quiz modes** (each with its own promptFrame, target, item-mix, render config, aggregation strategy):

| Mode | Targets | Item-mix default | Render UX | Aggregation |
|---|---|---|---|---|
| **Exit Ticket** 📝 | Today's lesson content | 3 MCQ + 1 fill-blank + 1 short-answer (5 total) | Standard quiz UI; AI explainer on fail; "I don't know" + confidence rating allowed | gradebook |
| **Pre-Check (Readiness Check)** 🎯 | PRIOR knowledge (prerequisite probes — NOT today's lesson) | 2 MCQ + 1 fill-blank + 1 short-answer + 1 relation-mismatch | Pre-lesson dashboard explains gaps to teacher before lesson | pre-lesson-dashboard |
| **Formative Check** | Mid-lesson concept check | (mode-specific mix) | Live heat-map shows class-wide signal in real time | live-heatmap |
| **Spaced Review** | Retention from prior lessons | (spaced-retrieval optimized) | Retention-curve viz | retention-curve |

Each mode includes: `promptFrame`, `questionTargets`, `defaultItemCount`, `allowedItemTypes` (MCQ / fill-blank / short-answer / self-explanation / sequence-sense / relation-mismatch), `defaultItemTypeMix`, render flags (`intro`, `completionMessage`, `aiExplainerOnFail`, `allowIDontKnow`, `allowConfidenceRating`), and an `aggregation` key.

**`quiz_ai_helpers.js` — AI grading**
- `gradeFreeformAnswer(question, response, opts)` — async LLM grader for short-answer responses; returns `{ status: 'correct' | 'partially-correct' | 'incorrect', feedback, expectedAnswer }`
- `gradeFillBlank(question, response, opts)` — async LLM grader for fill-blank with normalized expected-fill comparison
- `clampStatus(s)` — safe enum coercion of model output

**`quiz_live_aggregators.js` — live class aggregation** (used in formative-check + live-quiz modes)
- Per-student per-question grade aggregation with caching
- Teacher-override tracking (`teacherOverridden`, `teacherOverrideTs`, `priorStatus`)
- Display name resolution (animal-name fallback for anonymous students)
- Class-roll aggregator producing per-question summaries: % correct, common wrong answers, IDK rate, time-on-task
- AI-graded responses cached so re-aggregation doesn't re-grade

### 3.28 Adventure Mode — components + handler suites

**`adventure_module.js` — 7 React components**
| Component | Purpose |
|---|---|
| **MissionReportCard** | Post-mission summary card showing accomplishments, choices, learning |
| **ClimaxProgressBar** | Visual progress indicator showing distance to climax/resolution |
| **AdventureAmbience** | Audio-ambience layer for setting (fantasy / sci-fi / historical / etc.) |
| **InventoryGrid** | Visual inventory grid showing collectibles earned |
| **DiceOverlay** | Dice-roll overlay for chance-based outcomes |
| **AdventureShop** | In-adventure collectibles shop UI (uses `ADVENTURE_SHOP_ITEMS`) |
| **CastLobby** | Multi-character casting/role-assignment view at adventure start |

**`adventure_handlers_module.js` (1,161 lines)** — `window.AlloModules.AdventureHandlers` factory exposing handlers for all adventure-page interactions (continue, choose, save, restart, etc.)

**`adventure_session_handlers_module.js` (667 lines)** — `window.AlloModules.AdventureSessionHandlers` for live multi-student adventure sessions where the teacher facilitates one shared narrative

### 3.29 Audit Remediator (separate from Doc Pipeline)

`audit_remediator_module.js` (628 lines) — `AuditRemediator` React component that surfaces actionable artifacts to fix gaps surfaced by a comprehensive audit. Different from `doc_pipeline_module.js`'s PDF-centric audit:

**Detection categories**
- **Vocabulary gaps** — surfaces missing glossary items based on `ENGAGEMENT_KEYWORD_MAP`
- **Engagement gaps** — parses `eng.llmReview.formatGaps` to suggest missing artifact types (e.g., "needs sentence frames", "needs visual scaffold")
- **DOK assessment gaps** — surfaces missing quiz coverage of higher Depth-of-Knowledge tiers
- **Accessibility gaps** — parses `ax.llmReview.fixes` for required artifacts
- **UDL pillar gaps** — iterates UDL framework pillars (Engagement / Representation / Action) and surfaces per-pillar recommendations

**Inline `ActionRow` and `ReadinessBlock` components** — UI rendering of each recommended action with one-click "Generate this" or "Add to lesson plan" buttons.

### 3.30 Accessibility Lab — 5 tabs

`accessibility_lab_module.js` (1,673 lines) — `AccessibilityLab` student-facing tool that teaches WCAG concepts experientially. 5 internal tabs:

| Tab | What it teaches |
|---|---|
| **Preview** | Live preview of accessibility issues (color contrast, missing alt-text, etc.) |
| **Keyboard** | Keyboard-only navigation simulator + scoreable challenges |
| **Audit** | Run audit on user-pasted HTML; explains each violation in plain language |
| **Screen Reader** | Screen-reader simulator (text-only narration of page structure) |
| **Simulators** | Disability-experience simulators (low-vision, color-blindness, motor impairment, cognitive load) |

Plus `ComingSoon` placeholder for upcoming tabs.

### 3.31 Voice & TTS Subsystems

**`voice_module.js` (919 lines, exposes `window.AlloFlowVoice`)** — unified speech-recognition layer
- `getCapabilities()` — detects browser support (`window.SpeechRecognition || webkitSpeechRecognition`, MediaRecorder mimes)
- Persistent voice preferences (`alloflow_voice_pref` localStorage)
- Live transcription with both `onTranscript(simple)` and `onRichResult(rich)` callbacks
- MediaRecorder fallback chain: `audio/webm;codecs=opus` → `audio/webm` → `audio/mp4` → default
- Configurable `maxDurationMs` (60s default), `intentionallyStopped` differentiation, interim vs. final transcript handling
- Designed to replace 7+ inline SpeechRecognition reimplementations across the monolith

**`tts_module.js` (595 lines, exposes `window.AlloModules.TTS = createTTS(deps)`)** — multi-provider TTS
- **Primary**: Gemini TTS via `generativelanguage.googleapis.com/v1beta/models/${tts}:generateContent`; PCM-to-WAV conversion in-browser
- **Fallback 1**: Kokoro TTS (`window._kokoroTTS.speakStreaming`) — offline-capable, voices prefixed `af_/am_/bf_/bm_`; auto-offered when Gemini quota or auth fails
- **Fallback 2**: Browser-native `speechSynthesis` (last resort)
- `AVAILABLE_VOICES` registry; voice-name validation defaults to `Puck` if invalid
- Sequential queue (`state.queue`) prevents overlapping synthesis requests
- Per-call: voice / speed / language / streaming option

### 3.32 Adaptive Controller — gamepad + mouse-cursor accessibility layer

`adaptive_controller_module.js` (395 lines) — turns any gamepad into a full system controller. Critical accessibility feature for students with motor impairments who can't use keyboard/mouse.

- Gamepad polling loop with `_gpadDot` visible cursor overlay (fake mouse)
- Edge-detect button presses (`_gpadBtnEdge`) and analog-stick movement (`_gpadAxis` with deadzone 0.2)
- Translates buttons to keyboard events (`KeyboardEvent` with bubbling), mouse clicks, scroll
- Special handling for `<canvas>` (3D tools) — right stick controls camera/movement when canvas is focused
- `aria-label`-aware target detection: hover via `closest('button,a,[role="button"],input,...')`; reads label aloud
- Vibration feedback via `vibrationActuator`
- Per-button mapping persisted

This module is what makes AlloFlow usable with adaptive controllers (Xbox Adaptive, switch interfaces via USB-HID adapters). Major UDL feature, mostly invisible because it just-works.

### 3.33 Math Fluency Components

`math_fluency_module.js` (3,878 lines) — exposes 2 React components:
- **`MathFluencyPanel`** (`window.AlloModules.MathFluency`) — full math-fact fluency assessment + practice tool
- **`FluencyMazePanel`** (`window.AlloModules.FluencyMaze`) — gamified maze navigation where correct answers unlock paths

Both used inside the Math Fluency view + activity launchers.

### 3.34 Community Catalog (`catalog_module.js`)

`CommunityCatalog` (532 lines) — teacher-to-teacher resource sharing. 2 internal tabs:
- **Browse** — search/filter shared content from other teachers
- **Submit** — share your own lesson with the community (FERPA-aware; submission UI strips student data)

Currently catalog is local/manual; future cloud-sync planned.

### 3.35 Error Reporter (`error_reporter_module.js`)

426 lines — captures errors and routes to a Google Form for triage. Quiet but load-bearing infrastructure.

- **Auto-buffers** the last 50 errors (configurable via `MAX_BUFFERED`) — `console.error`, `unhandledrejection`, async-stack frames
- Optionally also captures `console.warn` (per-user pref `includeWarns`)
- Pre-fills a Google Form (`docs.google.com/forms/d/e/1FAIp.../viewform?usp=pp_url`) with: error log, browser+device, URL, screen size, last 15 errors-only
- Persistent log in `localStorage:alloflow_error_log` survives across sessions
- User-facing surface: AlloBot error-report button + Help → "Report a Problem"

This means Aaron actually receives every production error a real user encounters — even silently — provided they tap the report button.

### 3.37 Student Interaction Module (`student_interaction_module.js`)

297 lines — student-side submission + feedback flow:
- **`StudentSubmitModal`** — gives students a structured way to submit their work (history-aware: shows what they've done, what to attach)
- **`DraftFeedbackInterface`** — student-facing draft interface with AI feedback turns

### 3.38 Visual Panel Module (`visual_panel_module.js`)

1,300 lines — `VisualPanelGrid` (the panel view used by the Visual / Comic / Storyboard tools):
- 6-panel grid for sequential visual storytelling
- Per-panel refine / regenerate
- Editable labels with TTS
- Annotation overlay (initial annotations + change callback)
- Teacher Mode unlocks per-panel challenge submission
- AI integration via `callGemini`

### 3.39 View Modules — full inventory (28 view modules)

Each `view_*_module.js` registers a primary `XxxView` component on `window.AlloModules.XxxView`. The monolith renders these via `activeView === 'xxx'` switches. Comprehensive list:

| View Module | Component | Purpose |
|---|---|---|
| view_adventure_module | AdventureView | Adventure Mode story panel + choice handler |
| view_alignment_report_module | AlignmentReportView | Standards alignment report (CCSS/state) |
| view_analysis_module | AnalysisView | Text analysis output renderer |
| view_brainstorm_module | BrainstormView | Brainstorm output (cards, idea grid) |
| view_concept_sort_module | ConceptSortView | Drag-to-categorize concept-sort UI |
| view_dbq_module | DbqView | Document-Based Question interactive view (1,340 lines) |
| view_export_preview_module | ExportPreviewView | Pre-export visual review |
| view_faq_module | FaqView | Generated FAQ accordion |
| view_gemini_bridge_module | BridgeSendModal + BridgeMessageModal | Live teacher↔student bridge messaging (Round 6 extraction) |
| view_glossary_module | GlossaryView | Glossary terms with definitions, examples, audio (2,267 lines) |
| view_image_module | ImageView | Generated image viewer + refinement controls |
| view_launch_pad_module | LaunchPadView | Initial blank-state launchpad with featured prompts |
| view_lesson_plan_module | LessonPlanView | Full lesson plan editor + UDL sections |
| view_math_module | MathView | Math problem set with solver, scratchpad, hints |
| view_misc_modals_module | UDLGuideModal + AIBackendModal | UDL framework guide + Gemini API key configuration |
| view_misc_panels_module | PdfDiffViewer + GroupSessionModal + FluencyModePanel + SourceGenPanel + TourOverlay + VolumeBuilderView | 6 misc panels (Round 7 extraction) |
| view_outline_module | OutlineView | Outline tree (collapsible sections) |
| view_pdf_audit_module | PdfAuditView | The 6,205-line PDF audit modal (largest extraction) |
| view_persona_chat_module | PersonaChatView | Persona Chat conversation interface |
| view_project_settings_module | ProjectSettingsView | Project configuration panel |
| view_quiz_module | QuizView | Quiz player + grade results (3,311 lines) |
| view_renderers_module | ViewRenderers | Shared render utilities used across views |
| view_sentence_frames_module | SentenceFramesView | ELL/EL sentence frames with student fill-ins |
| view_sidebar_panels_module | 18 sidebar panels (Round 8 extraction) | All sidebar tool config panels |
| view_simplified_module | SimplifiedView | Simplified-text reader |
| view_spotlight_tour_module | SpotlightTourView | Onboarding tour overlay |
| view_timeline_module | TimelineView | Interactive timeline with revisions |
| view_word_sounds_preview_module | WordSoundsPreviewView | Word Sounds Studio entry preview |

### 3.40 Other Infrastructure Modules

| Module | Purpose |
|---|---|
| **gemini_api_module.js** (324 lines) | Wraps Google `generativelanguage.googleapis.com` calls; quota detection; auth fallback |
| **content_engine_module.js** (1,918 lines) | `createContentEngine(deps)` factory — central content + revision orchestrator |
| **timeline_revision_module.js** (551 lines) | `validateSequenceStructure`, `handleExplainTimelineItem`, `handleTimelineRevision`, `handleAutoFixTimeline`, `handleVerifyTimelineAccuracy` |
| **generate_dispatcher_module.js** (3,846 lines) | Central `handleGenerate(activeView, ...)` switch dispatching to per-view generators |
| **prompts_library_module.js** (221 lines) | `createPromptsLibrary(deps)` factory exposing prompt templates per view/mode |
| **adventure_handlers_module.js** (1,161 lines) | `AdventureHandlers` factory — all adventure-page interaction handlers |
| **adventure_session_handlers_module.js** (667 lines) | `AdventureSessionHandlers` for live multi-student facilitation |
| **safety_checker_module.js** (151 lines) | `SafetyContentChecker` — content moderation via Gemini Safety API + heuristics |
| **firestore_sync_module.js** (141 lines) | Firestore session sync (live sessions); uses Firebase SDK |
| **audio_banks_module.js** (387 lines) | `AudioBanks` — instruction-audio Proxy for ~60+ pre-recorded prompts |
| **voice_config_module.js** (132 lines) | `VoiceConfig` — voice-name catalog + per-voice config (TTS speed, pitch, language) |
| **ui_font_library_module.js** (399 lines) | `FONT_OPTIONS` — accessibility-aware font picker (OpenDyslexic, Lexend, Atkinson Hyperlegible, etc.) |
| **ui_language_selector_module.js** (140 lines) | `UiLanguageSelector` — multi-language picker bound to `LanguageContext` |
| **canvas_tips_module.js** (62 lines) | `CanvasTips` — Gemini Canvas-specific micro-tooltips (e.g., "click outside to keep edits") |
| **misc_components_module.js** (1,032 lines) | `AnimatedNumber`, `ClozeInput`, `WordSoundsReviewPanel` (canonical version with `onRegenerateManipulationTask`) |
| **large_file_module.js** (272 lines) | `LargeFileHandler` + `LargeFileTranscriptionModal` for >10MB PDF/audio uploads |
| **key_concept_map_module.js** (291 lines) | `KeyConceptMapView` — branch-based concept-map UI |
| **module_scope_extras_module.js** (260 lines) | Late-loaded helpers/utilities accessed via `window.AlloModules.ModuleScopeExtras.*` |
| **misc_handlers_module.js** (496 lines) | `MiscHandlers` — assorted small handler functions |
| **label_positions_module.js** (41 lines) | `LABEL_POSITIONS` — i18n-aware position constants for image annotations |

### 3.41 Puzzle Challenge Engine (`escape_room_module.js`)

2,267 lines — beyond the StudentEscapeRoomOverlay + EscapeRoomTeacherControls (in teacher_module), this provides the engine itself:
- **`createEscapeRoomEngine(deps)`** — factory producing a full puzzle-room engine
- **`useEscapeRoomTimer(deps)`** — React hook for synchronized countdown
- **`EscapeRoomGameplay`** — gameplay surface
- **`EscapeRoomDialogs`** — dialog system for puzzle reveals + hints

### 3.36 Generation Helpers (`generation_helpers_module.js`)

671 lines — exports a suite of `handleGenerate*` functions that drive content generation across views:
- **`handleGenerateMath`** — math problem generation with mode-aware prompting (simplify / solve / evaluate / factor / graph / compute / word_problem / prove / convert), includes per-problem `_verification` (verified/mismatch flags) and manipulative-support snapshots
- **`handleGenerateFullPack`** — full lesson-pack generator (Lesson DNA framework with target group, existing-history awareness, prior-analysis ingestion); generates Source → Analysis → Glossary → Quiz → Outline → all aligned artifacts in one batch

Both factor through a shared deps pattern — e.g., `mathInput`, `mathMode`, `history`, `callGemini`, `rosterKey.groups`, etc.

### 3.25 Teacher / Admin Module Components (`teacher_module.js`)

10 React components shipped from this 2,823-line module:

| Component | Purpose |
|---|---|
| **RosterKeyPanel** | Class-roster manager: import/export, group create/remove, per-group profile + metadata, per-student assignment, batch-generate per group |
| **SimpleBarChart** | Reusable a11y-friendly inline bar chart |
| **SimpleDonutChart** | Reusable inline donut chart with label slot |
| **ConfettiEffect** | Reduced-motion-aware celebration animation |
| **StudentEscapeRoomOverlay** | Live escape-room view shown to student during teacher-driven session; tracks streak, solved-puzzle count, time remaining |
| **EscapeRoomTeacherControls** | Teacher's controls during a live escape-room session: pause/resume, time adjust, hint dispense, end session |
| **TeacherLiveQuizControls** | Teacher's live-quiz controls: per-group resource push, language switch, profile push, group create/delete/assign; image generate/refine for prompts |
| **LongitudinalProgressChart** | Multi-session student-progress trend chart |
| **LearnerProgressView** | Per-student deep-dive: longitudinal progress + analytics + recent activity |
| **TeacherDashboard** | Top-level dashboard shell: lists students, opens deep-dive, opens Behavior Lens, swap views, generate per-student resources |

### 3.26 UI Modals Module Components (`ui_modals_module.js`)

5 React components for system-level modals:

| Component | Purpose |
|---|---|
| **StudentQuizOverlay** | Student-side quiz overlay with mode-styled UI (4+ visual modes) |
| **TeacherGate** | Auth gate that protects teacher-only views (passcode + role check) |
| **RoleSelectionModal** | First-launch role picker (Student / Teacher / Parent / Independent); includes mic-permission check |
| **StudentEntryModal** | Student onboarding modal: animal-name picker (adjective + animal) for anonymous identity |
| **StudentWelcomeModal** | Post-entry welcome screen for students |

All five register on `window.AlloModules` for monolith access.

### 3.24 Persona Chat — Quest & Rapport System (deeper detail)

`personas_module.js` — beyond the basic chat, implements a full simulation:

- **Quests** — each character has a `quests: [{ id, text, difficulty, isCompleted }]` array; quest difficulty is a rapport threshold the student must reach to "unlock" / satisfy the quest
- **Rapport tracking** — per-message rapport delta from Gemini grader (`charA: { rapportChange: int, completedQuestId: 'q1' | null }`)
- **Multi-character harmony** — when chatting with multiple characters in the same scene, harmony scores between character pairs evolve based on what the student says
- **Suggested Questions** — Gemini-generated 3 conversation-starter prompts per character
- **Quest completion** — automatic; the model judges whether the student's question/statement satisfies a Quest Objective
- **Cross-session persistence** — characters, quest state, rapport, harmony all preserved per project

This makes Persona Chat closer to a narrative role-play game than a chatbot — students aren't just talking to historical figures, they're earning their trust over time.

| Subsystem | Lines | Notes |
|---|---|---|
| **PDF Accessibility Audit Modal (extracted)** | ~7,189 source lines (Round 4) | Largest single feature; full audit pipeline + remediation + diff + chunk map + fidelity verification + ADA Title II legal context + Knowbility partner panels |
| **Doc Builder Insert Blocks** | Inline IIFE in monolith; per project memory off-limits to extract | 21-block picker; KaTeX/Prism lazy-CDN-loaded |
| **AlloBot Sage** | Roguelite where spells unlock from mastery in other STEM tools | `allobot_module.js`; cross-tool meta-game layer |
| **AlloHaven** | Cozy-room meta-experience: students earn 🪙 tokens by completing Pomodoro focus sessions OR writing reflection journal entries, then spend tokens on AI-generated decorations placed on a wall+floor grid. **6 decoration categories × 3 curated slots = 18 decoration types** with theme-aware art styles + hierarchical category→specific picker (e.g., Companion → Real animal/Imaginary creature/Stuffed companion → specific creature). **Phase 1 ships 4 layers**: cozy game, trophy case, portfolio, reflection journal. **~30 reflection prompts across 7 thematic categories**. Persistence: localStorage. Theme inherited from main AlloFlow theme. **Deliberately no leaderboards / streak punishment / peer comparison** — anti-toxic-gamification stance. | `allohaven_module.js` |
| **Symbol Studio** | AI-powered visual communication toolkit (Boardmaker alternative). **7,742-line module** with ~10 distinct internal features: AI symbol generation (PCS-style via Imagen + image-to-image), communication boards (multilingual labels), visual schedules, social stories, vocabulary boards, **Word Garden** (interactive vocabulary practice with animations), **Vocabulary Familiarity System** (track which words a student has mastered), **IEP Goal Tracking** (per-student communication goals), avatar/profile management (multiple student profiles with cloud sync), printable boards (print CSS for paper backup), export to JSON. Imagen-backed for symbol creation; supports image-to-image refinement. | `symbol_studio_module.js` |
| **StoryForge** | Student story-creation tool with AI illustration, narration, AI grading, storybook export. Teacher gallery for student submissions (FERPA-gated by `!_isCanvasEnv`). | `story_forge_module.js` |
| **Sample Lesson Library (`examples/`)** | Three pre-built starter lessons shipped in the repo: **civil_war.json**, **photosynthesis.json**, **water_cycle.json**. Plus `lesson_briefs.md` (lesson scaffold templates) and `readme.md` (usage). Could power the future Lesson Template Gallery (the §3 Onboarding suggestion). | Currently file-based; not exposed in UI yet | (Future) | `examples/*.json` |
| **Adventure Shop (collectibles)** | In-Adventure-mode collectible inventory items (tools, knowledge artifacts, social currency). Items defined dynamically via `ADVENTURE_SHOP_ITEMS` (loaded from CDN). Used as rewards for student choices in Adventure Mode narratives. | Auto in Adventure Mode at relevant story branches | Student | `ADVENTURE_SHOP_ITEMS` populated via `_upgradeAlloData` (CDN module) |
| **Behavior Lens** | FBA/BIP behavioral observation + data collection suite. **27,643-line module** with ~15 distinct internal tools/panels: ABCModal (Antecedent-Behavior-Consequence recording), ABCDataPanel (visualization), LiveObsOverlay (live observation), OverviewPanel (dashboard), FrequencyCounter, IntervalGrid, TokenBoard (token economy), HotspotMatrix (pattern identification), ExportPanel (data export), IEP-Ready FBA Report generator, SMART goals builder, reinforcement schedule library (FR/VR/FI/VI/DRO), 4 reinforcer category libraries (social/activity/tangible/sensory), 8-item classroom structure observation rubric (structure/schedule/rules/noise/seating/materials/transitions/positive-corrective ratio), 10-state student mood tracker, de-escalation skill rotation (empathy/listening/choice/rapport), RTI tier comparison (Tier 1/2/3 phase-change tracking), functional analysis A/B comparison, 5-tier XP/leveling system (Novice→Practitioner) | `behavior_lens_module.js` |
| **Report Writer** | AI-assisted clinical report generation with accuracy checks | `report_writer_module.js` |

---

## 4. STEM Lab tools

152 self-contained interactive tools (registry count, Dec 29 2026), accessed via the **STEM Lab modal** (`showStemLab=true`). Each registers via `window.StemLab.registerTool(id, config)` and shows up as a tile in the modal grid grouped by subject. Tools added after the §4.1–§4.9 tables were last balanced are listed in [§4.10](#410-tools-added-after-the-category-tables-were-last-balanced).

### 4.1 Mathematics (27 tools)
*(Includes `geometryProver`, registered as a second tool inside `stem_tool_geo.js`. Also note: `fractionViz` is an alias for `fractions` — both registered in `stem_tool_fractions.js` pointing to the same plugin object.)*

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `algebraCAS` | Algebra CAS | Computer Algebra System with solver, equation builder, balance scale, AI tutor | 6-12, AP |
| `inequality` | Inequality Grapher | Number-line visualizer for inequalities with notation, quizzing, value testing | 6-12 |
| `calculus` | Calculus Lab | Riemann sums, derivatives, guided discovery missions | 9-12, AP |
| `fractionViz` | Fractions Lab | 6 tabs: Practice, Compare, Operations, Equivalents, Converter, Fraction Wall | 3-8 |
| `multtable` | Multiplication Table | Interactive times tables with visual + audio feedback | K-5 |
| `numberline` | Number Line | Explore, Challenges, Skip Count tabs | K-5 |
| `unitConvert` | Unit Converter | Visual comparison, quiz, AI word-problem generation | 6-12 |
| `protractor` *(file: `stem_tool_angles.js`)* | Angles Explorer | Interactive protractor with classification, real-world examples, polygon angles, clock calculator, badges | 3-8 |
| `areamodel` | Area Model | Visual multiplication with area model grids, distributive property, partial products, 12 badges | 3-5 |
| `coordinate` *(file: `stem_tool_coordgrid.js`, id `coordgrid`)* | Coordinate Grid | 3 tabs (Explore, Quadrant Tour, Real-World Maps: chess, battleship, lat/long). Plot points and lines; slope/distance/midpoint challenges; 10 badges. Grade-band pass (Nov 3 2026): 5 = quadrant I, 6 = four quadrants + polygons, 8 = Pythagoras + slope; seven generated tasks with named misconceptions, hint ladders, a keyboard grid cursor and "describe my points". Optional AI tutor (free-text question, safety-gated since 2026-11-20; see §5.9.1) | 5-8 |
| `geometryWorld` | Geometry World | 3D block-based math explorer with AI voxel geometry lessons + WebXR VR support | 6-12 |
| `volume` | Volume Explorer | 3D volume explorer for composite shapes (standalone, distinct from monolith Volume Builder) | 6-9 |
| `geoSandbox` | GeoSandbox | 3D geometry sandbox with formulas + STL export | 9-12 |
| `funcGrapher` | Function Grapher | Function visualization + transformations | 9-12 |
| `graphCalc` | Graph Calculator | Graphing calculator with function composition + analysis | 9-12, AP |
| `dataPlot` | Data Plotter | Scatter/bar/line/pie/histogram/box plot/ogive, confidence intervals, z-score | 9-12, AP |
| `statsLab` | Statistics Lab | AP Psych/Bio descriptive + inferential tests; jStat-backed; AI-graded interpretation | 9-12, AP |
| `logicLab` | Logic Lab | Propositional logic, proof construction, reasoning exercises | 9-12 |
| `probability` | Probability Lab | Coin flips, dice, spinners, sports statistics simulations | 6-12 |
| `base10` *(file: `stem_tool_manipulatives.js`)* | Math Manipulatives | Base-10 blocks, abacus, slide rule, place value quizzes | K-5 |
| `geometryProver` | Geometry Prover | Theorem exploration, proof construction, discover geometric relationships (registered as 2nd tool inside `stem_tool_geo.js`) | 6-12 |
| `areaPerimeter` | Area & Perimeter Lab | Tile, compare, decompose, and investigate 2-D shapes while building area and perimeter reasoning. | unreviewed |
| `arithmeticStudio` | Arithmetic Strategy Studio | Learn addition, subtraction, multiplication, and division through models, strategies, estimation, and mistake analysis. | unreviewed |
| `dataLab` | CODAP Data Science | Real data science in CODAP — the Concord Consortium’s open data workspace — with an AlloFlow Socratic tutor beside it that asks questions about YOUR data instead of giving answers. | unreviewed |
| `lumen` | Lumen Research Canvas | Study sources or analyze data in one evidence workspace where every claim stays connected to what supports it. | unreviewed |
| `ratioLab` | Ratios, Rates & Proportions Lab | Explore ratio tables, double number lines, unit rates, percents, and proportional relationships. | unreviewed |
| `timeSchedule` | Time & Schedule Lab | Link analog and digital clocks, model elapsed time, reason about schedules, and convert 12/24-hour time. | unreviewed |

### 4.2 Biology & Life Sciences (31 tools)

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `anatomy` | Anatomy Explorer | 10 body systems, 129 anatomical structures, quiz mode | 6-12, AP |
| `brainAtlas` | Brain Atlas | Interactive brain region exploration with neural pathways | 6-12 |
| `dissection` | Dissection Lab | Virtual dissection with layered specimens + guided lessons | 6-12 |
| `dnaLab` | DNA / Genetics Lab | 11 sub-tools: Build, Replicate, Transcribe, Translate, Mutate, CRISPR, Protein, Forensics, Challenge, Battle, Learn | 9-12, AP |
| `punnett` | Punnett Square Lab | 8 sub-tools: Punnett Cross, Pedigree Builder, Population Genetics, Trait Explorer, DNA→Protein, Challenge, Gene Defense Battle, Learn | 9-12 |
| `cell` | Cell Biology Simulator | 11 living micro-organisms in simulated petri dish; discovery + quiz modes | 6-12 |
| `aquarium` | Aquarium Ecosystem Simulator | Progression + economy system with fish management | 3-8 |
| `beehive` | Beehive Colony Simulator | Colony dynamics, nectar economics, waggle dances, seasonal cycles | 6-12 |
| `companionPlanting` | Companion Planting Lab | Three Sisters garden simulator (Sims-style management + soil science) | 6-12 |
| `birdLab` | BirdLab — I-Spy Ornithology | Layered SVG habitats with animated bird movement signatures; pairs with Cornell Merlin | 3-12 |
| `migration` | Migration Lab | V-formation aerodynamics, wind currents, migration routes | 6-12 |
| `fireEcology` | Fire Ecology | Fire ecology + Indigenous land stewardship with cultural burning simulator | 6-12 |
| `evoLab` | Evolution Lab | Natural selection: Selection Sandbox, Beak Lab, Phylogenetic Tree Builder | 9-12, AP |
| `waterCycle` | Water Cycle | Precipitation, evaporation, condensation dynamics | 3-8 |
| `petsLab` | Pets Science Lab | Physiology, ethology, nutrition, genetics, domestication evolution; cross-links to BehaviorLab + EvolutionLab | 3-12 |
| `behaviorLab` | Behavior Lab | Operant + classical conditioning simulator with animated Skinner box | 9-12, AP |
| `firstResponse` | First Response Lab | Medical emergencies: CPR, AED, Stop the Bleed, choking, stroke, seizure, anaphylaxis; cited orgs (AHA/Red Cross/Stop the Bleed/Epilepsy Fdn/ASAN/NAMI) | 6-12 |
| `ecosystem` | Ecosystem Simulator | Predator-prey Lotka-Volterra canvas simulation with live population dynamics + biome variants (grassland, forest, etc.) | 6-12 |
| `epidemicSim` | Epidemic Simulator | Disease-spread dynamics with R₀, latent period, mortality; example pathogens (COVID-19) | 9-12, AP |
| `alphaFoldExplorer` | AlphaFold Explorer | Look up public AlphaFold DB protein structures by UniProt/accession, view them in Mol*, import downloaded AlphaFold result files, prepare AlphaFold Server or AlphaFold 3 local-code JSON, and guide students through classroom presets, grade-leveled lessons, biology-context investigation briefs, LMS-ready assignment packe | unreviewed |
| `butterfly` | Butterfly Habitat Lab | Explore a summer meadow as a monarch, compare nectar and host plants, and build a field journal. | unreviewed |
| `cellAtlasLab` | Cell Atlas Lab | Move between a version-pinned real pancreas snapshot and teaching models for pancreas, lung, and brain; reason about markers, methods, bias, and protein structure. | unreviewed |
| `cephalopodLab` | Cephalopod Lab | The intelligence + behavior + camouflage biology of octopuses, squid, cuttlefish, and nautilus. Headline: Hunter Sim — play a cephalopod hunter, pick species + habitat + prey + tactic, run the camouflage minigame, time the strike, learn the real biology behind each species' adaptations. | unreviewed |
| `dinoLab` | Dino Lab | Explore dinosaurs across deep time, compare species, dig fossils, build food webs, and connect birds to dinosaurs. | unreviewed |
| `fieldJourneys` | Field Journeys (Pilot) | See the tool. | unreviewed |
| `kitchenLab` | Kitchen Lab | Cooking & food safety life skills with culinary science: USDA safe temps + bacteria danger zone, knife cuts (dice / julienne / chiffonade / brunoise), heat techniques (sauté / sear / simmer / braise / roast / fry / steam), the Maillard reaction, top-9 allergens. Includes real-time recipes and a 3D skills studio with ac | unreviewed |
| `microbiology` | Microbiology Lab | NGSS MS-LS1 + HS-LS1 + HS-LS3 + HS-LS4. The microbial world: bacteria (beneficial + pathogenic), viruses (incl. COVID, flu, HIV, phages, measles), microscopy (light + phase + fluorescent + EM + AFM, plus a virtual-microscope slide-swap with rendered E. coli / Streptococcus / Paramecium / Plasmodium / T4 phage), antibio | unreviewed |
| `organismId` | Taxonomy Explorer | Explore the ranked tree of life, the lookalike pairs that fool people, and why classification keeps changing. | unreviewed |
| `raptorHunt` | Raptor Hunt: Predator Physics + Biology | Three.js stoop simulator + deep science of raptor hunt mechanics: talon grip force, vision, flight physics, silent flight, and the DDT-era recovery story. 20-species roster from peregrine to harpy. | unreviewed |
| `stewardshipHub` | Environmental Stewardship Campaigns | Cross-campaign launcher across multiple regions and biomes. 5 deep Maine campaigns plus 10 cross-region scenarios across all five mechanic families: fire (Yarralin Australia, Karuk Northern California), conservation (Yellowstone wolves, Akagera Rwanda lions), public health (Mumbai dengue, Liberia 2014 Ebola), watershed | unreviewed |
| `treeLab` | Tree Life Lab | Run a tree’s carbon budget across centuries: what limits photosynthesis hour to hour, what it costs to stay alive, and how a tree makes more of itself with and without seeds. | unreviewed |

### 4.3 Chemistry & Materials (8 tools)
*(Includes `rockCycle`, registered as a 2nd tool inside `stem_tool_rocks.js`.)*

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `chemBalance` | Chemistry Lab | 8 sub-tools: Equation Balancer, Reaction Types, Stoichiometry, Molecular Viewer, Lab Safety, Challenge, Element Battle, Learn | 9-12, AP |
| `titrationLab` | Virtual Titration Lab | S-curve graphing, safety drills, incident simulator | 9-12, AP |
| `molecule` | Molecule Lab | 118-element periodic table, 32 compound recipes, Bohr model, reaction simulator | 6-12 |
| `semiconductor` | Semiconductor Lab | Band gaps, doping, P-N junctions, transistors, logic gates | 9-12 |
| `rocks` | Rocks & Minerals Lab | Rock cycle tools + mineral identification | 3-12 |
| `decomposer` | Decomposer | Material decomposer with canvas molecular visualization | 6-12 |
| `bakingScience` | Baking Science Lab | **7 sub-tools** (was 4 in earlier docs): Leavening Lab, Emulsion Mixer, Recipe Scaler, Oven Timeline, Bake Diagnosis, Gluten Lab, Browning Lab (Maillard vs. caramelization) | 6-12 |
| `rockCycle` | Rock Cycle | Companion to Rocks & Minerals — focused rock-cycle visualization (registered as 2nd tool inside `stem_tool_rocks.js`; description currently empty in source — under-documented) | 6-9 |

### 4.4 Earth & Space (15 tools)
*(Note: SkySchool — visual layers, lakes/rainbows/animals/farms — is a sub-feature of `stem_tool_flightsim.js`, not a standalone tool.)*

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `plateTectonics` | Plate Tectonics Explorer | Tectonic plates, earthquakes, volcanoes, continental drift | 6-12 |
| `climateExplorer` | Climate Explorer | Carbon calculator, renewables sim, climate justice, solutions spotlight | 6-12 |
| `galaxy` | Galaxy Explorer | Celestial bodies + galactic structure | 6-12 |
| `solarSystem` | Solar System | Planetary motion, orbital mechanics | 3-12 |
| `universe` | Universe Explorer | Cosmic scale + astronomical phenomena | 6-12 |
| `spaceColony` | Space Colony Simulator | Settlement design + resource management in space | 6-12 |
| `spaceExplorer` | Space Explorer Roguelike | AI roguelike STEM tool: 6 destinations, crew system, tech tree, WCAG AA | 6-12 |
| `moonMission` | Moon Mission Simulator | Apollo mission: Launch, Orbit, Transit, Descent, EVA, Return | 6-12 |
| `astronomy` | Night Sky & Astronomy | Earth & Space Science: constellations (with Wabanaki + cross-cultural sky traditions), moon phases, planets, seasons, stars, galaxies, eclipses, observing practice, light-pollution awareness. NGSS MS-ESS1 + HS-ESS1. Place-based for Maine + extendable. Printable observing checklists. | unreviewed |
| `geologyExplorer` | Geology Explorer | Excavate a 3D crust cross-section, identify rocks, read layers, and find the pluton that cuts through them. | unreviewed |
| `gisStudio` | GIS Studio | Build, plan, compare, compose, sequence, review, and export accessible GIS and remote-sensing investigations. | unreviewed |
| `scaleExplorer` | Scale Explorer | Zoom smoothly across 42 powers of ten, from the observable universe down to a proton, seeing what lives at every scale. Equal steps across the screen mean equal ratios, so "ten times bigger" always looks the same distance. Compare any two things and find out how many of one fit across the other. Fully keyboard-drivable | unreviewed |
| `spaceStation` | Space Station | Float through the International Space Station and work a crew shift: run research, troubleshoot life support, practice low-g movement, explore a clickable 3-D map, and learn the engineering behind life in orbit. NGSS MS-ETS1 in Earth’s strangest laboratory. | unreviewed |
| `weatherSystems` | Weather Systems & Forecasting | Explore fronts, pressure, humidity, wind, radar, station models, severe-weather hazards, and evidence-based forecasting. | unreviewed |
| `zoomGallery` | Zoom Gallery | Zoom deep into real, openly-licensed images — Smithsonian Open Access artifacts (CC0) and famous NASA photographs (public domain) — in OpenSeadragon, the viewer museums use. Magnify to the pixel: the Pillars of Creation, an Apollo bootprint, the Apollo 11 capsule, a coral fan. A Notice → Wonder coach sits beside the vi | unreviewed |

### 4.5 Physics (16 tools)

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `circuit` | Circuit Builder | 7 component types, Ohm's Law, electron animation, 10 challenges, Kirchhoff's Laws | 9-12, AP |
| `wave` | Wave Simulator | Frequency adjustment, Doppler effect, wave comparison | 9-12 |
| `physics` | Physics Engine | Core mechanics + motion simulation | 9-12, AP |
| `atcTower` | ATC Tower | Air traffic control sim with spatial reasoning, rate problems, vectors | 9-12 |
| `bikeLab` | Bike Lab | 2D physics sandbox: Newton's laws, mechanical advantage, gearing | 6-12 |
| `skatelab` | Skate Lab | Halfpipe + gap jump physics with energy + rotation; 8 famous-trick scenarios + BMX vehicle toggle | 9-12 |
| `echolocation` | Echolocation Lab | Bat echolocation + sound physics with sonar vision + Doppler effect | 6-12 |
| `echoTrainer` | Echo Trainer | 3D spatial audio echolocation with HRTF binaural audio + Three.js | 6-12 |
| `opticsLab` | Optics Lab | AP Physics 2 geometric + wave optics; 8 tabs side-by-side sims+calculators, 10 sample problems, 25-term glossary, 30-item AP quiz | 9-12, AP |
| `throwlab` | ThrowLab | Sports physics: full 3D drag + Magnus integrator; Pitcher's Mound MVP with 6 pitch types | 6-12 |
| `playlab` | PlayLab | Sports strategy: football + soccer play-design, drag-to-place, animated sim, Coach Mode, drills | 6-12 |
| `coasterLab` | Coaster Lab | Design a roller coaster in full 3-D, predict speeds, g-forces, and bank angles with an educational physics model, pass its simulation inspection, ride onboard with checkpoint questions, and read your own telemetry like an engineer. | unreviewed |
| `heatLab` | Heat & Thermodynamics Lab | Conduction, convection and radiation on a real heat-equation model; insulation R-values; calorimetry mixing; the water heating curve with its two latent plateaus; and why no heat engine reaches 100 percent. | unreviewed |
| `magnetism` | Magnetism Lab | See invisible magnetic fields and learn how electricity makes them. Trace field lines with a live compass, build an electromagnet, spin a DC motor, crank a generator with Faraday’s law, sort magnetic from non-magnetic materials, and explore Earth’s own magnetic shield. NGSS MS-PS2 fields and forces. | unreviewed |
| `nuclearLab` | Nuclear & Radiation Lab | Half-life and decay you can run, what actually stops alpha, beta and gamma, how fission and fusion work, radiation doses on a scale you can read, a simulated Geiger counter that shows why one short count lies, an evidence challenge for testing nuclear claims, why the same accident gets two death tolls a hundredfold apa | unreviewed |
| `particleLab3d` | Particle Lab 3D | Run fully 3D particle experiments with states of matter, gas laws, diffusion, adjustable collision cross sections, attraction, live measurements, and particle tracing. | unreviewed |

### 4.6 Engineering & Technology (15 tools)

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `archStudio` | Architecture Studio | 3D building simulator with STL + blueprint SVG export | 9-12 |
| `gameStudio` | Game Design Studio | Tile palette + tilemap editor for 2D game creation | 6-12 |
| `codingPlayground` | Coding Playground | Visual canvas output + block/text-based coding | 3-12 |
| `autoRepair` | Auto Repair Shop | Vehicle diagnostic thinking + maintenance skills | 6-12 |
| `cyberDefense` | Cyber Defense Lab | Phishing detection, password strength, cipher playground | 6-12 |
| `renewablesLab` | Renewables Lab | Physics + engineering of solar, wind, hydro, geothermal, wave, tidal, biomass; Mix Designer; Maine home solar calc | 6-12 |
| `flightSim` | Flight Sim | Aircraft physics + flight dynamics | 6-12 |
| `weldLab` | Weld Lab | 8 modules: Heat Input, Bead Lab, Defect Hunt, Process Compare, Joint Catalog, Symbols Reader, PPE & Safety, Career Pathways; Maine BIW/EMCC/AWS data | 9-12 |
| `roadReady` | RoadReady (Driver's Ed) | Raycaster driving sim + permit test + parking 2D + hypermiling lab; Maine focus | 9-12 |
| `printingPress` | Printing Press | Gutenberg screw-press simulation with Guided Tour mode + 7 modules (mechanics, type-setting, ink/composition, pull/proof, People view with Gutenberg/Erasmus/etc., AD FONTES compose-stick challenge, Who-Said-This attribution game). Built for King Middle EL Education demo May 12 2026; ~2,023 lines. Atmospheric backdrop pass: planet-and-atmosphere layered glow. | 6-12 |
| `bridgeLab` | Bridge Engineering Lab | NGSS MS-ETS1 + HS-ETS1 + HS-PS2. Truss stress simulator with adjustable span/height/load/material, bridge type comparison (beam/truss/arch/suspension/cable-stayed), materials database, force types, real-world case studies (Tacoma Narrows, Hyatt Regency, Tay, Silver, plus Brooklyn/Golden Gate/Akashi/Millau), engineering | unreviewed |
| `cityLab` | City Planning Lab | Design a town under conflicting constraints. Three towns: Riverbend has stormwater and a bond, Mesa Hollow a fixed aquifer and irrigation water, Harborlight sea level rise and storm surge by 2050. Rational-method runoff, walk distance, costed roads, a 3D model. Redlining and urban renewal as documented history. | unreviewed |
| `machineLab` | Machine Lab | Levers, pulleys, ramps, wedges and screws. See how simple machines trade distance for force, and prove it with your own predictions. | unreviewed |
| `openBim` | OpenBIM Companion | Plan an accessible semantic building model, approve every proposed change, and prepare an open IFC project for Bonsai. | unreviewed |
| `printLab` | 3D Print Lab | Design or import a 3D model, inspect it against a school printer profile, compare material tradeoffs, and prepare a staff-review handoff. | unreviewed |

### 4.7 Creativity & Arts (8 tools)

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `artStudio` | Art Studio | Color harmony palette creation + pixel art | K-12 |
| `worldBuilder` | World Builder | Collaborative literary RPG with multiplayer world + writing-based mechanics | 6-12 |
| `musicSynth` | Music Synthesizer | Piano, scales, chords, harmony pad, beat pad | K-12 |
| `singing` | Singing Lab | Pitch training, vocal range finder, vibrato analysis | 6-12 |
| `oratory` | Oratory | Public speaking + presentation skills | 6-12 |
| `freeForms` | Free Forms | Build your own World of Forms: fill an archetypal 3D structure (Venn, story mountain, fishbone…) with your OWN ideas, sculpt them, and get AI coaching on the whole composition. | unreviewed |
| `sourcebook` | Sourcebook | Find open textures and visual assets for educational materials or artwork, with source and reuse information. | unreviewed |
| `wheelAndFire` | Wheel & Fire: Pottery Lab | Shape volume-conserving clay by wheel or hand, measure wall and coil stability, control heatwork, test post-firing function, and study pottery technologies in specific cultural contexts. | unreviewed |

### 4.8 Computer Science & AI (12 tools)
*(Includes `datastudio` companion to `dataplot`.)*

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `llmLiteracy` *(file: `stem_tool_llm_literacy.js`, id `llm_literacy`)* | AI Literacy Lab | 7 sections: 1. How LLMs Work (tokens, next-token prediction, temperature demo + free-prompt playground) · 2. Why LLMs Get Things Wrong (hallucination gallery) · 3. Prompt Craft (weak-vs-strong A/B, live iteration workshop, prompt journal) · 4. Prompt Anatomy (12 phrases) · 5. Hallucination Spotter · 6. When to Use AI (UDL scaffold-vs-substitute, personal coach) · 7. Quick Reference (printable). Live Gemini calls; all 3 student-text AI surfaces are safety-gated via `aiSafetyGate` since 2026-11-20 (see §5.9.1) | 6-12 |
| `alloBotSage` | AlloBot: Starbound Sage | Roguelite spell-crafter — retrieval-practice-as-combat. **19 spells** each tied to a different STEM tool's mastery (Quantum Leap, Gravity Well, Solar Flare, Nebula Cloak, Fraction Fire, Algebra Arc, Geometry Grasp, Road Ward, Signal Sigil, Hypermile Hex, Phonic Bolt, Rhyme Ring, Narrative Nova, Verb Vortex, Focus Flare, Context Cipher, Home Row Focus, Fluent Keys, Ready Words). **5+ regular enemies** (Void Imp, Data Gremlin, Star Wraith, Rune Moth, Signal Shade) + **3 named bosses** (Lichcopy, Void Leviathan, Paradox Clone). Multiple sectors with bossPool gating. Each spell-cast surfaces a quiz prompt from the linked tool's domain (e.g., reading-fluency questions to cast Phonic Bolt). | 6-12 |
| `typingPractice` | Typing Practice | Disability-first keyboarding: dyslexia font, motor-planning windows, large-key visual keyboard, IEP-workflow | K-12 |
| `a11yAuditor` | Digital Accessibility Lab | WCAG 2.1 AA audit for websites, HTML, documents | 6-12 |
| `appLab` | App Lab | AI Mini-App Generator: hierarchical pipeline, AI builds apps from description | 6-12 |
| `geoQuiz` | Geo Quiz | Geography quiz + knowledge testing | 3-12 |
| `dataStudio` | Data Studio | Data visualization companion to dataPlot; lives at `stem_tool_datastudio.js`. *(Previously had a duplicate registration leftover in `stem_tool_artstudio.js` from before the extraction split — removed May 9, 2026.)* | 6-12 |
| `accessLens` | Access Lens | Point your camera at the world: get a scene description read aloud (built for students who are blind or have low vision), re-read any text in large print, translate signs and handouts into your language, or investigate an object Socratic-style with an AI that asks questions instead of pronouncing answers. | unreviewed |
| `arccity` | Arc City | Author functions, re-light a neon city, and battle across two function-powered Circuit Clash arenas. | unreviewed |
| `cellularLab` | Cellular Automaton Lab | Explore 2-D Life-like worlds with custom B/S rules, predictive and scientific lenses, challenges, 17 classic patterns, dynamic grids, export, and population evidence - plus all 256 elementary 1-D Wolfram rules. | unreviewed |
| `simShelf` | Sim Shelf | A shelf of PhET simulations — the most researched sims in education — wrapped in a Predict → Explore → Explain coach. Lock in a guess before you touch anything, experiment freely, then let the coach compare what you predicted with what you saw. | unreviewed |
| `trajectoryComputing` | Trajectory Computing Lab | Recreate the human-computing workflow: calculate a flight path, debug FORTRAN-style code, sequence punch cards, run a batch job, and independently verify the result. | unreviewed |

### 4.9 Life Skills & Cross-Domain (18 tools)

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `learningLab` | Learning Lab | Bloom's taxonomy, UDL, metacognition, spaced repetition, growth mindset | 6-12 |
| `assessmentLiteracy` | Assessment Literacy Lab | Construct/measurement critique, validated vs. pseudoscience instruments; School Psych at 24 | 9-12 |
| `economicsLab` | Economics Lab | 5 simulators: Supply & Demand, Personal Finance, Stock Market, Business Sim, National Economy | 9-12 |
| `moneyMath` | Money Math | Coins, bills, grocery store sim, currency exchange, tips, budget, compound interest | 3-8 |
| `lifeSkills` | Life Skills | Practical life competency development | 6-12 |
| `nutritionLab` | NutritionLab | Macronutrient Lab + Micronutrient Atlas; physiology-first framing for adolescents; NEDA helpline; sources (USDA / NIH ODS / Harvard / AAP / NEDA) | 6-12 |
| `aquacultureLab` | AquacultureLab: Mussel Farm Sim | Pilot your skiff to your Bagaduce River lease. Deploy droppers, monitor water quality, harvest mussels, learn IALA-B buoyage + lease tiers + climate stressors in a 3D sim. | unreviewed |
| `circuitShelf` | Circuit Shelf | Build and run real electronic circuits in CircuitJS — Paul Falstad’s open-source simulator — wrapped in a Predict → Explore → Explain coach. Pick a challenge, lock in a guess before you wire anything, build it, then let the coach compare what you predicted with what the meters actually read. | unreviewed |
| `consciousnessLab` | Consciousness Theory Lab | Compare scientific theories and philosophical views of consciousness through evidence, predictions, and thought experiments. | unreviewed |
| `fisherLab` | FisherLab: Boating & Fishing Sim | Pilot a Maine skiff. Learn IALA-B buoyage, COLREGS, charts, tides, fish identification, and responsible harvest decisions in an immersive 3D sim. | unreviewed |
| `forge` | Tool Forge | Author, validate, and preview new STEAM Lab / SEL Hub plugins — describe one in plain language (AI builds a conforming plugin) or hand-code against the contract, with a live in-sandbox render-smoke and the same contract gate the deploy pipeline runs. Teacher / developer tool. | unreviewed |
| `lawNavigator` | Education Law Navigator | Read what special-education law actually says, in its own words. Browse the real text of IDEA Part B and Section 504 (fetched from eCFR and date-stamped), search by topic, and see federal and state rules side by side. Nothing here is paraphrased or generated: if the official text is not loaded, the tool says so rather | unreviewed |
| `moleculeShelf` | Molecule Shelf | Explore real 3D molecular structures in Mol* — the viewer used by the world’s Protein Data Bank — from crambin and B-DNA to hemoglobin, an antibody, and the coronavirus spike. Rotate, zoom, and switch representations, with a Notice → Wonder observation coach beside it. | unreviewed |
| `paperTrail` | PaperTrail: Official Documents | Practice reading and completing the documents adult life runs on — job applications, W-4s, leases, medical intake, permits, and your own IEP meeting invitation. Every field is decoded in plain language, the boxes that can cost you are flagged, and all practice uses a fictional identity because you should never type rea | unreviewed |
| `parentingLab` | Science of Parenting Lab | What the parenting literature actually says — and how to tell its strongest claims from its weakest. Warmth and structure as two dials (not four boxes), with a strength-of-evidence badge on every claim: RCT-supported, meta-analytic association, culturally moderated, or popular-but-not-supported. Strengths-based and non | unreviewed |
| `schoolBehaviorToolkit` | School Behavior Toolkit | Applied K-12 behavior practice — what school psychs and educators actually do with operant-conditioning science. PBIS three-tier framework, replacement behaviors mapped to FBA functions, setting events (the slow triggers most BIPs miss), Geoff Colvin's seven-phase Acting-Out Cycle for crisis de-escalation, and Restrain | unreviewed |
| `swimLab` | SwimLab | How swimming works (stroke physics + survival skills) plus what every swimmer should know about cold water, rip currents, ice, life jackets, and rescue. Visual stroke breakdowns, the science of buoyancy and propulsion, and the survival skills (back float, eggbeater, HELP, huddle) that actually save lives. Sources cited | unreviewed |
| `timelineStudio` | Timeline Studio | Turn any reading — history, a biography, a science-discovery passage — into an interactive TimelineJS timeline. Paste or drop in text and the AI pulls out the dated events; scroll, zoom, and step through them. You can also build a timeline event by event yourself. | unreviewed |

**Tools using 3D graphics (Three.js):** GeoSandbox, Geometry World, Echo Trainer, Architecture Studio, Anatomy

**Multi-module tools (≥4 sub-modules):** DNA Lab (11), Chemistry Lab (8), Punnett Square (8), Baking Science (7), Optics Lab (8), Economics (5), Conflict Theater (5 scenes / 8 characters / 8 scenarios)

### 4.10 Tools added after the category tables were last balanced

Added November 20, 2026 from source (`registerTool` metadata, headers and tabs). The subsection each tool belongs to is given in the first column.

| Belongs in | ID | Display name | Purpose | Grade band |
|---|---|---|---|---|
| §4.2 | `coralreef` *(registers `coralReef`)* | Coral Reef Survey Lab | Survey fictional teaching reefs with Reef Check methods: a 20 m point-intercept transect (40 points, 7 substrate categories) and a 100 m² fish belt. Then run a reef-health scenario model 30 years forward (heatwaves, grazing fish, runoff) and survey the result. Includes an NGSS MS-ETS1 design challenge and an optional 3-D dive (`reef_3d_habitat.js` + `reef_3d_engine.js`). Every model parameter cites its source. No AI | unreviewed |
| §4.2 | `perception` *(registers `perceptionLab`)* | Perception Lab | Seven adjustable illusion experiments (Brightness & context, Size & surroundings/Ebbinghaus, Müller-Lyer, Café wall, Necker cube, Moiré, Ponzo), each run predict → compare → reveal measurements → explain. Adds a 3-D illusion gallery with puzzles and geometry reveals, saved observations, and an inquiry report. Original SVG, no external dependencies. No AI | unreviewed |
| §4.9 | `eligibility` *(registers `diagnosisEligibility`)* | Diagnosis, Evaluation & School Eligibility | Explains why a DSM diagnosis is not IDEA eligibility. Compares clinical diagnosis, IDEA and Section 504; follows the 6-step evaluation path (Concern → Consent → Sources → Team → Written → Review); quotes 34 CFR §300.8 verbatim from `law_corpus/` with source links (IDEA 300.8–300.504, 504 regs 104.35/104.36). Six open-question case scenarios ask which question the team still has to answer, and students can build a printable meeting-prep guide without entering student data. **Never decides eligibility, services or placement**; does not reproduce copyrighted DSM-5-TR criteria. No AI | unreviewed |
| §4.1 (companion module, not a tile) | `geometryworld_builder` *(enhancement to `geometryWorld`; no own `registerTool`)* | Geometry World Builder | Adds a Free Build Sandbox to Geometry World: build an original connected structure from cubes, halves, slabs, wedges and quarter pieces (≤1,500 blocks), measure and revise it, and send a selected creation to Print Lab. Also supports editable world import/export (`alloflow-geometry-world/2` JSON/ZIP, ≤512 KB) and a "Build on this workspace" create mode. Loaded as a dependency of `stem_tool_geometryworld.js` (App.jsx dependency map). Reuses Geometry World's rendering and tools rather than forking them | unreviewed |

*`perception` registers category `science` and could equally sit beside `consciousnessLab` in §4.9 (its catalog card was updated from "six" to "seven" experiments on 2026-11-20 to match the code).*

### Multi-module STEM tool sub-feature breakdown

When sub-modules count as discrete features, the STEM surface expands beyond the 111 tool files / 116 registered IDs into well over 140 distinct activities. Full enumeration:

**DNA / Genetics Lab — 11 sub-tools:** Build (sequence editor) · Replicate (DNA polymerase simulation) · Transcribe (DNA → RNA) · Translate (RNA → protein with codon table) · Mutate (point mutations + frameshift) · CRISPR (gene editing simulation) · Protein (structure folding viz) · Forensics (DNA fingerprinting) · Challenge (tiered quiz) · Battle (game-mode genetics combat) · Learn (concept reference by grade)

**Chemistry Lab — 8 sub-tools:** Balance (equation balancer with 3-tier difficulty: 7 sample equations from beginner Water Formation to AP Photosynthesis) · Reaction Types (5 types) · Stoichiometry (molar mass + mole calculator) · Molecular (ball-and-stick 3D models) · Lab Safety (GHS symbols + emergency response) · Challenge (3-tier chemistry quiz) · Element Battle (game mode) · Learn (concepts by grade)

**Punnett Square Lab — 8 sub-tools:** Punnett Cross (4 inheritance modes: simple dominance, incomplete dominance, codominance, sex-linked) · Pedigree (family tree builder + inheritance tracer) · Population (Hardy-Weinberg equilibrium simulator) · Trait Explorer (real genetic traits catalog) · DNA→Protein (codon table + translation) · Challenge (genetics quiz) · Gene Defense (battle mode) · Learn (concepts by grade). Plus 7+ achievement badges (First Cross, All Modes, Preset Explorer, Mendel, Test Crosser, Geneticist, Quiz Ace)

**Optics Lab — 8 tabs:** Reflection (plane + curved mirrors) · Refraction (Snell's law with 8 indexes: vacuum 1.00 → diamond 2.42) · Lenses (converging + diverging) · Wave Optics (interference, diffraction, polarization) · Color (additive + subtractive mixing) · Sample Problems (10 worked examples) · Glossary (25+ terms with cross-tagging by topic) · AP Quiz (30 items with AI grading)

**Baking Science Lab — 7 sub-tools:** Leavening Lab (acids + bases for rise) · Emulsion Mixer (oil + water chemistry) · Recipe Scaler (baker's percentages + unit math) · Oven Timeline (temperature → reaction stages) · Bake Diagnosis (troubleshoot what went wrong) · Gluten Lab (flour protein + kneading network development) · Browning Lab (Maillard vs. caramelization, with 6 substrate types: chicken skin, bread crust, caramelized onion, sugar syrup, roasted tomato, marshmallow)

**Economics Lab — 5 simulators + concepts library:** Supply & Demand (curve shifts + price floors/ceilings) · Personal Finance (budget + compound interest) · Stock Market (trading sim) · Business Sim (revenue/costs/profit) · National Economy (GDP + inflation + unemployment + monetary policy). Plus a concepts library of 12+ canonical terms (Scarcity, Opportunity Cost, Marginal Analysis, Incentives, GDP, Inflation, Unemployment, Comparative Advantage, Elasticity, Externalities, Public Goods, etc.) categorized as fundamentals/micro/macro/trade.

---

## 5. SEL Hub tools

72 tools plus shared safety/standards infrastructure. Accessed via the **SEL Hub modal** (`showSelHub=true`). §5.1–§5.6 cover the original tools; §5.9 covers the June–November 2026 expansion and reconciles the per-competency totals. Many cite specific clinical/research frameworks (CASEL, Neff, Dweck, Kuypers, Bridges, AFSP, SAMHSA, QPR, Sources of Strength, Olweus, Gilligan, Noddings, Rawls, Indigenous wisdom traditions).

### 5.1 Self-Awareness (8 tools)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `compassion` | Self-Compassion Workshop | Three pillars (self-kindness, common humanity, mindfulness); R.A.I.N. meditation; loving-kindness | K-12 | Cites Kristin Neff |
| `emotions` | Emotions Explorer | Interactive emotion wheel with 8+ primary emotions, intensity slider 1-5, mood calendar, AI coach | K-12 | |
| `strengths` | Strengths Finder | VIA character strengths + academic + social strengths; strengths interview; peer recognition | K-12 | |
| `zones` | Emotion Zones | Zones of Regulation (Kuypers) — Blue / Green / Yellow / Red identification + regulation strategies | K-12 | |
| `growthmindset` | Growth Mindset Workshop | Neuroplasticity ed, fixed→growth reframing, persistence stories | K-12 | Cites Carol Dweck |
| `journal` | Feelings Journal | Daily mood check-ins, free-write, mood analytics, AI insights, mood playlist | K-12 | |
| `perspective` | Perspective-Taking Lab | Scenario theater for empathy mapping with multiple viewpoints | K-12 | |
| `voicedetective` | Voice Detective | Vocal prosody emotion recognition (ASD-supportive) using Gemini TTS | K-12 | |

### 5.2 Self-Management (8 tools)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `coping` | Coping Toolkit | 6 strategy types × 15+ strategies; Calm Plan builder; AI strategy matcher. **🎭 Rehearse tab** (May 13 2026): in-vivo coping-skill rehearsal where AI plays the TRIGGER itself (not a peer). 4 trigger configs: 🌀 **anxious voice in your head** (catastrophizing internal voice before a presentation/test; louder if argued with, quieter if named or grounded physically), 🔥 **escalating parent** (frustrated parent raising volume; de-escalates when student validates underlying concern without folding), 📵 **friend bailing on plans** (vague last-minute cancellation; opens up if student doesn't spiral, lashes out, or guilt-trip), 🎆 **sensory overload at school event** (the environment itself — pep rally bass drops, bleachers stomping; levels off when student names a grounding move). AI generates fresh scene + opener each playthrough; "🪶 Pause — coach me" surfaces a coping-specific technique to try in the moment; "End & reflect" gives 2-3 sentence reflection on what worked + one skill to try next time. Crisis-rehearsal-not-therapy disclaimer plus always-on resource footer with 988/Crisis Text Line. | K-12 | |
| `mindfulness` | Mindfulness Corner | Breathing animations (box / 4-7-8 / belly), body scan, 5-4-3-2-1 grounding, gratitude | K-12 | Web Audio bowls + chimes |
| `execfunction` | Executive Function Workshop | 6 tabs (Map/Start/Hold/Plan/Time/Coach); ADHD + planning paralysis + working memory | 3-12 | Barkley + Dawson framework |
| `goals` | Goals Setter | SMART goals, habit-streak counter, AI coach, vision board, goal buddy | K-12 | |
| `advocacy` | Advocacy Workshop | Branching scenarios (silent/aggressive/assertive), script builder, rights ed | K-12 | |
| `transitions` | Transitions Workshop | Change Curve (Kubler-Ross/Bridges adapted); 8 change types + coping anchors | K-12 | |
| `selfadvocacy` | Self-Advocacy Studio | IDEA, FAPE, LRE, Section 504; IEP/504 plans; accommodation requests; disclosure decisions; transition planning. **Practice tab Rehearsal mode** (May 12 2026): every existing Practice scenario gained a "Start rehearsal →" button that opens a multi-turn role-play with AI playing the OTHER person specific to that scenario. 12 hand-cast peer characters — middle school: busy math teacher who hasn't read the 504, skeptical-but-fair teacher for retakes, slightly-defensive teacher for seat change, curious-not-malicious friend asking about accommodations, warm case manager prepping for IEP, no-exceptions substitute. High school: friendly college Disability Services intake, openly-resistant calculus teacher refusing IEP, friendly internship interviewer, busy non-specialist pediatrician, well-meaning counselor pushing community college, romantic partner of a couple months. Each character has a tuned disposition (softens vs hardens by turn 4-5 depending on whether the student advocates effectively). Send → / 🪶 Break character — coach me / End & reflect. Complementary to existing Write-and-Critique flow. | 6-12 | Print-friendly CSS |
| `digitalWellbeing` | Digital Wellbeing Studio | Internal-regulation companion to safety.js: social media moderation / FOMO / doom-scrolling / sleep impact, recognizing online harm to mental health, cyberbullying recovery, media literacy (AI-generated content, engagement bait, lateral reading), crisis hand-off when online experiences turn dangerous | 6-12 | Scoped stylesheet (`.dw-root`); platform-specific cards (Instagram, TikTok, Snap, Discord, Roblox); complements `safety` which covers external hazards |

### 5.3 Social Awareness (4 tools)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `community` | Community & Culture | Cultural awareness, identity mapping, navigating differences | K-12 | Anti-racist, microaggression literacy |
| `cultureexplorer` | Culture Explorer | AI deep dives into world cultures with Imagen + TTS pronunciations | 3-12 | 7 regions × 8 lenses |
| `upstander` | Upstander Workshop | Bullying through 3 lenses (target/perpetrator/bystander); upstander moves. **🎲 Generative Scenarios** (May 12 2026): student picks any 2-3 of setting (10: cafeteria/hallway/classroom/gym/bus/recess/lockers/bathroom/sports/party), relationship (8: close friend / friend group / classmate / higher or lower social status / sibling / teammate / new student), kind of harm (9: exclusion / mocking / rumor / physical intimidation / appearance-based / family put-downs / pressure to join in / punching-down humor / friendship manipulation), plus optional free-text. AI returns a fresh 4-choice scenario in the SAME rated/feedback format as the 9 hand-crafted ones. Validation rejects malformed JSON or missing rating distribution. **🎭 Rehearse tab** (May 11-12 2026): multi-turn role-play where AI plays a peer character. 3 roles — 🛡️ **AI plays someone being cruel (you intervene)**, 🤝 **AI plays someone who just got bullied (you support them)**, 🪞 **AI plays a friend going along with it (you push back)**. AI generates fresh scene + opener each playthrough (variation in setting, target name, trigger detail). Send → / 🪶 Break character — coach me / End & reflect. Bridge button "Try this as a role-play →" on every generated scenario carries the scenario setup over as the scene. **AI Coach tab renamed** from "Safe Space" → "Talk it through" May 13 2026 (the old name implied adult oversight that doesn't exist in solo mode). | K-12 | Cites Olweus, Hawkins; APA Zero Tolerance critique |
| `ethicalreasoning` | Ethical Reasoning Lab | Dilemmas + frameworks; stakeholder mapping; AI Socratic dialogue | K-12 | Mill, Kant, Aristotle, Gilligan, Noddings, Rawls, bell hooks, Ubuntu |

### 5.4 Relationship Skills (8 tools)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `conflict` | Conflict Resolution Lab | Branching conflict scenarios; I-statement builder; de-escalation; repair | K-12 | |
| `conflicttheater` | Conflict Theater | Immersive multi-NPC mediation with persistent personalities, body language, harmony meter, restorative scoring | 6-12 | **MVP v0.1** — 1 scene (cafeteria), 1 scenario, 2 characters; Phase 2 pending |
| `friendship` | Friendship Workshop | 6 friendship styles self-assessment; conversation starters; repair/forgiveness. **🎭 Rehearse tab** (May 13 2026): multi-turn role-play with AI playing the friend in 6 high-frequency real-life friendship conversations students avoid because they don't know how to start. 💬 **New person, new invite** (potential friend; says yes if invite is specific + low-pressure, hedges if vague), 🩹 **Repair after a fight** (friend still hurt; tests if apology is real or performative), 🛡️ **Setting a boundary** (boundary-pushing friend who borrows / cancels / pulls into drama; defensive when called on it but adjusts if named without attacking their character), 💔 **Naming the hurt — left out** (friend who was at the group hang you missed; engages honestly if hurt is named without guilt-tripping), 🪞 **Calling in, not calling out** (friend who messed up — joke at someone's expense; defensive at first, softens if kept private + specific + shame-free), 🌱 **Reaching out after months** (old drifted friend; re-engages easily if kept light). Each character has a tuned disposition for "stay consistent or harden" if student lectures, threatens the friendship, or attacks character. Casual texting-style guidance in prompts (lowercase) for text scenarios. Complementary to the existing AI Practice tab (which is Q&A advice, not in-conversation simulation). | K-12 | ASD + ADHD social communication aware |
| `social` | Social Skills Lab | Conversation starters, listening challenges, body language decoder, cooperation scenarios | K-12 | Socially anxious / neurodivergent supportive |
| `sociallab` | Social Lab (Pragmatic Language) | Two-tier: static branching scenarios + AI roleplay; ASD pragmatic focus | 3-12 | 8 skill categories |
| `peersupport` | Peer Support Coach | OARS (Open / Affirmation / Reflection / Summary) skills; safety signal training; 5-step safety response | 6-12 | Teen MHFA + MI + Sources of Strength + QPR |
| `teamwork` | Teamwork Builder | Team role discovery; collaborative challenges; team contracts | K-12 | |
| `restorativecircle` | Restorative Circle Process | Circle types (community/repair/celebration/academic/check-in); talking piece traditions; Indigenous roots education. **🎭 Rehearse tab** (May 12 2026): multi-turn role-play tailored to restorative dynamics (distinct from bullying or peer dynamics). 3 roles — 🪶 **Practice being the facilitator** (AI plays a defensive participant in a circle who minimizes the conflict; softens only if facilitator asks open, curious, non-blaming questions), 🩹 **Practice taking accountability** (AI plays the person you hurt — quiet, hurt, distrustful; tests if the apology is real or performative; softens when impact is named, not when excuses arrive), 👂 **Practice listening when someone shares their hurt** (AI plays a peer telling you why something hurt; shuts down if defended or fixed, opens up if just reflected back). Coach prompts include role-specific reminders ("Restorative facilitation centers curiosity over judgment", "Real accountability is naming what you did, naming the impact not the intent", "Restorative listening is reflecting back what you heard before you respond"). Reflection prompts use "curious, not corrective" framing. AI character descriptions explicitly forbid pre-forgiveness so students can't shortcut to easy resolution. | K-12 | Honors Navajo Peacemaking, Haudenosaunee, Maori hui, Aboriginal Australian practices |

### 5.5 Responsible Decision-Making (3 tools)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `decisions` | Decision Workshop | Structured decision-making, ethical dilemmas, consequence mapping, cognitive bias awareness | K-12 | |
| `safety` | Safety & Boundaries | Body safety, trusted adults, consent, boundaries, safety plan builder | K-8 | High safety profile |
| `crisiscompanion` | Crisis Companion | Peer support + suicide prevention for adolescents; AFSP/SAMHSA/Sources of Strength/QPR aligned; safe-messaging audited | 6-12 | **AWAITING editorial review** — content-warning gated; teal/emerald palette (calming, not alarming); Trevor Project named for LGBTQ+ disproportionate risk |

### 5.6 Civic & Hope (1 tool)

| ID | Display name | Purpose | Grade band |
|---|---|---|---|
| `civicaction` | Civic Action & Hope Lab | 13 tabs: Name It / Understand It / Cope / Explore Issues / Act / Plan / Simulate / Survey / Rights & Dissent / Service / Quiz / Scenarios / Hope | 6-12 |

### 5.7 SEL Hub Infrastructure (2 files, not user-facing)

| File | Purpose |
|---|---|
| `sel_safety_layer.js` | Shared safety infrastructure used by every AI-coaching surface across SEL Hub. **12 exported functions** (was 9 before May 13 2026 expansion): `hasCoachConsent()` / `giveCoachConsent()` (consent gate before AI coaching), `renderConsentScreen()` (consent UI), `assessSafety(message, band, toolId, callGemini)` (Gemini-powered triangulated tier detection — categorizes student messages by risk level), `parseTier()` (interpret safety assessment response), `storeTranscript()` / `getTranscript()` / `getAllTranscripts()` (persistence for flagged interactions — for school-counselor follow-up), `safeCoach()` (wrapped coach function that pre-checks via `SafetyContentChecker` + calls assessSafety in parallel + appends crisis text on tier-3), `renderCrisisResources()` (loud red 988 / Maine Crisis Line / NAMI Maine / Trevor Project / Crisis Text Line block, role=alert, aria-live=assertive), `renderResourceFooter()` (quieter always-on resource strip for sensitive-content tools), `getSessionFlagLog()` (per-session flagged-message log). **New May 13-14 2026**: `safeRehearseCheck(message, opts)` — synchronous regex-only gate (no extra LLM call) for use in Rehearse/role-play sendTurn handlers; returns `{ action: 'block' \| 'nudge' \| 'continue', severity, flag }`. Critical-tier content blocks the AI call entirely; high-tier content lets the AI turn proceed with a soft "talk to a trusted adult" nudge appended. Fires `onSafetyFlag` through the same pipeline as `safeCoach`. `rehearseBreakCharacterText(severity)` — single-source-of-truth coach break-character message used across all 28+ wired surfaces, so the warm/non-judgmental tone is consistent. `renderSafetyDisclosure(h, band, activeSessionCode)` — conditional honest disclosure (solo mode: "This conversation stays on your device, we run safety checks for crisis words, please talk to a trusted adult for real safety concerns" / live-session mode: "Your teacher is hosting a live session, anything you save or submit can be seen by them, ..."). Replaces the prior misleading "this space is monitored for your safety" copy that shipped in 5 tools (Upstander, Compassion, Friendship, Transitions, Growth Mindset) until May 13 2026 |
| `sel_hub_module.js` | Registry shell + modal frame + tile grid layout. **Added May 13 2026**: `activeSessionCode` is now received as a prop from the monolith (parallel to `studentCodename` and `selectedVoice`) and threaded into the plugin `ctx` object so every SEL tool can render the correct truthful safety disclosure depending on whether a teacher is actively hosting a live session |

### 5.8 Cross-cutting safety pipeline (added May 13-14 2026)

A single regex-based safety gate (`window.SelHub.safeRehearseCheck`, backed by `window.SafetyContentChecker` on `window.__alloShared`) now protects **33 student-free-text AI surfaces** across **18 SEL Hub tools** plus **3 STEM Lab surfaces** (AI Literacy Lab; two of them added 2026-11-20). Critical-tier content (self_harm or harm_to_others keyword categories) aborts the AI call, swaps the output for a coach-style break-character message, surfaces the loud red crisis-resources block (988 / Crisis Text Line / trusted adult), and fires `onSafetyFlag` (recorded on this device only, in every mode: per `sel_safety_layer.js` `_inLiveSession`, no path currently delivers a flag to a teacher, so no copy may promise one). High-tier content (bullying, concerning_content) lets the AI turn proceed but appends a soft "if this is close to real, talking to a trusted adult is always an option" reminder.

**Wired surfaces inventory:**

| Tool | Surfaces | Notes |
|---|---|---|
| Upstander | 4 | Legacy AI coach ("Talk it through"), AI Rehearsal (Moves tab), AI Apology Coach (Repair pathway), Rehearse tab sendTurn |
| Restorative Circle | 2 | Facilitator Q&A, Rehearse tab sendTurn |
| Self-Advocacy | 2 | Practice critique, Rehearse mode sendTurn |
| Coping | 3 | Thought-Flipper AI, Self-Talk AI, Rehearse tab sendTurn |
| Friendship Workshop | 2 | Legacy AI Practice coach, Rehearse tab sendTurn |
| Compassion | 1 | AI Compassion Coach |
| Transitions | 1 | AI Support coach |
| Growth Mindset | 1 | AI Growth Coach |
| Mindfulness | 1 | Gratitude journal AI |
| Digital Wellbeing | 1 | Comparison-thought reframe AI |
| Perspective | 3 | Coach situation describe, journal reflection AI, scenario-response evaluator |
| Social | 2 | Conversation drafts, life-listening drafts |
| Social Lab | 1 | Multi-turn peer roleplay sendChat |
| Strengths | 3 | Coach question, interview answers, full story draft |
| Teamwork | 3 | Role reflection, teamwork challenge, conflict description |
| Culture Explorer | 1 | Follow-up question |
| Goals Setter | 1 | Goal coach Q&A |
| Journal | 1 | AI Insight from mood check-in summary (defense in depth on top of existing assessSafety LLM tier check) |
| Emotions Explorer | 1 | Emotion Coach on student journal draft (defense in depth on top of existing assessSafety LLM tier check) |
| Conflict Studio | 2 | Role-play sendRPMessage + mediation sendMedMessage (defense in depth on top of existing assessSafety) |
| Conflict Theater | 1 | Multi-character sendTurn — break-character on first responder if critical |
| **STEM Lab** | | |
| LLM Literacy Lab | 3 | Temperature playground, Prompt Craft live workshop (`runLive`) and When-to-Use-AI coach (`runMyCoach`). **Fixed 2026-11-20:** until then only the playground was checked, for the critical tier only, and the other two sent student text to `callGemini` unchecked. All three now go through a render-scoped `aiSafetyGate` (the shared `safeRehearseCheck` when the SEL Hub is loaded, otherwise the same `SafetyContentChecker` mapping): critical blocks with 988/741741 copy, high appends the trusted-adult nudge, and both fire `ctx.onSafetyFlag` when the host provides it. Guarded by `tests/safety_gaps_audit_2026_11_20.test.js`, which also fails on any new unreviewed `callGemini` call in the tool |

**Coverage architecture**: every tool that captures `safeCoach()` results now also stores `result.tier` into a tool-local `_lastTier` state field (or appends a `_crisis` marker into chat history for tools using `React.useState` directly like Social Lab). The crisis-resources render is conditional on `_lastTier >= 3` and is placed at the top of each tool's render so it persists across sub-tab navigation. For tools that don't have `_lastTier`-style state (Social Lab specifically), the chat-render explicitly handles `msg.role === 'coach'` entries and embeds `renderCrisisResources` inline.

**Defense in depth**: every legacy coach tab's `else { callGemini(...) }` fallback path (used only if `window.SelHub.safeCoach` somehow doesn't load) was hardened to call `safeRehearseCheck` synchronously before the unguarded `callGemini`, so even the failure path has at least keyword-level protection.

**Disclosure rewrite**: the previously-shipped "This space is monitored for your safety" copy in 5 AI-coach intros (Upstander, Compassion, Friendship, Transitions, Growth Mindset) was misleading in solo mode (no adult was monitoring; the keyword check writes to `localStorage` only). All 5 now call `renderSafetyDisclosure` which picks the truthful variant based on `activeSessionCode`. Upstander's coach tab title also renamed from "Safe Space" → "Talk it through" because the old label implied adult-supervised safety the tool doesn't actually provide.

### 5.9 SEL Hub expansion (June–November 2026)

33 tools added after §5.1–§5.6 were written. They are grouped by the hub section each one registers into (`category` in `registerTool`; for all 33 this matches the card's section in `sel_hub_module.js`). The hub now has 9 sections. Self-Awareness, Social Awareness, Relationship Skills and Responsible Decision-Making are CASEL competencies. Self-Regulation is CASEL Self-Management. Inner Work, Care of Self, Self-Direction and Stewardship are AlloFlow's own sections. **None of the 33 makes a text-generation AI call.** One (`somaticreset`) can read aloud through `ctx.callTTS`.

#### Self-Awareness (+3)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `viastrengths` | VIA Strengths | Simplified self-sort of the 24 VIA character strengths: rate each, pick a top 5, reflect on signature strengths. Tabs: Overview / Self-Sort / Reflect / Print view / About | 6-12 | Registers `viaStrengths`. Peterson & Seligman (2004); sends students to viacharacter.org for the validated survey. Reflective practice. No AI |
| `wheeloflife` | Wheel of Life | Spider chart of 8 life domains, each rated 1-10. Tabs: My Wheel / Rate / Reflect / Print view / About | 5-12 | Registers `wheelOfLife`. Coaching tradition (Meyer; Co-Active Coaching); "not a validated psychometric". Reflective practice. No AI |
| `perma` | PERMA Wellbeing | 24-item self-check on Positive emotion, Engagement, Relationships, Meaning, Accomplishment (+ Health); bar-chart profile; reflection per domain. Tabs: Overview / My profile / Reflect / Print / About | 5-12 | Seligman wellbeing theory; pairs with VIA Strengths. Reflective practice. No AI |

#### Self-Regulation (CASEL Self-Management) (+9)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `anxietytoolkit` | Anxiety Toolkit | CBT anxiety tools. First visit opens a 3-question triage (thoughts of self-harm, intensity 1-10, basic needs); answering "yes" to self-harm shows a crisis routing card. Tabs: What is anxiety / Worry tree / Worry time / Decatastrophize / Grounding / My patterns / Print / About | 5-12 | Registers `anxietyToolkit`. Beck Institute, AACAP, ADAA. 988 and Crisis Text Line are hardcoded in the triage card. Research-informed. No AI |
| `behavioralactivation` | Behavioral Activation | Plan small activities, log them, rate mastery and pleasure, view mood-activity patterns. Tabs: Overview / Plan / Log + rate / Patterns / Print / About | 6-12 | Registers `behavioralActivation`. Lewinsohn, Jacobson, Martell. Research-informed. No AI |
| `bigfeelings` | Big Feelings (Anger) | Anger psychoeducation and skills. Tabs: What anger is / The choice point / Hassle log / My triggers / My cool-downs / Print / About | 6-12 | Registers `bigFeelings`. Lochman's Coping Power plus the CBT-for-anger evidence base. Research-informed. No AI |
| `sensoryregulation` | Sensory Regulation | Neurodiversity-affirming profile across 8 sensory systems, a sensory-diet plan, and matching school accommodations. Tabs: What is sensory? / My profile / Sensory diet / Accommodations / Print / About | 6-12 | Registers `sensoryRegulation`. Ayres, Dunn, autistic-led scholarship; identity-first language. Limited approach evidence; the badge note says "sensory diet" / ASI efficacy claims are weakly supported. No AI |
| `somaticreset` | Body & Breath Reset | Pick one of 7 body zones (head & face … whole body / not sure), then follow a short, chair-friendly breathing, stillness or gentle-movement protocol. Optional private before/after check-in, summary, history | K-12 | Registers `somaticReset`. "Not diagnosis or treatment". Reflective practice. No text AI; guidance can be read aloud via `ctx.callTTS` (device voice when student AI is off) |
| `stressbucket` | Stress Bucket | Visual capacity model: stressors pour in, coping "taps" drain out. Tabs: My Bucket / Edit / Reflect / Print view / About | 6-12 | Registers `stressBucket`. Brabban & Turkington (2002), NHS IAPT / Mind UK; states it is "NOT a claim that all stress is individually removable". Limited approach evidence. No AI |
| `substancepsychoed` | Substance Use | Harm-reduction psychoeducation. Tabs: Framework / Adolescent brain / By substance (alcohol, cannabis, nicotine, opioids, stimulants, benzos, hallucinogens) / When use is a problem / My reflection / Getting help / Handout / About | 6-12 | Registers `substancePsychoed`. NOT a screener, NOT abstinence-only; SAMHSA and naloxone referrals; reflection is MI-aligned. Limited approach evidence. No AI |
| `tipp` | TIPP | DBT crisis-survival skills for acute distress: Temperature, Intense exercise, Paced breathing, Paired muscle relaxation. Tabs: I need this now / My log / Pocket card / About | 5-12 | DBT Distress Tolerance (Linehan). The in-crisis note points to Crisis Companion and 988. Research-informed. No AI |
| `windowoftolerance` | Window of Tolerance | Map your own signs of hyperarousal, the window, and hypoarousal, plus triggers and practices that bring you back; includes a check-in. Tabs: My Window / Edit / Check in / Print view / About | 6-12 | Registers `windowOfTolerance`. Siegel (1999); flags the polyvagal framing as contested. Limited approach evidence. No AI |

#### Inner Work (+3)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `quietquestions` | Quiet Questions | One open-ended query per week, from 20 rotating questions on attention, longing, difficulty, connection and becoming. Tabs: This week / All questions / My practice / About | 5-12 | Registers `quietQuestions`. Inspired by Quaker query practice; secular. Reflective practice. No AI |
| `orientations` | Orientations | "Ways of Living, Compared": 8 traditions (Daoism, Zen, Stoicism, Existentialism, Confucian ethics, Ubuntu, Indigenous relationality, Care Ethics) set against big life questions; each has a "what it cannot do well" panel. Tabs: Traditions / Compare on a question / Compass / About | 6-12 | Non-prescriptive. Reflective practice. No AI |
| `thoughtrecord` | CBT Thought Record | 7-column record (situation, emotion, automatic thought, evidence for/against, balanced thought, re-rating), saved over time. Tabs: New entry / Past entries / Print view / About | 5-12 | Registers `thoughtRecord`. Beck, Burns. Research-informed. No AI |

#### Care of Self (+9)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `careconstellations` | Care Constellations | Relational map of the care you receive and give, with a Care Pulse. Tabs: My constellation / Care Pulse / Add a connection / Reflect / Print / About: Care of Self | 5-12 | Registers `careConstellations`. Rejects the consumerist "self-care" frame. Reflective practice. No AI |
| `ecomap` | Ecomap | Person-in-environment map: the systems around you, each rated for strength, stress and energy direction. Tabs: My Ecomap / List / Edit / Reflect / Print view / About | 5-12 | Hartman (1978); for reflection, not assessment. Reflective practice. No AI |
| `circlesofsupport` | Circles of Support | Four concentric rings: Intimacy, Friendship, Participation, Exchange (paid). Tabs: My Circles / Edit / Reflect / Print view / About | 3-12 | Registers `circlesOfSupport`. Forest & Snow (Inclusion Press); person-centered planning. Reflective practice. No AI |
| `genogram` | Genogram | Three-generation family map using standard family-systems symbols. Tabs: My Genogram / People / Relationships / Print view / About | 8-12 | Bowen; McGoldrick, Gerson & Petry. "Self-understanding, NOT clinical assessment"; includes safe-framing guidance. Reflective practice. No AI |
| `griefloss` | Grief & Loss | Self-companion for grief: death of a person or pet, family change, lost friendships, identity and ambiguous loss. Tabs: Overview / Name the loss / The four tasks / Letter / Rituals / Print / About | 5-12 | Registers `griefLoss`. Worden's Tasks of Mourning, Dual Process Model; refers to clinical support, Crisis Companion and 988. Limited approach evidence. No AI |
| `traumapsychoed` | Understanding Trauma | Trauma psychoeducation. Tabs: What trauma is / Types / Neurobiology / Responses / SAMHSA 6 / Pathways to healing / Handout / About | 6-12 | Registers `traumaPsychoed`. Explicitly NOT a screener (no ACEs questionnaire); SAMHSA principles, Herman's stages; written for students and educators. Limited approach evidence. No AI |
| `bodystory` | Body Story | Body acceptance and embodiment. Tabs: Frame / What my body does / Where the pressure comes from / The critical voice / Media diet / Print / About | 6-12 | Registers `bodyStory`. Tylka body appreciation, intuitive eating, media literacy; NOT weight-focused, NOT a screener; eating-disorder helpline and 988 referral. Limited approach evidence. No AI |
| `identitysupport` | Identity Support | Affirming space for gender identity and sexual/romantic orientation. Tabs: Welcome / Vocabulary / Exploring identity / Finding community / Safety + crisis / For allies / Print / About | 5-12 | Registers `identitySupport`. Trevor Project, GLSEN, PFLAG. Research-informed. No AI |
| `disabilityvoices` | Disability Voices | Quotes, context, reading list and organizations from autistic and disabled advocates (Ne'eman, Grandin, Milton, Kupferstein, Asasumasu, Baggs, Brown, Berne). Tabs: Voices / Reading list / Organizations / About this tool | 6-12 | Registers `disabilityVoices`. Centers the people disability practice was "done TO". Not in the evidence-badge map (no badge). No AI |

#### Self-Direction (+3)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `onepageprofile` | One-Page Profile | Printable person-centered profile in three parts: what people like about me, what is important to me, how best to support me. Tabs: My profile / Edit / Print view / About | 3-12 | Registers `onePageProfile`. Helen Sanderson Associates format; for IEP meetings, transitions, substitutes, Crew intros. Reflective practice. No AI |
| `valuescommittedaction` | Values & Action | Sort values, name your top ones, and turn each into a small committed action for this week. Tabs: Overview / Sort values / My top values / Committed actions / Print / About | 5-12 | Registers `valuesCommittedAction`. ACT with DNA-V adolescent framing. Research-informed. No AI |
| `careercompass` | Career Compass | 36-item RIASEC self-check that gives a top-3 Holland code; browse careers, the 16 federal Career Clusters, and next steps (shadow days, info interviews, CTE, apprenticeships). Tabs: Overview / My code / Careers / Clusters / Next steps / Print / About | 6-12 | Registers `careerCompass`. Holland; sends students to the O*NET Interest Profiler (mynextmove.org). Limited approach evidence. No AI |

#### Relationship Skills (+5)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `dearman` | DEAR MAN | Builds a seven-step script for a hard ask (guided or all steps at once), plus a self-paced Rehearse mode with cue levels (Full text / Short prompt / From memory). Tabs: Build a script / My script / Rehearse / Print / About | 5-12 | Registers `dearMan`. DBT Interpersonal Effectiveness (Linehan). Rehearse has **no AI partner**, unlike the §5.2/§5.4 Rehearse tabs; it carries a "Safety first" note. Research-informed. No AI |
| `motivationalinterviewing` | Motivational Interviewing | OARS skills, the Importance/Confidence/Readiness rulers, Change Talk, and applying MI to yourself. Tabs: Overview / OARS skills / The rulers / Change talk / On myself / Print / About | 6-12 | Registers `motivationalInterviewing`. Miller & Rollnick. Research-informed. No AI |
| `crewprotocols` | Crew Protocols | Library of group formats for Crew/advisory (community builders, openings/closings, restorative circles, reflection, celebration, hard-conversation guides), a roll-up of Crew prompts from across the hub, and a Crew planner. Tabs: Overview / Browse / Crew prompts / My Crew plan / Print / About | 3-12 | Registers `crewProtocols`. EL Education Crew, Restorative Practices, Tribes, Responsive Classroom. Limited approach evidence. No AI |
| `healthyrelationships` | Healthy Relationships | Healthy / unhealthy / abusive spectrum across 8 dimensions, a relationship check, consent, and dating-violence safety with helplines. Tabs: The spectrum / Check a relationship / Consent / Safety + help / Print / About | 6-12 | Registers `healthyRelationships`. Loveisrespect / NDVH; inclusive of queer, neurodivergent and disabled people; helpline cards (988 etc.). Limited approach evidence. No AI |
| `practicejourneys` | Practice Journeys (Pilot) | Four connected encounters practicing self-advocacy. Respond with choices, your own words, or both; keep a journal; replay another path | 5-12 | Registers `practiceJourneys`. Generated bundle (`dev-tools/campaign-adventure-pilot/build-in-app.cjs`) sharing an engine with STEM `fieldJourneys`. Character replies are authored; on-screen copy says written responses are "not graded or sent to an AI service"; storage is session-only; the optional narrator hook is not wired. The registry desc says "group project", the card says "asking for support". No AI |

#### Stewardship (+1)

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `landplace` | Land & Place | Stewardship Studio for an ongoing relationship with local land. Tabs: What is this place? / Three threads (history, ecology, present) / Build acknowledgment / Beyond acknowledgment / Reflection journal | 8-12 | Registers `landPlace`. Treats land acknowledgment as practice, not performance; Wabanaki-led organizations are the authoritative voices. Reflective practice. No AI |

#### 5.9.1 Safety coverage of the 33 expansion tools (audited November 20, 2026)

Method: case-sensitive grep of each `sel_tool_<id>.js` for `safeCoach`, `safeRehearseCheck`, `renderCrisisResources`, `renderResourceFooter`, `renderSafetyDisclosure`, `onSafetyFlag`, `assessSafety`, `SafetyContentChecker`, content-warning patterns (`contentWarning`, `cwAck` …), and `callGemini`. "Free-text" = number of `textarea` elements. "Crisis refs" = whether the file hardcodes 988 / crisis-line copy itself.

| ID | safeCoach | safeRehearseCheck | renderCrisisResources | renderResourceFooter | renderSafetyDisclosure | CW gate | AI calls (`callGemini`) | Free-text | Crisis refs |
|---|---|---|---|---|---|---|---|---|---|
| `anxietytoolkit` | — | — | Yes, in the "yes" crisis card (since 2026-11-20) | — | — | Triage gate (not a CW); a "yes" fires `onSafetyFlag` (since 2026-11-20) | None | 8 | Yes (988, 741741; now the fallback) |
| `behavioralactivation` | — | — | — | — | — | — | None | 0 | Yes |
| `bigfeelings` | — | — | — | — | — | — | None | 2 | — |
| `bodystory` | — | — | — | — | — | — | None | 2 | Yes |
| `careconstellations` | — | — | — | — | — | — | None | 2 | — |
| `careercompass` | — | — | — | — | — | — | None | 0 | — |
| `circlesofsupport` | — | — | — | — | — | — | None | 0 | — |
| `crewprotocols` | — | — | — | — | — | — | None | 0 | — |
| `dearman` | — | — | — | — | — | — | None | 2 | — |
| `disabilityvoices` | — | — | — | — | — | — | None | 0 | — |
| `ecomap` | — | — | — | — | — | — | None | 1 | — |
| `genogram` | — | — | — | — | — | — | None | 1 | — |
| `griefloss` | — | — | — | — | — | — | None | 4 | Yes |
| `healthyrelationships` | — | — | — | — | — | — | None | 0 | Yes |
| `identitysupport` | — | — | — | — | — | — | None | 3 | Yes |
| `landplace` | — | — | — | — | — | — | None | 6 | — |
| `motivationalinterviewing` | — | — | — | — | — | — | None | 1 | — |
| `onepageprofile` | — | — | — | — | — | — | None | 0 | — |
| `orientations` | — | — | — | — | — | — | None | 0 | — |
| `perma` | — | — | — | — | — | — | None | 0 | — |
| `practicejourneys` | — | — | — | — | — | — | None (stated in UI) | 2 | — |
| `quietquestions` | — | — | — | — | — | — | None | 2 | — |
| `sensoryregulation` | — | — | — | — | — | — | None | 1 | — |
| `somaticreset` | — | — | — | — | — | — | None (TTS only) | 0 | — |
| `stressbucket` | — | — | — | — | — | — | None | 0 | Yes |
| `substancepsychoed` | — | — | — | — | — | — | None | 2 | Yes |
| `thoughtrecord` | — | — | — | — | — | — | None | 5 | — |
| `tipp` | — | — | — | — | — | — | None | 0 | Yes |
| `traumapsychoed` | — | — | — | — | — | — | None | 0 | Yes |
| `valuescommittedaction` | — | — | — | — | — | — | None | 0 | — |
| `viastrengths` | — | — | — | — | — | — | None | 1 | — |
| `wheeloflife` | — | — | — | — | — | — | None | 2 | — |
| `windowoftolerance` | — | — | — | — | — | — | None | 0 | — |

`onSafetyFlag`, `assessSafety`, `SafetyContentChecker` and `hasCoachConsent` also appear 0 times in all 33 files.

**Findings**

1. **No AI-on-free-text gap in the 33.** None calls `callGemini`, so the §5.8 rule (every AI surface that takes student free text goes through `safeCoach`/`safeRehearseCheck`) has nothing to cover here. This includes `dearman`'s Rehearse tab and `practicejourneys`' written responses.
2. **The shared safety layer is not used at all.** Ten of the 33 hardcode their own crisis copy, and the wording and line lists vary from tool to tool. They do not call `renderCrisisResources` (988 / Maine Crisis Line / NAMI Maine / Trevor / Crisis Text Line) or `renderResourceFooter`, so they will not pick up future changes to the canonical block. Sensitive-content tools (`traumapsychoed`, `griefloss`, `substancepsychoed`, `healthyrelationships`, `identitysupport`, `bodystory`) have no content-warning gate. Compare `crisiscompanion`, `conflicttheater`, `emotions` and `zones`, which do.
3. **No keyword check on free-text entries — resolved for all 26 text-input tools (2026-11-20).** Originally the ~47 textareas and text inputs across the 33 tools got no keyword check and never fired `onSafetyFlag`. Four passes on 2026-11-20 wired `safeRehearseCheck` + `scanForCrisis` fallback + `showCrisisModal` + top-level `renderCrisisResources` across every SEL expansion tool that accepts student-typed text (26/26): Wave 15–16 covered 9 (`anxietytoolkit`, `behavioralactivation`, `bigfeelings`, `dearman`, `healthyrelationships`, `identitysupport`, `stressbucket`, `substancepsychoed`, `windowoftolerance`), the follow-up passes covered 12 hand-authored textarea tools (`griefloss`, `thoughtrecord`, `bodystory`, `genogram`, `ecomap`, `careconstellations`, `quietquestions`, `sensoryregulation`, `motivationalinterviewing`, `viastrengths`, `wheeloflife`, `landplace`) and 4 text-input tools (`circlesofsupport`, `crewprotocols`, `onepageprofile`, `valuescommittedaction`), and the pilot source (`dev-tools/campaign-adventure-pilot/app.mjs` + `native-view.mjs`) was wired and rebuilt for `practicejourneys` (and STEM `fieldjourneys`). In addition, `onSafetyFlag: handleAiSafetyFlag` is now wired end-to-end from `AlloFlowANTI.txt` / `App.jsx` through `stem_lab/stem_lab_module.js` into every STEM tool's `ctx`. All are verified by `tests/safety_gaps_audit_2026_11_20.test.js`. Note that even where flags fire, the safety layer records them on the device only and alerts no adult in any mode.
4. **`anxietytoolkit` asked directly about self-harm and did not escalate — fixed 2026-11-20.** The check-in asks about suicidal thoughts (`triageSuicidal`). A "yes" used to show a hardcoded crisis card only, with no flag, and the answer stayed in saved tool data. Now a "yes" fires one critical `onSafetyFlag` (`source: 'sel_anxietyToolkit_triage'`, no free text), the card renders the shared `renderCrisisResources` block (its nested `role="alert"` dropped so it is announced once; the old list remains as the fallback), and the answer is cleared whenever the student leaves the check-in. Covered by `tests/safety_gaps_audit_2026_11_20.test.js` (renders the tool with React).

**Related findings outside the 33 (STEM Lab):**

- **`stem_tool_llm_literacy.js` had two AI surfaces that sent student free text to `callGemini` with no safety check — fixed 2026-11-20 (see the §5.8 LLM Literacy row):**
  - **Prompt Craft "live iteration workshop":** `runLive` sent the student's own prompt verbatim.
  - **When to Use AI "my situation" coach:** `runMyCoach` interpolated the student-written situation and skill into the prompt.

  The Temperature playground was the only guarded surface, calling `SafetyContentChecker.check()` directly and blocking only on `critical`, without firing `onSafetyFlag`. All three now share `aiSafetyGate`.
- `stem_tool_coordgrid.js` AI tutor (`askAITutor`) sent the student's free-text question to `callGemini` without a check. **Fixed 2026-11-20:** a local `tutorSafetyGate` (same mapping as AI Literacy Lab: shared `safeRehearseCheck` when loaded, else `SafetyContentChecker`) skips the AI with crisis lines on critical wording, appends the trusted-adult note on high, and fires `ctx.onSafetyFlag` when provided.
- `stem_tool_worldbuilder.js` (SEL + restorative-justice literary RPG) sent student free text to `callGemini` unchecked across 5 surfaces (`respondToNPC`, `craftItem`, `buildStructure`, `performBattleAction`, `performAction`). **Fixed 2026-11-20:** `wbSafetyGate` guards all 5 (full `safeRehearseCheck` on SEL NPC dialogue; self-harm and real-world threats blocked on RPG actions while permitting fantasy battle verbs like "attack"/"shoot"), fires `ctx.onSafetyFlag`, and renders a top-level crisis banner.
- `stem_tool_datalab.js` (CODAP Socratic tutor), `stem_tool_algebracas.js` (Algebra CAS AI tutor), `stem_tool_gamestudio.js` (AI map theme prompt), and `stem_tool_applab.js` (AI app generator prompt) sent student free text to `callGemini` unchecked. **Fixed 2026-11-21:** all four now run `safeRehearseCheck` / `SafetyContentChecker` before calling `callGemini`, abort on critical wording with 988/741741 resources, append the trusted-adult nudge on high-severity wording (DataLab & Algebra CAS), and fire `ctx.onSafetyFlag`.
- `udl_chat_source.jsx` (`udl_chat_module.js`, AlloBot Chat / UDL Guide) sent learner messages in Independent/Student mode to `callGemini` without a crisis check. **Fixed 2026-11-21:** `_generateStandardChatResponse` now gates learner/independent messages via `safeRehearseCheck` / `SafetyContentChecker` (blocking critical disclosures with 988/741741 resources and firing `onSafetyFlag`, nudging on high) while leaving teacher and parent planning prompts unblocked.
- `note_taking_templates_source.jsx` (`note_taking_templates_module.js`), `view_dbq_source.jsx` (`view_dbq_module.js`), `applied_challenge_source.jsx` (`applied_challenge_module.js`), and `memory_aid_source.jsx` (`memory_aid_module.js`) sent student-written notes, DBQ responses/essays, Applied Challenge drafts, and Memory Aid cues to `callGemini` without a crisis check. **Fixed 2026-11-21:** all four now scan only the student's own written text (never the lesson/historical source documents) for `self_harm` disclosures via `SafetyContentChecker` before calling AI, abort with 988/741741 support, fire `onSafetyFlag`, and invoke `showCrisisModal` when loaded.
- `view_renderers_source.jsx` (`view_renderers_module.js`) sent student-typed prompts in **3D Concept Space** (`handleArtSubmit`, `handleArtRefine`) and **Memory Palace** (`handleDirectSubmit`, `handleAiRefine`) directly to `callGemini` and `callImagen` without a safety check. **Fixed 2026-11-21:** `_vrCheckStudentPromptSafety` gates all four via `safeRehearseCheck` / `SafetyContentChecker`, firing `onSafetyFlag` (from `deps.handleAiSafetyFlag`), aborting critical disclosures with 988/741741 support, and invoking `showCrisisModal` when loaded.
- `story_forge_source.jsx` (`story_forge_module.js`, 23 `onCallGemini` sites), `poet_tree_module.js`, and `story_stage_module.js` (LitLab / StoryStage) sent student stories, poems, and scripts to `onCallGemini` without a safety check; `lingua_practice_module.js` sent learner conversation turns (`sendChat`) to `callGemini` unchecked; `research_hub_source.jsx` (`research_hub_module.js`) sent student research notes through `makeAskResearchCoach` unchecked; `symbol_studio_module.js` sent symbol/avatar/story-strip prompts to `onCallImagen`/`onCallGeminiImageEdit`/`onCallGemini` unchecked; `test_prep_hub_source.jsx` (`test_prep_hub_module.js`) sent student clarification questions (`policy.query`) to `callGemini` unchecked; `quiz_ai_helpers.js` sent student free-text quiz responses (`gradeFreeformAnswer`, `gradeFillBlank`, `gradeFreeformAnswerWithCalibration`) to `callGemini` unchecked; `adventure_handlers_source.jsx` (`adventure_handlers_module.js`), `phase_k_helpers_source.jsx` (`phase_k_helpers_module.js`, Socratic Tutor), and `personas_source.jsx` (`personas_module.js`, Persona Chat & Panel) previously logged safety flags asynchronously/in the background without synchronously pausing self-harm disclosures. **Fixed 2026-11-21:** StoryForge, PoetTree, LitLab, Research Hub, Symbol Studio, Quiz AI Helpers, Interactive Adventure, and Persona Chat/Panel now gate student text synchronously for `self_harm` via `SafetyContentChecker` (stepping out of character in Persona Chat and avoiding false positives on creative fiction, poetry, drama, RPG actions, historical interviews, AAC symbols, or academic/historical answers while catching real distress), and Lingua Practice (`sendChat`), Test Prep Hub (`policy.query`, scanning only the student's question and never the test passage), and Socratic Tutor (`handleSocraticSubmit`) gate via `safeRehearseCheck` / `SafetyContentChecker`, firing `onSafetyFlag`, showing 988/741741 support, and invoking `showCrisisModal` when loaded.
- **Host `onSafetyFlag` plumbing, offline self-harm shim, FERPA role isolation & false-positive tightening (2026-11-21):** `AlloFlowANTI.txt` and `desktop/web-app/src/App.jsx` now pass `onSafetyFlag: handleAiSafetyFlag` end-to-end into STEM Lab, SEL Hub, AlloHaven, QuizView (`view_quiz_module.js` → `QuizAIHelpers`), and all 11 gated studios (`NoteTakingHostView`, `MemoryAidView`, `AppliedChallengeView`, `DbqView`, `StoryForge`, `LinguaPractice`, `LitLab`, `PoetTree`, `ResearchHub`, `SymbolStudio`, `TestPrepHub`), plus `ViewRenderers` (`ConceptSpace3DView` & `MemoryPalaceView`) and `UdlChat`. `SymbolStudio` now also gates `onCallImagen`/`onCallGeminiImageEdit`/`onCallGemini` on `studentAiFeaturesHidden`, and 16 educator/FERPA/leadership panels (`AdminHub`, `EducatorEvaluation`, `DiagnosisEligibility`, `MtssTriage`, `FamilyAnnouncements`, `SpedTimelines`, `MeetingDocs`, `DisproAnalyzer`, `CommunicationsStudio`, `WalkthroughCopilot`, `SchoolRewards`, `SubmissionInbox`, `ReportWriter`, `CinematicStudio`, `BrandProfileEditor`, `AuditRemediator`, alongside `BehaviorLens`) enforce `isTeacherMode && !isIndependentMode` in both hosts. The inline `SafetyContentChecker` pre-CDN shim now includes an offline `self_harm` fallback so critical disclosures are caught before `safety_checker_module.js` finishes loading. In addition, `safety_checker_module.js` and `sel_safety_layer.js` share NFKC + zero-width/soft-hyphen/whitespace normalization and expanded unambiguous first-person `self_harm` coverage, while `harm_to_others` was tightened from bare `shoot|attack|bomb` to directed-threat phrases so academic/historical/clinical phrasing (e.g., *"attack on Pearl Harbor"*, *"atomic bomb"*, *"genocide"*, *"heart attack"*, *"panic attack"*, *"shoot a rocket"*) no longer false-positives while directed threats still block.
- `sel_tool_zones.js` calls `callGemini` (L34227, L34716) without a safety wrapper, but both prompts are built only from zone, band and preset text, with no student free text. **Not a gap.**

#### 5.9.2 Reconciliation: SEL tools documented elsewhere or not at all

§5.1–5.6 list 32 tools and §5.9 adds 33, which leaves **7** `sel_tool_*.js` files with no row anywhere:

| ID | Display name | Purpose | Grade band | Notes |
|---|---|---|---|---|
| `costbenefit` | Cost-Benefit Grid | DBT 2x2 grid: short- and long-term pros and cons of a decision, side by side | 5-12 | Registers `costBenefit`; Inner Work. Linehan. Research-informed. No AI. **Not mentioned anywhere in the doc** |
| `howl` | HOWL Tracker | Habits of Work and Learning: weekly self-assessment, quarterly goals, trend chart, Crew conversation prompts | 3-12 | Registers `howlTracker`; Self-Direction. EL Education HOWL framework; built for the Crew/King middle-school pilot. Includes 988 refs; no AI. Mentioned only indirectly, as memory file `project_sel_hub_howl_mapping.md` (§ "Memory files") |
| `maps` | MAPS | Making Action Plans: 8 prompts in order (My Story, Dream, Nightmare, Who I Am, Gifts, Needs, Action Plan, First Steps) | 5-12 | Self-Direction. Pearpoint, O'Brien & Forest (Inclusion Press). Reflective practice. No AI. Not mentioned |
| `path` | PATH | Planning Alternative Tomorrows with Hope: 8 stages from a long-horizon North Star back to first steps in two weeks | 5-12 | Self-Direction. Pearpoint, O'Brien & Forest; pairs with MAPS. Reflective practice. No AI. Not mentioned |
| `sfbt` | Solution-Focused | SFBT exercises: Miracle Question, Scaling (0-10), exception-finding, compliments | 5-12 | Inner Work. de Shazer & Berg. Limited approach evidence. No AI. Not mentioned |
| `sleep` | Sleep & Rest | Age-aware sleep psychoeducation: age-based guidance, self-check, sleep diary, 8 common barriers with what works, and when to ask an adult or clinician | 5-12 | Self-Regulation. CDC, AAP, NSF, Carskadon. Limited approach evidence. No AI. Not mentioned |
| `sourcesofstrength` | Sources of Strength | Map 8 protective factors (Family, Friends, Mentors, Healthy Activities, Generosity, Spirituality, Medical Access, Mental Health Access) | 6-12 | Registers `sourcesOfStrength`; Care of Self. Wyman et al.; the card says it is "an adaptation, not delivery of the evaluated school program"; complements Crisis Companion. Research-informed. No AI. The doc names the *framework* only (in `peersupport` and `crisiscompanion` rows), not this tool |

**Registered-category mismatches found while reconciling (existing tools):**
- `crisiscompanion` registers `category: 'peer-support'`, which is not a hub section key. Its card is placed statically under Care of Self.
- `selfadvocacy` registers `'self-awareness'` but its card sits under Self-Direction.
- `conflicttheater` registers no category; its card supplies `_cat: 'relationship-skills'`.

**Corrected totals by hub section (sums to 72):**

| Hub section (`sel_hub_module.js`) | Tools in §5.1–5.6 | New in §5.9 | §5.9.2 | **Total** |
|---|---|---|---|---|
| Self-Awareness | 4 (`zones`, `emotions`, `strengths`, `advocacy`) | 3 | 0 | **7** |
| Self-Regulation (CASEL Self-Management) | 3 (`coping`, `transitions`, `digitalWellbeing`) | 9 | 1 (`sleep`) | **13** |
| Inner Work | 1 (`mindfulness`) | 3 | 2 (`costbenefit`, `sfbt`) | **6** |
| Care of Self | 2 (`compassion`, `crisiscompanion`) | 9 | 1 (`sourcesofstrength`) | **12** |
| Self-Direction | 4 (`goals`, `growthmindset`, `execfunction`, `selfadvocacy`) | 3 | 3 (`howl`, `maps`, `path`) | **10** |
| Social Awareness | 5 (`perspective`, `community`, `upstander`, `cultureexplorer`, `voicedetective`) | 0 | 0 | **5** |
| Relationship Skills | 8 (`conflict`, `conflicttheater`, `friendship`, `social`, `sociallab`, `peersupport`, `teamwork`, `restorativecircle`) | 5 | 0 | **13** |
| Responsible Decision-Making | 4 (`decisions`, `safety`, `journal`, `ethicalreasoning`) | 0 | 0 | **4** |
| Stewardship | 1 (`civicaction`) | 1 | 0 | **2** |
| **Total** | **32** | **33** | **7** | **72** |

The §5.1–5.6 headings predate the hub's re-sectioning, so some existing rows sit under a different heading than their live card:
- §5.1 lists `journal` (now Decision-Making), `growthmindset` (now Self-Direction), `compassion` (now Care of Self) and `perspective` / `voicedetective` (now Social Awareness).
- §5.2 lists `mindfulness` (now Inner Work) and `advocacy` (now Self-Awareness).
- §5.3 lists `ethicalreasoning` (now Decision-Making).
- §5.5 lists `crisiscompanion` (now Care of Self).

Card count = registered count = 72, with no orphan cards or modules.

---

## 6. Discoverability cheat sheet

Quick lookup for the most-used features:

| If you want to... | Click path |
|---|---|
| Generate a leveled text adaptation | Sidebar → Simplified → choose grades → Generate |
| Make a quiz from source text | Sidebar → Quiz → mode + count → Generate |
| Check a PDF for accessibility issues | Header → Tools → PDF Audit → upload |
| Run a guided lesson tour | Header → ? → Start Tour |
| Switch to dark mode | Header → Settings → Display → Dark |
| Change UI language | Header → globe icon → choose language |
| Start a live class session | Header → Live Session → Start (gives you a session code) |
| Join a teacher's session as a student | App launch → Student → Join Session → enter code + nickname |
| Open a STEM tool | Sidebar → STEM Lab button → click tile in modal grid |
| Open an SEL tool | Sidebar → SEL Hub button → click tile in modal grid |
| Build a full lesson plan PDF | Sidebar → Lesson Plan → choose components + format → Generate |
| Have a student chat with a historical figure | Sidebar → Persona → select figure → Start Chat |
| Start an interactive adventure | Sidebar → Adventure → set premise → Generate → Play |
| Run a math fluency probe | Sidebar → Math → Fluency Probe tab → start drill |
| Capture a running record | Header → Teacher Tools → Fluency Assessment |
| Switch AI provider (Gemini → Ollama / OpenAI) | Header → AI Backend gear icon |
| Customize export theme + branding | Lesson Plan → Download → Export Preview |
| Send a bridge message to paired student | Live session → Bridge Send icon (teacher mode) |
| Generate phonics drills | Sidebar → Word Sounds → focus phonemes → Generate |
| Get UDL guidance on a current lesson | Sidebar → UDL Advice OR press `?` |
| Restore from a saved lesson | Header → Load → pick JSON file |
| Change UI font (incl. dyslexia-friendly) | Header → Settings → Typography |
| Take an assessment as Independent learner | Role Selection → Independent → pick lesson → answer |
| View student progress (parent) | Role Selection → Parent → Dashboard |
| Open Crisis Companion | SEL Hub modal → Crisis Support tile → content-warning accept |
| Practice OARS peer support | SEL Hub modal → Peer Support tile |
| Set up a SMART goal | SEL Hub modal → Goals Setter tile |
| Map your zone of regulation | SEL Hub modal → Zones tile |
| Open Behavior Lens (Educator Hub) | Role Selection → Educator Hub → BehaviorLens |
| Generate AI symbols (PCS-style) | Symbol Studio (separate launch path; check `window.AlloModules.SymbolStudio`) |
| Visit AlloHaven sanctuary | Floating button OR `showAlloHaven` trigger |
| Play AlloBot Sage roguelite | STEM Lab → AlloBot tile (`allobotsage`) |
| Submit a story (StoryForge) | StoryForge entry; teacher gallery is `!_isCanvasEnv` only (FERPA gate) |

---

## 7. Status & known gaps

### Current code-review findings (2026-07-03)

- **Counts need generated support.** STEM/SEL/module counts now drift too quickly for hand-maintained documentation. Add a docs generator that reads `build.js`, `stem_lab/stem_tool_*.js`, `sel_hub/sel_tool_*.js`, test files, and audit outputs, then emits a current appendix.
- **Tool metadata is inconsistent.** Runtime registration works, but some tools use `label`, some `name`, some `desc`, some `description`, and some alias IDs. A normalized schema would improve search, catalog exports, docs, and QA.
- **Readiness tiers need to be visible.** The product is broad enough that user trust depends on clear Ready / Beta / Experimental / Design-only labels in both docs and UI.
- **First-run path should be calmer.** The strongest workflows should be presented first: source-to-accessible lesson pack, one live activity, one showcase STEM tool, one PDF remediation, and one SEL pathway.
- **Mirror/generated size needs explanation.** Current physical line counts are inflated by public deploy mirrors and generated modules. Public docs should report physical, exact-hash unique, and canonical-ish source counts with caveats.
- **New studio work should be positioned intentionally.** AlloStudio, Video Studio, Cinematic Studio, and Open Groove Studio together suggest a born-accessible classroom media suite; that story should be surfaced after the core UDL flow.

### Tools awaiting review
- **Crisis Companion** (`sel_tool_crisiscompanion.js`) — awaiting Aaron's editorial pass before student-facing release. Content-warning gate is functional; the editorial review covers safe-messaging audit + clinical accuracy.

### MVPs / Phase 1
- **Conflict Theater** (`sel_tool_conflicttheater.js`) — MVP v0.1 with 1 scene + 1 scenario + 2 characters. Phase 2 plans: Imagen portraits, expanded scenario library, cross-session memory.
- **NutritionLab** (`stem_tool_nutritionlab.js`) — Phase 1 ships scaffold + Macronutrient Lab + Micronutrient Atlas; future phases for additional modules.
- **Typing Practice** (`stem_tool_typingpractice.js`) — built by scheduled remote agent; disability-first + AI-personalized + IEP-workflow focus.

### Recovered production bugs (this session)
Five latent bugs surfaced by extraction work and fixed:
1. **60+ instruction-audio prompts** — were defined inside misplaced `_LOAD_INSTRUCTION_AUDIO_RAW(key, ...)` calls that ignored their args; recovered to `INSTRUCTION_AUDIO` Proxy via `audio_banks_module.js` (Round 3 Tier B)
2. **`downloadBatchResults`** — referenced by PDF audit batch button but never wired through `_docPipeline`; fixed via doc_pipeline source export + monolith binding (Round 4)
3. **`handleAudio` / `ttsSpeed`** — referenced by Bridge modals but never declared in scope; fixed via explicit-prop wiring (Round 6)
4. **`updatePdfPreview`** — missed prop in PdfAuditView caused 4 onClick handlers to throw; hot-fix added it to props
5. **`exportFluencyCSV` / `generateFluencyScoreSheet`** — defined inside word_sounds + student_analytics CDN module closures, never exposed; lifted into monolith host scope so FluencyModePanel buttons actually work
6. **`Report Writer` never loaded** — `build.js` declared it but no `loadModule('ReportWriter', ...)` call existed, causing a perpetual "Loading Report Writer…" fallback; fixed by adding the missing loadModule call near BehaviorLens (this session)
7. **Immersive Reader Speed/Bionic null-overwrite** — build script's tail re-registered `SpeedReaderOverlay`/`BionicChunkReader` to `null` because those vars don't exist in IIFE scope; removed the redundant block — source-level aliases to `FocusReaderOverlay` now survive (this session)
8. **Teacher Dashboard / Educator Hub completely unreachable** — `teacher_module.js` defined 11 React components but only registered the breadcrumb `TeacherModule = true`; all 10 teacher-facing components rendered perpetual "Loading…" fallbacks (Teacher Dashboard, Roster Key Panel, Learner Progress, Live Quiz Controls, etc.). Largest single bug in the session — fixed by adding the 11 missing `window.AlloModules.X = X` assignments to the registration tail
9. **WordSoundsReviewPanel "regenerate manipulation task" button silently broken** — `word_sounds_setup_module.js` registered an older copy of the panel (lacking the `onRegenerateManipulationTask` prop) AFTER `misc_components_module.js` registered the canonical copy. Last-write-wins → consumers passed the prop but it was discarded. Fixed by removing the stale duplicate registration from word_sounds_setup
10. **`view_misc_modals_module.js` null-registered `GroupSessionModal` + `PdfDiffViewer`** — those components live in `view_misc_panels_module.js` which loads later; only-by-accident this didn't break in production. Tightened registration to only the components this module actually defines (UDLGuide + AIBackend)
11. **`GeminiBridgeView` was deleted but consumer survived** — Round 6 extraction overwrote `view_gemini_bridge_module.js` with the new BridgeSendModal/BridgeMessageModal, dropping the original GeminiBridgeView render. The monolith still referenced `window.AlloModules.GeminiBridgeView` at L24258, so navigating to a saved `gemini-bridge` history item rendered nothing. Fixed by inlining the original 43-line terminal-card render directly into the monolith (recovered from git commit `1a26f5d`)

### Modules with shadowing-bug history (verified this session)
- `view_pdf_audit_module.js` — recovered `t` and `updatePdfPreview` (the largest-prop extraction at 148 props)
- All other extracted modules pass the scope-aware verifier cleanly

### Items mentioned in REFLECTIVE_JOURNAL.md worth re-verifying
- "Spelling Bee", "Sound Sort", "Letter Tracing" activities in `word_sounds_module.js` — Entry 5 mentions a prior agent independently surfaced these as undocumented; worth confirming they're still in the current word_sounds module + included in any external feature lists

### Server-side boundary (reconciled)
- Retired Firebase functions: all 11 prior institutional/LTI endpoints (`ltiLogin`, `ltiLaunch`, `ltiSession`, `lmsAuth`, `lmsScan`, `triggerLmsScan`, `scanResults`, `storeRemediated`, `accessible`, `dashboardData`, `logRemediation`) are intentionally absent and blocked by `dev-tools/check_firebase_security.cjs` and `dev-tools/check_lti_surface.cjs`. Only `searchProxy` and `sourceFetchProxy` remain exported in `desktop/web-app/functions/index.js`.

### Known architectural off-limits (per project memory)
- `useTranslation`, `useFocusTrap`, `useAudioRecorder` hooks — Rules-of-Hooks blocks delegation
- `LanguageContext` itself — context identity preservation requires careful sequencing
- Reducers / `INITIAL_STATE` — first-render snapshot bug
- Doc Builder Insert Blocks IIFE — complex inter-closure dependencies
- ModelRegistry / `GEMINI_MODELS.default` — no-fallback issue at L1344 of pre-extraction monolith

---

## 8. Architectural patterns

### Universal patterns across all STEM Lab tools
- **Self-registration** via `window.StemLab.registerTool(id, config)` near top of file
- **WCAG 2.1 AA**: live regions, reduced-motion CSS guard, high-contrast focus, keyboard navigation
- **Web Audio**: procedural sound effects (click, correct, badge unlock) generated, no external audio files
- **Grade-adaptive content**: 3-4 grade band variants per tool with vocabulary + scenario complexity scaled
- **Gemini integration**: 40+ tools have AI tutor / hint / grader / explainer hooks
- **Achievement / badge systems**: tracked in localStorage, with celebration screens

### Universal patterns across all SEL Hub tools
- **Same a11y baseline** as STEM Lab
- **CASEL competency mapping** (most tools)
- **Grade-adaptive scenarios** (4 bands typical)
- **Web Audio**: subtle, low-volume, non-startling, opt-out
- **Cross-session persistence** for journals, mood tracking, goal streaks (localStorage)
- **Safety layer integration** for high-risk tools (Crisis Companion, Peer Support) via `sel_safety_layer.js`

### Multi-module STEM tools (more than 4 sub-modules)
- DNA Lab — 11 sub-tools
- Chemistry Lab — 8 sub-tools
- Punnett Square Lab — 8 sub-tools
- Optics Lab — 8 sub-tools
- Baking Science Lab — 7 sub-tools
- Economics Lab — 5 simulators

### 3D-graphics tools (Three.js)
- GeoSandbox, Geometry World, Echo Trainer, Architecture Studio, Anatomy

### CDN module loading
- Eager load via `loadModule(name, url)` in AlloFlowContent's first useEffect
- URLs pinned to git hash via `build.js --mode=prod` rewrite
- Fallback chain: Cloudflare Pages CDN → raw.githubusercontent.com → fail-soft (host shim renders nothing)
- 151 top-level `build.js` module definitions at the July 3, 2026 review, plus large lazy plugin families for STEM, SEL, probes, and TTS loaders.

### Distribution model
- Runs as a single Gemini Canvas artifact
- Districts pay $0; rides on existing Google Education Gemini quotas
- No SaaS install, no LMS integration required
- **CDN architecture (May 12 2026 migration):**
  - **Primary:** Cloudflare Pages at `alloflow-cdn.pages.dev` (faster edge cache, no per-org rate-limit, no 25 MiB-per-file concern for typical modules)
  - **Fallback:** jsdelivr/GitHub raw (kept for redundancy in case Cloudflare is unreachable)
  - 25 MiB per-file cap on Cloudflare Pages; m4a / mp4 / onnx assets are gitignored and not served via CDN
  - All module files git-pinned at commit hashes for reproducibility (deploy.sh rewrites `loadModule('X', 'https://.../X_module.js')` URLs to include the commit hash)
- **Build pipeline:** `desktop/web-app/public/*` files are auto-synced from repo-root sources by a `build.js` watcher; edit ROOT files only (deploy mirrors get silently overwritten within seconds otherwise)

---

## 9. Cross-references

| Document | Use it for |
|---|---|
| [tool_conformance_ledger.md](tool_conformance_ledger.md) | WCAG 2.1 AA conformance status per STEM Lab tool |
| [AXE_AUDIT.md](AXE_AUDIT.md) | axe-core scenario testing results |
| [VPAT-2.5-WCAG-AlloFlow.md](VPAT-2.5-WCAG-AlloFlow.md) | Full VPAT 2.5 WCAG conformance documentation |
| [alloflow_wcag_aa_audit_report.md](alloflow_wcag_aa_audit_report.md) | Comprehensive WCAG AA audit report |
| `CLAUDE.md` (external agent-memory file, when configured) | Auto-memory store with project context, user profile, feedback patterns |
| [examples/lesson_briefs.md](examples/lesson_briefs.md) | Sample lesson briefs / use cases |

### Memory references for context
- `project_alloflow_scope.md` — historical scope memory (~650K lines, 80+ tools, hub-and-spoke architecture); use the July 2026 audit note at the top of this file for current counts
- `project_school_box.md` — historical Docker School Box deployment notes; current framing is Desktop-first with optional School Box Server stack
- `project_el_conference_king_pitch.md` — King Middle pilot pitch context
- `project_sel_hub_howl_mapping.md` — SEL Hub ↔ EL Education HOWLs mapping
- `feedback_dep_enumerator_must_be_scope_aware.md` — Lessons from May 2026 extraction work

---

---

## 10. Annotation Suite

Cross-cutting feature shipped across 7 phases on May 14-15 2026. Lives in `annotation_suite_source.jsx` → `annotation_suite_module.js` (CDN module, ~1,117 lines compiled), plus a parallel vanilla-JS runtime baked into `doc_pipeline_source.jsx` for the export side. Data envelope: `{id, kind, x, y, author, authorName, createdAt}` shared across all annotation types; kind-specific fields layered on (notes get `content + color`, highlights get `rects + text + color`, voice notes get `audioBase64 + mimeType + durationSec`).

### 10.1 Annotation kinds

| Kind | Surface | Description |
|---|---|---|
| `sticker` | in-app | Decorative 4-emoji stamp (⭐ ✅ 💡 ❤️). Pure decoration; no content field. |
| `note` | in-app + export | Sticky-note bubble with inline editor (4 color palettes). Click-to-place, click-to-expand-and-edit. |
| `highlight` | in-app + export | Multi-rect text-selection overlay (4 color palettes). Drag-to-select; hover-to-delete via corner X. |
| `voice` | in-app + export | 60-second audio note recorded via MediaRecorder, stored as base64, played via `<audio>` element. No cloud round-trip. |

### 10.2 In-app annotation toolbar

Located in the main app output-area header. Toggle buttons cycle one of: `''` (off) / `'sticker'` / `'note'` / `'highlight'` / `'voice'`. Sub-controls appear contextually when the mode is active:
- **Sticker mode**: 4 icon picker buttons + Clear All.
- **Note mode**: 4 color swatches + Templates dropdown (role-aware: teacher gets grading stamps like "⭐ Great work!", "🧮 Show your work"; student gets reflection stamps like "❓ Question", "💡 Reminds me of…") + Clear All.
- **Highlight mode**: 4 color swatches + Clear All.
- **Voice mode**: cursor switches to crosshair; click drops a placeholder and starts recording via the existing `useAudioRecorder` hook (same battle-tested mic + permission infra fluency uses).

Additional toolbar controls: **↩ Undo** (Ctrl/Cmd+Z), **📋 List** (opens sidebar; count badge shows total).

### 10.3 Sidebar (in-app + export)

Floating right-edge panel, 300px, max 100vh-120px tall. Lists every annotation grouped by author with click-to-jump (smooth-scroll + indigo pulse ring at the target). Filter pills: All / Teacher / Mine. Per-item delete with permission gating (students can only delete their own; teachers can delete any). In-app header has 📂 **Import** button (loads a student's downloaded annotations JSON via hidden file input); export header has Close.

### 10.4 Export-side runtime

Vanilla-JS IIFE baked into the exported HTML by `doc_pipeline_source.jsx`. Reads teacher annotations from an embedded `<script type="application/json" id="alloflow-teacher-annotations">` blob; loads student annotations from `localStorage` (key `alloflow-annotations|<docTitle>|<bodyLen>`). Renders both layers with kind-dispatch matching the in-app `Overlay`. Teacher annotations are frozen (read-only); student annotations are fully editable + draggable.

Export toolbar (in the Reading Tools strip): theme switcher (4 themes) + annotate row (Off / Note / Highlight / Voice / Undo / Mine / List / Save mine) + conditional color-swatch row for note + highlight modes. **⬇ Save mine** downloads `<docTitle>_annotations.json` for student → teacher sharing back.

### 10.5 Save / Load workflow

- **In-app save**: Stickers ride the project JSON via `executeSaveFile` ([phase_k_helpers_source.jsx:752+](phase_k_helpers_source.jsx)) — both teacher and student save flavors include `stickers: [...]`.
- **In-app load**: `handleLoadProject` ([misc_handlers_source.jsx:154](misc_handlers_source.jsx)) calls `setStickers(rawData.stickers || [])`.
- **Import**: `_m.importAnnotations(existing, payload, { forceAuthor: 'student' })` — accepts either bare array or wrapped `{annotations: [...]}`; dedupes by id; tracks provenance via `importedFrom + importedAt`.
- **Migration**: `migrateLegacyShape(annotations)` stamps `kind: 'sticker'` on pre-Phase-3 saves that lack the field.

### 10.6 Voice note privacy guardrails

The voice-note path is designed to stay local: `MediaRecorder` → `Blob` → `FileReader.readAsDataURL` → base64 → React state → project JSON / localStorage. MediaStream tracks explicitly released on stop or cancel. 60s recording cap (`VOICE_MAX_SECONDS`); 500 KB base64 size cap (`VOICE_MAX_BYTES`). Refuses to attach over-size clips with a clear warning.

### 10.7 Drag-to-reposition (May 15 2026)

Stickers, notes (collapsed), and voice bubbles (collapsed) all draggable when annotation mode is off. Permission: students can drag their own; teachers can drag anything in their view; export-side cannot drag teacher annotations (frozen). Implementation uses DOM-only style mutation during the drag (no React state churn) and commits a single setState on `pointerup`, so the undo stack records one snapshot per drag rather than ~60 intermediate positions. Position is clamped to host `scrollWidth × scrollHeight` so annotations can't be lost off the bottom-right edge.

### 10.8 Undo (session-only, both surfaces)

20-slot snapshot stack. In-app: `useEffect` auto-snapshots the previous stickers state on every change, with an `isUndoingAnnotationRef` flag to prevent the undo itself from being recorded. Export: explicit `snapshot()` calls before each mutation entry point. **Ctrl/Cmd+Z** keyboard shortcut on both surfaces, scoped to ignore presses inside text fields so native browser undo still works during typing.

### 10.9 Module surface (window.AlloModules.AnnotationSuite)

Components: `StickerNode`, `NoteBubble`, `HighlightOverlay`, `VoiceNoteBubble`, `RecordingOverlay`, `Overlay`, `Toolbar`, `Sidebar`. Helpers: `createStickerFromClick`, `createNoteFromClick`, `createHighlightFromSelection`, `createVoicePlaceholder`, `attachAudioToVoiceNote`, `importAnnotations`, `updateAnnotation`, `removeAnnotation`, `migrateLegacyShape`, `focusAnnotation`, `countByAuthor`, `annotationPreview`, `buildStickerTitle`. Constants: `STICKER_ICONS`, `STICKER_TYPES`, `NOTE_COLORS`, `NOTE_COLOR_KEYS`, `HIGHLIGHT_COLORS`, `HIGHLIGHT_COLOR_KEYS`, `ANNOTATION_KINDS`, `TEACHER_NOTE_TEMPLATES` (9 grading stamps), `STUDENT_NOTE_TEMPLATES` (6 reflection stamps), `VOICE_MAX_SECONDS`, `VOICE_MAX_BYTES`.

---

## 11. Doc Pipeline export-side capabilities

Significant expansion in May 14-15 2026 of what the exported HTML does at student-load time. All shipped via `doc_pipeline_source.jsx` → rebuilt to `doc_pipeline_module.js` (~16,997 lines).

### 11.1 In-doc theme switcher (Reading Tools)

Sticky toolbar at the top of every exported lesson with 4 themes (☀ Light / 🌙 Dark / 📜 Sepia / ◼ High Contrast). Light = teacher's chosen `exportTheme` baseline. Dark uses slate-900 with full table/card/MCQ overrides. Sepia uses parchment cream tones (low-glare, dyslexia-friendly). High Contrast targets WCAG AAA with 2px black borders + black-on-yellow row hover. Selection persists via `localStorage` (`alloflow-reading-theme`). OS-responsive default: `prefers-color-scheme: dark` opens in Dark on first load when no saved preference. Anti-FOUC inline init script applies theme before body paints.

### 11.2 Resource-specific image-size controls

`cfg.glossaryImageSize`, `cfg.timelineImageSize`, `cfg.conceptSortImageSize` — each accepts `'small' / 'medium' / 'large' / 'xl'` mapped to pixel sizes (40/64/96/140 for glossary; 48/64/96/140 for timeline; 56/80/110/150 for concept-sort). Wired through Export Preview UI as 4-button SMLXL strips with color-keyed selection (emerald for glossary, indigo for timeline, rose for concept-sort).

### 11.3 Resource visual refresh

- **Glossary table**: scoped CSS overrides global zebra (opaque slate-50 even rows, slate-100 hover), header gets emerald-50→100 gradient + 2px lower border, term column bold emerald accent, image cell with white inner pad + light gray border + soft shadow + 1.08× hover scale.
- **Generic table block**: global zebra/hover changed from `rgba(...,0.5)` to opaque `#f8fafc / #f1f5f9` — fixes muddy-dark-gray rendering everywhere.
- **MCQ option labels** (`.mcq-label`): `:focus-within` indigo glow (WCAG 2.4.7), `:has(input:checked)` background + bold weight + ✓ prefix (WCAG 1.4.11).
- **Brainstorm grid cards**: 4px top accent in cycling 8-color palette, numbered "Idea N" pill badge, hover lift (translateY -2px + 6/18 shadow), bolder title.
- **Timeline strip**: image-size cfg wired (both list mode and cuttable-strips mode).
- **Quiz-box**: indigo top accent + lifted shadow (matches brainstorm).
- **FAQ panels**: caret rotates 180° on open with color shift, expanded state gets cyan left accent + white bg, hover tints cyan, full theme-aware overrides for dark/sepia/HC.
- **Reflection blocks** in quiz: subtle indigo left-bar accent + soft bg tint.
- **Muted text**: 32 sites bumped from slate-400 (#94a3b8, 2.6:1 fails AA on white) → slate-500 (#64748b, 4.6:1 passes AA both light + dark).

### 11.4 Annotation runtime

See §10.4 above. All four annotation kinds render inside the exported HTML; student can place notes/highlights/voice notes that persist locally. Sidebar mirrors the in-app version with theme-aware overrides (light/dark/sepia/HC).

---

## 12. Physics + Flightsim refinements

### 12.1 Physics Lab (`stem_lab/stem_tool_physics.js`) — Target Mode + pedagogy expansion

**Bug fixes:**
- **Stale `_onTargetLand` closure** rebound on every canvasRef call (was bound once at first mount; `d.targetList` was null, so hits silently no-op'd AND the write-back overwrote live state with a stale snapshot — root cause of "projectile passes through targets" + "first target disappears on launch").
- **Mid-flight collision** added in the physics step: ball intersecting a crate's volume (`|ball.mX - target.x| ≤ target.radius` AND `ball.mY ≤ 2.5m`) snaps to target position so the existing landing branch handles the hit. Projectiles no longer fly through crates.

**New pedagogy features (10+):**
- **Live "Show Your Work" formulas panel** (📝 toggle): Range / Max Height / Flight Time each displayed in 3 forms (symbolic → values-substituted → numeric), updating live as sliders move.
- **Predict-then-launch**: input next to Launch button; snapshot at launch + comparison on landing; tiered XP (bullseye ≤5% +25 XP, close ≤15% +10 XP, miss reset streak); 🔮 streak counter.
- **Trajectory comparison overlay** (📈 Compare): past trails tagged with `{angle, velocity, gravity, drag}`; brighter alpha + HSL hue by angle (red 0° → blue 90°); labeled apex chip per trail; cap 5 trails + 🧹 Clear button.
- **Predicted-landing pin**: fuchsia dashed pin at the closed-form R when Show Work panel is open; slides live with slider changes.
- **No-drag ghost trajectory**: when drag is on + projectile in flight, faint white dashed parabola of the ideal vacuum trajectory alongside the actual trail. Direct visualization of drag's effect.
- **Slow-motion / pause / step**: 1× / ½× / ¼× / ⏸ button group; ⏭ Step button advances one tick when paused (one-shot via `_stepNext` flag in draw loop).
- **Symmetry Demo button**: auto-fires current angle, then 90°−θ at same velocity; overlay mode auto-enables; toast names the insight after the second land ("Same range! 30° and 60° are complementary…"). Refuses to run at 45°.
- **Apex annotation chip**: detects `Vy` zero-crossing, pins crosshair + chip showing `H = … m`, `t = … s`, `Vy = 0 (Vx = … m/s)`. Fades over 3 seconds.
- **Motion component graphs** (📉 Motion): SVG charts of `Vx-vs-t` (flat) and `Vy-vs-t` (linear, crosses zero). Caption: "Horizontal and vertical motion are independent. Gravity only affects Vy."
- **Range-vs-Angle parameter sweep**: third sub-chart inside Motion panel; plots R(θ) across [0°, 90°] at current velocity/gravity; current-angle marker + 45° optimum reference line + drag-aware footer caption.

### 12.2 Flightsim / Skylab fixes

- **Crepuscular sun rays bleaching the ground**: `globalCompositeOperation = 'lighter'` rays drew triangles all the way to `H * 1.1`, washing the grass/runway near-white. Added a `gfx.clip()` to the sky region (`0 → horizonY`) so rays now stop at the horizon; dropped strength 0.28 → 0.18.
- **Takeoff jolt**: `horizonY` was computed from raw `ctrl.pitch` (raw control input slewing +30°/sec). Added `horizonYRef` and damped the rendered horizon with `0.88 * prev + 0.12 * target` so climb-out pans smoothly. PFD artificial horizon still reads `ctrl.pitch` directly so instruments stay snappy.
- **Motion cue strengthened**: runway centerline-dash scroll multiplier bumped from `speed * 0.015` to `speed * 0.045` so optical flow is obvious even at taxi speed.

### 12.3 Launch pad bug (resolved)

The Learning Tools card's `onClick` deferred `setShowLearningHub(true)` through `setTimeout(..., 0)`. The first four setters caused the launch pad to unmount and the main app to mount immediately; the modal flag was queued as a separate task, so the user saw the main app first and the modal only appeared on the next React commit cycle (often requiring another interaction). Fix: removed the `setTimeout`, reordered so the modal flag is set first, in the same React batch. Rebuilt via `node build_view_launch_pad.js`.

---

## 13. May 14 – May 17 2026 additions (this inventory revision)

This section catalogs the substantial feature work landed in the 3-day window
following the May 14 inventory baseline. ~200 commits across new "20K MILESTONE"
curriculum tools, teacher-dashboard expansion (10 rounds), comprehensive WCAG
contrast audit + bulk fixes, two-pass i18n localization, help-mode coverage
expansion, single-source-of-truth tool catalog, and architectural cleanup.

### 13.1 New "20K MILESTONE" curriculum platforms (8 tools, ~160K lines)

Each tool below crossed the 20,000-line threshold and is now a self-contained
multi-week curriculum platform rather than a single-purpose simulator. All 8
share a hub-and-spoke navigation pattern (category cards → filtered subnav →
breadcrumb + search) added in commit `794d2214` to eliminate the
"90-button-in-a-row scan problem."

| Tool | Lines | Focus |
|---|---|---|
| `stem_tool_chembalance.js` | 20,377 | 38 subtools incl 118-element encyclopedia, periodic table, AP chem, 200+ quiz Qs, 60+ chemists, 120 compounds, 100 reactions, 50 history events, 80 careers, 100 safety scenarios, 80 mechanisms, lab kits, mythbusters, organic/biochem/thermo/kinetics/equilibrium/gas laws/solutions/nuclear/env chem/pharma/materials/food/forensic |
| `stem_tool_raptorhunt.js` | 20,350 | 90+ sections incl Rescue Tree (12 scenarios), Age & Plumage (14 species), Molt Atlas, Wing Formula, Audio Guide (16), Hot Spots (10 regions), 200+ vocabulary, Banding Codes (40); first-person view, target lock, zoom, underwater fish, arrow-key steering, ground physics |
| `stem_tool_cell.js` | 20,210 | 13 modes incl 60-organism encyclopedia, biologists, lab techniques, disease, ecology, organism filtering, compare mode, history, glossary, finale; uniform microscope-slide vignette across modes |
| `stem_tool_platetectonics.js` | 20,008 | 30+ topical tabs incl faults, tsunamis, hotspots, volcanoes, mountains, rocks, fossils, Maine geology, Cascadia, indigenous knowledge, women in geoscience, expeditions, national parks, critical minerals, preparedness |
| `stem_tool_applab.js` | 20,006 | App-building curriculum with v3.0 UX reorg, hub navigation, search across 100+ sections |
| `stem_tool_nutritionlab.js` | 20,004 | My Nutrition Kit — 249 personal tools + 8 reference libraries; physiology-first NEDA-aligned |
| `stem_tool_cephalopodlab.js` | 20,004 | Comprehensive cephalopod biology + behavior + research curriculum |
| `stem_tool_learning_lab.js` | 20,037 | My Toolkit — 99 personalized student tools shipped across 22 deployment waves |

### 13.2 SEL Hub personalization "Kit" pattern (3 new tools)

Following Learning Lab's My Toolkit precedent:

| Tool | What |
|---|---|
| `sel_tool_selfadvocacy.js` "My Advocacy Kit" | 8 personalized student tools as default tab (+858 lines) |
| `sel_tool_crisiscompanion.js` "My Safety Kit" | 6 personal crisis-support tools |
| `stem_tool_nutritionlab.js` "My Nutrition Kit" | 249 personalized nutrition tools |
| `stem_tool_learning_lab.js` "My Toolkit" | 99 personalized learning tools |

Combined: **~360+ personalized student tools** following the same authoring
pattern — student-facing default tab with their own scaffolds that persist
across sessions. Counter to the typical EdTech "teacher creates content"
default — this puts authoring power in student hands.

### 13.3 Teacher Dashboard — 10-round expansion

10 deploys, ~1,200 net lines added to `teacher_module.js` (3001 → 4222).

**Round 0 — Visibility fixes** (`01fa5f38`):
- `generateResourceHTML` extended with full renderers for note-taking (all 3
  templates) and anchor-chart (sections + bullets + critique annotations).
  Closes a multi-month bug where student work in those tools was invisible
  to teachers reviewing the dashboard.
- **Notebook Activity tile** + **📓 badge** + CSV columns + Research PDF row

**Round 1 — Deterministic Quality Signals** (`c92275b9`):
6 research-thresholded class-wide signals, color-coded green/amber/red:
Cornell summary fill rate (Pauk/Kiewra ≥20 words), cue density (≥5),
Lab CER reasoning length (McNeill & Krajcik ≥30 words), Reading Response
evidence rate (≥70%), Connection variety (Keene & Zimmermann ≥50% using 2+
types), Self-assessment use (Hattie ≥50% using AI feedback).

**Round 2 — Mobile responsiveness** (`6cb6294b`):
Header / tab bar / detail header / 5-tile grid tightened for phone.

**Round 3 — Bulk teacher actions** (`17ef197e`):
4 actions on currently-filtered student set: mark all graded, clear graded,
**export notebooks PDF** (cut-apart classroom set or IEP packet), **AI
feedback sheets** (AI generates one short hand-back per student in 30 sec).

**Round 4 — Private teacher comment threads** (`c1850937`):
Per-student-per-resource teacher annotations, stored in localStorage (never
synced to student or cloud), threaded with timestamps. **💬 indicator**
in student-list row. Use cases: IEP team prep, parent conference, longitudinal
pattern tracking.

**Round 5 — Cross-tool misconception detection** (`7f455888`):
Note-taking field gaps (≥40% missing), sentence-frames response gaps (≥30%
blank), concept-sort per-item misplacement patterns (≥3× AND ≥20%).

**Round A — Quick wins** (`cf3a38fb`): bulk PDF includes teacher comments,
mobile bulk-actions toolbar.

**Round B — Concept-sort misconception pipeline** (`ed7a6cd1`): end-to-end
data capture in ConceptSortGame → submission JSON → dashboard aggregation.

**Round C — Behavior + STEM Stations tabs mobile** (`780d54fb`).

**Round D — TEACHER_METRIC_REGISTRY** (`b62f831f`, `494ed89b`, `e814834e`):
Single source of truth for per-tool dashboard metrics. Each entry can
declare `count(s)`, `qualitySignals(dd)`, `misconceptions(dd)`. 17 built-in
tools registered. Published on `window.AlloModules.TeacherMetricRegistry`
so external CDN modules can self-register via `.push()`. Drives the
AllToolActivityPanel, CSV columns, Class Quality Signals card grid, and
Cross-Tool Pattern Detection section uniformly.

### 13.4 Note-taking AI feedback + longitudinal Insights (`995b61cb`)

**Per-instance feedback** — "💬 Get AI Feedback" button on each note-taking
template:
- Strengths-first (Hattie research)
- Soft source-alignment check
- XP: completion floor (3) + quality (0-15) + alignment (0-5) + first-time
  bonus (5) = 3-28 XP per request
- Rubric scores INTERNAL ONLY — student never sees a number

**Longitudinal "Note-Taking Insights"** — 📊 button on Notebook overlay:
AI scans saved history, returns 2-4 patterns + growth-focused suggestions.
NOT a grade, NOT XP-bearing. Requires 2+ saved entries.

**Class-wide AI Insights** (teacher-side): cross-roster patterns + mini-lesson
suggestions; doesn't name individuals unless flagging equity disparity.

### 13.5 Tool Catalog single source of truth (`f1b9e381` + follow-ups)

New `tool_catalog_source.jsx` + `tool_catalog_module.js`. 20 tools
registered. Powers AlloBot autofill prompt (`phase_k_helpers_source.jsx`)
and blueprint-modify prompt (`modifyBlueprintWithAI` in AlloFlowANTI.txt).

**Bug closed:** note-taking + anchor-chart were silently absent from BOTH
AlloBot prompts for their entire existence. Plus 5 other tools (math,
lesson-plan, dbq, persona, gemini-bridge, alignment-report) were missing
from one or the other.

New `_check_tool_catalog.cjs` validates dispatcher/catalog sync, sidebar
key resolution, and entry sanity.

### 13.6 i18n localization pass (`f1b9e381`, multiple)

**Pass 1 — t() fallback fix + 32 missing keys** (32 keys):
6-month-old bug — `t()` returned the key string itself when missing, so
`t('key') || 'fallback'` was dead. Fixed: returns `undefined` (fallbacks
work) + `console.warn` on localhost.

**Pass 2 — Raw English wrapping** (615 strings across 17 source files):
17 `*_source.jsx` files audited for hardcoded English, wrapped in t() form.

**Net:** 675 new translation keys (ui_strings.js 8714 → 9539 lines).

### 13.7 Help-mode coverage expansion (`81df5d65`, `124788f5`, `f4aae336`)

**Three rounds:**
- Pass 1 — 27 missing entries for new tools (note-taking, anchor-chart, DBQ,
  header items, immersive reader overlays, etc.)
- Pass 2 — **107 entries** for 14 previously help-mode-blind components
  (BridgeSendModal, AIBackendModal, EducatorHubModal, AnchorChartView, etc.)
- Pass 3 — Cleanup + audit regex fix: 20 truly-orphaned deleted, 5
  newly-discovered missing added. Audit regex was missing the compiled
  React.createElement object syntax — 156 false-alarm "dead" entries
  identified and resolved.

**Net:** help_strings.js 652 → 786 keys (+134).

### 13.8 Three new audit scripts installed in repo

| Script | What it does |
|---|---|
| `_audit_help_keys.cjs` | Finds key/string sync mismatches between code references and help_strings.js |
| `_audit_help_anchors.cjs` | Finds Panel/Modal/Card/View/Overlay components with zero data-help-key |
| `_check_tool_catalog.cjs` | Validates ToolCatalog sync against dispatcher + sidebar keys |

All exit non-zero on errors. Reports written to `a11y-audit/`.

### 13.9 Annotation Suite expansion (`a7088746`)

- **Stickers: 12** (was 4) — broader student/teacher emotion + acknowledgment palette
- **Freehand drawing tool** added as fourth annotation kind

### 13.10 Visual Organizers — teacher-armed interactive mode (`ad4b6afd`, `8d9e13df`)

All 10 graphic organizers (Frayer, Venn, KWL, Story Map, See/Think/Wonder,
T-Chart, Fishbone, Concept Map, Flow Chart, Structured Outline) gained:
teacher-armed interactive mode + auto-unarm on completion. New game variants:
Frayer Sort, See-Think-Wonder Sort, Story Map Sort.

### 13.11 Comprehensive WCAG AA contrast audit + fix

5 deploys closing a vulnerability class across the entire app:

- `c6b303ca` — Stewardship tool per-view dark shells (original screenshot fix)
- `28ac691b` — STEM Lab host-level dark shell at `renderTool()`: single
  architectural fix covers **65 vulnerable tools** with `lightBackground: true`
  opt-out
- `7711be80` — SEL Hub host-level dark shell (same pattern): **69 of 70 tools**
- `5c0cbacc` — Optics Lab encyclopedia + STEM contrast pass
- `df347335` — Bulk text-contrast fix across **134 files** (659 replacements):
  Tailwind `text-{palette}-{200|300|400}` → `text-{palette}-{600|700}`;
  inline hex `color: '#94a3b8'` etc. → AA-passing equivalents. Safety
  constraints: only inside `className="..."` contexts (not CSS rule strings),
  only `color:` property, excludes print stylesheets + SVG fill/stroke.

**Final state for that pass:** ~270+ files had targeted WCAG fixes applied. ~391 long-tail findings
remained for per-instance review.

### 13.12 Updated totals (May 17 historical snapshot)

The table below is retained as a May 17, 2026 delta snapshot. For current July 3, 2026 codebase scale and tool counts, use the audit note at the top of this file and [docs/codebase_review_2026-07-03.md](docs/codebase_review_2026-07-03.md).

| Metric | Previous (May 14) | Current (May 17) | Delta |
|---|---|---|---|
| Documented user-facing features | ~570+ | **~720+** | +150 |
| STEM Lab tools | 95 | **108** | +13 |
| 20K+ MILESTONE curriculum tools | 0 | **8** | +8 |
| SEL Hub items | 34 | **70+ (with personalization Kit tools)** | substantial |
| Total source lines (approx) | ~656K | **~880K+** | +224K |
| Total i18n keys | 8,714 | **9,539** | +825 |
| Help strings | 652 | **786** | +134 |
| Teacher dashboard size | ~3,001 lines | **~4,222 lines** | +1,221 |
| Help-mode coverage gaps | 29 components blind | **0 priority** | full closure |
| WCAG AA contrast issues | ~938 text + 134 host gaps | **~391 long-tail only** | 70% closure |
| Total personalized student "Kit" tools | 0 | **~360+** | +360 |

### 13.12.1 Polish-pass infrastructure (May 16 2026)

Comprehensive polish-gap audit produced both audit findings and shipped fixes.

**Audit script:** `c:/tmp/audit_polish_gaps.cjs` scans 291 source files
across 11 polish dimensions: native dialogs, console pollution, TODO
comments, raw loading text, swallowed catches, img-no-alt, "coming soon"
placeholders, prefers-reduced-motion gaps, transition durations.

**Findings baseline:**
- 163 native `alert()` / `confirm()` / `prompt()` calls
- 64 `<img>` tags without alt (52 real after JSX-aware brace pass)
- 82 files animate but no `prefers-reduced-motion` handling
- 1,069 catch blocks with no body (mostly intentional — long tail)
- 828 `console.log` calls (mostly dev tools and audits — long tail)

**Infrastructure shipped:**

1. **`window.AlloFlowUX` global helper** — exposes `.toast(msg, type)`,
   `.confirm(msg, opts) → Promise<bool>`, `.prompt(msg, default, opts) →
   Promise<string|null>`. Available to every CDN module without ctx
   plumbing. Gracefully falls back to native dialogs if React not mounted.
2. **Enhanced `ConfirmDialog`** — added `tone` ('danger'/'warning'/'info'),
   custom `title`/`detail`/`confirmText`/`cancelText`, `onCancel` callback,
   keyboard handling (Escape cancels, Enter confirms), focus management,
   proper ARIA labels/described-by, focus-visible rings.
3. **New `PromptDialog` module** — polished replacement for `window.prompt()`.
   Supports `multiline` (textarea), `inputType` (text/url/email/number),
   `placeholder`, `maxLength`, inline `validate(value) → errorMsg|null`,
   Escape/Enter keyboard, auto-focus + select.
4. **Global a11y CSS baseline** added to App.jsx style block:
   - `@media (prefers-reduced-motion: reduce)` — disables all animations
     and transitions for users with vestibular disorders
   - `:focus-visible` outline ring for sighted keyboard users (mouse
     focus stays default; only keyboard focus gets the high-vis ring)
   - `.alloflow-skeleton` shimmer class for loading states

**Mechanical fixes shipped:**

- 46 `alert()` calls migrated to `window.AlloFlowUX.toast()` fallback
  pattern across 21 files (doc_pipeline, allohaven, teacher,
  ui_modals, etc.)
- Hand-migrated allohaven_module.js 5 validation alerts
- 4 AlloFlowANTI.txt alerts (language pack import/export + microphone
  access denied) migrated to AlloFlowUX
- 2 string-built `<img>` tags fixed with descriptive alt text
  (story_stage character portraits, symbol_studio word images)

**What was deliberately deferred:**

- `confirm()` / `prompt()` migration requires async refactor of caller —
  not safely automatable. Existing native dialogs remain functional.
  New code should use `window.AlloFlowUX.confirm()` / `.prompt()` directly.
- `console.log` cleanup — most live in dev tools and audit scripts, not
  production paths. Long tail.
- 1,069 empty `catch` blocks — vast majority intentional (best-effort
  localStorage, JSON.parse, etc.). Long-tail review only.

### 13.13 Architectural patterns introduced or hardened

- **Host-level dark-shell wrap pattern** (STEM + SEL) — single change at
  `renderTool` funnel covers every tool's render output
- **Hub-and-spoke navigation** on mega-tools — category cards → filtered
  subnav → breadcrumb + search; eliminates 90-button-in-a-row problem
- **Personalized student "Kit" pattern** — student-facing default tab with
  their own scaffolds that persist across sessions
- **Single source of truth registries** (Tool Catalog + Teacher Metric
  Registry) — each replaces 5+ inline locations with one entry
- **Drift validators** — exit non-zero on errors, wired to surface regressions

---

## 14. September – December 2026 additions

Sections 14.1–14.4 cover the historical September–November work. Section 14.5 describes the December build and links to the current files.

### 14.1 AlloFlow Packets

**What it is:** a teacher makes **one self-contained HTML file** (a "packet") in the browser. A student
opens it in Chrome, Edge or Safari with **no internet, no account and no AI** and saves a
**results file** (CSV/JSON) at the end. The teacher adds those files up on a results page, or
drops them into the app's Class Analytics. The public wording is "Runs without AI. No accounts."
That wording was adopted 2026-11-11 (`4c6e9b523d`) because the recorded sounds were made ahead of
time with computer voices, some of them AI voices.

**Where it lives:** root `packets*.html/.js/.css` (website pages), `packet_*_builder.js` (one builder per
file kind), `packets_*.js` (shared runtime: `packets_handoff.js`, `packets_my_words.js`,
`packets_reopen.js`, `packets_results_reader.js`, `packets_verify_core.js`, `packets_voice_engine.js`,
`packets_audio_kit.js`, `packets_zip.js`, `packets_vocab_bank_en.js`, `packets_vocab_media.js`).
The student file's player and `buildHtml` live in `word_sounds_take_home_loader.js`. The Word Sounds
lesson builder is `word_sounds_packet_builder.js`. File formats are documented in
[docs/packets-file-formats.md](docs/packets-file-formats.md) (as of 2026-11-19), and the task board in
`docs/packets-task-board-2026-11-13.md`. Gates: `dev-tools/check_packets_a11y.cjs`
(`npm run check:packets-a11y`) and `dev-tools/check_packets_smoke.cjs`. The November audit found 59 tracked `tests/packets_*` files. The 2026-11-17 commit reported 60 Packets test files / 1,183 tests.

**Discoverability:** the website front door is `packets.html`. It is grouped by goal into **Practice**
(Word Sounds / math facts / vocabulary / quick naming), **Check progress** (math check / 1-minute
naming check / vocabulary check) and **Results and more** (Add up results / Present & print word
cards / Check it yourself), plus "Open a practice file or check" (grouping added 2026-11-18,
`5248221f44`). The site's `index.html` and `tools.html` got "one quiet entry" (2026-11-11, `451a8f0cdb`).
A "Quick Practice & Checks" menu item was added to the primary, mobile and no-JS menus on 165 site
pages (2026-11-14, `4e4a4bf41b`). In the app, use Word Sounds → **"Take-home file"**, Assessment Center
math checks / custom Math Fluency setup → **"Save as a file for home"**, and Class Analytics →
**"Add take-home results"** (see §14.3).

| Feature | Purpose | Discoverability | Users | Module / file | Date |
|---|---|---|---|---|---|
| Take-home results as CSV + standalone packet builder | The student file saves a CSV (code name, finish date/time on every row), offers "Copy for a spreadsheet" and an "About this file" panel, checks saved results for edits, and enforces a no-network rule with a hashed script. A builder that runs in both browser and node, with a word picker, word list and first-pass blocklist | Word Sounds → Take-home file | Teacher, student | `word_sounds_packet_builder.js`, `word_sounds_take_home_loader.js`, `dev-tools/make_word_sounds_packet.cjs` | 2026-11-11 `49465de2af` |
| Website front door + Word Sounds packet maker | `packets.html` (what a packet is, what it can and cannot do, how a school can check it) and `packets-make.html`: three steps (what to practice → which words → make the file), recorded sounds only. Pages load nothing from other hosts and use a strict CSP with no inline script/style | `packets.html` → Make Word Sounds practice | Teacher | `packets.html`, `packets-make.html/.js` | 2026-11-11 `ecb54adc5a` |
| Check mode + first math checks | Engine "check" mode (internally `probe`): one try, no feedback, a wall-clock countdown that survives reload, number keypad, practice items first, scrambled answers, optional teacher code that locks the answers screen, score row in results. First checks are Quantity Discrimination, Missing Number and Math Fluency (digits-correct scoring), plus teacher-made sets | `packets.html` → Check progress → Make a math check | Teacher, student | `packet_check_builder.js`, `check_adapters/*`, `dev-tools/make_check_packet.cjs` | 2026-11-11 `c9751e968a` |
| Math check page, check-a-file page, IT guide | `packets-check.html` (three ready checks or own problems; masked teacher code). `packets-verify.html` ("Look inside a file": reports policy, script hashes and anything that could reach outside, with line numbers; three sample files, one deliberately altered). `packets-it.html`: one-sheet guide for school IT with seven checks that need no trust in the site | Front door → Check it yourself → Look inside a file / Guide for school IT | Teacher, IT, privacy officer | `packets-check.*`, `packets-verify.*`, `packets_verify_core.js`, `packets-it.html` | 2026-11-11 `451a8f0cdb` |
| Results page ("Add up results") | Reads results files in the browser and shows the group and each learner over time (charts, typed goal line, print, summary CSV, one-file bundle). Connects to nothing and keeps nothing unless the teacher turns that on. Group box shows the median at 5–9 learners; the middle half (IQR) only from 10 learners; "not a published benchmark" note on every box | Front door → Results and more → Add up results | Teacher | `packets-results.*`, `packets_results_reader.js` | 2026-11-11 `4c6e9b523d`, `50718e1d2e` |
| Pictures (Mulberry + OpenMoji) | Mulberry symbols (CC BY-SA 4.0, v3.6.1) vendored and matched conservatively. "Include pictures" in the website maker and the app's take-home dialog. Pictures never appear in a check. OpenMoji is used where Mulberry has none (2026-11-13) | Maker step 2 → Include pictures | Teacher, student | `word_sounds_symbols_en.js`, `word_sounds_symbols/` | 2026-11-11 `4c6e9b523d`; 2026-11-13 `7f4a9d730e` |
| Picture labels in English + 56 languages | Five strings for pictures in student files (machine-translated; native review still owed) | Automatic by UI language | Student | `ui_strings.js`, `lang/*.js` | 2026-11-11 `9a5034c383` |
| Device word store + "Find a picture" | `packets_my_words.js` keeps a teacher's own sound split, recording and picture+credit in IndexedDB, with size limits and a blocked-storage path; nothing is sent. `packets-pictures.html` is the only page that may reach other sites, and only after search is turned on (Global Symbols, Openverse, Wikimedia Commons; PD/CC0/CC BY/CC BY-SA only; policy names exactly five hosts) | Maker → "Edit this word" → Use my own picture / Find a picture online | Teacher | `packets_my_words.js`, `packets-pictures.*` | 2026-11-11 `31501e6bce` |
| Teacher's own words in the maker | "Edit this word" panel: set sounds and letters (so names become usable), "Record it yourself" (kept on device as 16-bit WAV), own picture. Validated limits: clip WAV/MP3 400 KB, picture PNG/JPEG/safe SVG 200 KB. Maker states "Words you type, including names, are saved in the file and its results" | Maker step 2 | Teacher | `packets-make.js`, `packets_my_words.js` | 2026-11-11 `9dd96ad489`; 2026-11-12 `767b9a09e1` |
| Math fact practice files | Practice (not checks) with Cover / Copy / Compare and fact rehearsal; results readers group them as "Math facts" with new/known fact breakdowns; no score, tiers or "Needs support" flag. Subtraction and division fact sets added 2026-11-14. Recall time from "Cover it" to first answer recorded (`recallMs`, `recall_median_ms`) 2026-11-17 | Front door → Practice → Make math fact practice | Teacher, student | `packet_math_practice_builder.js`, `packets-math-practice.*` | 2026-11-11 `9dd96ad489`; 11-12 `96f45e11f9`; 11-17 `4000c45e2b` |
| Paper copy of a math check | "Print a paper copy": a learner sheet with the same problems in the same order, plus a teacher page (administration, scoring as the file does, answer key, paper-vs-screen caution). Fits US Letter and A4 | Make a math check → Step 3 → Print a paper copy | Teacher | `packets-check-print.css` | 2026-11-11 `a583142c02`; 11-12 `7e9c64eaec` |
| Word choice, stages and blocklist | Word familiarity from CYP-LEX (children's-book lexicon, CC BY 4.0). Stage table as data tied to Common Core RF codes (England table alongside). Two-tier blocklist (hard + `[soft]`) | Maker step 1–2 (stage-first flow, 2026-11-14) | Teacher | `data/word_sounds_stages_en.json`, `data/word_sounds_blocklist_en.txt` | 2026-11-11 `4c2fa130b0`, `2ea83bbf39` |
| "Choose the words yourself" + Custom length | Searchable checklist of every fitting word (sounds, picture yes/no); Custom length 1–40 words (engine max 40 questions per activity); "Include pictures" always explains its state | Maker step 2 | Teacher | `packets-make.js` | 2026-11-12 `f30f25bceb` |
| Reading tools in every file | "Aa" panel: text size, colors (usual/high contrast/soft), WCAG 1.4.12 spacing, reading focus, **2× magnifier lens**. About 15 KB per file. Tools used are counted per item and in a check's `tools_used=` | Student file → Aa | Student | `word_sounds_take_home_loader.js` | 2026-11-12 `98daea8e65` |
| Vocabulary practice/check | Offline definition bank from Simple English Wiktionary, Wiktionary and Open English WordNet: 2,547 words AI-assisted checked (2026-11-13), then 6,234 words / 10,295 senses after the K-8 science and social-studies pass (2026-11-14). Wrong answers never match any meaning; optional online lookup page | Front door → Make vocabulary practice / check | Teacher, student | `packet_vocab_builder.js`, `packets-vocab.*`, `packets-vocab-lookup.*`, `packets_vocab/` | 2026-11-13 `7f4a9d730e`; 11-14 `4e4a4bf41b` |
| Open a file on phones/tablets | `packets-open.html` runs saved files in a sandboxed frame with a progress/save bridge | Front door → Open a practice file or check | Student | `packets-open.*` | 2026-11-13 `7f4a9d730e` |
| Maker conveniences | Reopen a file I made; one file per student (.zip); print word cards; per-code-name progress; Untimed accommodation for checks (kept apart from timed results); Dark/Ocean/Sunny/Forest colors; Hear all; "Read the choices" | Maker step 3; student file | Teacher, student | `packets_reopen.js`, `packets_zip.js`, `packets-print-cards.*` | 2026-11-13 `7f4a9d730e` |
| Teacher preview with live edit ("Try it") | `packets-try.html` toolbar: Remove question, Change wrong answers, Move up/down, Undo, Reset, per-item picture opt-out. Unedited files stay byte-identical. **Present mode** (2026-11-18) slides the preview chrome away and hides answers for showing a group; a Question order editor follows the saved order | Any maker → Try the file → Present | Teacher | `packets-try.*`, `packets_handoff.js` | 2026-11-14 `1efc8ad157`; 11-18 `d135110dc5` |
| Answer audit | 2,961 generated builds (526,287 questions) verified to have one unambiguous correct choice across 12 defect classes (0 findings) | — (QA) | Maintainers | `tests/packets_answer_audit_2026_11_13.test.js` | 2026-11-14 `4e4a4bf41b` |
| Symbol Runner | Quick naming practice or a 1-minute naming check for letters, letter sounds, numbers, words and dot patterns. Item ids mark whether the two things on a card agree (`-match`/`-conflict`). Microphone off by default. Read-aloud grid with on-device Whisper (teacher-allowed, 2026-11-18). In the app it is the second tab of Fluency Maze | Front door → Make quick naming practice / Make a 1-minute naming check | Teacher, student | `packet_symbol_runner_builder.js`, `packets-symbol-runner.*`, `symbol_runner_core.js` | 2026-11-15 `cf1747d6d6`; 11-17 `4000c45e2b`; 11-18 `d135110dc5` |
| Read-along, voice page, fonts | **Make a read-along**: one Kokoro recording per sentence and one student file that reads aloud with sentence highlighting. Opt-in **voice page** (an on-device computer voice for words that have no recording). Student-file **Letters** tool (Lexend, Atkinson Hyperlegible, Book, Rounded) and **Syllables** tool. About page and file-format docs | Front door → "With optional computer voice (AI, runs on this device)" | Teacher, student | `packet_read_along_builder.js`, `packets-read-along.*`, `packets-voice.*`, `packets_voice_engine.js` | 2026-11-17 `6028e1d31d` |
| Student end screen + spoken directions | Practice end screen with one big "Save my work" button and a "For grown-ups" fold. Quantity Discrimination and Missing Number checks carry a Kokoro recording of their Get-ready lines (play only on press; `directions_heard` counted) | Student file | Student | `packets_check_directions.js`, `dev-tools/build_packets_check_directions.cjs` | 2026-11-17 `4000c45e2b` |
| Present & print word cards | Present vocabulary and word-sound cards on screen, switch card pictures, save as HTML or PowerPoint in the browser | Front door → Results and more | Teacher | `packets-present-export.*` | 2026-11-15 `cf1747d6d6` (page added) |
| Maker levels named by skill | Word Sounds levels named by skill ("Level 1: Short vowels") with a "Grade for each level" key; activities mixed by default; Break it Down redone with colored tiles and drag. Answer-leak fixes (Sound Counting, Word Scramble, Spelling Bee) | Maker step 1 | Teacher | `packets-make.js`, `word_sounds_packet_builder.js` | 2026-11-18 `d135110dc5` |
| Accessibility gate | `check:packets-a11y`: 139 states, 0 findings (11-13) → 144/144 states, 0 findings (11-14, 11-17). All 14 `packets*.html` clean in the 2026-11-15 WCAG audit | — (CI) | Maintainers | `dev-tools/check_packets_a11y.cjs` | 2026-11-13 `7f4a9d730e`; 11-17 `4000c45e2b` |
| Hosting / CSP | Website pages are published with the GitHub Pages site (`check_pages_publish.cjs` targets `apomera.github.io/AlloFlow/`, 900 MB budget). Word audio shards are served from Cloudflare Pages (`alloflow-cdn.pages.dev/word_audio_shards/`). Packets voice/read-along CSP allow that origin (2026-11-19). Cloudflare Pages `_headers` CSP/framing and an `.assetsignore` trim of 1,006 non-runtime files (84.3% of Cloudflare's 20,000-file cap) landed 2026-11-14 | — | IT | `_config.yml`, `dev-tools/check_pages_publish.cjs`, `word_audio_shard_client.js` | 2026-11-15 `7a6123d51b`; 11-19 `63c3ead695`; 11-14 `4e4a4bf41b` |

**Recorded word audio (sharded store).**

| Item | Detail | Date |
|---|---|---|
| Batch generator | `dev-tools/build_word_sounds_word_audio.cjs`: voices suitable unrecorded words with Kokoro (same engine/voice/trim as the bank), most useful stages first, into per-letter shards. Resumable; per-clip checks (length, silence, clipping, cut-off tail); holds multi-pronunciation words for a person; stops cleanly when disk space is low | 2026-11-11 `a52576d6f1` |
| Repack + on-demand fetch | `dev-tools/repack_word_sounds_word_audio.cjs` regroups into files of ≤40 words (sha256-verified swap). The maker fetches the index once, then only the shards holding that file's words. Privacy wording: the server sees which shard files were asked for, not which words | 2026-11-11 `2ea83bbf39` |
| 5,711 words / 156 shards | 36 MB, largest shard 273 KB; "signal checks only; no person has listened" | 2026-11-12 `8f5903733c` |
| Kokoro bank re-voiced | 1,072-word Kokoro bank (10.19 MB) re-voiced with carrier-sentence prosody (−20.04 LUFS, 0 clipping); gain-only pass on the 173-word Gemini bank | 2026-11-14 `4e4a4bf41b` |
| 33,441-word dictionary; 8,955 shard clips | Wordlist/phoneme dictionary expanded to **33,441** attested words (CMUdict, app lists, CYP-LEX, Simple Wiktionary/Wiktionary/WordNet, NAWL/Zipf ≥ 2.0, inflections, 15-word science supplement). +2,329 newly voiced words, giving **8,955 clips in 239 shards** at that commit (all 6,944 default-familiar usable words recorded) | 2026-11-14 `1efc8ad157` |
| Remaining ~23k words voiced | "Voice remaining 23k dictionary words in word_audio_shards (Kokoro af_heart)" | 2026-11-14 `ed1bdbb40f` |
| Current store (from `word_audio_shards/index.json`) | **32,204 words in 823 shard files**, 355,681,648 bytes. Engine `kokoro-js@1.2.1` / `Kokoro-82M-v1.0-ONNX` (fp32, WebGPU), voice `af_heart`, en-US. Carrier sentence "Here is the word… {word}." cut before the word, −20 LUFS, Opus 64 kbps mono WebM. `humanReviewed: false`. `review.txt` lists 36 words voiced from a second text form, to listen to first. Index updated 2026-11-16 | index file |
| Shard client wired into the app | `word_audio_shard_client.js` (`window.AlloWordAudioShards`): tries the relative `word_audio_shards/`, then `_ALLOFLOW_CDN_BASE`, then `alloflow-cdn.pages.dev`. Wired into TTS, Word Sounds, Word Sounds setup and Word Practice | 2026-11-14 `956d5fd813`; 2026-11-15 `7a6123d51b` |
| Live Kokoro TTS | Single-word carrier-sentence cut recipe in `kokoro_tts_loader.js`. Earlier (2026-09-14, `7225393f79`): 60 s stall watchdog with one automatic retry; download label corrected to ~88 MB | 2026-11-14 `4e4a4bf41b` |

---

### 14.2 Word Sounds Studio overhaul (Oct–Nov 2026)

> Renamed: as of 2026-11-10 (`94704af0e4`) the UI says **"Word Sounds"**, not "Word Sounds Studio".
> Main files: `word_sounds_module.js` (29,099 lines on 2026-11-20), `word_sounds_setup_source.jsx` →
> `word_sounds_setup_module.js`, `word_sounds_core.js`, `word_sounds_take_home_loader.js`,
> `word_sounds_phonemes_en.js`, `word_sounds_pronunciations.js`, `word_sounds_wordlist_en.js`.

| Feature | Purpose | Discoverability | Users | Module | Date |
|---|---|---|---|---|---|
| CMU pronunciation dictionary | Vendored CMUdict (`data/vendor/cmudict`, with licence) → `word_sounds_pronunciations.js`; syllable-count, review-panel and playback fixes; readiness contract | Setup → check-words / syllable review | Teacher | `word_sounds_pronunciations.js`, `word_sounds_readiness_contract.js` | 2026-10-16 `2adff44c51` |
| Recommended order + mastery setting | "Use recommended order" (rhyme/syllables → families → single sounds → swap → letters/spelling/reading) with Undo; "Move on after 2/3/4 right in a row" (`lessonPlanConfig.masteryThreshold`); dark/high-contrast pass (axe: 0 findings) | Setup → Lesson plan | Teacher | `word_sounds_setup_source.jsx` | 2026-11-08 `7599c60316` |
| Audio/instruction fixes | Overlong Gemini short-word clips re-requested as the bare word. A Kokoro voice choice is never swapped for the cloud voice. One AlloBot call suggests syllable counts for unknown words, and the teacher still confirms | Setup | Teacher | `tts_source.jsx`, setup | 2026-11-08 `cfb0f32631` |
| Lesson planner chat + lesson scripts | "Describe your goals" became a back-and-forth planner ("Ask a question" / "Suggest changes" with numbered proposals). Lesson script "Students work" choice (in app / Present / paper / oral / mixed). Take-home results mark "(help)" | Setup → Describe your goals; Lesson script | Teacher | setup, `word_sounds_module.js` | 2026-11-09 `6091c17d0c` |
| Worksheets + Present | Worksheets: Version A/B/C or New mix, Easier (2 choices), Blank/Review sheets, Sorting cards, answer key placement, "What to say" page, Large print, "Edit in Page Designer". Present: reshuffle, Pick a student, 1–9 keys / P to replay. Offline Present file (sounds converted for iPad, embedded reading font, think timer) | Word Sounds → Printables / Present | Teacher | `word_sounds_module.js` | 2026-11-09 `05426f677a` |
| Holistic-review fix batch | Anchor card no longer shows the answer. Every wrong pick logged. Recap keyed by activity+word; Practice Missed Words replays in each word's own activity; apostrophes/hyphens handled; "Stop practicing?" confirm | Player | Student, teacher | `word_sounds_module.js` | 2026-11-09 `b38ca18141` |
| **Plan-first setup** | "The lesson plan is the lesson": six one-tap starting points, a no-AI suggestion from the selected words, one length control (Short/Regular/Long), "Let students choose from all activities", Change activities / Fine-tune. **Removed:** Enable Lesson Plan checkbox, both per-session sliders, Word Count, prepare-scope select | Word Sounds → setup | Teacher | `word_sounds_setup_source.jsx` | 2026-11-10 `94704af0e4` |
| **Ready-made lists** | One "Add a ready-made list" picker (rhyming families, digraphs, blends, sight words, compound and longer words) replaces the Word Family, Sight Words and both syllable bank cards; 104 vetted compound words. Syllable activities top up from built-in lists instead of blocking Prepare | Setup → Add a ready-made list | Teacher | setup | 2026-11-10 `94704af0e4` |
| **Student screen + answer cards** | One-row header with a More panel; full-screen centred column; pinned feedback row; phone-fit tracing. Sound-only choices: tap plays and selects, large Check submits; a missed card is crossed out and the answer card is marked and spoken. 3 choices at Easy, 4 at Medium | Player | Student | `word_sounds_module.js` | 2026-11-10 `94704af0e4` |
| **Skill strands** | Activities grouped into six strands with a one-line skill each: Syllables and rhyme · Hearing sounds · Letters and sounds · Spelling · Reading words · Reading sentences. One name per activity everywhere | Activity menu / setup | Teacher, student | `ui_strings.js` `strand_*` | 2026-11-10 `94704af0e4` |
| **Orton-Gillingham sound dictionary / AI-free prep** | `word_sounds_phonemes_en.js` (31,067 CMUdict words at launch, alternates kept; built by `dev-tools/build_word_sounds_phonemes.cjs --check`). `OG_CONVENTIONS` in `word_sounds_core.js`: digraphs as one sound, blends separate, r-controlled units, schwa flagged, x/qu as two sounds, -le, -ed, silent letters, welded ng/nk. Rhymes, families, blending choices and Sight & Spell misspellings are computed from the dictionary. **A 10-word CVC or Hearing-sounds lesson now makes no AI text call (was 10).** Sentence/story calls happen only when a reading activity is planned | Setup → Prepare lesson (automatic) | Teacher | `word_sounds_core.js`, `word_sounds_phonemes_en.js` | 2026-11-10 `7ccabd0016` |
| Child-safe answer choices | 18 blocked/borderline words removed from Sound Sort/rhyme choices (`NOT_OFFERED`); no crash on ~73 unsplittable words | Player | Student | `word_sounds_core.js` | 2026-11-11 `5069238bee` |
| **Two-sound letter chips** | Sound Mapping: one box per phoneme. A spelling for two sounds (qu, x, u in *cute*, le) is one chip spanning two boxes (app and take-home). Later: chips play the word's own sound with an "s says /z/ here" note (2026-11-18) | Sound Mapping activity | Student | `word_sounds_module.js`, take-home loader | 2026-11-11 `b0ea43d567`; 11-18 `d135110dc5` |
| Auto extra practice | With Auto difficulty, extra practice starts when fewer than half of first tries are right (missed words first), ends after two in a row or at the item limit, and shows in the teacher recap | Lesson with Auto difficulty | Student, teacher | `word_sounds_module.js` | 2026-11-11 `b0ea43d567` |
| **Results tables + CSV** | Teacher-only "Download results (CSV)" in the player; Class Analytics Word Sounds by skill, recent sessions, most frequent wrong answers; session and by-skill CSVs | Player (teacher); Class Analytics | Teacher | `word_sounds_module.js`, `student_analytics_module.js` | 2026-11-11 `b0ea43d567` |
| **Take-home results CSV + Class Analytics drop-in** | See §14.1/§14.3. Sound Mapping prefers the commoner of two fitting spellings (126 words improved) | Word Sounds → Take-home file; Class Analytics → Add take-home results | Teacher | `word_sounds_take_home_loader.js`, `student_analytics_module.js` | 2026-11-11 `49465de2af` |
| **Batch recorded word audio** | Kokoro word-clip store for Word Sounds and Packets (details in §14.1) | Automatic (has-recording flag in word list) | — | `dev-tools/build_word_sounds_word_audio.cjs`, `word_audio_shards/` | 2026-11-11 → 11-16 |
| Letter Trace + distractor guards | School ball-and-stick stroke guides with numbered start dots and case choice. Vocabulary distractor checks (Quiz/Glossary/Detective); 74-pair homophone guard in Missing Letter | Letter Trace activity | Student | `word_sounds_module.js` | 2026-11-14 `4e4a4bf41b` |
| Find Sounds / answer leaks | Find Sounds names first, middle and last. Fixes so Sound Counting Easy no longer puts the answer 3rd every time, Word Scramble cannot start solved and Spelling Bee hints cannot fill the word. Break it Down touch drag | Player | Student | `word_sounds_module.js` | 2026-11-18 `5248221f44`, `d135110dc5` |
| Probes / checks | Word Sounds probe mode is still in code (`probeMode`/`isProbeMode`). The new **Packets check mode** stores `mode: probe` internally and `check` in results since 2026-11-12. Readers treat both the same (`docs/packets-file-formats.md`) | Packets → Check progress | Teacher | take-home loader | 2026-11-11 `c9751e968a` |

**What §3.22 currently says that is now outdated:**
- "`word_sounds_module.js` is 24,623 lines": it is **29,099** lines (2026-11-20). Setup now lives in a separate `word_sounds_setup_module.js`.
- The title "Word Sounds Studio": the UI name has been **"Word Sounds"** since 2026-11-10.
- **Phoneme Audio Bank** "human-recorded phoneme audio (vs. TTS)": there is now also a machine-made **Kokoro word-clip store** (32,204 words, `word_audio_shards/`), and `index.json` marks it `humanReviewed: false`.
- **Linguistic infrastructure** lists only `PHONEME_KEYWORDS`, homophone/rime clusters and heuristic `estimateFirstPhoneme`. Add the CMUdict-based sound dictionary, `OG_CONVENTIONS`, the CYP-LEX familiarity filter, the stage table (`data/word_sounds_stages_en.json`) and the two-tier blocklist. Phoneme estimation is no longer only heuristic.
- **Activity types** ("Rhyme matching, Blending, Phoneme manipulation, Syllable counting, Isolation, Tracing") is incomplete. Commits name Sound Mapping, Break it Down, Sound Sort, Word Families, Find Sounds, Blend Sounds, Sound Counting, Word Scramble, Spelling Bee, Sight & Spell, Missing Letter, Letter Trace and Read & Match, grouped by the six skill strands.
- The closing note that "Spelling Bee / Sound Sort / Letter Tracing … worth a UI walkthrough": these names now appear as activities in 2026-11 commits (Letter Trace, Sound Sort, Spelling Bee). The REFLECTIVE_JOURNAL question can be closed.
- **AAC Mode** "Imagen-generated picture-symbols": take-home/Packets pictures are now **Mulberry/OpenMoji** symbols (no image generation).
- Setup controls such as the Enable Lesson Plan checkbox, per-session sliders and Word Count were **removed** 2026-11-10.
- New since: take-home files, worksheets, Present / offline Present file, planner chat, lesson scripts, results CSV, skill strands.

---

### 14.3 Class Analytics, Assessment Center & Math

| Feature | Purpose | Discoverability | Users | Module | Date |
|---|---|---|---|---|---|
| Math tools review rounds 2–3 | Fixes across Algebra CAS, Coordinate Grid, Inequality, Logic Lab, Manipulatives, Money, Multiplication Table, Probability, Ratios, Stats Lab, Unit Convert, Volume, Angles and Math Fluency, plus the fixed math probe forms and their generator; 61 new test files/fixtures | STEAM Lab math tools | Student | `stem_lab/*`, `math_fluency_module.js` | 2026-10-20 `6c5db0f903` |
| Glossary screening → Assessment Center | Glossary's screening dialog moved into the Assessment Center | Assessment Center | Teacher | host handlers | 2026-10-20 `53427a48ca` |
| Class Analytics: Word Sounds by skill | By-skill tables, recent sessions and most frequent wrong answers per student; session/by-skill CSV; tables also in the student report | Class Analytics → student | Teacher | `student_analytics_module.js` | 2026-11-11 `b0ea43d567` |
| Class Analytics: "Add take-home results" | Reads many CSV/JSON results files at once, files each under learner + day finished, counts a session once, flags edited files, and shows Word Sounds over time by skill | Class Analytics → Add take-home results | Teacher | `student_analytics_module.js` | 2026-11-11 `49465de2af` |
| Class Analytics reads **check files** | Also reads Math Fluency, Missing Number, Quantity Discrimination and teacher-made check files, filed under the app's measure and marked take-home. **Home results are kept out of benchmarks, tiers, growth rates and averages** and shown beside supervised results by date. The plugin loader now registers `packet_check_builder.js`, `word_sounds_phonemes_en.js` and `word_sounds_pronunciations.js` in `build.js` | Class Analytics → Add take-home results | Teacher | `student_analytics_module.js`, `build.js` | 2026-11-11 `defd1337f3` |
| "Save as a file for home" (math) | Beside the Assessment Center math checks and on the custom Math Fluency setup; builds the same check packet as the website | Assessment Center / Math Fluency setup | Teacher | `math_fluency_module.js`, `packet_check_builder.js` | 2026-11-11 `defd1337f3` |
| Math Fluency review fixes | Text answer box (digits + one leading minus). OS keyboard stays closed with the large keypad. "End this session?" pauses the clock. Results/Teacher Report as full-screen sheets. Fixed comparable form hides practice pickers; practice is no longer called a probe; live digits/min after 15 s; Strategy Coach tip for multiples of ten | Math Fluency | Student, teacher | `math_fluency_module.js` | 2026-11-11 `232a83d3b3` |
| Fluency Maze fixes | 3D maze start crash fixed (loads Three.js itself); double-scored keyboard answers fixed; Chase mode monster sleeps until 3 steps away; loops in chase mazes; overhead camera default; minimap/welcome/summary polish | Fluency Maze | Student | `math_fluency_module.js` | 2026-11-11 `232a83d3b3` |
| Assessment Center probes | Missing Number and Quantity Discrimination run full screen on the teacher's device, hand the device back before results, and save finished runs to the student record. Missing Number gets a text box + Enter | Assessment Center | Teacher, student | `math_fluency_module.js` | 2026-11-11 `232a83d3b3` |
| Math Studio | Rows wrap on phones; style chips only in From Topic; hint under a disabled Generate; clearer Assessment Builder labels | Sidebar → Math | Teacher | `view_math_source.jsx`, `math_create_module.js` | 2026-11-11 `232a83d3b3` |
| Packets results in readers | Math facts group (11-12); "Reading tools used" count/detail from `tools_used` in the results page and Class Analytics (11-14) | Class Analytics; `packets-results.html` | Teacher | `packets_results_reader.js`, `student_analytics_module.js` | 2026-11-12 `96f45e11f9`; 11-14 `1efc8ad157` |
| Symbol Runner in the app | Second tab of Fluency Maze: recordings load, mic off, finished rounds award points and keep a best per symbol set, teacher tools in a fold | Fluency Maze → Symbol Runner tab | Student | `symbol_runner_core.js` | 2026-11-17 `4000c45e2b` |
| Quiz "Quick Check mode" | Optional one tap, no retries (`quickCheckMode`, default false) | Quiz setup | Teacher | `view_quiz_source.jsx` | 2026-11-14 `1efc8ad157` |
| Dynamic Assessment i18n + privacy | 85 stale Dynamic Assessment keys hand-translated in 22 language waves; clinician notes redacted via a shared identifier scrubber | Dynamic Assessment | Clinician, teacher | lang packs; `b50df58e40` | 2026-09-21 `6e35637aa2`…`591deea1a2` |
| STEM Solver | Spiral Review and Difficulty Ladder make real problem sets; Volume Builder no longer shows the answer during a challenge | STEM Solver | Student | — | 2026-11-18 `5248221f44` |

---

### 14.4 Platform, accessibility & compliance (Sept–Nov 2026)

| Feature | Purpose | Discoverability | Users | Module / evidence | Date |
|---|---|---|---|---|---|
| WCAG 2.2 enhancement pass + VPAT update | Earlier pass in the series | — | Compliance | `548a67131e` | 2026-09-26 |
| **WCAG 2.2 AA platform audit** | Platform-wide static, unit and Playwright audit (Chromium 148, axe-core 4.12.1; contrast, 1.4.12, 2.4.11, 2.5.8, 2.5.3 probes) of all 55 A/AA criteria and 24 catalog cards. Status still "Pending determination"; no manual AT testing. Report: `reports/wcag-audit-2026-11-15/README.md`, summary in `a11y-audit/WCAG-2.2-current-audit.md`. Follow-up R1119 waves A–W (committed 11-19): exported worksheets 80/80, AA/HC misses 497 → 0; 50/50 hub states axe-clean; unlabeled form controls 72 → 0 | — | Compliance, district reviewers | `tests/wcag_audit_2026_11_15.test.js` | 2026-11-15 `cf1747d6d6`; 11-19 `34e0cbbf36` |
| **VPAT v1.17** | `VPAT-2.5-WCAG-AlloFlow.md` updated for product v1.17 (release 2026-11-09); report date 2026-11-19 in the committed version. It remains an incomplete working draft, not an ITI-certified conformance claim | Repo root | Compliance | `VPAT-2.5-WCAG-AlloFlow.md` | 2026-11-15 `cf1747d6d6`; 11-19 `34e0cbbf36` |
| Security hardening Pass 4–6 | "Zero-UX" security fixes with regression suites | — | IT, maintainers | `tests/pass4/5/6_zero_ux_security.test.js` | 2026-11-14 `274914f9d6` |
| Security/FERPA Track 3 | Deferred hardening + security/FERPA enhancements | — | IT | `tests/deferred_security_hardening_20261115.test.js`, `tests/track3_security_ferpa_enhancements_20261115.test.js` | 2026-11-15 `cf1747d6d6` |
| **Security, FERPA, shell-boundary hardening Passes 8–22** | Findings F-96…F-191: CSS-escape mXSS, CDN publish exclusions for dotfiles/tokens, owner-scoped FERPA isolation in PocketBase, DEK zeroing, SHA-384 SRI pins across CDN loaders, CSV/TSV formula-injection guards, prototype-safe JSON importers and size caps, SEL crisis fail-closed and prompt fencing, Remote MCP OAuth/DNS-rebinding checks, standalone-HTML CSPs. Adds the **shell boundary rule** to `AGENTS.md` (root `index.html` = marketing page; never copy it into `desktop/`; use `dev-tools/mirror_deliverables.cjs`) | — | IT, maintainers | `tests/track4_security_ferpa_hardening_20261119.test.js`, `dev-tools/mirror_deliverables.cjs` | 2026-11-19 `34e0cbbf36` |
| **Magnifier lens** (student tool) | Round lens enlarging whatever is under the pointer/finger (text, pictures, canvases) at 1.5×/2×/3×. Lives in a shadow root, inert and aria-hidden; follows focus; arrow keys move it; Escape turns it off; remembered in localStorage | Student tools (FAB) → Focus → Magnifier | Student | `view_fab_stack_source.jsx`; `tests/fab_stack_magnifier.test.js` | 2026-11-12 `d9d8dd334f` |
| **Page Designer in 56 languages** | 609 interface strings moved into `ui_strings` and all 56 packs. A4 pages, document language and text direction in every export; opens a Word Sounds worksheet as an editable document | Word Sounds printables → Edit in Page Designer | Teacher | `ui_strings.js`, `lang/*` | 2026-11-09 `05426f677a`, `b38ca18141` |
| PDF/EPUB remediation updates | EPUB `content.xhtml` always has `lang`/`xml:lang`; svg/mathml declared from serialized content (fixes EPUBCheck OPF-015); RTL language sets `dir=rtl`; alt-text/decorative edits fix ARIA; Windows cancel kills the child tree; "Complete (needs review)" label. Earlier: verified tagged PDFs via the MCP lane, Arabic/RTL fixes, alt text from the structure answer (2026-10-19) | PDF Audit / remediation | Teacher, specialist | doc pipeline, MCP lane | 2026-11-19 `e1adb67bde`; 10-19 `f20d398b5c` |
| `<html lang>`/`dir` follow UI language | `applyUiDocumentLanguage` promotes ModuleScopeExtras for a non-English UI so Somali/Arabic pages are not read as English/LTR during the ~50 s background load (WCAG 3.1.1) | Automatic | All | `AlloFlowANTI.txt`; `tests/ui_lang_attr.test.js` | 2026-11-12 `09456d7abc` |
| Script loader retry | When a manifest-listed `alloflow-cdn.pages.dev` asset fails (e.g. an older Canvas build's integrity pin vs a newer file), the loader retries once from jsDelivr at the manifest's `fallbackCommit` with the same integrity | Automatic | All | script loader | 2026-11-11 `dfd1fe1404` |
| Onboarding | Role-first Launch Pad with "Continue last workspace", optional Guided paths (prepared photosynthesis example, no AI), Family first steps (10-16). Onboarding round 2 gate cues + first-screen translations in 56 packs (11-13) | First launch | All | `docs/onboarding-integration-2026-10-14.txt` | 2026-10-16 `a023e75fa4`; 11-13 `7f4a9d730e` |
| Tour / Help Mode accuracy | About 520 Help Mode entries and all 36 tour texts checked against real controls and corrected; tests tie tour/help numbers to controls; tour no longer skips the AI Guide step; Quick Start can continue into Guided Mode. Clear History confirms; single delete offers Undo | Help Mode; tour | All | `help_strings.js` | 2026-11-18 `5248221f44` |
| Sidebar "Make activities from" + 3-group tool list | "Based on" became "Make activities from" and shows only when there are ≥2 texts or a selection needs fixing. The full, unsearched tool list reads under three headings matching the Find a tool filters (Make accessible / Engage / Assess & deliver) | Sidebar | Teacher | `view_sidebar_panels_source.jsx` | 2026-11-11 `74cc8a0780` |
| Gemini Canvas launcher releases | Link bumps v1.3 (09-02) → v1.19 (11-19). v1.17 on 11-09 (`f73d5966fb`); **v1.18** on 11-16 (`8c9dd01b65`); **v1.19** on 11-19 (`cbaac28434`, link `Jdve7XySpYhT`). Versions older than 1.10 retired (10-25 `1499a80fd3`); the Canvas button carries no baked share link (10-28 `8ff3f64f8a`); Canvas white-screen fix + guard (11-07 `5e86cbf150`) | Launcher / in-app Canvas button | All | launcher, `release.json` | 2026-09-02 → 11-19 |
| STEAM Lab-wide mute/read-aloud | One audio gate: app mute suspends lab AudioContexts (mic/recording/export left alone). `stemBeep` fixed (72 silent calls). Read aloud buttons in 23 tools now speak when pressed. Logic Lab tone-length bug fixed | STEAM Lab header mute; tool Read aloud | Student | STEAM Lab host | 2026-11-11 `044358686b` |
| Bird Lab / Raptor Lab | Bird Lab "living skies"/illustrated reference views (09-26). Raptor Wind Hover / Fish Dive / Fish Thief modes (11-07). Spring season, snow tracks, seven new species (4 woodland birds + 3 flyable hawks) (11-11). Bird Lab 3D saves progress; Raptor flight debrief (wing loading, aspect ratio) and "Compare your flights" CER (11-11). Lifelike songbirds (11-12). Raptor Hunt 23 species (11-13) | STEAM Lab → Bird Lab / Raptor Lab | Student | `stem_tool_birdlab.js`, `birdlab_3d_*.js`, `stem_tool_raptorhunt.js` | 09-26 `ab76174ac4`; 11-07 `b3cdbac0a1`; 11-11 `ef12ad08a2`, `5355fb3543`; 11-12 `3572a0bd18` |
| Bike Lab | Real ring/cog gear model (gears were backwards), "Where does my power go?", predict-then-test braking, Gearing Lab challenges, 3D parts explorer, redrawn Helmet Fit, Maine night-light law fact fix, "For teachers" block | STEAM Lab → Bike Lab | Student | `stem_tool_bikelab.js` | 2026-11-11 `2ce8446fbb` |
| Road Ready | 51 commits Sept–Nov. Tool catalog grouped by learner goal replaces the tile wall (09-22); i18n of the permit bank; rounds 40–42 + Ride-Along (11-13) | STEAM Lab → Road Ready | Student | `stem_tool_roadready.js` | 09-22 `cba8c413b3`; 11-13 `7f4a9d730e` |
| Night Sky & Astronomy / SkySchool | 3D Observatory tab with real HYG-catalog sky for a place and time (09-05). One "Your sky" place, computed Tonight, eclipse calendar 2027–2030, seasons/Moon predict-then-check (11-11). SkySchool first takeoff works (hands-off climb 674 fpm at 72 kt), crash review, rewritten lift lessons (11-11) | STEAM Lab → Night Sky / SkySchool | Student | `stem_tool_astronomy.js`, `stem_tool_flightsim.js` | 09-05 `7c7990f6e0`; 11-11 `9b00bff682` |
| Coral Reef | Living reef dive with reef sounds (10-20); Reef photographer photo mode (11-07); full-screen dive with on-view controls and stable Nearby rows (11-11) | STEAM Lab → Coral Reef | Student | `stem_tool_coralreef.js`, `reef_3d_*.js` | 10-20 `0b2b9f97ce`; 11-07 `2c4e1d53e9`; 11-11 `e9c873328c` |
| **Area Model deep rebuild** | Header "deep rebuild 2026-11-03". Tabs: Basic Grid, Distributive, Partial Products (whole + decimal), Algorithm Bridge, Fraction Sides, Algebra Tiles, Word Problems. Answers hidden until commit; named mistakes + second try; reveals earn no credit; grades 3/4/5/6+ | STEAM Lab → Area Model | Student | `stem_lab/stem_tool_areamodel.js` (+4,018/−1,146 in the commit) | 2026-11-07 `b3cdbac0a1` |
| **Multiplication Table deep rebuild (v4)** | Header "deep rebuild v4, 2026-11-03". Tabs Practice / Arrays & groups / Patterns. Named mistakes, strategy hint before reveal, fading worked examples, smart practice from `factScores`, fair XP (no speed rewards), keyboard grids, teacher panel. Area/Perimeter also rebuilt in the same commit | STEAM Lab → Multiplication Table | Student | `stem_lab/stem_tool_multtable.js` (+3,718/−1,099) | 2026-11-07 `b3cdbac0a1` |
| Cell Simulator deep enhancement | Ten-lane rebuild: new Stem Cells mode (Waddington landscape, iPS reprogramming), layered Inside the Cell interiors, Petri dish darkfield/phase contrast, animated Osmosis Lab, redrawn Cell Processes; 24 new tests | STEAM Lab → Cell Simulator | Student | `stem_lab/stem_tool_cell.js` | 2026-10-19 `08d5e4b322` |
| Dissection Lab | Sept rounds (canvas resolution, keyboard path, probe-trace fix, round 33 on 09-06). Oct 23–26 accessibility series: stable biology facts, keyboard access + evidence URL safety, focus through assessment transitions, disclosure/confirmation a11y, practical results and control names, assessment focus/contrast | STEAM Lab → Dissection Lab | Student | `stem_lab/stem_tool_dissection.js` | 09-06 `d070e95cad`; 10-23 `f2d867389c` → 10-26 `f3ecb4149e` |

### 14.5 December 2026 Packets waves 1–9

Start at [Packets](packets.html) for a goal-based choice or open one of the following tools directly. These are local project capabilities. Deployed copies and downloaded student files can differ, so record the actual build when evaluating a workflow.

| Task | Where to start | What to expect |
|---|---|---|
| Plan and practice reading | [Guided Reading](packets-pathway.html) and the [3.3 reading kit guide](docs/packets-reading-school-guide.md) | Steps 1–10 introduce foundational skills. Steps 11–16 add a reading studio and Secondary PowerUp across Word Study, Academic Syntax and Comprehension. The teacher guide includes a rehearsal with fictional codes. |
| Practice math | [Guided Math](packets-math-pathway.html) | Steps 1–10 move between objects, representations and symbols. Steps 11–20 cover secondary math. Students can use worked examples and hints. |
| Choose an adventure | [Story Trail](packets-story-trail.html) | Try a Village errand or choose Beach, Ocean, Space, Cave, Dinosaurs, Rainforest, Arctic or Castle. Changing settings keeps the same questions for the same lesson and route. Each story has two paths, spoken clues and a picture retelling. **Read together** and creative projects work without starting a scored lesson. Teachers can print the choice board, stories, cards and projects. **Download just this trail** makes a smaller file with three stops in one setting. Students can pause while the tab stays open and save results. Use the full file for setting choices, books and listening lessons. |
| Hear a word in parts | [Story Trail](packets-story-trail.html) and [Phonics & Sounds](packets-make.html) | **Auto-play word** models the word before and after a successful build. The final sound finishes before the word repeats. **Hear my planks** replays a partial answer. **Hear my last try** plays the learner’s previous sequence after a mix-up. Screen reader mode stops automatic speech. In Break it Down, use **Hear all** for the choices and **Play my sounds** for the answer in the boxes. |
| Begin adult study | [PAE Learning Lab](pae-study.html), [full study library](pae-library.html) and [Typing practice](packets-typing.html) | The Waitlist Bridge offers 16 languages, six goals and a short first activity. Packets carries quiet mode, large text and high contrast into the bridge. **Read step by step** presents one visible item at a time. **Find on page** returns the learner to that item. Learners can bring a personal study receipt to intake. Coordinator tools include a WIOA CSV rollup and a separate Teacher Verification Model (TVM) sign-off. The core `pae_audio/` directory contains 237 offline MP3s. Short typing sets give corrections without a timer. |
| Read an illustrated article | [AlloPedia K–3](allopedia-k3.html) | Its [audio manifest](allopedia_audio/manifest.json) lists 104 articles with six recordings each. The original 520 MP3s in English, Spanish, French, Portuguese and Arabic are joined by 104 Somali recordings for 624 total. |
| Collect work and review progress | [Add up results](packets-results.html), [Collect results by QR code](packets-qr.html) and [District Progress Console](packets-district-console.html) | File import offers a keyboard alternative to the camera. Inline status messages keep feedback near the relevant control at high zoom. District progress sync uses a separately configured service in §15.4. |
| Review access and purchasing scope | [ADA Title II Workbench](ada-title2-workbench.html), [manual test plan](docs/accessibility-manual-test-plan.md) and [Procurement Trust Pack](docs/procurement-trust-pack/03_SCOPED_VPAT_ACR_RFQ_AND_GRANT_BUDGET.md) | Build a review list, test the workflows in scope and obtain separate estimates for assessment and retesting. The documents distinguish automated checks, user testing and an independent report. |

**Reading Comfort** has labels in 23 languages, with right-to-left support for Arabic, Persian, Pashto and Urdu. Slower voice uses 0.85× playback on supported activities. Screen reader mode quiets automatic audio and turns off the optional Guided Page Reader. The reader supports navigation by headings, landmarks, sections, tables and controls, optional local speech, and text sizing through 200%. It starts off and works alongside keyboard navigation even when a matching local voice is unavailable. A home-language selection changes supported labels. Lesson language depends on the material.

On the [Packets home page](packets.html), [Literacy](packets-literacy.html), [Math](packets-math.html), [Phonics & Sounds](packets-make.html) and [Symbol Runner](packets-symbol-runner.html), try the reader from Reading Comfort. On pages with **Display & focus**, hide extra menus or use a one-, three- or five-line reading ruler. Move the ruler with touch, a pointer or Alt + Up or Down. Escape closes the open menu first, then the ruler.

**Math and accessible materials** include native MathML and an optional local Speech Rule Engine (SRE) integration. Supported visual models have a text and table view. Step 3 of the [Comprehension maker](packets-comprehension.html) includes one-click student copies for teachers of students with visual impairments (TVIs). Choose APH Large Print at 20 points in DOCX or linear Braille-Prep in DOCX or plain text. The separate teacher worksheet includes the answer key. A teacher or transcriber still reviews equations, descriptions and reading order before use.

---

## 15. Teacher workflow, learning activities & platform services

> Added November 20, 2026 and updated January 1, 2027. Names, IDs and counts come from
> [`docs/FEATURE_REGISTRY_INVENTORY.md`](docs/FEATURE_REGISTRY_INVENTORY.md) and from module headers
> and host wiring (`AlloFlowANTI.txt`, `allo_commands_source.jsx`). Command ids are command-palette ids
> (Ctrl/⌘+K; voice and AlloBot chat use the same ids). "Panel" means a registry panel id. Modules load
> lazily from the CDN unless noted.

### 15.1 Teacher workflow surfaces

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Assignment Center / Share & Collect** | Presentation-only view of shared assignments: activity draft, sanitized per-assignment rows (links, QR, collection status), callback actions. The host keeps raw records, private link material and mailbox config | `open_share_collect` → panel `recentQrShares`. Related: `share_assignment` and `preview_assignment_as_student` (teacher, gated) | Teacher | `view_assignment_center_module.js` (`AlloModules.AssignmentCenter`) |
| **Submission Inbox** | Batch upload and decrypt of offline HTML worksheet submissions (`<nickname>-<doc>-<date>.alloflow.html`) using the class key file (`class-key.alloflow`) downloaded at class setup. Lists, reviews and exports student work | Roster panel → Submission inbox. Command: `open_submission_inbox` (teacher) | Teacher | `view_submission_inbox_module.js` (~7.8k-line source) |
| **Submission crypto** | Web Crypto wrapper. "Save my work" in an exported HTML worksheet encrypts responses with the class public key, and only the teacher's key file decrypts them | Runs automatically inside exported worksheets and the Inbox | Student (encrypt) / teacher (decrypt) | `submission_crypto_module.js` |
| **Driving Questions Board** | A third shared-activity type (`question_board`, badge "QB"), alongside word cloud/rating, survey, availability and sign-up. Students post and see questions under board rules. The contract module holds the rules with no transport, and the transport module runs them through the Class Mailbox `activity*` actions | Opened as a shared activity, in the same sidecar as the other live activities. The student view is rendered by `shared_activity_module.js` | Teacher (host/moderate), student (post) | `question_board_contract_module.js`, `question_board_transport_module.js`, `question_board_view_module.js` |
| **Seating Chart** | Drag-and-drop classroom map bound to the roster key. Templates: rows, pairs, pods, horseshoe. Click-assign students, then set constraints (keep apart/together, front of room, near teacher/door, away from windows, fixed seat). A local deterministic solver places students. Exports SVG/printable HTML | Roster key → Seating Chart (`CDNModuleGate` "🪑 Seating Chart"). Also read by the Live Session Dock and BehaviorLens | Teacher | `seating_chart_module.js` |
| **School Rewards & Store** | Leadership/Educator Hub tool for school-wide recognition points and a school store. Setup lives inside the tool, following the Educator Evaluation pattern, and is backed by the district-deployed `school_rewards` Apps Script. AlloBot chat answers "help me set up school store" with a local guide | Educator Hub → *School Rewards & Store*. Leadership Hub → *School Rewards & Store* (`rewards`) | Admin, teacher | `school_rewards_module.js` + `apps_script/school_rewards` |
| **Test Prep Hub** | Reusable exam-pack practice workspace with practice sets, read-aloud of questions and choices, and a hands-free voice mode (mic closes during synthesis, browser-speech fallback for short prompts). The registry lists 15 hub actions (`start_practice`, `practice_read_choices`, ...) | Learning Hub → *Test Prep Hub*. Commands: `open_test_prep_hub` (panel `testPrepHub`), `start_test_prep_hands_free`, `test_prep_hands_free_status` | Student, teacher | `test_prep_hub_module.js` (~7.8k-line source) |
| **Reading Library** | Browse and read openly licensed texts: StoryWeaver/Pratham Books picture books (CC BY 4.0) plus curated public/open education sources. Mirrored text, metadata, read-aloud cue timings and attribution ship in `reading_library/` | Learning Hub → *Reading Library*. Commands: `open_reading_library`, or `find_reading` with natural language ("find books about volcanoes") → panel `readingLibrary` | All | `reading_library_module.js` |
| **Lesson Teaching Script** | Optional teacher script attached to a saved lesson plan. It follows the plan's subject, objectives, grade, language and scoped materials, with versions, undo and tab-scoped draft recovery. The script lines also appear read-only under each plan phase | Lesson Plan view → *Teaching script* section | Teacher | `lesson_teaching_script_module.js` (data contract), `lesson_teaching_script_host_module.js` (saved-plan orchestration), `view_lesson_teaching_script_module.js` (UI) |
| **Teaching-script research** | Retrieves matching What Works Clearinghouse practice guides by subject, topic and grade band. Keeps only recommendations found verbatim in the fetched guide text. Allowlisted reader, no model calls, no learner data | Inside the Teaching script section | Teacher | `lesson_teaching_research_module.js` |
| **Live Session Center (dock)** | Teacher control dock for a running class session: at-a-glance session health, per-resource delivery receipts, polls, groups, Pictionary and quick checks | `open_live_session_center` (only while a session is active). Related: `open_live_poll`, `open_quick_check`, `open_group_tools`, `open_class_session` | Teacher | `view_live_session_dock_module.js` |
| **Live Lesson Run** | Sequence and audience controller inside the Live Session Center. Steps through the unit's History order and chooses what students see. It holds no lesson state and makes no session writes itself | Live Session Center → lesson run controls | Teacher | `view_live_lesson_run_module.js` |
| **Educator Growth & Evaluation** | Supervision and evaluation workspace with framework profiles for Pennsylvania Act 13, Portland (Maine) and Maine PEPG. The same component serves the hub modal, a standalone principal shell and an authenticated district portal. Records use Sensitive Workspace | Leadership Hub → *Educator Evaluation*. The portal is backed by the `educator_evaluation` / `educator_evaluation_share` Apps Scripts | Admin, evaluator, educator | `educator_evaluation_module.js` (~7.2k-line source) |
| **Maine SLD Case Lab** | Educator practice in Maine specific-learning-disability eligibility reasoning, using fictional student records | Leadership Hub → *Maine SLD Case Lab* (`maineSldPractice`) | Special educators, evaluators | `maine_sld_practice_module.js` |
| **Educator Hub modal** | Launcher for 22 professional tools (lesson help, Lumen, Document Hub, Whiteboard, Unit Path, Page Designer, Video/Symbol Studio, AlloSheet, Polls & Sign-ups, Assessment Center, Dynamic Assessment, BehaviorLens, Report Writer, PDF Accessibility, Accessibility Lab, Community Catalog, Research Suite, PD, Leadership Hub, School Rewards, Communications Studio) | Header → Educator Hub. Command: `open_educator_hub` (panel `educatorHub`) | Teacher | `view_educator_hub_modal_module.js` |
| **Learning Hub modal** | Launcher for 16 learner tools (Lumen Study, Reading Library, STEAM Lab, Text Inquiry Studio, Lingua Practice, Test Prep, SEL Hub, Screen Coach, Research Hub, Learning Web: Explore, Timeline Studio, StoryForge, LitLab, PoetTree, Open Groove, AlloHaven). Each button closes the modal and opens its tool | Header → Learning Hub. Command: `open_learning_hub` (panel `learningHub`) | All | `view_learning_hub_modal_module.js` |
| **Assignment Directions composer + result** | The teacher writes student-facing directions and goals. The result view shows the prepared directions after the host has evaluated objectives and run student-safety filtering. Goal progress uses the shared quest contract | Teacher: `edit_assignment_directions` (gated). Student: `open_assignment_directions`, `read_assignment_directions`, `next_assignment_step`, `show_success_criteria` | Teacher, student | `view_directions_composer_module.js`, `view_directions_result_module.js`, `allo_quest_contract_module.js` |
| **Full Pack run** | Plans and generates a full lesson pack (a reviewed generation matrix per resource row). Shows run status and the delivery chooser, and in Guided Mode records "learner view tested" evidence | Sidebar → Full Pack panel. Commands: `plan_full_pack`, `generate_full_pack` (teacher) | Teacher | `view_full_pack_run_module.js` |
| **Standards provider + context** | Gives every standards-aware path the same bounded teacher standards input. Lookups use a bundled local snapshot: no network, and no "verified" claim from a fuzzy match | Used behind the scenes by standards fields in lesson generation and alignment reports. No separate UI | Teacher (indirect) | `standards_provider_module.js`, `standards_context_module.js` |
| **Use my own sources** | A single seam for the teacher's imported documents: opens the right Lumen project, counts its documents and adds new ones. Used by the source generator's research stage, its toggle, the Quick Start toggle, the import control and Report Writer | Source generator / Quick Start → "Use my own sources" toggle and import control | Teacher | `own_sources_module.js` |
| **Semantic Review (Review Studio)** | Reviews the HTML semantics (headings, table header scope, etc.) that the tagged-PDF structure tree is built from, before export | Document Builder (`open_document_builder` → panel `exportPreview`) → review step | Teacher | `semantic_review_module.js` |

### 15.2 Learning activities

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Memory Palace** | Method-of-loci 3D walk. A generated outline becomes a palace: a central hub with one room per branch, facts on framed wall loci in reading order, and mnemonic images built with Prim3D and GLB assets. Optional VR | Outline tool → structure **Memory Palace** (`outline_structure`). Also appears in AlloHaven | Student, teacher | `memory_palace_module.js` |
| **Concept Quest (solo)** | Game layer over assessment items. Game rules, local progress persistence and AI narration are kept separate, and explanations show only fact-checked wording | Opens from the Quiz/Assess view. Also used by Escape Room | Student | `concept_quest_solo_module.js` (+ `concept_quest_solo_question_source.jsx`) |
| **Concept Quest (teacher)** | Live-session teacher controls for running Concept Quest with a class (prompts and events) | Teacher panel during a live session | Teacher | `concept_quest_teacher_module.js` |
| **Concept Pictionary / Sketch Response** | Two live drawing modes on one engine. *Pictionary*: student drawers on a shared canvas while classmates guess. *Sketch Response*: private student boards collected into a teacher gallery, with moderated anonymous reveal and targeted follow-up resources. Uses a WebRTC star topology | `open_pictionary_host` (teacher, needs an active session). Live Session Center | Teacher, student | `concept_pictionary_module.js` |
| **Memory Aid Studio** | Lesson-aware mnemonics and retrieval cues. Facts that must stay accurate are kept apart from the personalizable cue. Three AI-authorship roles, with a student-created path always available. 62-language UI strings. Exportable | Generation resource type `memory-aid` | Teacher, student | `memory_aid_module.js` |
| **Anchor Charts** | Poster-style class reference (title + labeled sections, bullets, icons) with a hand-drawn look. AI drafts the chart, and the class and teacher refine it. 12 chart types | Resource type `anchor-chart`. Sidebar `anchor_chart_type` (auto, comparison, concept-map, criteria-success, misconception, process, question-guide, reference, routine, strategy, vocabulary, worked-example) | Teacher, student | `anchor_charts_module.js` |
| **ConceptGraph engine** | Shared spatial graph format (`acg/v1`): data, layout and an accessibility outline. Used by the Visual Organizer concept map, Unit Path and Learning Web | Underlies concept maps and Learning Web. No direct entry | All (indirect) | `concept_graph_engine_module.js` |
| **ConceptGraph 3D** | Orbitable WebGL view of an `acg/v1` graph: nodes grouped by strand into depth planes, typed edges | Outline → **3D Concept Space** structure. Learning Web: Unit Path (`open_mind_map`) | Student, teacher | `concept_graph_3d_module.js` |
| **Lexical Graph** | Sense-aware word relationships (`LexicalGraph/v1`) with a readable accessibility outline and an adapter into `acg/v1` | Inside Lingua Practice | Language learners | `lexical_graph_module.js` |
| **Timeline Studio** | Standalone tool that opens the TimelineJS companion window. Events can come from pasted text (limited to what the passage supports) or other grounded input modes | Learning Hub → *Timeline Studio*. `open_timeline_studio` (panel `timelineStudio`) | All | `timeline_studio_module.js`. Sequence validation and revision: `timeline_revision_module.js` |
| **Lingua Practice** | Language-learning workspace. Its own UI follows the learner's *known* language, including free-typed custom languages | Learning Hub → *Lingua Practice*. `open_lingua_practice` (panel `linguaPractice`) | Student, independent learner | `lingua_practice_module.js` |
| **Word Practice** | Classroom presenter and portable HTML player for a word set (up to 200 words), with pictures, audio, translations, word origin, annotations and PPTX export. Uses the phoneme audio bank for English | Glossary view → Word Practice. Word Sounds → *Share → Word Practice* | Teacher, student | `word_practice_module.js` (generated from `word_practice_{core,media,ui}.js`) |
| **Landmark** | Large Prim3D structures that serve as earned or curated building-scale landmarks in 3D worlds | AlloHaven (`open_allohaven`) | Student | `landmark_module.js` |
| **Applied Challenge Studio** | Lesson-grounded transfer and problem-solving tasks. Challenge selection, AI agency, teacher-checkable facts and student work are kept separate. AI coaching is saved beside the student's work and never overwrites it | Resource type `applied-challenge`. Exportable through the doc pipeline | Teacher, student | `applied_challenge_module.js` |
| **Math Studio (Math Create)** | Former STEM Lab "Create" tab: From Topic / From My Content / Solve One generation plus the Assessment Builder. Output goes to the math view and Resources | Math tool → Create. `open_assessment_builder` (teacher, gated) | Teacher | `math_create_module.js` |
| **Math manipulative grader** | Shared answer checking and grading for math manipulatives, including case-sensitive chemical formulas, across preparation, session checks and grading | Inside the Math view | Student, teacher | `math_manipulative_grader_module.js` |
| **Learning Web: Explore** | Accessible, read-only 2D renderer for `acg/v1` graphs or registry snapshots. The SVG overview sits beside an always-visible node outline and relationship table with provenance | Learning Hub → *Learning Web: Explore*. `open_learning_web_explorer` (panel `learningWebExplorer`) | All | `learning_web_explorer_module.js` |
| **Learning Web registry** | Stores bounded, versioned `acg/v1` snapshots indexed by the resources they describe, so graph views can hand off to each other | Behind Explore and Unit Path | All (indirect) | `learning_web_registry_module.js` |

### 15.3 Command palette & AlloPacks

**Command palette.** One registry (`buildAlloCommands` in `allo_commands_source.jsx`) feeds three
inputs: the keyboard palette, the AlloBot chat router and the voice loop.

- **How to open it:** **Ctrl+K / ⌘K**, or the `alloflow:open-command-palette` event, which the
  "command-palette card" in About → Start here uses. Saying a command with voice control
  (`voice_start`) or typing it to AlloBot runs the same command.
- The [command registry](docs/FEATURE_REGISTRY_INVENTORY.md#command-palette) lists **420 entries** across 34 panels and other actions. A command such as `suggest_lesson_adjustments` operates on the lesson. `suggest_resource_adjustments` operates on a single resource. The registry counts the two complete command IDs.
- **Guardrails:** every run is announced (screen-reader announcement + toast), and destructive
  commands ask for confirmation ("Press Enter again"). Student and parent modes see only the
  commands allowed for their audience, and student AI-off blocks AI commands. Matching is
  deterministic, with no AI: the palette and voice accept a match score of 60+, while chat needs
  80+ before it previews a command. Multi-step plans stop at any step that needs its own confirmation.
- **Examples:** `create_lesson` ("create a lesson about volcanoes for grade 5"), `find_reading`,
  `open_stem_tool`, `read_this_page`, `toggle_reading_ruler`, `switch_theme`, `set_ui_language`,
  `translate_document` (teacher), `send_teacher_signal` / `submit_work` (student),
  `open_command_blueprints` / `start_lesson_blueprint` (teacher Blueprint Mode), `pipeline_*`
  (PDF accessibility fix-run controls), `onboarding_*` (role and setup choice).

**AlloPacks (ready-made lessons).** An AlloPack is a portable, reviewed lesson project saved as
`<slug>.allopack.json`. Top-level keys: `allopack` (metadata: title, author, license, language,
gradeLevel, standards, standardsContext, instructionalContext, reviewStatus, attribution,
illustrations), `sourceTopic`, `history` (the lesson's generated resources), `provenance` and `spec`.

- **Where they live:** `allopacks/current/` (101 packs). Authoring inputs are in
  `allopacks/authoring/`, media in `allopacks/media/`, and per-pack image shot lists in
  `allopacks/*.IMAGES.md` (text-free artwork policy, with alt text reviewed against the artwork).
  Published entries are indexed in `catalog/index.json` / `catalog/published_allopacks.json`.
- **How a teacher opens one:** Educator Hub → **Community Catalog** (`open_community_catalog`,
  panel `communityCatalog`) → Browse. Filter cards by grade/subject, then download the JSON or
  load it into the current session (the manifest comes from the GitHub-hosted catalog). A loaded
  pack can be shared to students as an encoded link (pack carried in the URL hash via
  `ALLO_QR_PACK_PARAM`, with an AI-policy flag) or through the Class Mailbox (`putpack`/`getpack`).
- The historical breakdown below covers 64 packs. Use the [generated registry](docs/FEATURE_REGISTRY_INVENTORY.md) for all 101 current titles.

| Strand | Packs | Grades | Standards cited |
|---|---:|---|---|
| Science | 21 | 1–8 (e.g. Day/Night Sky Gr 1, Food Webs Gr 5, Plate Tectonics Gr 6, Natural Selection Gr 8) | NGSS (+ CCSS RST) |
| Mathematics | 12 | 1–8 (Making Ten Gr 1 → Linear Equations Gr 8) | CCSS Math |
| ELA / literacy | 11 | 1–8 (Word Families Gr 1 → Theme Development Gr 8) | CCSS ELA (RF, RL, RI, L, SL) |
| Social studies | 8 | 1–8 (Rules & Fairness Gr 1 → Constitution Gr 8) | C3 Framework |
| SEL: Crew Launch weeks 1–12 | 12 | 6–8 | CASEL + King Middle School HOWL |

By grade band: Gr 1 – 5 · Gr 2 – 5 · Gr 3 – 5 (+2 spanning Gr 3–4) · Gr 4 – 4 (+2 spanning
Gr 4–5) · Gr 5 – 5 (+2 spanning Gr 5–6) · Gr 6 – 10 (+1 spanning Gr 6–7) · Gr 7 – 6 · Gr 8 – 5 ·
Gr 6–8 (Crew) – 12.

### 15.4 Platform & data services

The registry lists eight **Apps Script projects** in `apps_script/`. School teams select and configure the deployment for each use. Check the deployed access and scopes against the project setup guide.

| Script | Access | Scopes | Purpose |
|---|---|---|---|
| [`district_progress_hub`](apps_script/district_progress_hub/README.md) | Domain in setup guide | District-owned Sheets project, with permissions set at deployment | Tracks reading and math progress separately in a district spreadsheet. The self-hosted `district-hub/` server supports the same client contract. |
| [`packets_domain_portal`](apps_script/packets_domain_portal/README.md) | Domain | `userinfo.email`, `drive.file` | Students sign in with a school account. Teachers publish Packets links, collect returns by class, and revoke links. |
| [`session_mailbox`](apps_script/session_mailbox/README.md) (Class Mailbox v36) | Anyone (anonymous) | `userinfo.email`, `drive.file`, `script.external_request` | The Full deployment supports live classes, hosted homework, file submissions and Drive delivery. Teachers can list submissions, retrieve an individual submission and mark work collected. |
| `school_rewards` | Domain | `userinfo.email`, `spreadsheets`, `drive`, `script.send_mail`, `script.scriptapp` | Back end for School Rewards & Store (portal) |
| `educator_evaluation` | Domain | `userinfo.email`, `spreadsheets`, `documents`, `drive`, `script.send_mail` | Authenticated district portal for Educator Evaluation |
| `educator_evaluation_share` | Myself | `userinfo.email`, `drive` | Private principal web app: validates one exported educator packet, files it in the principal's Drive (`AlloFlow Evaluations`), grants one reviewed view/comment permission and confirms it by reading it back. A handoff tool, not a record system |
| `leadership_hub_backup` | Anyone (anonymous) | `drive.file` | Leader-owned script: writes the Leadership Hub's backup JSON as dated files into one Drive folder in the district's Education tenancy, with a bounded history. Not a system of record |
| `walkthrough_records` | Anyone (anonymous) | `userinfo.email`, `drive.file`, `script.send_mail` | Principal-owned delivery: writes approved walkthrough feedback to the principal's Drive, shares each file with exactly one named teacher, and sends a notification that contains no feedback text |

**Mailbox Lite** (`mailbox_lite`) is a separate live-only deployment generated from `session_mailbox` by [the Lite builder](dev-tools/build_mailbox_lite.cjs). The eight-project count includes the shared source once. Keep the teacher tab open and save a local copy of the results. Use Full for hosted homework or Drive history. The [Class Mailbox guide](apps_script/session_mailbox/README.md) explains when to choose the domain portal instead.

| Feature | Purpose | Discoverability | Users | Module |
|---|---|---|---|---|
| **Device recovery vault** | Optional encrypted-at-rest version of the workspace recovery store, saved with optimistic concurrency (revision + compare-and-swap). The integration module also migrates the old plaintext store in one atomic step | Storage and recovery manager (Canvas recovery dialog) and vault unlock prompts | Teacher | `allo_device_vault_module.js`, `allo_recovery_vault_integration_module.js` |
| **Educator access code** | Optional code that adds friction to educator UI on shared devices. Only a salted PBKDF2 verifier is stored. It is **not** an authorization boundary and does not decrypt saved work | Teacher settings / misc modals (set, enter, clear code) | Teacher | `device_access_code_module.js` |
| **Sensitive Workspace** | Protected clinical records kept in the encrypted vault and atomic device storage, with no shared clinical server. Field-level approval and legal-hold rules. Separate from UI access codes | Used by BehaviorLens, Dynamic Assessment, Educator Evaluation and MTSS Triage | Clinicians, special educators, evaluators | `sensitive_workspace_module.js` |
| **allo_crypto** | Client-side Web Crypto helpers: password verifiers and authenticated encryption. No server, and deliberately no password recovery | Shared service | (internal service) | `allo_crypto_module.js` |
| **Brand Profile + editor** | Saved school brand (colors, fonts, logo, header/footer) shared by the Document Builder and the PDF remediation pipeline. Validated with WCAG contrast checks, stored in localStorage. The editor creates, edits and selects profiles | Document Builder → brand settings (opens the Brand Profile editor) | Teacher, admin | `brand_profile_module.js`, `brand_profile_editor_module.js` |
| **AlloVR** | One reusable WebXR layer (enter/exit, rig, controllers, locomotion, comfort vignette, grab) for three.js scenes. Feature-detected, so it does nothing on non-XR devices | "Enter VR" in 3D STEM tools (e.g. Solar System, Galaxy, Molecule, Geometry World, Moon Mission, Echolocation) and Memory Palace | Student | `allo_vr_module.js` |
| **Prim3D** | Gemini designs 3D objects as JSON recipes of primitive shapes (`p3d/1`), all inside Canvas with no model downloads | Memory Palace, AlloHaven, ConceptGraph 3D, Landmark | Student | `prim3d_module.js` |
| **GLB Library** | Catalog and loader for CC0 low-poly `.glb` collectibles (`glblib/1`) that students buy with earned tokens. The header says the engine ships ahead of the real assets | AlloHaven shop, Memory Palace | Student | `glb_library_module.js` |
| **Printable models (3D print preflight)** | Browser-side checks of supported 3D handoff formats, advisory geometry metrics, a privacy-minimized submission package and binary STL export. It never declares a model safe to print, so staff and the school slicer have the final say | STEM Lab → Print Lab and other 3D STEM tools | Student, makerspace staff | `printable_model_module.js` |
| **Video Library** | Curated AlloFlow product videos streamed from the AlloFlow CDN (no third-party player or tracking cookies, and playback is not recorded) | About tab → "Start here" → Video Library (`alloflow:open-video-library`) | All | `view_video_library_module.js` |
| **Video reference player** | Plays Video Studio `video-ref` history cards. The pack JSON carries only metadata and a thumbnail. Video bytes stay in local files and are never uploaded | Click a video-ref card in History/Resources | Teacher, student | `view_video_ref_player_module.js` |
| **Video Studio host bridge** | Popup bridge between the app and Video Studio. Only configuration labels cross it. Saves a pack-safe `video-ref` card and supports Demo Autopilot planning through AlloBot | `open_video_studio` (panel `videoStudio`) | Teacher | `video_studio_host_bridge_module.js` |
| **Quick Start wizard** | 4-step guided lesson start: source mode (including storybook), fetching a source from a URL, the "Use my own sources" toggle with duplicate-name handling, and grade/settings | Host `showWizard` starts `true`, but every Launch Pad path suppresses it (product review 2026-11-09, B14), so in practice it is reached via "Re-run Setup Wizard" or `open_wizard` "Start the lesson wizard" | Teacher | `quickstart_module.js` (`QuickStartWizard`) |
| **Speech setup** | One place to choose how speech becomes text, download an on-device recognition model (tiny 39 MB / base 73 MB / small 238 MB) and run an 8-second mic test | Opens when dictation or voice needs setup (`alloflow:speech-setup-needed`) or from voice settings (`alloflow:open-speech-setup`) | All | `speech_setup_module.js` |
| **Kokoro offer** | When cloud speech is unavailable, offers to download Kokoro (~88 MB in-browser offline voice). The voice catalog covers Gemini, Kokoro and Edge TTS voices | Appears automatically when cloud TTS fails | All | `view_kokoro_offer_modal_module.js`, `voice_config_module.js` |
| **Durable read-aloud / karaoke audio** | Read-aloud audio is stored sentence by sentence, so teachers can vet and replace individual sentences and reuse audio across sessions. The audio service works the same for every resource type. Word-level karaoke timing is estimated deterministically from the audio. Narration is added to exports only when the owner asks (default voice Kore) | Read-aloud / karaoke controls on resources and Immersive Reader. "Include narration" on export/save | All | `karaoke_audio_store_module.js`, `read_aloud_audio_service_module.js`, `resource_read_aloud_module.js`, `read_aloud_artifact_audio_module.js`, `read_aloud_artifact_contract_module.js`, `word_timing_module.js` |
| **Canvas recovery dialog** | "Continue where you left off?" when a saved device workspace exists. Modes: checking, unlock protected saved work, error, and a full **Storage and recovery manager**. Remembers a Deny for the visit and offers the approval window | Appears automatically on load. Manager is reachable from storage/recovery settings | Teacher, independent learner | `view_canvas_recovery_dialog_module.js` |
| **Agent Core (Blueprint service)** | Versioned contracts (CapabilityManifest, Blueprint, Job, Provenance, MCP tool classification) and a headless Auto-Fill Blueprint service (create → revise → validate → preview/dry-run → approval → plan execution) with injected AI functions. The UI adapter keeps the existing Auto-Fill state shape while every boundary goes through the contracts | Blueprint Mode: `start_lesson_blueprint`, `run_lesson_blueprint`, `rebuild_lesson_step`, `open_command_blueprints`. Also AlloBot chat | Teacher | `agent_core_contracts_module.js`, `agent_core_blueprint_service_module.js`, `agent_core_ui_adapter_module.js` |

### 15.5 Internal modules (not user-facing on their own)

 `standards_provider` / `standards_context`
(listed above for completeness; no UI), `question_board_contract` (rules only),
`allo_quest_contract` (shared goal/progress vocabulary for directions, quests and other engines),
`concept_graph_engine`, `learning_web_registry`, `lexical_graph` (data layer under Lingua),
`allo_crypto`, `allo_recovery_vault_integration`, `session_transport`, `mailbox_script_source`
(embedded Code.gs text), `read_aloud_artifact_contract`, `word_timing`, `voice_config`,
`agent_core_contracts`, `agent_core_ui_adapter`, `timeline_revision`, `instructional_context`
(instructional-text and complexity contract that standards-aware generation uses).

---

**End of inventory.** This evolving catalog contains **720+ grouped and granular entries**; that taxonomy count is not a count of distinct shipped tools. See the [current registry](docs/FEATURE_REGISTRY_INVENTORY.md) for totals. The catalog also includes expanded document-pipeline exports, AlloStudio, Open Groove Studio, Video/Cinematic Studio work, AlloFlow Packets, cross-cutting annotation features, teacher-dashboard expansion, and overlapping personalized student-kit surfaces.

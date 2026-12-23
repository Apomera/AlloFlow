# AlloFlow Packets (Grades 6–12 Literacy): District & Special Education Overview

> **One-page brief for Special Education Coordinators, Interventionists, Principals, and District IT / Privacy Officers**
> Free • Zero Student Accounts • Offline-First (`connect-src 'none'`) • Zero Runtime AI • WCAG 2.2 AA • Custom Tier 1 Alignment

---

## What It Is

**AlloFlow Packets** provides a free, self-contained **Grades 6–12 adolescent literacy intervention and self-paced reading suite** structured around the three evidence-aligned secondary reading strands—**Word Study & Morphology**, **Grammar & Academic Syntax**, and **Guided Reading Comprehension**—paired with a 3-strand informal placement check, **72 structured weekly playlists** (Grades 6–8 and Grades 9–12), live teacher-led Direct Instruction studios, printable `.docx` worksheets, and an offline **My Reading Progress** dashboard for students.

Every student activity compiles into a single portable HTML file (or offline ZIP bundle) that runs locally in any browser—no vendor login, no cloud student database, and no per-seat subscription.

---

## Five Reasons Special Education & District Teams Adopt It

1. **Custom Tier 1 Curriculum Alignment & 1-Click 3-Strand Tier 1 Bundle (.zip)**
   Commercial literacy software locks students into closed, generic passages that rarely connect to tomorrow's Biology lab or History primary source. In AlloFlow Packets, teachers can paste **real classroom texts (up to 6,000 characters)** into `packets-comprehension.html`, automatically extract **Tier 3 multisyllabic vocabulary** offline, auto-draft CCSS/IEP starter questions with a clickable paragraph/sentence evidence picker, and click **Build 3-Strand Tier 1 Bundle (.zip)** to generate a matched Comprehension packet, Morphology Word-Study packet, Grammar & Syntax packet, **printable `.docx` Guided Reading & Word-Parts Paper Worksheet + Answer Key**, and printable Teacher Guide in seconds—or send words straight to Morphology Maker. Resource and co-taught teams can align IEP reading goals directly to Tier 1 classes.
2. **Zero-DPA / Zero-PII Privacy Architecture (10-Minute IT Verification)**
   Standalone student packets enforce `default-src 'none'; connect-src 'none'; form-action 'none'` in browser Content Security Policy. No student accounts, emails, trackers, or cloud uploads are required, and **no AI runs in student files**. School IT can audit any packet locally in 10 minutes on **Look inside a file** (`packets-verify.html` / `packets-it.html`) or deploy an air-gapped `--offline-only` site (`packets-district-setup.html`).
3. **22-Language Offline Bilingual Access for Dual-Identified EL + IEP Students**
   Includes offline home-language directions across **22 languages** (including right-to-left scripts such as Arabic, Dari/Farsi, Pashto, and Urdu), home-language sound bridges, bilingual glossaries, and tiered writing frames—without sending student text to third-party cloud translation APIs.
4. **Live Teacher Direct Instruction + Printable `.docx` Parity**
   Digital practice is paired with live on-screen teacher modeling studios (`packets-morphology-teach.html`, `packets-sentence-teach.html`, plus 12 additional DI studios), interactive non-scored **Pre-Lesson Rule & Worked Model** cards inside Practice packets, and 1-click **`.docx` worksheet export** for paraprofessionals, paper accommodations, or low-device settings.
5. **Embedded UDL & WCAG 2.2 AA Accessibility**
   Every student packet embeds **Lexend** and **Atkinson Hyperlegible** fonts, adjustable sizing/spacing/contrast, sentence-synced highlighted read-aloud (`0.85x / 1.0x / 1.15x`), keyboard and switch auto-scan support, and non-color-only grammar/clause badges (`[SUBJ]`, `[VERB]`, `[DEP]`, `[MOD]`).

---

## Instructional Scope at a Glance (Grades 6–12)

| Component | Pages | What Is Included |
| :--- | :--- | :--- |
| **1. Word Study & Morphology** | `packets-morphology.html`<br>`packets-morphology-teach.html` | **24 developmental word sets** (Semesters 1 & 2) covering **288 audio-backed academic words** (100% backed by pre-recorded local audio shards) and 290 morpheme glossary entries: **6 Syllable Types visual badges & Quick Key** (`[CL]`, `[OP]`, `[VCe]`, `[VT]`, `[VR]`, `[C-le]`), Practice-only **4-Step Syllable Division Strategy Drawer**, **High-Utility Affix Key**, **`Cognate Bridge` on Root-to-Meaning**, & **`Hear Parts -> Word` audio blender with orthographic spelling-seam hints** across all 5 activity formats, interactive root **Word-Family Matrix**, offline **Latin/Greek Cognate Bridges** (Spanish, French, Portuguese — in packets AND printable `.docx`), peel-apart affixes, root meaning, word building, **Context Sentence Transfer** cloze, syllable-type sorting, 2-step rule hints, **3-stage in-packet adaptive rescue + fresh transfer reset across all 5 formats**, optional non-punitive **Fluency Sprint** pace timer, 1-click Science/Civics sample loader, closed-loop student-roster + missed-words handoff into Live Morphology Studio, and custom teacher word lists. |
| **2. Grammar & Academic Syntax** | `packets-grammar.html`<br>`packets-sentence-teach.html` | **24 developmental units / 360 items** (Semesters 1 & 2): parts of speech, sentence boundaries, subordination, clause combining, modifier placement, parallelism, punctuation nuance, **24 connected 3–4 sentence paragraph-editing items with Live Repaired Paragraph Preview, read-aloud, and 3-Second Punctuation & Subject Test**, and **24 visual clause-tagging items** with non-color-only badges + **4 Clause Diagnostic Questions** helper, Practice-only **Quick-Reference Syntax / Structure Drawer**, **Connector Logical Meaning Map**, **Sentence Ear Test** live choice & repaired-sentence read-aloud preview (plus printable `.docx` 3-Second Proofreading Checklist), & **3-Point Academic Revision Check** across all 6 formats, 2-step rule cards, **3-stage adaptive rescue + fresh transfer reset across all 6 formats**, closed-loop roster + focus handoff into Live Sentence Studio, 1-click sample student lab draft demo, and a zero-AI **Classroom Writing Auto-Scaffolder** for pasting anonymized student/lab sentences. |
| **3. Guided Reading Comprehension** | `packets-comprehension.html`<br>`packets-maze.html` | **54 multi-genre passages / 270 questions** (15 accessible high-interest, 18 Grades 6–8, 21 Grades 9–12), including **6 two-passage paired-text synthesis sets** and **54 curated interactive graphic organizers**. Practice mode adds an optional **30-Second Pre-Reading Academic Vocab Warm-Up** on the pre-lesson model card, non-color-only **Active Reading highlight tools** (`[KEY]`, `[EV]`, `[?]`) carried across questions, organizers, and a **Highlighted Evidence Quick-Cite shelf** inside CER writing, **Text-Structure Signal-Word Spotlight** (`[CAUSE]`, `[CONTRAST]`, `[EVIDENCE]`, `[SEQUENCE]`), skill-tailored **Reading Strategy Tip**, **3-Second Evidence Filter**, & **Organizer Tip** drawers, Practice-only **1-Minute Passage Read-Back Mic** (`studentMic`, local device only, never uploaded) with 3-point phrasing self-check, calm Practice-only momentum streaks, inline **tap-to-define Academic Word Parts Glossary with Cognate Bridges**, sentence-synced highlighted read-aloud (with optional build-time pre-recorded Vertex Gemini 3.8 Flash TTS offline audio shards), split-pane click-a-sentence evidence, **Guided CER Click-to-Cite with Paired-Text Both-Texts-Cited Coach, Copy My CER, & Mentor Comparison**, printable `.docx` worksheets with Cognate Bridges, Paired-Text Text A/B CER lines, and Teacher Oral Discussion prompts, 2-step Look Back hints, 3-stage rescue + fresh transfer reset, 1-click sample Biology demo excerpt, and **1-click 3-Strand Tier 1 Bundle (.zip)** (including matching printable `.docx` worksheet) from custom passages up to 6,000 characters. |
| **4. Placement, 72 Weekly Playlists & Progress Tracker** | `packets-packs.html`<br>`packets-my-progress.html`<br>`packets-results.html` | **24-item 3-Strand Informal Placement Check** (3-strand progress stepper, independent track per strand with visual score bars, optional **Monthly Reading Focus** goal picker, **Copy Track Summary**, guided next steps, and automatic K–3 decoding bridge to `packets-cat.html` when foundational decoding < 60%); **72 weekly playlists** across 6 tracks (Semesters 1 & 2, offline 6-week ZIPs); inline **SVG visual instructional diagrams** on all 3 worked models (syllable scoop arcs, syntax structure bridge, genre-matched strategy schematic); student **My Reading Progress** (**3-Tile "Your Next 3 Sessions" Launchpad**, clickable **12-Week 3-Strand Journey Map**, **Today's 15-Minute Focus Plan** with **Recent Reading Wins**, **1-Page Printable Study Plan (`.html`)**, & **1-click adaptive `Download My Next 3-Strand Pack (.zip)`**, weekly reading-minutes goal ring, **per-strand SVG growth sparklines**, **CER writing & strategy portfolio + "My Words to Own" personal word bank with Copy Word List & cut-and-fold Printable Flashcards (`.html`)**, printable zero-script certificates, 1-click practice handoff); shared **Reading Workspace Quick-Switch Ribbon**; and **Add up results** (`packets-results.html`) with smart auto-surfacing 6–12 banner, **individual & class-wide multi-session longitudinal growth deltas & inline SVG trend sparklines**, individual **copy-ready factual IEP/RTI progress notes**, **1-click printable 1-Page Student Literacy Profile & 6-Language Bilingual Family Profile (EN/ES/FR/ZH/AR-RTL/VI/PT `.html`)**, and **class-wide Grades 6–12 flexible intervention grouping**, printable **1-Page Class Small-Group Rotation Plan (`.html`)**, **1-click Multilingual Download All Student Profiles (`.zip`) conference binder**, class CSV, huddle brief, and 1-click closed-loop live DI/practice launch. |

---

## Side-by-Side Comparison: AlloFlow Packets vs. Lexia PowerUp Literacy

| Dimension | AlloFlow Packets (Grades 6–12) | Lexia PowerUp Literacy |
| :--- | :--- | :--- |
| **License & Cost** | **Free / open-source**, unlimited students, zero per-seat cost | Commercial per-student / site license |
| **Privacy & Student Data** | **Zero accounts, offline HTML (`connect-src 'none'`), zero DPA required** for standalone files | Cloud SaaS account & roster; district DPA required |
| **3-Strand Architecture** | Word Study (24 sets), Grammar (24 units), Comprehension (54 passages + 54 organizers + 6 paired texts) | Word Study, Grammar, Comprehension (3-strand adaptive sequence) |
| **In-Session Scaffolding & Adaptive Loop** | Pre-lesson worked models, 2-step rule/look-back hints, **in-packet 2-miss step-down rescue**, delayed transfer checks, 3-tier follow-up routing (`advance` / `parallel` / `reteach`) | Auto-branching 3-step Guided Practice -> Direct Instruction -> Standard adaptive loop |
| **Custom Tier 1 Curriculum Input** | **Built-in**: paste real ELA/Science/Social Studies texts, custom Tier 3 words, and custom grammar items | Closed proprietary library (no custom curriculum ingestion) |
| **Bilingual / EL Access** | **22 offline languages** (incl. RTL), home-language sound bridges, bilingual glossaries | Limited native-language audio/directions |
| **Live Teaching & Print Parity** | Live on-screen DI studios + 1-click `.docx` worksheets + printable offline certificates | Printable Skill Builders & Lexia Lessons PDFs |
| **Centralized Cloud Admin & Normed Benchmarks** | **Intentionally omitted in offline mode** (teachers combine CSV/JSON/sealed QR on `packets-results.html` or optional school-owned Google Apps Script Mailbox) | **Strength**: centralized myLexia district dashboards, automated longitudinal growth norms, and published ESSA efficacy studies |

---

## Honest Research & Compliance Boundaries

In alignment with **What Packets is based on** (`packets-research.html`):

* **Design alignment, not an independent efficacy study:** Instructional routines reflect recommendations from U.S. Department of Education What Works Clearinghouse (IES) practice guides (*Reading Interventions for Students in Grades 4–9*, 2022; *Improving Adolescent Literacy*, 2008; *Foundational Skills K–3*, 2016/2019), but **AlloFlow Packets itself has not been independently studied**.
* **Informal monitoring only:** Placement and weekly checks are classroom planning tools—**not standardized tests, normed benchmarks, grade-level placement instruments, or special education eligibility/diagnostic evaluations**.
* **Teacher instruction remains essential:** Offline packets reinforce explicit skills and free up educator time; they do not replace live oral reading feedback, academic discussion, Socratic dialogue, or coached essay revision.

---

## Five-Minute Quick Start

* **Special Educator / Interventionist:** Open `packets-packs.html` -> select **Grades 6–8** or **Grades 9–12** -> download the **3-Strand Placement Check** and Semester 1 track ZIP, or build a Tier 1–aligned packet in `packets-comprehension.html` / `packets-morphology.html` / `packets-grammar.html`.
* **Self-Paced Student (No Account):** Start from `packets.html` -> **Self-paced Reading Practice (Grades 6–12)** -> save weekly CSV/JSON results -> drop files into **My Reading Progress** (`packets-my-progress.html`) to track weekly minutes, print milestones, and launch recommended next practice.
* **District IT / Privacy Officer:** Inspect a sample packet on `packets-verify.html` (`packets-it.html`) or configure an air-gapped district build via `packets-district-setup.html` (`dev-tools/build_packets_site.cjs --offline-only`).

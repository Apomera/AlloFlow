# ESSA Tier IV ("Demonstrates a Rationale") Logic Model & Active Evaluation Brief

**Document Purpose:** Faculty co-design & district Title I / Title II-A / Title III / Title IV-A evidence documentation for **AlloFlow Packets & Accessible Classroom Practice**  
**Statutory Reference:** Every Student Succeeds Act (**ESSA § 8101(21)(A)(iv)**; 20 U.S.C. § 7801(21)(A)(iv)) — *Tier 4: Demonstrates a Rationale*  
**Proposed Academic Partners (Exploratory Draft):** University of Southern Maine (USM) Cutler Institute / Maine Education Policy Research Institute (**MEPRI**) and/or University of Maine College of Education and Human Development (building coherently alongside [docs/umaine_collaboration/01_RESEARCH_BRIEF.md](../umaine_collaboration/01_RESEARCH_BRIEF.md))  
**Status:** Pre-review working draft — **not** an institutional endorsement, IRB submission, or completed empirical evaluation (December 27, 2026)

---

> [!IMPORTANT]
> **Strict Evidentiary Honesty Boundary (Read First):**
> 1. **AlloFlow itself has not yet been evaluated in an independent empirical efficacy study.** Under ESSA § 8101(21)(A)(iv), Tier IV ("Demonstrates a Rationale") legally requires **(a)** a well-specified **Logic Model** informed by high-quality research or positive evaluation suggesting the intervention is likely to improve student or educator outcomes, **and (b)** an **ongoing effort to examine the effects** of the intervention.
> 2. **WWC Practice Guide ratings cited in Section 3 belong to the underlying instructional practices—never to AlloFlow as a product.**
> 3. **Statutory Screening & IDEA Boundary:** AlloFlow Packets are designed for **criterion-referenced instructional practice and informal classroom checks**, *not* statutory K–3 universal screening, IDEA eligibility diagnosis, or standardized norm-referenced grading. No rating on the **NCII Academic Screening or Progress Monitoring Tools Chart** is claimed; districts should retain validated screening measures (e.g., `mCLASS DIBELS 8th Edition` in Grades K–5) while piloting AlloFlow for Tier 1–3 practice and Grades 6–12 independent reading/math support.

---

## 1. Executive Summary & Federal Funding Alignment

Under ESSA and the U.S. Department of Education's Non-Regulatory Guidance (*Using Evidence to Strengthen Education Investments*, updated 2023), Local Education Agencies (LEAs) may use **ESSA Tier IV ("Demonstrates a Rationale")** interventions across **Title I, Part A** (Targeted Assistance & Schoolwide programs, excluding CSI/TSI/ATSI school-improvement set-asides under § 1003 which require Tiers I–III), **Title II, Part A** (educator effectiveness & PD), **Title III** (multilingual learner supports), and **Title IV, Part A** (Student Support & Academic Enrichment, including digital learning and accessibility).

AlloFlow is a free, open-source (GNU AGPL-3.0), zero-egress educational platform. Because its full suite spans 240+ modules, this Tier IV Brief **does not claim to evaluate "AlloFlow as a whole."** Instead, it isolates **three well-defined, teacher-mediated classroom routines** grounded directly in U.S. Department of Education Institute of Education Sciences (**IES**) / What Works Clearinghouse (**WWC**) Practice Guides:

1. **Routine A — Teacher-Led + Independent Reading & Academic Literacy Practice (`AlloFlow Packets`):** Short (8–10 minute) offline practice packets following live teacher modeling across K–3 foundational reading (phonemic awareness, decoding, Heart Words, word chaining, decodable texts) and Grades 4–12 intervention (multisyllabic morphology, context-clue comprehension, vocabulary cognates, sentence combining, and fluency read-aloud), paired with optional local/district progress monitoring (`packets-district-console.html`).
2. **Routine B — Concrete-Representational-Abstract (CRA) Math Practice (`Packets Math Pathway & Intervention Studio`):** Explicit worked examples, interactive visual representations (number lines, area models, fraction strips, balance scales), schema-based word problems, and short Cover-Copy-Compare / Incremental Rehearsal fact retrieval following live Direct Instruction.
3. **Routine C — Accessible UDL Material Authoring & Inclusive Keyboarding (`AlloFlow Authoring Studio` & `Typing Practice`):** Structured educator workflow for generating WCAG-conscious differentiated passages, vocabulary scaffolds, and accessible exports (aligned to the UMaine Stage 1 Educator Crossover protocol) alongside zero-distraction, accommodation-first keyboarding (`Left/Right Hand Only`, high-contrast, dyslexia/TTS/IME modes).

---

## 2. Formal ESSA Tier IV Logic Model

```mermaid
flowchart LR
    subgraph IN["1. Inputs & Resources"]
        I1["Zero-Cost AGPL-3.0 Software<br/>(Offline Packets + District Hub)"]
        I2["Existing School Chromebooks<br/>& Google Workspace Domain"]
        I3["Live Teacher Direct Instruction<br/>(Printable I-Do/We-Do Scripts)"]
        I4["Multilingual & Access Supports<br/>(22 Home Langs, Kokoro TTS, UDL)"]
    end

    subgraph ACT["2. Core Instructional Activities"]
        A1["Routine A: K–12 Reading Practice<br/>(Phonics, Morphology, Vocab,<br/>Context Clues, Fluency)"]
        A2["Routine B: K–12 Math CRA Practice<br/>(Worked Examples, Number Lines,<br/>Word Schemas, CCC Fluency)"]
        A3["Routine C: UDL Prep & Access<br/>(Accessible Handouts, One-Hand/<br/>UDL Keyboarding, 5-Min DI Groups)"]
    end

    subgraph OUT["3. Measurable Outputs (Fidelity)"]
        O1["Active Practice Dosage<br/>(e.g., 30–45 min/wk or<br/>4x 10-min Class Sessions)"]
        O2["Teacher Script Modeling &<br/>5-Min DI Reteach Cycles Logged"]
        O3["Access Support Usage<br/>(TTS, L1 Directions, Motor Mode)"]
        O4["Zero PII Egress & 0 Critical<br/>AT Access Barriers Observed"]
    end

    subgraph SHORT["4. Short-Term Outcomes (4–12 Wks)"]
        S1["Higher Independent Task<br/>Initiation & Completion"]
        S2["Strategy Transfer to Unfamiliar<br/>Classroom Texts & Problems"]
        S3["Reduced Educator Prep Time &<br/>Faster Skill-Grouping Decisions"]
        S4["Equitable Participation Across<br/>Multilingual & IEP Learners"]
    end

    subgraph LONG["5. Intermediate / Long-Term Outcomes (1–2 Yrs)"]
        L1["Gains on External Validated<br/>Measures (mCLASS / NWEA MAP /<br/>Maine Through Year)"]
        L2["Increased Reading/Math Milestone<br/>Mastery & Keyboarding Fluency"]
        L3["Sustained District Fiscal Savings<br/>with ADA Title II Compliance"]
    end

    IN --> ACT --> OUT --> SHORT --> LONG
```

### Equity Guardrails & Contextual Moderators
- **Multilingual Asset Framing (PPS Lau Plan Alignment):** In districts such as Portland Public Schools (26+ languages at Portland High School), missed English items may reflect vocabulary exposure rather than a decoding or learning deficit. AlloFlow preserves primary-text challenge while offering 22-language offline directions, bilingual academic cognate bridges, and L1 phonological transfer alerts so language background alone never triggers misplacement into Tier 3 intervention.
- **Teacher Mediation Requirement:** Practice packets reinforce skills *after* an adult models them; they never substitute for live oral reading checks, Socratic classroom discourse, or human writing feedback.
- **Zero-Surveillance Psychological Safety:** Removing ad trackers, public leaderboards, speed-racing timers (via `untimedMode`), and central commercial profiles lowers cognitive and affective barriers for dysgraphic, anxious, and multilingual learners.

---

## 3. Research Base: IES / What Works Clearinghouse (WWC) Practice Guide Crosswalk

Every instructional mechanism in the Logic Model maps explicitly to published IES/WWC Practice Guides (mirroring the full honest audit in [packets-research.html](../../packets-research.html)). **Relation Labels:** *Reflects* = built directly around the WWC recommendation; *Resembles* = shares core practice elements while depending heavily on live teacher mediation; *Outside* = classroom engineering support not directly rated by a guide.

| AlloFlow Component / Routine | Relation | IES / WWC Practice Guide & Recommendation | WWC Evidence Rating *(of the practice)* | What the Live Teacher Must Supply |
| :--- | :---: | :--- | :---: | :--- |
| **Phonemic Awareness & Sound-Letter Mapping** (`packets-make.html`, `packets-sound-check.html`) | Reflects | *Foundational Skills to Support Reading for Understanding in K–3* (2016/2019, WWC PG #21), **Rec 2 & Rec 3** | **Strong** | Live articulation modeling, linking phonemes to graphemes, listening to oral decoding. |
| **Systematic Small-Group I-Do / We-Do / You-Do Scripts & 5-Min DI Grouping** (`packets-district-console.html`, 14 DI Teaching Studios) | Reflects | *Assisting Students Struggling with Reading: RtI in the Primary Grades* (2009, WWC PG #3), **Rec 3** | **Strong** | Delivering explicit modeling live with immediate, affirmative error correction. |
| **Multisyllabic Decoding & Morphology** (30 word sets / 360 audio-backed words; `packets-morphology.html`, `packets-morphology-teach.html`) | Reflects | *Providing Reading Interventions for Students in Grades 4–9* (2022, WWC PG #29), **Rec 1**; *Improving Adolescent Literacy* (2008, WWC PG #8), **Rec 1** | **Strong** | Live prefix/root/suffix modeling, checking oral pronunciation, transfer to classroom texts. |
| **Purposeful Fluency Read-Along & Cold-to-Warm Tracking** (`packets-read-along.html`) | Resembles | *Providing Reading Interventions for Grades 4–9* (2022, WWC PG #29), **Rec 2** | **Strong** | Listening to repeated oral reading and giving specific prosody/phrasing feedback. |
| **Guided Reading Comprehension, Context Clues & Graphic Organizers** (78 Grades 2–12 passages; `packets-comprehension.html`) | Resembles | *Providing Reading Interventions for Grades 4–9* (2022, WWC PG #29), **Rec 3**; *Improving Adolescent Literacy* (2008, WWC PG #8), **Rec 2** | **Strong** | Modeling comprehension strategies live, facilitating text discussion, coaching extended writing. |
| **Intensive Academic Vocabulary & Bilingual Cognate Detective** (100 EN/ES/FR/PT cognate families; `packets-vocab.html`) | Resembles | *Teaching Academic Content and Literacy to English Learners (K–8)* (2014, WWC PG #19), **Rec 1**; *Adolescent Literacy* (2008), **Rec 1** | **Strong** | Teaching target words intensively across multiple days through oral discussion and writing. |
| **Systematic Math Intervention, Visual Representations, Number Lines & Word-Problem Schemas** (`packets-math-studio.html`, `packets-manipulatives.html`, 8 Math DI Studios) | Reflects | *Assisting Students Struggling with Mathematics: Intervention in the Elementary Grades (K–6)* (2021, WWC PG #26), **Rec 1, 2, 3, 4 & 5**; *RtI Math* (2009, WWC PG #2), **Rec 3, 4 & 5** | **Strong** | Connecting visual/concrete representations to symbolic notation and probing student explanations. |
| **Timed & Untimed Math Fact Retrieval (Cover-Copy-Compare / Incremental Rehearsal)** (`packets-math-practice.html`) | Reflects | *Assisting Students Struggling with Mathematics (K–6)* (2021, WWC PG #26), **Rec 6** | **Strong** | Selecting appropriate fact sets and checking strategy accuracy, not speed alone. |
| **Student Data Transparency & Goal Setting** (`packets-my-progress.html`, `packets-district-console.html`) | Resembles | *Using Student Achievement Data to Support Instructional Decision Making* (2009, WWC PG #12), **Rec 1 & Rec 2** | **Minimal** | Interpreting informal classroom practice data alongside established district assessments. |
| **UDL / Assistive Keyboarding & Document Accessibility** (`stem_tool_typingpractice.js`, `doc_pipeline_module.js`) | Outside *(UDL / IDEA / WCAG Framework)* | CAST Universal Design for Learning Guidelines (v3.0, 2024); DOJ ADA Title II (`28 CFR Part 35, Subpart H`) | *Framework / Statutory* | Selecting individual IEP accommodations (e.g., one-handed layout, untimed mode, AT verification). |

---

## 4. Active Evaluation Plan (Required for ESSA Tier IV & Roadmap to ESSA Tier III)

To satisfy the second statutory prong of ESSA Tier IV (*"ongoing efforts to examine the effects of such practice"*) and build rigorously toward **ESSA Tier III ("Promising Evidence" — well-designed correlational study with statistical controls for selection bias)**, AlloFlow proposes a **three-phase Maine evaluation pipeline** anchored in existing repository protocols:

| Phase & Target ESSA Level | Anchor Protocol & Setting | Design & Sample | Primary Measures | Timeline & Est. Academic Budget |
| :--- | :--- | :--- | :--- | :--- |
| **Phase 1A: Classroom Feasibility Trial** *(Satisfies ESSA Tier IV "Active Evaluation")* | [portland-high-school-rti-pilot.html](../portland-high-school-rti-pilot.html) — 1 intact Grade 9 English class at Portland High School (or 1–2 Maine middle/high sections) | 4-week classroom feasibility study (10 min/week end-of-lesson context-clue practice + optional WINN block comparison vs. usual independent task). | Task initiation/completion rate without extra adult prompts; clue transfer in ordinary coursework; teacher prep/review minutes; student & multilingual educator feedback; access-barrier log. **Zero student PII sent to developers.** | **Spring 2027 or Fall 2027** (4 weeks); ~150 total school staff planning minutes; \$0 software cost. |
| **Phase 1B: Educator UDL Authoring Crossover Study** *(Satisfies ESSA Tier IV for Teacher Tools)* | [docs/umaine_collaboration/02_PILOT_PROTOCOL.md](../umaine_collaboration/02_PILOT_PROTOCOL.md) — UMaine College of Education (Dr. Sarah K. Howorth / UMaine PI, subject to interest & IRB) | Within-participant counterbalanced crossover (`N = 15–30` practicing/preservice educators comparing usual material prep vs. frozen AlloFlow UDL workflow on matched texts; zero student records). | Active prep time; blinded expert rubric scores for accessibility & instructional quality; critical error count; human revision burden; System Usability Scale (SUS). | **Spring–Fall 2027** (8–12 weeks); grant-fundable via UMaine/IES seed funding. |
| **Phase 2: Multi-Classroom Correlational Study with Baseline Controls** *(Targets **ESSA Tier III — Promising Evidence**)* | 2–4 Maine schools (e.g., PPS + 1–2 partner Maine SAUs via **USM Cutler Institute / MEPRI**) | Pre-post correlational study (`N >= 150–300` students across intervention & business-as-usual comparison classrooms) controlling statistically for prior achievement (Fall baseline), grade, ELL/multilingual status, IEP status, and FRL/school fixed effects (OLS / HLM regression). | **Independent external outcome measures** (never AlloFlow-authored checks alone): Fall→Spring **NWEA MAP Growth**, **mCLASS DIBELS 8th** (K–5), or **Maine Through Year Assessment** reading/math scale scores, plus dosage/fidelity logs from District Progress Hub. | **SY 2027–2028** (Full Academic Year); \$15K–\$45K via MEPRI / MaineCF / IES Exploration grant. |
| **Phase 3: Matched Quasi-Experimental Study (QED)** *(Targets **ESSA Tier II — Moderate Evidence**)* | Multi-district Maine consortium (`N >= 350` students, >= 2 sites) | Propensity-score-matched (PSM) classroom/school QED meeting WWC v5.0 Baseline Equivalence (`|g| <= 0.25 SD` with statistical adjustment) and low-attrition standards. | External standardized reading/math growth + subgroup equity disaggregation (Multilingual Learners, Students with Disabilities). | **SY 2028–2029**; IES Education Research Grant / NSF / EIR Early-Phase grant. |

---

## 5. Investigator Independence, Ethics & Conflict-of-Interest Charter

Credible K–12 evidence requires strict separation between software creation and outcome evaluation (aligned with [docs/umaine_collaboration/02_PILOT_PROTOCOL.md](../umaine_collaboration/02_PILOT_PROTOCOL.md) Section 9):

1. **Creator Conflict Disclosure:** Aaron Pomeranz, Psy.D. is the creator of AlloFlow and has an inherent intellectual/professional interest in the platform. All research briefs, IRB applications, and district reports must disclose this relationship explicitly.
2. **Independent Principal Investigator (PI) Control:** An independent university PI (USM Cutler Institute / MEPRI / UMaine) or district research lead controls study design, participant recruitment, data analysis, exclusion rules, and publication decisions.
3. **No Publication Veto:** Findings—whether positive, null, or unfavorable—will be reported transparently so districts can revise, narrow, or discontinue adoption based on real evidence.
4. **Blinded / External Outcomes:** For ESSA Tier III+, primary student outcome measures must be **external, standardized district assessments** (e.g., NWEA MAP, mCLASS, Maine Through Year), never AlloFlow's internal practice scores alone.
5. **IRB, FERPA & PPRA Protection:** No student-level study data will be collected prior to formal IRB review/determination, LEA research approval, family notice/consent (with non-penalized opt-out alternatives), and data-minimization verification.

---

## 6. Next-Step Co-Design Checklist (For Faculty & District Curriculum Reviewers)

- `[ ]` **30-Minute Faculty Review:** Share this brief with USM Cutler Institute / MEPRI and/or UMaine faculty to refine Logic Model constructs and confirm whether Phase 1A (PHS) and Phase 1B (UMaine) can be co-signed as an active ESSA Tier IV evaluation brief.
- `[ ]` **Pin Release Build:** Freeze a versioned, checksummed pilot release (`--offline-only` or Google Workspace Mode B) prior to classroom launch.
- `[ ]` **District Research & Privacy Approval:** Pair this brief with [01_MAINE_SDPC_MSPA_ZERO_PII_ADDENDUM_DRAFT.md](01_MAINE_SDPC_MSPA_ZERO_PII_ADDENDUM_DRAFT.md) and [02_K12_HECVAT_LITE_AND_ZERO_EGRESS_ATTESTATION.md](02_K12_HECVAT_LITE_AND_ZERO_EGRESS_ATTESTATION.md) for PPS Data & Technology / Curriculum sign-off.
- `[ ]` **Title I / IV-A Filing Summary:** Once a faculty reviewer signs off on the Logic Model + active evaluation plan, attach the signed 2-page summary to district Title I / Title IV-A budget documentation to document ESSA Tier IV compliance.

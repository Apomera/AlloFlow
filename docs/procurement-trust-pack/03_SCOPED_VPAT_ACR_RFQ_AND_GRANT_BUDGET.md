# Request for Quote (RFQ) & Grant Budget: Scoped Third-Party WCAG 2.2 AA / VPAT 2.5Rev Accessibility Conformance Report (ACR)

**Issue Date:** `[INSERT DATE — Target: January 2027]`  
**Target Completion:** Before **April 26, 2027** (DOJ ADA Title II Web & Mobile Accessibility Rule compliance date for large public entities, `28 CFR Part 35, Subpart H`)  
**Requesting Project:** AlloFlow Open-Source UDL & Accessibility Platform (GNU AGPL-3.0) — Maine K–12 & Portland Public Schools Pilot Readiness  
**Primary Contact:** `[INSERT NAME, EMAIL, PHONE]`

---

## 1. Background & Audit Objective

AlloFlow is a free, open-source educational accessibility and instructional platform (240+ modules). While the project maintains extensive internal automated accessibility testing (`axe-core`, IBM Equal Access, Playwright keyboard/reflow/theme/Forced-Colors gates documented in [VPAT-2.5-WCAG-AlloFlow.md](../../VPAT-2.5-WCAG-AlloFlow.md)), **automated checks are pre-audit screening only and do not constitute an independent Accessibility Conformance Report (ACR) or legal compliance certification.**

To give Maine school districts—including Portland Public Schools (PPS)—procurement-grade, independent assistive-technology verification ahead of the **April 26, 2027** DOJ ADA Title II deadline (`28 CFR § 35.200(b)(1)`), we are requesting fixed-fee quotes for a **tightly scoped third-party audit and signed ITI VPAT® Version 2.5Rev (WCAG 2.2 Level A & AA) ACR** covering **8 high-priority K–12 instructional modules**.

> [!TIP]
> **Why Scope to 8 Modules?** Auditing all 246 modules in one pass would cost \$60,000–\$100,000+ and delay district procurement. Scoping Wave 1 strictly to the **8 PPS-priority classroom & remediation workflows** keeps the independent audit fast (**4–8 weeks**) and affordable (**est. \$5,000–\$18,000**, grant-fundable via Maine foundations), while covering over 80% of district replacement value.

---

## 2. Exact In-Scope Evaluation Surfaces (Wave 1 — 8 Priority Modules)

The evaluator will audit a pinned, reproducible release build across the following **8 representative user journeys** (each evaluated in Light, Dark, High Contrast, and 200%/400% zoom/reflow):

| # | Module / Workflow | Representative File / Entrypoint | Core User Tasks to Audit | Key Accessibility / IDEA Focus |
| :-: | :--- | :--- | :--- | :--- |
| **1** | **Accessible Typing Practice** | `stem_lab/stem_tool_typingpractice.js` (`alloflow-cdn.pages.dev/typing-practice`) | Launch placement check; toggle **Left Hand Only** / **Right Hand Only** & dyslexia/high-contrast modes; complete a 1-minute drill; read live status/feedback; export CSV progress report. | Motor accommodations, focus management, ARIA live announcements without interrupting keystrokes, reduced motion, no color-only cues. |
| **2** | **Guided Reading Pathway (Core + PowerUp)** | `packets-pathway.html` + exported offline student `.html` packet | Open student packet; toggle syllable breaks, read-aloud audio (Kokoro), & home-language directions (including Arabic RTL sample); complete 5 items; save CSV/JSON results. | Screen-reader reading order, RTL bidirectional reflow, non-visual audio controls, keyboard-only item completion, offline CSP integrity. |
| **3** | **Guided Math Pathway & Secondary Math** | `packets-math-pathway.html`, `packets-math-secondary.html` | Use visual math manipulative (number line / balance scale / area model) with keyboard only; enter numeric/equation response; read step feedback; review milestone map. | Keyboard alternatives to drag-and-drop (WCAG 2.5.7), math speech/semantics, target size (2.5.8), contrast across themes. |
| **4** | **Offline Quiz & Paper Exit Ticket** | `packets-quiz-export.html` + generated student quiz `.html` | Teacher generates 5-question quiz; student completes MCQ + constructed response via keyboard/SR; verifies print/PDF output legibility. | Form labels, error identification (3.3.1/3.3.3), focus-not-obscured (2.4.11), print stylesheet clarity. |
| **5** | **Focus & Calm-Down Tools (SEL)** | `packets-sel.html` + 2 representative tools in `sel_hub/` | Student opens breathing/regulation tool; toggles reduced motion; completes check-in without saving PII; navigates tabs via keyboard/SR. | `prefers-reduced-motion` pause/stop (2.2.2), calm non-flashing visuals, clear landmark structure. |
| **6** | **Browser Video Studio (Captions & Editor)** | `video_studio/video_studio.html` | Record or import short clip; edit auto-caption WebVTT track; preview captioned playback; export video + `.vtt` file. | Media accessibility (1.2.2 captions), keyboard timeline scrubbing, Forced Colors visibility. |
| **7** | **Document / PDF Accessibility Remediation Output** | `doc_pipeline_module.js` / exported HTML Student Copy & remediated PDF/UA-2 sample (2 sample PPS-style documents: 1 narrative flyer + 1 tabular schedule) | Audit **output artifacts** (exported HTML Student Copy + remediated PDF/UA-2 sample) with screen reader & PAC / veraPDF spot check. | Document tag tree, table header associations (`<TH>` scope), reading order, alt text, reflow at 320px. |
| **8** | **District Progress Console (Teacher View)** | `packets-district-console.html` | Load built-in Sample School Demo (offline); navigate class table, open Student Deep-Dive modal, inspect DI skill group, export RTI CSV. | Data-table keyboard scrolling & header semantics, modal focus trap & restore, status live regions. |

### Explicitly Out of Scope for Wave 1 (Preserves Fixed-Fee Affordability)
- Remaining ~238 STEM Lab, SEL Hub, 3D WebGL (`memory-palace-gl`, `geometry-world-gl`), and Test Prep packs (scheduled for Wave 2 once Wave 1 templates/patterns are validated).
- Third-party hosted Google Workspace / Gemini Canvas platform chrome outside AlloFlow's own DOM.

---

## 3. Required Testing Methodology & Assistive Technology Matrix

To satisfy DOJ ADA Title II procurement expectations and ITI VPAT 2.5Rev guidelines, **purely automated scans are unacceptable**. Quotes must include **manual human expert evaluation + live assistive-technology (AT) testing** covering:

| Test Dimension | Required Minimum Coverage |
| :--- | :--- |
| **Standards** | **WCAG 2.1 Level A & AA** (mandatory DOJ Title II baseline) **plus WCAG 2.2 Level A & AA** delta criteria (Focus Not Obscured 2.4.11, Dragging Movements 2.5.7, Target Size Minimum 2.5.8, Redundant Entry 3.3.7, Accessible Authentication 3.3.8). |
| **Screen Readers** | At least **3** real AT/browser combinations: **(1) NVDA + Chrome/Firefox (Windows)**, **(2) VoiceOver + Safari (macOS or iOS)**, and **(3) ChromeVox on ChromeOS** *(essential for Maine K–12 Chromebooks!)* or **JAWS + Edge/Chrome**. |
| **Keyboard & Motor Access** | Full keyboard-only traversal (no mouse), visible focus indicators, modal focus trapping/restoration, and **one-handed / switch-access usability check** on Module 1 (Typing Practice) and Module 2 (Guided Reading Packet). |
| **Low Vision & Cognitive Access** | Browser zoom to **200%** and **400% (`320px` CSS viewport reflow)**, WCAG 1.4.12 Text Spacing override, Dark Mode, High Contrast / Windows **Forced Colors (`forced-colors: active`)**, and `prefers-reduced-motion: reduce`. |
| **Multilingual / RTL Spot Check** | Arabic (`dir="rtl"`) layout & screen-reader language-attribute check (`lang="ar"`) on Module 2 (Reading Packet) to support PPS's multilingual community. |

---

## 4. Required Deliverables & Timeline

| Deliverable | Description | Target Week |
| :--- | :--- | :---: |
| **D1. Kickoff & Pinned Build Lock** | Agree on exact pinned build URL/ZIP, test credentials (none needed — sample demos provided), and defect severity rubric. | Week 1 |
| **D2. Draft Findings & Defect Log** | Machine-readable CSV/JSON + narrative issue log listing every WCAG failure by module, SC, severity (`Critical/Serious/Moderate/Minor`), AT reproduction steps, and concrete remediation guidance. | Weeks 3–4 |
| **D3. Remediation Sprint (AlloFlow Team)** | AlloFlow engineering team fixes all Critical & Serious findings (and Moderate findings where feasible) and ships patched pinned build. | Weeks 5–6 |
| **D4. Verification Re-Test & Signed Final ACR** | Evaluator re-tests all remediated items and issues a **signed, public-publishable ITI VPAT® Version 2.5Rev (WCAG Edition) Accessibility Conformance Report (ACR)** naming exact build version, test date, AT matrix, and per-criterion determinations (`Supports` / `Partially Supports` / `Does Not Support` / `Not Applicable`). | Weeks 7–8 |

---

## 5. Pre-Audit Readiness Baseline (Reduces Evaluator Re-Work)

Prospective bidders should note that AlloFlow is **not** an un-audited legacy app; substantial engineering hygiene is already complete, which typically reduces audit remediation cycles:
- Internal automated Playwright sweeps (`axe-core` WCAG 2.2 A/AA + IBM Equal Access) currently report **0 automated violations** across STEM Lab (154 tools), SEL Hub (72 tools), Packets (196 planned states), and Exported Student Copies (80 theme states).
- Fluid `rem` typography, Windows Forced-Colors rules, `prefers-reduced-motion` gating, and logical RTL CSS have already been implemented across target views.
- Full working evidence notes and known historical edge cases are transparently published in [VPAT-2.5-WCAG-AlloFlow.md](../../VPAT-2.5-WCAG-AlloFlow.md).

---

## 6. Recommended Evaluator Shortlist & Grant Budget Estimate

### Candidate Evaluators (Request 2–3 Written Quotes)
1. **Maine-Local / Mission-Aligned Partners (Strongest Fit for MaineCF / Sam L. Cohen Grants):**
   - **MaineCITE** (Maine's State Assistive Technology Program, University of Maine System — Augusta/Orono) — *deep K–12 Chromebook, switch, and Maine school AT expertise.*
   - **The Iris Network** (Portland, Maine) — *local Portland low-vision/blindness rehabilitation experts; ideal for live screen-reader & magnification testing with disabled users.*
2. **Nationally Recognized K–12 / Higher-Ed Accessibility Auditors:**
   - **WebAIM** (Utah State University) — *widely trusted by K–12/higher-ed procurement officers; transparent nonprofit pricing.*
   - **Fable** (MakeItFable.com) — *testing directly by assistive-technology users with disabilities (see existing `WCAG_FABLE_HANDOFF.md` in repo).*
   - **Deque Systems / TPGi / Level Access** — *gold-standard commercial VPAT 2.5Rev ACR issuers recognized by every school district legal counsel.*

### Illustrative Grant Budget Table (MaineCF / Sam L. Cohen / FPPS / NIDILRR)

| Budget Line Item | Conservative Estimate (Nonprofit / Maine Partner) | Full Commercial Firm Estimate | Notes / Allowable Grant Justification |
| :--- | :---: | :---: | :--- |
| **Third-Party WCAG 2.2 AA Audit & Signed VPAT 2.5Rev ACR (8 Modules)** | \$5,500 | \$14,000 | Manual expert testing across NVDA, VoiceOver, ChromeVox, keyboard, zoom, Forced Colors. |
| **Disabled AT-User Usability Testing Stipends (4–6 testers, incl. blind, low-vision, motor/one-hand)** | \$1,200 | \$2,500 | Direct compensation (\$150–\$250/session) via The Iris Network / Fable / MaineCITE community testers. |
| **Post-Remediation Re-Test & Final ACR Re-Issuance** | \$800 | \$1,500 | Confirms closure of Critical/Serious findings before public publication to Maine SAUs. |
| **Total Wave 1 Independent Accessibility Certification Budget** | **\$7,500** | **\$18,000** | **One-time public-good investment benefiting all 190+ Maine SAUs at \$0/student license cost.** |

---

## 7. Proposal Submission Checklist (For Bidders)

Please include in your response (1–3 pages):
1. Confirmation of familiarity with **ITI VPAT® 2.5Rev (WCAG 2.2 AA)** and **DOJ ADA Title II (`28 CFR Part 35, Subpart H`)**.
2. Exact AT/browser/OS test matrix (explicitly confirming ChromeVox/Chromebook or equivalent K–12 coverage).
3. Fixed-fee pricing broken down by: **(a)** Initial 8-module audit + defect log, **(b)** One re-test pass, and **(c)** Final signed public ACR.
4. Estimated turnaround timeline (weeks from kickoff to final signed ACR) and 1 redacted sample ACR from a prior K–12 or public-sector engagement.

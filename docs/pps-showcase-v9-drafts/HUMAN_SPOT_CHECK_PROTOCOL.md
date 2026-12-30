# PPS Showcase — Level 1 Human Spot-Check Protocol (4–12 Hours)

*Purpose: Turn automated pre-screens (`veraPDF`, `axe-core`, IBM Equal Access, fidelity checks) into **real human-verified sample data** before pitching or publishing. Complete **after** `audit_pps_v9_gate.cjs` reports `0` P0 blockers. Zero student data; all results remain sample QA logs, not legal certification.*

---

## 1. Assistive Technology (AT) Hero-Doc Spot Check (1 Screen-Reader User · ~3–5 hrs)

**Tester setup:** Record OS, browser, AT name + version (e.g., `Windows 11 · Chrome · NVDA 2025.x + MathCAT`, `JAWS`, or `macOS/iOS · Safari · VoiceOver`).

### Hero Sample Set (matches `BEFORE_AFTER_DEMO.html` + `STEM_MATH_DEMO.html`)

| # | Document | Format(s) to Test | What Must Work in Screen Reader | Status (`Pass / Issue / Fail`) | Notes / Error Count |
| :-: | :--- | :--- | :--- | :---: | :--- |
| 1 | `112_pps_calendar_2026_2027_2page` *(2026–27 District Calendar)* | HTML + PDF/UA-2 + 1 RTL (`ar`) | Dates & month/table headers announce correctly (`col`/`row` scope); reading order logical; language switcher usable by keyboard; RTL Arabic announces `dir="rtl"` without English UI chrome leaking. | `[ ]` | |
| 2 | `314_26_27_dhs_bell_schedule_415d92` *(2026–27 DHS Bell Schedule)* | HTML + PDF/UA-2 | No spaced/garbled characters; Mon/Tue/Thu/Fri vs. Wednesday Early Release announced as **2 separate tables**; lunch-time verification note reads naturally. | `[ ]` | |
| 3 | `251_fb77ddf2_03c2_4ff8_a39d_6a986e7a1bfb` *(CBHS 2026–27 Transfer Form)* | HTML + PDF/UA-2 (24 widgets) | Every input/checkbox/radio has a unique spoken label; tab order follows visual reading order; keyboard-only submit/reset works without focus trap; error messages announced via live region/alert if present. | `[ ]` | |
| 4 | `714_fy_2026_budget_book_14d733` *(FY2026 Budget Book, 124 pp)* | HTML + PDF/UA-2 (54 tables, 25 imgs) | Heading hierarchy (`H1→H2→H3`) navigable; spot-check 3 dense budget tables (`th` column/row headers read with dollar cells); spot-check 5 chart/figure alt texts for substance (not `"chart"` or `"image"`). | `[ ]` | |
| 5 | `STEM_MATH_DEMO.html` *(Synthetic MathML Demo)* | HTML + PDF/UA-2 | Verify all 5 `<math>` expressions navigate structurally (e.g., NVDA + MathCAT or VoiceOver math mode) rather than flattening to one static string; `F_net = ma` reads clearly; synthetic demo notice appears first. | `[ ]` | |
| 6 | `REQUEST_ACCESSIBLE_COPY.html` *(On-Demand § 35.160 Form)* | HTML only | Leave email **and** phone blank → submit → verify `role="alert"` error summary receives/announces focus; enter **phone only** (no email) → verify form accepts it; check Copy/Print fallback works with keyboard. | `[ ]` | |

**Overall AT Scoring:**
- **Severe blocker (must fix before showcase):** Wrong/missing reading order, unlabeled form field, garbled text, broken table header association, keyboard trap.
- **Moderate issue (fix or document honestly):** Awkward wording in draft alt text, redundant announcement, missing row header on minor sub-table.
- **Minor polish:** Verbose punctuation, stylistic spacing.

---

## 2. Bilingual / Native-Speaker Wave 1 Spot Check (1–2 Reviewers · ~2–4 hrs)

Select **at least 2 languages** from the **25 Wave 1 active vital docs** (`WAVE1_VITAL_CORE_CANDIDATES.md`):
- **1 high-resource language** (e.g., Spanish `es`, French `fr`, Portuguese `pt`, or Arabic `ar` for RTL check).
- **1 low-resource priority language** (e.g., Somali `so`, Khmer `km`, Acholi `ach`, Lingala `ln`, Kinyarwanda `rw`, or Persian/Dari `fa`).

**Recommended 2-doc slice (~600–1,000 EN words total):**
- `112_pps_calendar_2026_2027_2page` (~620 EN words — dates, school terms, holidays, contact info)
- `319_ihbac_child_find` (~472 EN words — IDEA rights/notice) **or** `316_ebcd_emergency_closing_delays_and_dismissals_50a450` (~98 EN words — safety notice)

### Per-Document Error Log (use to report *measured* error rates, not guesses)

| Segment / Field | Error Type (`Critical Meaning` / `Date/Number` / `Terminology` / `Grammar/Tone` / `Untranslated` / `RTL/Layout`) | Source EN | AI Draft Text | Suggested Fix |
| :--- | :--- | :--- | :--- | :--- |
| | | | | |
| | | | | |
| | | | | |

**Metrics to Record (1 line per doc/language):**
- Reviewer initials/role (consent to anonymize in public decks): `___________`
- Language & doc slug: `___________`
- Total segments reviewed: `____` · Time taken: `____ min`
- Critical meaning errors: `____` · Date/number/phone errors: `____` · Grammar/tone edits: `____` · RTL/layout issues: `____`
- **Measured critical error rate** (`critical ÷ total segments`): `____ %`
- **Decision:** `[ ] Publish after edits` · `[ ] Needs full re-translation`

---

## 3. Honest Disclosure Language After Spot-Check

Once completed, you can replace generic estimates with **exact, defensible wording**:
> *"Spot-checked on [DATE] by [N] assistive-technology tester(s) ([AT/browser]) across 5 hero PPS documents + the request form, and by [N] native-language reviewer(s) across [X] Wave 1 segments ([LANGS]). Found [C] critical meaning error(s) and [M] minor/terminology edit(s) — demonstrating both where AI speeds up drafting and why structured human review remains mandatory before publication."*

*Never extrapolate a 2-doc spot-check into a district-wide accuracy guarantee or claim legal compliance.*

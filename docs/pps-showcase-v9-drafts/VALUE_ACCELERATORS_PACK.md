# PPS Accessibility Showcase — Value Accelerators Pack (Dec 20, 2026)

*Zero-collision companion pack (`docs/pps-showcase-v9-drafts/` only). Contains zero student data and zero unverified claims.*

---

## 1. Status Check: Hero Doc `714` Alt Text (`25/25` Now Replaced!)
Verified read-only on `AlloFlow-PPS-Evidence-Package-UPDATED-v9/remediated_documents/714_fy_2026_budget_book_14d733/03_ACCESSIBLE_WEB_VERSION.html`:
- All **`25/25`** placeholder `"Draft extracted visual..."` alt texts have already been replaced with real contextual descriptions (cover banner, interlocking-gears Priorities graphic, Vision/Mission, Board roster, section dividers, narrative intros, circular ship seals).
- **One quick polish tip:** **`15`** of the `25` images (`#3`, `#5`, `#13–#25`) are repeated footer/section **Portland Public Schools circular ship seals**, each repeating `"Portland Public Schools circular ship seal and wordmark"`. Consider keeping the full alt text on the cover/first occurrence and setting repeated decorative seals to `alt=""` (with clean `<figure>` handling) so screen-reader users don't hear the same logo description 15 times inside a 124-page budget book.

---

## 2. Convert-to-HTML Pilot (`258` Candidates Ranked → Start With `8`!)
See [CONVERT_TO_HTML_PILOT_SHORTLIST.csv](CONVERT_TO_HTML_PILOT_SHORTLIST.csv) for all **`258`** rows ranked from `v9/FINALSITE_UPLOAD_MANIFEST.csv`:
- **By tier:** `T1_ACTIVE_VITAL: 67`, `T2_ACTIVE_CORE: 161`, `ARCHIVE_EXEMPT_35_201: 23` *(do not convert)*, `EXTERNAL_THIRD_PARTY: 7`.
- **By gate:** `READY_FOR_HUMAN_QA: 35`, `REQUIRES_RE_EXTRACTION: 223`.
- **Immediate `PILOT_NOW_T1_READY` batch (`8` active T1 docs, no forms, already pass gate):**
  1. `415_iij_individualized_instruction_67aa7f` (`152w`, 12-lang) — *Policy IIJ*
  2. `319_ihbac_child_find` (`472w`, 12-lang) — *IHBAC Child Find*
  3. `362_ihbaa_special_ed_referral_and_use_of_gen_ed_inte` (`608w`, 12-lang) — *IHBAA Special Ed Referral*
  4. `77_pps_legal_notice_rfp_26087_bus_gps` (`154w`, EN)
  5. `192_business_meeting_workshop_tuesday_april_1_2025` (`330w`, EN)
  6. `317_ebca_comprehensive_emergency_management_plan_for` (`391w`, EN)
  7. `59_pps_board_policy_ebca` (`407w`, EN)
  8. `332_acab_harassment_and_sexual_harassment_of_sch_2` (`553w`, EN)

*Why start here:* Native HTML eliminates ongoing PDF tagging/re-testing, reads cleanly on phones & screen readers, and cuts human QA time per revision sharply.

---

## 3. PPS Wave 1 Multilingual Glossary Seed (`29` Verified Recurring Terms)
See [PPS_WAVE1_GLOSSARY_SEED.csv](PPS_WAVE1_GLOSSARY_SEED.csv) — extracted directly from the `25` Wave 1 English docs (zero invented low-resource AI translations!).
- **Do-Not-Translate rows pre-filled** (`portlandschools.org`, `Infinite Campus`, `LINQ Connect`, `Casco Bay High School`, `Deering High School`, `Portland High School`, `207-874-`).
- **Acronyms/legal terms flagged for consistent MMC lock-in** (`IEP`, `Child Find`, `FAPE`, `LRE`, `504`, `IDEA`, `FERPA`, `Restraint`, `Seclusion`, `Disciplinary Removal`, `Bullying`, `Early Release`, `No School`).
- Fill each approved language column **once** during Wave 1 human review → reuse across Wave 2 (`55+` docs) and every future flyer.

---

## 4. Ready-to-Send Outside Vendor Quote Request (Anchors Real Portland ROI)
Send the **3 public PPS PDFs below** (zero student data) to 2–3 commercial PDF remediation / translation vendors to replace generic range estimates with **real market quotes**:

```text
Subject: Quote Request — Sample ADA Title II / Title VI Document Remediation (3 Public PDFs)

Hello [Vendor Name],

We are benchmarking turnaround times and pricing for public school document remediation
ahead of the April 26, 2027 ADA Title II deadline (WCAG 2.1 AA / PDF/UA-2). Could you
provide itemized pricing and estimated turnaround for these 3 public Portland Public Schools PDFs?

1. Fillable Form (24 interactive widgets):
   CBHS 2026–27 Transfer Form (Doc #251) — PDF/UA + accessible fillable fields + tab order
2. Complex Multi-Table Report (124 pp, 54 tables, 25 visuals):
   FY2026 Budget Book (Doc #714) — PDF/UA-2 + table headers + alt text
3. Short Vital Family Notice (2 pp, ~620 words) + Optional Translation Pricing:
   2026–27 District Calendar (Doc #112) — English remediation, plus per-word human
   translation + accessible DTP layout quote across: es, fr, pt, ar (RTL), so, km, vi, ach, ln, rw, fa.

Please note separately: (a) per-page / per-widget pricing, (b) whether human AT testing
(NVDA/JAWS/VoiceOver) is included, and (c) current booking lead time before April 2027.

Thank you,
[Name / Contact]
```

### Specialty-Work Footnote (Stop Burying Complex Work at `$2.85/page`!)
Across the portfolio, floor-weighted `$2.85/page` estimates **exclude specialty markups** typically billed separately by commercial vendors:
- **Interactive AcroForms:** `1,300+` widgets (`1,013` in PPS, `118` in USM, `228` in Maine DOE, `23` in FPPS) — typically priced per widget, not flat per page.
- **STEM MathML `/AF` & Nemeth Braille:** `1,242` MathML `/AF` in USM + `189` `<math>` tags in Roux (`0` raw LaTeX leaking outside `<math>`).
- **RTL & Low-Resource Vital Docs:** `ar`, `fa` (RTL) + `so`, `km`, `ach`, `ln`, `rw` (community-review priority languages) + DTP layout.

---

## 5. "Day-2 Tuesday Morning" Ongoing Workflow (30-Second Answer to Sustainability)
When a principal or department emails a **new PDF flyer** next Tuesday:
1. **Drop in / Intake (2 min):** Place PDF into the local AlloFlow pipeline (zero student data leaves district hardware) → outputs semantic HTML5 draft + PDF/UA-2 + automated `veraPDF`/`axe-core`/Equal Access pre-screen. *(If 1–2 pages text-only: publish straight as native HTML instead of PDF!)*
2. **Human Spot-Check / MMC Review (10–30 min depending on tier):** Use `REVIEWER_CHECKLIST_AND_RUBRIC.html`; for vital multilingual docs, apply `PPS_WAVE1_GLOSSARY_SEED.csv` and edit directly in the browser bilingual editor.
3. **Fail-Closed Publish & Update (1 min):** Run `finalize_mmc_batch.cjs` (live-tested with Chromium + `veraPDF` — holds tampered numbers/errors, logs sign-off, replaces stale audio) → post to Finalsite (URL matched via `match_finalsite_csv.cjs`).

*Result:* New docs stay compliant **after** April 26, 2027 without restarting a massive backlog — supporting the **`~$8K–$25K/yr`** ongoing Day-2 savings estimate.

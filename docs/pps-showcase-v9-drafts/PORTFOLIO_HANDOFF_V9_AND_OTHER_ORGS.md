# Unified Handoff — PPS v9 Completion + Portfolio Showcases (Dec 20, 2026)

*Prepared read-only while `desktop/mcp/` and `AlloFlow-PPS-Evidence-Package-UPDATED-v9` were actively being edited. Paste the code block below to the remediation agent once it finishes its current pass.*

---

```markdown
# Task: Close Remaining PPS v9 Blockers & Portfolio Showcase Gaps

Do NOT touch `main`. Keep all deliverables unsigned with zero student data and `noindex, nofollow` + `robots.txt` active.

## 1. PPS v9 (`AlloFlow-PPS-Evidence-Package-UPDATED-v9`) — Verified Down From 7 P0 / 11 P1 to 4 P0 / 4 P1
Already fixed in v9 (verified via `docs/pps-showcase-v9-drafts/audit_pps_v9_gate.cjs`):
- `00_START_HERE.html` count drift, `README.txt` (`313` drift), `01_EXECUTIVE_SUMMARY` dup `"2."` / audio pricing, `REQUEST_ACCESSIBLE_COPY.html` `reqEmail` bug, `missingOriginal: 0`, `missingEqualAccessReports: 0`, `rawUiChromeInBrf: 0`, `fppsOutOfScope: 0`, `mlGarbled: 4 → 2`, `matrixFidelityWarn: 114 → 36`.

Remaining PPS v9 items to close:
1. **Re-extract the `699` docs marked `REQUIRES_RE_EXTRACTION`** (currently `94` long docs >3,000w have 0 `<table>`, `119` have flattened `"Page N"` markers w/ 0 tables/imgs, `26` English docs have spaced/kerning garbling).
2. **Fix the last `2` garbled English sources inside `multilingual/`**:
   - `314_26_27_dhs_bell_schedule_415d92` (scrambled Block 3 before Block 1 + spaced digits)
   - `84_phs_blue_white_combo_calendar` (also sync stale `2024–25` title in `compare_catalog.json` if `01_ORIGINAL.pdf` is `2026–27`).
   Regenerate downstream HTML, PDF/UA-2, `.brf`, `.epub`, and MP3 audio (optional bonus) **after** wording sign-off.
3. **Resolve the `44` `failed` multilingual fidelity entries** across 7 docs and **36 remaining warnings**; archive/tag the `12` expired/prior-year docs inside `multilingual/` so Year 1 highlights the **25 Wave 1 active vital docs (18,680 EN words)** from `docs/pps-showcase-v9-drafts/WAVE1_VITAL_CORE_CANDIDATES.md`.
4. **Fix triage bug in `FINALSITE_UPLOAD_MANIFEST.csv` row 1:** `01_fy2021_approved_budget` is currently tagged `T1_ACTIVE_VITAL` instead of `ARCHIVE_EXEMPT_35_201`. Also separate the **8 duplicate Diligent Community `MatchedLiveURL` pairs** (`803/804`, `829/830`, `842/843`, `859/860`, `869/870`, `889/890`, `897/898`, `917/918` — Agenda vs. full Packet).
5. **Drop in / merge our verified v9 assets from `docs/pps-showcase-v9-drafts/`:**
   - `finalize_mmc_batch.cjs` (fixes 3-letter `ach` regex, fail-closed `fidelityFails > 0`, symmetric `data-allo-audio-bar` stripping, `escapeHtml()` logging, slug traversal guard, stale-audio notice — already passed 5/5 sandbox `--dry-run` tests; run **1 live Chromium + veraPDF publish test** on a scratch copy).
   - `04_FPPS_USM_ROUX_FUNDING_BRIEF.html` (verified **1 Letter page**, 0 axe violations) & `REVIEWER_CHECKLIST_AND_RUBRIC.html` (verified **2 Letter pages**, 0 axe violations).
   - `STEM_MATH_DEMO.html` (removes overriding `role="math"` wrappers, adds `F_net = ma`, adds synthetic demo disclaimer).
   - Swap the 3 expired featured buttons in `BEFORE_AFTER_DEMO.html` (currently #2 `949_pea_mou_2022_25`, #3 `06_sbhc_enrollment` 2022–23, #4 `01_fy2021_approved_budget`) and tone down `"verified WCAG 2.1 AA Web"` on line 60.
   - Update `02_PPS_Document_Inventory_and_Phasing_Estimate.html` (still has `"313"` and `"3–5 min/doc"` = `80–135 hrs`).
6. **Apply 2 upstream fixes in `desktop/mcp/multilingual_translation_kit.cjs`:**
   - Decode numeric HTML entities (`&#NNN;` / `&#xHEX;`) in `extractVisibleText()` and strip `data-allo-audio-bar` in `stripNonVisibleHtml()` (stops emoji codepoints like `&#128266;` / `&#10247;` from causing bogus `numeric-fidelity-loss`).
   - Extend `rtl-physical-css` check to flag `border-right|padding-right|margin-right` in addition to `*-left`.
7. **Pass `node docs/pps-showcase-v9-drafts/audit_pps_v9_gate.cjs <v9-dir>` with `0` P0 blockers.**

## 2. Other Portfolio Showcases (Verified Read-Only Gaps)
- **`AlloFlow-FPPS-Evidence-Package` (51 docs):** Fix `README.txt` (`"49 unique"` → `51`), re-extract `229_fpps_24_25_annual_report_final_version_compresse` (garbled kerning), review the 2 reports still saying `"Complete the AI semantic review..."`, and add the **3 moved FPPS multilingual docs** (`376`, `377`, `99`).
- **`AlloFlow-Iris-Network-Showcase` (24 docs):** `19/19` original PDFs contain images (**337 images in pp. 1–5**), yet sample `iris_01_client_brochure_2025.html` has **`has_img=False, has_table=False`**. Preserve figures/alt text + data tables; add `<meta name="robots" content="noindex, nofollow">` to `index.html`; sync `PARTNER_BRIEF` (`"6 / 6"` → `24`).
- **`AlloFlow-MECDHH-GBSD-Showcase` (70 docs):** `5/70` originals have images (40 in pp. 1–5) yet sample `mecdhh_01_annual_report_2026.html` has **`has_img=False, has_table=False`** and flagged kerning; add `noindex, nofollow` to `index.html`; sync `PARTNER_BRIEF` (`"8 / 8"` → `70`).
- **`review_kits/usm-*` (361 raw unique / 358 in `usm_portfolio_manifest.json`):** Reconcile `358` vs. `361` count; inspect the 11 regex-flagged docs — separate genuine math notation (like LaTeX variables) from real kerning defects (`cutler_web_01/02/03/04/18`, `usm_ops_22`, `usm_ops_163`, `mansouri_*`). Also add a `§ 35.201` archive/active tag to USM docs.
- **`review_kits/roux-stem-2026-12` (2 unique docs):** Our spaced-letter check on `babar_cross_section` and `rydberg_interferometry` matched **physics LaTeX/MathML equations** (`dN_μμ`, `Ω_n = Ω_c Σ...`), NOT necessarily garbled text — spot-check visually that equations render cleanly with proper MathML rather than raw LaTeX text leaking into prose!
- **`review_kits/smcc-2026-12`:** Generate missing `02_ACCESSIBLE_TAGGED_PDF_UA2.pdf` for `smcc_concurrent_enrollment_guide`.
- **`review_kits/federal-corpus-2026-12`:** `7/13` folders contain only `00_ORIGINAL_SOURCE.pdf` (`03`, `04`, `05`, `09`, `10`, `11`, `12` — Hebrew/Persian/Urdu UDHR, IRS 1040s, NCES); process them and update `showcase_summary.json` (`verifiedAfterCount` is currently `0`).
- **Deck sync (last, after v9 passes):** Update `AlloFlow-FPPS-PPS-Accessibility-Proposal.pptx` using `docs/pps-showcase-v9-drafts/PPTX_V9_SLIDE_REPLACEMENTS.md`.
```

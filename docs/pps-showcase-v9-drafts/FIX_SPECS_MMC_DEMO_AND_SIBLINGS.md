# Targeted Fix Specs: `finalize_mmc_batch.cjs`, Demo Pages & Sibling Packages

*All findings verified directly on disk (Dec 20, 2026, read-only) or in an isolated scratch sandbox. No Desktop packages were modified.*

---

## 1. `multilingual/finalize_mmc_batch.cjs` — 6 Verified Bugs to Fix

Sandbox dry-run tested against `112_pps_calendar_2026_2027_2page` (`ach`, `ar` altered `2026→2099`, and unmodified `km`):

| # | Line(s) | Verified Bug | Required Fix |
| :---: | :--- | :--- | :--- |
| **1** | **44 & 47** | **3-letter language codes (`ach` = Acholi) fail filename fallback regex** (`[a-z]{2}`). *Reproduced live:* `112_..._ach_BILINGUAL_REVIEWED.html` was `HELD: Could not detect document slug or language code`. | Change `{2}` → `{2,3}` in both filename regexes (and validate against `ALL_12_LANGS` codes). |
| **2** | **174–175 & 206–216** | **`fidelityFails > 0` never holds live publishing.** *Reproduced live:* `ar` altered `2026 → 2099` logged `Fidelity: failed (1 error(s)). Would render tagged_pdf_ua2_ar.pdf`. | Add a fail-closed gate before rendering/renaming: `if (fidelityFails > 0 && !ALLOW_WARN_OVERRIDE)` hold to `HELD` without overwriting `tagged_pdf_ua2_<lang>.pdf` or `accessible_<lang>.html`. |
| **3** | **173–174** | **Asymmetric chrome stripping triggers false positives on unmodified files.** *Confirmed root cause:* `data-allo-audio-bar` contains `&#128266;`/`&#10247;`/`&#128214;` + `1.2 MB`/`EPUB 3`, causing raw `km` to fail with `failCount: 2` (`8` bogus "missing numbers", `81%` script coverage). Symmetric stripping of both `enHtml` and `cleanHtml` (incl. `data-allo-audio-bar`) flipped unmodified `km` to **`passed`, `failCount: 0`, `warnCount: 0`, `missingNumberCount: 0`, `94%` script coverage**. | Strip interactive + audio chrome symmetrically from **both** `enHtml` and `cleanHtml` before calling `kit.checkTranslationAccuracy(cleanEnHtml, cleanHtml, meta.lang)`. *(Implemented in `docs/pps-showcase-v9-drafts/finalize_mmc_batch.cjs`.)* |
| **4** | **85–93** | **Unescaped HTML interpolation in `writeLogHtml`** (`e.file`, `e.slug`, `e.lang`, `e.reviewer`, `e.detail`). A crafted filename/reviewer name injects HTML into `BATCH_FINALIZATION_LOG.html`. | Run every field through an `escapeHtml()` helper before inserting into table cells. |
| **5** | **165 & 32** | **No path-traversal guard on `meta.slug`** before `path.join(ML_ROOT, meta.slug)`, plus hardcoded `C:\Users\cabba\...` MCP path. | Require `/^[a-z0-9][a-z0-9_-]*$/i.test(meta.slug)` and verify `path.resolve(docDir)` stays inside `path.resolve(ML_ROOT)`. Document `--alloflow-dir` for PPS machines. |
| **6** | **64–73 & 220–231** | **Stale audio bar stays attached after text edits.** `stripInteractiveChrome` leaves `data-allo-audio-bar="1"` intact, so edited translations keep pointing to the pre-edit MP3. | Replace the audio bar with a notice (`Audio regeneration pending after human wording edit`) or regenerate audio from the approved text. |

*(Re-run the 3-file sandbox test — clean `ach`, clean `km`, and altered `ar` `2026→2099` — and confirm: `ach` parses, `km` passes with `0` fidelity errors, and altered `ar` is `HELD`!)*

---

## 2. `BEFORE_AFTER_DEMO.html` — Swap Expired Featured Buttons & Soften Overclaim

- **Verified v8 issue:** 3 of the 4 featured demo buttons are **expired / prior-year docs**:
  - Button #2 (`949_pea_mou_re_hiring_grid_2022_25_181810`) — 2022–25 expired MOU.
  - Button #3 (`06_sbhc_enrollment`) — 2022–23 expired packet.
  - Button #4 (`01_fy2021_approved_budget`) — FY2021 expired budget.
- **Recommended v9 featured buttons (all active 2026–27):**
  1. `112_pps_calendar_2026_2027_2page` — Active 2026–27 District Calendar (12-lang + tables).
  2. Active 2026–27 rebuilt **table-heavy** document (e.g., rebuilt `714_fy_2026_budget_book_14d733` or active FY27 budget / nutrition sheet — **verify real `/Table` tags first!**).
  3. An active **interactive AcroForm** (e.g., `251_fb77ddf2_03c2_4ff8_a39d_6a986e7a1bfb` CBHS 2026–27 Transfer Form — 24 widgets, or active enrollment form).
  4. An active **Wave 1 multilingual vital notice** or **rebuilt `314_26_27_dhs_bell_schedule_415d92`** (showing clean reading order + table + Arabic RTL!).
- **Line 60 wording fix:** Replace `"verified WCAG 2.1 AA Web"` → `"automated-checked HTML draft (human review required)"`.

---

## 3. `STEM_MATH_DEMO.html` — Accessibility & Accuracy Polish

- **Lines 48, 63, 76, 87:** `<div class="math-box" role="math" aria-label="...">` wraps native `<math alttext="...">`. Test with **NVDA + MathCAT** and **VoiceOver**; removing `role="math"` / `aria-label` on the outer `<div>` usually lets assistive tech expose full structural MathML navigation instead of flattening the expression to one static string.
- **Line 75 heading mismatch:** Heading reads `"3. High School Physics — Kinematics & Newton's Second Law"` while only kinematics (`Δx = v₀t + ½at²`) is shown. Either add `F = ma` or trim the heading to `"Kinematics"`.
- **Add clear synthetic label:** Banner note stating *"Capability Demo — Synthetic sample equations (not an active PPS classroom file)."*

---

## 4. Two Upstream Fixes for `desktop/mcp/multilingual_translation_kit.cjs` *(Not Edited Directly — Active Writer in `git status`)*

1. **`extractVisibleText()` does not decode numeric HTML entities (`&#NNN;` / `&#xHEX;`):** Only `&nbsp;|&amp;|&lt;|&gt;|&quot;|&#39;` are decoded, so characters like `&#128266;` (speaker emoji) or `&#10247;` (Braille icon) leak raw codepoint digits (`128266`, `10247`) into numeric-fidelity comparison and trigger bogus `numeric-fidelity-loss` failures. Decode `&#(\d+);` and `&#x([0-9a-f]+);` via `String.fromCodePoint(...)` (with range check `cp <= 0x10FFFF`) and strip `data-allo-audio-bar` inside `stripNonVisibleHtml`.
2. **`rtl-physical-css` check only inspects `*-left` rules:** Add `border-right|padding-right|margin-right` (and check inline `style=""` attributes too if desired) so physical right-side properties in RTL styles are flagged alongside `*-left`.

## 5. Drop-In Replacement Files Added in `docs/pps-showcase-v9-drafts/`
- `STEM_MATH_DEMO.html` — Ready-to-drop-in fixed copy (removes `role="math"` parent wrappers, adds `F_net = ma`, adds synthetic demo notice).
- `README_v9_template.txt` — Tokenized template (`[FROM V9 MANIFEST: ...]`) to eliminate hardcoded count drift (`313` / `49`).
- `finalize_mmc_batch.cjs` — Hardened replacement (5/5 adversarial sandbox `--dry-run` tests passed).

## 6. Sibling Package Audit Summary (Read-Only, Dec 20, 2026)

Both sibling packages are **dramatically cleaner** than PPS v8 (0 missing originals, 0 files >25 MiB, 0 missing Equal Access reports, 0 raw `.brf` chrome, `noindex` + `robots.txt Disallow: /` intact):

| Package | Docs | Words | With Tables | With Imgs | Forms | Issues Found |
| :--- | ---: | ---: | ---: | ---: | ---: | :--- |
| **`AlloFlow-FPPS-Evidence-Package`** | **51** | 112,988 | 31 (170 tables) | 21 (255 imgs) | 1 (23) | **(1)** `README.txt` says **"49 unique"** instead of **51**; **(2)** 1 garbled-kerning doc: `229_fpps_24_25_annual_report_final_version_compresse`; **(3)** 2 reports still say `"Complete the AI semantic review..."` (and spot-check 3 zero-table docs `224`, `398`, `89`); **(4)** move the **3 FPPS multilingual docs** (`376`, `377`, `99`) out of PPS `multilingual/` into FPPS. |
| **`AlloFlow-FPAE-Evidence-Package`** | **29** | 70,589 | 22 (56 tables) | 27 (238 imgs) | 0 | **Cleanest package of all 3** (0 garbled, 0 `hasAiAwaits`, `README.txt` matches **29**). Only minor spot-check: verify `104_fpae_governance_bylaws` (3,632w) & `179_fpae_newsletter_fall_2022_web` (4,535w) have no tables dropped. |

---

## 7. Additional Dec 20 QA Checks (SHA-256 Duplicates, Manifest URLs & `02_Inventory`)

- **SHA-256 duplicate scan (all 989 `01_ORIGINAL_*` + 990 output PDF/UA-2s):** **`0` exact byte-level duplicate groups** (missing original = 1: `784_king_family_handbook_4f8bd9` moved to oversized backup).
- **`FINALSITE_UPLOAD_MANIFEST.csv` (146 `MatchedLiveURL` rows):** `0` malformed URLs, `0` non-HTTPS URLs, **8 duplicate URL pairs** where a short **Agenda** and its full **110–139p Agenda Packet** share the same Diligent Community URL (`803/804`, `829/830`, `842/843`, `859/860`, `869/870`, `889/890`, `897/898`, `917/918`). Distinguish Agenda vs. Packet URLs before upload so PPS doesn't overwrite the wrong file.
- **`02_PPS_Document_Inventory_and_Phasing_Estimate.html` updates needed for v9:**
  - Replace hardcoded `"313 live PPS and Portland Adult Education PDFs (~23.9%)"` with `[FROM V9 MANIFEST]`.
  - Replace `"3–5 minutes of human review"` / `"80.5–134.2 hours all-in"` baseline with realistic risk-tiered estimates (link to `03_TRIAGE_AND_MULTI_YEAR_ROADMAP.html`): clean short prose ~4–8 min/doc; multi-page guides/decks ~15–30 min/doc; 24 AcroForms ~20–60 min/form + AT check; full bilingual review of 25 Wave 1 docs = **656–1,059 hrs** (not absorbed into 3–5 min/doc).
  - Add cross-link to `REQUEST_ACCESSIBLE_COPY.html` (`§ 35.160` pull-forward queue) and `REVIEWER_CHECKLIST_AND_RUBRIC.html`.

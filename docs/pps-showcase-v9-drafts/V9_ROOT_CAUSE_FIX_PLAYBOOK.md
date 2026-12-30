# PPS v9 + Portfolio — Verified Root-Cause Fix Playbook (Dec 20, 2026)

*Read-only forensic findings prepared alongside the active swarm (`docs/pps-showcase-v9-drafts/` only — zero writes to `v9`, `desktop/mcp/`, `FPPS`, `Roux`, or `main`).*

---

## 1. All `44` Remaining PPS v9 Multilingual `failed` Editions — Exact Root Causes

Every single failure is now diagnosed (`314` + `415` + `462` = **`33/44`**, `336` + `273` = **`9/44`**, `420` + `284` = **`2/44`**):

| Doc Slug | Fails | Verified Root Cause | Right Fix (Do NOT Do the Opposite!) |
| :--- | :---: | :--- | :--- |
| **`415_iij_individualized_instruction_67aa7f`** | `11/11` | **English is flattened; translations are BETTER.** `accessible_en.html` & `remediated_documents/415` only have `2` headings (`Policy IIJ`, `Source Page 1 of 1`, `4,478 B`), whereas `ES` has proper policy headings (`IIJ`, `Código NEPN/NSBA`, `INSTRUCCIÓN INDIVIDUALIZADA`). | **Rebuild English (`remediated_documents` + `multilingual/accessible_en.html`)** with real policy headings — do **NOT** overwrite the good translations! |
| **`462_kfd_community_use_of_school_facilities_26a45e`** | `11/11` | **English is flattened; translations are BETTER.** `EN` only has `4` headings (`Policy KFD`, `Source Page 1–3 of 3`, `10,448 B`), whereas `ES` has full sections A–F (`Orden de Prioridad`, `Actividades Prohibidas`, `Condiciones`, `Tarifas`, `Infracciones`, `Apelaciones`). | **Rebuild English** with semantic headings A–F — do **NOT** overwrite the good translations! |
| **`314_26_27_dhs_bell_schedule_415d92`** | `11/11` | Clean `accessible_en.html` (2 semantic tables) was rebuilt at `8:24 PM`, **after** the 11 translations were generated. | Re-translate all 11 non-English editions from the cleaned English source. |
| **`273_portland_special_education_overview_2025_2_5`** | `1` (`rw`) | **Numeric-tokenizer bug in `multilingual_translation_kit.cjs` (`extractCanonicalNumbers`, line 266).** EN contains `§ 071 - 101 - VII`, `(877) 362 - 3500`, `(617) 491 - 5266` (spaces around ASCII `-` U+2D). `([^\w/$€£¥])?` matched the **space**, emitting `"-101"`, `"-3500"`, `"-5266"`. Kinyarwanda formatted the phone numbers *more cleanly* (`(877) 362-3500`). | Patch `extractCanonicalNumbers()` (Section 2 below) — **do NOT touch the `rw` translation!** |
| **`336_portland_special_education_executive_summary_2025_2_24_e38a4c`** | `8/11` | Same tokenizer issue (`"-25"` from `"2024-25"` / spaced hyphen). | Same patch in Section 2 clears all `8` editions! |
| **`420_summerreadingassignmentpre_apeng22025_2026_googledocs_cdc1df`** | `1` (`fa`) | EN heading has smashed filename **`APENG22025`** (`22025`), while Persian cleanly spaced it into **`2 2025`**. | Fix the EN heading (`Pre-AP English 2 (2025–2026)`) — do **NOT** revert Persian! |
| **`284_2024_2025_ell_pt_conference_schedule_docx`** | `1` (`ar`) | Expired `2024–25` doc; missing `["6","5"]`. | Move/archive under `ARCHIVE_EXEMPT_35_201` (no need to re-translate). |

*(Note: Among the `36` warnings, `14_02_english_cep_income_form` [`es`] flags legitimate multi-language Acholi/Dari contact notices and `427_acab` [`ar`] flags U.S. legal citations `§§ 1681 et seq.; 34 C.F.R.` — both are benign.)*

---

## 2. One-Line Surgical Fix for `desktop/mcp/multilingual_translation_kit.cjs` (`extractCanonicalNumbers`, lines 262–283)

When `tok` starts with `'-'` and is preceded in `norm` by `\d\s*` (a digit plus optional spaces, e.g., `(877) 362 - 3500`, `§ 071 - 101 - VII`, or `2024 - 25`), that hyphen is a **separator/range dash**, NOT a negative sign:

```js
// Inside extractCanonicalNumbers() right after `let tok = m[2];`
if (tok.startsWith('-')) {
  const before = norm.slice(0, m.index + (m[1] ? m[1].length : 0));
  if (/\d\s*$/.test(before)) {
    tok = tok.slice(1).trimStart();
  }
}
```

Re-run `checkTranslationAccuracy` on `273 [rw]` and `336 [es]` after patching to confirm `failCount: 0` (and add a unit test ensuring real negatives like `"-5%"` and `"-$12.50"` stay preserved!).

---

## 3. Confirmed Non-Defects (Stop Chasing These!)

- **`84_phs_blue_white_combo_calendar` (`mlGarbled: 1`):** **NOT garbled!** All `12` spaced-letter hits are literally calendar weekday headers **`M T W T F`**, `tables=14`, `227,541 B`, and `compare_catalog.json` title is already synced to **`Portland High School — 2026-2027 Blue/White Day & District Combo Calendar`**. (`audit_pps_v9_gate.cjs` now excludes literal weekday header rows.)
- **`roux-stem-2026-12` (`babar_cross_section`, `rydberg_interferometry`):** **`0` raw LaTeX commands visible outside `<math>`**! All `\mu`, `\sigma`, `\alpha`, `\frac` live cleanly inside `<math>` (`<annotation>`/`alttext`). Only a visual render check of the formulas + checking the `2` spaced tags (`"M C g e n d s"`, `"f L O F S R"`) remains.
- **`AlloFlow-FPPS-Evidence-Package` `229_fpps_24_25_annual_report_final_version_compresse`:** **NOT garbled prose!** Its **single** spaced-letter hit (`'E F P T O Z L P E D P E C F D E D F C Z P'`) sits between `"Healthcare Access"` and `"Mobile Eye Exams and Glasses"` — it is an **illustrated Snellen eye chart** extracted as letters! Wrap/mark it as a figure with alt text (`"Illustration of a Snellen eye chart"`) or `aria-hidden="true"` instead of re-extracting the report. Also confirmed **`0` FPPS reports** still say `"Complete the AI semantic review"`.

---

## 4. Three Tiny PPTX Polish Fixes (`AlloFlow-FPPS-PPS-Accessibility-Proposal-v9.pptx`)

*(All swallowed `$` amounts, `"9 Languages"`, and `"IMMEDIATE (IMMEDIATE)"` are already verified fixed!)*
1. **Slide 13:** `PHASE 3 — SCALE (FY2028–FY2029+)` bullet 1 says *"Complete human sign-off across all 807 active PPS documents ... well ahead of the April 26, 2027 deadline."* Move the April 2027 target to Phase 2 (or reword Phase 3 to Wave 2 multilingual + Day-1 workflows).
2. **Slide 2:** Soften *"Reuse-once architecture slashes cost ~90%"* to match Slide 11's honest human-review math (`$0` software; local dollars fund human QA).
3. **Slide 11:** Remove the redundant line `"Honest v9 Net-Value & Local Funding Options"` sitting directly above `"Honest v9 Net-Value & Local Funding Options (Active Scope Only — Zero Software Fee)"`.

---

## 5. Remaining Hygiene Items
- **PPS v9 `FINALSITE_UPLOAD_MANIFEST.csv`:** Separate the **`8` duplicate Diligent Community `MatchedLiveURL` pairs** (`803/804`, `829/830`, `842/843`, `859/860`, `869/870`, `889/890`, `897/898`, `917/918` — Agenda vs. full Packet).
- **PPS v9 active `T1` table-loss priority:** `742` FY26 Budget Book (`25,070w`), `804` Dec 15 Packet (`23,344w`), `830` Dec 1 Packet (`15,364w`), `794` Longfellow Handbook (`9,767w`), `490` Supt Budget (`8,499w`).
- **PPS v9 active `T1` real kerning hits:** `586`, `686`, `830`, `870`, `909`, `914`, `935`.
- **`federal-corpus-2026-12`:** Regenerate `showcase_summary.json` (currently stale from `23:53:53Z`, `verifiedAfterCount: 0` even though `9/13` folders now have HTML + PDF/UA-1 + JSON).

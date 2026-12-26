# AlloFlow Document Remediation — Showcase Portfolio Overview

## Cutler update, December 26, 2026

Start with the [caregiver guide](../review_kits/usm-cutler-2026-12/caregiver.html), [proposed pilot](../review_kits/usm-cutler-2026-12/caregiver-pilot.html) and [six scoring exercises](../review_kits/usm-cutler-2026-12/caregiver-field-guide.html). A separate [provider exercise](../review_kits/usm-cutler-2026-12/facility-practice.html) demonstrates a missing fourth form row. The [review notes](cutler-caregiver-showcase.md) cover the limits, the portable caregiver kit and commands for rebuilding eight tagged PDFs.

The [three corrected annual reports](../review_kits/usm-cutler-2026-12/chart-review.html) match all 75 plotted percentages in HTML and tagged PDF after 11 corrections. The [Maine long-term services and supports report](../review_kits/usm-cutler-2026-12/remediated_documents/cutler_disability_doc1/03_VALIDATION_SUMMARY.html) now has six reading formats with 217 printed values checked against source positions and four unlabeled bars identified. The searchable Cutler library contains 88 drafts with no independent signoff recorded. The portfolio still covers 358 documents and 716 primary files. The caregiver guide, proposal and field materials are separate.

For a potential community applicant, use the [grant working copy](cutler-grant-worksheet.md) to identify the host’s evidence and the partner roles still to confirm. It is separate from participant testing.

The historical dashboard below records the December 20 snapshot. Its counts predate these additions. Automated checks describe the tests that ran. Human review of each format and its actual use remains necessary.

## December 20 inventory

- **12 review kits** spanning **403 document folders** (`358` in the USM portfolio rollup + `4` standalone USM + `41` across K–12, state agency, higher-ed, federal corpus, and community baseline-audit kits).
- **1,045.30 MB total** on disk, of which **578.44 MB (`55.3%`)** is spoken-audio MP3 narration (`119` MP3 files).
- **Validation JSON hygiene:** **`366`** remediated & verified · **`1`** baseline-audited (`03_usm_clery_security_report_2025`, cross-linked to already-remediated `usm-operations-2026-12/usm_ops_29`) · **`0`** incomplete/failed (of **`367`** `03_VALIDATION_SUMMARY.json` sidecars).
  - Note: Older HTML-only showcase kits (`cast-aem`, `deque-kyle`, `mainedoe`, `roux-stem`, `smcc`) and `federal-corpus-2026-12` store reports as HTML or `03_ACCESSIBILITY_REPORT.json` rather than `03_VALIDATION_SUMMARY.json` (`36` folders marked `unindexed` below).
- **Integrity:** **`100%` `SHA256SUMS.txt` coverage** (`12/12` kits, `0` broken local hub links across all top-level HTML hubs).
- **Wave 4/7/9 hub UX adoption:** **`2/12`** hubs (`federal-corpus-2026-12`, `portland-community-2026-12`) currently carry sorting, reset, empty-state row, and `/` search shortcut; the remaining 10 legacy hubs predate Wave 4.

## Review Kits Hygiene Dashboard (`audit_review_kits.cjs --markdown`)

| Kit | Docs | Size (MB) | MP3 % | JSON Status (Clean / Base / Inc) | Broken Links | SHA-256 | Hub UX (S/R/E/K) |
| --- | ---: | ---: | ---: | --- | ---: | --- | --- |
| `cast-aem-2026-12` | 3 | 8.43 | 0.0% | 0 / 0 / 0 (3 unindexed) | 0 | 19/19 | ·/·/·/· |
| `deque-kyle-2026-12` | 11 | 34.86 | 0.0% | 0 / 0 / 0 (11 unindexed) | 0 | 62/62 | ·/·/·/· |
| `federal-corpus-2026-12` | 13 | 16.90 | 0.0% | 0 / 0 / 0 (13 unindexed) | 0 | 63/63 | S/R/E/K |
| `mainedoe-2026-12` | 3 | 7.20 | 0.0% | 0 / 0 / 0 (3 unindexed) | 0 | 17/17 | ·/·/·/· |
| `portland-community-2026-12` | 5 | 13.90 | 0.0% | 4 / 1 / 0 | 0 | 47/47 | S/R/E/K |
| `roux-stem-2026-12` | 3 | 12.59 | 0.0% | 0 / 0 / 0 (3 unindexed) | 0 | 17/17 | ·/·/·/· |
| `smcc-2026-12` | 3 | 5.27 | 0.0% | 0 / 0 / 0 (3 unindexed) | 0 | 16/16 | ·/·/·/· |
| `usm-2026-12` | 4 | 2.51 | 0.0% | 4 / 0 / 0 | 0 | 26/26 | ·/·/·/· |
| `usm-aiir-2026-12` | 59 | 395.05 | 75.5% | 59 / 0 / 0 | 0 | 593/593 | ·/·/·/· |
| `usm-cutler-2026-12` | 88 | 259.91 | 61.3% | 88 / 0 / 0 | 0 | 547/547 | ·/·/·/· |
| `usm-operations-2026-12` | 211 | 285.91 | 42.0% | 211 / 0 / 0 | 0 | 1246/1246 | ·/·/·/· |
| `usm-portfolio-2026-12` | 0 | 2.79 | 27.2% | — | 0 | 716/716 | ·/·/·/· |

_Hub UX key: `S` = sort, `R` = reset, `E` = empty state, `K` = `/` keyboard shortcut. In `portland-community-2026-12`, **4 of 5** docs (`02_pwd_water_quality_2025`, `05_`, `06_`, `07_` King MS calendars) are **dual `PDF/UA-2: 0/0` + `WTPDF 1.0 Accessibility (wt1a): 0/0`** remediated (`244,898` / `244,882` passed checks, `44/44` Matterhorn, `humanReviewRequired: true`), and the 5th (`03_usm_clery_security_report_2025`) is cross-linked to its already-remediated twin `usm-operations-2026-12/remediated_documents/usm_ops_29/` (zero byte duplication). `usm-portfolio-2026-12` is a cross-kit rollup referencing 358 documents across `usm-aiir-2026-12`, `usm-cutler-2026-12`, and `usm-operations-2026-12` (manifest pointers `358/358` non-null, `0` broken)._

## Domain, Format & Language Coverage

- **Domain distribution:**
  - **Higher Education (USM & SMCC):** `365` doc folders (`usm-operations-2026-12`: 211, `usm-cutler-2026-12`: 88, `usm-aiir-2026-12`: 59 [STEM/MathML], `usm-2026-12`: 4, `smcc-2026-12`: 3).
  - **K–12 & State Education:** `17` doc folders (`deque-kyle-2026-12`: 11, `mainedoe-2026-12`: 3, `roux-stem-2026-12`: 3).
  - **Federal & Research Corpus:** `13` doc folders (`federal-corpus-2026-12`: 6 portable PDF/UA-1 runs upgraded in Wave 19 with Wave 12 `aria-sort` + formula-safe `Export CSV` hub plus offline `18pt` Large Print, uncontracted Grade 1 `.brf` Braille, and GFM Markdown editions; plus 7 baseline sources pending remediation).
  - **Community / Public-Sector Flagship Showcase (Waves 11–17):** `portland-community-2026-12` (`5` doc folders — **4** dual `PDF/UA-2: 0/0` + `wt1a: 0/0` rebuilds: PWD 2025 Water Quality Report `1.31 MB` `-71%` + 3 King MS 2026–2027 calendars; plus **1** cross-linked remediated twin: USM 2025 Clery ASR → `usm_ops_29`; PHS Course Catalog & KMS Athletic Form skipped on `403`, KMS Family Handbook Google Doc skipped at `15 MB` cap).
  - **Accessible Educational Materials (AEM) / Cross-kit Demo:** `3` doc folders (`cast-aem-2026-12`; `2` folder names overlap with `deque-kyle-2026-12`, differing only by a 580-byte figcaption CSS block).
- **Deliverable file counts across `review_kits/` *(Wave 12 snapshot)*:**
  - PDF (sources, remediated PDF/UA, executive summaries): **`800`**
  - HTML (accessible web views, review copies, hubs, reports): **`843`**
  - Audio narration (`.mp3`): **`119`** (`578.44 MB`, `55.8%` of total disk usage)
  - Word / Office (`.docx`): **`118`**
  - EPUB 3 (`.epub`): **`118`**
  - Braille draft (`.brf`): **`118`**
  - Markdown (`.md`): **`118`**
- **Observed `<html lang>` tags on primary accessible HTML deliverables:** `ar` (Arabic, RTL), `en` (English), `es` (Spanish).

## Known Hygiene & Coverage Notes

1. **Duplicate original PDFs (`1`) & shared folder names (`2`):** `cast-aem-2026-12` and `deque-kyle-2026-12` share `01_cast_aem_ED601771_udl_firm_foundation` and `02_usgs_fs2015_3046_eros_classroom`; the `1` duplicate original PDF hash is the intentional cross-kit pair `portland-community-2026-12/03_usm_clery_security_report_2025` ↔ `usm-operations-2026-12/usm_ops_29` (`sha256:a5de0d15dd51`, `2,049,418 B`, cross-linked with zero remediated-output duplication).
2. **Human AT calibration:** `tests/fixtures/pdf_calibration/manifest.json` remains intentionally empty (`entries: []`) until human assistive-technology reviews are completed using [`AT_REVIEW_CHECKLIST.md`](../tests/fixtures/pdf_calibration/AT_REVIEW_CHECKLIST.md).
3. **Public expansion backlog:** See [`docs/public-showcase-targets-backlog.md`](public-showcase-targets-backlog.md) and [`docs/public-showcase-targets.json`](public-showcase-targets.json) (`30` curated targets across Portland, ME municipal/transit/K–12/water, Maine DOE/DOT/SOS, DOJ, PHS, King MS, and USM/UMS; `38` valid HTTPS allow-listed URLs; `3` `STALE-404` landing pages flagged).
4. **Live remediation case studies (Waves 16–18):** All **3** King Middle School 2026–2027 calendars (`05_`, `06_`, `07_`) and the **12-page PWD 2025 Annual Water Quality Report** (`02_pwd_water_quality_2025`) inside `portland-community-2026-12` are dual `PDF/UA-2: 0/0` + `WTPDF 1.0 Accessibility (wt1a): 0/0` remediated (`244,898` / `244,882` passed checks, `44/44` Matterhorn) with multi-format bundles (Accessible HTML, PDF/UA-2, Large Print `18pt`, uncontracted Grade 1 Braille `.brf`, and Markdown) — see [`docs/case-study-king-middle-school-calendars.md`](case-study-king-middle-school-calendars.md) and [`docs/case-study-portland-water-district-2025-ccr.md`](case-study-portland-water-district-2025-ccr.md).

## Repeating the checks

```sh
node dev-tools/audit_review_kits.cjs --markdown
node dev-tools/audit_review_kits.cjs --json
node dev-tools/verify_review_kit_fidelity.cjs
```

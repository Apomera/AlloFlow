# Case Study: Portland Water District — 2025 Annual Water Quality Report (CCR)

_Prepared `2026-12-20` from the real public 12-page Portland Water District (PWD) 2025 Annual Water Quality Report (2024 data; PWSID `ME 0091300` and `ME 0091302`), remediated locally inside [`review_kits/portland-community-2026-12/`](../review_kits/portland-community-2026-12/). Zero network egress during remediation or validation; zero paid API keys._

> **Advisory & human-review disclosure:** Automated validators (`veraPDF 1.30.2`, `axe-core` WCAG 2.2 AA, Matterhorn structural checks, and numeric-parity audits) verify machine-checkable structure only. They do **not** certify legal WCAG, Section 508, PDF/UA, EPA CCR regulatory compliance, or ADA Title II conformance. Human assistive-technology review, draft alt-text verification (`draftAltStatus: "draft_needs_human_review"`), and PWD unit confirmation flagged below remain **mandatory** before public release.

## Why Municipal Water Quality CCRs Are High-Stakes ADA Title II PDFs

Consumer Confidence Reports (CCRs) are legally mandated public-health disclosures delivered every year to residents. PWD's 12-page source PDF (`4.54 MB`, `3,612` extracted words) illustrated the exact barriers common to graphic-designed municipal reports:

1. **Compressed internals blocking patching:** PDF `1.4` with `/XRef` streams and `/ObjStm` compressed object streams (`patchableIncremental: false`), requiring a clean semantic rebuild rather than incremental tag patching.
2. **Untagged figures & missing header associations:** **`22` embedded `/Image` XObjects**, **`7` `/Form` XObjects**, and **`46` `/Figure` tags** all lacked `/Alt` text; **`0` headings (`/H1–H3`)**, **`0` lists**, **`0` bookmarks (`/Outlines`)**; and only **`1` tagged `/Table` (`11` `/TR`, `0` `/TH`)** despite dense contaminant/regulatory tables spanning pp. 7–11.
3. **Faux-bold overlapping text layer on p. 11:** The Steep Falls water-quality table used stacked overlapping glyphs in the PDF text layer (producing fragmented characters such as `vi`, `io`, `ol`, `la`, `ti`, `m` under raw extraction) rather than real table headers and cells.

## Verified Before → After Results (Dual `PDF/UA-2` + `WTPDF 1.0` `0 / 0`)

The report was visually inspected across its pages, rebuilt into self-contained WCAG 2.2 AA semantic HTML (`01_ACCESSIBLE_HTML_PREFERRED.html`, `1,575,748 B`, embedding 4 cropped informative PNGs: PWD logo, Sebago Lake photo, treatment diagram, corrosion-control pipe), exported through `desktop/mcp/remediation_chromium_pdf.cjs` with `wtpdfDeclarations: ['accessibility']`, and bundled with Large Print (`18pt`), Braille (`.brf`), and Markdown editions:

| Check | Original Source (`00_ORIGINAL_SOURCE.pdf`) | Remediated Output (`02_ACCESSIBLE_TAGGED_PDF_UA2.pdf`) |
| --- | --- | --- |
| **File size / Pages** | `4,756,681 B` (`4.54 MB`) / `12` pp | **`1,375,879 B` (`1.31 MB`, `-71%`) / `15` pp** |
| **`PDF/UA-2` (ISO 14289-2, `ua2`)** | `6` rules / `148` failed (`77,728` pass) | **`0` rules / `0` failed (`83,234` pass, `compliant: true`)** |
| **`WTPDF 1.0` Accessibility (`wt1a`)** *(distinct from ISO 14289)* | `6` rules / `148` failed (`77,728` pass) | **`0` rules / `0` failed (`83,230` pass, `compliant: true`)** |
| **`PDF/UA-1` (ISO 14289-1, `ua1`)** | `6` rules / `149` failed (`56,479` pass) | *(Target profile is `PDF/UA-2` + `wt1a`)* |
| **Matterhorn pre-screen** | `9/11` | **`11/11`** |
| **`axe-core` WCAG 2.2 AA (HTML)** | N/A (PDF) | **`0` violations / `26` passes / `1` incomplete** |
| **Numeric parity (pp. 1–10, 12 + p. 11 explicit)** | 100% baseline | **`0` missing numbers (`missingNums: []`, `p11Missing: []`)** |
| **Raw text-layer token recall** | 100% baseline | **`3,521/3,729` (`94.42%`)** — *residual `208`: `"page"` footers, split `μ`/`g`, p. 11 faux-bold fragments* |

## Engineering & Accessibility Fixes Delivered

- **WCAG H43 Spanning Tables:** Rebuilt the complex **p. 7 Greater Portland (8 columns)** and **p. 11 Steep Falls (7 columns)** contaminant tables using `rebuildTableFromGrid()` (`desktop/mcp/accessible_html_edit.cjs`) with explicit `id`/`headers` associations and keyboard-focusable horizontal scroll regions.
- **Two Live Chromium ISO 32005 Tagging Bugs Caught & Resolved:** `veraPDF 1.30.2` caught Chromium emitting invalid `<dl><div>` (`Document-Span`) and `list-style: none` `<ul><li>` (`LI-Span` + `8.2.5.25`) tags; replaced with semantic `<div class="defs"><p>` blocks in this rebuild and queued for permanent print-prep fixing in `desktop/mcp/remediation_pdf_core.cjs`.
- **Multi-Format Alt-Format Bundle (Wave 18):**
  - **Large Print (`05_LARGE_PRINT_18PT.html`):** `1,584,009 B`, APH/ACB 18pt base + low-vision toolbar (`--allo-lv-scale` `100%`/`150%`/`200% XL`, Yellow-on-Black & White-on-Black themes, wide spacing).
  - **Markdown (`07_MARKDOWN.md`):** `25,455 B`, clean semantic GFM with flattened tables and captions.
  - **UEB Grade 1 Braille (`06_BRAILLE_GRADE1.brf`):** `27,269 B`, deterministic uncontracted NABCC fallback (**honest disclosure:** dropped **`116` unsupported character(s)**, sample `& [ ] — ’ $ = * % μ < “ ” – @`; no Grade 2 contractions, Nemeth math, or tactile table formatting — **`humanReviewRequired: true`**, highlighting why `liblouis` + tactile math/table translation matters for water-quality reports).

## Source-Printing Discrepancies Preserved Verbatim for Human Check

Zero source values were silently altered or guessed. Two verbatim source printings require confirmation with PWD before public release:

1. **Page 7 Undetected list:** Printed as `"Methyl-t-butyl ether (MBTE)"` (commonly abbreviated *MTBE*) and `"1,2 Dichloropropane"`.
2. **Page 11 Steep Falls table:** Printed as **`"Uranium (mg/L), 2023"` with MCL `"30"`** — confirm with PWD whether units should read `µg/L` (micrograms per liter) rather than `mg/L`.

# Case Study: King Middle School 2026–2027 District Calendar Trilogy

_Prepared `2026-12-20` from real public Portland Public Schools PDFs published on King Middle School (`king.portlandschools.org`, Portland, ME) and remediated locally inside [`review_kits/portland-community-2026-12/`](../review_kits/portland-community-2026-12/). Zero network egress during remediation or validation; zero paid API keys._

> **Advisory & human-review disclosure:** All validator metrics below (`veraPDF 1.30.2`, `axe-core` WCAG 2.2 AA, Matterhorn structural checks, and token-recall audits) verify machine-checkable structure only. They do **not** certify legal WCAG, Section 508, PDF/UA, or ADA Title II conformance. Draft image alternative text (`Portland Public Schools logo: prepared & empowered`) and remediated reading order remain flagged **`humanReviewRequired: true`** for human assistive-technology verification (NVDA / JAWS / VoiceOver).

## Why This Matters for K–12 Schools & ADA Title II

District calendars are among the highest-traffic PDFs families, multilingual caregivers, and educators open all year. On King Middle School's website, all three formats of the **2026–2027 Portland Public Schools District Calendar** were served behind Finalsite `/fs/resource-manager/view/...` URLs (making them invisible to naive `filetype:pdf` crawls), and every source PDF carried structural barriers affecting screen-reader and low-vision readers:

1. **Color-only meaning (WCAG 1.4.1):** The 2-page visual calendar (`06_kms_calendar_2026_27_2pg`) communicated school breaks, holidays, teacher workdays, first/last student days, and tentative storm make-up days **exclusively through colored cell shading**, with no text footnotes beneath the monthly grids.
2. **Heading skips & untagged visual chrome:** The 1-page calendar (`05_kms_calendar_2026_27_1pg`) jumped from `H2` directly to `H5`, wrapped text inside untagged bordered panels/cards, and exposed 5 tiny color-swatch squares plus the district logo as untagged `/Figure` objects lacking `/Alt`. The 2-page PDF also included a stray `3×21 pt` vertical sliver tagged as a `/Figure`.
3. **PDF/UA-2 & WTPDF 1.0 gaps:** None of the three PDFs satisfied ISO 14289-2 (`PDF/UA-2`) or WTPDF 1.0 Accessibility (`wt1a`); the 6-page list PDF (`07_`) additionally used compressed `/XRef` and `/ObjStm` streams, preventing incremental patching and requiring a clean rebuild.

## Verified Before → After Results (Dual `PDF/UA-2` + `WTPDF 1.0` `0 / 0`)

Each document was rebuilt into clean WCAG 2.2 AA semantic HTML (`01_ACCESSIBLE_HTML_PREFERRED.html`), exported through `desktop/mcp/remediation_chromium_pdf.cjs` with `wtpdfDeclarations: ['accessibility']` (`02_ACCESSIBLE_TAGGED_PDF_UA2.pdf`), accompanied by a screen-reader before/after transcript (`04_BEFORE_AFTER_TRANSCRIPT.html`), and checked live with bundled **`veraPDF 1.30.2`**, **`axe-core`**, Matterhorn checks, and `assessSourceCoverage`:

| Document | Output Size / Pages | Matterhorn | `PDF/UA-2` (`ua2`) Before → After | `WTPDF 1.0` (`wt1a`) Before → After | `axe-core` (HTML) | Token Recall |
| --- | --- | --- | --- | --- | --- | --- |
| **`05_kms_calendar_2026_27_1pg`** | `358,682 B` / `5` pp | `9/11` → **`11/11`** | `5` rules / `59` fails → **`0/0`** (`57,212` pass) | `4` rules / `58` fails → **`0/0`** (`57,208` pass) | **`0` viol / `26` pass** | **`715/715` (`100%`)** |
| **`06_kms_calendar_2026_27_2pg`** | `360,645 B` / `5` pp | `10/11` → **`11/11`** | `5` rules / `32` fails → **`0/0`** (`58,021` pass) | `4` rules / `31` fails → **`0/0`** (`58,017` pass) | **`0` viol / `26` pass** | **`583/583` (`100%`)** |
| **`07_kms_calendar_2026_27_list`** | `207,270 B` / `8` pp | `10/11` → **`11/11`** | `3` rules / `19` fails → **`0/0`** (`46,431` pass) | `3` rules / `19` fails → **`0/0`** (`46,427` pass) | **`0` viol / `21` pass** | **`740/740` (`100%`)** |
| **Trilogy Total** | `18` pp total | **`33/33`** | **`110` fails → `0` (`161,664` pass)** | **`108` fails → `0` (`161,652` pass)** | **`0` viol (`73` pass)** | **`2,038/2,038` (`100%`)** |

_Note: `wt1a` (WTPDF 1.0 Accessibility) is a PDF Association standard distinct from ISO 14289 (`PDF/UA-2`), validated separately by `veraPDF 1.30.2`. Only canonical `pdfd:declarations` URIs (`wtpdf#accessibility1.0`) were emitted; `wt1r` (Reuse) was intentionally not claimed for this single-purpose accessibility output._

## Key Remediation Fixes Applied

- **WCAG 1.4.1 Color-Independent Meaning:** Added explicit visible text labels inside shaded calendar cells (`Break`, `Holiday`, `Workday`, `1st/Last`, `Storm*`), `sr-only` expanded legend cues, and structured per-month text lists cross-checked directly against the rendered source pages (zero guessed dates).
- **Clean Structural Hierarchy & Artifacts:** Repaired `H2→H5` heading skips into sequential `h1 → h2 → h3`, removed decorative border panels, gray background cards, redundant color-swatch `/Figure` objects, and the stray `3×21 pt` sliver from the tag tree.
- **Draft Logo Alt Text:** Embedded the cropped Portland Public Schools sailboat logo with factual draft `alt="Portland Public Schools logo: prepared & empowered"` (`draftAltStatus: "draft_needs_human_review"`).
- **Responsive Keyboard Usability:** Added `role="region" tabindex="0" aria-label="..."` on wide `.table-wrap` containers in `07_kms_calendar_2026_27_list` and preserved source wording verbatim (including `"unless otherwise noted."` in the mid-page note box).
- **Standards & Integrity Packaging:** Refreshed `SHA256SUMS.txt` (`30/30` OK), hub links (`38/38` OK), offline Chromium hub `axe-core` (`4/4` pages, `0` violations, `101` passes, `0` incomplete), and EARL 1.0 / SARIF 2.1.0 / OpenACR draft exports (`desktop/dist/compliance/portland-community-2026-12/`).

## Remaining Human Review Steps

1. Run the NVDA, JAWS, and VoiceOver checks in [`AT_REVIEW_CHECKLIST.md`](../tests/fixtures/pdf_calibration/AT_REVIEW_CHECKLIST.md) over all three HTML and PDF/UA-2 deliverables.
2. Confirm the draft PPS logo `alt` wording and verify every cell label (`Break`, `Holiday`, `Workday`, `1st/Last`, `Storm*`) matches the school district's published intent before replacing public downloads.

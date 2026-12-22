# Blind 25-PDF Messy-PDF Benchmark — Scoreboard Protocol

**Schema:** `alloflow.messy_pdf_benchmark.v1`  
**Manifest:** `tests/fixtures/messy_pdf_benchmark/manifest.json`  
**Runner:** `node dev-tools/benchmark_messy_pdfs.cjs [--markdown|--json]`

## 1. Frozen-Input & Zero-Fabrication Rules

1. **Frozen SHA-256 inputs:** Every document in `manifest.json` is pinned by exact SHA-256 and byte length. No evaluator may substitute cleaner source PDFs, pre-edit inputs before ingestion, or exclude failing documents from the denominator (`N = 25`).
2. **Public, non-PII only:** All 25 PDFs are publicly published civic, K–12, higher-ed, nonprofit, or federal documents. No student records, IEP files, or personal intake submissions may enter this corpus.
3. **Competitor honesty:** `Equidox`, `CommonLook`, and `Adobe Acrobat Pro` columns MUST remain `NOT_RUN_REQUIRES_LICENSE` until an evaluator with an active commercial license runs the identical 25 frozen PDFs and archives timestamped export artifacts, software version numbers, and reviewer logs. **Never estimate, extrapolate, or cite vendor marketing figures as benchmark results.**
4. **Automated vs. Human Conformance:** The CLI rescue heuristic and automated checks (`veraPDF`, `axe-core`, regex scans) measure structural defects only. They **never** certify WCAG 2.2 AA, ISO 14289-1/2 (PDF/UA), or ADA Title II compliance.

## 2. Corpus Stratification (`N = 25`)

| Archetype Key | Count | Included IDs | Primary Stress Test |
|---|---:|---|---|
| `complex_tables` | 5 | `tbl-01` .. `tbl-05` | Multi-column nutrition/state finance grids, CCR tables, IRS 1040 (229 AcroForm fields + 15 tables), 1913 historical table layout |
| `large_reports` | 4 | `rpt-01` .. `rpt-04` | Multi-page school budget books, 54-page NCES report, image-heavy FY23 nonprofit annual report |
| `kerning_faux_bold` | 4 | `krn-01` .. `krn-04` | Faux-bold stacked runs, 5–1,129 spaced-letter runs, plus legitimate `M T W T F` calendar header preservation (`krn-02`) |
| `flattened_policies` | 4 | `pol-01` .. `pol-04` | Flattened Board policy headings/lists and repeating header layout boxes |
| `forms_brochures` | 4 | `frm-01` .. `frm-04` | Interactive AcroForm (`mecdhh_03`: 45 widgets), visual client brochure, public transfer/provider forms |
| `broken_cmap_scans` | 4 | `scn-01` .. `scn-04` | Broken `/ToUnicode` CMap (Hebrew CID bytes), Persian RTL scan, Urdu RTL pure scan, 1954 Form 1040 pure scan |

## 3. Blind Human Scoring Rubric (Per Document)

Two independent reviewers (blinded to which tool produced each remediated output) score every output using **NVDA** (Windows) and/or **VoiceOver** (macOS/iOS) on a `0–3` scale (`N/A` only when the archetype truly lacks that element, documented in notes):

| Dimension | `0` (Fail / Blocking) | `1` (Major Defect) | `2` (Minor Defect) | `3` (Publishable) |
|---|---|---|---|---|
| **Reading order** | Out-of-order/interleaved columns block comprehension | Multiple jumps requiring manual backtracking | 1–2 harmless header/footer order quirks | Logical top-to-bottom sequence matching visual intent |
| **Table header association** | Flattened text or missing `<th>`/`scope`/`headers` | Wrong header/column pairing in >=1 table | Minor caption/summary omission; cell pairs correct | Every data cell announces accurate row/column headers |
| **Figure / alt-text fidelity** | Meaningful image dropped or given raw filename | Generic/inaccurate alt text | Slightly terse/verbose but accurate | Concise, accurate, decorative images properly hidden |
| **AcroForm tab / label accuracy** | Missing labels, broken tab order, or fields flattened | Misaligned labels or missing tooltip on key inputs | Minor group/fieldset polish needed | Logical tab order, accurate accessible name & required state |
| **Kerning / text integrity** | Unreadable CID bytes, faux-bold dupes, or collapsed `M T W T F` | >=3 spaced-letter words in body prose | 1–2 stray spacing artifacts | Clean prose matching source spelling/dates/numbers |

## 4. Operational Metrics

For each tool run (`AlloFlow`, and separately licensed `Equidox` / `CommonLook` / `Adobe Acrobat Pro`):
- **Human minutes-to-publish:** Active operator time from loading the frozen input PDF to passing the rubric above (minimum `2` on every applicable dimension, zero `0`s). Wall-clock batch runtime is reported separately from active human minutes.
- **Developer rescue rate (`%`):** Fraction of the 25 documents where an operator cannot finish inside the standard workflow and requires manual HTML/PDF code intervention, external OCR preprocessing, or custom scripting.
- **Exact failure disclosure:** List every `N/A`, timeout, oversized-file cap, or `pending_ocr` doc in the scoreboard denominator — never drop hard documents to inflate averages.

## 5. Archiving Trial Results

When a licensed run is completed, store results beside (never overwriting) baseline reports using a dated record containing:
- Tool name, exact version/build, host OS, and license mode (trial vs. enterprise)
- `manifest.json` SHA-256 checksum verified prior to ingestion
- Per-document scores (anonymous reviewer A/B IDs), active minutes-to-publish, rescue flag + reason, and assistive technology versions (e.g., NVDA + Firefox/Chrome, VoiceOver + Safari, Acrobat Reader)

## 6. Human Time-Trial Telemetry CLI (`time_trial_template.json`)

Start from `tests/fixtures/messy_pdf_benchmark/time_trial_template.json` (zero fabricated entries). Record each observed human trial atomically and aggregate per tool / archetype:

```bash
# Record one verified human trial (non-AlloFlow tools REQUIRE licenseEvidence)
node dev-tools/benchmark_messy_pdfs.cjs \
  --record-trial ./my_trial_record.json \
  --trials ./time_trials.json

# Aggregate summary (unrun competitors remain NOT_RUN_REQUIRES_LICENSE)
node dev-tools/benchmark_messy_pdfs.cjs \
  --timetrial-summary \
  --trials ./time_trials.json \
  --markdown
```

Validation rules enforced by `--record-trial`:
- `docId` must exist in `manifest.json` (`N = 25`).
- `tool` must be one of `alloflow`, `equidox`, `commonlook`, `adobe_acrobat_pro`.
- `activeMinutes` must be finite and `>= 0`; `developerRescueRequired` must be boolean.
- `rubric.{readingOrder,tableHeaders,altText,acroFormLabels,kerningTextIntegrity}` must each be integer `0..3` or `null`.
- Commercial competitors (`equidox`, `commonlook`, `adobe_acrobat_pro`) fail closed without a non-empty `licenseEvidence` string (version + seat/trial identifier).

## 7. Automated Baseline Progression (Frozen `N = 25` Denominator)

| Snapshot | Automated Rescue Heuristic | Cleared Since Prior | External Competitors |
|---|---:|---|---|
| **Baseline (`#170`)** | `9/25` (`36%`) | — | `NOT_RUN_REQUIRES_LICENSE` |
| **Wave 24 (`#208`)** | `7/25` (`28%`) | `krn-03` (`686`), `krn-04` (`870`) de-kerned & tables/visuals recovered | `NOT_RUN_REQUIRES_LICENSE` |
| **Wave 27/28** | `7/25` (`28%`) *(rebuilt: `22/25` HTML & PDF)* | `scn-04` (`11_irs_f1040_1954_scan`) moved from `pending_ocr_or_vision_transcription` to offline English OCR draft (`ua1: 0/19,854`, `85%` conf, `axe: 0`), still honestly flagged `expected_tables_missing_in_html` (`0` `<table>` tags vs `expectsTables: true` for tax form layout) | `NOT_RUN_REQUIRES_LICENSE` |

> Automated heuristic drops reflect structural artifact coverage only — never WCAG 2.2 AA or PDF/UA conformance. Commercial competitors remain `NOT_RUN_REQUIRES_LICENSE`. Note: keeping `scn-04` flagged (`7/25` vs `6/25`) preserves strict honesty because its raw OCR draft has not yet recovered Form 1040's semantic tax tables.



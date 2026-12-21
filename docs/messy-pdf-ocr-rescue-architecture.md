# Messy-PDF Extraction & Non-Latin OCR Rescue Architecture

_Last updated: 2026-12-20. Advisory engineering architecture — automated heuristics never certify WCAG 2.2 AA or PDF/UA conformance, and AlloFlow never fabricates missing OCR text._

## 1. End-to-End Architecture

```mermaid
flowchart TD
  A["Source PDF page signals"] --> B["ocr_routing_policy.cjs: classifyPdfPageSignals()"]
  B --> C{"Page classification"}
  C -->|BORN_DIGITAL_CLEAN| D["Local semantic extract -> human QA"]
  C -->|TABLE_HEAVY_DIGITAL| E["Table-preserving extract + messy_pdf_heuristics.normalizeTableForPdfUa() (&#160; guard)"]
  C -->|KERNING_FAUX_BOLD| F["messy_pdf_heuristics.repairKerningAndFauxBold() (M T W T F & Snellen preserved)"]
  C -->|BROKEN_CMAP_CID| G["Rasterize pages first -> planOcrEscalation()"]
  C -->|PURE_IMAGE_SCAN| G
  G --> H{"Local Tesseract pack installed?"}
  H -->|Yes| I["LOCAL_TESSERACT_OCR (zero egress) -> human QA"]
  H -->|No| J{"containsStudentRecords === true?"}
  J -->|Yes| K["HARD BLOCK: OCR_PENDING_MISSING_LANG_PACK (externalEgressAllowed: false)"]
  J -->|No| L{"allowExternalVision === true?"}
  L -->|No| M["Fail-closed: OCR_PENDING_MISSING_LANG_PACK / VISION_ESCALATION_APPROVAL_REQUIRED"]
  L -->|Yes| N["EXTERNAL_VISION_WITH_NATIVE_REVIEW -> mandatory human check"]
```

### Module responsibilities

| Module | Role | External deps / egress |
| --- | --- | --- |
| [messy_pdf_heuristics.cjs](../desktop/mcp/messy_pdf_heuristics.cjs) | Repairs spaced-letter kerning and stacked faux-bold runs while preserving weekday rows (`M T W T F`) and Snellen eye-chart lines (`L P E D`), detects flattened Board policy headings, strips decorative empty tables, fills empty `<td>` cells with `&#160;` (avoiding PDF/UA-2 `8.2.5.26` test 4), injects single-page `<figure>` print CSS (`max-height:7.2in`, avoiding `8.2.5.28.2` test 1), and flags garbled/scanned text layers. | Zero deps, zero egress. |
| [ocr_routing_policy.cjs](../desktop/mcp/ocr_routing_policy.cjs) | Deterministically classifies pages into `BROKEN_CMAP_CID`, `PURE_IMAGE_SCAN`, `KERNING_FAUX_BOLD`, `TABLE_HEAVY_DIGITAL`, or `BORN_DIGITAL_CLEAN`; maps BCP-47/ISO-639 tags to Tesseract traineddata codes; enforces fail-closed OCR escalation and student-record hard blocks; probes local packs read-only via `detectInstalledTesseractLangs()`. | Zero deps, zero egress, read-only local probe. |
| [services/alloflow-remote-mcp/runner/Dockerfile](../services/alloflow-remote-mcp/runner/Dockerfile) | `node:24-bookworm-slim` container packaging `tesseract-ocr` with **7 language packs**: `eng`, `spa`, `ara`, `heb`, `urd`, `fra`, `por`. | Container build-time APT install only; runtime runs with local assets. |

## 2. Verified Runtime Capabilities (Honest Inventory)

1. **Current Windows workstation (read-only probe via `detectInstalledTesseractLangs()`):**
   - Vendored asset present: `desktop/mcp/vendor/tessdata/eng.traineddata.gz` (`eng` only, verified in `desktop/mcp/vendor/manifest.json`).
   - System `tesseract` binary: **not installed** on this host (`ENOENT`), so non-English local Tesseract OCR is unavailable locally without installing packs.
2. **Remote MCP runner container (`services/alloflow-remote-mcp/runner/Dockerfile`):**
   - Installs `tesseract-ocr` + `tesseract-ocr-{eng,spa,ara,heb,urd,fra,por}` (7 packs).
   - **Important gap disclosed:** [server.cjs](../services/alloflow-remote-mcp/runner/server.cjs) accepts 50+ two-letter OCR language bases (including `fa`, `km`, `vi`, and `so`), while the container image does **not** install `fas` (Persian), `khm` (Khmer), or `vie` (Vietnamese), and its `OCR_LANGUAGE_TAG_RE` (`/^[a-z]{2}(?:-[a-z]{2,4})?$/`) does not accept 3-letter ISO-639-3 tags such as `ach` (Acholi). `ocr_routing_policy.cjs` flags container pack gaps honestly rather than assuming container acceptance means a local Tesseract pack exists.

## 3. Language-to-Tesseract Pack Mapping

| BCP-47 | Language | Script / Dir | Tesseract Pack | Local Repo Vendor | 7-Lang Container | Upstream Status |
| --- | --- | --- | --- | --- | --- | --- |
| `en` | English | `Latn` / LTR | `eng` | Yes (`tessdata/eng.traineddata.gz`) | Yes | `SUPPORTED` |
| `es` | Spanish | `Latn` / LTR | `spa` | No | Yes | `SUPPORTED` |
| `ar` | Arabic | `Arab` / RTL | `ara` | No | Yes | `SUPPORTED` |
| `he` | Hebrew | `Hebr` / RTL | `heb` | No | Yes | `SUPPORTED` |
| `fa` | Persian (Farsi) | `Arab` / RTL | `fas` | No | **No** | `SUPPORTED` |
| `ur` | Urdu | `Arab` / RTL | `urd` | No | Yes | `SUPPORTED` |
| `fr` | French | `Latn` / LTR | `fra` | No | Yes | `SUPPORTED` |
| `pt` | Portuguese | `Latn` / LTR | `por` | No | Yes | `SUPPORTED` |
| `km` | Khmer | `Khmr` / LTR | `khm` | No | **No** | `SUPPORTED` |
| `vi` | Vietnamese | `Latn` / LTR | `vie` | No | **No** | `SUPPORTED` |
| `so` | Somali | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |
| `ach` | Acholi | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |
| `ln` | Lingala | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |
| `rw` | Kinyarwanda | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |

Unknown or undetermined language tags fail closed with `OCR_PENDING_MISSING_LANG_PACK` / `LANGUAGE_CONFIRMATION_REQUIRED` and never default to `eng`.

## 4. Federal Corpus Exact Routing (`03` / `04` / `05` / `11`)

Verified from `review_kits/federal-corpus-2026-12/remediated_documents/*/01_OCR_PENDING_NOTE.txt` and `tests/fixtures/messy_pdf_benchmark/manifest.json`:

| Corpus ID | Pages / Size / Images | Detected Signal | Classification | Local Host Route (`['eng']`, vision off) | 7-Lang Container Route (`eng,spa,ara,heb,urd,fra,por`, vision off) | Post-OCR Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| `03_ohchr_udhr_hebrew` | 4 pp · 29,785 B · 0 imgs | Broken `/ToUnicode` CMap (`\x00\x02\x01...`, 0 `U+0590–U+05FF` codepoints) | `BROKEN_CMAP_CID` | `OCR_PENDING_MISSING_LANG_PACK` (`heb` absent; vision off) | `LOCAL_TESSERACT_OCR` (`heb`) | `render_pages_to_raster_before_ocr`, `rtl_bidi_verification` |
| `04_ohchr_udhr_persian` | 12 pp · 874,332 B · 11 imgs | Scanned pages with only 56 stray Latin header chars | `PURE_IMAGE_SCAN` | `OCR_PENDING_MISSING_LANG_PACK` (`fas` absent; vision off) | `OCR_PENDING_MISSING_LANG_PACK` (`fas` **not** in container) | `rtl_bidi_verification`, native-language review |
| `05_ohchr_udhr_urdu` | 7 pp · 296,273 B · 7 imgs | Pure image-only scan (0 selectable text chars) | `PURE_IMAGE_SCAN` | `OCR_PENDING_MISSING_LANG_PACK` (`urd` absent; vision off) | `LOCAL_TESSERACT_OCR` (`urd`) | `rtl_bidi_verification`, Nastaliq native review |
| `11_irs_f1040_1954_scan` | 4 pp · 502,650 B · 4 imgs | Pure image-only historical tax form (0 text chars, tabular grid) | `PURE_IMAGE_SCAN` | `LOCAL_TESSERACT_OCR` (`eng` vendored locally) | `LOCAL_TESSERACT_OCR` (`eng`) | `table_layout_verification`, `empty_cell_guard_nbsp`, line-item/checkbox QA |

No OCR text has been fabricated for any pending corpus item.

## 5. Privacy-Boundary & FERPA Gates

Consistent with [PRIVACY.md](../desktop/mcp/PRIVACY.md):

1. **Fail-closed default:** `allowExternalVision` defaults to `false`. Missing local packs or `NO_UPSTREAM_TESSERACT_PACK` languages stay in `OCR_PENDING` (`externalEgressAllowed: false`) until either a local traineddata pack is installed or an authorized human explicitly approves external vision.
2. **Hard student-record block:** When `containsStudentRecords: true`, external vision is **always blocked** (`externalEgressAllowed: false`, `studentRecordHardBlock: true`, `visionBlockedReason: 'STUDENT_RECORDS_HARD_BLOCK'`), even if `allowExternalVision: true` is passed. Consumer AI subscriptions and personal AI Studio keys are **not** covered by institutional education/FERPA agreements.
3. **Human QA & Intake Queue:** Local OCR output still lands in `qualityGate: 'NEEDS_HUMAN_QA'` (`needsHumanReview: true`, `complianceClaim: false`) for downstream review in `day2_intake_queue.cjs`; blocked docs hold `qualityGate: 'OCR_PENDING'`, preventing premature legal sign-off or publication.
4. **No silent fallback:** Missing packs never fall back to `eng`, and no document bytes leave the machine inside `ocr_routing_policy.cjs` or `messy_pdf_heuristics.cjs`.

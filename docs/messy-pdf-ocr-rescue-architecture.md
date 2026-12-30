# Messy-PDF Extraction & Non-Latin OCR Rescue Architecture

_Last updated: 2026-12-21 (Wave 28 sync). Advisory engineering architecture — automated heuristics never certify WCAG 2.2 AA or PDF/UA conformance, and AlloFlow never fabricates missing OCR text._

## 1. End-to-End Architecture

```mermaid
flowchart TD
  A["Source PDF page signals"] --> B["ocr_routing_policy.cjs: classifyPdfPageSignals() + detectNonLatinGlyphCorruption()"]
  B --> C{"Page classification"}
  C -->|BORN_DIGITAL_CLEAN| D["Local semantic extract -> human QA"]
  C -->|TABLE_HEAVY_DIGITAL| E["Table-preserving extract + messy_pdf_heuristics.normalizeTableForPdfUa() (&#160; guard)"]
  C -->|KERNING_FAUX_BOLD| F["messy_pdf_heuristics.repairKerningAndFauxBold() (M T W T F & Snellen preserved)"]
  C -->|BROKEN_CMAP_CID| G["Discard corrupted text layer / rasterize -> planOcrEscalation()"]
  C -->|PURE_IMAGE_SCAN| G
  G --> H{"Local Tesseract pack installed?"}
  H -->|Yes| I["LOCAL_TESSERACT_OCR (zero egress) -> draft OCR + human QA"]
  H -->|No| J{"containsStudentRecords === true?"}
  J -->|Yes| K["HARD BLOCK: OCR_PENDING_MISSING_LANG_PACK (externalEgressAllowed: false)"]
  J -->|No| L{"optInZeroRetentionVision === true?"}
  L -->|Yes| M["ZERO_RETENTION_VISION_OCR (zeroRetentionRequired: true) -> mandatory native review"]
  L -->|No| N{"allowExternalVision === true?"}
  N -->|No| O["Fail-closed: OCR_PENDING_MISSING_LANG_PACK / VISION_ESCALATION_APPROVAL_REQUIRED"]
  N -->|Yes| P["EXTERNAL_VISION_WITH_NATIVE_REVIEW -> mandatory human check"]
```

### Module responsibilities

| Module | Role | External deps / egress |
| --- | --- | --- |
| [messy_pdf_heuristics.cjs](../desktop/mcp/messy_pdf_heuristics.cjs) | Repairs spaced-letter kerning and stacked faux-bold runs while preserving weekday rows (`M T W T F`) and Snellen eye-chart lines (`L P E D`), detects flattened Board policy headings, strips decorative empty tables, fills empty `<td>` cells with `&#160;` (avoiding PDF/UA-2 `8.2.5.26` test 4), injects single-page `<figure>` print CSS (`max-height:7.2in`, avoiding `8.2.5.28.2` test 1), and flags garbled/scanned text layers. | Zero deps, zero egress. |
| [ocr_routing_policy.cjs](../desktop/mcp/ocr_routing_policy.cjs) | Deterministically classifies pages into `BROKEN_CMAP_CID`, `PURE_IMAGE_SCAN`, `KERNING_FAUX_BOLD`, `TABLE_HEAVY_DIGITAL`, or `BORN_DIGITAL_CLEAN`; detects reversed Arabic/RTL and corrupted legacy Khmer PDF glyph streams via `detectNonLatinGlyphCorruption()`; maps BCP-47/ISO-639 tags to Tesseract traineddata codes; enforces fail-closed OCR escalation, opt-in zero-retention vision routing, and student-record hard blocks; probes local packs read-only via `detectInstalledTesseractLangs()`. | Zero deps, zero egress, read-only local probe. |
| [services/alloflow-remote-mcp/runner/Dockerfile](../services/alloflow-remote-mcp/runner/Dockerfile) | `node:24-bookworm-slim` container packaging `tesseract-ocr` with **10 language packs**: `eng`, `spa`, `ara`, `heb`, `fas`, `urd`, `fra`, `por`, `khm`, `vie` (Wave 26 added `fas`, `khm`, and `vie`). | Container build-time APT install only; runtime runs with local assets. |

## 2. Verified Runtime Capabilities (Honest Inventory)

1. **Current Windows workstation (read-only probe via `detectInstalledTesseractLangs()`):**
   - Vendored assets present: `desktop/mcp/vendor/tesseract-core-simd-lstm.wasm` (`.js` loader) and `desktop/mcp/vendor/tessdata/eng.traineddata.gz` (`eng` only, verified in `desktop/mcp/vendor/manifest.json`). Pure offline Node WASM OCR runs with zero browser and zero downloads.
   - System `tesseract` binary: **not installed** on this host (`ENOENT`), so non-English local Tesseract OCR is unavailable locally without installing packs.
2. **Remote MCP runner container ([Dockerfile](../services/alloflow-remote-mcp/runner/Dockerfile)):**
   - Installs `tesseract-ocr` + `tesseract-ocr-{eng,spa,ara,heb,fas,urd,fra,por,khm,vie}` (**10 packs**; synced with `CONTAINER_TESSERACT_LANGS` in `ocr_routing_policy.cjs`).
   - **Remaining boundary note:** [server.cjs](../services/alloflow-remote-mcp/runner/server.cjs) validates OCR language tags with `OCR_LANGUAGE_TAG_RE` (`/^[a-z]{2}(?:-[a-z]{2,4})?$/`), which accepts 2-letter bases (including `fa`, `km`, `vi`, and `so`) but rejects 3-letter ISO-639-3 tags such as `ach` (Acholi). Languages with no upstream Tesseract pack (`so`, `ach`, `ln`, `rw`) remain explicitly disclosed as `NO_UPSTREAM_TESSERACT_PACK`.

## 3. Non-Latin PDF Glyph-Order Corruption Detection (`detectNonLatinGlyphCorruption`)

Wave 26 added pure structural Unicode rules to catch garbled text layers commonly emitted by `pdfplumber`/`pypdf` before any corrupted prose or table reaches published HTML:

- **`REVERSED_RTL_GLYPH_ORDER` (PPS `#532` Arabic pattern):** Detects logical impossibilities in reversed Arabic visual streams — word-initial ta marbuta (`ة`), word-initial alef maqsura (`ى`), word-initial combining harakat/tanween (`U+064B–U+0652`), repeated word-initial isolated hamza (`ء`), and `:لا` — without false-positiving clean logical Arabic. Routes to `BROKEN_CMAP_CID`, `discard_corrupted_pdf_text_layer`, `render_pages_to_raster_before_ocr`, and `rtl_bidi_verification`.
- **`CORRUPTED_KHMER_GLYPHS` (PPS `#535` Khmer pattern):** Detects structural Khmer grammar violations — whitespace before dependent vowels (`U+17B6–U+17D3`), coeng (`U+17D2`) followed by a vowel (`U+17B6–U+17C5`), orphaned coeng, and doubled dependent vowels — without false-positiving clean logical Khmer. Routes to `BROKEN_CMAP_CID`, `discard_corrupted_pdf_text_layer`, `render_pages_to_raster_before_ocr`, and `native_khmer_verification`.

Unit coverage: [deep_dive_wave23_ocr_routing_2026_12_20.test.js](../tests/deep_dive_wave23_ocr_routing_2026_12_20.test.js) and [deep_dive_wave26_nonlatin_ocr_2026_12_20.test.js](../tests/deep_dive_wave26_nonlatin_ocr_2026_12_20.test.js).

## 4. Language-to-Tesseract Pack Mapping

| BCP-47 | Language | Script / Dir | Tesseract Pack | Local Repo Vendor | 10-Lang Container | Upstream Status |
| --- | --- | --- | --- | --- | --- | --- |
| `en` | English | `Latn` / LTR | `eng` | Yes (`tessdata/eng.traineddata.gz`) | Yes | `SUPPORTED` |
| `es` | Spanish | `Latn` / LTR | `spa` | No | Yes | `SUPPORTED` |
| `ar` | Arabic | `Arab` / RTL | `ara` | No | Yes | `SUPPORTED` |
| `he` | Hebrew | `Hebr` / RTL | `heb` | No | Yes | `SUPPORTED` |
| `fa` | Persian (Farsi) | `Arab` / RTL | `fas` | No | Yes *(added W26)* | `SUPPORTED` |
| `ur` | Urdu | `Arab` / RTL | `urd` | No | Yes | `SUPPORTED` |
| `fr` | French | `Latn` / LTR | `fra` | No | Yes | `SUPPORTED` |
| `pt` | Portuguese | `Latn` / LTR | `por` | No | Yes | `SUPPORTED` |
| `km` | Khmer | `Khmr` / LTR | `khm` | No | Yes *(added W26)* | `SUPPORTED` |
| `vi` | Vietnamese | `Latn` / LTR | `vie` | No | Yes *(added W26)* | `SUPPORTED` |
| `so` | Somali | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |
| `ach` | Acholi | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |
| `ln` | Lingala | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |
| `rw` | Kinyarwanda | `Latn` / LTR | `null` | No | No | **`NO_UPSTREAM_TESSERACT_PACK`** |

Unknown or undetermined language tags fail closed with `OCR_PENDING_MISSING_LANG_PACK` / `LANGUAGE_CONFIRMATION_REQUIRED` and never default to `eng`.

## 5. Federal Corpus Exact Routing (`03` / `04` / `05` / `11`)

Verified from `review_kits/federal-corpus-2026-12/remediated_documents/*/01_OCR_PENDING_NOTE.txt`, `tests/fixtures/messy_pdf_benchmark/manifest.json`, and Wave 27 offline OCR output:

| Corpus ID | Pages / Size / Images | Detected Signal | Classification | Local Host Route (`['eng']`, vision off) | 10-Lang Container Route | Status / Requirements |
| --- | --- | --- | --- | --- | --- | --- |
| `03_ohchr_udhr_hebrew` | 4 pp · 29,785 B · 0 imgs | Broken `/ToUnicode` CMap (`\x00\x02\x01...`, 0 `U+0590–U+05FF` codepoints) | `BROKEN_CMAP_CID` | `OCR_PENDING_MISSING_LANG_PACK` (`heb` absent) | `LOCAL_TESSERACT_OCR` (`heb`) | Pending — `render_pages_to_raster_before_ocr`, `rtl_bidi_verification` |
| `04_ohchr_udhr_persian` | 12 pp · 874,332 B · 11 imgs | Scanned pages with only 56 stray Latin header chars | `PURE_IMAGE_SCAN` | `OCR_PENDING_MISSING_LANG_PACK` (`fas` absent) | `LOCAL_TESSERACT_OCR` (`fas`, *added W26*) | Pending — `rtl_bidi_verification`, native-language review |
| `05_ohchr_udhr_urdu` | 7 pp · 296,273 B · 7 imgs | Pure image-only scan (0 selectable text chars) | `PURE_IMAGE_SCAN` | `OCR_PENDING_MISSING_LANG_PACK` (`urd` absent) | `LOCAL_TESSERACT_OCR` (`urd`) | Pending — `rtl_bidi_verification`, Nastaliq native review |
| `11_irs_f1040_1954_scan` | 4 pp · 502,650 B · 4 imgs | Pure image-only historical tax form (0 text chars, tabular grid) | `PURE_IMAGE_SCAN` | `LOCAL_TESSERACT_OCR` (`eng` vendored) | `LOCAL_TESSERACT_OCR` (`eng`) | **Wave 27 Draft OCR complete** (`85.0%` mean conf: `86/77/91/86%`, `ua1: 0/19,854`, `11/11` Matterhorn, `axe=0`) — manual line-item/checkbox proofreading still required |

No OCR text has been fabricated for pending corpus items `03`, `04`, or `05`.

## 6. Wave 27 Offline English OCR Results (`pypdfium2` 240 DPI + Bundled WASM `eng.traineddata.gz`)

Executed strictly offline with zero downloads and zero Chromium during OCR:

- **`7/7` PPS English scans promoted to `OCR_DRAFT_NEEDS_PROOFREAD`** (all passed dual `PDF/UA-2` + `WTPDF wt1a` `0` failed, `77/77` Matterhorn, `dAxe=0`, `mAxe=0`, `IBM=0`):
  - `663` (2 pp): `90.5%` mean conf (`95%, 86%`) · `ua2: 0/5,069`
  - `688` (4 pp): `92.8%` mean conf (`95%, 95%, 89%, 92%` after rotating p3/p4 270° upright from `26%/33%`) · `ua2: 0/14,285`
  - `764` (1 p): `94.0%` mean conf · `ua2: 0/6,442`
  - `945` (1 p): `87.0%` mean conf · `ua2: 0/4,582`
  - `947` (1 p): `92.0%` mean conf · `ua2: 0/5,475`
  - `948` (1 p): `88.0%` mean conf · `ua2: 0/4,901`
  - `967` (1 p): `92.0%` mean conf · `ua2: 0/6,232`
- **`231` (13 pp, interactive AcroForm):** OCR cross-checked at `93.4%` mean conf (`92%–95%`); preserved existing richer interactive HTML and 20-widget AcroForm PDF untouched (`dAxe=0`, `mAxe=0`, `IBM=0`).
- **Honestly held OCR-gated (`3` PPS docs):**
  - `716` (1 p, elementary capacity map + table graphic): **`72.0%` mean conf** — overlaid map labels merged into table percentage cells, so kept honestly gated (`data-allo-ocr-notice="1"`) with a 240-DPI JPEG preview and draft OCR text pending human verification.
  - `532` (Arabic RTL) and `535` (Khmer): left untouched & gated (only `eng.traineddata.gz` is vendored locally; non-Latin extraction requires the container pack or native-language review).
- **Federal Corpus `11` (`11_irs_f1040_1954_scan`, 4 pp):** `85.0%` mean conf (`84.9%` weighted; `86%, 77%, 91%, 86%`), rebuilt as `01_ACCESSIBLE_HTML_PREFERRED.html` (`20,902 B`) + `02_ACCESSIBLE_TAGGED_PDF_UA1.pdf` (`118,988 B`, `ua1: 0/19,854`, `11/11` Matterhorn, `axe=0`).

## 7. Privacy-Boundary & FERPA Gates

Consistent with [PRIVACY.md](../desktop/mcp/PRIVACY.md):

1. **Fail-closed defaults:** Both `allowExternalVision` and `optInZeroRetentionVision` default to `false`. Missing local packs or `NO_UPSTREAM_TESSERACT_PACK` languages stay in `OCR_PENDING` (`externalEgressAllowed: false`) until either a local traineddata pack is installed or an authorized human explicitly opts in for a non-FERPA public document.
2. **Opt-in zero-retention vision-OCR route (`optInZeroRetentionVision: true`):** Strictly limited to public non-FERPA documents (`containsStudentRecords !== true`) when no local Tesseract pack is available; sets `route: 'ZERO_RETENTION_VISION_OCR'`, `zeroRetentionRequired: true`, and `requiresNativeLanguageReview: true`. When a local Tesseract pack *is* available, the router still prefers strictly offline `LOCAL_TESSERACT_OCR` with zero egress.
3. **Hard student-record block:** When `containsStudentRecords: true` (passed in either `opts` or `doc`), **both** `allowExternalVision` and `optInZeroRetentionVision` are **always blocked** (`externalEgressAllowed: false`, `studentRecordHardBlock: true`, `visionBlockedReason: 'STUDENT_RECORDS_HARD_BLOCK'`, `zeroRetentionRequired: false`). Consumer AI subscriptions and personal AI Studio keys are **not** covered by institutional education/FERPA agreements.
4. **Human QA & Intake Queue:** Draft OCR output always requires proofreading (`needsHumanReview: true`, `complianceClaim: false`) via `OCR_DRAFT_NEEDS_PROOFREAD` / `NEEDS_HUMAN_QA`; blocked docs hold `qualityGate: 'OCR_PENDING'`, preventing premature legal sign-off or publication.
5. **No silent fallback:** Missing packs never fall back to `eng`, and no document bytes leave the machine inside `ocr_routing_policy.cjs` or `messy_pdf_heuristics.cjs`.

# AlloFlow Document Remediation & MCP Connector — Release Notes Draft (Waves 1–19)

_Release notes prepared `2026-12-20` — local connector version **`0.14.0`**, Waves 1–21 complete, and `.mcpb` rebuilt/verified locally (selective local commits on `release/mcpb-v0.14.0` off `main`; no push to `main` and no `mcpb-v0.14.0` tag executed yet)._

> **Honesty notice:** Automated validators (`veraPDF`, `axe-core`, IBM Equal Access, Matterhorn checks, WTPDF `wt1a`/`wt1r`) verify machine-checkable structure only. They do **not** certify legal WCAG, Section 508, EN 301 549, PDF/UA, or ADA Title II conformance; human assistive-technology review remains required.

## Highlights (Waves 1–19 Complete)

- **Engine, DocBuilder & Standards Parity (Waves 1–9):**
  - Hardened `desktop/mcp/accessible_html_edit.cjs` (7 DocBuilder/table editing ops, recursive wrapper descent, `<tfoot>` handling) and `desktop/mcp/remediation_epub_validation.cjs` (EPUB Accessibility 1.1 metadata checks).
  - Hardened `desktop/mcp/remediation_pdf_core.cjs` (`inspectPdfTagTreeMatterhorn`, `/ObjStm` inflate, `/RoleMap` cycle guard, `/ParentTree` balanced `/Nums`, safe `patchPdfMatterhornAttributes` classic-xref guard) and `desktop/mcp/remediation_narration_plan.cjs` (`applyPronunciationLexicon`, `getStarterEduStemLexicon`, SSML escaping).
  - Added `desktop/mcp/remediation_compliance_exports.cjs`: `alloflow.doc_validation.v1` normalization across all historical `03_VALIDATION_SUMMARY.json` schemas, W3C **EARL 1.0 JSON-LD**, OASIS **SARIF 2.1.0**, and conservative 10-criterion GSA **OpenACR** draft exports (`generate_conformance_report` supports `html|earl|sarif|openacr`).
  - Integrated native **WTPDF 1.0 Accessibility (`wt1a`) & Reuse (`wt1r`)** checks on bundled `veraPDF 1.30.2` (reported distinctly from ISO 14289 PDF/UA).
  - Wired `ALLOFLOW_DISABLE_SOURCE_MASTHEAD=1` opt-out, `doctor --support-bundle`, `tesseract-core 5.1.1` alignment, and Playwright-only `@daisy/ace` runner (`remediation_ace_playwright_runner.cjs`, removing Puppeteer bloat `-25.81 MB`).
  - Aligned `services/alloflow-remote-mcp/` capability count (`advertisedTools: 47 → 50`) with local stdio MCP.
- **WCAG 2.2 AA, Security & UX Hardening in HTML Generators (Waves 5–12):**
  - `desktop/mcp/remediation_batch_index.cjs` & `desktop/mcp/remediation_showcase_builder.cjs`: honest `N/A` / `unverified` KPIs and badges when counts are `null`, 2-pass URI-decoding traversal guards (`sanitizePortalHref`, `safeSrc`, `safeAudioSrc`), lazy `.audio-btn` controls with `aria-controls` & error live region, `file://`-safe `replaceState` guards, `6.39:1` focus rings, `>= 4.34:1` borders, clickable `aria-sort` column headers, empty-state rows, global `/` search shortcut, and Wave 12 client-side **formula-safe RFC-4180 CSV export** (`#export-csv-btn` / `#exportCsvBtn`, prefixing `'` before `=`, `+`, `-`, `@`, `\t`, `\r` including leading whitespace).
  - `desktop/mcp/remediation_before_after.cjs`, `remediation_bundle_export.cjs`, and `remediation_fillable_form.cjs`: linear-time `aria-hidden` stripping, honest `badgeStatus`, `--allo-lv-scale` low-vision sizing + YOB/WOB SVG overrides, honest UEB Grade 1 NABCC fallback warning, clamped `rows` (`1..20`), and WCAG 2.2 AA updates.
- **Portfolio Hygiene, Audits & Target Cataloging (Waves 6–13):**
  - Created `dev-tools/audit_review_kits.cjs` (zero-dep, symlink-safe, `--json`, `--markdown`, `--fix-checksums`, separating `Clean` / `Baseline` / `Incomplete`), `dev-tools/audit_hub_axe.cjs` (offline Playwright + vendored `axe.min.js`, zero external egress), `dev-tools/export_compliance_reports.cjs`, and `dev-tools/verify_public_targets.cjs` (`--dry-run` default, allow-listed HTTPS `HEAD` only).
  - Backfilled all **9** missing USM `03_VALIDATION_SUMMARY.json` sidecars strictly from existing `05_ACCESSIBILITY_CHECK_REPORT.html` files (`5` in `usm-aiir-2026-12`, `4` in `usm-2026-12`) and restored all **5** `relativeSummaryJsonPath` pointers in `usm-portfolio-2026-12/usm_portfolio_manifest.json` (`358/358` non-null, `0` broken).
  - Built `review_kits/federal-corpus-2026-12/` (`13` docs, `14.53 MB`) and `review_kits/portland-community-2026-12/` (`5` docs, `8.25 MB`, baseline-audited with bundled `veraPDF 1.30.2` `ua1` + `ua2` + `wt1a`; `403`/oversize files skipped honestly without bypassing).
  - Cataloged **30** public ADA Title II showcase targets in `docs/public-showcase-targets.{json,md}` (`38` valid HTTPS allow-listed URLs, `0` rejected, `3` `STALE-404` landing URLs flagged, plus browser-verified direct PDF / Finalsite links and external Google Doc).
  - Added [`tests/fixtures/pdf_calibration/AT_REVIEW_CHECKLIST.md`](../tests/fixtures/pdf_calibration/AT_REVIEW_CHECKLIST.md) (`manifest.json` intentionally left empty until real human AT reviews exist).
  - Synced docs: `SKILL.md`, `README_REMEDIATION.md`, `MCPB_RELEASE.md`, `HOSTS.md`, `PRIVACY.md`, `docs/docbuilder-remediation-bridge.md`, `docs/showcase-portfolio-overview.md`.
- **Wave 14 *(completed)*:** Clean-rebuilt `07_kms_calendar_2026_27_list` (6 pp → 8 pp) to **`0` failed PDF/UA-2 checks** (`46,350` passed, `11/11` Matterhorn, `0` axe violations / `18` passes, **`740/740` = `100%` source token recall**), and cross-linked `03_usm_clery_security_report_2025` to its already-remediated twin `usm-operations-2026-12/remediated_documents/usm_ops_29/` (zero byte duplication).
- **Wave 15 *(completed)*:**
  - Added opt-in **`wtpdfDeclarations`** (`'accessibility'` → `wtpdf#accessibility1.0`, `'reuse'` → `wtpdf#reuse1.0`; allow-listed URIs only, default `[]` byte-identical) to `buildXmpPacket` & `finalizeTaggedPdfBytes` in `desktop/mcp/remediation_pdf_core.cjs`.
  - Achieved **dual `0/0`** on `07_kms_calendar_2026_27_list` via `veraPDF 1.30.2`: **`ua2: 0 rules / 0 failed (46,350 pass)`** AND **`wt1a: 0 rules / 0 failed (46,346 pass)`** (`wt1r`: only `6.1.2-1` `reuse1.0` URI intentionally omitted).
  - Proven **triple `0/0`** (`ua2` + `wt1a` + `wt1r`) live in `tests/deep_dive_wave15_wtpdf_xmp_2026_12_20.test.js` (`2/2` PASS; `mcp_matterhorn_and_stitcher`: `12/12` PASS).
  - Rendered and visually inventoried all `8` `/Figure`s on `05_kms_calendar_2026_27_1pg` and `9` on `06_kms_calendar_2026_27_2pg` (uncovering a **WCAG 1.4.1 Use of Color** defect on `06_` where dates rely solely on colored cell shading).
  - Ran `veraPDF 1.30.2` **`ua1`** baseline audit on `02_pwd_water_quality_2025` (`12` pp, `4.54 MB`, compressed `/XRef` + `/ObjStm`): **`6` rules / `149` failed checks (`56,479` pass)** — `7.1-3` (`98`), `7.3-1` (`46`), `7.21.4.2-2` (`2`), `7.1-9` (`1`), `7.1-10` (`1`), `5-1` (`1`).
- **Wave 16 *(completed)*:**
  - Plumbed opt-in `wtpdfDeclarations` into `desktop/mcp/remediation_chromium_pdf.cjs` (default byte-identical).
  - Completed the **King Middle School 2026–2027 Calendar Trilogy** (`05_`, `06_`, `07_` — see [`docs/case-study-king-middle-school-calendars.md`](case-study-king-middle-school-calendars.md)): **dual `0/0`** on `veraPDF 1.30.2` **`ua2` (`161,664` pass)** + **`wt1a` (`161,652` pass)**, **`33/33` Matterhorn**, **`0` `axe-core` violations (`73` passes)**, **`2,038/2,038` (`100%`) source token recall**, and **WCAG 1.4.1** fix via explicit text labels inside color-coded calendar cells.
  - Scoped `02_pwd_water_quality_2025` (`12` pp, `4.54 MB`, `3,612` words, `22` images, `46` `/Figure`s, `1` `/Table` w/ `0` `/TH`).
  - `portland-community-2026-12` verified: **`30/30` SHA-256 OK, `38/38` links OK, `4/4` hub `axe-core` `0` viol / `101` pass / `0` incomplete**, `3` clean / `2` baseline / `0` incomplete.
- **Wave 17 *(completed)*:**
  - Rebuilt **12-page Portland Water District 2025 Annual Water Quality Report (`02_pwd_water_quality_2025`)** to **dual `0/0`**: **`ua2: 0 rules / 0 failed (83,234 pass)`**, **`wt1a: 0 rules / 0 failed (83,230 pass)`**, **`11/11` Matterhorn**, **`0` `axe-core` violations (`26` pass, `1` incomplete)**, **`1.31 MB` (`-71%` vs `4.54 MB` source, `15` pp)**, **`0` missing numbers** (`missingNums: []`, `p11Missing: []`), and **`3,521/3,729` (`94.42%`) raw text-layer token recall** (residual `208` are `"page"` footers, split `μ`/`g` glyphs, and p. 11 faux-bold fragments).
  - Spanning contaminant tables on p. 7 (Greater Portland, 8 cols) & p. 11 (Steep Falls, 7 cols) built via `rebuildTableFromGrid()` with WCAG H43 `id`/`headers`; resolved two live Chromium ISO 32005 tagging issues (`<dl><div>` / `list-style:none` `<ul><li>` → semantic `<div class="defs"><p>`). Preserved source printings verbatim & flagged for human check (`MBTE`, `1,2 Dichloropropane`, Steep Falls **`Uranium (mg/L), 2023` w/ MCL `30`** — confirm `mg/L` vs `µg/L` with PWD).
  - Published [`docs/case-study-king-middle-school-calendars.md`](case-study-king-middle-school-calendars.md) and cleaned up obsolete `desktop/dist/scratch/wave15/`.
  - `portland-community-2026-12` now **`100%` covered**: `4` dual-`0/0` rebuilds (**`244,898` PDF/UA-2 + `244,882` WTPDF `wt1a` passed checks, `0` failed, `44/44` Matterhorn**) + `1` cross-linked remediated twin (`03_usm_clery` → `usm_ops_29`), **`33/33` SHA-256 OK, `42/42` links OK, `4/4` hub `axe-core` `0/101/0`, `5/5` compliance exports**.
  - Rebuilt local gitignored `.mcpb` (**`76.6 MB` / `80,297,206 B`**, SHA-256 **`99e441aa8c7ddd0ba9bde6b3a89b34887fee1245ad99290b561edee8afe6b8da`**, `MCPB ARTIFACT: PASS`, launcher **`5/5` PASS**), shipping Wave 15/16 `wtpdfDeclarations`. Cleaned up `desktop/dist/scratch/wave17/`.
- **Wave 18 *(completed)*:**
  - Permanently fixed **both** live Chromium ISO 32005 tagging bugs in `desktop/mcp/remediation_pdf_core.cjs`: `normalizeDefinitionListsForPdfUa(html)` (fixes `<dl>`/`<dl><div>` `Table 5. Document-Span`) and deterministic `/LI -> /LBody` struct-tree normalizer inside `finalizeTaggedPdfBytes` with `/ParentTree` updates (fixes `list-style: none` `LI-Span`/`LI-P` & `8.2.5.25`); added additive `wtpdfDeclarations` parsing in `inspectPdfTagTreeMatterhorn`. Verified **`16/16` PASS** live across `deep_dive_wave18_iso32005` (`2/2`), `mcp_matterhorn_and_stitcher` (`12/12`), and `deep_dive_wave15` (`2/2`).
  - Turned `portland-community-2026-12` into AlloFlow's **first full multi-format dual-`0/0` showcase kit**, adding offline **Large Print (`18pt` HTML + `--allo-lv-scale` toolbar)**, **Markdown (`.md`)**, and **uncontracted UEB Grade 1 NABCC Braille (`.brf`)** across all `4` rebuilt docs (exact BRF dropped-char counts & warnings recorded in each `03_VALIDATION_SUMMARY.json` `altFormats.brf`: PWD `116`, KMS 1pg `84`, KMS 2pg `89`, KMS list `47`).
  - Rebuilt `portland-community-2026-12` hub (`showcase_summary.json` stale `newFailedChecks: 4` corrected to **`0` failed / `244,898` passed** directly from `03_VALIDATION_SUMMARY.json`): **`13.90 MB`, `48` files, `47/47` SHA-256 OK, `66/66` links OK, `4/4` hub `axe-core` `0/101/0`**.
  - Published [`docs/case-study-portland-water-district-2025-ccr.md`](case-study-portland-water-district-2025-ccr.md) and refreshed [`docs/showcase-portfolio-overview.md`](showcase-portfolio-overview.md).
- **Wave 19 *(completed)*:**
  - Upgraded `review_kits/federal-corpus-2026-12/` to **Wave 18/12 parity**: generated offline `05_LARGE_PRINT_18PT.html`, `06_BRAILLE_GRADE1.brf` (honest `fallback-nabcc` stats recorded in `03_ACCESSIBILITY_REPORT.json`, e.g., English UDHR `0` dropped, Spanish UDHR **`208`** dropped `ó á í é ú ñ`, USGS Water Cycle **`702`** dropped), and `07_MARKDOWN.md` for all `6` remediated federal docs (`7` pending baseline docs untouched); rebuilt hub w/ `aria-sort` + formula-safe `Export CSV` → **`16.90 MB`, `64` files, `63/63` SHA-256 OK, `92/92` links OK, `4/4` hub `axe-core` `0/101/0`**.
  - Verified Wave 2–21 regression (**`36/37` in Vitest**, `7/8` files green; `deep_dive_wave2` `6/6`, `wave4` `8/8`, `wave6_engine` `4/4`, `wave7` `5/5`, `wave8_wtpdf` `2/2`, `wave9` `4/4`, `wave12` `3/3`, `remediation_wave21` `4/5` PDF/UA `0/0` incl. AcroForm & RTL). Standalone **`Wave 23` EPUB 3.3** probe (`w23_probe.cjs`, `150.5s`, exceeding the `120s` Vitest cap due to cold JVM/Ace wall time): **`stem.epub` `0/0/0` EPUBCheck + `0/0` Ace** AND **`rtl.epub` `0/0/0` EPUBCheck + `0/0` Ace**. *(Recommended follow-up: bump `remediation_wave21:327` timeout `120000 → 240000`.)*
  - Rebuilt **Wave 19 local gitignored `.mcpb`** (shipping Wave 18 ISO 32005 fixes + `wtpdfDeclarations` parser): **`76.6 MB` (`80,298,455 B`)**, SHA-256 **`2df858403ca5d45afc5e067d18551a35d31ef17a6e4b01ade6d79447557915a5`**, `MCPB ARTIFACT: PASS`, launcher + source-bytes **`14/14` runnable PASS** (`1` host-skipped symlink test).

- **Wave 20 *(completed)*:**
  - **Bilingual side-by-side alignment & scroll sync (`desktop/mcp/multilingual_translation_kit.cjs`):** stripped non-content English reader/audio/download/low-vision toolbars (`#allo-reader-bar`, `.alloflow-audio-downloads`, `.allo-ka-bar`, `[data-allo-low-vision-bar]`, etc.) from `#allo-bi-en-body`; added sticky header with toggleable **Sync scroll** control (`#allo-bi-sync-btn`, `aria-pressed="true"`) aligning matching `<section>`/`<article>`/slide or heading anchors via piecewise linear interpolation, bottom-spacer room for shorter source decks, and `min-width: 0` grid safety (preserving `@media print` test contract). Verified live in Chromium (`tests/deep_dive_wave20_bilingual_sync_2026_12_20.test.js` `2/2` + `tests/multilingual_translation_kit.test.js` `7/7`: `0 px` delta on slide 5 in 10-slide run, `<= 4 px` on slides 5 & 8 in 12-slide run, `0` `axe-core` WCAG 2.2 AA violations).
  - **Remote MCP P0 staging fix (`services/alloflow-remote-mcp/`):** added missing required `desktop/mcp/source_masthead_extractor.cjs` to `baseSourceFiles` in `scripts/stage-runner.cjs`, updated stale PDF/UA-1 tool description in `src/pilot-server.ts:221`, re-staged `123` runner dependencies & refreshed `src/runner-release-contract.ts` (`stage-runner.cjs --check` PASS, `tsc --noEmit` PASS, **`184/184`** runnable tests across `23/23` suites; `2` worker suites require optional `workerd` binary absent on this Windows host).
  - **Full `Wave 21–23` green in Vitest:** bumped `tests/remediation_wave21_complex_pdfua_hardening.test.js:327` timeout `120000 → 240000` ms and verified **`5/5` PASS** (`62.1s`, incl. `Wave 23` EPUBCheck 5.3.0 `0/0/0` + DAISY Ace 1.4.6 `0/0` in `32.8s`).
  - **Wave 20 `.mcpb` snapshot:** `76.6 MB` (`80,300,260 B`), SHA-256 `08d4b773ee53009665061f64492707cdf02f1fb2d270e3f2f3c9e921f384af29`, committed on `release/mcpb-v0.14.0` (`39b4309582`).
- **Wave 21 *(completed)*:**
  - **Fallback BRF typography & diacritic honesty (`desktop/mcp/remediation_bundle_export.cjs`):** added safe typographic normalization (smart quotes w/ directional open/close, en/em dashes, ellipsis, NBSP/soft hyphen/ZWSP, bullet, `1/2`, `1/4`, `3/4`) and NFD Latin diacritic simplification with explicit `diacriticsSimplified` counter + honest transcriber warning (matching `document_exporters_module.js`), while keeping `©` and non-Latin scripts honestly dropped. Measured on real corpus HTML: **`02_ohchr_udhr_spanish` `208 → 0` dropped** (`208` diacritics transparently reported), **`13_usgs_water_cycle` `702 → 371` (`-47.2%`)**, **`02_pwd_water_quality_2025` `116 → 90` (`-22.4%`)**.
  - **Remote MCP WTPDF & ISO 32005 capability parity (`services/alloflow-remote-mcp/`):** added additive `WTPDF_PROFILES = ["wt1a", "wt1r"]` (`wtpdfProfiles`) and `iso32005Normalization: true` to `src/pilot-capabilities.ts` (and optional Zod fields in `src/pilot-server.ts`), keeping `independentPdfUaValidation: true` strictly distinct. Verified `tsc --noEmit` PASS + **`21/21`** tests (`pilot-capabilities`, `wave12-remote-hardening`, `wave9-worker-resilience`, `release-contract`).
  - **Regressions:** `tests/deep_dive_wave21_brf_typography_2026_12_20.test.js` **`3/3`**, `deep_dive_p0_fixes` **`9/9`**, `mcp_pipeline_enhancements` **`24/24`**, `mcp_pipeline_upgrades_1_5` **`9/9`**.
  - **Final `v0.14.0` `.mcpb` rebuilt & boot-verified:** `76.6 MB` (`80,300,912 B`), SHA-256 **`e6e9a5fde5e56b63d1fa5d2c5fed58e20f869543e57f5f0f7ce988fadf8d0467`**, `MCPB ARTIFACT: PASS` (`50` tools, `59` hashed vendor files, HTTP transport probed).

## Key Verified Metrics (as of Wave 21)

| Metric | Verified Value |
| --- | --- |
| Playwright-only Ace runtime | **`54.40 MB`** *(down `-25.81 MB` after removing Puppeteer)* |
| MCP `tools/list` payload | **`62,120 B`** *(50 tools; headroom under `65,000 B` cap)* |
| Local `.mcpb` artifact (`v0.14.0`, gitignored) | **`76.6 MB`** (`80,300,912 B`; unpacked `145.9 MB`; `3,811` files; **`59`** hashed vendor files; `MCPB ARTIFACT: PASS`) |
| Local `.mcpb` SHA-256 (`v0.14.0`) | `e6e9a5fde5e56b63d1fa5d2c5fed58e20f869543e57f5f0f7ce988fadf8d0467` |
| Launcher + source-bytes tests (`node --test`) | **`14/14` runnable PASS** (`15` total, `0` fail, `1` host-skipped symlink test; stdio boot + SHA-256 `22,693.1ms`) |
| USM validation JSON normalization | **`362/362` clean** (`0` parse errors; `usm-portfolio` manifest `358/358` non-null) |
| Review kit integrity (`audit_review_kits.cjs`) | **`12/12` kits (`100%`) `SHA256SUMS.txt` OK**, **`0` broken local links**, **`1,045.30 MB` (`55.3%` MP3)**, **`366` clean / `1` cross-linked / `0` incomplete** (`portland-community`: `47/47` SHA-256, `66/66` links; `federal-corpus`: `63/63` SHA-256, `92/92` links) |
| Dual PDF/UA-2 + WTPDF 1.0 (`portland-community-2026-12`, 4 PDFs) | **`ua2: 0/0` (`244,898` pass)**, **`wt1a: 0/0` (`244,882` pass)**, **`44/44` Matterhorn**; `PWD 2025 CCR` **`1.31 MB` (`-71%`)**, `0` missing numbers; `KMS Trilogy` **`2,038/2,038` (`100%`)** recall |
| Triple `0/0` test proof (`deep_dive_wave15_wtpdf_xmp`) | **`2/2` PASS** (`ua2: 0/0`, `wt1a: 0/0`, `wt1r: 0/0`); `mcp_matterhorn_and_stitcher`: **`12/12` PASS** |
| Offline `axe-core` hub sweep (`audit_hub_axe.cjs`, WCAG 2.2 AA) | **`12/12` kits (`28/28` hub pages): `0` violations, `592` passes, `32` incomplete (legacy hubs only; `0` on `federal-corpus` & `portland-community`, `101` passes each), `0` blocked external, `0` console errs** |
| Native WTPDF 1.0 profiles | `wt1a` (Accessibility) & `wt1r` (Reuse) via bundled `veraPDF 1.30.2` |
| Compliance batch export (`portland-community-2026-12`) | `5/5` docs exported (`16` gitignored files: EARL + SARIF + OpenACR + `summary.json`) |
| Targeted showcase/audit Vitest (Wave 12) | **`10/10` PASS** (`deep_dive_wave12`: `3/3`, `deep_dive_wave9`: `4/4`, `deep_dive_wave7_showcase`: `3/3`) |

## Working-Tree Isolation — Files NOT Belonging to This Work

`git status -s` currently shows **154 modified tracked files** plus untracked items shared across concurrent sessions. **Never run `git add -A` or `git commit -a`.** If authorized to commit Waves 1–19, **leave these unrelated uncommitted changes untouched**:

- **Root & `desktop/web-app/public` UI / i18n / packets / STEM / SEL / test-prep work:**
  - `AlloFlowANTI.txt`, `desktop/web-app/src/AlloFlowANTI.txt`
  - `a11y-audit/sel_hub_wcag_audit.{json,md}`, `a11y-audit/sel_tool_ui_a11y_audit.json`
  - `lang/*` & `desktop/web-app/public/lang/*` (19 locale files + `manifest.json` each)
  - `packets-*`, `packets_*` & `desktop/web-app/public/packets-*`, `desktop/web-app/public/packets_*`
  - `sel_hub/sel_tool_advocacy.js` & `desktop/web-app/public/sel_hub/sel_tool_advocacy.js`
  - `stem_lab/stem_tool_{birdlab,music,printingpress}.js` & `desktop/web-app/public/stem_lab/*`
  - `test_prep/*`, `test_prep_hub_{module.js,source.jsx}` & `desktop/web-app/public/test_prep/*`, `desktop/web-app/public/test_prep_hub_module.js`
  - `ui_strings{,_boot,_core}.js` & `desktop/web-app/public/ui_strings{,_boot,_core}.js`, `i18n_src/en/core/_shared.json`
  - `view_{canvas_recovery_dialog,header,live_lesson_run,misc_panels}_{module.js,source.jsx}` & `desktop/web-app/public/view_*_module.js`
  - `desktop/web-app/src/App.jsx`, `desktop/web-app/src/story_trail_cottage.jsx`
  - `dev-tools/check_cdn_pins.cjs`, `dev-tools/check_export_hygiene.cjs`, `dev-tools/check_packets_a11y.cjs`, `dev-tools/i18n/cmd_hand_source_audit/_summary.json`, `dev-tools/i18n/cmd_ui_reuse/_summary.json`
- **Unrelated web-app test files:**
  - `tests/adventure_runtime_regressions.test.js`, `tests/assess_option_feedback_edits.test.js`, `tests/e2e/udl-guide-a11y.spec.ts`, `tests/header_compact.test.js`, `tests/header_nav_i18n.test.js`, `tests/packets_story_trail_2026_12_18.test.js`, `tests/story_trail_react_bridge_2026_12_18.test.js`, `tests/tour_overlay_mobile_header.test.js`, `tests/view_header_reflow_a11y.test.js`
- **Unrelated untracked files:**
  - `GEMINI-START-HERE-AlloFlow-UI-UX.md`, `GEMINI-START-HERE-AlloFlow-UI-UX.zip`

*(Note: verify `git branch --show-current` before any authorized commit — `AGENTS.md` designates `staging` as the active development branch.)*

## Release Checklist (Once User Authorizes Version & Publication)

Choose **`0.13.9`** (patch) if shipping as incremental reliability/tooling fixes, or **`0.14.0`** (minor — recommended given EARL/SARIF/OpenACR exports, native WTPDF `wt1a`/`wt1r`, Playwright-only Ace runtime, CSV export, and `audit_*` tooling).

1. **Completed (`2026-12-20`):** Bumped `tests/remediation_wave21_complex_pdfua_hardening.test.js:327` timeout `120000 → 240000` so standalone `Wave 23` EPUBCheck+Ace (`150.5s`) passes comfortably inside Vitest without cold-JVM flake.
2. **Completed (`2026-12-20`):** Bumped the 6 version-pinned files (`0.13.8 → 0.14.0`) plus `tests/remediation_wave20_ui_and_release.test.js` parity assertions (`desktop/mcp/manifest.json` is generated at build time, not committed):
   - `desktop/mcp/connector_version.cjs` (`module.exports = '0.14.0';`)
   - `desktop/mcp/launcher/package.json` (`"version": "0.14.0"`)
   - `desktop/mcp/runtime/package.json` (`"version": "0.14.0"`)
   - `desktop/mcp/runtime/package-lock.json` (lines 3 & 9 updated to `"0.14.0"`)
   - `desktop/mcp/MCPB_RELEASE.md` (added `## What's new in 0.14.0` above `0.13.8`)
   - `desktop/mcp/PILOT_GUIDE.md` (updated line 3 date to `2026-12-20` and `v0.14.0`)
3. **Completed (`2026-12-20`):** Rebuilt & verified final `v0.14.0` `.mcpb` (`80,300,912 B`, SHA-256 `e6e9a5fde5e56b63d1fa5d2c5fed58e20f869543e57f5f0f7ce988fadf8d0467`, `MCPB ARTIFACT: PASS`), including Waves 20–21 enhancements.
4. **Local branch commit (`release/mcpb-v0.14.0`):** Created via isolated temporary `GIT_INDEX_FILE` off `main` (`HEAD` and shared index preserved; unrelated dirty files untouched).
5. **Tag & release (only with explicit user authorization):** merge/cherry-pick to target branch and push tag `mcpb-v0.14.0` (matches `tags: ['mcpb-v*']` in `.github/workflows/mcpb-release.yml`; note `main` pushes also trigger `deploy-cloud-targets.yml`, `indexnow.yml`, and `security-safeguards.yml`).

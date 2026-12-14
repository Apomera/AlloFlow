# Document Remediation Pipeline — Future Enhancements Backlog

**Created:** 2026-12-14  
**Context:** Captured during the 90-document Portland Public Schools ADA Title II remediation showcase and Round 14 release (`main`).

---

## 1. 16:9 Landscape Slide-Deck Preset for `clean_rebuild` PDF/UA-2 — ✅ IMPLEMENTED (2026-12-14, Round 14)

**Status:** Shipped in `desktop/mcp/remediation_pdf_core.cjs`, `desktop/mcp/remediation_chromium_pdf.cjs`, `desktop/mcp/remediation_headless_driver.cjs`, `desktop/mcp/alloflow-remediation-mcp-stdio.cjs`, `remediation_modules/pipeline/02_office_and_pdf_extractors.js`, and `remediation_modules/pipeline/03b_core_fix_loop.js`, with unit + schema tests in `tests/round14_slide_deck_16x9_preset.test.js` and live PDF/UA-2 re-exports of the PPS slide-deck samples (`03_prek_parent_u_2` and `72_rsu57_budget_presentation_25_slides`).

**Origin:** Observed on long presentation PDFs such as `03_prek_parent_u_2` (*Pre-Kindergarten Program and Application Process*, 19-slide Google Slides export) and `72_rsu57_budget_presentation_25_slides` (*RSU #57 2025-2026 Budget Review Session*, 26-slide deck).

**Current behavior (by design):**
- `clean_rebuild` PDF/UA-2 intentionally reflows slide exports into a portrait, reading-order HTML/PDF document (`H1` -> `H2` per slide, high contrast, accessible tables, alt-tagged figures) so screen-reader, low-vision, and mobile users can read cleanly without scattered 16:9 layout boxes.
- `original_layout` PDF/UA-1 keeps the exact original 16:9 slide pages pixel-for-pixel and tags them in place when visual deck fidelity is required.

**Proposed enhancement:**
Add a **16:9 Landscape Slide Deck Preset** inside `clean_rebuild` PDF/UA-2 mode so remediated slide decks can preserve the visual feel of presentation slides *and* pass full PDF/UA-2 (ISO 14289-2) validation at the same time:

1. **Auto-detection & opt-in flag:**
   - Detect landscape slide decks during PDF intake (e.g., majority of pages with aspect ratio `width / height >= 1.3`, common 16:9 `960x540` / `720x405` / `13.333in x 7.5in` or 4:3 `10in x 7.5in` page dimensions, plus low-to-moderate word density per page).
   - Expose an explicit layout preset option (`layoutPreset: 'auto' | 'document' | 'slides_16x9'`) across the MCP (`pdf_remediate`, `pdf_finalize_edited_html`, `export_tagged_pdf`) and the browser/desktop remediation dialog.
2. **HTML & Print CSS (`@page`) structure:**
   - Render each logical slide as a semantic `<section class="allo-slide" aria-labelledby="slide-N-title">` with a clean `<h2>` slide title, structured body/bullet/table/figure grid, subtle slide number metadata, and `break-after: page; page-break-after: always;`.
   - Use `@page { size: 13.333in 7.5in; margin: 0.45in; }` (16:9 landscape) with balanced two-column/card slide typography, generous contrast (`>= 7:1` body text, crisp accent headers), and automatic overflow handling so dense slides cleanly continue onto a labeled `(continued)` slide rather than clipping text.
3. **HTML companion responsiveness:**
   - Keep the companion HTML responsive for WCAG 1.4.10 Reflow (`320px` mobile width stacks cleanly into vertical slide cards with zero horizontal overflow), while `@media print` applies the 16:9 slide-deck pagination for Chromium's tagged PDF/UA-2 export.
4. **Verification gates:**
   - Verify `0` veraPDF PDF/UA-2 failures, `0` axe-core violations, `0` IBM Equal Access failures, `0 px` reflow overflow at `320px`, and Visual QA check confirming zero clipped slide content.
   - Add a regression test fixture using a multi-slide 16:9 presentation PDF.

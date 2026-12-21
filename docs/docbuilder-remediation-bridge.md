# Document Builder ↔ Remediation Edit Bridge

AlloFlow uses a **hybrid two-tier architecture** for accessible document editing rather than forcing every remediated HTML file through a full JSON round-trip.

## Why Hybrid (Not Full JSON Replacement)?

- Full HTML → JSON → HTML conversion risks dropping inline `<span lang="…">`, `data-allo-source-crop`, MathML `<math alttext="…">`, or exact token parity enforced by `pdf_finalize_edited_html`.
- Conversely, structural defects (landmarks, spanning tables, callouts, footnotes, reading direction) benefit from the same WCAG-by-construction guarantees built into `doc_builder_renderer_module.js`.

## Tier 1 — Zero-Rewording Structural Ops (`edit_accessible_html`)

Implemented in `desktop/mcp/accessible_html_edit.cjs` (**18 ops**; never rewords prose):

| Category | Operations |
| --- | --- |
| Headings & Flow | `set_heading_level`, `make_paragraph`, `move_element`, `delete_element`, `set_title` |
| Semantics & Landmarks | `set_landmark`, `set_semantic_role` (`blockquote`, `callout`, `footnote`, `endnote`, `div`, `p`), `set_language`, `set_dir` |
| Lists & Links | `make_list`, `list_to_paragraphs`, `set_list_start`, `set_link_attributes` (safe URL schemes only) |
| Media & Tables | `set_alt_text`, `set_table_header`, `set_table_caption`, `build_table_headers_ids` (2D WCAG H43 `id`/`headers`), `wrap_wide_table` (idempotent focusable scroll region) |

## Tier 2 — Lossless Structured-Block & Table-Grid Helpers

Exported from `desktop/mcp/accessible_html_edit.cjs` for targeted block inspection and WCAG-by-construction rebuilds:

- **`extractDocumentBuilderBlocks(html, DOMParserCtor)`** — emits `alloflow.docbuilder_blocks.v1` JSON compatible with `doc_builder_renderer_module.js`. Recursively descends into plain `<section>` / `<article>` / `<div>` wrappers inside `<main>` (up to depth 12) so nested headings, paragraphs, lists, and tables stay structured; exotic wrappers (`data-allo-*`, `dir`, `lang`, `role`, `aria-*`, `hidden`, `tabindex`, microdata, or direct inline text) and complex subtrees (nested lists, spanning tables, figures without LaTeX) are preserved verbatim as `rawhtml` blocks, tracked via `stats.rawFallbackBlocks` and `stats.roundTripSafe`.
- **`extractTableGridFromHtml(html, selectorOrIndex, DOMParserCtor)`** — extracts a single `<table>` into the neutral `{ caption, rows: [{ section, cells: [{ text, isHeader, colspan, rowspan, scope }] }] }` grid shape (supporting `head`, `body`, and `foot` / `<tfoot>` sections) without altering surrounding prose.
- **`rebuildTableFromGrid(grid, opts)`** — validates 2D `colspan`/`rowspan` occupancy (rejecting ragged, overlapping, or out-of-bounds grids), picks AA `>=4.5:1` header foreground colors against custom hex `headerBg`, escapes text with the same safe inline allow-list as `DocBuilderRenderer`, renders `<thead>`/`<tbody>`/`<tfoot>` semantically (wiring `<tfoot>` `<th scope="row">` into `headers`), validates explicit `scope` and WCAG H43 `id`/`headers` whenever spans or multi-row headers exist, and wraps tables with 8+ effective columns in a keyboard-focusable labeled scroll region.

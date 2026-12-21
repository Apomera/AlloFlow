FEDERAL & MULTILINGUAL PUBLIC CORPUS — ALLOFLOW SHOWCASE KIT (2026-12)
======================================================================

Open 00_START_HERE.html (or index.html) in Chrome, Edge, or Safari.
Included: 13 public benchmark PDFs copied from mcp-testing/corpus/ (omitting
36-76 MB NASA Artemis and NIST HB44 files to keep the kit lean).

- 6 documents include prior portable PDF/UA-1 runs (HTML + tagged PDF +
  before/after screen-reader transcript + raw accessibility report JSON)
  PLUS Wave 19 offline alt-formats (Large Print 18pt HTML w/ --allo-lv-scale,
  uncontracted UEB Grade 1 NABCC Braille .brf, and semantic Markdown .md):
  ohchr-udhr-english (recall 1.0), ohchr-udhr-spanish (recall 1.0),
  ed-parent-guide-idea (recall 1.0, baseline 5 failed rules),
  uscis-civics-100q (recall 0.7628 — review required),
  fda-nexium-prea-letter (recall 0.9099 — review required),
  usgs-water-cycle (recall 0.9685 — review required; matched sha256 d0a3b0660637).
  Check-level counts remain honestly unrecorded ("Validator result unavailable")
  because those portable reports record rule counts, not veraPDF check counts.
  Braille (.brf) note: Fallback uncontracted UEB Grade 1 NABCC only (no Grade 2
  contractions, accented-letter tables, or tactile formatting). Check each doc's
  03_ACCESSIBILITY_REPORT.json altFormats.brf for exact droppedCharacters counts.
- 7 documents are Baseline Source (Pending Remediation): Hebrew/Persian/Urdu
  RTL UDHR PDFs, fillable IRS Form 1040, 1913 & 1954 historical scans,
  and NCES Condition of Education tables.

Hub features: Wave 12 remediation_showcase_builder.cjs (aria-sort column headers,
formula-safe Export CSV, / search shortcut, empty-state row, honest N/A badges).
Run `sha256sum -c SHA256SUMS.txt` from inside this folder to verify integrity.
All automated outputs are advisory pre-screens; human AT review is required.

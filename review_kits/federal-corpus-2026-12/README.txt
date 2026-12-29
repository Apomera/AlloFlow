FEDERAL & MULTILINGUAL PUBLIC CORPUS — ALLOFLOW SHOWCASE KIT (2026-12)
======================================================================

Open 00_START_HERE.html (or index.html) in Chrome, Edge, or Safari.
Included: 13 public benchmark PDFs copied from mcp-testing/corpus/ (omitting
36-76 MB NASA Artemis and NIST HB44 files to keep the kit lean).

CURRENT STATUS: 10 REMEDIATED (PDF/UA-1) · 3 RTL BASELINE PENDING
-----------------------------------------------------------------
- 6 documents include portable PDF/UA-1 runs (Accessible HTML + Tagged PDF/UA-1
  + Before/After Screen-Reader Transcript + Accessibility Report JSON) PLUS
  offline alt-formats (Large Print 18pt HTML, UEB Grade 1 NABCC Braille .brf,
  and semantic Markdown .md):
  01. 01_ohchr_udhr_english — UDHR English (recall 1.0)
  02. 02_ohchr_udhr_spanish — UDHR Spanish (recall 1.0)
  06. 06_ed_parent_guide_idea — U.S. Dept. of Education (OSEP) Dear Colleague
      Letter on IEP Translation in T.R. v. School District of Philadelphia
      (June 14, 2016; Title VI & EEOA; recall 1.0). Legacy corpus folder slug
      retained for URL stability.
  07. 07_uscis_civics_100q — USCIS 100 Civics Questions & Answers (recall 0.7628
      due to consolidated repeated footers — review required)
  08. 08_fda_nexium_prea_letter — FDA Nexium PREA Regulatory Letter (recall 0.9099
      in portable report; 100% unique source tokens present — review required)
  13. 13_usgs_water_cycle — USGS General Information Product 17: "The Life Cycle
      of a Mineral Deposit—A Teacher's Guide for Hands-On Mineral Education
      Activities" (Frank, Galloway & Assmus, 2005; recall 0.9685 — review
      required). Legacy corpus folder slug retained for URL stability.
  Note: Those 6 portable reports record 0 failed PDF/UA-1 rules (without
  check-level counts).

- 4 documents include portable PDF/UA-1 unsigned draft extractions with full
  veraPDF PDF/UA-1 check-level counts (466,408 passed checks / 0 failed):
  09. 09_irs_f1040_form — IRS Form 1040 (born-digital tables, 58,958 passed;
      229 AcroForm fields in original — human form/table review required)
  10. 10_irs_f1040_1913_scan — IRS Form 1040 (1913 historical return, born-
      digital vector/text, 37,663 passed — human proof/table review required)
  11. 11_irs_f1040_1954_scan — IRS Form 1040 (1954 historical image scan,
      offline Tesseract WASM draft OCR ~85% confidence, 19,854 passed — human
      line-item proofreading against 00_ORIGINAL_SOURCE.pdf required)
  12. 12_nces_condition_of_education — NCES Condition of Education (54 pp,
      349,933 passed — draft tables & visuals require human review)

- 3 documents are Baseline Source (Pending OCR / Native-Language Remediation):
  03. 03_ohchr_udhr_hebrew — Hebrew RTL (broken ToUnicode CMap; 0 Hebrew Unicode)
  04. 04_ohchr_udhr_persian — Persian/Farsi RTL (image scan; 0 Persian Unicode)
  05. 05_ohchr_udhr_urdu — Urdu Nastaliq RTL (pure image scan; 0 text)
  Each folder includes 01_OCR_PENDING_NOTE.txt documenting why no text was
  fabricated.

Run `sha256sum -c SHA256SUMS.txt` from inside this folder to verify integrity.
All automated outputs are advisory pre-screens; human AT review is required.

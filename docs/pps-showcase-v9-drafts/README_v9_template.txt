ALLOFLOW DOCUMENT ACCESSIBILITY SHOWCASE — PORTLAND PUBLIC SCHOOLS (v9 TEMPLATE)
================================================================================

Replace every [FROM V9 MANIFEST] token automatically from showcase_manifest.json
before distributing — never hand-edit counts.

Open  index.html  (or  00_START_HERE.html)  in Chrome, Edge, or Safari.
Contains [FROM V9 MANIFEST: totalDocs] unique public Portland Public Schools
documents (zero student data; zero premature legal compliance stamps):
  - Active Tier 1 vital docs:     [FROM V9 MANIFEST: t1Count]
  - Active Tier 2 core docs:      [FROM V9 MANIFEST: t2Count]
  - Active Tier 3 long-tail docs: [FROM V9 MANIFEST: t3Count]
  - Archive candidates (§35.201): [FROM V9 MANIFEST: archiveCount]
  - External/third-party docs:    [FROM V9 MANIFEST: externalCount]
  - Fillable AcroForm PDFs:       [FROM V9 MANIFEST: formCount] ([FROM V9 MANIFEST: widgetCount] widgets)
  - Multilingual Wave 1 core:     [FROM V9 MANIFEST: wave1Count] active vital docs x 12 languages

Key Package Pages:
  - 01_EXECUTIVE_SUMMARY_FOR_PPS_LEADERSHIP.html
  - 03_TRIAGE_AND_MULTI_YEAR_ROADMAP.html
  - 04_FPPS_USM_ROUX_FUNDING_BRIEF.html
  - REQUEST_ACCESSIBLE_COPY.html       (28 CFR § 35.160 pull-forward request form)
  - REVIEWER_CHECKLIST_AND_RUBRIC.html (2-page fellow & bilingual reviewer rubric)
  - FINALSITE_UPLOAD_MANIFEST.html     (replace in place; Day-1 CMS CSV fills gaps)
  - multilingual/00_START_HERE.html    (browser-only Edit & Sign Off drafts)

Verification Gate:
  audit_pps_v9_gate.cjs status: [PASS: 0 P0 blockers / date]
  Automated checks (veraPDF PDF/UA-2, axe-core, IBM Equal Access, Dec 19 source
  checks) validate machine-checkable rules only. Every document remains UNSIGNED
  until an authorized human reviewer approves it for publication.

Software: AlloFlow (GNU AGPL v3, $0 donation) · Public files only · noindex active.

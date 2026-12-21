# Public ADA Title II Showcase Targets Backlog

Curated on `2026-12-20` to fill AlloFlow's showcase coverage gaps beyond higher education (`usm-*` currently represents 358 of 398 doc folders across `review_kits/`): municipal Title II finance/voting, public transit timetables & paratransit, multilingual/RTL K–12 procedural safeguards, fillable library/accessibility forms, drinking-water Consumer Confidence Reports (CCRs), and state DOT ADA plans.

> **Verification & privacy reminder:** Before downloading or remediating any target, confirm the final URL resolves with **HTTP 200** to an official public document (no login, no student/patient/personal PII, and no bot-gate bypass). Automated remediation outputs remain advisory pre-screens requiring human assistive-technology review.

## URL Honesty Key
- **`VERIFIED-PDF`** — Direct `.pdf` URL(s) confirmed in host-verified browser inspection (`Public PDF Link Inspector`, HTTP `200`).
- **`VERIFIED-DOWNLOAD`** — Direct CMS download endpoint (e.g., Finalsite `/fs/resource-manager/view/...`) confirmed in host-verified browser inspection.
- **`RAW-SUM`** — Exact PDF/DocumentCenter URL emitted verbatim in web-search summary text; verify HTTP 200 and final content type before fetching.
- **`LANDING`** — Official landing page hosting the PDF download link(s).
- **`REDIRECT`** — Search returned only an opaque grounding redirect; fetch directly from the official `LANDING` page instead.
- **`STALE-404`** — Landing URL returned HTTP `404` during host-verified browser inspection; locate the updated URL before fetching.

## Ranked Target Backlog (30 Targets Total)

| Rank | Gap / Archetype | Document Title & Year | Org / Domain | Languages / Notes | URL Status & Exact Returned Link |
| ---: | --- | --- | --- | --- | --- |
| 1 | Municipal / Dense spanning fiscal tables | Annual Comprehensive Financial Report — Fiscal Year 2025 (PDF) | City of Portland, ME (`portlandmaine.gov`) | EN; spanning GAAP/ACFR tables, footnotes, charts | `RAW-SUM`: `https://www.portlandmaine.gov/DocumentCenter/View/16843/Annual-Comprehensive-Financial-Reports-Fiscal-Year-2025-PDF` · `LANDING`: `https://www.portlandmaine.gov/1120/Annual-Comprehensive-Financial-Reports-A` |
| 2 | Multilingual / RTL + IDEA Parent Guide | Maine DOE Special Education Procedural Safeguards (MUSER / IDEA Part B) | Maine DOE (`maine.gov`) | EN + **Arabic (RTL), French, Somali, Spanish, Portuguese, Chinese, Kinyarwanda, Lingala, Swahili, Vietnamese** | `LANDING`: `https://www.maine.gov/doe/learning/special-education/resources` (also `https://www.maine.gov/doe/specialservices/resources`); direct PDF returned as `REDIRECT` only |
| 3 | Fillable form / Public Library accessibility | NLS Application for Free Library Service (Individuals & Institutions, Fillable PDFs) | Library of Congress NLS (`loc.gov/nls`) | EN + ES twin; 4-page fillable AcroForm + print-disability certification | `LANDING`: `https://www.loc.gov/nls/how-to-enroll/apply-for-nls-services/` · `https://www.loc.gov/nls/how-to-enroll/apply-for-nls-services/application-in-english-and-spanish/` (`RAW-SUM` showed conflicting `2023/08` vs `2021/08` dates — grab from `LANDING`) |
| 4 | Transit / Disability fillable form | RTP ADA Complementary Paratransit Application (Parts 1–8 + Release + Provider Verification) | Regional Transportation Program / GP METRO (`rtprides.org` / `gpmetro.org`) | Pair with GP METRO multilingual notices (AR/SO/ES/FR/PT) | `LANDING`: `https://www.rtprides.org/catch-a-ride/` (PDF returned as `REDIRECT` only) |
| 5 | Transit / Dense timetable + Civil Rights | GP METRO BREEZ Brochure, Title VI Program, 2026 Operating Budget, 2025 Operating & Capital Budget | Greater Portland METRO (`gpmetro.org`) | Multi-column express timetable + Title VI notices + transit budget tables | `LANDING`: `https://www.gpmetro.org` (all 4 PDFs returned as `REDIRECT` only) |
| 6 | Municipal / Budget Book (FY25/FY26) | City of Portland Budget Book FY2026 & FY2025 | City of Portland, ME (`portlandmaine.gov`) | Note: Portland, ME uses web accessibility page + PDAC rather than a standalone ADA Transition Plan PDF | `LANDING`: `https://www.portlandmaine.gov/` (Finance Budget Books page; raw PDF link `REDIRECT` only) |
| 7 | K–12 / District Budget Books (FY25/FY26) | Portland Public Schools FY2026 Approved Budget ($171.8M) & FY2025 Approved Budget | Portland Public Schools, ME (`portlandschools.org`) | Real Maine K–12 budget book & fiscal tables | **`STALE-404`** (`LANDING` returned `404` in browser; `405` on `HEAD`): `https://portlandschools.org/departments/finance/budget-books` · alternates: `https://portlandschools.org/departments/finance/fy-2026-budget-development-materials` · `https://portlandschools.org/departments/finance/fy-2025-budget-development-materials` |
| 8 | Utilities / Water Quality CCR | Portland Water District 2025 Annual Water Quality Report (2024 data) & Archive | Portland Water District (`pwd.org`) | Contaminant tables, MCL/MCLG footnotes, infographic layout | **`VERIFIED-PDF`** (HTTP `200`): `https://www.pwd.org/wp-content/uploads/2025/05/2025_Annual_Water_Quality_Report.pdf` · `LANDING` (HTTP `200`): `https://www.pwd.org/publications/2025-annual-water-quality-report` (`https://www.pwd.org/2025-annual-water-quality-report`), `https://www.pwd.org/publications/2024-annual-water-quality-report`, `https://www.pwd.org/water-quality` |
| 9 | Utilities / Regulatory PDF (PFAS PN) | EPA PFAS Notifications to Consumers: Quick Reference Guide (`EPA 810-F-25-016`, Jan 2025) | U.S. EPA (`epa.gov`) | Tier 2/3 drinking-water public notice matrices | `RAW-SUM`: `https://www.epa.gov/system/files/documents/2025-01/pfas-notifications-to-consumers-quick-reference-guide.pdf` · `LANDING`: `https://www.epa.gov/sdwa/and-polyfluoroalkyl-substances-pfas-national-primary-drinking-water-regulation-npdwr` |
| 10 | Utilities / Regulatory PDF (CCR Rule) | EPA Consumer Confidence Report Rule: A Quick Reference Guide (`EPA 816-F-09-009`) | U.S. EPA (`epa.gov`) | Regulatory quick-reference matrix (verify `2026-04` path vs landing page) | `RAW-SUM`: `https://www.epa.gov/system/files/documents/2026-04/ccr-quick-reference-guide.pdf` · `LANDING`: `https://www.epa.gov/ccr/consumer-confidence-report-rule-quick-reference-guide` |
| 11 | Municipal / Dense fiscal tables (2024 pair) | Annual Comprehensive Financial Report — Fiscal Year 2024 (PDF) | City of Portland, ME (`portlandmaine.gov`) | Year-over-year pair with Rank #1 FY25 ACFR | `RAW-SUM`: `https://www.portlandmaine.gov/DocumentCenter/View/15017/Annual-Comprehensive-Financial-Reports-Fiscal-Year-2024-PDF` · `LANDING`: `https://www.portlandmaine.gov/1120/Annual-Comprehensive-Financial-Reports-A` |
| 12 | State Voting / Absentee Fillable Forms | Maine SOS Absentee Voting & Voter Registration Guides | Maine Secretary of State (`maine.gov/sos`) | Civic voting Title II priority; fillable state forms | `LANDING`: `https://www.maine.gov/sos/cec/elec/voter-info/absentee.html` · `https://www.maine.gov/sos/cec/elec/voter-info/index.html` (City: `https://portlandmaine.gov/135/Elections-Voting`) |
| 13 | State DOT / ADA Transition Plan & Manual | MaineDOT ADA Accessibility Program & LPA Manual Appendix 3A | MaineDOT (`maine.gov/mdot`) | State Title II engineering/compliance reference | `LANDING`: `https://www.maine.gov/mdot/civilrights/ada/` · `https://www.maine.gov/mdot/lpa/manual/` |
| 14 | Federal ADA Title II Legal Baseline | DOJ 2024 Title II Web Rule (`89 FR 31320`, 2024-04-24) & Small Entity Compliance Guide | DOJ / ED (`federalregister.gov`, `ada.gov`, `ed.gov`) | Legal anchor (verify current Federal Register compliance deadline before quoting in showcase copy) | `LANDING`: `https://www.federalregister.gov/documents/2024/04/24/2024-07758/nondiscrimination-on-the-basis-of-disability-accessibility-of-web-information-and-services-of-state` · `https://www.ada.gov/resources/small-entity-compliance-guide/` · `https://www.ada.gov/title-ii-web-rule/` |

## Scouting & Live HTTP `HEAD` Probe Notes (`2026-12-20`)
- **Live `HEAD`-only probe (`node dev-tools/verify_public_targets.cjs --probe`):** zero PDFs downloaded, zero bot-gate/403 bypasses.
  - **HTTP `200` OK (3):** `#4` `rtprides.org/catch-a-ride/`, `#5` `gpmetro.org/`, `#8` `pwd.org/publications/2025-annual-water-quality-report/`.
  - **HTTP `403` / anti-bot redirect (4 — open in browser manually):** `#2`, `#12`, `#13` (`www.maine.gov` returned `403`); `#14` (`federalregister.gov` redirected to `unblock.federalregister.gov`, blocked by allow-list).
  - **HTTP `404` (3 — stale search paths; verify on landing page):** `#3` `loc.gov/nls/.../application-in-english-and-spanish/`, `#9` `epa.gov/.../2025-01/pfas-notifications-to-consumers-quick-reference-guide.pdf`, `#10` `epa.gov/.../2026-04/ccr-quick-reference-guide.pdf`.
  - **HTTP `405` on `HEAD` (1):** `#7` `portlandschools.org/departments/finance/budget-books` (rejects `HEAD`; subsequently browser-verified HTTP `404` on `GET` — see below).
  - **Connection / `fetch failed` (3):** `#1`, `#6`, `#11` (`www.portlandmaine.gov`).
- **Host-verified browser inspection (`Public PDF Link Inspector`, `2026-12-20`; 6 origins visited cleanly, `0` blocked):**
  - **`VERIFIED-PDF` — USM Clery ASR (`#21`, HTTP `200`, 5 direct PDFs):**
    - `https://usm.maine.edu/public-safety/wp-content/uploads/sites/388/2022/07/2025-Annual-Security-and-Fire-Safety-Report-Sept-20-2026.pdf`
    - `https://usm.maine.edu/public-safety/wp-content/uploads/sites/388/2025/09/2024-Annual-Security-and-Fire-Safety-Report.pdf`
    - `https://usm.maine.edu/public-safety/wp-content/uploads/sites/388/2024/10/2023-Annual-Security-and-Fire-Safety-Report.pdf`
    - `https://usm.maine.edu/public-safety/wp-content/uploads/sites/388/2026/03/2022-ASR-FINAL.pdf`
    - `https://usm.maine.edu/public-safety/wp-content/uploads/sites/388/2026/03/2021-ASR.pdf`
  - **`VERIFIED-PDF` — Portland Water District 2025 Annual Water Quality Report (`#8`, HTTP `200`, 1 direct PDF):**
    - `https://www.pwd.org/wp-content/uploads/2025/05/2025_Annual_Water_Quality_Report.pdf`
  - **`VERIFIED-DOWNLOAD` — Portland High School 2025–2026 Course Catalog (`#15`, `/academics/course-catalog` redirected to `/academics`, HTTP `200`):**
    - `https://phs.portlandschools.org/fs/resource-manager/view/0440944a-c40f-45bf-9cc8-23ff5d0422f2` (Finalsite resource-manager download URL; explains why `filetype:pdf` missed it)
  - **`VERIFIED-DOWNLOAD` — King Middle School (`#19` & `#20`, 29 sub-pages visited, all HTTP `200`, `0` blocked):**
    - `#19` `https://king.portlandschools.org/families/handbook`: HTML page w/ 19 Finalsite board posts + public Google Doc (`https://docs.google.com/document/d/1C_KEr5b9WWUxQOl_cLbmCilwDlczNMA_4mbTe_oukjo/edit?usp=sharing`; `docs.google.com` intentionally NOT added to global `allowedHosts`).
    - `#20` 4 Finalsite `/fs/resource-manager/view/...` downloads (explains why `filetype:pdf` missed them):
      - `https://king.portlandschools.org/fs/resource-manager/view/2a2e0091-c0ac-43ee-93a3-79fc3f245393` — Portland Public Schools Athletic & Co-Curricular Form (`/students1`)
      - `https://king.portlandschools.org/fs/resource-manager/view/af9f5f56-fabc-4947-a33c-cd5bf51d4332` — 2026–2027 Calendar (One Page version)
      - `https://king.portlandschools.org/fs/resource-manager/view/cd48fcc1-5078-4630-89ad-ab9676f4d158` — 2026–2027 Calendar (Two Pages version)
      - `https://king.portlandschools.org/fs/resource-manager/view/af97bb1f-99a2-456c-b483-556bf40178aa` — 2026–2027 Calendar (List Version*)
    - *Supply Lists & Title I do not appear as pages in King's nav/sitemap.*
  - **`STALE-404` landing URLs (3 — locate replacements before fetching):**
    - `#7` `https://portlandschools.org/departments/finance/budget-books`
    - `#22` `https://usm.maine.edu/department-of-analysis-applications-institutional-research/archived-reports/common-data-set-archive/`
    - `#29` `https://www.maine.edu/finance-controller/financial-reports/`
- **Library alternative:** `portlandlibrary.com` mainly indexed archival newsletters and an HTML accessibility statement — Rank #3 (`loc.gov/nls`) plus Maine State Library (`https://www.maine.gov/msl/`) are stronger fillable/accessibility targets.
- **K–12 multilingual source:** `portlandschools.org` relies on Finalsite dynamic translation rather than easily indexed static `.pdf` URLs, making Rank #2 (`maine.gov` DOE Procedural Safeguards) the cleanest direct multilingual K–12 PDF source.
- **Disambiguation:** Every municipal link above targets **Portland, Maine** (`portlandmaine.gov`), not Portland, Oregon (`portland.gov`).

## Portland High School (Portland, ME) — Local Coverage & Public Targets
- **Local `review_kits/` status:** `0` real public PHS PDFs (`output/pdf/portland-high-school-rti-*.pdf` are internal AlloFlow pilot proposal PDFs; `deque-kyle-2026-12` covers Deering HS, Rowe Elementary, and district-wide PPS docs).
- **Live web discovery (`phs.portlandschools.org` publishes core docs as Finalsite HTML `WEB` pages; zero indexed standalone PDFs on the school subdomain):**

| Rank | Document / Resource | Type | Scope | URL Status & Exact Link |
| ---: | --- | --- | --- | --- |
| 15 | PHS 2025–2026 Course Catalog / Course Selection Guide | `PDF` (Finalsite download) | 2025–2026 | **`VERIFIED-DOWNLOAD`**: `https://phs.portlandschools.org/fs/resource-manager/view/0440944a-c40f-45bf-9cc8-23ff5d0422f2` · `LANDING` (`https://phs.portlandschools.org/academics/course-catalog` → redirected to `/academics`, HTTP `200`) |
| 16 | PHS Blue & White Calendar & Bell Schedule | `WEB` | Current | `LANDING`: `https://phs.portlandschools.org/news-calendars/blue-white-calendar-bell-schedule` |
| 17 | PHS School Handbook | `WEB` | Current | `LANDING`: `https://phs.portlandschools.org/student-life/school-handbook` |
| 18 | PHS Portal & Attendance / District Policies (JIC, JK, JICI) + High School Info Night PDF (check main site) | `WEB` / `PDF` | Current / 2026 | `LANDING`: `https://phs.portlandschools.org/` · `https://www.portlandschools.org/` (individual PDFs `REDIRECT` only) |

## King Middle School (Portland, ME) — Local Coverage & Public Targets
- **Local `review_kits/` status:** `0` real public KMS PDFs (`docs/` contains internal pilot design notes only).
- **Live web discovery (`king.portlandschools.org` / `kms.portlandschools.org`; zero indexed standalone PDFs on the school subdomain):**

| Rank | Document / Resource | Type | Scope | URL Status & Exact Link |
| ---: | --- | --- | --- | --- |
| 19 | KMS Family Handbook (Crews, PBIS, grading, green/white schedule) | `WEB` + Google Doc | Current | **`VERIFIED-DOWNLOAD`** (HTTP `200`, 19 Finalsite board posts + public Google Doc): `https://king.portlandschools.org/families/handbook` · `https://docs.google.com/document/d/1C_KEr5b9WWUxQOl_cLbmCilwDlczNMA_4mbTe_oukjo/edit?usp=sharing` *(external Google Doc; `docs.google.com` intentionally omitted from `allowedHosts`)* |
| 20 | KMS EL Education Model, Athletics Form & 2026–2027 Calendars | `PDF` (Finalsite downloads) | 2026–2027 | **`VERIFIED-DOWNLOAD`** (4 Finalsite `/fs/resource-manager/view/...` links): `.../2a2e0091-c0ac-43ee-93a3-79fc3f245393` (Athletic & Co-Curricular Form) · `.../af9f5f56-fabc-4947-a33c-cd5bf51d4332` (1-Page Cal.) · `.../cd48fcc1-5078-4630-89ad-ab9676f4d158` (2-Page Cal.) · `.../af97bb1f-99a2-456c-b483-556bf40178aa` (List Cal.*) · `LANDING`: `https://kms.portlandschools.org/` *(Supply Lists & Title I absent from nav/sitemap)* |

## Additional Uncovered USM (`usm.maine.edu`) & UMS (`maine.edu`) Targets
- **Existing `review_kits/usm-*` count:** `362` docs across 4 doc-bearing kits (`usm-2026-12`: 4, `usm-aiir-2026-12`: 59 [5 missing JSON], `usm-cutler-2026-12`: 88, `usm-operations-2026-12`: 211; `usm-portfolio-2026-12` rollup of 358).

| Rank | Document / Collection | Type | Year / Scope | URL Status & Exact Link | Showcase Value |
| ---: | --- | --- | --- | --- | --- |
| 21 | USM Annual Security & Fire Safety Report (Clery Act) | `PDF` (via portal) | 2021–2025 | **`VERIFIED-PDF`** (5 direct PDFs, HTTP `200`): `https://usm.maine.edu/public-safety/wp-content/uploads/sites/388/2022/07/2025-Annual-Security-and-Fire-Safety-Report-Sept-20-2026.pdf` · `.../2025/09/2024-Annual-Security-and-Fire-Safety-Report.pdf` · `.../2024/10/2023-Annual-Security-and-Fire-Safety-Report.pdf` · `.../2026/03/2022-ASR-FINAL.pdf` · `.../2026/03/2021-ASR.pdf` · `LANDING`: `https://usm.maine.edu/public-safety/annual-security-and-fire-safety-report/` | Mandated multi-campus crime/fire matrix tables |
| 22 | USM Common Data Set Archive (check overlap w/ `usm-aiir-2026-12`) | `PDF` archive | 2024–2026 | **`STALE-404`** (browser-confirmed `404`): `https://usm.maine.edu/department-of-analysis-applications-institutional-research/archived-reports/common-data-set-archive/` | Ultra-dense standardized higher-ed spanning tables |
| 23 | USM School of Nursing — Systematic Plan of Evaluation | `PDF` | Recent | `LANDING`: `https://usm.maine.edu/` (PDF `REDIRECT` only) | Health/accreditation compliance matrix |
| 24 | USM Campus Sustainability Strategic Plan | `PDF` | Recent | `LANDING`: `https://usm.maine.edu/` (PDF `REDIRECT` only) | Strategic plan charts, KPIs, visual layout |
| 25 | USM Lewiston-Auburn Campus Map | `PDF` | Current | `LANDING`: `https://usm.maine.edu/` (PDF `REDIRECT` only) | Vector/map figure alt-text & reading order |
| 26 | USM Academic Catalogs User's Guide & Historical Digital Commons Catalogs | `PDF` | Current / 2010–2015 | `LANDING`: `https://usm.maine.edu/registration-scheduling-services/academic-catalogs` · `https://digitalcommons.usm.maine.edu/` · `https://catalog.usm.maine.edu/` | Multi-column archive remediation |
| 27 | USM Cutler Institute / Muskie School Digital Commons Repository | `PDF` collection | Multi-year | `LANDING`: `https://digitalcommons.usm.maine.edu/cutler/` | Policy/health reports (check overlap w/ `usm-cutler-2026-12`) |
| 28 | USM Disability Services Center & Student Financial Services Guides | `WEB` / `PDF` | Current | `LANDING`: `https://usm.maine.edu/disability-services-center/` · `https://usm.maine.edu/student-financial-services/` | Accessibility & financial transparency |
| 29 | UMS Annual Financial Reports & Single Audit (Uniform Guidance) | `PDF` | FY2025–2026 | **`STALE-404`** (browser-confirmed `404`): `https://www.maine.edu/finance-controller/financial-reports/` | System-wide GAAP spanning tables & federal audit |
| 30 | UMS Board of Trustees Meeting Agendas & Materials Packets | `PDF` packets | 2025–2026 | `LANDING`: `https://www.maine.edu/board-of-trustees/meeting-agendas-materials/board-of-trustees/` | Large mixed governance packets (memos + decks + exhibits) |

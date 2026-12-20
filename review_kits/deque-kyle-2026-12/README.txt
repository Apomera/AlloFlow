AlloFlow 11-Document Accessibility Showcase & Revised Sample Package
Prepared for: Kyle Paciello, ADS (Technical Manager, Document Accessibility — Deque)
Date: December 13, 2026 (Follow-up to Dec 3, 2026 initial samples)

HOW TO OPEN
-----------
- Hosted online (Cloudflare Pages / static web server): Open index.html (automatic folder entry point).
- Locally from this folder: Double-click 00_START_HERE.html (or index.html — both are identical).
- Zero JavaScript required on the dashboard; zero JSON clutter; works completely offline or online.

WHAT IS INSIDE (11 VERIFIED DOCUMENTS)
--------------------------------------
Section 1 — Primary Rebuilt Pair (Your Dec 3 Samples, Rebuilt Dec 13)
1. remediated_documents/01_cast_aem_ED601771_udl_firm_foundation/
   - CAST AEM / ERIC ED601771 (6 pp): 27 failed UA-2 checks (6 rules) -> 0 failed / 40,056 passed PDF/UA-2
   - Includes optional Original-Layout PDF/UA-1 (24 failed -> 0 failed / 24,319 passed), Accessible HTML, Unsigned Review Copy & Report

2. remediated_documents/02_usgs_fs2015_3046_eros_classroom/
   - USGS Fact Sheet 2015-3046 (2 pp -> 4 pp UA-2 / 2 pp UA-1): 18 failed UA-2 checks (5 rules) -> 0 failed / 19,001 passed PDF/UA-2
   - Includes optional Original-Layout PDF/UA-1 (27 failed -> 0 failed / 8,319 passed, 0 detached tail links), Accessible HTML, Unsigned Review Copy & Report

Section 2 — 8 Curated Public School Stress Tests (Portland Public Schools, Maine — 100% Public PDFs)
Archetype A — Dense Infographics & Multi-Photo Strategic Plans
3. remediated_documents/03_pps_fast_facts_2025_26_infographic/
   - PPS Fast Facts 2025-2026 (2 pp -> 6 pp UA-2 + 5 pp UA-1): 2,474 failed (4 rules) -> 0 failed / 36,474 passed PDF/UA-2 (+ PDF/UA-1)
4. remediated_documents/04_pps_strategic_plan_2024_29_10_photos_diagram/
   - PPS Strategic Plan 2024-2029 (8 pp -> 12 pp UA-2 + 9 pp UA-1, 10 photos + diagram): 16 failed (6 rules) -> 0 failed / 20,266 passed PDF/UA-2 (+ PDF/UA-1)

Archetype B — Complex Forms & Color-Coded Calendars
5. remediated_documents/05_pps_sbhc_student_health_enrollment_packet/
   - Greater Portland Health / PPS SBHC Enrollment Packet (6 pp -> 7 pp UA-2): 3,778 failed (8 rules) -> 0 failed / 79,777 passed PDF/UA-2 (honesty-gate token review noted at 2,998/3,046)
6. remediated_documents/06_pps_calendar_2025_2026/
   - PPS 2025-2026 District Calendar (1 pp -> 3 pp UA-2, color-coded grid): 2,920 failed (5 rules) -> 0 failed / 62,340 passed PDF/UA-2

Archetype C — Long Handbooks & Photo-Rich School Profiles
7. remediated_documents/07_rowe_family_handbook_2025_26/
   - Amanda C. Rowe Elementary Family Handbook 2025-26 (15 pp -> 15 pp UA-1): 210 failed (6 rules) -> 0 failed / 230,630 passed PDF/UA-1 (4,823/4,823 words)
8. remediated_documents/08_deering_high_school_profile_2026_27/
   - Deering High School Profile 2026-27 (4 pp -> 7 pp UA-2, 10 photos + data tables): 130 failed (5 rules) -> 0 failed / 50,621 passed PDF/UA-2 (honesty-gate token review noted at 1,085/1,090)

Archetype D — Right-to-Left (Arabic RTL) & Multilingual Family Guides
9. remediated_documents/09_pps_title1_parent_brochure_arabic_rtl/
   - PPS Title IA Parent Brochure — Arabic RTL (lang="ar" dir="rtl", 2 pp -> 2 pp UA-2): 38 failed (11 rules) -> 0 failed / 21,482 passed PDF/UA-2 (699/699 tokens)
10. remediated_documents/10_pps_title1_parent_brochure_spanish/
    - PPS Title IA Parent Brochure — Spanish (lang="es", 2 pp -> 2 pp UA-2): 359 failed (7 rules) -> 0 failed / 18,575 passed PDF/UA-2 (450/450 tokens)

Archetype E — 16:9 Widescreen Slide Decks (clean_rebuild Preset)
11. remediated_documents/11_pps_prek_parent_u_16x9_slides/
    - PPS Pre-K Parent U 19-Slide Deck (16:9 widescreen PDF/UA-2 clean rebuild + Accessible HTML, Unsigned Review Copy & Report)

HONEST VERIFICATION NOTE
------------------------
Every file in this showcase is intentionally unsigned (zero premature "Reviewed by
a person" stamps). Automated tools (axe-core, IBM Equal Access, veraPDF 1.30.2)
plus keyless semantic review and Multimodal Rendered-PDF Vision QA cover
machine-testable structure and layout — never legal compliance certification.

# PPS Multilingual Corpus — Wave 1 Vital Core & Full 96-Doc Triage

*Generated directly from `AlloFlow-PPS-Evidence-Package-UPDATED-v8/multilingual/` (Dec 20, 2026). Word counts exclude the audio-player chrome bar. Every non-English edition remains an unsigned AI draft requiring human review before publication.*

## Summary Counts (Exact Reconciliation)

| Triage Group | Docs | Pure EN Words | Target-Equiv Words (×11 langs) | Notes |
| :--- | ---: | ---: | ---: | :--- |
| **Wave 1 — Active Vital Core** | **25** | **18,680** | **205,480** | Highest-stakes active family docs (calendars, enrollment, health, meals, IDEA/SPED, rights, safety) |
| **Wave 2 — Remaining Active PPS** | 55 | 48,264 | 530,904 | Longer handbooks/policies, course/summer items, secondary notices (FY2028 expansion candidate) |
| **Verify Currency Before Translating** | 2 | 714 | 7,854 | Dated 2024 inside body; confirm whether still active before spending review hours |
| **Archive / Expired (`ARCHIVE_EXEMPT_35_201`)** | 11 | 12,014 | 132,154 | Prior-year (`≤2024` / `2024–25`); replace with current edition rather than reviewing old copy |
| **Remove — Out of Scope (`OUT_OF_SCOPE_FPPS`)** | 3 | 1,050 | 11,550 | FPPS docs mistakenly bundled inside PPS `multilingual/`; move to FPPS package |
| **TOTAL** | **96** | **80,722** | **887,942** | Must equal 96 |

> **Important note on `84_phs_blue_white_combo_calendar`:** `compare_catalog.json` lists a stale "2024–2025" title, whereas `multilingual/84_phs_blue_white_combo_calendar/accessible_en.html` contains **2026–2027**. Confirm against `01_ORIGINAL.pdf`, fix the kerning garble, and sync the catalog title.

## 1. Wave 1 — Active Vital Core (25 Docs · 18,680 EN Words)

Review **after** v9 re-extraction clears `GARBLED`, `FAIL`, and `B2:no-tables` flags:

| # | Slug | Batch | EN Words | Title | Current v8 Flags |
| ---: | :--- | :---: | ---: | :--- | :--- |
| 1 | `112_pps_calendar_2026_2027_2page` | B1 | 620 | Portland Public Schools 2026–2027 District Calendar | WARN(1) |
| 2 | `38_cal2627_list` | B1 | 784 | Portland Public Schools — 2026-2027 District Calendar (List Format) | WARN(1) |
| 3 | `87_cbhs_2026_27_ab_calendar_school_hours` | B1 | 1,273 | Casco Bay High School 2026-2027 A/B Day Calendar and Standard Hours — Po | FAIL(8) |
| 4 | `84_phs_blue_white_combo_calendar` | B1 | 1,523 | Portland High School Calendar 2026-2027 (Blue/White Combo Calendar) | GARBLED, WARN(1), STALE-CATALOG-TITLE |
| 5 | `314_26_27_dhs_bell_schedule_415d92` | B2 | 226 | 2026-2027 Deering High School Bell Schedule — Portland Public Schools | GARBLED, FAIL(5), B2:no-tables |
| 6 | `03_prek_parent_u_2` | B1 | 1,453 | Pre-Kindergarten Program and Application Process — Portland Public Schoo | WARN(1) |
| 7 | `16_infinite_campus_portal` | B1 | 240 | Infinite Campus Parent/Guardian Portal Access Request Form (Portland Pub | WARN(1), FORMS(12) |
| 8 | `251_fb77ddf2_03c2_4ff8_a39d_6a986e7a1bfb` | B1 | 316 | Casco Bay High School Transfer Form: 2026-27 | FORMS(24) |
| 9 | `307_pps_computer_use_agreement` | B1 | 825 | Student &amp; Parent Laptop/Tablet Agreement — Portland Public Schools | WARN(1), FORMS(5) |
| 10 | `316_ebcd_emergency_closing_delays_and_dismissals_50a450` | B2 | 98 | Policy EBCD: Emergency Closing, Delays, and Dismissals — Portland Public | WARN(1), B2:no-tables |
| 11 | `318_efb_free_and_reduced_price_food_program_9e57fc` | B2 | 756 | Policy EFB: Free and Reduced Price Food Program — Portland Public School | WARN(1), B2:no-tables |
| 12 | `113_pps_linq_menu_navigation_guide` | B1 | 359 | PPS Food Service — LINQ Connect School Menu Navigation Guide (Step 2) | WARN(1) |
| 13 | `111_pps_sun_summer_nutrition_programs` | B1 | 516 | SUN Summer Nutrition Programs for Kids — Maine SUN Bucks Information | WARN(1) |
| 14 | `329_jlcd_e2_instructions_for_parent_or_guardian_for_authoriz_2e3fbd` | B2 | 230 | Form JLCD-E2: Parent/Guardian Instructions for Authorizing School Medica | WARN(1), B2:no-tables |
| 15 | `417_jlcb_immunization_of_students_updated_10_5_21_307a49` | B2 | 613 | JLCB Immunization of Students Updated 10.5.21 — Portland Public Schools | WARN(1), B2:no-tables |
| 16 | `319_ihbac_child_find` | B1 | 472 | Portland Public Schools: IHBAC Child Find | WARN(1) |
| 17 | `354_referral_to_special_education_process` | B1 | 697 | Portland Public Schools: Referral to Special Education Process | WARN(1) |
| 18 | `362_ihbaa_special_ed_referral_and_use_of_gen_ed_inte` | B1 | 608 | Portland Public Schools: IHBAA Special ed referral and use of gen ed int | WARN(1) |
| 19 | `360_ihbea_e_parent_notification_letter_for_initial_e` | B1 | 589 | Portland Public Schools: IHBEA-E PARENT NOTIFICATION LETTER FOR INITIAL  | WARN(1) |
| 20 | `327_jkf_r_disciplinary_removal_of_students_with_disabilities_c2c24e` | B2 | 931 | Policy JKF-R: Disciplinary Removal of Students with Disabilities — Portl | WARN(1), B2:no-tables |
| 21 | `331_jra_e_annual_notice_ofstudent_education_records_info_b8647d` | B2 | 849 | Notice JRA-E: Annual Notice of Student Education Records and Privacy Rig | WARN(1), B2:no-tables |
| 22 | `339_jick_bullying_and_cyberbullying_in_schools_ed4e57` | B2 | 1,884 | Policy JICK: Bullying and Cyberbullying in Schools — Portland Public Sch | FAIL(8), B2:no-tables |
| 23 | `334_acaa_final_harassment_discrimination_and_sexual` | B1 | 2,412 | Portland Public Schools: Policy ACAA - Harassment, Discrimination, and S | WARN(1) |
| 24 | `53_pps_student_bus_conduct_code` | B1 | 217 | Portland Public Schools — Student Bus Conduct Code | WARN(1), FORMS(4) |
| 25 | `24_metro_guide` | B1 | 189 | How to Ride the METRO — Guide for Elementary &amp;amp; Middle School Stu | WARN(1) |

## 2. Wave 2 — Remaining Active PPS (55 Docs · 48,264 EN Words)

Consider moving any replaced/superseded policy or external brochure (`127_about_be_smart_*`, `106_pps_usm_*`) out of PPS translation spend; convert short prose policies to native HTML where possible.

| # | Slug | Batch | EN Words | Title | Current v8 Flags |
| ---: | :--- | :---: | ---: | :--- | :--- |
| 1 | `334_klma_1_military_recruiter_form_8cbc34` | B2 | 38 | Form KLMA-1: Military Recruiter Opt-Out Form — Portland Public Schools | WARN(1), B2:no-tables |
| 2 | `11_planned_absence` | B1 | 105 | Casco Bay High School — Planned Absence Request Form | WARN(1), FORMS(13) |
| 3 | `415_iij_individualized_instruction_67aa7f` | B2 | 129 | IIJ Individualized Instruction — Portland Public Schools | GARBLED, WARN(1), B2:no-tables |
| 4 | `321_ihbgc_e3_verif_of_priv_sch_std_eligibility_for_part_in_p_26f8e8` | B2 | 159 | Form IHBGC-E3: Private School Student Co-Curricular Eligibility Verifica | WARN(1), B2:no-tables |
| 5 | `80_pps_hs_course_selection_worksheet` | B1 | 162 | Planning and Selection Template — Portland Public Schools High School Co | WARN(1), FORMS(20) |
| 6 | `416_jicc_student_conduct_on_school_buses_0ab012` | B2 | 163 | JICC Student Conduct on School Buses — Portland Public Schools | WARN(1), B2:no-tables |
| 7 | `26_05_summer_sbhc_flyer` | B1 | 231 | Greater Portland Health — School-Based Health Center Summer Schedule 202 | WARN(1) |
| 8 | `320_ihbaf_hospital_homebound_instruction_for_exceptional_stu_8bc6f9` | B2 | 243 | Policy IHBAF: Hospital and Homebound Instruction for Exceptional Student | WARN(1), B2:no-tables |
| 9 | `435_jkgb_policy_on_therapeutic_restraint_5ac6b9` | B2 | 261 | JKGB Policy on Therapeutic Restraint — Portland Public Schools | WARN(1), B2:no-tables |
| 10 | `335_pae_healthcare_office_certificate_program_sheet_2025_8a2b3e` | B2 | 301 | Portland Adult Education: Healthcare Office Certificate Program (2025) — | FAIL(8), B2:no-tables |
| 11 | `10_cbhs_transcript_request` | B1 | 355 | Casco Bay High School Counseling Office — Transcript Request Form | WARN(1), FORMS(23) |
| 12 | `143_transcriptrequestformupdated_googledocs` | B1 | 368 | Deering High School — Transcript Request Form | FORMS(19) |
| 13 | `12_transcript_request` | B1 | 369 | Portland High School Office of the Registrar — Transcript Request Form | WARN(1), FORMS(24) |
| 14 | `54_pps_title1_parent_guide_brochure` | B1 | 391 | Portland Public Schools — Title IA: A Parent’s Guide | WARN(1) |
| 15 | `355_ihbea_programs_for_english_learners_draft` | B1 | 409 | Portland Public Schools: IHBEA Programs for English Learners (DRAFT) | WARN(1) |
| 16 | `414_apliteraturesummerreadingassignment2025_2026_googledoc_d59595` | B2 | 417 | APLiteratureSummerReadingAssignment2025 2026 GoogleDocs — Portland Publi | WARN(1), B2:no-tables |
| 17 | `127_about_be_smart_printable_be_smart_brochure062024` | B1 | 460 | Be SMART: Gun Safety Framework for Parents and Adults | WARN(1) |
| 18 | `21_dhs_grad_planner` | B1 | 461 | Deering High School — Graduation Requirements and Course Planning Templa | WARN(1) |
| 19 | `436_keb_complaints_about_school_personnel_657adf` | B2 | 481 | KEB Complaints About School Personnel — Portland Public Schools | WARN(1), B2:no-tables |
| 20 | `15_sports_permission` | B1 | 490 | Portland Public Schools Athletic Permission Form, Co-Curricular Code of  | WARN(1), FORMS(13) |
| 21 | `330_jlid_a_biking_and_walking_to_school_administrative_proce_0a93ae` | B2 | 507 | Procedure JLID-A: Biking and Walking to School — Portland Public Schools | WARN(1), B2:no-tables |
| 22 | `08_pps_fast_facts_2025_26_infographic` | B1 | 517 | Portland Public Schools Fast Facts 2025–2026 | WARN(1) |
| 23 | `319_efea_nutrition_standards_for_foods_and_beverages_34c69a` | B2 | 555 | Policy EFEA: Nutrition Standards for Foods and Beverages — Portland Publ | WARN(1), B2:no-tables |
| 24 | `421_ijj_r2_procedures_for_dealing_with_challenged_material_1f56c6` | B2 | 567 | IJJ R2 Procedures for Dealing with Challenged Materials — Portland Publi | WARN(1), B2:no-tables |
| 25 | `420_summerreadingassignmentpre_apeng22025_2026_googledocs_cdc1df` | B2 | 574 | SummerReadingAssignmentPre APENG22025 2026 GoogleDocs — Portland Public  | FAIL(1), WARN(1), B2:no-tables |
| 26 | `106_pps_usm_early_college_summary` | B1 | 593 | University of Southern Maine Early College Program Summary Sheet | WARN(1) |
| 27 | `342_jich_student_drug_and_alcohol_use_sro_mention_a47b51` | B2 | 695 | Policy JICH: Student Drug and Alcohol Use — Portland Public Schools | WARN(1), B2:no-tables |
| 28 | `19_cbhs_welcome_2030` | B1 | 716 | Casco Bay High School — Class of 2030 Assignment and Welcome Letter | WARN(1) |
| 29 | `340_jea_compulsory_school_attendance_e55cfb` | B2 | 725 | Policy JEA: Compulsory School Attendance — Portland Public Schools | WARN(1), B2:no-tables |
| 30 | `341_jjif_concussions_and_other_head_injuries_ab8e6b` | B2 | 738 | Policy JJIF: Student Concussions and Other Head Injuries — Portland Publ | WARN(1), B2:no-tables |
| 31 | `315_dhsclassof2030highschoolassignmentletter_bf140e` | B2 | 741 | Deering High School Class of 2030 Assignment Letter — Portland Public Sc | WARN(1), B2:no-tables |
| 32 | `131_understandingtitleiprograms` | B1 | 749 | Understanding Title I Programs: An Overview for Parents | WARN(1) |
| 33 | `323_ikf_graduation_requirements_e86757` | B2 | 762 | Policy IKF: High School Graduation Requirements — Portland Public School | WARN(1), B2:no-tables |
| 34 | `325_jicc_r_student_conduct_expectations_and_rules_on_school__35514f` | B2 | 770 | Policy JICC-R: Student Conduct Expectations and Rules on School Buses —  | WARN(1), B2:no-tables |
| 35 | `422_jl_a_local_wellness_policy_administrative_procedures_ea36da` | B2 | 829 | JL A Local Wellness Policy Administrative Procedures — Portland Public S | WARN(1), B2:no-tables |
| 36 | `332_ki_visitors_to_the_schools_e71af9` | B2 | 837 | Policy KI: Visitors to the Schools — Portland Public Schools | WARN(1), B2:no-tables |
| 37 | `333_klgb_law_enforcement_in_student_matters_92ca65` | B2 | 855 | Policy KLGB: Law Enforcement in Student Matters — Portland Public School | WARN(1), B2:no-tables |
| 38 | `424_schoolbusconductandsafetyinformation_fcfc65` | B2 | 855 | SchoolBusConductandSafetyInformation — Portland Public Schools | WARN(1), B2:no-tables |
| 39 | `462_kfd_community_use_of_school_facilities_26a45e` | B2 | 890 | KFD Community Use of School Facilities — Portland Public Schools | GARBLED, WARN(1), B2:no-tables |
| 40 | `322_ihbgc_private_sch_std_access_to_extra_co_curr_0cfa80` | B2 | 891 | Policy IHBGC: Private School Student Access to Co-Curricular Activities  | WARN(1), B2:no-tables |
| 41 | `343_jhb_truancy_ae4aea` | B2 | 943 | Policy JHB: Truancy Policy and Procedures — Portland Public Schools | WARN(1), B2:no-tables |
| 42 | `423_kb_school_and_family_partnership_policy_e15698` | B2 | 951 | KB School and Family Partnership Policy — Portland Public Schools | WARN(1), B2:no-tables |
| 43 | `32_phs_welcome_2030` | B1 | 954 | Portland High School — Class of 2030 Assignment and Welcome Letter | WARN(1) |
| 44 | `328_jl_local_wellness_policy_51a11a` | B2 | 1,054 | Policy JL: Local Wellness Policy — Portland Public Schools | WARN(1), B2:no-tables |
| 45 | `273_portland_special_education_overview_2025_2_5` | B1 | 1,065 | Special Education Overview (February 2025) — Portland Public Schools | WARN(1) |
| 46 | `317_eebb_r_use_of_private_vehicles_for_school_business_eda681` | B2 | 1,243 | Policy EEBB-R: Use of Private Vehicles for School Business &amp;amp; Vol | FAIL(8), B2:no-tables |
| 47 | `326_jk_student_discipline_1bbe3e` | B2 | 1,432 | Policy JK: Student Discipline — Portland Public Schools | WARN(8), B2:no-tables |
| 48 | `52_pps_prek_learning_guide_for_families` | B1 | 1,454 | Portland Public Schools — Pre-Kindergarten Learning Guide for Families | WARN(1) |
| 49 | `324_jb_transgender_and_gender_expansive_students_61dba0` | B2 | 1,519 | Policy JB: Transgender and Gender Expansive Students — Portland Public S | WARN(1), B2:no-tables |
| 50 | `426_jlcd_administration_of_medication_to_students_updated__956afe` | B2 | 1,618 | JLCD Administration of Medication to Students Updated 3.3.20 — Portland  | WARN(1), B2:no-tables |
| 51 | `304_ijndb_r_student_computer_and_internet_use_rules` | B1 | 1,723 | Policy IJNDB-R: Student Computer/Device and Internet Use Rules | WARN(1) |
| 52 | `427_acab_harassment_discrimination_and_sexual_harassment_o_13c42a` | B2 | 2,199 | ACAB Harassment, Discrimination, and Sexual Harassment of School Employe | WARN(7), B2:no-tables |
| 53 | `336_portland_special_education_executive_summary_2025_2_24_e38a4c` | B2 | 2,857 | Portland Public Schools Special Education Opportunity Review Executive S | FAIL(8), B2:no-tables |
| 54 | `338_jkaa_jkaa_r_use_of_physical_restraint_and_seclusion_upda_08a904` | B2 | 4,172 | Policy JKAA/JKAA-R: Use of Physical Restraint and Seclusion — Portland P | WARN(8), B2:no-tables |
| 55 | `18_rowe_family_handbook_2025_26` | B1 | 4,721 | Amanda C. Rowe Elementary School Family Handbook 2025-26 | WARN(1) |

## 3. Confirm Currency Before Reviewing (2 Docs · 714 EN Words)

| Slug | Batch | EN Words | Body Years | Title |
| :--- | :---: | ---: | :--- | :--- |
| `337_startoftheschoolyearactivities_a16dda` | B2 | 195 | 2024 | Start of the School Year Family Activities — Portland Public Schools |
| `419_pps24_priorities_v01_one_sheetbackside_83e2db` | B2 | 519 | 2024 | PPS24 Priorities v01 One SheetBackside — Portland Public Schools |

## 4. Expired / Prior-Year — Archive (`ARCHIVE_EXEMPT_35_201`: 11 Docs · 12,014 EN Words)

| Slug | Batch | EN Words | Title |
| :--- | :---: | ---: | :--- |
| `02_elem_allergen_lunch` | B1 | 3,195 | Portland Public Schools — Elementary Lunch Allergen List (December 1–31, |
| `06_sbhc_enrollment` | B1 | 2,963 | Greater Portland Health — School-Based Health Center Enrollment Packet ( |
| `13_phs_summer_bridge` | B1 | 191 | Portland High School Summer Bridge Program — 2023 Flyer and Application  |
| `14_02_english_cep_income_form` | B1 | 1,836 | Portland Public Schools — SY24 CEP Provision II Household Income Data Co |
| `284_2024_2025_ell_pt_conference_schedule_docx` | B1 | 378 | Parent Teacher Conference Schedule for Multilingual Families Needing Int |
| `287_back_to_school_open_house_schedule_2024_25_sheet` | B1 | 424 | Portland Public Schools — Back to School Open House Schedule (2024-25) |
| `352_pre_k_k_screening_guidance_22_23` | B1 | 532 | Portland Public Schools: Pre-K/K Screening Guidance 22-23 |
| `353_24_25_pps_pre_k_child_find` | B1 | 372 | Portland Public Schools: 24-25 PPS Pre-K Child Find |
| `425_dhsschoolprofile2023_24_ad0ef5` | B2 | 1,001 | DHSSchoolProfile2023 24 — Portland Public Schools |
| `461_high_school_choice_lottery_rules_final_posting_septemb_45b739` | B2 | 927 | High School Choice Lottery Rules FINAL Posting September 20, 2022 — Port |
| `82_dhs_summer_school_bridge_program` | B1 | 195 | Summer Bridge — Deering High School 2023 Summer Bridge Program &amp;amp; |

## 5. Remove — FPPS Out of Scope (`OUT_OF_SCOPE_FPPS`: 3 Docs · 1,050 EN Words)

| Slug | EN Words | Title |
| :--- | ---: | :--- |
| `376_fpps_fall_2025_co_curricular_grants` | 252 | Foundation for Portland Public Schools: Fall 2025 Co-Curricular Grants |
| `377_fpps_fall_2025_food_fund_grants` | 140 | Foundation for Portland Public Schools: Fall 2025 Food Fund Grants |
| `99_fpps_overview_impact_brochure` | 658 | Foundation for Portland Public Schools — Overview &amp; Impact Brochure |

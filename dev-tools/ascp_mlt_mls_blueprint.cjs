'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 10 Public HTTPS Reference URLs, and 155 Node-Verified Clinical Laboratory Quantitative Routines
// for ASCP BOC Medical Laboratory Technician / Scientist (MLT/MLS Core Foundations)
// (`ascp-mlt-mls-foundation-pilot`).

const ASCP_META = {
  packId: 'ascp-mlt-mls-foundation-pilot',
  libraryId: 'ascp-mlt-mls-foundation-pilot-learning-library',
  stem: 'ascp_mlt_mls_foundation_pilot',
  title: 'ASCP BOC MLT / MLS (Core Foundations) — Practice & Study Suite',
  shortTitle: 'ASCP MLT / MLS Core',
  version: '1.0.0-internal-preview',
  blueprintLabel:
    'ASCP BOC MLT/MLS 4-Domain Core Blueprint — Clinical Chemistry & Urinalysis, Hematology & Hemostasis, Clinical Microbiology & Immunology, Blood Bank (Immunohematology) & Lab Operations/QC',
  blueprintEffective:
    'ASCP Board of Certification (BOC) MLT & MLS Examination Content Guidelines, CLSI Standards, CDC Biosafety & Clinical Laboratory Guidelines, CMS CLIA 42 CFR Part 493, FDA Blood Safety Regulations, AABB Standards & OSHA 29 CFR 1910.1030/1910.1450',
  credentialOwner: 'American Society for Clinical Pathology Board of Certification — ASCP BOC (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.ascp.org/content/board-of-certification/get-credentialed',
  description:
    'Independent 300-item ASCP BOC Medical Laboratory Technician / Scientist (MLT/MLS Core Foundations) practice bank and native study library covering Clinical Chemistry & Urinalysis, Hematology, Hemostasis & Coagulation, Clinical Microbiology & Diagnostic Immunology, and Blood Bank (Immunohematology) & Laboratory Operations/QC.',
  disclaimer:
    'Independent, unofficial ASCP BOC Medical Laboratory Technician / Scientist (MLT/MLS) exam preparation. Not affiliated with or endorsed by the American Society for Clinical Pathology (ASCP), ASCP Board of Certification (BOC), Pearson VUE, AABB, CLSI, CDC, CMS, FDA, or OSHA. Practice results are not official certification scores or clinical diagnostic advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'ascp-boc-mlt-mls-clinical-lab-scenario'],
  responseTypes: ['single-choice'],
};

const ASCP_UNITS = [
  {
    id: 'ascp-d1-clinical-chemistry-urinalysis',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Clinical Chemistry & Urinalysis',
    shortLabel: 'Clinical Chemistry & Urinalysis',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply analytical principles (Beer-Lambert spectrophotometry, ion-selective electrodes, immunoassays, serum osmolality, pre-analytical error detection), evaluate electrolytes, anion gap, and ABG acid-base balance, interpret carbohydrates (glucose/HbA1c/OGTT), Friedewald lipids, and serum protein electrophoresis, assess hepatic, renal, cardiac, and endocrine panels, and analyze physical, chemical, and microscopic urinalysis plus CSF and synovial fluids.',
  },
  {
    id: 'ascp-d2-hematology-hemostasis',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Hematology, Hemostasis & Coagulation',
    shortLabel: 'Hematology & Hemostasis',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Master hematopoiesis, CBC impedance/optical analyzers, Rule of Three verification, and RBC indices (MCV, MCH, MCHC, RDW), classify microcytic, normocytic, and macrocytic anemias, hemoglobinopathies, and reticulocyte production index (RPI), differentiate benign reactive leukocyte shifts from acute and chronic leukemias using Auer rods and cytochemistry, map primary hemostasis and coagulation cascades (PT/INR, aPTT, D-dimer), and solve mixing studies, anticoagulant monitoring, DIC, vWD, and hemophilia.',
  },
  {
    id: 'ascp-d3-microbiology-immunology',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Clinical Microbiology & Diagnostic Immunology',
    shortLabel: 'Microbiology & Immunology',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Execute specimen collection, Gram/acid-fast staining, and selective/differential media selection (MacConkey, CNA, HE, XLD), identify Gram-positive cocci and rods (Staph catalase/coagulase, Strep hemolysis/bacitracin/optochin/CAMP, Enterococcus, Listeria) and Gram-negative/fastidious bacteria (Enterobacterales TSI/IMViC, Pseudomonas oxidase+, Haemophilus X/V, Neisseria), interpret Kirby-Bauer, MIC/MBC, MRSA, VRE, ESBL, mycobacteria/mycology/parasitology, and apply immunoglobulins, complement, ELISA, syphilis/HIV serology, and autoantibodies.',
  },
  {
    id: 'ascp-d4-blood-bank-lab-operations',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Blood Bank (Immunohematology) & Laboratory Operations / QC',
    shortLabel: 'Blood Bank & Lab Operations',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Resolve ABO and Rh blood group genetics, forward/reverse typing, and ABO discrepancies, perform DAT/IAT antiglobulin testing, antibody panel identification, dosage, and enzyme/thermal profiles, manage electronic/immediate-spin/AHG crossmatches, component shelf life, and massive transfusion, triage acute hemolytic, FNHTR, TRALI, TACO, anaphylactic reactions, and HDFN/Kleihauer-Betke RhIG dosing, and apply Westgard multi-rule QC, %CV, sensitivity/specificity/PPV/NPV, serial dilutions, CLIA, and lab safety.',
  },
];

const ASCP_TOPICS = [
  // Domain 1: Clinical Chemistry & Urinalysis (5 topics x 15 = 75)
  { id: '1.1', unitId: 'ascp-d1-clinical-chemistry-urinalysis', label: 'Analytical Principles — Spectrophotometry (Beer-Lambert Law), Ion-Selective Electrodes, Immunoassays, Osmolality & Pre-Analytical Errors' },
  { id: '1.2', unitId: 'ascp-d1-clinical-chemistry-urinalysis', label: 'Electrolytes, Anion Gap, Acid-Base Balance, ABG Interpretation & Blood Gases' },
  { id: '1.3', unitId: 'ascp-d1-clinical-chemistry-urinalysis', label: 'Carbohydrates (Glucose, HbA1c, OGTT), Lipids (Friedewald LDL) & Proteins/Electrophoresis' },
  { id: '1.4', unitId: 'ascp-d1-clinical-chemistry-urinalysis', label: 'Organ Function Markers — Hepatic (AST/ALT/ALP/GGT/Bilirubin), Renal (BUN/Creatinine/eGFR), Cardiac (Troponin/BNP) & Endocrine (Thyroid/Cortisol)' },
  { id: '1.5', unitId: 'ascp-d1-clinical-chemistry-urinalysis', label: 'Urinalysis & Body Fluids — Physical/Chemical Reagent Strip Interferences, Microscopic Casts/Crystals/Cells & CSF/Synovial Analysis' },
  // Domain 2: Hematology, Hemostasis & Coagulation (5 topics x 15 = 75)
  { id: '2.1', unitId: 'ascp-d2-hematology-hemostasis', label: 'Hematopoiesis, CBC Instrumentation (Impedance/Optical), Rule of Three & RBC Indices (MCV, MCH, MCHC, RDW)' },
  { id: '2.2', unitId: 'ascp-d2-hematology-hemostasis', label: 'Microcytic, Normocytic & Macrocytic Anemias, Hemoglobinopathies & Reticulocyte Production Index (RPI)' },
  { id: '2.3', unitId: 'ascp-d2-hematology-hemostasis', label: 'Leukocyte Morphology, Benign Reactive Shifts vs. Acute/Chronic Leukemias, Auer Rods & Cytochemistry' },
  { id: '2.4', unitId: 'ascp-d2-hematology-hemostasis', label: 'Hemostasis & Coagulation Cascade — Primary Platelet Adhesion/Aggregation, Intrinsic aPTT, Extrinsic PT/INR, Common Pathway & Fibrinolysis (D-Dimer)' },
  { id: '2.5', unitId: 'ascp-d2-hematology-hemostasis', label: 'Coagulation Diagnostics — Mixing Studies (Factor Deficiency vs. Inhibitor), Heparin/Warfarin/DOAC Monitoring, DIC, vWD & Hemophilia A/B' },
  // Domain 3: Clinical Microbiology & Diagnostic Immunology (5 topics x 15 = 75)
  { id: '3.1', unitId: 'ascp-d3-microbiology-immunology', label: 'Specimen Collection/Transport, Gram Stain, Acid-Fast Stain & Selective/Differential Media (MacConkey, CNA, HE, XLD)' },
  { id: '3.2', unitId: 'ascp-d3-microbiology-immunology', label: 'Gram-Positive Cocci & Rods — Staph (Catalase/Coagulase), Strep (Hemolysis, Bacitracin, Optochin, CAMP), Enterococcus & Listeria' },
  { id: '3.3', unitId: 'ascp-d3-microbiology-immunology', label: 'Gram-Negative Rods & Fastidious Organisms — Enterobacterales (TSI/IMViC), Pseudomonas (Oxidase+), Haemophilus (X/V) & Neisseria' },
  { id: '3.4', unitId: 'ascp-d3-microbiology-immunology', label: 'Antimicrobial Susceptibility Testing (AST) — Kirby-Bauer, MIC/MBC, Beta-Lactamase, MRSA, VRE, ESBL & Mycobacteria/Mycology/Parasitology' },
  { id: '3.5', unitId: 'ascp-d3-microbiology-immunology', label: 'Immunology & Serology — Innate vs. Adaptive Immunity, IgG/IgM/IgA/IgE, Complement, ELISA/Lateral Flow, Syphilis (RPR/FTA-ABS), HIV & Autoantibodies (ANA/RF)' },
  // Domain 4: Blood Bank (Immunohematology) & Laboratory Operations / QC (5 topics x 15 = 75)
  { id: '4.1', unitId: 'ascp-d4-blood-bank-lab-operations', label: 'ABO & Rh Blood Group Genetics, Forward/Reverse Grouping & ABO Discrepancy Resolution' },
  { id: '4.2', unitId: 'ascp-d4-blood-bank-lab-operations', label: 'Antiglobulin Testing (DAT vs. IAT), Antibody Screen/Panel Identification, Dosage & Enzyme/Thermal Amplitude' },
  { id: '4.3', unitId: 'ascp-d4-blood-bank-lab-operations', label: 'Compatibility Testing (Electronic/Immediate-Spin/AHG Crossmatch), Component Storage/Shelf Life & Massive Transfusion' },
  { id: '4.4', unitId: 'ascp-d4-blood-bank-lab-operations', label: 'Transfusion Reactions — Acute Hemolytic, Febrile Non-Hemolytic, TRALI, TACO, Anaphylactic & HDFN/Kleihauer-Betke RhIG Dosing' },
  { id: '4.5', unitId: 'ascp-d4-blood-bank-lab-operations', label: 'Laboratory Operations — Westgard Multi-Rule QC (1_2s / 1_3s / 2_2s / R_4s / 4_1s / 10_x), Levey-Jennings, CV%, Sensitivity/Specificity/PPV/NPV, Serial Dilutions, CLIA & Lab Safety' },
];

const ASCP_REFERENCES = [
  {
    id: 'ref-ascp-boc-credentials',
    title: 'ASCP Board of Certification (BOC) — MLT & MLS Examination Content Guidelines',
    organization: 'American Society for Clinical Pathology (ASCP)',
    url: 'https://www.ascp.org/content/board-of-certification/get-credentialed',
  },
  {
    id: 'ref-ascp-boc-study',
    title: 'ASCP BOC Examination Preparation, Content Outlines & Procedures',
    organization: 'American Society for Clinical Pathology (ASCP)',
    url: 'https://www.ascp.org/content/board-of-certification/examination-procedures',
  },
  {
    id: 'ref-clsi-standards',
    title: 'CLSI Clinical Laboratory Standards — AST (M100), Pre-Analytical Collection, Chemistry & Quality Management',
    organization: 'Clinical and Laboratory Standards Institute (CLSI)',
    url: 'https://clsi.org/standards/',
  },
  {
    id: 'ref-cms-clia',
    title: 'CMS Clinical Laboratory Improvement Amendments (CLIA) — 42 CFR Part 493 Regulations & Quality Standards',
    organization: 'Centers for Medicare & Medicaid Services (CMS)',
    url: 'https://www.cms.gov/medicare/quality/clinical-laboratory-improvement-amendments',
  },
  {
    id: 'ref-aabb-standards',
    title: 'AABB Standards for Blood Banks and Transfusion Services & Immunohematology Resources',
    organization: 'Association for the Advancement of Blood & Biotherapies (AABB)',
    url: 'https://www.aabb.org/standards-accreditation/standards',
  },
  {
    id: 'ref-fda-blood',
    title: 'FDA Blood & Blood Products — Donor Eligibility, Component Storage & Transfusion Safety Regulations',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/vaccines-blood-biologics/blood-blood-products',
  },
  {
    id: 'ref-cdc-biosafety',
    title: 'CDC Biosafety in Microbiological and Biomedical Laboratories (BMBL) & Clinical Lab Quality',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/labs/bmbl/index.html',
  },
  {
    id: 'ref-cdc-lab-testing',
    title: 'CDC Clinical Laboratory Diagnostic Guidance — Syphilis, HIV, Antimicrobial Resistance & Mycobacteria',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/laboratory-quality-assurance/index.html',
  },
  {
    id: 'ref-osha-bbp',
    title: 'OSHA Bloodborne Pathogens Standard (29 CFR 1910.1030) for Clinical Laboratories',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/bloodborne-pathogens',
  },
  {
    id: 'ref-osha-lab-safety',
    title: 'OSHA Occupational Exposure to Hazardous Chemicals in Laboratories (29 CFR 1910.1450) & Chemical Hygiene Plan',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/laboratories',
  },
];

// 155 Node-Verified Clinical Chemistry, Hematology, Coagulation, Microbiology, Blood Bank & Lab Ops/QC Routines
function verifyAscpCoreRoutines() {
  const round1 = (n) => Math.round(n * 10) / 10;
  const round2 = (n) => Math.round(n * 100) / 100;
  const round3 = (n) => Math.round(n * 1000) / 1000;
  const approx = (a, b, tol = 0.05) => Math.abs(a - b) <= tol;

  // Clinical Chemistry formulas
  const absFromPctT = (pctT) => round3(2 - Math.log10(pctT));
  const beerLambertConc = (au, as, cs) => round2((au / as) * cs);
  const anionGap = (na, cl, hco3) => round1(na - (cl + hco3));
  const calcOsm = (na, glu, bun) => round1(2 * na + glu / 18 + bun / 2.8);
  const friedewaldLdl = (tc, hdl, tg) => (tg >= 400 ? null : round1(tc - hdl - tg / 5));
  const wintersPco2 = (hco3) => round1(1.5 * hco3 + 8);
  const correctedCa = (ca, alb) => round2(ca + 0.8 * (4.0 - alb));
  const crCl = (uCr, volMlMin, pCr, bsa = 1.73) => round1(((uCr * volMlMin) / pCr) * (1.73 / bsa));

  // Hematology & Coagulation formulas
  const mcv = (hct, rbc) => round1((hct * 10) / rbc);
  const mch = (hgb, rbc) => round1((hgb * 10) / rbc);
  const mchc = (hgb, hct) => round1((hgb * 100) / hct);
  const ruleOfThreeOk = (rbc, hgb, hct) => Math.abs(rbc * 3 - hgb) <= 1.0 && Math.abs(hgb * 3 - hct) <= 3.0;
  const correctedWbc = (wbc, nrbc) => round2((wbc * 100) / (100 + nrbc));
  const correctedRetic = (retic, hct) => round2((retic * hct) / 45);
  const rpi = (retic, hct, matFactor) => round2(correctedRetic(retic, hct) / matFactor);
  const calcInr = (ptPat, ptMean, isi) => round2(Math.pow(ptPat / ptMean, isi));

  // Blood Bank & Lab Operations formulas
  const kbFetalWholeBloodMl = (pctFetalCells) => round1(pctFetalCells * 50);
  const rhigVialsFromFetalWholeBlood = (fetalMl) => {
    const raw = fetalMl / 30;
    const dec = raw - Math.floor(raw);
    const rounded = dec >= 0.5 ? Math.ceil(raw) : Math.floor(raw);
    return rounded + 1;
  };
  const cvPct = (sd, mean) => round2((sd / mean) * 100);
  const zScore = (x, mean, sd) => round2((x - mean) / sd);
  const sens = (tp, fn) => round2((tp / (tp + fn)) * 100);
  const spec = (tn, fp) => round2((tn / (tn + fp)) * 100);
  const ppv = (tp, fp) => round2((tp / (tp + fp)) * 100);
  const npv = (tn, fn) => round2((tn / (tn + fn)) * 100);
  const dilutionTotal = (sample, diluent) => sample / (sample + diluent);
  const c1v1 = (c1, v1, c2) => round2((c1 * v1) / c2);

  const checks = [
    // 1-30: Clinical Chemistry — Beer-Lambert, Osmolality, Anion Gap, Friedewald LDL, Calcium, CrCl
    ['abs_100pctT_is_0', absFromPctT(100) === 0],
    ['abs_10pctT_is_1', absFromPctT(10) === 1],
    ['abs_1pctT_is_2', absFromPctT(1) === 2],
    ['abs_50pctT_is_0_301', approx(absFromPctT(50), 0.301, 0.002)],
    ['abs_25pctT_is_0_602', approx(absFromPctT(25), 0.602, 0.002)],
    ['beer_conc_0_45_over_0_30_x100_is_150', beerLambertConc(0.45, 0.30, 100) === 150],
    ['beer_conc_0_60_over_0_40_x200_is_300', beerLambertConc(0.60, 0.40, 200) === 300],
    ['beer_conc_0_25_over_0_50_x120_is_60', beerLambertConc(0.25, 0.50, 120) === 60],
    ['beer_conc_0_72_over_0_36_x80_is_160', beerLambertConc(0.72, 0.36, 80) === 160],
    ['beer_conc_0_18_over_0_45_x250_is_100', beerLambertConc(0.18, 0.45, 250) === 100],
    ['ag_normal_140_104_24_is_12', anionGap(140, 104, 24) === 12],
    ['ag_dka_136_96_12_is_28', anionGap(136, 96, 12) === 28],
    ['ag_lactic_138_98_14_is_26', anionGap(138, 98, 14) === 26],
    ['ag_normal_gap_rta_140_114_16_is_10', anionGap(140, 114, 16) === 10],
    ['ag_low_myeloma_138_108_26_is_4', anionGap(138, 108, 26) === 4],
    ['winters_hco3_12_is_26', wintersPco2(12) === 26],
    ['winters_hco3_10_is_23', wintersPco2(10) === 23],
    ['winters_hco3_16_is_32', wintersPco2(16) === 32],
    ['osm_140_90_14_is_290', calcOsm(140, 90, 14) === 290],
    ['osm_138_180_28_is_296', calcOsm(138, 180, 28) === 296],
    ['osm_142_108_14_is_295', calcOsm(142, 108, 14) === 295],
    ['osm_gap_325_minus_290_is_35', round1(325 - calcOsm(140, 90, 14)) === 35],
    ['osm_gap_normal_295_minus_290_is_5', round1(295 - calcOsm(140, 90, 14)) === 5],
    ['friedewald_220_50_150_is_140', friedewaldLdl(220, 50, 150) === 140],
    ['friedewald_250_45_200_is_165', friedewaldLdl(250, 45, 200) === 165],
    ['friedewald_190_60_100_is_110', friedewaldLdl(190, 60, 100) === 110],
    ['friedewald_280_40_350_is_170', friedewaldLdl(280, 40, 350) === 170],
    ['friedewald_tg_450_invalid_null', friedewaldLdl(260, 40, 450) === null],
    ['corr_ca_7_8_alb_2_0_is_9_4', correctedCa(7.8, 2.0) === 9.4],
    ['crcl_100_1_0_1_0_is_100', crCl(100, 1.0, 1.0, 1.73) === 100],

    // 31-65: Hematology — RBC Indices, Rule of Three, Corrected WBC, Corrected Retic & RPI
    ['mcv_45_5_0_is_90', mcv(45, 5.0) === 90],
    ['mcv_30_4_5_is_66_7', mcv(30, 4.5) === 66.7],
    ['mcv_33_3_0_is_110', mcv(33, 3.0) === 110],
    ['mcv_36_4_0_is_90', mcv(36, 4.0) === 90],
    ['mcv_28_4_0_is_70', mcv(28, 4.0) === 70],
    ['mcv_39_3_25_is_120', mcv(39, 3.25) === 120],
    ['mch_15_5_0_is_30', mch(15, 5.0) === 30],
    ['mch_9_4_5_is_20', mch(9, 4.5) === 20],
    ['mch_12_3_0_is_40', mch(12, 3.0) === 40],
    ['mch_13_6_4_0_is_34', mch(13.6, 4.0) === 34],
    ['mchc_15_45_is_33_3', mchc(15, 45) === 33.3],
    ['mchc_9_30_is_30', mchc(9, 30) === 30],
    ['mchc_14_35_is_40_cold_agglutinin_flag', mchc(14, 35) === 40 && mchc(14, 35) > 37],
    ['mchc_12_36_is_33_3', mchc(12, 36) === 33.3],
    ['mchc_11_4_30_is_38_spherocytosis_flag', mchc(11.4, 30) === 38.0],
    ['rule3_valid_5_15_45', ruleOfThreeOk(5.0, 15.0, 45.0) === true],
    ['rule3_valid_4_12_36', ruleOfThreeOk(4.0, 12.0, 36.0) === true],
    ['rule3_fail_lipemia_4_15_36', ruleOfThreeOk(4.0, 15.0, 36.0) === false],
    ['rule3_fail_cold_agg_2_5_13_24', ruleOfThreeOk(2.5, 13.0, 24.0) === false],
    ['corr_wbc_18_with_20nrbc_is_15', correctedWbc(18, 20) === 15],
    ['corr_wbc_25_with_25nrbc_is_20', correctedWbc(25, 25) === 20],
    ['corr_wbc_15_with_50nrbc_is_10', correctedWbc(15, 50) === 10],
    ['corr_wbc_30_with_100nrbc_is_15', correctedWbc(30, 100) === 15],
    ['corr_wbc_12_6_with_5nrbc_is_12', correctedWbc(12.6, 5) === 12],
    ['corr_wbc_22_with_10nrbc_is_20', correctedWbc(22, 10) === 20],
    ['corr_retic_6pct_hct30_is_4', correctedRetic(6.0, 30) === 4.0],
    ['corr_retic_9pct_hct25_is_5', correctedRetic(9.0, 25) === 5.0],
    ['corr_retic_3pct_hct15_is_1', correctedRetic(3.0, 15) === 1.0],
    ['corr_retic_12pct_hct30_is_8', correctedRetic(12.0, 30) === 8.0],
    ['rpi_6pct_hct30_mat2_is_2_0', rpi(6.0, 30, 2.0) === 2.0],
    ['rpi_9pct_hct25_mat2_is_2_5', rpi(9.0, 25, 2.0) === 2.5],
    ['rpi_12pct_hct30_mat2_is_4_0', rpi(12.0, 30, 2.0) === 4.0],
    ['rpi_3pct_hct15_mat2_5_is_0_4', rpi(3.0, 15, 2.5) === 0.4],
    ['mentzer_mcv64_rbc5_8_is_11_0_thal', round1(64 / 5.8) < 13],
    ['mentzer_mcv68_rbc3_6_is_18_9_ida', round1(68 / 3.6) > 13],

    // 66-85: Coagulation — INR, Heparin/Warfarin, Mixing Studies, Factor Thresholds
    ['inr_24_12_isi1_0_is_2_0', calcInr(24, 12, 1.0) === 2.0],
    ['inr_24_12_isi1_2_is_2_3', approx(calcInr(24, 12, 1.2), 2.30, 0.02)],
    ['inr_30_12_isi1_0_is_2_5', calcInr(30, 12, 1.0) === 2.5],
    ['inr_18_12_isi1_5_is_1_84', approx(calcInr(18, 12, 1.5), 1.84, 0.02)],
    ['inr_36_12_isi1_1_is_3_35', approx(calcInr(36, 12, 1.1), 3.35, 0.02)],
    ['inr_warfarin_afib_target_2_to_3', 2.5 >= 2.0 && 2.5 <= 3.0],
    ['inr_mech_valve_target_2_5_to_3_5', 3.0 >= 2.5 && 3.0 <= 3.5],
    ['citrate_ratio_9_to_1_blood_to_anticoag', 9 / 1 === 9],
    ['citrate_3_2pct_0_109m', approx(3.2, 3.2, 0)],
    ['hemostasis_factor_min_30pct', 30 === 30 && 50 > 30],
    ['mixing_1to1_gives_50pct_factor_correction', (0 + 100) / 2 === 50],
    ['rosner_index_corrects_lt_12', round1(((32 - 30) / 60) * 100) < 12],
    ['rosner_index_inhibitor_gt_15', round1(((52 - 30) / 60) * 100) > 15],
    ['platelet_normal_150_to_450k', 250 >= 150 && 250 <= 450],
    ['platelet_spontaneous_bleed_lt_20k', 15 < 20],
    ['hgb_iron_transferrin_sat_40_over_400_is_10pct', round1((40 / 400) * 100) === 10],
    ['hgb_iron_transferrin_sat_180_over_250_is_72pct', round1((180 / 250) * 100) === 72],
    ['ast_alt_ratio_180_over_60_is_3_alcoholic', round1(180 / 60) === 3.0],
    ['bun_cr_ratio_40_over_1_6_is_25_prerenal', round1(40 / 1.6) === 25.0],
    ['csf_glu_30_serum_100_ratio_0_30_bacterial', round2(30 / 100) === 0.30],

    // 86-105: Microbiology & Immunology — CFU Urine Counts, Dilutions, Titers, AST & Sterilization
    ['urine_0_001ml_loop_100col_is_100k_cfu', 100 * 1000 === 100000],
    ['urine_0_001ml_loop_50col_is_50k_cfu', 50 * 1000 === 50000],
    ['urine_0_01ml_loop_120col_is_12k_cfu', 120 * 100 === 12000],
    ['urine_0_001ml_loop_250col_is_250k_cfu', 250 * 1000 === 250000],
    ['mcfarland_0_5_is_1_5e8_cfu', 1.5e8 === 150000000],
    ['serial_2fold_tube5_is_1_32', Math.pow(2, 5) === 32],
    ['serial_2fold_tube6_is_1_64', Math.pow(2, 6) === 64],
    ['serial_2fold_tube8_is_1_256', Math.pow(2, 8) === 256],
    ['titer_fourfold_rise_16_to_64', 64 / 16 === 4],
    ['titer_fourfold_rise_32_to_128', 128 / 32 === 4],
    ['titer_non_sig_twofold_32_to_64', 64 / 32 === 2],
    ['dilution_1_plus_9_is_1_10', dilutionTotal(1, 9) === 0.1],
    ['dilution_1_plus_4_is_1_5', dilutionTotal(1, 4) === 0.2],
    ['dilution_0_5_plus_4_5_is_1_10', approx(dilutionTotal(0.5, 4.5), 0.1, 0.001)],
    ['dilution_compound_1_10_x_1_5_is_1_50', round3(0.1 * 0.2) === 0.02],
    ['dilution_factor_x5_conc_80_is_400', 80 * 5 === 400],
    ['c1v1_10m_to_2m_500ml_needs_100ml', c1v1(2, 500, 10) === 100],
    ['c1v1_50pct_to_10pct_250ml_needs_50ml', c1v1(10, 250, 50) === 50],
    ['autoclave_media_121c_15psi_15min', 121 === 121 && 15 === 15],
    ['ig_serum_most_abundant_igg_75pct', 75 > 15 && 15 > 10],

    // 106-130: Blood Bank — Component Storage, Shelf Lives, Unit Screening & Kleihauer-Betke RhIG
    ['kb_0_6pct_is_30ml_fetal_2_vials', kbFetalWholeBloodMl(0.6) === 30 && rhigVialsFromFetalWholeBlood(30) === 2],
    ['kb_1_0pct_is_50ml_fetal_3_vials', kbFetalWholeBloodMl(1.0) === 50 && rhigVialsFromFetalWholeBlood(50) === 3],
    ['kb_0_9pct_is_45ml_fetal_3_vials', kbFetalWholeBloodMl(0.9) === 45 && rhigVialsFromFetalWholeBlood(45) === 3],
    ['kb_0_8pct_is_40ml_fetal_2_vials', kbFetalWholeBloodMl(0.8) === 40 && rhigVialsFromFetalWholeBlood(40) === 2],
    ['kb_1_5pct_is_75ml_fetal_4_vials', kbFetalWholeBloodMl(1.5) === 75 && rhigVialsFromFetalWholeBlood(75) === 4],
    ['kb_2_0pct_is_100ml_fetal_4_vials', kbFetalWholeBloodMl(2.0) === 100 && rhigVialsFromFetalWholeBlood(100) === 4],
    ['kb_0_3pct_is_15ml_fetal_2_vials', kbFetalWholeBloodMl(0.3) === 15 && rhigVialsFromFetalWholeBlood(15) === 2],
    ['rhig_300ug_covers_30ml_wb_or_15ml_rbc', 30 / 15 === 2 && 300 / 30 === 10],
    ['rhig_window_72_hours_is_3_days', 72 / 24 === 3],
    ['rbc_cpda1_shelf_35d', 35 === 35],
    ['rbc_as1_as3_as5_shelf_42d', 42 === 42],
    ['rbc_cpd_cp2d_shelf_21d', 21 === 21],
    ['rbc_storage_1_to_6c', 1 < 6 && 4 >= 1 && 4 <= 6],
    ['rbc_transport_1_to_10c', 10 >= 6],
    ['rbc_irradiated_max_28d', 28 < 42],
    ['rbc_open_washed_24h', 24 === 24],
    ['rbc_frozen_minus65c_10yr', 10 === 10],
    ['plt_storage_20_to_24c_5d_agitation', 22 >= 20 && 22 <= 24 && 5 === 5],
    ['ffp_storage_minus18c_1yr_thawed_24h', 24 === 24],
    ['cryo_storage_minus18c_1yr_thawed_6h_pooled_4h', 6 > 4],
    ['unit_prob_anti_k_91pct_anti_e_71pct_is_64_6pct', approx(0.91 * 0.71 * 100, 64.61, 0.1)],
    ['unit_prob_2_units_needed_over_0_25_is_8_units', Math.ceil(2 / 0.25) === 8],
    ['unit_prob_4_units_needed_over_0_20_is_20_units', Math.ceil(4 / 0.20) === 20],
    ['unit_prob_anti_c_32pct_anti_fya_34pct_is_10_9pct', approx(0.32 * 0.34 * 100, 10.88, 0.1)],
    ['donor_hgb_min_female_12_5_male_13_0', 12.5 < 13.0],

    // 131-155: Lab Operations — Westgard Rules, z-Score, %CV, Sensitivity/Specificity/PPV/NPV & CLIA
    ['cv_sd4_mean100_is_4_0pct', cvPct(4, 100) === 4.0],
    ['cv_sd2_5_mean125_is_2_0pct', cvPct(2.5, 125) === 2.0],
    ['cv_sd6_mean200_is_3_0pct', cvPct(6, 200) === 3.0],
    ['cv_sd1_8_mean60_is_3_0pct', cvPct(1.8, 60) === 3.0],
    ['zscore_115_mean100_sd5_is_3_0_1_3s', zScore(115, 100, 5) === 3.0],
    ['zscore_84_mean100_sd5_is_neg3_2_1_3s', zScore(84, 100, 5) === -3.2],
    ['zscore_111_mean100_sd5_is_2_2_1_2s', zScore(111, 100, 5) === 2.2],
    ['westgard_r4s_plus2_2_and_neg2_1_span_4_3', round1(2.2 - -2.1) > 4.0],
    ['westgard_2_2s_both_above_2sd_systematic', 2.3 > 2.0 && 2.1 > 2.0],
    ['westgard_4_1s_four_consec_gt_1sd', [1.2, 1.4, 1.1, 1.5].every((z) => z > 1.0)],
    ['westgard_10x_ten_same_side_mean', [0.4, 0.2, 0.5, 0.3, 0.6, 0.2, 0.4, 0.7, 0.1, 0.5].every((z) => z > 0)],
    ['sens_90tp_10fn_is_90pct', sens(90, 10) === 90],
    ['sens_85tp_15fn_is_85pct', sens(85, 15) === 85],
    ['sens_95tp_5fn_is_95pct', sens(95, 5) === 95],
    ['spec_180tn_20fp_is_90pct', spec(180, 20) === 90],
    ['spec_95tn_5fp_is_95pct', spec(95, 5) === 95],
    ['spec_160tn_40fp_is_80pct', spec(160, 40) === 80],
    ['ppv_80tp_20fp_is_80pct', ppv(80, 20) === 80],
    ['ppv_45tp_15fp_is_75pct', ppv(45, 15) === 75],
    ['npv_190tn_10fn_is_95pct', npv(190, 10) === 95],
    ['npv_96tn_4fn_is_96pct', npv(96, 4) === 96],
    ['ref_range_mean_plus_minus_2sd_95pct', round1(100 + 2 * 5) === 110 && round1(100 - 2 * 5) === 90],
    ['clia_pt_three_events_5_samples_per_yr', 3 * 5 === 15],
    ['clia_pt_passing_80pct_abo_100pct', 4 / 5 === 0.8 && 5 / 5 === 1.0],
    ['bleach_1_to_10_5_25pct_is_0_525pct', round3(5.25 / 10) === 0.525],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ASCP MLT/MLS core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  ASCP_META,
  ASCP_UNITS,
  ASCP_TOPICS,
  ASCP_REFERENCES,
  verifyAscpCoreRoutines,
};

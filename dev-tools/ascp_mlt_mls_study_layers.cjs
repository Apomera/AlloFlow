'use strict';

// Study Layers for ASCP BOC MLT / MLS Core Foundations (`ascp-mlt-mls-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored ASCP clinical lab workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { ASCP_UNITS, ASCP_TOPICS } = require('./ascp_mlt_mls_blueprint.cjs');

function buildAscpStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'ascp-qr-01',
      unitId: ASCP_UNITS[0].id,
      title: 'D1 Quick Reference: Clinical Chemistry Formulas, ABG, SPEP, Organ Panels & Urinalysis',
      formulas: [
        'Beer-Lambert Law: A = 2 - log10(%T) · Unknown Concentration C_u = (A_u / A_s) × C_s (100%T=0, 10%T=1, 1%T=2)',
        'Serum Osmolality & Gap: Calc Osm = 2(Na) + Glucose/18 + BUN/2.8 · Gap = Measured - Calc (> 10 flags volatile alcohols; use freezing-point!)',
        'Anion Gap & Winter’s Formula: AG = Na - (Cl + HCO3) (Ref 8–16) · Expected pCO2 = 1.5(HCO3) + 8 ± 2 · 20:1 HCO3:H2CO3 = pH 7.40',
        'Friedewald LDL: LDL = Total Cholesterol - HDL - (TG / 5) — VALID ONLY IF TG < 400 mg/dL (else run direct LDL)',
        'Corrected Calcium & CrCl: Corr Ca = Ca + 0.8(4.0 - Albumin) · CrCl = (U × V / P) × (1.73 / BSA)',
      ],
      decisionRules: [
        'ISE & Pre-Analytical Traps: Indirect ISE dilutes sample -> pseudohyponatremia in severe lipemia/myeloma (Direct ISE immune); Hemolysis spikes K+, LD, AST, Mg, PO4; EDTA carryover = high K+ + crashed Ca2+ & ALP.',
        'SPEP (pH 8.6 Anode->Cathode): Albumin, Alpha-1, Alpha-2 (spiked in Nephrotic), Beta (Beta-Gamma bridge = IgA cirrhosis), Gamma (sharp M-spike = Myeloma; fibrinogen band in plasma mimics M-spike!).',
        'Organ & UA/Fluid Keys: High ALP + High GGT = Biliary (Normal GGT = Bone); Primary Thyroid = TSH & FT4 opposite; Dipstick Protein misses Bence-Jones, Ketones miss beta-OH-butyrate, Ascorbate causes false-neg blood/glu; CSF 1=Chem, 2=Micro, 3=Heme; Gout = MSU needle, Yellow parallel (Negative biref).',
      ],
      cautions: [
        'NEVER calculate Friedewald LDL when triglycerides >= 400 mg/dL, and NEVER use vapor-pressure osmometry for suspected methanol/ethanol poisoning.',
        'Protect neonatal bilirubin from light, separate glucose promptly (or use NaF gray-top), and vent air bubbles out of heparinized ABG syringes immediately.',
      ],
    },
    {
      id: 'ascp-qr-02',
      unitId: ASCP_UNITS[1].id,
      title: 'D2 Quick Reference: CBC Indices, Anemias, Leukemias, Coagulation Cascades & Mixing Studies',
      formulas: [
        'RBC Indices: MCV = (Hct × 10) / RBC (80–100 fL) · MCH = (Hgb × 10) / RBC (27–31 pg) · MCHC = (Hgb × 100) / Hct (32–36 g/dL)',
        'Rule of Three & Corrected WBC: RBC × 3 ≈ Hgb (±1), Hgb × 3 ≈ Hct (±3) · Corr WBC = WBC × 100 / (100 + nRBCs)',
        'Corrected Retic & RPI: Corr Retic = Retic × (Hct / 45) · RPI = Corr Retic / Maturation Factor (>= 2–3 hemolytic/bleed; < 2 hypoproliferative)',
        'INR & Citrate Ratio: INR = (PT_pat / PT_mean)^ISI (Target 2.0–3.0 standard; 2.5–3.5 mech valve) · 9:1 blood-to-3.2%-citrate (adjust if Hct > 55%)',
        'Mentzer Index & Rosner Index: Mentzer = MCV / RBC (< 13 favors Thalassemia, > 13 favors IDA) · Rosner = [(Mix - Normal)/Patient] × 100 (> 15% = Inhibitor)',
      ],
      decisionRules: [
        'MCHC > 38 g/dL Triage: Cold Agglutinins (low RBC, high MCV/MCHC) -> WARM at 37°C; Lipemia (normal MCV, high Hgb/MCHC) -> SALINE PLASMA REPLACEMENT; EDTA platelet clumps -> redraw in citrate (× 1.1).',
        'Anemia & Leukemia Keys: IDA = Low Ferr/High TIBC/High RDW; ACD = High Ferr/Low TIBC; B12 = High MMA + hypersegmented PMNs; Alk Hb Gel (Cathode->Anode) = C-S-F-A; AML = MPO+/Auer rods (APL = t(15;17)+DIC); ALL = MPO-/TdT+; CML = Low LAP + t(9;22); Leukemoid = High LAP.',
        'Coagulation & Mixing Studies: GPIb = Adhesion (Bernard-Soulier); GPIIb/IIIa = Aggregation (Glanzmann); 1:1 Mix corrects = factor def, no imm correction = Lupus (thrombosis!)/Heparin (high TT + NORMAL Reptilase!), prolongs at 2h = FVIII inhibitor; FXIII = 5M urea; DIC = Low Plt/Fib + High PT/aPTT/D-Dimer.',
      ],
      cautions: [
        'Factor XII deficiency prolongs aPTT markedly without clinical bleeding; Lupus anticoagulant prolongs aPTT without bleeding and causes THROMBOSIS.',
        'Always perform a 2-hour 37°C incubated 1:1 mixing study so time-dependent Factor VIII autoantibodies are not missed.',
      ],
    },
    {
      id: 'ascp-qr-03',
      unitId: ASCP_UNITS[2].id,
      title: 'D3 Quick Reference: Clinical Microbiology ID Trees, AST Resistance & Diagnostic Serology',
      formulas: [
        'Urine Colony Count & Kirby-Bauer: 0.001 mL calibrated loop × 1,000 (>= 100 colonies = >= 100,000 CFU/mL) · 0.5 McFarland ≈ 1.5 × 10^8 CFU/mL',
        'Kirby-Bauer Standardization: Mueller-Hinton 4 mm deep, pH 7.2–7.4, ambient air at 35°C for 16–18 h (NO CO2 for routine organisms!)',
        'ESBL Confirmatory Rule: >= 5 mm zone increase when clavulanic acid is added to cefotaxime or ceftazidime',
        'Serologic Titer Change: Significant rise or treatment response (RPR) requires >= 4-fold change (2 serial two-fold dilution tubes)',
        'Sputum Rejection & Blood Culture Ratio: Reject sputum > 25 squamous epi/10× LPF · Adult blood-to-broth ratio = 1:5 to 1:10',
      ],
      decisionRules: [
        'Gram-Positive Tree: Catalase splits Staph(+) from Strep(-); Coag+ = S. aureus, Novo-R = S. saprophyticus; GAS = Beta/Bac-S/PYR+; GBS = Beta/CAMP+/Hipp+; Pneumo = Alpha/Opto-S/BileSol+; Enterococcus = BE+/6.5%NaCl+/PYR+; Listeria = Cat+/Beta/25°C umbrella motility.',
        'Gram-Negative & Fastidious Tree: Enterobacterales = Oxidase- (E. coli ++--, Kleb --++ non-motile, Salm K/A H2S+ Ure-, Shig K/A non-motile, Proteus H2S+ Ure+ PAD+); Pseudomonas = K/K Ox+ 42°C; H. flu = X+V (Chocolate); Neisseria = Ox+ (Gon=G, Men=G+M, M. cat=DNase+ no sugar).',
        'AST & Serology Keys: Cefoxitin disk = MRSA (mecA/PBP2a); Positive D-test = report Clinda RESISTANT; Prozone = excess Ab (dilute serum!); Syphilis = RPR (monitor tx) + FTA-ABS; HIV = 4th-gen -> Diff -> RNA; HBV Vax = Anti-HBs ONLY; SLE = anti-dsDNA/Sm; RA = anti-CCP.',
      ],
      cautions: [
        'NEVER refrigerate CSF or genital Neisseria swabs, NEVER pick sheep blood agar RBCs into catalase H2O2, and NEVER report clindamycin susceptible if a D-test is positive.',
        'Treponemal FTA-ABS stays positive for life after cure; monitor syphilis therapy strictly with quantitative RPR/VDRL titers.',
      ],
    },
    {
      id: 'ascp-qr-04',
      unitId: ASCP_UNITS[3].id,
      title: 'D4 Quick Reference: Blood Bank ABO/AHG/Components/RhIG & Lab Operations Westgard QC',
      formulas: [
        'Kleihauer-Betke & RhIG Vials: mL Fetal Whole Blood = % Fetal Cells × 50 · Vials = round(mL / 30) + 1 mandatory safety vial (<= 72 h; 300 µg = 30 mL WB / 15 mL RBC)',
        'Antigen-Negative Donor Screening: Expected Units to Screen = Units Needed / (% Antigen-1 Neg × % Antigen-2 Neg)',
        'Precision & Westgard z-Score: %CV = (SD / Mean) × 100 · z = (Value - Mean) / SD',
        'Diagnostic 2×2 Metrics: Sens = TP/(TP+FN) · Spec = TN/(TN+FP) · PPV = TP/(TP+FP) · NPV = TN/(TN+FN)',
        'Dilutions & Solutions: Dilution = Sample / (Sample + Diluent) · Serial 2-fold Tube n = 1:2^n · C1V1 = C2V2',
      ],
      decisionRules: [
        'ABO, AHG & Enzymes: Group I=missing Ab (RT/4°C), II=weak Ag (A1 lectin/acidify), III=rouleaux (SALINE REPLACE), IV=cold Ab (37°C); Bombay (hh) gets hh ONLY; Neg AHG needs +Check Cells; Dosage = Rh(C/c/E/e), Kidd, Duffy, MNS; Enzymes DESTROY Duffy/MNS, ENHANCE Rh/Kidd; Past sig Ab = Ag-neg + Full AHG XM.',
        'Components & Reactions: RBC 1–6°C (CPDA-1 35d, AS 42d, Irrad 28d prevents TA-GVHD, Washed 24h); Plt 20–24°C 5d agitate; FFP thawed 1–6°C 24h; Cryo thawed 20–24°C 6h (4h pool); Stop Reaction -> Clerical + Visual Hemolysis + Post-DAT; TRALI = normal BNP vs. TACO = high BNP; IgA def = washed RBCs.',
        'Westgard QC, CLIA & Safety: 1_2s = WARNING; Random Reject = 1_3s, R_4s; Systematic Reject = 2_2s, 4_1s, 10_x; CLIA PT = 3×5/yr (80% general, 100% ABO/Rh); Blood spill = fresh 1:10 bleach; Add Acid to Water; Class C fire = electrical (CO2/ABC); Class II BSC protects worker + specimen.',
      ],
      cautions: [
        'NEVER transfuse standard Group O RBCs to a Bombay (hh) recipient, NEVER refrigerate platelets or thawed cryoprecipitate, and NEVER forget the +1 safety vial on Kleihauer-Betke RhIG dosing.',
        'Never reject an analytical run on a solitary 1_2s warning alone—check 1_3s, 2_2s, R_4s, 4_1s, and 10_x first.',
      ],
    },
  ];

  const glossary = [
    { term: 'Beer-Lambert Law', definition: 'Spectrophotometric law stating absorbance is directly proportional to concentration and pathlength (A = abc) and logarithmically tied to transmittance via A = 2 - log10(%T).', unitId: ASCP_UNITS[0].id },
    { term: 'Indirect vs. Direct ISE', definition: 'Potentiometric electrolyte sensors: indirect ISE dilutes serum (causing pseudohyponatremia in severe lipemia/myeloma), whereas direct ISE measures undiluted whole-blood water activity accurately.', unitId: ASCP_UNITS[0].id },
    { term: 'Serum Osmolal Gap', definition: 'Difference between freezing-point measured osmolality and calculated osmolality (2Na + Glu/18 + BUN/2.8); a gap > 10 mOsm/kg indicates unmeasured volatile alcohols or glycols.', unitId: ASCP_UNITS[0].id },
    { term: 'Serum Anion Gap', definition: 'Electrolyte calculation Na - (Cl + HCO3) (reference 8–16 mmol/L) distinguishing high-gap metabolic acidosis (DKA, lactic, uremia, toxins) from normal-gap hyperchloremic acidosis (diarrhea, RTA).', unitId: ASCP_UNITS[0].id },
    { term: 'Friedewald LDL Formula', definition: 'Calculated LDL cholesterol = Total Cholesterol - HDL - (Triglycerides / 5), valid strictly when fasting triglycerides are below 400 mg/dL.', unitId: ASCP_UNITS[0].id },
    { term: 'Serum Protein Electrophoresis (SPEP)', definition: 'Alkaline pH 8.6 separation of serum proteins from anode to cathode (Albumin, Alpha-1, Alpha-2, Beta, Gamma) diagnosing nephrotic syndrome, cirrhosis, and monoclonal myeloma spikes.', unitId: ASCP_UNITS[0].id },
    { term: 'Bence-Jones Protein', definition: 'Monoclonal immunoglobulin free kappa or lambda light chains excreted in urine of multiple myeloma patients; missed by albumin-specific urine dipsticks and detected by SSA/IFE.', unitId: ASCP_UNITS[0].id },
    { term: 'Monosodium Urate vs. CPPD Crystals', definition: 'Synovial gout crystals (MSU) are needle-shaped and negatively birefringent (yellow parallel to slow axis), whereas pseudogout crystals (CPPD) are rhomboid and positively birefringent (blue parallel).', unitId: ASCP_UNITS[0].id },
    { term: 'Coulter Impedance Principle', definition: 'Hematology counting principle measuring electrical resistance pulses across an aperture where pulse count equals cell number and pulse height equals cell volume (MCV).', unitId: ASCP_UNITS[1].id },
    { term: 'Rule of Three & MCHC > 38 Flag', definition: 'Normocytic CBC check (RBC×3≈Hgb, Hgb×3≈Hct ±3); impossible MCHC > 38 g/dL flags cold agglutinins (warm 37°C) or severe lipemia (saline plasma replacement).', unitId: ASCP_UNITS[1].id },
    { term: 'Reticulocyte Production Index (RPI)', definition: 'Corrected reticulocyte count (Retic × Hct/45) divided by the hematocrit maturation shift factor; RPI >= 2–3 signals active erythropoiesis (hemolysis/bleed), while < 2 signals marrow hypoproliferation.', unitId: ASCP_UNITS[1].id },
    { term: 'Auer Rods & APL t(15;17)', definition: 'Fused myeloperoxidase-positive primary granules pathognomonic for AML; dense bundles ("faggot cells") in Acute Promyelocytic Leukemia t(15;17) trigger life-threatening DIC.', unitId: ASCP_UNITS[1].id },
    { term: 'LAP Score (CML vs. Leukemoid)', definition: 'Leukocyte Alkaline Phosphatase cytochemical stain of mature neutrophils: markedly LOW in t(9;22) Chronic Myeloid Leukemia and markedly HIGH in benign reactive leukemoid reactions.', unitId: ASCP_UNITS[1].id },
    { term: 'Primary Hemostasis Receptors', definition: 'Platelet GPIb binds vWF for vascular ADHESION (absent in Bernard-Soulier giant platelets), whereas GPIIb/IIIa binds fibrinogen for platelet AGGREGATION (absent in Glanzmann thrombasthenia).', unitId: ASCP_UNITS[1].id },
    { term: '1:1 Coagulation Mixing Study', definition: 'Diagnostic test mixing equal volumes of patient and normal pooled plasma: immediate/2-h correction = factor deficiency; no immediate correction = lupus/heparin; 2-h re-prolongation = FVIII inhibitor.', unitId: ASCP_UNITS[1].id },
    { term: 'Thrombin Time vs. Reptilase Time', definition: 'Both assays prolong in low/abnormal fibrinogen, whereas unfractionated heparin dramatically prolongs Thrombin Time while leaving snake-venom Reptilase Time completely normal.', unitId: ASCP_UNITS[1].id },
    { term: 'Selective & Differential Agars', definition: 'Plating media suppressing non-target flora while visually distinguishing pathogens: MacConkey (Gram-neg, LF pink), CNA (Gram-pos), HE (Salmonella green + black H2S), and XLD (Salmonella red + black).', unitId: ASCP_UNITS[2].id },
    { term: 'CAMP & Hippurate Tests', definition: 'Arrowhead synergistic beta-hemolysis with S. aureus (CAMP) and sodium hippurate hydrolysis confirm Group B Streptococcus agalactiae (catalase-negative cocci; Listeria is catalase-positive rods).', unitId: ASCP_UNITS[2].id },
    { term: 'TSI & IMViC Identification', definition: 'Core Enterobacterales biochemical panels: E. coli (A/A, ++--), Klebsiella (A/A, --++, non-motile), Salmonella (K/A H2S+, Ure-), Shigella (K/A, non-motile), Proteus (K/A H2S+, Ure+, PAD+).', unitId: ASCP_UNITS[2].id },
    { term: 'MRSA Cefoxitin & D-Zone Test', definition: 'Cefoxitin 30 µg disk screens for mecA/PBP2a MRSA; flattening of the clindamycin zone toward an adjacent erythromycin disk (D-test) confirms inducible erm clindamycin resistance.', unitId: ASCP_UNITS[2].id },
    { term: 'ESBL Clavulanate Synergy', definition: 'Phenotypic confirmation of Extended-Spectrum Beta-Lactamase in E. coli/Klebsiella defined by a >= 5 mm zone increase when clavulanic acid is paired with cefotaxime or ceftazidime.', unitId: ASCP_UNITS[2].id },
    { term: 'Prozone Effect', definition: 'False-negative serological flocculation or agglutination (e.g., secondary syphilis RPR) caused by extreme patient antibody excess; resolved cleanly by serially diluting serum into Zone of Equivalence.', unitId: ASCP_UNITS[2].id },
    { term: 'Bombay (hh) Phenotype', definition: 'Rare homozygous hh genotype lacking H precursor substance, typing as Group O forward while producing potent lytic anti-H that requires strictly autologous or Bombay (hh) donor RBCs.', unitId: ASCP_UNITS[3].id },
    { term: 'DAT vs. IAT & Coombs Check Cells', definition: 'DAT detects in-vivo RBC sensitization (HDFN/HTR/WAIHA) while IAT detects free serum antibodies at 37°C; IgG-coated check cells MUST agglutinate in every negative AHG tube to prove valid washing.', unitId: ASCP_UNITS[3].id },
    { term: 'Antibody Dosage & Enzyme Profile', definition: 'Rh (C/c/E/e), Kidd, Duffy, and MNS show stronger homozygous reactivity; ficin/papain enzymes DESTROY Duffy (Fya/Fyb) and MNS (M/N/S) while ENHANCING Rh and Kidd.', unitId: ASCP_UNITS[3].id },
    { term: 'Blood Component Storage & Irradiation', definition: 'RBCs 1–6°C (CPDA-1 35 d, AS 42 d, 25 Gy irradiated <= 28 d prevents TA-GVHD); Platelets 20–24°C 5 d agitated; FFP thawed 1–6°C 24 h; Cryo thawed 20–24°C 6 h (4 h pooled).', unitId: ASCP_UNITS[3].id },
    { term: 'TRALI vs. TACO', definition: 'Acute pulmonary transfusion reactions: TRALI is non-cardiogenic donor anti-HLA neutrophil injury (normal BNP, hypotension), whereas TACO is hydrostatic volume overload (high BNP, hypertension).', unitId: ASCP_UNITS[3].id },
    { term: 'Kleihauer-Betke RhIG Dosing', definition: 'Acid-elution slide counting pink HbF fetal cells among maternal ghosts: mL Fetal Whole Blood = %Fetal × 50; 300 µg RhIG vials = round(mL / 30) + 1 mandatory safety vial within 72 hours.', unitId: ASCP_UNITS[3].id },
    { term: 'Westgard Multi-Rule QC', definition: 'Statistical quality-control framework using 1_2s as a warning rule, 1_3s and R_4s to reject random error, and 2_2s, 4_1s, and 10_x to reject systematic calibration or reagent shift.', unitId: ASCP_UNITS[3].id },
    { term: 'CLIA Proficiency Testing & Lab Safety', definition: 'CMS 42 CFR 493 mandates 3 PT events/year × 5 challenges (80% general pass; 100% ABO/Rh); disinfect blood spills with fresh 1:10 bleach, add acid to water, and use Class II BSCs for aerosols.', unitId: ASCP_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'ascp-pb-01',
      unitId: ASCP_UNITS[0].id,
      title: 'Eliminating Indirect ISE, Osmolality, Friedewald LDL & Pre-Analytical Chemistry Errors',
      misconception: 'Applying Friedewald LDL at TG >= 400 mg/dL, blaming direct ISE for lipemic pseudohyponatremia, using vapor-pressure osmometers for volatile alcohols, or missing EDTA carryover.',
      remediationSteps: [
        'Lock Beer-Lambert & Osmolality: A = 2 - log10(%T); Calc Osm = 2Na + Glu/18 + BUN/2.8; always use FREEZING-POINT depression osmometry for methanol/ethanol/ethylene glycol.',
        'Separate ISE & Pre-Analytical artifacts: Indirect ISE dilutes serum (pseudohyponatremia in lipemia/myeloma) while Direct ISE is immune; EDTA carryover = critical K+ + near-zero Ca2+ & ALP.',
        'Enforce Friedewald ceiling: LDL = TC - HDL - TG/5 ONLY when TG < 400 mg/dL; above 400 mg/dL, cancel calculation and run direct homogeneous LDL.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 3), ...byTopic('1.3').slice(0, 3)],
    },
    {
      id: 'ascp-pb-02',
      unitId: ASCP_UNITS[0].id,
      title: 'Mastering ABG Compensation, Urinalysis Dipstick Interferences & Synovial Birefringence',
      misconception: 'Assuming urine dipstick protein detects Bence-Jones light chains, missing beta-hydroxybutyrate on ketone pads, reversing gout vs. pseudogout polarized colors, or misordering CSF tubes.',
      remediationSteps: [
        'Audit ABG & AG cleanly: AG = Na - (Cl + HCO3); Winter’s pCO2 = 1.5(HCO3) + 8 ± 2; full compensation returns pH inside 7.35–7.45 without crossing 7.40.',
        'Lock UA reagent traps: Protein pad = albumin only (use SSA/IFE for Bence-Jones); Ketone nitroprusside misses beta-hydroxybutyrate; Ascorbate yields false-negative blood/glucose/nitrite.',
        'Anchor CSF & Synovial fluids: CSF Tubes 1=Chem, 2=Micro, 3=Heme; Gout = MSU needle, NEGATIVE birefringence (Yellow parallel); Pseudogout = CPPD rhomboid, POSITIVE birefringence (Blue parallel).',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'ascp-pb-03',
      unitId: ASCP_UNITS[1].id,
      title: 'Fixing MCHC > 38 Flags, Corrected WBC/RPI Math & Anemia/Leukemia Differentiation',
      misconception: 'Saline-replacing cold agglutinins instead of warming at 37°C, forgetting the maturation factor in RPI, confusing ACD ferritin with IDA, or misreading LAP scores in CML.',
      remediationSteps: [
        'Resolve high MCHC (> 38 g/dL): High MCV + low RBC = Cold Agglutinin -> WARM at 37°C; Normal MCV + turbid plasma = Lipemia -> SALINE REPLACEMENT; always correct WBC when nRBC >= 5/100.',
        'Separate anemias & hemoglobins: IDA = Low Ferr/High TIBC/High RDW vs. ACD = High Ferr/Low TIBC; RPI = (Retic × Hct/45) / MatFactor; Alkaline Hb gel cathode-to-anode = C-S-F-A (Acid agar separates S and C).',
        'Lock leukemia markers: AML = MPO+/SBB+/Auer rods (APL = t(15;17) + DIC); ALL = MPO-/TdT+; CML = LOW LAP + basophils + t(9;22); Leukemoid = HIGH LAP + toxic changes.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'ascp-pb-04',
      unitId: ASCP_UNITS[1].id,
      title: 'Solving 1:1 Coagulation Mixing Studies, Heparin Reptilase Checks & DIC vs. TTP',
      misconception: 'Stopping a mixing study before 2-hour incubation, treating lupus anticoagulant as a bleeding disorder, missing heparin via Reptilase Time, or confusing DIC with TTP.',
      remediationSteps: [
        'Decode 1:1 mixing studies: Immediate + 2-h correction = Factor deficiency; Immediate non-correction = Lupus Anticoagulant (THROMBOSIS!) or Heparin; Immediate correction -> 2-h re-prolongation = Factor VIII inhibitor.',
        'Separate heparin from low fibrinogen: BOTH prolong Thrombin Time, but ONLY heparin leaves Reptilase Time completely NORMAL.',
        'Contrast microangiopathies: Acute DIC = Low Platelets, Low Fibrinogen, High PT/aPTT/D-Dimer + schistocytes; TTP (ADAMTS13) = Low Platelets + schistocytes with NORMAL PT, aPTT, and Fibrinogen.',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'ascp-pb-05',
      unitId: ASCP_UNITS[2].id,
      title: 'Zero-Error Microbiology Biochemical Trees, AST Screens & Syphilis/HIV/HBV Serology',
      misconception: 'Confusing Proteus with Salmonella on TSI, reporting clindamycin susceptible despite a positive D-test, incubating routine Kirby-Bauer in CO2, or confusing HBV vaccine immunity with natural recovery.',
      remediationSteps: [
        'Drill critical micro splits: Catalase (no RBCs!) splits Staph(+) from Strep(-); Listeria = Cat+/Beta/25°C rods (not GBS!); Proteus = H2S+/Urease+/PAD+ vs. Salmonella = H2S+/Urease-/PAD-.',
        'Enforce CLSI AST accuracy: 0.5 McFarland, 4 mm MH agar, ambient air (NO CO2!); Cefoxitin = MRSA screen; Positive D-test = Clindamycin RESISTANT; ESBL = >= 5 mm jump with clavulanate.',
        'Lock serology algorithms: Prozone = excess Ab (dilute serum!); Syphilis = quantitative RPR monitors 4-fold cure, FTA-ABS stays positive; HIV = 4th-gen -> Diff -> RNA; HBV Vaccine = Anti-HBs ONLY.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 1), ...byTopic('3.5').slice(0, 1)],
    },
    {
      id: 'ascp-pb-06',
      unitId: ASCP_UNITS[3].id,
      title: 'Mastering ABO Discrepancies, Enzyme/Check-Cell Rules, RhIG Vials & Westgard QC',
      misconception: 'Forgetting the +1 safety vial on Kleihauer-Betke RhIG math, using electronic XM with historical anti-Jka, confusing TRALI with TACO, or rejecting runs on a solitary 1_2s QC warning.',
      remediationSteps: [
        'Resolve ABO & AHG cleanly: Rouleaux = saline replacement; Cold auto = 37°C; Bombay (hh) = hh blood ONLY; Neg AHG needs +Check Cells; Enzymes DESTROY Duffy/MNS, ENHANCE Rh/Kidd; Historical sig Ab = Ag-neg + Full AHG XM.',
        'Execute RhIG & reaction math: RhIG vials = round((%Fetal × 50) / 30) + 1 safety vial within 72 h; TRALI = normal BNP/anti-HLA vs. TACO = high BNP/hypertension; Platelets & thawed Cryo stay at 20–24°C.',
        'Apply Westgard multi-rules strictly: 1_2s = WARNING ONLY; 1_3s & R_4s = Random Error rejection; 2_2s, 4_1s & 10_x = Systematic Error rejection; PPV tracks prevalence while Sensitivity/Specificity stay fixed.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.2').slice(0, 1), ...byTopic('4.4').slice(0, 1), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'ascp-ws-01-chemistry-abg-urinalysis-triage',
      title: 'Workshop 1: Clinical Chemistry Spectrophotometry, Toxic Alcohol Osmolal Gap, ABG/Anion Gap & Urinalysis Workup',
      chapterId: 'ascp-ch-01',
      unitId: ASCP_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During an overnight chemistry and urinalysis bench shift, you evaluate four urgent findings: (1) A 200 mg/dL glucose calibrator reads 0.400 absorbance while a diluted unknown reads 0.500 (at 1:2 dilution); (2) A lethargic emergency patient shows Na 140 mmol/L, Cl 98 mmol/L, HCO3 12 mmol/L, glucose 180 mg/dL, BUN 28 mg/dL, ABG pH 7.22 / pCO2 26 mmHg, and freezing-point measured osmolality 336 mOsm/kg; (3) A lipemic outpatient lipid panel reports Total Cholesterol 260 mg/dL, HDL 42 mg/dL, and Triglycerides 480 mg/dL, alongside indirect-ISE Na 127 mmol/L (direct-ISE Na 140 mmol/L); and (4) A multiple myeloma patient displays negative urine dipstick protein, 3+ SSA turbidity, and broad waxy casts. Perform every calculation and clinical interpretation.',
      stimulus: 'Std 200 mg/dL A=0.400 vs 1:2 Unk A=0.500 | Na 140/Cl 98/HCO3 12/Glu 180/BUN 28/Osm 336/ABG 7.22 & 26 | TG 480 + indirect Na 127 vs direct 140 | Myeloma dipstick neg / 3+ SSA / waxy casts.',
      taskParts: [
        'Calculate the final undiluted glucose concentration via Beer-Lambert Law and explain how stray light would distort linearity at high absorbance.',
        'Compute exact Serum Anion Gap, Winter’s expected pCO2, Calculated Osmolality, and Osmolal Gap, and state why freezing-point osmometry is essential.',
        'Determine the proper handling of the Friedewald LDL and indirect-ISE sodium on the lipemic sample, and interpret the myeloma dipstick/SSA discordance plus waxy casts.',
      ],
      planningFrame: [
        { step: '1. Beer-Lambert & Dilution', guidance: 'C_diluted = (0.500 / 0.400) × 200 = 250 mg/dL; multiply by 1:2 dilution factor -> 500 mg/dL final glucose! Stray light strikes the detector unabsorbed, causing NEGATIVE deviation (flattening) at high absorbance.' },
        { step: '2. AG, Winter’s & Osm Gap', guidance: 'AG = 140 - (98 + 12) = 30 mmol/L (high-gap metabolic acidosis!). Winter’s expected pCO2 = 1.5(12) + 8 = 26 ± 2 mmHg -> measured 26 mmHg proves appropriate partial respiratory compensation! Calc Osm = 2(140) + 180/18 + 28/2.8 = 280 + 10 + 10 = 300 mOsm/kg -> Osmolal Gap = 336 - 300 = 36 mOsm/kg (> 10 -> toxic alcohol like methanol/ethylene glycol; vapor-pressure misses volatiles!).' },
        { step: '3. Lipemia & Myeloma UA', guidance: 'TG 480 >= 400 mg/dL -> CANCEL Friedewald LDL and run direct LDL! Indirect ISE dilutes lipemic serum -> pseudohyponatremia (report direct ISE Na 140 mmol/L!). Myeloma urine: dipstick detects albumin ONLY and misses Bence-Jones light chains, whereas SSA precipitates all proteins -> confirm via urine IFE; broad waxy casts signify chronic end-stage renal tubular stasis.' },
      ],
      sampleOutline: [
        'Beer-Lambert Calculation: Applying C_u = (0.500 / 0.400) × 200 gives 250 mg/dL in the diluted cuvette; multiplying by the 1:2 dilution factor yields a reportable glucose of 500 mg/dL. Excess stray light bypasses sample absorption and causes negative deviation from Beer-Lambert linearity at elevated concentrations.',
        'Acid-Base & Osmolal Gap Workup: The anion gap equals 140 - (98 + 12) = 30 mmol/L (severe HAGMA). Winter’s formula predicts pCO2 = 1.5(12) + 8 = 26 ± 2 mmHg, matching the patient’s 26 mmHg and confirming appropriate partial respiratory compensation (pH 7.22). Calculated osmolality equals 2(140) + 180/18 + 28/2.8 = 300 mOsm/kg, leaving a 36 mOsm/kg osmolal gap (> 10) strongly indicating methanol or ethylene glycol ingestion—detected accurately by freezing-point depression because volatile alcohols evaporate inside vapor-pressure osmometers.',
        'Lipemic Interferences & Myeloma Urinalysis: Because triglycerides (480 mg/dL) exceed the 400 mg/dL Friedewald cutoff, suppress calculated LDL and perform a direct homogeneous LDL assay; report the direct-ISE sodium of 140 mmol/L because indirect-ISE dilution suffers volume-exclusion pseudohyponatremia. On urinalysis, albumin-specific reagent strips miss monoclonal Bence-Jones light chains precipitated by 3+ SSA (reflex to urine immunofixation), and broad waxy casts confirm advanced chronic renal failure.',
      ],
      commonPitfalls: [
        'Forgetting to multiply the 250 mg/dL Beer-Lambert reading by the 1:2 dilution factor or computing Friedewald LDL when TG = 480 mg/dL.',
        'Forgetting the 2 × Na coefficient in osmolality or blaming direct ISE instead of indirect ISE for lipemic pseudohyponatremia.',
      ],
      successCriteria: [
        '500 mg/dL glucose result and negative stray-light deviation are exact.',
        'AG = 30 mmol/L, Winter’s pCO2 = 26 ± 2 mmHg, Calc Osm = 300 mOsm/kg, and Osmolal Gap = 36 mOsm/kg are exact.',
        'Direct LDL reflex, direct-ISE sodium reporting, Bence-Jones SSA explanation, and broad waxy cast interpretation are exact.',
      ],
    },
    {
      id: 'ascp-ws-02-hematology-indices-mixing-coag',
      title: 'Workshop 2: Hematology MCHC Flag Resolution, Corrected WBC/RPI Math, Leukemia Triage & Coagulation Mixing',
      chapterId: 'ascp-ch-02',
      unitId: ASCP_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You review four complex hematology and hemostasis cases on the core lab bench: (1) A patient with Mycoplasma pneumonia has RBC 2.5 × 10^12/L, Hgb 13.0 g/dL, Hct 27.5%, MCV 110 fL, MCHC 47.3 g/dL, uncorrected WBC 24.0 × 10^9/L, and 20 nRBCs/100 WBCs on smear; (2) A hemolytic anemia patient has Hct 25% (maturation factor 2.0) and 9.0% reticulocytes; (3) A bleeding patient presents with 48% abnormal hypergranular promyelocytes packed with Auer-rod bundles, platelets 35 × 10^9/L, fibrinogen 70 mg/dL, PT 23 s, aPTT 59 s, and D-Dimer 5,400 ng/mL; and (4) A preoperative patient has isolated prolonged aPTT of 66 s that corrects to 31 s immediately upon 1:1 mixing with normal pooled plasma but prolongs back to 54 s after 2 hours at 37°C (normal Reptilase Time). Solve all four cases.',
      stimulus: 'MCHC 47.3 + 20 nRBCs on WBC 24.0 | Retic 9.0% at Hct 25% (mat 2.0) | Hypergranular Auer bundles + low Plt/Fib + high D-Dimer | aPTT 66 -> 31 imm -> 54 at 2h.',
      taskParts: [
        'Diagnose the MCHC 47.3 g/dL artifact, specify the exact corrective bench procedure, and calculate the Corrected WBC count.',
        'Compute the Corrected Reticulocyte Count and Reticulocyte Production Index (RPI) and classify bone marrow responsiveness.',
        'Identify the acute leukemia subtype, translocation, and secondary coagulopathy in Case 3, and interpret the two-phase 1:1 mixing study in Case 4.',
      ],
      planningFrame: [
        { step: '1. Cold Agglutinin & Corr WBC', guidance: 'Low RBC + high MCV (110 fL) + impossible MCHC (47.3 g/dL) in Mycoplasma = COLD AGGLUTININ (anti-I) -> pre-warm EDTA tube at 37°C for 15–30 min and rerun! Corr WBC = (24.0 × 100) / (100 + 20) = 20.0 × 10^9/L.' },
        { step: '2. Corrected Retic & RPI', guidance: 'Corrected Retic = 9.0 × (25 / 45) = 5.0%. RPI = 5.0 / 2.0 = 2.5 (>= 2–3 -> adequate, vigorous bone marrow erythropoietic response to hemolysis!).' },
        { step: '3. APL DIC & Mixing Study', guidance: 'Hypergranular promyelocytes with Auer-rod bundles ("faggot cells") = Acute Promyelocytic Leukemia (APL, t(15;17) PML-RARA) triggering fulminant ACUTE DIC (low Plt/Fib, prolonged PT/aPTT, elevated D-Dimer -> urgent hematology call for ATRA!). Case 4: immediate correction followed by 2-hour 37°C re-prolongation = time- and temperature-dependent FACTOR VIII INHIBITOR (confirm with Bethesda titer).' },
      ],
      sampleOutline: [
        'CBC Interference & Corrected WBC: The classic triad of falsely low RBC count, elevated MCV (110 fL), and physiologically impossible MCHC (47.3 g/dL) in a Mycoplasma patient indicates cold autoagglutination; warm the EDTA tube at 37°C for 15–30 minutes and re-aspirate immediately. Correcting the automated WBC for 20 nRBCs/100 WBCs gives (24.0 × 100) / 120 = 20.0 × 10^9/L.',
        'Reticulocyte Production Index: Corrected Reticulocyte Count equals 9.0 × (25 / 45) = 5.0%; dividing by the 2.0-day maturation factor for Hct 25% gives RPI = 2.5. Because RPI >= 2.0–2.5, the bone marrow is mounting an appropriate hyperproliferative response to peripheral hemolysis.',
        'APL with DIC & Mixing Study: Hypergranular promyelocytes containing bundles of Auer rods identify Acute Promyelocytic Leukemia (APL, t(15;17) PML-RARA), whose procoagulant primary granules have triggered acute Disseminated Intravascular Coagulation (low platelets/fibrinogen, prolonged PT/aPTT, elevated D-dimer)—requiring immediate physician notification for ATRA and blood-product support. In Case 4, immediate 1:1 correction followed by 2-hour 37°C prolongation is diagnostic of a time- and temperature-dependent Factor VIII autoantibody inhibitor (quantified by Bethesda assay).',
      ],
      commonPitfalls: [
        'Performing saline plasma replacement instead of 37°C pre-warming for a cold agglutinin, or stopping at Corrected Retic 5.0% without dividing by 2.0 for RPI.',
        'Misinterpreting an immediate-correcting, 2-hour-prolonging mixing study as congenital Hemophilia A or lupus anticoagulant.',
      ],
      successCriteria: [
        '37°C warming for cold agglutinin and Corrected WBC of 20.0 × 10^9/L are exact.',
        'Corrected Retic 5.0% and RPI 2.5 (adequate marrow response) are mathematically exact.',
        'APL t(15;17) + acute DIC diagnosis and time-dependent Factor VIII inhibitor interpretation are exact.',
      ],
    },
    {
      id: 'ascp-ws-03-microbiology-ast-serology-audit',
      title: 'Workshop 3: Clinical Microbiology Identification, CLSI AST Resistance Verification & Infectious Serology',
      chapterId: 'ascp-ch-03',
      unitId: ASCP_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'As lead microbiology and serology bench technologist, resolve four findings: (1) A clean-catch urine plated with a 0.001 mL loop yields 160 swarming gray colonies on blood agar, colorless colonies on MacConkey, TSI K/A + H2S, rapid pink Christensen’s urea, PAD+, and spot Indole-negative; (2) A wound Staphylococcus aureus tests cefoxitin-resistant (15 mm), erythromycin-resistant, and shows a flattened D-shaped zone around an adjacent clindamycin disk; (3) A Klebsiella pneumoniae shows ceftazidime 14 mm vs. ceftazidime-clavulanate 21 mm (+7 mm); and (4) Two serology patients present: Patient A has a negative undiluted RPR that jumps to 4+ at 1:16 with positive FTA-ABS, while Patient B has HBsAg negative, Anti-HBc negative, and Anti-HBs positive (180 mIU/mL). Deliver complete bench reports.',
      stimulus: '0.001 mL 160 col swarming/H2S+/Ure+/PAD+/Ind- | S. aureus Cefox 15mm + D-zone | Kleb Ceftaz 14->21 mm | RPR 0->4+ at 1:16 + HBV Anti-HBs only.',
      taskParts: [
        'Calculate the urine CFU/mL colony count, identify the Gram-negative pathogen to the species level, and explain how it differentiates from Salmonella and Proteus vulgaris.',
        'Interpret both the Staphylococcus aureus AST resistance findings and the Klebsiella clavulanate disk synergy result, specifying exact clinical reporting rules.',
        'Diagnose the serologic artifact in Patient A (plus how to monitor therapy) and interpret Patient B’s Hepatitis B immune status.',
      ],
      planningFrame: [
        { step: '1. Urine CFU & Proteus ID', guidance: '160 colonies × 1,000 (0.001 mL loop) = 160,000 CFU/mL (> 100,000 CFU/mL significant!). Swarming, TSI K/A + H2S, rapid Urease+, PAD+, Indole- = PROTEUS MIRABILIS! Salmonella is Urease-/PAD-/non-swarming; Proteus vulgaris is Indole-POSITIVE.' },
        { step: '2. MRSA, D-Test & ESBL', guidance: 'Cefoxitin 15 mm (<= 21 mm) = MRSA (mecA/PBP2a -> report RESISTANT to all beta-lactams except ceftaroline!). Flattened D-shaped clindamycin zone = positive D-test (inducible erm gene -> report Clindamycin RESISTANT!). Klebsiella +7 mm jump with clavulanate (>= 5 mm) = ESBL-positive!' },
        { step: '3. Prozone & HBV Vaccine', guidance: 'Patient A: negative undiluted RPR turning 4+ at 1:16 = PROZONE effect (antibody excess in secondary syphilis, confirmed by FTA-ABS; monitor penicillin cure via >= 4-fold quantitative RPR drop, NEVER FTA-ABS!). Patient B: isolated Anti-HBs positive (HBsAg-, Anti-HBc-) = Hepatitis B VACCINATION immunity.' },
      ],
      sampleOutline: [
        'Urine Count & Pathogen Identification: Multiplying 160 colonies by 1,000 for the 0.001 mL loop gives 160,000 CFU/mL (> 100,000 CFU/mL significant UTI). Swarming motility, TSI K/A + H2S, rapid Urease+, PAD+, and spot Indole-negative identify Proteus mirabilis—separated from Salmonella (Urease-, PAD-, non-swarming) and Proteus vulgaris (spot Indole-positive).',
        'AST Resistance Reporting: Cefoxitin resistance (<= 21 mm) confirms mecA-mediated MRSA, requiring all penicillins, beta-lactam/inhibitor combos, carbapenems, and cephalosporins (except ceftaroline) to be reported resistant; the flattened D-zone confirms inducible erm clindamycin resistance, so clindamycin MUST be reported RESISTANT despite its baseline diameter. For Klebsiella pneumoniae, the +7 mm expansion (>= 5 mm threshold) with clavulanic acid confirms Extended-Spectrum Beta-Lactamase (ESBL) production.',
        'Diagnostic Serology Interpretation: Patient A demonstrates the prozone phenomenon (extreme anticardiolipin antibody excess blocking undiluted RPR flocculation) in active syphilis confirmed by FTA-ABS; follow-up cure is monitored strictly via a >= 4-fold quantitative RPR titer decline (FTA-ABS remains reactive for life). Patient B’s isolated Anti-HBs positivity with negative HBsAg and Anti-HBc confirms immunity strictly from Hepatitis B vaccination.',
      ],
      commonPitfalls: [
        'Misidentifying Indole-negative Proteus mirabilis as Indole-positive Proteus vulgaris or Salmonella.',
        'Reporting clindamycin susceptible on a D-test-positive MRSA isolate or claiming Patient B had past natural HBV infection.',
      ],
      successCriteria: [
        '160,000 CFU/mL and Proteus mirabilis vs. Salmonella/P. vulgaris differentiation are exact.',
        'MRSA cefoxitin rule, positive D-test -> clindamycin resistant rule, and +7 mm >= 5 mm ESBL confirmation are exact.',
        'Prozone antibody excess (RPR titer monitoring) and HBV vaccine immunity (Anti-HBs only) are exact.',
      ],
    },
    {
      id: 'ascp-ws-04-blood-bank-rhig-westgard-qc',
      title: 'Workshop 4: Blood Bank ABO/Panel/RhIG Dosing & Laboratory Operations Westgard QC / Biostatistics Audit',
      chapterId: 'ascp-ch-04',
      unitId: ASCP_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a joint Blood Bank and Quality Management audit, solve four high-stakes operational scenarios: (1) A patient with historical anti-Jka (77% Jk(a+); 23% Jk(a-)) has a negative current screen and needs 2 RBC units, while a second postpartum Rh-negative mother shows 1.2% fetal cells on a Kleihauer-Betke stain after delivering an Rh-positive infant; (2) A recipient receiving FFP develops severe dyspnea, bilateral infiltrates, hypotension, and normal BNP (65 pg/mL) within 2 hours, whereas another patient develops fever, flank pain, and pink plasma 10 minutes into an RBC unit; (3) On a chemistry analyzer (Mean 120 mg/dL, SD 3.0 mg/dL), Level 1 QC plots at 127.2 mg/dL (+2.4 SD) and Level 2 in the same run plots at 113.4 mg/dL (-2.2 SD); and (4) A rapid screening assay records 85 TP, 15 FN, 180 TN, and 20 FP. Provide complete quantitative and procedural solutions.',
      stimulus: 'Past anti-Jka (23% neg, 2 units) + KB 1.2% fetal | FFP TRALI vs RBC AHTR | Mean 120 SD 3.0 -> +2.4 SD & -2.2 SD | 85 TP, 15 FN, 180 TN, 20 FP.',
      taskParts: [
        'Specify crossmatch requirements and units to screen for the anti-Jka patient, and compute exact fetal whole blood volume and 300 µg RhIG vials for the 1.2% Kleihauer-Betke result.',
        'Differentiate both transfusion reactions, state the immediate Blood Bank triad for suspected hemolysis, and identify the primary donor-screening strategy to prevent TRALI.',
        'Calculate %CV and evaluate the Westgard multi-rule violation (+2.4 SD vs. -2.2 SD), then compute exact diagnostic Sensitivity, Specificity, PPV, and NPV.',
      ],
      planningFrame: [
        { step: '1. Anti-Jka & KB RhIG Math', guidance: 'Historical anti-Jka -> NEVER use electronic/IS XM! Must give Jk(a-)-negative units + FULL AHG crossmatch! Units to screen = 2 / 0.23 = 8.7 -> screen ~9 ABO-compatible units! KB 1.2% fetal -> 1.2 × 50 = 60 mL fetal whole blood -> 60 / 30 = 2.0 + 1 mandatory safety vial = EXACTLY 3 VIALS of 300 µg RhIG within 72 hours!' },
        { step: '2. TRALI vs. AHTR Protocol', guidance: 'FFP recipient with hypoxemia, bilateral infiltrates, hypotension, NORMAL BNP = TRALI (donor anti-HLA/HNA -> prevent via male-only or HLA-screened plasma!). RBC recipient with fever, flank pain, pink plasma = ACUTE HEMOLYTIC TRANSFUSION REACTION -> STOP immediately, NS keep-open -> Blood Bank triad: Clerical check + Visual hemolysis + Post-transfusion DAT!' },
        { step: '3. Westgard QC & Biostats', guidance: '%CV = (3.0 / 120) × 100 = 2.5%. Span between +2.4 SD and -2.2 SD = 4.6 SD (> 4 SD across opposite sides) -> violates R_4s RANDOM ERROR rejection rule (hold patient results, inspect pipettes/bubbles/reagents)! Biostats: Sens = 85/(85+15) = 85.0%; Spec = 180/(180+20) = 90.0%; PPV = 85/(85+20) = 81.0%; NPV = 180/(180+15) = 92.3%.' },
      ],
      sampleOutline: [
        'Compatibility & RhIG Quantitation: Despite a negative current screen, historical anti-Jka mandates Jk(a-)-negative units and a full AHG crossmatch (screening 2 / 0.23 ≈ 9 ABO-compatible units). For the postpartum Rh-negative mother with 1.2% fetal cells, fetal whole blood bleed = 1.2 × 50 = 60 mL; 60 / 30 = 2.0 vials plus 1 mandatory AABB safety vial = 3 vials of 300 µg RhIG administered within 72 hours.',
        'Transfusion Reaction Triage: Acute bilateral non-cardiogenic pulmonary edema with hypotension and normal BNP (65 pg/mL) within 2 hours of FFP identifies TRALI (mitigated by male-only or HLA-antibody-negative donor plasma). Fever, flank pain, and pink hemoglobinemia 10 minutes into an RBC unit signal an Acute Hemolytic Transfusion Reaction: stop the transfusion immediately, maintain IV access with normal saline, and execute the Blood Bank immediate triad (clerical check, visual pre/post hemolysis check, and post-transfusion DAT).',
        'Westgard Multi-Rule QC & Diagnostic Statistics: Precision %CV = (3.0 / 120) × 100 = 2.5%. Because the within-run control spread equals 2.4 - (-2.2) = 4.6 SD (> 4.0 SD), the R_4s random error rejection rule is violated—hold patient results and troubleshoot random mechanical/pipetting defects. From the 2×2 cohort, Sensitivity = 85/100 = 85.0%, Specificity = 180/200 = 90.0%, PPV = 85/105 = 81.0%, and NPV = 180/195 = 92.3%.',
      ],
      commonPitfalls: [
        'Giving only 2 RhIG vials for 60 mL fetal bleed (forgetting the +1 safety vial!) or using immediate-spin crossmatch because today’s screen is negative.',
        'Calling a +2.4 SD / -2.2 SD spread a 2_2s systematic violation instead of an R_4s random error rejection.',
      ],
      successCriteria: [
        'Full AHG crossmatch (~9 units screened) and 60 mL / 3 vials RhIG calculation are exact.',
        'TRALI (normal BNP, male/HLA-screened plasma) and AHTR immediate triad (clerical, hemolysis, DAT) are exact.',
        '2.5% CV, R_4s random error rejection (4.6 SD span), and Sens 85.0% / Spec 90.0% / PPV 81.0% / NPV 92.3% are mathematically exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'ascp-fc-01', unitId: ASCP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Beer-Lambert transmittance conversion, Direct vs. Indirect ISE lipemia behavior, and EDTA carryover signature.', back: 'Absorbance A = 2 - log10(%T) and C_u = (A_u/A_s)×C_s; Indirect ISE dilutes serum causing pseudohyponatremia in severe lipemia while Direct ISE stays accurate; EDTA carryover spikes K+ and crashes Ca2+ and ALP.' },
    { id: 'ascp-fc-02', unitId: ASCP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Write the Anion Gap, Serum Osmolality, and Winter’s formulas, plus how air bubbles vs. room-temp delay skew ABGs.', back: 'AG = Na - (Cl + HCO3); Calc Osm = 2Na + Glu/18 + BUN/2.8 (freezing-point catches volatiles); Winter’s pCO2 = 1.5(HCO3)+8±2; ABG air bubbles lower pCO2 and raise pH/pO2, whereas uniced bench delay lowers pH/pO2 and raises pCO2.' },
    { id: 'ascp-fc-03', unitId: ASCP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall ADA diabetes cutoffs, Friedewald LDL limits, and the five alkaline SPEP fractions and disease patterns.', back: 'ADA diabetes: fasting >= 126 mg/dL, 2-h OGTT >= 200, HbA1c >= 6.5%; Friedewald LDL = TC - HDL - TG/5 ONLY if TG < 400 mg/dL; SPEP anode->cathode: Alb, a1, a2 (high in nephrotic), Beta (B-gamma bridge in cirrhosis), Gamma (myeloma M-spike).' },
    { id: 'ascp-fc-04', unitId: ASCP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish biliary vs. bone ALP, prerenal BUN:Cr ratio, MI biomarkers, and primary vs. secondary thyroid patterns.', back: 'High ALP + High GGT = biliary obstruction vs. Normal GGT = bone; BUN:Cr > 20 = prerenal; cTnI/T = gold standard MI (7–10 d), BNP = heart failure; Primary hypothyroidism = High TSH/Low FT4, Primary hyper = Low TSH/High FT4.' },
    { id: 'ascp-fc-05', unitId: ASCP_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize key urinalysis dipstick traps, diagnostic casts, CSF tube routing, and gout vs. pseudogout crystals.', back: 'Dipstick protein misses Bence-Jones light chains, ketones miss beta-OH-butyrate, and ascorbate causes false-neg blood/glu; RBC casts = glomerulonephritis, WBC casts = pyelonephritis; CSF 1=Chem/2=Micro/3=Heme; Gout = MSU needle Yellow parallel (neg biref).' },
    { id: 'ascp-fc-06', unitId: ASCP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State MCV, MCH, MCHC, Corrected WBC, and how to troubleshoot impossible MCHC > 38 g/dL flags.', back: 'MCV=Hct×10/RBC, MCH=Hgb×10/RBC, MCHC=Hgb×100/Hct; Corr WBC = WBC×100/(100+nRBC); MCHC > 38 + high MCV = cold agglutinins (warm 37°C), while MCHC > 38 + normal MCV = lipemia (saline replacement); EDTA platelet clumps -> redraw in citrate (× 1.1).' },
    { id: 'ascp-fc-07', unitId: ASCP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate IDA, ACD, Thalassemia, B12 vs. Folate, RPI math, and Alkaline vs. Acid Hb Electrophoresis.', back: 'IDA = low Ferr/high TIBC/high RDW; ACD = high Ferr/low TIBC; Thal = Mentzer < 13/high HbA2; B12 raises MMA (folate does not); RPI = (Retic×Hct/45)/MatFactor; Alkaline gel (cathode->anode) = C-S-F-A, Acid agar separates S and C.' },
    { id: 'ascp-fc-08', unitId: ASCP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast AML, APL, ALL, CML, Leukemoid Reaction, CLL, and Hairy Cell Leukemia diagnostic hallmarks.', back: 'Acute >= 20% blasts: AML = MPO+/SBB+/Auer rods (APL = t(15;17)+DIC), ALL = MPO-/TdT+/PAS+; CML = LOW LAP + basophils + t(9;22) vs. Leukemoid = HIGH LAP + toxic changes; CLL = smudge cells (22% albumin); Hairy Cell = TRAP+.' },
    { id: 'ascp-fc-09', unitId: ASCP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare GPIb vs. GPIIb/IIIa, PT vs. aPTT pathways, INR formula, Vitamin K factors, Factor XIII, and D-Dimer.', back: 'GPIb = vWF adhesion (Bernard-Soulier); GPIIb/IIIa = fibrinogen aggregation (Glanzmann); PT = VII+Common (INR=(PT/mean)^ISI); aPTT = XII,XI,IX,VIII+Common; Vit K = II, VII (shortest t1/2), IX, X, Prot C/S; FXIII = 5M urea; D-Dimer = cross-linked fibrin.' },
    { id: 'ascp-fc-10', unitId: ASCP_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Interpret 1:1 coagulation mixing studies, Thrombin vs. Reptilase Time, anticoagulant monitoring, and DIC vs. TTP.', back: '1:1 Mix: corrects imm & 2h = factor def, fails imm = lupus (THROMBOSIS!)/heparin (high TT + NORMAL Reptilase!), prolongs at 2h = FVIII inhibitor; Warfarin=INR, UFH=aPTT/anti-Xa, LMWH=anti-Xa; DIC=low Plt/Fib + high PT/aPTT/D-Dimer vs. TTP=normal PT/aPTT/Fib.' },
    { id: 'ascp-fc-11', unitId: ASCP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall sputum rejection, urine loop math, no-refrigeration rules, Gram/AFB stains, and MacConkey/HE/XLD colors.', back: 'Reject sputum > 25 epi/LPF; 0.001 mL urine loop × 1,000; NEVER chill CSF/Neisseria; Gram = CV -> Iodine (mordant) -> Alcohol (critical) -> Safranin; Kinyoun = cold AFB; MacConkey LF=pink; HE Salm=green+black; XLD Salm=red+black; SMAC O157=clear.' },
    { id: 'ascp-fc-12', unitId: ASCP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Trace the Gram-positive cocci and rods tree: Staph, GAS, GBS, Pneumococcus, Enterococcus, and Listeria.', back: 'Catalase splits Staph(+) from Strep(-); Coag+ = S. aureus, Novo-R = S. saprophyticus; GAS = Beta/Bac-S/PYR+, GBS = Beta/CAMP+/Hipp+, Pneumo = Alpha/Opto-S/BileSol+, Enterococcus = BE+/6.5%NaCl+/PYR+; Listeria = Cat+/Beta/25°C umbrella rods.' },
    { id: 'ascp-fc-13', unitId: ASCP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Trace Enterobacterales TSI/IMViC, Pseudomonas, Haemophilus X/V, and Neisseria sugar utilization.', back: 'Enterobacterales (Oxidase-): E. coli A/A ++--, Kleb A/A --++ non-motile, Salm K/A H2S+ Ure-, Shig K/A non-motile, Proteus H2S+ Ure+ PAD+; Pseudomonas = K/K Ox+ 42°C; H. flu = X+V (Chocolate); Neisseria (Ox+): Gon=Glucose, Men=Glu+Malt, M. cat=DNase+ no sugar.' },
    { id: 'ascp-fc-14', unitId: ASCP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Kirby-Bauer setup, MRSA/VRE/D-Test/ESBL rules, M. tuberculosis, Candida/Cryptococcus, and P. falciparum.', back: 'KB = 0.5 McFarland, 4 mm MH, ambient air (NO CO2); Cefoxitin = MRSA mecA; Positive D-test = Clinda RESISTANT; VRE = D-Ala-D-Lac; ESBL = +>=5 mm clavulanate; M. tb = niacin+/68°C cat-; C. albicans = germ tube+; P. falciparum = multiple rings + crescent gametocytes.' },
    { id: 'ascp-fc-15', unitId: ASCP_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Ig classes, Prozone effect, Syphilis/HIV/HBV serology algorithms, and SLE/RA autoantibodies.', back: 'IgG = placenta/secondary, IgM = primary pentamer/best C1q, IgE = Type I; Prozone = excess Ab (dilute serum!); Syphilis = RPR (4-fold tx monitor) + FTA-ABS; HIV = 4th-gen -> Diff -> RNA; HBV Vax = Anti-HBs ONLY; SLE = anti-dsDNA/Sm; RA = anti-CCP.' },
    { id: 'ascp-fc-16', unitId: ASCP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast ABO sugars, Bombay (hh) transfusion rule, ABO discrepancy Groups I–IV, and donor Weak D labeling.', back: 'H=fucose, A=GalNAc, B=Gal; Bombay (hh) has potent anti-H -> transfuse hh/autologous ONLY; Group I=weak reverse (RT/4°C), II=weak fwd (A1 lectin/acidify), III=rouleaux (saline replace), IV=cold auto (37°C); Weak D-positive donor unit MUST be labeled Rh-POSITIVE.' },
    { id: 'ascp-fc-17', unitId: ASCP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain DAT vs. IAT, Check Cells failure, Dosage systems, Enzyme effects, and Kidd Delayed HTR.', back: 'DAT = in vivo, IAT = in vitro; Neg AHG tube with 0 Check Cells = INVALID (likely under-washed!); Dosage = Rh(C/c/E/e), Kidd, Duffy, MNS (cross out homozygous only); Enzymes DESTROY Duffy/MNS, ENHANCE Rh/Kidd; Kidd = classic complement-fixing DHTR.' },
    { id: 'ascp-fc-18', unitId: ASCP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List crossmatch rules, RBC/Platelet/FFP/Cryo storage temperatures & shelf lives, and universal emergency components.', back: 'Historical/current sig Ab -> Ag-neg + Full AHG XM (Electronic XM needs NO Ab + 2 ABO types); RBC 1–6°C (CPDA-1 35d, AS 42d, Irrad 28d prevents TA-GVHD, Wash 24h); Plt 20–24°C 5d agitate; FFP thawed 1–6°C 24h; Cryo thawed 20–24°C 6h/4h pool; Universal RBC=O, Plasma=AB.' },
    { id: 'ascp-fc-19', unitId: ASCP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the transfusion reaction immediate triad, TRALI vs. TACO, IgA anaphylaxis, and Kleihauer-Betke RhIG dosing math.', back: 'Stop transfusion -> Clerical check + Visual hemolysis + Post-DAT; TRALI = normal BNP/anti-HLA vs. TACO = high BNP/hypertension; IgA def = washed RBCs; FNHTR = leukoreduce; RhIG Vials = round((%Fetal × 50) / 30) + 1 mandatory safety vial within 72 hours.' },
    { id: 'ascp-fc-20', unitId: ASCP_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Master Westgard multi-rules, %CV, Sens/Spec/PPV/NPV prevalence behavior, dilutions, CLIA PT, and lab safety.', back: '1_2s = WARNING; Random Reject = 1_3s, R_4s; Systematic Reject = 2_2s, 4_1s, 10_x; %CV = (SD/Mean)×100; PPV rises with prevalence (Sens/Spec fixed); Dilution = S/(S+D); CLIA PT = 3×5/yr (80% general, 100% ABO/Rh); 1:10 bleach; Acid into Water; Class II BSC.' },
  ];

  const memoryAids = [
    {
      id: 'ascp-aid-01',
      unitId: ASCP_UNITS[0].id,
      title: 'D1 Memory Anchor: "A=2-log(%T) · Indirect ISE=Lipemia Trap · TG<400 LDL · High ALP+GGT=Bile · Gout=Yellow Parallel"',
      content: 'Osm = 2Na + Glu/18 + BUN/2.8 (freezing-point catches volatiles). AG = Na - (Cl+HCO3); Winter’s = 1.5(HCO3)+8. SPEP anode->cathode: Alb-a1-a2-B-Gamma. Dipstick protein misses Bence-Jones; ketones miss beta-OH-butyrate; CSF 1=Chem/2=Micro/3=Heme.',
    },
    {
      id: 'ascp-aid-02',
      unitId: ASCP_UNITS[1].id,
      title: 'D2 Memory Anchor: "MCHC>38: Warm Cold / Saline Lipemia · C-S-F-A Gel · Low LAP=CML · Heparin=Normal Reptilase"',
      content: 'MCV=Hct×10/RBC; Corr WBC=WBC×100/(100+nRBC); RPI=(Retic×Hct/45)/Mat. GPIb=Adhesion (Bernard-Soulier); GPIIb/IIIa=Aggregation (Glanzmann). 1:1 Mix: corrects=Def, fails imm=Lupus(clots!), 2h prol=FVIII inhibitor. DIC=Low Plt/Fib + High PT/aPTT/D-Dimer.',
    },
    {
      id: 'ascp-aid-03',
      unitId: ASCP_UNITS[2].id,
      title: 'D3 Memory Anchor: "Cat splits Staph/Strep · GAS=Bac/PYR · GBS=CAMP · Proteus=Ure+ · Cefoxitin=MRSA · HBV Vax=Anti-HBs"',
      content: 'Never chill CSF/Neisseria; 0.001 mL urine × 1,000; KB = 0.5 McFarland ambient air (NO CO2). Positive D-test = Clinda R; ESBL = +5 mm clavulanate. Prozone = dilute excess Ab. Syphilis RPR monitors 4-fold cure; HIV = 4th-gen -> Diff -> RNA.',
    },
    {
      id: 'ascp-aid-04',
      unitId: ASCP_UNITS[3].id,
      title: 'D4 Memory Anchor: "Bombay=hh Only · Enzymes Kill Duffy/MNS · RhIG=round(%×50/30)+1 · 1_3s/R_4s=Random · 2_2s/4_1s/10_x=Syst"',
      content: 'Rouleaux = saline replace; Neg AHG needs +Check Cells; Past sig Ab = Ag-neg + Full AHG XM. RBC 1–6°C (AS 42d, Irrad 28d); Plt/thawed Cryo 20–24°C. TRALI=normal BNP vs. TACO=high BNP. CLIA PT 80% (100% Blood Bank); 1:10 bleach; Add Acid to Water.',
    },
  ];

  const topicDiagnosticRoutes = ASCP_TOPICS.map((t) => {
    const unit = ASCP_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `ascp-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = ASCP_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `ascp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted ASCP MLT/MLS items.`,
    };
  });

  const spacedReviewPlans = ASCP_UNITS.map((u, idx) => ({
    id: `ascp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = ASCP_UNITS.map((u, idx) => ({
    id: `ascp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `ascp-diag-0${idx + 1}-${['clinical-chemistry-urinalysis', 'hematology-hemostasis', 'microbiology-immunology', 'blood-bank-lab-operations'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'ascp-ladder-foundation',
      title: 'Ladder 1: Core Bench Principles — Chemistry, CBC, Gram Stains & ABO/QC Basics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'ascp-ladder-applied',
      title: 'Ladder 2: Applied Bench Calculations — ABG/LDL, RPI/INR, AST Screens & RhIG/Westgard (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'ascp-ladder-mastery',
      title: 'Ladder 3: Multi-Step Clinical Diagnostics — Discrepancies, Mixing Studies, Panels & Interference Triage (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of ASCP_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `ascp-form-${fIdx + 1}`,
      title: `ASCP BOC MLT / MLS Timed Form ${fIdx + 1} (100 Items · 150 Min)`,
      timeLimitMinutes: 150,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
    };
  });

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildAscpStudyLayers };

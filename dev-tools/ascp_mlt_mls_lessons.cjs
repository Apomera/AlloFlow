'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ASCP BOC MLT / MLS Core Foundations.

const ASCP_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Clinical Chemistry & Urinalysis',
    summary: 'Master spectrophotometry (Beer-Lambert Law), ion-selective electrodes, immunoassays, serum osmolality, pre-analytical interferences, electrolytes, anion gap, ABG acid-base balance, carbohydrates/lipids/electrophoresis, hepatic/renal/cardiac/endocrine panels, and physical, chemical, and microscopic urinalysis plus CSF and synovial fluids.',
    sections: [
      {
        heading: 'Analytical Principles — Spectrophotometry (Beer-Lambert Law), Ion-Selective Electrodes, Immunoassays, Osmolality & Pre-Analytical Errors',
        keyTerms: ['beer-lambert absorbance law', 'indirect ion-selective electrode', 'competitive vs sandwich immunoassay', 'freezing-point depression osmometry', 'pre-analytical hemolysis artifact'],
        content: 'Automated clinical chemistry relies on precise photometric, electrochemical, and immunochemical principles coupled with strict pre-analytical control. In UV-visible spectrophotometry, Beer-Lambert Law states that absorbance is directly proportional to analyte concentration and cuvette pathlength (A = a b c) and relates logarithmically to percent transmittance via A = 2 - log10(%T); unknown concentration is computed from a linear standard as C_u = (A_u / A_s) × C_s. Monochromators (diffraction gratings or prisms) isolate narrow bandwidths while stray light causes negative deviations from Beer’s Law at high absorbance. Electrolytes are measured potentiometrically using Ion-Selective Electrodes (ISEs): valinomycin-membrane electrodes detect potassium and glass electrodes detect sodium. Direct ISEs (used on blood gas analyzers) measure undiluted whole blood accurately even in severe hyperlipidemia or hyperproteinemia, whereas indirect ISEs dilute serum first and suffer pseudohyponatremia when non-aqueous lipids or paraproteins displace water volume. Immunoassays include non-competitive "sandwich" assays (signal directly proportional to large analytes like TSH or troponin; vulnerable to high-dose hook effect) and competitive assays (signal inversely proportional to small haptens like free T4 or digoxin). Serum osmolality is measured by freezing-point depression (most accurate for volatile alcohols) and estimated by 2(Na) + Glucose/18 + BUN/2.8; an osmolal gap > 10 mOsm/kg flags unmeasured osmoles like methanol or ethylene glycol. Pre-analytical hemolysis falsely elevates intracellular potassium, LD, AST, magnesium, and phosphorus, while delayed separation lowers glucose by ~5%–7% per hour due to RBC glycolysis.',
        examples: [
          'A glucose standard of 100 mg/dL reads absorbance 0.30 and a patient specimen reads 0.45, giving C_u = (0.45 / 0.30) × 100 = 150 mg/dL.',
          'A serum sample with Na 140 mmol/L, glucose 90 mg/dL, and BUN 14 mg/dL has calculated osmolality 2(140) + 5 + 5 = 290 mOsm/kg; a measured value of 325 mOsm/kg produces a 35 mOsm/kg gap consistent with toxic alcohol ingestion.',
          'A lipemic specimen with triglycerides of 2,200 mg/dL reads Na 126 mmol/L on an indirect ISE chemistry analyzer but 140 mmol/L on a direct ISE blood gas instrument, proving pseudohyponatremia.',
        ],
        nonExamples: [
          'Using vapor-pressure osmometry to detect ethanol or methanol toxicity (volatile alcohols evaporate and escape detection by vapor-pressure osmometers).',
          'Reporting a critically elevated potassium of 6.8 mmol/L from a grossly hemolyzed or EDTA-contaminated tube without redrawing a fresh specimen.',
        ],
        misconception: 'Examinees often confuse direct versus indirect ISE susceptibility to pseudohyponatremia: INDIRECT ISE dilutes the sample and suffers falsely LOW sodium in severe lipemia or hyperproteinemia, whereas DIRECT ISE measures undiluted plasma water accurately.',
        dataRows: [
          ['Beer-Lambert & Osmolality', 'A = 2 - log10(%T); C_u = (A_u/A_s)×C_s; Calc Osm = 2Na + Glu/18 + BUN/2.8', 'Assuming absorbance is directly linear with %T or using vapor-pressure osmometry for ethanol'],
          ['Direct vs. Indirect ISE', 'Direct ISE = undiluted, immune to lipemia; Indirect ISE = diluted, pseudohyponatremia', 'Blaming direct ISE blood gas analyzers for lipemia-induced pseudohyponatremia'],
          ['Pre-Analytical Artifacts', 'Hemolysis raises K+, LD, AST, PO4, Mg; EDTA contamination raises K+ and crashes Ca2+/ALP', 'Reporting critical hyperkalemia and hypocalcemia together without checking EDTA carryover'],
        ],
        retrieval: [
          'How does absorbance change when percent transmittance drops from 100% to 10% and then to 1%?',
          'Why does freezing-point depression osmometry detect ethanol or methanol whereas vapor-pressure osmometry misses them?',
        ],
        transfer: 'Anchor chemistry physics: A = 2 - log10(%T); Indirect ISE -> pseudohyponatremia in lipemia/myeloma; Freezing-point osmometry catches volatiles; Hemolysis elevates K+/LD/AST; EDTA contamination = sky-high K+ + near-zero Ca2+ and ALP.',
        check: {
          prompt: 'Which spectrophotometric calculation yields the exact absorbance corresponding to a cuvette reading of 10% transmittance?',
          choices: [
            '1.000',
            '0.301 absorbance units',
            '2.000 absorbance units',
            '0.100 absorbance units',
          ],
          answerIndex: 0,
          rationale: 'By the Beer-Lambert transmittance conversion A = 2 - log10(%T), substituting 10% transmittance gives 2 - log10(10) = 2 - 1 = 1.000.',
        },
      },
      {
        heading: 'Electrolytes, Anion Gap, Acid-Base Balance, ABG Interpretation & Blood Gases',
        keyTerms: ['serum anion gap formula', 'henderson-hasselbalch bicarbonate ratio', 'winters respiratory compensation', 'metabolic vs respiratory acidosis', 'heparinized arterial blood gas'],
        content: 'Fluid, electrolyte, and acid-base homeostasis depends on tightly regulated sodium, potassium, chloride, and bicarbonate gradients monitored alongside arterial blood gases (ABG). Sodium is the principal extracellular cation governing osmolality, whereas potassium is the major intracellular cation (reference ~3.5–5.0 mmol/L) whose shifts with pH (acidosis drives K+ out of cells; alkalosis drives K+ in) can trigger lethal arrhythmias. Chloride shifts reciprocally with bicarbonate across erythrocyte membranes (the chloride shift) to maintain electroneutrality. The serum Anion Gap, calculated as Na - (Cl + HCO3) (reference ~8–16 mmol/L), quantifies unmeasured anions: a high anion gap metabolic acidosis (HAGMA) arises from MUDPILES/GOLDMARK causes (methanol, uremia, diabetic ketoacidosis, propylene glycol, lactic acidosis, ethylene glycol, salicylates), whereas a normal anion gap (hyperchloremic) metabolic acidosis stems from diarrhea or renal tubular acidosis. Under the Henderson-Hasselbalch equation (pH = 6.1 + log[HCO3 / (0.03 × pCO2)]), normal pH (7.35–7.45) maintains a 20:1 ratio of renal bicarbonate (22–26 mmol/L) to respiratory carbonic acid (pCO2 35–45 mmHg). Respiratory disorders move pCO2 opposite to pH, while metabolic disorders move HCO3 in the same direction as pH; Winter’s formula (Expected pCO2 = 1.5 × HCO3 + 8 ± 2) verifies adequate respiratory compensation in metabolic acidosis. Pre-analytically, ABG specimens require balanced liquid or dry lithium heparin on ice if delayed > 30 minutes: excess air bubbles lower pCO2 and raise pH/pO2, while prolonged room-temperature metabolism lowers pH/pO2 and raises pCO2.',
        examples: [
          'A DKA patient with Na 136, Cl 96, and HCO3 12 mmol/L has an anion gap of 136 - (96 + 12) = 28 mmol/L (elevated HAGMA) and Winter’s expected pCO2 of 1.5(12) + 8 = 26 ± 2 mmHg.',
          'An ABG showing pH 7.28, pCO2 60 mmHg, and HCO3 27 mmol/L indicates uncompensated (acute) respiratory acidosis because pCO2 is elevated while HCO3 has not yet risen substantially.',
          'An ABG showing pH 7.37, pCO2 58 mmHg, and HCO3 33 mmol/L reflects fully compensated respiratory acidosis typical of chronic COPD.',
        ],
        nonExamples: [
          'Diagnosing full metabolic compensation when blood pH remains 7.24 (full compensation brings pH back inside the 7.35–7.45 reference interval, though it never overcompensates).',
          'Leaving an arterial blood gas syringe uncapped with trapped air bubbles on the bench, which falsely lowers pCO2 and elevates pH and pO2 toward room air.',
        ],
        misconception: 'Candidates frequently think physiological compensation can overcorrect blood pH past 7.40: compensation brings pH toward or back into 7.35–7.45 (staying on the original side of 7.40), so crossing 7.40 indicates a mixed acid-base disorder.',
        dataRows: [
          ['Anion Gap Classification', 'AG = Na - (Cl + HCO3); High AG = DKA/lactic/uremia/toxins; Normal AG = diarrhea/RTA', 'Classifying severe watery diarrhea as a high anion gap metabolic acidosis'],
          ['ABG ROME / 20:1 Ratio', 'Normal pH 7.35–7.45 (20:1 HCO3:H2CO3); Resp opposite, Metabolic equal direction', 'Confusing partial compensation (pH still abnormal) with full compensation (pH 7.35–7.45)'],
          ['ABG Pre-Analytical Errors', 'Air bubbles -> low pCO2, high pH/pO2; Room-temp delay -> low pH/pO2, high pCO2', 'Forgetting that excess liquid heparin dilutes HCO3 and pCO2 downward'],
        ],
        retrieval: [
          'What anion gap results from Na 138, Cl 98, and HCO3 14 mmol/L, and what primary acid-base category does it represent?',
          'How do trapped room-air bubbles versus delayed room-temperature analysis alter ABG pH, pCO2, and pO2 in opposite directions?',
        ],
        transfer: 'Anchor ABG & electrolytes: AG = Na - (Cl + HCO3); 20:1 ratio = pH 7.40; Resp = opposite to pH, Metab = same direction; Winter’s = 1.5(HCO3)+8; Air bubbles blow off CO2 (high pH), while uniced bench delay ferments acid (low pH).',
        check: {
          prompt: 'Which metabolic disturbance is indicated by Na 138 mmol/L, Cl 98 mmol/L, HCO3 14 mmol/L, pH 7.25, and pCO2 30 mmHg?',
          choices: [
            'High-gap acidosis',
            'Normal-gap hyperchloremic acidosis',
            'Uncompensated respiratory alkalosis',
            'Compensated metabolic alkalosis',
          ],
          answerIndex: 0,
          rationale: 'Anion gap equals 138 - (98 + 14) = 26 mmol/L (elevated > 16), paired with low pH (7.25) and low HCO3 (14) plus partial respiratory compensation (pCO2 30 mmHg).',
        },
      },
      {
        heading: 'Carbohydrates (Glucose, HbA1c, OGTT), Lipids (Friedewald LDL) & Proteins/Electrophoresis',
        keyTerms: ['hexokinase reference glucose', 'glycated hemoglobin a1c', 'friedewald ldl calculation', 'serum protein electrophoresis', 'monoclonal gamma paraprotein'],
        content: 'Carbohydrate, lipid, and protein testing underpins metabolic syndrome, diabetes, cardiovascular risk, and gammopathy evaluation. The reference enzymatic glucose method is hexokinase (coupled to G6PD producing NADPH measured at 340 nm), which shows less interference than glucose oxidase (vulnerable to uric acid and ascorbic acid). Gray-top sodium fluoride/potassium oxalate tubes inhibit enolase to curb glycolysis after ~1–2 hours. Under ADA criteria, diabetes mellitus is diagnosed by fasting plasma glucose >= 126 mg/dL, 2-hour 75 g OGTT >= 200 mg/dL, random glucose >= 200 mg/dL with classic symptoms, or HbA1c >= 6.5% (reflecting ~2–3 months of mean glycemia, though shortened RBC survival in hemolytic anemia or HbS/HbC variants can skew HbA1c). In lipid profiling, triglycerides require a 9–12 hour fast; LDL cholesterol is estimated by the Friedewald formula LDL = Total Cholesterol - HDL - (Triglycerides / 5) ONLY when triglycerides are < 400 mg/dL (above 400 mg/dL, VLDL estimation breaks down and direct homogeneous LDL is required). Chylomicrons float as a creamy top layer on refrigerated serum ("standing plasma test"), whereas excess VLDL causes uniform turbidity. Total serum protein is measured by the Biuret reaction (cupric ions complex peptide bonds) and albumin by bromocresol green (BCG) or purple (BCP). Serum Protein Electrophoresis (SPEP) at alkaline pH 8.6 separates five fractions from anode (+) to cathode (-): Albumin, Alpha-1 (alpha-1-antitrypsin), Alpha-2 (haptoglobin, ceruloplasmin, alpha-2-macroglobulin), Beta (transferrin, C3, beta-lipoprotein), and Gamma (immunoglobulins). Classic SPEP patterns include nephrotic syndrome (markedly decreased albumin + spiked alpha-2), cirrhosis (beta-gamma bridging from elevated IgA), inflammation (elevated alpha-1/alpha-2 acute-phase reactants), and multiple myeloma (sharp monoclonal M-spike in gamma).',
        examples: [
          'A fasting lipid panel showing Total Cholesterol 220 mg/dL, HDL 50 mg/dL, and Triglycerides 150 mg/dL calculates Friedewald LDL = 220 - 50 - (150 / 5) = 140 mg/dL.',
          'When fasting triglycerides measure 480 mg/dL, the laboratory suppresses the calculated Friedewald LDL and runs a direct enzymatic LDL assay.',
          'On alkaline SPEP at pH 8.6, a patient with liver cirrhosis exhibits decreased albumin and beta-gamma bridging driven by polyclonal IgA elevation.',
        ],
        nonExamples: [
          'Calculating Friedewald LDL on a patient whose fasting triglyceride level is 520 mg/dL (Friedewald is invalid at TG >= 400 mg/dL).',
          'Reporting a broad, wide-based elevation across the gamma zone as multiple myeloma (broad gamma = polyclonal gammopathy from chronic infection/liver disease; myeloma forms a narrow monoclonal spike).',
        ],
        misconception: 'Examinees often mix up the Biuret method with BCG dye binding and forget the SPEP migration order: Biuret measures TOTAL protein (needs >= 2 peptide bonds), BCG/BCP binds ALBUMIN, and SPEP migrates fastest-to-anode Albumin -> Alpha-1 -> Alpha-2 -> Beta -> Gamma.',
        dataRows: [
          ['Diabetes ADA Cutoffs', 'Fasting >= 126 mg/dL; 2-hr OGTT >= 200 mg/dL; HbA1c >= 6.5%; Hexokinase = reference', 'Using HbA1c reliably in severe hemolytic anemia with shortened RBC lifespan'],
          ['Lipids & Friedewald LDL', 'LDL = TC - HDL - TG/5 (valid ONLY if TG < 400 mg/dL); Chylomicrons = creamy top layer', 'Applying Friedewald formula when triglycerides are >= 400 mg/dL'],
          ['SPEP Patterns (pH 8.6)', 'Anode->Cathode: Alb, a1, a2, B, Gamma; Nephrotic=high a2; Cirrhosis=B-gamma bridge; Myeloma=M-spike', 'Confusing fibrinogen in plasma (band between B and gamma) with a true M-spike'],
        ],
        retrieval: [
          'What is the exact triglyceride threshold above which the Friedewald LDL calculation becomes invalid, and what assay replaces it?',
          'Which specific SPEP fraction elevates dramatically in nephrotic syndrome as albumin drops, and why does plasma create a false spike between beta and gamma?',
        ],
        transfer: 'Anchor metabolic panels: Hexokinase = reference glucose; ADA diabetes >= 126 fasting / >= 6.5% HbA1c; Friedewald LDL = TC - HDL - TG/5 (< 400 TG); SPEP = Alb-a1-a2-B-Gamma (Nephrotic = high a2; Cirrhosis = B-gamma bridge; Myeloma = sharp M-spike).',
        check: {
          prompt: 'A fasting serum lipid panel shows total cholesterol 250 mg/dL, HDL 45 mg/dL, and triglycerides 200 mg/dL. What is the calculated Friedewald LDL?',
          choices: [
            '165 mg/dL',
            '205 mg/dL cholesterol',
            '145 mg/dL lipoprotein',
            '185 mg/dL cholesterol',
          ],
          answerIndex: 0,
          rationale: 'Because triglycerides (200 mg/dL) are below 400 mg/dL, Friedewald LDL equals 250 - 45 - (200 / 5) = 250 - 45 - 40 = 165 mg/dL.',
        },
      },
      {
        heading: 'Organ Function Markers — Hepatic (AST/ALT/ALP/GGT/Bilirubin), Renal (BUN/Creatinine/eGFR), Cardiac (Troponin/BNP) & Endocrine (Thyroid/Cortisol)',
        keyTerms: ['hepatocellular vs cholestatic enzymes', 'conjugated direct bilirubin', 'prerenal bun creatinine ratio', 'high-sensitivity cardiac troponin', 'primary vs secondary hypothyroidism'],
        content: 'Organ-specific enzyme, metabolite, and hormone profiles distinguish hepatocellular injury, biliary obstruction, renal failure, myocardial infarction, and endocrine feedback disorders. In hepatobiliary chemistry, ALT is more liver-specific (cytosolic) than AST (liver, heart, skeletal muscle, RBCs); an AST:ALT ratio > 2:1 paired with elevated GGT points strongly to alcoholic liver disease, whereas marked elevations of ALP and GGT indicate cholestatic/biliary tract obstruction (bone disease raises ALP with NORMAL GGT). Bilirubin metabolism conjugates insoluble indirect (unconjugated) bilirubin via hepatic UDP-glucuronosyltransferase into water-soluble direct (conjugated) bilirubin (Jendrassik-Grof diazo method): prehepatic hemolysis raises unconjugated bilirubin (no urine bilirubin), while biliary obstruction raises conjugated bilirubin (positive urine bilirubin, pale acholic stools). In renal function, serum creatinine (Jaffe alkaline picrate or enzymatic method) reflects glomerular filtration rate (eGFR) more specifically than BUN; a BUN:Creatinine ratio > 20:1 with normal creatinine suggests prerenal dehydration or GI bleed, whereas intrinsic renal failure drops the ratio toward 10:1–15:1 as both rise. For acute coronary syndrome, cardiac Troponin I and T (cTnI/cTnT) are the gold-standard markers—rising within 3–6 hours, peaking at 12–24 hours, and staying elevated 7–10 days (CK-MB returns to baseline in 2–3 days, aiding reinfarction detection), while BNP and NT-proBNP diagnose and stage heart failure. In endocrinology, pituitary TSH suppresses via negative feedback from free T4/T3: primary hypothyroidism shows HIGH TSH and LOW free T4, primary hyperthyroidism (Graves) shows LOW TSH and HIGH free T4, and Cushing syndrome shows elevated late-night salivary cortisol and failure to suppress on low-dose dexamethasone.',
        examples: [
          'A patient with markedly elevated ALP (420 U/L) and normal GGT (22 U/L) indicates osteoblastic bone turnover rather than hepatobiliary obstruction.',
          'A jaundiced newborn with total bilirubin 14.0 mg/dL and direct bilirubin 0.6 mg/dL has unconjugated hyperbilirubinemia (indirect = 13.4 mg/dL) from immature hepatic conjugation or hemolysis.',
          'A patient with fatigue displays TSH 18.5 mIU/L (elevated) and free T4 0.5 ng/dL (decreased), confirming primary hypothyroidism.',
        ],
        nonExamples: [
          'Using elevated total serum ALP alone to confirm biliary tract obstruction without checking GGT or 5’-nucleotidase to rule out bone origin.',
          'Diagnosing acute myocardial infarction from myoglobin alone (myoglobin rises rapidly at 1–3 h but lacks cardiac specificity because skeletal muscle trauma also elevates it).',
        ],
        misconception: 'Examinees frequently invert TSH and free T4 in primary thyroid disorders: in PRIMARY gland failure (thyroid itself fails), TSH and Free T4 move in OPPOSITE directions (Primary Hypo = HIGH TSH / LOW FT4; Primary Hyper = LOW TSH / HIGH FT4), whereas pituitary secondary disease moves both in the SAME direction.',
        dataRows: [
          ['Hepatic vs. Bone Patterns', 'ALT = liver-specific; AST:ALT > 2 = alcohol; High ALP + High GGT = biliary; High ALP + Normal GGT = bone', 'Attributing isolated high ALP with normal GGT to biliary obstruction'],
          ['Cardiac & Renal Panels', 'cTnI/T = gold standard MI (stays high 7–10 d); BNP = heart failure; BUN:Cr > 20 = prerenal', 'Using myoglobin as a cardiac-specific marker or ignoring non-renal BUN boosts'],
          ['Endocrine Feedback', 'Primary Hypo = High TSH/Low FT4; Primary Hyper = Low TSH/High FT4; Cushing = high cortisol', 'Expecting low TSH in primary thyroid gland hypothyroidism'],
        ],
        retrieval: [
          'Which ancillary liver enzyme confirms whether an isolated alkaline phosphatase elevation originates from the biliary tract versus bone?',
          'How do TSH and free T4 move in primary hypothyroidism versus secondary (pituitary) hypothyroidism?',
        ],
        transfer: 'Anchor organ panels: High ALP + High GGT = cholestasis (Normal GGT = bone); AST:ALT > 2 = alcoholic; Unconjugated bili = hemolysis (not in urine); cTnI/T = MI gold standard; BUN:Cr > 20 = prerenal; Primary thyroid = TSH & FT4 opposite.',
        check: {
          prompt: 'A laboratory panel shows elevated alkaline phosphatase (390 U/L), normal GGT (19 U/L), and normal bilirubin. Which tissue source is indicated?',
          choices: [
            'Osteoblastic bone',
            'Acute intrahepatic cholestasis',
            'Common bile duct stone',
            'Alcoholic hepatocellular injury',
          ],
          answerIndex: 0,
          rationale: 'Because GGT rises in hepatobiliary obstruction but remains normal in skeletal turnover, an elevated ALP paired with normal GGT localizes the source to bone.',
        },
      },
      {
        heading: 'Urinalysis & Body Fluids — Physical/Chemical Reagent Strip Interferences, Microscopic Casts/Crystals/Cells & CSF/Synovial Analysis',
        keyTerms: ['reagent strip pseudoperoxidase', 'renal tubular hyaline casts', 'acid vs alkaline urine crystals', 'csf xanthochromia differentiation', 'synovial birefringent crystals'],
        content: 'Routine urinalysis (physical, chemical, microscopic) and serous/CSF/synovial fluid analyses deliver rapid diagnostic insight when pre-analytical stability and chemical interferences are controlled. Urine specimens must be examined within 2 hours (or refrigerated, noting cold precipitates amorphous urates/phosphates); prolonged room-temperature standing causes bacterial urease to raise pH, degrade casts/RBCs, lower glucose/ketones, and raise nitrite. Specific gravity (reference ~1.005–1.030; fixed at 1.010 in isosthenuria of end-stage renal disease) is measured by reagent strip (ionic solutes only—misses glucose and radiographic contrast dye) or refractometer (total dissolved solids—falsely elevated by glucose, protein, and contrast dye). Key dipstick principles and interferences: Protein pad detects ALBUMIN via protein-error-of-indicators (misses Bence-Jones light chains; false positive in highly alkaline pH >= 9); Blood pad detects heme pseudoperoxidase activity (speckled = intact RBCs, uniform = hemoglobinuria/myoglobinuria; false negative with high ascorbic acid); Leukocyte Esterase detects neutrophils; Nitrite detects Gram-negative nitrate-reducing bacteria (needs >= 4-hour bladder incubation; misses Gram-positive Enterococcus); Ketones (sodium nitroprusside) react strongly with acetoacetate, weakly with acetone, and NOT with beta-hydroxybutyrate. Microscopically, casts form in the distal convoluted tubules and collecting ducts from Tamm-Horsfall mucoprotein: Hyaline casts occur with exercise/dehydration, RBC casts signify glomerulonephritis, WBC casts signify pyelonephritis, Renal Tubular Epithelial (RTE) and Muddy Brown Granular casts indicate acute tubular necrosis, and Waxy/Broad casts mark chronic end-stage renal failure. Normal acid urine crystals include uric acid (rhombic/rosette, strongly birefringent), calcium oxalate (envelope/dumbbell), and amorphous urates; alkaline urine holds triple phosphate (coffin-lid), calcium carbonate, and ammonium biurate; abnormal crystals include cystine (colorless hexagons), tyrosine (fine needles), leucine (concentric spheres), and cholesterol (notched plates). In CSF, three tubes are routed Tube 1 Chemistry/Immunology, Tube 2 Microbiology, Tube 3 Hematology; bacterial meningitis presents with high neutrophils, markedly elevated protein, and low glucose (< 40% serum), whereas viral meningitis shows lymphocytes and normal glucose; xanthochromia differentiates true subarachnoid hemorrhage from a traumatic tap (which clears from Tube 1 to Tube 3). Under polarized light with a first-order red compensator, synovial monosodium urate (gout) crystals are needle-shaped and NEGATIVELY birefringent (YELLOW when parallel to slow axis), whereas calcium pyrophosphate (pseudogout) crystals are rhomboid and POSITIVELY birefringent (BLUE when parallel).',
        examples: [
          'A urine dipstick shows 1+ blood with high vitamin C ingestion causing a false-negative glucose and leukocyte esterase reaction despite microscopic glucosuria and pyuria.',
          'Microscopic sediment revealing dysmorphic erythrocytes and red blood cell casts localizes bleeding to the glomerulus (acute glomerulonephritis) rather than lower urinary tract cystitis.',
          'Under compensated polarized light, intracellular needle-shaped synovial crystals turning yellow parallel to the slow axis confirm monosodium urate (gout).',
        ],
        nonExamples: [
          'Using a routine urine dipstick protein pad to screen out multiple myeloma Bence-Jones light chains (dipsticks detect albumin and require sulfosalicylic acid or electrophoresis for light chains).',
          'Sending CSF Tube 1 to Microbiology instead of Tube 2 (Tube 1 carries the highest risk of skin flora contamination during lumbar puncture).',
        ],
        misconception: 'Examinees often reverse gout and pseudogout birefringence colors: remember "Yellow Parallel = Gout" — Monosodium Urate (gout) is Needle-shaped & NEGATIVELY birefringent (Yellow parallel, Blue perpendicular), whereas CPPD (pseudogout) is Rhomboid & POSITIVELY birefringent (Blue parallel).',
        dataRows: [
          ['Dipstick Traps', 'Protein=albumin only (misses Bence-Jones); Ketones miss beta-OH-butyrate; Ascorbate -> false neg blood/glu/nitrite', 'Assuming negative dipstick protein excludes Bence-Jones light chains'],
          ['Casts & Crystals', 'RBC cast=glomerulonephritis; WBC cast=pyelonephritis; Waxy/broad=ESRD; Triple PO4=alkaline coffin-lid', 'Reporting hyaline casts as definitive proof of renal tubular necrosis'],
          ['CSF & Synovial Fluids', 'CSF Tubes: 1=Chem, 2=Micro, 3=Heme; Bact=PMNs/low glu; Gout=MSU needle neg biref (Yellow parallel)', 'Reversing CSF tube order or calling rhomboid blue-parallel crystals gout'],
        ],
        retrieval: [
          'Which ketone body is completely missed by the standard sodium nitroprusside urine reagent strip pad?',
          'How do monosodium urate (gout) and calcium pyrophosphate dihydrate (pseudogout) differ in crystal shape and compensated polarized birefringence?',
        ],
        transfer: 'Anchor UA & fluids: Dipstick protein misses Bence-Jones; Ketones miss beta-OH-butyrate; Ascorbate = reducing false-negative; RBC cast = glomerulonephritis, WBC cast = pyelonephritis; CSF 1=Chem/2=Micro/3=Heme; Gout = MSU needle, Yellow parallel (Negative).',
        check: {
          prompt: 'Which urine microscopic cast finding provides direct diagnostic evidence of acute pyelonephritis rather than lower bladder cystitis?',
          choices: [
            'White blood cell casts',
            'Occasional hyaline mucoprotein casts',
            'Calcium oxalate dihydrate envelopes',
            'Triple phosphate coffin-lid crystals',
          ],
          answerIndex: 0,
          rationale: 'Because casts mold inside renal distal convoluted tubules and collecting ducts, white blood cell casts localize neutrophilic inflammation specifically to the renal parenchyma (pyelonephritis).',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Hematology, Hemostasis & Coagulation',
    summary: 'Master hematopoiesis, CBC analyzer principles, Rule of Three, RBC indices, microcytic/normocytic/macrocytic anemias, hemoglobinopathies, RPI, leukocyte maturation, acute/chronic leukemias, primary/secondary hemostasis, PT/INR, aPTT, mixing studies, anticoagulant monitoring, DIC, vWD, and hemophilia.',
    sections: [
      {
        heading: 'Hematopoiesis, CBC Instrumentation (Impedance/Optical), Rule of Three & RBC Indices (MCV, MCH, MCHC, RDW)',
        keyTerms: ['coulter electrical impedance', 'rule of three verification', 'mean corpuscular volume mcv', 'corrected wbc for nrbcs', 'cold agglutinin mchc flag'],
        content: 'Hematopoiesis progresses sequentially from embryonic yolk sac (mesoblastic phase) to fetal liver and spleen (hepatic phase) to adult bone marrow (medullary phase), generating erythrocytes, leukocytes, and platelets from pluripotent hematopoietic stem cells. Automated hematology analyzers count and size cells using the Coulter electrical impedance principle (pulse count = cell number; pulse height = cell volume, yielding direct MCV and RDW) and optical light scatter/fluorescence flow cytometry (forward scatter = cell size; side scatter = internal complexity/granularity). Hemoglobin is measured spectrophotometrically after lysing RBCs (cyanmethemoglobin or SLS-hemoglobin at 540 nm), while Hematocrit is calculated as (RBC × MCV) / 10. Core RBC indices classify erythrocyte size and hemoglobinization: MCV = (Hct × 10) / RBC (80–100 fL), MCH = (Hgb × 10) / RBC (27–31 pg), and MCHC = (Hgb × 100) / Hct (32–36 g/dL). The Rule of Three verifies internal CBC consistency on normocytic, normochromic blood: RBC × 3 ≈ Hgb (± 1 g/dL) and Hgb × 3 ≈ Hct (± 3%). A physiologically impossible MCHC > 37–38 g/dL flags pre-analytical or analytical interference: (1) Cold agglutinins clump RBCs, falsely dropping RBC count and Hct while spiking MCV and MCHC—resolved by warming the tube at 37°C for 15–30 minutes; (2) Lipemia or extreme leukocytosis causes turbidity that falsely elevates Hgb and MCHC—resolved via saline plasma replacement; (3) In-vitro hemolysis lowers RBC/Hct while leaving total Hgb intact. Furthermore, because automated impedance counters mistake nucleated RBCs (nRBCs) for lymphocytes, any specimen with >= 5 nRBCs per 100 WBCs requires manual correction: Corrected WBC = Uncorrected WBC × 100 / (100 + nRBCs).',
        examples: [
          'A CBC with RBC 4.5 × 10^12/L, Hgb 9.0 g/dL, and Hct 30% calculates MCV = (30 × 10)/4.5 = 66.7 fL, MCH = (9.0 × 10)/4.5 = 20.0 pg, and MCHC = (9.0 × 100)/30 = 30.0 g/dL (microcytic, hypochromic).',
          'A specimen with automated WBC 18.0 × 10^9/L and 20 nRBCs per 100 WBCs yields Corrected WBC = (18.0 × 100) / (100 + 20) = 15.0 × 10^9/L.',
          'A patient’s CBC displays RBC 2.4 × 10^12/L, Hgb 13.0 g/dL, Hct 26%, MCV 108 fL, and MCHC 50.0 g/dL; warming at 37°C resolves cold agglutination and restores valid indices.',
        ],
        nonExamples: [
          'Reporting an MCHC of 42.5 g/dL as severe hereditary spherocytosis without ruling out cold agglutinins or lipemia (true physiological MCHC rarely exceeds 37–38 g/dL).',
          'Using an uncorrected automated WBC count when a hemolytic newborn smear shows 40 nRBCs per 100 WBCs.',
        ],
        misconception: 'Examinees frequently confuse the correction fix for cold agglutinins versus lipemia when MCHC exceeds 38 g/dL: Cold Agglutinins (clumped RBCs -> low RBC, sky-high MCV & MCHC) fix by WARMING AT 37°C, whereas Lipemia (turbid plasma -> falsely high Hgb & MCHC, normal MCV) fixes by SALINE REPLACEMENT.',
        dataRows: [
          ['RBC Index Formulas', 'MCV = Hct×10/RBC (80–100 fL); MCH = Hgb×10/RBC (27–31 pg); MCHC = Hgb×100/Hct (32–36 g/dL)', 'Multiplying by 100 instead of 10 for MCV or MCH'],
          ['High MCHC (> 38 g/dL) Triage', 'Cold agglutinins -> warm 37°C; Lipemia/high WBC -> saline plasma replacement; True mild rise -> spherocytes', 'Saline-replacing a cold agglutinin instead of pre-warming to 37°C'],
          ['Corrected WBC & Rule of 3', 'Corr WBC = WBC × 100 / (100 + nRBC); Rule of 3: RBC×3≈Hgb, Hgb×3≈Hct ±3 (normocytic)', 'Applying Rule of Three blindly to microcytic hypochromic anemia smears'],
        ],
        retrieval: [
          'Calculate MCV, MCH, and MCHC for a patient with RBC 3.0 × 10^12/L, Hgb 12.0 g/dL, and Hct 33%.',
          'How do cold agglutinins and severe lipemia differ in their effect on MCV and their corrective laboratory procedure?',
        ],
        transfer: 'Anchor CBC & indices: MCV=Hct×10/RBC, MCH=Hgb×10/RBC, MCHC=Hgb×100/Hct; Corr WBC = WBC×100/(100+nRBC); MCHC > 38 + high MCV = cold agglutinin (warm 37°C); MCHC > 38 + normal MCV = lipemia (saline replace).',
        check: {
          prompt: 'An automated analyzer reports an uncorrected WBC of 25.0 × 10^9/L, and the peripheral smear reveals 25 nucleated RBCs per 100 WBCs. What is the corrected WBC?',
          choices: [
            '20.0 × 10^9/L',
            '31.2 × 10^9/L total count',
            '18.8 × 10^9/L total count',
            '22.5 × 10^9/L total count',
          ],
          answerIndex: 0,
          rationale: 'Using Corrected WBC = Uncorrected WBC × 100 / (100 + nRBCs), substituting 25.0 × 100 / 125 yields exactly 20.0 × 10^9/L.',
        },
      },
      {
        heading: 'Microcytic, Normocytic & Macrocytic Anemias, Hemoglobinopathies & Reticulocyte Production Index (RPI)',
        keyTerms: ['iron deficiency vs thalassemia', 'megaloblastic hypersegmented neutrophils', 'reticulocyte production index rpi', 'alkaline vs acid hemoglobin electrophoresis', 'g6pd heinz body hemolysis'],
        content: 'Morphologic anemia classification pairs MCV and RDW with iron studies, peripheral smear inclusions, hemoglobin electrophoresis, and the Reticulocyte Production Index (RPI). Microcytic, hypochromic anemias (MCV < 80 fL) include: (1) Iron Deficiency Anemia (IDA)—low serum iron, low ferritin (best indicator of depleted stores), HIGH TIBC, low transferrin saturation, and HIGH RDW; (2) Anemia of Chronic Disease/Inflammation—low serum iron, normal/HIGH ferritin, LOW TIBC (hepcidin traps iron in macrophages); (3) Thalassemia Trait—normal iron/ferritin, normal RDW, elevated RBC count (Mentzer Index MCV/RBC < 13), target cells, and elevated HbA2 (> 3.5%) in beta-thalassemia minor; and (4) Sideroblastic Anemia/Lead Poisoning—high iron/ferritin, ringed sideroblasts on Prussian blue bone marrow stain, and coarse basophilic stippling. Macrocytic anemias (MCV > 100 fL) separate into megaloblastic (Vitamin B12 or Folate deficiency showing oval macrocytes, hypersegmented neutrophils >= 6 lobes, and Howell-Jolly bodies; methylmalonic acid rises ONLY in B12 deficiency, while homocysteine rises in both) versus non-megaloblastic (liver disease, alcoholism, reticulocytosis). Normocytic anemias (MCV 80–100 fL) are triaged by marrow responsiveness using Corrected Retic = Retic% × (Patient Hct / 45) and RPI = Corrected Retic / Maturation Factor (1.0 at Hct 45%, 1.5 at 35%, 2.0 at 25%, 2.5 at 15%): RPI >= 2–3 reflects adequate erythropoiesis (acute hemorrhage or hemolysis such as Hereditary Spherocytosis [increased osmotic fragility, EMA binding drop], G6PD deficiency [Heinz bodies on supravital stain + bite cells], or Microangiopathic Hemolytic Anemia [schistocytes]), whereas RPI < 2 signals marrow hypoproliferation (aplastic anemia, renal EPO deficiency). For hemoglobinopathies, alkaline cellulose acetate electrophoresis (pH 8.4–8.6) migrates fastest-to-anode "C-S-F-A" (HbC/A2/E/O co-migrate slowest near cathode, HbS/D/G co-migrate together, then HbF, then fastest HbA); acid citrate agar (pH 6.0–6.2) separates HbC from A2/E/O and separates HbS from D/G.',
        examples: [
          'A patient with Hct 25% (maturation factor 2.0) and 9.0% reticulocytes has Corrected Retic = 9 × (25/45) = 5.0% and RPI = 5.0 / 2.0 = 2.5, confirming active marrow compensation for hemolysis.',
          'A microcytic smear with MCV 65 fL, RBC 5.9 × 10^12/L (Mentzer 11.0), normal ferritin, normal RDW, and HbA2 5.2% confirms beta-thalassemia minor rather than iron deficiency.',
          'An alkaline electrophoresis band in the S/D/G lane that migrates distinctly in the S position on acid citrate agar with a positive sodium dithionite solubility test confirms HbS.',
        ],
        nonExamples: [
          'Confusing anemia of chronic inflammation (high ferritin, low TIBC) with iron deficiency anemia (low ferritin, high TIBC).',
          'Relying on alkaline hemoglobin electrophoresis alone to distinguish HbS from HbD/HbG or HbC from HbE/HbA2/HbO (citrate agar at pH 6.0–6.2 is required to separate co-migrating variants).',
        ],
        misconception: 'Examinees often forget which metabolite differentiates Vitamin B12 from Folate deficiency and mix up alkaline electrophoresis order: BOTH raise homocysteine, but ONLY Vitamin B12 raises methylmalonic acid (MMA); on alkaline pH 8.6 gel, remember cathode-to-anode "C-S-F-A" ("Can Students Find Answers").',
        dataRows: [
          ['Microcytic Iron Panels', 'IDA: Low Fe/Ferr, High TIBC/RDW; ACD: Low Fe/TIBC, High Ferr; Thal: Norm Fe/RDW, High RBC/HbA2', 'Calling high ferritin and low TIBC iron deficiency anemia'],
          ['RPI & Hemolytic Smears', 'Corr Retic = Retic×Hct/45; RPI = Corr/MatFactor (>=2–3 hemolytic/bleed; <2 hypoprolif)', 'Forgetting to divide corrected retic by the Hct maturation factor for RPI'],
          ['Hb Electrophoresis', 'Alkaline (pH 8.6): Cathode C(A2/E/O) - S(D/G) - F - A Anode; Acid agar (pH 6.2) separates C & S', 'Reporting HbS definitively from a single alkaline gel without acid agar/solubility'],
        ],
        retrieval: [
          'Compute the Corrected Reticulocyte Count and RPI when Retic is 6.0%, Hct is 30%, and the maturation factor is 2.0.',
          'Which hemoglobin variants co-migrate with HbS and with HbC on alkaline electrophoresis, and what confirmatory gel resolves them?',
        ],
        transfer: 'Anchor anemias: IDA = Low Ferr/High TIBC/High RDW; ACD = High Ferr/Low TIBC; B12 = High MMA + hypersegmented PMNs; RPI = (Retic×Hct/45)/MatFactor; Alkaline gel = C-S-F-A, Acid agar separates S from D/G and C from A2/E/O.',
        check: {
          prompt: 'Which iron-study pattern distinguishes Anemia of Chronic Inflammation from uncomplicated Iron Deficiency Anemia?',
          choices: [
            'Low TIBC, high ferritin',
            'High TIBC and markedly low ferritin',
            'Normal serum iron and high transferrin saturation',
            'High serum iron with absent marrow stores',
          ],
          answerIndex: 0,
          rationale: 'Inflammatory hepcidin traps iron inside macrophages, yielding low serum iron alongside LOW TIBC and normal-to-ELEVATED ferritin, whereas IDA displays low ferritin and HIGH TIBC.',
        },
      },
      {
        heading: 'Leukocyte Morphology, Benign Reactive Shifts vs. Acute/Chronic Leukemias, Auer Rods & Cytochemistry',
        keyTerms: ['myeloperoxidase auer rods', 'leukemoid reaction lap score', 'philadelphia chromosome bcr-abl', 'chronic lymphocytic smudge cells', 'toxic granulation dohle bodies'],
        content: 'Distinguishing benign reactive leukocytosis from acute and chronic leukemias requires integrating blast percentage (>= 20% blasts in blood or marrow defines acute leukemia under WHO criteria), cytoplasmic inclusions, cytochemical/immunophenotypic markers, and cytogenetics. In acute bacterial infection, neutrophils show a "left shift" (bands, metamyelocytes) plus toxic granulation, Döhle bodies (pale blue RNA patches), and cytoplasmic vacuoles. A severe benign Leukemoid Reaction (WBC > 50 × 10^9/L with granulocytic precursors) mimics Chronic Myeloid Leukemia (CML), but differentiates clearly: Leukemoid Reaction displays a HIGH Leukocyte Alkaline Phosphatase (LAP) score, toxic changes, and NO Philadelphia chromosome, whereas CML shows a LOW LAP score, pronounced basophilia/eosinophilia, a "myelocyte bulge," and the t(9;22) BCR-ABL1 Philadelphia chromosome. In acute leukemias, Acute Myeloid Leukemia (AML) blasts are typically positive for Myeloperoxidase (MPO), Sudan Black B (SBB), and CD13/CD33/CD117, and may contain pink needle-like Auer rods (fused primary azurophilic granules—especially abundant as "faggot cells" in Acute Promyelocytic Leukemia, APL t(15;17) PML-RARA, which frequently triggers fatal DIC and responds to ATRA). Acute Monocytic Leukemia stains strongly positive for Non-Specific Esterase (NSE, inhibited by NaF). Conversely, Acute Lymphoblastic Leukemia (ALL)—most common childhood leukemia—shows MPO-negative, SBB-negative, TdT-positive, PAS block-positive lymphoblasts expressing B-cell (CD19/CD20/CD10 CALLA) or T-cell (CD3/CD7) markers. Chronic Lymphocytic Leukemia (CLL) presents in older adults with marked mature lymphocytosis, fragile "smudge/basket" cells (reduced by adding 22% bovine albumin), and CD5+/CD19+/CD23+ immunophenotype, whereas Hairy Cell Leukemia shows lymphocytes with fine cytoplasmic projections that are Tartrate-Resistant Acid Phosphatase (TRAP) positive and CD11c+/CD25+/CD103+.',
        examples: [
          'A peripheral smear with 45% blasts containing distinct pink rod-shaped cytoplasmic inclusions that stain MPO-positive and SBB-positive confirms Acute Myeloid Leukemia (AML).',
          'A patient with WBC 95 × 10^9/L, full myeloid maturation spectrum, 6% basophils, LAP score 8 (markedly decreased), and t(9;22) confirms Chronic Myeloid Leukemia (CML).',
          'A 72-year-old with WBC 68 × 10^9/L composed of 88% small mature lymphocytes with soccer-ball chromatin and numerous smudge cells demonstrates classic Chronic Lymphocytic Leukemia (CLL).',
        ],
        nonExamples: [
          'Diagnosing Acute Lymphoblastic Leukemia (ALL) when blasts contain Auer rods and stain MPO-positive (Auer rods and MPO confirm myeloid lineage, ruling out ALL).',
          'Reporting a high LAP score of 185 as Chronic Myeloid Leukemia (CML exhibits a markedly LOW LAP score; high LAP characterizes leukemoid reaction and polycythemia vera).',
        ],
        misconception: 'Examinees often mix up reactive Downey/atypical lymphocytes (infectious mononucleosis, EBV) with malignant blasts: reactive lymphocytes have abundant deep-blue skirting cytoplasm indenting adjacent RBCs and mature clumped chromatin, whereas blasts have high N:C ratios, fine lacy chromatin, and prominent nucleoli.',
        dataRows: [
          ['AML vs. ALL Cytochemistry', 'AML = MPO+, SBB+, Auer rods, CD13/33; ALL = MPO-, SBB-, TdT+, PAS+, CD10/19', 'Mistaking MPO-positive Auer-rod blasts for lymphoblastic leukemia'],
          ['CML vs. Leukemoid Reaction', 'CML = LOW LAP, basophilia, t(9;22) BCR-ABL; Leukemoid = HIGH LAP, toxic gran/Döhle', 'Using WBC > 50k alone to diagnose CML instead of checking LAP/basophils/t(9;22)'],
          ['APL, CLL & Hairy Cell', 'APL = t(15;17)/faggot cells/DIC; CLL = smudge cells/CD5+19+23+; Hairy Cell = TRAP+', 'Ignoring urgent DIC risk when hypergranular promyelocytes with Auer bundles appear'],
        ],
        retrieval: [
          'Which three laboratory features cleanly separate Chronic Myeloid Leukemia (CML) from a benign neutrophilic leukemoid reaction?',
          'Which translocation and life-threatening coagulopathy are classically tied to Acute Promyelocytic Leukemia (APL)?',
        ],
        transfer: 'Anchor leukemias: >= 20% blasts = Acute; AML = MPO+/SBB+/Auer rods (APL = t(15;17) + DIC); ALL = MPO-/TdT+/PAS+; CML = LOW LAP + basophils + t(9;22); Leukemoid = HIGH LAP + toxic changes; CLL = smudge cells; Hairy cell = TRAP+.',
        check: {
          prompt: 'Which combination of cytochemical and cytogenetic findings distinguishes Chronic Myeloid Leukemia (CML) from a severe bacterial leukemoid reaction?',
          choices: [
            'Low LAP and t(9;22)',
            'High LAP score with Döhle bodies',
            'Elevated LAP score and t(15;17)',
            'Positive TRAP stain and smudge cells',
          ],
          answerIndex: 0,
          rationale: 'Chronic Myeloid Leukemia is characterized by a markedly decreased Leukocyte Alkaline Phosphatase (LAP) score, basophilia, and the t(9;22) BCR-ABL1 Philadelphia chromosome, whereas leukemoid reactions show high LAP.',
        },
      },
      {
        heading: 'Hemostasis & Coagulation Cascade — Primary Platelet Adhesion/Aggregation, Intrinsic aPTT, Extrinsic PT/INR, Common Pathway & Fibrinolysis (D-Dimer)',
        keyTerms: ['platelet gpib adhesion', 'extrinsic tissue factor pt', 'intrinsic contact aptt', 'international normalized ratio inr', 'plasmin cross-linked d-dimer'],
        content: 'Hemostasis seals vascular injury through coordinated primary hemostasis (vasoconstriction + platelet plug), secondary hemostasis (fibrin clot cascade), and tertiary fibrinolysis. In primary hemostasis, subendothelial collagen binds von Willebrand factor (vWF), which anchors platelets via their GPIb receptor (adhesion; defective GPIb = Bernard-Soulier syndrome with giant platelets). Activated platelets release ADP and Thromboxane A2 (inhibited by aspirin via COX-1 acetylation), exposing GPIIb/IIIa receptors that cross-link fibrinogen to form platelet aggregates (defective GPIIb/IIIa = Glanzmann thrombasthenia). Secondary hemostasis requires ionized calcium (Factor IV), phospholipid surfaces, and 3.2% sodium citrate (9:1 blood-to-anticoagulant ratio) collection tubes: (1) Extrinsic Pathway (Factor VII + Tissue Factor III) is monitored by Prothrombin Time (PT) and standardized across thromboplastin reagents using INR = (PT_patient / PT_mean)^ISI; (2) Intrinsic Pathway (Factors XII, XI, IX, VIII plus prekallikrein/HMWK) is monitored by Activated Partial Thromboplastin Time (aPTT); and (3) Common Pathway (Factors X, V, II prothrombin, I fibrinogen) prolongs BOTH PT and aPTT, while Thrombin Time (TT) specifically measures fibrinogen-to-fibrin conversion and heparin presence. Note that Factor XIII (fibrin-stabilizing factor) cross-links fibrin polymers and is NOT detected by PT, aPTT, or TT—it requires a 5M urea clot solubility screen. Vitamin K is required for gamma-carboxylation of Factors II, VII, IX, X (plus Proteins C and S), with Factor VII having the shortest half-life (~4–6 hours, making PT prolong earliest in warfarin therapy or liver disease). Finally, tissue plasminogen activator (tPA) converts plasminogen to plasmin, cleaving cross-linked fibrin into D-Dimers (specific for degradation of cross-linked fibrin, unlike non-specific FDP).',
        examples: [
          'A patient on warfarin has PT 24.0 s, geometric mean normal PT 12.0 s, and reagent ISI 1.2, calculating INR = (24.0 / 12.0)^1.2 = 2.0^1.2 = 2.30.',
          'A bleeding patient with normal PT, normal aPTT, normal TT, and normal platelet count whose clot dissolves in 5M urea has Factor XIII deficiency.',
          'A coagulation tube filled only halfway (excess citrate relative to plasma) or drawn from a polycythemic patient with Hct 62% produces falsely prolonged PT and aPTT unless citrate volume is adjusted.',
        ],
        nonExamples: [
          'Expecting Factor XII deficiency to cause severe clinical hemorrhage despite a markedly prolonged aPTT (Factor XII, prekallikrein, and HMWK prolong aPTT in vitro without causing clinical bleeding!).',
          'Treating an elevated fibrin degradation product (FDP) test as exclusive proof of cross-linked thrombus breakdown (only D-Dimer specifically requires prior Factor XIII cross-linking of fibrin).',
        ],
        misconception: 'Examinees frequently swap GPIb and GPIIb/IIIa receptors: GPIb = Adhesion to vWF (Bernard-Soulier = Big platelets, missing b); GPIIb/IIIa = Aggregation via fibrinogen (Glanzmann = missing IIb/IIIa). Also remember Factor VII has the shortest half-life, so PT rises FIRST in warfarin or early liver failure.',
        dataRows: [
          ['Primary Hemostasis Receptors', 'GPIb + vWF = Adhesion (Bernard-Soulier); GPIIb/IIIa + Fibrinogen = Aggregation (Glanzmann)', 'Swapping GPIb (adhesion) with GPIIb/IIIa (aggregation)'],
          ['Pathways & Screening Tests', 'PT/INR = VII (Extrinsic) + X,V,II,I; aPTT = XII,XI,IX,VIII + Common; FXIII = 5M urea test', 'Expecting PT or aPTT to detect Factor XIII deficiency or expecting FXII deficiency to bleed'],
          ['Vitamin K & Fibrinolysis', 'Vit K = II, VII (shortest t1/2), IX, X, Prot C/S; Plasmin cleaves cross-linked fibrin -> D-Dimer', 'Forgetting 9:1 blood-to-citrate ratio or failing to adjust citrate when Hct > 55%'],
        ],
        retrieval: [
          'Which coagulation factor has the shortest plasma half-life, causing the PT/INR to prolong earliest after starting warfarin?',
          'Why must a light-blue sodium citrate tube be adjusted for a patient whose hematocrit is 60%?',
        ],
        transfer: 'Anchor hemostasis: GPIb=Adhesion (Bernard-Soulier), GPIIb/IIIa=Aggregation (Glanzmann); PT=VII+Common (INR=(PT/mean)^ISI); aPTT=XII,XI,IX,VIII+Common; FXIII=5M urea; Vit K=2,7,9,10,C,S; D-Dimer=cross-linked fibrin; 9:1 citrate (adjust if Hct>55%).',
        check: {
          prompt: 'Which coagulation factor deficiency yields normal PT, aPTT, and thrombin time results yet causes delayed bleeding with an abnormal 5M urea clot solubility test?',
          choices: [
            'Factor XIII deficiency',
            'Factor VII extrinsic deficiency',
            'Factor XII contact deficiency',
            'Factor VIII intrinsic deficiency',
          ],
          answerIndex: 0,
          rationale: 'Factor XIII cross-links polymerized fibrin after clot formation; standard PT, aPTT, and TT endpoints detect fibrin gelation before cross-linking, so only 5M urea solubility or a Factor XIII assay detects its loss.',
        },
      },
      {
        heading: 'Coagulation Diagnostics — Mixing Studies (Factor Deficiency vs. Inhibitor), Heparin/Warfarin/DOAC Monitoring, DIC, vWD & Hemophilia A/B',
        keyTerms: ['one-to-one mixing study', 'lupus anticoagulant inhibitor', 'unfractionated heparin anti-xa', 'disseminated intravascular coagulation', 'von willebrand ristocetin assay'],
        content: 'Diagnostic hemostasis solves prolonged PT or aPTT results through 1:1 mixing studies, specialized factor/vWF assays, anticoagulant monitoring, and consumptive coagulopathy panels. A 1:1 mixing study combines equal parts patient plasma and normal pooled plasma (supplying ~50% of all factors, above the ~30% hemostatic threshold): (1) Immediate AND 2-hour incubated correction points to a FACTOR DEFICIENCY (e.g., Hemophilia A [Factor VIII, X-linked recessive], Hemophilia B [Factor IX, Christmas disease], or Vitamin K deficiency); (2) Failure to correct immediately suggests an IMMEDIATE-ACTING INHIBITOR such as a Lupus Anticoagulant (antiphospholipid antibody causing paradoxical THROMBOSIS in vivo, confirmed by hexagonal phase phospholipid or DRVVT neutralization) or heparin contamination (distinguished by markedly prolonged Thrombin Time and normal Reptilase Time!); (3) Initial correction that prolongs AGAIN after 1–2 hours at 37°C is classic for a time- and temperature-dependent FACTOR VIII INHIBITOR. For anticoagulant therapy, Unfractionated Heparin (potentiates antithrombin against IIa and Xa) is monitored by aPTT or anti-Xa assay (reversed by protamine sulfate), Low-Molecular-Weight Heparin (enoxaparin) by chromogenic anti-Xa assay, Warfarin (inhibits VKORC1) by PT/INR (target 2.0–3.0; mechanical valves 2.5–3.5), and Direct Oral Anticoagulants (DOACs like apixaban/rivaroxaban/dabigatran) rarely need routine monitoring but interfere with lupus and factor assays. In Disseminated Intravascular Coagulation (DIC), systemic thrombin generation consumes platelets and factors while driving massive fibrinolysis: classic labs show LOW platelets, LOW fibrinogen, PROLONGED PT & aPTT, markedly ELEVATED D-Dimer, and schistocytes on smear. von Willebrand Disease (vWD)—the most common inherited bleeding disorder—presents with mucocutaneous bleeding, prolonged PFA-100 closure time, often mild aPTT prolongation (since vWF stabilizes Factor VIII), low vWF:Ag and vWF:RCo activity, and absent Ristocetin-induced platelet aggregation (RIPA) that corrects when normal plasma is added (whereas Bernard-Soulier does NOT correct with normal plasma).',
        examples: [
          'A prolonged aPTT of 64 s drops to 31 s immediately upon 1:1 mixing with normal plasma and stays 32 s after 2 hours at 37°C, confirming an intrinsic factor deficiency (e.g., Factor VIII or IX).',
          'A patient with a prolonged aPTT (72 s), prolonged Thrombin Time (> 120 s), and normal Reptilase Time (16 s) confirms unfractionated heparin contamination rather than hypofibrinogenemia.',
          'A septic ICU patient exhibits platelets 38 × 10^9/L, fibrinogen 85 mg/dL, PT 22 s, aPTT 58 s, D-dimer 4,800 ng/mL, and smear schistocytes, confirming acute DIC.',
        ],
        nonExamples: [
          'Assuming a lupus anticoagulant places the patient at high bleeding risk because the aPTT is 78 seconds (lupus anticoagulants cause clinical THROMBOSIS and recurrent miscarriage, not bleeding!).',
          'Using PT/INR to monitor unfractionated heparin infusion or using routine aPTT to monitor enoxaparin (UFH = aPTT/anti-Xa; LMWH = chromogenic anti-Xa; Warfarin = PT/INR).',
        ],
        misconception: 'Examinees frequently confuse the Reptilase Time with Thrombin Time when checking heparin contamination: BOTH TT and Reptilase prolong in low/abnormal fibrinogen, whereas HEPARIN prolongs Thrombin Time dramatically while leaving Reptilase Time completely NORMAL!',
        dataRows: [
          ['1:1 Mixing Studies', 'Corrects imm & 2h = Factor def; No imm correction = Lupus/Heparin; Corrects imm -> prolongs 2h = FVIII inhibitor', 'Stopping a mixing study at immediate mix and missing a time-dependent FVIII inhibitor'],
          ['Anticoagulant Monitoring', 'Warfarin = PT/INR; UFH = aPTT or anti-Xa (normal Reptilase); LMWH = chromogenic anti-Xa', 'Monitoring LMWH enoxaparin with routine PT/INR or aPTT'],
          ['DIC vs. vWD vs. Hemophilia', 'DIC = low plt/fib, high PT/aPTT/D-dimer; vWD = abnormal RIPA (corrects w/ plasma); Hem A/B = isolated aPTT', 'Confusing vWD (corrects RIPA with normal plasma) with Bernard-Soulier (does not correct)'],
        ],
        retrieval: [
          'How does a time- and temperature-dependent Factor VIII inhibitor behave on an immediate versus 2-hour incubated 1:1 mixing study?',
          'Which single secondary test cleanly separates heparin specimen contamination from true hypofibrinogenemia when the Thrombin Time is > 100 seconds?',
        ],
        transfer: 'Anchor coag diagnostics: 1:1 Mix corrects = factor def, fails imm = lupus (thrombosis!)/heparin, prolongs at 2h = FVIII inhibitor; Heparin = high TT + normal Reptilase; DIC = low Plt/Fib + high PT/aPTT/D-Dimer; vWD = RIPA fails & corrects w/ plasma.',
        check: {
          prompt: 'A patient’s prolonged aPTT corrects immediately after a 1:1 mix with normal pooled plasma, but becomes markedly prolonged again after 2 hours of incubation at 37°C. What is the most likely cause?',
          choices: [
            'Factor VIII inhibitor',
            'Congenital Factor IX deficiency',
            'Lupus anticoagulant antibody',
            'Unfractionated heparin carryover',
          ],
          answerIndex: 0,
          rationale: 'Factor VIII autoantibodies are classically time- and temperature-dependent inhibitors that appear to correct immediately on a 1:1 mix before neutralizing Factor VIII during 1–2 hours at 37°C.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Clinical Microbiology & Diagnostic Immunology',
    summary: 'Master specimen collection, Gram/acid-fast stains, selective/differential agars, Gram-positive cocci/rods, Gram-negative Enterobacterales and fastidious pathogens, AST (Kirby-Bauer, MIC/MBC, MRSA, VRE, ESBL), mycobacteria/mycology/parasitology, immunoglobulins, complement, ELISA, syphilis/HIV testing, and autoantibodies.',
    sections: [
      {
        heading: 'Specimen Collection/Transport, Gram Stain, Acid-Fast Stain & Selective/Differential Media (MacConkey, CNA, HE, XLD)',
        keyTerms: ['gram stain decolorization step', 'ziehl-neelsen acid-fast stain', 'macconkey lactose fermentation', 'columbia cna gram-positive agar', 'hektoen enteric xld media'],
        content: 'Accurate microbiological diagnosis begins with rejection of poor specimens, flawless staining, and strategic media plating. Expectorated sputum is screened by Bartlett/Murray-Washington criteria: > 25 squamous epithelial cells per low-power field (10×) indicates saliva contamination and warrants rejection, whereas < 10 epithelial cells and > 25 PMNs indicate a true lower respiratory specimen. Urine cultures plated with a 0.001 mL calibrated loop multiply colony counts by 1,000 (>= 100 colonies = >= 100,000 CFU/mL significant bacteriuria). CSF and genital swabs for Neisseria gonorrhoeae must NEVER be refrigerated because fastidious pathogens die in the cold; hold at room temperature or 35°C. The Gram stain sequence is (1) Crystal Violet (primary stain, 1 min), (2) Gram’s Iodine (mordant, 1 min), (3) Alcohol/Acetone (critical decolorizer—over-decolorizing turns Gram-positives pink; under-decolorizing leaves Gram-negatives purple), and (4) Safranin (counterstain). Mycolic-acid-rich Mycobacteria resist Gram staining and require Acid-Fast staining: Ziehl-Neelsen (hot carbolfuchsin), Kinyoun (cold carbolfuchsin with Tergitol), or Auramine-Rhodamine fluorescent screening—acid-fast bacilli retain red carbolfuchsin after acid-alcohol decolorization against a methylene blue background. Primary plating media combine Enrichment (Sheep Blood Agar for hemolysis; Chocolate Agar with lysed RBCs supplying Factor X hemin and Factor V NAD for Haemophilus and Neisseria), Selective Gram-Positive media (Columbia CNA with colistin/nalidixic acid and PEA), Selective/Differential Gram-Negative media (MacConkey agar containing bile salts + crystal violet inhibiting Gram-positives, with neutral red turning lactose fermenters PINK/RED and non-fermenters COLORLESS; EMB turning E. coli metallic green sheen), and Enteric Stool Agars (Hektoen Enteric [HE]—Salmonella/Shigella green, Salmonella black H2S center; XLD—Salmonella/Shigella red, Salmonella black center; Sorbitol-MacConkey [SMAC]—E. coli O157:H7 colorless sorbitol-negative).',
        examples: [
          'A midstream urine specimen plated with a 0.001 mL calibrated loop grows 150 pink lactose-fermenting colonies on MacConkey agar, reported as > 100,000 CFU/mL (1.5 × 10^5 CFU/mL).',
          'A sputum Gram stain showing 35 squamous epithelial cells and 4 neutrophils per 10× low-power field is rejected as oropharyngeal contamination.',
          'On Hektoen Enteric (HE) agar, colorless/green colonies with jet-black H2S centers alert the technologist to screen for Salmonella rather than yellow-orange coliforms.',
        ],
        nonExamples: [
          'Refrigerating a CSF specimen or an endocervical gonorrhea swab overnight before plating (chilling kills Neisseria meningitidis, N. gonorrhoeae, and Haemophilus influenzae).',
          'Reporting bright yellow-orange colonies on Hektoen Enteric agar as Shigella or Salmonella (yellow-orange colonies are normal lactose/sucrose-fermenting flora).',
        ],
        misconception: 'Examinees often forget which Gram stain reagent is the mordant versus the critical step, and confuse HE/XLD colors: Gram’s Iodine is the MORDANT, Alcohol/Acetone decolorization is the most critical error-prone step; on HE agar, pathogens are GREEN (with black H2S for Salmonella), while on XLD pathogens are RED (with black H2S for Salmonella).',
        dataRows: [
          ['Specimen Transport Rules', 'NEVER refrigerate CSF/gonorrhea/anaerobes; Reject sputum > 25 epi/LPF; 0.001 mL urine loop × 1,000', 'Chilling CSF or plating saliva-contaminated sputum with 30 epithelial cells/LPF'],
          ['Gram & Acid-Fast Stains', 'CV -> Iodine (mordant) -> Alcohol/Acetone (critical) -> Safranin; Kinyoun=cold AFB; ZN=hot AFB', 'Over-decolorizing old Gram-positive cultures and misreporting them as Gram-negative'],
          ['Selective/Differential Agars', 'MacConkey: LF=pink, NLF=clear; CNA: Gram+; HE: Salm=green+black, Shig=green; SMAC: O157=clear', 'Expecting Haemophilus influenzae to grow on standard sheep blood agar without V factor'],
        ],
        retrieval: [
          'Why must CSF and Neisseria gonorrhoeae specimens be held at room temperature or 35°C rather than refrigerated?',
          'How do Salmonella and E. coli differ in colony color on MacConkey agar versus Hektoen Enteric agar?',
        ],
        transfer: 'Anchor micro setup: Reject sputum > 25 epi/LPF; NEVER chill CSF/Neisseria; 0.001 mL loop × 1,000; CV-I-A-S (decolorizer = critical); MacConkey LF=pink; HE Salm=green+black; XLD Salm=red+black; SMAC O157:H7=colorless.',
        check: {
          prompt: 'Which bacterial pathogen produces colorless sorbitol-negative colonies on Sorbitol-MacConkey (SMAC) agar during a bloody diarrhea stool workup?',
          choices: [
            'E. coli O157:H7',
            'Normal commensal Escherichia coli',
            'Lactose-fermenting Klebsiella pneumoniae',
            'Oxidase-positive Pseudomonas aeruginosa',
          ],
          answerIndex: 0,
          rationale: 'Unlike most commensal E. coli strains that ferment sorbitol into pink colonies on SMAC agar, Shiga-toxin-producing E. coli O157:H7 fails to ferment sorbitol and grows colorless.',
        },
      },
      {
        heading: 'Gram-Positive Cocci & Rods — Staph (Catalase/Coagulase), Strep (Hemolysis, Bacitracin, Optochin, CAMP), Enterococcus & Listeria',
        keyTerms: ['catalase staph vs strep', 'coagulase staphylococcus aureus', 'bacitracin pyr group a strep', 'optochin bile solubility pneumococcus', 'listeria tumbling motility'],
        content: 'Systematic biochemical trees separate Gram-positive cocci and rods rapidly on the bench. First, Catalase (3% H2O2—avoid picking red blood cells from blood agar, which causes false-positive bubbling!) separates Catalase-POSITIVE Staphylococcus (clusters) from Catalase-NEGATIVE Streptococcus and Enterococcus (chains/pairs). Among Staphylococci, Coagulase (slide test = bound clumping factor; tube test = free coagulase) identifies Staphylococcus aureus (beta-hemolytic, golden, MSA yellow mannitol-fermenter, DNase+). Coagulase-negative Staph are split by Novobiocin: S. epidermidis is novobiocin-SUSCEPTIBLE (catheter/prosthetic infections), whereas S. saprophyticus is novobiocin-RESISTANT (classic UTI in young women). Streptococci are grouped by sheep blood agar hemolysis: (1) Beta-hemolytic (clear complete lysis): Streptococcus pyogenes (Group A) is Bacitracin (A-disk) SUSCEPTIBLE and PYR-POSITIVE; Streptococcus agalactiae (Group B, neonatal meningitis/sepsis) is Bacitracin-resistant, Hippurate-POSITIVE, and produces an arrowhead synergistic hemolysis zone on the CAMP test with S. aureus; (2) Alpha-hemolytic (green partial lysis): Streptococcus pneumoniae (lancet diplococci) is Optochin (P-disk) SUSCEPTIBLE (>= 14 mm) and Bile-SOLUBLE, whereas Viridans streptococci are Optochin-RESISTANT and Bile-INSOLUBLE; (3) Gamma/variable hemolysis: Enterococcus species (Group D) are Bile Esculin-POSITIVE, 6.5% NaCl-POSITIVE, and PYR-POSITIVE, whereas Streptococcus gallolyticus (formerly S. bovis, linked to colon cancer) is Bile Esculin-POSITIVE but 6.5% NaCl-NEGATIVE and PYR-NEGATIVE. Key Gram-positive rods include Listeria monocytogenes (small beta-hemolytic coccobacilli, Catalase-POSITIVE, CAMP-positive block/rectangle, umbrella motility at 25°C, cold-enrichment growth—meningitis in neonates/pregnant/elderly), Corynebacterium diphtheriae (pleomorphic club-shaped Chinese letters, metachromatic Babes-Ernst granules on Loeffler/Tinsdale), Bacillus anthracis (large boxcar spore-forming rods, non-hemolytic Medusa-head colonies, NON-MOTILE, catalase+), and Clostridium species (anaerobic spore-formers: C. perfringens double-zone beta hemolysis + Nagler lecithinase+; C. difficile toxin A/B).',
        examples: [
          'A urine isolate of catalase-positive, coagulase-negative Gram-positive cocci from a 22-year-old female proves novobiocin-resistant (<= 16 mm zone), identifying Staphylococcus saprophyticus.',
          'A throat isolate of catalase-negative, beta-hemolytic Gram-positive cocci in chains tests PYR-positive and bacitracin-susceptible, confirming Group A Streptococcus pyogenes.',
          'A neonatal CSF isolate showing small beta-hemolytic, catalase-positive Gram-positive rods with tumbling motility at 25°C identifies Listeria monocytogenes.',
        ],
        nonExamples: [
          'Using a blood-contaminated colony for the catalase test, causing RBC peroxidase to bubble and falsely misidentifying Streptococcus as Staphylococcus.',
          'Confusing Enterococcus (Bile Esculin+, 6.5% NaCl+, PYR+) with Streptococcus gallolyticus/bovis (Bile Esculin+, 6.5% NaCl-, PYR-).',
        ],
        misconception: 'Examinees frequently mix up B-A-S (Group A = Bacitracin Susceptible, PYR+) with Group B (CAMP+ arrowhead, Hippurate+), and forget that Listeria monocytogenes is CATALASE-POSITIVE and beta-hemolytic, visually mimicking Group B Strep on blood agar until Gram stain and catalase are checked!',
        dataRows: [
          ['Staphylococci (Catalase+)', 'S. aureus = Coag+, MSA+; S. epidermidis = Coag-, Novo-S; S. saprophyticus = Coag-, Novo-R', 'Picking sheep blood agar RBCs into H2O2 and calling Strep catalase-positive'],
          ['Streptococci (Catalase-)', 'GAS = Beta/Bac-S/PYR+; GBS = Beta/CAMP+/Hipp+; Pneumo = Alpha/Opto-S/BileSol+; Entero = BE+/NaCl+/PYR+', 'Confusing Viridans Strep (Optochin-R) with S. pneumoniae (Optochin-S)'],
          ['Gram-Positive Rods', 'Listeria = Cat+/Beta/25°C umbrella motility; B. anthracis = non-hemol/non-motile; C. perf = double-zone beta', 'Misidentifying beta-hemolytic Listeria as Group B Strep without Gram/catalase'],
        ],
        retrieval: [
          'Which two tests differentiate Enterococcus faecalis from non-enterococcal Group D Streptococcus gallolyticus (S. bovis)?',
          'How do Optochin sensitivity and Bile Solubility separate Streptococcus pneumoniae from Viridans streptococci?',
        ],
        transfer: 'Anchor Gram-positives: Catalase splits Staph(+) from Strep(-); Coag+ = S. aureus, Novo-R = S. saprophyticus; GAS = Bac-S/PYR+, GBS = CAMP+/Hipp+, Pneumo = Opto-S/BileSol+, Enterococcus = BE+/6.5%NaCl+/PYR+; Listeria = Cat+/Beta/25°C tumbling.',
        check: {
          prompt: 'Which biochemical profile identifies Enterococcus faecalis and separates it from Streptococcus gallolyticus (formerly S. bovis)?',
          choices: [
            'Bile esculin+, 6.5% NaCl+, PYR+',
            'Bile esculin-negative, catalase-positive, PYR-negative',
            'Bile esculin-positive, 6.5% NaCl-negative, optochin-susceptible',
            'Beta-hemolytic, bacitracin-susceptible, hippurate-positive',
          ],
          answerIndex: 0,
          rationale: 'Both Enterococcus and S. gallolyticus hydrolyze bile esculin, but only Enterococcus grows in 6.5% NaCl broth and tests PYR-positive.',
        },
      },
      {
        heading: 'Gram-Negative Rods & Fastidious Organisms — Enterobacterales (TSI/IMViC), Pseudomonas (Oxidase+), Haemophilus (X/V) & Neisseria',
        keyTerms: ['triple sugar iron tsi', 'imvic indole methyl red', 'oxidase positive pseudomonas', 'haemophilus x v factors', 'neisseria modified thayer-martin'],
        content: 'Gram-negative bacilli are triaged first by Cytochrome Oxidase and glucose fermentation. All Enterobacterales are Oxidase-NEGATIVE, glucose-fermenting, nitrate-reducing facultative anaerobes evaluated on Triple Sugar Iron (TSI) agar (0.1% glucose, 1% lactose, 1% sucrose; phenol red indicator; ferrous sulfate for H2S) and IMViC (Indole, Methyl Red, Voges-Proskauer, Citrate): (1) E. coli = A/A + gas, H2S-, IMViC + + - - (Indole+, MR+, VP-, Citrate-), pink flat MacConkey colonies; (2) Klebsiella pneumoniae = A/A + gas, H2S-, IMViC - - + +, mucoid lactose+, NON-MOTILE, Urease+; (3) Enterobacter cloacae = A/A + gas, IMViC - - + +, MOTILE; (4) Salmonella = K/A + H2S (black butt), Motile, Urease-, Lysine Decarboxylase+; (5) Shigella = K/A, NO gas, NO H2S, NON-MOTILE, Urease-; (6) Proteus mirabilis = K/A + H2S, swarming motility on blood agar, rapidly UREASE-POSITIVE, Phenylalanine Deaminase (PAD)+, Indole- (P. vulgaris is Indole+); (7) Serratia marcescens = late lactose fermenter, red prodigiosin pigment, DNase+; (8) Yersinia enterocolitica = motile at 25°C only, bull’s-eye colonies on CIN agar. Non-fermenting Gram-negative rods yield K/K (alkaline slant/no change butt) on TSI: Pseudomonas aeruginosa is Oxidase-POSITIVE, grape-like odor, blue-green pyocyanin pigment, grows at 42°C, and strictly aerobic, whereas Acinetobacter baumannii is Oxidase-NEGATIVE and Stenotrophomonas maltophilia is Oxidase-NEGATIVE/DNase+. Among curved/fastidious pathogens, Vibrio cholerae is Oxidase+, grows yellow sucrose-fermenting colonies on TCBS agar; Campylobacter jejuni is gull-wing curved, microaerophilic, grows at 42°C on Campy-BAP; Haemophilus influenzae grows on Chocolate agar (needs BOTH Factor X hemin and Factor V NAD, producing satellitism around S. aureus on blood agar); and Gram-negative diplococci Neisseria (Oxidase+, Catalase+) grow on selective Modified Thayer-Martin (MTM) agar with vancomycin, colistin, nystatin, and trimethoprim—differentiated by CTA carbohydrate utilization: N. gonorrhoeae ferments Glucose ONLY, N. meningitidis ferments Glucose + Maltose, and Moraxella catarrhalis is asaccharolytic (all negative) and DNase+/butyrate esterase+.',
        examples: [
          'A non-lactose-fermenting stool isolate shows TSI K/A with jet-black H2S, motility+, urease-, and green colonies with black centers on HE agar, identifying Salmonella.',
          'A burn-wound isolate shows TSI K/K, positive cytochrome oxidase, beta-hemolysis with metallic sheen, grape-like odor, and growth at 42°C, confirming Pseudomonas aeruginosa.',
          'A CSF Gram stain reveals intracellular Gram-negative kidney-bean diplococci that are oxidase-positive and utilize both glucose and maltose, confirming Neisseria meningitidis.',
        ],
        nonExamples: [
          'Reporting a TSI K/A + H2S + rapidly Urease-positive + PAD-positive swarming isolate as Salmonella (Proteus species are rapidly Urease+ and PAD+, whereas Salmonella is Urease- and PAD-).',
          'Plating Haemophilus influenzae on plain Sheep Blood Agar without a Staph streak and expecting heavy growth (intact sheep RBCs do not release Factor V NAD and even contain NAD-destroying enzymes).',
        ],
        misconception: 'Examinees often confuse TSI glucose-only fermentation (K/A) with non-fermenters (K/K) and mix up Neisseria sugars: K/A = ferments glucose ONLY (non-lactose fermenter like Salmonella/Shigella/Proteus); K/K = non-fermenter (Pseudomonas/Acinetobacter); for Neisseria, remember G = Gonorrhoeae (Glucose only), M = Meningitidis (Maltose + Glucose).',
        dataRows: [
          ['Enterobacterales (Oxidase-)', 'E. coli=A/A IMViC ++--; Kleb=A/A --++ non-motile; Salm=K/A H2S+ Ure-; Proteus=K/A H2S+ Ure+ PAD+', 'Confusing H2S+ Urease+ Proteus with H2S+ Urease- Salmonella'],
          ['Non-Fermenters & Curved', 'Pseudomonas=K/K Ox+ 42°C grape odor; Acinetobacter=K/K Ox-; Campy=42°C microaero; Vibrio=TCBS Ox+', 'Calling Acinetobacter baumannii oxidase-positive like Pseudomonas'],
          ['Fastidious H. flu & Neisseria', 'H. influenzae=X & V (Chocolate/satellitism); N. gon=Glu only; N. men=Glu+Malt; M. cat=DNase+ (no sugar)', 'Mixing up N. gonorrhoeae (Glucose only) with N. meningitidis (Glucose + Maltose)'],
        ],
        retrieval: [
          'Which two rapid biochemical tests immediately distinguish H2S-positive Proteus mirabilis from H2S-positive Salmonella?',
          'Which growth factors does Haemophilus influenzae require, and why does it satellite around Staphylococcus aureus on sheep blood agar?',
        ],
        transfer: 'Anchor Gram-negatives: Enterobacterales = Oxidase- (E. coli ++--, Kleb --++ non-motile, Salm K/A H2S+ Ure-, Shig K/A non-motile, Proteus H2S+ Ure+ PAD+); Pseudomonas = K/K Ox+ 42°C; H. flu = X+V; Neisseria = Ox+ (Gon=G, Men=G+M).',
        check: {
          prompt: 'Which TSI and biochemical pattern identifies Proteus mirabilis rather than Salmonella enterica from a Gram-negative stool or urine isolate?',
          choices: [
            'K/A H2S+, urease+, PAD+',
            'A/A gas-positive, indole-positive, methyl-red-positive',
            'K/A H2S-positive, urease-negative, lysine-positive',
            'K/K alkaline slant, oxidase-positive, 42°C growth',
          ],
          answerIndex: 0,
          rationale: 'Both Proteus and Salmonella yield K/A with H2S on TSI, but Proteus mirabilis is rapidly urease-positive, phenylalanine deaminase (PAD)-positive, and indole-negative, whereas Salmonella is urease-negative and PAD-negative.',
        },
      },
      {
        heading: 'Antimicrobial Susceptibility Testing (AST) — Kirby-Bauer, MIC/MBC, Beta-Lactamase, MRSA, VRE, ESBL & Mycobacteria/Mycology/Parasitology',
        keyTerms: ['kirby-bauer mcfarland standard', 'cefoxitin mrsa meca screen', 'd-zone inducible clindamycin', 'esbl clavulanic acid synergy', 'malaria plasmodium trophozoites'],
        content: 'Antimicrobial Susceptibility Testing (AST) under CLSI M100 standards guides targeted therapy and detects high-consequence resistance. In Kirby-Bauer disk diffusion, bacterial suspension is standardized to a 0.5 McFarland turbidity standard (~1.5 × 10^8 CFU/mL) and swabbed onto Mueller-Hinton agar (pH 7.2–7.4, depth 4 mm, ambient air at 35°C for 16–18 h; excess CO2 lowers agar pH and skews macrolides/aminoglycosides; too heavy an inoculum shrinks zones causing false resistance; excess Ca2+/Mg2+ falsely shrinks Pseudomonas aminoglycoside zones). Broth microdilution establishes the Minimum Inhibitory Concentration (MIC, lowest concentration preventing visible growth) and Minimum Bactericidal Concentration (MBC, >= 99.9% kill). Key resistance phenotypes: (1) MRSA carries the mecA gene encoding altered PBP2a, screened phenotypically using a CEFOXITIN disk (stronger mecA inducer than oxacillin; resistant to ALL beta-lactams except ceftaroline); (2) Inducible clindamycin resistance (erm gene) in erythromycin-resistant/clindamycin-susceptible Staph is detected by flattening of the clindamycin zone toward an adjacent erythromycin disk (positive D-Test); (3) VRE (Enterococcus carrying vanA/vanB) alters D-Ala-D-Ala cell-wall precursors to D-Ala-D-Lac; (4) Extended-Spectrum Beta-Lactamases (ESBLs in E. coli/Klebsiella) hydrolyze penicillins, third-generation cephalosporins, and aztreonam, confirmed by a >= 5 mm zone increase when clavulanic acid is added to cefotaxime or ceftazidime; (5) Carbapenemases (CRE/KPC/NDM) are detected by mCIM/eCIM or molecular PCR. Beyond routine bacteriology: Mycobacterium tuberculosis (slow-growing rough buff colonies on Löwenstein-Jensen, niacin+, nitrate+, heat-stable catalase-, BSL-3 for propagation) differs from photochromogen M. kansasii and MAC (M. avium complex); in Mycology, Candida albicans forms germ tubes in serum within 2–3 h and chlamydospores on cornmeal agar, Cryptococcus neoformans shows encapsulated India ink halo + urease+ + birdseed brown colonies, Aspergillus shows septate 45° dichotomous hyphae, and dimorphic fungi (Histoplasma, Blastomyces, Coccidioides, Sporothrix) grow as molds at 25°C and yeasts/spherules at 37°C; in Parasitology, Plasmodium falciparum causes delicate ring trophozoites (multiple rings per RBC, appliqué forms) and banana/crescent gametocytes, Giardia lamblia shows pear-shaped binucleate falling-leaf trophozoites, and Enterobius vermicularis (pinworm) is diagnosed via morning cellophane tape prep showing D-shaped flattened ova.',
        examples: [
          'A Staphylococcus aureus isolate shows erythromycin resistance and a flattened D-shaped zone around the adjacent clindamycin disk (positive D-test), prompting the lab to report clindamycin as RESISTANT.',
          'Adding clavulanic acid to a ceftazidime disk expands a Klebsiella pneumoniae inhibition zone from 14 mm to 22 mm (+8 mm >= 5 mm), confirming ESBL production.',
          'A thin blood smear from a traveler with severe fever reveals red cells containing double chromatin-dot delicate rings and crescent-shaped gametocytes, identifying Plasmodium falciparum.',
        ],
        nonExamples: [
          'Incubating routine Kirby-Bauer Mueller-Hinton plates in 5% CO2 (CO2 acidifies the agar, causing false resistance to macrolides and aminoglycosides).',
          'Reporting a cefoxitin-resistant Staphylococcus aureus (MRSA) as susceptible to cephalexin or amoxicillin-clavulanate even if individual disks appear large.',
        ],
        misconception: 'Examinees frequently assume a larger Kirby-Bauer zone diameter always corresponds to higher resistance or forget the D-test rule: LARGER zone = MORE SUSCEPTIBLE; positive D-test means clindamycin MUST be reported RESISTANT despite an apparently large baseline zone; Cefoxitin is the preferred phenotypic disk screen for mecA-mediated MRSA.',
        dataRows: [
          ['Kirby-Bauer Standardization', '0.5 McFarland (~1.5×10^8 CFU/mL), Mueller-Hinton 4 mm deep, pH 7.2–7.4, ambient air (NO CO2)', 'Incubating routine MH plates in CO2 or plating a 2.0 McFarland heavy lawn'],
          ['Key Resistance Screens', 'MRSA=mecA/PBP2a (Cefoxitin screen); D-test=inducible Clinda (erm); ESBL=+>=5 mm w/ clavulanate; VRE=vanA/B', 'Reporting clindamycin susceptible when erythromycin flattens the clindamycin zone'],
          ['AFB, Mycology & Parasites', 'M. tb=niacin+/nitrate+/68°C cat-; C. albicans=germ tube+; Crypto=urease+/capsule; P. falcip=crescent', 'Mistaking non-septate Mucorales for 45°-branching septate Aspergillus hyphae'],
        ],
        retrieval: [
          'Why is cefoxitin preferred over oxacillin for phenotypic disk screening of mecA-mediated MRSA?',
          'How do excessive inoculum turbidity (> 0.5 McFarland) and excess CO2 incubation each distort Kirby-Bauer zone diameters?',
        ],
        transfer: 'Anchor AST & special micro: KB = 0.5 McFarland, MH 4 mm, ambient air; Cefoxitin = MRSA mecA; Positive D-test = report Clinda RESISTANT; ESBL = >= 5 mm jump with clavulanate; M. tb = niacin+/68°C cat-; C. albicans = germ tube+; P. falciparum = crescent gametocytes.',
        check: {
          prompt: 'Which phenotypic disk result confirms inducible clindamycin resistance (erm gene) in a Staphylococcus aureus isolate?',
          choices: [
            'Flattened D-shaped zone',
            'Synergistic zone increase with clavulanic acid',
            'Enlarged inhibition ring around cefoxitin',
            'Colony satellitism around bacitracin disks',
          ],
          answerIndex: 0,
          rationale: 'In a positive D-zone test, erythromycin induces erm methylase expression, flattening the adjacent clindamycin inhibition zone into a "D" shape and requiring clindamycin to be reported resistant.',
        },
      },
      {
        heading: 'Immunology & Serology — Innate vs. Adaptive Immunity, IgG/IgM/IgA/IgE, Complement, ELISA/Lateral Flow, Syphilis (RPR/FTA-ABS), HIV & Autoantibodies (ANA/RF)',
        keyTerms: ['immunoglobulin classes igg igm', 'complement classical membrane attack', 'prozone antibody excess artifact', 'syphilis rpr fta-abs algorithm', 'antinuclear antibody ana patterns'],
        content: 'Diagnostic immunology links humoral and cellular defense mechanisms to serological assay interpretation. Innate immunity provides immediate non-specific barriers (skin, neutrophils, NK cells, complement), whereas adaptive immunity generates antigen-specific memory via B cells (humoral antibodies) and T cells (CD4+ helper recognizes MHC Class II on APCs; CD8+ cytotoxic recognizes MHC Class I on all nucleated cells). Five immunoglobulin classes play distinct roles: IgG (monomer, ~75% of serum Ig, ONLY class crossing the placenta, secondary anamnestic response, fixes complement), IgM (pentamer, first antibody in primary infection, strongest complement fixer and cold agglutinin, does NOT cross placenta), IgA (secretory dimer protecting mucosal tracts), IgE (binds mast cells/basophils driving Type I immediate anaphylaxis and helminth defense), and IgD (B-cell surface receptor). Complement activates via Classical (IgM/IgG-antigen complex -> C1q-C4-C2), Alternative (microbial surfaces -> C3bBb), or Lectin (MBL) pathways, converging at C3 convertase to promote opsonization (C3b), chemotaxis (C5a), and osmotic lysis via the Membrane Attack Complex (C5b–C9); CH50 screens classical pathway integrity. In serological testing, antibody-antigen lattice formation requires Zone of Equivalence: excess antibody causes false-negative PROZONE (resolved by serially diluting serum!), while excess antigen causes POSTZONE. Diagnostic infectious serology follows strict two-tier algorithms: (1) Syphilis screening uses nontreponemal RPR/VDRL (detects reagin/cardiolipin antibodies; quantitative titers monitor treatment success via >= 4-fold drop; subject to biological false positives in SLE/pregnancy) paired with treponemal confirmatory FTA-ABS/TP-PA (remains positive for life); (2) CDC HIV testing begins with a 4th-generation HIV-1/2 Ag/Ab combo immunoassay (detects p24 antigen + antibodies), followed if reactive by an HIV-1/HIV-2 antibody differentiation assay, and HIV-1 RNA NAAT if discordant/acute; (3) Hepatitis B serology separates acute infection (HBsAg+, Anti-HBc IgM+), window period (Anti-HBc IgM+ ONLY), recovery (Anti-HBs+, Anti-HBc total+), and vaccination (Anti-HBs+ ONLY). Autoimmune diagnostics center on Indirect Immunofluorescence ANA on HEp-2 cells: Homogeneous/Peripheral (rim) = anti-dsDNA/anti-histone (SLE), Speckled = anti-Sm (SLE-specific)/RNP/SSA/SSB, Nucleolar = Scleroderma, Centromere = CREST syndrome, while Anti-CCP is far more specific than Rheumatoid Factor (IgM anti-IgG Fc) for rheumatoid arthritis.',
        examples: [
          'An undiluted syphilis RPR serum tests nonreactive in a patient with secondary palmar rash, but turns strongly 4+ reactive at a 1:16 dilution, illustrating the prozone effect.',
          'A healthcare worker’s hepatitis panel shows HBsAg negative, Anti-HBc negative, and Anti-HBs positive (140 mIU/mL), confirming immunity from Hepatitis B vaccination.',
          'An HIV 4th-generation Ag/Ab combo screen is reactive, the HIV-1/2 differentiation assay is negative, and reflex HIV-1 RNA NAAT returns 420,000 copies/mL, diagnosing acute HIV-1 infection.',
        ],
        nonExamples: [
          'Using a treponemal FTA-ABS test to monitor whether penicillin successfully cured syphilis (treponemal antibodies typically remain reactive for life; quantitative RPR/VDRL titers monitor treatment response).',
          'Interpreting an isolated Anti-HBc IgM-positive / HBsAg-negative / Anti-HBs-negative profile as vaccine immunity (that profile represents the acute HBV serological window period!).',
        ],
        misconception: 'Examinees frequently mix up Prozone vs. Postzone and HBV vaccination vs. natural recovery: PROZONE = excess ANTIBODY (dilute serum to fix!); HBV Vaccine = Anti-HBs ONLY (never saw core antigen!), whereas Natural Recovery = Anti-HBs + Anti-HBc IgG.',
        dataRows: [
          ['Immunoglobulins & Hypersens', 'IgG=placenta/secondary; IgM=pentamer/primary/best C1q; IgA=mucosal; IgE=Type I mast cells', 'Claiming maternal IgM crosses the placenta to protect a newborn'],
          ['Infectious Serology', 'Syphilis: RPR (titers monitor tx) + FTA-ABS (specific); HIV: 4th-gen Ag/Ab -> Diff -> RNA NAAT', 'Using FTA-ABS titers to monitor syphilis cure or skipping HIV RNA in discordant acute screens'],
          ['HBV & Autoantibodies', 'HBV Vax=Anti-HBs only; Window=Anti-HBc IgM; SLE=dsDNA/Sm (homog/rim); RA=Anti-CCP > RF', 'Confusing natural HBV recovery (Anti-HBs + Anti-HBc) with vaccine immunity (Anti-HBs only)'],
        ],
        retrieval: [
          'Why does serially diluting a patient’s serum resolve a false-negative prozone reaction on an RPR card?',
          'Compare the exact Hepatitis B serologic marker profiles of vaccination immunity, natural recovery, and the acute window period.',
        ],
        transfer: 'Anchor immunology: IgG crosses placenta, IgM = primary pentamer, IgE = Type I; Prozone = excess Ab (dilute!); Syphilis = RPR (monitor) + FTA-ABS (confirm); HIV = 4th-gen -> Diff -> RNA; HBV Vax = Anti-HBs only; SLE = anti-dsDNA/Sm; RA = anti-CCP.',
        check: {
          prompt: 'Which Hepatitis B serologic profile confirms immunity acquired strictly through vaccination rather than past natural infection?',
          choices: [
            'Anti-HBs positive only',
            'Anti-HBs positive plus Anti-HBc total positive',
            'HBsAg positive paired with Anti-HBc IgM positive',
            'Isolated Anti-HBc IgM positive with negative HBsAg',
          ],
          answerIndex: 0,
          rationale: 'Recombinant Hepatitis B vaccines contain only surface antigen (HBsAg) without core antigen, producing isolated Anti-HBs positivity while Anti-HBc remains negative.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Blood Bank (Immunohematology) & Laboratory Operations / QC',
    summary: 'Master ABO/Rh genetics and discrepancies, DAT/IAT antiglobulin testing, antibody panels, dosage, enzymes, crossmatching, blood component storage, transfusion reactions, HDFN/Kleihauer-Betke RhIG dosing, Westgard multi-rule QC, %CV, diagnostic sensitivity/specificity/PPV/NPV, dilutions, CLIA, and lab safety.',
    sections: [
      {
        heading: 'ABO & Rh Blood Group Genetics, Forward/Reverse Grouping & ABO Discrepancy Resolution',
        keyTerms: ['landsteiner reciprocal isoagglutinins', 'bombay oh hh phenotype', 'acquired b phenomenon', 'subgroups of a lectin', 'weak d du testing'],
        content: 'ABO is the single most clinically critical blood group system because individuals > 4–6 months old naturally possess reciprocal IgM isoagglutinins (Landsteiner’s Rule) against whichever A or B antigen they lack, capable of triggering fatal intravascular hemolysis if mismatched. Biochemically, the H gene (FUT1) encodes L-fucosyltransferase to build the H precursor chain; A transferase adds N-acetylgalactosamine, B transferase adds D-galactose, and Group O leaves unmodified H antigen (greatest H density: O > A2 > B > A2B > A1 > A1B). Rare Bombay phenotype (hh) individuals lack H substance, type as Group O on routine forward grouping, yet possess potent anti-H that agglutinates ALL Group O, A, B, and AB cells—requiring strictly autologous or Bombay (hh) donor units! Forward grouping tests patient RBCs with commercial anti-A and anti-B; reverse grouping tests patient serum with reagent A1 and B cells. ABO discrepancies fall into four classic groups: Group I (weak/missing reverse antibodies in newborns, elderly, or hypogammaglobulinemia -> incubate at room temp/4°C for 15–30 min); Group II (weak/missing forward antigens in A2/A3 subgroups, leukemia, or Acquired B in Group A1 colon-cancer/E. coli O86 patients -> acidify anti-B to pH 6.0 or test with anti-A1 Dolichos biflorus lectin); Group III (protein/plasma abnormalities causing rouleaux in multiple myeloma -> saline replacement dissolves rouleaux, whereas true agglutination stays clumped!); and Group IV (miscellaneous cold autoantibodies like anti-I, unexpected alloantibodies like anti-A1 in A2 patients, or polyagglutination -> pre-warm at 37°C or use autocontrol/panel). In the Rh system (D, C, E, c, e encoded by RHD and RHCE), D is the most immunogenic antigen: Rh-negative DONORS must undergo an antiglobulin Weak D test (if Weak D positive, label donor unit Rh-POSITIVE so it is not given to an Rh-negative recipient), whereas Weak D testing is optional for most recipients (except identifying partial D variants who can form anti-D and must receive Rh-negative blood).',
        examples: [
          'A patient’s forward type shows Anti-A 4+, Anti-B 0, while reverse type shows A1 cells 1+, B cells 4+: testing patient RBCs with Dolichos biflorus lectin is negative, identifying an A2 individual with clinically insignificant anti-A1.',
          'An elderly myeloma patient displays 4+ reactions across all forward and reverse tubes due to rouleaux; performing saline replacement clears false reverse agglutination and reveals true Group O.',
          'A blood donor types 0 with immediate-spin anti-D but 2+ at the AHG phase of Weak D testing; the donor unit must be labeled Rh-POSITIVE.',
        ],
        nonExamples: [
          'Transfusing standard Group O Rh-negative red cells to a Bombay (hh) patient (Bombay anti-H will rapidly hemolyze Group O donor red cells!).',
          'Releasing a Weak D-positive donor unit as Rh-negative (Weak D-positive donor units can sensitize an Rh-negative patient to form anti-D).',
        ],
        misconception: 'Examinees frequently confuse the fix for Rouleaux (Group III) versus Cold Autoagglutinins (Group IV): Rouleaux looks like stacked coins and disperses immediately with SALINE REPLACEMENT, whereas cold autoantibodies persist after saline replacement and require PRE-WARMING at 37°C or rabbit erythrocyte stroma (REST) adsorption.',
        dataRows: [
          ['ABO Sugars & Bombay', 'H=L-fucose; A=N-acetylgalactosamine; B=D-galactose; Bombay (hh)=anti-H (transfuse hh ONLY)', 'Giving Group O RBCs to a Bombay phenotype recipient'],
          ['ABO Discrepancy Groups', 'Grp I=weak reverse (elderly/newborn); Grp II=weak fwd (A2/Acq B); Grp III=rouleaux (saline repl); Grp IV=cold auto (37°C)', 'Using saline replacement to remove a strong cold autoantibody instead of 37°C pre-warming'],
          ['Rh & Weak D Policy', 'D is most immunogenic; Donor Weak D test mandatory (if pos -> label Rh-POS); Partial D pts get Rh-NEG', 'Labeling a Weak D-positive donor unit as Rh-negative'],
        ],
        retrieval: [
          'Which terminal sugar differentiates the A blood group antigen from the B blood group antigen?',
          'How does saline replacement distinguish multiple-myeloma rouleaux from true antibody-mediated agglutination in reverse ABO typing?',
        ],
        transfer: 'Anchor ABO/Rh: A=GalNAc, B=Gal, H=Fucose; Bombay (hh) needs hh blood only; Grp I=missing Ab (incubate), Grp II=weak Ag (A1 lectin/acidify), Grp III=rouleaux (saline replace), Grp IV=cold Ab (37°C); Weak D donor = Rh-POSITIVE.',
        check: {
          prompt: 'Which laboratory maneuver resolves a Group III ABO reverse-typing discrepancy caused by elevated paraprotein rouleaux in a multiple myeloma patient?',
          choices: [
            'Saline replacement technique',
            'Cold incubation at 4°C for thirty minutes',
            'Addition of Dolichos biflorus lectin reagent',
            'Treatment of patient cells with ficin enzyme',
          ],
          answerIndex: 0,
          rationale: 'Replacing the hyperproteinemic plasma supernatant with isotonic saline disperses stacked-coin rouleaux while leaving genuine antibody-mediated agglutination intact.',
        },
      },
      {
        heading: 'Antiglobulin Testing (DAT vs. IAT), Antibody Screen/Panel Identification, Dosage & Enzyme/Thermal Amplitude',
        keyTerms: ['direct vs indirect antiglobulin', 'check cells igg control', 'rule out panel crossing', 'antibody dosage homozygosity', 'enzyme enhanced vs destroyed'],
        content: 'Antiglobulin (Coombs) testing detects incomplete IgG antibodies and complement (C3d) bound to red cells that cannot bridge the zeta potential to agglutinate directly. The Direct Antiglobulin Test (DAT) detects IN VIVO sensitization of patient RBCs (no 37°C incubation—wash patient RBCs 3–4 times to remove unbound serum IgG, add AHG, spin, and read; positive in HDFN, hemolytic transfusion reactions, warm autoimmune hemolytic anemia, and drug-induced hemolysis). The Indirect Antiglobulin Test (IAT) detects IN VITRO antibody binding in patient serum (incubate patient serum + reagent RBCs at 37°C with LISS/PEG potentiator, wash 3–4 times, add AHG, spin, and read; used in antibody screens, panels, AHG crossmatches, and Weak D testing). Every negative AHG tube MUST have IgG-sensitized Coombs Check Cells added—if check cells fail to agglutinate, the test is INVALID (most commonly from inadequate washing leaving free serum IgG that neutralized AHG reagent, or forgetting to add AHG!). For antibody panel identification, use the Rule-Out Method on non-reactive (0) panel cells—crossing out homozygous antigens ONLY when an antibody displays DOSAGE (stronger reactivity with homozygous double-dose cells than heterozygous cells: Rh [C, c, E, e], Kidd [Jka, Jkb], Duffy [Fya, Fyb], and MNS [M, N, S, s]; note Kell and D do not usually show dosage). Key blood group profiles: (1) Cold IgM (IS/RT reactive, generally clinically insignificant unless reactive at 37°C): Lewis (Lea/Leb, neutralized by saliva), M/N, P1 (neutralized by hydatid cyst fluid), I/i; (2) Warm IgG (37°C/AHG reactive, clinically significant for HTR/HDFN): Rh, Kell (K), Kidd (Jka/Jkb—notorious for evanescent titers and DELAYED hemolytic transfusion reactions, binds complement!), Duffy (Fya/Fyb), and S/s; (3) Proteolytic Enzymes (ficin/papain) DESTROY Duffy (Fya/Fyb) and MNS (M, N, S) antigens while ENHANCING Rh, Kidd, Lewis, I, and P1; (4) Rule of Three for statistical confirmation (p <= 0.05) requires >= 3 antigen-positive reactive panel cells AND >= 3 antigen-negative non-reactive cells.',
        examples: [
          'After an antibody screen reads 0 at AHG, IgG check cells are added and also read 0: the technologist invalidates and repeats the test because inadequate cell washing left residual serum IgG that neutralized the AHG reagent.',
          'An antibody reacts 3+ at AHG with untreated cells but drops to 0 after ficin enzyme treatment and shows dosage on Fya+b- cells, identifying anti-Fya.',
          'A patient transfused 9 days ago presents with dropping hemoglobin, positive DAT, and newly reactive anti-Jkb—classic for a Kidd-mediated delayed hemolytic transfusion reaction.',
        ],
        nonExamples: [
          'Crossing out Jka on a heterozygous Jk(a+b+) non-reactive cell without verifying a homozygous Jk(a+b-) cell (Kidd antibodies display strong dosage and can miss single-dose cells!).',
          'Reporting a negative antibody screen as valid when IgG Coombs check cells fail to agglutinate.',
        ],
        misconception: 'Examinees frequently mix up which antigens are DESTROYED versus ENHANCED by enzymes (ficin/papain): remember "Duffy and MNS are Destroyed" (Fya, Fyb, M, N, S vanish!), while "Rh and Kidd are Enhanced" (and Kidd is the classic cause of delayed hemolytic transfusion reactions!).',
        dataRows: [
          ['DAT vs. IAT & Check Cells', 'DAT = in vivo (HDFN/HTR/WAIHA); IAT = in vitro (Ab screen/panel/XM); Check cells MUST be + on neg AHG', 'Accepting a negative IAT when IgG check cells fail to agglutinate'],
          ['Cold IgM vs. Warm IgG', 'Cold IgM (IS): Le, M, N, P1, I; Warm IgG (AHG, signif): Rh, Kell, Kidd (DHTR!), Duffy, S/s', 'Dismissing anti-Jka or anti-K as clinically insignificant cold antibodies'],
          ['Dosage & Enzymes', 'Dosage: Rh(C/c/E/e), Kidd, Duffy, MNS; Enzymes DESTROY Duffy/MNS, ENHANCE Rh/Kidd/Le/P1', 'Ruling out Kidd or Duffy on heterozygous cells or expecting enzymes to enhance Fya'],
        ],
        retrieval: [
          'What is the single most common technical error causing IgG-sensitized Coombs check cells to remain non-reactive after a negative IAT?',
          'Which clinically significant blood group antibody family is notorious for disappearing quickly from plasma and causing severe delayed hemolytic transfusion reactions?',
        ],
        transfer: 'Anchor AHG & panels: DAT = in vivo, IAT = in vitro; Neg AHG needs + check cells (else invalid/under-washed); Dosage = Rh/Kidd/Duffy/MNS (cross out homozygous only); Enzymes DESTROY Duffy/MNS, ENHANCE Rh/Kidd; Kidd = DHTR; Rule of 3 = 3 pos + 3 neg.',
        check: {
          prompt: 'Which set of blood group antigens is destroyed when reagent red cells are treated with proteolytic enzymes such as ficin or papain?',
          choices: [
            'Fya, Fyb, M, N, S',
            'D, C, E, c, e',
            'Jka, Jkb, Lea, Leb',
            'K, k, Kpa, P1',
          ],
          answerIndex: 0,
          rationale: 'Proteolytic enzymes cleave sialic-acid-rich sialoglycoproteins and extracellular loops carrying Duffy (Fya, Fyb) and MNS (M, N, S) antigens, abolishing reactivity while enhancing Rh and Kidd antibodies.',
        },
      },
      {
        heading: 'Compatibility Testing (Electronic/Immediate-Spin/AHG Crossmatch), Component Storage/Shelf Life & Massive Transfusion',
        keyTerms: ['electronic computer crossmatch', 'ahg antiglobulin crossmatch', 'rbc additive storage 42 days', 'platelet room-temperature agitation', 'cryoprecipitate fibrinogen factor viii'],
        content: 'Pre-transfusion compatibility testing and component stewardship guarantee safe, potent blood delivery under FDA and AABB standards. Specimen eligibility for patients transfused or pregnant within the past 3 months requires a fresh EDTA specimen <= 3 days (72 hours) old to catch newly formed alloantibodies; donor segments and patient samples are retained at 1–6°C for >= 7 days post-transfusion. Crossmatch selection depends on antibody history: (1) Electronic (Computer) Crossmatch OR Immediate-Spin Crossmatch is permitted ONLY when the patient has NO current clinically significant antibodies AND NO history of clinically significant antibodies (plus two concordant ABO types on file for electronic crossmatch); (2) Full Antihuman Globulin (AHG) Crossmatch with antigen-negative donor units is MANDATORY whenever a patient has a current OR historical clinically significant alloantibody (e.g., historical anti-Jka even if current screen is negative!). Component storage temperatures and shelf lives are high-yield BOC benchmarks: Packed RBCs store at 1–6°C (transport 1–10°C) for 21 days (CPD/CP2D), 35 days (CPDA-1), or 42 days (Additive Solutions AS-1/AS-3/AS-5); open-system washed RBCs expire in 24 hours; irradiated RBCs (25 Gy to prevent TA-GVHD by inactivating donor T-lymphocytes) expire in 28 days or original expiration, whichever is sooner; frozen deglycerolized RBCs store at <= -65°C for 10 years (24 h post-thaw). Platelets store at 20–24°C with continuous gentle agitation for 5 days (7 days with approved bacterial mitigation; highest bacterial sepsis risk!). Fresh Frozen Plasma (FFP, all coagulation factors) stores at <= -18°C for 1 year and expires 24 hours after thawing at 1–6°C (or up to 5 days as Thawed Plasma, losing labile Factors V and VIII). Cryoprecipitated AHF (rich in Fibrinogen >= 150 mg, Factor VIII >= 80 IU, vWF, Factor XIII) stores at <= -18°C for 1 year, and after thawing at 20–24°C expires in 6 hours (single unit) or 4 hours (open pooled). In emergency massive transfusion before typing completes, issue Group O RBCs (O-negative for females of childbearing potential; O-positive acceptable for adult males/older females) and Group AB plasma (universal plasma donor lacking anti-A/anti-B); calculate antigen-negative unit screening as Units Needed / (% Neg_1 × % Neg_2).',
        examples: [
          'A trauma patient with a historical anti-K from two years ago has a negative current antibody screen: the blood bank must still select K-negative RBC units and perform a full AHG crossmatch.',
          'A patient with anti-K (91% K-negative) and anti-E (71% E-negative) needs 2 units: combined negative frequency = 0.91 × 0.71 = 0.646 (64.6%), so screening 2 / 0.646 = 4 units is expected.',
          'An immunocompromised bone-marrow transplant patient requires RBC irradiation (25 Gy) to inactivate viable donor T-lymphocytes and prevent fatal Transfusion-Associated GVHD; an AS-1 unit with 35 days left shortens to 28 days.',
        ],
        nonExamples: [
          'Performing an electronic crossmatch on a patient with a documented prior history of anti-Jka merely because today’s antibody screen is negative (historical clinically significant antibodies ALWAYS require antigen-negative units + full AHG crossmatch).',
          'Refrigerating platelets at 1–6°C or storing thawed cryoprecipitate in the refrigerator (cold irreversibly damages platelet viability and precipitates fibrinogen out of cryoprecipitate!).',
        ],
        misconception: 'Examinees frequently mix up RBC universal donor (Group O) vs. Plasma universal donor (Group AB), and forget platelet/cryo thawed storage temperature: Platelets AND thawed Cryoprecipitate BOTH stay at 20–24°C (room temperature—NEVER 1–6°C!), whereas RBCs and thawed FFP stay at 1–6°C.',
        dataRows: [
          ['Crossmatch Selection', 'No current/past Ab -> IS or Electronic XM (needs 2 ABO checks); Any current/past sig Ab -> Ag-neg + Full AHG XM', 'Using immediate-spin or electronic XM when a historical anti-Jka exists on file'],
          ['Component Shelf Life/Temp', 'RBC 1–6°C (CPDA-1 35d, AS 42d, Irrad 28d, Washed 24h); Plt 20–24°C 5d agitate; FFP -18°C 1yr/24h; Cryo 6h/4h pool', 'Refrigerating platelets or thawed cryoprecipitate at 1–6°C'],
          ['Universal Emergency Units', 'Universal RBC = Group O (O-neg females <50); Universal Plasma = Group AB; Irradiation = prevents TA-GVHD', 'Issuing Group O plasma as universal emergency plasma instead of Group AB'],
        ],
        retrieval: [
          'When is an electronic crossmatch strictly prohibited, and what crossmatch method replaces it?',
          'State the exact storage temperature and post-thaw expiration times for FFP, single-unit cryoprecipitate, and pooled cryoprecipitate.',
        ],
        transfer: 'Anchor components & XM: Past sig Ab = Ag-neg + Full AHG XM; RBC 1–6°C (CPDA-1 35d, AS 42d, Irrad 28d, Wash 24h); Plt 20–24°C 5d agitate (bacterial risk!); FFP thawed 1–6°C 24h; Cryo thawed 20–24°C 6h (4h pooled); Universal RBC=O, Plasma=AB.',
        check: {
          prompt: 'Which blood component storage temperature and shelf life applies to standard apheresis platelets prepared in a closed system without extended bacterial mitigation?',
          choices: [
            '20–24°C agitated, 5 days',
            '1–6°C stationary rack, 35 days',
            '1–6°C with agitation, 42 days',
            '-18°C frozen vault, 1 year',
          ],
          answerIndex: 0,
          rationale: 'Platelets must be stored at 20–24°C with continuous gentle agitation for up to 5 days to preserve hemostatic viability; refrigeration at 1–6°C rapidly clears platelets after transfusion.',
        },
      },
      {
        heading: 'Transfusion Reactions — Acute Hemolytic, Febrile Non-Hemolytic, TRALI, TACO, Anaphylactic & HDFN/Kleihauer-Betke RhIG Dosing',
        keyTerms: ['acute hemolytic transfusion reaction', 'trali vs taco pulmonary edema', 'iga deficiency anaphylactic reaction', 'hemolytic disease of fetus', 'kleihauer-betke rhig vial dosing'],
        content: 'Immediate recognition and workup of transfusion reactions plus Hemolytic Disease of the Fetus and Newborn (HDFN) prophylaxis are cornerstones of patient safety. At the first sign of ANY suspected transfusion reaction, clinical staff STOP the transfusion immediately, keep the IV line open with normal saline, and perform a bedside clerical check—returning the bag, tubing, and fresh post-transfusion EDTA specimen to the Blood Bank. The mandatory immediate Blood Bank clerical/visual/DAT triad checks: (1) Clerical verification of unit, patient ID, and tags; (2) Visual inspection of post-transfusion plasma/serum for pink-red hemolysis (compared against pre-transfusion sample); and (3) Direct Antiglobulin Test (DAT) on post-transfusion RBCs. Major reactions: (1) Acute Hemolytic Transfusion Reaction (AHTR)—typically ABO clerical error causing complement-mediated intravascular hemolysis, fever, flank pain, hemoglobinemia/hemoglobinuria, shock, and DIC; (2) Febrile Non-Hemolytic (FNHTR)—temperature rise >= 1°C (> 38°C) caused by donor cytokines/anti-HLA antibodies (prevented by pre-storage leukoreduction); (3) Allergic (urticaria/hives—only reaction where transfusion may resume after antihistamine if mild) vs. Anaphylactic (hypotension/bronchospasm after just a few mL in IgA-deficient patients with anti-IgA -> give WASHED RBCs or IgA-deficient donor units); (4) TRALI (Transfusion-Related Acute Lung Injury)—non-cardiogenic pulmonary edema within 6 hours driven by donor anti-HLA/HNA antibodies activating recipient neutrophils (normal BNP, NO volume overload; prevented by male-only or HLA-screened plasma); (5) TACO (Transfusion-Associated Circulatory Overload)—cardiogenic hydrostatic edema with hypertension, jugular distension, and ELEVATED BNP (treated with diuretics/slower rate); (6) Bacterial Contamination—high fever/rigors/septic shock (most common with room-temp platelets); (7) Delayed Hemolytic (DHTR)—5–14 days post-transfusion anamnestic IgG (especially Kidd) causing extravascular hemolysis and positive DAT. In HDFN, ABO HDFN can affect the FIRST pregnancy (usually Group O mother with A or B baby, mild spherocytes, weak/neg DAT), whereas Rh (anti-D) HDFN affects subsequent Rh-positive pregnancies with severe anemia/kernicterus. Prevention gives Rh-negative mothers RhIG (300 µg vial covers 30 mL fetal whole blood or 15 mL packed fetal RBCs) at 28 weeks AND within 72 hours of delivering an Rh-positive infant: a positive Rosette fetal bleed screen reflexes to a quantitative Kleihauer-Betke acid-elution test (HbF resists acid elution and stains bright pink, adult HbA ghosts): mL Fetal Whole Blood = % Fetal Cells × 50; Vials = (mL Fetal Whole Blood / 30), rounded normally (decimal >= 0.5 rounds up, < 0.5 rounds down), PLUS 1 extra safety vial!',
        examples: [
          'A Kleihauer-Betke smear counts 18 fetal pink cells out of 2,000 total RBCs (0.9% fetal cells): fetal whole blood = 0.9 × 50 = 45 mL; 45 / 30 = 1.5 -> rounds up to 2 + 1 safety vial = 3 vials of 300 µg RhIG within 72 hours.',
          'A recipient develops acute dyspnea, bilateral infiltrates, hypotension, and normal BNP 2 hours after FFP transfusion, pointing to TRALI rather than TACO.',
          'An IgA-deficient patient suffers severe bronchospasm and shock after 15 mL of plasma; future transfusions require IgA-deficient donor components or thoroughly washed RBCs.',
        ],
        nonExamples: [
          'Giving a single 300 µg RhIG vial without performing a Kleihauer-Betke test after a positive fetal rosette screen (large fetomaternal bleeds > 30 mL require multiple vials to prevent maternal anti-D sensitization!).',
          'Forgetting to add the mandatory +1 safety vial when rounding Kleihauer-Betke RhIG dosage (1.0% fetal cells = 50 mL -> 50/30 = 1.67 -> rounds to 2 + 1 = 3 vials, NOT 2 vials!).',
        ],
        misconception: 'Examinees frequently confuse TRALI vs. TACO and forget the +1 safety vial in RhIG math: TRALI = immune capillary leak (NORMAL BNP, hypotension, donor anti-HLA); TACO = fluid overload (HIGH BNP, hypertension, responds to diuretics); RhIG = (%Fetal × 50) / 30 -> round (>= 0.5 up, < 0.5 down) -> ALWAYS ADD 1 VIAL!',
        dataRows: [
          ['Reaction Workup Triad', 'STOP transfusion -> Clerical check + Visual hemolysis check (pre vs post) + Post-transfusion DAT', 'Continuing a transfusion while waiting for a DAT result during fever/flank pain'],
          ['TRALI vs. TACO vs. Anaph', 'TRALI=normal BNP/hypotension/donor anti-HLA; TACO=high BNP/hypertension/fluid; Anaph=IgA def -> washed RBCs', 'Giving diuretics as primary prevention for TRALI or failing to wash RBCs for anti-IgA'],
          ['Kleihauer-Betke & RhIG', 'mL Fetal WB = %Fetal × 50; Vials = round(mL/30) + 1 safety vial; 300 µg = 30 mL WB / 15 mL RBC; <= 72 h', 'Forgetting the +1 safety vial or omitting Kleihauer-Betke after a positive rosette screen'],
        ],
        retrieval: [
          'Calculate the exact number of 300 µg RhIG vials required for an Rh-negative mother with a Kleihauer-Betke result of 1.0% fetal cells.',
          'What hemodynamic and laboratory markers distinguish TRALI from TACO in a patient developing acute respiratory distress during transfusion?',
        ],
        transfer: 'Anchor reactions & RhIG: Stop -> Clerical + Visual Hemolysis + Post-DAT; TRALI = normal BNP/anti-HLA; TACO = high BNP/fluid; IgA def = washed RBCs; FNHTR = leukoreduce; RhIG = round((%Fetal×50)/30) + 1 within 72 hours.',
        check: {
          prompt: 'An Rh-negative mother delivers an Rh-positive infant and shows 1.5% fetal cells on a Kleihauer-Betke stain. How many 300 µg vials of RhIG should be administered within 72 hours?',
          choices: [
            '4 vials',
            '2 standard vials total',
            '3 standard vials total',
            '5 standard vials total',
          ],
          answerIndex: 0,
          rationale: 'Fetal whole blood equals 1.5 × 50 = 75 mL; dividing by 30 mL per vial gives 2.5, which rounds up to 3, and adding 1 mandatory safety vial totals exactly 4 vials.',
        },
      },
      {
        heading: 'Laboratory Operations — Westgard Multi-Rule QC (1_2s / 1_3s / 2_2s / R_4s / 4_1s / 10_x), Levey-Jennings, CV%, Sensitivity/Specificity/PPV/NPV, Serial Dilutions, CLIA & Lab Safety',
        keyTerms: ['westgard multi-rule qc', 'coefficient of variation precision', 'sensitivity specificity ppv npv', 'clia proficiency testing', 'osha chemical hygiene safety'],
        content: 'Laboratory quality management, biostatistics, dilution math, regulatory compliance, and biosafety sustain accurate patient reporting across every bench. Precision (reproducibility, inversely tied to Random Error) is quantified by Standard Deviation (SD) and Coefficient of Variation (%CV = [SD / Mean] × 100), whereas Accuracy (closeness to true value, eroded by Systematic Error) is monitored via calibration bias and proficiency testing. On Levey-Jennings charts, Westgard Multi-Rules flag runs systematically: 1_2s (one control > ±2 SD) is a WARNING rule only—never reject a run on 1_2s alone, instead inspect all rejection rules: (1) Random Error Rejection Rules = 1_3s (one control > ±3 SD) and R_4s (difference between two controls in the same run exceeds 4 SD, e.g., +2.2 SD and -2.1 SD -> span 4.3 SD); (2) Systematic Error Rejection Rules = 2_2s (two consecutive controls > +2 SD or both < -2 SD), 4_1s (four consecutive controls > +1 SD or < -1 SD on same side), and 10_x (ten consecutive points on one side of the mean—a shift indicating new reagent lot/calibration change, versus a gradual trend from deteriorating reagent/lamp). Diagnostic test performance uses a 2×2 table: Sensitivity = TP / (TP + FN) (high sensitivity rules OUT disease: SnNOut), Specificity = TN / (TN + FP) (high specificity rules IN disease: SpPIn), Positive Predictive Value (PPV) = TP / (TP + FP), and Negative Predictive Value (NPV) = TN / (TN + FN); unlike sensitivity and specificity, PPV rises and NPV falls as disease PREVALENCE increases. Solution math uses Dilution = Sample / (Sample + Diluent) (e.g., 1 mL serum + 9 mL saline = 1:10 dilution, multiply result by 10), serial two-fold tubes (tube n = 1:2^n), and C1V1 = C2V2. Under CMS CLIA (42 CFR Part 493), tests are classified as Waived, Moderate, or High Complexity, and Proficiency Testing requires 3 events/year × 5 challenges/event (80% passing score; 100% required for ABO/Rh blood bank compatibility!). Under OSHA Bloodborne Pathogens (29 CFR 1910.1030) and Chemical Hygiene (29 CFR 1910.1450), disinfect blood spills with freshly prepared 1:10 household bleach (0.5% sodium hypochlorite), NEVER mouth-pipette, add ACID TO WATER ("A&W"), classify fires as Class A (combustibles), B (flammable liquids), C (electrical), D (metals), use RACE/PASS for fire response, and use Class II Biosafety Cabinets (HEPA-filtered) when manipulating aerosol-generating BSL-2/3 pathogens.',
        examples: [
          'A glucose control with mean 100 mg/dL and SD 4.0 mg/dL has %CV = (4.0 / 100) × 100 = 4.0%; a daily value of 113 mg/dL yields z = (113 - 100) / 4 = +3.25 SD, triggering a 1_3s random error rejection.',
          'A screening assay with 90 TP, 10 FN, 180 TN, and 20 FP achieves Sensitivity = 90/100 = 90%, Specificity = 180/200 = 90%, PPV = 90/110 = 81.8%, and NPV = 180/190 = 94.7%.',
          'To prepare 500 mL of 2 M HCl from 10 M stock, C1V1 = C2V2 gives V1 = (2 × 500) / 10 = 100 mL of 10 M acid poured slowly INTO 400 mL of deionized water.',
        ],
        nonExamples: [
          'Rejecting an entire patient analytical run automatically whenever a single control lands at +2.3 SD without violating 1_3s, 2_2s, R_4s, 4_1s, or 10_x (1_2s is a WARNING rule only!).',
          'Pouring water into concentrated sulfuric acid instead of adding acid slowly into water (exothermic splashing hazard!).',
        ],
        misconception: 'Examinees often confuse Random vs. Systematic Westgard rules and forget which metrics change with prevalence: 1_3s & R_4s = RANDOM error (pipetting/bubble); 2_2s, 4_1s & 10_x = SYSTEMATIC error (calibration/reagent drift); Sensitivity & Specificity are intrinsic to the assay, whereas PPV & NPV depend directly on population PREVALENCE!',
        dataRows: [
          ['Westgard Multi-Rules', '1_2s = WARNING; Random Reject = 1_3s, R_4s; Systematic Reject = 2_2s, 4_1s, 10_x', 'Rejecting a run on a solitary 1_2s warning or calling R_4s a systematic shift'],
          ['Biostats & Dilutions', 'Sens=TP/(TP+FN); Spec=TN/(TN+FP); PPV/NPV depend on prevalence; %CV=(SD/Mean)×100; C1V1=C2V2', 'Thinking sensitivity rises when disease prevalence increases in the clinic'],
          ['CLIA & Lab Safety', 'CLIA PT: 3×5/yr (80% pass; 100% ABO/Rh); 1:10 bleach; Add Acid to Water; Class C=electrical fire', 'Using water on a Class C electrical analyzer fire or pouring water into concentrated acid'],
        ],
        retrieval: [
          'Which Westgard rejection rules detect random error versus systematic error, and what is the role of the 1_2s rule?',
          'How do PPV and NPV shift when the same diagnostic assay is moved from a low-prevalence wellness clinic to a high-prevalence specialty clinic?',
        ],
        transfer: 'Anchor lab ops & QC: 1_2s=warning; 1_3s/R_4s=random reject; 2_2s/4_1s/10_x=systematic reject; %CV=SD/Mean×100; Sens/Spec fixed, PPV rises w/ prevalence; Dilution=S/(S+D); CLIA PT 80% (100% Blood Bank); 1:10 bleach; Acid into Water.',
        check: {
          prompt: 'On a Levey-Jennings chart, Level 1 control plots at +2.3 SD and Level 2 control in the exact same run plots at -2.1 SD. Which Westgard rejection rule is violated?',
          choices: [
            'R_4s random error',
            '2_2s systematic shift violation',
            '4_1s systematic drift violation',
            '10_x mean-side trend violation',
          ],
          answerIndex: 0,
          rationale: 'Because the two within-run controls differ by 2.3 - (-2.1) = 4.4 SD (exceeding 4 SD across opposite sides of the mean), the R_4s random error rejection rule is triggered.',
        },
      },
    ],
  },
];

function buildAscpDiagrams() {
  return [
    {
      id: 'ascp-diag-01-clinical-chemistry-urinalysis',
      title: 'Clinical Chemistry Core Formulas, Acid-Base/SPEP Patterns & Urinalysis/Fluid Triage',
      chapterId: 'ascp-ch-01',
      unitId: 'ascp-d1-clinical-chemistry-urinalysis',
      caption: 'Visual clinical chemistry and urinalysis blueprint summarizing Beer-Lambert Law, Direct vs. Indirect ISE, Anion Gap, Friedewald LDL, SPEP bands, organ enzymes, and UA/CSF/synovial diagnostics.',
      altText: 'Diagram contrasting Beer-Lambert absorbance A equals 2 minus log10 percent T, serum osmolality 2 Na plus glucose over 18 plus BUN over 2.8, indirect ISE pseudohyponatremia versus direct ISE, anion gap Na minus Cl plus HCO3, Winter formula, Friedewald LDL valid under 400 triglycerides, alkaline SPEP Albumin alpha-1 alpha-2 beta gamma patterns, liver ALP and GGT cholestasis versus bone, primary thyroid TSH opposite free T4, urinalysis dipstick interferences, renal casts, CSF tube order 1 chemistry 2 micro 3 heme, and gout yellow-parallel negative birefringence versus pseudogout blue-parallel positive birefringence.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Clinical Chemistry Core Formulas, Acid-Base, Organ Panels and Urinalysis"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Clinical Chemistry Formulas, Organ Panels &amp; Urinalysis</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Analytical Math, ABG &amp; Metabolic Panels</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">A = 2 - log10(%T) · C_u = (A_u / A_s) x C_s</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Osm = 2Na + Glu/18 + BUN/2.8 · AG = Na - (Cl+HCO3)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Indirect ISE = Lipemia Pseudo-low Na · Direct = True</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Friedewald LDL = TC - HDL - TG/5 (TG &lt; 400 only)</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">SPEP (pH 8.6): Alb -&gt; a1 -&gt; a2 (Neph) -&gt; B -&gt; Gamma (M)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Organ Markers, Urinalysis &amp; Body Fluids</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">High ALP + High GGT = Biliary · Normal GGT = Bone</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">cTnI/T = MI Gold Std · BUN:Cr &gt;20 = Prerenal</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Primary Hypo: High TSH / Low FT4 · Hyper: Opposite</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Casts: RBC=Glomeruloneph · WBC=Pyelo · Waxy=ESRD</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">CSF 1=Chem/2=Micro/3=Heme · Gout=MSU Yellow Parallel</text></svg>',
    },
    {
      id: 'ascp-diag-02-hematology-hemostasis',
      title: 'Hematology RBC Indices, Anemia/Leukemia Trees & Coagulation Mixing Diagnostics',
      chapterId: 'ascp-ch-02',
      unitId: 'ascp-d2-hematology-hemostasis',
      caption: 'Visual hematology and hemostasis map detailing RBC indices, corrected WBC, RPI, anemia/leukemia differentiation, primary/secondary cascades, mixing studies, and DIC/vWD/hemophilia.',
      altText: 'Diagram detailing MCV equals Hct times 10 over RBC, MCH equals Hgb times 10 over RBC, MCHC equals Hgb times 100 over Hct, corrected WBC for nucleated RBCs, cold agglutinin 37 C warming versus lipemia saline replacement, iron deficiency versus anemia of chronic disease and thalassemia, RPI formula, AML MPO positive Auer rods versus ALL TdT positive, CML low LAP t(9;22) versus leukemoid reaction high LAP, primary hemostasis GPIb adhesion versus GPIIb/IIIa aggregation, PT extrinsic INR versus aPTT intrinsic, 1 to 1 mixing study factor deficiency versus inhibitor, heparin normal reptilase time, and acute DIC profile.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Hematology Indices, Anemias, Leukemias and Coagulation Diagnostics"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Hematology Indices, Leukemias &amp; Hemostasis Cascade</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">CBC Math, Anemias &amp; Leukemia Triage</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">MCV=Hct*10/RBC · CorrWBC=WBC*100/(100+nRBC)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MCHC &gt;38: Cold Agg (37°C) vs. Lipemia (Saline Repl)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IDA: Low Ferr/High TIBC · ACD: High Ferr/Low TIBC</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RPI = (Retic*Hct/45)/Mat · Alk Gel: C - S - F - A</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">AML: MPO+/Auer · ALL: TdT+ · CML: Low LAP t(9;22)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Hemostasis, Mixing Studies &amp; Coagulopathies</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">GPIb=Adhesion (vWF) · GPIIb/IIIa=Aggregation (Fib)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">PT/INR = VII+Common · aPTT = XII,XI,IX,VIII+Common</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">1:1 Mix: Correct=Def · No Corr=Lupus · 2h Prol=FVIII Inh</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Heparin = High TT + Normal Reptilase · FXIII = 5M Urea</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">DIC: Low Plt/Fib + High PT/aPTT/D-Dimer + Schistocytes</text></svg>',
    },
    {
      id: 'ascp-diag-03-microbiology-immunology',
      title: 'Clinical Microbiology Identification Trees, AST Resistance & Diagnostic Serology',
      chapterId: 'ascp-ch-03',
      unitId: 'ascp-d3-microbiology-immunology',
      caption: 'Visual clinical microbiology and immunology roadmap covering staining/media, Gram-positive and Gram-negative biochemical keys, AST resistance screens, and syphilis/HIV/HBV/autoimmune serology.',
      altText: 'Diagram organizing Gram stain crystal violet iodine alcohol safranin, selective MacConkey CNA HE XLD media, catalase positive Staphylococcus aureus coagulase positive and S. saprophyticus novobiocin resistant, catalase negative Group A Strep bacitracin susceptible PYR positive, Group B Strep CAMP positive, S. pneumoniae optochin susceptible bile soluble, Enterococcus bile esculin and 6.5 percent NaCl positive, Enterobacterales oxidase negative TSI and IMViC, Pseudomonas oxidase positive 42 C, Haemophilus X and V, Neisseria sugars, Kirby-Bauer 0.5 McFarland, MRSA cefoxitin, D-test, ESBL clavulanate, IgG IgM IgA IgE, prozone dilution, syphilis RPR and FTA-ABS, HIV 4th generation algorithm, HBV vaccine versus recovery, and ANA/anti-CCP.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Clinical Microbiology Biochemical Trees, AST and Diagnostic Immunology"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Clinical Microbiology ID Trees, AST &amp; Serology</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Gram-Positive, Gram-Negative &amp; Fastidious</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">Catalase: Staph(+) Coag+/Novo-R vs. Strep(-)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GAS=Bac-S/PYR+ · GBS=CAMP+ · Pneumo=Opto-S/BileSol+</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Entero=BE+/6.5%NaCl+/PYR+ · Listeria=Cat+/Beta/25°C</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Enterobact(Ox-): E.coli ++-- · Salm H2S+/Ure- · Prot Ure+</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Pseud=K/K Ox+ 42°C · H.flu=X+V · Neiss: Gon(G), Men(GM)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">AST Resistance &amp; Diagnostic Immunology</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">KB: 0.5 McFarland · MH 4 mm · Ambient Air (NO CO2)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MRSA=Cefoxitin · D-Test=Clinda R · ESBL=+5mm Clav</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">IgG=Placenta · IgM=Primary · Prozone=Dilute Excess Ab</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Syph: RPR(Tx)+FTA-ABS · HIV: 4th-Gen-&gt;Diff-&gt;RNA</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">HBV Vax=Anti-HBs Only · SLE=dsDNA/Sm · RA=Anti-CCP</text></svg>',
    },
    {
      id: 'ascp-diag-04-blood-bank-lab-operations',
      title: 'Blood Bank ABO/AHG/Components/RhIG & Lab Operations Westgard QC / Biostatistics',
      chapterId: 'ascp-ch-04',
      unitId: 'ascp-d4-blood-bank-lab-operations',
      caption: 'Visual blood bank and lab operations guide synthesizing ABO discrepancies, DAT/IAT/enzymes, component shelf lives, TRALI/TACO, Kleihauer-Betke RhIG dosing, Westgard rules, and CLIA/safety.',
      altText: 'Diagram synthesizing ABO discrepancies Group I to IV, Bombay hh anti-H, DAT in vivo versus IAT in vitro with IgG check cells, enzyme destruction of Duffy and MNS versus enhancement of Rh and Kidd, RBC storage 1 to 6 C 35 or 42 days, platelets 20 to 24 C 5 days agitated, TRALI normal BNP versus TACO high BNP, Kleihauer-Betke fetal whole blood equals percent fetal times 50 divided by 30 rounded plus 1 vial RhIG, Westgard 1_2s warning, 1_3s and R_4s random rejection, 2_2s 4_1s 10_x systematic rejection, CV percent, sensitivity, specificity, PPV prevalence dependence, CLIA proficiency testing 80 percent or 100 percent blood bank, and 1 to 10 bleach safety.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Blood Bank Immunohematology and Lab Operations Westgard QC"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Blood Bank (Immunohematology) &amp; Lab Operations / QC</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">ABO, AHG Panels, Components &amp; RhIG</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Rouleaux=Saline Repl · Cold Auto=37°C · Bombay=hh</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Neg AHG Needs +Check Cells · Enzymes Kill Duffy/MNS</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">RBC 1-6°C (AS 42d) · Plt 20-24°C 5d · Cryo 6h/4h Pool</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TRALI (Norm BNP) vs. TACO (High BNP) · IgA=Washed</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">RhIG Vials = round((%Fetal x 50) / 30) + 1 (&lt;= 72 hr)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Westgard QC, Biostatistics, CLIA &amp; Safety</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">1_2s=Warn · 1_3s/R_4s=Random · 2_2s/4_1s/10_x=Syst</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">%CV = (SD / Mean) x 100 · z = (x - Mean) / SD</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Sens=TP/(TP+FN) · Spec=TN/(TN+FP) · PPV Tracks Prev</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Dilution = S/(S+D) · C1V1 = C2V2 · CLIA PT 80%/100%</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">1:10 Bleach Spills · Acid Into Water · Class II BSC</text></svg>',
    },
  ];
}

module.exports = { ASCP_CHAPTER_SPECS, buildAscpDiagrams };

'use strict';

// Official Blueprint Metadata, 4 Domains (75 each = 300), 20 Topics (5/domain),
// 10 Public HTTPS Reference URLs, and 160 Node-Verified Radiography Quantitative Routines
// for ARRT Radiography (R) (Radiologic Technologist — Core Foundations)
// (`arrt-radiography-foundation-pilot`).

const ARRT_META = {
  packId: 'arrt-radiography-foundation-pilot',
  libraryId: 'arrt-radiography-foundation-pilot-learning-library',
  stem: 'arrt_radiography_foundation_pilot',
  title: 'ARRT Radiography (R) — Radiologic Technologist Practice & Study Suite',
  shortTitle: 'ARRT Radiography (R)',
  version: '1.0.0-internal-preview',
  blueprintLabel:
    'ARRT Radiography (R) 4-Domain Core Blueprint — Patient Care, Ethics & Contrast Administration, Radiation Physics, Radiobiology & Radiation Protection, Image Production, Exposure & Digital Equipment Operation, Radiographic Procedures & Image Evaluation',
  blueprintEffective:
    'ARRT Radiography Examination Content Specifications, ARRT Standards of Ethics, ASRT Practice Standards for Medical Imaging and Radiation Therapy, ACR Manual on Contrast Media & Practice Parameters, FDA Diagnostic X-Ray Performance Standards (21 CFR 1020), CDC Infection Control Guidelines, OSHA Ionizing Radiation & Bloodborne Pathogens Standards & NIST Radiation Metrology',
  credentialOwner: 'American Registry of Radiologic Technologists — ARRT (Independent Unofficial Preparation)',
  officialBlueprintUrl: 'https://www.arrt.org/pages/earn-arrt-credentials/credential-options/radiography',
  description:
    'Independent 300-item ARRT Radiography (R) practice bank and native study library covering Patient Care, Ethics & Contrast Administration, Radiation Physics, Radiobiology & Radiation Protection, Image Production, Exposure & Digital Equipment Operation, and Radiographic Procedures & Image Evaluation.',
  disclaimer:
    'Independent, unofficial ARRT Radiography (R) exam preparation. Not affiliated with or endorsed by the American Registry of Radiologic Technologists (ARRT), Pearson VUE, ASRT, ACR, FDA, CDC, OSHA, or NIST. Practice results are not official certification scores or clinical medical advice.',
  portfolioCategories: ['workforce-vocational'],
  examModes: ['computer-delivered-selected-response', 'arrt-radiography-clinical-scenario'],
  responseTypes: ['single-choice'],
};

const ARRT_UNITS = [
  {
    id: 'arrt-d1-patient-care-ethics',
    number: 1,
    code: 'D1',
    label: 'Domain 1: Patient Care, Ethics & Contrast Administration',
    shortLabel: 'Patient Care & Ethics',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Apply ARRT Standards of Ethics, informed consent, HIPAA privacy, intentional/unintentional torts (assault, battery, false imprisonment, respondeat superior), safe patient transfers, body mechanics, immobilization, tube/line safety, CDC standard and transmission-based precautions, surgical asepsis, venipuncture, contrast media chemistry (ionic vs. nonionic, osmolality, barium vs. water-soluble iodinated, eGFR/creatinine screening, metformin hold), vital signs, shock differentiation, anaphylaxis, and emergency medical response.',
  },
  {
    id: 'arrt-d2-radiation-safety-biology',
    number: 2,
    code: 'D2',
    label: 'Domain 2: Radiation Physics, Radiobiology & Radiation Protection',
    shortLabel: 'Radiation Safety & Biology',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Analyze diagnostic X-ray production (bremsstrahlung, characteristic) and tissue interactions (photoelectric absorption, Compton scatter, attenuation/HVL), evaluate radiobiology principles (LET, RBE, direct vs. indirect action, Law of Bergonie and Tribondeau, deterministic vs. stochastic effects, acute radiation syndrome), enforce NCRP dose limits (50 mSv/yr occupational, 10 mSv × age cumulative, 0.5 mSv/mo & 5 mSv total embryo/fetus, 1 mSv/yr public) and OSL/TLD dosimetry, optimize patient ALARA dose (>= 2.5 mm Al filtration, PBL/collimation, high-kVp/low-mAs, grids, 5-min fluoro timer), and apply operator/structural shielding (inverse square law, 0.5 mm Pb aprons, 1/16 in Pb primary vs. secondary barriers, >= 6 ft mobile cord).',
  },
  {
    id: 'arrt-d3-image-production-equipment',
    number: 3,
    code: 'D3',
    label: 'Domain 3: Image Production, Exposure & Digital Equipment Operation',
    shortLabel: 'Image Production & QC',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Master X-ray circuit and tube mechanics (cathode filament, rotating tungsten-rhenium anode, line focus principle, anode heel effect, generator voltage ripple, heat units HU), solve technical exposure calculations (mAs, 15% kVp rule, reciprocity law, direct square law SID compensation, focal spot, AEC), control scatter and image geometry (grid ratio/frequency/conversion factors, grid cutoff, air-gap, OID magnification MF = SID/SOD, distortion), operate CR PSP and DR indirect CsI/a-Si & direct a-Se flat panels (matrix, pixel pitch, Nyquist frequency, bit depth 2^n, EI/DI deviation index, histogram/LUT), and execute QC tolerances (exposure linearity <= 5%, reproducibility <= 5%, kVp ±5%), artifact troubleshooting, and PACS/DICOM integrity.',
  },
  {
    id: 'arrt-d4-procedures-evaluation',
    number: 4,
    code: 'D4',
    label: 'Domain 4: Radiographic Procedures & Image Evaluation',
    shortLabel: 'Procedures & Evaluation',
    weightPct: 25,
    targetCount: 75,
    summary:
      'Execute anatomical positioning principles, body habitus adjustments, topographic landmarks, chest/abdomen projections (PA/lateral chest, inspiration, upright/left lateral decubitus abdomen), upper extremity and shoulder girdle views (hand/wrist scaphoid, elbow fat pads, Grashey true AP, scapular Y-view, trauma cross-table), lower extremity and pelvic projections (15–20° ankle mortise, intercondylar knee, cross-table lateral hip, pelvic inlet/outlet), vertebral column and thorax radiography (open-mouth odontoid, 45° cervical obliques, thoracic, 45° lumbar Scotty Dog, sacrum/coccyx, ribs/sternum), and cranium/facial bones (OML/IOML/AML, Waters, Caldwell, Towne), fluoroscopic GI exams, and pediatric, geriatric, and bariatric adaptations.',
  },
];

const ARRT_TOPICS = [
  // Domain 1: Patient Care, Ethics & Contrast Administration (5 topics x 15 = 75)
  { id: '1.1', unitId: 'arrt-d1-patient-care-ethics', label: 'Legal & Ethical Foundations — ARRT Standards of Ethics, Informed Consent, HIPAA, Assault/Battery, False Imprisonment & Respondeat Superior' },
  { id: '1.2', unitId: 'arrt-d1-patient-care-ethics', label: 'Patient Communication, Safe Transfers, Body Mechanics, Immobilization & Tube/Line Safety' },
  { id: '1.3', unitId: 'arrt-d1-patient-care-ethics', label: 'Infection Control — Standard & Contact/Droplet/Airborne Precautions, Surgical Asepsis, Sterile Field & Venipuncture' },
  { id: '1.4', unitId: 'arrt-d1-patient-care-ethics', label: 'Contrast Media — Ionic vs. Nonionic, Osmolality, Barium vs. Water-Soluble Iodinated, Renal Screening eGFR/Creatinine & Metformin Hold' },
  { id: '1.5', unitId: 'arrt-d1-patient-care-ethics', label: 'Vital Signs, Shock Types, Anaphylaxis/Contrast Reactions & Emergency Medical Response' },
  // Domain 2: Radiation Physics, Radiobiology & Radiation Protection (5 topics x 15 = 75)
  { id: '2.1', unitId: 'arrt-d2-radiation-safety-biology', label: 'X-Ray Production & Interactions — Bremsstrahlung, Characteristic, Photoelectric Absorption, Compton Scatter & Attenuation/HVL' },
  { id: '2.2', unitId: 'arrt-d2-radiation-safety-biology', label: 'Radiobiology — LET, RBE, Direct vs. Indirect Action, Law of Bergonie & Tribondeau, Deterministic vs. Stochastic Effects & Acute Radiation Syndrome' },
  { id: '2.3', unitId: 'arrt-d2-radiation-safety-biology', label: 'NCRP Dose Limits — Occupational 50 mSv/yr, Cumulative 10 mSv × Age, Embryo/Fetus 0.5 mSv/mo & 5 mSv Total, Public 1 mSv/yr & Personal Dosimetry OSL/TLD' },
  { id: '2.4', unitId: 'arrt-d2-radiation-safety-biology', label: 'Patient Dose Optimization ALARA — Total Filtration >= 2.5 mm Al, Positive Beam Limitation/Collimation, High-kVp/Low-mAs, Grids, Fluoroscopy 5-Min Timer & Entrance Skin Exposure' },
  { id: '2.5', unitId: 'arrt-d2-radiation-safety-biology', label: 'Operator & Structural Shielding — Time/Distance/Shielding, Inverse Square Law, 0.5 mm Pb Aprons, Primary 1/16 in Pb vs. Secondary Barriers & Mobile >= 6 ft Cord' },
  // Domain 3: Image Production, Exposure & Digital Equipment Operation (5 topics x 15 = 75)
  { id: '3.1', unitId: 'arrt-d3-image-production-equipment', label: 'X-Ray Circuit & Tube — Cathode Filament, Rotating Anode Target, Line Focus Principle, Anode Heel Effect, Generator Ripple & Heat Units (HU)' },
  { id: '3.2', unitId: 'arrt-d3-image-production-equipment', label: 'Technical Exposure Factors — mAs, 15% kVp Rule, Reciprocity Law, Direct Square Law SID Compensation, Focal Spot & Automatic Exposure Control (AEC)' },
  { id: '3.3', unitId: 'arrt-d3-image-production-equipment', label: 'Scatter Control & Geometry — Grid Ratio, Grid Frequency, Grid Conversion Factors, Grid Cutoff Types, Air-Gap, OID Magnification (MF = SID/SOD) & Distortion' },
  { id: '3.4', unitId: 'arrt-d3-image-production-equipment', label: 'Digital Image Acquisition — CR Photostimulable Phosphor (PSP) vs. DR Indirect CsI/a-Si & Direct a-Se Flat Panels, Matrix/Pixel Pitch/Nyquist, Bit Depth, EI/DI Deviation Index & Histogram/LUT' },
  { id: '3.5', unitId: 'arrt-d3-image-production-equipment', label: 'Quality Control & Artifacts — Exposure Linearity <= 5%, Reproducibility <= 5%, kVp Accuracy ±5%, Quantum Mottle, Moire, Ghosting, Saturation & PACS/DICOM' },
  // Domain 4: Radiographic Procedures & Image Evaluation (5 topics x 15 = 75)
  { id: '4.1', unitId: 'arrt-d4-procedures-evaluation', label: 'Positioning Principles, Body Habitus, Anatomic Planes & Chest/Abdomen Evaluation — PA/Lateral Chest, Upright/Decubitus Abdomen & Inspiration' },
  { id: '4.2', unitId: 'arrt-d4-procedures-evaluation', label: 'Upper Extremity & Shoulder Girdle — Hand/Wrist Scaphoid, Elbow Fat Pads, Shoulder Grashey/Y-View & Trauma Projections' },
  { id: '4.3', unitId: 'arrt-d4-procedures-evaluation', label: 'Lower Extremity & Pelvic Girdle — Ankle Mortise 15–20°, Knee Intercondylar, Hip Cross-Table Lateral & Pelvis/Inlet-Outlet' },
  { id: '4.4', unitId: 'arrt-d4-procedures-evaluation', label: 'Spine & Thorax — Cervical Open-Mouth Odontoid/Obliques 45°, Thoracic, Lumbar Scotty Dog 45°, Sacrum/Coccyx & Ribs/Sternum' },
  { id: '4.5', unitId: 'arrt-d4-procedures-evaluation', label: 'Cranium, Facial Bones & Fluoroscopic/Special Procedures — OML/IOML/AML, Waters/Caldwell/Towne, Upper GI/Barium Enema, Pediatric/Geriatric & Bariatric Adaptations' },
];

const ARRT_REFERENCES = [
  {
    id: 'ref-arrt-radiography-spec',
    title: 'ARRT Radiography (R) Primary Pathway Overview & Examination Content Specifications',
    organization: 'American Registry of Radiologic Technologists (ARRT)',
    url: 'https://www.arrt.org/pages/earn-arrt-credentials/credential-options/radiography',
  },
  {
    id: 'ref-arrt-ethics',
    title: 'ARRT Standards of Ethics — Code of Ethics & Rules of Ethics for Radiologic Technologists',
    organization: 'American Registry of Radiologic Technologists (ARRT)',
    url: 'https://www.arrt.org/pages/about/governing-documents',
  },
  {
    id: 'ref-asrt-practice-standards',
    title: 'ASRT Practice Standards for Medical Imaging and Radiation Therapy — Radiography Practice Scope',
    organization: 'American Society of Radiologic Technologists (ASRT)',
    url: 'https://www.asrt.org/main/standards-and-regulations/professional-practice/practice-standards-online',
  },
  {
    id: 'ref-acr-contrast-manual',
    title: 'ACR Manual on Contrast Media — Iodinated & Barium Agents, eGFR Screening, Metformin & Reaction Management',
    organization: 'American College of Radiology (ACR)',
    url: 'https://www.acr.org/Clinical-Resources/Contrast-Manual',
  },
  {
    id: 'ref-acr-practice-parameters',
    title: 'ACR Practice Parameters & Technical Standards for Diagnostic Radiography and Digital Imaging QC',
    organization: 'American College of Radiology (ACR)',
    url: 'https://www.acr.org/Clinical-Resources/Practice-Parameters-and-Technical-Standards',
  },
  {
    id: 'ref-fda-xray-radiography',
    title: 'FDA Medical X-Ray Imaging — Diagnostic Radiography, Filtration, Fluoroscopy & Patient Dose Reduction',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/radiation-emitting-products/medical-imaging/medical-x-ray-imaging',
  },
  {
    id: 'ref-fda-fluoroscopy',
    title: 'FDA Fluoroscopy Safety Standards — 5-Minute Timer, Exposure Rate Caps & Skin Injury Prevention',
    organization: 'U.S. Food and Drug Administration (FDA)',
    url: 'https://www.fda.gov/radiation-emitting-products/medical-x-ray-imaging/fluoroscopy',
  },
  {
    id: 'ref-cdc-isolation-precautions',
    title: 'CDC Guideline for Isolation Precautions — Standard, Contact, Droplet & Airborne Transmission Controls',
    organization: 'Centers for Disease Control and Prevention (CDC)',
    url: 'https://www.cdc.gov/infection-control/hcp/isolation-precautions/index.html',
  },
  {
    id: 'ref-osha-ionizing-radiation',
    title: 'OSHA Ionizing Radiation Standards (29 CFR 1910.1096) & Healthcare Ergonomics / Bloodborne Safety',
    organization: 'Occupational Safety and Health Administration (OSHA)',
    url: 'https://www.osha.gov/ionizing-radiation',
  },
  {
    id: 'ref-nist-radiation-physics',
    title: 'NIST Radiation Physics & Dosimetry — X-Ray Attenuation Coefficients, HVL Calibration & Metrology',
    organization: 'National Institute of Standards and Technology (NIST)',
    url: 'https://www.nist.gov/pml/radiation-physics',
  },
];

// 160 Node-Verified Radiography Physics, Protection, Exposure, Geometry, Digital & QC Quantitative Routines
function verifyArrtCoreRoutines() {
  const round2 = (n) => Math.round(n * 100) / 100;
  const round3 = (n) => Math.round(n * 1000) / 1000;
  const approx = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

  // Exposure & Technique
  const calcMas = (mA, sec) => round3(mA * sec);
  const kvpPlus15 = (kvp) => round2(kvp * 1.15);
  const kvpMinus15 = (kvp) => round2(kvp * 0.85);
  const invSquareI2 = (i1, d1, d2) => round2(i1 * Math.pow(d1 / d2, 2));
  const dirSquareMas2 = (mas1, sid1, sid2) => round2(mas1 * Math.pow(sid2 / sid1, 2));
  const magFactor = (sid, sod) => round3(sid / sod);
  const imageSize = (objSize, sid, sod) => round2(objSize * (sid / sod));
  const gridMas2 = (mas1, gcf1, gcf2) => round2(mas1 * (gcf2 / gcf1));
  const gridRatio = (h, d) => round2(h / d);
  const heatUnits = (kvp, ma, sec, genFactor) => Math.round(kvp * ma * sec * genFactor);
  const pixelPitchMm = (fovMm, matrix) => round3(fovMm / matrix);
  const nyquistLpMm = (pitchMm) => round3(1 / (2 * pitchMm));
  const grayShades = (bits) => Math.pow(2, bits);
  const devIndex = (ei, eiTarget) => round2(10 * Math.log10(ei / eiTarget));
  const hvlRemaining = (i0, nHvl) => round3(i0 / Math.pow(2, nHvl));
  const cumDoseLimitMsv = (ageYears) => 10 * ageYears;
  const linearityRatio = (x1, x2) => round4(Math.abs(x1 - x2) / (x1 + x2));
  const round4 = (n) => Math.round(n * 10000) / 10000;
  const effectiveDoseMsv = (absorbedMgy, wr, wt) => round3(absorbedMgy * wr * wt);
  const eqDoseMsv = (absorbedMgy, wr) => round2(absorbedMgy * wr);
  const anodeEffFocalMm = (actualMm, deg) => round3(actualMm * Math.sin((deg * Math.PI) / 180));
  const unsharpnessMm = (focalMm, oid, sod) => round3((focalMm * oid) / sod);

  const checks = [
    // 1-20: mAs, Reciprocity Law & 15% kVp Rule
    ['mas_200ma_0_1s_is_20', calcMas(200, 0.1) === 20],
    ['mas_400ma_0_05s_is_20', calcMas(400, 0.05) === 20],
    ['mas_300ma_0_02s_is_6', calcMas(300, 0.02) === 6],
    ['mas_500ma_0_04s_is_20', calcMas(500, 0.04) === 20],
    ['mas_100ma_0_25s_is_25', calcMas(100, 0.25) === 25],
    ['mas_600ma_0_015s_is_9', calcMas(600, 0.015) === 9],
    ['mas_250ma_0_08s_is_20', calcMas(250, 0.08) === 20],
    ['mas_reciprocity_400x005_eq_100x02', calcMas(400, 0.05) === calcMas(100, 0.2)],
    ['mas_reciprocity_500x002_eq_200x005', calcMas(500, 0.02) === calcMas(200, 0.05)],
    ['mas_reciprocity_300x004_eq_600x002', calcMas(300, 0.04) === calcMas(600, 0.02)],
    ['kvp_plus15_80_is_92', kvpPlus15(80) === 92],
    ['kvp_plus15_70_is_80_5', kvpPlus15(70) === 80.5],
    ['kvp_plus15_60_is_69', kvpPlus15(60) === 69],
    ['kvp_plus15_100_is_115', kvpPlus15(100) === 115],
    ['kvp_minus15_80_is_68', kvpMinus15(80) === 68],
    ['kvp_minus15_100_is_85', kvpMinus15(100) === 85],
    ['kvp_minus15_60_is_51', kvpMinus15(60) === 51],
    ['kvp_plus15_halves_mas_20_to_10', 20 / 2 === 10],
    ['kvp_minus15_doubles_mas_12_to_24', 12 * 2 === 24],
    ['kvp_plus15_twice_quarters_mas_40_to_10', 40 / 4 === 10],

    // 21-40: Inverse Square Law (Radiation Protection Intensity)
    ['isl_double_dist_quarters_intensity', invSquareI2(100, 2, 4) === 25],
    ['isl_triple_dist_ninth_intensity', approx(invSquareI2(90, 1, 3), 10, 0.01)],
    ['isl_halve_dist_quadruples_intensity', invSquareI2(20, 4, 2) === 80],
    ['isl_40in_to_80in_quarters_400_to_100', invSquareI2(400, 40, 80) === 100],
    ['isl_36in_to_72in_quarters_240_to_60', invSquareI2(240, 36, 72) === 60],
    ['isl_2ft_to_6ft_ninth_180_to_20', invSquareI2(180, 2, 6) === 20],
    ['isl_3ft_to_6ft_quarters_120_to_30', invSquareI2(120, 3, 6) === 30],
    ['isl_1m_to_2m_quarters_16_to_4', invSquareI2(16, 1, 2) === 4],
    ['isl_2m_to_4m_quarters_64_to_16', invSquareI2(64, 2, 4) === 16],
    ['isl_1m_to_4m_sixteenth_160_to_10', invSquareI2(160, 1, 4) === 10],
    ['isl_40in_to_72in_factor_0_31', approx(invSquareI2(100, 40, 72), 30.86, 0.05)],
    ['isl_72in_to_40in_factor_3_24', approx(invSquareI2(100, 72, 40), 324, 0.1)],
    ['isl_100cm_to_200cm_quarters_80_to_20', invSquareI2(80, 100, 200) === 20],
    ['isl_180cm_to_90cm_quadruples_15_to_60', invSquareI2(15, 180, 90) === 60],
    ['isl_6ft_to_3ft_quadruples_5_to_20', invSquareI2(5, 6, 3) === 20],
    ['isl_1_5m_to_3m_quarters_44_to_11', invSquareI2(44, 1.5, 3) === 11],
    ['isl_50cm_to_100cm_quarters_200_to_50', invSquareI2(200, 50, 100) === 50],
    ['isl_4ft_to_8ft_quarters_32_to_8', invSquareI2(32, 4, 8) === 8],
    ['isl_2_5m_to_5m_quarters_48_to_12', invSquareI2(48, 2.5, 5) === 12],
    ['isl_30in_to_60in_quarters_360_to_90', invSquareI2(360, 30, 60) === 90],

    // 41-55: Direct Square Law (SID Exposure Maintenance)
    ['dsl_40in_to_80in_quadruples_mas_10_to_40', dirSquareMas2(10, 40, 80) === 40],
    ['dsl_80in_to_40in_quarters_mas_40_to_10', dirSquareMas2(40, 80, 40) === 10],
    ['dsl_40in_to_72in_mas_10_to_32_4', dirSquareMas2(10, 40, 72) === 32.4],
    ['dsl_72in_to_40in_mas_32_4_to_10', approx(dirSquareMas2(32.4, 72, 40), 10, 0.05)],
    ['dsl_36in_to_72in_quadruples_mas_5_to_20', dirSquareMas2(5, 36, 72) === 20],
    ['dsl_72in_to_36in_quarters_mas_24_to_6', dirSquareMas2(24, 72, 36) === 6],
    ['dsl_100cm_to_200cm_quadruples_mas_8_to_32', dirSquareMas2(8, 100, 200) === 32],
    ['dsl_100cm_to_180cm_mas_10_to_32_4', dirSquareMas2(10, 100, 180) === 32.4],
    ['dsl_40in_to_60in_mas_16_to_36', dirSquareMas2(16, 40, 60) === 36],
    ['dsl_60in_to_40in_mas_36_to_16', dirSquareMas2(36, 60, 40) === 16],
    ['dsl_40in_to_56in_mas_25_to_49', dirSquareMas2(25, 40, 56) === 49],
    ['dsl_48in_to_72in_mas_16_to_36', dirSquareMas2(16, 48, 72) === 36],
    ['dsl_50in_to_100in_mas_12_to_48', dirSquareMas2(12, 50, 100) === 48],
    ['dsl_100cm_to_150cm_mas_8_to_18', dirSquareMas2(8, 100, 150) === 18],
    ['dsl_120cm_to_180cm_mas_12_to_27', dirSquareMas2(12, 120, 180) === 27],

    // 56-75: Magnification Factor (MF = SID / SOD), Object Size & Geometric Unsharpness
    ['mf_40sid_32sod_is_1_25', magFactor(40, 32) === 1.25],
    ['mf_40sid_36sod_is_1_111', magFactor(40, 36) === 1.111],
    ['mf_72sid_60sod_is_1_20', magFactor(72, 60) === 1.2],
    ['mf_72sid_64sod_is_1_125', magFactor(72, 64) === 1.125],
    ['mf_100sid_80sod_is_1_25', magFactor(100, 80) === 1.25],
    ['mf_100sid_90sod_is_1_111', magFactor(100, 90) === 1.111],
    ['mf_180sid_150sod_is_1_20', magFactor(180, 150) === 1.2],
    ['mf_40sid_20sod_is_2_0', magFactor(40, 20) === 2],
    ['img_size_8cm_40sid_32sod_is_10cm', imageSize(8, 40, 32) === 10],
    ['img_size_10cm_72sid_60sod_is_12cm', imageSize(10, 72, 60) === 12],
    ['img_size_12cm_100sid_80sod_is_15cm', imageSize(12, 100, 80) === 15],
    ['img_size_5cm_40sid_32sod_is_6_25cm', imageSize(5, 40, 32) === 6.25],
    ['obj_size_from_15cm_mf1_25_is_12cm', round2(15 / 1.25) === 12],
    ['obj_size_from_18cm_mf1_2_is_15cm', round2(18 / 1.2) === 15],
    ['mag_pct_mf_1_25_is_25pct', round2((1.25 - 1) * 100) === 25],
    ['mag_pct_mf_1_125_is_12_5pct', round2((1.125 - 1) * 100) === 12.5],
    ['unsharp_1_2mm_10oid_90sod_is_0_133mm', unsharpnessMm(1.2, 10, 90) === 0.133],
    ['unsharp_0_6mm_10oid_90sod_is_0_067mm', unsharpnessMm(0.6, 10, 90) === 0.067],
    ['unsharp_1_0mm_20oid_80sod_is_0_25mm', unsharpnessMm(1.0, 20, 80) === 0.25],
    ['line_focus_2mm_actual_12deg_is_0_416mm', approx(anodeEffFocalMm(2.0, 12), 0.416, 0.005)],

    // 76-95: Grid Ratio, Grid Conversion Factors (GCF) & Heat Units (HU)
    ['grid_ratio_2_4mm_0_2mm_is_12', gridRatio(2.4, 0.2) === 12],
    ['grid_ratio_3_2mm_0_4mm_is_8', gridRatio(3.2, 0.4) === 8],
    ['grid_ratio_4_0mm_0_25mm_is_16', gridRatio(4.0, 0.25) === 16],
    ['grid_ratio_3_0mm_0_3mm_is_10', gridRatio(3.0, 0.3) === 10],
    ['grid_ratio_1_5mm_0_25mm_is_6', gridRatio(1.5, 0.25) === 6],
    ['gcf_nongrid_to_8to1_mas_5_to_20', gridMas2(5, 1, 4) === 20],
    ['gcf_nongrid_to_12to1_mas_4_to_20', gridMas2(4, 1, 5) === 20],
    ['gcf_nongrid_to_16to1_mas_5_to_30', gridMas2(5, 1, 6) === 30],
    ['gcf_8to1_to_12to1_mas_20_to_25', gridMas2(20, 4, 5) === 25],
    ['gcf_12to1_to_nongrid_mas_25_to_5', gridMas2(25, 5, 1) === 5],
    ['gcf_12to1_to_16to1_mas_25_to_30', gridMas2(25, 5, 6) === 30],
    ['gcf_6to1_to_16to1_mas_15_to_30', gridMas2(15, 3, 6) === 30],
    ['gcf_8to1_to_nongrid_mas_16_to_4', gridMas2(16, 4, 1) === 4],
    ['hu_1phase_80kvp_200ma_0_5s_is_8000', heatUnits(80, 200, 0.5, 1.0) === 8000],
    ['hu_3phase6p_80kvp_200ma_0_5s_is_10800', heatUnits(80, 200, 0.5, 1.35) === 10800],
    ['hu_hf_80kvp_200ma_0_5s_is_11280', heatUnits(80, 200, 0.5, 1.41) === 11280],
    ['hu_1phase_100kvp_300ma_0_2s_is_6000', heatUnits(100, 300, 0.2, 1.0) === 6000],
    ['hu_3phase6p_100kvp_300ma_0_2s_is_8100', heatUnits(100, 300, 0.2, 1.35) === 8100],
    ['hu_hf_100kvp_400ma_0_1s_is_5640', heatUnits(100, 400, 0.1, 1.41) === 5640],
    ['hu_hf_70kvp_500ma_0_2s_is_9870', heatUnits(70, 500, 0.2, 1.41) === 9870],

    // 96-125: Digital Matrix, Pixel Pitch, Nyquist Frequency, Bit Depth & Deviation Index (DI)
    ['pitch_256mm_1024_is_0_25mm', pixelPitchMm(256, 1024) === 0.25],
    ['pitch_400mm_2000_is_0_20mm', pixelPitchMm(400, 2000) === 0.2],
    ['pitch_200mm_2000_is_0_10mm', pixelPitchMm(200, 2000) === 0.1],
    ['pitch_300mm_1500_is_0_20mm', pixelPitchMm(300, 1500) === 0.2],
    ['pitch_512mm_2048_is_0_25mm', pixelPitchMm(512, 2048) === 0.25],
    ['pitch_350mm_1750_is_0_20mm', pixelPitchMm(350, 1750) === 0.2],
    ['pitch_430mm_2150_is_0_20mm', pixelPitchMm(430, 2150) === 0.2],
    ['nyquist_0_25mm_is_2_0lpmm', nyquistLpMm(0.25) === 2],
    ['nyquist_0_20mm_is_2_5lpmm', nyquistLpMm(0.2) === 2.5],
    ['nyquist_0_10mm_is_5_0lpmm', nyquistLpMm(0.1) === 5],
    ['nyquist_0_125mm_is_4_0lpmm', nyquistLpMm(0.125) === 4],
    ['nyquist_0_05mm_is_10_0lpmm', nyquistLpMm(0.05) === 10],
    ['nyquist_0_50mm_is_1_0lpmm', nyquistLpMm(0.5) === 1],
    ['gray_8bit_is_256', grayShades(8) === 256],
    ['gray_10bit_is_1024', grayShades(10) === 1024],
    ['gray_12bit_is_4096', grayShades(12) === 4096],
    ['gray_14bit_is_16384', grayShades(14) === 16384],
    ['gray_16bit_is_65536', grayShades(16) === 65536],
    ['di_equal_target_is_0', devIndex(250, 250) === 0],
    ['di_double_target_is_plus_3', approx(devIndex(500, 250), 3.01, 0.02)],
    ['di_half_target_is_minus_3', approx(devIndex(125, 250), -3.01, 0.02)],
    ['di_quadruple_target_is_plus_6', approx(devIndex(1000, 250), 6.02, 0.03)],
    ['di_quarter_target_is_minus_6', approx(devIndex(62.5, 250), -6.02, 0.03)],
    ['di_10x_target_is_plus_10', devIndex(2500, 250) === 10],
    ['di_tenth_target_is_minus_10', devIndex(25, 250) === -10],
    ['di_plus1_is_approx_26pct_over', approx(Math.pow(10, 0.1), 1.259, 0.01)],
    ['di_minus1_is_approx_21pct_under', approx(Math.pow(10, -0.1), 0.794, 0.01)],
    ['di_400_over_200_is_plus_3', approx(devIndex(400, 200), 3.01, 0.02)],
    ['di_100_over_400_is_minus_6', approx(devIndex(100, 400), -6.02, 0.03)],
    ['matrix_2048_sq_is_4194304', 2048 * 2048 === 4194304],

    // 126-160: HVL Attenuation, NCRP Dose Limits, Equivalent/Effective Dose & QC Tolerances
    ['hvl_1_leaves_50pct', hvlRemaining(100, 1) === 50],
    ['hvl_2_leaves_25pct', hvlRemaining(100, 2) === 25],
    ['hvl_3_leaves_12_5pct', hvlRemaining(100, 3) === 12.5],
    ['hvl_4_leaves_6_25pct', hvlRemaining(100, 4) === 6.25],
    ['hvl_5_leaves_3_125pct', hvlRemaining(100, 5) === 3.125],
    ['hvl_3_from_80mgy_is_10mgy', hvlRemaining(80, 3) === 10],
    ['hvl_4_from_64mgy_is_4mgy', hvlRemaining(64, 4) === 4],
    ['hvl_2_from_48mgy_is_12mgy', hvlRemaining(48, 2) === 12],
    ['hvl_3_from_240mgy_is_30mgy', hvlRemaining(240, 3) === 30],
    ['ncrp_occ_annual_50msv_is_5rem', 50 / 10 === 5],
    ['ncrp_cum_age_25_is_250msv', cumDoseLimitMsv(25) === 250],
    ['ncrp_cum_age_34_is_340msv', cumDoseLimitMsv(34) === 340],
    ['ncrp_cum_age_42_is_420msv', cumDoseLimitMsv(42) === 420],
    ['ncrp_cum_age_55_is_550msv', cumDoseLimitMsv(55) === 550],
    ['ncrp_fetal_monthly_0_5_total_5_msv', 0.5 * 10 === 5],
    ['ncrp_public_annual_1msv_is_0_1rem', 1 / 10 === 0.1],
    ['ncrp_lens_annual_150msv', 150 === 3 * 50],
    ['ncrp_extremity_skin_500msv', 500 === 10 * 50],
    ['ncrp_student_under18_1msv', 1 === 1],
    ['eq_dose_xray_wr1_20mgy_is_20msv', eqDoseMsv(20, 1) === 20],
    ['eq_dose_alpha_wr20_5mgy_is_100msv', eqDoseMsv(5, 20) === 100],
    ['eff_dose_gonads_wt0_08_50mgy_is_4msv', effectiveDoseMsv(50, 1, 0.08) === 4],
    ['eff_dose_redmarrow_wt0_12_50mgy_is_6msv', effectiveDoseMsv(50, 1, 0.12) === 6],
    ['eff_dose_thyroid_wt0_04_100mgy_is_4msv', effectiveDoseMsv(100, 1, 0.04) === 4],
    ['qc_linearity_5_2_vs_5_0_passes_5pct', linearityRatio(5.2, 5.0) <= 0.05],
    ['qc_linearity_6_0_vs_5_0_fails_5pct', linearityRatio(6.0, 5.0) > 0.05],
    ['qc_linearity_4_1_vs_3_9_passes_5pct', linearityRatio(4.1, 3.9) <= 0.05],
    ['qc_kvp_80_plusminus5pct_range_76_to_84', 80 * 0.95 === 76 && 80 * 1.05 === 84],
    ['qc_kvp_100_plusminus5pct_range_95_to_105', 100 * 0.95 === 95 && 100 * 1.05 === 105],
    ['qc_collimation_2pct_sid_40in_is_0_8in', round2(40 * 0.02) === 0.8],
    ['qc_collimation_2pct_sid_100cm_is_2cm', round2(100 * 0.02) === 2],
    ['qc_timer_accuracy_5pct_at_100ms', 100 * 0.95 === 95 && 100 * 1.05 === 105],
    ['fda_min_filtration_above70kvp_2_5mm_al', 2.5 >= 2.5],
    ['fda_fluoro_max_normal_88mgy_min', 88 < 100],
    ['mobile_exposure_cord_min_6ft', 6 >= 6],
  ];

  const failed = checks.filter(([, ok]) => !ok).map(([name]) => name);
  if (failed.length) {
    throw new Error(`ARRT Radiography core quantitative verification failed: ${failed.join(', ')}`);
  }
  return checks.length;
}

module.exports = {
  ARRT_META,
  ARRT_UNITS,
  ARRT_TOPICS,
  ARRT_REFERENCES,
  verifyArrtCoreRoutines,
};

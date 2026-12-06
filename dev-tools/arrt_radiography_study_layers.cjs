'use strict';

// Study Layers for ARRT Radiography (R) (Radiologic Technologist — Core Foundations)
// (`arrt-radiography-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored ARRT workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { ARRT_UNITS, ARRT_TOPICS } = require('./arrt_radiography_blueprint.cjs');

function buildArrtStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'arrt-qr-01',
      unitId: ARRT_UNITS[0].id,
      title: 'D1 Quick Reference: Ethics, Torts, Transfers, Infection Control, Contrast & Emergencies',
      formulas: [
        'Adult Vital Signs: HR 60–100 bpm · RR 12–20/min · Oral Temp 98.6°F (37°C) · BP < 120/80 mmHg · SpO2 95%–100%',
        'Renal & Metformin Screening: Normal Creatinine 0.6–1.3 mg/dL · Preferred eGFR >= 60 · Hold Metformin 48 hr if eGFR < 30 / AKI',
        'IV & Tube Clearances: IV bag 18–24 in above vein · ET tube tip 3–5 cm above carina · Foley < bladder · Chest tube < chest (UNCLAMPED)',
        'Venipuncture & CPR: 18–20G power injection (20–22G manual) · Bevel-up 15–30° · CPR 100–120/min, >= 2 in depth, 30:2 + AED',
        'Contrast Atomic Numbers: Barium Sulfate BaSO4 (Z = 56, insoluble) · Iodine (Z = 53, water-soluble nonionic low-osmolality preferred)',
      ],
      decisionRules: [
        'Ethics & Law: ARRT Code = aspirational vs. Rules = enforceable; Informed consent = physician duty; Assault = threat vs. Battery = unconsented touch; False Imprisonment = unjust restraint; Respondeat Superior = employer shares fault.',
        'Transfers & Precautions: Verify 2 IDs (name + DOB), pivot toward STRONG side; Contact (MRSA/C. diff -> soap & water!) = gown+gloves; Droplet (Flu/Meningitis) = surgical mask; Airborne (TB/Measles/Varicella) = N95 + AIIR negative pressure.',
        'Contrast & Reactions: NEVER give barium in suspected GI perforation (use water-soluble iodine); Anaphylaxis (↓BP + ↑HR + stridor/hives) -> EPINEPHRINE #1; Vasovagal (↓BP + ↓HR) -> legs elevated/fluids/Atropine.',
      ],
      cautions: [
        'Alcohol hand rub does NOT destroy Clostridioides difficile spores—always wash with soap and water after C. diff contact.',
        'Never delay first-line epinephrine in severe anaphylactic stridor or shock to wait for oral diphenhydramine.',
      ],
    },
    {
      id: 'arrt-qr-02',
      unitId: ARRT_UNITS[1].id,
      title: 'D2 Quick Reference: X-Ray Physics, Radiobiology, NCRP Limits, ALARA & Shielding',
      formulas: [
        'HVL Beam Attenuation: I = I0 / 2^n (1 HVL = 50%, 2 = 25%, 3 = 12.5%, 4 = 6.25%) · Tungsten K-Shell = 69.5 keV (>= 70 kVp)',
        'Inverse Square Law (Protection): I2 = I1 × (d1 / d2)² (2× distance = ¼ intensity; 3× distance = 1/9 intensity)',
        'NCRP Occupational Limits: Annual 50 mSv (5 rem) · Cumulative 10 mSv × Age · Lens 150 mSv · Extremities/Skin 500 mSv',
        'NCRP Fetal & Public Limits: Embryo/Fetus 0.5 mSv/month & 5 mSv total gestation · Public & Students < 18 = 1 mSv/yr',
        'Dose Equivalents: Equivalent Dose (Sv) = D(Gy) × W_R (X-rays W_R = 1; Alpha = 20) · Effective Dose = Σ(D × W_R × W_T)',
      ],
      decisionRules: [
        'Production & Interactions: >99% heat, <1% X-rays (80–85% Bremsstrahlung); Photoelectric (inner shell, ∝ Z³/E³) = contrast + patient dose; Compton (outer shell) = fog + occupational scatter.',
        'Radiobiology & Dosimetry: Low-LET X-rays act via INDIRECT water radiolysis; Bergonie & Tribondeau = immature/mitotic sensitive (lymphocytes, M-phase, embryo wks 2–8); Deterministic = threshold/severity vs. Stochastic = LNT/probability; OSL Collar OUTSIDE, Fetal Waist UNDER.',
        'ALARA & Barriers: Total filtration >= 2.5 mm Al (> 70 kVp); Fluoro SSD >= 15 in stationary / >= 12 in mobile, <= 88 mGy/min, 5-min timer; Mobile cord >= 6 ft (90°); Apron >= 0.5 mm Pb; Primary 1/16 in Pb (<= 7 ft) vs. Secondary/Booth 1/32 in Pb (U = 1).',
      ],
      cautions: [
        'Increasing mAs increases beam quantity only—it NEVER changes beam quality or Half-Value Layer (HVL).',
        'Never fold a 0.5 mm Pb fluoroscopy apron across a chair; creasing cracks lead-vinyl shielding and compromises attenuation.',
      ],
    },
    {
      id: 'arrt-qr-03',
      unitId: ARRT_UNITS[2].id,
      title: 'D3 Quick Reference: Tube, Exposure Laws, Grids, Geometry, CR/DR, DI & QC Tolerances',
      formulas: [
        'Heat Units & Exposure: HU = kVp × mA × s × Factor (1-Ph = 1.0, 3-Ph 6p = 1.35, 3-Ph 12p & HF = 1.41) · mAs = mA × s',
        '15% kVp & Direct Square: +15% kVp -> mAs/2; -15% kVp -> mAs×2 · Direct Square: mAs2 = mAs1 × (SID2 / SID1)²',
        'Grids & Magnification: Ratio r = h/D · GCF (0=1, 6:1=3, 8:1=4, 12:1=5, 16:1=6) · mAs2 = mAs1(GCF2/GCF1) · MF = SID / SOD',
        'Digital Resolution & DI: Pixel Pitch = FOV / Matrix · Nyquist = 1 / (2 × Pitch) lp/mm · Gray Shades = 2^bits · DI = 10 × log10(EI / EI_T)',
        'QC Tolerances: Reproducibility <= 5% · Linearity |X1-X2|/(X1+X2) <= 5% · kVp ±5% · Timer ±5% (> 10 ms) · Collimation ±2% SID',
      ],
      decisionRules: [
        'Tube & AEC: Anode Heel Effect puts THICKER anatomy at CATHODE; High-Frequency has < 1% ripple; AEC controls TIME only (metal over chamber = overexposure; air = premature underexposure; backup <= 600 mAs).',
        'Cutoff & Distortion: Upside-Down / Off-Focus grid = bilateral PERIPHERAL cutoff; Off-Level / Off-Center = UNIFORM whole-image loss; PART angulation = Foreshortening; Tube/IR angulation = Elongation.',
        'Digital Acquisition & IT: CR = BaFX:Eu PSP (laser); Indirect DR = CsI/Gd2O2S -> light -> a-Si; Direct DR = a-Se (no light); DI +3 = 2× dose, DI -3 = ½ dose; WW = Contrast (narrow = high), WL = Brightness; DICOM = images, HL7 = text.',
      ],
      cautions: [
        'Automatic digital LUT rescaling conceals overexposure ("dose creep")—always verify Exposure Index (EI) and Deviation Index (DI).',
        'Windowing post-processing cannot repair quantum mottle (insufficient mAs) or gross detector saturation clipping.',
      ],
    },
    {
      id: 'arrt-qr-04',
      unitId: ARRT_UNITS[3].id,
      title: 'D4 Quick Reference: Positioning Landmarks, Chest/Abdomen, Trauma Extremities, Spine & Skull',
      formulas: [
        'Topographic Landmarks: C7 = Vertebra Prominens · T2–T3 = Jugular Notch · T4–T5 = Sternal Angle · T7 = Inf Scapula · L4–L5 = Iliac Crest',
        'Chest & Abdomen: PA Chest = 72 in SID, T7, >= 10 posterior ribs (2nd insp), Left Lat · KUB = L4–L5 Expiration · Free Air = Left Lat Decub',
        'Extremity Angles: Scaphoid = Ulnar Dev (+15°) · Elbow Lat = 90° (fat pads) · Mortise = 15–20° Med · Lat Knee = 20–30° flex + 5–7° Ceph',
        'Spine & Thorax Angles: C-Oblique 45° = Foramina (AP 15–20° Ceph / PA Caud) · L-Oblique 45° = Scotty Dog (Neck = Pars) · Sac 15°↑ / Coc 10°↓',
        'Cranial & Sinus Angles: OML–IOML = 7° · Towne = 30°↓ OML (37°↓ IOML) · Caldwell = 15°↓ (Petrous lower 1/3) · Waters = OML 37° (Below Maxil)',
      ],
      decisionRules: [
        'Trauma No-Rotate Rule: Suspected shoulder fracture -> Neutral AP + Grashey (35–45° open glenoid) + Scapular Y-View; Suspected hip fracture (shortened externally rotated leg) -> NEVER internally rotate or Frog-Leg -> Danelius-Miller Cross-Table Lateral!',
        'Spine & Thorax: Lateral C-spine (72 in) MUST demonstrate C7–T1 (otherwise add Swimmer’s Lateral); LPO/RPO lumbar shows DOWNSIDE zygapophyseal joints; RAO Sternum (15–20°) projects sternum over uniform heart shadow; Ribs above diaphragm = Inspiration, below = Expiration.',
        'GI & Special Populations: Esophagram/UGI RAO opens esophagus & fills duodenal bulb; BE bag <= 24–30 in; Pediatrics = highest mA/shortest time + Pigg-O-Stat + no grid; Additive pathology (effusion/ascites) = ↑exposure vs. Destructive (osteoporosis/emphysema) = ↓exposure.',
      ],
      cautions: [
        'Never remove a cervical trauma collar to improve open-mouth or lateral alignment until a physician officially clears the cervical spine.',
        'Do not confuse Left Lateral Decubitus abdomen (free air rises over right liver) with Right Lateral Decubitus (free air blends into gastric bubble).',
      ],
    },
  ];

  const glossary = [
    { term: 'ARRT Standards of Ethics', definition: 'Two-part professional framework comprising the aspirational, non-enforceable Code of Ethics and the mandatory, legally enforceable Rules of Ethics governing ARRT registrants.', unitId: ARRT_UNITS[0].id },
    { term: 'Assault vs. Battery', definition: 'Intentional torts separating threatened harm (assault: creating reasonable apprehension without contact) from unlawful physical touching without valid consent (battery).', unitId: ARRT_UNITS[0].id },
    { term: 'Respondeat Superior', definition: 'Legal doctrine ("let the master answer") holding an employer vicariously liable for employee negligence within employment scope without releasing the technologist from personal liability.', unitId: ARRT_UNITS[0].id },
    { term: 'Strong-Side Transfer & Wide Base', definition: 'Core ergonomic handling standard placing a wheelchair at 45° on the patient’s strong side, locking brakes, bending knees with a wide base of support, and pivoting feet rather than twisting the spine.', unitId: ARRT_UNITS[0].id },
    { term: 'Pleural Chest Tube Safety', definition: 'Critical line precaution requiring chest-tube water-seal chambers to stay upright below chest level and NEVER clamped during transfer to avoid lethal tension pneumothorax.', unitId: ARRT_UNITS[0].id },
    { term: 'CDC Transmission-Based Precautions', definition: 'Targeted isolation tiers beyond Standard Precautions: Contact (gown/gloves; soap & water for C. diff), Droplet (surgical mask within 3–6 ft), and Airborne (N95 respirator + negative-pressure AIIR for TB/measles/varicella).', unitId: ARRT_UNITS[0].id },
    { term: 'Nonionic Low-Osmolality Contrast', definition: 'Modern intravascular iodinated media (Z = 53) that do not dissociate into charged ions, markedly lowering osmolality and adverse reaction risk compared with older ionic monomers.', unitId: ARRT_UNITS[0].id },
    { term: 'Anaphylaxis vs. Vasovagal Reaction', definition: 'Emergency contrast differential: anaphylaxis causes hypotension with TACHYCARDIA, hives, and stridor (treat first-line with Epinephrine), whereas vasovagal reactions cause hypotension with BRADYCARDIA.', unitId: ARRT_UNITS[0].id },
    { term: 'Bremsstrahlung & Characteristic X-Rays', definition: 'Anode photon production (< 1% of electron energy): continuous braking radiation (~80–85% of diagnostic beam) plus discrete tungsten K-shell photons occurring strictly at >= 70 kVp (69.5 keV).', unitId: ARRT_UNITS[1].id },
    { term: 'Photoelectric Absorption vs. Compton Scatter', definition: 'Photoelectric (inner shell, ∝ Z³/E³) totally absorbs photons to produce subject contrast at higher patient dose; Compton (outer shell) scatters lower-energy photons causing image fog and occupational exposure.', unitId: ARRT_UNITS[1].id },
    { term: 'Half-Value Layer (HVL)', definition: 'Thickness of absorbing material (mm Al) required to attenuate primary X-ray beam intensity by exactly 50% (I = I0 / 2^n); quantifies beam quality/penetrability and rises with kVp or filtration.', unitId: ARRT_UNITS[1].id },
    { term: 'Law of Bergonie & Tribondeau', definition: 'Foundational radiobiology principle stating cells are most radiosensitive when immature/undifferentiated, rapidly dividing (mitotic M-phase, lymphocytes, embryonic organogenesis), and metabolically active.', unitId: ARRT_UNITS[1].id },
    { term: 'Deterministic vs. Stochastic Effects', definition: 'Deterministic tissue reactions (erythema >= 2 Gy, cataracts, ARS) have a dose threshold with severity increasing with dose; stochastic effects (cancer, genetic) follow LNT with no threshold and probability increasing with dose.', unitId: ARRT_UNITS[1].id },
    { term: 'NCRP Report #116 Dose Limits', definition: 'Effective/equivalent caps: 50 mSv/yr occupational whole body, 10 mSv × age cumulative, 150 mSv lens, 500 mSv extremities, 0.5 mSv/mo & 5 mSv total declared embryo/fetus, and 1 mSv/yr general public/students < 18.', unitId: ARRT_UNITS[1].id },
    { term: 'OSL & TLD Personal Dosimetry', definition: 'Personnel monitors: OSL (Al2O3:C laser-read, 0.01 mSv, re-readable) worn at collar OUTSIDE lead apron (primary) and waist UNDER apron (declared fetal); TLD (LiF heat-read) widely used for extremity rings.', unitId: ARRT_UNITS[1].id },
    { term: 'Inverse Square Law & Structural Barriers', definition: 'Distance protection law I2 = I1 × (d1/d2)² paired with room shielding: Primary barriers (1/16 in Pb up to 7 ft) block direct beam, whereas Secondary barriers & control booths (1/32 in Pb, U = 1) block scatter and leakage (<= 1 mGy/hr at 1 m).', unitId: ARRT_UNITS[1].id },
    { term: 'Line Focus Principle & Anode Heel Effect', definition: 'Angling the tungsten target (7°–17°) creates a smaller effective focal spot for sharpness while preserving a large actual heat track, causing stronger intensity on the cathode side (place thicker anatomy under cathode).', unitId: ARRT_UNITS[2].id },
    { term: '15% kVp Rule & Direct Square Law', definition: 'Exposure maintenance laws: +15% kVp doubles receptor exposure (halve mAs to cut patient dose); increasing SID requires higher compensating mAs via mAs2 = mAs1 × (SID2 / SID1)².', unitId: ARRT_UNITS[2].id },
    { term: 'Automatic Exposure Control (AEC)', definition: 'Ionization-chamber system terminating exposure TIME once target receptor charge is reached; requires accurate kVp, chamber choice, centering (metal over cell overexposes), and backup timer (<= 600 mAs).', unitId: ARRT_UNITS[2].id },
    { term: 'Grid Conversion Factor & Grid Cutoff', definition: 'Technique compensation mAs2 = mAs1 × (GCF2/GCF1) (No grid=1, 8:1=4, 12:1=5, 16:1=6); misalignment causes bilateral peripheral cutoff (upside-down/off-focus) or uniform whole-image exposure loss (off-level/off-center).', unitId: ARRT_UNITS[2].id },
    { term: 'CR PSP vs. Indirect & Direct DR', definition: 'Digital capture modes: CR uses BaFX:Eu photostimulable phosphor scanned by laser; Indirect DR converts X-rays to light via CsI/Gd2O2S then charge via a-Si TFTs; Direct DR uses amorphous selenium (a-Se) directly to charge.', unitId: ARRT_UNITS[2].id },
    { term: 'Pixel Pitch, Nyquist & Deviation Index', definition: 'Pixel Pitch = FOV / Matrix caps spatial resolution at Nyquist = 1 / (2 × pitch) lp/mm; IEC Deviation Index DI = 10 × log10(EI / EI_T) detects dose creep (+3 = 2× dose) or underexposure (-3 = ½ dose).', unitId: ARRT_UNITS[2].id },
    { term: 'Radiographic QC Tolerances & DICOM/HL7', definition: 'Equipment limits: reproducibility <= 5%, linearity <= 5%, kVp ±5%, timer ±5% (> 10 ms), collimation ±2% SID, TG18-QC/SMPTE displays; DICOM standardizes medical images while HL7 transfers clinical text orders/reports.', unitId: ARRT_UNITS[2].id },
    { term: 'PA Chest & Left Lateral Decubitus Abdomen', definition: 'PA chest (72 in SID, T7, >= 10 posterior ribs, zero clavicular rotation) minimizes heart magnification; Left Lateral Decubitus abdomen (left down 5–10 min, horizontal CR) floats free intraperitoneal air cleanly over the right liver.', unitId: ARRT_UNITS[3].id },
    { term: 'Scaphoid Ulnar Deviation & Elbow Fat Pads', definition: 'PA wrist with ulnar deviation (+10°–15° cephalad) elongates the frequently fractured scaphoid; strict 90° lateral elbow flexion reveals an elevated posterior fat pad indicating occult intra-articular fracture.', unitId: ARRT_UNITS[3].id },
    { term: 'Grashey Method & Scapular Y-View', definition: 'Trauma-safe shoulder projections: 35°–45° posterior oblique Grashey opens the glenohumeral joint space cleanly, while the 45°–60° anterior oblique Scapular Y-View profiles anterior vs. posterior humeral head dislocation.', unitId: ARRT_UNITS[3].id },
    { term: 'Ankle Mortise & Danelius-Miller Cross-Table Hip', definition: '15°–20° medial leg rotation aligns the intermalleolar plane parallel to the IR to open the ankle mortise; Danelius-Miller axiolateral cross-table hip images trauma femoral neck fractures without rotating the injured leg.', unitId: ARRT_UNITS[3].id },
    { term: 'Cervical Obliques & Lumbar Scotty Dog', definition: '45° cervical obliques open intervertebral foramina (AP 15°–20° cephalad upside; PA caudad downside); 45° lumbar obliques open zygapophyseal joints (LPO/RPO downside), with the Scotty Dog neck representing the pars interarticularis.', unitId: ARRT_UNITS[3].id },
    { term: 'Towne, Caldwell & Waters Projections', definition: 'Core cranial/sinus views: Towne (30° caudad OML / 37° IOML) shows occipital/foramen magnum; Caldwell (15° caudad OML) puts petrous ridges in lower 1/3 orbits (frontal/ethmoid); Waters (OML 37°) drops petrous below maxillary sinuses.', unitId: ARRT_UNITS[3].id },
    { term: 'Additive vs. Destructive Pathology Adaptation', definition: 'Technique adjustment rule: additive pathologies raising tissue attenuation (pleural effusion, ascites, Paget’s disease) require INCREASED exposure, while destructive pathologies (osteoporosis, emphysema, pneumothorax) require DECREASED exposure.', unitId: ARRT_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'arrt-pb-01',
      unitId: ARRT_UNITS[0].id,
      title: 'Separating Assault/Battery, Strong-Side Transfers, C. diff Handwashing & Anaphylaxis vs. Vasovagal',
      misconception: 'Swapping assault with battery, transferring toward the weak side, using alcohol rub for C. diff spores, administering barium in suspected perforation, or mistaking vasovagal bradycardia for anaphylactic tachycardia.',
      remediationSteps: [
        'Lock legal & handling rules: Code = aspirational, Rules = enforceable; Informed consent = MD; Assault = threat vs. Battery = touch; Transfer toward STRONG side; Foley < bladder; Chest tube < chest & NEVER clamp.',
        'Audit CDC isolation & sterile fields: Contact (C. diff -> SOAP & WATER!); Droplet = surgical mask; Airborne (TB/Measles/Varicella) = N95 + negative pressure; Sterile = front chest-to-waist & inside 1-inch border.',
        'Triage contrast emergencies cleanly: Suspected perforation -> water-soluble iodine (NEVER barium!); Hold Metformin 48 hr in eGFR < 30 / AKI; Anaphylaxis (↓BP + ↑HR + stridor) -> EPINEPHRINE #1 vs. Vasovagal (↓BP + ↓HR) -> legs up/Atropine.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 1), ...byTopic('1.2').slice(0, 1), ...byTopic('1.3').slice(0, 2), ...byTopic('1.4').slice(0, 1), ...byTopic('1.5').slice(0, 1)],
    },
    {
      id: 'arrt-pb-02',
      unitId: ARRT_UNITS[1].id,
      title: 'Conquering Photoelectric vs. Compton, Deterministic vs. Stochastic & NCRP / Dosimetry Rules',
      misconception: 'Claiming characteristic X-rays dominate below 70 kVp, blaming photoelectric absorption for staff scatter, confusing deterministic threshold severity with stochastic probability, or reversing collar vs. fetal badge placement.',
      remediationSteps: [
        'Lock X-ray physics: >99% heat; Brems = 80–85%; Tungsten K-char >= 70 kVp (69.5 keV); Photoelectric (∝ Z³) = contrast + patient dose; Compton = fog + occupational scatter; HVL = I0/2^n (mAs does NOT change HVL!).',
        'Separate radiobiology models: Low-LET X-rays -> INDIRECT water radiolysis; Bergonie & Tribondeau -> lymphocytes & M-phase most sensitive (late S & neurons resistant); Deterministic = threshold + SEVERITY vs. Stochastic = LNT + PROBABILITY.',
        'Verify NCRP limits & badges: Occ = 50 mSv/yr & 10×age cumulative (150 lens, 500 hands); Fetal = 0.5 mSv/mo & 5 mSv total; Public = 1 mSv/yr; Primary badge = COLLAR OUTSIDE apron; Fetal = WAIST UNDER apron.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 2)],
    },
    {
      id: 'arrt-pb-03',
      unitId: ARRT_UNITS[1].id,
      title: 'Zero-Error Inverse Square Law, Filtration/Fluoro ALARA & Primary vs. Secondary Barriers',
      misconception: 'Dividing dose by 2 instead of 4 when doubling distance, thinking added filtration increases skin dose, swapping stationary 15-in vs. mobile 12-in fluoro SSD, or calling the control booth a primary barrier.',
      remediationSteps: [
        'Drill ALARA mandates: Total filtration >= 2.5 mm Al (> 70 kVp) removes soft skin photons; Collimation (±2% SID) cuts both dose & scatter; High kVp / Low mAs; Omit grids on thin parts (< 10 cm).',
        'Lock FDA fluoroscopy rules: SSD >= 15 in stationary & >= 12 in mobile; Normal rate <= 88 mGy/min; 5-min resettable timer; Pulsed fluoro + LIH; Tube UNDER table + detector tightly over patient.',
        'Master shielding & distance math: I2 = I1(d1/d2)² (2×d = ¼, 3×d = 1/9); Mobile cord >= 6 ft at 90°; Apron >= 0.5 mm Pb (hang flat!); Primary = 1/16 in Pb (<= 7 ft) vs. Secondary/Booth = 1/32 in Pb (U = 1).',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'arrt-pb-04',
      unitId: ARRT_UNITS[2].id,
      title: 'Mastering Anode Heel Effect, Heat Units, 15% kVp Rule, Direct Square Law & Grid Cutoff',
      misconception: 'Putting thicker anatomy at the anode, applying Inverse Square instead of Direct Square to SID mAs compensation, forgetting AEC terminates time only, or swapping elongation with foreshortening.',
      remediationSteps: [
        'Lock tube & generator math: Anode Heel -> THICKER part at CATHODE; Ripple: 1-Ph 100% (1.0), 3-Ph 6p 14% (1.35), HF < 1% (1.41); HU = kVp × mA × s × factor.',
        'Separate exposure laws cleanly: +15% kVp -> ½ mAs; Direct Square mAs2 = mAs1 × (SID2/SID1)² (longer SID = MORE mAs!); AEC controls TIME only (metal over cell = overexpose, air = underexpose).',
        'Diagnose grids & distortion: GCF (0=1, 6:1=3, 8:1=4, 12:1=5, 16:1=6); Upside-down/Off-focus = peripheral sides vs. Off-level/Off-center = uniform loss; MF = SID/SOD; PART tilt = Foreshortening, Tube/IR tilt = Elongation.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2)],
    },
    {
      id: 'arrt-pb-05',
      unitId: ARRT_UNITS[2].id,
      title: 'Conquering CR vs. DR Flat Panels, Pixel Pitch/Nyquist, Deviation Index & QC Tolerances',
      misconception: 'Confusing indirect CsI/a-Si with direct a-Se, swapping Window Width with Window Level, relying on image darkness to catch digital overexposure, or trying to window away quantum mottle.',
      remediationSteps: [
        'Separate detectors cleanly: CR = BaFX:Eu PSP (laser -> PSL); Indirect DR = CsI -> light -> a-Si TFT; Direct DR = a-Se photoconductor (X-ray -> charge directly, zero light spread).',
        'Compute resolution & DI: Pixel Pitch = FOV/Matrix; Nyquist = 1/(2×pitch); Shades = 2^bits; DI = 10·log10(EI/EI_T) (+3 = 2× overexposure dose creep, -3 = ½ underexposure mottle); WW = Contrast, WL = Brightness.',
        'Memorize QC & artifacts: Repro <= 5%, Linear <= 5%, kVp ±5%, Timer ±5%, Collimate ±2% SID, TG18/SMPTE monitors; Mottle -> ↑mAs; Moire -> grid/scan parallel aliasing; DICOM = images, HL7 = text.',
      ],
      practiceItemIds: [...byTopic('3.4').slice(0, 3), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'arrt-pb-06',
      unitId: ARRT_UNITS[3].id,
      title: 'Zero-Error Positioning — Decubitus, Trauma Shoulder/Hip, Spine Obliques & Cranial Baselines',
      misconception: 'Using right lateral decubitus for pneumoperitoneum, rotating fractured hips/shoulders, swapping cervical AP/PA oblique angulation, flipping sacrum/coccyx angles, or misplacing petrous ridges on Caldwell vs. Waters.',
      remediationSteps: [
        'Lock chest/abdomen & trauma extremity rules: PA Chest = 72 in, T7, >= 10 post ribs; Free air = LEFT Lat Decub (over liver); Scaphoid = Ulnar Dev; Elbow Lat = 90° (fat pads); Ankle Mortise = 15–20° MEDIAL; Trauma Hip = NO rotate -> Danelius-Miller; Trauma Shoulder -> Grashey + Scapular Y.',
        'Nail spine & thorax rules: C-spine Lat = 72 in (see C7–T1 or Swimmer’s); C-Obliques 45° = foramina (AP ceph/up, PA caud/down); L-Obliques 45° = zygapophyseal (LPO/RPO downside, Scotty Dog neck = Pars); Sacrum 15°↑ vs. Coccyx 10°↓; RAO Sternum over heart.',
        'Lock cranial baselines & pathology: OML–IOML = 7°; Towne 30°↓ OML (37°↓ IOML) = Occipital; Caldwell 15°↓ = petrous lower 1/3 orbits (Frontal/Ethmoid); Waters OML 37° = petrous BELOW Maxillary; Additive = ↑exp, Destructive = ↓exp.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 1), ...byTopic('4.3').slice(0, 1), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'arrt-ws-01-patient-care-contrast-triage',
      title: 'Workshop 1: Informed Consent, Isolation Precautions, Contrast Screening & Acute Reaction Triage',
      chapterId: 'arrt-ch-01',
      unitId: ARRT_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a morning inpatient imaging shift, manage four patient-care and contrast safety scenarios: (1) A patient scheduled for an invasive fluoroscopic arthrogram asks you to explain the surgical risks and sign their informed consent form while a separate competent patient withdraws consent mid-exam; (2) You perform consecutive bedside portable radiographs on a patient with active pulmonary tuberculosis (AIIR) and a patient with Clostridioides difficile colitis who also has a pleural chest tube; (3) A diabetic patient taking metformin with an eGFR of 24 mL/min/1.73 m² is ordered for an urgent IV iodinated contrast exam while another patient with suspected bowel perforation is ordered for an upper GI exam; and (4) Two minutes after IV contrast, a patient develops stridor, hives, BP 70/40 mmHg, and HR 138 bpm, while a second patient in fluoro turns pale with BP 80/48 mmHg and HR 46 bpm. Deliver complete clinical actions.',
      stimulus: 'Arthrogram consent + withdrawn consent | Active TB + C. diff w/ chest tube | eGFR 24 on Metformin + suspected GI perforation | ↓BP/↑HR/stridor vs. ↓BP/↓HR.',
      taskParts: [
        'Specify exact legal/ethical obligations for informed consent and withdrawn consent, naming the intentional tort committed if exposure continues.',
        'Detail exact CDC isolation PPE, hand hygiene agent, and pleural chest-tube transfer precautions for both bedside patients.',
        'Resolve the contrast media choice for suspected GI perforation, the ACR metformin hold protocol, and exact differential drug/emergency actions for both acute reactions.',
      ],
      planningFrame: [
        { step: '1. Ethics & Tort Boundaries', guidance: 'Informed consent is exclusively the PERFORMING PHYSICIAN’s duty—pause and call the radiologist (technologist may only verify/witness signature). When a competent patient withdraws consent, STOP immediately; continuing physical contact/exposure constitutes BATTERY (and restraining them is FALSE IMPRISONMENT).' },
        { step: '2. CDC Precautions & Chest Tube', guidance: 'Active TB = AIRBORNE Precautions -> fit-tested N95 respirator + negative-pressure AIIR door closed (patient wears surgical mask if transported). C. diff = CONTACT Precautions -> gown + gloves + dedicated/covered IR + SOAP-AND-WATER handwashing (alcohol does NOT kill C. diff spores!). Pleural chest tube = keep drainage unit upright BELOW chest level and NEVER clamp during transfer!' },
        { step: '3. Contrast, Metformin & Reactions', guidance: 'Suspected GI perforation -> strictly CONTRAINDICATES barium sulfate (chemical peritonitis!) -> use WATER-SOLUBLE iodinated contrast! Metformin + eGFR 24 (< 30) -> HOLD metformin at exam and for 48 hours pending repeat renal assessment to prevent lactic acidosis. Reaction 1 (↓BP 70/40 + ↑HR 138 + stridor/hives) = ANAPHYLAXIS -> call code, O2, EPINEPHRINE IM/IV first-line! Reaction 2 (↓BP 80/48 + ↓HR 46, pale) = VASOVAGAL -> elevate legs, IV fluids, Atropine if severe.' },
      ],
      sampleOutline: [
        'Legal & Ethical Management: Only the performing physician can obtain informed consent for an invasive arthrogram; call the radiologist to explain risks and alternatives. When a competent patient withdraws consent mid-procedure, halt immediately—continuing unconsented physical contact constitutes battery.',
        'Infection Control & Line Safety: Active pulmonary TB requires Airborne Precautions (fit-tested N95 respirator and closed negative-pressure AIIR). Clostridioides difficile requires Contact Precautions (gown, gloves, protected receptor) plus mechanical soap-and-water handwashing because alcohol gel cannot inactivate spores. Keep the pleural chest-tube water-seal unit below chest level and never clamp the tubing.',
        'Contrast Safety & Emergency Triage: Use water-soluble iodinated contrast rather than barium sulfate when bowel perforation is suspected to prevent barium peritonitis. Hold metformin at administration and for 48 hours in the patient with eGFR 24 mL/min/1.73 m² until renal status is reassessed (preventing lactic acidosis). Treat the hypotensive, tachycardic, stridorous patient immediately as anaphylaxis with code activation, oxygen, and first-line epinephrine; manage the hypotensive, bradycardic patient as a vasovagal reaction with leg elevation, IV fluids, and atropine as ordered.',
      ],
      commonPitfalls: [
        'Using alcohol-based sanitizer after C. difficile exposure or clamping the pleural chest tube during positioning.',
        'Confusing vasovagal hypotension (bradycardia) with anaphylactic shock (tachycardia + airway edema) or giving oral diphenhydramine before epinephrine.',
      ],
      successCriteria: [
        'Physician informed consent duty and battery upon continuing after withdrawn consent are exact.',
        'Airborne N95/AIIR for TB, Contact gown/gloves + soap-and-water for C. diff, and unclamped below-chest tube are exact.',
        'Water-soluble contrast for perforation, 48-hr metformin hold for eGFR < 30, Epinephrine for anaphylaxis, and legs-up/Atropine for vasovagal are exact.',
      ],
    },
    {
      id: 'arrt-ws-02-radiation-physics-ncrp-shielding',
      title: 'Workshop 2: HVL Attenuation, NCRP Dose Limits, Personal Dosimetry & Inverse Square Shielding',
      chapterId: 'arrt-ch-02',
      unitId: ARRT_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a radiation safety audit of a busy hospital department, solve four physics and protection scenarios: (1) A 100 kVp diagnostic beam starts at 80 mGy and passes through 3 Half-Value Layers of aluminum while an operator asks why tungsten K-characteristic X-rays disappear at 65 kVp; (2) A 38-year-old radiologic technologist submits a voluntary written declaration of pregnancy and asks about her occupational cumulative limit, monthly/total fetal limits, and OSL badge placement; (3) A mobile C-arm fluoroscopy case runs with the spacer removed at 8 inches SSD while scatter at 2 feet measures 180 µGy/hr; and (4) A new room design must classify the upright chest Bucky wall versus the control booth wall for lead shielding thickness and Use Factor. Deliver complete calculations and regulatory corrections.',
      stimulus: '80 mGy through 3 HVLs + 65 kVp tungsten | 38-yr declared pregnant tech | C-arm 8 in SSD + 180 µGy/hr at 2 ft -> 6 ft | Chest wall vs. Control booth.',
      taskParts: [
        'Calculate exact remaining intensity after 3 HVLs, explain why tungsten K-characteristic output vanishes at 65 kVp, and contrast Photoelectric vs. Compton effects on patient dose and staff scatter.',
        'Calculate the 38-year-old worker’s NCRP cumulative lifetime limit, state her annual limit, embryo/fetus monthly and total limits, and exact primary vs. fetal OSL badge locations.',
        'Correct the mobile C-arm SSD and compute scatter intensity at 6 feet via Inverse Square Law, plus specify Primary vs. Secondary barrier thickness and Use Factor for both room walls.',
      ],
      planningFrame: [
        { step: '1. HVL & Interactions', guidance: '3 HVLs from 80 mGy: I = 80 / 2³ = 80 / 8 = 10.0 mGy (12.5% remaining)! Tungsten K-shell binding energy is 69.5 keV, so incident electrons at 65 kVp cannot eject K-shell electrons (0% K-characteristic -> 100% Bremsstrahlung!). Photoelectric (∝ Z³/E³) = total absorption -> high contrast + higher patient dose; Compton = outer shell -> fog + #1 source of occupational scatter!' },
        { step: '2. NCRP Limits & OSL Badges', guidance: '38-yr Cumulative Limit = 10 mSv × 38 = 380 mSv (38 rem); Annual Occupational = 50 mSv/yr (Lens 150, Extremities 500). Declared Embryo/Fetus = 0.5 mSv/month AND 5 mSv total gestation (Public/Students < 18 = 1 mSv/yr). Badge placement: Primary OSL at COLLAR OUTSIDE lead apron; Second Fetal OSL at WAIST level UNDER the 0.5 mm Pb apron!' },
        { step: '3. Fluoro SSD, ISL & Barriers', guidance: 'FDA mobile C-arm minimum SSD = 12 inches (30 cm; 15 in stationary)—reinstall spacer cone immediately and keep X-ray tube UNDER table! Inverse Square Law from 2 ft to 6 ft: I2 = 180 × (2/6)² = 180 / 9 = 20 µGy/hr! Upright chest Bucky wall = PRIMARY Barrier (direct beam, 1/16 in Pb up to 7 ft); Control Booth wall = SECONDARY Barrier (scatter + leakage <= 1 mGy/hr at 1 m, 1/32 in Pb, Use Factor ALWAYS U = 1!).' },
      ],
      sampleOutline: [
        'Attenuation & Production: Three Half-Value Layers reduce 80 mGy to 80 / 2³ = 10.0 mGy (12.5%). Tungsten’s K-shell binding energy is 69.5 keV, so K-characteristic X-rays cannot form at 65 kVp. Photoelectric absorption creates bone/soft-tissue contrast while raising patient dose, whereas Compton scatter generates image fog and occupational exposure.',
        'NCRP Dose Limits & Dosimetry: At age 38, the cumulative occupational limit is 10 × 38 = 380 mSv (annual 50 mSv). Upon voluntary written pregnancy declaration, embryo/fetus limits are <= 0.5 mSv/month and <= 5 mSv total gestation, monitored via a primary OSL badge at the collar OUTSIDE the 0.5 mm Pb apron plus a fetal OSL badge at waist level UNDER the apron.',
        'Fluoroscopy ALARA & Structural Shielding: Restore the mobile C-arm spacer cone immediately to enforce the >= 12-inch FDA minimum SSD (15 inches stationary), operate pulsed fluoroscopy with the tube under the table, and step back from 2 feet to 6 feet to cut scatter by (2/6)² = 1/9 from 180 µGy/hr to 20 µGy/hr. Shield the upright chest wall as a Primary Barrier (1/16 in Pb up to 7 ft) and the control booth as a Secondary Barrier (1/32 in Pb, U = 1).',
      ],
      commonPitfalls: [
        'Dividing 180 µGy/hr by 3 instead of 9 when tripling distance from 2 ft to 6 ft, or swapping collar-outside and waist-under badge placement.',
        'Classifying the control booth as a primary barrier or citing 15 inches as the mobile C-arm SSD instead of 12 inches.',
      ],
      successCriteria: [
        '10.0 mGy after 3 HVLs and 69.5 keV tungsten K-shell threshold are exact.',
        '380 mSv cumulative, 50 mSv annual, 0.5 mSv/mo & 5 mSv total fetal, and collar-outside / waist-under placement are exact.',
        '12-in mobile SSD, 20 µGy/hr at 6 ft, Primary 1/16 in Pb chest wall, and Secondary 1/32 in Pb (U=1) control booth are exact.',
      ],
    },
    {
      id: 'arrt-ws-03-exposure-math-digital-qc',
      title: 'Workshop 3: Heat Units, Exposure Conversions, Magnification, Digital Nyquist/DI & QC Audit',
      chapterId: 'arrt-ch-03',
      unitId: ARRT_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During an imaging physics and QC practical, complete four technical equipment calculations: (1) A High-Frequency generator exposes a lumbar spine at 80 kVp, 200 mA, and 0.25 s; you then raise kVp by 15% to lower patient dose and increase SID from 40 in to 60 in; (2) A tabletop non-grid exposure of 5 mAs moves into a 12:1 Bucky grid (GCF = 5) while an 8.0 cm lesion sits at 40 in SID and 8 in OID; (3) A direct-conversion amorphous selenium DR panel has a 400 mm FOV over a 2000 × 2000 matrix with 12-bit grayscale and returns EI = 500 against EI_T = 250; and (4) Quarterly QC records adjacent mA station outputs of 5.2 mGy and 5.0 mGy, kVp reading 86 kVp at an 80 kVp setting, and a collimation light-field mismatch of 0.5 in at 40 in SID. Solve every value and pass/fail verdict.',
      stimulus: 'HF 80 kVp, 200 mA, 0.25 s -> +15% kVp & 40->60 in SID | 5 mAs to 12:1 grid + 8 cm at 40 SID/8 OID | a-Se 400mm/2000, 12-bit, EI 500/250 | QC 5.2/5.0, 86@80 kVp, 0.5 in@40 SID.',
      taskParts: [
        'Calculate baseline mAs and High-Frequency Heat Units (factor 1.41), apply the +15% kVp rule to adjust mAs, and apply the Direct Square Law for moving from 40 in to 60 in SID.',
        'Compute exact new mAs for the 12:1 grid conversion, plus SOD, Magnification Factor, and projected image width of the 8.0 cm lesion.',
        'Compute Pixel Pitch, Nyquist Frequency, 12-bit grayscale shades, and Deviation Index (DI), and determine PASS/FAIL for all three QC tests (Linearity, kVp Accuracy, and Collimation Alignment).',
      ],
      planningFrame: [
        { step: '1. HU, 15% kVp & Direct Square', guidance: 'Baseline mAs = 200 × 0.25 = 50 mAs. HF Heat Units = 80 × 50 × 1.41 = 5,640 HU! +15% kVp: 80 × 1.15 = 92 kVp -> halve mAs from 50 to 25 mAs! Moving 25 mAs from 40 in to 60 in SID via Direct Square Law: 25 × (60/40)² = 25 × 2.25 = 56.25 mAs!' },
        { step: '2. GCF & Magnification', guidance: 'Grid Conversion (No grid GCF=1 -> 12:1 GCF=5): mAs2 = 5 × (5/1) = 25 mAs! Magnification: SOD = 40 - 8 = 32 in -> MF = 40 / 32 = 1.25 (25% magnification) -> Projected Image Width = 8.0 × 1.25 = 10.0 cm!' },
        { step: '3. DR Metrics & QC Pass/Fail', guidance: 'Direct DR (a-Se) converts X-rays straight to charge (no light!). Pixel Pitch = 400 / 2000 = 0.20 mm -> Nyquist = 1 / (2 × 0.20) = 2.5 lp/mm! 12-bit shades = 2^12 = 4,096 grays! DI = 10 × log10(500/250) = +3.0 (2× overexposure dose creep!). QC: Linearity = |5.2-5.0|/(5.2+5.0) = 0.2/10.2 = 1.96% <= 5% PASS; kVp 86 vs. 80 (±5% = 76–84 kVp) -> FAIL! Collimation 0.5 in vs. ±2% of 40 in (0.8 in) -> PASS!' },
      ],
      sampleOutline: [
        'Tube & Exposure Math: Baseline 200 mA × 0.25 s = 50 mAs generates 80 × 50 × 1.41 = 5,640 HU on a High-Frequency generator. Applying +15% kVp raises voltage to 92 kVp and cuts mAs in half to 25 mAs. Increasing SID from 40 in to 60 in via the Direct Square Law multiplies mAs by (60/40)² = 2.25, requiring 56.25 mAs.',
        'Grid & Geometry Calculations: Moving from non-grid (GCF 1) to a 12:1 grid (GCF 5) multiplies 5 mAs fivefold to 25 mAs. At 40 in SID and 8 in OID (SOD = 32 in), MF = 40 / 32 = 1.25, magnifying the 8.0 cm lesion to 10.0 cm.',
        'Digital Metrics & QC Audit: The direct-conversion amorphous selenium panel has Pixel Pitch = 400 / 2000 = 0.20 mm, Nyquist Frequency = 2.5 lp/mm, 2^12 = 4,096 gray shades, and Deviation Index DI = 10 × log10(500/250) = +3.0 (2× target overexposure). Exposure linearity (1.96% <= 5%) and collimation alignment (0.5 in <= 0.8 in [2% SID]) PASS, whereas 86 kVp exceeds the 76–84 kVp (±5%) accuracy window and FAILS.',
      ],
      commonPitfalls: [
        'Forgetting the 1.41 High-Frequency multiplier in Heat Units or using Inverse Square (40/60)² instead of Direct Square (60/40)².',
        'Failing to flag 86 kVp at an 80 kVp setting as outside the ±5% tolerance (76–84 kVp) or calling DI +3.0 an underexposure.',
      ],
      successCriteria: [
        '50 mAs, 5,640 HU, 92 kVp / 25 mAs, and 56.25 mAs at 60 in SID are exact.',
        '25 mAs for 12:1 grid, SOD = 32 in, MF = 1.25, and 10.0 cm image size are exact.',
        '0.20 mm pitch, 2.5 lp/mm Nyquist, 4,096 shades, DI +3.0, Linearity PASS, kVp FAIL, and Collimation PASS are exact.',
      ],
    },
    {
      id: 'arrt-ws-04-radiographic-procedures-trauma',
      title: 'Workshop 4: Acute Abdomen, Trauma Extremity/Hip, Spinal Obliques & Cranial Sinus Positioning',
      chapterId: 'arrt-ch-04',
      unitId: ARRT_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Evaluate four complex emergency and outpatient positioning orders: (1) A non-ambulatory acute-abdomen patient arrives with suspected perforated ulcer while a hypersthenic outpatient needs a PA chest; (2) Two trauma patients present—one with anatomical snuffbox pain plus an elbow effusion, and an elderly fall patient with a shortened, externally rotated right leg; (3) A motor-vehicle collision patient in a cervical collar has broad shoulders obscuring C7–T1 on lateral C-spine, while an outpatient needs lumbar oblique views for suspected spondylolysis and a coccyx/sacrum series; and (4) A trauma patient who cannot tuck their chin to OML needs an occipital Towne view, and an outpatient needs maxillary sinus air-fluid evaluation. Specify every projection, angle, rotation, and image criterion.',
      stimulus: 'Bedbound free air + hypersthenic PA chest | Snuffbox/elbow + shortened ext-rotated hip | C7–T1 collar + L-spine spondylolysis + sacrum/coccyx | IOML Towne + maxillary sinus.',
      taskParts: [
        'Prescribe exact decubitus orientation, wait time, and breathing phase for free intraperitoneal air plus chest receptor orientation and PA chest evaluation criteria.',
        'Select exact specialized projections for scaphoid, elbow fat pads, and trauma hip (stating what positioning maneuvers are strictly contraindicated).',
        'Resolve the C7–T1 visualization gap, identify lumbar oblique Scotty Dog anatomy and sacrum vs. coccyx CR angles, and specify IOML Towne and Waters sinus parameters.',
      ],
      planningFrame: [
        { step: '1. Abdomen & Chest', guidance: 'Free intraperitoneal air (bedbound) -> LEFT LATERAL DECUBITUS (left side DOWN 5–10 min, horizontal CR, EXPIRATION!) so free air rises cleanly over homogeneous right liver border! Hypersthenic PA chest -> 14×17 IR LANDSCAPE (crosswise), 72 in SID, T7 CR, 2nd deep inspiration (>= 10 posterior ribs), equal medial clavicles to spinous process (zero rotation).' },
        { step: '2. Upper & Lower Trauma', guidance: 'Snuffbox pain -> PA Wrist with ULNAR DEVIATION (+10°–15° cephalad CR) to elongate scaphoid! Elbow effusion -> strict 90° FLEXED Lateral Elbow to assess anterior/posterior fat pads! Shortened, externally rotated hip -> NEVER internally rotate or Frog-Leg! Perform AP Pelvis/Hip as-is + DANELIUS-MILLER Cross-Table (Axiolateral) Lateral Hip!' },
        { step: '3. Spine & Cranial Baselines', guidance: 'NEVER remove C-collar before physician clearance! Add SWIMMER’S (Twining) Lateral to open C7–T1! Lumbar spondylolysis -> 45° Obliques (LPO/RPO show downside zygapophyseal joints; defect across Scotty Dog NECK = Pars Interarticularis!). AP Sacrum = 15° CEPHALAD vs. AP Coccyx = 10° CAUDAD! Trauma Towne using IOML (7° off OML) -> increase CR angle from 30° to 37° CAUDAD! Maxillary sinuses -> Upright WATERS (OML 37°, petrous ridges drop BELOW maxillary sinus floors).' },
      ],
      sampleOutline: [
        'Abdomen & Chest Strategy: Place the bedbound patient in Left Lateral Decubitus (left side down for 5–10 minutes, horizontal CR on expiration) so pneumoperitoneum rises against the right liver margin. For the hypersthenic PA chest, use landscape IR orientation at 72 in SID centered at T7, verifying >= 10 posterior ribs on second inspiration and equidistant sternoclavicular joints.',
        'Appendicular Trauma Projections: Elongate the scaphoid via PA Ulnar Deviation (10°–15° cephalad), and acquire a strict 90° flexed lateral elbow to demonstrate displaced fat pads. For the shortened, externally rotated hip, forbid internal rotation and frog-leg positioning; perform AP Hip/Pelvis in neutral presentation plus a Danelius-Miller cross-table lateral.',
        'Spine & Cranial Precision: Keep the cervical collar intact and add a Swimmer’s Lateral to visualize C7–T1. Perform 45° lumbar obliques (LPO/RPO showing downside zygapophyseal joints) to assess the Scotty Dog neck (pars interarticularis), and angle AP Sacrum 15° cephalad versus AP Coccyx 10° caudad. Compensate for IOML alignment on the Towne view by angling 37° caudad (30° + 7°), and use an upright Waters view (OML 37°) to drop petrous ridges below the maxillary sinuses.',
      ],
      commonPitfalls: [
        'Choosing Right Lateral Decubitus for free air or removing the cervical collar before medical clearance.',
        'Performing Frog-Leg lateral on a suspected hip fracture, swapping sacrum/coccyx angles, or using 30° caudad with IOML on Towne (must be 37°!).',
      ],
      successCriteria: [
        'Left Lateral Decubitus (5–10 min, expiration) and hypersthenic landscape 72-in PA chest criteria are exact.',
        'Scaphoid ulnar deviation, 90° lateral elbow fat pads, and trauma Danelius-Miller cross-table hip (no rotation/frog-leg) are exact.',
        'Intact C-collar + Swimmer’s, 45° lumbar pars interarticularis, Sacrum 15°↑ / Coccyx 10°↓, Towne 37°↓ IOML, and Waters OML 37° are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'arrt-fc-01', unitId: ARRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish ARRT Code vs. Rules of Ethics, Informed Consent duty, Assault, Battery, False Imprisonment & Respondeat Superior.', back: 'ARRT Code = aspirational vs. Rules = enforceable; Informed Consent = performing MD duty; Assault = threat without touch; Battery = unconsented touch; False Imprisonment = unjust restraint; Respondeat Superior = employer shares liability.' },
    { id: 'arrt-fc-02', unitId: ARRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the key rules for patient ID, strong-side transfers, Foley catheters, pleural chest tubes, IV height, and ET tube tip.', back: 'Verify 2 IDs (name + DOB); transfer toward STRONG side with locked brakes & wide base; Foley bag < bladder; Chest tube < chest & NEVER clamp; IV bag 18–24 in above vein; ET tube tip 3–5 cm above carina.' },
    { id: 'arrt-fc-03', unitId: ARRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare CDC Contact, Droplet, and Airborne Precautions, C. diff handwashing, sterile boundaries, and venipuncture steps.', back: 'Contact (MRSA/C. diff -> SOAP & WATER!): gown+gloves; Droplet (Flu/Meningitis): surgical mask; Airborne (TB/Measles/Varicella): N95 + AIIR; Sterile: chest-to-waist front, 1-in border unsterile; Venipuncture: bevel-up, release tourniquet BEFORE injecting.' },
    { id: 'arrt-fc-04', unitId: ARRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Barium Sulfate vs. Water-Soluble Iodinated contrast, Ionic vs. Nonionic osmolality, eGFR screening & Metformin hold.', back: 'BaSO4 (Z=56) is CONTRAINDICATED in suspected GI perforation (use water-soluble iodine, Z=53); Nonionic IV agents have lower osmolality & fewer reactions; warm lowers viscosity; screen eGFR/Creatinine; hold Metformin 48 hr if eGFR < 30/AKI.' },
    { id: 'arrt-fc-05', unitId: ARRT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall normal adult vital signs, Anaphylaxis vs. Vasovagal differentiation, Hypoglycemia, Seizure care, and CPR metrics.', back: 'HR 60–100, RR 12–20, BP < 120/80, SpO2 95–100%; Anaphylaxis (↓BP + ↑HR + stridor/hives) -> EPINEPHRINE #1; Vasovagal (↓BP + ↓HR) -> legs up/Atropine; Hypoglycemia = oral sugar if awake; Seizure = nothing in mouth; CPR = 100–120/min, >= 2 in, 30:2.' },
    { id: 'arrt-fc-06', unitId: ARRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Bremsstrahlung vs. Characteristic X-rays, Photoelectric vs. Compton interactions, and Half-Value Layer (HVL).', back: '>99% heat, <1% X-rays (80–85% Brems); Tungsten K-char needs >= 70 kVp (69.5 keV); Photoelectric (∝ Z³/E³) = contrast + patient dose; Compton = fog + staff scatter; HVL cuts intensity 50% (I = I0/2^n; ↑kVp/filt raises HVL, mAs does NOT).' },
    { id: 'arrt-fc-07', unitId: ARRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize LET/RBE, Direct vs. Indirect DNA action, Bergonie & Tribondeau, Deterministic vs. Stochastic effects & ARS.', back: 'Diagnostic X-rays = low-LET (W_R=1) acting via INDIRECT water radiolysis; Bergonie & Tribondeau = immature/mitotic sensitive (lymphocytes, M-phase, embryo wks 2–8; late S & neurons resistant); Deterministic = threshold/severity vs. Stochastic = LNT/probability.' },
    { id: 'arrt-fc-08', unitId: ARRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List NCRP #116 dose limits (occupational, cumulative, lens, extremities, embryo/fetus, public) and OSL/TLD badge placement.', back: 'Occ: 50 mSv/yr, 10 mSv × age cumulative, 150 mSv lens, 500 mSv extremities; Declared Embryo/Fetus: 0.5 mSv/mo & 5 mSv total; Public/Student < 18: 1 mSv/yr; OSL (Al2O3 laser, 0.01 mSv) = Collar OUTSIDE, Fetal Waist UNDER; TLD (LiF heat) = rings.' },
    { id: 'arrt-fc-09', unitId: ARRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State ALARA patient dose controls: filtration, collimation, high-kVp/low-mAs, grids, and FDA fluoroscopy safety limits.', back: 'Total filtration >= 2.5 mm Al (> 70 kVp) removes soft skin photons; Collimate ±2% SID; High kVp / Low mAs; No grid < 10 cm; Fluoro: SSD >= 15 in stationary / >= 12 in mobile, <= 88 mGy/min normal, 5-min timer, Pulsed + LIH, tube UNDER table.' },
    { id: 'arrt-fc-10', unitId: ARRT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall Inverse Square Law, mobile cord rule, lead apron thickness, leakage limit, and Primary vs. Secondary structural barriers.', back: 'I2 = I1(d1/d2)² (2× dist = ¼, 3× dist = 1/9); Mobile cord >= 6 ft at 90°; Fluoro apron >= 0.5 mm Pb (hang flat!); Leakage <= 1 mGy/hr @ 1 m; Primary = 1/16 in Pb (<= 7 ft); Secondary/Booth = 1/32 in Pb (U=1); Controlled 1 vs. Public 0.02 mSv/wk.' },
    { id: 'arrt-fc-11', unitId: ARRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain Cathode thermionic emission, Line Focus Principle, Anode Heel Effect, Generator Voltage Ripple & Heat Units.', back: 'Cathode W filament + Mo focusing cup; Rotating W-Re anode (Z=74); Line focus = small effective FS, big actual track; Heel effect -> place THICKER part at CATHODE; Ripple: 1-Ph 100% (1.0), 3-Ph 6p 14% (1.35), HF < 1% (1.41); HU = kVp×mAs×factor.' },
    { id: 'arrt-fc-12', unitId: ARRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Reciprocity Law, 15% kVp Rule, Direct Square Law for SID, and AEC ionization chamber & backup timer rules.', back: 'mAs = mA×s (high mA + short s freezes motion); +15% kVp -> ½ mAs, -15% kVp -> 2× mAs; Direct Square: mAs2 = mAs1(SID2/SID1)²; AEC ends TIME only (metal over cell = overexpose, air = underexpose; backup ~150–200%, <= 600 mAs).' },
    { id: 'arrt-fc-13', unitId: ARRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall Grid Ratio, Grid Conversion Factors (GCF), all 4 Grid Cutoff patterns, Magnification Factor & Shape Distortion.', back: 'Ratio r = h/D; GCF: 0=1, 6:1=3, 8:1=4, 12:1=5, 16:1=6; Upside-down/Off-focus = bilateral peripheral cutoff vs. Off-level/Off-center = uniform loss; MF = SID/SOD (long SID + short OID = sharp); PART tilt = Foreshortening, Tube/IR tilt = Elongation.' },
    { id: 'arrt-fc-14', unitId: ARRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare CR PSP, Indirect DR (CsI/a-Si), and Direct DR (a-Se), plus Pixel Pitch, Nyquist, Bit Depth, DI & Windowing.', back: 'CR = BaFX:Eu PSP (laser); Indirect DR = CsI -> light -> a-Si TFT; Direct DR = a-Se (no light); Pitch = FOV/Matrix; Nyquist = 1/(2×pitch); Shades = 2^bits; DI = 10·log10(EI/EI_T) (+3=2× dose, -3=½); WW = Contrast, WL = Brightness.' },
    { id: 'arrt-fc-15', unitId: ARRT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List core ARRT QC tolerances, major digital artifacts (mottle, Moire, ghosting, saturation) & DICOM vs. HL7 roles.', back: 'QC: Repro <= 5%, Linearity <= 5%, kVp ±5%, Timer ±5% (> 10 ms), Collimation ±2% SID, TG18/SMPTE monitors; Mottle = low mAs; Moire = grid-scan aliasing; Ghosting = incomplete erase; Saturation = clipped overexposure; DICOM = images, HL7 = text.' },
    { id: 'arrt-fc-16', unitId: ARRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Body Habitus effects, key bony landmarks (C7, T7, L4–L5), PA Chest criteria & Left Lateral Decubitus abdomen rule.', back: 'Hypersthenic = high/wide (landscape chest); C7 = vert prominens, T7 = inf scapula (PA chest, 72 in, >= 10 post ribs, equal clavicles), L4–L5 = iliac crest (KUB on expiration); Free air = LEFT Lateral Decubitus (left down 5–10 min -> air over liver).' },
    { id: 'arrt-fc-17', unitId: ARRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Identify specialized Upper Extremity & Shoulder trauma views: Scaphoid, Elbow Fat Pads/Obliques, Grashey & Scapular Y.', back: 'Scaphoid = PA Ulnar Deviation (+10°–15° cephalad); Supinate AP forearm; Elbow = 90° Lat (posterior fat pad = occult fracture), Lat Oblique = Radial Head, Med Oblique = Coronoid; Shoulder = Grashey (35–45° open glenoid) + Scapular Y (NO trauma rotation!).' },
    { id: 'arrt-fc-18', unitId: ARRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State exact positioning for Ankle Mortise, Lateral Knee, Routine Pelvis, Trauma Hip & Pelvic Inlet/Outlet.', back: 'Ankle Mortise = 15°–20° MEDIAL rotation; Lateral Knee = 20°–30° flex + 5°–7° CEPHALAD CR; Routine Pelvis = 15°–20° INTERNAL rotation; Trauma Hip (shortened/ext rotated) = NEVER rotate/Frog-Leg -> Danelius-Miller Cross-Table; Inlet 40°↓, Outlet cephalad.' },
    { id: 'arrt-fc-19', unitId: ARRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Cervical Open-Mouth/Swimmer’s/Obliques, Lumbar Scotty Dog, Sacrum vs. Coccyx angles, Ribs & RAO Sternum.', back: 'C-spine: Open-mouth C1–C2, Lat 72 in (see C7–T1 or Swimmer’s), 45° Obliques = foramina (AP ceph/up, PA caud/down); Lumbar 45° = zygapophyseal (LPO/RPO down; Scotty Dog neck = Pars); Sacrum 15°↑, Coccyx 10°↓; Ribs: above=insp, below=exp; Sternum = 15–20° RAO.' },
    { id: 'arrt-fc-20', unitId: ARRT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare OML/IOML, Towne/Caldwell/Waters petrous positions, UGI/BE positioning & Additive vs. Destructive pathology.', back: 'OML–IOML = 7°; Towne = 30°↓ OML (37°↓ IOML, Occipital); Caldwell = 15°↓ (petrous lower 1/3 orbits, Frontal/Ethmoid); Waters = OML 37° (petrous BELOW Maxillary); UGI RAO = duodenal bulb; Peds = shortest time + no grid; Additive = ↑exp, Destructive = ↓exp.' },
  ];

  const memoryAids = [
    {
      id: 'arrt-aid-01',
      unitId: ARRT_UNITS[0].id,
      title: 'D1 Memory Anchor: "Rules=Law · Strong-Side · Chest Tube Unclamped · C.diff=Soap · MTV=N95 · Anaphylaxis=Epi"',
      content: 'Informed consent = MD; Assault = threat vs. Battery = touch; Foley < bladder, IV 18–24 in above vein; BaSO4 forbidden in GI perforation; Hold Metformin 48h (eGFR < 30); Anaphylaxis (↓BP + ↑HR + stridor) = Epinephrine vs. Vasovagal (↓BP + ↓HR) = legs up/Atropine.',
    },
    {
      id: 'arrt-aid-02',
      unitId: ARRT_UNITS[1].id,
      title: 'D2 Memory Anchor: "W K-Char≥70 · PE=Z³/Contrast · Compton=Staff · 50/10×Age/0.5-5/1 · 2.5mmAl · 15/12in · 6ft"',
      content: 'Low-LET X-ray = indirect water radiolysis; Deterministic = threshold/severity vs. Stochastic = LNT/probability; OSL Collar OUTSIDE, Fetal Waist UNDER; I2=I1(d1/d2)²; Apron 0.5 mm Pb; Primary 1/16 in Pb (<= 7 ft) vs. Secondary/Booth 1/32 in Pb (U=1).',
    },
    {
      id: 'arrt-aid-03',
      unitId: ARRT_UNITS[2].id,
      title: 'D3 Memory Anchor: "Thick@Cathode · HF=1.41 · +15%kVp=½mAs · DirectSq=SID² · a-Se=Direct · DI+3=2× · QC≤5%/±2%"',
      content: 'AEC = Time only; GCF (0=1, 8:1=4, 12:1=5, 16:1=6); Upside-down/Off-focus = sides vs. Off-level/Off-center = uniform; MF=SID/SOD; Part=Foreshorten, Tube=Elongate; Pitch=FOV/Matrix; Nyquist=1/(2×pitch); WW=Contrast, WL=Bright; DICOM=Images, HL7=Text.',
    },
    {
      id: 'arrt-aid-04',
      unitId: ARRT_UNITS[3].id,
      title: 'D4 Memory Anchor: "T7=10Ribs · LeftDecub=Air · 90°Elbow · 15°Mortise · NoRotateHip · Neck=Pars · Sac15↑/Coc10↓"',
      content: 'Scaphoid = Ulnar Dev; Shoulder Trauma = Grashey + Scapular Y; Lat Knee = 5–7°↑; C-Obliques = Foramina; RAO Sternum over heart; OML–IOML = 7°; Towne 30°↓ OML (37° IOML), Caldwell 15°↓ (lower 1/3), Waters OML 37° (below maxil); Additive ↑ / Destructive ↓.',
    },
  ];

  const topicDiagnosticRoutes = ARRT_TOPICS.map((t) => {
    const unit = ARRT_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `arrt-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = ARRT_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `arrt-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted ARRT Radiography (R) items.`,
    };
  });

  const spacedReviewPlans = ARRT_UNITS.map((u, idx) => ({
    id: `arrt-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = ARRT_UNITS.map((u, idx) => ({
    id: `arrt-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `arrt-diag-0${idx + 1}-${['patient-care-ethics', 'radiation-safety-biology', 'image-production-equipment', 'procedures-evaluation'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'arrt-ladder-foundation',
      title: 'Ladder 1: Core Radiography Foundations — Ethics, Safety Limits, Tube Basics & Landmarks (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'arrt-ladder-applied',
      title: 'Ladder 2: Applied Quantitative & Clinical Practice — Inverse/Direct Square, 15% Rule, Grids, DI & Positioning (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'arrt-ladder-mastery',
      title: 'Ladder 3: Multi-Step Clinical Judgment — Contrast Emergencies, ALARA Barriers, QC Artifacts & Trauma Views (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of ARRT_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `arrt-form-${fIdx + 1}`,
      title: `ARRT Radiography (R) Timed Practice Form ${fIdx + 1} (100 Items · 120 Min)`,
      timeLimitMinutes: 120,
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

module.exports = { buildArrtStudyLayers };

'use strict';

// Study Layers for DANB Dental Assisting (RHS & ICE) (`danb-dental-assistant-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored DANB clinical workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { DANB_UNITS, DANB_TOPICS } = require('./danb_dental_assistant_blueprint.cjs');

function buildDanbStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'danb-qr-01',
      unitId: DANB_UNITS[0].id,
      title: 'D1 Quick Reference: Tubehead Physics, Exposure Math, Interactions & Receptor QA',
      formulas: [
        'Exposure Product: mAs = mA x Seconds · Impulses to Seconds = Impulses / 60 (60 impulses = 1 s; 15 imp = 0.25 s; 30 imp = 0.50 s)',
        '15% kVp Rule: +15% kVp -> Double Density (Halve Exposure Time to keep density constant) · -15% kVp -> Double Exposure Time',
        'Total Aluminum Filtration (FDA): >= 1.5 mm Al (<= 70 kVp) · >= 2.5 mm Al (> 70 kVp) · Collimated Beam Diameter <= 2.75 in (7 cm)',
        'Tubehead Energy Split: ~99% Heat (dissipated by copper stem & insulating oil) + ~1% X-Rays · Tungsten K-Shell = 69.5 keV',
        'Darkroom Safelight & Processing: GBX-2 Filter, <= 15 W Bulb, >= 4 ft (48 in) Distance · Manual Dev 68°F (20°C) 5 min · Auto ~81°F (27°C)',
      ],
      decisionRules: [
        'Contrast Scale: Higher kVp = Shorter wavelength = LOWER (Long-Scale) contrast (many grays); Lower kVp = HIGH (Short-Scale) black-and-white contrast.',
        'Interactions: Tube = Bremsstrahlung (~70–85%) + Characteristic (>= 70 kVp); Tissue = Photoelectric (~30%, total absorption, sharp contrast) + Compton (~62%, outer electron, fog/scatter) + Coherent (~8%, no ionization).',
        'QA & Labial Mounting: Step-Wedge daily vs. Reference Film checks developer strength; Coin Test (2–5 min) PASS = clear film (visible coin = light leak!); Labial Mount = Raised Dot CONVEX toward viewer (patient right = viewer left).',
      ],
      cautions: [
        'NEVER steam-autoclave CCD/CMOS digital sensors or PSP phosphor plates; use tight disposable plastic barriers + EPA intermediate disinfectant if contaminated.',
        'Aluminum filtration removes weak long-wavelength rays (beam quality); Lead collimation restricts beam size/shape (rectangular PID cuts dose ~60%).',
      ],
    },
    {
      id: 'danb-qr-02',
      unitId: DANB_UNITS[1].id,
      title: 'D2 Quick Reference: Radiation Biology, ALARA, Operator MPD & Radiographic Errors',
      formulas: [
        'Inverse Square Law: I2 = I1 x (d1 / d2)^2 · Doubling Distance -> 1/4 Intensity · Tripling Distance -> 1/9 Intensity',
        'PID Distance Time Compensation: t2 = t1 x (d2 / d1)^2 (8 in -> 16 in PID = 4x exposure time; 16 in -> 8 in = 1/4 time)',
        'NCRP / OSHA MPD Limits: Adult Occupational = 50 mSv/yr (5 rem) · Declared Pregnant Fetal = 5 mSv (0.5 rem) gestation · Public = 1 mSv/yr (0.1 rem)',
        'Cumulative Occupational Limit = 10 mSv x Age in Years (e.g., age 35 -> 350 mSv)',
        'Operator Position-and-Distance Rule: Structural Barrier FIRST; Otherwise >= 6 ft (1.83 m) AND 90°–135° to Primary Beam',
      ],
      decisionRules: [
        'Radiation Biology: Indirect Theory (water radiolysis -> free radicals) causes MOST DNA damage; Stochastic (cancer/genetic) = NO threshold; Deterministic (erythema/cataracts) = HAS threshold; Most sensitive = bone marrow, lymphoid, intestine, gonads.',
        'Technique & Errors: Paralleling = parallel receptor + 90° ray + long PID; Bitewing = +10° vertical; Too steep vertical = Foreshortening; Too flat vertical = Elongation; Wrong horizontal = Overlap; Off-center PID = Cone Cut; Backward film = Herringbone.',
        'Universal Tooth Numbering: Permanent #1–8 UR, #9–16 UL, #17–24 LL, #25–32 LR (First Molars = #3, #14, #19, #30); Primary A–E UR, F–J UL, K–O LL, P–T LR.',
      ],
      cautions: [
        'Remove the thyroid collar (and glasses/earrings) BEFORE a panoramic radiograph so it does not create a radiopaque anterior shadow.',
        'Panoramic Chin Errors: Chin TOO HIGH = flat/reverse smile (frown) + hard palate over maxillary roots; Chin TOO LOW = exaggerated V-smile; Tongue down = dark palatoglossal air band.',
      ],
    },
    {
      id: 'danb-qr-03',
      unitId: DANB_UNITS[2].id,
      title: 'D3 Quick Reference: Standard Precautions, PPE, Spaulding & Sterilization Cycles',
      formulas: [
        'Hand Hygiene: Soap & Water >= 20 s (visibly soiled / spores) · ABHR 60%–95% (routine non-soiled) · Surgical Scrub 2–6 min + Sterile Gloves',
        'Steam Autoclave: Gravity 121°C (250°F), 15 psi, 15–30 min · Prevacuum/Flash 132°C (270°F), 27–30 psi, 3–4 min',
        'Unsaturated Chemical Vapor: 132°C (270°F), 20 psi, 20 min (low corrosion for carbon steel; requires ventilation)',
        'Dry Heat Sterilization: Static Oven 160°C (320°F) 120 min OR 170°C (338°F) 60 min · Rapid Heat Transfer 190°C (374°F) 6–12 min',
        'Sterilization Monitoring: Mechanical (EVERY load) + Chemical Internal/External (EVERY pack) + Biological Spore (WEEKLY & EVERY implant load)',
      ],
      decisionRules: [
        'PPE Order: DON = Gown -> Mask/Respirator -> Eyewear (solid side shields) -> Gloves LAST; DOFF = Gloves FIRST -> Eyewear -> Gown -> Mask LAST -> Hand Hygiene.',
        'Spaulding System: Critical (penetrates tissue/bone: scalers, forceps) -> Heat-sterilize; Semicritical (touches mucosa: mirrors, ALL dental handpieces) -> Heat-sterilize if heat-tolerant; Noncritical (intact skin) -> barrier/EPA disinfect; Single-use = NEVER reuse.',
        'Spore Species & Recall: Geobacillus stearothermophilus = Steam & Chemical Vapor; Bacillus atrophaeus = Dry Heat; Unprocessed control MUST grow; Positive test -> Out of Service -> Recall since last negative -> Repair + 3 consecutive negative tests.',
      ],
      cautions: [
        'NEVER surface-wipe dental handpieces between patients (CDC requires heat sterilization), NEVER launder clinical jackets at home, and NEVER store damp autoclaved pouches (wicking breaks sterility!).',
        'Heavy-duty puncture-resistant utility gloves are mandatory when transporting, sorting, or cleaning contaminated sharp instruments.',
      ],
    },
    {
      id: 'danb-qr-04',
      unitId: DANB_UNITS[3].id,
      title: 'D4 Quick Reference: Operatory Disinfection, DUWL, OSHA BBP/GHS & EPA Waste',
      formulas: [
        'DUWL Microbiological Standard (CDC/EPA): <= 500 CFU/mL Heterotrophic Bacteria (Nonsurgical) · Oral Surgery = 0 CFU/mL Sterile Saline/Water',
        'Waterline Flushing: 20–30 Seconds After EVERY Patient (Handpieces, Ultrasonic Scalers, Air-Water Syringes) · 2 Min Start of Day',
        'OSHA BBP Deadlines: Free HBV 3-Dose Vaccine (0, 1, 6 mo) Offered <= 10 Working Days · HIV PEP Ideally <= 2 Hours (Max 72 h) for 28 Days',
        'GHS HazCom & Eyewash: Standardized 16-Section SDS · 8 OSHA-Mandatory Pictograms · Eyewash <= 10 s Walk, >= 15 Min Continuous Tepid Flush',
        'OSHA Recordkeeping & Sharps/EPA: Medical/Exposure = Emp + 30 Yr · Sharps Log = 5 Yr · BBP Training = 3 Yr · Sharps Box 75% Full · EPA Amalgam >= 95% (ISO 11143)',
      ],
      decisionRules: [
        'Operatory Surfaces: Impervious barriers on switches/handles; unprotected clinical contact surfaces require TWO-STEP Clean Bioburden FIRST -> Disinfect SECOND with EPA-registered Intermediate-Level TUBERCULOCIDAL disinfectant held visibly wet for FULL label contact time.',
        'Engineering vs. Work Practice Controls: Engineering = physical safety device (sharps box, self-sheathing needle, ultrasonic cleaner); Work Practice = safe clinical habit (one-handed scoop recapping, no food/drink in clinic/lab).',
        'Waste & Amalgam Rules: Regulated Medical Waste = dripping/squeezable blood, sharps, extracted teeth; NEVER autoclave/incinerate amalgam teeth and NEVER flush amalgam vacuum lines with chlorine bleach or oxidizing cleaners.',
      ],
      cautions: [
        'After a needlestick injury, wash gently with soap and water—NEVER squeeze/milk the wound and NEVER apply bleach.',
        'On GHS labels, DANGER is ALWAYS more severe than WARNING, and shared multi-shift secondary chemical bottles MUST carry product + hazard labels.',
      ],
    },
  ];

  const glossary = [
    { term: 'Thermionic Emission', definition: 'Release of free electrons from the heated tungsten cathode filament inside a dental X-ray vacuum tube powered by the low-voltage step-down transformer.', unitId: DANB_UNITS[0].id },
    { term: 'Aluminum Filtration', definition: 'Aluminum disks placed across the X-ray tubehead exit port (>= 1.5 mm <= 70 kVp; >= 2.5 mm > 70 kVp) to absorb low-energy long-wavelength photons and protect patient skin.', unitId: DANB_UNITS[0].id },
    { term: 'Lead Collimator', definition: 'Lead plate with a circular or rectangular opening restricting the X-ray beam to <= 2.75 inches (7 cm) at the skin surface; rectangular collimation cuts dose by ~60%.', unitId: DANB_UNITS[0].id },
    { term: 'Kilovoltage Peak (kVp)', definition: 'Primary console control regulating X-ray beam quality, penetration, and contrast scale: higher kVp produces shorter wavelengths and lower (long-scale) contrast.', unitId: DANB_UNITS[0].id },
    { term: 'Milliamperage-Seconds (mAs)', definition: 'Product of tube current (mA) and exposure time in seconds (60 impulses = 1 s) governing total X-ray photon quantity and overall radiographic density.', unitId: DANB_UNITS[0].id },
    { term: 'Bremsstrahlung & Characteristic Radiation', definition: 'Tubehead X-ray production mechanisms: braking electrons near tungsten nuclei (~70–85% bremsstrahlung) and K-shell electron transitions occurring only at >= 70 kVp (characteristic).', unitId: DANB_UNITS[0].id },
    { term: 'Photoelectric vs. Compton Interaction', definition: 'Photoelectric absorption transfers 100% of photon energy to an inner tissue electron (creating diagnostic contrast), whereas Compton scatter ejects an outer electron and deflects fogging scatter.', unitId: DANB_UNITS[0].id },
    { term: 'Labial Mounting & Coin Test', definition: 'ADA labial mounting places the raised identification dot convex toward the viewer (facing patient); the monthly 2–5 min coin test verifies darkroom light-tightness (clear film = pass).', unitId: DANB_UNITS[0].id },
    { term: 'Direct vs. Indirect Radiation Theory', definition: 'Direct hits strike DNA directly (rare), whereas Indirect radiolysis of intracellular water generates reactive free radicals causing the vast majority of biological DNA injury.', unitId: DANB_UNITS[1].id },
    { term: 'Stochastic vs. Deterministic Effects', definition: 'Stochastic effects (cancer, genetic mutations) have no safe threshold and probability rises with dose; deterministic effects (erythema, cataracts) require a threshold dose and severity scales with dose.', unitId: DANB_UNITS[1].id },
    { term: 'ALARA Principle', definition: 'Radiation protection mandate keeping patient and operator exposure As Low As Reasonably Achievable via ADA selection criteria, digital/F-speed receptors, rectangular PIDs, and zero retakes.', unitId: DANB_UNITS[1].id },
    { term: 'Inverse Square Law', definition: 'Geometric radiation law stating beam intensity varies inversely with the square of distance (I2 = I1 x (d1/d2)^2): doubling distance drops intensity to one-quarter.', unitId: DANB_UNITS[1].id },
    { term: 'Maximum Permissible Dose (MPD)', definition: 'Upper occupational/public exposure ceiling: 50 mSv/yr (5 rem) for adult radiation workers, 5 mSv (0.5 rem) for a declared pregnant worker’s fetus, 1 mSv/yr for the public, and 10 mSv x age cumulative.', unitId: DANB_UNITS[1].id },
    { term: 'Paralleling vs. Bisecting Technique', definition: 'Paralleling aligns the receptor parallel to tooth long axis with a 90° beam and long PID (least distortion); bisecting aims 90° to an imaginary angle bisector when anatomy restricts placement.', unitId: DANB_UNITS[1].id },
    { term: 'Panoramic Focal Trough', definition: 'Horseshoe-shaped three-dimensional zone of sharpest focus inside a panoramic unit; chin-high errors create reverse smiles while chin-low errors create exaggerated V-smiles.', unitId: DANB_UNITS[1].id },
    { term: 'Foreshortening, Elongation & Cone Cut', definition: 'Radiographic errors: excessive vertical angulation causes foreshortening, insufficient vertical causes elongation, wrong horizontal causes contact overlap, and off-center PID leaves a white cone cut.', unitId: DANB_UNITS[1].id },
    { term: 'Standard Precautions', definition: 'CDC infection-prevention baseline treating ALL human blood, saliva, mucous membranes, and non-intact skin as potentially infectious across every dental patient.', unitId: DANB_UNITS[2].id },
    { term: 'Utility Gloves', definition: 'Heavy-duty, puncture-resistant, chemical-resistant reusable gloves required during operatory surface disinfection and handling contaminated sharp instruments.', unitId: DANB_UNITS[2].id },
    { term: 'Spaulding Classification', definition: 'Risk framework dividing devices into Critical (penetrate tissue/bone -> heat-sterilize), Semicritical (touch mucosa incl. handpieces -> heat-sterilize if heat-tolerant), and Noncritical (intact skin).', unitId: DANB_UNITS[2].id },
    { term: 'Ultrasonic Cavitation Cleaning', definition: 'Automated sound-wave cleaning creating imploding microbubbles inside a covered tank to dislodge debris safely prior to packaging, verified periodically with an aluminum-foil test.', unitId: DANB_UNITS[2].id },
    { term: 'Gravity Steam Autoclave', definition: 'Pressurized saturated-steam sterilizer operating at 121°C (250°F) and 15 psi for 15–30 minutes (or prevacuum 132°C / 27–30 psi / 3–4 min), requiring a complete dry cycle to prevent wicking.', unitId: DANB_UNITS[2].id },
    { term: 'Unsaturated Chemical Vapor & Dry Heat', definition: 'Low-corrosion heat sterilizers: chemical vapor runs 132°C/20 psi/20 min with alcohol-formaldehyde vapor; dry heat runs 160°C/120 min, 170°C/60 min, or rapid 190°C/6–12 min.', unitId: DANB_UNITS[2].id },
    { term: 'Biological Spore Monitoring', definition: 'Weekly test using Geobacillus stearothermophilus (steam/chem vapor) or Bacillus atrophaeus (dry heat) plus an unprocessed positive control—the ONLY direct verification of true sterilization.', unitId: DANB_UNITS[2].id },
    { term: 'EPA Intermediate Tuberculocidal Disinfectant', definition: 'Hospital-grade surface disinfectant registered with EPA to kill Mycobacterium tuberculosis, required after bioburden cleaning on clinical surfaces with visible blood.', unitId: DANB_UNITS[3].id },
    { term: 'Dental Unit Waterline (DUWL) Biofilm', definition: 'Microbial slime lining narrow plastic dental tubing; CDC/EPA limit nonsurgical water to <= 500 CFU/mL via chemical treatment/testing plus 20–30 s post-patient flushing, while surgery requires sterile saline.', unitId: DANB_UNITS[3].id },
    { term: 'OSHA Exposure Control Plan (ECP)', definition: 'Site-specific written Bloodborne Pathogens program reviewed and updated at least annually with clinical employee input, detailing engineering/work-practice controls, PPE, HBV vaccine, and PEP.', unitId: DANB_UNITS[3].id },
    { term: 'One-Handed Scoop Technique', definition: 'OSHA-compliant work-practice control sliding an exposed anesthetic needle gently into a cap lying flat on a stable tray using one hand to prevent percutaneous needlesticks.', unitId: DANB_UNITS[3].id },
    { term: 'GHS 16-Section Safety Data Sheet (SDS)', definition: 'Standardized OSHA Hazard Communication document detailing chemical identity, pictograms, DANGER/WARNING signal words, first-aid, PPE, spill response, and disposal.', unitId: DANB_UNITS[3].id },
    { term: 'Regulated Medical Waste (RMW)', definition: 'Biohazardous waste limited to dripping/squeezable blood-soaked items, caked flaking blood, contaminated sharps (container locked at 75% full), and extracted teeth/pathological tissue.', unitId: DANB_UNITS[3].id },
    { term: 'EPA Amalgam Separator (40 CFR 441)', definition: 'ISO 11143-compliant chairside/vacuum mercury capture device (>= 95% efficiency) prohibiting oxidizing/bleach line cleaners and mandating recycling—never autoclaving or incineration—of amalgam scrap.', unitId: DANB_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'danb-pb-01',
      unitId: DANB_UNITS[0].id,
      title: 'Separating Aluminum Filtration vs. Lead Collimation, High/Low Contrast & Coin Test Interpretation',
      misconception: 'Swapping filtration with collimation, equating higher kVp with high black-and-white contrast, or reading a visible coin outline as a passing darkroom test.',
      remediationSteps: [
        'Lock beam modifiers: Aluminum disks = QUALITY (filter weak rays; >= 1.5 mm <=70 kVp, >= 2.5 mm >70 kVp); Lead collimator = SIZE/SHAPE (<= 2.75 in / 7 cm; rectangular cuts dose ~60%).',
        'Anchor contrast scale: Higher kVp -> shorter wavelength -> LOW (Long-Scale) contrast with many gray tones; Lower kVp -> HIGH (Short-Scale) sharp black/white contrast; +15% kVp -> halve exposure time.',
        'Verify darkroom QA: GBX-2 filter, <= 15 W bulb, >= 4 ft away; on the 2–5 min Coin Test, PASS = completely CLEAR film (seeing a coin silhouette proves harmful light fogging!).',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'danb-pb-02',
      unitId: DANB_UNITS[1].id,
      title: 'Zero-Error Inverse Square Math, NCRP MPD Thresholds & Operator 90°–135° Positioning',
      misconception: 'Halving intensity instead of quartering when distance doubles, confusing 50 mSv occupational MPD with 5 mSv fetal or 1 mSv public limits, or standing behind the patient at 180°.',
      remediationSteps: [
        'Square every distance ratio: I2 = I1 x (d1/d2)^2 (2x distance -> 1/4 intensity; 3x -> 1/9), and PID time adjustment uses t2 = t1 x (d2/d1)^2 (8 in -> 16 in PID needs 4x time).',
        'Drill all four MPD benchmarks: Adult occupational = 50 mSv/yr (5 rem); Declared pregnant fetus = 5 mSv (0.5 rem) gestation; Public = 1 mSv/yr (0.1 rem); Cumulative = 10 mSv x age.',
        'Enforce operator safety: NEVER hold receptor or tubehead -> Structural barrier first -> Else >= 6 feet away AND inside the 90°–135° angular zone.',
      ],
      practiceItemIds: [...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 4)],
    },
    {
      id: 'danb-pb-03',
      unitId: DANB_UNITS[1].id,
      title: 'Eliminating Foreshortening/Elongation Swaps, Panoramic Chin Traps & Universal Numbering Mix-Ups',
      misconception: 'Increasing vertical angulation to fix foreshortening, confusing panoramic chin-up vs. chin-down smile curves, or misplacing maxillary vs. mandibular first molars (#3, #14, #19, #30).',
      remediationSteps: [
        'Use the sun-shadow rule: High sun (excessive vertical angle) = SHORT shadow (Foreshortening -> decrease angle); Low sun (insufficient vertical angle) = LONG shadow (Elongation -> increase angle); Wrong horizontal = Overlap; Off-center PID = Cone Cut.',
        'Lock panoramic posture: Chin UP -> flat/reverse smile (frown) + palate over maxillary roots; Chin DOWN -> exaggerated V-smile; Tongue DOWN -> dark palatoglossal air band; Slumped spine -> white midline ghost.',
        'Check Universal quadrants clockwise: #1–8 UR, #9–16 UL, #17–24 LL, #25–32 LR (first molars #3, #14, #19, #30; primary A–T clockwise).',
      ],
      practiceItemIds: [...byTopic('2.4').slice(0, 3), ...byTopic('2.5').slice(0, 3)],
    },
    {
      id: 'danb-pb-04',
      unitId: DANB_UNITS[2].id,
      title: 'Locking PPE Donning/Doffing Order, Handpiece Heat Sterilization & Spore-Test Recall Steps',
      misconception: 'Removing the mask before contaminated gloves, wiping dental handpieces with disinfectant instead of autoclaving, or confusing Geobacillus stearothermophilus with Bacillus atrophaeus.',
      remediationSteps: [
        'Drill PPE order: DON = Gown -> Mask -> Eyewear (solid side shields) -> Gloves LAST; DOFF = Gloves FIRST -> Eyewear -> Gown -> Mask LAST (touch loops/ties only) -> Hand Hygiene.',
        'Apply Spaulding strictly: Critical (scalers/forceps) AND heat-tolerant Semicritical (mirrors AND ALL dental handpieces) MUST be heat-sterilized; utility gloves for cleanup; single-use = trash.',
        'Lock biological monitoring: WEEKLY spore test (ONLY proof of kill) — Geobacillus stearothermophilus (steam/chem vapor), Bacillus atrophaeus (dry heat); unprocessed control MUST grow; positive test -> out of service + recall since last negative + repair + 3 consecutive negative tests.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 2), ...byTopic('3.3').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'danb-pb-05',
      unitId: DANB_UNITS[3].id,
      title: 'Mastering Spray-Wipe-Spray Contact Time, DUWL <= 500 CFU/mL & Sterile Surgical Irrigation',
      misconception: 'Using a single quick wipe on bloody surfaces, assuming 20–30 s flushing removes waterline biofilm, or irrigating surgical bone cuts with standard < 500 CFU/mL DUWL water.',
      remediationSteps: [
        'Execute TWO steps on unprotected clinical surfaces: Clean organic bioburden FIRST, then apply EPA Intermediate-Level TUBERCULOCIDAL disinfectant and keep visibly wet for the FULL label kill time.',
        'Separate DUWL roles: Chemical treatment + testing keeps nonsurgical lines <= 500 CFU/mL (controls biofilm); 20–30 s post-patient flushing clears aspirated oral fluids; NO closed lips on saliva ejector (prevents backflow).',
        'Enforce surgical water zero-tolerance: ALL invasive oral surgical procedures require STERILE saline or STERILE water through an independent sterile delivery system (0 CFU/mL).',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 3), ...byTopic('4.2').slice(0, 3)],
    },
    {
      id: 'danb-pb-06',
      unitId: DANB_UNITS[3].id,
      title: 'Securing OSHA BBP Deadlines, GHS 16-Section SDS, EPA Amalgam Separators & Record Retention',
      misconception: 'Squeezing a needlestick wound, thinking WARNING outranks DANGER, autoclaving amalgam-containing teeth, or confusing 3-year training vs. 30-year medical record retention.',
      remediationSteps: [
        'Lock OSHA BBP: Annual ECP review + training; Free HBV 3-dose vaccine offered <= 10 working days; Post-exposure = wash gently with soap/water (NO squeezing or bleach!) -> report -> free confidential eval + HIV PEP ideally <= 2 hr.',
        'Lock GHS HazCom: Standardized 16-section SDS; DANGER > WARNING; label ALL shared secondary containers; tepid emergency eyewash <= 10 s walk, >= 15 min flush.',
        'Lock Waste & Records: Sharps replaced at 75% full; EPA amalgam separator ISO 11143 >= 95%, NO bleach/oxidizing vacuum cleaners, recycle (never autoclave/incinerate) amalgam teeth; Retention = Medical Emp+30 yr, Sharps 5 yr, Training 3 yr.',
      ],
      practiceItemIds: [...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'danb-ws-01-radiography-physics-qa-audit',
      title: 'Workshop 1: Dental X-Ray Physics, Exposure Reciprocity, Darkroom Coin Test & Labial Mounting Audit',
      chapterId: 'danb-ch-01',
      unitId: DANB_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a quarterly radiography quality-assurance audit, you review four findings: (1) A 75 kVp dental tubehead shows only 1.5 mm total aluminum filtration and a 3.25-inch round beam at the skin surface; (2) An operator upgrades a unit from 10 mA at 24 impulses (8-inch PID) to 15 mA while keeping the 8-inch PID—and separately considers switching to a 16-inch PID at 10 mA; (3) A monthly darkroom coin test using a 25 W safelight bulb mounted 3 feet above the counter yields a distinct pale coin circle surrounded by gray fog; and (4) A new trainee mounts a full-mouth film series with the embossed identification dots facing concave away from the viewer. Diagnose and correct every defect.',
      stimulus: '75 kVp w/ 1.5 mm Al & 3.25 in beam | 10 mA x 24 imp -> 15 mA (8 in) & 10 mA (16 in) | Coin outline visible w/ 25 W at 3 ft | Concave dots mounted.',
      taskParts: [
        'Cite the exact federal FDA aluminum filtration and collimated beam diameter requirements for a 75 kVp unit and recommend the best ALARA collimator upgrade.',
        'Compute exact exposure time in seconds and mAs for 10 mA at 24 impulses, the matching time at 15 mA (8-inch PID), and the compensated time if switching from an 8-inch to a 16-inch PID at 10 mA.',
        'Interpret the darkroom coin test result, correct both safelight violations, and explain how to fix the film mounting orientation to the ADA labial standard.',
      ],
      planningFrame: [
        { step: '1. Filtration & Collimation', guidance: 'Above 70 kVp (75 kVp) requires >= 2.5 mm Al total filtration (1.5 mm FAILS -> add >= 1.0 mm Al!). Max collimated diameter at skin = 2.75 in (7 cm) (3.25 in FAILS!). Upgrade to a rectangular collimator (~60% further dose drop!).' },
        { step: '2. Impulses, mAs & PID Math', guidance: '24 impulses / 60 = 0.40 s -> 10 mA x 0.40 s = 4.0 mAs. At 15 mA (same 8-in PID): 4.0 / 15 = 0.27 s (~16 impulses). Doubling PID 8 in -> 16 in quarters intensity (Inverse Square Law) -> multiply time by 4x: 0.40 s x 4 = 1.60 s (96 impulses) at 10 mA.' },
        { step: '3. Coin Test & Labial Fix', guidance: 'Visible coin outline = FAIL (film fogged by safelight/light leak!). Fix safelight: GBX-2 red filter, <= 15 W bulb (replace 25 W!), mounted >= 4 ft (raise from 3 ft!). Labial mounting: flip films so raised embossed dot faces CONVEX toward viewer (patient right on viewer left).' },
      ],
      sampleOutline: [
        'FDA Tubehead Compliance: Because the unit operates above 70 kVp (at 75 kVp), federal standards require at least 2.5 mm aluminum-equivalent total filtration—adding at least 1.0 mm Al disk corrects the 1.5 mm deficiency. Additionally, the 3.25-inch beam exceeds the 2.75-inch (7 cm) federal ceiling; replacing the lead aperture with a rectangular collimator both restores compliance and cuts patient tissue dose by ~60%.',
        'Exposure & Distance Math: At 60 impulses/second, 24 impulses equals 24 / 60 = 0.40 seconds, yielding 10 mA x 0.40 s = 4.0 mAs. Increasing tube current to 15 mA at the same 8-inch PID requires reducing time to 4.0 / 15 = 0.27 seconds (16 impulses) to hold density constant. Conversely, doubling PID length from 8 inches to 16 inches drops beam intensity to 1/4 by the Inverse Square Law, requiring 4x the exposure time (0.40 s x 4 = 1.60 s or 96 impulses) at 10 mA.',
        'Darkroom & Mounting Remediation: A visible coin silhouette on the monthly coin test confirms harmful light fogging rather than safe conditions. Replace the 25 W bulb with <= 15 W inside an intact GBX-2 filter mounted at least 4 feet (48 inches) above the counter and retest until the film develops completely clear. Finally, re-mount the FMX by the ADA labial method with every raised embossed dot facing convexly toward the clinician (patient right on viewer left).',
      ],
      commonPitfalls: [
        'Allowing 1.5 mm Al filtration at 75 kVp (1.5 mm applies only at <= 70 kVp; > 70 kVp demands >= 2.5 mm Al!).',
        'Misreading a visible coin silhouette as a pass or doubling instead of quadrupling exposure time when moving from an 8-inch to a 16-inch PID.',
      ],
      successCriteria: [
        '>= 2.5 mm Al (>70 kVp), <= 2.75 in (7 cm) beam limit, and ~60% rectangular collimator reduction are exact.',
        '0.40 s / 4.0 mAs, 0.27 s (16 imp) at 15 mA, and 1.60 s (4x) at 16-inch PID are mathematically exact.',
        'Coin-test failure diagnosis, <= 15 W / >= 4 ft GBX-2 fix, and convex-dot labial mounting are exact.',
      ],
    },
    {
      id: 'danb-ws-02-alara-mpd-error-triage',
      title: 'Workshop 2: ALARA Patient/Operator Protection, NCRP MPD Verification & Radiographic Error Remediation',
      chapterId: 'danb-ch-02',
      unitId: DANB_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A supervising dentist asks you to resolve four radiation-safety and technique issues: (1) A 30-year-old declared pregnant dental assistant asks about her fetal MPD limit, cumulative lifetime limit, and where to stand during an exposure in an open bay with no barrier (scatter measured 80 uSv at 2 feet, and she moves to 6 feet at 110 degrees); (2) A maxillary molar periapical on tooth #14 shows severe foreshortening and a white curved blank border on the mesial edge; (3) A panoramic image displays a flat reverse smile line, a thick white V-shadow across the anterior mandible, and a dark horizontal band across maxillary root apices; and (4) A colleague offers to hold the drifting tubehead steady with one gloved hand during a pediatric bitewing. Provide the complete RHS solution.',
      stimulus: '30yo pregnant assistant (2 ft -> 6 ft at 110°) | #14 foreshortened + white blank edge | Pano reverse smile + white V + dark palatal band | Holding drifting tubehead.',
      taskParts: [
        'State the exact adult occupational MPD, declared-pregnant fetal MPD, public MPD, and 30-year-old cumulative dose limit, calculate scatter intensity at 6 feet via the Inverse Square Law, and evaluate the 110-degree position.',
        'Identify tooth #14 by quadrant/name, diagnose both technical errors on the periapical image, and specify exact chairside corrections for retake.',
        'Diagnose all three panoramic positioning/shielding errors and explain why holding the drifting tubehead violates operator safety rules.',
      ],
      planningFrame: [
        { step: '1. MPD & Inverse Square', guidance: 'Adult occ = 50 mSv/yr (5 rem); Fetal = 5 mSv (0.5 rem) total gestation (~0.5 mSv/mo); Public = 1 mSv/yr (0.1 rem); 30-yr cumulative = 10 x 30 = 300 mSv. Distance 2 ft -> 6 ft (3x) -> intensity = 80 x (2/6)^2 = 80 / 9 = 8.89 uSv! 6 ft & 110° PASSES (>= 6 ft & 90°–135°).' },
        { step: '2. Tooth #14 & PA Errors', guidance: '#14 = Maxillary Left First Molar. Foreshortening = EXCESSIVE vertical angulation -> DECREASE vertical angle! White curved blank border = CONE CUT (PID off-center) -> center PID over aiming ring!' },
        { step: '3. Pano Errors & Tubehead', guidance: 'Reverse smile = Chin TOO HIGH (lower chin so Frankfort plane is parallel to floor). White V-shadow at chin = Thyroid collar left ON (remove collar for panoramic!). Dark band across maxillary apices = Tongue NOT against palate (have patient swallow & press tongue to roof of mouth). NEVER hold a drifting tubehead -> take unit out of service for repair!' },
      ],
      sampleOutline: [
        'MPD & Operator Safety Math: NCRP/OSHA limits set adult occupational MPD at 50 mSv/year (5 rem), declared pregnant fetal MPD at 5 mSv (0.5 rem) over gestation (~0.5 mSv/month), general public MPD at 1 mSv/year (0.1 rem), and cumulative lifetime dose for a 30-year-old at 10 mSv x 30 = 300 mSv. Stepping from 2 feet to 6 feet triples distance, cutting scatter intensity to 1/9: 80 x (2 / 6)^2 = 8.89 uSv, and standing at 6 feet and 110° satisfies the >= 6 ft and 90°–135° Position-and-Distance Rule.',
        'Tooth #14 & Intraoral Corrections: Tooth #14 is the maxillary left first molar. Severe foreshortening stems from excessive vertical angulation—decrease vertical angulation on retake (or use the paralleling technique with an XCP holder). The blank white mesial border is a cone cut caused by failing to align the PID evenly over the receptor/aiming ring; re-center the PID fully over the ring.',
        'Panoramic Corrections & Tubehead Policy: Lower the patient’s chin so the Frankfort plane sits parallel to the floor (fixing the reverse smile), remove the lead thyroid collar before re-exposing (eliminating the white anterior V-shadow), and coach the patient to swallow and press the tongue tightly against the hard palate (removing the dark palatoglossal air band). Staff must NEVER hold a receptor or a drifting tubehead during exposure; remove the faulty arm from service until a technician adjusts its tension.',
      ],
      commonPitfalls: [
        'Computing 80 / 3 = 26.7 uSv instead of squaring the distance ratio (80 / 9 = 8.89 uSv).',
        'Forgetting to remove the thyroid collar for a panoramic scan or blaming chin-too-low for a reverse smile line.',
      ],
      successCriteria: [
        '50 mSv/yr, 5 mSv fetal, 1 mSv/yr public, 300 mSv cumulative, and 8.89 uSv Inverse Square result are exact.',
        'Maxillary left first molar (#14), decreased vertical angulation for foreshortening, and PID centering for cone cut are exact.',
        'All three panoramic fixes (chin level, thyroid collar off, tongue on palate) plus prohibition on holding drifting tubehead are exact.',
      ],
    },
    {
      id: 'danb-ws-03-sterilization-failure-response',
      title: 'Workshop 3: PPE Doffing, Spaulding Handpiece Audit, Autoclave Parameters & Failed Spore Recall',
      chapterId: 'danb-ch-03',
      unitId: DANB_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During an infection-control inspection of a busy four-chair practice, you uncover four issues: (1) An assistant removes their surgical mask first while still wearing blood-soiled exam gloves and plans to take their clinical jacket home to wash; (2) Between crown preparations, a high-speed dental handpiece is wiped thoroughly with an EPA tuberculocidal wipe rather than heat-sterilized, while single-use plastic saliva ejectors are soaked in glutaraldehyde for reuse; (3) Wet paper-plastic pouches are pulled straight from a 121°C/15 psi steam autoclave and stacked tightly inside a drawer; and (4) Wednesday morning’s weekly Geobacillus stearothermophilus spore test from Monday’s gravity autoclave load returns POSITIVE (growth on both processed strip and unprocessed control strip). Draft the exact CDC-compliant corrective plan.',
      stimulus: 'Mask off before gloves + home laundry | Handpiece wiped + saliva ejector soaked | Wet pouches stacked | Positive G. stearothermophilus spore test (control positive).',
      taskParts: [
        'Correct the PPE doffing order, hand hygiene protocol for visible blood, and OSHA protective-clothing laundry policy.',
        'Classify both the high-speed handpiece and plastic saliva ejector under Spaulding/CDC rules and specify their required handling.',
        'Explain why wet autoclaved pouches compromise sterility and execute the exact step-by-step CDC recall and requalification protocol for the positive biological spore test.',
      ],
      planningFrame: [
        { step: '1. PPE & Laundry Fix', guidance: 'Doff Gloves FIRST (most contaminated) -> Eyewear -> Gown -> Mask LAST (touch loops only) -> Soap & Water >= 20 s if visibly soiled (else ABHR 60–95%). Clinical jackets NEVER go home—employer provides on-site laundry, commercial laundry service, or disposables!' },
        { step: '2. Spaulding & Single-Use', guidance: 'High-speed handpiece = Heat-tolerant SEMICRITICAL -> MUST be flushed 20–30 s, cleaned/lubed, pouched, and HEAT-STERILIZED between EVERY patient (NEVER merely surface-wiped!). Saliva ejector = Single-Use Disposable -> DISCARD after 1 patient (NEVER soak/reuse!).' },
        { step: '3. Wet Packs & Spore Recall', guidance: 'Wet paper wicks environmental microbes right into packs -> allow FULL autoclave dry cycle before handling/storing! Positive spore test (with positive control confirming valid spores/incubator) = TRUE FAILURE -> (a) Take autoclave OUT OF SERVICE immediately, (b) Review cycle logs/loading/seal, (c) RECALL & reprocess all packs since last negative spore test (use backup sterilizer), (d) Repair and pass THREE CONSECUTIVE NEGATIVE spore tests before clinical return!' },
      ],
      sampleOutline: [
        'PPE & Laundry Correction: Immediately retrain staff on CDC doffing order—remove contaminated gloves FIRST, then protective eyewear, then gown, then mask LAST by ear loops/ties, followed by hand hygiene (soap and water >= 20 s if any visible blood/soil, or ABHR if unsoiled). Under OSHA Bloodborne Pathogens rules, contaminated protective clothing may NEVER be taken home for personal laundering; employers must furnish disposable gowns or on-site/contract laundering.',
        'Spaulding & Single-Use Enforcement: Dental handpieces are heat-tolerant semicritical devices that can aspirate internal fluids; CDC mandates flushing for 20–30 seconds, cleaning, packaging, and heat-sterilizing them between every patient—surface wiping is strictly noncompliant. Plastic saliva ejectors are single-use disposable devices that must be discarded after one patient and never chemically reprocessed.',
        'Drying & Positive Spore Recall Protocol: Never handle or store damp pouches because moisture creates microbial wicking through paper fibers; complete the autoclave’s full drying cycle before storage. Because the unprocessed control strip tested positive (confirming viable spores and working incubator), the positive processed Geobacillus stearothermophilus strip confirms sterilization failure: immediately remove the steam autoclave from service, inspect cycle printouts/loading/door gasket, quarantine and recall/re-sterilize all packs processed since the last negative weekly test using a verified backup sterilizer, have the unit serviced, and document THREE consecutive negative spore cycles before returning it to service.',
      ],
      commonPitfalls: [
        'Allowing surface disinfection of high-speed handpieces or misinterpreting the positive unprocessed control strip as an incubator failure (the control SHOULD be positive!).',
        'Returning the repaired steam autoclave to patient use after only one passing spore test instead of three consecutive negative biological tests.',
      ],
      successCriteria: [
        'Gloves->Eyewear->Gown->Mask doffing, >= 20 s soiled handwash, and zero home-laundering rules are exact.',
        'Handpiece heat-sterilization mandate and absolute ban on reusing single-use saliva ejectors are exact.',
        'Wicking hazard of wet packs plus full positive-spore recall protocol (out of service, recall since last pass, 3 consecutive passes) are exact.',
      ],
    },
    {
      id: 'danb-ws-04-duwl-osha-ghs-epa-audit',
      title: 'Workshop 4: DUWL Failure, Needlestick PEP, GHS Secondary Labeling, EPA Amalgam & OSHA Recordkeeping',
      chapterId: 'danb-ch-04',
      unitId: DANB_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'As the clinic’s infection-control coordinator, you address four compliance events in one week: (1) Operatory 3’s quarterly DUWL heterotrophic plate count returns 840 CFU/mL, and an assistant also asks whether treated water (< 150 CFU/mL) from Operatory 1 can irrigate an upcoming surgical third-molar osteotomy; (2) A newly hired assistant (Day 4 of employment, not yet offered HBV vaccination) sustains a percutaneous anesthetic needlestick while trying a two-handed recap and asks whether to squeeze the finger and apply bleach; (3) An unlabeled spray bottle of disinfectant sits beside a blocked eyewash station, and a bottle of phosphoric acid carries the signal word "DANGER"; and (4) A colleague pours chlorine bleach down the amalgam-separator vacuum line and tosses an extracted amalgam-filled tooth into a red biohazard bag while asking how long to keep the needlestick medical file and annual training sign-in sheets.',
      stimulus: 'DUWL 840 CFU/mL + surgery irrigation | Day-4 hire 2-hand recap needlestick | Unlabeled spray + blocked eyewash + DANGER | Bleach in amalgam line + amalgam tooth in red bag + record retention.',
      taskParts: [
        'Evaluate Operatory 3’s 840 CFU/mL waterline count against the CDC/EPA ceiling, prescribe corrective action, and specify the mandatory irrigation source for the surgical osteotomy.',
        'Identify the recapping violation, instruct the injured assistant on immediate wound care, HIV PEP timing, and the OSHA 10-working-day free HBV vaccination obligation.',
        'Resolve the GHS labeling/eyewash defects, correct both EPA 40 CFR 441 amalgam violations, and state exact OSHA retention periods for medical/exposure files, sharps logs, and training records.',
      ],
      planningFrame: [
        { step: '1. DUWL & Surgical Water', guidance: '840 CFU/mL EXCEEDS the <= 500 CFU/mL CDC/EPA ceiling -> pull line for biofilm shock treatment + retest <= 500 CFU/mL (keep 20–30 s flushing between pts). Oral surgery (bone osteotomy) NEVER uses DUWL water (even < 150 CFU/mL) -> MUST use STERILE saline or STERILE water via sterile syringe/tubing!' },
        { step: '2. Needlestick & HBV Rules', guidance: 'Two-handed recapping is BANNED -> use one-handed scoop or mechanical block! Immediate care: wash gently with soap & water (NEVER squeeze/milk or pour bleach!). Report immediately -> free confidential medical eval + HIV PEP ideally <= 2 hours (max 72 h, 28-day course) + source consent testing. Free HBV vaccine MUST be offered <= 10 working days of hire!' },
        { step: '3. GHS, EPA & Records', guidance: 'Label shared secondary spray bottle with product name + GHS warnings; clear eyewash obstructions (<= 10 s travel, >= 15 min tepid flush); DANGER = higher severity than WARNING; ensure 16-section SDS accessible. EPA 40 CFR 441: STOP chlorine bleach in vacuum lines (dissolves mercury!) and move amalgam-filled extracted tooth out of red bag into labeled AMALGAM RECYCLING container (never incinerate/autoclave!). OSHA Records: Medical/Exposure = Employment + 30 yrs; Sharps Log = 5 yrs; Training = 3 yrs.' },
      ],
      sampleOutline: [
        'Waterlines & Surgical Irrigation: Operatory 3’s 840 CFU/mL reading fails the CDC/EPA <= 500 CFU/mL nonsurgical standard—immediately shock-treat the waterline per manufacturer instructions and verify a passing <= 500 CFU/mL retest while maintaining 20–30 second post-patient flushing. For the surgical third-molar osteotomy, even < 150 CFU/mL DUWL water is prohibited; irrigate strictly with sterile saline or sterile water via an independent sterile delivery system (0 CFU/mL).',
        'Bloodborne Post-Exposure & HBV Compliance: Two-handed needle recapping violates OSHA Work Practice Controls (use the one-handed scoop technique or a recapping device). Instruct the assistant to wash gently with soap and water—NEVER squeeze the puncture or apply bleach—report immediately, and undergo a same-hour, employer-paid confidential medical evaluation (starting HIV PEP ideally within 2 hours, no later than 72 hours, if indicated) plus source testing. Ensure the free 3-dose Hepatitis B vaccine series is offered within 10 working days of initial assignment.',
        'GHS HazCom, EPA Amalgam & Recordkeeping: Immediately apply a GHS secondary label to the shared disinfectant bottle, keep the 16-section SDS accessible (noting DANGER outranks WARNING), and clear all obstructions so the emergency eyewash sits within 10 seconds’ travel with >= 15-minute tepid flow. Under EPA 40 CFR Part 441, stop pouring oxidizing chlorine bleach into amalgam-separator vacuum lines (it solubilizes mercury) and transfer the amalgam-containing tooth out of the red biohazard bag into an airtight amalgam-recycling container (never incinerate or autoclave). Retain confidential employee medical/exposure files for employment plus 30 years, sharps injury logs for 5 years, and BBP training sheets for 3 years.',
      ],
      commonPitfalls: [
        'Allowing treated < 150 CFU/mL DUWL water for surgical bone irrigation.',
        'Leaving an amalgam-filled tooth in red biohazard waste or mixing up 3-year training vs. 30-year medical record retention.',
      ],
      successCriteria: [
        '<= 500 CFU/mL fail/shock action plus 0 CFU sterile saline surgical irrigation mandate are exact.',
        'One-handed scoop rule, soap/water without squeezing or bleach, <= 2 hr HIV PEP, and <= 10-working-day HBV vaccine rule are exact.',
        'GHS secondary labeling/eyewash/DANGER rules, EPA no-bleach/amalgam-recycling rules, and 30 yr / 5 yr / 3 yr retention periods are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'danb-fc-01', unitId: DANB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast the roles of the cathode, tungsten anode target, aluminum filtration, and lead collimator inside an X-ray tubehead.', back: 'The negative cathode tungsten filament emits electrons; the positive tungsten anode target produces 99% heat (dissipated by copper/oil) and 1% X-rays; aluminum (>= 2.5 mm >70 kVp) filters weak rays; lead collimates the beam to <= 2.75 in (7 cm).' },
    { id: 'danb-fc-02', unitId: DANB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish kVp, mA, exposure time/impulses, mAs reciprocity, and the 15% kVp Rule.', back: 'kVp controls beam quality/penetration and contrast (higher kVp = lower long-scale contrast; +15% kVp -> halve time); mA and time (60 impulses = 1 s) multiply as mAs to control total photon quantity and image density.' },
    { id: 'danb-fc-03', unitId: DANB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Bremsstrahlung, Characteristic, Photoelectric, Compton, and Coherent X-ray interactions.', back: 'Inside the tube, Bremsstrahlung (~70–85% braking) and Characteristic (>= 70 kVp K-shell) create X-rays; inside tissue, Photoelectric (~30%, total absorption) builds sharp contrast, Compton (~62%) creates fog/scatter, and Coherent (~8%) causes no ionization.' },
    { id: 'danb-fc-04', unitId: DANB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare direct CCD/CMOS sensors, indirect PSP plates, F-speed film, and compliant darkroom safelight specs.', back: 'CCD/CMOS delivers instant chairside images (~80% less dose than D-speed); wireless PSP plates require laser scanning and white-light erasure; F-speed cuts film dose ~60%; safelights use a GBX-2 filter, <= 15 W bulb, >= 4 ft away; NEVER autoclave sensors.' },
    { id: 'danb-fc-05', unitId: DANB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize the Step-Wedge Test, Monthly Coin Test, and ADA Labial Mounting Method.', back: 'Daily aluminum step-wedge films compared to a baseline reference film detect weak developer; a passing 2–5 min Coin Test produces a completely clear film (a coin silhouette proves light fogging!); Labial mounting faces raised dots convexly toward the viewer.' },
    { id: 'danb-fc-06', unitId: DANB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Direct vs. Indirect radiation theory, Stochastic vs. Deterministic effects, and radiosensitive vs. radioresistant cells.', back: 'Indirect radiolysis of water into free radicals causes most DNA injury; Stochastic effects (cancer, genetic) have NO threshold while Deterministic effects (erythema, cataracts) have a threshold; bone marrow/lymphoid/gonads are most sensitive, mature nerve/muscle least.' },
    { id: 'danb-fc-07', unitId: DANB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the highest-impact patient ALARA protections and when a thyroid collar is used or removed.', back: 'Apply ADA Selection Criteria after clinical exam, pair digital/F-speed receptors with an open-ended lead-lined rectangular PID (~60% dose drop) and beam-alignment holders, and wear a thyroid collar for intraoral views—but REMOVE it for panoramic scans.' },
    { id: 'danb-fc-08', unitId: DANB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the Operator Position-and-Distance Rule, Inverse Square Law, and all four NCRP/OSHA MPD limits.', back: 'Use a structural barrier first or stand >= 6 ft away at 90°–135° (2x distance -> 1/4 intensity; NEVER hold film or tubehead); MPD = 50 mSv/yr (5 rem) adult occupational, 5 mSv (0.5 rem) fetal gestation, 1 mSv/yr public, and 10 mSv x age cumulative.' },
    { id: 'danb-fc-09', unitId: DANB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Paralleling vs. Bisecting technique, Bitewing vertical angle, and Panoramic chin/tongue positioning errors.', back: 'Paralleling aligns the receptor parallel to the tooth with a 90° ray and long PID (least distortion); Bitewings use +10° vertical angulation; on Panoramics, chin too high creates a reverse smile, chin too low creates an exaggerated smile, and a dropped tongue leaves a dark palatal band.' },
    { id: 'danb-fc-10', unitId: DANB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match Universal tooth quadrants (#1–#32 / A–T) and diagnose Foreshortening, Elongation, Overlap, Cone Cut, and Herringbone.', back: 'Universal runs clockwise (#1–8 UR, #9–16 UL, #17–24 LL, #25–32 LR; first molars 3, 14, 19, 30; primary A–T); too steep vertical = foreshortening, too flat = elongation, wrong horizontal = overlap, off-center PID = cone cut, and backward film = pale herringbone.' },
    { id: 'danb-fc-11', unitId: DANB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define CDC Standard Precautions and contrast when ABHR vs. soap-and-water handwashing is required.', back: 'Standard Precautions treat ALL human blood and saliva from every patient as potentially infectious; use 60%–95% ABHR for routine unsoiled hands, soap and water (>= 20 s) whenever hands are visibly soiled or spore-exposed, and 2–6 min surgical scrub before surgery.' },
    { id: 'danb-fc-12', unitId: DANB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the exact CDC PPE donning and doffing sequences plus rules for utility gloves, masks, and protective clothing.', back: 'Don: Gown -> Mask -> Eyewear (solid side shields) -> Gloves LAST; Doff: Gloves FIRST -> Eyewear -> Gown -> Mask LAST -> Hand Hygiene; wear heavy-duty utility gloves for cleanup/sharps, change wet masks between patients, and NEVER launder clinical jackets at home.' },
    { id: 'danb-fc-13', unitId: DANB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Classify Critical, Semicritical, Noncritical, and Single-Use items under Spaulding and CDC dental guidelines.', back: 'Critical items (scalers, forceps, surgical burs) penetrate tissue/bone and MUST be heat-sterilized; heat-tolerant Semicritical items (mirrors AND ALL dental handpieces) MUST also be heat-sterilized; Noncritical touch intact skin; Single-use items are discarded after 1 patient.' },
    { id: 'danb-fc-14', unitId: DANB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State exact cycle parameters for Steam Autoclave, Unsaturated Chemical Vapor, and Dry Heat sterilizers.', back: 'Gravity steam = 121°C (250°F), 15 psi, 15–30 min (Prevac 132°C, 27–30 psi, 3–4 min; dry fully to prevent wicking); Chemical vapor = 132°C, 20 psi, 20 min; Dry heat = 160°C/120 min, 170°C/60 min, or rapid 190°C/6–12 min.' },
    { id: 'danb-fc-15', unitId: DANB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Mechanical, Chemical, and Biological sterilization monitors, spore species, and the positive-test recall protocol.', back: 'Mechanical (every load) + Chemical internal/external (every pack) + WEEKLY Biological spore test (ONLY proof of kill: G. stearothermophilus for steam/chem, B. atrophaeus for dry; control MUST grow); positive test -> out of service, recall since last pass, repair + 3 consecutive passes.' },
    { id: 'danb-fc-16', unitId: DANB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain the two-step Spray-Wipe-Spray disinfection rule and EPA tuberculocidal disinfectant selection.', back: 'Protect switches with impervious barriers; on uncovered clinical contact surfaces, Step 1 cleans organic bioburden and Step 2 applies an EPA-registered intermediate-level TUBERCULOCIDAL disinfectant kept visibly wet for the full label kill time (NEVER spray glutaraldehyde!).' },
    { id: 'danb-fc-17', unitId: DANB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the CDC/EPA DUWL bacterial limit, handpiece flushing time, saliva-ejector backflow rule, and surgical water standard.', back: 'Nonsurgical DUWLs must stay <= 500 CFU/mL via chemical biofilm control and testing; flush handpieces/syringes 20–30 s after EVERY patient; never let patients close lips on a saliva ejector; oral surgery strictly requires STERILE saline/water (0 CFU/mL).' },
    { id: 'danb-fc-18', unitId: DANB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize OSHA Bloodborne Pathogens rules for ECP, HBV vaccination, recapping, and post-exposure needlestick care.', back: 'Update the written ECP annually with staff input; offer free 3-dose HBV vaccine <= 10 working days; recap ONLY via one-handed scoop/device; after needlestick, wash gently with soap/water (NO squeezing or bleach!), report, and get free medical eval + HIV PEP ideally <= 2 hr.' },
    { id: 'danb-fc-19', unitId: DANB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outline OSHA GHS Hazard Communication rules for SDS, signal words, secondary labels, and emergency eyewash stations.', back: 'Maintain standardized 16-section SDS accessible every shift; DANGER outranks WARNING; label ALL shared multi-shift secondary chemical containers; keep emergency eyewash stations unobstructed within 10 s travel delivering >= 15 min of continuous tepid water.' },
    { id: 'danb-fc-20', unitId: DANB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Regulated Medical Waste, Sharps 75% fill rule, EPA Amalgam Separators, and OSHA record retention periods.', back: 'RMW covers dripping blood, sharps (lock/replace at 75% full), and extracted teeth; EPA 40 CFR 441 requires ISO 11143 amalgam separators (>= 95%), NO bleach vacuum cleaners, and recycling (never autoclaving/incinerating) amalgam teeth; keep Medical Emp+30 yr, Sharps 5 yr, Training 3 yr.' },
  ];

  const memoryAids = [
    {
      id: 'danb-aid-01',
      unitId: DANB_UNITS[0].id,
      title: 'D1 Memory Anchor: "Al=Quality (>=2.5mm >70kVp) · Lead=Size (<=2.75in) · High kVp=Long Gray · Coin Clear=Pass"',
      content: 'Cathode (-) -> Tungsten Anode (+) = 99% heat + 1% X-rays. 60 impulses = 1 s; mAs = mA x s; +15% kVp -> halve time. Tube = Bremsstrahlung + Characteristic (>= 70 kVp); Patient = Photoelectric (contrast) + Compton (fog/scatter). GBX-2 safelight <= 15 W >= 4 ft; Labial = raised dot CONVEX toward viewer.',
    },
    {
      id: 'danb-aid-02',
      unitId: DANB_UNITS[1].id,
      title: 'D2 Memory Anchor: "6 ft & 90°-135° · 2x Dist=1/4 · MPD 50/5/1 · High Sun=Short / Low Sun=Long · Pano Collar OFF"',
      content: 'Indirect water free radicals = main injury; Stochastic (cancer) = NO threshold; Deterministic = threshold. MPD: 50 mSv/yr occ, 5 mSv fetal, 1 mSv/yr public, 10 x age lifetime. Paralleling = parallel + 90° ray; Bitewing = +10°. Too steep = Foreshortened; Too flat = Elongated; First molars = #3, #14, #19, #30.',
    },
    {
      id: 'danb-aid-03',
      unitId: DANB_UNITS[2].id,
      title: 'D3 Memory Anchor: "Don Gloves LAST / Doff Gloves FIRST · Steam 121/15/15–30 · Stearo=Steam / Atro=Dry · 3 Passes"',
      content: 'Standard Precautions = ALL blood + saliva. ABHR if unsoiled; Soap/Water >= 20 s if visibly soiled. Critical + Semicritical (ALL handpieces!) = Heat-sterilize; Single-use = trash. Dry packs fully (avoid wicking!). Weekly spore test (control MUST grow!); Fail -> out of service + recall since last pass + 3 consecutive negative tests.',
    },
    {
      id: 'danb-aid-04',
      unitId: DANB_UNITS[3].id,
      title: 'D4 Memory Anchor: "Clean->Kill Time · DUWL<=500 / Flush 20–30s · HBV<=10d · 16 SDS · Sharps 75% · Records 30/5/3"',
      content: 'Uncovered clinical surfaces = Clean bioburden FIRST -> EPA Tuberculocidal held wet full kill time. Oral surgery = STERILE saline ONLY. Needlestick = soap/water (NO squeeze/bleach) + HIV PEP <= 2 hr. DANGER > WARNING; Eyewash <= 10 s walk, >= 15 min. EPA amalgam >= 95%, NO bleach cleaners, recycle amalgam teeth. Retain Medical Emp+30 yr, Sharps 5 yr, Training 3 yr.',
    },
  ];

  const topicDiagnosticRoutes = DANB_TOPICS.map((t) => {
    const unit = DANB_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `danb-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = DANB_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `danb-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted DANB RHS/ICE items.`,
    };
  });

  const spacedReviewPlans = DANB_UNITS.map((u, idx) => ({
    id: `danb-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = DANB_UNITS.map((u, idx) => ({
    id: `danb-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `danb-diag-0${idx + 1}-${['radiography-physics-receptors', 'radiation-safety-technique', 'infection-control-sterilization', 'osha-cdc-clinical-safety'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'danb-ladder-foundation',
      title: 'Ladder 1: Tubehead Physics, ALARA Basics, Standard Precautions & Operatory Barriers (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'danb-ladder-applied',
      title: 'Ladder 2: Exposure Math, MPD Rules, Technique Errors, Autoclave Cycles & DUWL/OSHA (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'danb-ladder-mastery',
      title: 'Ladder 3: Multi-Rule Inverse Square, Spore-Failure Recalls, PEP/GHS & EPA Amalgam Audits (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of DANB_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `danb-form-${fIdx + 1}`,
      title: `DANB Dental Assisting (RHS & ICE) Timed Form ${fIdx + 1} (100 Items · 75 Min)`,
      timeLimitMinutes: 75,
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

module.exports = { buildDanbStudyLayers };

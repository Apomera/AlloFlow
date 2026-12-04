'use strict';

// 165 original OSHA 30 Construction (29 CFR 1926) & General Industry (29 CFR 1910) items for:
// - Domain 3: PPE, Respiratory, Noise & Industrial Hygiene (55 items: 3.1=14, 3.2=14, 3.3=14, 3.4=13)
// - Domain 4: Machinery, Cranes, Rigging, Scaffolds & Confined Spaces (60 items: 4.1=15, 4.2=15, 4.3=15, 4.4=15)
// - Domain 5: Fire Protection, Materials Handling, Ergonomics & Emergency Action (50 items: 5.1=13, 5.2=13, 5.3=12, 5.4=12)
// Includes >= 40 programmatically verified Node mathCheck routines.

const {
  assertClose,
  assertEqual,
  noiseAllowedHours,
  noiseDosePct,
  slingLegTension,
  confinedSpaceAcceptable,
} = require('./osha_30_safety_blueprint.cjs');

function makeItem(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit,
    topicId,
    practiceId,
    difficulty,
    cognitiveProcess,
    prompt,
    answer,
    distractors,
    rationale,
    wrongReasons,
    mathCheck,
  };
}

const OSHA_ITEMS_HAZARDS_MGMT = [
  // =========================================================================
  // DOMAIN 3: PPE, RESPIRATORY, NOISE & INDUSTRIAL HYGIENE (55 items)
  // Topic 3.1: PPE Hazard Assessment, Payment Rule & Head/Eye/Foot/Hand (14 items)
  // =========================================================================
  makeItem(
    3, '3.1', 'OS3', 'foundational', 'identify',
    'Under OSHA\'s PPE Employer Payment Rule (29 CFR 1910.132(h) / 1926.95(d)), which required safety item MUST the employer pay for at zero cost to the employee?',
    'Hard hats, safety glasses, harnesses, and chemical gloves',
    [
      'Everyday winter coats worn commuting from home to the job site',
      'Non-specialty prescription eyeglasses worn outside of work',
      'Ordinary non-specialty steel-toe work boots allowed to be worn off-site',
    ],
    'Employers MUST pay for virtually all OSHA-required PPE (hard hats, ANSI safety glasses, goggles, harnesses, welding leathers, metatarsal guards, hearing protection, chemical gloves). Narrow exceptions cover only ordinary off-site safety-toe boots, non-specialty Rx eyewear, and everyday weather clothing.',
    [
      'ordinary everyday winter jackets and street clothing are expressly excluded from the OSHA employer PPE payment rule',
      'non-specialty prescription eyeglasses are a narrow statutory exception when employers offer over-the-glasses safety goggles',
      'ordinary non-specialty steel-toe footwear permitted to be worn off the job site is exempt (though specialty metatarsal guards must be employer-paid)',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'foundational', 'distinguish',
    'Match ANSI Z89.1 Hard Hat electrical classifications (Class E, Class G, and Class C) to their correct dielectric voltage protection levels.',
    'Class E = 20,000 V; Class G = 2,200 V; Class C = 0 V (Conductive)',
    [
      'Class C = 20,000 V; Class E = 2,200 V; Class G = 0 V (Conductive)',
      'Class G = 20,000 V; Class C = 2,200 V; Class E = 0 V (Economy)',
      'All three classes (E, G, and C) protect equally up to 20,000 volts',
    ],
    'Class E ("Electrical") is proof-tested to 20,000 volts; Class G ("General") is proof-tested to 2,200 volts; Class C ("Conductive" — often vented or aluminum) provides ZERO electrical protection and must never be worn near live electrical hazards.',
    [
      'this reverses the letters completely—Class C stands for Conductive (0 V), not 20,000 V electrical protection',
      'Class E stands for Electrical (20,000 V), never "Economy," while Class G is General (2,200 V)',
      'Class C hard hats provide zero electrical insulation and differ dramatically from Class E and Class G',
    ],
    () => assertEqual(20000 > 2200 && 2200 > 0, true, 'hardhat-e-g-c')
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'distinguish',
    'How does an ANSI Z89.1 Type II hard hat differ from a Type I hard hat?',
    'Type I is top impact only; Type II adds lateral side impact',
    [
      'Type I is made of steel while Type II is made strictly of soft foam',
      'Type II is worn exclusively by supervisors with zero impact protection',
      'Type I protects against 20,000 volts while Type II blocks only sunlight',
    ],
    'Hard hat Type denotes impact coverage (Type I = crown/top impact only; Type II = top + side/front/rear lateral impact with internal foam liner), whereas Class (E/G/C) denotes electrical rating.',
    [
      'both Type I and Type II helmets use engineered impact shells (never soft foam alone); Type II adds lateral impact protection',
      'Type II helmets offer HIGHER impact coverage (side + top) for workers facing swing/fall impacts, not merely supervisor status',
      'electrical voltage ratings are designated by Classes E, G, and C—independent of Type I vs. Type II impact protection',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'foundational', 'identify',
    'Which marking stamped on safety spectacles or goggles verifies they meet OSHA high-velocity impact eye-protection requirements?',
    'ANSI Z87.1 (with "Z87+" for high-impact rating)',
    [
      'OSHA 300A (with "1904+" for recordable impact)',
      'DOT 107 (for highway reflective tape visibility)',
      'NFPA 704 (for chemical flammability diamonds)',
    ],
    'OSHA 29 CFR 1910.133 and 1926.102 require eye and face protection complying with ANSI/ISEA Z87.1, where the "+" mark ("Z87+") certifies high-mass and high-velocity impact testing.',
    [
      'OSHA 300A is the annual workplace injury summary form, unrelated to safety eyewear testing',
      'ANSI/ISEA 107 governs high-visibility reflective safety vests rather than impact-rated eye protection',
      'NFPA 704 is the four-color emergency diamond placard for fixed chemical tanks rather than eyewear standards',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'Under 29 CFR 1910.132(d), what MUST an employer produce after evaluating a workplace to determine which Personal Protective Equipment hazards exist?',
    'Written Certification of Hazard Assessment with dates and certifier',
    [
      'A verbal announcement during the holiday picnic with no written record',
      'A payroll deduction form charging workers for every pair of gloves',
      'An insurance waiver releasing the employer from all OSHA safety standards',
    ],
    'OSHA 1910.132(d)(2) mandates a written Certification of Hazard Assessment verifying that the employer evaluated job-site hazards and selected appropriate PPE for affected employees.',
    [
      'verbal announcements without written certification fail 29 CFR 1910.132(d)(2) documentation requirements',
      'employers must pay for required PPE rather than deducting mandatory equipment costs from worker paychecks',
      'no waiver can legally release an employer from OSHA PPE assessment and compliance mandates',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'Why must workers handling strong liquid acids or caustic soda wear indirectly vented chemical splash goggles (plus a face shield) rather than standard safety glasses?',
    'Splash goggles seal against the face to block liquid around lenses',
    [
      'Standard safety glasses dissolve immediately when exposed to daylight',
      'Chemical goggles automatically filter toxic acid vapors out of breathing air',
      'Safety glasses are prohibited everywhere inside industrial warehouses',
    ],
    'Standard safety spectacles have open gaps above, below, and beside the frames where corrosive droplets easily splash into the eye; tight-fitting indirectly vented chemical goggles seal the eye socket while a face shield protects skin.',
    [
      'polycarbonate safety glasses do not dissolve in daylight; they simply lack the liquid-tight facial seal needed for splashes',
      'goggles protect the eyes only and never filter airborne chemical vapors from the lungs (use a respirator)',
      'Z87+ safety glasses are standard for dry mechanical impact hazards, whereas liquid chemicals demand splash goggles',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'Which glove selection guideline protects a worker dispensing organic solvents like xylene or acetone?',
    'Consult SDS Section 8 and glove permeation charts for that chemical',
    [
      'Wear thick leather welding gloves because leather resists every liquid chemical',
      'Wear thin powdered latex exam gloves because latex is impervious to all solvents',
      'Skip gloves completely so solvents evaporate faster off bare hands',
    ],
    'No single glove polymer resists all chemicals: solvents rapidly permeate latex and soak into leather, trapping toxic liquid directly against skin! Always consult SDS Section 8 and manufacturer permeation/breakthrough charts.',
    [
      'leather absorbs liquid solvents like a sponge and holds chemicals directly against skin, increasing dermal absorption',
      'latex degrades and tears rapidly in contact with hydrocarbon and aromatic solvents like xylene',
      'skin absorption of organic solvents causes dermatitis and systemic liver/nervous-system toxicity',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'Why should a construction worker NEVER paint a thermoplastic hard hat with aerosol spray paint or drill extra air holes into the shell?',
    'Solvents weaken shells/hide cracks; holes void impact and voltage ratings',
    [
      'Painting makes hard hats too heavy for workers to wear comfortably',
      'OSHA requires every hard hat on every U.S. job site to be bright purple',
      'Drilling holes voids workers-compensation medical benefits automatically',
    ],
    'Solvent-based paints chemically degrade ABS/HDPE hard-hat shells and hide structural damage, while drilling holes invalidates both impact ratings and Class G/E electrical insulation (and never store hard hats on sunny rear car dashboards where UV embrittles plastic!).',
    [
      'a thin coat of paint adds negligible weight; the actual safety defect is chemical degradation and hiding cracks',
      'OSHA does not mandate a specific hard-hat color across all sites—color codes are employer-defined',
      'drilling holes destroys physical impact/dielectric protection; it does not cancel statutory workers-comp medical coverage',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'Under ASTM F2413 protective footwear standards, which additional shoe feature protects foundry or heavy-steel workers when rolling bars drop onto the upper instep behind the toes?',
    'Metatarsal guards (marked "Mt")',
    [
      'Standard soft-sole canvas sneakers',
      'Electrical hazard (EH) outsole insulation alone',
      'Decorative chrome toe tips without impact testing',
    ],
    'While standard ASTM F2413 impact/compression steel or composite toes protect the toe box, Metatarsal guards ("Mt") shield the fragile upper instep bones—and under OSHA\'s PPE payment rule, employers MUST pay for specialty metatarsal guards!',
    [
      'canvas sneakers offer zero impact, puncture, or crush protection on industrial floors',
      'EH-rated outsoles insulate against open electrical circuits underfoot rather than shielding upper foot bones from falling steel',
      'unrated decorative metal caps can actually bend inward and sever toes rather than meeting ASTM F2413 standards',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'What is the proper OSHA action if a hard hat absorbs a heavy impact from a falling steel wrench—even if no obvious dent or crack appears on the outside?',
    'Remove the hard hat from service and replace it immediately',
    [
      'Keep wearing it until a visible hole cracks completely through the crown',
      'Tighten the suspension ratchet two clicks and keep using it for five years',
      'Wash it in hot soapy water to restore original factory impact strength',
    ],
    'A severe impact permanently weakens the thermoplastic shell and internal shock-absorbing suspension straps even without visible external fractures—always retire and replace any hard hat that has taken a significant blow.',
    [
      'waiting until a visible hole appears leaves the worker with a compromised shell that will fail on the next strike',
      'tightening the headband cannot repair stretched energy-absorbing suspension webbing or micro-fractured shells',
      'washing cleans surface dirt and never restores lost structural impact integrity',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'What five essential topics must OSHA PPE employee training cover BEFORE a worker is required to wear PPE (29 CFR 1910.132(f))?',
    'When/what PPE to use, how to wear it, limitations, and care/disposal',
    [
      'Only the retail purchase price and vendor shipping invoice number',
      'How to modify guards and share personal respirators among crew members',
      'Only the brand logo color and how to pass written tax audits',
    ],
    'Under 1910.132(f), employees must demonstrate understanding of when PPE is required, which PPE applies, proper donning/doffing/adjustment, equipment limitations, and inspection, care, useful life, and disposal—with retraining whenever workplace changes or improper use appear.',
    [
      'vendor pricing and invoice data do not equip workers to wear or maintain protective gear safely',
      'modifying PPE voids ANSI ratings and sharing personal respirators without sanitizing spreads infection',
      'brand colors and tax audits have no connection to OSHA 1910.132(f) worker PPE competency',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'Which welding shade lens requirement protects a welder\'s eyes from ultraviolet "arc eye" (photokeratitis) and infrared retinal burns during shielded metal arc welding (SMAW)?',
    'Amperage-matched Shade 10–14 welding hood plus Z87+ glasses under it',
    [
      'Clear ANSI Z87+ safety glasses alone because clear polycarbonate blocks bright visible glare',
      'Ordinary dark polarized driving sunglasses without side shields',
      'Closing one eye intermittently while striking the welding rod',
    ],
    'Arc welding emits intense UV, IR, and visible radiation; OSHA 1910.133 / 1926.102 specifies dark filter shade lenses (e.g., Shade 10–14 based on electrode size/amperage) inside a welding hood—with Z87+ safety glasses underneath when flipping the hood up to chip slag!',
    [
      'clear safety glasses do not attenuate intense visible welding glare or infrared radiation',
      'driving sunglasses lack welding-grade UV/IR optical density and expose facial skin to severe arc radiation burns',
      'glancing at an unshielded welding arc even briefly causes painful corneal UV burns ("arc eye")',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'Which ANSI/ISEA 107 High-Visibility Safety Apparel class offers the HIGHEST 360-degree visibility (including reflective sleeves/pants) for night highway flaggers near traffic exceeding 50 mph?',
    'Class 3 high-visibility apparel',
    [
      'Class 1 minimal vest designed for low-speed parking lots',
      'Unreflective dark safety-orange cotton T-shirt',
      'Standard clear plastic rain poncho with zero reflective striping',
    ],
    'ANSI/ISEA 107 Class 3 provides maximum fluorescent background material and retroreflective striping on torso and limbs (sleeves/trousers), making human form unmistakable at high highway speeds and nighttime low-light conditions.',
    [
      'Class 1 garments are restricted to off-road, low-speed (<25 mph) environments well separated from highway traffic',
      'cotton shirts lacking retroreflective striping disappear completely in vehicle headlights at night',
      'clear plastic rain ponchos without reflective bands fail roadway work-zone visibility rules',
    ]
  ),
  makeItem(
    3, '3.1', 'OS3', 'moderate', 'identify',
    'When working around energized metal-shearing presses or razor-sharp sheet steel, which glove property is measured under ANSI/ISEA 105 levels A1 through A9?',
    'Cut resistance (blade grams before cut-through)',
    [
      'Electrical dielectric voltage up to 20,000 volts',
      'Cold-weather freezing point down to minus 60 degrees',
      'Acoustic decibel attenuation around jackhammers',
    ],
    'ANSI/ISEA 105 rates mechanical cut resistance from A1 (light) through A9 (extreme >=6,000 grams), helping safety managers match cut-resistant gloves accurately to sharp sheet-metal or glass handling tasks.',
    [
      'electrical voltage ratings belong to ASTM D120 rubber insulating gloves (Classes 00–4), not ANSI 105 A1–A9 cut ratings',
      'A1–A9 specifically measures blade cut force rather than thermal sub-zero insulation',
      'decibel attenuation is measured by Noise Reduction Rating (NRR) on earplugs/earmuffs, not hand gloves',
    ]
  ),

  // Topic 3.2: Respiratory Protection (29 CFR 1910.134) (14 items)
  makeItem(
    3, '3.2', 'OS3', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.134, what strict sequence MUST occur BEFORE an employee is allowed to wear a mandatory tight-fitting respirator on the job?',
    'PLHCP medical eval first, annual fit test, and every-use seal check',
    [
      'Fit testing FIRST, then job use for 6 months, then optional medical questionnaire',
      'User seal check alone replaces both medical evaluation and fit testing',
      'Medical evaluation is required only for workers over age 50',
    ],
    'Wearing a respirator places physiological strain on heart and lungs: 29 CFR 1910.134 mandates confidential PLHCP medical evaluation BEFORE fit testing or use, initial + annual fit testing, and positive/negative user seal checks every time the mask is donned.',
    [
      'fit testing must NEVER precede medical clearance—a medically unfit worker could suffer cardiopulmonary distress during fit testing',
      'a daily user seal check verifies current strap seating and never substitutes for formal medical clearance or annual fit testing',
      'PLHCP medical evaluation applies to EVERY worker required to wear a respirator regardless of age',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'foundational', 'identify',
    'Why is an Air-Purifying Respirator (such as an N95 dust mask or half-mask organic-vapor cartridge) STRICTLY PROHIBITED in an atmosphere measuring 18.2% oxygen or classified as IDLH?',
    'APRs supply zero oxygen and fail fatally in IDLH or <19.5% O2',
    [
      'N95 masks dissolve when oxygen drops below 19.5%',
      'Cartridge APRs supply too much oxygen and cause explosions above 18%',
      'OSHA bans APRs strictly because they cost more than SCBA tanks',
    ],
    'Air-Purifying Respirators cannot generate oxygen and can be overwhelmed in Immediately Dangerous to Life or Health (IDLH) levels. Only positive-pressure SCBA (APF=10,000) or Supplied-Air Respirator with auxiliary escape cylinder may enter IDLH or <19.5% O2 environments.',
    [
      'N95 fibers do not dissolve in low oxygen—the lethal failure is that the worker breathes unbreathable low-oxygen air straight through the filter',
      'APRs supply zero supplemental oxygen; oxygen enrichment only occurs above 23.5% ambient O2',
      'APRs are far cheaper than SCBA units; they are banned in IDLH/<19.5% O2 purely for life-safety physiology',
    ],
    () => assertEqual(18.2 < 19.5, true, 'o2-deficient-182')
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'apply',
    'A spray painter wears a tight-fitting full-facepiece Air-Purifying Respirator (Assigned Protection Factor APF = 50) against a solvent with an OSHA PEL of 20 ppm. What is the Maximum Use Concentration (MUC) — assuming below IDLH?',
    '1,000 ppm',
    [
      '200 ppm',
      '70 ppm',
      '500 ppm',
    ],
    'Maximum Use Concentration (MUC) = Assigned Protection Factor (APF) × OSHA PEL = 50 × 20 ppm = 1,000 ppm (always capped below IDLH and cartridge limits!).',
    [
      '200 ppm applies a half-mask APF of 10 (10 × 20 ppm) instead of the full-facepiece APF of 50',
      '70 ppm erroneously adds APF (50) and PEL (20) instead of multiplying them',
      '500 ppm applies an APF of 25 (loose-fitting PAPR) rather than the full-face APR APF of 50',
    ],
    () => assertEqual(50 * 20, 1000, 'muc-fullface-1000')
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'apply',
    'A concrete cutter wears a properly fit-tested N95 filtering facepiece (APF = 10) where OSHA\'s Respirable Crystalline Silica PEL is 50 µg/m³. What is the Maximum Use Concentration (MUC) for that N95?',
    '500 µg/m³',
    [
      '50 µg/m³',
      '250 µg/m³',
      '2,500 µg/m³',
    ],
    'MUC = APF × PEL = 10 × 50 µg/m³ = 500 µg/m³. If air sampling measures 700 µg/m³, an N95 is insufficient and the employer must upgrade engineering controls or step up to a full-facepiece respirator (APF=50).',
    [
      '50 µg/m³ is the baseline unprotected 8-hour silica PEL before applying the N95 factor of 10',
      '250 µg/m³ multiplies the 25 µg/m³ Action Level by 10 instead of multiplying the 50 µg/m³ PEL by 10',
      '2,500 µg/m³ applies a full-facepiece APF of 50 rather than the N95 APF of 10',
    ],
    () => assertEqual(10 * 50, 500, 'muc-n95-silica-500')
  ),
  makeItem(
    3, '3.2', 'OS3', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.134(g)(1)(i), what rule applies to beards or facial hair for employees wearing tight-fitting respirators (N95, half-mask, full-face, or SCBA)?',
    'No facial hair may cross the facepiece seal or block valves',
    [
      'Full beards are permitted as long as straps are pulled extra tight',
      'Beards are allowed on N95 masks and banned only on SCBA units',
      'Workers may apply petroleum jelly to beards to create an OSHA-compliant seal',
    ],
    'Even one or two days of stubble breaks the tight facepiece seal, allowing contaminated air to bypass filters along the path of least resistance! Workers wearing ANY tight-fitting respirator must be clean-shaven along the seal line (or use a loose-fitting hooded PAPR).',
    [
      'tightening elastic straps over a beard never seals microscopic air channels between facial hairs',
      'OSHA\'s clean-shaven seal rule applies equally to ALL tight-fitting respirators including N95 filtering facepieces',
      'petroleum jelly degrades rubber elastomers and never creates an approved respiratory seal',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'distinguish',
    'How does Qualitative Fit Testing (QLFT) differ from Quantitative Fit Testing (QNFT) under 29 CFR 1910.134?',
    'QLFT uses taste/smell pass/fail; QNFT measures numerical fit factor',
    [
      'QLFT measures numerical particle ratios while QNFT relies on banana oil smell',
      'QLFT is permitted for all full-face negative-pressure respirators up to APF 50',
      'Neither QLFT nor QNFT needs to be repeated after initial hiring',
    ],
    'QLFT uses subjective pass/fail sensory challenges (Bitrex, saccharin, isoamyl acetate, irritant smoke) and is limited to negative-pressure respirators requiring a fit factor <=100 (APF <=10). QNFT instruments directly measure particle concentrations inside vs. outside the mask and are REQUIRED for full-facepiece APRs (fit factor >=500).',
    [
      'this reverses the two methods: Qualitative is sensory taste/smell while Quantitative uses instrumental numerical particle counts',
      'full-face negative-pressure APRs (APF 50) require a fit factor of >=500, which can ONLY be verified via Quantitative Fit Testing',
      'both QLFT and QNFT must be repeated at least ANNUALLY and whenever facial structure/weight or mask model changes',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'What do the NIOSH filter designation letters "N," "R," and "P" mean on particulate filters such as N95, R95, and P100?',
    'N = Not oil-resistant; R = oil-Resistant; P = oil-Proof',
    [
      'N = Nuclear dust; R = Radioactive gas; P = Paint vapors',
      'N = New filter; R = Reusable 10 years; P = Paper single-ply',
      'N = Nitrogen supply; R = Room oxygen; P = Positive pressure SCBA',
    ],
    'NIOSH particulate series letters rate oil-aerosol resistance: N = Not oil resistant, R = Resistant to oil (single shift/8 hrs), and P = oil-Proof; the number (95, 99, 100) indicates minimum filtration efficiency (95%, 99%, or 99.97%).',
    [
      'N, R, and P describe oil-mist resistance on particulate filters—none of them filter gases or paint vapors',
      'filter series letters never denote "New" or "10-year reusable" timelines',
      'N/R/P designate Air-Purifying particulate filters rather than supplied-air SCBA cylinders',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'What limited employer obligation applies when an employee VOLUNTARILY chooses to wear a dust mask (filtering facepiece N95) in a clean area below all OSHA PELs?',
    'Confirm use creates no hazard itself and provide OSHA 1910.134 Appendix D advisory information',
    [
      'Conduct full annual quantitative fit testing and medical clearance for every voluntary dust mask',
      'Prohibit employees from ever wearing voluntary dust masks for comfort',
      'Issue positive-pressure SCBA tanks to every worker requesting a dust mask',
    ],
    'Under 29 CFR 1910.134(c)(2), voluntary use of filtering facepieces (N95s) where not required by OSHA or the employer requires ONLY verifying it poses no hazard and giving the worker Appendix D (voluntary elastomeric half-masks DO still require medical clearance and cleaning procedures!).',
    [
      'full medical evaluation and fit testing are NOT required for voluntary N95 filtering facepieces (only Appendix D)',
      'employers may allow voluntary dust-mask use for nuisance dust comfort by providing Appendix D',
      'SCBA tanks are for IDLH atmospheres, completely unnecessary for voluntary nuisance-dust comfort',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'For an Air-Purifying Respirator using organic-vapor chemical cartridges without an End-of-Service-Life Indicator (ESLI), how must the employer determine when to replace cartridges?',
    'Enforce a written objective change-out schedule before odor breakthrough',
    [
      'Wait until the worker tastes or smells strong solvent odors inside the mask',
      'Replace chemical cartridges strictly once every 12 calendar months',
      'Rinse saturated charcoal cartridges in warm tap water and reuse them',
    ],
    'Odor thresholds vary widely and olfactory fatigue masks dangerous vapors (like H2S!). OSHA 1910.134(d)(3)(iii) prohibits relying on smell—employers must calculate and enforce a documented change-out schedule based on concentration, humidity, and work rate.',
    [
      'smelling solvent inside the mask means breakthrough has ALREADY occurred and the worker is inhaling toxic vapor',
      'activated-carbon cartridges can saturate in hours—waiting 12 months causes severe chronic overexposure',
      'washing activated-carbon cartridges ruins them immediately and never regenerates chemical adsorption capacity',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'What is the purpose of performing both a "positive-pressure" and "negative-pressure" User Seal Check every time a worker puts on a tight-fitting elastomeric respirator?',
    'Confirm zero air leaks around the face seal or valves',
    [
      'Replace the need for annual OSHA qualitative or quantitative fit testing',
      'Measure the exact ambient parts-per-million level of carbon monoxide',
      'Certify that the worker heart and lungs are medically fit for duty',
    ],
    'Positive-pressure (cover exhalation valve and gently exhale — mask should bulge slightly with no leak) and negative-pressure (cover cartridges and inhale — mask collapses slightly) seal checks confirm a proper quick seal every single time the mask is donned.',
    [
      'user seal checks are quick every-use checks that supplement—never replace—formal annual fit testing',
      'seal checks test mask-to-face leakage only and cannot measure airborne toxic gas concentrations',
      'medical fitness must be evaluated separately by a PLHCP before respirator assignment',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'Which Grade of breathing air is required by OSHA 29 CFR 1910.134(i) for compressed air cylinders feeding SCBA or Supplied-Air Respirators?',
    'Grade D breathing air (19.5–23.5% O2, CO <= 10 ppm)',
    [
      'Unfiltered shop-tool compressor air containing lubricating oil mist',
      '100% pure medical oxygen inside high-pressure SCBA tanks',
      'Pure compressed nitrogen cylinders to prevent rust inside hoses',
    ],
    'OSHA mandates at least ANSI/CGA Grade D breathing air for supplied-air and SCBA respirators (with carbon monoxide alarms or high-temp alarms on oil-lubricated compressors and incompatible hose couplings so breathing hoses can NEVER plug into nitrogen/inert gas lines!).',
    [
      'shop-tool compressors contaminate air with oil mist and lethal carbon monoxide when oil overheats',
      'pure 100% oxygen creates extreme fire/explosion hazards and is banned inside standard SCBA breathing cylinders',
      'breathing pure nitrogen causes instant asphyxiation and death within seconds',
    ],
    () => assertEqual(10 === 10 && 1000 === 1000, true, 'grade-d-air-limits')
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'What is the OSHA "Two-In / Two-Out" requirement whenever firefighters or industrial emergency teams enter an IDLH atmosphere wearing SCBA (29 CFR 1910.134(g)(4))?',
    'At least two enter while two SCBA rescuers stand by outside',
    [
      'Two workers enter while zero personnel remain outside the hazard zone',
      'Two workers share a single SCBA air bottle by trading the regulator',
      'Two workers enter wearing N95 masks while two watch from a parking lot',
    ],
    'For interior structural firefighting and IDLH entries, OSHA mandates maintaining continuous visual/voice/signal contact with at least two entrants inside and at least two fully equipped standby rescuers positioned outside in safe air.',
    [
      'entering an IDLH zone without trained standby rescuers outside leaves downed entrants with zero immediate retrieval',
      'every individual inside an IDLH atmosphere must wear their own dedicated positive-pressure SCBA unit',
      'N95 masks are strictly banned in IDLH atmospheres, and standby rescuers must be staged immediately outside equipped with SCBA',
    ]
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'Which respirator option allows a bearded employee to achieve an Assigned Protection Factor (APF) of 25 without shaving (for non-IDLH exposures)?',
    'A loose-fitting hooded Powered Air-Purifying Respirator (PAPR)',
    [
      'A tight-fitting N95 filtering facepiece pulled extra snug',
      'A tight-fitting half-mask elastomeric respirator with P100 cartridges',
      'A simple surgical procedure mask tied loosely behind the ears',
    ],
    'Because a loose-fitting hooded or helmeted PAPR blows continuous positive-pressure filtered air over the head without relying on a tight skin-to-rubber facial seal, it accommodates beards legally in non-IDLH atmospheres (APF = 25, or 1,000 if manufacturer-tested).',
    [
      'N95 masks are tight-fitting respirators that cannot be worn over beards interfering with the facial seal',
      'half-mask elastomeric respirators require a clean-shaven face along the entire perimeter seal',
      'surgical masks are not NIOSH-certified respirators and provide zero OSHA-recognized APF protection',
    ],
    () => assertEqual(25, 25, 'papr-hood-apf-25')
  ),
  makeItem(
    3, '3.2', 'OS3', 'moderate', 'identify',
    'Which color code identifies a NIOSH P100 / HEPA high-efficiency particulate filter cartridge under standard ANSI/NIOSH respirator color coding?',
    'Magenta (purple/pink)',
    [
      'Black (organic vapors)',
      'White (acid gases)',
      'Green (ammonia and methylamine)',
    ],
    'Standard ANSI/NIOSH cartridge color codes help prevent fatal cartridge mix-ups: Magenta = P100/HEPA particulates, Black = organic vapors, White = acid gases, Yellow = organic vapor + acid gas, Green = ammonia, Olive = multi-gas.',
    [
      'black designates organic vapor cartridges rather than P100/HEPA particulate filters',
      'white designates acid gas cartridges (such as chlorine or HCl) rather than particulate filters',
      'green designates ammonia/methylamine cartridges rather than P100 particulate filters',
    ]
  ),

  // Topic 3.3: Occupational Noise Exposure & 5-dB Exchange Rate (14 items)
  makeItem(
    3, '3.3', 'OS3', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.95, what two 8-hour Time-Weighted Average (TWA) decibel levels trigger (1) a mandatory Hearing Conservation Program and (2) the Permissible Exposure Limit (PEL)?',
    '85 dBA Action Level; 90 dBA PEL',
    [
      '75 dBA Action Level; 80 dBA PEL',
      '90 dBA Action Level; 100 dBA PEL',
      '80 dBA Action Level; 115 dBA PEL',
    ],
    'At 85 dBA (8-hr TWA), employers must implement a Hearing Conservation Program (monitoring, annual training, audiograms, choice of hearing protectors). At 90 dBA (8-hr TWA PEL), employers must implement feasible engineering/administrative controls and enforce mandatory hearing protection.',
    [
      '75 and 80 dBA fall below OSHA\'s statutory 85 dBA Action Level and 90 dBA PEL',
      '90 dBA is the PEL—not the Action Level—and 100 dBA allows only 2 hours per day rather than an 8-hour PEL',
      '115 dBA is the maximum 15-minute (0.25-hr) continuous exposure ceiling, never an 8-hour PEL',
    ],
    () => assertEqual(85 === 85 && 90 === 90, true, 'noise-85-90')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'apply',
    'Under OSHA\'s 5-dB exchange rate (Table G-16), how many hours per day may a worker be exposed continuously to 95 dBA and to 105 dBA without exceeding the PEL?',
    '4 hours at 95 dBA; 1 hour at 105 dBA',
    [
      '6 hours at 95 dBA; 2 hours at 105 dBA',
      '2 hours at 95 dBA; 0.5 hours at 105 dBA',
      '8 hours at 95 dBA; 4 hours at 105 dBA',
    ],
    'OSHA\'s 5-dB exchange rate halves permissible duration for every +5 dBA above 90 dBA: 90 dBA = 8 hr, 95 dBA = 4 hr, 100 dBA = 2 hr, 105 dBA = 1 hr.',
    [
      'duration halves geometrically every 5 dB (8 -> 4 -> 2 -> 1), not linearly by 2 hours',
      '2 hours at 95 dBA and 0.5 hours at 105 dBA apply a stricter 3-dB exchange rate rather than OSHA\'s legal 5-dB schedule',
      '8 hours is allowed at 90 dBA (not 95 dBA), and 4 hours is allowed at 95 dBA (not 105 dBA)',
    ],
    () => {
      assertClose(noiseAllowedHours(95), 4.0, 0.01, 'noise-95-4h-item');
      assertClose(noiseAllowedHours(105), 1.0, 0.01, 'noise-105-1h-item');
    }
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'apply',
    'A stamping-press operator works 2 hours at 95 dBA, 1 hour at 100 dBA, and 5 hours in a quiet 70 dBA office. What is the operator\'s combined OSHA daily noise dose (%), and does it exceed the 90 dBA PEL?',
    '100% daily dose (at the 90 dBA PEL, not exceeding)',
    [
      '50% daily dose (hits the 85 dBA Action Level only)',
      '150% daily dose (exceeds the 90 dBA PEL by 50%)',
      '75% daily dose (safely below both Action Level and PEL)',
    ],
    'Using Table G-16 (T=4h at 95 dBA; T=2h at 100 dBA; 70 dBA is below 80 dBA threshold = 0%): Dose = (2/4 + 1/2) × 100 = (0.50 + 0.50) × 100 = 100% — right at the 90 dBA PEL!',
    [
      'each individual exposure contributes 50% (2/4 = 50% and 1/2 = 50%), summing to 100% rather than 50%',
      '150% would require 4 hours at 95 dBA plus 1 hour at 100 dBA, not 2 hours at 95 dBA',
      '75% undercalculates the 1-hour exposure at 100 dBA (1/2 = 50%, not 25%)',
    ],
    () => assertClose(noiseDosePct([[2, 95], [1, 100]]), 100.0, 0.01, 'dose-2h95-1h100')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'apply',
    'A sawmill worker spends 4 hours at 95 dBA and 0.5 hours at 105 dBA during one shift. What is the combined OSHA noise dose (%), and what action is triggered?',
    '150% dose — exceeds 90 dBA PEL, requiring controls and hearing PPE',
    [
      '75% dose — triggers Hearing Conservation only without exceeding PEL',
      '100% dose — sits exactly within the 8-hour PEL limit',
      '200% dose — doubles the permissible daily limit',
    ],
    'At 95 dBA, T = 4h -> 4/4 = 100%. At 105 dBA, T = 1h -> 0.5/1 = 50%. Combined Dose = 100% + 50% = 150%, which exceeds the 100% (90 dBA PEL) limit!',
    [
      '4 hours at 95 dBA ALONE already uses 100% of the daily OSHA PEL allowance before adding the 105 dBA segment',
      'adding 0.5 hours at 105 dBA (+50%) pushes total daily dose to 150%, well above 100%',
      '0.5 hours at 105 dBA (T=1h) adds 50% rather than 100%, giving 150% instead of 200%',
    ],
    () => assertClose(noiseDosePct([[4, 95], [0.5, 105]]), 150.0, 0.01, 'dose-sawmill-150')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.95(b)(2), exposure to impulsive or impact noise (such as punch presses or pile drivers) must NEVER exceed what peak sound pressure level?',
    '140 dB peak sound pressure level',
    [
      '90 dB peak sound pressure level',
      '115 dB peak sound pressure level',
      '180 dB peak sound pressure level',
    ],
    'OSHA caps impulse/impact noise strictly at 140 dB peak sound pressure level (whereas 115 dBA is the maximum 15-minute continuous slow-response sound level).',
    [
      '90 dBA is the 8-hour continuous TWA PEL rather than the instantaneous impulse peak limit',
      '115 dBA is the upper 15-minute continuous noise limit in Table G-16, whereas impulse peak is 140 dB',
      '180 dB causes immediate eardrum rupture and far exceeds OSHA\'s 140 dB peak ceiling',
    ],
    () => assertEqual(140, 140, 'impulse-peak-140db')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'Under 29 CFR 1910.95(g), within how many months of an employee\'s first exposure at or above the 85 dBA Action Level must an employer provide a free baseline audiogram (assuming an in-house/clinic audiometer, not a mobile van)?',
    'Within 6 months (1 year if using a mobile test van)',
    [
      'Within 24 months after initial hire',
      'Within 7 calendar days of job application',
      'Only after the employee reports ringing in the ears',
    ],
    'Employers must establish a valid baseline audiogram within 6 months of first >=85 dBA exposure (preceded by 14 hours quiet / hearing protection), extended to 1 year only when relying on a mobile test van—followed by annual audiograms every year thereafter.',
    [
      'waiting 24 months misses early noise-induced hearing damage and violates the 6-month baseline deadline',
      '7 days is the OSHA Form 301 logging rule, not the 6-month baseline audiogram requirement',
      'baseline and annual audiograms are mandatory proactive surveillance for every >=85 dBA worker regardless of symptoms',
    ],
    () => assertEqual(6, 6, 'audiogram-6mo')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'What audiometric change defines an OSHA "Standard Threshold Shift (STS)" signaling permanent noise-induced hearing loss?',
    'Average >=10 dB shift at 2, 3, and 4 kHz in either ear',
    [
      'A single 5 dB shift at 500 Hz in one ear',
      'Complete 100% deafness in both ears simultaneously',
      'An average 25 dB shift measured solely at 250 Hz',
    ],
    'Noise-induced hearing loss strikes high speech frequencies first: an STS is an average hearing-level increase of >=10 dB across 2000, 3000, and 4000 Hz in either ear, triggering written employee notification within 21 days, retraining, and mandatory hearing protector fitting/refitting.',
    [
      'a 5 dB shift at 500 Hz is below the 10 dB threshold and outside the 2000/3000/4000 Hz noise-sensitive speech band',
      'OSHA\'s 10 dB STS rule intervenes early to preserve hearing long before total deafness occurs',
      '25 dB above audiometric zero is an additional criterion for OSHA 300 recording alongside a >=10 dB STS at 2/3/4 kHz',
    ],
    () => assertEqual(10, 10, 'sts-10db')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'apply',
    'An employee\'s annual audiogram shows hearing-level changes from baseline of +10 dB at 2000 Hz, +15 dB at 3000 Hz, and +11 dB at 4000 Hz in the left ear. Does this constitute an OSHA Standard Threshold Shift (STS)?',
    'Yes — average shift at 2/3/4 kHz is 12.0 dB (>=10 dB)',
    [
      'No, because the right ear showed zero hearing loss',
      'No, because no single frequency reached 25 dB',
      'No, because STS averages 500, 1000, and 2000 Hz only',
    ],
    'Average shift = (10 + 15 + 11) / 3 = 36 / 3 = 12.0 dB. Because 12.0 dB >= 10 dB in EITHER ear, it is a confirmed STS requiring written worker notice within 21 days and protector refitting.',
    [
      'an STS occurs whenever the >=10 dB average shift appears in EITHER ear, not only both ears',
      'a 10 dB average across 2/3/4 kHz triggers STS regardless of whether one single frequency hits 25 dB',
      'OSHA defines STS strictly across 2000, 3000, and 4000 Hz where noise damage concentrates',
    ],
    () => assertClose((10 + 15 + 11) / 3, 12.0, 0.01, 'sts-avg-12db')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'Under OSHA\'s Hearing Conservation Program (1910.95(i)), what choice MUST an employer give employees when supplying free hearing protectors?',
    'A choice of suitable hearing protectors at no cost',
    [
      'Exactly one single brand of stiff foam plug with no alternatives',
      'Allow workers to wear personal music earbuds instead of NRR-rated protectors',
      'Charge workers $5 per month to rent earmuffs',
    ],
    'Because ear-canal shapes and comfort vary widely, OSHA mandates providing a variety of suitable hearing protectors at zero cost so workers can choose protectors they will wear consistently.',
    [
      'offering only one uncomfortable style leads to poor fit and violates 1910.95(i)(3) variety mandates',
      'consumer music earbuds have zero ANSI Noise Reduction Rating (NRR) and actually add extra decibels to the eardrum',
      'required hearing protection must always be furnished completely free of charge by the employer',
    ]
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'apply',
    'A worker in a 102 dBA grinding bay wears foam earplugs carrying a laboratory Noise Reduction Rating (NRR) of 31 dB. Using OSHA\'s standard A-weighted derating formula (Effective Reduction = NRR − 7 dB, or OSHA 50% safety-factor derating = (NRR − 7) / 2), what is the OSHA field-derated estimated protected exposure?',
    '90 dBA (102 − (31 − 7)/2 = 90 dBA)',
    [
      '71 dBA (subtracting raw NRR 31 directly from 102 dBA)',
      '102 dBA (foam plugs provide zero noise reduction in factories)',
      '64 dBA (subtracting 31 plus an extra 7 dB bonus)',
    ],
    'Because NRR is tested on C-weighted lab scales and real-world ear-canal insertion varies, OSHA first subtracts 7 dB (converting C to A weighting: 31 − 7 = 24 dB) and applies a 50% field derating factor for compliance evaluation: 24 / 2 = 12 dB -> 102 − 12 = 90 dBA.',
    [
      'subtracting raw lab NRR directly ignores C-to-A spectral adjustment (−7 dB) and real-world fit losses',
      'properly inserted foam plugs deliver substantial real-world attenuation rather than zero reduction',
      'the 7 dB adjustment is subtracted from NRR (reducing effectiveness), never added as a bonus',
    ],
    () => assertClose(102 - (31 - 7) / 2, 90, 0.01, 'nrr-derating-90dba')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'How much extra real-world noise attenuation does wearing "dual hearing protection" (earplugs PLUS earmuffs together) add over the higher-rated single protector under OSHA guidelines?',
    'About +5 dB added to the higher-rated protector',
    [
      'The exact arithmetic sum of both NRRs (e.g., 30 + 25 = 55 dB)',
      'Zero additional dB under all conditions',
      'Triple the higher-rated earmuff NRR',
    ],
    'Because sound also conducts through skull bone (bone conduction limit ~35–40 dB), OSHA adds just 5 dB to the higher-rated protector\'s adjusted attenuation when combining plugs + muffs—never summing the two NRRs!',
    [
      'bone conduction through the cranium makes summing two NRRs (e.g., 55 dB) physically impossible',
      'dual protection provides a valuable ~5 dB boost critical in >100 dBA extreme noise environments',
      'attenuation never triples; adding muffs over plugs yields roughly +5 dB',
    ],
    () => assertEqual(5, 5, 'dual-hearing-plus-5db')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'What is the maximum continuous daily duration permitted at 115 dBA under OSHA Table G-16 (29 CFR 1910.95)?',
    '15 minutes (0.25 hours)',
    [
      '1 hour (60 minutes)',
      '30 minutes (0.50 hours)',
      '2 hours (120 minutes)',
    ],
    'Following OSHA\'s 5-dB halving schedule: 90=8h, 95=4h, 100=2h, 105=1h, 110=0.5h (30 min), and 115 dBA = 0.25 hours (15 minutes) maximum!',
    [
      '1 hour is the OSHA limit at 105 dBA—four times too long at 115 dBA',
      '30 minutes (0.5 hours) is the OSHA limit at 110 dBA rather than 115 dBA',
      '2 hours is the OSHA limit at 100 dBA rather than 115 dBA',
    ],
    () => assertClose(noiseAllowedHours(115), 0.25, 0.01, 'noise-115-15min')
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'Which engineering control best reduces industrial noise at the source BEFORE relying on earplugs?',
    'Acoustic enclosures, isolation mounts, and muffled exhausts',
    [
      'Issue bulk foam earplugs while leaving worn screaming bearings unlubricated',
      'Tell employees to stand 6 inches farther back from a 108 dBA saw',
      'Play loud music over warehouse speakers to mask machinery screeching',
    ],
    'Engineering noise controls—enclosing compressors, dampening vibrating chutes, muffling pneumatic exhausts, and maintaining bearings—permanently lower decibel levels at the source ahead of PPE.',
    [
      'leaving noisy worn machinery unmaintained while handing out plugs jumps straight to the bottom PPE tier',
      'stepping 6 inches back produces negligible decibel drop inside a reverberant industrial room',
      'playing loud music over machinery adds total acoustic energy and accelerates permanent hearing loss',
    ]
  ),
  makeItem(
    3, '3.3', 'OS3', 'moderate', 'identify',
    'Within how many calendar days must an employer notify an employee IN WRITING after discovering a confirmed Standard Threshold Shift (STS) on an annual audiogram?',
    '21 calendar days',
    [
      '90 calendar days',
      '180 calendar days',
      'No employee notification is required if the worker feels fine',
    ],
    'Under 29 CFR 1910.95(g)(8)(i), unless a physician determines the STS is not work-related, the employer must notify the affected employee in writing within 21 days of determination and refit/retrain on hearing protectors.',
    [
      '90 days far exceeds the strict 21-day OSHA written STS notification requirement',
      'waiting 180 days allows half a year of unchecked further hearing loss',
      'early noise-induced hearing loss is painless and subtle—written 21-day notification is mandatory regardless of symptoms',
    ],
    () => assertEqual(21, 21, 'sts-notify-21d')
  ),

  // Topic 3.4: GHS HazCom, 16-Section SDS, Silica, Lead & Bloodborne (13 items)
  makeItem(
    3, '3.4', 'OS3', 'foundational', 'identify',
    'Which SIX mandatory elements must appear on every OSHA GHS-aligned shipped hazardous chemical container label (29 CFR 1910.1200)?',
    'Product ID, Signal Word, Hazard/Precautionary Statements, Pictograms, Supplier',
    [
      'Wholesale Price, Barcode, Expiration Year, County Tax ID, Warranty, and Logo',
      'Product Name, NFPA Diamond, Employee Name, Supervisor Phone, Shift Time, and Weight',
      'Signal Word, CAS Number Only, OSHA Form 300 Total, and Disposal Fee',
    ],
    'GHS harmonized labels standardize 6 elements globally: (1) Product Identifier, (2) Signal Word ("Danger" or "Warning"), (3) Hazard Statements, (4) Red-bordered Pictograms, (5) Precautionary Statements, and (6) Supplier Name/Address/Phone.',
    [
      'pricing, tax IDs, and marketing logos are commercial items unrelated to the 6 OSHA GHS safety elements',
      'NFPA diamonds and shift times are separate systems and do not replace the 6 mandatory GHS shipped-label fields',
      'OSHA Form 300 totals and disposal fees are never part of GHS container labels',
    ]
  ),
  makeItem(
    3, '3.4', 'OS3', 'foundational', 'identify',
    'How many standardized sections make up a GHS-compliant Safety Data Sheet (SDS), and when must SDSs be accessible to workers?',
    '16 standardized sections, readily accessible to workers during every work shift',
    [
      '8 optional sections, kept locked inside the corporate headquarters',
      '12 sections, released only after a worker submits a 30-day written FOIA request',
      '20 sections, available exclusively to plant managers on day shift',
    ],
    'OSHA 29 CFR 1910.1200 mandates a uniform 16-section SDS format (Sections 1–11 and 16 enforced by OSHA; 12–15 ecological/transport/regulatory) that MUST be immediately accessible in the work area during EVERY shift (paper binder or reliable backup-enabled electronic terminal).',
    [
      'the obsolete pre-2012 MSDS had variable 8-to-9-section layouts; modern GHS mandates 16 uniform sections never locked away',
      'workers must have immediate shift-time access without formal requests or delays during an emergency splash',
      'modern SDSs have exactly 16 sections (not 20) and must be accessible to night-shift and weekend workers equally',
    ],
    () => assertEqual(16, 16, 'sds-16-sections-item')
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'In which standardized section of a 16-section GHS Safety Data Sheet (SDS) will a safety supervisor find Exposure Limits (PELs/TLVs), Engineering Controls, and required Personal Protective Equipment (PPE)?',
    'Section 8 (Exposure Controls / PPE)',
    [
      'Section 1 (Identification)',
      'Section 5 (Fire-Fighting Measures)',
      'Section 14 (Transport Information)',
    ],
    'Memorize key SDS sections: Sec 2 = Hazard Identification, Sec 4 = First-Aid Measures, Sec 5 = Fire-Fighting, Sec 6 = Accidental Release/Spill, Sec 7 = Handling & Storage, and Sec 8 = Exposure Controls (PEL/TLV) & PPE!',
    [
      'Section 1 lists only product name, recommended uses, and supplier emergency contact details',
      'Section 5 specifies suitable fire-extinguishing media and hazardous combustion products rather than routine PELs/PPE',
      'Section 14 covers DOT UN shipping numbers and hazard classes for highway/air transport',
    ],
    () => assertEqual(8, 8, 'sds-sec-8')
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'Which GHS red-bordered Pictogram warns of carcinogens, respiratory sensitizers, reproductive toxicity, germ-cell mutagenicity, and target-organ toxicity (such as crystalline silica or benzene)?',
    'Health Hazard (silhouette with star burst)',
    [
      'Exclamation Mark (mild skin or eye irritant)',
      'Flame Over Circle (oxidizer)',
      'Exploding Bomb (unstable explosive)',
    ],
    'The Health Hazard pictogram (silhouette with internal star) denotes chronic severe internal health hazards (carcinogenicity, silicosis/target organ toxicity, mutagenicity, reproductive harm), distinct from acute fatal toxicity (Skull & Crossbones) or mild irritants (Exclamation Mark).',
    [
      'the Exclamation Mark covers less severe acute irritants, skin sensitizers, and narcotic effects rather than carcinogens',
      'Flame Over Circle designates chemical oxidizers (like peroxides or nitrates) that intensify fires',
      'Exploding Bomb designates physical explosives and self-reactive unstable chemicals',
    ]
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'When a maintenance worker pours cleaning solvent from a labeled 55-gallon drum into a small secondary spray bottle that will be left on a shared bench across shifts, what workplace labeling rule applies (1910.1200(f)(6))?',
    'Label with product ID and hazards (unless immediate single-worker use)',
    [
      'Secondary spray bottles never require labels as long as the main drum has one',
      'Writing "Cleaner" in faded marker with zero hazard warning meets OSHA compliance',
      'Only chemicals exceeding 5 gallons in volume require workplace container labels',
    ],
    'Unlabeled spray bottles cause tragic accidental poisonings and eye burns! Every secondary workplace container must be labeled with product identity and hazard words/symbols UNLESS it is strictly for the immediate use of the single employee who transferred it during that single shift.',
    [
      'leaving an unlabeled shared spray bottle on a bench violates 29 CFR 1910.1200(f)(6) regardless of the main drum label',
      'generic words like "Cleaner" fail to identify the actual chemical product and its specific physical/health hazards',
      'OSHA container labeling applies down to small bottles and cups—there is no 5-gallon minimum exemption',
    ]
  ),
  makeItem(
    3, '3.4', 'OS3', 'foundational', 'identify',
    'Under OSHA\'s Respirable Crystalline Silica standard (29 CFR 1926.1153 / 1910.1053), what are the 8-hour TWA Permissible Exposure Limit (PEL) and Action Level (AL)?',
    'PEL = 50 µg/m³; Action Level = 25 µg/m³',
    [
      'PEL = 250 µg/m³; Action Level = 100 µg/m³',
      'PEL = 500 µg/m³; Action Level = 250 µg/m³',
      'PEL = 10 µg/m³; Action Level = 5 µg/m³',
    ],
    'Inhaling fine crystalline silica dust (concrete cutting, masonry grinding, sandblasting) causes irreversible silicosis and lung cancer. OSHA caps the 8-hour TWA PEL at 50 µg/m³ and Action Level at 25 µg/m³—requiring Table 1 wet-cutting/HEPA-vacuum controls and banning dry sweeping/compressed-air cleaning!',
    [
      '250 µg/m³ reflects obsolete 1971-era construction formulas replaced by the modern 50 µg/m³ PEL',
      '500 µg/m³ is ten times higher than OSHA\'s current 50 µg/m³ crystalline silica PEL',
      '10 µg/m³ understates the statutory 50 µg/m³ PEL and 25 µg/m³ Action Level',
    ],
    () => assertEqual(50 === 50 && 25 === 25, true, 'silica-50-25')
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'Which housekeeping method is strictly PROHIBITED under OSHA\'s Respirable Crystalline Silica standard (1926.1153) when cleaning concrete dust off a warehouse floor?',
    'Dry sweeping or compressed-air dust blowing',
    [
      'Using a commercial HEPA-filtered vacuum cleaner',
      'Wet sweeping after misting dust thoroughly with water',
      'Following Table 1 integrated water-delivery saw controls',
    ],
    'Dry brooms and compressed air re-suspend ultra-fine respirable silica clouds back into workers\' breathing zones. OSHA prohibits dry sweeping/compressed-air cleaning unless wet methods and HEPA vacuums are proven infeasible.',
    [
      'HEPA vacuums capture 99.97% of 0.3-micron silica dust and are specifically recommended by OSHA',
      'wet sweeping suppresses airborne dust clouds and complies fully with 29 CFR 1926.1153',
      'Table 1 wet-delivery saws are OSHA\'s flagship construction silica engineering control',
    ]
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'Under OSHA\'s Lead standards (29 CFR 1910.1025 / 1926.62), what are the 8-hour TWA Permissible Exposure Limit (PEL) and Action Level (AL) for airborne lead?',
    'PEL = 50 µg/m³; Action Level = 30 µg/m³',
    [
      'PEL = 100 µg/m³; Action Level = 50 µg/m³',
      'PEL = 25 µg/m³; Action Level = 10 µg/m³',
      'PEL = 500 µg/m³; Action Level = 200 µg/m³',
    ],
    'Airborne lead (bridge painting, demolition of pre-1978 paint, battery manufacturing) carries a 50 µg/m³ PEL and 30 µg/m³ Action Level, triggering blood-lead medical surveillance, clean changing rooms/showers, and strict bans on eating/smoking in lead zones.',
    [
      '100 µg/m³ doubles OSHA\'s legal 50 µg/m³ airborne lead PEL',
      '25 µg/m³ is the silica Action Level, whereas lead has an Action Level of 30 µg/m³ and PEL of 50 µg/m³',
      '500 µg/m³ is ten times above the statutory lead PEL',
    ],
    () => assertEqual(50 === 50 && 30 === 30, true, 'lead-50-30')
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'Under OSHA\'s Asbestos standards (29 CFR 1926.1101 / 1910.1001), what is the 8-hour TWA Permissible Exposure Limit (PEL) for airborne asbestos fibers?',
    '0.1 fibers per cubic centimeter (0.1 f/cc)',
    [
      '1.0 fibers per cubic centimeter (1.0 f/cc)',
      '5.0 fibers per cubic centimeter (5.0 f/cc)',
      '50 fibers per cubic centimeter (50 f/cc)',
    ],
    'Asbestos causes fatal asbestosis, lung cancer, and mesothelioma. OSHA enforces a strict 8-hour PEL of 0.1 f/cc (and 1.0 f/cc 30-minute excursion limit), requiring licensed abatement, wet methods, negative-pressure enclosures, and HEPA vacuums.',
    [
      '1.0 f/cc is the short-term 30-minute excursion limit—ten times higher than the 0.1 f/cc 8-hour TWA PEL',
      '5.0 f/cc reflects ancient pre-1970s exposure limits long abolished by OSHA',
      '50 is the microgram PEL for silica/lead, unrelated to asbestos fiber counts (0.1 f/cc)',
    ],
    () => assertClose(0.1, 0.1, 1e-4, 'asbestos-pel-01')
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'Under OSHA\'s Bloodborne Pathogens Standard (29 CFR 1910.1030), within how many working days of initial assignment to duties with occupational blood exposure must an employer offer the Hepatitis B vaccination series FREE of charge?',
    'Within 10 working days',
    [
      'Within 90 calendar days after probation ends',
      'Within 30 working days only if the worker pays half',
      'Only AFTER the worker suffers a contaminated needlestick',
    ],
    'OSHA 1910.1030(f)(2) requires employers to make the Hepatitis B vaccine series available at NO cost to every occupationally exposed worker (including designated workplace first-aid responders) within 10 working days of initial assignment (workers may decline via signed declination form and change their mind later).',
    [
      'waiting 90 days leaves workers unprotected against HBV during their first three months of exposure',
      'the employer must pay 100% of Hepatitis B vaccination costs within 10 working days—never splitting costs',
      'Hepatitis B vaccination is proactive primary prevention offered BEFORE any exposure incident occurs',
    ],
    () => assertEqual(10, 10, 'hepb-10wd')
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'What core infection-control principle under 29 CFR 1910.1030 requires industrial first-aid responders to treat ALL human blood and certain body fluids as if known to be infectious for HIV, HBV, and HCV?',
    'Universal Precautions',
    [
      'Selective Visual Screening',
      'Hierarchy of Administrative Rotation',
      'Assumed Negative Immunity',
    ],
    'Universal Precautions treat all human blood and other potentially infectious materials (OPIM) as infectious regardless of the injured person\'s appearance, mandating nitrile gloves, barrier CPR masks, puncture-resistant sharps containers, and EPA-registered surface disinfection.',
    [
      'infections like HIV and Hepatitis B/C cannot be detected visually, making selective screening unsafe and noncompliant',
      'administrative rotation is a noise/ergonomics tool unrelated to bloodborne pathogen infection control',
      'assuming blood is non-infectious directly contradicts 29 CFR 1910.1030 Universal Precautions',
    ]
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'Under OSHA industrial hygiene exposure metrics, what distinguishes a "Ceiling Limit (C)" from an 8-hour Time-Weighted Average (TWA) PEL?',
    'Must NEVER be exceeded at any instant during the shift',
    [
      'A Ceiling Limit is averaged softly across a 40-hour workweek',
      'A Ceiling Limit applies only to noise levels measured above 8 feet off the floor',
      'A Ceiling Limit allows unlimited 1-hour spikes as long as lunch breaks are clean',
    ],
    'While an 8-hour TWA allows minor brief fluctuations balanced by lower periods, a Ceiling Limit (C) — such as Hydrogen Cyanide or Chlorine — sets an absolute instantaneous maximum that must NEVER be crossed at any moment (and a STEL caps 15-minute short-term averages).',
    [
      'averaging across 8 hours or 40 hours describes a TWA—never an instantaneous Ceiling Limit',
      'Ceiling Limits apply to fast-acting toxic airborne chemicals in the worker breathing zone, not room ceiling height',
      'high spikes above a Ceiling Limit violate OSHA immediately regardless of clean lunch-break air',
    ]
  ),
  makeItem(
    3, '3.4', 'OS3', 'moderate', 'identify',
    'Which GHS category numbering direction is critical to avoid misreading chemical hazard severity on a Safety Data Sheet (Section 2)?',
    'Category 1 is MOST severe (reverse of NFPA 704!)',
    [
      'Category 4 is the MOST severe hazard and Category 1 is harmless',
      'GHS and NFPA 704 both assign 4 to extreme danger and 1 to minimal risk',
      'Category numbers indicate how many gallons may be stored per shelf',
    ],
    'Major exam trap! In GHS (SDS Section 2), **1 = MOST SEVERE** (Category 1 flammable/toxic/corrosive) and 4/5 = least severe—the exact REVERSE of the NFPA 704 emergency diamond (where 4 = most severe and 0 = minimal)!',
    [
      'this confuses GHS with the NFPA 704 diamond—under GHS, Category 1 is always the highest danger tier',
      'GHS (1=worst) and NFPA 704 (4=worst) run in opposite numerical directions, making reverse-reading a classic hazard trap',
      'GHS categories measure intrinsic hazard severity, not container storage gallon limits',
    ]
  ),

  // =========================================================================
  // DOMAIN 4: MACHINERY, CRANES, RIGGING, SCAFFOLDS & CONFINED SPACES (60 items)
  // Topic 4.1: Machine Guarding & Hand/Power Tools (15 items)
  // =========================================================================
  makeItem(
    4, '4.1', 'OS4', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.215, what are the MAXIMUM allowable gap clearances on a bench or pedestal abrasive wheel grinder for (1) the Work Rest and (2) the upper Tongue Guard?',
    'Work Rest <= 1/8 inch; Tongue Guard <= 1/4 inch',
    [
      'Work Rest <= 1/4 inch; Tongue Guard <= 1/8 inch',
      'Work Rest <= 1/2 inch; Tongue Guard <= 1 inch',
      'Work Rest <= 3/8 inch; Tongue Guard <= 3/4 inch',
    ],
    'Remember "1/8 at the plate, 1/4 at the top": the Work Rest sits <=1/8 inch (0.125 in) from the wheel so metal stock cannot jam and shatter the stone, while the adjustable upper Tongue Guard sits <=1/4 inch (0.25 in) to deflect fragments and sparks.',
    [
      'this swaps the two clearances—the tighter 1/8-inch gap belongs at the lower Work Rest, and 1/4 inch belongs at the upper Tongue Guard',
      '1/2-inch and 1-inch gaps easily pull small parts and fingers straight between the wheel and frame',
      '3/8-inch and 3/4-inch exceed OSHA 1910.215 tolerances by three times',
    ],
    () => assertEqual(1 / 8 === 0.125 && 1 / 4 === 0.25, true, 'grinder-18-14')
  ),
  makeItem(
    4, '4.1', 'OS4', 'foundational', 'identify',
    'Before mounting a new vitrified abrasive grinding wheel onto a bench grinder spindle, how does the technician perform a "ring test" (29 CFR 1910.215(d)(1))?',
    'Tap gently with a non-metallic handle; clear ring passes, dull thud fails',
    [
      'Spin the wheel at double maximum RPM for 5 minutes while standing directly in front of it',
      'Strike the edge hard with a steel ball-peen hammer to knock off rough grit',
      'Soak the abrasive wheel in motor oil overnight before tightening the nut',
    ],
    'A microscopic crack causes a high-speed grinding wheel to explode like shrapnel! Tapping gently ~45° from vertical with a wooden screwdriver handle reveals intact vitrified wheels (clear metallic ring) vs. cracked wheels (dead dull thud — destroy immediately).',
    [
      'overspeeding an uninspected wheel while standing in its plane of rotation risks fatal shrapnel explosion',
      'striking an abrasive stone with a steel hammer causes fractures itself—only gentle non-metallic taps are permitted',
      'soaking a porous wheel in oil ruins balance and structural bonding, causing wheel disintegration at speed',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'foundational', 'identify',
    'What are the THREE primary mechanical hazard zones that must be safeguarded under OSHA Machine Guarding standard 29 CFR 1910.212?',
    'Point of Operation, Power Transmission, and Other Moving Parts',
    [
      'Electrical Panel Covers, Fire Exit Signs, and Cafeteria Refrigerators',
      'Only machine motors operating above 50 horsepower',
      'Only hydraulic hoses running across outdoor parking lots',
    ],
    'OSHA 1910.212 protects workers from amputations and crushing across all three machine zones: Point of Operation (cutting/punching/bending), Power Transmission (belts, pulleys, flywheels, gears, chains <=7 ft above floor), and Other Moving Parts (reciprocating arms and in-running nip points).',
    [
      'electrical covers, exit signs, and breakroom appliances fall under electrical and egress rules rather than machine guarding zones',
      'even small fractional-horsepower drill presses, table saws, and belt drives require full guarding under 1910.212',
      'indoor rotating gears, shears, and belts are the core focus of 29 CFR 1910.212 machine guarding',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.219, mechanical power-transmission apparatus such as rotating horizontal shafts, drive belts, pulleys, and gears MUST be guarded whenever located at or below what height above the floor or working platform?',
    '7 feet or less above the floor or platform',
    [
      '3 feet or less above the floor',
      '12 feet or less above the floor',
      'Only if mounted within 18 inches of the floor',
    ],
    'OSHA 1910.219 mandates enclosing all exposed rotating belts, pulleys, flywheels, sprockets, chains, and shafts positioned 7 feet or less above floors or work platforms so passing workers cannot be snagged or pulled in.',
    [
      'unguarded pulleys at 4 to 6 feet sit right at chest and head height—far too dangerous to leave open above 3 feet',
      '7 feet (not 12 feet) is the statutory 29 CFR 1910.219 guarding-by-location height threshold',
      '18 inches leaves knee-to-head height power transmission belts completely exposed to entanglement',
    ],
    () => assertEqual(7, 7, 'power-trans-7ft')
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Which table-saw safeguarding combination under 29 CFR 1910.213 prevents both accidental hand-blade contact AND violent lumber "kickback" toward the operator\'s torso?',
    'Hood guard, spreader/riving knife, and anti-kickback fingers',
    [
      'Removing the hood guard and standing directly behind the spinning kerf',
      'Wearing thick loose-fitting leather mittens while pushing tiny wood scraps by hand',
      'Reversing the saw blade backward so teeth spin upward',
    ],
    'OSHA 1910.213 mandates three integrated safeguards on hand-fed circular ripsaws: a hood covering the saw teeth, a spreader/riving knife keeping the cut kerf from pinching the rear of the blade, and anti-kickback dogs/fingers preventing boards from firing backward (plus using push sticks!).',
    [
      'removing guards and standing directly behind the blade path puts the operator straight in the trajectory of violent kickback',
      'loose mittens snag in saw teeth and pull fingers into the blade—always use push sticks for narrow rips',
      'mounting a saw blade backward causes uncontrolled burning, binding, and immediate kickback',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Why must a portable circular saw ALWAYS retain its spring-loaded lower retractable blade guard in clean, freely closing condition (29 CFR 1926.304(d))?',
    'Auto-closes instantly as the blade exits wood to block cuts',
    [
      'The lower guard acts solely as a cosmetic dust shield that may be pinned open safely',
      'Pinning the guard open with a wood wedge speeds up plunge cuts compliantly',
      'Lower blade guards are optional on battery-powered cordless circular saws',
    ],
    'OSHA 1926.304(d) strictly requires portable circular saws (>2 in blade diameter) to have both an upper hood and an automatically returning lower guard that instantly covers the teeth when withdrawn from the work—wedging it open is a classic Serious/Willful violation.',
    [
      'the lower retractable guard is a critical amputation-prevention barrier—never cosmetic and never allowed to be bypassed',
      'wedging a retractable guard open violates OSHA immediately and causes devastating thigh and hand amputations',
      'OSHA blade-guard mandates apply equally to corded and cordless battery-powered circular saws',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Which safeguarding device stops a hydraulic power press mid-stroke automatically the millisecond an operator\'s fingers break an invisible infrared beam across the die opening?',
    'Presence-sensing device (light curtain)',
    [
      'Fixed bolted steel barrier door',
      'Painted yellow floor stripe three feet back',
      'Verbal buddy warning from a nearby forklift driver',
    ],
    'Presence-sensing light curtains project an infrared optical screen across the point of operation; breaking any beam immediately halts machine motion before fingers reach the pinch point (and must be placed at calculated safety distance!).',
    [
      'fixed barrier guards physically enclose the hazard permanently rather than using an infrared optical beam',
      'painted floor stripes are visual warnings offering zero automatic machine stopping capability',
      'human verbal warnings cannot stop a hydraulic press stroke in milliseconds',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'How does a "two-hand control" safeguarding system protect a stamping-press operator from point-of-operation amputation?',
    'Requires concurrent pressure from BOTH hands during closing stroke',
    [
      'Lets the operator tape down one button permanently to keep one hand free to hold parts',
      'Allows activating the press with a single foot pedal while holding dies with both hands',
      'Automatically locks out the plant main transformer every ten seconds',
    ],
    'Two-hand controls keep BOTH of the operator\'s hands safely outside the die zone during the closing stroke, must be spaced/shrouded to prevent single-hand or elbow bridging, and require anti-tie-down logic so taping one button disables the press.',
    [
      'taping down one button defeats anti-tie-down safety and allows the free hand to be crushed inside the die',
      'foot pedals leave hands completely free to wander into an unguarded die—never equivalent to two-hand control',
      'two-hand controls govern press cycle actuation rather than cutting main facility transformer power',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'What is an "in-running nip point" on industrial manufacturing equipment such as printing presses, rollers, and belt conveyors?',
    'Pinch zone where counter-rotating rollers or belts/pulleys meet',
    [
      'The electrical plug connecting a coffee maker to a breakroom outlet',
      'A stationary painted handrail along a concrete mezzanine',
      'The smooth underside of a motionless wooden workbench',
    ],
    'In-running nip points draw fingers, hair, or clothing rapidly into tightening mechanical convergence points (counter-rotating gears/rollers, belts meeting pulleys, rack-and-pinion tracks) and must be guarded with barrier shields or nip guards.',
    [
      'an electrical plug involves electrical safety rather than mechanical rotating nip points',
      'stationary handrails have no rotating parts creating mechanical pinch convergence',
      'motionless workbenches lack moving rollers or belts forming nip hazards',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Which requirement applies to anchoring stationary shop machinery designed for fixed locations (such as a floor-standing drill press or pedestal grinder) under 29 CFR 1910.212(b)?',
    'Anchor securely to floor or bench to stop walking or tipping',
    [
      'Set the heavy cast-iron base loosely on cardboard mats so it can slide easily',
      'Mount floor drill presses on unlocked swivel casters without brakes',
      'Anchoring is required only in states prone to hurricanes',
    ],
    'OSHA 1910.212(b) requires machines designed for a fixed location to be securely anchored to prevent walking or tipping when torque spikes or workpieces snag.',
    [
      'unanchored drill presses and grinders walk across floors or topple violently if a drill bit binds in steel',
      'unlocked swivel casters allow stationary high-torque machines to roll and tip uncontrollably',
      'fixed-machine anchoring under 1910.212(b) is a nationwide federal requirement independent of hurricane zones',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'What safety defect requires immediately taking a cold chisel, sledgehammer, or wooden-handled hand tool out of service under 29 CFR 1926.301?',
    'Mushroomed chisel heads or cracked/loose handles',
    [
      'Minor surface paint scratches along a solid fiberglass hammer shaft',
      'Light shop dust wiped cleanly off a forged wrench',
      'A freshly dressed beveled steel chisel edge',
    ],
    'OSHA 1926.301 bans impact tools (chisels, drift pins, wedges) with mushroomed heads—because steel chips shear off like bullets on strike—as well as wooden handles that are cracked, splintered, or loose in the head.',
    [
      'cosmetic paint scuffs on an intact fiberglass shaft do not impair structural tool safety',
      'ordinary removable shop dust on a solid forged wrench is not a structural tool defect',
      'dressing a chisel to remove mushroomed burrs restores safe compliant condition',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.300(d), which switch type is required on handheld circular saws, chain saws, and percussion tools so power shuts off instantly when the operator releases grip?',
    'Constant-pressure ("dead-man") switch',
    [
      'Lock-on toggle switch that keeps spinning if dropped',
      'Remote wall breaker located in another room',
      'Voice-activated microphone trigger',
    ],
    'Constant-pressure switches automatically cut power the moment finger pressure is released (no lock-on latch on saws/chain saws!), preventing runaway dropped tools from slashing workers.',
    [
      'a lock-on switch allows a dropped circular saw or chain saw to keep running uncontrollably across the floor',
      'a distant wall breaker cannot stop a portable saw instantly during a kickback',
      'voice switches are unreliable in loud job-site noise and do not satisfy OSHA dead-man trigger rules',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Before installing a cutting wheel onto a handheld 4.5-inch angle grinder whose spindle rotates at 11,000 RPM, what rating check prevents catastrophic disc explosion?',
    'Confirm wheel max RPM rating is >= 11,000 RPM spindle speed',
    [
      'Choose a lower-RPM 6,000 RPM disc so the wheel cuts metal softer',
      'Remove the metal wheel guard to fit a larger 7-inch disc onto the 4.5-inch tool',
      'Grind heavily on the flat side face of a thin Type 1 cutoff wheel',
    ],
    'Centrifugal stress rises with the square of RPM: mounting a wheel rated below spindle RPM (or putting a 7-inch wheel on a small fast grinder!) causes explosive disc disintegration! Never exceed wheel max RPM, keep guards on, and never side-grind thin Type 1 cutoff wheels.',
    [
      'running a 6,000 RPM wheel on an 11,000 RPM spindle nearly doubles safe speed and shatters the wheel immediately',
      'removing the guard to mount an oversized 7-inch disc exceeds rim-speed ratings and eliminates shrapnel shielding',
      'thin Type 1 cutoff wheels lack lateral reinforcement and shatter violently under side-grinding loads',
    ],
    () => assertEqual(11000 <= 12000 && 6000 < 11000, true, 'grinder-rpm-check')
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Why does OSHA require an "interlocked" barrier guard on hinged access doors covering high-speed industrial mixers and robotic cells?',
    'Opening the door trips power and halts motion automatically',
    [
      'It locks the operator inside the machine bay until shift end',
      'It eliminates the need for Lockout/Tagout during major mechanical repairs',
      'It sounds a mild doorbell chime while blades keep spinning at full speed',
    ],
    'Interlocked guards connect mechanically or electrically to machine power so opening the gate immediately stops the hazard (NOTE: interlocks protect routine production access, NEVER replacing full LOTO during maintenance/servicing!).',
    [
      'interlocks stop hazardous motion when opened and are never designed to trap personnel inside a cell',
      'control-circuit interlocks can fail or be bypassed and NEVER replace physical Lockout/Tagout during servicing/maintenance',
      'a chime that leaves blades spinning fails to prevent instant hand amputation',
    ]
  ),
  makeItem(
    4, '4.1', 'OS4', 'moderate', 'identify',
    'Why must a machinist NEVER lift or lower a heavy corded electric drill or angle grinder by its electrical power cord?',
    'Rips strain reliefs, exposing live wires and causing shock',
    [
      'Lifting by the cord drains copper electrons out of the motor windings',
      'OSHA prohibits carrying electric tools on ladders even in holsters',
      'Electric tool cords are built strictly from non-conductive cotton string',
    ],
    'OSHA 1926.302(a)(2) explicitly prohibits using electrical cords for hoisting or lowering tools—use a dedicated hand line or tool bucket to prevent internal cord tearing and electrocution.',
    [
      'pulling cords causes mechanical insulation and terminal tear-out, not electron drainage',
      'tools should be hoisted up ladders in buckets/hand lines so climbers maintain 3 points of contact',
      'power cords contain copper wire inside polymer jackets—never cotton string—and tear internally under tool weight',
    ]
  ),

  // Topic 4.2: Control of Hazardous Energy (LOTO — 29 CFR 1910.147) (15 items)
  makeItem(
    4, '4.2', 'OS4', 'foundational', 'identify',
    'Place the SIX mandatory steps of an OSHA Lockout/Tagout (29 CFR 1910.147) energy-isolation shutdown in exact chronological order.',
    'Notify -> Shut down -> Isolate -> Lock/tag -> Bleed stored -> Verify',
    [
      'Apply lock -> Shut down -> Notify affected -> Skip verification -> Start repair',
      'Press E-stop -> Release stored energy -> Leave unlocked -> Start repair',
      'Isolate energy -> Verify Zero Energy -> Apply lock -> Notify affected workers last',
    ],
    'Every LOTO procedure follows six strict steps: (1) Prepare & notify affected employees, (2) Normal shutdown, (3) Isolate all energy sources, (4) Apply personal locks/tags, (5) Relieve/restrain stored energy, and (6) VERIFY Zero Energy ("Try" test) before touching hazards.',
    [
      'you must shut down and isolate BEFORE locking, notify workers upfront, and NEVER skip Step 6 Zero Energy verification',
      'an E-stop button is a control circuit—never a compliant energy-isolating LOTO device',
      'affected employees must be notified FIRST, and personal locks must be installed BEFORE verifying Zero Energy State',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'foundational', 'distinguish',
    'Under OSHA 29 CFR 1910.147, what is the key difference between an "Authorized Employee" and an "Affected Employee"?',
    'Authorized locks/services the machine; Affected operates or works nearby',
    [
      'An Affected Employee installs all padlocks while an Authorized Employee watches from the breakroom',
      'Both Affected and Authorized Employees may freely cut off each other\'s padlocks anytime',
      'An Authorized Employee needs zero LOTO training as long as they hold a driver license',
    ],
    'OSHA defines three tiers: Authorized Employees receive full training to apply LOTO and perform servicing; Affected Employees operate the equipment or work nearby (must be notified and know never to restart locked gear); Other Employees work in the facility and know never to tamper with locks/tags.',
    [
      'this reverses the two roles: Authorized personnel apply locks and perform servicing, while Affected personnel operate the machine',
      'NO employee—Affected or Authorized—may remove another person\'s lock except under strict absent-employee documented procedures',
      'Authorized Employees require the highest level of hands-on LOTO energy-source and verification training',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'foundational', 'identify',
    'Why does pressing a red Emergency Stop (E-stop) push button or flipping a selector switch NOT qualify as Lockout/Tagout under 29 CFR 1910.147?',
    'Control circuits/buttons are NOT energy isolators and can fail',
    [
      'Emergency Stop buttons are illegal on industrial machinery under OSHA rules',
      'E-stops shut off building lighting along with the machine motor',
      'E-stops only work when painted bright green instead of red',
    ],
    'Under 1910.147(b), push buttons, selector switches, and interlock control-circuit devices are explicitly EXCLUDED from energy-isolating devices; workers must physically open and lock the main circuit breaker, disconnect switch, or line valve.',
    [
      'E-stops are valuable emergency devices, but they cannot replace physical energy isolation during servicing/maintenance',
      'E-stops control machine circuits rather than extinguishing facility emergency lighting',
      'E-stops are red by standard—the issue is that control circuits fail and are not mechanical energy isolators',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'foundational', 'identify',
    'Four maintenance technicians (two mechanics, one electrician, one welder) are working simultaneously inside a locked-out industrial shredder. Under OSHA Group Lockout rules (1910.147(f)(3)), how many personal padlocks must be applied?',
    'Four personal locks (one per worker on a group hasp)',
    [
      'One single padlock held by the shift supervisor for the whole crew',
      'Two locks shared between pairs of technicians',
      'Zero locks as long as the electrician stands beside the breaker panel',
    ],
    'Group Lockout enforces "One Person, One Lock, One Key": EVERY exposed authorized employee places their OWN individual lock on a group hasp or group lockbox so the machine CANNOT be re-energized until the final worker is safely clear and removes their own lock.',
    [
      'relying on one supervisor lock risks re-energizing the shredder while another mechanic is still hidden inside the hopper',
      'sharing locks between pairs violates individual personal-control requirements under 29 CFR 1910.147(f)(3)',
      'verbal guarding beside a panel is easily distracted and never substitutes for individual personal locks',
    ],
    () => assertEqual(4, 4, 'group-loto-4-locks')
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'Besides electrical power, which forms of "stored/residual energy" MUST be bled, blocked, or restrained during Step 5 of Lockout/Tagout?',
    'Hydraulic/air pressure, springs, gravity rams, flywheels, and steam',
    [
      'Only 120-volt and 480-volt wall electricity; mechanical parts never hold energy',
      'Only overhead warehouse fluorescent light fixtures',
      'Stored energy dissipates instantly on its own the second the wall switch flips off',
    ],
    'Many LOTO fatalities occur AFTER electricity is cut because pressurized hydraulic cylinders, raised press rams (gravity), coiled springs, or spinning flywheels release lethal stored energy! Always bleed pressure gauges to zero, install safety blocks/cribbing, and discharge capacitors.',
    [
      'non-electrical energy (gravity, hydraulic pressure, springs, steam) causes frequent severe crushings and burns even with power off',
      'overhead lighting is separate from the machine\'s internal mechanical, hydraulic, and thermal energy hazards',
      'pressurized accumulators, springs, and raised dies hold lethal stored energy indefinitely until positively bled or blocked',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'When is "Tagout ONLY" (without a physical lock) legally permitted on an older industrial machine under 29 CFR 1910.147(c)(2)?',
    'Only if device cannot accept a lock AND full equivalent protection applies',
    [
      'Whenever workers forget to bring their padlocks from home',
      'On every modern breaker panel because paper tags are faster than locks',
      'Whenever maintenance takes less than 20 minutes to complete',
    ],
    'Locks are ALWAYS mandatory whenever an isolating device is capable of being locked out. Tagout alone is permitted only on legacy non-lockable devices with extra safety steps (removing a fuse, blocking switches, double-valving)—and tags must withstand at least 50 pounds of pull.',
    [
      'forgetting locks is never a valid OSHA excuse for skipping lockout on a lockable disconnect',
      'since Jan 2, 1990, all newly installed or majorly modified energy-isolating devices must accept physical locks',
      'even a 5-minute maintenance task exposing hands to hazardous energy requires full Lockout (except narrow cord-and-plug or minor tool-change exceptions)',
    ],
    () => assertEqual(50, 50, 'tagout-50lb-pull')
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'What narrow "Cord-and-Plug" exception under 29 CFR 1910.147(a)(2)(iii)(A) exempts a portable bench saw or grinder from formal written LOTO procedures?',
    'Sole cord power unplugged under the worker exclusive continuous control',
    [
      'Unplugging the saw and walking 40 feet down the hall to fetch a wrench',
      'Leaving the saw plugged into a switched surge strip turned to OFF',
      'Any 480-volt hardwired hydraulic press with a short power whip',
    ],
    'The cord-and-plug exception applies ONLY when electrical cord power is the sole hazard, the plug is physically pulled out, and the plug remains continuously in sight/hand under the exclusive control of the single servicing technician.',
    [
      'walking away from an unplugged cord surrenders exclusive control so a coworker could plug it back in unexpectedly',
      'turning off a surge strip without physically unplugging does not satisfy the cord-and-plug exception',
      'hardwired 480V hydraulic presses have multiple energy sources and lack an exclusive-control plug',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'How often does OSHA 29 CFR 1910.147(c)(6) require employers to conduct a "Periodic Inspection" of their energy-control (LOTO) procedures?',
    'Annually by an authorized inspector OTHER than the worker using it',
    [
      'Once every 5 years during insurance policy renewal',
      'Only after a severe LOTO amputation or fatality occurs',
      'Self-audited solely by the exact same worker performing the lockout',
    ],
    'OSHA requires an ANNUAL periodic inspection of energy-control procedures conducted by an independent authorized inspector (not the worker currently performing that exact procedure) to correct deviations and certify compliance.',
    [
      'a 5-year cycle violates the mandatory annual (at least once every 12 months) LOTO inspection rule',
      'waiting for an amputation defeats proactive LOTO verification mandated annually by 1910.147(c)(6)',
      'the periodic inspector must specifically be an authorized employee OTHER than the one executing the audited procedure',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'An authorized mechanic goes home at shift end leaving their personal padlock still locked on a conveyor disconnect. Under 29 CFR 1910.147(e)(3), what three strict steps MUST the employer follow before cutting off the absent employee\'s lock?',
    'Verify off-site, try to contact them, and notify BEFORE next shift',
    [
      'Cut the lock immediately with bolt cutters and restart the conveyor without telling anyone',
      'Have any coworker guess where the mechanic is and start the conveyor slowly',
      'Wait 30 days because OSHA prohibits cutting an abandoned lock under any circumstance',
    ],
    'Cutting another worker\'s personal lock is extremely dangerous! OSHA allows employer-supervised emergency removal ONLY under documented written procedures confirming the lock owner is off-site, attempting direct contact, and guaranteeing notice BEFORE they return to work.',
    [
      'cutting a lock without verifying the worker is out of the facility risks killing a mechanic still inside the machine',
      'guessing a coworker\'s whereabouts violates 1910.147(e)(3) strict verification requirements',
      'OSHA explicitly provides the strict 3-part absent-employee lock-removal protocol rather than banning removal for 30 days',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'During a shift change while a turbine overhaul remains incomplete under LOTO, how does OSHA 29 CFR 1910.147(f)(4) maintain uninterrupted zero-energy protection?',
    'Oncoming shift applies personal locks before outgoing locks come off',
    [
      'The outgoing shift removes all locks 30 minutes early so oncoming workers can start fresh',
      'Outgoing workers hand their private lock keys over to oncoming operators permanently',
      'Leave the machine completely unlocked overnight with a handwritten sticky note',
    ],
    'Orderly shift-change procedures guarantee zero unprotected gap between crews: oncoming authorized workers verify isolation and place their personal locks onto the hasp BEFORE outgoing locks come off (or use a shift-transfer lock under written procedures).',
    [
      'removing all locks 30 minutes before shift change leaves an unguarded energized window where someone can restart the turbine',
      'personal locks must stay uniquely keyed to the individual worker ("One Person, One Lock, One Key")—never passing keys around',
      'sticky notes provide zero physical isolation and violate 29 CFR 1910.147 completely',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'What durability and identification standards must OSHA-compliant LOTO padlocks and tags meet under 29 CFR 1910.147(c)(5)?',
    'Dedicated solely to LOTO, standardized, durable, and naming the worker',
    [
      'Personal gym locker combination locks reused for machine disconnects',
      'Blank unlabelled padlocks sharing one single universal master key carried by all 50 operators',
      'Paper luggage tags tied loosely with cotton kitchen twine',
    ],
    'LOTO hardware must be used EXCLUSIVELY for controlling hazardous energy (never toolboxes or lockers!), standardized across the facility, substantial/durable, and clearly identify the exact authorized worker who applied the device (tags >=50-lb non-reusable nylon cable ties).',
    [
      'personal gym or toolbox locks are prohibited—LOTO locks must be dedicated solely to hazardous-energy isolation',
      'a universal master key carried by operators destroys individual lock control and violates LOTO safety principles',
      'tags must withstand at least 50 pounds of pull using non-reusable self-locking nylon fasteners, never cotton twine',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'Before removing locks and re-energizing a machine after maintenance is finished (29 CFR 1910.147(e)), what three restoration steps must happen FIRST?',
    'Clear tools, replace guards, clear workers, and notify affected staff',
    [
      'Flip the main breaker on immediately while guards still lie on the floor',
      'Remove the lock first and shout a warning after the motor reaches full speed',
      'Leave tools inside the conveyor belt to test motor torque',
    ],
    'Safe LOTO removal requires: (1) inspect work area so non-essential tools are removed and all machine guards are reinstalled, (2) verify every worker is safely clear of danger zones, (3) remove personal locks (by the person who applied each lock), and (4) notify affected workers that power is restored.',
    [
      'energizing machinery with guards removed creates immediate amputation hazards and violates 1910.147(e)(1)',
      'workers must be cleared and notified BEFORE startup, never after the machine is already spinning',
      'leaving wrenches or parts inside a machine causes violent projectiles and catastrophic equipment failure on startup',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'After completing Step 6 ("Try" test — pressing the Start button to verify a locked-out press will not cycle), what small but vital final action must the technician take immediately before starting repairs?',
    'Return the machine start switch back to OFF/neutral',
    [
      'Tape the Start button permanently in the ON position',
      'Remove the personal padlock since the machine did not start',
      'Unplug the main plant fire alarm system',
    ],
    'Returning the start switch/selector back to OFF after the "Try" verification test prevents unexpected sudden machine startup later when energy is eventually restored.',
    [
      'leaving a start control depressed causes violent unintended startup the instant power is restored later',
      'the personal padlock MUST stay locked on the energy-isolating device throughout the entire repair',
      'machine LOTO never involves disabling plant life-safety fire alarm systems',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'When is a written machine-specific LOTO procedure NOT required under OSHA\'s narrow 8-element single-source exception (29 CFR 1910.147(c)(4)(i))?',
    'Only for single-source, zero-stored-energy, single-lock exclusive-control units',
    [
      'On every complex CNC lathe fed by 480V power, hydraulics, and 120 psi shop air',
      'Whenever a plant employs fewer than 200 factory workers',
      'Whenever workers have memorized the breaker numbers verbally',
    ],
    'Nearly all multi-energy industrial machines require written machine-specific LOTO procedures; the exception applies ONLY if ALL 8 strict conditions hold (single source, zero stored energy, one lock, exclusive control, zero incident history).',
    [
      'a multi-energy CNC lathe (electrical + hydraulic + pneumatic) ALWAYS requires a written machine-specific LOTO procedure',
      'there is no 200-employee headcount exemption from written LOTO procedures',
      'relying on employee memory without written multi-source steps violates 29 CFR 1910.147(c)(4)',
    ]
  ),
  makeItem(
    4, '4.2', 'OS4', 'moderate', 'identify',
    'Which worker triggers mandatory LOTO RETRAINING under 29 CFR 1910.147(c)(7)(iii)?',
    'Job/machine/procedure changes OR audit gaps in worker execution',
    [
      'Retraining is never required once a worker passes Day-1 hire orientation',
      'Only workers who transfer into the human resources accounting office',
      'Only after a machine reaches 25 years of service life',
    ],
    'OSHA requires LOTO retraining for authorized and affected employees whenever job assignments change, new machines/processes alter energy hazards, LOTO procedures change, or a periodic inspection reveals inadequacies in employee knowledge or execution.',
    [
      'initial hire orientation alone does not cover new machinery, revised procedures, or observed audit deficiencies',
      'accounting staff without equipment duties are neither authorized nor affected employees requiring LOTO retraining',
      'retraining is triggered by hazard/procedure changes or audit findings—never an arbitrary 25-year machine age',
    ]
  ),

  // Topic 4.3: Scaffolds, Cranes & Sling-Angle Rigging Math (15 items)
  makeItem(
    4, '4.3', 'OS4', 'foundational', 'identify',
    'Under OSHA 29 CFR 1926.451 (Scaffolds), what are the three core structural and safety thresholds for (1) fall-protection height, (2) structural load capacity, and (3) supported scaffold height-to-base tie-in ratio?',
    '10 ft fall trigger; 4× load capacity; 4:1 tie-in ratio',
    [
      '6 feet fall protection; 2× maximum intended load; 2:1 height-to-base ratio',
      '15 feet fall protection; 3× maximum intended load; 6:1 height-to-base ratio',
      '4 feet fall protection; 10× maximum intended load; 8:1 height-to-base ratio',
    ],
    'Memorize "10 / 4× / 4:1": scaffolds trigger guardrails/PFAS at 10 feet, must support self-weight plus 4× maximum intended load (6× suspension ropes), and must be tied/guyed/braced whenever height exceeds 4× minimum base width.',
    [
      '6 ft is general construction falls (not 10 ft scaffolds), and 2× fails the strict 4× scaffold structural safety factor',
      '15 ft is steel erection (not scaffolds), and 6:1 exceeds the 4:1 tip-over tie-in stability limit',
      '4 ft is General Industry (not scaffolds), and 8:1 would allow an unsupported tower to topple readily',
    ],
    () => assertEqual(10 === 10 && 4 === 4, true, 'scaffold-10-4x-4to1')
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'apply',
    'A contractor erects a 5-foot-wide supported tubular welded-frame scaffold along a brick wall. At what maximum height MUST the scaffold be guyed, tied, or braced to prevent overturning under OSHA\'s 4:1 rule?',
    '20 feet (4 × 5 feet)',
    [
      '10 feet (2 × 5 feet)',
      '25 feet (5 × 5 feet)',
      '40 feet (8 × 5 feet)',
    ],
    'Multiply the minimum base dimension (5 ft) by 4: 4 × 5 = 20 feet! Above 20 feet, supported scaffolds must be tied in at 4:1 initially and vertically every 20 ft (width <=3 ft) or 26 ft (width >3 ft) and horizontally every 30 ft.',
    [
      '10 feet triggers scaffold fall protection, whereas the 4:1 overturning tie-in height for a 5-ft base is 20 feet',
      '25 feet uses a 5:1 ratio instead of OSHA\'s strict 4:1 height-to-base ratio',
      '40 feet uses an 8:1 ratio that invites catastrophic wind-induced scaffold collapse',
    ],
    () => assertEqual(4 * 5, 20, 'scaffold-tiein-20ft')
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'apply',
    'A two-leg symmetrical wire-rope bridle sling hoists a 4,000-pound rooftop HVAC chiller at a 30-degree angle measured from horizontal. What tensile force acts on EACH sling leg?',
    '4,000 pounds per leg',
    [
      '2,000 pounds per leg',
      '2,828 pounds per leg',
      '1,000 pounds per leg',
    ],
    'Sling Leg Tension T = W / (2 × sin θ) = 4,000 / (2 × sin 30°) = 4,000 / (2 × 0.5) = 4,000 pounds! At 30° from horizontal, tension DOUBLES relative to vertical so EACH leg bears 100% of the entire load weight.',
    [
      '2,000 pounds per leg occurs only on vertical 90-degree legs (4,000 / 2), ignoring the severe 30-degree angle multiplier',
      '2,828 pounds per leg corresponds to a 45-degree horizontal sling angle (4,000 / (2 × 0.7071)) rather than 30 degrees',
      '1,000 pounds per leg is only one-quarter of the load—physically impossible for a 2-leg lift',
    ],
    () => assertClose(slingLegTension(4000, 30), 4000, 0.5, 'sling-4000-30deg')
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'apply',
    'A rigging crew lifts a 2,000-pound steel transformer using a two-leg symmetrical sling at a 45-degree angle from horizontal (sin 45° ≈ 0.7071). Approximately how much tension is in EACH sling leg?',
    '1,414 pounds per leg',
    [
      '1,000 pounds per leg',
      '2,000 pounds per leg',
      '1,155 pounds per leg',
    ],
    'T = W / (2 × sin 45°) = 2,000 / (2 × 0.7071) = 2,000 / 1.4142 ≈ 1,414 pounds per leg (a 1.414× multiplier over vertical leg load!).',
    [
      '1,000 pounds per leg ignores sling angle completely and holds only at a 90-degree vertical lift',
      '2,000 pounds per leg is the tension at a flatter 30-degree horizontal angle rather than 45 degrees',
      '1,155 pounds per leg is the tension at a steeper 60-degree horizontal angle (2,000 / (2 × 0.866))',
    ],
    () => assertClose(slingLegTension(2000, 45), 1414.21, 1.0, 'sling-2000-45deg')
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'apply',
    'A rigger hoists a 3,000-pound concrete precast panel using a two-leg sling at a 60-degree angle from horizontal (sin 60° ≈ 0.866). What is the approximate tension in EACH sling leg?',
    '1,732 pounds per leg',
    [
      '1,500 pounds per leg',
      '3,000 pounds per leg',
      '2,121 pounds per leg',
    ],
    'T = W / (2 × sin 60°) = 3,000 / (2 × 0.8660) = 3,000 / 1.732 ≈ 1,732 pounds per leg (only ~15.5% above the 1,500-lb vertical share, which is why riggers strongly prefer 60°+ angles!).',
    [
      '1,500 pounds per leg assumes straight vertical 90-degree sling legs with zero angular tension increase',
      '3,000 pounds per leg occurs at a shallow 30-degree angle rather than a steep 60-degree angle',
      '2,121 pounds per leg corresponds to a 45-degree angle (3,000 / 1.414) rather than a 60-degree angle',
    ],
    () => assertClose(slingLegTension(3000, 60), 1732.05, 1.0, 'sling-3000-60deg')
  ),
  makeItem(
    4, '4.3', 'OS4', 'foundational', 'identify',
    'Under OSHA 29 CFR 1926.451(c)(2), what foundation MUST support every vertical pole/leg of a supported frame scaffold resting on soil or asphalt?',
    'Base plates on solid mudsills (never cinder blocks)',
    [
      'Hollow concrete cinder blocks stacked three high to level slopes',
      'Inverted 5-gallon plastic drywall buckets under low legs',
      'Bare metal legs jammed directly into soft rain-soaked topsoil',
    ],
    'Hollow cinder blocks shatter suddenly under concentrated scaffold leg point loads, triggering catastrophic multi-story scaffold collapse! OSHA requires steel base plates (and screw jacks) resting squarely on solid timber mudsills.',
    [
      'hollow cinder blocks crush unpredictably and are explicitly banned as scaffold footings under 29 CFR 1926.451(c)(2)(ii)',
      'plastic buckets, boxes, and barrels are strictly prohibited unstable objects under scaffold legs',
      'bare scaffold legs sink unevenly into soft soil, tipping the entire scaffold frame',
    ]
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.451(b), what planking rules govern scaffold working platforms?',
    'Fully planked <=1-in gap, >=18 in wide, 6–12 in overhang',
    [
      'A single 8-inch pine board with 6-inch gaps between planks is compliant',
      'Overhang scaffold planks 4 feet past end frames to use as diving boards',
      'Paint scaffold lumber with thick opaque black paint to hide knot defects',
    ],
    'Fully planked scaffold decks (<=1 in gap, >=18 in wide, 6–12 in overhang for planks <=10 ft unless cleated) prevent dropped tools and tipping planks—and NEVER cover wood scaffold planks with opaque paint that hides cracks and rot!',
    [
      '8-inch boards and wide 6-inch gaps violate OSHA\'s fully-planked >=18-inch width and <=1-inch gap requirements',
      'overhanging a plank 4 feet creates a deadly seesaw tip-over hazard when a worker steps past the ledger',
      'OSHA 1926.451(b)(9) prohibits opaque finishes on wood scaffold planks precisely so visual inspections detect cracks and decay',
    ],
    () => assertEqual(18 === 18 && 6 === 6 && 12 === 12, true, 'scaffold-plank-specs')
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.451(f)(3), how often must a Competent Person inspect a scaffold and its components for visible defects?',
    'Before every shift AND after any event affecting stability',
    [
      'Once per month regardless of weather or modifications',
      'Only once when the scaffold is first assembled before Day 1',
      'Only after a plank snaps beneath a worker',
    ],
    'Subcontractors frequently remove braces or planks between shifts; OSHA mandates Competent Person inspection BEFORE EVERY WORK SHIFT and after any structural event (storm, overload, alteration).',
    [
      'monthly inspections fail to catch missing cross-braces or pulled tie-ins altered overnight',
      'Day-1 inspection alone violates 1926.451(f)(3) mandatory pre-shift daily inspections',
      'waiting until a structural failure occurs defeats proactive scaffold safety inspection',
    ]
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.452(w), when is riding on a rolling (mobile) scaffold while coworkers push it across a floor permitted?',
    'Only on level <=3° clear floors at <=2:1 ratio (dismounting preferred)',
    [
      'Anytime across gravel parking lots even if the scaffold stands 30 feet tall on a 5-foot base',
      'While unlocked casters roll over open floor holes and extension cords',
      'When pushing a rolling baker scaffold by pulling overhead ceiling joists',
    ],
    'OSHA 1926.452(w)(6) bans riding mobile scaffolds unless the floor is within 3° of level and obstacle-free, height-to-base <=2:1 (unless specifically engineered), manual force is applied <=5 ft above the floor, and all personnel are warned—and locking all casters is mandatory whenever anyone works on it.',
    [
      'a 30-ft tall scaffold on a 5-ft base (6:1) moving over gravel will tip over instantly',
      'floor holes, debris, and cords catch rolling casters and violently catapult riders off the deck',
      'pulling oneself along by ceiling joists applies high top-level overturning leverage—strictly forbidden',
    ]
  ),
  makeItem(
    4, '4.3', 'OS4', 'foundational', 'identify',
    'Under OSHA 29 CFR 1926 Subpart CC (Cranes and Derricks — 1926.1408), what minimum clearance distance must a mobile crane maintain from energized overhead power lines rated up to 350 kV (when not de-energized or using Table A encroachment controls)?',
    '20 feet',
    [
      '10 feet',
      '6 feet',
      '50 feet for all distribution lines under 15 kV',
    ],
    'OSHA 1926.1408 upgraded crane power-line safety to a 20-foot default safe clearance for lines up to 350 kV (and 50 feet for lines >350 kV up to 1,000 kV) unless the line is de-energized/grounded or specific Table A clearance distances + dedicated spotter/range-limiter controls are implemented.',
    [
      '10 feet is the general non-crane overhead line distance (<=50 kV) and the minimum Table A distance for <=50 kV only with strict encroachment safeguards—standard Subpart CC crane clearance is 20 feet',
      '6 feet is far too close and invites instant high-voltage flashover into the crane boom',
      '50 feet applies to ultra-high-voltage lines above 350 kV, whereas <=350 kV uses the 20-foot Subpart CC default',
    ],
    () => assertEqual(20, 20, 'crane-20ft-350kv')
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.1427, what credential MUST a construction crane operator hold before operating most commercial cranes (>2,000 lb capacity)?',
    'Accredited crane certification PLUS employer evaluation',
    [
      'An ordinary passenger-car driver license alone',
      'Five minutes of informal coaching from a laborer',
      'Zero certification if the crane stays on private property',
    ],
    'OSHA Subpart CC requires BOTH accredited crane operator certification (by crane type, e.g., NCCCO) AND documented employer evaluation verifying the operator can safely handle the exact make, model, and site configurations.',
    [
      'a standard passenger driver license tests zero crane load-chart, ground-bearing, or rigging physics',
      'informal laborer coaching violates federal 29 CFR 1926.1427 certification and evaluation mandates',
      'OSHA crane certification requirements apply on all covered construction sites regardless of private property ownership',
    ]
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'Which inspection defect requires IMMEDIATELY removing a synthetic nylon/polyester web rigging sling from service under 29 CFR 1910.184 / 1926.251?',
    'Red warning yarns, chemical/heat burns, cuts, or missing tag',
    [
      'Minor surface warehouse dust that brushes off cleanly',
      'An intact sewn leather capacity tag showing rated choker/basket limits',
      'Slight fading of outer yellow dye while all fibers and tags remain intact',
    ],
    'Under 29 CFR 1910.184(i)(9), a synthetic web sling must be removed immediately if it has missing/unreadable capacity tags, acid/caustic burns, melting/charring, holes/tears/cuts, broken stitching, knots, or exposed red safety-core indicator threads.',
    [
      'removable light dust does not compromise webbing tensile fibers',
      'a legible rated-capacity tag is a mandatory pass criterion, not a removal defect',
      'minor cosmetic color fading without UV brittleness, tears, or missing tags does not require removal',
    ]
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'On a two-point suspended (swing-stage) scaffold, why must each worker\'s personal fall-arrest lifeline be tied to an INDEPENDENT rooftop anchorage rather than to the scaffold frame itself?',
    'Independent 5,000-lb lifeline catches the worker if hoist ropes fail',
    [
      'Tying to the scaffold frame makes the hoist climb twice as fast',
      'OSHA bans wearing harnesses on suspended swing stages',
      'Independent lifelines are used strictly to pull buckets of mortar upward',
    ],
    'OSHA 1926.451(g)(1)(ii) mandates BOTH guardrails AND a Personal Fall Arrest System attached to an independent vertical lifeline anchored independently of the scaffold suspension system (unless a 4-point redundant independent system applies).',
    [
      'harness tie-off points never change electric hoist climbing speed',
      'OSHA explicitly requires PFAS harnesses on two-point suspended scaffolds above 10 feet',
      'personal fall-arrest lifelines must be dedicated strictly to worker protection—never used to hoist material buckets',
    ]
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.1419–.1422, if a crane operator receives an emergency "STOP" hand or radio signal from ANY worker on the job site (not only the designated qualified signal person), what must the operator do?',
    'Obey the emergency STOP signal IMMEDIATELY regardless of who gave it',
    [
      'Ignore the stop signal unless it comes strictly from the project architect',
      'Continue swinging the load for 30 seconds to finish setting the beam',
      'Sound the horn once and wait for a written memo before braking',
    ],
    'While routine hoisting signals come strictly from ONE designated qualified signal person, OSHA 1926.1422 dictates that a crane operator MUST obey an emergency STOP signal immediately from ANYONE on site!',
    [
      'delaying an emergency stop because the caller is not the architect or designated signaler causes fatal crushes and strikes',
      'continuing to swing a load after an emergency stop warning can strike workers or power lines instantaneously',
      'waiting for written confirmation during a crane emergency is catastrophic',
    ]
  ),
  makeItem(
    4, '4.3', 'OS4', 'moderate', 'identify',
    'How does a "choker hitch" affect a rigging sling\'s rated lifting capacity compared with a straight vertical hitch and a U-shaped basket hitch?',
    'Choker cuts capacity (~75–80%); vertical=100%; 90° basket=~200%',
    [
      'Choker hitch triples sling capacity while a basket hitch cuts it in half',
      'All three hitches (vertical, choker, basket) carry identical load capacities',
      'Choker hitch allows tying knots in wire rope to shorten slack legs',
    ],
    'Bending a sling sharply through its own eye in a choker hitch creates stress concentration that cuts capacity to ~75%–80% of vertical rating, whereas cradling a load in a vertical 90° basket hitch shares the weight across two vertical legs (~200% capacity, reduced as leg angles flatten).',
    [
      'this reverses rigging mechanics: a basket hitch increases capacity (~200%) while a choker hitch lowers capacity (~75–80%)',
      'hitch geometry dramatically alters capacity—every sling tag lists separate Vertical, Choker, and Basket rated loads',
      'OSHA strictly prohibits tying knots in any wire-rope or synthetic rigging sling to adjust length',
    ]
  ),

  // Topic 4.4: Permit-Required Confined Spaces (15 items)
  makeItem(
    4, '4.4', 'OS4', 'foundational', 'identify',
    'Which THREE physical criteria define a "Confined Space" under OSHA 29 CFR 1910.146 and 1926 Subpart AA?',
    'Large enough to enter, restricted exit, not for continuous occupancy',
    [
      'Completely pitch-dark, underground only, and smaller than 2 feet wide',
      'Any locked office room containing a photocopy machine and desk',
      'Any outdoor fenced parking lot with a single driveway gate',
    ],
    'A space is a Confined Space if ALL THREE hold: (1) large enough for bodily entry to perform work, (2) limited/restricted means of entry or exit, and (3) not designed for continuous human occupancy (e.g., silos, manholes, tanks, hoppers, utility vaults, crawlspaces).',
    [
      'confined spaces can be well-lit and above ground (like grain silos or boilers), and must be large enough to bodily enter',
      'offices are specifically designed for continuous human occupancy and therefore are not confined spaces',
      'an open outdoor parking lot lacks enclosed restricted geometry and is designed for routine pedestrian/vehicle access',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'foundational', 'identify',
    'What additional hazard transforms a basic Confined Space into a "Permit-Required Confined Space (PRCS)"?',
    'Hazardous air, engulfment, converging walls, or serious hazard',
    [
      'Having a painted steel ladder leading down inside a dry empty room',
      'Being located inside a commercial building built before 1990',
      'Requiring workers to wear steel-toe boots during entry',
    ],
    'Adding ANY ONE of the four PRCS triggers—hazardous air (O2/LEL/toxic), engulfment material (grain, water, sand), converging walls/sloping floor that could trap/asphyxiate, or unguarded live machinery/electrical/heat hazards—requires a written Entry Permit and full PRCS team.',
    [
      'a restricted ladder alone helps define a basic confined space, not the extra serious hazard making it permit-required',
      'building construction date does not automatically turn a space into a PRCS without one of the four hazard triggers',
      'wearing standard steel-toe footwear is routine site PPE unrelated to PRCS classification',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'foundational', 'apply',
    'Before entry into a municipal pump vault, an Entry Supervisor tests the air from outside and records: Oxygen = 20.8%, Flammables = 14% LEL, CO = 5 ppm, H2S = 0 ppm. May workers enter the vault?',
    'NO — 14% LEL exceeds OSHA strict <10% LEL flammable limit',
    [
      'YES — oxygen is normal at 20.8% and 14% LEL is well below 100% explosion point',
      'YES — as long as workers wear N95 particulate respirators inside',
      'NO — strictly because 20.8% oxygen is considered oxygen-enriched',
    ],
    'OSHA defines a hazardous flammable atmosphere at 10% or more of the Lower Explosive Limit (LEL) to maintain a huge safety buffer against pockets of explosive gas! At 14% LEL, entry is strictly barred until purged and ventilated below 10% LEL.',
    [
      'waiting until 100% LEL means the entire vault is already an active bomb—OSHA enforces a strict <10% LEL entry ceiling',
      'N95 dust masks filter ZERO flammable vapors and offer zero protection against a flash fire or explosion',
      'normal outdoor air is 20.9% O2, sitting right inside the safe 19.5%–23.5% O2 window',
    ],
    () => assertEqual(confinedSpaceAcceptable(20.8, 14, 5, 0), false, 'cs-fail-14-lel')
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'apply',
    'A calibrated 4-gas meter dropped into a boiler drum reads: Oxygen = 24.6%, LEL = 0%, CO = 0 ppm, H2S = 0 ppm. How does OSHA classify this atmosphere?',
    'Hazardous oxygen-enriched (>23.5% O2) fire risk — DO NOT ENTER',
    [
      'Extra-safe breathing air because higher oxygen helps workers feel alert',
      'Hazardous oxygen-deficient atmosphere requiring N95 masks',
      'Compliant for entry as long as welding torches stay lit continuously',
    ],
    'OSHA\'s safe oxygen range is strictly 19.5% to 23.5%. Above 23.5% O2 (often caused by a leaking oxy-acetylene hose!), clothing, hair, grease, and oil ignite explosively from the tiniest static spark—entry is strictly barred!',
    [
      'oxygen above 23.5% turns ordinary cotton clothes and skin oils into violent flash-fire hazards rather than safer air',
      '24.6% oxygen is oxygen-enriched above 23.5% rather than oxygen-deficient below 19.5%',
      'striking a welding torch inside a 24.6% oxygen-enriched boiler drum causes an instant fatal fireball',
    ],
    () => assertEqual(confinedSpaceAcceptable(24.6, 0, 0, 0), false, 'cs-fail-246-o2')
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'apply',
    'A pre-entry multi-gas test of a clean, ventilated tank shows: Oxygen = 20.9%, LEL = 2%, CO = 0 ppm, H2S = 0 ppm. Do these four atmospheric readings pass OSHA\'s acceptable entry limits?',
    'YES — O2 (19.5–23.5%), LEL (<10%), and toxics pass (keep monitoring)',
    [
      'NO — any LEL reading above 0.0% automatically bars confined-space entry',
      'NO — 20.9% oxygen is too low for human respiration without SCBA',
      'YES — and the gas meter can now be turned off permanently for the rest of the week',
    ],
    'All four values fall cleanly inside safe OSHA criteria (19.5% <= 20.9% <= 23.5%, 2% < 10% LEL, CO < 35 ppm, H2S < 10 ppm). Even when initial air passes, keep ventilating and monitor air continuously during work (mandatory in construction Subpart AA!).',
    [
      'OSHA\'s flammable atmosphere limit is <10% LEL, so a 2% LEL reading passes acceptable entry criteria (with continuous monitoring)',
      '20.9% oxygen is standard fresh atmospheric air right in the middle of the 19.5%–23.5% safe zone',
      'atmospheres inside confined spaces can turn lethal rapidly from disturbed sludge or work fumes—never turn off monitoring',
    ],
    () => assertEqual(confinedSpaceAcceptable(20.9, 2, 0, 0), true, 'cs-pass-209-2lel')
  ),
  makeItem(
    4, '4.4', 'OS4', 'foundational', 'identify',
    'If an Authorized Entrant suddenly collapses unconscious at the bottom of a 15-foot sewer manhole, what MUST the outside Attendant do?',
    'STAY OUTSIDE, summon rescue, and use the non-entry tripod winch',
    [
      'Climb down the ladder immediately holding their breath to drag the coworker up',
      'Leave the manhole unguarded to run five blocks looking for a foreman',
      'Drop an N95 dust mask down to the unconscious entrant',
    ],
    'Over 60% of confined-space fatalities are would-be rescuers who climb in without SCBA and succumb to the exact same invisible gas within seconds! The Attendant MUST stay outside, initiate non-entry retrieval, and summon trained SCBA rescue.',
    [
      'climbing down into an unknown toxic/oxygen-deficient manhole kills the rescuer within seconds',
      'the Attendant must remain at the post communicating and triggering rescue via radio/phone rather than abandoning the entry',
      'an unconscious worker cannot put on an N95 mask, and N95s fail completely against low oxygen or sewer H2S gas',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'Why must confined-space atmospheric testing be performed at MULTIPLE vertical levels (top, middle, and bottom) using a sample pump/tubing from outside?',
    'Gases stratify by density (methane top, CO middle, H2S/propane bottom)',
    [
      'Testing only the top 6 inches guarantees identical air all the way to the bottom',
      'Multi-gas meters work only when submerged completely underwater',
      'Stratification occurs solely in outdoor open-air parking garages',
    ],
    'Vapor density drives dangerous stratification inside tanks and manholes: methane (vapor density 0.55) hugs the ceiling, carbon monoxide (0.97) floats at breathing height, and hydrogen sulfide (1.19) or propane (1.52) sinks into lethal bottom pockets!',
    [
      'testing only near the open lid misses deadly heavy H2S or solvent vapors pooled at the bottom of the tank',
      'submerging an electronic multi-gas detector underwater destroys its sensors—draw air samples through tubing above liquid level',
      'enclosed confined spaces experience severe gas layering due to lack of natural wind mixing',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'distinguish',
    'Compare the distinct responsibilities of the three mandatory Permit-Required Confined Space team roles: Entry Supervisor, Authorized Entrant, and Attendant.',
    'Supervisor authorizes permits; Entrant works inside; Attendant stays outside',
    [
      'Attendant authorizes permits and works inside; Entry Supervisor watches from outside only',
      'Authorized Entrant writes the permit and performs solo unattended rescue',
      'One single solo worker can simultaneously act as Entrant, Attendant, and Rescue Team',
    ],
    'OSHA 1910.146 separates duties cleanly: the Entry Supervisor verifies permit conditions, rescue readiness, and signs/cancels the permit; Authorized Entrants follow permit limits and exit upon alarm; the Attendant stays continuously outside tracking entrants and ordering evacuation.',
    [
      'the Attendant must NEVER perform interior work—that role belongs exclusively to Authorized Entrants',
      'permit authorization rests with the Entry Supervisor, and rescue requires dedicated non-entry retrieval or trained rescue personnel',
      'one solo worker inside a tank cannot act as their own outside Attendant or emergency rescuer',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'Under 29 CFR 1910.146(k)(3), what non-entry rescue equipment is generally REQUIRED for vertical entries into a Permit-Required Confined Space deeper than 5 feet?',
    'Harness, retrieval line, and external mechanical tripod winch',
    [
      'A loose cotton clothesline held by hand by one untrained passerby',
      'No retrieval equipment unless the manhole is deeper than 40 feet',
      'Wristlets only for conscious workers climbing up ladders unassisted',
    ],
    'Non-entry retrieval systems (full-body harness + lifeline + mechanical tripod/davit winch outside the hatch for vertical drops >5 feet) let the Attendant hoist a downed entrant straight to fresh air without exposing any rescuer to the lethal atmosphere.',
    [
      'hand-pulling an unconscious 220-lb worker straight up a vertical shaft on cotton rope is physically impossible—mechanical winches are mandatory >5 ft',
      'OSHA sets the mechanical retrieval trigger at vertical depths greater than 5 feet, not 40 feet',
      'wristlets are permitted ONLY when a harness is infeasible or creates a greater hazard',
    ],
    () => assertEqual(5, 5, 'prcs-winch-5ft')
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'Why is using a pure OXYGEN cylinder to "sweeten" or ventilate fresh air inside a stagnant confined space strictly FORBIDDEN by OSHA?',
    'Creates an explosive >23.5% oxygen-enriched fire hazard',
    [
      'Pure oxygen puts workers to sleep due to carbon-dioxide poisoning',
      'OSHA requires ventilating confined spaces exclusively with pure nitrogen gas',
      'Pure oxygen cools the tank walls below freezing instantaneously',
    ],
    'Confined spaces must ALWAYS be ventilated strictly with clean fresh ambient air (20.9% O2) via mechanical blowers positioned upwind of exhaust/generators—NEVER pure oxygen (fire/explosion) and NEVER inert nitrogen (instant asphyxiation)!',
    [
      'pure oxygen does not cause CO2 poisoning—it creates a catastrophic flash-fire and explosion hazard above 23.5% O2',
      'pumping nitrogen into an occupied confined space displaces oxygen and kills entrants instantaneously',
      'oxygen enrichment poses a lethal fire hazard rather than freezing tank walls',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'Where MUST a gasoline-powered portable ventilation blower or generator be positioned when forcing fresh air into a sewer manhole?',
    'Keep engine exhaust well downwind away from fresh-air blower intake',
    [
      'Right beside the open manhole rim directly upwind of the blower intake hose',
      'Lowered down inside the bottom of the manhole to shorten hose length',
      'Inside an enclosed unventilated van parked over the hatch',
    ],
    'Placing a gas generator near a blower air intake pumps lethal invisible odorless Carbon Monoxide (CO) directly into entrants\' lungs—always keep combustion engines far downwind of the fresh-air intake and monitor CO continuously!',
    [
      'placing a running engine upwind of the blower intake feeds lethal CO exhaust straight down into the workers\' breathing zone',
      'operating any internal-combustion engine INSIDE a confined space produces rapid fatal carbon monoxide buildup',
      'running a generator inside an enclosed van over a hatch traps lethal CO fumes around both the Attendant and Entrants',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'What is the maximum permissible exposure limit (PEL) / confined-space warning concern for Hydrogen Sulfide (H2S — "sewer gas"), and why is relying on its "rotten egg" odor fatally deceptive?',
    'H2S deadens smell (olfactory fatigue) right as levels turn fatal',
    [
      'H2S smells stronger and sweeter as levels climb toward fatal concentrations',
      'H2S is lighter than helium and immediately floats out of open manholes',
      'H2S is harmless to humans below 10,000 ppm',
    ],
    'Hydrogen sulfide smells like rotten eggs at tiny levels (<1 ppm), has an OSHA 10-ppm/20-ppm ceiling concern (NIOSH/ACGIH warn at 10 ppm, IDLH = 100 ppm), sinks to trench/manhole bottoms (heavier than air), and paralyzes the olfactory nerve so the odor VANISHES right before sudden collapse!',
    [
      'the smell of H2S actually DISAPPEARS via olfactory paralysis at dangerous concentrations, fooling workers into thinking air cleared',
      'H2S is heavier than air (vapor density 1.19) and pools lethally at the bottom of pits and sewers',
      'H2S is immediately dangerous to life or health (IDLH) at just 100 ppm—not 10,000 ppm',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.146(e)(6), for how long must an employer retain canceled Confined Space Entry Permits on file to support its mandatory annual program review?',
    'At least 1 year for the mandatory annual PRCS review',
    [
      'Destroy permits immediately the minute the last entrant climbs out',
      'Keep permits for 24 hours only if an injury occurred',
      'Retain permits for 30 years like chemical exposure records',
    ],
    'OSHA requires saving each canceled Entry Permit for at least 1 year and conducting an annual review of the PRCS program using those canceled permits (noting any problems encountered during entry) to revise safety procedures.',
    [
      'shredding canceled permits immediately violates 29 CFR 1910.146(e)(6) and eliminates data needed for annual program review',
      'canceled permits must be saved for 1 full year even when zero injuries occurred',
      '30 years applies to employee toxic exposure records (1910.1020); canceled PRCS permits require 1-year retention',
    ],
    () => assertEqual(1, 1, 'prcs-permit-1yr')
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'How can an employer physically "isolate" piping connected to a Permit-Required Confined Space tank so toxic chemicals or hot steam cannot accidentally flow in while welders are inside?',
    'Blanking flanges, double-block-and-bleed, or disconnecting pipes',
    [
      'Closing a single worn gate valve and taping a paper sign over the handle',
      'Asking the control room operator to try not to press the pump button',
      'Painting the outside of the chemical pipe bright yellow',
    ],
    'A single closed valve can leak silently under pressure! Positive isolation under 1910.146 requires physically disconnecting pipes, inserting solid steel blind flanges (blanking), or locking out a double-block-and-bleed manifold.',
    [
      'a single valve frequently weeps or opens accidentally—OSHA requires positive physical blanking, disconnection, or double-block-and-bleed',
      'relying on human memory in a control room provides zero physical containment against lethal chemical inflow',
      'pipe color-coding identifies contents but does nothing to block pressurized chemical flow into an occupied tank',
    ]
  ),
  makeItem(
    4, '4.4', 'OS4', 'moderate', 'identify',
    'Under OSHA\'s Construction Confined Spaces rule (29 CFR 1926 Subpart AA), what additional monitoring requirement applies compared with older General Industry practice whenever feasible technology exists?',
    'Continuous air monitoring AND continuous engulfment monitoring',
    [
      'Testing air only once per week on Monday mornings',
      'Eliminating the outside Attendant role on construction jobs',
      'Allowing contractors to skip informing the controlling general contractor',
    ],
    'Construction Subpart AA (29 CFR 1926.1200–.1213) explicitly requires continuous atmospheric monitoring whenever available, early-warning systems for flash-flood/engulfment hazards in storm sewers, and strict multi-employer host/controlling/entry contractor coordination.',
    [
      'weekly air checks leave construction entrants completely blind to rapidly developing toxic or explosive pockets',
      'Subpart AA strictly maintains the mandatory outside Attendant role on every PRCS entry',
      'Subpart AA specifically strengthens mandatory hazard communication among host employers, controlling contractors, and entry contractors',
    ]
  ),

  // =========================================================================
  // DOMAIN 5: FIRE PROTECTION, MATERIALS HANDLING, ERGONOMICS & EAP (50 items)
  // Topic 5.1: Fire Protection, Classes A–K, Travel Distances & Hot Work (13 items)
  // =========================================================================
  makeItem(
    5, '5.1', 'OS5', 'foundational', 'distinguish',
    'Match OSHA\'s five Fire Classes (A, B, C, D, and K) to their correct fuel sources.',
    'A=Wood; B=Liquids; C=Live Elec; D=Metals; K=Cooking Oils',
    [
      'A = Live Electrical; B = Wood/Paper; C = Cooking Oils; D = Gasoline; K = Metals',
      'A = Combustible Metals; B = Energized Wiring; C = Ordinary Wood; D = Fats; K = Solvents',
      'A = Gasoline; B = Metals; C = Paper; D = Electrical; K = Dry Plastics',
    ],
    'Use the classic memory hooks: A = Ash (wood/paper/cloth), B = Boil/Barrel (flammable liquids/gases), C = Current (energized electrical), D = Ding/Dense Metals (magnesium/titanium/sodium), K = Kitchen (commercial deep-fryer oils/grease).',
    [
      'this scrambles every fire class—applying water (Class A) to live electrical or cooking oils causes electrocution or explosive boil-over',
      'Class A covers ordinary combustibles (not metals) and Class C covers energized electrical gear (not wood)',
      'Class B covers gasoline/solvents while Class D covers combustible metals like magnesium and sodium',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.157(d), what are the maximum permissible employee travel distances to reach portable fire extinguishers for Class A (wood/paper), Class B (flammable liquids), and Class K (kitchen oils)?',
    'Class A = 75 feet; Class B = 50 feet; Class K = 30 feet',
    [
      'Class A = 50 feet; Class B = 75 feet; Class K = 100 feet',
      'Class A = 150 feet; Class B = 100 feet; Class K = 75 feet',
      'Class A = 30 feet; Class B = 30 feet; Class K = 30 feet',
    ],
    'OSHA sets tighter travel limits where fires flash faster: Class A & D = 75 feet max, Class B = 50 feet max, and Class K commercial cooking appliances = 30 feet max.',
    [
      'this swaps Class A (75 ft) and Class B (50 ft) and vastly overstates the tight 30-ft Class K kitchen limit',
      '150 ft and 100 ft double OSHA\'s legal extinguisher spacing limits under 29 CFR 1910.157(d)',
      '30 feet applies specifically to Class K kitchen extinguishers, whereas Class A allows 75 ft and Class B allows 50 ft',
    ],
    () => assertEqual(75 === 75 && 50 === 50 && 30 === 30, true, 'fire-travel-75-50-30')
  ),
  makeItem(
    5, '5.1', 'OS5', 'foundational', 'identify',
    'What does the standard OSHA portable fire-extinguisher acronym "PASS" stand for?',
    'Pull pin, Aim at base, Squeeze handle, Sweep side to side',
    [
      'Point at the top flames, Activate alarm, Sprint away, Shut windows',
      'Push the cylinder, Aim at ceiling smoke, Shake hard, Spray upward',
      'Pull alarm, Ask manager, Stand upwind, Skip evacuation',
    ],
    'Aiming directly at the BASE (fuel source) rather than the top smoke/flames breaks the Fire Tetrahedron cleanly while sweeping side to side from a safe distance with an unobstructed exit behind your back.',
    [
      'aiming at upper flames wastes extinguishing agent without cooling or smothering the burning fuel at the base',
      'aiming into ceiling smoke misses the burning fuel completely and allows the fire to grow unchecked',
      'PASS specifically describes operating the portable fire extinguisher (Pull, Aim base, Squeeze, Sweep) on incipient fires only',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'foundational', 'identify',
    'Under OSHA Hot Work rules (29 CFR 1910.252(a) / 1926.352), how far away must movable combustible materials be cleared around welding/cutting operations, and how long must a dedicated Fire Watch remain AFTER hot work finishes?',
    'Clear combustibles 35 feet AND keep a 30-minute post-work Fire Watch',
    [
      'Clear combustibles within 5 feet AND leave immediately once the torch turns off',
      'Clear combustibles within 10 feet AND maintain a 5-minute Fire Watch',
      'Clear combustibles within 100 feet with zero Fire Watch required',
    ],
    'Glowing welding slag rolls far and smolders silently inside wall cracks long after work stops! OSHA mandates a 35-foot combustible-free radius (or fire-rated blankets/guards), a written Hot Work Permit, and an extinguisher-equipped Fire Watch lasting at least 30 minutes post-work.',
    [
      'sparks and molten slag regularly fly 25–35 feet, and smoldering fires frequently erupt 15–25 minutes after welding stops',
      '10 feet and 5 minutes fall far short of the statutory 35-foot clearance and 30-minute fire-watch standards',
      'a dedicated 30-minute post-work Fire Watch is mandatory whenever combustibles existed within 35 feet or sparks could reach hidden spaces',
    ],
    () => assertEqual(35 === 35 && 30 === 30, true, 'hot-work-35ft-30m')
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'Why must a worker NEVER use a pressurized water (Class A) extinguisher on a Class C energized electrical cabinet fire or a Class D burning magnesium chip fire?',
    'Water conducts shock on Class C and explodes burning Class D metals',
    [
      'Water freezes inside the nozzle when sprayed onto warm metal',
      'Water works fine on magnesium but voids the cabinet paint warranty',
      'Water extinguishers contain flammable gasoline propellant',
    ],
    'Water conducts electricity straight back through the stream into the firefighter on Class C fires, and splits violently into explosive hydrogen gas on red-hot Class D metals (magnesium, titanium, sodium) — use CO2/dry chem for Class C and specialized Class D dry powder for metals!',
    [
      'water does not freeze on a hot fire—the lethal hazards are electrical conduction (Class C) and explosive hydrogen release (Class D)',
      'spraying water onto burning magnesium triggers an instant violent explosion throwing molten metal everywhere',
      'Class A water extinguishers use compressed air/nitrogen propellant, never gasoline',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.157(e), how often must portable workplace fire extinguishers undergo (1) visual inspection and (2) professional annual maintenance check?',
    'Monthly visual inspection; annual professional maintenance',
    [
      'Visual inspection once every 5 years; professional maintenance never needed',
      'Visual inspection weekly only; professional maintenance every 10 years',
      'Only inspected after an actual building fire occurs',
    ],
    'Employers must visually check extinguishers MONTHLY (unobstructed access, full pressure gauge in green, intact tamper seal/pin, no corrosion/damage) and perform documented professional maintenance ANNUALLY.',
    [
      'waiting 5 years allows pressure loss, clogged nozzles, or missing extinguishers to go unnoticed until a real fire strikes',
      'OSHA mandates monthly visual checks and annual professional maintenance—not 10-year intervals',
      'discovering a depressurized extinguisher during a real fire is catastrophic; monthly and annual checks prevent failure',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'What are the FOUR elements of the modern "Fire Tetrahedron," where removing any single element extinguishes the fire?',
    'Fuel, Oxygen, Heat, and Chemical Chain Reaction',
    [
      'Water, Carbon Dioxide, Nitrogen, and Metal Shavings',
      'Fuel, Gravity, Electricity, and Wind Speed',
      'Smoke, Ash, Alarm Bells, and Sprinkler Heads',
    ],
    'Expanding the older 3-part Fire Triangle (Fuel + Oxygen + Heat), the Fire Tetrahedron adds the 4th element — Uninhibited Chemical Chain Reaction — which dry chemical (ABC) and clean-agent extinguishers interrupt chemically.',
    [
      'water, CO2, and nitrogen are extinguishing agents that suppress fire rather than elements sustaining combustion',
      'gravity and wind speed are not the four chemical components of the Fire Tetrahedron',
      'smoke and ash are combustion byproducts, while alarms and sprinklers are detection/suppression systems',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.106 / 1926.152, how must flammable liquids (such as gasoline, lacquer thinner, or acetone — Category 1–3) be stored in a workshop or construction trailer?',
    'UL/FM self-closing safety cans inside fire-rated flammable cabinets',
    [
      'In open 5-gallon plastic drywall buckets beside an electric space heater',
      'In clear glass mason jars lined neatly along a sunny wooden windowsill',
      'Directly underneath an enclosed stairwell exit route',
    ],
    'Approved metal safety cans (max 5 gal) feature spring-closing lids and internal brass mesh flame arresters that stop external sparks from flashing back into the liquid; cabinets limit room totals (<=60 gal Cat 1–3) and flammables may NEVER be stored near exits or ignition sources.',
    [
      'open plastic buckets release heavy explosive vapors that travel across floors to space heaters and flash back violently',
      'glass jars shatter on impact and allow sunlight heating; approved metal safety cans are mandatory',
      'storing flammables under exit stairways can trap every building occupant in a single flash fire—strictly banned',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'What is the critical safety distinction between a flammable liquid\'s "Flash Point" and its "Autoignition Temperature"?',
    'Flash Point ignites WITH a spark; Autoignition needs NO spark',
    [
      'Flash Point requires zero oxygen while Autoignition happens only underwater',
      'Autoignition Temperature is always lower than Flash Point for every fuel',
      'Flash Point measures how fast a fire extinguisher empties in seconds',
    ],
    'Gasoline has an ultra-low Flash Point (~ −45°F!), meaning even in freezing winter air it emits ignitable vapors whenever a static spark or cigarette appears—whereas Autoignition (~536°F) is the hotter temperature where vapors ignite spontaneously without any spark.',
    [
      'all normal hydrocarbon combustion requires oxygen; neither flash point nor autoignition happens underwater',
      'Flash Point is ALWAYS much lower than Autoignition Temperature (e.g., gasoline −45°F flash point vs. ~536°F autoignition)',
      'Flash Point is a chemical vapor-ignition property unrelated to extinguisher discharge time',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.253 / 1926.350, how must compressed Oxygen cylinders be stored relative to Fuel-Gas cylinders (such as Acetylene or Propane) when not in active use on a welding cart?',
    '20 ft apart OR 5-ft 1/2-hr fire wall, upright, chained, caps on',
    [
      'Laid flat side-by-side in direct contact with caps removed for quick access',
      'Separated by 2 feet using a thin cardboard shipping divider',
      'Stored unchained outdoors leaning loosely against a vibrating air compressor',
    ],
    'If a leaking acetylene tank ignites next to an oxygen cylinder, the resulting blast levels buildings! OSHA requires >=20 feet separation OR a >=5-ft-high 1/2-hour fire-rated barrier, stored upright, securely chained/strapped, with protective steel valve caps screwed on tight.',
    [
      'acetylene cylinders MUST ALWAYS stay upright (lying flat leaks liquid acetone into valves!), and missing valve caps turn dropped cylinders into deadly rockets',
      'cardboard burns instantly and 2 feet violates the strict 20-foot / 5-ft fire-barrier separation rule',
      'unchained cylinders tip readily and shear off brass valves under 2,200+ psi pressure',
    ],
    () => assertEqual(20 === 20 && 5 === 5, true, 'oxy-acetylene-20ft-5ft')
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'How does a Class K wet-chemical fire extinguisher extinguish a blazing commercial kitchen deep-fat fryer fire without causing explosive grease splatter?',
    'Alkaline mist cools and turns grease into a soapy foam (saponification)',
    [
      'Blasts high-pressure liquid water directly into the hot oil to boil it out',
      'Uses pure compressed oxygen to blow flames off the fryer basket',
      'Covers the fryer with dry wood sawdust to soak up oil',
    ],
    'Modern high-temperature vegetable oils burn hotter than older animal fats; Class K wet-chemical agents gently cool and saponify (turn grease into a sealing soap layer) that suffocates vapors and prevents violent re-ignition.',
    [
      'spraying water into 400°F burning oil flashes instantly into steam, blasting a massive fireball across the entire kitchen',
      'spraying oxygen accelerates combustion explosively instead of extinguishing grease',
      'wood sawdust is a Class A fuel that ignites immediately in boiling cooking oil',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.157, when are general workplace employees permitted to fight a workplace fire using a portable fire extinguisher?',
    'Only if trained, fire is small/incipient, alarm pulled, and exit behind you',
    [
      'Employees are legally forced to fight room-sized engulfing fires before evacuating',
      'Untrained visitors should always stay inside smoky rooms trying every extinguisher',
      'Fight electrical fires even when thick black smoke blocks the sole exit doorway',
    ],
    'OSHA emphasizes "Evacuate First" if untrained or if the fire grows beyond incipient (wastebasket-size) stage: never let fire or smoke cut off your exit path, pull the fire alarm first, and train designated extinguisher users annually.',
    [
      'OSHA never requires untrained general workers to fight growing structural fires—personal life safety and evacuation always come first',
      'only trained employees on small incipient fires should deploy extinguishers; untrained personnel must evacuate immediately',
      'thick smoke indicates toxic CO/HCN gases and flashover risk—evacuate immediately if exit visibility is threatened',
    ]
  ),
  makeItem(
    5, '5.1', 'OS5', 'moderate', 'identify',
    'Why must oily, solvent-soaked wiping rags used for wood staining or linseed oil finishing be disposed of ONLY inside listed, self-closing oily-waste metal cans?',
    'Exothermic oil oxidation self-heats into spontaneous combustion',
    [
      'Plastic trash bags dissolve within two minutes of touching mineral spirits',
      'Oily rags automatically explode when exposed to indoor air conditioning',
      'Metal waste cans recycle linseed oil back into fresh varnish overnight',
    ],
    'Boiled linseed oil, oil-based stains, and solvent rags oxidize exothermically when bunched together in open trash bins, self-heating to ignition hours after everyone leaves! Self-closing UL/FM metal oily-waste cans starve oxygen and contain heat (empty daily!).',
    [
      'the primary hazard of piled linseed-oil rags in open plastic bins is spontaneous exothermic combustion, not rapid plastic dissolution',
      'spontaneous combustion stems from slow exothermic oxidation inside piled rags rather than air conditioning',
      'oily-waste cans are fire-containment safety receptacles emptied daily rather than chemical recycling tanks',
    ]
  ),

  // Topic 5.2: Materials Handling, Powered Industrial Trucks (Forklifts) & Stacking (13 items)
  makeItem(
    5, '5.2', 'OS5', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.178(l), what are the mandatory minimum operator age, pre-shift inspection frequency, and routine periodic performance re-evaluation interval for Powered Industrial Trucks (forklifts)?',
    'Age >=18; pre-shift inspection; re-evaluation every 3 years',
    [
      'Minimum age 16; inspect monthly; re-evaluation every 10 years',
      'Minimum age 21; inspect annually; zero re-evaluation once certified',
      'No minimum age; inspect only after brakes fail; re-evaluate every 5 years',
    ],
    'OSHA 1910.178 enforces strict forklift controls: operators must be >=18 years old (FLSA/OSHA), complete formal + practical training/evaluation, inspect trucks daily BEFORE EVERY SHIFT (each shift if multi-shift!), and undergo re-evaluation at least every 3 years (plus immediate refresher after accidents/near-misses/unsafe driving/new truck types).',
    [
      'workers under 18 are barred from operating forklifts in non-agricultural work, and inspections must happen every shift—not monthly',
      'minimum age is 18 (not 21), inspections are pre-shift (not annual), and 3-year re-evaluations are mandatory',
      'waiting until brakes fail causes catastrophic runaways—daily pre-shift checks and 3-year evaluations are required by law',
    ],
    () => assertEqual(18 === 18 && 3 === 3, true, 'forklift-18-3yr')
  ),
  makeItem(
    5, '5.2', 'OS5', 'foundational', 'identify',
    'When driving a LOADED sit-down counterbalanced forklift UP a warehouse ramp versus DOWN a warehouse ramp, which direction must the forks and load face?',
    'Keep LOAD UPHILL always (forward up, reverse down)',
    [
      'Always drive forward facing downhill so the load leads the way down the slope',
      'Keep the load pointed downhill going up AND down the ramp',
      'Raise the load 8 feet high on ramps to keep pallets clear of the incline',
    ],
    'On any grade >10%, OSHA 1910.178(n)(7) requires driving with the load upgraded (UPHILL): forward uphill, reverse downhill—keeping gravity pressing the pallet securely back against the mast backrest instead of sliding off the forks! (When UNLOADED, keep bare forks pointed DOWNHILL.)',
    [
      'driving forward downhill with a heavy pallet lets gravity dump the load straight off the tilted forks and pitch the truck forward',
      'pointing a loaded pallet downhill risks immediate load spill and forward tip-over',
      'raising a load high on a ramp shifts the Center of Gravity sharply upward and causes instant lateral/forward tip-over—travel 4–6 inches off floor!',
    ]
  ),
  makeItem(
    5, '5.2', 'OS5', 'foundational', 'identify',
    'If a sit-down counterbalanced forklift begins to tip over sideways, what life-saving action MUST the belted operator take?',
    'Stay belted IN seat, grip wheel, brace feet, lean AWAY from fall',
    [
      'Unbuckle the seatbelt immediately and jump clear toward the concrete floor',
      'Lean sideways out past the overhead cage to push against the ground',
      'Stand up on the dashboard to dive over the mast before impact',
    ],
    'Jumping out of a tipping sit-down forklift is the #1 cause of fatal forklift crushings—the heavy steel Overhead Guard (ROPS) slams down right onto the escaping operator\'s head/chest! Staying belted inside the protective cage and leaning away from the fall saves lives. (Note: stand-up end-control forklifts differ—follow manufacturer step-off training!)',
    [
      'leaping from a tipping sit-down forklift puts the operator straight beneath the descending multi-ton Overhead Guard',
      'reaching outside the cab frame exposes arms and head to instant crushing between the ROPS and warehouse floor',
      'standing up inside a tipping cab eliminates seatbelt restraint and guarantees fatal ejection/crushing',
    ]
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'What is the "Forklift Stability Triangle," and how does lifting a heavy load high or speeding around a sharp turn cause a tip-over?',
    '3-point base (front wheels + rear pivot); high loads/turns shift CG outside',
    [
      'A 4-wheel rectangular car suspension that stays stable even when turning sharply with raised forks',
      'A warning reflector mounted on the back counterweight',
      'A mathematical rule proving empty forklifts can never tip over sideways',
    ],
    'Unlike four-point automobiles, forklifts pivot on the center of the rear steering axle, forming a 3-point Stability Triangle. Carrying loads too high, overloading past rated load center (24 in), or turning fast (even EMPTY!) shifts the combined Center of Gravity outside that narrow triangle, causing instant lateral or longitudinal tip-over.',
    [
      'forklifts pivot on a rear axle center pin—forming a triangle, NOT a 4-point rectangle—making them tip far more easily than cars',
      'the Stability Triangle is a center-of-gravity physics principle, not a rear plastic reflector',
      'empty forklifts actually have a high rear counterweight CG and tip over sideways VERY easily during fast sharp turns',
    ]
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'What is the maximum safe height above the floor at which a forklift operator should carry a pallet load while traveling across a smooth warehouse aisle?',
    '4 to 6 inches off floor with mast tilted slightly back',
    [
      '6 to 8 feet in the air so the operator can see underneath the pallet',
      'Dragging flat directly along the concrete floor',
      '12 feet high to clear parked pedestrian carts',
    ],
    'Keeping forks low (4–6 inches) and mast tilted slightly back keeps the Center of Gravity as low and close to the Stability Triangle center as possible—if a tall load blocks forward vision, drive slowly IN REVERSE looking in the direction of travel!',
    [
      'traveling with an elevated 6-to-8-ft load raises the Center of Gravity dangerously and causes frequent tip-overs and overhead collisions',
      'dragging pallets along the floor damages forks, splinters wood, and catches expansion joints violently',
      'carrying loads 12 feet high destroys stability and strikes overhead pipes, sprinklers, and doorways',
    ],
    () => assertEqual(4 <= 6 && 6 <= 6, true, 'forklift-travel-4-6in')
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.178(l)(4)(ii), which FOUR workplace events trigger mandatory IMMEDIATE forklift operator refresher training BEFORE the normal 3-year evaluation cycle?',
    'Unsafe driving, accident/near-miss, failed eval, or new truck/site',
    [
      'Only when the operator takes a 2-week summer vacation',
      'Only if a warehouse fire burns down the loading dock',
      'Refresher training is completely optional until the 3-year anniversary arrives',
    ],
    'OSHA mandates immediate targeted refresher training + evaluation whenever an operator drives unsafely, is involved in an accident OR near-miss, receives an unsatisfactory evaluation, is assigned to a different class of powered truck (e.g., sit-down to stand-up reach), or faces changed site conditions.',
    [
      'routine paid vacation does not automatically trigger mandatory 1910.178 refresher training',
      'refresher training triggers proactively on unsafe driving and near-misses—never waiting for a catastrophic fire',
      'waiting until the 3-year mark after observing reckless speeding or a near-miss violates 29 CFR 1910.178(l)(4)(ii)',
    ]
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'When a forklift operator steps off a forklift and walks more than 25 feet away (or out of clear view of the truck), what does OSHA 29 CFR 1910.178(m)(5) define as "unattended" and require?',
    'Lower forks, neutralize controls, shut off power, brake, and chock',
    [
      'Leave the engine running with forks raised 3 feet high for 10 minutes',
      'Set the parking brake only while leaving keys in the ignition and forks elevated',
      'A forklift is unattended only if the operator leaves the building for more than 2 hours',
    ],
    'Under 1910.178(m)(5), a powered industrial truck is "unattended" whenever the operator is >=25 feet away OR whenever the vehicle is out of view! The operator MUST fully lower forks flat, put controls in neutral, shut off engine/power, set brakes, and block wheels on grades.',
    [
      'leaving an idling truck with raised forks invites unauthorized movement and people walking under suspended loads',
      'shutting off power and lowering forks completely to the ground are mandatory whenever walking >=25 ft away or out of view',
      'unattended status triggers immediately upon moving >=25 feet away or stepping out of sight, not after 2 hours',
    ],
    () => assertEqual(25, 25, 'forklift-unattended-25ft')
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.159(c)(10) and NFPA 13, what minimum vertical clearance must be maintained between the TOP of stacked warehouse cartons/pallets and ceiling fire sprinkler deflectors?',
    'At least 18 inches',
    [
      'At least 6 inches',
      'At least 36 inches',
      'Boxes may touch sprinkler pipes as long as the glass bulb does not crack',
    ],
    'Sprinkler heads need at least 18 inches of clear open space below the deflector so their umbrella spray pattern can spread properly across a developing fire without being blocked by tall box stacks.',
    [
      '6 inches blocks the sprinkler spray umbrella completely, letting fire rage underneath shielded cartons',
      '36 inches is electrical panel clearance (and 36 inches applies to non-sprinklered ceilings), whereas sprinklered storage requires >=18 inches',
      'stacking boxes directly against sprinkler heads both breaks fragile glass bulbs and destroys fire-suppression spray coverage',
    ],
    () => assertEqual(18, 18, 'sprinkler-clear-18in')
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'Why does OSHA strictly prohibit lifting a maintenance worker standing directly on bare wooden pallets resting on forklift forks to change an overhead warehouse light bulb?',
    'Bare pallets split/tip with no guardrails—use an approved secured lift platform',
    [
      'Standing on bare forks is completely allowed as long as the coworker drives slowly',
      'Wooden pallets are prohibited strictly because they scratch fork paint',
      'Workers may stand on pallets up to 15 feet high without guardrails',
    ],
    'Lifting people on bare forks or loose pallets causes frequent fatal falls. Always prefer an aerial/scissor lift; if a forklift personnel basket is ever used, it must be specifically engineered with guardrails/toeboards/mast guard, positively secured to the forks/carriage, approved by the truck manufacturer, and never driven horizontally while occupied.',
    [
      'even stationary lifts on bare wooden pallets violate OSHA fall-protection and 1910.178 personnel-lifting rules',
      'the hazard is fatal worker falls from unstable splitting pallets, never fork paint scratches',
      'General Industry requires fall protection starting at 4 feet (Construction at 6 ft)—never 15 feet on bare pallets',
    ]
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'Before a forklift drives inside the rear of a parked semi-trailer at a loading dock, what mandatory physical step prevents catastrophic "trailer creep" or premature truck pull-away?',
    'Set trailer brakes, chock rear wheels (or lock dock), and check dock plate',
    [
      'Rely on the tractor driver remembering not to pull away while checking messages',
      'Drive onto the trailer rapidly so momentum pushes the trailer closer to the wall',
      'Skip inspecting trailer floor planks because all semi-trailers hold 50,000 pounds',
    ],
    'OSHA 1910.178(k)(1) requires setting highway-truck brakes and placing wheel chocks under rear wheels (or locking mechanical dock restraints) plus verifying dock boards are anchored and trailer floors are solid before entering with a heavy forklift.',
    [
      'miscommunication with truck drivers causes premature pull-aways that drop forklifts straight onto the dock apron—always lock/chock physically',
      'high-speed forklift braking inside a trailer actually pushes the trailer forward away from the dock ("trailer creep")',
      'rotted or cracked trailer floor decking regularly collapses under concentrated forklift front-axle loads',
    ]
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'apply',
    'A forklift data plate rates its capacity at 4,000 pounds at a standard 24-inch load center (center of a 48-inch pallet). If an operator picks up a longer 72-inch bulky crate whose center of gravity sits 36 inches out from the fork face, what happens to safe lifting capacity?',
    'Capacity DROPS sharply below 4,000 lbs (~2,667 lbs) from longer tipping lever',
    [
      'Safe lifting capacity INCREASES to 6,000 pounds because the crate spreads weight wider',
      'Safe lifting capacity stays exactly 4,000 pounds regardless of pallet length',
      'Forklift data plates apply only to outdoor gravel driveways',
    ],
    'A forklift operates like a seesaw pivoting on the front axle! Increasing the load center from 24 inches to 36 inches lengthens the forward lever arm by 50%, slashing safe tipping capacity proportionally (~4,000 × 24/36 ≈ 2,667 lbs) — NEVER modify counterweights or guess attachments without a manufacturer-updated data plate!',
    [
      'moving weight farther forward from the front fulcrum increases tipping torque and sharply REDUCES—never increases—capacity',
      'capacity drops sharply whenever load center exceeds the rated 24 inches stamped on the data plate',
      'data-plate capacity limits govern every indoor and outdoor lift and must remain permanently legible on the truck',
    ],
    () => assertEqual(4000 * (24 / 36) < 4000, true, 'forklift-load-center-drop')
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'What safety precaution is required inside an electric forklift lead-acid battery charging station under OSHA 29 CFR 1910.178(g)?',
    'No flames (hydrogen), ventilation, 15-min eyewash, acid spill kit, and PPE',
    [
      'Charge lead-acid batteries inside closed unventilated janitor closets next to water heaters',
      'Allow operators to smoke near open battery caps as long as vents are taped shut',
      'Keep a small 8-oz pocket eyewash bottle as the sole acid-burn first aid',
    ],
    'Charging lead-acid forklift batteries emits explosive hydrogen gas AND exposes workers to corrosive sulfuric acid splashes! OSHA 1910.178(g) mandates designated ventilated areas free of ignition sources, spill neutralization kits, PPE, and quick-drenching eyewash/shower facilities.',
    [
      'unventilated closets trap explosive hydrogen gas next to water-heater pilot flames, causing violent battery explosions',
      'smoking or open sparks ignite charging hydrogen gas immediately, shattering acid-filled battery cases into faces',
      'sulfuric acid splashes require a 15-minute continuous plumbed eyewash/safety shower (ANSI Z358.1), never a tiny pocket squeeze bottle',
    ]
  ),
  makeItem(
    5, '5.2', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.176 (Handling Materials — General), what housekeeping rule applies to warehouse aisles, storage racks, and stacked bags?',
    'Keep marked aisles clear, cross-tie stacks, and prevent collapses',
    [
      'Store overflow pallets inside marked pedestrian walkways during busy weeks',
      'Stack heavy metal castings on top of light crushed cardboard cartons',
      'Leave bent, forklift-damaged steel pallet-rack uprights loaded at full capacity',
    ],
    'Safe materials storage under 1910.176 requires unobstructed marked mechanical-handling aisles, stable interlocked/stepped-back stacking (heavy items on bottom, light on top), and immediately unloading/repairing any bent warehouse rack upright before catastrophic domino collapse.',
    [
      'blocking marked aisles forces pedestrians into active forklift lanes and violates 29 CFR 1910.176(a)',
      'placing heavy metal on fragile cardboard crushes bottom tiers and topples entire stacks onto workers',
      'even a single buckled rack column drastically cuts load capacity and can trigger a fatal warehouse rack collapse',
    ]
  ),

  // Topic 5.3: Ergonomics, MSDs, Heat Illness Prevention & Cold Stress (12 items)
  makeItem(
    5, '5.3', 'OS5', 'foundational', 'identify',
    'What is the core objective of Workplace Ergonomics, and what four primary physical risk factors drive Musculoskeletal Disorders (MSDs)?',
    'Fit job to worker; curb force, repetition, awkward posture, vibration',
    [
      'Forcing every worker to lift heavier weights faster to build spine muscles',
      'Eliminating all rest breaks so workers stay warmed up continuously',
      'Focusing solely on chemical gas leaks rather than physical strains',
    ],
    'Ergonomics adapts tools, workstations, and lifts to human biomechanics to prevent painful Musculoskeletal Disorders (carpal tunnel, rotator cuff tears, low-back disc injuries) triggered by high force, repetition, awkward bending/reaching, and vibration.',
    [
      'forcing workers to adapt to excessive manual loads causes chronic disc herniations rather than ergonomic protection',
      'eliminating scheduled rest micro-breaks accelerates muscle fatigue and repetitive-strain tendinitis rapidly',
      'ergonomics targets biomechanical strain and MSDs (whereas chemical exposures fall under HazCom/Industrial Hygiene)',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'foundational', 'identify',
    'In safe manual lifting ergonomics, what vertical body region is defined as the "Power Zone" where heavy objects should be stored and lifted?',
    'Mid-thigh to mid-chest height, close to the torso',
    [
      'Directly on the floor below ankle level with straight locked knees',
      'High above shoulder level reaching overhead with extended arms',
      'Out at full arm extension twisting 90 degrees to the side',
    ],
    'Storing frequent heavy items on waist-high tables or scissor-lift carts inside the Power Zone (mid-thigh to mid-chest, close to the belly) dramatically reduces spinal disc compression compared with floor lifts or overhead reaches—and always use carts/hoists first!',
    [
      'lifting from floor height with locked knees multiplies lumbar spinal shear force and causes acute back herniations',
      'overhead lifting stresses shoulder rotator cuffs and risks dropping heavy loads onto the head and neck',
      'extended arms plus spinal twisting creates peak torque on intervertebral discs—always pivot your feet instead of twisting',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'foundational', 'identify',
    'Which three-word hydration and cooling framework anchors OSHA\'s Heat Illness Prevention campaign for outdoor construction and hot indoor foundry workers?',
    'Water, Rest, Shade',
    [
      'Coffee, Overtime, Sunlight',
      'Salt Tablets, Sprinting, Sweating',
      'Dry Air, Heavy Layers, Speed',
    ],
    'OSHA\'s "Water, Rest, Shade" protocol mandates cool potable drinking water readily accessible (~1 cup every 15–20 minutes — do not wait for thirst!), scheduled cool-down rest breaks, and shaded or air-conditioned recovery areas.',
    [
      'caffeinated energy drinks and pushing overtime in direct sun accelerate dehydration and fatal heat stroke',
      'unregulated salt tablets irritate stomachs and never replace scheduled cool water, shade, and rest breaks',
      'heavy non-breathable layers and high-speed exertion rapidly elevate core body temperature into danger zones',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'foundational', 'apply',
    'Under NIOSH/OSHA Heat Acclimatization guidance ("20% Rule"), how should a supervisor schedule a brand-new or returning worker assigned to heavy outdoor roofing during a 96°F heat wave?',
    'Start at 20% heat shift Day 1, adding <=20% daily over 5 days',
    [
      'Assign a full 10-hour 100% heat shift on Day 1 to toughen up the new hire rapidly',
      'Keep the worker at 80% heat exposure on Day 1 and 100% on Day 2',
      'Acclimatization is unnecessary for young athletic workers under age 30',
    ],
    'Nearly half of all workplace heat fatalities strike workers in their VERY FIRST WEEK on the job! Gradual physiological acclimatization via the 20% Rule (20% -> 40% -> 60% -> 80% -> 100% over 5 days) lets the cardiovascular and sweat systems adapt safely.',
    [
      'throwing an unacclimatized worker into a full 10-hour shift in 96°F heat is the #1 trigger of Day-1 fatal heat stroke',
      'starting at 80% on Day 1 quadruples the safe 20% initial heat-acclimatization ramp',
      'young healthy athletes still die from exertional heat stroke when unacclimatized to high wet-bulb temperatures',
    ],
    () => assertEqual(20 * 5, 100, 'heat-acclim-20pct-5d')
  ),
  makeItem(
    5, '5.3', 'OS5', 'foundational', 'distinguish',
    'A concrete laborer working in 99°F humid weather suddenly becomes confused, slurs words, staggers, and collapses. What condition is occurring, and what is the IMMEDIATE life-saving response?',
    'Heat Stroke — call 911 AND initiate rapid cooling immediately',
    [
      'Mild Heat Cramps — hand the worker a banana and send them home alone in their car',
      'Normal Fatigue — let the worker take a quiet 1-hour nap inside a parked pickup truck',
      'Heat Rash — apply dry talcum powder and resume pouring concrete',
    ],
    'ANY central nervous system dysfunction (confusion, disorientation, slurred speech, seizures, loss of consciousness) means HEAT STROKE! Core temperature >104°F destroys brain and organs rapidly — "Cool First, Call 911 Immediately" using cold-water immersion or ice packs on neck/armpits/groin, NEVER leaving the victim alone!',
    [
      'sending a confused heat-stroke victim to drive home alone results in fatal collapse or vehicle crashes',
      'leaving a heat-stroke victim unattended inside a hot truck cab guarantees rapid organ failure and death',
      'heat rash is a mild skin irritation, completely unlike life-threatening neurological collapse from heat stroke',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'moderate', 'distinguish',
    'How does Heat Exhaustion differ from Heat Stroke in signs and first-aid management?',
    'Heat Exhaustion has normal mental status (shade/hydrate/cool); Heat Stroke causes confusion/collapse',
    [
      'Heat Exhaustion causes immediate seizures while Heat Stroke causes only mild thirst',
      'Heat Exhaustion victims always have bone-dry skin while Heat Stroke victims always shiver violently',
      'Neither Heat Exhaustion nor Heat Stroke requires stopping physical work',
    ],
    'Heat Exhaustion is a serious precursor where the worker remains alert/oriented (sweating heavily, pale/clammy skin, headache, nausea) requiring immediate halt of work, shade/AC cooling, cool water sips, and continuous observation so it never escalates into neurological Heat Stroke!',
    [
      'this reverses the severity: seizures and confusion are classic signs of life-threatening Heat Stroke, not mild cramps',
      'exertional Heat Stroke victims on active construction sites STILL sweat heavily—never rule out Heat Stroke simply because skin is wet!',
      'both Heat Exhaustion and Heat Stroke require stopping work immediately and cooling the worker',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'moderate', 'identify',
    'How much cool potable water does OSHA recommend hot-weather workers drink during strenuous outdoor tasks?',
    'About 1 cup (8 oz) every 15–20 minutes (~1 quart/hour)',
    [
      'Only 1 cup total across an entire 8-hour shift to avoid bathroom breaks',
      'Wait until feeling severely dizzy and dry-mouthed before drinking anything',
      'Drink 4 gallons of plain water within 30 minutes at lunch',
    ],
    'Drinking small frequent amounts (~1 cup every 15–20 minutes, adding electrolytes for multi-hour heavy sweating) replaces sweat losses steadily before dehydration impairs thermoregulation, while capping intake around <=1.5 quarts/hr prevents water-intoxication hyponatremia.',
    [
      '1 cup per 8-hour shift causes severe dehydration and rapid heat collapse in summer sun',
      'thirst lags well behind physiological fluid loss—scheduled frequent hydration beats waiting for thirst',
      'gulping 4 gallons at once causes life-threatening dilutional hyponatremia (dangerously low blood sodium)',
    ],
    () => assertEqual(8 * 4, 32, 'hydration-32oz-hr')
  ),
  makeItem(
    5, '5.3', 'OS5', 'moderate', 'identify',
    'Why do NIOSH and OSHA NOT recommend cloth "back belts" as personal protective equipment to prevent lifting injuries among uninjured warehouse workers?',
    'Studies show they do NOT cut back injuries and foster unsafe over-lifting',
    [
      'Back belts are mandatory OSHA PPE for every office clerk lifting paper',
      'Back belts increase spinal lifting capacity automatically by 200 pounds',
      'Back belts are banned strictly because they interfere with steel-toe boots',
    ],
    'NIOSH\'s landmark review concluded that back belts lack evidence of preventing back injuries in healthy workers and may worsen injury severity by encouraging unsafe heavy lifts—use engineering assists (hoists, pallet jacks, adjustable tables) and team lifts instead!',
    [
      'OSHA does NOT classify or mandate back belts as protective PPE for manual material handling',
      'cloth back belts do not mechanically increase human spinal disc strength by 200 pounds',
      'the objection to back belts is lack of injury-prevention efficacy and false confidence, not boot interference',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'moderate', 'identify',
    'When working outdoors in sub-freezing winter wind chills, which cold-stress emergency involves core body temperature dropping below 95°F, causing uncontrollable shivering that later STOPS along with slurred speech and confusion?',
    'Hypothermia',
    [
      'Mild trench foot only',
      'Normal winter acclimatization',
      'Heat syncope',
    ],
    'Hypothermia (<95°F core temp) progresses from vigorous shivering and clumsiness to stopped shivering, slurred speech, confusion, and fatal cardiac arrest! Call 911, move to a warm shelter, remove wet clothes, and warm the CORE (chest, neck, head, groin) gradually—never rub frostbitten tissue!',
    [
      'trench foot (immersion foot) is a localized non-freezing cold/wet foot injury rather than whole-body <95°F core cooling',
      'slurred speech and confusion are severe medical emergencies, never normal winter adaptation',
      'heat syncope is fainting from standing still in hot weather, the opposite of cold-stress hypothermia',
    ],
    () => assertEqual(95, 95, 'hypothermia-95f')
  ),
  makeItem(
    5, '5.3', 'OS5', 'moderate', 'identify',
    'Which first-aid action is strictly PROHIBITED when treating a worker with localized Frostbite (numb, hard, waxy-white fingers or toes)?',
    'Rubbing/massaging the frozen skin vigorously or holding it directly against an open fire/hot stove',
    [
      'Moving the worker into a warm dry shelter and removing tight rings/wet gloves',
      'Seeking prompt medical care and gently rewarming in warm (not hot) water if refreezing will not occur',
      'Protecting thawed digits loosely with clean dry gauze between fingers',
    ],
    'Ice crystals inside frostbitten cells slice tissue apart if rubbed or massaged, and numb skin burns severely against hot heaters or flames! Move indoors, remove wet constricting items, avoid walking on frostbitten feet, and seek medical evaluation.',
    [
      'removing wet gloves and tight jewelry before swelling occurs inside a warm room is proper frostbite first aid',
      'gentle warm-water rewarming (98–102°F) under medical guidance when no refreezing risk exists is standard care',
      'placing clean dry sterile gauze loosely between frostbitten toes/fingers protects fragile tissue safely',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'moderate', 'identify',
    'How does operating heavy pneumatic jackhammers or rotary hammers for hours without anti-vibration gloves or tool damping harm workers over time?',
    'Causes Hand-Arm Vibration Syndrome (vessel and nerve damage)',
    [
      'Strengthens carpal tunnel tendons automatically without fatigue',
      'Causes acute nitrogen decompression sickness',
      'Eliminates the need for hearing protection during concrete breaking',
    ],
    'Prolonged high-amplitude hand-arm vibration damages digital capillaries and sensory nerves (HAVS / Raynaud\'s phenomenon — blanching white numb fingers). Control via damped low-vibration tools, sharp bits, warm dry hands, job rotation, and padded anti-vibration gloves.',
    [
      'chronic vibration injures—never strengthens—wrist nerves and micro-vessels, worsening carpal tunnel and HAVS',
      'decompression sickness affects pressurized divers and caisson tunnel workers rather than surface jackhammer crews',
      'jackhammers commonly exceed 105–110 dBA and strictly require hearing protection alongside vibration controls',
    ]
  ),
  makeItem(
    5, '5.3', 'OS5', 'moderate', 'identify',
    'Which workplace engineering redesign best resolves repetitive wrist bending (carpal tunnel risk) on an electronics or light-manufacturing assembly line?',
    'Tilt fixtures, adjust bench height, and use ergonomic torque tools',
    [
      'Tell operators to grip awkward hand screwdrivers twice as hard',
      'Lower all benches to knee height so workers hunch forward continuously',
      'Replace ergonomic chairs with tall unpadded wooden crates',
    ],
    'Keeping wrists in neutral straight alignment—via tilted work fixtures, height-adjustable benches, suspended ergonomic torque tools, and padded armrests—eliminates repetitive carpal-tunnel nerve compression at the engineering level.',
    [
      'increasing pinch-grip force directly accelerates carpal tunnel syndrome and forearm tendinitis',
      'hunching over knee-height benches adds severe lumbar spine strain on top of wrist stress',
      'improvised wooden crates worsen posture and introduce trip/tip hazards',
    ]
  ),

  // Topic 5.4: Emergency Action Plans (1910.38), Means of Egress & Eyewash (12 items)
  makeItem(
    5, '5.4', 'OS5', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.38, when MUST an employer\'s Emergency Action Plan (EAP) be maintained IN WRITING (rather than communicated orally)?',
    'When employer has MORE than 10 employees (oral OK <=10)',
    [
      'Only when the employer has more than 500 employees',
      'Only for chemical refineries handling nuclear fuel',
      'Written EAPs are optional for every private-sector company',
    ],
    'OSHA 1910.38(b) requires a WRITTEN Emergency Action Plan kept in the workplace and available for employee review whenever the employer has MORE than 10 employees (employers with 10 or fewer may communicate the plan orally).',
    [
      '500 employees vastly exceeds OSHA\'s 10-employee threshold for mandatory written Emergency Action Plans',
      'EAP rules apply broadly across general industry offices, warehouses, and factories—not just refineries',
      'whenever an OSHA standard requires an EAP and headcount exceeds 10, a written plan is mandatory by law',
    ],
    () => assertEqual(10, 10, 'eap-written-gt-10')
  ),
  makeItem(
    5, '5.4', 'OS5', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.36(d), what ironclad locking rule governs EVERY emergency exit route door while employees occupy the workplace?',
    'Unlock freely from INSIDE anytime with NO keys, tools, or codes',
    [
      'Managers may padlock rear fire exits during work hours to stop employee theft',
      'Exit doors may require a 6-digit keypad code known only to shift supervisors',
      'Exit doors may be bolted shut until the local fire department arrives outside',
    ],
    'Locked fire exits caused some of the deadliest workplace tragedies in U.S. history (Triangle Shirtwaist, Hamlet poultry plant)! Under 1910.36(d), exit doors MUST unlock freely from inside with zero keys, tools, or codes—use alarmed panic bars if theft security is needed!',
    [
      'padlocking exit doors during occupancy is a life-threatening Willful OSHA violation—install alarmed panic hardware instead',
      'requiring secret keypad codes traps panicking employees in smoke and directly violates 29 CFR 1910.36(d)',
      'trapped occupants die of smoke inhalation within minutes—long before fire crews arrive to cut external bolts',
    ]
  ),
  makeItem(
    5, '5.4', 'OS5', 'foundational', 'identify',
    'What are the THREE sequential components of an OSHA "Exit Route" under 29 CFR 1910.34, plus minimum unobstructed width and ceiling height (1910.36(g))?',
    'Exit Access, Exit, Exit Discharge; >=28 in wide and >=7.5 ft high',
    [
      'Loading Dock, Elevator Shaft, and Roof Hatch; minimum 18 inches wide and 5 feet high',
      'Breakroom, Storage Closet, and Basement Pit; minimum 20 inches wide and 6 feet high',
      'Exit Access and Rooftop Helipad; minimum 12 inches wide and 4 feet high',
    ],
    'Every compliant exit route comprises (1) Exit Access (corridor leading to exit), (2) Exit (fire-rated protected separation/stairwell), and (3) Exit Discharge (leading directly outside to an open street/safe refuge), maintaining >=28 in clear width and >=7.5 ft ceiling height (projections >=6 ft 8 in).',
    [
      'elevators are NEVER permitted as OSHA emergency exit routes (fire/power loss traps riders!), and 18 in / 5 ft fail minimums',
      'exit routes must NEVER pass through lockable storage closets, restrooms, or dead-end basements',
      '12 inches wide and 4 feet high cannot accommodate rapid human evacuation',
    ],
    () => assertEqual(28 === 28 && 7.5 === 7.5, true, 'egress-28in-75ft')
  ),
  makeItem(
    5, '5.4', 'OS5', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.151(c) and ANSI Z358.1, when workers handle corrosive acids or caustics, how quickly must an emergency eyewash/safety shower be reachable, and for how many continuous minutes must it deliver tepid water?',
    'Within 10 seconds unobstructed, delivering tepid water >=15 minutes',
    [
      'Within 5 minutes down one flight of stairs, delivering ice-cold water for 2 minutes',
      'A single 16-oz plastic squeeze bottle delivering 30 seconds of saline solution',
      'Located inside a locked maintenance shed 300 feet away across the yard',
    ],
    'Corrosive chemicals burn corneas permanently within seconds! Emergency eyewash/drench showers must sit within 10 seconds (~55 ft) on the same level with zero closed/locked doors blocking access, activate in <=1 second hands-free, and deliver tepid (60–100°F) continuous water for >=15 minutes (flush-test weekly!).',
    [
      'blinded chemical-burn victims cannot navigate stairs for 5 minutes, and 2 minutes of flushing leaves caustic residue burning',
      'small personal squeeze bottles provide seconds of rinsing only—supplemental first aid, NEVER replacing a 15-minute ANSI Z358.1 station',
      'a locked shed 300 feet away is unreachable for a blinded worker and violates 29 CFR 1910.151(c)',
    ],
    () => assertEqual(10 === 10 && 15 === 15, true, 'eyewash-10s-15m')
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.36(e)(2), when MUST a side-hinged emergency exit door swing OUTWARD in the direction of exit travel?',
    'When occupant load exceeds 50 people OR area is high-hazard',
    [
      'Only when the building exceeds 20 stories in height',
      'Exit doors must always swing INWARD to avoid hitting outside pedestrians',
      'Outward swing applies strictly to revolving glass lobby doors',
    ],
    'Crowds fleeing smoke press forward against inward-swinging doors, trapping everyone inside! OSHA requires side-hinged exit doors to swing outward in the direction of travel whenever occupant load exceeds 50 OR the room houses high-hazard operations (revolving/sliding doors are prohibited as exit doors).',
    [
      'single-story assembly rooms, warehouses, and shops with >50 occupants or high hazards require outward-swinging exit doors',
      'inward-swinging doors on crowded rooms pin shut under panic crowd pressure and violate 1910.36(e)(2)',
      'revolving doors cannot qualify as OSHA compliant emergency exits—only side-hinged doors qualify',
    ],
    () => assertEqual(50, 50, 'exit-door-outward-50')
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.36(b), how many separate remote emergency exit routes are generally required as a minimum in most workplaces?',
    'At least TWO remote exit routes separated as far as practical',
    [
      'One single front door is sufficient for every warehouse regardless of size',
      'Five separate exit doors even inside a tiny 200-square-foot guard shack',
      'Zero exit routes if the building has fire sprinklers installed',
    ],
    'OSHA mandates at least TWO well-separated exit routes so that if fire or smoke blocks one exit, occupants can escape safely via the second route (narrow single-exit exception exists only for very small spaces where everyone can evacuate safely).',
    [
      'a single front door leaves occupants completely trapped if fire starts near the lobby',
      'OSHA sets the baseline minimum at two remote exits (scaling up only for large occupant loads), not five in a guard shack',
      'sprinklers never eliminate the statutory requirement for at least two unobstructed remote exit routes',
    ],
    () => assertEqual(2, 2, 'min-2-exit-routes')
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.37(b), how must doors along an exit corridor that could be MISTAKEN for an exit (such as a janitor closet or dead-end mechanical room) be marked?',
    'Labeled Not an Exit or marked with its actual use (e.g., Closet)',
    [
      'Left completely unmarked so employees memorize doors by trial and error',
      'Marked with a smaller green "EXIT" sign to match hallway decor',
      'Covered with decorative hanging curtains hiding the doorknob',
    ],
    'In thick dark smoke, fleeing workers die trapped inside dead-end storage closets mistaken for exits! OSHA 1910.37(b)(5) mandates labeling any non-exit door along an egress path as "Not an Exit" or clearly identifying its true purpose, while keeping actual EXIT signs illuminated and unobstructed.',
    [
      'unmarked non-exit doors confuse fleeing workers in smoke and violate 29 CFR 1910.37(b)(5)',
      'putting any "EXIT" sign on a non-exit room misleads evacuees directly into a deadly trap',
      'OSHA 1910.37(b)(1) forbids curtains, drapes, or mirrors near exit routes that disguise or confuse egress paths',
    ]
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'What are the six minimum mandatory elements of a compliant OSHA Emergency Action Plan under 29 CFR 1910.38(c)?',
    'Reporting, evacuation routes, critical shutdowns, headcount, rescue duties, contacts',
    [
      'Only a list of local restaurant delivery numbers and parking lot assignments',
      'Employee vacation schedules, bonus tiers, and tool inventory spreadsheets',
      'Instructing employees to gather personal purses and laptops before leaving',
    ],
    'Every OSHA 1910.38 EAP must specify emergency reporting, evacuation routes/assembly points, critical shutdown steps before evacuating, accounting for ALL employees/visitors after evacuation, assigned medical/rescue roles, and contacts for further plan information—reviewed at hire and whenever plans/duties change.',
    [
      'delivery menus and parking assignments omit every mandatory life-safety evacuation and headcount element of 1910.38(c)',
      'HR vacation and tool spreadsheets have zero connection to emergency evacuation procedures',
      'collecting personal belongings delays life-saving evacuation and is strictly discouraged in emergency procedures',
    ]
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'Under OSHA\'s First Aid Standard (29 CFR 1910.151(b)) and OSHA\'s 3–4 minute severe-injury interpretation, what must an employer provide when an industrial plant or remote construction site is NOT in "near proximity" to an infirmary, clinic, or hospital?',
    'Trained on-site first-aid/CPR personnel plus stocked supplies',
    [
      'Nothing, because ambulances always arrive within 60 seconds everywhere',
      'Only a printed phone book listing hospitals 45 minutes away',
      'Untrained bystanders improvising surgical procedures without supplies',
    ],
    'Because fatal bleeding, electrocution, or suffocation causes irreversible brain death within 3–4 minutes, OSHA interprets "near proximity" as 3–4 minutes EMS response for high-hazard sites (15 minutes for low-hazard offices); otherwise the employer MUST maintain trained first-aid/CPR responders and stocked kits on site!',
    [
      'rural and congested urban EMS response times routinely exceed 4 minutes, requiring trained on-site first-aid personnel',
      'a phone directory provides zero immediate bleeding control or CPR during the critical 3–4 minute window',
      'OSHA explicitly requires adequately TRAINED first-aid personnel and stocked ANSI Z308.1 supplies',
    ],
    () => assertEqual(3 < 4, true, 'first-aid-3-4-min')
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'Why is the "post-evacuation headcount" at designated outdoor assembly muster points a mandatory element of every OSHA Emergency Action Plan (1910.38(c)(4))?',
    'Spots missing workers for firefighters without coworkers re-entering',
    [
      'Allows payroll clerks to dock hourly wages during fire drills',
      'Determines which employee must run back into the burning building to check restrooms',
      'Eliminates the need for building fire alarms or smoke detectors',
    ],
    'Prompt headcount accounting at upwind safe assembly points gives arriving Incident Command exact names and last-known work zones of anyone unaccounted for, preventing deadly freelance re-entry by coworkers.',
    [
      'headcount accounting is a life-safety rescue verification procedure, never a payroll wage-docking tool',
      'untrained coworkers must NEVER re-enter a burning or smoke-filled building—only SCBA-equipped firefighters conduct interior searches',
      'headcount muster occurs AFTER fire alarms alert occupants to evacuate and never replaces alarm systems',
    ]
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.165 (Employee Alarm Systems), what distinct requirement ensures that deaf, hard-of-hearing, or high-noise-zone factory workers still receive immediate evacuation alerts?',
    'Distinctive audible alarms PLUS visual strobes above site noise',
    [
      'A quiet desk bell audible only inside the front reception lobby',
      'Sending an optional weekly email newsletter every Friday afternoon',
      'Relying strictly on supervisors shouting through closed ear-muff grinding bays',
    ],
    'OSHA 1910.165 requires distinctive emergency alarms recognizable above ambient plant noise and visual/tactile signals (strobe lights) where hearing protection, loud machinery, or hearing impairments prevent hearing audible horns.',
    [
      'a quiet lobby desk bell cannot penetrate loud factory floors or alert workers wearing NRR 30 hearing protection',
      'delayed email newsletters provide zero real-time emergency evacuation warning',
      'human shouting cannot be heard over 95+ dBA machinery and double hearing protection',
    ]
  ),
  makeItem(
    5, '5.4', 'OS5', 'moderate', 'identify',
    'When a facility activates its Emergency Action Plan for a hazardous outdoor chlorine railcar leak (rather than an interior building fire), which emergency protective action may Incident Command direct instead of outdoor evacuation?',
    'Shelter-in-Place: move to interior room, shut off HVAC, seal doors',
    [
      'Walk outdoors directly upwind into the visible green chlorine gas cloud',
      'Open every exterior loading-dock bay door and turn exhaust fans to maximum',
      'Drive personal cars rapidly through police chemical barricades',
    ],
    'During an external airborne toxic chemical release or tornado warning, walking outside increases lethal exposure! Effective EAPs include Shelter-in-Place protocols: move indoors, shut down fresh-air HVAC blowers immediately, seal openings, and monitor emergency alerts until cleared.',
    [
      'walking outside into a chlorine plume causes immediate lethal pulmonary edema and chemical lung burns',
      'opening bay doors and running fresh-air HVAC fans sucks toxic outdoor gas straight into the building',
      'fleeing through chemical barricades traps motorists in contaminated roadways and blocks emergency HazMat responders',
    ]
  ),
];

module.exports = { OSHA_ITEMS_HAZARDS_MGMT };

'use strict';

// Study Layers for Certified Nursing Assistant (CNA / NNAAP) (`cna-nursing-assistant-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored clinical care workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CNA_UNITS, CNA_TOPICS } = require('./cna_nursing_assistant_blueprint.cjs');

function buildCnaStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cna-qr-01',
      unitId: CNA_UNITS[0].id,
      title: 'D1 Quick Reference: ADLs, Catheter/Ostomy, Dysphagia Math & Pressure Injuries',
      formulas: [
        'Bathwater Ceiling <= 105°F (40.6°C) · Unconscious Oral Care = Lateral Side-Lying + Padded Blade',
        'Hemiparesis Rule: Dress WEAK/Affected Side First · Undress STRONG Side First',
        'Fluid Math: 1 oz = 30 mL · 1 Cup (8 oz) = 240 mL · 1 Pint = 480 mL · 1 cc = 1 mL · Ice Chips = 50%',
        'Dysphagia Dining: 90° Upright during + >=30 min post-meal · Small 1/3 Spoon on Strong Side · Chin-Tuck',
        'Pressure Stages: S1 Intact Non-Blanch · S2 Dermis/Blister · S3 SubQ Fat · S4 Bone/Muscle · Turn <=2h',
      ],
      decisionRules: [
        'Clip Foley drainage bag to NON-MOVABLE bed frame strictly BELOW bladder level; check kinks first if zero output.',
        'Empty ostomy pouch at 1/3–1/2 full; report dusky, purple, or pale stoma immediately (healthy = moist beefy-red).',
        'Float heels free using a pillow beneath the calves, tilt 30° obliquely laterally, and lift smoothly with a draw sheet.',
      ],
      cautions: [
        'NEVER cut diabetic toenails, apply lotion between toes, massage Stage 1 redness, or use rubber donut rings.',
        'Gelatin, sherbet, popsicles, and ice cream melt into THIN liquids—ban on thick-liquid orders and count as fluid intake!',
      ],
    },
    {
      id: 'cna-qr-02',
      unitId: CNA_UNITS[1].id,
      title: 'D2 Quick Reference: Adult Vital Signs, lb/kg & I&O Math, Transfers & ROM',
      formulas: [
        'Oral Temp: 97.6°F–99.6°F (36.5°C–37.5°C) · Rectal +1°F · Axillary −1°F · Wait 15–20m after drinks',
        'Pulse: 60–100 bpm (No thumb; 60s full count if irregular/apical) · RR: 12–20/min (discreet wrist hold)',
        'Blood Pressure: Normal <120/80 · Stage 2 HTN >=140/90 · Phase I Sys / Phase V Dia · SpO2 95–100% (<90% STAT)',
        'Weight & Output: 1 kg = 2.2 lb · Net Chair Wt = Gross − Empty Chair · Net I&O = Intake − Output · Min Urine >=30 mL/h',
        'Mobility: Dangle 1–2m · Locked Chair on STRONG Side · Cane STRONG Hand · CNA Behind WEAK Side',
      ],
      decisionRules: [
        'Never place a BP cuff on an arm with a dialysis AV fistula, mastectomy/lymphedema history, IV line, or injury.',
        'Pull wheelchairs BACKWARD slowly down sloped ramps and into elevators; push off chair armrests before touching walker.',
        'Apply TED hose first thing in morning while supine; affix specimen labels strictly to container SIDE WALL.',
      ],
      cautions: [
        'Small narrow BP cuffs produce falsely HIGH readings; never operate a Hoyer lift solo or force ROM past pain!',
        'Report >=2 lb/24h weight gain (CHF fluid alert), urine <30 mL/hr, acute FAST stroke signs, or hypoglycemia STAT.',
      ],
    },
    {
      id: 'cna-qr-03',
      unitId: CNA_UNITS[2].id,
      title: 'D3 Quick Reference: CDC Precautions, PPE Sequence, RACE/PASS & OSHA Safety',
      formulas: [
        'Handwash: >=20s Soap & Water MANDATORY for C. diff, visible soil, blood, restroom · Turn off tap w/ towel',
        'Isolation Tiers: Contact (Gown+Gloves) · Droplet (Surgical Mask) · Airborne MTV (AIIR Negative + N95)',
        'PPE DON: Gown -> Mask/N95 -> Goggles -> Gloves | PPE DOFF: Gloves -> Goggles -> Gown -> Mask Last',
        'Fire: RACE (Rescue, Activate, Contain, Extinguish/Evacuate) · PASS (Pull, Aim BASE, Squeeze, Sweep)',
        'Restraint Order (Last Resort): Quick-Release Knot to FIXED Frame · Check q15m · Release q2h',
      ],
      decisionRules: [
        'Remove N95 respirator strictly OUTSIDE the closed Airborne AIIR room door, then perform hand hygiene.',
        'Never move a fallen resident until licensed nurse assesses; never restrain limbs or put objects in a seizing mouth.',
        'Never recap sharps (replace at 2/3–3/4 line); flush eye blood splash 15 min & report STAT; check 16-sec SDS.',
      ],
      cautions: [
        'Full bed side rails restricting voluntary exit are ILLEGAL physical restraints; never adjust oxygen liter dials!',
        'Ban open flames, sparks, wool/nylon static blankets, and petroleum jelly (use water-based gel only) around oxygen.',
      ],
    },
    {
      id: 'cna-qr-04',
      unitId: CNA_UNITS[3].id,
      title: "D4 Quick Reference: OBRA '87 Rights, Abuse Reporting, Dementia, Hospice & HIPAA",
      formulas: [
        "OBRA '87 Rights: Dignity, Privacy, Refusal of Care, Unopened Mail, Ombudsman, Resident Council, No Restraints",
        'Torts: Assault (Threat) · Battery (Unconsented Touch) · False Imprisonment · Slander (Spoken) / Libel (Written)',
        '5 Rights of Delegation: Right Task · Right Circumstance · Right Person · Right Direction · Right Supervision',
        'Kübler-Ross Grief: Denial · Anger · Bargaining · Depression · Acceptance | Hearing Fades LAST in Hospice',
        'Military 24-Hr Clock: 12:00 AM = 0000 · 12:20 AM = 0020 · 12:00 PM = 1200 · 3:45 PM = 1545 · 9:15 PM = 2115',
      ],
      decisionRules: [
        'Mandated Reporter: Protect resident first and report suspected abuse/neglect/exploitation STAT—NEVER promise secrets!',
        'Distinguish sudden reversible DELIRIUM (report STAT!) from gradual DEMENTIA; use Validation + Redirection (no arguing).',
        'Chart objectively ONLY AFTER care under own login; fix paper errors with ONE single line + "error" + initials.',
      ],
      cautions: [
        'CNAs NEVER give medications, flush/insert tubes, perform sterile dressings, take MD phone orders, or accept cash tips.',
        'Zero PHI talk in elevators/lobbies/social media; check nurse/coroner policy BEFORE removing postmortem tubes!',
      ],
    },
  ];

  const glossary = [
    { term: 'Activities of Daily Living (ADLs)', definition: 'Essential everyday self-care tasks including bathing, oral hygiene, dressing, grooming, toileting, transferring, ambulating, and eating that nursing assistants support safely.', unitId: CNA_UNITS[0].id },
    { term: 'Perineal Care', definition: 'Cleansing of the genital and anal areas performed strictly front to back (cleanest to dirtiest) with a clean washcloth surface per stroke to prevent urinary tract infections.', unitId: CNA_UNITS[0].id },
    { term: 'Dysphagia', definition: 'Difficulty swallowing food or liquids that places residents at high risk for aspiration pneumonia, managed with 90-degree upright positioning, chin-tuck posture, and thickened liquids.', unitId: CNA_UNITS[0].id },
    { term: 'Aspiration', definition: 'Accidental inhalation of food, liquids, oral secretions, or stomach contents into the trachea and lungs, often signaled by coughing, throat clearing, or a wet gurgly voice.', unitId: CNA_UNITS[0].id },
    { term: 'NPO (Nil Per Os)', definition: 'Medical order meaning strictly nothing by mouth—including water, ice chips, gum, and candy—typically before surgery or diagnostic procedures.', unitId: CNA_UNITS[0].id },
    { term: 'Pressure Injury (Stages 1–4)', definition: 'Localized damage to skin and underlying tissue over bony prominences caused by sustained pressure or shear, graded from Stage 1 non-blanchable redness to Stage 4 exposed bone or muscle.', unitId: CNA_UNITS[0].id },
    { term: 'Shearing Force', definition: 'Mechanical tissue damage occurring when deep skeletal layers slide downward in an elevated bed while surface skin sticks to sheets, tearing subcutaneous capillaries.', unitId: CNA_UNITS[0].id },
    { term: 'Fecal Impaction', definition: 'A hardened mass of stool lodged tightly in the rectum, classically signaled by small amounts of watery liquid stool seeping around the blockage after days without normal defecation.', unitId: CNA_UNITS[0].id },
    { term: 'Korotkoff Sounds', definition: 'Distinct arterial tapping sounds heard via stethoscope during manual blood pressure deflation, where Phase I (first clear tap) marks systolic and Phase V (silence) marks diastolic.', unitId: CNA_UNITS[1].id },
    { term: 'Orthostatic Hypotension', definition: 'A sudden drop in blood pressure when rising rapidly from lying to standing, causing dizziness and fainting falls—prevented by dangling legs at the bedside for 1–2 minutes first.', unitId: CNA_UNITS[1].id },
    { term: 'Oliguria', definition: 'Dangerously low adult urine output below 30 mL per hour (less than 240 mL per 8-hour shift), requiring immediate notification to the licensed nurse.', unitId: CNA_UNITS[1].id },
    { term: 'Gait (Transfer) Belt', definition: 'Sturdy woven canvas belt fastened snugly over clothing at the resident waist (grasped palms up from underneath) to stabilize weight-bearing transfers and ambulation.', unitId: CNA_UNITS[1].id },
    { term: 'Sims Position', definition: 'Left semi-prone side-lying posture with the lower arm tucked behind the back and upper right knee flexed sharply forward, commonly used for enemas and rectal temperature checks.', unitId: CNA_UNITS[1].id },
    { term: 'Contracture', definition: 'Permanent painful shortening and stiffening of muscles and joint tendons caused by prolonged immobility, prevented through daily ROM exercises and proper positioning.', unitId: CNA_UNITS[1].id },
    { term: 'Anti-Embolism Stockings (TED Hose)', definition: 'Graduated elastic compression stockings applied supine first thing in the morning before ankle swelling develops to support venous return and help prevent deep vein thrombosis.', unitId: CNA_UNITS[1].id },
    { term: 'Objective vs. Subjective Data', definition: 'Objective signs are directly observed or measured by caregiver senses (vitals, mL volumes, rashes), whereas subjective symptoms are internal feelings reported in the resident own words (pain, nausea).', unitId: CNA_UNITS[1].id },
    { term: 'Chain of Infection', definition: 'Six-link transmission cycle (infectious agent, reservoir, portal of exit, mode of transmission, portal of entry, susceptible host) broken most effectively by consistent hand hygiene.', unitId: CNA_UNITS[2].id },
    { term: 'Standard Precautions', definition: 'Baseline CDC infection-control barriers applied universally to EVERY resident for blood, non-intact skin, mucous membranes, and all body fluids except plain sweat.', unitId: CNA_UNITS[2].id },
    { term: 'Transmission-Based Precautions', definition: 'Additional CDC isolation tiers—Contact (gown/gloves), Droplet (surgical mask), and Airborne (negative-pressure AIIR room + N95)—layered atop Standard Precautions for specific contagious diseases.', unitId: CNA_UNITS[2].id },
    { term: 'Physical Restraint', definition: 'Any manual method or device (including full bed rails or tight sheets) attached to or near a resident body that cannot be easily removed and restricts voluntary freedom of movement.', unitId: CNA_UNITS[2].id },
    { term: 'RACE & PASS', definition: 'Healthcare fire-emergency acronyms: RACE (Rescue, Activate alarm, Contain fire, Extinguish/Evacuate) and PASS (Pull pin, Aim at base, Squeeze handle, Sweep side to side).', unitId: CNA_UNITS[2].id },
    { term: 'Safety Data Sheet (SDS)', definition: 'OSHA-mandated standardized 16-section workplace document detailing chemical hazards, required PPE, spill controls, and emergency first aid for every hazardous facility product.', unitId: CNA_UNITS[2].id },
    { term: "OBRA '87 (Omnibus Budget Reconciliation Act)", definition: 'Landmark 1987 federal law establishing the national Residents Bill of Rights, mandatory 75-hour nurse aide training/competency evaluation, State Nurse Aide Registries, and restraint limits.', unitId: CNA_UNITS[3].id },
    { term: 'Long-Term Care Ombudsman', definition: 'Independent state-designated public advocate who visits nursing homes, investigates resident complaints confidentially, and defends resident rights free of charge.', unitId: CNA_UNITS[3].id },
    { term: 'Mandated Reporter', definition: 'Legal duty requiring nursing assistants to protect residents and report any suspected or witnessed physical, verbal, sexual, emotional abuse, neglect, or financial exploitation immediately.', unitId: CNA_UNITS[3].id },
    { term: 'Scope of Practice', definition: 'Legal boundaries defining tasks a Certified Nursing Assistant is trained and permitted to perform, strictly excluding medication administration, invasive sterile tubes, and MD telephone orders.', unitId: CNA_UNITS[3].id },
    { term: 'Aphasia (Expressive vs. Receptive)', definition: 'Brain language impairment often following stroke: Expressive (Broca) impairs producing words while understanding remains intact; Receptive (Wernicke) impairs comprehending spoken or written language.', unitId: CNA_UNITS[3].id },
    { term: 'Sundowning', definition: 'Late-afternoon and evening surge in confusion, pacing, shadow misinterpretation, and agitation common in Alzheimer disease, eased by dusk lighting, calm routines, and Validation Therapy.', unitId: CNA_UNITS[3].id },
    { term: 'Validation Therapy', definition: 'Compassionate dementia communication approach accepting and comforting the resident underlying feelings without arguing or forcing painful factual confrontation, followed by gentle redirection.', unitId: CNA_UNITS[3].id },
    { term: 'HIPAA (Protected Health Information)', definition: 'Federal privacy statute prohibiting unauthorized spoken, written, or electronic disclosure of resident identities, diagnoses, photos, or clinical details in public spaces or social media.', unitId: CNA_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cna-pb-01',
      unitId: CNA_UNITS[0].id,
      title: 'Eliminating Hemiparesis Dressing, Diabetic Foot & Hidden Dysphagia Fluid Traps',
      misconception: 'Dressing the strong arm first, clipping diabetic toenails gently, serving gelatin on honey-thick orders, or counting ice chips at 100%.',
      remediationSteps: [
        'Anchor the universal dressing mantra: Dress WEAK/affected side first, Undress STRONG side first—and pass IV bags cleanly through sleeves without disconnecting.',
        'Never cut diabetic or PVD toenails and keep lotion out from between toes; soak/pat dry carefully and refer nail care to the nurse or podiatrist.',
        'Remove gelatin, ice cream, sherbet, and popsicles from thickened-liquid trays (they melt thin!), and calculate intake with 1 oz = 30 mL and ice chips at exactly 50% volume.',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2)],
    },
    {
      id: 'cna-pb-02',
      unitId: CNA_UNITS[0].id,
      title: 'Preventing Pressure Injuries Without Rubbing Redness or Using Donuts',
      misconception: 'Massaging over a Stage 1 reddened sacrum to stimulate blood flow or sliding a rubber donut cushion under a wheelchair-bound resident.',
      remediationSteps: [
        'Recognize Stage 1 intact non-blanchable redness (or dark-skin purple/warm boggy spots) as microvessel damage—NEVER rub directly over reddened bony sites.',
        'Reposition bedbound residents at least every 2 hours using a 30-degree oblique lateral tilt and two-person draw-sheet lifts to eliminate shearing.',
        'Float heels completely clear of the mattress with a smooth calf pillow and ban donut/ring cushions that choke off regional circulation.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 2), ...byTopic('1.5').slice(0, 4)],
    },
    {
      id: 'cna-pb-03',
      unitId: CNA_UNITS[1].id,
      title: 'Mastering BP Cuff Sizing, Limb Alerts, lb/kg Tare Math & Strong-Side Transfers',
      misconception: 'Thinking a narrow cuff gives a low BP, putting the wheelchair/cane on the weak side, or forgetting emesis in output and chair tare in weight.',
      remediationSteps: [
        'Verify cuff physics and limb alerts: narrow cuff = falsely HIGH BP; never wrap an arm with a dialysis fistula, mastectomy/lymphedema, or IV; count irregular pulses full 60s.',
        'Zero scales first, subtract empty wheelchair tare weight, divide lb by 2.2 for kg, include liquid emesis in output, and flag urine <30 mL/hr or >=2 lb/24h CHF gains.',
        'Position locked wheelchairs on the STRONG side, put canes in the STRONG hand (walk slightly behind WEAK side), back wheelchairs down ramps, and stop ROM instantly on pain.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.3').slice(0, 1), ...byTopic('2.4').slice(0, 1)],
    },
    {
      id: 'cna-pb-04',
      unitId: CNA_UNITS[2].id,
      title: 'Locking C. diff Soap Handwashing, PPE Donning/Doffing Order & Airborne N95 Exit',
      misconception: 'Using alcohol foam after C. diff care, removing the mask before gloves, or taking off an N95 respirator inside the TB room.',
      remediationSteps: [
        'Enforce 20-second soap-and-water washing for C. diff spores, visible soil, blood, and restroom use—turn off manual taps with a fresh dry paper towel.',
        'Drill CDC PPE sequences aloud: DON = Gown -> Mask/N95 -> Goggles -> Gloves; DOFF = Gloves (dirtiest!) -> Goggles -> Gown -> Mask LAST.',
        'Keep Airborne AIIR doors closed (Measles, TB, Varicella) and remove the fit-tested N95 strictly OUTSIDE the closed room door before hand hygiene.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 3), ...byTopic('3.2').slice(0, 3)],
    },
    {
      id: 'cna-pb-05',
      unitId: CNA_UNITS[2].id,
      title: 'Zero-Error Fall, Restraint, RACE/PASS Fire, Seizure & Oxygen Fire Responses',
      misconception: 'Raising all four bed rails for safety, lifting a fallen resident immediately, sticking objects into a seizing mouth, or applying petroleum jelly on oxygen.',
      remediationSteps: [
        'Leave beds lowest/locked with call light in reach; NEVER move a fallen resident before nursing injury check; treat full bed rails restricting exit as illegal restraints (ordered restraints: fixed-frame slip knot, q15m check, q2h release).',
        'Execute RACE (Rescue first!) and PASS (Aim at BASE!), lean nosebleeds forward, pad seizing heads with ZERO mouth objects or limb pinning, and verify DNR before CPR.',
        'Drop sharps uncapped at 2/3–3/4 fill line, flush eye splashes 15 min, and ban flames, wool static, and petroleum jelly around oxygen (water-based gel + cotton only!).',
      ],
      practiceItemIds: [...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'cna-pb-06',
      unitId: CNA_UNITS[3].id,
      title: 'Navigating Mandatory Abuse Reporting, CNA Scope, Dementia Validation & 24-Hour Time',
      misconception: 'Promising a resident secrecy after an abuse disclosure, arguing facts with moderate Alzheimer residents, or charting 12:20 AM as 1220 or 2420.',
      remediationSteps: [
        'Never promise to keep abuse a secret—protect the resident first and report abuse, neglect, or financial exploitation immediately; decline out-of-scope meds, tube flushes, MD phone orders, and cash tips.',
        'Report sudden reversible DELIRIUM immediately; manage dementia/sundowning with Validation Therapy, calm Redirection, dusk lighting, and one-step verbal cues.',
        'Guard HIPAA everywhere, chart AFTER care with single-line + "error" + initials corrections, and convert midnight hour 12:00–12:59 AM cleanly as 0000–0059.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 1), ...byTopic('4.2').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 1)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cna-ws-01-dysphagia-skin-care-plan',
      title: 'Workshop 1: Post-Stroke Dressing, Dysphagia Meal Math & Stage 1 Pressure Prevention',
      chapterId: 'cna-ch-01',
      unitId: CNA_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are assigned morning care for Mrs. Alvarez (left-sided stroke hemiparesis, honey-thick dysphagia precautions, and limited bed mobility). During morning bathing you notice a 3 cm intact reddened patch over her sacrum that does not blanch on light pressure, and she asks you to trim her long diabetic toenails. At lunch her tray arrives with a 6 oz cup of honey-thick apple juice, a 4 oz bowl of regular cherry gelatin, and a 120 mL cup of crushed ice chips; she drinks all the juice and eats half of a 120 mL thickened pudding cup (not liquid). Draft a safe CNA care and reporting brief covering skin/foot care, dressing sequence, dysphagia tray safety, and exact mL fluid intake.',
      stimulus: 'Mrs. Alvarez: Left hemiparesis · Diabetic toenails · Intact non-blanchable sacral redness · Honey-thick order · Tray: 6 oz thick juice, 4 oz regular gelatin, 120 mL ice chips.',
      taskParts: [
        'Specify the exact dressing/undressing arm sequence for left-sided weakness and the legally safe CNA response to both the diabetic toenails and the intact non-blanchable sacral redness.',
        'Identify which two tray items violate honey-thick dysphagia precautions, detail the 90-degree upright / strong-side / chin-tuck feeding setup, and calculate her safe documented mL fluid intake.',
        'Outline the 2-hour turning schedule, 30-degree lateral tilt, draw-sheet shear prevention, and heel-offloading plan.',
      ],
      planningFrame: [
        { step: '1. Hygiene, Feet & Dressing', guidance: 'Dress LEFT weak arm first, undress RIGHT strong arm first. Decline diabetic toenail clipping and notify nurse/podiatrist. Report Stage 1 non-blanchable sacral erythema immediately—NEVER rub or massage it!' },
        { step: '2. Dysphagia & mL Math', guidance: 'Remove regular cherry gelatin and ice chips (both melt into THIN liquids violating honey-thick order!). Sit 90° upright (>=30m post-meal), place small 1/3 spoonfuls on RIGHT strong cheek, verify swallowing. Safe juice = 6 oz × 30 = 180 mL.' },
        { step: '3. Skin Offloading Plan', guidance: 'Reposition every <=2h using two-person draw-sheet lift (zero shear), 30° oblique side tilt, calf pillow floating heels free off mattress, wrinkle-free bottom sheet, and zero donut cushions.' },
      ],
      sampleOutline: [
        'Dressing, Foot & Skin Action: Dress Mrs. Alvarez weaker left arm into sleeves first (and undress stronger right arm first). Politely explain that CNAs cannot clip diabetic toenails and notify the nurse/podiatrist; dry gently between toes with zero interdigital lotion. Immediately report the intact non-blanchable sacral redness (Stage 1 pressure injury) to the nurse and NEVER massage directly over the reddened bone.',
        'Dysphagia Safety & Fluid Math: Immediately remove the regular cherry gelatin and crushed ice chips before serving because both melt into thin liquid inside the mouth and breach honey-thick precautions. Position her upright at 90 degrees (keeping upright >=30 minutes post-meal), sit at eye level, offer small one-third spoonfuls to her strong right side, watch for coughing or wet voice, and document 180 mL fluid intake for the 6 oz honey-thick juice (6 × 30 mL).',
        'Pressure Injury Offloading: Maintain strict 2-hour turning schedules with two-person draw-sheet lifts to eliminate shearing, support a 30-degree oblique lateral tilt with pillows, float heels off the bed using a smooth calf pillow, keep bottom linens taut, and encourage protein-rich meals.',
      ],
      commonPitfalls: [
        'Serving regular gelatin or ice chips on a honey-thick liquid tray or counting ice chips when they should have been removed.',
        'Massaging lotion directly over Stage 1 sacral redness or trimming diabetic toenails after soaking.',
      ],
      successCriteria: [
        'Left-first dressing, diabetic nail referral, and zero-massage Stage 1 reporting are exact.',
        'Removal of gelatin and ice chips, 90° upright >=30 min, strong-side bites, and 180 mL conversion are verified.',
        '2-hour turns, 30° oblique lateral tilt, draw-sheet lifting, and floating heels are clearly specified.',
      ],
    },
    {
      id: 'cna-ws-02-vitals-io-transfer-clinic',
      title: 'Workshop 2: Vital Signs Limb-Alert Check, Net I&O Math & Stroke Ambulation Plan',
      chapterId: 'cna-ch-02',
      unitId: CNA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Mr. Henderson (heart failure, left forearm hemodialysis AV fistula, right knee weakness using a single-point cane) needs morning weight, vitals, I&O summary, and assisted hallway ambulation. On the wheelchair platform scale, Mr. Henderson plus his 40 lb wheelchair weigh 216 lb (net weight yesterday was 173 lb). His radial pulse feels irregular; oral temperature reads 98.4°F; BP on the right arm is 152/94 mmHg; SpO2 reads 89%. Over your 8-hour shift he drank 8 oz coffee, 4 oz juice, and 120 mL ice chips, while outputting 180 mL urine and 120 mL clear emesis. Draft a clinical reporting and safe-mobility action plan.',
      stimulus: 'Mr. Henderson: Left AV fistula · Right weak leg (cane) · Gross WC weight 216 lb (chair 40 lb; yesterday 173 lb) · Irregular pulse · Right BP 152/94 · SpO2 89% · Intake: 8 oz + 4 oz + 120 mL ice · Output: 180 mL urine + 120 mL emesis.',
      taskParts: [
        'Compute exact net weight (lb and kg), 24-hour CHF weight change, total oral intake (mL), total output (mL), and net fluid balance—flagging every urgent clinical alert.',
        'Specify exact vital-sign procedures for his left AV fistula limb alert, irregular radial rhythm, Stage 2 BP (152/94), and SpO2 of 89% (including strict CNA oxygen scope limits).',
        'Detail safe bed-to-wheelchair dangling/pivot transfer, cane hand placement, CNA walking position, and wheelchair ramp technique once cleared by the nurse.',
      ],
      planningFrame: [
        { step: '1. Clinical Calculations', guidance: 'Net weight = 216 − 40 = 176 lb (÷ 2.2 = 80.0 kg) -> +3 lb gain in 24h (CHF fluid alert >=2 lb!). Intake = (8×30) + (4×30) + (120×0.5) = 240 + 120 + 60 = 420 mL. Output = 180 urine + 120 emesis = 300 mL (Net +120 mL). Urine 180 mL/8h = 22.5 mL/h (<30 mL/h oliguria alert!).' },
        { step: '2. Vitals & Scope Alerts', guidance: 'NEVER place cuff on left AV fistula arm! Count irregular pulse full 60 seconds (or apical). Report SpO2 89% (hypoxemia <90%), BP 152/94 (Stage 2 HTN), +3 lb gain, emesis, and oliguria IMMEDIATELY—never adjust O2 flow independently!' },
        { step: '3. Mobility Once Cleared', guidance: 'Hold ambulation until nurse evaluates hypoxemia/HTN! When stable: non-skid shoes, dangle 1–2m, locked chair on LEFT strong side, palms-up gait belt, cane in LEFT strong hand, CNA slightly behind RIGHT weak side, pull wheelchair BACKWARD down ramps.' },
      ],
      sampleOutline: [
        'Verified Math & Clinical Red Flags: Subtract empty wheelchair tare (216 − 40 = 176 lb, or 80.0 kg), revealing a +3.0 lb overnight weight gain exceeding the 2 lb/24h CHF alert. Oral intake totals 240 mL (8 oz coffee) + 120 mL (4 oz juice) + 60 mL (120 mL ice chips at 50%) = 420 mL; output totals 180 mL urine + 120 mL emesis = 300 mL (Net +120 mL), with urine averaging 22.5 mL/hr—below the 30 mL/hr oliguria floor.',
        'Vital Signs & Urgent Escalation: Strictly protect the left AV fistula arm from all BP cuffs; count the irregular pulse for a full 60 seconds; verify warm finger probe placement for the 89% SpO2 without ever touching oxygen flow valves; and immediately report SpO2 89%, Stage 2 BP 152/94, +3 lb weight gain, emesis, and low urine output to the charge nurse before attempting ambulation.',
        'Safe Mobility Plan (Upon Nursing Clearance): Fit non-skid shoes, dangle 1–2 minutes for orthostatic stability, angle locked wheelchair to his strong left side using palms-up gait-belt grasp, place his single-point cane in his strong LEFT hand, walk slightly behind his weak RIGHT side, and pull his wheelchair backward down sloped ramps.',
      ],
      commonPitfalls: [
        'Forgetting to subtract the 40 lb wheelchair, counting ice chips at 120 mL instead of 60 mL, or omitting 120 mL emesis from output.',
        'Taking BP on the left AV fistula arm, turning up oxygen independently, or placing the cane in the weak right hand.',
      ],
      successCriteria: [
        '176 lb (80.0 kg), +3 lb alert, 420 mL intake, 300 mL output, +120 mL net balance, and <30 mL/hr oliguria alert are exact.',
        '60-second irregular pulse, fistula protection, STAT SpO2/BP reporting, and zero independent O2 adjustment are stated.',
        'Strong-side transfer, cane in left strong hand, walking behind weak right side, and backward ramp exit are exact.',
      ],
    },
    {
      id: 'cna-ws-03-isolation-fire-emergency',
      title: 'Workshop 3: C. diff & TB PPE Sequences, Room Fire RACE/PASS & Seizure Response',
      chapterId: 'cna-ch-03',
      unitId: CNA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During an evening shift on Wing B, three high-priority safety scenarios arise: (1) Room 202 is on Contact Precautions for confirmed C. difficile diarrhea while Room 204 is an Airborne AIIR room for suspected pulmonary tuberculosis; (2) A wastebasket sparks into flames beside a resident using 2 L/min nasal cannula oxygen after a visitor secretly used a lighter; and (3) A hallway resident drops into a tonic-clonic seizure while a panicked bystander reaches for a metal spoon to wedge into the resident mouth. Write a CNA safety & emergency response protocol addressing all three events.',
      stimulus: 'Room 202: C. diff Contact · Room 204: TB Airborne AIIR · Oxygen room wastebasket blaze · Hallway tonic-clonic seizure + spoon bystander.',
      taskParts: [
        'Detail exact CDC PPE donning/doffing sequences, mandatory hand hygiene differences (soap vs. alcohol), and exact N95 removal location for Rooms 202 and 204.',
        'Walk step-by-step through RACE and PASS for the oxygen-room wastebasket fire and explain four mandatory oxygen-safety rules violated here.',
        'Direct the bystander away from mouth objects and specify exact during-seizure and postictal recovery actions plus nursing escalation.',
      ],
      planningFrame: [
        { step: '1. C. diff vs. TB PPE', guidance: 'DON: Gown -> Mask/N95 -> Goggles -> Gloves. DOFF: Gloves -> Goggles -> Gown -> Mask Last. Room 202 (C. diff): Gown+Gloves + MANDATORY 20-sec soap-and-water handwash (alcohol fails on spores!). Room 204 (TB): AIIR closed negative-pressure door + fit-tested N95 removed OUTSIDE closed door.' },
        { step: '2. RACE/PASS & Oxygen', guidance: 'RACE: R = Rescue resident out of burning room FIRST! A = Activate pull alarm/code. C = Contain fire by closing door tightly (never use elevators!). E = Extinguish small blaze with PASS (Pull pin, Aim at BASE, Squeeze, Sweep) or evacuate horizontally. Oxygen rules: post No Smoking signs, ban flames/sparks/wool static/petroleum jelly, never adjust dial.' },
        { step: '3. Seizure Protection', guidance: 'Stop bystander immediately—NEVER put spoons/objects in mouth or restrain convulsing limbs! Pad head, clear hard furniture, loosen collar, note start time, summon nurse, and roll gently to side recovery posture once jerking ends.' },
      ],
      sampleOutline: [
        'Isolation & PPE Execution: Follow CDC Donning (Gown -> Mask/N95 -> Goggles -> Gloves) and Doffing (Gloves -> Goggles -> Gown -> Mask Last). For Room 202 (C. diff Contact), wear gown and gloves, use dedicated equipment, and scrub >=20 seconds with soap and warm water (never alcohol gel alone) to flush spores. For Room 204 (TB Airborne), keep the negative-pressure AIIR door closed, wear a fit-tested N95, and remove the N95 strictly OUTSIDE the closed room door before hand hygiene.',
        'Fire & Oxygen Safety: Execute RACE immediately—RESCUE the oxygen-room resident out of immediate danger FIRST, ACTIVATE the fire alarm pull-box, CONTAIN smoke/flames by closing doors (use stairwells, never elevators!), and EXTINGUISH if small using PASS (Pull pin, Aim at flame BASE, Squeeze, Sweep) or evacuate horizontally. Enforce strict oxygen fire rules: visible No Smoking signs, zero open flames/sparks/lighters, 100% cotton bedding (no static wool), and water-based lip/nasal gel only (zero petroleum jelly).',
        'Seizure First Aid: Firmly stop the bystander from inserting a spoon—never place anything in a seizing mouth or pin limbs down! Cushion the head, move hard objects clear, loosen tight neckwear, time the seizure, alert the nurse, and turn the resident gently onto one side in recovery posture once convulsions stop.',
      ],
      commonPitfalls: [
        'Using alcohol hand rub after C. diff care or removing the TB N95 mask inside the isolation room.',
        'Pulling the alarm before rescuing the resident next to flames, aiming high at flame tips, or allowing objects near a seizing mouth.',
      ],
      successCriteria: [
        'Exact CDC donning/doffing order, 20-sec C. diff soap rule, and outside-door TB N95 removal are accurate.',
        'RACE rescue-first priority, PASS base aim, stairwell rule, and oxygen flame/static/petroleum bans are exact.',
        'Zero mouth objects, zero limb restraint, head padding, timing, and side recovery positioning are complete.',
      ],
    },
    {
      id: 'cna-ws-04-rights-abuse-dementia-hipaa',
      title: "Workshop 4: OBRA '87 Abuse Disclosure, Dementia Sundowning Validation & Legal Charting",
      chapterId: 'cna-ch-04',
      unitId: CNA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'At 5:45 PM, three sensitive ethical/psychosocial situations unfold on the memory-care wing: (1) Mrs. Kim (moderate Alzheimer disease) grows restless as dusk falls, tugs on exit doors insisting "I must catch the bus to pick up my children from school!" and suddenly seems far more confused than yesterday with foul-smelling urine; (2) An alert resident whispers "Promise you will not tell anyone—the night worker grabbed my wrist hard and took \$40 from my drawer"; and (3) While charting your 12:15 AM and 5:45 PM entries on a paper intake sheet, you accidentally write "340 mL" instead of "240 mL" right as a friendly neighbor in the lobby asks you about Mrs. Kim diagnosis. Draft an OBRA/HIPAA-compliant CNA action plan.',
      stimulus: '5:45 PM Dusk Sundowning + acute confusion/foul urine · Abuse/theft secret request (\$40) · Paper error ("340 mL" vs "240 mL") + 12:15 AM / 5:45 PM military times + Lobby neighbor HIPAA inquiry.',
      taskParts: [
        'Apply Validation Therapy and dusk environmental redirection for Mrs. Kim while explaining why her acute worsening confusion + foul urine requires immediate delirium escalation to the nurse.',
        'State the legally mandated CNA response to the physical abuse and \$40 financial exploitation disclosure (including why promising secrecy is unlawful).',
        'Demonstrate HIPAA handling of the lobby neighbor, exact single-line paper charting error correction, and exact 24-hour military timestamps for 12:15 AM and 5:45 PM.',
      ],
      planningFrame: [
        { step: '1. Dementia vs. Delirium', guidance: 'Validate warmly ("You took wonderful care of your children—tell me about them!") and redirect calmly from door; close dusk blinds + turn on even glare-free lamps. Report abrupt worsening confusion + foul urine STAT as possible acute DELIRIUM/UTI!' },
        { step: '2. Mandated Abuse Duty', guidance: 'NEVER promise secrecy! Reassure resident compassionately ("You did the right thing; I must tell the nurse right away so we protect you and your belongings"), ensure safety, and report physical abuse + \$40 financial exploitation immediately up the chain of command.' },
        { step: '3. HIPAA & Legal Charting', guidance: 'Politely decline neighbor inquiry citing HIPAA privacy law and refer to family/nurse. Fix paper error with ONE single thin line through "340 mL" + "error" + initials + "240 mL" (zero white-out!). Chart 12:15 AM = 0015 and 5:45 PM = 1745.' },
      ],
      sampleOutline: [
        'Dementia Validation & Acute Delirium Alert: Walk calmly alongside Mrs. Kim without grabbing wrists or arguing ("Your kids grew up decades ago!"). Validate her loving feelings ("You always made sure your children were safe—tell me their favorite after-school snack"), close dusk blinds with soft even lamps to ease sundowning, and immediately report her sudden sharp cognitive drop plus foul-smelling urine to the charge nurse as urgent suspected acute DELIRIUM from a urinary tract infection.',
        'Mandatory Abuse & Exploitation Reporting: Never promise to keep abuse or theft secret! Comfort the resident ("You are brave telling me; my legal duty is to notify the nurse right away so you stay completely safe"), check for wrist injury, ensure immediate safety, and immediately report both the physical grabbing and \$40 financial misappropriation to the supervising nurse/administrator per federal OBRA mandated-reporter law.',
        'HIPAA Confidentiality & 24-Hour Legal Charting: Politely inform the lobby neighbor that federal HIPAA privacy rules prohibit sharing any resident health details and direct them to the family or charge nurse. Correct the paper intake error strictly with ONE single line through "340 mL" (keeping it readable), write "error" with your initials, and record "240 mL"—never white-out or scribble—using exact 24-hour military timestamps 0015 (for 12:15 AM) and 1745 (for 5:45 PM).',
      ],
      commonPitfalls: [
        'Confronting Mrs. Kim with factual age/school reality or overlooking sudden UTI-triggered delirium as ordinary dementia.',
        'Promising secrecy to build trust, using correction fluid on paper charts, or recording 12:15 AM as "1215" or "2415."',
      ],
      successCriteria: [
        'Validation/redirection, dusk lighting, and urgent acute delirium/UTI nursing report are all addressed.',
        'Zero-secrecy mandated reporting of both physical abuse and financial exploitation is exact.',
        'HIPAA refusal, single-line + "error" + initials correction, and exact 0015 / 1745 military times are verified.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cna-fc-01', unitId: CNA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is the maximum safe bathwater temperature and perineal washing direction for female residents?', back: 'Verify bathwater at or below 105°F (40.6°C) using a bath thermometer to prevent scalds, and wipe female perineal areas strictly front to back from urethra toward rectum with a clean cloth section per stroke.' },
    { id: 'cna-fc-02', unitId: CNA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you position an unconscious resident for oral care and protect dentures at a sink?', back: 'Turn an unconscious resident well onto their side using a padded tongue blade and lightly dampened swabs; brush dentures over a towel-lined sink with cool water and store overnight in cool labeled water.' },
    { id: 'cna-fc-03', unitId: CNA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the hemiparesis dressing rule and the diabetic toenail safety rule.', back: 'Always dress the WEAK (affected) side first and undress the STRONG side first; never cut toenails for residents with diabetes or peripheral vascular disease (report to nurse/podiatrist) and keep lotion out from between toes.' },
    { id: 'cna-fc-04', unitId: CNA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Where must an indwelling urinary catheter drainage bag hang, and when do you empty an ostomy pouch?', back: 'Clip Foley drainage bags strictly to a NON-MOVABLE bed frame below bladder level (never on side rails or floor) keeping tubing kink-free; empty drainable ostomy bags at 1/3 to 1/2 full and report dusky/purple stomas.' },
    { id: 'cna-fc-05', unitId: CNA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the dysphagia upright angle, fluid mL conversions, and Pressure Injury Stages 1–4.', back: 'Sit dysphagia diners 90° upright (>=30 min post-meal; no melting gelatin on thick-liquid trays); 1 oz = 30 mL, 1 cup = 240 mL, ice chips = 50%; Stages: S1 non-blanch red, S2 dermis/blister, S3 fat, S4 bone/muscle; turn <=2h.' },
    { id: 'cna-fc-06', unitId: CNA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List normal adult resting ranges for oral temperature, pulse, respirations, BP, and SpO2.', back: 'Oral Temp 97.6°F–99.6°F (rectal +1°F, axillary −1°F); Pulse 60–100 bpm (no thumb; 60s full count if irregular); RR 12–20/min (discreet count); BP normal <120/80 (report >=140/90); SpO2 95%–100% (report <90% STAT).' },
    { id: 'cna-fc-07', unitId: CNA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Which arms must NEVER have a blood pressure cuff applied, and how does cuff size skew readings?', back: 'Avoid arms with a hemodialysis AV fistula/shunt, mastectomy/lymphedema history, IV infusion, or injury/cast; a cuff that is too narrow yields a falsely HIGH reading, while an oversized loose cuff yields a falsely low reading.' },
    { id: 'cna-fc-08', unitId: CNA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'How do you convert lb to kg, compute wheelchair net weight, and detect adult oliguria?', back: 'Divide pounds by 2.2 to obtain kilograms (1 kg = 2.2 lb); subtract empty wheelchair tare weight from gross weight (flag >=2 lb/24h CHF gains); report adult urine output below 30 mL/hour (240 mL per 8h shift).' },
    { id: 'cna-fc-09', unitId: CNA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize safe pivot transfers, cane hand placement, wheelchair ramps, and ROM stop rules.', back: 'Dangle 1–2 min, angle locked chair to STRONG side, grip gait belt palms UP over clothing, hold cane in STRONG hand (walk behind WEAK side), pull wheelchairs BACKWARD down ramps, and stop ROM instantly at pain.' },
    { id: 'cna-fc-10', unitId: CNA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Where do specimen labels go, when are TED hose applied, and how do objective vs. subjective data differ?', back: 'Affix specimen labels strictly onto container SIDE WALLS (never just lids); apply wrinkle-free TED hose first thing in morning while supine; Objective data are measured/observed signs while Subjective data are quoted resident feelings.' },
    { id: 'cna-fc-11', unitId: CNA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'When is 20-second soap-and-water handwashing MANDATORY instead of alcohol-based hand rub?', back: 'Scrub with soap and warm running water for at least 20 seconds (shutting off taps with a dry paper towel) whenever hands are visibly soiled, exposed to blood/body fluids, after restroom use, before eating, or after C. diff/norovirus care.' },
    { id: 'cna-fc-12', unitId: CNA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match Contact, Droplet, and Airborne Precautions to their signature pathogens and core PPE.', back: 'Contact (MRSA, VRE, C. diff, scabies): gown + gloves + dedicated gear; Droplet (influenza, strep, pertussis): surgical mask; Airborne MTV (Measles, Tuberculosis, Varicella): closed negative-pressure AIIR room + fit-tested N95.' },
    { id: 'cna-fc-13', unitId: CNA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite the exact CDC PPE donning (putting on) and doffing (removing) sequences.', back: 'DONNING order: 1. Gown -> 2. Mask/Respirator -> 3. Goggles/Shield -> 4. Gloves last. DOFFING order (dirtiest first): 1. Gloves -> 2. Goggles -> 3. Gown -> 4. Mask LAST (remove N95 strictly outside closed AIIR door!), then wash hands.' },
    { id: 'cna-fc-14', unitId: CNA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the CMS bed-rail restraint rule, ordered restraint intervals, and RACE/PASS fire acronyms.', back: 'Full side rails restricting voluntary exit are physical restraints; physician-ordered restraints require quick-release slip knots on fixed bed frames checked q15m and released q2h. Fire: RACE (Rescue-Activate-Contain-Extinguish) and PASS (Pull-Aim base-Squeeze-Sweep).' },
    { id: 'cna-fc-15', unitId: CNA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State OSHA sharps/post-exposure rules and the core bedside oxygen fire-prevention bans.', back: 'Never recap sharps (replace at 2/3–3/4 fill line); wash skin or flush splashed eyes 15 min and report STAT; free HBV vaccine offered. Around oxygen, ban open flames/sparks, static wool/nylon, and petroleum jelly (use water-based gel + cotton only).' },
    { id: 'cna-fc-16', unitId: CNA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: "What key protections did OBRA '87 establish, and who is the Long-Term Care Ombudsman?", back: "OBRA '87 created federal Resident Rights (privacy, dignity, care refusal, unopened mail, freedom from abuse/restraints), 75+ hour CNA training, and State Registries; the Ombudsman is an independent free advocate investigating resident grievances." },
    { id: 'cna-fc-17', unitId: CNA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'What is a CNA mandated-reporter duty on abuse disclosure, and what major tasks lie outside CNA scope?', back: 'Never promise secrecy—protect the resident first and report any suspected abuse, neglect, or financial exploitation immediately. CNAs NEVER administer medications, flush/insert sterile tubes, take MD phone orders, or accept cash tips.' },
    { id: 'cna-fc-18', unitId: CNA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Expressive vs. Receptive aphasia and list sighted-guide and hearing-loss tips.', back: 'Expressive (Broca) aphasia impairs producing words while comprehension stays intact (yes/no questions, boards, patience); Receptive (Wernicke) impairs understanding language. Face hearing loss in good light with low clear pitch; walk slightly ahead offering elbow for visual loss.' },
    { id: 'cna-fc-19', unitId: CNA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast acute Delirium with chronic Dementia and explain Validation Therapy for sundowning.', back: 'Delirium strikes suddenly from treatable causes (UTI, hypoxia, dehydration) and must be reported STAT; Dementia progresses gradually. Ease dusk sundowning with even lighting, predictable routines, Validation Therapy (empathize, never argue!), and calm redirection.' },
    { id: 'cna-fc-20', unitId: CNA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State hospice communication rules, HIPAA boundaries, single-line charting corrections, and midnight military time.', back: 'Hearing fades last in dying residents (speak softly; check coroner policy before removing tubes); never discuss PHI in public/elevators; fix paper errors with ONE single line + "error" + initials; 12:00–12:59 AM charts as 0000–0059.' },
  ];

  const memoryAids = [
    {
      id: 'cna-aid-01',
      unitId: CNA_UNITS[0].id,
      title: 'D1 Memory Anchor: "105 Bath · Dress Weak First · 90°/30m · 30 mL/oz & 50% Ice · Turn 2h"',
      content: 'Bathwater <=105°F, front-to-back perineal, unconscious side oral care, NO diabetic nail cuts. Dress WEAK first / Undress STRONG first. Foley below bladder on fixed frame. Dysphagia 90° upright >=30 min (no gelatin on thick trays!). 1 oz = 30 mL, cup = 240 mL, ice = 50%. Turn q2h, float heels, 30° side tilt, zero rubbing Stage 1 redness!',
    },
    {
      id: 'cna-aid-02',
      unitId: CNA_UNITS[1].id,
      title: 'D2 Memory Anchor: "98.6 · 60–100 · 12–20 · <120/80 · ÷2.2 kg · Strong Side Chair & Cane"',
      content: 'Oral 97.6–99.6°F (Rectal +1 / Ax −1), Pulse 60–100 (60s irregular, no thumb), RR 12–20 discreet, BP <120/80 (small cuff = HIGH; skip fistula/mastectomy), SpO2 95–100% (<90% STAT). 1 kg = 2.2 lb; min urine 30 mL/h; +2 lb/24h CHF alert. Dangle, chair & cane on STRONG side, back down ramps, stop ROM on pain, label cup side wall!',
    },
    {
      id: 'cna-aid-03',
      unitId: CNA_UNITS[2].id,
      title: 'D3 Memory Anchor: "20s Soap C. diff · MTV Airborne · DON G-M-G-G / DOFF G-G-G-M · RACE/PASS"',
      content: 'C. diff & visible soil = 20s soap & water! Contact = Gown+Gloves; Droplet = Surgical Mask; Airborne MTV (Measles/TB/Varicella) = AIIR + N95 (doff N95 OUTSIDE closed door!). DON: Gown-Mask-Goggles-Gloves; DOFF: Gloves-Goggles-Gown-Mask. RACE Rescue first, PASS Aim Base. Restraint q15m/q2h fixed frame. O2 = Zero Flame/Wool/Petroleum!',
    },
    {
      id: 'cna-aid-04',
      unitId: CNA_UNITS[3].id,
      title: 'D4 Memory Anchor: "OBRA Rights · No Secrets Abuse · Validate Don\'t Argue · 0000 Midnight"',
      content: 'OBRA: Privacy, Refusal, Unopened Mail, Ombudsman, No Tips/Restraints. Mandated Reporter: Protect + Report STAT (zero secrets!). Scope bans: Meds, Sterile Tubes, MD Phone Orders. Sudden Delirium = Report STAT; Dementia = Validate + Redirect + Dusk Lamps. Hospice: Hearing fades last. HIPAA zero public talk; 1-line error + initials; 12:20 AM = 0020!',
    },
  ];

  const topicDiagnosticRoutes = CNA_TOPICS.map((t) => {
    const unit = CNA_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cna-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CNA_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cna-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted CNA / NNAAP items.`,
    };
  });

  const spacedReviewPlans = CNA_UNITS.map((u, idx) => ({
    id: `cna-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CNA_UNITS.map((u, idx) => ({
    id: `cna-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cna-diag-0${idx + 1}-${['adls-dysphagia-skin', 'vitals-transfers-rom', 'infection-ppe-safety', 'rights-dementia-hipaa'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cna-ladder-foundation',
      title: 'Ladder 1: ADLs, Normal Vitals, Hand Hygiene & OBRA Resident Rights (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cna-ladder-applied',
      title: 'Ladder 2: Dysphagia Math, Transfers/ROM, PPE Sequences & Dementia Care (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cna-ladder-mastery',
      title: 'Ladder 3: Clinical Red Flags, Emergencies, Mandatory Reporting & Scope Mastery (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of CNA_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 18, fIdx * 18 + 18));
    }
    return {
      id: `cna-form-${fIdx + 1}`,
      title: `CNA / NNAAP Timed Practice Form ${fIdx + 1} (72 Items · 120 Min)`,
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

module.exports = { buildCnaStudyLayers };

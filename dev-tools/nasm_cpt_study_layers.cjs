'use strict';

// Study Layers for NASM CPT (Certified Personal Trainer) (`nasm-cpt-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored applied training workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { NASM_CPT_UNITS, NASM_CPT_TOPICS } = require('./nasm_cpt_blueprint.cjs');

function buildNasmCptStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'nasm-qr-01',
      unitId: NASM_CPT_UNITS[0].id,
      title: 'D1 Quick Reference: Exercise Science, Energy Systems, Levers & Nutrition Math',
      formulas: [
        'Cardiac Output: Q = SV × HR | Mechanoreceptors: Muscle Spindle = Length (Stretch Reflex) · GTO = Tension (Autogenic Inhibition)',
        'Bioenergetics: ATP-PC (0–10 s, max) · Glycolysis (10–60 s, 2 net ATP) · Oxidative (>2–3 min, mitochondria, carbs & fats)',
        'Levers (FLE 1-2-3): 1st (Fulcrum mid: neck) · 2nd (Load mid: calf raise) · 3rd (Effort mid: biceps curl, speed/ROM)',
        'Macronutrients: Carbs 4 kcal/g · Protein 4 kcal/g · Fat 9 kcal/g · Alcohol 7 kcal/g | AMDR: 45–65% C / 10–35% P / 20–35% F',
        'Mifflin-St Jeor BMR: 10(kg) + 6.25(cm) − 5(age) + 5 (Men) or − 161 (Women) | Rehydrate: 16–24 fl oz per lb lost',
      ],
      decisionRules: [
        'Protein targets scale by activity: 0.8 g/kg sedentary RDA -> 1.2–1.4 g/kg endurance -> 1.6–2.2 g/kg strength/hypertrophy.',
        'Losing >=2% body mass via sweat impairs performance; recommend NSF Certified for Sport or USP third-party tested supplements.',
        'CPT Nutrition Scope: educate on Dietary Guidelines, macros, and hydration; ALWAYS refer clinical MNT diets to an RD/RDN.',
      ],
      cautions: [
        'Eccentric contractions produce greater absolute force than concentric contractions—do not reverse this on biomechanics items.',
        'Never recommend plain sodium-free water overload during multi-hour endurance races (risk of dilutional hyponatremia).',
      ],
    },
    {
      id: 'nasm-qr-02',
      unitId: NASM_CPT_UNITS[1].id,
      title: 'D2 Quick Reference: PAR-Q+, Vitals, Postural Syndromes, OHSA & Fitness Tests',
      formulas: [
        'AHA BP: Normal <120/<80 · Elevated 120–129/<80 · Stage 1 130–139/80–89 · Stage 2 >=140/90 · Crisis >180/>120 mmHg',
        'BMI = kg / m² or (lb / in²) × 703: Underweight <18.5 · Normal 18.5–24.9 · Overweight 25–29.9 · Obese >=30.0',
        'High-Risk Central Adiposity: Waist >40 in (M) / >35 in (F) · WHR >0.95 (M) / >0.86 (F)',
        'Submax 1RM Formulas: Epley = Weight × (1 + Reps/30) · Brzycki = Weight × 36 / (37 − Reps)',
        'YMCA 3-Min Step Test: 12-in box, 96 bpm (24 steps/min), 3 min -> 60-sec seated recovery pulse',
      ],
      decisionRules: [
        'Always administer PAR-Q+ before physical testing; refer to a physician immediately for angina, syncope, rest dyspnea, or Yes flags.',
        'OHSA Rule: SMR + Static Stretch OVERACTIVE pullers (e.g., adductors/TFL for valgus; lats/pecs for arms fall) -> Activate UNDERACTIVE stabilizers.',
        'Match cardio/performance tests to readiness: Rockport/Talk Test for deconditioned clients; Davies/Shark strictly for healthy athletes.',
      ],
      cautions: [
        'Beta-blockers blunt heart rate—replace HR formulas with Borg RPE and VT1/VT2 Talk Test immediately.',
        'Never palpate both carotid arteries or use your thumb when taking resting heart rate (use index/middle fingers on radial artery).',
      ],
    },
    {
      id: 'nasm-qr-03',
      unitId: NASM_CPT_UNITS[2].id,
      title: 'D3 Quick Reference: OPT Phases 1–5 Acute Variables, Cardio Zones & Special Populations',
      formulas: [
        'Phase 1 Stabilization: 1–3 sets · 12–20 reps · 50–70% 1RM · Tempo 4-2-1-1 · Rest 0–90 s · Corrective Flex (SMR + Static 30s)',
        'Phase 2 Strength Endurance: 2–4 sets · 8–12 reps Superset (Str 2-0-2 + Stab 4-2-1) · 70–80% 1RM · Rest 0–60 s · Active Flex',
        'Phase 3 Muscular Dev: 3–6 sets · 6–12 reps · 75–85% · 2-0-2 · 0–60 s | Phase 4 Max Str: 4–6 sets · 1–5 reps · 85–100% · 3–5 min',
        'Phase 5 Power: 3–5 sets Superset: Heavy (1–5 @ 85–100%) + Explosive (8–10 @ 30–45% 1RM or 10% BW) · Functional Dynamic Flex',
        'Karvonen HRR THR = (HRmax − HRrest) × % + HRrest | Tanaka HRmax = 208 − 0.7(Age) | Zones: Z1 65–75 · Z2 76–85 · Z3 86–95 · Z4 >95%',
      ],
      decisionRules: [
        'Keep the plyometric amortization phase as SHORT as possible for elastic recoil (use 3–5 s landing holds in Phase 1 Stabilization).',
        'Special Populations: Prenatal = NO supine after 1st trimester; Hypertension = NO Valsalva/heavy isometrics; Osteoporosis = weight-bearing, NO spinal flexion.',
        'Periodization Hierarchy: Macrocycle (year) > Mesocycle (month) > Microcycle (week); Linear (sequential blocks) vs. Undulating (rotate weekly/daily).',
      ],
      cautions: [
        'Do not pair unrelated exercises in Phase 2 or Phase 5 supersets—both lifts must be biomechanically similar.',
        'For clients with diabetes, monitor for hypoglycemia symptoms, keep fast-acting carbs ready, and check footwear/feet.',
      ],
    },
    {
      id: 'nasm-qr-04',
      unitId: NASM_CPT_UNITS[3].id,
      title: 'D4 Quick Reference: Behavior Change, Spotting, Business EAP/AED & NASM Ethics',
      formulas: [
        'TTM Stages: Precontemplation -> Contemplation (<=6 mo) -> Preparation (<=30 d) -> Action (<6 mo) -> Maintenance (>=6 mo)',
        'Motivational Interviewing OARS: Open-Ended Questions · Affirmations · Reflective Listening · Summaries',
        'SMART Goals: Specific · Measurable · Attainable · Relevant · Time-bound | SDT: Autonomy · Competence · Relatedness',
        'AHA Adult CPR: 100–120 compressions/min · 2–2.4 in (5–6 cm) depth · Full recoil · 30:2 ratio · Clear victim for AED shock',
        'NASM Recertification: 2.0 CEUs every 2 years (1.9 approved CEUs + 0.1 active CPR/AED) · Retain client records >= 4 years',
      ],
      decisionRules: [
        'Spot dumbbell presses at the WRISTS (never elbows); ask verbal consent before any kinesthetic tactile cue; do not spot Olympic lifts.',
        'Informed Consent discloses risks; Liability Waiver limits ordinary negligence only—NEVER protects against gross negligence.',
        'CPT Scope Red Lines: NEVER diagnose injuries, perform physical therapy/manual manipulation, prescribe MNT diets, or provide mental-health counseling.',
      ],
      cautions: [
        'Never publish identifiable client progress photos or personal health metrics without explicit written authorization.',
        'Verify all four elements of legal negligence (Duty, Breach, Causation, Damages) and carry both Professional and General Liability coverage.',
      ],
    },
  ];

  const glossary = [
    { term: 'Muscle Spindle', definition: 'Intrafusal mechanoreceptor lying parallel to skeletal muscle fibers that detects stretch length and velocity, triggering a protective myotatic contraction reflex.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'Golgi Tendon Organ (GTO)', definition: 'Mechanoreceptor at the musculotendinous junction that senses muscular tension and triggers autogenic inhibition after ~30 seconds of sustained tension to relax the muscle.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'Reciprocal Inhibition', definition: 'Neuromuscular phenomenon in which contracting an agonist muscle signals the central nervous system to simultaneously relax its functional antagonist.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'Sliding Filament Theory', definition: 'Biophysical mechanism of muscle contraction in which calcium exposes actin binding sites so myosin cross-bridges pull actin filaments across the sarcomere using ATP.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'ATP-PC (Phosphagen) System', definition: 'Fastest anaerobic bioenergetic pathway using stored creatine phosphate in the cytosol to power maximal explosive efforts lasting roughly 0 to 10 seconds.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'EPOC (Excess Post-Exercise Oxygen Consumption)', definition: 'Elevated oxygen uptake after vigorous exercise required to replenish ATP-PC stores, clear lactate, restore oxygen stores, and return core temperature to resting baseline.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'Force-Couple Relationship', definition: 'Synergistic action of multiple muscles generating opposing or complementary rotational pulls around a joint axis, such as upper/lower trapezius and serratus anterior rotating the scapula.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'Mifflin-St Jeor Equation', definition: 'Validated predictive formula estimating adult Basal Metabolic Rate (BMR) from body mass in kilograms, height in centimeters, age in years, and biological sex.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'Exercise-Associated Hyponatremia', definition: 'Dangerous dilution of serum sodium caused by excessive plain water intake without electrolyte replacement during prolonged endurance exercise.', unitId: NASM_CPT_UNITS[0].id },
    { term: 'PAR-Q+', definition: 'Physical Activity Readiness Questionnaire for Everyone—an evidence-based seven-question pre-participation screen identifying health conditions requiring medical clearance before exercise.', unitId: NASM_CPT_UNITS[1].id },
    { term: 'Waist-to-Hip Ratio (WHR)', definition: 'Anthropometric circumference ratio dividing narrowest waist by widest hip girth to evaluate central visceral fat risk (>0.95 men; >0.86 women indicates elevated risk).', unitId: NASM_CPT_UNITS[1].id },
    { term: 'Pes Planus Distortion Syndrome', definition: 'Postural distortion characterized by flat medial arches, ankle pronation/eversion, knee valgus, and internal rotation driven by tight calves/peroneals/TFL and weak tibialis/glutes.', unitId: NASM_CPT_UNITS[1].id },
    { term: 'Lower Crossed Syndrome', definition: 'Postural distortion displaying anterior pelvic tilt and excessive lumbar lordosis caused by overactive hip flexors/lumbar extensors and underactive gluteals/core stabilizers.', unitId: NASM_CPT_UNITS[1].id },
    { term: 'Upper Crossed Syndrome', definition: 'Postural distortion marked by forward head posture and rounded shoulders driven by tight pectorals/upper trapezius/levator scapulae and weak deep cervical flexors/mid-lower trapezius.', unitId: NASM_CPT_UNITS[1].id },
    { term: 'Overhead Squat Assessment (OHSA)', definition: 'Foundational NASM dynamic movement screen evaluating total-body neuromuscular efficiency and overactive/underactive compensations across anterior and lateral views.', unitId: NASM_CPT_UNITS[1].id },
    { term: 'Ventilatory Threshold 1 (VT1)', definition: 'Exercise intensity inflection point where aerobic metabolism begins shifting toward increased anaerobic contribution and speaking comfortably in full sentences first becomes difficult.', unitId: NASM_CPT_UNITS[1].id },
    { term: 'YMCA 3-Minute Step Test', definition: 'Submaximal cardiorespiratory assessment using a 12-inch step at 96 bpm for 3 minutes followed immediately by a seated 60-second recovery pulse to classify aerobic readiness.', unitId: NASM_CPT_UNITS[1].id },
    { term: 'Drawing-In Maneuver', definition: 'Gentle inward activation of the navel toward the spine that recruits deep local core stabilizers (transverse abdominis and multifidus) to maintain intervertebral stability.', unitId: NASM_CPT_UNITS[2].id },
    { term: 'Amortization Phase', definition: 'Brief electromechanical transition delay between eccentric loading and concentric takeoff in the stretch-shortening cycle that must be minimized to preserve elastic rebound power.', unitId: NASM_CPT_UNITS[2].id },
    { term: 'Karvonen (HRR) Method', definition: 'Heart Rate Reserve target-zone formula calculating Target Heart Rate as [(HRmax − HRrest) × desired intensity percentage] + HRrest.', unitId: NASM_CPT_UNITS[2].id },
    { term: 'OPT Model', definition: 'NASM Optimum Performance Training five-phase systematic framework progressing clients across Stabilization Endurance, Strength Endurance, Muscular Development, Maximal Strength, and Power.', unitId: NASM_CPT_UNITS[2].id },
    { term: 'SAID Principle', definition: 'Specific Adaptation to Imposed Demands—the physiological law that the human body adapts specifically to the mechanical, metabolic, and neuromuscular stresses placed upon it.', unitId: NASM_CPT_UNITS[2].id },
    { term: 'Undulating Periodization', definition: 'Nonlinear training schedule rotating OPT phases, loads, and repetition schemes daily or weekly to develop multiple fitness qualities concurrently and prevent plateaus.', unitId: NASM_CPT_UNITS[2].id },
    { term: 'Valsalva Maneuver', definition: 'Forceful exhalation against a closed airway during exertion that spikes intrathoracic and arterial blood pressure dangerously—strictly contraindicated for hypertensive clients.', unitId: NASM_CPT_UNITS[2].id },
    { term: 'Transtheoretical Model (Stages of Change)', definition: 'Behavioral readiness framework classifying clients across Precontemplation, Contemplation, Preparation, Action (<6 months), and Maintenance (>=6 months) to tailor coaching.', unitId: NASM_CPT_UNITS[3].id },
    { term: 'Motivational Interviewing (OARS)', definition: 'Client-centered collaborative communication approach utilizing Open-ended questions, Affirmations, Reflective listening, and Summaries to resolve ambivalence and elicit change talk.', unitId: NASM_CPT_UNITS[3].id },
    { term: 'Self-Determination Theory (SDT)', definition: 'Motivational psychology framework proposing that lasting intrinsic motivation flourishes when coaching satisfies Autonomy, Competence, and Relatedness.', unitId: NASM_CPT_UNITS[3].id },
    { term: 'External Focus Cueing', definition: 'Coaching instruction directing the client’s attention toward the movement effect on the environment (such as "push the floor away"), enhancing motor learning and power.', unitId: NASM_CPT_UNITS[3].id },
    { term: 'Informed Consent', definition: 'Written intake document disclosing the structure, expected benefits, and inherent physical risks of exercise participation so the client enrolls knowingly and voluntarily.', unitId: NASM_CPT_UNITS[3].id },
    { term: 'Vicarious Liability', definition: 'Legal doctrine (respondeat superior) under which a gym or employer may be held financially responsible for negligent actions committed by an employee trainer within job scope.', unitId: NASM_CPT_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'nasm-pb-01',
      unitId: NASM_CPT_UNITS[0].id,
      title: 'Separating Muscle Spindles vs. GTOs, Autogenic vs. Reciprocal Inhibition & Lever Classes',
      misconception: 'Crediting muscle spindles with relaxing muscles during static stretching or confusing second-class and third-class anatomical levers.',
      remediationSteps: [
        'Anchor receptor roles: Muscle Spindles detect LENGTH and rapid stretch -> contract to protect; Golgi Tendon Organs (GTOs) detect sustained TENSION (~30 s) -> relax via autogenic inhibition.',
        'Distinguish stretching reflexes: Static stretching uses autogenic inhibition (same muscle relaxes); Active-isolated stretching uses reciprocal inhibition (agonist contracts, antagonist relaxes).',
        'Apply FLE 1-2-3 for levers: 1st = Fulcrum middle (neck nod), 2nd = Load middle (calf raise, mechanical advantage), 3rd = Effort middle (biceps curl, speed/ROM).',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 3), ...byTopic('1.3').slice(0, 3)],
    },
    {
      id: 'nasm-pb-02',
      unitId: NASM_CPT_UNITS[0].id,
      title: 'Zero-Error Nutrition Math (4/4/9, Mifflin-St Jeor, Sweat Rate) & RD Scope Boundaries',
      misconception: 'Using 4 kcal/g for fat, applying sedentary 0.8 g/kg protein to strength athletes, or writing diabetic clinical meal plans as a CPT.',
      remediationSteps: [
        'Compute calories cleanly: Carbs × 4, Protein × 4, Fat × 9, Alcohol × 7; verify AMDR (45–65% C, 10–35% P, 20–35% F) and scale protein to 1.6–2.2 g/kg for strength.',
        'Calculate post-workout fluid replacement at 16–24 fl oz per pound lost and verify sweat rate in L/hr = [(pre kg − post kg) + fluid L − urine L] / hrs.',
        'Enforce the scope wall: share public Dietary Guidelines and general macro literacy, suggest NSF/USP seals, and refer ALL medical nutrition therapy or clinical meal plans to an RD/RDN.',
      ],
      practiceItemIds: [...byTopic('1.4').slice(0, 3), ...byTopic('1.5').slice(0, 3)],
    },
    {
      id: 'nasm-pb-03',
      unitId: NASM_CPT_UNITS[1].id,
      title: 'Eliminating OHSA Overactive vs. Underactive Reversals & Postural Syndrome Mix-Ups',
      misconception: 'Stretching underactive muscles (like gluteus medius or rhomboids) or missing tight calves as the root driver of excessive forward torso lean.',
      remediationSteps: [
        'Trace the pull direction: Tight muscles PULL joints off alignment—Knee Valgus = tight adductors/TFL pulling inward (stretch!) & weak glute med/VMO (activate!).',
        'Heels-elevated OHSA test: if raising the heels fixes an Excessive Forward Lean, tight soleus/gastrocnemius ankles are the primary culprit!',
        'Verify Upper vs. Lower Crossed: Upper Crossed = tight pecs/upper trap + weak deep neck/mid-low trap; Lower Crossed = tight hip flexors/erectors + weak glutes/core.',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 3), ...byTopic('2.4').slice(0, 3)],
    },
    {
      id: 'nasm-pb-04',
      unitId: NASM_CPT_UNITS[1].id,
      title: 'Mastering AHA BP Cutoffs, Beta-Blocker Monitoring & Safe Assessment Selection',
      misconception: 'Labeling 134/84 mmHg as Elevated instead of Stage 1 Hypertension, or using HR formulas for clients on beta-blockers.',
      remediationSteps: [
        'Lock in AHA cutoffs: Normal <120/<80 · Elevated 120–129 AND <80 · Stage 1 130–139 OR 80–89 · Stage 2 >=140 OR >=90.',
        'If a client takes a beta-blocker, immediately abandon 220 − age / Karvonen HR zones and regulate intensity using Borg RPE and the VT1/VT2 Talk Test.',
        'Match tests to readiness: Rockport Walk for deconditioned/obese/older clients; YMCA 3-Min Step (12 in, 96 bpm, 60-s recovery); Davies/Shark strictly for healthy athletes.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 2), ...byTopic('2.5').slice(0, 2)],
    },
    {
      id: 'nasm-pb-05',
      unitId: NASM_CPT_UNITS[2].id,
      title: 'Differentiating OPT Phases 1–5 Supersets, Acute Variables & Special Population Red Lines',
      misconception: 'Confusing Phase 2 Strength Endurance supersets with Phase 5 Power supersets or recommending flat supine/Valsalva exercises to prenatal or hypertensive clients.',
      remediationSteps: [
        'Compare supersets sharply: Phase 2 = Strength (8–12 @ 70–80%, 2-0-2) + Stabilization (8–12, slow 4-2-1); Phase 5 = Heavy (1–5 @ 85–100%) + Explosive (8–10 @ 30–45% or 10% BW).',
        'Verify Phase 1 (12–20 reps, 50–70%, 4-2-1-1, unstable), Phase 3 (6–12 reps, 75–85%, 0–60s rest), and Phase 4 (1–5 reps, 85–100%, 3–5 min rest).',
        'Apply red lines automatically: Prenatal (2nd+ trimester) = NO supine; Hypertension = NO Valsalva/heavy isometrics; Osteoporosis = weight-bearing neutral spine (NO spinal flexion).',
      ],
      practiceItemIds: [...byTopic('3.3').slice(0, 2), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'nasm-pb-06',
      unitId: NASM_CPT_UNITS[3].id,
      title: 'Securing Behavioral Coaching, Spotting Safety, EAP/AED & Biennial NASM Scope Rules',
      misconception: 'Placing 4-month exercisers in Maintenance, spotting dumbbells at the elbows, relying on waivers for gross negligence, or mistaking CEU renewal totals.',
      remediationSteps: [
        'Check TTM 6-month line: Action = regular exercise for LESS than 6 months; Maintenance = 6 months or LONGER; pair SMART process goals with MI OARS and SDT autonomy.',
        'Spot dumbbells at the WRISTS (never elbows), get consent before tactile cueing, and run AHA adult CPR at 100–120/min and 2–2.4 in depth with prompt AED clearance.',
        'Maintain 2.0 CEUs every 2 years (1.9 approved CEUs + 0.1 active CPR/AED), retain records >=4 years, and refer all clinical diagnoses, rehab, MNT diets, and counseling.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 2), ...byTopic('4.3').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'nasm-ws-01-science-nutrition-intake',
      title: 'Workshop 1: Bioenergetics, Mifflin-St Jeor Caloric Planning, Hydration Math & Nutrition Scope',
      chapterId: 'nasm-ch-01',
      unitId: NASM_CPT_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An 80 kg, 180 cm, 30-year-old moderately active male recreational runner (activity factor 1.55) wants to build lean strength while training for a 10K. Yesterday he ran 60 minutes in summer heat, losing 1.5 kg (roughly 3.3 lb) while drinking 0.5 L of water with zero urination. He asks you to calculate his BMR/TDEE, set an appropriate strength-endurance protein target, compute his sweat rate, and also write a specific medical meal plan for his recently diagnosed pre-diabetes and high triglycerides. Draft a complete exercise-science, hydration, and scope-compliant coaching response.',
      stimulus: 'Male: 80 kg, 180 cm, 30 yrs, activity factor 1.55 | 1-hr run: pre 80 kg -> post 78.5 kg, 0.5 L fluid consumed | Client asks for clinical pre-diabetes meal plan.',
      taskParts: [
        'Calculate exact Mifflin-St Jeor BMR, estimated TDEE, and an evidence-based daily protein gram target for combined strength/endurance training.',
        'Compute exact hourly sweat rate in L/hr and post-exercise fluid replacement range in fluid ounces, noting the 2% dehydration performance cutoff.',
        'Define the exact CPT vs. Registered Dietitian scope-of-practice boundary regarding the client’s clinical pre-diabetes meal plan request.',
      ],
      planningFrame: [
        { step: '1. BMR/TDEE & Protein', guidance: 'Mifflin-St Jeor Male = 10(80) + 6.25(180) − 5(30) + 5 = 800 + 1125 − 150 + 5 = 1,780 kcal/day. TDEE = 1,780 × 1.55 = 2,759 kcal/day. Strength/endurance protein ~1.6–1.8 g/kg = 128–144 g/day.' },
        { step: '2. Sweat & Hydration', guidance: 'Sweat rate = [(80 − 78.5) + 0.5 − 0] / 1 hr = 2.0 L/hr! Mass loss of 1.5 kg / 80 kg = 1.88% (approaching 2% impairment threshold). Rehydrate 16–24 oz/lb × 3.3 lb ≈ 53–79 fl oz with sodium electrolytes.' },
        { step: '3. RD Scope Boundary', guidance: 'CPT may share general Dietary Guidelines, AMDR literacy (45–65% C, 10–35% P, 20–35% F), and hydration math, but MUST refer individualized clinical meal planning for pre-diabetes/triglycerides to a Registered Dietitian (RD/RDN).' },
      ],
      sampleOutline: [
        'Energy & Protein Calculations: Using Mifflin-St Jeor for men—10(80) + 6.25(180) − 5(30) + 5—estimated BMR is 1,780 kcal/day. Multiplying by the 1.55 moderate activity factor yields an estimated TDEE of 2,759 kcal/day. To support concurrent resistance and 10K training, general sports nutrition ranges support 1.6–1.8 g/kg/day of protein, or roughly 128–144 g/day (512–576 kcal at 4 kcal/g).',
        'Sweat Rate & Rehydration: His 1-hour run produced a net mass loss of 1.5 kg plus 0.5 L fluid consumed, equaling a 2.0 L/hr sweat rate (1.88% body mass loss, right at the ~2% performance-impairment threshold). Post-run rehydration at 16–24 fl oz per pound lost (~3.3 lb) requires roughly 53–79 fl oz paired with sodium-containing fluids to prevent dilutional hyponatremia.',
        'Scope-of-Practice Referral: Explain transparently that as a Certified Personal Trainer you can educate on general Dietary Guidelines, macronutrient energy density (4/4/9), and hydration habits, while writing a personalized clinical meal plan for pre-diabetes and dyslipidemia requires referral to a Registered Dietitian (RD/RDN) or physician.',
      ],
      commonPitfalls: [
        'Forgetting to add the 0.5 L consumed during the run into total sweat-rate calculation (underestimating sweat rate at 1.5 L/hr instead of 2.0 L/hr).',
        'Drafting a prescriptive clinical low-glycemic diabetic meal plan instead of referring to a Registered Dietitian.',
      ],
      successCriteria: [
        'BMR (1,780 kcal), TDEE (2,759 kcal), and active protein range (1.6–1.8 g/kg = 128–144 g) are calculated accurately.',
        'Sweat rate (2.0 L/hr) and post-exercise replacement (16–24 oz/lb lost) with electrolyte caution are exact.',
        'General CPT nutrition education vs. Registered Dietitian MNT referral boundary is stated unambiguously.',
      ],
    },
    {
      id: 'nasm-ws-02-intake-ohsa-corrective',
      title: 'Workshop 2: PAR-Q+ Triage, BP/BMI Classification & OHSA Corrective Programming Blueprint',
      chapterId: 'nasm-ch-02',
      unitId: NASM_CPT_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A 48-year-old desk-bound accountant arrives for her initial assessment. She answers "No" to all seven PAR-Q+ questions except noting she takes daily lisinopril (ACE inhibitor) for controlled blood pressure and brings physician clearance for exercise. Today her seated BP is 134/84 mmHg, weight is 78 kg, and height is 1.68 m. During the Overhead Squat Assessment, you observe bilateral knee valgus (anterior view), an excessive forward lean that disappears when her heels are elevated on a 2-inch wedge, and her arms falling forward (lateral view). Build a complete intake interpretation, cardio test selection, and corrective exercise plan.',
      stimulus: '48yo female, physician-cleared on lisinopril | Seated BP 134/84 mmHg | 78 kg, 1.68 m | OHSA: Knee Valgus + Forward Lean (fixed by heel wedge) + Arms Fall Forward.',
      taskParts: [
        'Classify her resting BP (AHA stage) and exact BMI (metric calculation and CDC category), plus note the key cool-down safety precaution for vasodilator/ACE-inhibitor therapy.',
        'Identify the exact overactive (inhibit/lengthen) and underactive (activate) muscle groups driving her Knee Valgus, Heels-Corrected Forward Lean, and Arms Falling Forward.',
        'Select the safest initial cardiorespiratory assessment and explain why high-impact tests like the Shark Skill or Davies Test should be deferred.',
      ],
      planningFrame: [
        { step: '1. Vitals & BMI', guidance: 'BP 134/84 mmHg = AHA Stage 1 Hypertension (130–139 / 80–89). BMI = 78 / (1.68²) = 78 / 2.8224 = 27.6 kg/m² (Overweight, 25.0–29.9). ACE inhibitor/vasodilator -> extend gradual cool-down to prevent post-exercise orthostatic hypotension!' },
        { step: '2. OHSA Corrective', guidance: 'Knee Valgus: Over = adductors, TFL, lat gastroc; Under = glute med/max, VMO. Forward Lean fixed by heel wedge = tight ankle plantar flexors (soleus/gastroc) + weak ant tibialis/glutes. Arms Fall = tight lats, teres major, pecs + weak mid/low trap, rhomboids, RTC.' },
        { step: '3. Cardio Screen', guidance: 'Select Rockport 1-Mile Walk Test or VT1 Talk Test (low-impact, safe for sedentary beginner with Stage 1 HTN); defer Davies and Shark Skill until baseline shoulder and unilateral lower-extremity stability are established.' },
      ],
      sampleOutline: [
        'Vitals & Screening: With physician clearance on file, her resting BP of 134/84 mmHg classifies as AHA Stage 1 Hypertension and her BMI of 78 / (1.68²) = 27.6 kg/m² falls in the Overweight range. Because ACE inhibitors promote vasodilation, include an extended 5–10 minute gradual cool-down to prevent venous pooling and post-exercise dizziness, and avoid breath-holding (Valsalva).',
        'OHSA Corrective Blueprint: Apply SMR (30 s) and static stretching (30 s) to overactive pullers—soleus/gastrocnemius (confirmed by the heel-wedge fix for forward lean), adductors and TFL (knee valgus), and latissimus dorsi and pectorals (arms fall forward). Follow immediately with isolated activation for underactive stabilizers—gluteus medius (banded tube walking), anterior tibialis, gluteus maximus (floor bridges), and middle/lower trapezius/rotator cuff (prone cobra or banded Y-T-W).',
        'Assessment Selection: Use the low-impact Rockport 1-Mile Walk Test or submaximal VT1 Talk Test to establish Zone 1 aerobic baselines safely, deferring high-impact upper/lower agility screens (Davies, Shark Skill) until postural control and stabilization endurance improve.',
      ],
      commonPitfalls: [
        'Misclassifying 134/84 mmHg as Elevated rather than Stage 1 Hypertension, or forgetting extended cool-down precautions for antihypertensive medications.',
        'Stretching the gluteus medius or mid-lower trapezius instead of strengthening those underactive stabilizers.',
      ],
      successCriteria: [
        'BP (Stage 1 HTN), BMI (27.6, Overweight), and vasodilator extended cool-down precaution are exact.',
        'Overactive vs. underactive muscles for knee valgus, heel-wedge-confirmed calf tightness, and arms falling forward are mapped accurately.',
        'Rockport/VT1 Talk Test choice and rationale for deferring Davies/Shark Skill are clear and safe.',
      ],
    },
    {
      id: 'nasm-ws-03-opt-programming-special-pop',
      title: 'Workshop 3: OPT Model Phase Progression, Karvonen HRR Zones & Special Populations Adaptation',
      chapterId: 'nasm-ch-03',
      unitId: NASM_CPT_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Design two contrasting single-session OPT prescriptions: Client A is a healthy, well-conditioned 30-year-old athlete (HRrest = 60 bpm, Back Squat 1RM = 240 lb, Bench Press 1RM = 200 lb) transitioning from OPT Phase 2 into OPT Phase 5 Power; Client B is a medically cleared 26-week pregnant 32-year-old beginner with mild lumbar stiffness entering OPT Phase 1 Stabilization Endurance. Provide exact acute variables, loading calculations, Karvonen Zone 1/2 HR targets for Client A, and mandatory safety adaptations for Client B.',
      stimulus: 'Client A: 30yo athlete, HRrest 60, Squat 1RM 240 lb, Bench 1RM 200 lb -> Phase 5 Power | Client B: 26-week pregnant beginner -> Phase 1 Stabilization.',
      taskParts: [
        'Specify exact Phase 5 Power supersets (strength + explosive exercises), calculated poundage loads (85% heavy & 35% explosive), sets, reps, tempo, and rest for Client A.',
        'Calculate Client A’s Tanaka HRmax and Karvonen HRR target heart rates at 65% (Zone 1) and 80% (Zone 2) intensity.',
        'Prescribe Client B’s OPT Phase 1 acute variables (sets, reps, tempo, intensity, rest) plus three mandatory second/third-trimester prenatal exercise modifications and stop signs.',
      ],
      planningFrame: [
        { step: '1. Phase 5 Power', guidance: 'Superset 1 (Lower): Barbell Back Squat (3–5 sets × 3–5 reps @ 85% of 240 lb = 204 lb) + Squat Jumps (8–10 reps @ bodyweight/35%, explosive). Superset 2 (Upper): Bench Press (85% of 200 lb = 170 lb × 3–5) + Med Ball Chest Pass (8–10 reps @ ~10% BW or 35% of 200 lb = 70 lb explosive). Rest 1–2 min between supersets.' },
        { step: '2. Karvonen Math', guidance: 'Tanaka HRmax = 208 − 0.7(30) = 187 bpm (or 220 − 30 = 190 bpm). Using 220 − 30 = 190: HRR = 130 -> 65% = 130(0.65)+60 = 145 bpm; 80% = 130(0.80)+60 = 164 bpm. Using Tanaka 187: HRR = 127 -> 65% = 143 bpm; 80% = 162 bpm.' },
        { step: '3. Prenatal Phase 1', guidance: 'Phase 1: 1–3 sets × 12–20 reps, 50–70% 1RM (RPE moderate), 4-2-1-1 slow controlled tempo, 0–90 s rest. Modifications: NO flat supine (use 30–45° incline or standing cables), NO prone pressure, NO Valsalva/overheating, keep hydration high; stop immediately for dizziness, bleeding, or contractions!' },
      ],
      sampleOutline: [
        'Client A (OPT Phase 5 Power): Program 3–5 contrast supersets pairing heavy lifts at 85% 1RM with biomechanically matched explosive drills at 30–45% 1RM (or ~10% body weight medicine ball): Barbell Back Squat (204 lb × 3–5 reps) immediately followed by Squat Jumps (× 8–10 explosive), and Barbell Bench Press (170 lb × 3–5 reps) followed by Medicine-Ball Chest Passes (× 8–10 explosive), resting 1–2 minutes between supersets and 3–5 minutes between circuits after Functional Dynamic warm-up.',
        'Client A (Karvonen HRR Zones): Using Tanaka HRmax (208 − 0.7 × 30 = 187 bpm) and HRrest of 60 bpm (HRR = 127 bpm), 65% HRR equals 143 bpm and 80% HRR equals 162 bpm (or 145 bpm and 164 bpm using 220 − age = 190 bpm).',
        'Client B (Prenatal OPT Phase 1): Prescribe 1–3 sets of 12–20 reps at light-to-moderate load (50–70% 1RM / comfortable Talk Test) using a controlled 4-2-1-1 tempo and 0–90 s rest. Eliminate all flat supine and prone positions (use incline presses, standing cable rows, seated/upright stability moves) to prevent inferior vena cava compression, enforce rhythmic breathing (no Valsalva), avoid hot/humid environments, and terminate immediately for vaginal bleeding, dizziness, chest pain, or regular contractions.',
      ],
      commonPitfalls: [
        'Prescribing slow 4-2-1-1 tempos in Phase 5 Power or pairing unrelated muscles (e.g., squat + bicep curl) in a contrast superset.',
        'Keeping a 26-week pregnant client flat on a bench or mat for chest presses and floor bridges.',
      ],
      successCriteria: [
        'Phase 5 heavy (85%: 204 lb squat / 170 lb bench) and explosive (30–45% / 10% BW, 8–10 reps) supersets and rest intervals are accurate.',
        'Tanaka / 220 − age Karvonen HRR target heart rates are mathematically verified.',
        'Phase 1 acute variables and second/third-trimester prenatal supine, overheating, breathing, and stop-sign rules are complete.',
      ],
    },
    {
      id: 'nasm-ws-04-coaching-eap-ethics',
      title: 'Workshop 4: Behavioral Coaching (TTM/OARS/SMART), Spotting/Cueing, Cardiac EAP & Ethics Audit',
      chapterId: 'nasm-ch-04',
      unitId: NASM_CPT_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During one week at your studio, you manage three critical professional situations: (1) A client who has been exercising consistently for 3 months misses two workouts due to travel and says, "I always quit—maybe I am just not built for fitness"; (2) While spotting a client’s heavy incline dumbbell press, the client’s wrists wobble near failure, and nearby another gym member suddenly collapses unresponsive and gasping on the treadmill deck; and (3) A former client emails asking you to diagnose their sharp Achilles tendon pain and send their old intake file to a friend’s chiropractor without a written release. Draft a decisive behavioral, emergency, and ethical action protocol.',
      stimulus: 'Case 1: 3-month exerciser discouraged after 2 missed sessions | Case 2: Wobbling incline DB press + nearby unresponsive non-breathing collapse | Case 3: Achilles diagnosis request + unauthorized record transfer.',
      taskParts: [
        'Classify Case 1’s Transtheoretical Stage of Change, craft an MI OARS reflective response, and frame one SMART process goal with an implementation intention.',
        'Specify exact safe spotting hand placement for the incline dumbbell press and the complete AHA CPR + AED Emergency Action Plan sequence for the collapsed member.',
        'Resolve Case 3 using the NASM Code of Professional Conduct covering scope-of-practice diagnosis boundaries, client confidentiality/record retention, and proper referral.',
      ],
      planningFrame: [
        { step: '1. Action Stage & OARS', guidance: '3 months consistent = ACTION stage (<6 mo, NOT Maintenance!). Use MI Reflective Listening + Affirmation to reframe all-or-nothing self-talk ("You built 3 strong months already; two travel days do not erase that!"). Set SMART process goal + "if-then" travel backup.' },
        { step: '2. Wrist Spot & AED', guidance: 'Spot incline dumbbells securely at the WRISTS (never elbows) to rack safely. For collapsed non-breathing member: check scene/responsiveness -> yell for 911 & AED immediately -> start CPR 100–120/min, 2–2.4 in depth, 30:2 -> apply AED ASAP and clear victim during analysis/shock!' },
        { step: '3. Ethics & Privacy', guidance: 'NEVER diagnose Achilles tendinopathy/rupture (violates CPT scope -> refer to MD or Physical Therapist!). NEVER send confidential client records to a third party without explicit signed written release from the client (retain records securely >= 4 years).' },
      ],
      sampleOutline: [
        'Case 1 (Behavioral Coaching): At 3 months of consistent training, the client is in the Action stage (<6 months) where relapse-prevention coaching is vital. Use Motivational Interviewing Affirmation and Reflective Listening ("You feel frustrated after a busy travel week, yet you have already proven you can show up consistently for 12 weeks") paired with cognitive reframing, a controllable SMART process goal ("Complete three 35-minute sessions weekly for the next 4 weeks"), and an if-then contingency plan for travel days.',
        'Case 2 (Spotting & Emergency Action Plan): Stabilize the incline dumbbell press smoothly at the client’s WRISTS (never the elbows) to guide the weights safely to the thighs/rack. Immediately execute the studio Emergency Action Plan for the collapsed member: verify scene safety, tap and shout, direct a bystander to call 911 and bring the AED, initiate high-quality adult CPR at 100–120 compressions/min and 2–2.4 inches depth with full recoil (30:2), power on and attach the AED pads immediately upon arrival, and ensure nobody touches the victim during rhythm analysis or shock delivery.',
        'Case 3 (Ethics & Scope Compliance): Decline to diagnose the sharp Achilles pain—refer the former client promptly to a physician or licensed Physical Therapist for medical evaluation. Uphold strict client confidentiality by refusing to release protected intake records to any outside clinician without explicit signed written authorization from the client, while keeping archived records secured for at least 4 years.',
      ],
      commonPitfalls: [
        'Labeling a 3-month exerciser in the Maintenance stage instead of Action, or spotting the dumbbell press by pushing beneath the elbows.',
        'Delaying CPR while searching for a pulse for 30 seconds or emailing client health records to an external practitioner without written consent.',
      ],
      successCriteria: [
        'Action stage (<6 mo), MI OARS cognitive reframing, and SMART process + if-then plan are accurate.',
        'Wrist spotting technique and exact AHA CPR (100–120/min, 2–2.4 in, 30:2) + AED clearance protocol are complete.',
        'Scope-of-practice referral (MD/PT), written-consent confidentiality rule, and 4-year record retention standard are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'nasm-fc-01', unitId: NASM_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast the sensory role and neuromuscular reflex of muscle spindles versus Golgi tendon organs (GTOs).', back: 'Muscle spindles monitor length and stretch speed to trigger protective contraction (stretch reflex), whereas Golgi tendon organs monitor sustained tension (~30 s) to trigger relaxation via autogenic inhibition.' },
    { id: 'nasm-fc-02', unitId: NASM_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize the duration, intensity, and primary fuel of the ATP-PC, Glycolysis, and Oxidative systems.', back: 'ATP-PC powers 0–10 s maximal efforts via creatine phosphate; anaerobic glycolysis fuels 10–60 s high-intensity work via glucose/glycogen; oxidative phosphorylation fuels >2–3 min aerobic work via carbs and fats.' },
    { id: 'nasm-fc-03', unitId: NASM_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List the three cardinal planes of motion with their primary joint actions and one lever class example each.', back: 'Sagittal governs flexion/extension (squat); frontal governs abduction/adduction (lateral raise); transverse governs rotation (woodchop). Levers (FLE 1-2-3): 1st neck nod, 2nd calf raise, 3rd biceps curl.' },
    { id: 'nasm-fc-04', unitId: NASM_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State caloric yields per gram, AMDR percentages, and protein g/kg targets for sedentary vs. strength clients.', back: 'Carbs and protein yield 4 kcal/g, fat 9 kcal/g, alcohol 7 kcal/g; AMDR is 45–65% carbs, 10–35% protein, 20–35% fat; protein rises from 0.8 g/kg sedentary RDA to 1.2–1.4 endurance and 1.6–2.2 g/kg strength.' },
    { id: 'nasm-fc-05', unitId: NASM_CPT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give post-exercise fluid replacement targets, sweat-impairment cutoff, and CPT nutrition scope boundaries.', back: 'Losing >=2% body weight impairs performance; rehydrate with 16–24 fl oz per pound lost (~1.25–1.5 L/kg). CPTs share general guidelines only and must refer all clinical meal plans or MNT to a Registered Dietitian.' },
    { id: 'nasm-fc-06', unitId: NASM_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'When does PAR-Q+ require medical clearance, and how do beta-blockers change exercise intensity monitoring?', back: 'Answering Yes to PAR-Q+ screening or showing signs/symptoms like exertional angina, syncope, or rest dyspnea requires physician clearance. Beta-blockers blunt heart rate, so monitor with RPE and the Talk Test.' },
    { id: 'nasm-fc-07', unitId: NASM_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State current AHA blood pressure stages and CDC adult BMI classification cutoffs.', back: 'AHA BP: Normal <120/<80, Elevated 120–129/<80, Stage 1 130–139 or 80–89, Stage 2 >=140 or >=90 mmHg. CDC BMI: Underweight <18.5, Normal 18.5–24.9, Overweight 25.0–29.9, Obese >=30.0 kg/m².' },
    { id: 'nasm-fc-08', unitId: NASM_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare overactive and underactive muscle patterns in Upper Crossed versus Lower Crossed Syndrome.', back: 'Upper Crossed: tight pectorals/upper trapezius/levator scapulae with weak deep neck flexors and mid/lower trapezius. Lower Crossed: tight hip flexors/lumbar extensors with weak gluteals, core, and hamstrings.' },
    { id: 'nasm-fc-09', unitId: NASM_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map OHSA Knee Valgus, Excessive Forward Lean, and Arms Falling Forward to overactive vs. underactive muscles.', back: 'Knee Valgus: overactive adductors/TFL, underactive glute med/VMO. Forward Lean: overactive soleus/gastroc/hip flexors, underactive ant tibialis/glute max. Arms Fall: overactive lats/pecs, underactive mid/low trap/RTC.' },
    { id: 'nasm-fc-10', unitId: NASM_CPT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State protocols for the YMCA 3-Minute Step Test, Rockport Walk Test, VT1/VT2 Talk Test, and Epley 1RM.', back: 'YMCA Step uses a 12-in box at 96 bpm for 3 min plus 60-s recovery HR; Rockport times a brisk 1-mi walk for deconditioned clients; VT1 = full sentences tough, VT2 = cannot talk; Epley 1RM = weight × (1 + reps/30).' },
    { id: 'nasm-fc-11', unitId: NASM_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match Corrective, Active, and Functional flexibility plus Local vs. Global core stabilizers to OPT training.', back: 'Corrective (Phase 1) uses SMR + 30-s static stretch; Active (Phases 2–4) uses SMR + 1–2 s active-isolated; Functional (Phase 5) uses SMR + dynamic ROM. Local core (TVA/multifidus) uses drawing-in; Global uses bracing.' },
    { id: 'nasm-fc-12', unitId: NASM_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain the three phases of the stretch-shortening cycle (SSC) and NASM Cardiorespiratory Zones 1–4.', back: 'SSC moves from Eccentric loading -> shortest possible Amortization transition -> Concentric takeoff. Cardio Zones: Z1 65–75% (<VT1), Z2 76–85% (VT1+), Z3 86–95% (near VT2), Z4 >95% (>VT2).' },
    { id: 'nasm-fc-13', unitId: NASM_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give exact OPT Phase 1 (Stabilization Endurance) and Phase 2 (Strength Endurance) acute variables.', back: 'Phase 1: 1–3 sets × 12–20 reps, 50–70% 1RM, slow 4-2-1-1 tempo, 0–90 s rest. Phase 2: 2–4 sets × 8–12 reps per biomechanically matched Strength (2-0-2, 70–80%) + Stabilization (4-2-1) superset, 0–60 s rest.' },
    { id: 'nasm-fc-14', unitId: NASM_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare acute variables across OPT Phase 3 (Muscular Development), Phase 4 (Maximal Strength), and Phase 5 (Power).', back: 'Phase 3: 3–6×6–12 @ 75–85%, 2-0-2, 0–60 s rest. Phase 4: 4–6×1–5 @ 85–100%, 3–5 min rest. Phase 5: 3–5 supersets of Heavy (1–5 @ 85–100%) + Explosive (8–10 @ 30–45% 1RM or 10% BW), 1–2 min between pairs.' },
    { id: 'nasm-fc-15', unitId: NASM_CPT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State primary exercise contraindications for prenatal, hypertension, osteoporosis, diabetes, and youth clients.', back: 'Prenatal: no supine after 1st trimester or overheating; Hypertension: no Valsalva or heavy isometrics; Osteoporosis: weight-bearing neutral spine (no spinal flexion); Diabetes: hypoglycemia/foot care; Youth: no 1RM.' },
    { id: 'nasm-fc-16', unitId: NASM_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish all five Transtheoretical Stages of Change and list the four Motivational Interviewing OARS skills.', back: 'Precontemplation (no plan), Contemplation (within 6 mo), Preparation (within 30 d), Action (consistent <6 mo), Maintenance (>=6 mo). MI OARS stands for Open-ended questions, Affirmations, Reflective listening, and Summaries.' },
    { id: 'nasm-fc-17', unitId: NASM_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Process vs. Outcome goals and identify the three psychological needs in Self-Determination Theory.', back: 'Process goals target controllable habits (walk 8,000 steps daily) whereas outcome goals target end results (lose 10 lb). Self-Determination Theory builds intrinsic motivation via Autonomy, Competence, and Relatedness.' },
    { id: 'nasm-fc-18', unitId: NASM_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State safe dumbbell spotting placement, tactile cueing rules, and when to regress an exercise immediately.', back: 'Always spot dumbbell presses at the client’s wrists (never elbows), ask explicit verbal permission before any kinesthetic touch, never spot Olympic lifts, and regress stability, ROM, or load immediately if alignment fails.' },
    { id: 'nasm-fc-19', unitId: NASM_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate Informed Consent from a Liability Waiver and state AHA adult CPR/AED emergency numbers.', back: 'Informed Consent discloses exercise risks so participation is knowledgeable; Waivers limit ordinary negligence only (never gross negligence). Adult CPR uses 100–120 compressions/min, 2–2.4 in depth, 30:2 ratio, and clear victim for AED.' },
    { id: 'nasm-fc-20', unitId: NASM_CPT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Give NASM CPT biennial recertification CEUs, record retention length, and non-negotiable scope-of-practice red lines.', back: 'NASM requires 2.0 CEUs every 2 years (1.9 approved CEUs + 0.1 current CPR/AED) and >=4-year record retention. CPTs never diagnose conditions, perform rehab/manual therapy, prescribe clinical diets, or provide mental-health counseling.' },
  ];

  const memoryAids = [
    {
      id: 'nasm-aid-01',
      unitId: NASM_CPT_UNITS[0].id,
      title: 'D1 Memory Anchor: "Spindle=Stretch / GTO=Tension · FLE 1-2-3 · 4-4-9-7 · 16–24 oz/lb"',
      content: 'Mechanoreceptors: Spindles guard Length (contract), GTOs guard Tension (relax after 30 s). Levers: FLE 1-2-3 (1st Fulcrum mid, 2nd Load mid, 3rd Effort mid). Calories: 4 Carbs, 4 Protein, 9 Fat, 7 Alcohol. Rehydrate 16–24 fl oz per lb lost; refer all MNT diets to an RD.',
    },
    {
      id: 'nasm-aid-02',
      unitId: NASM_CPT_UNITS[1].id,
      title: 'D2 Memory Anchor: "PAR-Q+ First · 130/80 Stage 1 · Heels Fix Lean = Calves · Stretch Over / Activate Under"',
      content: 'Screen PAR-Q+ before moving; Beta-blockers = RPE/Talk Test. AHA Stage 1 starts at 130/80 mmHg; BMI Obese >=30. OHSA Golden Law: Inhibit (SMR) + Static Stretch OVERACTIVE pullers (valgus=adductors/TFL; arms fall=lats/pecs; heel-wedge lean=calves), then Activate UNDERACTIVE stabilizers.',
    },
    {
      id: 'nasm-aid-03',
      unitId: NASM_CPT_UNITS[2].id,
      title: 'D3 Memory Anchor: "OPT 1-2-3-4-5 Intensity Ladder · Short Amortization · No Supine / No Valsalva / No Flexion"',
      content: 'OPT Ladder: P1 50–70% (12–20, 4-2-1-1), P2 70–80% (8–12 Str+Stab), P3 75–85% (6–12), P4 85–100% (1–5, 3–5 min rest), P5 85–100% + 30–45% explosive. Keep SSC amortization SHORT. Special Pops: Prenatal = No Supine 2nd+; HTN = No Valsalva; Osteoporosis = No Spinal Flexion.',
    },
    {
      id: 'nasm-aid-04',
      unitId: NASM_CPT_UNITS[3].id,
      title: 'D4 Memory Anchor: "Action <6m / Maint >=6m · OARS + SDT · Spot Wrists · 100–120 CPR · 2.0 CEUs / 2 Yrs"',
      content: 'TTM 6-month rule: Action <6 mo vs. Maintenance >=6 mo. MI = OARS; SDT = Autonomy, Competence, Relatedness. Spot dumbbells at WRISTS + ask consent to touch. Adult CPR = 100–120/min, 2–2.4 in, 30:2 + AED. Recertify = 2.0 CEUs (1.9 + 0.1 CPR/AED) every 2 years; keep records >=4 yrs.',
    },
  ];

  const topicDiagnosticRoutes = NASM_CPT_TOPICS.map((t) => {
    const unit = NASM_CPT_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `nasm-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = NASM_CPT_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `nasm-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted NASM CPT items.`,
    };
  });

  const spacedReviewPlans = NASM_CPT_UNITS.map((u, idx) => ({
    id: `nasm-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = NASM_CPT_UNITS.map((u, idx) => ({
    id: `nasm-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `nasm-diag-0${idx + 1}-${['science-energy-nutrition', 'assessments-ohsa-matrix', 'opt-model-special-pops', 'coaching-spotting-ethics'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'nasm-ladder-foundation',
      title: 'Ladder 1: Exercise Science, Macronutrients, PAR-Q+ & OPT Phase Basics (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'nasm-ladder-applied',
      title: 'Ladder 2: OHSA Compensations, Karvonen/1RM Math & OPT Supersets (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'nasm-ladder-mastery',
      title: 'Ladder 3: Special Populations, Periodization, Behavior Change & Legal Ethics (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of NASM_CPT_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `nasm-form-${fIdx + 1}`,
      title: `NASM CPT (Certified Personal Trainer) Timed Form ${fIdx + 1} (100 Items · 120 Min)`,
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

module.exports = { buildNasmCptStudyLayers };

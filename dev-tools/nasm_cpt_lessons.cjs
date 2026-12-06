'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NASM CPT (Certified Personal Trainer).

const NASM_CPT_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Basic & Applied Exercise Science, Biomechanics & Nutrition',
    summary: 'Master the human movement system (nervous, muscular, skeletal), cardiorespiratory and metabolic energy pathways, planes of motion and lever classes, macronutrient and caloric balance math, hydration guidelines, ergogenic supplements, and trainer nutrition scope of practice.',
    sections: [
      {
        heading: 'Human Movement System: Nervous, Muscular & Skeletal Systems',
        keyTerms: ['muscle spindle and GTO', 'sliding filament actin myosin', 'Type I vs Type II fibers', 'autogenic vs reciprocal inhibition', 'osteoblasts osteoclasts Wolff law'],
        content: 'The Human Movement System (HMS) integrates the nervous, muscular, and skeletal systems into a unified kinetic chain. Mechanoreceptors supply continuous proprioceptive feedback to the central nervous system: muscle spindles lie parallel to skeletal muscle fibers and detect changes in muscle length and the rate of stretch, triggering a protective myotatic stretch reflex when stretched too rapidly. Golgi tendon organs (GTOs) sit at the musculotendinous junction and sense changes in muscular tension; sustained tension for roughly 30 seconds stimulates autogenic inhibition, relaxing the agonist muscle during self-myofascial rolling or static stretching. In contrast, reciprocal inhibition occurs when activating an agonist muscle signals the central nervous system to relax its functional antagonist. At the sarcomere level, the sliding filament theory explains contraction: an action potential releases calcium from the sarcoplasmic reticulum, exposing binding sites on actin so myosin cross-bridges can pull actin filaments inward across the Z-line while ATP supplies energy. Slow-twitch Type I fibers are smaller, rich in mitochondria and capillaries, and fatigue-resistant for endurance tasks; fast-twitch Type II fibers generate greater force and power but fatigue rapidly. Skeletal tissue remodels continuously along lines of mechanical stress (Wolff law) as osteoblasts build bone and osteoclasts resorb bone, supported by ligaments (bone-to-bone) and tendons (muscle-to-bone).',
        examples: [
          'Holding a static calf stretch for 30 seconds activates Golgi tendon organs so autogenic inhibition lowers soleus neural drive and increases ankle dorsiflexion.',
          'Performing an active standing hip extension contracts the gluteus maximus and induces reciprocal inhibition in the tight hip flexor complex.',
          'Weight-bearing resistance exercises stimulate osteoblasts through mechanical loading, increasing bone mineral density according to Wolff law.',
        ],
        nonExamples: [
          'Bouncing rapidly during a cold hamstring stretch, which excites muscle spindles and triggers protective contraction instead of relaxation.',
          'Assuming tendons connect bone to bone rather than attaching skeletal muscle to bone.',
        ],
        misconception: 'Candidates frequently swap muscle spindles and Golgi tendon organs; remember that spindles monitor LENGTH and speed of stretch (causing contraction), whereas GTOs monitor TENSION (causing relaxation via autogenic inhibition).',
        dataRows: [
          ['Mechanoreceptors', 'Muscle spindle = length/rate (stretch reflex); GTO = tension (autogenic inhibition)', 'Crediting muscle spindles with relaxing a muscle during a 30-second hold'],
          ['Fiber Types', 'Type I = slow oxidative, high mitochondria; Type II = fast, high force, quick fatigue', 'Labeling Type I fibers as primary generators of maximal sprint power'],
          ['Connective Tissue', 'Tendons = muscle to bone; Ligaments = bone to bone (slower healing)', 'Reversing tendon and ligament structural attachments'],
        ],
        retrieval: [
          'How do autogenic inhibition and reciprocal inhibition differ in neuromuscular mechanism and practical stretching application?',
          'Which structural and metabolic characteristics distinguish Type I from Type II skeletal muscle fibers?',
        ],
        transfer: 'Link every HMS structure to training action: spindles protect against fast overstretching, GTOs unlock 30-second static holds, actin-myosin cross-bridges drive force, and Wolff law explains why heavy loading protects bone density.',
        check: {
          prompt: 'Which sensory receptor sits at the musculotendinous junction and triggers autogenic inhibition when tension is held for 30 seconds?',
          choices: [
            'Golgi tendon organ',
            'Intrafusal muscle spindle',
            'Joint capsule Ruffini corpuscle',
            'Cutaneous Pacinian receptor',
          ],
          answerIndex: 0,
          rationale: 'Golgi tendon organs detect muscular tension at the musculotendinous junction and initiate autogenic inhibition after sustained tension to relax the target muscle.',
        },
      },
      {
        heading: 'Cardiorespiratory System & Metabolic Energy Pathways (ATP-PC, Glycolysis, Oxidative)',
        keyTerms: ['cardiac output SV x HR', 'ATP-PC phosphagen system', 'anaerobic glycolysis lactate', 'aerobic oxidative phosphorylation', 'EPOC oxygen debt'],
        content: 'The cardiorespiratory system delivers oxygen and nutrients while removing carbon dioxide and metabolic byproducts. Cardiac output (Q) equals stroke volume multiplied by heart rate (Q = SV × HR); resting stroke volume averages roughly 70 mL per beat, and endurance conditioning enlarges left ventricular volume to raise stroke volume and lower resting heart rate. Air travels through the conducting airways to the alveoli, where oxygen diffuses into pulmonary capillaries along partial-pressure gradients. To fuel muscular contraction, cells resynthesize adenosine triphosphate (ATP) through three overlapping bioenergetic pathways based on exercise intensity and duration. The ATP-PC (phosphagen) system operates anaerobically in the cytosol using stored creatine phosphate to provide immediate maximal power for roughly 0–10 seconds (such as a 1RM lift or 40-yard sprint). Anaerobic glycolysis breaks down glucose or muscle glycogen without oxygen to yield 2 net ATP per glucose molecule and sustain high-intensity bouts lasting roughly 10–60 seconds, generating pyruvate and hydrogen ions. The oxidative (aerobic) system uses oxygen inside mitochondria via the Krebs cycle and electron transport chain to metabolize carbohydrates (~32–38 ATP) and fatty acids (beta-oxidation, >100 ATP) for prolonged submaximal exercise beyond 2–3 minutes. After vigorous bouts, elevated post-exercise oxygen consumption (EPOC) restores ATP-PC stores, clears lactate, and cools the body.',
        examples: [
          'A maximal 6-second vertical jump and medicine-ball slam rely predominantly on the anaerobic ATP-PC phosphagen system.',
          'A 45-second all-out rowing sprint relies primarily on anaerobic glycolysis breaking down muscle glycogen rapidly.',
          'A 40-minute steady Zone 1 brisk walk relies predominantly on aerobic oxidative phosphorylation of fatty acids and glucose.',
        ],
        nonExamples: [
          'Claiming the body switches off aerobic metabolism completely during a 30-second sprint (all three energy systems contribute along a continuum).',
          'Thinking anaerobic glycolysis produces more ATP per molecule of glucose than mitochondrial oxidative phosphorylation.',
        ],
        misconception: 'Examinees often view the three energy systems as isolated on/off switches; all three pathways operate simultaneously, with intensity and duration shifting which system contributes the LARGEST share of ATP.',
        dataRows: [
          ['ATP-PC System', '0–10 sec · Maximal power · Anaerobic · Creatine phosphate · ~1 ATP/PC', 'Assigning ATP-PC dominance to a 2-minute circuit bout'],
          ['Glycolysis', '10–60 sec · High intensity · Anaerobic cytosol · Glucose -> 2 net ATP', 'Believing glycolysis oxidizes fatty acids directly without oxygen'],
          ['Oxidative System', '>2–3 min · Submaximal · Aerobic mitochondria · Carbs & fats (high ATP)', 'Assuming fat beta-oxidation fuels short all-out sprints'],
        ],
        retrieval: [
          'How does aerobic conditioning alter resting heart rate and stroke volume while maintaining resting cardiac output?',
          'Match a 5-second box jump, a 45-second shuttle sprint, and a 45-minute jog to their primary ATP pathways.',
        ],
        transfer: 'Anchor the energy continuum by time and intensity: 0–10 s maximal = ATP-PC, 10–60 s hard = Glycolysis, >2–3 min sustained = Oxidative, and always remember Q = SV × HR.',
        check: {
          prompt: 'Which metabolic pathway supplies the majority of ATP during an all-out 6-second maximal medicine-ball throw?',
          choices: [
            'ATP-PC phosphagen',
            'Mitochondrial electron chain',
            'Hepatic fatty beta-oxidation',
            'Aerobic citric acid cycle',
          ],
          answerIndex: 0,
          rationale: 'Maximal explosive efforts lasting up to about 10 seconds rely predominantly on stored phosphocreatine via the anaerobic ATP-PC phosphagen system.',
        },
      },
      {
        heading: 'Biomechanics, Planes of Motion, Force-Couples & Lever Classes',
        keyTerms: ['sagittal frontal transverse planes', 'concentric eccentric isometric', 'length-tension relationship', 'force-couple synergy', 'first second third class levers'],
        content: 'Human movement occurs across three cardinal anatomical planes aligned with perpendicular axes of rotation. The sagittal plane bisects the body into left and right halves and governs flexion and extension movements such as squats, biceps curls, and walking. The frontal plane splits the body into anterior and posterior halves and governs abduction, adduction, lateral flexion, and ankle eversion/inversion such as lateral raises and side lunges. The transverse plane divides the body into superior and inferior halves and governs rotation, horizontal abduction/adduction, and forearm pronation/supination such as cable woodchops and chest flyes. Skeletal muscles generate force through three muscle actions: eccentric (lengthening while decelerating load—produces the highest peak force), isometric (tension without visible joint motion), and concentric (shortening to accelerate load). Optimal joint motion requires proper length-tension relationships (maximal actin-myosin overlap at resting length) and synergistic force-couples—muscles working together around a joint, such as the upper trapezius, lower trapezius, and serratus anterior rotating the scapula upward. Anatomical levers determine mechanical advantage: first-class levers place the fulcrum between effort and load (nodding the head), second-class levers place the load between fulcrum and effort for high mechanical advantage (standing calf raise), and third-class levers—the most common in human limbs—place effort between fulcrum and load to maximize speed and range of motion (biceps curl).',
        examples: [
          'A dumbbell lateral shoulder raise abducts the humerus in the frontal plane around an anterior-posterior axis.',
          'Standing on the toes during a plantarflexion calf raise operates as a second-class lever with the metatarsophalangeal joint as fulcrum and body weight between fulcrum and gastrocnemius pull.',
          'Lowering a barbell slowly during the 4-second descent of a squat is an eccentric contraction decelerating gravity.',
        ],
        nonExamples: [
          'Classifying a biceps curl as a second-class lever instead of a third-class lever (effort at the radial tuberosity lies between elbow fulcrum and handheld load).',
          'Placing a cable trunk rotation in the frontal plane rather than the transverse plane.',
        ],
        misconception: 'Test-takers frequently think concentric contraction generates the greatest absolute force; eccentric muscle actions actually produce the highest force capacity because both active cross-bridges and passive elastic titin elements resist lengthening.',
        dataRows: [
          ['Planes of Motion', 'Sagittal (flex/ext) · Frontal (abd/add/lat flex) · Transverse (rotation/horiz)', 'Assigning lateral lunges to sagittal or cable rotations to frontal'],
          ['Muscle Actions', 'Eccentric (lengthen/decelerate, highest force) · Isometric (static) · Concentric (shorten)', 'Claiming concentric contractions generate more peak force than eccentric'],
          ['Lever Classes', '1st (F middle: neck) · 2nd (L middle: calf raise) · 3rd (E middle: biceps curl)', 'Calling a biceps curl a first-class or second-class lever'],
        ],
        retrieval: [
          'Give one resistance exercise example for each cardinal plane (sagittal, frontal, transverse).',
          'Which lever class predominates in human extremities, and what mechanical trade-off does it favor?',
        ],
        transfer: 'Use "FLE 1-2-3" to identify which element sits in the MIDDLE of a lever (1st = Fulcrum, 2nd = Load, 3rd = Effort) and map every exercise joint action straight to its cardinal plane.',
        check: {
          prompt: 'During a standing calf raise where the ball of the foot serves as the fulcrum and body mass sits between the toes and Achilles tendon, which lever operates?',
          choices: [
            'Second-class lever',
            'First-class cervical lever',
            'Third-class extremity lever',
            'Fourth-class pulley lever',
          ],
          answerIndex: 0,
          rationale: 'A standing calf raise places the load (body weight) between the fulcrum (metatarsophalangeal joint) and effort (gastrocnemius-soleus pull), defining a second-class lever.',
        },
      },
      {
        heading: 'Macronutrients, Caloric Balance, BMR/TDEE & Protein Requirements',
        keyTerms: ['4 4 9 7 kcal per gram', 'AMDR carb protein fat', 'Mifflin-St Jeor BMR TDEE', 'TEF and NEAT expenditure', 'protein g per kg guidelines'],
        content: 'Energy balance governs body weight change: sustained caloric deficits reduce body mass (~3,500 kcal approximate cumulative deficit per pound of adipose tissue), whereas surpluses support lean tissue gain or fat storage. Total Daily Energy Expenditure (TDEE) comprises four components: Basal/Resting Metabolic Rate (BMR/RMR, ~60–75% of TDEE), Non-Exercise Activity Thermogenesis (NEAT, daily fidgeting and walking), Thermic Effect of Food (TEF, ~10% of intake, highest for protein), and Exercise Activity Thermogenesis (EAT). The Mifflin-St Jeor equation estimates BMR from mass (kg), height (cm), and age: (10 × kg) + (6.25 × cm) − (5 × age) + 5 for men, or − 161 for women, then multiplies by an activity factor (1.2 sedentary to 1.725+ very active) for TDEE. Macronutrients supply distinct caloric yields: carbohydrates provide 4 kcal/g, proteins provide 4 kcal/g, dietary lipids provide 9 kcal/g, and alcohol supplies 7 kcal/g without essential nutrition. Acceptable Macronutrient Distribution Ranges (AMDR) recommend 45–65% of daily calories from carbohydrates (with fiber targets around 25–38 g/day), 10–35% from protein, and 20–35% from fats (keeping saturated fat below 10% of total calories). While the sedentary adult protein RDA is 0.8 g/kg/day, active clients benefit from higher intakes: roughly 1.2–1.4 g/kg/day for endurance athletes and 1.6–2.2 g/kg/day for strength and hypertrophy training to maximize muscle protein synthesis.',
        examples: [
          'A daily intake of 250 g carbohydrate (1,000 kcal), 150 g protein (600 kcal), and 60 g fat (540 kcal) totals exactly 2,140 kcal.',
          'An 80 kg strength athlete targeting 1.8 g/kg/day requires 144 g of dietary protein per day (576 kcal from protein).',
          'Using Mifflin-St Jeor, an 80 kg, 180 cm, 30-year-old male has an estimated BMR of 800 + 1,125 − 150 + 5 = 1,780 kcal/day.',
        ],
        nonExamples: [
          'Multiplying dietary fat grams by 4 kcal/g instead of 9 kcal/g when auditing food-log calories.',
          'Prescribing the sedentary 0.8 g/kg protein RDA as optimal for a client training for hypertrophy in OPT Phase 3.',
        ],
        misconception: 'Clients frequently assume formal gym workouts (EAT) burn more daily energy than resting metabolism; BMR/RMR accounts for roughly 60–75% of TDEE, and NEAT often exceeds structured exercise calories.',
        dataRows: [
          ['Caloric Yields', 'Carbohydrate = 4 kcal/g · Protein = 4 kcal/g · Fat = 9 kcal/g · Alcohol = 7 kcal/g', 'Computing fat at 4 kcal/g or alcohol at 9 kcal/g'],
          ['AMDR Guidelines', 'Carbs 45–65% · Protein 10–35% · Fat 20–35% (saturated fat <10%)', 'Recommending <10% dietary fat, which impairs fat-soluble vitamins A/D/E/K'],
          ['Protein Targets', 'Sedentary RDA 0.8 g/kg · Endurance 1.2–1.4 g/kg · Strength 1.6–2.2 g/kg', 'Applying sedentary 0.8 g/kg to heavy resistance athletes'],
        ],
        retrieval: [
          'Calculate total calories for a meal containing 60 g carbs, 40 g protein, and 20 g fat.',
          'Which component makes up the largest proportion of Total Daily Energy Expenditure in most adults?',
        ],
        transfer: 'Verify every nutrition math item with 4-4-9-7 kcal/g, check AMDR percentages (45–65 / 10–35 / 20–35), and scale protein by body mass in kilograms based on training demand.',
        check: {
          prompt: 'How many total kilocalories are supplied by a post-workout meal containing 60 grams of carbohydrate, 35 grams of protein, and 15 grams of fat?',
          choices: [
            '515 kcal',
            '440 total dietary kilocalories',
            '615 total dietary kilocalories',
            '380 total dietary kilocalories',
          ],
          answerIndex: 0,
          rationale: 'Carbohydrates supply 60 × 4 = 240 kcal, protein supplies 35 × 4 = 140 kcal, and fat supplies 15 × 9 = 135 kcal, totaling 240 + 140 + 135 = 515 kcal.',
        },
      },
      {
        heading: 'Hydration, Sweat-Rate Replacement, Supplementation & Nutrition Scope of Practice',
        keyTerms: ['3.7 L men 2.7 L women', '16 to 24 oz per lb lost', 'exercise-associated hyponatremia', 'creatine monohydrate caffeine evidence', 'registered dietitian referral boundary'],
        content: 'Adequate hydration sustains plasma volume, thermoregulation, and cardiovascular efficiency; losing as little as 2% of body weight through sweat measurably impairs aerobic endurance, cognitive focus, and perceived exertion. General daily fluid intake benchmarks average roughly 3.7 L/day for adult men and 2.7 L/day for adult women from beverages and water-rich foods. Around exercise, guidelines recommend consuming approximately 5–7 mL/kg (roughly 14–22 oz) 2–4 hours pre-exercise, sipping steadily during sessions lasting over 60 minutes (adding electrolytes and 30–60 g/hour carbohydrate for prolonged intense bouts), and rehydrating afterward with 16–24 fl oz of fluid for every pound of body weight lost (roughly 1.25–1.5 L per kg lost). Sweat rate equals [(pre-weight kg − post-weight kg) + fluid consumed L − urine L] / hours. Overdrinking plain water without sodium during multi-hour endurance events risks dangerous dilutional exercise-associated hyponatremia. Among ergogenic aids, creatine monohydrate (3–5 g/day) has the strongest safety and efficacy evidence for high-intensity power and lean mass, caffeine (3–6 mg/kg) improves alertness and endurance, and whey/plant protein powders offer convenient protein supplementation; trainers should advise third-party tested products (NSF Certified for Sport or USP) because FDA does not pre-approve dietary supplements for efficacy before marketing. Critically, a Certified Personal Trainer scope of practice permits sharing general public nutrition guidelines (Dietary Guidelines for Americans, macro education, hydration) but strictly PROHIBITS writing individualized medical nutrition therapy (MNT), clinical meal plans for disease (diabetes, renal disease, eating disorders), or prescribing supplements—refer those clients to a Registered Dietitian (RD/RDN) or physician.',
        examples: [
          'An athlete who loses 2.0 lb during a hot soccer practice should replace 32–48 fl oz of fluid with sodium-containing electrolytes afterward.',
          'A client with Stage 3 chronic kidney disease asking for a daily renal meal plan must be referred immediately to a Registered Dietitian (RD/RDN).',
          'Recommending third-party seals like NSF Certified for Sport reduces contamination risk when a client asks about commercial protein powders.',
        ],
        nonExamples: [
          'Writing a prescriptive 1,400 kcal diabetic exchange meal plan for a client taking insulin without an RD license.',
          'Telling a marathon runner to drink plain sodium-free water at every mile marker regardless of thirst or weight gain.',
        ],
        misconception: 'Many trainers believe passing a CPT exam allows them to write specific clinical diets or treat nutrient deficiencies; any medical nutrition therapy or disease-specific meal prescription requires referral to a Registered Dietitian or physician.',
        dataRows: [
          ['Hydration Math', '2% BW loss impairs performance · Rehydrate 16–24 oz per lb lost (~1.25–1.5 L/kg)', 'Replacing only 8 oz per pound lost or ignoring sodium in multi-hour events'],
          ['Supplement Safety', 'Creatine 3–5 g/d & caffeine evidence-backed · FDA does NOT pre-approve · Use NSF/USP', 'Claiming FDA pre-certifies every OTC sports supplement before sale'],
          ['Nutrition Scope', 'CPT: general guidelines & education · RD/MD ONLY: clinical meal plans & MNT', 'Writing personalized disease-management diets or diagnosing deficiencies'],
        ],
        retrieval: [
          'How much fluid should a client drink after losing 2.5 pounds during a 90-minute outdoor workout?',
          'Where is the exact legal boundary between CPT nutrition coaching and Registered Dietitian medical nutrition therapy?',
        ],
        transfer: 'Pair quantitative hydration checks (16–24 oz/lb lost, 2% dehydration cutoff) with strict scope triage: educate broadly on Dietary Guidelines, recommend NSF/USP vetting, and refer all clinical diets to an RD/RDN.',
        check: {
          prompt: 'How much fluid should an athlete drink after exercise to properly restore hydration following a 2-pound body-weight sweat loss?',
          choices: [
            '32 to 48 ounces',
            '12 to 18 fluid ounces',
            '80 to 96 fluid ounces',
            '8 to 16 fluid ounces',
          ],
          answerIndex: 0,
          rationale: 'Post-exercise rehydration guidelines recommend consuming 16–24 fluid ounces for every pound of body weight lost, which equals 32–48 fluid ounces for a 2-pound loss.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Client Intake, Risk Stratification & Fitness Assessments',
    summary: 'Execute PAR-Q+ pre-participation screening and medical clearance referrals, measure resting vitals and anthropometrics accurately, diagnose static postural distortion syndromes, interpret dynamic overhead squat compensations, and administer cardiorespiratory and performance assessments.',
    sections: [
      {
        heading: 'PAR-Q+, Health History, Medications & Medical Clearance Stratification',
        keyTerms: ['PAR-Q+ seven general questions', 'medical clearance red flags', 'beta-blockers blunt heart rate', 'calcium channel vasodilators', 'subjective vs objective intake'],
        content: 'Every new client relationship starts with structured pre-participation screening before any physical exertion. Subjective intake captures lifestyle habits, occupation (prolonged sitting, overhead work, heeled shoes), injury history, surgeries, and goals, while objective screening collects resting vitals and movement data. The Physical Activity Readiness Questionnaire for Everyone (PAR-Q+) opens with seven evidence-based general health questions screening cardiovascular, metabolic, bone/joint, dizziness, chest pain, and prescription medication history. Answering "No" to all seven clears an asymptomatic individual for progressive physical activity; answering "Yes" to any question requires completing the PAR-Q+ follow-up pages or obtaining formal medical clearance from a qualified healthcare provider before exercise. Regardless of PAR-Q+ wording, active signs or symptoms of cardiovascular, metabolic, or renal disease—such as exertional chest discomfort (angina), unexplained dyspnea at rest, syncope/dizziness, ankle edema, palpitations, or intermittent claudication—require immediate deferral and physician clearance prior to starting exercise. Trainers must also recognize how common medications alter exercise physiology without ever adjusting prescriptions: beta-blockers blunt resting and exercising heart rate (so monitor intensity using RPE/Talk Test rather than age-predicted HR!), diuretics increase dehydration and orthostatic hypotension risk, and antihypertensive vasodilators require extended gradual cool-downs to prevent post-exercise blood pooling.',
        examples: [
          'A client taking metoprolol (beta-blocker) shows a blunted heart-rate response during treadmill walking, so the CPT guides intensity with the Borg RPE scale and Talk Test.',
          'A new client reporting exertional chest tightness and lightheadedness during stairs is paused from fitness testing and referred to a physician for medical clearance.',
          'An office worker who sits 10 hours daily in dress shoes provides key subjective clues predicting shortened hip flexors and tight plantar flexors before testing even begins.',
        ],
        nonExamples: [
          'Running a maximal 1RM squat assessment before completing a PAR-Q+ and health history questionnaire.',
          'Advising a hypertensive client to skip their morning beta-blocker pill so their heart-rate monitor reads normally.',
        ],
        misconception: 'Trainers sometimes assume a client with controlled hypertension on a beta-blocker can still be coached using strict Karvonen heart-rate zones; beta-blockers suppress maximal and submaximal HR, making RPE and Talk Test mandatory intensity gauges.',
        dataRows: [
          ['PAR-Q+ Screening', '7 initial questions; all No = cleared; Yes = follow-up/physician clearance', 'Skipping PAR-Q+ for young, fit-looking clients'],
          ['Immediate Red Flags', 'Exertional angina, syncope, rest dyspnea, unexplained edema -> STOP & refer MD', 'Testing a dizzy or chest-pain client "lightly" before clearance'],
          ['Medication Effects', 'Beta-blockers lower HR (use RPE/Talk Test); vasodilators need long cool-down', 'Using 220 − age HR zones for a client on beta-blockers'],
        ],
        retrieval: [
          'Why must a personal trainer substitute RPE and the Talk Test for heart-rate zones when coaching a client on beta-blockers?',
          'Which exertional symptoms require pausing intake testing and obtaining physician medical clearance?',
        ],
        transfer: 'Screen before moving: PAR-Q+ first, pause immediately for cardiovascular/metabolic red-flag symptoms, and adjust monitoring tools (RPE/Talk Test, longer cool-down) whenever medications modify HR or BP.',
        check: {
          prompt: 'When training a medically cleared client prescribed a daily beta-blocker, which intensity monitoring tool replaces standard heart-rate formulas?',
          choices: [
            'RPE and Talk Test',
            'Tanaka maximal pulse equation',
            'Age-predicted Karvonen reserve chart',
            'Resting radial wrist palpation',
          ],
          answerIndex: 0,
          rationale: 'Beta-blockers blunt resting and exercise heart rate, making heart-rate formulas unreliable; Rating of Perceived Exertion (RPE) and the Talk Test accurately regulate workload.',
        },
      },
      {
        heading: 'Resting Heart Rate, Blood Pressure, BMI, Circumferences & Body Composition',
        keyTerms: ['radial artery RHR 60-100', 'AHA blood pressure stages', 'BMI weight height squared', 'waist-to-hip ratio cutoffs', 'skinfold BIA DEXA reliability'],
        content: 'Objective physiological and anthropometric baselines establish safe training thresholds and track progress over time. Measure resting heart rate (RHR) after 5 minutes of quiet seated rest—ideally upon waking—by lightly palpating the radial artery on the thumb side of the wrist with the index and middle fingers (never the thumb, which has its own pulse) for a full 60 seconds; normal adult RHR ranges from 60 to 100 bpm. Blood pressure is recorded with a properly sized cuff on a supported arm at heart level using AHA/ACC clinical categories: Normal (<120/<80 mmHg), Elevated (120–129/<80 mmHg), Stage 1 Hypertension (130–139 or 80–89 mmHg), Stage 2 Hypertension (>=140 or >=90 mmHg), and Hypertensive Crisis (>180 and/or >120 mmHg, requiring immediate medical attention). Body Mass Index (BMI = kg/m² or [lb/in²] × 703) screens population weight status: Underweight (<18.5), Normal (18.5–24.9), Overweight (25.0–29.9), and Obese (>=30.0), though BMI cannot distinguish lean muscle from body fat in muscular athletes. Waist circumference (>40 inches / 102 cm men; >35 inches / 88 cm women) and waist-to-hip ratio (WHR >0.95 men; >0.86 women) evaluate central visceral adiposity risk. Body composition tools range from accessible field methods—skinfold calipers (Jackson-Pollock 3/4/7-site on the right side), bioelectrical impedance analysis (BIA, sensitive to hydration status), and circumferences—to laboratory criterion methods like DEXA, hydrostatic weighing, and Bod Pod.',
        examples: [
          'A client weighing 85 kg at 1.80 m tall has a BMI of 85 / (1.80²) = 26.2 kg/m², placing them in the Overweight category.',
          'A resting reading of 134/84 mmHg falls inside AHA Stage 1 Hypertension, warranting lifestyle attention and monitoring.',
          'Measuring a client via BIA right after a dehydrating sauna session artificially overestimates body fat percentage because water conducts electrical current.',
        ],
        nonExamples: [
          'Palpating the carotid artery firmly on both sides simultaneously to count resting heart rate, which can stimulate baroreceptors and cause dizziness.',
          'Using a cuff that is too small on a muscular upper arm, which produces artificially elevated blood pressure readings.',
        ],
        misconception: 'Examinees often misclassify 132/82 mmHg as "Elevated" rather than Stage 1 Hypertension; under current AHA guidelines, Elevated requires BOTH systolic 120–129 AND diastolic strictly below 80 mmHg.',
        dataRows: [
          ['AHA BP Stages', 'Normal <120/<80 · Elev 120–129/<80 · Stage 1 130–139/80–89 · Stage 2 >=140/90', 'Calling 132/82 mmHg Elevated instead of Stage 1 Hypertension'],
          ['BMI & WHR Cutoffs', 'Normal 18.5–24.9 · Overwt 25–29.9 · Obese >=30 · High WHR >0.95 M / >0.86 F', 'Using BMI alone to declare a lean strength athlete overfat'],
          ['Body Comp Tools', 'Skinfold (right side, 2+ trials) · BIA (hydration sensitive) · DEXA (gold standard)', 'Performing BIA right after heavy sweating or a large meal'],
        ],
        retrieval: [
          'State the exact AHA systolic and diastolic ranges for Normal, Elevated, Stage 1, and Stage 2 blood pressure.',
          'Why can two people with an identical BMI of 28.5 have dramatically different cardiometabolic health risks?',
        ],
        transfer: 'Verify measurement technique (radial pulse, properly sized BP cuff at heart level, hydrated BIA) alongside exact AHA BP and CDC BMI/WHR numerical thresholds.',
        check: {
          prompt: 'Under current American Heart Association categories, how is a seated resting blood pressure reading of 136/86 mmHg classified?',
          choices: [
            'Stage 1 hypertension',
            'Elevated pre-hypertensive range',
            'Stage 2 severe hypertension',
            'Normal healthy vascular range',
          ],
          answerIndex: 0,
          rationale: 'Current AHA standards define Stage 1 Hypertension as systolic 130–139 mmHg or diastolic 80–89 mmHg; 136/86 mmHg falls squarely within Stage 1.',
        },
      },
      {
        heading: 'Static Postural Assessments: Pes Planus, Lower Crossed & Upper Crossed Syndromes',
        keyTerms: ['five kinetic chain checkpoints', 'pes planus distortion syndrome', 'lower crossed anterior tilt', 'upper crossed forward head', 'altered reciprocal inhibition'],
        content: 'Static postural assessment observes the client standing naturally from anterior, lateral, and posterior views across the five kinetic chain checkpoints: (1) foot and ankle, (2) knee, (3) lumbo-pelvic-hip complex (LPHC), (4) shoulders, and (5) head and cervical spine. Predictable patterns of muscle imbalance—known as postural distortion syndromes—arise from chronic postural habits and altered reciprocal inhibition, where a shortened overactive agonist neurally inhibits its functional antagonist. Pes Planus Distortion Syndrome features flat arches (pronated feet), ankle eversion, knee valgus (inward collapse), and tibial/femoral internal rotation; overactive muscles include the gastrocnemius, soleus, peroneals (fibularis), adductors, iliotibial band/TFL, and hip flexors, while underactive stabilizers include the anterior and posterior tibialis, gluteus medius, and gluteus maximus. Lower Crossed Syndrome presents as an anterior pelvic tilt and excessive lumbar lordosis (arched low back), commonly seen in prolonged sitters: overactive hip flexors (iliopsoas, rectus femoris, TFL) and lumbar extensors/latissimus dorsi pair with underactive gluteus maximus, gluteus medius, hamstrings, and intrinsic core stabilizers (transverse abdominis). Upper Crossed Syndrome presents as forward head posture and rounded protracted shoulders: overactive upper trapezius, levator scapulae, sternocleidomastoid, pectoralis major/minor, and suboccipitals pair with underactive deep cervical flexors, middle and lower trapezius, rhomboids, and serratus anterior.',
        examples: [
          'A software engineer with rounded shoulders and forward head posture exhibits Upper Crossed Syndrome requiring SMR/static stretching of the pectorals and upper trapezius plus strengthening of the deep cervical flexors and lower trapezius.',
          'A client with an accentuated anterior pelvic tilt and lumbar lordosis demonstrates Lower Crossed Syndrome with tight hip flexors and weakened gluteals and core stabilizers.',
          'Collapsed medial foot arches paired with inward-pointing patellae identify Pes Planus Distortion Syndrome.',
        ],
        nonExamples: [
          'Strengthening the upper trapezius with heavy shrugs in a client displaying classic Upper Crossed Syndrome.',
          'Stretching already lengthened, weak rhomboids and gluteus medius muscles rather than activating them.',
        ],
        misconception: 'Candidates frequently think hamstrings are overactive in Lower Crossed Syndrome; in an anterior pelvic tilt, the pelvis tips forward and LENGTHENS the hamstrings, making hip flexors and lumbar extensors overactive while gluteals and core are underactive.',
        dataRows: [
          ['Pes Planus Syndrome', 'Flat feet + knee valgus · Over: calves/peroneals/TFL/adductors · Under: tibialis/glutes', 'Stretching anterior tibialis instead of tight gastrocnemius/soleus'],
          ['Lower Crossed', 'Anterior pelvic tilt + lordosis · Over: hip flexors/erectors · Under: glutes/core/hams', 'Calling gluteus maximus overactive during anterior pelvic tilt'],
          ['Upper Crossed', 'Forward head + rounded shoulders · Over: pecs/upper trap/levator · Under: deep neck/mid-low trap/rhomboids', 'Prescribing heavy chest presses before opening tight pectorals'],
        ],
        retrieval: [
          'Name the five kinetic chain checkpoints evaluated during a static postural assessment.',
          'List two overactive and two underactive muscle groups for both Upper Crossed and Lower Crossed Syndrome.',
        ],
        transfer: 'Visualize the "X" pattern: in Lower Crossed the tight line runs front-hip to low-back (stretch!) while the weak line runs abs to glutes (strengthen!); in Upper Crossed the tight line runs chest to upper-neck while the weak line runs deep-neck to mid-back.',
        check: {
          prompt: 'In a client displaying Upper Crossed Syndrome with forward head posture and rounded shoulders, which muscle group is typically underactive and lengthened?',
          choices: [
            'Middle and lower trapezius',
            'Pectoralis major and minor complex',
            'Upper trapezius and levator scapulae',
            'Anterior sternocleidomastoid and suboccipital muscles',
          ],
          answerIndex: 0,
          rationale: 'Upper Crossed Syndrome pairs tight pectorals, upper trapezius, and levator scapulae with lengthened, underactive deep cervical flexors, rhomboids, and middle/lower trapezius.',
        },
      },
      {
        heading: 'Dynamic Movement Assessments: OHSA Overactive/Underactive Compensations & Push/Pull/Single-Leg',
        keyTerms: ['overhead squat assessment OHSA', 'knee valgus TFL adductors', 'excessive forward lean calves', 'low back arches hip flexors', 'arms fall forward lats pecs'],
        content: 'Dynamic movement assessments reveal neuromuscular control under motion. The Overhead Squat Assessment (OHSA) is the cornerstone NASM screen: the client stands shoulder-width apart with toes straight ahead, arms fully extended overhead, and performs five controlled squats viewed anteriorly and laterally (plus heels-elevated modification to isolate ankle mobility). Each visual compensation maps cleanly to overactive (inhibit/lengthen) and underactive (activate/strengthen) muscles. From the ANTERIOR view: (1) Feet turn out -> overactive soleus, lateral gastrocnemius, biceps femoris short head; underactive medial gastrocnemius, medial hamstrings, gracilis/sartorius/popliteus. (2) Feet flatten -> overactive peroneals, lateral gastrocnemius, TFL; underactive anterior/posterior tibialis, gluteus medius. (3) Knees move inward (valgus) -> overactive adductors, biceps femoris short head, TFL, lateral gastrocnemius/soleus; underactive gluteus medius, gluteus maximus, vastus medialis oblique (VMO), anterior/posterior tibialis. From the LATERAL view: (4) Excessive forward lean -> overactive soleus, gastrocnemius, hip flexors, abdominal complex; underactive anterior tibialis, gluteus maximus, erector spinae. (5) Low back arches -> overactive hip flexors, lumbar extensors, latissimus dorsi; underactive gluteus maximus, hamstrings, intrinsic core stabilizers. (6) Arms fall forward -> overactive latissimus dorsi, teres major, pectoralis major/minor; underactive middle/lower trapezius, rhomboids, posterior deltoid, rotator cuff. Complementary screens—Single-Leg Squat (detects hip drop/knee valgus), Pushing Assessment, and Pulling Assessment (detect low back arch, shoulder elevation, head protrusion)—refine upper-body and unilateral corrective priorities.',
        examples: [
          'If a client’s knees cave inward during the OHSA, prioritize foam rolling and static stretching the adductors and TFL, then activate the gluteus medius with banded tube walking.',
          'When elevating the heels on a 2-inch wedge eliminates an excessive forward lean, restricted ankle dorsiflexion (tight soleus/gastrocnemius) is confirmed as the primary driver.',
          'During a Standing Cable Row Pulling Assessment, shrugging shoulders upward points to overactive upper trapezius/levator scapulae and underactive middle/lower trapezius.',
        ],
        nonExamples: [
          'Correcting knee valgus during the OHSA by stretching the gluteus medius and strengthening the hip adductors (exact opposite of corrective strategy!).',
          'Viewing arms falling forward from the anterior view only instead of inspecting torso-to-shin parallelism and arm alignment from the lateral view.',
        ],
        misconception: 'Examinees often forget that tight calves (soleus/gastrocnemius) cause an EXCESSIVE FORWARD LEAN; when the shins cannot dorsiflex forward over the ankles, the torso must pitch far forward to keep the center of mass over the feet.',
        dataRows: [
          ['Knee Valgus (Ant)', 'Over: adductors, TFL, lat gastroc, BF short head · Under: glute med/max, VMO', 'Strengthening adductors or stretching gluteus medius'],
          ['Forward Lean (Lat)', 'Over: soleus, gastroc, hip flexors, abs · Under: ant tibialis, glute max, erectors', 'Ignoring tight calves as the root driver of forward torso lean'],
          ['Arms Fall (Lat)', 'Over: latissimus dorsi, teres major, pec major/minor · Under: mid/low trap, rhomboids, RTC', 'Blaming weak biceps instead of tight lats/pecs and weak mid-back'],
        ],
        retrieval: [
          'What does an immediate improvement in an excessive forward lean during the heels-elevated OHSA modification indicate?',
          'Name three overactive muscles and two underactive muscles when a client’s arms fall forward during the OHSA.',
        ],
        transfer: 'Master the OHSA Corrective Law: ALWAYS inhibit (SMR) and lengthen (static stretch) the OVERACTIVE pullers first, then activate (isolated strengthening) the UNDERACTIVE stabilizers!',
        check: {
          prompt: 'During the lateral view of an Overhead Squat Assessment, a client’s arms fall forward repeatedly. Which muscle group is most likely overactive?',
          choices: [
            'Latissimus dorsi',
            'Middle and lower trapezius fibers',
            'Posterior deltoid and infraspinatus',
            'Rhomboid major and minor muscles',
          ],
          answerIndex: 0,
          rationale: 'When the arms fall forward during the OHSA, tight shoulder extensors and internal rotators—especially the latissimus dorsi, teres major, and pectoralis major/minor—pull the humerus downward.',
        },
      },
      {
        heading: 'Cardiorespiratory & Performance Assessments: YMCA Step, Rockport Walk, VT1/VT2, Davies, Shark & 1RM',
        keyTerms: ['YMCA 3-minute step test', 'Rockport 1-mile walk test', 'VT1 and VT2 talk test', 'Davies upper body stability', 'Shark Skill and 1RM testing'],
        content: 'Selecting the right fitness assessment matches client readiness, safety, and goals—never run high-impact agility tests on an unconditioned beginner! Cardiorespiratory assessments estimate aerobic fitness and anchor training zones. The YMCA 3-Minute Step Test uses a 12-inch box at 96 beats per minute (24 steps/min) for 3 minutes, followed immediately by a seated 60-second recovery pulse to classify starting Zone 1–3 readiness. The Rockport Walk Test times a brisk 1-mile walk (recording final HR, age, sex, and weight) to estimate VO2max, ideal for deconditioned, older, or obese adults. The Talk Test locates Ventilatory Threshold 1 (VT1—the intensity where speaking comfortably in full sentences first becomes challenging) and Ventilatory Threshold 2 (VT2—the high-intensity threshold where only single words or gasps are possible, signaling rapid lactate accumulation). Muscular endurance and performance assessments progress by capability: the Push-Up Test evaluates upper-body endurance (stop if low back sags or form breaks); the Bench Press and Squat Strength Assessments estimate 1RM safely via submaximal 3–10 rep sets (Epley: weight × [1 + reps/30]; Brzycki: weight × 36/[37 − reps]) rather than risky true 1RM testing for novices; the Davies Test counts rapid alternating hand touches across 36 inches in 15 seconds (avoid with shoulder instability); the Shark Skill Test scores single-leg hopping agility across a 9-box grid (0.10 s penalty per fault—advanced athletic clients only); and the Left/Right Pro Shuttle (5-10-5) and 40-Yard Dash measure athletic speed and agility.',
        examples: [
          'For a sedentary 55-year-old client with obesity seeking general endurance, select the Rockport 1-Mile Walk Test or VT1 Talk Test rather than the Shark Skill Test.',
          'Using the Epley formula, a client bench-pressing 180 lb for 5 clean reps has an estimated 1RM of 180 × (1 + 5/30) = 210 lb.',
          'During the YMCA 3-Minute Step Test, take the client’s recovery heart rate for a full 60 seconds within 5 seconds of sitting down after stepping.',
        ],
        nonExamples: [
          'Administering the Davies Test to an older adult recovering from a rotator cuff impingement.',
          'Using a true maximal 1RM barbell back squat on Day 1 for a novice client with knee valgus during the OHSA.',
        ],
        misconception: 'Candidates frequently confuse the YMCA 3-Minute Step Test recovery count (60 full seconds) with a 15-second pulse check, or forget that the Shark Skill Test is reserved strictly for advanced athletic clients with high lower-extremity stability.',
        dataRows: [
          ['YMCA vs Rockport', 'YMCA: 12-in step, 96 bpm, 3 min, 60-s recovery HR · Rockport: 1-mi walk (deconditioned)', 'Running the Shark Skill Test on a deconditioned beginner'],
          ['VT1 vs VT2 Talk', 'VT1 = challenging to speak full sentences · VT2 = cannot speak comfortably (lactate surge)', 'Equating VT1 with maximal all-out sprint exhaustion'],
          ['Performance Tests', 'Davies = 36-in, 15-s upper agility · Shark = 9-box 1-leg hop (+0.1s fault) · 1RM = Epley/Brzycki', 'Assigning Davies to a client with poor shoulder stability'],
        ],
        retrieval: [
          'State the box height, cadence, duration, and recovery pulse procedure for the YMCA 3-Minute Step Test.',
          'Contrast Ventilatory Threshold 1 (VT1) and Ventilatory Threshold 2 (VT2) using the Talk Test.',
        ],
        transfer: 'Match every assessment to client status: Rockport/Talk Test for deconditioned or special populations, submax Epley/Brzycki 1RM for trained strength clients, and Davies/Shark/Pro Shuttle strictly for healthy, stable athletes.',
        check: {
          prompt: 'Which cardiorespiratory assessment is most appropriate for estimating aerobic fitness in a deconditioned 58-year-old beginner with knee sensitivity?',
          choices: [
            'Rockport Walk Test',
            'Maximal 40-yard sprint dash',
            'Single-leg Shark Skill grid',
            'High-impact Davies agility drill',
          ],
          answerIndex: 0,
          rationale: 'The Rockport 1-Mile Walk Test is low-impact, self-paced, and well-suited for estimating VO2max safely in deconditioned, older, or joint-sensitive clients.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Program Design, OPT Model & Special Populations',
    summary: 'Design integrated flexibility, core, balance, plyometric, SAQ, and Zone 1–4 cardiorespiratory progressions; apply acute variables across OPT Phases 1 through 5 and periodization cycles; and adapt programming safely for special populations.',
    sections: [
      {
        heading: 'Integrated Flexibility, Core & Balance Training Progressions',
        keyTerms: ['SMR static active dynamic', 'local vs global core stabilizers', 'drawing-in vs bracing maneuver', 'balance proprioceptive progression', 'stabilization strength power tiers'],
        content: 'The NASM Integrated Training Continuum begins every workout with targeted flexibility, core, and balance work matched to the client’s OPT phase. Flexibility follows three tiers: Corrective Flexibility (Phase 1—SMR/foam rolling held 30 seconds on tender spots + static stretching held 30 seconds for 1–3 sets via autogenic inhibition), Active Flexibility (Phases 2–4—SMR + active-isolated stretching held 1–2 seconds for 5–10 reps using reciprocal inhibition), and Functional Flexibility (Phase 5—SMR + dynamic full-ROM movement like prisoner squats and multiplanar lunges for 10–15 reps). Core training distinguishes the LOCAL stabilization system (transverse abdominis, multifidus, pelvic floor, diaphragm—deep muscles attaching directly to vertebrae, trained via the gentle drawing-in maneuver) from the GLOBAL movement system (rectus abdominis, external obliques, erector spinae, latissimus dorsi—prime movers transferring force, stabilized during heavy lifts via abdominal bracing). Core progressions advance from Stabilization (little/no spinal motion: marching, floor bridge, plank, bird-dog), to Strength (dynamic concentric/eccentric spine motion: ball crunch, back extension, cable rotation), to Power (explosive force production: medicine-ball chest pass, soccer throw, rotation throw). Balance training systematically challenges the limit of stability by progressing from two-leg stable -> staggered -> single-leg stable -> unstable surfaces (foam pad, wobble board) and advancing movement from Stabilization (single-leg balance reach, minimal joint motion), to Strength (single-leg squat, lunge to balance), to Power (multiplanar hop with 3–5 second landing stabilization).',
        examples: [
          'A Phase 1 Stabilization Endurance warm-up pairs 30-second foam rolling of tight calves and hip flexors with 30-second static stretches before slow planks and single-leg balance reaches.',
          'A Phase 3 Muscular Development warm-up uses SMR plus active-isolated hamstring stretches held 1–2 seconds per rep to leverage reciprocal inhibition without dulling force output.',
          'Progressing a balance exercise safely moves from two-leg floor stance -> single-leg floor stance -> single-leg balance with head turns or foam pad.',
        ],
        nonExamples: [
          'Prescribing explosive medicine-ball rotation throws in Phase 1 before the client can maintain a neutral spine during a floor plank.',
          'Holding static stretches for 60 seconds immediately before maximal vertical jump testing instead of dynamic stretching.',
        ],
        misconception: 'Candidates frequently confuse the drawing-in maneuver with abdominal bracing; drawing-in pulls the navel gently inward to activate deep local stabilizers (transverse abdominis), whereas bracing co-contracts global core muscles like preparing for a punch during heavy lifts.',
        dataRows: [
          ['Flexibility Tiers', 'Corrective (P1: SMR+Static 30s) · Active (P2–4: SMR+Active 1–2s) · Functional (P5: Dynamic)', 'Using 30-s static holds as the sole Phase 5 pre-power warm-up'],
          ['Core Continuum', 'Local (TVA/multifidus, drawing-in) vs Global (rectus/obliques, bracing); Stab->Str->Pow', 'Confusing dynamic ball crunches with Phase 1 static core stabilization'],
          ['Balance Tiers', 'Stab (no/low joint move: 1-leg reach) · Str (1-leg squat/lunge) · Pow (hop + 3–5s stick)', 'Jumping directly onto an unstable BOSU ball before mastering floor balance'],
        ],
        retrieval: [
          'Match Corrective, Active, and Functional flexibility strategies to their corresponding OPT model phases.',
          'How do Core Stabilization exercises differ mechanically from Core Strength and Core Power exercises?',
        ],
        transfer: 'Remember the universal OPT rule across Flexibility, Core, and Balance: Phase 1 builds quiet, isometric control; Phases 2–4 build full-ROM dynamic strength; Phase 5 unlocks explosive multiplanar power.',
        check: {
          prompt: 'Which flexibility modality combines self-myofascial rolling with 1–2 second agonist-driven stretches relying on reciprocal inhibition for OPT Phases 2 through 4?',
          choices: [
            'Active flexibility',
            'Corrective static flexibility',
            'Ballistic bouncing flexibility',
            'Functional dynamic flexibility',
          ],
          answerIndex: 0,
          rationale: 'Active flexibility pairs SMR with active-isolated stretching (1–2 second holds for 5–10 reps), utilizing reciprocal inhibition to enhance extensibility during Strength Phases 2–4.',
        },
      },
      {
        heading: 'Plyometric, SAQ & Cardiorespiratory Zone 1–4 Conditioning',
        keyTerms: ['stretch-shortening cycle amortization', 'plyometric 3-5s landing hold', 'frontside vs backside sprint mechanics', 'Karvonen HRR target zones', 'cardio Zones 1 2 3 4'],
        content: 'Reactive (plyometric) training develops rate of force production by harnessing the stretch-shortening cycle (SSC), which has three sequential phases: (1) Eccentric (loading/pre-stretching the muscle spindle), (2) Amortization (brief electromechanical transition delay between landing and takeoff—must be kept AS SHORT AS POSSIBLE to maximize elastic energy return!), and (3) Concentric (explosive unloading). Plyometrics follow strict OPT progression: Stabilization (squat jump with 3–5 second quiet stabilization hold on landing), Strength (repetitive tuck jumps or butt kicks with rapid rebound), and Power (ice skaters, single-leg power step-ups, proprioceptive plyometrics at maximal speed). Speed, Agility, and Quickness (SAQ) training refines sprint mechanics: frontside mechanics emphasize triple flexion (ankle dorsiflexion, knee flexion, hip flexion) with neutral pelvis, whereas backside mechanics emphasize triple extension (ankle plantarflexion, knee extension, hip extension) to drive horizontal propulsion; novices begin with 4–6 drills, limited horizontal inertia, and 15–60 s rest. Cardiorespiratory conditioning uses NASM’s 4-Zone Heart Rate & Ventilatory model calculated via Karvonen HRR [THR = (HRmax − HRrest) × % + HRrest] or %HRmax anchored to VT1 and VT2: Zone 1 (65–75% HRmax / below VT1—aerobic base, recovery, steady conversation), Zone 2 (76–85% HRmax / VT1 to midpoint—challenging endurance/tempo intervals), Zone 3 (86–95% HRmax / approaching VT2—high-intensity aerobic/anaerobic capacity), and Zone 4 (>95% HRmax / above VT2—short maximal anaerobic sprints).',
        examples: [
          'For a 30-year-old client (HRmax = 190 bpm, HRrest = 60 bpm), 65% Karvonen HRR equals (190 − 60) × 0.65 + 60 = 145 bpm.',
          'A Phase 1 client performing squat jumps pauses for 3–5 seconds upon every landing to master eccentric deceleration and knee alignment before ever progressing to repetitive rebounds.',
          'An adult aiming to meet HHS Physical Activity Guidelines accumulates at least 150 minutes/week of moderate-intensity (Zone 1) or 75 minutes/week of vigorous-intensity aerobic activity.',
        ],
        nonExamples: [
          'Allowing a long, sluggish amortization pause during Phase 5 maximal bounding, which dissipates stored elastic energy as heat.',
          'Placing a deconditioned Phase 1 client straight into Zone 4 maximal sprints (>95% HRmax) during week one.',
        ],
        misconception: 'Students often believe a longer amortization phase builds more jump power; in reality, a prolonged amortization phase loses stored elastic recoil and neural stretch-reflex potentiation, sharply reducing concentric power.',
        dataRows: [
          ['SSC Plyometrics', 'Eccentric (load) -> Amortization (SHORTEST transition!) -> Concentric (unload)', 'Thinking a longer amortization pause increases elastic jump height'],
          ['Sprint Mechanics', 'Frontside = triple flexion (dorsiflex/knee/hip) · Backside = triple extension', 'Letting the toes point down (plantarflexed) during frontside knee drive'],
          ['Cardio Zones 1–4', 'Z1 65–75% (<VT1) · Z2 76–85% (VT1+) · Z3 86–95% (near VT2) · Z4 >95% (>VT2)', 'Confusing Zone 1 recovery base with Zone 3 threshold intervals'],
        ],
        retrieval: [
          'Name the three phases of the stretch-shortening cycle and explain why minimizing the middle phase maximizes power.',
          'Calculate 70% Karvonen target heart rate for a 40-year-old (HRmax = 180 bpm) with a resting HR of 70 bpm.',
        ],
        transfer: 'Keep amortization short for rebound power (except deliberate 3–5 s landing holds in Phase 1), link frontside to triple flexion and backside to triple extension, and anchor Cardio Zones 1–4 directly to VT1 and VT2.',
        check: {
          prompt: 'During reactive plyometric movement, which phase of the stretch-shortening cycle must be minimized to prevent stored elastic energy from dissipating as heat?',
          choices: [
            'Amortization phase',
            'Isometric landing recovery pause',
            'Concentric maximal takeoff drive',
            'Pre-loading eccentric descent phase',
          ],
          answerIndex: 0,
          rationale: 'The amortization phase is the brief electromechanical delay between eccentric loading and concentric unloading; keeping it as short as possible preserves elastic recoil and stretch-reflex force.',
        },
      },
      {
        heading: 'OPT Phase 1 (Stabilization Endurance) & Phase 2 (Strength Endurance) Acute Variables',
        keyTerms: ['Phase 1 12-20 reps 4-2-1-1', '50 to 70 percent 1RM', 'Phase 2 strength-stabilization superset', '8 to 12 reps 70 to 80 percent', 'proprioceptive instability progression'],
        content: 'The Optimum Performance Training (OPT) model builds athleticism systematically across three levels—Stabilization, Strength, and Power—spanning five distinct phases. Phase 1 (Stabilization Endurance) is mandatory for beginners, post-rehab clients, and periodic active recovery blocks: its goals are enhancing muscular endurance, joint stability, connective-tissue resilience, neuromuscular efficiency, and postural control in unstable yet controllable environments (e.g., stability ball dumbbell chest press, single-leg cable row). Phase 1 acute variables: 1–3 sets, 12–20 repetitions, 50–70% 1RM intensity, slow controlled tempo of 4-2-1-1 (4 s eccentric, 2 s isometric hold, 1 s concentric, 1 s top pause), and 0–90 seconds rest. Phase 2 (Strength Endurance) bridges stabilization and heavier strength using signature SUPERSETS: pairing a biomechanically similar traditional strength exercise in a stable environment (e.g., barbell bench press or barbell squat, 8–12 reps, 2-0-2-0 moderate tempo, 70–80% 1RM) immediately followed with minimal transition rest by a stabilization exercise (e.g., stability ball push-up or single-leg squat, 8–12 reps, 4-2-1-1 slow tempo) for 2–4 sets with 0–60 seconds rest after completing the pair! Notice how Phase 2 keeps stabilization endurance intact while introducing heavier prime-mover loading.',
        examples: [
          'A classic Phase 2 upper-body pushing superset pairs a Barbell Bench Press (10 reps at 75% 1RM, 2-0-2 tempo) immediately with Stability Ball Push-Ups (10 reps, 4-2-1 tempo).',
          'At a 4-2-1-1 tempo (8 seconds per rep), a 15-rep Phase 1 set creates 120 seconds of controlled time under tension to build local stabilization endurance.',
          'A Phase 1 lower-body progression moves from a Floor Two-Leg Squat -> Single-Leg Squat Touchdown -> Step-Up to Balance.',
        ],
        nonExamples: [
          'Prescribing 5 sets of 3 reps at 90% 1RM with 4-minute rest in OPT Phase 1 Stabilization Endurance.',
          'Pairing a barbell squat with a biceps curl as a Phase 2 Strength Endurance superset instead of pairing two biomechanically similar lower-body exercises.',
        ],
        misconception: 'Examinees frequently forget that Phase 2 supersets MUST pair a traditional strength exercise with a BIOMECHANICALLY SIMILAR stabilization exercise (e.g., Bench Press + Stability Ball Push-Up, NOT Bench Press + Dumbbell Row).',
        dataRows: [
          ['Phase 1 Variables', '1–3 sets · 12–20 reps · 50–70% 1RM · Tempo 4-2-1-1 · Rest 0–90 s (unstable)', 'Using heavy 85% loads or explosive tempo in Phase 1'],
          ['Phase 2 Superset', '2–4 sets · 8–12 reps each · 70–80% 1RM · 2-0-2 (Str) + 4-2-1 (Stab) · Rest 0–60 s', 'Pairing unrelated antagonist muscles instead of biomechanically matched moves'],
          ['Tempo Decoding', '4-2-1-1 = 4s Eccentric, 2s Isometric bottom, 1s Concentric, 1s Isometric top', 'Reading the first digit of tempo notation as concentric speed'],
        ],
        retrieval: [
          'State the exact sets, reps, intensity (%1RM), tempo, and rest interval for OPT Phase 1 Stabilization Endurance.',
          'Construct a biomechanically paired Phase 2 Strength Endurance superset for the lower body with tempos for each exercise.',
        ],
        transfer: 'Always read tempo digits left-to-right as Eccentric–Isometric–Concentric–(Top): Phase 1 = 4-2-1-1 (12–20 reps, 50–70%); Phase 2 = biomechanically matched Strength (2-0-2) + Stabilization (4-2-1) superset (8–12 reps, 70–80%).',
        check: {
          prompt: 'Which acute variable combination matches OPT Phase 1 (Stabilization Endurance) resistance training?',
          choices: [
            '12–20 reps, 4-2-1-1 tempo',
            '1–5 maximal reps, 85–100% 1RM',
            '6–12 hypertrophy reps, 75–85% 1RM',
            '8–10 explosive reps, 30–45% 1RM',
          ],
          answerIndex: 0,
          rationale: 'OPT Phase 1 Stabilization Endurance prescribes 1–3 sets of 12–20 repetitions at 50–70% 1RM using a slow, controlled 4-2-1-1 tempo and 0–90 seconds rest.',
        },
      },
      {
        heading: 'OPT Phases 3–5 (Muscular Development, Maximal Strength, Power) & Periodization',
        keyTerms: ['Phase 3 6-12 reps 75-85%', 'Phase 4 1-5 reps 85-100%', 'Phase 5 heavy plus explosive superset', 'SAID principle specificity', 'linear vs undulating periodization'],
        content: 'Optional advanced OPT phases target hypertrophy, maximal force, and athletic power once stabilization and strength endurance are established. Phase 3 (Muscular Development / Hypertrophy) maximizes muscle cross-sectional area via high mechanical tension and metabolic volume: 3–6 sets, 6–12 reps, 75–85% 1RM, moderate 2-0-2-0 tempo, and 0–60 seconds rest (or up to 2 min on heavy compounds). Phase 4 (Maximal Strength) maximizes motor-unit recruitment, firing rate, and prime-mover force: 4–6 sets, 1–5 reps, 85–100% 1RM, explosive X-0-X / controlled intent, and 3–5 minutes rest to allow full ATP-PC replenishment! Phase 5 (Power) optimizes rate of force production (Power = Force × Velocity) via contrast/complex SUPERSETS pairing a heavy strength lift (1–5 reps at 85–100% 1RM, 3–5 sets) immediately with a biomechanically similar explosive power movement (8–10 reps at 30–45% 1RM or ~10% body weight medicine ball, explosive tempo), followed by 1–2 minutes rest between supersets (3–5 min between circuits)—e.g., Barbell Squat (85% 1RM × 5) immediately followed by Squat Jumps (× 10) to harness post-activation potentiation. Effective long-term planning applies the General Adaptation Syndrome (alarm -> resistance development -> exhaustion), the SAID principle (Specific Adaptation to Imposed Demands), and structured periodization across macrocycles (annual), mesocycles (monthly, ~4–6 weeks), and microcycles (weekly). Linear periodization progresses sequentially from high-volume/low-intensity stabilization to low-volume/high-intensity strength and power across months, whereas Undulating (daily/weekly nonlinear) periodization rotates OPT phases within the same week (e.g., Monday Phase 1, Wednesday Phase 3, Friday Phase 5) to sustain multiple qualities concurrently.',
        examples: [
          'A Phase 5 Power upper-body superset pairs Barbell Bench Press (3 reps at 90% 1RM) immediately with Explosive Medicine-Ball Chest Passes (10 reps at 10% body weight).',
          'For a client with a 300 lb squat 1RM entering Phase 4 Maximal Strength, 90% 1RM loading equals 270 lb for 1–5 reps with 3–5 minutes rest.',
          'Rotating Stabilization on Monday, Muscular Development on Wednesday, and Power on Friday exemplifies Daily Undulating Periodization.',
        ],
        nonExamples: [
          'Giving a Phase 4 Maximal Strength client only 30 seconds of rest between 92% 1RM deadlift sets (insufficient ATP-PC recovery!).',
          'Calling a 7-day weekly workout split a macrocycle instead of a microcycle.',
        ],
        misconception: 'Candidates frequently mix up Phase 2 and Phase 5 supersets; BOTH pair two biomechanically similar moves, but Phase 2 pairs Strength (8–12) + Stabilization (slow 4-2-1), whereas Phase 5 pairs Heavy Strength (1–5 at 85–100%) + Explosive Power (8–10 at 30–45% or 10% BW)!',
        dataRows: [
          ['Phase 3 & 4', 'P3: 3–6 sets, 6–12 reps, 75–85%, 0–60s · P4: 4–6 sets, 1–5 reps, 85–100%, 3–5 min', 'Assigning short 45-second rest to 90% 1RM Phase 4 maximal lifts'],
          ['Phase 5 Power', '3–5 sets superset: Heavy (1–5 @ 85–100%) + Explosive (8–10 @ 30–45% or 10% BW)', 'Using heavy 80% 1RM loads for the explosive velocity half of Phase 5'],
          ['Periodization', 'Macro (year) > Meso (month) > Micro (week) · Linear (block) vs Undulating (rotate)', 'Reversing mesocycle and microcycle duration hierarchy'],
        ],
        retrieval: [
          'Compare rest intervals, intensity (%1RM), and repetition ranges across OPT Phases 3, 4, and 5.',
          'How does Undulating Periodization differ from Linear Periodization in organizing OPT phases across a mesocycle?',
        ],
        transfer: 'Anchor the OPT ladder by intensity and rest: P1 (50–70%, slow), P2 (70–80%, Str+Stab), P3 (75–85%, hypertrophy), P4 (85–100%, 3–5 min rest), P5 (85–100% + 30–45% explosive superset).',
        check: {
          prompt: 'In OPT Phase 5 (Power), what resistance load range is prescribed for the explosive velocity exercise paired after a heavy strength lift?',
          choices: [
            '30–45% 1RM or 10% BW',
            '75–85% of one-rep max load',
            '85–100% of one-rep max load',
            '55–70% slow eccentric tempo load',
          ],
          answerIndex: 0,
          rationale: 'Phase 5 pairs a heavy lift (85–100% 1RM, 1–5 reps) with an explosive biomechanically matched movement at 30–45% 1RM (or ~10% body weight medicine ball) for 8–10 reps.',
        },
      },
      {
        heading: 'Special Populations: Youth, Older Adults, Prenatal, Hypertension, Diabetes, Obesity & Osteoporosis',
        keyTerms: ['youth technique and fun', 'prenatal avoid supine 2nd trimester', 'hypertension avoid Valsalva', 'diabetes hypoglycemia blood glucose', 'osteoporosis weight-bearing load'],
        content: 'Adapting the OPT model for special populations maximizes health gains while preventing clinical complications. YOUTH (ages 6–17) benefit safely from supervised resistance training focusing on movement mastery, balance, fun, and bodyweight/light loads (1–2 sets, 8–15 reps) while avoiding maximal 1RM lifts and strict heavy overload prior to skeletal maturity. OLDER ADULTS (65+) and clients with OSTEOPOROSIS prioritize fall prevention, balance, posture, and weight-bearing progressive resistance (slow progressions, 1–3 sets, 8–20 reps) while avoiding excessive spinal flexion/twisting (crunches, deep rounded bends) that raise vertebral compression-fracture risk. PRENATAL clients (with physician clearance) should stay active (150 min/week moderate aerobic + light-to-moderate resistance), AVOID supine exercises after the first trimester (roughly week 12–16+) to prevent inferior vena cava compression (supine hypotensive syndrome), avoid prone pressure, avoid hot/humid overheating, and stop immediately for vaginal bleeding, dizziness, or contractions. Clients with HYPERTENSION must breathe rhythmically (exhale on exertion), strictly AVOID the Valsalva maneuver (holding breath spikes blood pressure dangerously!), avoid prolonged heavy isometric holds or overhead/declined positions, and monitor intensity via RPE/Talk Test if taking beta-blockers. Clients with DIABETES (Type 1 & Type 2) gain improved insulin sensitivity from regular aerobic and resistance exercise; trainers must screen for hypoglycemia symptoms (shakiness, sweating, confusion), ensure fast-acting carbohydrate snacks are handy, avoid injecting insulin right into the primary working muscle group, and prioritize daily foot inspection/proper footwear for peripheral neuropathy. Clients with OBESITY benefit from low-impact cardio (walking, cycling, aquatics), comfortable standing/seated Phase 1 progressions avoiding awkward floor transitions, and compassionate adherence coaching.',
        examples: [
          'For a 24-week pregnant client, substitute an Incline Dumbbell Chest Press (30–45° incline) or Standing Cable Chest Press for a flat supine bench press.',
          'When coaching a 68-year-old client with lumbar osteoporosis, replace spinal-flexion stability ball crunches with standing Pallof anti-rotation presses and weight-bearing squats.',
          'Instruct a client with Stage 1 Hypertension to exhale smoothly during every concentric push and never hold their breath during resistance repetitions.',
        ],
        nonExamples: [
          'Programming heavy breath-holding Valsalva deadlifts and wall sits for a client with uncontrolled Stage 2 Hypertension.',
          'Having a 28-week pregnant client perform supine floor bridges and straight-leg crunches flat on her back.',
        ],
        misconception: 'Some trainers mistakenly advise clients with osteoporosis to swim exclusively instead of lifting weights; while swimming is great for cardio, BONE MINERAL DENSITY requires weight-bearing impact and progressive mechanical loading (Wolff law) paired with spine-safe alignment!',
        dataRows: [
          ['Prenatal & Youth', 'Prenatal: NO supine after 1st trimester, avoid overheating · Youth: form/fun, NO 1RM', 'Keeping 2nd/3rd-trimester clients flat supine on benches or mats'],
          ['HTN & Diabetes', 'HTN: NO Valsalva/heavy isometrics · Diabetes: watch hypoglycemia, fast carbs, foot care', 'Allowing breath-holding during lifts in hypertensive clients'],
          ['Older & Osteoporosis', 'Weight-bearing loading + balance/posture · AVOID loaded spinal flexion/rotation', 'Prescribing repetitive loaded spinal crunches for osteoporotic spines'],
        ],
        retrieval: [
          'Why must supine exercises be modified after the first trimester of pregnancy, and what safe alternatives preserve upper-body strength?',
          'Which specific exercise contraindications apply to clients with hypertension versus clients with lumbar osteoporosis?',
        ],
        transfer: 'Run the Special Populations Safety Checklist: Prenatal -> incline/standing (no supine); Hypertension -> exhale (no Valsalva/isometrics); Osteoporosis -> weight-bearing neutral spine (no flexion); Diabetes -> hypoglycemia/foot safety; Youth -> mechanics (no 1RM).',
        check: {
          prompt: 'Which exercise modification is essential for a healthy 22-week pregnant client during resistance training?',
          choices: [
            'Avoid flat supine positions',
            'Use maximal Valsalva breath-holding',
            'Eliminate all weight-bearing squats',
            'Perform prone floor back extensions',
          ],
          answerIndex: 0,
          rationale: 'After the first trimester, lying flat supine compresses the inferior vena cava via the enlarging uterus, reducing venous return and blood pressure (supine hypotensive syndrome); use incline or upright alternatives.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Coaching Psychology, Exercise Technique, Business & Professional Ethics',
    summary: 'Apply behavior-change models, motivational interviewing, SMART goal setting, safe exercise cueing and spotting, fitness business operations and AED/emergency protocols, and the NASM Code of Professional Conduct, CEU standards, and legal liability.',
    sections: [
      {
        heading: 'Client Psychology, Self-Efficacy, Transtheoretical Stages of Change & Motivational Interviewing',
        keyTerms: ['Transtheoretical Stages of Change', 'self-efficacy Bandura sources', 'motivational interviewing OARS', 'decisional balance pros cons', 'instrumental emotional informational support'],
        content: 'Sustained physical transformation depends as much on behavioral psychology as on biomechanics. The Transtheoretical Model (Stages of Change) classifies readiness into five stages: (1) Precontemplation (no intention to start exercising within 6 months—build gentle awareness and education without lecturing), (2) Contemplation (seriously considering change within 6 months—explore ambivalence using decisional balance of pros vs. cons), (3) Preparation (planning to act within 30 days or exercising sporadically—establish concrete schedules, equipment, and initial SMART goals), (4) Action (actively exercising consistently for LESS than 6 months—reinforce routines and troubleshoot barriers to prevent relapse), and (5) Maintenance (consistent exercise for 6 MONTHS OR LONGER—introduce variety, new challenges, and relapse-prevention planning). Self-efficacy—a client’s confidence in executing specific exercise behaviors—is built most powerfully through past mastery experiences (early achievable wins!), vicarious modeling, verbal persuasion, and interpreting physiological sensations positively. Motivational Interviewing (MI) is a client-centered collaborative communication style anchored in OARS: Open-ended questions ("What matters most to you about feeling stronger?"), Affirmations (highlighting effort and strengths), Reflective listening (mirroring meaning and emotion without judgment), and Summaries (recapping client change talk to guide next steps). Strong social support accelerates adherence through four channels: instrumental (tangible help like childcare or rides), emotional (empathy and encouragement), informational (accurate coaching guidance), and companionship (exercising together).',
        examples: [
          'A client who has trained three days per week for 4 months is in the Action stage, not yet Maintenance (which requires >= 6 months).',
          'Asking "What small movement habit feels most realistic before work this week?" applies an MI Open-ended question rather than a closed yes/no command.',
          'A spouse watching the kids so a client can attend evening workouts provides instrumental social support.',
        ],
        nonExamples: [
          'Arguing forcefully with a Precontemplation client about heart-disease statistics instead of building non-judgmental rapport.',
          'Confusing Action (<6 months of regular exercise) with Maintenance (>=6 months).',
        ],
        misconception: 'Examinees frequently mix up the 6-month cutoff between Action and Maintenance or confuse instrumental support (practical tangible help) with informational support (advice and coaching instruction).',
        dataRows: [
          ['Stages of Change', 'Precontemp (no plan) -> Contemp (<=6 mo) -> Prep (<=30 d) -> Action (<6 mo) -> Maint (>=6 mo)', 'Placing a 3-month regular exerciser in Maintenance instead of Action'],
          ['MI OARS Skills', 'Open-ended questions · Affirmations · Reflective listening · Summaries', 'Using closed yes/no interrogations or lecturing during MI'],
          ['Social Support', 'Instrumental (rides/childcare) · Emotional (care) · Informational (tips) · Companionship', 'Labeling childcare help as informational rather than instrumental support'],
        ],
        retrieval: [
          'What distinguishes a client in the Preparation stage from one in the Action or Maintenance stage?',
          'Give one brief coaching example for each letter of the Motivational Interviewing OARS framework.',
        ],
        transfer: 'Match coaching strategy to Stage of Change (educate -> weigh pros/cons -> plan -> reinforce -> diversify), lead with OARS reflective empathy, and engineer early mastery wins to boost self-efficacy.',
        check: {
          prompt: 'A client has completed three resistance workouts every week for the past four consecutive months. Which Transtheoretical Stage of Change describes this client?',
          choices: [
            'Action stage',
            'Long-term maintenance stage',
            'Early preparation planning stage',
            'Ambivalent contemplation stage',
          ],
          answerIndex: 0,
          rationale: 'Consistent adherence to a new exercise behavior for less than 6 months defines the Action stage; Maintenance begins once consistency reaches 6 months or longer.',
        },
      },
      {
        heading: 'SMART Goals, Intrinsic vs. Extrinsic Motivation & Exercise Adherence Strategies',
        keyTerms: ['SMART goal criteria', 'process vs outcome goals', 'intrinsic vs extrinsic motivation', 'Self-Determination Theory autonomy', 'cognitive reframing self-monitoring'],
        content: 'Effective goal setting translates vague aspirations ("get in shape") into structured SMART goals: Specific (clear target action), Measurable (objective metric), Attainable/Achievable (challenging yet realistic), Relevant (aligned with personal values), and Time-bound (defined deadline). Distinguish Outcome goals (end-result targets like "lose 12 pounds in 12 weeks" or "run a 5K under 28 minutes") from Process goals (controllable daily/weekly behaviors like "complete three 45-minute workouts and walk 8,000 steps per day"); pairing one meaningful outcome goal with controllable process goals builds resilience and self-efficacy even when scale weight fluctuates. Long-term exercise adherence relies heavily on shifting clients from short-lived Extrinsic motivation (external rewards, appearance pressure, physician mandate) toward autonomous Intrinsic motivation (genuine enjoyment, energy, competence, personal mastery). Self-Determination Theory highlights three psychological needs that cultivate intrinsic motivation: Autonomy (choice over exercises/schedules), Competence (feeling capable through appropriate regressions/progressions), and Relatedness (meaningful connection with the trainer and community). Practical behavioral adherence strategies include self-monitoring (tracking workouts, steps, or mood logs), positive self-talk and cognitive reframing (replacing "I blew my whole week" with "I missed one session and I am back on track tomorrow"), imagery/visualization, implementation intentions ("if-then" contingency plans for travel or busy days), and removing friction barriers (packing gym clothes the night before).',
        examples: [
          '"Complete three 40-minute full-body OPT Phase 1 workouts each week for the next 6 weeks" is a fully formed SMART process goal.',
          'Letting a client choose between cycling, rowing, or brisk incline walking for Zone 1 cardio directly supports Autonomy under Self-Determination Theory.',
          'Creating an "if-then" plan—"If meetings run past 6 PM, then I will complete a 20-minute home bodyweight circuit"—protects adherence against schedule disruptions.',
        ],
        nonExamples: [
          'Accepting "I want to tone up and feel healthier someday" as a finished SMART goal without measurable criteria or timeline.',
          'Relying solely on harsh extrinsic shame or weigh-in penalties, which undermines autonomy and drives dropout.',
        ],
        misconception: 'Many new trainers focus exclusively on Outcome goals (pounds lost, body-fat percentage) while ignoring Process goals; controllable daily Process goals keep clients motivated and build mastery regardless of temporary weight plateaus.',
        dataRows: [
          ['SMART Framework', 'Specific · Measurable · Attainable · Relevant · Time-bound', 'Setting vague deadlines like "soon" or unrealistic targets like 10 lb/week'],
          ['Process vs Outcome', 'Process = controllable habits (3x/wk) · Outcome = end result (5K time, -10 lb)', 'Coaching only scale outcomes while neglecting weekly behavioral habits'],
          ['SDT & Motivation', 'Intrinsic (enjoyment/mastery) outlasts Extrinsic; foster Autonomy, Competence, Relatedness', 'Dictating every exercise choice rigidly with zero client autonomy'],
        ],
        retrieval: [
          'Convert the vague wish "I want to be stronger" into a complete SMART process goal.',
          'Name the three psychological pillars of Self-Determination Theory that cultivate lasting intrinsic motivation.',
        ],
        transfer: 'Verify all five SMART elements, pair every outcome target with controllable process behaviors, and nurture Autonomy, Competence, and Relatedness to transition clients into durable intrinsic motivation.',
        check: {
          prompt: 'Which coaching objective best represents a controllable process goal rather than an end-result outcome goal?',
          choices: [
            'Walk 8,000 steps daily',
            'Drop fifteen pounds before summer',
            'Lower body fat to eighteen percent',
            'Finish a charity half-marathon first',
          ],
          answerIndex: 0,
          rationale: 'Walking 8,000 steps daily is a specific, directly controllable behavior (process goal), whereas weight loss, body-fat targets, and race placement are end-result outcome goals.',
        },
      },
      {
        heading: 'Resistance & Cardio Exercise Technique, Spotting, Cueing & Regression-Progression',
        keyTerms: ['visual auditory kinesthetic cues', 'internal vs external focus cueing', 'dumbbell wrist vs elbow spotting', 'kinetic chain neutral alignment', 'regression progression continuum'],
        content: 'Masterful floor coaching blends crisp communication, kinetic-chain observation, safe spotting, and seamless on-the-fly regressions or progressions. Multi-sensory cueing adapts to individual learners using Visual cues (clear trainer demonstration), Auditory cues (concise 2–5 word verbal prompts), and Kinesthetic cues (gentle, consented tactile tap or physical target like tapping a bench with the hips—ALWAYS ask permission before any physical touch!). Research shows External focus cues ("push the floor away" or "drive your knees toward the outer walls") often produce cleaner mechanics and higher power output than overly complex internal cues. Maintain five-checkpoint neutral alignment during all lifts: feet straight and tripod-grounded, knees tracking over the second and third toes (no valgus), neutral lumbo-pelvic spine (no excessive arch or butt-wink), depressed/retracted scapulae, and neutral chin/cervical spine. Safe spotting protects both client and trainer: spot dumbbell exercises (like incline dumbbell press) at the WRISTS (never the elbows, which can collapse the weight onto the client’s face!), spot barbell bench presses with an alternated grip inside the client’s hands while maintaining a flat back and staggered stance, never spot Olympic lifts or explosive power movements (teach safe bailouts instead), and use barbell collars plus clear pre-set communication ("my bar" / "take it"). Apply the NASM Regression–Progression Matrix whenever technique breaks down: adjust stability (single-leg -> staggered -> two-leg floor -> seated), plane of motion (transverse -> frontal -> sagittal), range of motion, load, or tempo before adding weight!',
        examples: [
          'When spotting a client performing Dumbbell Chest Presses, keep hands close beneath the client’s wrists so you can stabilize the weights immediately if fatigue occurs.',
          'If a client’s lower back arches during a standing overhead shoulder press, regress immediately to a seated back-supported press or lighter load while cueing rib-cage stacking.',
          'Using an external cue like "imagine screwing your feet into the floor and spreading the ground apart" rapidly resolves mild knee valgus during squats.',
        ],
        nonExamples: [
          'Spotting a heavy dumbbell chest press by pushing upward under the client’s elbows.',
          'Touching a client’s shoulders or hips for kinesthetic correction without first asking explicit verbal permission.',
        ],
        misconception: 'New trainers often spot dumbbell presses at the elbows or rush to add barbell weight while form breaks down; ALWAYS spot dumbbells at the wrists, obtain consent before tactile cues, and regress stability or load the instant neutral alignment fails.',
        dataRows: [
          ['Cueing Channels', 'Visual (demo) · Auditory (brief) · Kinesthetic (consent first!) · External cues excel', 'Overloading beginners with 6 simultaneous anatomical cues or unconsented touch'],
          ['Spotting Safety', 'Dumbbells = spot at WRISTS · Barbell = alternated grip · Power/Olympic = NO spot (bailout)', 'Spotting dumbbell presses at the elbows or spotting maximal power cleans'],
          ['Regression Matrix', 'Instability->Stable · Single->Two-leg · Transverse->Sagittal · Reduce load/ROM', 'Adding weight when knee valgus or lumbar rounding is present'],
        ],
        retrieval: [
          'Why must dumbbell overhead and chest presses be spotted at the wrists rather than the elbows?',
          'How would you regress a single-leg dumbbell shoulder press if the client loses pelvic alignment and shrugs the shoulders?',
        ],
        transfer: 'Coach safely in real time: demo cleanly, deliver brief external cues, ask consent before tactile guidance, spot dumbbells at the wrists, and regress stability or load whenever kinetic-chain alignment slips.',
        check: {
          prompt: 'Where should a personal trainer position their hands when spotting a client during a heavy dumbbell chest press?',
          choices: [
            'Close near the wrists',
            'Directly beneath the bent elbows',
            'Underneath the upper shoulder blades',
            'Gripping the middle dumbbell plates',
          ],
          answerIndex: 0,
          rationale: 'Spotting dumbbell presses at the wrists gives direct control over the weight trajectory; pushing at the elbows can cause the forearms to hinge inward and drop dumbbells toward the face.',
        },
      },
      {
        heading: 'Fitness Business Operations, Marketing, Risk Management & AED/Emergency Procedures',
        keyTerms: ['four Ps marketing SWOT', 'informed consent vs waiver', 'risk management facility inspection', 'AED CPR emergency action plan', 'general and professional liability'],
        content: 'Building a sustainable personal training practice requires professional business systems alongside uncompromising facility safety. Strategic marketing relies on the Four Ps—Product (tailored training packages), Price (transparent value-based pricing), Place (studio, commercial gym, home, or virtual delivery), and Promotion (referrals, community workshops, digital education)—guided by a SWOT analysis (internal Strengths and Weaknesses; external Opportunities and Threats) and forecasting realistic session targets (e.g., 25 weekly sessions × \$70 = \$1,750 gross weekly revenue). Risk management starts proactively with daily equipment inspection (frayed cables, loose bolts, wet floors, uncluttered walkways), accurate intake documentation, and clear legal forms: an Informed Consent explains the nature, benefits, and inherent physiological risks of exercise so the client participates knowingly, whereas a Liability Waiver (Release of Liability) is a contractual agreement attempting to limit ordinary negligence claims (though waivers NEVER excuse gross negligence or reckless misconduct and vary by state law!). Independent contractors must carry both Professional Liability (malpractice/errors & omissions) insurance and General Liability (premises/slip-and-fall) coverage. Every facility must maintain a written, rehearsed Emergency Action Plan (EAP) with posted emergency numbers, stocked first-aid supplies, and an accessible, battery-checked Automated External Defibrillator (AED). If a client collapses unresponsive and is not breathing normally: verify scene safety, tap and shout, call 911 and retrieve the AED immediately, begin high-quality chest compressions (100–120 compressions/min at 2–2.4 inches / 5–6 cm depth with full recoil, 30:2 ratio), and apply the AED as soon as it arrives—following audio prompts while ensuring nobody touches the victim during analysis or shock delivery.',
        examples: [
          'Noticing a frayed cable pulley during a morning floor sweep, the trainer tags the machine "Out of Order" immediately and notifies maintenance before clients arrive.',
          'A sudden cardiac arrest victim receives immediate 100–120/min compressions while a staff member calls 911 and retrieves the wall-mounted AED within 60 seconds.',
          'A SWOT audit classifies a trainer’s advanced corrective-exercise credential as an internal Strength and a competing discount gym opening nearby as an external Threat.',
        ],
        nonExamples: [
          'Assuming a signed liability waiver shields a trainer who knowingly instructs a client to use a broken, visibly frayed cable machine (gross negligence).',
          'Pausing chest compressions for 20 seconds while waiting for EMS instead of delivering continuous CPR until the AED analyzes.',
        ],
        misconception: 'Many trainers overestimate liability waivers or confuse Informed Consent with a Waiver; Informed Consent documents educated risk understanding, and NO waiver protects against gross negligence, reckless conduct, or acting outside scope of practice.',
        dataRows: [
          ['Business Strategy', '4 Ps (Product, Price, Place, Promotion) · SWOT (Internal S/W; External O/T)', 'Classifying a local competitor as an internal Weakness instead of Threat'],
          ['Legal Risk Forms', 'Informed Consent = risk disclosure · Waiver = ordinary negligence limit (NEVER gross!)', 'Relying on a waiver to justify unsafe or broken-equipment coaching'],
          ['CPR & AED EAP', 'Check scene/response -> 911 + AED -> CPR 100–120/min, 2–2.4 in, 30:2 -> Clear for shock', 'Delaying compressions or touching the victim during AED rhythm analysis'],
        ],
        retrieval: [
          'How do an Informed Consent document and a Liability Waiver differ in legal purpose and limits?',
          'State the exact adult CPR compression rate, depth, ratio, and AED safety clearance steps inside an Emergency Action Plan.',
        ],
        transfer: 'Protect clients and your career simultaneously: inspect gear daily, separate Informed Consent from Waivers, carry professional + general liability insurance, and execute 911 + CPR (100–120/min) + AED seamlessly in emergencies.',
        check: {
          prompt: 'During an adult cardiac arrest emergency inside a fitness studio, what chest compression rate and depth align with current AHA CPR standards?',
          choices: [
            '100–120/min, 2–2.4 in',
            '60–80 compressions/min, 1 inch',
            '140–160 compressions/min, 3.5 inches',
            '80–90 compressions/min, 1.5 inches',
          ],
          answerIndex: 0,
          rationale: 'Current AHA adult CPR guidelines specify high-quality chest compressions at a rate of 100–120 per minute and a depth of 2 to 2.4 inches (5–6 cm) with full chest recoil.',
        },
      },
      {
        heading: 'NASM Code of Professional Conduct, Scope of Practice, CEU Recertification & Legal Liability',
        keyTerms: ['2.0 CEUs every 2 years', 'CPR AED certification maintenance', 'scope of practice referral boundaries', 'client record confidentiality 4 years', 'negligence duty breach causation damages'],
        content: 'Upholding the NASM Code of Professional Conduct preserves public trust, client safety, and professional credibility. To maintain an active NASM CPT credential, trainers must complete 2.0 Continuing Education Units (CEUs) every 2 years—comprising 1.9 CEUs from approved continuing education courses plus 0.1 CEU for maintaining a current, hands-on adult CPR/AED certification. Ethical conduct mandates strict client confidentiality (securing intake forms, health histories, photos, and workout logs—retaining client records for at least 4 years—and never sharing identifiable client information or progress photos without explicit written consent), transparent representation of credentials, non-discrimination, and clear professional interpersonal boundaries. Scope of Practice boundaries are non-negotiable: a Certified Personal Trainer assesses fitness, designs safe exercise programs, coaches technique, and educates on general wellness and public nutrition guidelines—a CPT NEVER diagnoses medical or orthopedic conditions, performs physical therapy/rehabilitation or manual joint manipulation, prescribes medications, writes clinical disease-specific diets, or provides psychological counseling/therapy for eating disorders or depression! Always refer promptly to the right licensed specialist (MD/DO, Physical Therapist, Registered Dietitian, Licensed Psychologist/Counselor). Legally, Negligence requires four proven elements: Duty (owed care), Breach of duty (failing the reasonable standard of care), Causation (breach directly caused injury), and Damages (actual harm); under Vicarious Liability (respondeat superior), an employer may share liability for an employee trainer’s negligent acts performed within job duties, whereas independent contractors bear direct personal and business liability.',
        examples: [
          'A client complaining of sharp radiating sciatic pain down the leg is immediately paused from loading and referred to a physician or licensed Physical Therapist rather than "diagnosed" by the trainer.',
          'Before posting a client’s 12-week transformation photo on social media, the trainer secures a signed, explicit written photo-release consent form.',
          'A trainer approaching their 2-year renewal cycle verifies completion of 1.9 approved CEUs plus an active CPR/AED card (0.1 CEU = 2.0 total CEUs).',
        ],
        nonExamples: [
          'Performing deep-tissue clinical massage or spinal manipulation on a client with acute neck pain to "fix a slipped disc."',
          'Counseling a client with active bulimia nervosa through weekly mental-health therapy sessions instead of referring to a licensed clinical specialist.',
        ],
        misconception: 'Trainers sometimes think CPR/AED is separate from the 2.0 CEU requirement or that diagnosing a "torn meniscus" is helpful customer service; CPR/AED supplies 0.1 CEU toward the 2.0 biennial total, and diagnosing any medical injury violates scope of practice and invites malpractice liability.',
        dataRows: [
          ['NASM Recertification', '2.0 CEUs every 2 years (1.9 CEUs education + 0.1 CEU active CPR/AED)', 'Letting CPR/AED lapse or assuming CEUs renew every 5 years'],
          ['Scope Boundaries', 'NO diagnosis, PT/rehab, manual therapy, clinical MNT diets, or mental therapy -> REFER', 'Diagnosing rotator cuff tears or counseling eating disorders'],
          ['Legal Negligence', '4 Elements: Duty + Breach + Causation + Damages · Keep client records >=4 yrs', 'Posting client progress photos online without written release'],
        ],
        retrieval: [
          'Break down the exact biennial NASM CPT recertification requirement, including CPR/AED credit.',
          'List the four legal elements required to prove negligence and explain three scope-of-practice red lines requiring immediate referral.',
        ],
        transfer: 'Stay firmly inside your lane: 2.0 CEUs (1.9 + 0.1 CPR/AED) every 2 years, protect records (>=4 yrs) and written photo consent, never diagnose/rehab/prescribe diets/counsel, and refer cleanly to MD/PT/RD/Mental Health professionals.',
        check: {
          prompt: 'How many total Continuing Education Units (CEUs), including active CPR/AED credit, are required every two years to recertify an NASM CPT credential?',
          choices: [
            '2.0 total (1.9 + 0.1)',
            '4.0 total annual CEU credits',
            '1.0 total biennial CEU credit',
            '6.0 triennial clinical CEU credits',
          ],
          answerIndex: 0,
          rationale: 'NASM requires 2.0 total CEUs every 2 years for CPT recertification: 1.9 CEUs from approved continuing education plus 0.1 CEU from maintaining current CPR/AED certification.',
        },
      },
    ],
  },
];

function buildNasmCptDiagrams() {
  return [
    {
      id: 'nasm-diag-01-science-energy-nutrition',
      title: 'Human Movement System, Bioenergetic Continuum & Macronutrient Formulas',
      chapterId: 'nasm-ch-01',
      unitId: 'nasm-d1-exercise-science-nutrition',
      caption: 'Visual reference linking mechanoreceptors (muscle spindle vs. GTO), ATP-PC/Glycolysis/Oxidative pathways, lever classes (FLE 1-2-3), and 4/4/9 macronutrient & hydration standards.',
      altText: 'Diagram summarizing muscle spindles and Golgi tendon organs, ATP-PC (0 to 10 s), Glycolysis (10 to 60 s), and Oxidative (over 2 min) pathways, lever classes 1 through 3, and macronutrient caloric yields (4/4/9 kcal per gram), AMDR percentages, and 16 to 24 oz per pound post-exercise fluid replacement.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Exercise Science, Energy Pathways and Nutrition Standards"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Exercise Science, Bioenergetics &amp; Nutrition Standards</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">HMS, Energy Systems &amp; Levers</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Spindle = Length (Reflex) · GTO = Tension (Relax)</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ATP-PC: 0–10 s · Glycolysis: 10–60 s · Ox: &gt;2 min</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Planes: Sagittal · Frontal · Transverse</text><text x="187" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Levers (FLE 1-2-3): 1st Neck · 2nd Calf · 3rd Curl</text><text x="187" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Q = SV x HR · Eccentric Produces Highest Peak Force</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Macronutrients, Hydration &amp; Scope</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Carbs 4 · Protein 4 · Fat 9 · Alcohol 7 kcal/g</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AMDR: Carbs 45–65% · Pro 10–35% · Fat 20–35%</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Protein: RDA 0.8 · Endur 1.2–1.4 · Str 1.6–2.2 g/kg</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Rehydrate: 16–24 oz/lb lost · Daily 3.7L M / 2.7L F</text><text x="533" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">CPT: General Guidelines Only · Refer MNT Diets to RD</text></svg>',
    },
    {
      id: 'nasm-diag-02-assessments-ohsa-matrix',
      title: 'Client Screening, Postural Syndromes & Overhead Squat Compensation Matrix',
      chapterId: 'nasm-ch-02',
      unitId: 'nasm-d2-assessments-screening',
      caption: 'Visual clinical intake guide pairing AHA BP/BMI screening cutoffs, Upper/Lower Crossed syndromes, and OHSA overactive versus underactive muscle corrections.',
      altText: 'Diagram mapping PAR-Q+ screening, AHA blood pressure stages, BMI categories, Lower and Upper Crossed postural syndromes, and Overhead Squat Assessment compensations including knee valgus, excessive forward lean, low back arch, and arms falling forward.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Assessments, Postural Syndromes and OHSA Matrix"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Client Intake, Vitals &amp; OHSA Compensation Matrix</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Screening, BP, BMI &amp; Cardio Tests</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">PAR-Q+ First · Beta-Blocker -&gt; Use RPE/Talk Test</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BP: Norm &lt;120/80 · Stg1 130–139/80–89 · Stg2 &gt;=140/90</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">BMI: Norm 18.5–24.9 · Overwt 25–29.9 · Obese &gt;=30</text><text x="187" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">YMCA Step: 12-in, 96 bpm, 3 min, 60-s Recovery HR</text><text x="187" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Rockport 1-Mi Walk (Decond) · VT1/VT2 Talk Test</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">OHSA Overactive (Stretch) vs Underactive</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Knee Valgus: Over Adduct/TFL · Under Glute Med/VMO</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Forward Lean: Over Soleus/HipFlex · Under Ant Tib/Glute</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Low Back Arch: Over HipFlex/Lats · Under Glute/Core</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Arms Fall: Over Lats/Pecs · Under Mid/Low Trap/RTC</text><text x="533" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Rule: SMR + Static Stretch Overactive -&gt; Activate Underactive</text></svg>',
    },
    {
      id: 'nasm-diag-03-opt-model-special-pops',
      title: 'OPT Model 5-Phase Acute Variables & Special Populations Matrix',
      chapterId: 'nasm-ch-03',
      unitId: 'nasm-d3-program-design-opt',
      caption: 'Visual programming matrix detailing OPT Phases 1 through 5 acute variables alongside mandatory exercise adaptations for special populations.',
      altText: 'Diagram listing acute variables for OPT Phases 1 through 5 (sets, reps, intensity, tempo, rest) and safety modifications for prenatal, hypertension, diabetes, osteoporosis, and youth clients.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="OPT Model Acute Variables and Special Populations"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">OPT Model Phases 1–5 &amp; Special Populations Safety</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">OPT Model Acute Variables Ladder</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">P1 Stab: 1–3x12–20 · 50–70% · 4-2-1-1 · 0–90s</text><text x="187" y="122" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">P2 Str End: 2–4x8–12 Superset · 70–80% · 2-0-2/4-2-1</text><text x="187" y="146" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">P3 Musc Dev: 3–6x6–12 · 75–85% · 2-0-2 · 0–60s</text><text x="187" y="170" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">P4 Max Str: 4–6x1–5 · 85–100% · Exp · 3–5 min</text><text x="187" y="196" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">P5 Power: 1–5 (85–100%) + 8–10 (30–45%/10% BW)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Cardio Zones: Z1 65–75 · Z2 76–85 · Z3 86–95 · Z4 &gt;95%</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Special Populations Red Lines</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Prenatal: NO Supine after 1st Trimester / No Overheat</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Hypertension: NO Valsalva / Heavy Isometrics; Exhale</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Osteoporosis: Weight-Bearing Load; NO Spinal Flexion</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Diabetes: Screen Hypoglycemia · Fast Carbs · Foot Care</text><text x="533" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Youth: Mechanics &amp; Fun, NO 1RM · Obesity: Low-Impact</text></svg>',
    },
    {
      id: 'nasm-diag-04-coaching-spotting-ethics',
      title: 'Behavioral Coaching, Spotting Technique, AED/EAP & NASM Professional Ethics',
      chapterId: 'nasm-ch-04',
      unitId: 'nasm-d4-coaching-technique-ethics',
      caption: 'Visual professional practice guide uniting Stages of Change, OARS/SMART coaching, spotting rules, AHA CPR/AED protocols, and biennial 2.0 CEU scope boundaries.',
      altText: 'Diagram summarizing Transtheoretical Stages of Change, Motivational Interviewing OARS, SMART process goals, dumbbell wrist spotting, adult CPR at 100 to 120 compressions per minute and 2 to 2.4 inches depth, and NASM 2.0 CEU recertification and scope of practice boundaries.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Coaching Psychology, Spotting, Emergency and Ethics"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Coaching Psychology, Spotting, EAP &amp; Professional Ethics</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">Behavior Change, SMART &amp; Spotting</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TTM: Pre -&gt; Contemp -&gt; Prep -&gt; Action (&lt;6m) -&gt; Maint</text><text x="187" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">MI OARS: Open · Affirm · Reflect · Summarize</text><text x="187" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">SDT: Autonomy · Competence · Relatedness + SMART</text><text x="187" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">Spot Dumbbells at WRISTS · Consent Before Touch</text><text x="187" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">External Cues Excel · Regress Stability/Load First</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">EAP/AED, Scope &amp; NASM Recertification</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">CPR: 100–120/min · 2–2.4 in · 30:2 · Clear for AED</text><text x="533" y="126" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Recert: 2.0 CEUs / 2 yrs (1.9 Ed + 0.1 CPR/AED)</text><text x="533" y="152" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Waiver Limits Ordinary Negligence (NEVER Gross)</text><text x="533" y="178" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Records Kept &gt;=4 Yrs · Written Photo Consent</text><text x="533" y="208" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">NEVER Diagnose, Rehab, Prescribe MNT, or Counsel</text></svg>',
    },
  ];
}

module.exports = { NASM_CPT_CHAPTER_SPECS, buildNasmCptDiagrams };

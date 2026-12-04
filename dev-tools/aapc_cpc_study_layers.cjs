'use strict';

// Native Study Layers for AAPC CPC Medical Coding Foundations (aapc-cpc-foundation-pilot):
// 4 quickRef, 30 glossary, 6 playbooks, 4 unique unscored operative-note & E/M audit workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memory aids,
// 20 topic routes, 10 study sessions, 4 spaced plans, 4 unit routes, 3 ladders, 3 timed forms.

const { AAPC_CPC_UNITS, TOPIC_SPECS } = require('./aapc_cpc_blueprint.cjs');

function buildAapcCpcStudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'aapc-cpc-qr-01',
      chapterId: 'aapc-cpc-ch-01',
      unitId: AAPC_CPC_UNITS[0].id,
      title: 'Domain 1 Quick Reference: ICD-10-CM Conventions, Sequencing & Rule of Nines',
      formulas: [
        'Adult Burn TBSA (Rule of Nines) = Head 9% + Each Arm 9% + Ant Trunk 18% + Post Trunk 18% + Each Leg 18% + Perineum 1% = 100%',
        'Acute Myocardial Infarction (AMI) acute window = 4 weeks (28 days) from onset',
        'Obstetric Trimester Cutoffs: 1st (<14 wks), 2nd (14w0d–27w6d), 3rd (>=28w0d); always pair with weeks-of-gestation Z-code',
      ],
      decisionRules: [
        'Excludes1 = 1 code only ("Not Coded Here!"); Excludes2 = 2 codes allowed together ("Not Included Here").',
        'Outpatient uncertain ("probable/suspected/rule out") = NEVER code as confirmed -> code documented signs/symptoms.',
        'Adverse Effect (proper use) = Manifestation 1st -> Drug 2nd; Poisoning (overdose/wrong) = Poisoning 1st -> Manifestation 2nd.',
      ],
      cautions: [
        '7th character "A" covers ALL active treatment visits (including surgical fixation), not just Visit #1.',
        'Pad missing positions 4–6 with placeholder "X" so 7th characters always land strictly in position 7.',
      ],
    },
    {
      id: 'aapc-cpc-qr-02',
      chapterId: 'aapc-cpc-ch-02',
      unitId: AAPC_CPC_UNITS[1].id,
      title: 'Domain 2 Quick Reference: 2023/2024 E/M MDM/Time, Anesthesia & Modifiers',
      formulas: [
        'Anesthesia Payment = (Highest Single Base Units + Minutes / 15 + Modifying Units) × Conversion Factor',
        '2024 Office E/M Time Thresholds: New (15 / 30 / 45 / 60 min); Established (10 / 20 / 30 / 40 min)',
        'Critical Care = >= 30 min (30–74 min initial); ASA Physical Status: P1/P2/P6=0, P3=+1, P4=+2, P5=+3',
      ],
      decisionRules: [
        'MDM 2-of-3 Rule: pick the highest level met or exceeded by at least 2 of (Problems, Data, Risk); ED E/M = MDM ONLY!',
        'New Patient = no face-to-face service from same specialty/subspecialty in same group within past 3 years (36 months).',
        'E/M Modifiers: -25 (minor 0/10d proc same day), -57 (major 90d surgery decision), -24 (unrelated E/M in global).',
      ],
      cautions: [
        'NEVER sum anesthesia base units across multiple surgeries in one operative session—use the SINGLE HIGHEST base unit + total time.',
        'NEVER append modifier -51 to a CPT "+" add-on code; add-on codes are inherently exempt from multiple-procedure reductions.',
      ],
    },
    {
      id: 'aapc-cpc-qr-03',
      chapterId: 'aapc-cpc-ch-03',
      unitId: AAPC_CPC_UNITS[2].id,
      title: 'Domain 3 Quick Reference: Excision Math, Repair Summation, Endoscopy & Infusions',
      formulas: [
        'Lesion Excision Total Diameter = Greatest Lesion Diameter + (2 × Narrowest Margin) [measured BEFORE formalin fixation]',
        'IV Infusion Cutoffs: Infusion >= 16 min (<= 15 min = IV Push!); Hydration >= 31 min; Additional Hour >= 31 min past prior hour',
        'Medicare Major Global Package = 92 days total (1 pre-op + 1 surgery day + 90 post-op); Minor = 0 or 10 days',
      ],
      decisionRules: [
        'Wound Repairs: SUM lengths ONLY for SAME complexity class AND SAME anatomical site group (simple closure bundled in excision).',
        'Adjacent Tissue Transfer (flap) BUNDLES lesion excision; diagnostic endoscopy/arthroscopy is ALWAYS bundled into surgical scope.',
        'Screening Colonoscopy -> Polypectomy: bill Therapeutic CPT + mod -PT (Medicare)/-33 (commercial), Screening Z-code FIRST + polyp.',
      ],
      cautions: [
        'Oral or rectal contrast alone NEVER qualifies as "with contrast" in Radiology CT/MRI coding.',
        'An Organ/Disease Lab Panel requires ALL component analytes—if 1 is missing, code individual tests instead.',
      ],
    },
    {
      id: 'aapc-cpc-qr-04',
      chapterId: 'aapc-cpc-ch-04',
      unitId: AAPC_CPC_UNITS[3].id,
      title: 'Domain 4 Quick Reference: HCPCS Level II, NCCI Compliance & RBRVS/Payer Math',
      formulas: [
        'Medicare RBRVS Allowed = [(wRVU × wGPCI) + (peRVU × peGPCI) + (mpRVU × mpGPCI)] × Conversion Factor',
        'Surgical Multipliers: Bilateral -50 = 150%; Multiple -51 = 100% + 50% + 50%; Non-PAR Limiting Charge = 109.25% of PAR',
        'Patient Share = Remaining Deductible + [Coinsurance % × (Allowed − Deductible)], capped at Remaining OOP Max',
      ],
      decisionRules: [
        'NCCI PTP Indicator 0 = NEVER unbundle; Indicator 1 = unbundle ONLY with distinct site/session docs (-59 or -XE/-XS/-XP/-XU).',
        'Stark Law = Civil Strict Liability (physicians + DHS); Anti-Kickback Statute = Criminal Intent (everyone); FCA = 3× Treble Damages.',
        'Anatomical Mods (Left First): E1–E4 eyelids, FA–F9 fingers (FA=L thumb, F5=R thumb), TA–T9 toes (TA=L great, T5=R great).',
      ],
      cautions: [
        'Advance Beneficiary Notice (ABN, mod -GA) MUST be signed BEFORE rendering service—blanket or post-service ABNs are invalid.',
        'Single-dose Part B drugs require -JW for discarded wastage OR -JZ to certify zero wastage.',
      ],
    },
  ];

  const glossary = [
    { term: 'Excludes1 Note', definition: 'ICD-10-CM convention meaning "Not Coded Here"—two mutually exclusive conditions generally cannot be billed together.' },
    { term: 'Excludes2 Note', definition: 'ICD-10-CM convention meaning "Not Included Here"—both distinct conditions may be coded together if documented.' },
    { term: 'Placeholder X', definition: 'Dummy character inserted into empty ICD-10-CM positions 4–6 so required 7th characters always sit in position 7.' },
    { term: 'Outpatient Uncertain Rule', definition: 'Guideline barring coding "probable," "suspected," or "rule out" conditions in outpatient encounters—code confirmed symptoms instead.' },
    { term: '7th Character A/D/S', definition: 'Injury encounter phase digits: A = active treatment, D = routine healing/follow-up, S = late sequela (sequenced after residual).' },
    { term: 'Rule of Nines', definition: 'Adult burn TBSA estimation tool: Head 9%, each Arm 9%, Ant Trunk 18%, Post Trunk 18%, each Leg 18%, Perineum 1%.' },
    { term: 'New Patient (3-Year Rule)', definition: 'Patient with no face-to-face professional service from the same specialty/subspecialty in the same group within 36 months.' },
    { term: 'Medical Decision Making (MDM)', definition: '2023/2024 E/M leveling matrix requiring at least 2 of 3 elements (Problems, Data, Risk) to meet or exceed the selected level.' },
    { term: 'Critical Care (30-Min Rule)', definition: 'Time-based physician care (>= 30 min) for acutely unstable organ-system failure; bundles CXR interp, pulse ox, and ABGs.' },
    { term: 'Anesthesia Conversion Factor', definition: 'Dollar multiplier applied to (Highest Base Units + 15-Min Time Units + Modifying Units) to compute anesthesia reimbursement.' },
    { term: 'Modifier -25', definition: 'Significant, separately identifiable E/M service performed by the same provider on the same day as a minor (0/10-day) procedure.' },
    { term: 'Modifier -57', definition: 'E/M visit resulting in the initial decision to perform a major (90-day global) surgical procedure same day or next day.' },
    { term: 'Modifier -58 / -78 / -79', definition: 'Post-op global return modifiers: -58 staged/planned, -78 unplanned OR complication, -79 completely unrelated procedure.' },
    { term: 'Excised Diameter', definition: 'Pre-fixation integumentary measurement equaling greatest lesion diameter plus twice the narrowest clinical margin.' },
    { term: 'Wound Repair Summation', definition: 'CPT rule summing laceration repair lengths ONLY when sharing the identical complexity tier AND identical anatomic site group.' },
    { term: 'Adjacent Tissue Transfer', definition: 'Local skin flap rearrangement (Z-plasty/V-Y plasty) measured in sq cm that inherently bundles the primary lesion excision.' },
    { term: 'Mohs Micrographic Surgery', definition: 'Staged skin-cancer excision where ONE physician acts as both surgeon and pathologist, coded by site, stage, and blocks.' },
    { term: 'Global Surgical Package', definition: 'Bundled surgical payment covering pre-op visit, procedure, and routine post-op care over 0, 10, or 90 post-op days.' },
    { term: 'Selective Vascular Catheterization', definition: 'Catheter entry into arterial branches off the aorta—code ONLY the highest branch order (1st/2nd/3rd) per vascular family.' },
    { term: 'Modifier -PT / -33', definition: 'Modifiers marking a preventive screening colonoscopy converted to diagnostic/therapeutic polypectomy (-PT Medicare, -33 commercial).' },
    { term: 'Professional (-26) / Technical (-TC)', definition: 'Split radiology/pathology modifiers separating physician interpretation (-26) from facility equipment/technologist costs (-TC).' },
    { term: 'IV Infusion Hierarchy', definition: 'Facility/office rule allowing ONE initial infusion per encounter (Chemo > Therapeutic > Hydration) with >= 16 min infusion minimum.' },
    { term: 'HCPCS Level II', definition: 'CMS alpha-numeric codes (A–V + 4 digits) covering injected drugs (J), DME (E), supplies (A), orthotics (L), and anatomical mods.' },
    { term: 'Modifier -JW / -JZ', definition: 'Medicare Part B single-dose drug wastage attestations: -JW reports discarded units; -JZ certifies zero wastage.' },
    { term: 'NCCI PTP Edit', definition: 'CMS Procedure-to-Procedure bundling pair: Indicator 0 = never unbundle; Indicator 1 = unbundle only with distinct site/session docs.' },
    { term: 'Medically Unlikely Edit (MUE)', definition: 'CMS maximum daily unit threshold per CPT/HCPCS code per patient per provider to catch typos and overbilling.' },
    { term: 'Stark Law', definition: 'Strict-liability civil federal statute barring physician referrals for Designated Health Services to financially related entities.' },
    { term: 'Anti-Kickback Statute (AKS)', definition: 'Criminal federal statute requiring intent that prohibits offering or accepting remuneration to induce federal healthcare referrals.' },
    { term: 'Medicare RBRVS', definition: 'Physician fee schedule payment formula: [(wRVU×wGPCI) + (peRVU×peGPCI) + (mpRVU×mpGPCI)] × Conversion Factor.' },
    { term: 'Advance Beneficiary Notice (ABN)', definition: 'Form CMS-R-131 signed BEFORE potentially non-covered Medicare service (mod -GA) to legally shift financial liability to the patient.' },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'aapc-cpc-pb-01',
      title: 'Stop Coding Outpatient "Rule Out" Diagnoses & Swapping Excludes1/Excludes2',
      misconception: 'Coding "probable pneumonia" on a clinic visit as confirmed pneumonia or blocking two distinct diagnoses because of an Excludes2 note.',
      correction: 'Outpatient encounters NEVER code probable/suspected/rule-out diagnoses—report documented signs and symptoms. Excludes1 = 1 code only; Excludes2 = 2 codes allowed when both exist.',
      stages: [
        { stage: 'Diagnose', instruction: 'Underline the encounter setting (Outpatient vs. Inpatient) in every ICD-10-CM stem before looking at choices.' },
        { stage: 'Verify', instruction: 'Check Excludes1 vs. Excludes2 and ensure 7th characters sit in position 7 using placeholder "X".' },
        { stage: 'Practice', instruction: 'Drill Domain 1 Topics 1.1 and 1.2 convention and sequencing scenarios.' },
      ],
      linkedTopicIds: ['1.1', '1.2', '1.5'],
    },
    {
      id: 'aapc-cpc-pb-02',
      title: 'Master 2023/2024 E/M 2-of-3 MDM & Stop Using Time on ED E/M Codes',
      misconception: 'Counting pre-2021 ROS/exam bullet boxes or picking an Emergency Department E/M level based on total minutes spent in the ER.',
      correction: 'Current E/M uses strictly 2-of-3 MDM (Problems, Data, Risk — pick the middle of the three!) OR provider Total Time on encounter date, and Emergency Department E/M is ALWAYS MDM ONLY.',
      stages: [
        { stage: 'Diagnose', instruction: 'Rank Problems, Data, and Risk (1–4) and take the 2nd-highest value; never use time on ED visits.' },
        { stage: 'Verify', instruction: 'Check the 3-year same-specialty/subspecialty rule for New vs. Established and -25 (minor) vs. -57 (major) modifiers.' },
        { stage: 'Practice', instruction: 'Drill Domain 2 Topics 2.1, 2.2, and 2.3 E/M and critical care questions.' },
      ],
      linkedTopicIds: ['2.1', '2.2', '2.3'],
    },
    {
      id: 'aapc-cpc-pb-03',
      title: 'Eliminate Excision 1×Margin, Cross-Complexity Repair Summation & Flap Unbundling',
      misconception: 'Adding the margin only once, summing simple + intermediate repairs together, or billing lesion excision separately alongside a Z-plasty flap.',
      correction: 'Excision = Lesion + (2 × Narrowest Margin); sum repairs ONLY within identical complexity AND identical site group; Adjacent Tissue Transfer flaps ALWAYS bundle excision.',
      stages: [
        { stage: 'Diagnose', instruction: 'Compute Lesion + 2×Margin from pre-fixation operative measurements (never shrunken pathology measurements).' },
        { stage: 'Verify', instruction: 'Group lacerations by (Complexity, Site) tuples before adding centimeters.' },
        { stage: 'Practice', instruction: 'Drill Domain 3 Topic 3.1 integumentary math and bundling items.' },
      ],
      linkedTopicIds: ['3.1', '3.2'],
    },
    {
      id: 'aapc-cpc-pb-04',
      title: 'Stop Summing Anesthesia Base Units & Misapplying Modifiers -51 / -58 / -78 / -79',
      misconception: 'Adding anesthesia base units across two surgeries, putting modifier -51 on "+" add-on codes, or confusing -58 (staged) with -78 (complication).',
      correction: 'Report ONLY the single highest anesthesia base unit + total combined minutes/15; NEVER put -51 on add-on codes; separate -58 (planned/staged), -78 (unplanned OR complication), and -79 (unrelated).',
      stages: [
        { stage: 'Diagnose', instruction: 'Check whether a CPT code has a "+" add-on symbol before considering -51.' },
        { stage: 'Verify', instruction: 'Audit post-op OR returns by intent: Planned = -58, Complication = -78, Unrelated = -79.' },
        { stage: 'Practice', instruction: 'Drill Domain 2 Topics 2.4 and 2.5 anesthesia and modifier cases.' },
      ],
      linkedTopicIds: ['2.4', '2.5'],
    },
    {
      id: 'aapc-cpc-pb-05',
      title: 'Fix Oral Contrast, 15-Minute IV Push & Screening-to-Polypectomy Traps',
      misconception: 'Coding oral-only CT contrast as "with contrast," billing a 12-minute IV drip as an infusion, or dropping the Screening Z-code when a polyp is removed.',
      correction: 'Oral/rectal contrast alone is WITHOUT contrast; IV infusions require >= 16 minutes (<= 15 min = IV push); screening colonoscopy turned polypectomy keeps Screening Z-code FIRST plus -PT/-33 on the therapeutic CPT.',
      stages: [
        { stage: 'Diagnose', instruction: 'Check contrast route (IV/intrathecal/intra-articular only), exact IV minute count, and screening intent.' },
        { stage: 'Verify', instruction: 'Confirm all automated lab panel analytes were performed before reporting a panel code.' },
        { stage: 'Practice', instruction: 'Drill Domain 3 Topics 3.4 and 3.5 endoscopy, radiology, and medicine items.' },
      ],
      linkedTopicIds: ['3.4', '3.5'],
    },
    {
      id: 'aapc-cpc-pb-06',
      title: 'Apply RBRVS, Deductible-First Cost Sharing & NCCI Indicator 0 vs. 1 Accurately',
      misconception: 'Applying coinsurance before subtracting deductible, unbundling an NCCI Indicator 0 edit with -59, or confusing Stark Law with AKS.',
      correction: 'Calculate patient share on ALLOWED amounts: Deductible first -> Coinsurance % on remainder -> Cap at Remaining OOP Max. Never override Indicator 0; Stark = civil strict liability, AKS = criminal intent.',
      stages: [
        { stage: 'Diagnose', instruction: 'Trace every dollar through Allowed -> Deductible -> Coinsurance -> OOP Cap step by step.' },
        { stage: 'Verify', instruction: 'Verify NCCI PTP indicator (0 vs. 1), MUE daily cap, and pre-service ABN (-GA) timing.' },
        { stage: 'Practice', instruction: 'Drill Domain 4 Topics 4.2 and 4.5 compliance and revenue-cycle math items.' },
      ],
      linkedTopicIds: ['4.2', '4.5'],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'aapc-cpc-ws-01',
      title: 'Workshop 1: Outpatient E/M + Minor Procedure + Uncertain Diagnosis Audit Case',
      chapterId: 'aapc-cpc-ch-02',
      unitId: AAPC_CPC_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      prompt: 'An established patient (last seen 18 months ago by a partner in the same dermatology group) presents for evaluation of uncontrolled atopic dermatitis (prescription steroid ointment adjusted -> Moderate Risk, 1 chronic illness with exacerbation -> Moderate Problems, Minimal Data) AND also undergoes a same-day excision of a 1.4 cm back lesion with 0.3 cm narrowest margins (pathology pending; note says "suspected basal cell carcinoma").',
      taskParts: [
        'Determine New vs. Established status, the E/M MDM level using 2-of-3 rules, and the required E/M modifier.',
        'Calculate the total excised diameter (in cm) and explain why the coder must wait for pathology before assigning benign vs. malignant CPT and ICD-10-CM codes.',
        'Explain how the outpatient uncertain-diagnosis rule applies to "suspected basal cell carcinoma."',
      ],
      planningFrame: [
        { step: '1. E/M Level & Modifier', guidance: '18 mo <= 36 mo same specialty/group -> Established; Problems=Moderate, Data=Minimal, Risk=Moderate -> 2-of-3 = Moderate MDM (Level 4); append modifier -25 for separate E/M on minor procedure day.' },
        { step: '2. Excision Math & Path', guidance: 'Total diameter = 1.4 + 2(0.3) = 2.0 cm; wait for final pathology to choose Benign vs. Malignant excision CPT and definitive neoplasm ICD-10.' },
        { step: '3. Outpatient Rule', guidance: 'NEVER code "suspected BCC" as confirmed malignancy on an outpatient claim; use benign/unspecified skin lesion symptom code if forced to code pre-pathology, or hold for pathology per guideline.' },
      ],
      successCriteria: [
        'Correctly identifies Established status, Moderate MDM (2-of-3), and modifier -25 (not -57).',
        'Calculates exact 2.0 cm excised diameter using Lesion + 2×Margin.',
        'Applies outpatient uncertain-diagnosis rule and holds excision benign/malignant selection for pathology confirmation.',
      ],
      sampleOutline: [
        'E/M Assignment: Established patient (seen within 3 years by same specialty/group); Moderate Problems + Moderate Risk meet 2-of-3 for Moderate MDM (Established Level 4); append modifier -25 because dermatologic evaluation of atopic dermatitis is significant and separately identifiable from the minor back excision.',
        'Excision Calculation: 1.4 cm lesion + 2 × 0.3 cm margins = 2.0 cm total excised diameter (measured pre-fixation); hold final benign vs. malignant CPT code selection until pathology returns.',
        'Outpatient ICD-10-CM: Sequence uncontrolled atopic dermatitis and wait for pathology—never report "suspected basal cell carcinoma" as confirmed cancer on an outpatient claim.',
      ],
      commonPitfalls: [
        'Computing 1.4 + 0.3 = 1.7 cm (forgetting to double the margin) or appending modifier -57 instead of -25.',
        'Coding confirmed malignant basal cell carcinoma from an outpatient "suspected" note before pathology.',
      ],
    },
    {
      id: 'aapc-cpc-ws-02',
      title: 'Workshop 2: Multi-Laceration Repair Summation, Anesthesia Math & -51/-50 Reimbursement Audit',
      chapterId: 'aapc-cpc-ch-03',
      unitId: AAPC_CPC_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      prompt: 'After a kitchen accident, an adult undergoes three repairs under monitored anesthesia (start 13:00, PACU handoff 14:15; Base 5 units, ASA P3 [+1], Emergency [+2], CF = $25): (A) 2.2 cm intermediate forearm repair, (B) 3.3 cm intermediate thigh repair, and (C) 1.5 cm simple forehead repair. Contracted surgical fees are $600 (primary intermediate repair) and $220 (secondary simple repair).',
      taskParts: [
        'Group and sum the eligible wound repairs accurately, stating why repair (C) cannot be added to (A) and (B).',
        'Calculate total anesthesia time units, total anesthesia units, and exact anesthesia reimbursement.',
        'Compute combined surgical allowed reimbursement applying the standard 50% multiple-procedure (-51) reduction.',
      ],
      planningFrame: [
        { step: '1. Repair Grouping', guidance: 'Forearm (2.2 cm) + Thigh (3.3 cm) = SAME complexity (Intermediate) + SAME anatomic group (trunk/extremities) -> SUM to 5.5 cm! Forehead (1.5 cm Simple) = different complexity & site -> code separately with mod -51.' },
        { step: '2. Anesthesia Math', guidance: '14:15 - 13:00 = 75 min / 15 = 5 time units; Total = 5 Base + 5 Time + 1 (P3) + 2 (Emerg) = 13 units × $25 = $325.' },
        { step: '3. Multiple Proc Pay', guidance: '$600 (100% highest) + 50% × $220 ($110) = $710 total surgical allowed.' },
      ],
      successCriteria: [
        'Sums forearm + thigh to 5.5 cm intermediate repair while keeping 1.5 cm simple forehead repair separate.',
        'Computes 75 minutes = 5 time units, 13 total units, and $325 exact anesthesia payment.',
        'Calculates $600 + $110 = $710 surgical allowed reimbursement with modifier -51.',
      ],
      sampleOutline: [
        'Wound Repairs: Sum the 2.2 cm forearm and 3.3 cm thigh intermediate repairs into one 5.5 cm intermediate trunk/extremity repair code; report the 1.5 cm simple forehead repair separately (different complexity AND site group) with modifier -51.',
        'Anesthesia: 13:00 to 14:15 = 75 min / 15 = 5 time units; Base 5 + Time 5 + P3 (1) + Emergency (2) = 13 total units × $25 CF = $325.00.',
        'Surgical Reimbursement: Primary repair paid at 100% ($600) + secondary repair at 50% ($110) = $710.00 total allowed.',
      ],
      commonPitfalls: [
        'Summing all three wounds to 7.0 cm across different complexities and anatomic groups.',
        'Forgetting P3 (+1) or Emergency (+2) units, or failing to apply the 50% -51 reduction to the $220 secondary repair.',
      ],
    },
    {
      id: 'aapc-cpc-ws-03',
      title: 'Workshop 3: Screening Colonoscopy Converted to Polypectomy + Adverse Drug Effect Sequencing',
      chapterId: 'aapc-cpc-ch-01',
      unitId: AAPC_CPC_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      prompt: 'A 58-year-old asymptomatic Medicare beneficiary arrives for a preventive screening colonoscopy. During the exam, the gastroenterologist removes a 1.1 cm descending-colon adenomatous polyp by snare technique. Post-procedure in clinic the next week, the patient develops a mild rash after taking a properly prescribed antibiotic for an unrelated UTI.',
      taskParts: [
        'Specify the exact CPT coding, Medicare conversion modifier, and ICD-10-CM diagnosis sequencing for the screening colonoscopy turned snare polypectomy.',
        'Specify the exact ICD-10-CM sequencing for the properly prescribed antibiotic rash (Adverse Effect vs. Poisoning).',
        'Explain what modifier would apply if the colonoscopy had been aborted prior to the splenic flexure due to poor prep.',
      ],
      planningFrame: [
        { step: '1. Colonoscopy', guidance: 'Report therapeutic snare-polypectomy CPT + Medicare modifier -PT (commercial = -33); sequence Screening Z-code FIRST + descending colon adenomatous polyp SECOND.' },
        { step: '2. Adverse Effect', guidance: 'Properly taken prescribed drug = Adverse Effect -> sequence Rash (clinical manifestation) FIRST + Antibiotic Adverse Effect code SECOND.' },
        { step: '3. Incomplete Scope', guidance: 'Scope halted before splenic flexure -> append modifier -53 (discontinued procedure) for physician billing.' },
      ],
      successCriteria: [
        'Keeps Screening Z-code first-listed and appends modifier -PT to the therapeutic snare-polypectomy CPT.',
        'Sequences clinical manifestation (rash) first ahead of the adverse-effect drug code.',
        'Correctly identifies modifier -53 for an incomplete colonoscopy halting prior to the splenic flexure.',
      ],
      sampleOutline: [
        'Colonoscopy: Bill the therapeutic colonoscopy with snare removal CPT appended with HCPCS modifier -PT (Medicare screening-to-diagnostic conversion); sequence Encounter for Screening for Malignant Neoplasm of Colon (Z-code) FIRST, followed by Benign Neoplasm of Descending Colon.',
        'Antibiotic Rash: Because the antibiotic was taken correctly as prescribed, code as an Adverse Effect—sequence Dermatitis/Rash due to drug FIRST, followed by the Adverse Effect of Antibiotic T-code (with 7th char A), plus UTI if still active.',
        'Incomplete Scope: If terminated prior to reaching the splenic flexure due to poor prep or stenosis, append CPT modifier -53 (physician claim) so reduced reimbursement and accurate documentation reflect the aborted exam.',
      ],
      commonPitfalls: [
        'Replacing the Screening Z-code with the polyp code as first-listed (violates CMS/ICD-10 screening rules).',
        'Coding a properly taken antibiotic rash as a "Poisoning" with the drug T-code sequenced first.',
      ],
    },
    {
      id: 'aapc-cpc-ws-04',
      title: 'Workshop 4: Medicare RBRVS, Patient Cost-Sharing, NCCI Compliance & ABN Audit',
      chapterId: 'aapc-cpc-ch-04',
      unitId: AAPC_CPC_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      prompt: 'A Medicare Part B cardiology practice performs a procedure with Work RVU = 3.0 (wGPCI 1.05), PE RVU = 2.0 (peGPCI 1.10), MP RVU = 0.5 (mpGPCI 0.80), and CF = $32.00. Separately, a commercial patient undergoes a $1,600 allowed outpatient surgery with $400 remaining deductible, 20% coinsurance, and $1,000 remaining OOP max. Finally, a Medicare patient requests a non-covered routine screening test lacking LCD medical necessity.',
      taskParts: [
        'Calculate the exact Medicare RBRVS allowed payment for the cardiology procedure.',
        'Calculate exact patient responsibility and commercial insurer payment for the $1,600 allowed surgery.',
        'State the required pre-service form, HCPCS modifier, and legal consequence if the form is signed AFTER the non-covered Medicare test.',
      ],
      planningFrame: [
        { step: '1. RBRVS Math', guidance: '[(3.0×1.05 = 3.15) + (2.0×1.10 = 2.20) + (0.5×0.80 = 0.40)] = 5.75 adjusted RVUs × $32.00 = $184.00.' },
        { step: '2. Patient Share', guidance: '$400 deductible + 20% × ($1,600 - $400 = $1,200 -> $240) = $640 patient total (<= $1,000 OOP max); insurer pays $1,600 - $640 = $960.' },
        { step: '3. ABN (-GA)', guidance: 'Execute Advance Beneficiary Notice (CMS-R-131) BEFORE service with cost estimate and append -GA; post-service ABNs are invalid and the practice must write off the denial.' },
      ],
      successCriteria: [
        'Computes exact $184.00 Medicare RBRVS allowed amount.',
        'Applies deductible first ($400), computes 20% coinsurance on $1,200 ($240), totaling $640 patient / $960 insurer.',
        'Identifies pre-service ABN (CMS-R-131), modifier -GA, and provider write-off liability if obtained late.',
      ],
      sampleOutline: [
        'Medicare RBRVS: Adjusted RVUs = (3.0 × 1.05) + (2.0 × 1.10) + (0.5 × 0.80) = 3.15 + 2.20 + 0.40 = 5.75 RVUs. Allowed payment = 5.75 × $32.00 = $184.00.',
        'Commercial Cost-Sharing: Apply $400 remaining deductible first, leaving $1,200 subject to 20% coinsurance ($240). Patient owes $400 + $240 = $640 (below $1,000 remaining OOP max), and the health plan pays $1,600 − $640 = $960.',
        'Medicare ABN Compliance: Present and obtain a signed Advance Beneficiary Notice (Form CMS-R-131) listing the exact test, expected denial reason, and estimated charge PRIOR to service, appending modifier -GA; an ABN signed post-service is legally invalid and prohibits billing the beneficiary.',
      ],
      commonPitfalls: [
        'Forgetting to weight each RVU component by its distinct GPCI or taking 20% of the full $1,600 before subtracting deductible.',
        'Appending modifier -GA without an actual pre-service signed ABN.',
      ],
    },
  ];

  const flashcards = [
    { id: 'aapc-cpc-fc-01', chapterId: 'aapc-cpc-ch-01', unitId: AAPC_CPC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'ICD-10-CM Excludes1 vs. Excludes2', back: 'Excludes1 means "Not Coded Here" (1 mutually exclusive code only); Excludes2 means "Not Included Here" (2 distinct codes may be reported together).' },
    { id: 'aapc-cpc-fc-02', chapterId: 'aapc-cpc-ch-01', unitId: AAPC_CPC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Outpatient vs. Inpatient Uncertain Diagnosis Rule', back: 'Outpatient claims NEVER code probable/suspected/rule-out conditions (code signs/symptoms); inpatient discharge summaries DO code probable/suspected (except HIV/COVID).' },
    { id: 'aapc-cpc-fc-03', chapterId: 'aapc-cpc-ch-01', unitId: AAPC_CPC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'ICD-10-CM 7th Characters A, D, and S', back: 'A = active definitive treatment (including surgery, not strictly Visit #1); D = routine healing/aftercare; S = late sequela (sequence residual FIRST, injury S SECOND).' },
    { id: 'aapc-cpc-fc-04', chapterId: 'aapc-cpc-ch-01', unitId: AAPC_CPC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Adverse Effect vs. Poisoning Sequencing', back: 'Adverse Effect (drug taken properly) sequences the clinical manifestation FIRST then drug code; Poisoning (overdose/wrong drug) sequences the poisoning drug code FIRST.' },
    { id: 'aapc-cpc-fc-05', chapterId: 'aapc-cpc-ch-01', unitId: AAPC_CPC_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Adult Rule of Nines Burn TBSA Percentages', back: 'Head 9%, Each Arm 9%, Anterior Trunk 18%, Posterior Trunk 18%, Each Leg 18%, Perineum 1% (total 100%); sequence highest-degree burn first.' },
    { id: 'aapc-cpc-fc-06', chapterId: 'aapc-cpc-ch-02', unitId: AAPC_CPC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'CPT New vs. Established Patient 3-Year Rule', back: 'A New patient has received no face-to-face professional services from the same specialty/subspecialty in the same group practice within the past 3 years (36 months).' },
    { id: 'aapc-cpc-fc-07', chapterId: 'aapc-cpc-ch-02', unitId: AAPC_CPC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: '2023/2024 E/M 2-of-3 MDM & ED Exception', back: 'Select E/M by meeting/exceeding at least 2 of 3 MDM elements (Problems, Data, Risk) OR provider Total Date Time; Emergency Department E/M uses MDM ONLY (never time).' },
    { id: 'aapc-cpc-fc-08', chapterId: 'aapc-cpc-ch-02', unitId: AAPC_CPC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Critical Care Minimum Time & Bundling', back: 'Initial Critical Care requires >= 30 minutes (30–74 min) for acutely unstable organ failure; bundles CXR interp, pulse ox, and ABGs (subtract separately billed CPR/intubation time).' },
    { id: 'aapc-cpc-fc-09', chapterId: 'aapc-cpc-ch-02', unitId: AAPC_CPC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Anesthesia Reimbursement Formula & ASA P-Units', back: 'Payment = (Highest Single Base Unit + Min/15 + Mod Units) × CF; P1/P2/P6 = 0, P3 = +1, P4 = +2, P5 = +3; never sum base units across surgeries in one session.' },
    { id: 'aapc-cpc-fc-10', chapterId: 'aapc-cpc-ch-02', unitId: AAPC_CPC_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Modifiers -25 vs. -57 & Global OR -58 / -78 / -79', back: '-25 = separate E/M on minor (0/10d) procedure day; -57 = decision for major (90d) surgery; -58 = staged/planned OR; -78 = unplanned OR complication; -79 = unrelated.' },
    { id: 'aapc-cpc-fc-11', chapterId: 'aapc-cpc-ch-03', unitId: AAPC_CPC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Lesion Excision Diameter & Flap Bundling', back: 'Excised Diameter = Greatest Lesion Diameter + (2 × Narrowest Margin) measured pre-fixation; code each lesion separately, and remember Adjacent Tissue Transfer flaps bundle excision.' },
    { id: 'aapc-cpc-fc-12', chapterId: 'aapc-cpc-ch-03', unitId: AAPC_CPC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Wound Repair Summation Rule', back: 'Sum laceration repair lengths ONLY when sharing the exact same complexity class (simple/intermediate/complex) AND the exact same anatomic site group.' },
    { id: 'aapc-cpc-fc-13', chapterId: 'aapc-cpc-ch-03', unitId: AAPC_CPC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Screening Colonoscopy Converted to Polypectomy', back: 'Report the therapeutic polypectomy CPT with modifier -PT (Medicare) or -33 (commercial) while keeping the Screening Z-code sequenced FIRST, followed by the polyp diagnosis.' },
    { id: 'aapc-cpc-fc-14', chapterId: 'aapc-cpc-ch-03', unitId: AAPC_CPC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Radiology Contrast & -26 / -TC Component Split', back: 'Oral or rectal contrast alone does NOT count as "with contrast" (IV/intrathecal/intra-articular only); physician interpretation bills -26 and facility equipment bills -TC.' },
    { id: 'aapc-cpc-fc-15', chapterId: 'aapc-cpc-ch-03', unitId: AAPC_CPC_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'IV Infusion Minute Thresholds & Hierarchy', back: 'Only ONE Initial infusion per visit (Chemo > Therapeutic > Hydration); IV infusion >= 16 min (<= 15 min = IV Push), hydration >= 31 min, additional hour >= 31 min.' },
    { id: 'aapc-cpc-fc-16', chapterId: 'aapc-cpc-ch-04', unitId: AAPC_CPC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'HCPCS Level II Prefixes & -JW / -JZ Drug Mods', back: 'A=Supplies, E=DME, G=Medicare, J=Injected Drugs, L=Orthotics; single-dose Medicare Part B drugs require -JW for discarded wastage OR -JZ to attest zero wastage.' },
    { id: 'aapc-cpc-fc-17', chapterId: 'aapc-cpc-ch-04', unitId: AAPC_CPC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'NCCI PTP Modifier Indicators (0 vs. 1) & MUE', back: 'PTP Indicator 0 = never unbundle; Indicator 1 = unbundle only with distinct site/session documentation (-59 or X-mods); MUE caps maximum daily units per code/patient.' },
    { id: 'aapc-cpc-fc-18', chapterId: 'aapc-cpc-ch-04', unitId: AAPC_CPC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Stark Law vs. Anti-Kickback Statute vs. FCA', back: 'Stark = civil strict liability for physician DHS self-referrals; AKS = criminal intent ban on referral kickbacks for everyone; FCA = 3× treble damages for false claims.' },
    { id: 'aapc-cpc-fc-19', chapterId: 'aapc-cpc-ch-04', unitId: AAPC_CPC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Surgical Suffixes: -otomy, -ostomy, -ectomy, -desis', back: '-otomy = surgical incision; -ostomy = creating a stoma/opening; -ectomy = complete excision/removal; -plasty = reconstruction; -pexy = fixation; -desis = joint fusion.' },
    { id: 'aapc-cpc-fc-20', chapterId: 'aapc-cpc-ch-04', unitId: AAPC_CPC_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Medicare RBRVS, Patient Share & ABN (-GA)', back: 'RBRVS = [(wRVU×wGPCI)+(peRVU×peGPCI)+(mpRVU×mpGPCI)]×CF; Patient Share = Deductible 1st + Coinsurance % capped at OOP Max; ABN (-GA) must be signed pre-service.' },
  ];

  const memoryAids = [
    { id: 'aapc-cpc-aid-01', chapterId: 'aapc-cpc-ch-01', unitId: AAPC_CPC_UNITS[0].id, title: 'ICD-10-CM Big 4 Anchor', content: 'Excludes1 = 1 code only; Excludes2 = 2 codes OK. Outpatient = NO "rule out" (code symptoms). Adverse Effect = Manifestation 1st; Poisoning = Drug 1st. 7th Char: A=Active, D=Healing, S=Residual 1st + S.' },
    { id: 'aapc-cpc-aid-02', chapterId: 'aapc-cpc-ch-02', unitId: AAPC_CPC_UNITS[1].id, title: 'E/M, Anesthesia & Modifiers Anchor', content: 'MDM = middle of (Problems, Data, Risk); ED = MDM ONLY! Critical Care >= 30m. Anesthesia = (Highest Base + Min/15 + P/QC) × CF (P1/P2/P6=0). Mods: -25 minor / -57 major / -58 staged / -78 comp / -79 unrelated.' },
    { id: 'aapc-cpc-aid-03', chapterId: 'aapc-cpc-ch-03', unitId: AAPC_CPC_UNITS[2].id, title: 'Surgery, Radiology & Infusion Anchor', content: 'Excision = Lesion + 2×Margin (Flap bundles excision!). Repair = Sum SAME complexity + SAME site. Screening -> Polyp = -PT/-33 + Screening Z-code 1st! Oral != With Contrast. IV Inf >= 16m, Add-Hr >= 31m.' },
    { id: 'aapc-cpc-aid-04', chapterId: 'aapc-cpc-ch-04', unitId: AAPC_CPC_UNITS[3].id, title: 'Compliance & Reimbursement Math Anchor', content: 'NCCI 0=Stop, 1=Doc (-59/X). Stark=Strict Civil MD; AKS=Criminal Intent; FCA=3× Treble. RBRVS=Σ(RVU×GPCI)×CF. -50=150%, -51=100%+50%. Patient=Ded 1st + Coins% <= OOP Max. ABN (-GA) BEFORE service!' },
  ];

  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const linked = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `aapc-cpc-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      title: `Topic ${t.id}: ${t.label}`,
      unitId: AAPC_CPC_UNITS[t.unit - 1].id,
      chapterId: ch.id,
      sectionId: sec.id,
      recommendedItemIds: linked.slice(0, 6).map((it) => it.id),
      studyStep: `Review ${sec.heading}, verify the inline check, then drill ${linked.length} AAPC CPC items for Topic ${t.id}.`,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const unitIdx = idx % 4;
    const ch = chapters[unitIdx];
    const startSec = idx < 4 ? 0 : idx < 8 ? 2 : 3;
    const secSlice = ch.sections.slice(startSec, startSec + 2);
    const topicIds = secSlice.map((s) => s.topicId);
    const targetItems = items.filter((it) => (it.topicIds || []).some((tid) => topicIds.includes(tid))).slice(0, 15);
    return {
      id: `aapc-cpc-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${AAPC_CPC_UNITS[unitIdx].shortLabel} — Block ${Math.floor(idx / 4) + 1}`,
      durationMinutes: 45,
      unitId: AAPC_CPC_UNITS[unitIdx].id,
      chapterIds: [ch.id],
      sectionIds: secSlice.map((s) => s.id),
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Master ${secSlice.map((s) => s.heading).join(' & ')} and achieve >= 75% on 15 targeted CPC coding items.`,
    };
  });

  const spacedReviewPlans = AAPC_CPC_UNITS.map((u, idx) => ({
    id: `aapc-cpc-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = AAPC_CPC_UNITS.map((u, idx) => ({
    id: `aapc-cpc-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `aapc-cpc-diag-0${idx + 1}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'aapc-cpc-ladder-foundation',
      title: 'Ladder 1: ICD-10-CM Conventions, Terminology & Core Modifiers (45 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 45).map((it) => it.id),
    },
    {
      id: 'aapc-cpc-ladder-applied',
      title: 'Ladder 2: E/M MDM/Time, Excision/Repair Math & Anesthesia Billing (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'aapc-cpc-ladder-mastery',
      title: 'Ladder 3: Complex Operative Bundling, NCCI Compliance & RBRVS Mastery (60 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard').slice(0, 60).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of AAPC_CPC_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `aapc-cpc-form-${fIdx + 1}`,
      title: `AAPC CPC Timed Practice Form ${fIdx + 1} (100 Items · 240 Min)`,
      timeLimitMinutes: 240,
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

module.exports = { buildAapcCpcStudyLayers };

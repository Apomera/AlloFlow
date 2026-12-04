'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for AAPC CPC Medical Coding Foundations.

const AAPC_CPC_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: ICD-10-CM Diagnosis Coding Guidelines, Conventions & Sequencing Rules',
    summary: 'Apply ICD-10-CM structural conventions, 7th-character X placeholders, Excludes1 vs. Excludes2, "with" presumed linkage, outpatient vs. inpatient uncertain diagnosis rules, and chapter-specific guidelines.',
    sections: [
      {
        heading: 'ICD-10-CM Structure, 7th-Character Placeholders (X), Excludes1 vs. Excludes2 & "With" Convention',
        keyTerms: ['ICD-10-CM convention', 'placeholder X', 'Excludes1', 'Excludes2', 'with presumed linkage'],
        content: 'ICD-10-CM codes span 3 to 7 alphanumeric characters (starting with a letter, decimal after character 3). Always code to the highest level of specificity documented; when a code requires a 7th character (such as injury encounter A/D/S) but has fewer than 6 characters, insert the dummy placeholder "X" in empty positions (e.g., 5-character base + X + A = 7 characters). Excludes1 means "NOT CODED HERE!"—the two conditions are mutually exclusive and generally cannot be reported together (unless proven clinically unrelated). Excludes2 means "Not included here"—the patient may have BOTH conditions simultaneously, so report BOTH codes when documented. Under the ICD-10-CM "with" convention, conditions linked by "with" or "in" in the Alphabetic Index (such as diabetes with neuropathy, or hypertension with CKD) are presumed causally related unless the provider explicitly states they are unrelated.',
        examples: [
          'Placeholder X rule: a 4-character injury base code needing a 7th-character initial encounter ("A") fills positions 5 and 6 with X -> 7 total characters.',
          'Excludes1 vs. Excludes2: congenital vs. acquired forms of the same defect carry Excludes1 (pick one), whereas an unrelated secondary skin condition carries Excludes2 (code both if present).',
          '"With" linkage: provider documents Type 2 diabetes and chronic kidney disease in the same chart without calling them unrelated -> assign the diabetic CKD combination code automatically.',
        ],
        nonExamples: [
          'Reporting a 3-character category header when 5th-character laterality (right/left) and 7th-character encounter status are required.',
          'Refusing to code diabetic retinopathy with the combination code merely because the provider did not write the exact words "caused by diabetes."',
        ],
        misconception: 'Coders sometimes confuse Excludes1 and Excludes2; remember Excludes1 = "1 code only (Not Coded Here!)", whereas Excludes2 = "2 codes allowed together (Not Included Here)."',
        dataRows: [
          ['Excludes1 vs. Excludes2', 'Excludes1 = mutually exclusive (1 code); Excludes2 = code both', 'Treating Excludes2 as a ban on coding two distinct diagnoses'],
          ['Placeholder "X"', 'Fills missing characters before required 7th character', 'Sliding the 7th character into position 5 or 6'],
          ['"With" Convention', 'Presumes causal linkage in Index unless stated unrelated', 'Waiting for explicit "due to" phrasing for diabetic neuropathy'],
        ],
        retrieval: [
          'How do Excludes1 and Excludes2 notes differ when two conditions appear on the same patient encounter?',
          'When does ICD-10-CM require inserting one or more "X" placeholder characters?',
        ],
        transfer: 'Anchor Excludes1 = "1 only", Excludes2 = "2 OK", always pad with X to position 7, and apply presumed "with" linkage automatically.',
        check: {
          prompt: 'Which ICD-10-CM instructional note indicates that two distinct documented conditions may BOTH be reported together on the same claim?',
          choices: [
            'Excludes2',
            'Excludes1 mutual ban rule',
            'Use seventh placeholder X',
            'Principal inpatient rule',
          ],
          answerIndex: 0,
          rationale: 'Excludes2 means "Not included here"—the excluded condition is not part of the primary code, so when a patient has both conditions, both codes may be billed together.',
        },
      },
      {
        heading: 'Outpatient vs. Inpatient Coding Rules: Uncertain Diagnoses, First-Listed & Signs/Symptoms',
        keyTerms: ['first-listed diagnosis', 'principal diagnosis', 'uncertain diagnosis rule', 'signs and symptoms', 'code first'],
        content: 'A core CPC exam boundary separates Outpatient (physician office, clinic, ED, ASC) coding from Inpatient hospital coding. In OUTPATIENT encounters, NEVER code unconfirmed, "probable," "suspected," "rule out," or "working" diagnoses as if established—instead, code the confirmed signs, symptoms, or abnormal test findings that prompted the visit to the highest degree of certainty. By contrast, in INPATIENT hospital coding, uncertain diagnoses documented at discharge as "probable," "suspected," or "likely" ARE coded as established (except HIV and certain infectious diseases like Zika/COVID-19, which always require confirmation). Never code routine integral signs/symptoms alongside a confirmed definitive diagnosis (e.g., do not separately code cough/fever once confirmed pneumonia explains them), though unrelated symptoms not routinely associated with the disease ARE coded.',
        examples: [
          'Outpatient office note: "Rule out acute appendicitis; RLQ abdominal pain and nausea" -> code RLQ abdominal pain and nausea ONLY (never code appendicitis as confirmed outpatient!).',
          'Confirmed definitive diagnosis: provider confirms acute streptococcal pharyngitis -> code strep pharyngitis alone without separately coding routine sore throat.',
          'First-listed outpatient sequencing: sequence the condition chiefly responsible for the services provided during that outpatient encounter first, followed by coexisting chronic conditions affecting care.',
        ],
        nonExamples: [
          'Assigning a confirmed lung cancer code on an outpatient radiology claim when the note says "suspicious nodule, rule out malignancy."',
          'Adding separate routine chest-pain and dyspnea symptom codes when acute pulmonary embolism is already confirmed and explains both.',
        ],
        misconception: 'New coders sometimes apply the inpatient "probable/suspected" discharge rule to outpatient clinic or emergency-room physician claims; CPC focuses heavily on professional/outpatient coding where uncertain diagnoses are NEVER coded as confirmed.',
        dataRows: [
          ['Outpatient Uncertain Dx', 'NEVER code probable/suspected/rule-out -> code symptoms', 'Coding "rule out MI" as confirmed acute MI in clinic'],
          ['Inpatient Uncertain Dx', 'Code probable/suspected at discharge (except HIV/COVID)', 'Ignoring the outpatient-vs-inpatient setting stem clue'],
          ['Integral Symptoms', 'Omit routine symptoms once definitive diagnosis confirmed', 'Double-coding sore throat plus confirmed strep throat'],
        ],
        retrieval: [
          'Why is "suspected gallbladder stones" coded as RUQ abdominal pain in an outpatient clinic rather than cholelithiasis?',
          'Which major infectious diagnosis is NEVER coded as established unless confirmed—even on an inpatient discharge summary?',
        ],
        transfer: 'First check setting (Outpatient vs. Inpatient)! In Outpatient settings, cross out any "probable/suspected/rule out" code immediately and code the documented signs/symptoms.',
        check: {
          prompt: 'In an outpatient clinic encounter documenting "right lower quadrant pain and fever, rule out appendicitis," what must the coder report?',
          choices: [
            'Signs and symptoms',
            'Confirmed acute appendicitis code',
            'History of prior appendectomy Z-code',
            'Inpatient sepsis principal diagnosis',
          ],
          answerIndex: 0,
          rationale: 'Outpatient ICD-10-CM guidelines strictly prohibit coding uncertain ("rule out," "probable," "suspected") diagnoses as confirmed; report documented signs and symptoms instead.',
        },
      },
      {
        heading: 'Infectious Disease (Sepsis/HIV), Neoplasms & Endocrine/Diabetes Guidelines',
        keyTerms: ['sepsis sequencing', 'confirmed HIV', 'neoplasm table', 'personal history Z85', 'diabetes mellitus'],
        content: 'Chapter-specific sequencing rules drive high-yield CPC questions. For SEPSIS, sequence the systemic infection code first; if Severe Sepsis (sepsis with acute organ dysfunction) is present, sequence systemic infection -> severe sepsis code -> specific acute organ dysfunction(s) (minimum 2–3 codes). For HIV, code ONLY confirmed cases; if admitted for an HIV-related illness, sequence symptomatic HIV first followed by the related condition, whereas if treated for an unrelated injury (e.g., fractured wrist), sequence the injury first and HIV second. For NEOPLASMS, consult the Neoplasm Table (Primary, Secondary/Metastatic, Ca in Situ, Benign, Uncertain, Unspecified) AFTER verifying morphology in the Alphabetic Index; if treatment targets strictly a metastatic site, sequence secondary malignancy first; once a primary tumor is completely excised with NO ongoing directed treatment, use a Personal History of Malignancy Z-code instead of active cancer. For DIABETES, default to Type 2 when type is unspecified, and add long-term insulin/oral hypoglycemic Z-codes for Type 2 (never add insulin Z-code for Type 1, which inherently requires insulin).',
        examples: [
          'Severe sepsis with acute kidney injury: sequence Sepsis (systemic organism) -> Severe Sepsis -> Acute Kidney Failure.',
          'Chemotherapy encounter: when the encounter is SOLELY for antineoplastic chemotherapy or immunotherapy, sequence the encounter-for-chemo Z-code FIRST, followed by the active malignancy.',
          'Diabetes default: chart states "diabetes mellitus with polyneuropathy, on daily insulin" without specifying type -> default to Type 2 diabetes with polyneuropathy PLUS long-term current use of insulin.',
        ],
        nonExamples: [
          'Coding active breast cancer 6 years after curative mastectomy with completed adjuvant therapy and no recurrence (must use Personal History Z-code!).',
          'Adding the long-term insulin use Z-code onto a Type 1 diabetes claim (redundant and excluded by guideline).',
        ],
        misconception: 'Coders frequently put the primary malignancy first during every cancer encounter; when a patient presents SOLELY for chemotherapy/radiation or solely for treatment of a secondary metastatic site, the chemo Z-code or metastatic site is sequenced FIRST.',
        dataRows: [
          ['Severe Sepsis Order', 'Systemic infection -> Severe Sepsis -> Acute organ failure', 'Listing acute kidney failure ahead of underlying sepsis'],
          ['Neoplasm Active vs. History', 'Active if present/under treatment; History Z-code if cured', 'Coding active cancer years after complete curative excision'],
          ['Diabetes Type & Insulin', 'Unspecified defaults Type 2; add insulin Z-code for Type 2 only', 'Adding long-term insulin Z-code to Type 1 diabetes'],
        ],
        retrieval: [
          'What is the exact 3-code sequencing order for severe sepsis complicated by acute respiratory failure?',
          'When is a long-term insulin use Z-code assigned versus omitted on a diabetes claim?',
        ],
        transfer: 'Check cancer status (active treatment vs. cured history), check HIV encounter reason (HIV-related vs. unrelated), and remember unspecified diabetes = Type 2.',
        check: {
          prompt: 'When a patient presents solely for an outpatient cytotoxic infusion to treat active colon malignancy, which diagnosis is sequenced FIRST?',
          choices: [
            'Antineoplastic Z-code',
            'Active primary colon cancer first',
            'Secondary nausea symptom code',
            'Personal history of cured neoplasm',
          ],
          answerIndex: 0,
          rationale: 'ICD-10-CM guidelines require sequencing the encounter-for-antineoplastic-chemotherapy Z-code first when the visit is solely for chemotherapy, followed by the active malignancy.',
        },
      },
      {
        heading: 'Circulatory (Hypertension/CKD/HF, Acute MI), Respiratory & Obstetrics Guidelines',
        keyTerms: ['hypertensive CKD', 'acute myocardial infarction', '4-week MI window', 'trimester specificity', 'chapter 15 priority'],
        content: 'In Circulatory coding, ICD-10-CM presumes a causal relationship ("with" convention) between Hypertension and Chronic Kidney Disease (CKD) and/or Heart Failure (HF), requiring combination hypertensive heart/CKD codes PLUS additional codes for specific CKD stage (1–5/ESRD) and specific type of heart failure. An Acute Myocardial Infarction (AMI) remains coded as acute for 4 weeks (28 days) from onset (subsequent MI code if a new MI strikes within those 4 weeks; old/healed MI after 4 weeks without ongoing acute care). In Respiratory coding, distinguish acute exacerbation of COPD/asthma and code tobacco dependence/exposure when documented. In Obstetrics (Chapter 15), pregnancy codes ALWAYS take sequencing priority on the maternal record (unless the provider explicitly states the treated condition is completely incidental and does not affect pregnancy), use final-character trimester digits (1st: <14 wks, 2nd: 14–27w6d, 3rd: >=28 wks), and pair with weeks-of-gestation Z-codes.',
        examples: [
          'Hypertension + Stage 4 CKD: assign the Hypertensive CKD combination code FIRST, followed by Stage 4 CKD.',
          'Acute MI timeframe: a patient suffers an STEMI on Day 1 and returns Day 18 for continuing AMI care -> still coded as acute MI (within 28-day window).',
          'Pregnancy gestational diabetes at 26 weeks: sequence Chapter 15 gestational diabetes (2nd trimester) + weeks-of-gestation Z-code (26 weeks).',
        ],
        nonExamples: [
          'Coding separate Essential Hypertension plus separate CKD without using the presumed-linkage Hypertensive CKD combination code.',
          'Using a regular adult non-obstetric pneumonia code alone as first-listed on a pregnant patient treated for pneumonia complicating pregnancy.',
        ],
        misconception: 'Coders sometimes assume a myocardial infarction stops being coded as "acute" as soon as the patient leaves the hospital; ICD-10-CM keeps AMI coded as acute for a full 4 weeks (28 days) from initial onset.',
        dataRows: [
          ['Hypertension + CKD/HF', 'Presumed causal -> Hypertensive combo + CKD stage / HF type', 'Coding plain essential HTN separately from Stage 3 CKD'],
          ['Acute MI 4-Week Rule', 'Acute for 28 days; Subsequent MI if 2nd MI <=28d; Old >28d', 'Switching to "old MI" on Day 10 post-discharge'],
          ['Obstetrics Trimesters', 'Ch. 15 priority + 1st (<14w), 2nd (14-27w), 3rd (>=28w) + wks', 'Omitting weeks-of-gestation Z-code on maternal claims'],
        ],
        retrieval: [
          'For how many days from onset is an acute myocardial infarction still coded as acute in ICD-10-CM?',
          'Define the exact gestational week cutoffs for Trimesters 1, 2, and 3.',
        ],
        transfer: 'Link HTN + CKD/HF automatically, enforce the 28-day AMI rule, and always give Chapter 15 obstetric codes top priority on pregnant patients.',
        check: {
          prompt: 'Under ICD-10-CM circulatory guidelines, for how many weeks from initial onset is an acute myocardial infarction still coded as an acute MI?',
          choices: [
            '4 weeks',
            '1 week during ICU stay only',
            '12 weeks post-rehabilitation',
            '52 weeks full calendar year',
          ],
          answerIndex: 0,
          rationale: 'ICD-10-CM defines the acute myocardial infarction timeframe as 4 weeks (28 days) from onset; subsequent new MIs within that window use subsequent-MI codes.',
        },
      },
      {
        heading: 'Injury/Poisoning (7th Char A/D/S), Burns (Rule of Nines), External Causes & Z-Codes',
        keyTerms: ['7th character A/D/S', 'adverse effect vs poisoning', 'Rule of Nines', 'TBSA burn', 'sequela coding'],
        content: 'Injury codes require exact 7th characters: "A" (Initial encounter = receiving ACTIVE treatment like ED reduction, surgery, or initial evaluation—NOT strictly the first visit!), "D" (Subsequent encounter = routine healing/recovery care like cast check or suture removal), and "S" (Sequela = late complication directly caused by an earlier injury, sequenced as Specific Residual Condition FIRST -> Original Injury with 7th char S SECOND). For drugs, distinguish Adverse Effect (drug taken PROPERLY as prescribed -> code clinical manifestation FIRST, then adverse-effect drug code) from Poisoning (overdose, wrong drug, or mixed with alcohol -> code poisoning FIRST, then clinical manifestations). For Burns, sequence the highest-degree burn first and calculate Total Body Surface Area (TBSA) using the Adult Rule of Nines (Head 9%, Each Arm 9%, Anterior Trunk 18%, Posterior Trunk 18%, Each Leg 18%, Perineum 1% = 100%).',
        examples: [
          '7th character "A" vs "D": patient returns 5 days after an ER ankle fracture for orthopedic surgical fixation -> still "A" (active definitive treatment), whereas cast removal 6 weeks later is "D."',
          'Adverse effect vs. poisoning: rash from prescribed amoxicillin taken correctly -> Rash FIRST + Amoxicillin Adverse Effect; accidental double-dose overdose causing somnolence -> Poisoning FIRST + Somnolence.',
          'Adult Rule of Nines: burns covering the entire right arm (9%) and anterior chest/abdomen (18%) total 9 + 18 = 27% TBSA.',
        ],
        nonExamples: [
          'Assigning 7th character "D" simply because it is the patient\'s second clinic visit even though they are undergoing initial surgical repair.',
          'Sequencing the original burn scar injury ("S") ahead of the current contracture residual condition.',
        ],
        misconception: 'Many coders wrongly assume 7th character "A" means "only the very first appointment"; "A" stays active throughout ALL active treatment visits (including transfers and surgical repair), switching to "D" only during routine healing follow-up.',
        dataRows: [
          ['7th Char A / D / S', 'A = active treatment; D = routine healing; S = sequela (2nd)', 'Using "D" for delayed surgical fixation of a fresh fracture'],
          ['Adverse Effect vs Poisoning', 'Adverse (correct use): Manifestation 1st; Poisoning: Drug 1st', 'Putting the drug code first for a properly taken medication rash'],
          ['Adult Rule of Nines', 'Head 9, Arm 9 ea, Trunk 18 ant/18 post, Leg 18 ea, Perineum 1', 'Counting a single adult arm as 18% instead of 9%'],
        ],
        retrieval: [
          'Contrast the exact sequencing order for an Adverse Effect versus a Poisoning.',
          'Using the Adult Rule of Nines, what total TBSA percentage is burned if both entire legs are burned?',
        ],
        transfer: 'Test A/D/S by care phase (Active = A, Healing = D, Late Effect = Residual + S), Adverse Effect = Manifestation first, Poisoning = Poisoning first.',
        check: {
          prompt: 'When coding a medication adverse effect from a drug taken correctly as prescribed, which diagnosis is sequenced FIRST?',
          choices: [
            'Clinical manifestation',
            'Poisoning drug code with intent',
            'External cause activity Z-code',
            'Subsequent encounter healing code',
          ],
          answerIndex: 0,
          rationale: 'For an adverse effect of a properly prescribed and administered drug, ICD-10-CM requires coding the clinical manifestation (e.g., rash, dizziness) first, followed by the adverse-effect drug code.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: CPT E/M (2023/2024 MDM & Time), Anesthesia & High-Yield Modifiers',
    summary: 'Master New vs. Established 3-year rules, 2023/2024 E/M 2-of-3 MDM and Total Time selection, critical care thresholds, anesthesia unit math, and surgical/E/M modifiers.',
    sections: [
      {
        heading: 'CPT E/M Foundations: New vs. Established (3-Year Rule), Place of Service & Split/Shared',
        keyTerms: ['new patient 3-year rule', 'established patient', 'same specialty and subspecialty', 'Place of Service', 'split/shared visit'],
        content: 'In CPT E/M coding, a NEW patient is one who has NOT received any face-to-face professional services from the physician/qualified healthcare professional (QHP)—OR another physician/QHP of the EXACT SAME specialty and subspecialty in the same group practice—within the past 3 years (36 months). If a patient saw an orthopedic hand specialist in the group 2 years ago and returns to a general orthopedist (different subspecialty) in the same group, they qualify as NEW; if they saw an internist in the group 30 months ago and see another internist in the same group today, they are ESTABLISHED (note: interpretation of an X-ray or lab without face-to-face service does NOT establish a patient!). Place of Service (POS) codes match claim location (11 = Office, 21 = Inpatient Hospital, 22 = On-Campus Outpatient Hospital, 23 = Emergency Department, 02/10 = Telehealth). Under CMS 2024 rules, Split/Shared facility E/M visits shared by a physician and NPP are billed by whoever performed the "substantive portion" (more than half of total time OR substantive MDM).',
        examples: [
          '3-year boundary: last face-to-face visit with same-group cardiologist was 38 months ago (>36 months) -> NEW patient; 30 months ago (<36 months) -> ESTABLISHED patient.',
          'Non-face-to-face exception: a radiologist read the patient\'s chest X-ray 1 year ago; seeing an internist in the multispecialty clinic today -> still NEW patient.',
          'On-call coverage: if Dr. B covers on-call for Dr. A\'s established patient, the visit is billed as ESTABLISHED.',
        ],
        nonExamples: [
          'Billing a New Patient office code for a patient returning 18 months later to a partner in the same family-medicine group.',
          'Counting a non-face-to-face pathology slide review from last year as establishing a clinic patient.',
        ],
        misconception: 'Coders sometimes forget the "exact same specialty AND subspecialty" rule; seeing a dermatologist in a large multispecialty clinic does NOT make the patient "established" for an ophthalmologist in the same clinic.',
        dataRows: [
          ['New vs. Established', 'No face-to-face same specialty/subspecialty in group <= 3 yrs', 'Treating a 38-month gap as established (<36 mo only)'],
          ['Common POS Codes', '11 Office · 21 Inpatient · 22 Outpt Hosp · 23 ED · 10 Home Tele', 'Using POS 11 for a hospital inpatient bedside visit'],
          ['Split/Shared (2024)', 'Facility E/M billed by provider doing >50% time or MDM', 'Billing split/shared in a private office (incident-to applies)'],
        ],
        retrieval: [
          'Does reading a patient\'s EKG remotely 6 months ago make the patient "established" for their first clinic visit?',
          'What is the exact Place of Service code for a private physician office versus a hospital Emergency Department?',
        ],
        transfer: 'Verify 3-part New Patient test: (1) <= 36 months? (2) Face-to-face professional service? (3) Exact same specialty/subspecialty in same group?',
        check: {
          prompt: 'Within what exact lookback window does a prior face-to-face visit with the same specialty and group classify a patient as Established?',
          choices: [
            '3 years',
            '1 year calendar lookback',
            '5 years full medical chart',
            '6 months seasonal window',
          ],
          answerIndex: 0,
          rationale: 'Under CPT E/M guidelines, a patient is Established if they received face-to-face professional services from the same provider or exact same specialty/subspecialty in the same group within the past 3 years (36 months).',
        },
      },
      {
        heading: '2023/2024 E/M Selection: Medical Decision Making (2-of-3 Table) & Total Time',
        keyTerms: ['Medical Decision Making', '2-of-3 elements', 'total encounter time', 'prescription drug management', 'independent historian'],
        content: 'Since the 2021 (office) and 2023/2024 (hospital/ED/consult) CPT E/M overhaul, history and physical examination are performed strictly as "medically appropriate" and NO LONGER determine code level! Instead, E/M level is chosen by EITHER Medical Decision Making (MDM) OR Total Time on the date of the encounter (whichever supports the higher accurate code—note: Emergency Department E/M uses MDM ONLY, never time!). MDM evaluates THREE elements: (1) Number & Complexity of Problems Addressed, (2) Amount & Complexity of Data Reviewed/Analyzed, and (3) Risk of Complications/Morbidity/Mortality. To qualify for a given MDM level (Straightforward, Low, Moderate, High), AT LEAST TWO OF THE THREE elements must meet or exceed that level. Total Time sums ALL physician/QHP work on the encounter date (pre-chart review, exam, counseling, ordering, documenting, coordinating care—excluding separately billed procedure time).',
        examples: [
          '2-of-3 MDM rule: Problems = High, Data = Low, Risk = Moderate -> two elements meet/exceed Moderate (High + Moderate), so overall MDM = MODERATE!',
          'Common Moderate Risk trigger: prescription drug management (starting, adjusting, or continuing prescription therapy for an addressed problem) supports Moderate Risk.',
          '2024 Office Time thresholds (minimums): New Level 2–5 = 15 / 30 / 45 / 60 min; Established Level 2–5 = 10 / 20 / 30 / 40 min (e.g., 34 min established = Level 4!).',
        ],
        nonExamples: [
          'Selecting Emergency Department E/M level based on total minutes spent in the ER (CPT prohibits time-based selection for ED E/M codes!).',
          'Counting clinical staff/medical assistant rooming time toward the physician\'s Total Time on the date of encounter.',
        ],
        misconception: 'Coders trained on pre-2021 guidelines still count bullet points in Review of Systems (ROS) and Exam organ systems; under current 2023/2024 CPT rules, history and exam bullets do NOT select E/M levels—only 2-of-3 MDM or physician/QHP Total Time count.',
        dataRows: [
          ['2-of-3 MDM Matrix', 'Need >=2 of (Problems, Data, Risk) at/above target level', 'Requiring all 3 elements or using the highest 1 alone'],
          ['2024 Office Time Mins', 'New: 15/30/45/60m · Est: 10/20/30/40m (provider date time)', 'Including MA vitals time or separately billed procedure time'],
          ['ED E/M Exception', 'MDM ONLY (never time-based; no New vs. Established split)', 'Selecting an Emergency Department E/M code by minutes'],
        ],
        retrieval: [
          'If an encounter scores High Problems, Straightforward Data, and Moderate Risk, what is the final MDM level?',
          'Which E/M category strictly forbids time-based level selection and has no New vs. Established distinction?',
        ],
        transfer: 'Sort the 3 MDM ratings and pick the MIDDLE (2nd-highest) rating—that is mathematically identical to "meets or exceeds in 2 of 3 elements"!',
        check: {
          prompt: 'If a clinic visit achieves High complexity for Problems, Low for Data, and Rx drug management for Risk, what overall Medical Decision Making level is supported?',
          choices: [
            'Moderate',
            'High complexity overall level',
            'Low complexity baseline level',
            'Straightforward minimal level',
          ],
          answerIndex: 0,
          rationale: 'Under the 2-of-3 MDM rule, at least two elements must meet or exceed the selected level; High Problems and Moderate Risk (Rx drug management) support Moderate MDM.',
        },
      },
      {
        heading: 'Hospital Inpatient/Observation, ED, Critical Care (30-Min Rule) & Preventive Visits',
        keyTerms: ['critical care 30 minutes', 'bundled critical care services', 'inpatient observation merge', 'preventive medicine', 'prolonged services'],
        content: 'Since 2023, CPT merged Hospital Inpatient and Observation E/M into one unified family (Initial, Subsequent, Discharge, and Same-Day Admit/Discharge). CRITICAL CARE is strictly time-based for an acutely unstable patient with high probability of life-threatening organ failure requiring direct physician/QHP constant attention: the FIRST hour code requires at least 30 minutes (30–74 min); less than 30 minutes is coded as standard E/M, NOT critical care! Each additional 30-minute critical-care add-on applies beyond 74 minutes (CPT requires >15 min past 74 -> >= 90–104 min per payer; CMS requires full 30 min past 74 -> >= 104 min). Critical care BUNDLES routine chest X-rays, pulse oximetry, ABG interpretation, vascular access, and temporary pacing—do NOT bill bundled services separately! Preventive medicine visits are selected by patient AGE and New vs. Established status; if a significant separate problem is also evaluated at a well visit, add an office E/M code with modifier -25.',
        examples: [
          'Critical care threshold: 25 minutes of critical care -> CANNOT bill critical care (bill appropriate ED/hospital E/M instead); 45 minutes -> bill first-hour critical care code.',
          'Bundled critical care trap: during 60 minutes of critical care, the physician interprets a chest X-ray and gastric intubation -> both are bundled into critical care (subtract non-bundled procedure time like central line/CPR from critical care minutes!).',
          'Preventive + problem visit: adult presents for annual physical AND newly worsening asthma requiring nebulizer and steroid script -> Preventive code + problem E/M with modifier -25.',
        ],
        nonExamples: [
          'Billing critical care merely because the patient is sitting in an ICU bed while clinically stable for routine post-op monitoring.',
          'Including the 15 minutes spent performing separately billed CPR inside the physician\'s critical care minute total.',
        ],
        misconception: 'Coders often assume any visit inside an ICU automatically qualifies as Critical Care; ICU location alone does NOT justify critical care—the patient must have an acute life-threatening organ-system failure requiring >= 30 minutes of high-complexity physician attention.',
        dataRows: [
          ['Critical Care Threshold', '>= 30 min (30–74 min = 1st code); <30 min = regular E/M', 'Billing critical care for 20 minutes or stable ICU rounding'],
          ['Critical Care Bundling', 'Bundles CXR interp, pulse ox, ABGs, IV; exclude CPR/intub time', 'Double-counting separately billed procedure minutes as CC time'],
          ['Preventive + Sick Visit', 'Age-based Preventive + separate problem E/M with mod -25', 'Bundling a major new illness workup into free physical'],
        ],
        retrieval: [
          'What minimum number of direct physician/QHP minutes is required before reporting the first Critical Care code?',
          'Why must time spent performing separately billable procedures (like intubation or CPR) be subtracted from Critical Care time?',
        ],
        transfer: 'Verify Critical Care 3-check: (1) Acutely unstable life-threatening failure? (2) >= 30 minutes? (3) Excluded separately billable procedure time & omitted bundled CXR/ABG?',
        check: {
          prompt: 'What is the minimum direct physician time required to report the initial Critical Care service code for an acutely unstable patient?',
          choices: [
            '30 minutes',
            '15 minutes quick stabilization',
            '60 minutes full uninterrupted hour',
            '90 minutes extended ICU stay',
          ],
          answerIndex: 0,
          rationale: 'CPT critical care guidelines require at least 30 minutes (30–74 minutes) for the initial critical care code; durations under 30 minutes must be reported with an appropriate regular E/M code.',
        },
      },
      {
        heading: 'Anesthesia Coding: Base + Time Units, Physical Status (P1–P6) & Qualifying Circumstances',
        keyTerms: ['anesthesia base units', '15-minute time unit', 'physical status modifier', 'qualifying circumstances', 'medical direction'],
        content: 'Anesthesia reimbursement uses a clean additive formula: Total Anesthesia Units = Base Units (by anatomical surgical code; if multiple surgeries occur in one session, use ONLY the SINGLE HIGHEST base-unit code, NEVER add base units together!) + Time Units (continuous minutes from anesthesia start to handoff in PACU, typically 1 unit per 15 minutes) + Modifying Units (Physical Status & Qualifying Circumstances where payer allows), multiplied by the Anesthesia Conversion Factor ($/unit). ASA Physical Status modifiers: P1 (healthy, 0 units), P2 (mild systemic disease, 0 units), P3 (severe systemic disease, +1 unit), P4 (constant threat to life, +2 units), P5 (moribund not expected to survive without surgery, +3 units), P6 (brain-dead organ donor, 0 units). Qualifying Circumstances add-on codes capture extreme age (<1 yr or >70 yrs = +1 unit), emergency conditions (+2 units), controlled hypotension (+5 units), and total-body hypothermia (+5 units).',
        examples: [
          'Anesthesia unit math: Base 7 + 90 minutes (90/15 = 6 time units) + P3 (+1 unit) = 14 total units × $25 CF = $350.',
          'Multiple procedures under one anesthetic: surgeon performs a 4-base-unit hernia repair AND an 8-base-unit bowel resection -> bill ONLY the 8-base-unit anesthesia code plus TOTAL combined anesthesia time!',
          'Start-to-stop clock: anesthesia starts at 09:15 AM (prep in OR) and ends at 10:45 AM (PACU handoff) = 90 minutes = 6 time units.',
        ],
        nonExamples: [
          'Adding the base units of two surgical procedures together during one continuous anesthesia encounter.',
          'Adding +1 unit for ASA Physical Status P1 or P2 (P1, P2, and P6 carry 0 modifying units!).',
        ],
        misconception: 'Coders sometimes add anesthesia base units when two surgeries occur in one operation; always report ONE anesthesia code (the highest base-unit procedure) paired with the TOTAL combined anesthesia time from start to PACU handoff.',
        dataRows: [
          ['Anesthesia Payment', '(Highest Base + Time Units + Mod Units) × Conversion Factor', 'Summing base units of multiple surgeries in one session'],
          ['Physical Status Units', 'P1=0, P2=0, P3=+1, P4=+2, P5=+3, P6=0 (Medicare pays 0)', 'Adding extra units for healthy P1 or mild P2 patients'],
          ['Qualifying Circumstances', 'Age <1/>70 (+1), Emergency (+2), Hypotension/Hypothermia (+5)', 'Forgetting Qualifying Circumstances are add-on codes'],
        ],
        retrieval: [
          'Compute total anesthesia payment for Base 6, 75 minutes (15-min units), P4 (+2), Emergency (+2), at $24/unit.',
          'Which single anesthesia code is selected when a patient undergoes three surgeries during one operative session?',
        ],
        transfer: 'Plug cleanly into (Highest Base + Minutes/15 + P/QC Units) × CF, and remember P1/P2/P6 = 0 units.',
        check: {
          prompt: 'How many additional modifying units are assigned under standard ASA Relative Value Guides for Physical Status modifier P4 (severe systemic disease that is a constant threat to life)?',
          choices: [
            '2 units',
            '0 units baseline standard',
            '4 units critical emergency',
            '5 units hypothermia scale',
          ],
          answerIndex: 0,
          rationale: 'ASA Relative Value Guides assign 0 units to P1/P2/P6, +1 unit to P3, +2 units to P4, and +3 units to P5 (note: Medicare itself does not pay extra for P-modifiers).',
        },
      },
      {
        heading: 'High-Yield CPT Modifiers (-24, -25, -26, -50, -51, -52, -53, -57, -58, -59/X, -78, -79, -TC)',
        keyTerms: ['modifier -25', 'modifier -57', 'modifier -50 bilateral', 'modifier -59 and X-modifiers', 'global period modifiers'],
        content: 'Modifiers communicate vital payment and clinical context without changing the base CPT definition. E/M Modifiers: -25 (Significant, separately identifiable E/M on same day as a minor 0/10-day procedure), -57 (E/M resulting in initial decision for MAJOR 90-day surgery), -24 (Unrelated E/M during a postoperative global period). Surgical/Global Modifiers: -50 (Bilateral procedure -> typically paid at 150%), -51 (Multiple procedures same session -> 2nd/3rd paid at 50%; NEVER use on add-on codes!), -52 (Reduced services), -53 (Discontinued procedure due to patient risk after anesthesia/start), -58 (Staged/planned/more extensive return to OR during global), -78 (Unplanned return to OR for complication during global), -79 (Unrelated procedure during global -> resets new global clock!), -59 and CMS X-modifiers (-XE separate encounter, -XS separate structure, -XP separate practitioner, -XU unusual non-overlapping) unbundle distinct NCCI pairs. Component Modifiers: -26 (Professional physician interpretation) and -TC (Technical facility equipment/staff).',
        examples: [
          '-25 vs. -57 distinction: E/M leading to same-day mole removal (minor 10-day) = -25; E/M leading to next-day total hip replacement (major 90-day) = -57!',
          '-58 vs. -78 vs. -79 during global: planned staged skin graft = -58; unplanned OR return for post-op bleeding = -78; completely unrelated wrist fracture repair during knee global = -79.',
          'Never -51 on add-on codes: CPT "+" add-on codes are already valued as secondary work and are strictly exempt from modifier -51.',
        ],
        nonExamples: [
          'Appending modifier -57 to an E/M visit before a minor 0-day skin tag removal (requires -25, not -57!).',
          'Using modifier -59 routinely on every claim line just to bypass NCCI edits when no separate site or session exists.',
        ],
        misconception: 'Coders frequently mix up -58, -78, and -79 during a 90-day global period; anchor them with three letters: -58 = Planned/Staged/More extensive, -78 = Unplanned Complication return to OR, -79 = Completely Unrelated (starts fresh global).',
        dataRows: [
          ['E/M Modifiers', '-25 (minor proc same day) · -57 (major 90d decision) · -24 (unrel)', 'Swapping -25 and -57 based on major vs. minor global days'],
          ['Post-Op Global OR Mods', '-58 (staged/planned) · -78 (complication OR) · -79 (unrelated)', 'Using -78 for a planned staged second-eye cataract surgery'],
          ['Unbundling & Payment', '-50 (150%) · -51 (50%, no add-ons) · -59/XE/XS/XP/XU · -26/-TC', 'Putting modifier -51 on a CPT "+" add-on code'],
        ],
        retrieval: [
          'Compare when to append modifier -25 versus modifier -57 to an Evaluation and Management code.',
          'Match the four CMS X-modifiers (-XE, -XS, -XP, -XU) to their exact clinical meanings.',
        ],
        transfer: 'Sort modifiers by family first: E/M (-24/-25/-57), Global OR (-58/-78/-79), Payment/Count (-50/-51/-52/-53), Unbundle (-59/X), Split (-26/-TC).',
        check: {
          prompt: 'Which CPT modifier is appended to an E/M visit when the surgeon makes the initial decision to perform a MAJOR (90-day global) surgery that same day or the next day?',
          choices: [
            'Modifier -57',
            'Modifier -25 for minor global',
            'Modifier -24 post-op unrelated',
            'Modifier -78 complication OR',
          ],
          answerIndex: 0,
          rationale: 'Modifier -57 identifies an E/M service that results in the initial decision for major surgery (90-day global period), preventing it from bundling into the surgical global package.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: CPT Surgical Sections, Radiology, Pathology & Medicine Foundations',
    summary: 'Compute integumentary excision diameters and repair summations, apply global surgical rules, distinguish diagnostic vs. surgical endoscopy, and master Radiology, Pathology, and Medicine coding.',
    sections: [
      {
        heading: 'Integumentary System: Lesion Excision Math, Wound Repair Summation, Grafts & Mohs',
        keyTerms: ['excised diameter', 'wound repair summation', 'simple/intermediate/complex', 'adjacent tissue transfer', 'Mohs micrographic surgery'],
        content: 'Integumentary CPT rules rely on precise measurements BEFORE fixation (specimen shrinkage in formalin understates true size!). For LESION EXCISION (benign vs. malignant—always wait for the pathology report!), code by total EXCISED DIAMETER = Greatest Lesion Diameter + (2 × Narrowest Clinical Margin). Example: a 1.2 cm melanoma with 0.3 cm narrowest margins equals 1.2 + 2(0.3) = 1.8 cm! Each excised lesion is coded separately (do NOT add two separate lesions together!). For WOUND REPAIRS (Simple = epidermis/dermis 1-layer; Intermediate = layered closure or heavily contaminated single-layer; Complex = extensive undermining/retention sutures/stents), SUM the lengths of multiple repairs ONLY when they fall within the SAME complexity class AND SAME anatomical site group! Note: simple closure is bundled into excision, whereas intermediate/complex closure of a defect > 0.5 cm is billed separately; Adjacent Tissue Transfer (flap) BUNDLES the lesion excision (never bill excision separately with a flap!). Mohs micrographic surgery requires the SAME physician acting as both surgeon AND pathologist, coded by anatomic site, stage, and tissue blocks.',
        examples: [
          'Excised diameter math: 2.0 cm basal cell carcinoma on forearm excised with 0.5 cm margins -> 2.0 + 2(0.5) = 3.0 cm malignant trunk/arm/leg excision.',
          'Repair summation: two intermediate repairs on the arm (2.4 cm) and leg (3.1 cm) share the same anatomic group and complexity -> SUM to 5.5 cm single intermediate repair code!',
          'Flap bundling trap: surgeon excises a 1.5 cm cheek lesion and closes via Z-plasty adjacent tissue transfer (12 sq cm) -> bill ONLY the adjacent tissue transfer (excision is bundled!).',
        ],
        nonExamples: [
          'Summing a 2.0 cm SIMPLE scalp repair with a 3.0 cm INTERMEDIATE scalp repair into a 5.0 cm code (different complexities are NEVER summed!).',
          'Using the pathology report\'s shrunken formalin measurement instead of the surgeon\'s operative pre-excision measurement.',
        ],
        misconception: 'Coders routinely make two costly integumentary mistakes: forgetting to double the margin (lesion + 2×margin, not 1×margin) and billing lesion excision separately alongside an Adjacent Tissue Transfer flap (excision is bundled into the flap!).',
        dataRows: [
          ['Lesion Excision Math', 'Total Diameter = Lesion + (2 × Narrowest Margin); wait for path', 'Adding margin only once or summing two separate excisions'],
          ['Wound Repair Summation', 'SUM lengths ONLY for SAME complexity + SAME anatomic group', 'Summing simple + intermediate or face + trunk lengths'],
          ['Flaps & Mohs Surgery', 'Flap BUNDLES excision; Mohs = same MD as surgeon + path', 'Billing lesion excision separately with Z-plasty flap'],
        ],
        retrieval: [
          'Calculate the total excised diameter for a 1.5 cm skin lesion removed with 0.5 cm narrowest margins.',
          'When are multiple laceration repairs summed into one code versus coded separately?',
        ],
        transfer: 'Memorize 3 Integumentary laws: Excision = Lesion + 2×Margin (never sum lesions); Repair = Sum SAME complexity + SAME site; Flap = Bundles excision.',
        check: {
          prompt: 'A surgeon excises a 1.2 cm malignant trunk lesion with a 0.3 cm narrowest clinical margin. What total excised diameter determines the CPT code?',
          choices: [
            '1.8 cm',
            '1.5 cm single-margin sum',
            '1.2 cm lesion width alone',
            '2.4 cm doubled lesion width',
          ],
          answerIndex: 0,
          rationale: 'CPT excised diameter equals greatest clinical lesion diameter plus twice the narrowest margin: 1.2 + (2 × 0.3) = 1.8 cm.',
        },
      },
      {
        heading: 'Musculoskeletal System: Fracture Care, Arthroscopy, Casts & Global Surgical Package',
        keyTerms: ['closed vs open fracture treatment', 'with vs without manipulation', 'diagnostic vs surgical arthroscopy', 'global surgical package', '0/10/90-day global'],
        content: 'In Musculoskeletal coding, distinguish FRACTURE TYPE (open vs. closed bone injury) from TREATMENT APPROACH: Closed Treatment (fracture site NOT surgically opened—may be "with manipulation" [manual reduction] or "without manipulation" [stabilization only]), Percutaneous Skeletal Fixation (pins/wires placed across skin), and Open Treatment (fracture site surgically opened to expose and internally fixate bone). Restorative fracture care INCLUDES the first cast or splint application—NEVER bill initial casting separately with definitive fracture care (replacement casts during follow-up ARE billable with modifier -58!). In Arthroscopy, a diagnostic arthroscopy is ALWAYS bundled into a surgical arthroscopy on the same joint compartment. Under the Medicare Global Surgical Package: Major surgeries carry a 90-day global period (1 day pre-op + day of surgery + 90 days post-op = 92 days total), Minor surgeries carry 0 or 10 days, bundling pre-op visit, intraoperative care, and uncomplicated post-op visits.',
        examples: [
          'Initial cast bundling: orthopedic surgeon performs closed reduction (with manipulation) of a radial fracture and applies a short-arm fiberglass cast -> bill ONLY fracture care (initial cast is bundled!).',
          'Diagnostic-to-surgical arthroscopy: diagnostic knee arthroscopy reveals a medial meniscus tear, converted to arthroscopic partial meniscectomy -> bill ONLY surgical meniscectomy.',
          'Major global window: 1 day pre-op + 1 surgery day + 90 days post-op = 92 total global days.',
        ],
        nonExamples: [
          'Coding "Open fracture treatment" simply because the bone pierced the skin even though the doctor treated it with closed casting only (treatment approach controls CPT!).',
          'Billing diagnostic shoulder arthroscopy separately alongside arthroscopic rotator cuff repair of the same shoulder.',
        ],
        misconception: 'Coders frequently confuse an "open fracture" (an ICD-10-CM diagnosis where bone breaks skin) with "open treatment" (a CPT surgical incision to expose bone); an open fracture can receive closed care and a closed fracture frequently receives open internal fixation (ORIF)!',
        dataRows: [
          ['Fracture Treatment', 'CPT depends on treatment (Closed/Percutaneous/Open), not skin', 'Picking Open CPT strictly because ICD-10 says open fracture'],
          ['Casts & Arthroscopy', '1st cast bundled in fracture care; diagnostic bundled in surgical', 'Unbundling initial splint or diagnostic scope with repair'],
          ['Global Surgical Package', 'Major = 90d (92 total); Minor = 0/10d; bundles routine post-op', 'Billing routine suture removal separately inside 10d global'],
        ],
        retrieval: [
          'Why is an initial cast application NOT billed separately when definitive closed fracture care is reported?',
          'How many total calendar days are encompassed by a Medicare 90-day major global surgical package?',
        ],
        transfer: 'Separate ICD-10 fracture open/closed from CPT treatment open/closed, bundle first casts and diagnostic scopes, and check 0/10/90 global rules.',
        check: {
          prompt: 'When an orthopedic surgeon begins a diagnostic knee arthroscopy and immediately removes a torn medial meniscus through the same portals, what is reported?',
          choices: [
            'Surgical repair only',
            'Both diagnostic and surgical codes',
            'Diagnostic scope with modifier -59',
            'Initial cast application code only',
          ],
          answerIndex: 0,
          rationale: 'CPT surgical endoscopy/arthroscopy guidelines always include diagnostic evaluation inside the surgical scope; report only the surgical meniscectomy.',
        },
      },
      {
        heading: 'Cardiovascular & Respiratory: Bronchoscopy, Pacemakers, Vascular Catheterization & CABG',
        keyTerms: ['pacemaker vs ICD', 'vascular families', 'selective catheterization', 'CABG arterial vs venous', 'endoscopy bundling'],
        content: 'In Respiratory coding, follow universal CPT endoscopy rules: diagnostic bronchoscopy/laryngoscopy is bundled into surgical bronchoscopy, and biopsy/lesion removal uses the farthest/most extensive site within the same session (watch for add-on codes for additional lobes/transbronchial biopsies!). In Cardiovascular coding, distinguish Pacemakers (treat bradycardia via pulse generator + single/dual/biventricular leads) from Implantable Cardioverter-Defibrillators (ICDs, treat lethal ventricular arrhythmias); code generator-only replacement vs. full system insertion carefully. For Vascular Catheterization (selective vs. non-selective), code the HIGHEST-ORDER branch (1st, 2nd, or 3rd order) catheterized within each distinct vascular family originating from the aorta (lower-order branches along the same path are bundled!). For Coronary Artery Bypass Grafting (CABG), choose codes by graft source: Venous-only vs. Combined Arterial-Venous (add-on code for arterial grafts; vein harvest from saphenous leg vein is bundled, whereas upper-extremity artery harvest is coded separately!).',
        examples: [
          'Selective vascular order: catheter advances from femoral access into aorta (non-selective) -> brachiocephalic (1st order) -> right subclavian (2nd order) -> right vertebral (3rd order) -> code ONLY 3rd-order selective for that vascular family!',
          'CABG graft bundling: 1 internal mammary arterial graft + 2 saphenous vein grafts -> use the combined arterial-venous CABG series (saphenous vein harvest is bundled!).',
          'Pacemaker upgrade/replacement: replacing an expired dual-chamber generator battery while leaving existing leads untouched uses generator-replacement code, NOT new-system insertion.',
        ],
        nonExamples: [
          'Billing 1st-order, 2nd-order, AND 3rd-order catheterization codes along the exact same arterial path.',
          'Billing saphenous leg vein harvesting separately on top of a standard venous CABG procedure.',
        ],
        misconception: 'Coders sometimes bill every vascular order passed through along one arterial tree; within a single vascular family, ONLY the highest-order selective branch reached is coded (plus separate additional-branch add-on codes if branching off a 2nd/3rd-order vessel).',
        dataRows: [
          ['Vascular Catheterization', 'Code highest branch order (1st/2nd/3rd) per vascular family', 'Billing 1st + 2nd + 3rd order along the same single path'],
          ['CABG Coding', 'Venous-only vs. Arterial+Venous; saphenous harvest bundled', 'Unbundling saphenous leg vein harvest from CABG'],
          ['Pacemaker vs. ICD', 'Code by device type, chambers (1/2/bi-V), new vs. battery swap', 'Coding full new system insertion for a simple battery swap'],
        ],
        retrieval: [
          'When a catheter travels through a 1st-order and 2nd-order artery to reach a 3rd-order branch in the same vascular family, which order(s) are billed?',
          'Which conduit harvest is bundled into CABG versus separately reportable?',
        ],
        transfer: 'For vascular trees, climb to the highest branch order per family; for CABG, count arterial vs. venous grafts and keep saphenous harvest bundled.',
        check: {
          prompt: 'Within a single vascular family originating from the aorta, if a catheter advances sequentially through 1st-order and 2nd-order branches to selectively enter a 3rd-order artery, which catheterization level is reported?',
          choices: [
            '3rd-order selective only',
            'All three branch orders combined',
            'Non-selective aorta code alone',
            '1st-order plus modifier -51',
          ],
          answerIndex: 0,
          rationale: 'CPT vascular catheterization rules bundle lower-order vessels traversed along the same path; report only the highest-order (3rd-order) selective code for that vascular family.',
        },
      },
      {
        heading: 'Digestive, Urinary, Reproductive & Nervous/Eye/Ear Surgical Principles',
        keyTerms: ['screening vs diagnostic colonoscopy', 'modifier -33 / PT', 'hernia repair age/type', 'global maternity package', 'cataract extraction'],
        content: 'In Digestive coding, pay sharp attention to Screening vs. Diagnostic Colonoscopy: if an asymptomatic patient comes for a preventive screening colonoscopy and a polyp is discovered and removed by snare, code the surgical snare polypectomy CPT with modifier -33 (commercial) or -PT (Medicare) and STILL sequence the Screening Z-code FIRST (followed by the polyp diagnosis!) so preventive benefits remain protected. If a colonoscopy cannot reach the cecum/splenic flexure due to poor prep or obstruction, append modifier -53 (discontinued) for physician claims (or -74 for ASC/facility). Hernia repairs specify anatomic site (inguinal/ventral/incisional), initial vs. recurrent, reducible vs. incarcerated/strangulated, and mesh (note: 2023+ anterior abdominal hernia codes consolidate mesh and code by total defect size!). In Maternity/OB, the global maternity package bundles routine antepartum visits, delivery, and postpartum care (bill separate antepartum/delivery codes if the patient transfers mid-pregnancy). In Eye surgery, standard extracapsular cataract removal with IOL insertion is bundled into one comprehensive code (use -RT/-LT or -50 as payer directs).',
        examples: [
          'Screening turned therapeutic: screening colonoscopy finds and removes an adenomatous polyp by snare -> Snare polypectomy CPT + mod -PT (Medicare)/-33 (commercial), ICD-10 Screening Z-code FIRST + polyp code SECOND.',
          'Incomplete colonoscopy: scope halts at mid-descending colon due to obstructing mass before reaching splenic flexure -> append modifier -53 on physician claim.',
          'Multiple GI techniques: polyp #1 removed by hot biopsy forceps and polyp #2 in another colon segment removed by snare -> both distinct techniques may be billed (watch NCCI edits / modifier -59/-XS!).',
        ],
        nonExamples: [
          'Dropping the Screening Z-code completely when a preventive colonoscopy converts to polypectomy (strips patient of ACA/Medicare preventive cost-sharing protection!).',
          'Billing the full global OB maternity package when the physician only saw the patient twice before transferring out of state.',
        ],
        misconception: 'Coders frequently drop the Screening diagnosis when a polyp is removed during a screening colonoscopy; CMS and ICD-10-CM explicitly mandate keeping the Screening Z-code FIRST-LISTED plus appending modifier -PT (Medicare) or -33 (commercial) to the therapeutic CPT.',
        dataRows: [
          ['Screening -> Polypectomy', 'Therapeutic CPT + mod -PT/-33; Screening Z-code FIRST + polyp', 'Replacing Screening Z-code with polyp as first-listed'],
          ['Incomplete Colonoscopy', 'Halted before splenic flexure -> Physician mod -53', 'Billing full completed colonoscopy when scope stopped early'],
          ['Global OB Package', 'Bundles routine prenatal + delivery + postpartum (split if xfer)', 'Billing full global OB when another group delivered baby'],
        ],
        retrieval: [
          'Which modifiers signal a Medicare versus commercial screening colonoscopy converted to diagnostic polypectomy, and which ICD-10 code goes first?',
          'How is an anterior abdominal hernia repair selected under updated CPT guidelines?',
        ],
        transfer: 'Screening turned polypectomy = Therapeutic CPT + (-PT / -33) + Screening Z-code FIRST; incomplete scope = -53.',
        check: {
          prompt: 'When an asymptomatic Medicare patient undergoes a screening colonoscopy and a polyp is found and removed by snare, which modifier alerts Medicare to preserve screening cost-sharing rules?',
          choices: [
            'Modifier -PT',
            'Modifier -57 major decision',
            'Modifier -26 professional split',
            'Modifier -79 unrelated global',
          ],
          answerIndex: 0,
          rationale: 'CMS requires HCPCS modifier -PT on colorectal cancer screening tests converted to diagnostic or therapeutic procedures (commercial payers use CPT modifier -33).',
        },
      },
      {
        heading: 'Radiology (Views/Contrast/-26/-TC), Pathology/Lab (Panels) & Medicine (Infusions/Vaccines)',
        keyTerms: ['radiology contrast', 'professional -26 / technical -TC', 'organ/disease lab panel', 'IV infusion hierarchy', 'vaccine plus administration'],
        content: 'In Radiology, match exact view counts (e.g., 2-view vs. 4-view chest/ankle) and contrast phrase precisely ("without contrast," "with contrast" [IV/intrathecal/intra-articular ONLY—oral or rectal contrast alone does NOT qualify as "with contrast"!], or "without followed by with contrast"). When a hospital owns the scanner and an independent radiologist interprets the scan, the hospital bills -TC (Technical Component) and the radiologist bills -26 (Professional Component). In Pathology & Laboratory, an automated Organ/Disease Panel (e.g., Basic Metabolic Panel = 8 specific analytes) may ONLY be billed when ALL constituent tests are performed—if even 1 test is missing, code the remaining tests individually! Surgical pathology codes are tiered by specimen complexity (e.g., Level IV for routine gallbladder, appendix, skin biopsy, polyps—counted per SEPARATELY IDENTIFIED specimen!). In Medicine IV Infusions, apply the strict Hydration/Therapeutic/Chemo hierarchy: ONLY ONE "Initial" infusion per encounter (highest clinical priority: Chemo > Therapeutic > Hydration), infusions require > 15 minutes (<= 15 min = IV Push!), hydration requires >= 31 minutes, and each additional hour requires > 30 minutes (i.e., >= 31 min past the prior hour). Vaccines ALWAYS require TWO codes: the Vaccine Product code PLUS the Administration code (counseling adds pediatric counseling admin codes!).',
        examples: [
          'Oral contrast trap: CT abdomen performed with ORAL barium contrast only (no IV contrast) -> code "WITHOUT contrast"!',
          'Infusion duration math: 95-minute therapeutic IV antibiotic infusion -> 1st hour (60 min) + remaining 35 min (>= 31 min threshold!) = Initial infusion + 1 Additional-Hour add-on code!',
          'Vaccine two-code rule: adult receives seasonal influenza shot -> report Flu Vaccine Product code PLUS Immunization Administration code.',
        ],
        nonExamples: [
          'Billing a Comprehensive Metabolic Panel (14 tests) when bilirubin was not ordered or performed (must bill individual tests!).',
          'Coding a 12-minute IV antibiotic drip as an "initial IV infusion" instead of an "IV push" (infusions require >= 16 minutes!).',
        ],
        misconception: 'Coders routinely get tripped up by TWO Radiology/Medicine traps: oral contrast does NOT count as "with contrast" on CT/MRI, and an IV drip lasting 15 minutes or less is coded as an IV PUSH—not an IV infusion!',
        dataRows: [
          ['Radiology Contrast & Split', 'Oral/rectal != "with contrast"; MD = -26, Hospital = -TC', 'Coding CT with oral-only contrast as "with contrast"'],
          ['Lab Panels & Pathology', 'Panel requires ALL tests; Surg Path = per distinct specimen', 'Billing BMP when 1 of 8 tests was omitted'],
          ['IV Infusion & Vaccines', '1 Initial/visit (Chemo>Ther>Hyd); Inf >=16m, Add hr >=31m; 2 vac codes', 'Billing a 14-minute drip as an infusion instead of IV push'],
        ],
        retrieval: [
          'What minimum duration defines an IV infusion versus an IV push, and what minimum duration triggers an additional-hour add-on?',
          'Why must a radiologist working in a hospital append modifier -26 instead of billing the global scan code?',
        ],
        transfer: 'Verify oral != contrast, all panel analytes present, IV infusion >=16m / add-hr >=31m / 1 initial per visit, and always pair Vaccine Product + Administration.',
        check: {
          prompt: 'Under CPT Medicine infusion guidelines, what is the minimum duration required to report an intravenous therapeutic drug as an IV INFUSION rather than an IV push?',
          choices: [
            '16 minutes',
            '5 minutes rapid bolus drip',
            '31 minutes hydration floor',
            '60 minutes complete hour',
          ],
          answerIndex: 0,
          rationale: 'CPT defines an IV infusion as lasting more than 15 minutes (16 minutes or longer); infusions of 15 minutes or less are reported as IV push services.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: HCPCS Level II, NCCI Compliance, Medical Terminology, Anatomy & Revenue Cycle Math',
    summary: 'Apply HCPCS Level II codes and anatomical modifiers, enforce NCCI PTP/MUE and federal compliance statutes, decode surgical terminology/anatomy, and calculate Medicare RBRVS and patient cost-sharing.',
    sections: [
      {
        heading: 'HCPCS Level II Alpha-Numeric Codes & Anatomical Modifiers (LT/RT/E1–E4/FA–F9/TA–T9)',
        keyTerms: ['HCPCS Level II', 'J-codes drugs', 'E-codes DME', 'modifier JW / JZ', 'anatomical modifiers'],
        content: 'HCPCS Level II codes (1 letter A–V + 4 digits, maintained by CMS) cover products, supplies, and services outside CPT Category I: A-codes (ambulance, dressings, supplies), E-codes (Durable Medical Equipment—wheelchairs, CPAP, walkers), G-codes (temporary Medicare procedures/screenings), J-codes (non-oral injected/infused drugs & chemotherapy billed by exact dosage units—always round up partial unit per drug descriptor and report discarded single-dose vial wastage with modifier -JW, or zero wastage with -JZ!), L-codes (orthotics/prosthetics), and Q-codes (temporary drugs/vision/casts). HCPCS Level II also supplies universal ANATOMICAL MODIFIERS essential across CPT surgical claims: -LT (left side), -RT (right side), -E1 to -E4 (eyelids: E1 upper left, E2 lower left, E3 upper right, E4 lower right), -FA to -F9 (fingers: FA left thumb -> F4 left pinky; F5 right thumb -> F9 right pinky), -TA to -T9 (toes: TA left great toe -> T4 left 5th toe; T5 right great toe -> T9 right 5th toe), and coronary arteries (-LC, -LD, -LM, -RC, -RI).',
        examples: [
          'J-code unit math: drug J-code is per 10 mg; nurse injects 45 mg from a 50 mg single-dose vial and discards 5 mg -> bill 5 units (or 4.5/5 per payer + 1 unit/wastage with -JW; if zero wastage from single-dose vial, append -JZ!).',
          'Finger/toe mapping: left thumb = -FA, right thumb = -F5, left great toe = -TA, right great toe = -T5.',
          'Eyelid mapping: remember left before right, upper before lower -> E1 upper left, E2 lower left, E3 upper right, E4 lower right.',
        ],
        nonExamples: [
          'Billing an office oral prescription picked up at a retail pharmacy using a HCPCS J-code (J-codes cover provider-administered non-oral drugs).',
          'Using modifier -LT/-RT on fingers or eyelids when specific digit/eyelid modifiers (-FA–F9, -E1–E4) exist.',
        ],
        misconception: 'Coders sometimes mix up left vs. right in F- and T-modifiers; remember alphabetically A comes first and LEFT comes first: FA = Left thumb, TA = Left great toe, F5 = Right thumb, T5 = Right great toe!',
        dataRows: [
          ['Core HCPCS Families', 'A=Supplies · E=DME · G=Medicare · J=Inject Drugs · L=Orthotics', 'Using CPT codes for wheelchairs or J-codes for retail pills'],
          ['Drug Wastage Mods', '-JW = discarded single-dose vial drug · -JZ = zero wastage', 'Omitting -JZ when zero drug is discarded from single-dose vial'],
          ['Anatomical Mods', 'E1-E4 lids · FA-F9 fingers · TA-T9 toes · LC/LD/LM/RC/RI', 'Using generic -LT instead of exact -F2 or -T5 digit modifier'],
        ],
        retrieval: [
          'Which HCPCS Level II modifiers designate the left thumb, right thumb, upper-left eyelid, and discarded drug wastage?',
          'Which letter prefix covers Durable Medical Equipment (DME) versus injected clinic drugs?',
        ],
        transfer: 'Anchor HCPCS prefixes (A-Supplies, E-DME, G-Medicare, J-Drugs, L-Orthotics) and Left-First anatomical mods (E1/FA/TA = Left).',
        check: {
          prompt: 'Which HCPCS Level II modifier is appended on a Medicare Part B drug claim when a single-dose vial is administered with ZERO discarded drug wastage?',
          choices: [
            'Modifier -JZ',
            'Modifier -JW discarded amount',
            'Modifier -FA left-thumb digit',
            'Modifier -TC technical facility',
          ],
          answerIndex: 0,
          rationale: 'CMS requires modifier -JZ to attest that zero drug was discarded from a single-dose container (whereas modifier -JW reports the exact discarded wastage amount).',
        },
      },
      {
        heading: 'NCCI Compliance: PTP Edits, MUE Limits, False Claims Act, Stark Law, AKS & HIPAA',
        keyTerms: ['NCCI PTP edit', 'Medically Unlikely Edit (MUE)', 'False Claims Act', 'Stark Law', 'Anti-Kickback Statute'],
        content: 'CMS enforces coding accuracy via the National Correct Coding Initiative (NCCI): Procedure-to-Procedure (PTP) edits pair Column 1 (comprehensive) and Column 2 (component) codes—Indicator "0" means NEVER unbundle with any modifier, Indicator "1" allows unbundling ONLY when documentation proves distinct site/session using -59 or X-modifiers, and Indicator "9" means edit deleted. Medically Unlikely Edits (MUEs) cap maximum daily units of a single CPT/HCPCS code per patient per provider (e.g., MUE = 1 for appendectomy!). Major federal fraud/abuse laws: False Claims Act (FCA — knowingly submitting false/upcoded claims triggers treble 3× damages plus hefty per-claim civil penalties and qui tam whistleblower suits), Anti-Kickback Statute (AKS — criminal ban on offering/receiving remuneration to induce federal healthcare referrals, requires knowing/willful intent), and Stark Law (Physician Self-Referral Law — STRICT-LIABILITY civil ban prohibiting physicians from referring Medicare/Medicaid patients for Designated Health Services to entities with which they/family hold a financial relationship unless an exception applies).',
        examples: [
          'NCCI Indicator 0 vs. 1: if a PTP pair carries Modifier Indicator "0," appending modifier -59 will STILL deny automatically—never unbundle an Indicator 0 pair!',
          'False Claims treble math: $50,000 in proven upcoded Medicare claims carries 3× treble damages = $150,000 PLUS per-claim statutory civil penalties.',
          'Stark vs. AKS contrast: Stark is civil strict-liability (no intent needed) for physician DHS self-referrals, whereas AKS is criminal (intent required) applying to anyone soliciting/paying referral kickbacks.',
        ],
        nonExamples: [
          'Adding modifier -59 automatically to every denied line item without verifying whether documentation supports a separate anatomic site or encounter (fraudulent unbundling!).',
          'Assuming Stark Law applies only when the government proves deliberate criminal intent (Stark is strict liability!).',
        ],
        misconception: 'Coders frequently confuse Stark Law and the Anti-Kickback Statute; remember Stark = Civil, Strict Liability, Physicians + Designated Health Services; AKS = Criminal, Intent Required, Applies to Everyone.',
        dataRows: [
          ['NCCI PTP Indicators', '0 = NEVER override · 1 = override with doc (-59/X) · 9 = N/A', 'Appending -59 to an Indicator 0 edit or without distinct doc'],
          ['MUE Daily Limits', 'Max biologically plausible daily units per code/patient', 'Billing 2 appendectomies on one patient on the same date'],
          ['FCA / Stark / AKS', 'FCA = 3x false claims · Stark = civil strict MD · AKS = criminal', 'Confusing strict-liability Stark with intent-based AKS'],
        ],
        retrieval: [
          'What is the difference between NCCI PTP Modifier Indicator 0 and Modifier Indicator 1?',
          'Contrast Stark Law and the Anti-Kickback Statute on intent requirement, civil vs. criminal penalties, and who is covered.',
        ],
        transfer: 'Check NCCI Indicator first (0 = stop, 1 = verify distinct doc), MUE = daily unit cap, and separate FCA (false claims 3×) / Stark (civil strict MD) / AKS (criminal kickbacks).',
        check: {
          prompt: 'Which federal healthcare fraud statute imposes STRICT CIVIL LIABILITY (requiring no proof of intent) on physicians who refer Medicare patients for Designated Health Services to entities in which they hold an unexempt financial interest?',
          choices: [
            'Stark Law',
            'Anti-Kickback criminal statute',
            'HIPAA Privacy Minimum Rule',
            'OSHA Bloodborne Standard',
          ],
          answerIndex: 0,
          rationale: 'The Physician Self-Referral Law (Stark Law) is a civil strict-liability statute barring physician DHS referrals to financially affiliated entities unless a statutory exception is met.',
        },
      },
      {
        heading: 'Medical Terminology Roots, Prefixes, Suffixes & Surgical Action Terms',
        keyTerms: ['combining form', '-ectomy excision', '-otomy incision', '-ostomy opening', '-plasty repair'],
        content: 'Accurate CPC coding begins with dissecting unfamiliar operative terms into Prefix (position/quantity/negation: brady- slow, tachy- fast, dys- painful/difficult, peri- around, endo- within, sub- under) + Root/Combining Form (anatomy: arthr/o joint, hepat/o liver, nephr/o kidney, cholecyst/o gallbladder, colp/o vagina, salping/o fallopian tube, blephar/o eyelid, myring/o eardrum) + Suffix (procedure/pathology: -ectomy surgical removal, -otomy cutting/incision into, -ostomy creating a permanent/semi-permanent opening, -plasty surgical reconstruction/repair, -pexy surgical fixation, -rrhaphy suturing, -scopy visual endoscopic exam, -centesis surgical puncture to aspirate fluid, -desis surgical fusion of a joint, -lysis freeing adhesions/destruction).',
        examples: [
          'Surgical suffix contrast: Cholecystectomy = removal of gallbladder; Cholecystotomy = incision into gallbladder; Cholecystostomy = creating an external drainage opening into gallbladder.',
          'Anatomic decode: "Salpingo-oophorectomy" = surgical removal of both the fallopian tube (salping/o) and ovary (oophor/o).',
          'Orthopedic decode: "Arthrodesis" = surgical fusion of a joint (arthr/o + -desis); "Arthroplasty" = surgical joint reconstruction/replacement.',
        ],
        nonExamples: [
          'Confusing "-otomy" (simple surgical incision/opening) with "-ectomy" (complete excision/removal of the organ).',
          'Confusing "nephr/o" (kidney) with "neur/o" (nerve) when scanning operative diagnoses.',
        ],
        misconception: 'Coders often mix up "-otomy" (cut into), "-ostomy" (create an opening/stoma), and "-ectomy" (remove); mixing them up selects completely wrong CPT surgical families!',
        dataRows: [
          ['Cut / Open / Remove', '-otomy (incise) · -ostomy (create stoma) · -ectomy (remove)', 'Coding tracheotomy instead of tracheostomy or excision'],
          ['Repair / Fix / Fuse', '-plasty (reconstruct) · -pexy (fixate) · -desis (fuse) · -rrhaphy (suture)', 'Confusing arthrodesis (fusion) with arthroplasty (replace)'],
          ['High-Yield Roots', 'blephar/o lid · myring/o eardrum · colp/o vagina · cholecyst/o GB', 'Mixing up colp/o (vagina) with col/o (colon)'],
        ],
        retrieval: [
          'Define the exact procedural difference between thoracocentesis, thoracotomy, and thoracoscopy.',
          'Translate "blepharoplasty," "nephropexy," and "salpingolysis" into plain surgical English.',
        ],
        transfer: 'Break every long operative word from BACK to FRONT: read the suffix (action) first, then root (organ), then prefix (location/modifier).',
        check: {
          prompt: 'Which surgical suffix specifically denotes the creation of a surgical opening or stoma (such as into the colon or trachea)?',
          choices: [
            '-ostomy',
            '-ectomy full organ removal',
            '-plasty plastic reconstruction',
            '-desis permanent joint fusion',
          ],
          answerIndex: 0,
          rationale: 'The suffix -ostomy means creating an artificial opening or stoma (e.g., colostomy, tracheostomy), distinct from -otomy (incision) and -ectomy (excision).',
        },
      },
      {
        heading: 'Applied Human Anatomy & Pathophysiology for Operative-Note Coding',
        keyTerms: ['anatomical planes', 'proximal vs distal', 'integumentary layers', 'coronary circulation', 'GI and urinary tracts'],
        content: 'Operative notes describe surgical approaches using directional planes: Sagittal (divides left/right), Coronal/Frontal (divides anterior/posterior), Transverse/Axial (divides superior/inferior); Proximal (closer to trunk) vs. Distal (farther from trunk); Medial (toward midline) vs. Lateral (away from midline). Know high-yield coding anatomy: Skin layers (epidermis, dermis, subcutaneous tissue -> dictates simple vs. intermediate vs. complex repair and burn depth); Spine segments (7 Cervical, 12 Thoracic, 5 Lumbar, Sacrum, Coccyx — essential for vertebral arthrodesis/laminectomy counts!); Heart chambers & valves (Right Atrium -> Tricuspid -> Right Ventricle -> Pulmonary -> Lungs -> Left Atrium -> Mitral/Bicuspid -> Left Ventricle -> Aortic -> Aorta); GI tract sequence (esophagus -> stomach -> duodenum -> jejunum -> ileum -> cecum -> ascending/transverse/descending/sigmoid colon -> rectum -> anus); Urinary tract (kidneys -> ureters -> bladder -> urethra).',
        examples: [
          'Spine level count: laminectomy across L3, L4, and L5 spans 3 vertebral segments (2 interspaces: L3–L4 and L4–L5)—verify whether the CPT code counts vertebral segments OR interspaces!',
          'Heart valve anatomy: replacement of the valve between the left atrium and left ventricle = Mitral (bicuspid) valve replacement.',
          'Colon landmarks: a colonoscopy reaching the cecum visualizes the entire colon, whereas stopping at the splenic flexure misses the transverse and ascending colon.',
        ],
        nonExamples: [
          'Confusing the ureter (connects kidney to bladder) with the urethra (drains bladder outside the body) during urology coding.',
          'Counting 3 vertebral bodies (L3–L5) as 3 interspaces instead of 2 interspaces (L3–L4, L4–L5).',
        ],
        misconception: 'Coders frequently confuse vertebral SEGMENTS with vertebral INTERSPACES in spine surgery; 3 adjacent vertebrae (L3, L4, L5) contain only 2 interspaces (L3–L4 and L4–L5)—check the CPT descriptor word-for-word!',
        dataRows: [
          ['Directional Planes', 'Sagittal (L/R) · Coronal (Ant/Post) · Transverse (Sup/Inf)', 'Confusing proximal (near trunk) with distal (farther out)'],
          ['Spine Anatomy Counts', '7 C · 12 T · 5 L · Sacrum · Coccyx (N bones = N-1 interspaces)', 'Billing 3 interspace codes for L3–L5 (only 2 interspaces)'],
          ['Key Organ Pathways', 'Heart: Tricuspid(R)/Mitral(L) · GI: Duo->Jej->Ileum · Ureter->Blad', 'Swapping ureter (kidney-bladder) with urethra (exit tube)'],
        ],
        retrieval: [
          'List the three segments of the small intestine in anatomical order from stomach to cecum.',
          'How many vertebral interspaces exist across L2, L3, L4, and L5?',
        ],
        transfer: 'Verify exact anatomic landmarks (valve name, colon segment, ureter vs. urethra, segment vs. interspace) before locking any surgical CPT.',
        check: {
          prompt: 'Which anatomical plane divides the human body into superior (upper) and inferior (lower) sections, matching standard axial CT imaging slices?',
          choices: [
            'Transverse plane',
            'Sagittal left-to-right plane',
            'Coronal front-to-back plane',
            'Mid-axillary lateral margin',
          ],
          answerIndex: 0,
          rationale: 'The transverse (horizontal/axial) plane slices the body into superior (top) and inferior (bottom) portions, corresponding to axial CT/MRI cross-sections.',
        },
      },
      {
        heading: 'Revenue Cycle & Payer Math: Medicare RBRVS, Deductible/Coinsurance/OOP-Max & ABN/LCD/NCD',
        keyTerms: ['Medicare RBRVS', 'GPCI', 'conversion factor', 'Advance Beneficiary Notice (ABN)', 'LCD and NCD'],
        content: 'Medicare Part B pays physicians via the Resource-Based Relative Value Scale (RBRVS): Allowed Payment = [(Work RVU × Work GPCI) + (Practice Expense RVU × PE GPCI) + (Malpractice RVU × MP GPCI)] × Conversion Factor (CF). Multiple surgical procedures (-51) typically pay 100% of the highest-valued procedure plus 50% of each additional procedure; bilateral (-50) typically pays 150% of one side. Non-participating (Non-PAR) Medicare providers receive 95% of the PAR fee schedule and may charge non-assigned patients at most the Limiting Charge = 115% of 95% = 109.25% of the PAR fee. Patient out-of-pocket math: apply Remaining Deductible FIRST, then Coinsurance % on the remaining allowed balance, capped at the Remaining Out-of-Pocket Maximum (OOP Max)! Medical necessity is governed by National Coverage Determinations (NCD — nationwide CMS rules) and Local Coverage Determinations (LCD — regional MAC rules); when a provider expects Medicare may deny a non-covered or medically unnecessary service, the patient must sign an Advance Beneficiary Notice (ABN — Form CMS-R-131) BEFORE the service (append modifier -GA) to shift financial liability legally onto the patient.',
        examples: [
          'RBRVS math: Work 2.0 (GPCI 1.0) + PE 1.5 (GPCI 1.0) + MP 0.2 (GPCI 1.0) = 3.7 total RVUs × $33 CF = $122.10 Medicare allowed.',
          'Patient cost-sharing math: $1,200 allowed, $400 remaining deductible, 20% coinsurance, $5,000 remaining OOP max -> patient pays $400 ded + 20% of ($1,200 - $400 = $800 -> $160) = $560 total; insurer pays $640.',
          'ABN timing rule: a signed ABN MUST specify the exact service, reason for likely denial, and estimated cost BEFORE service delivery—blanket ABNs signed on every check-in are invalid!',
        ],
        nonExamples: [
          'Applying 20% coinsurance to the full $1,200 allowed charge BEFORE subtracting the $400 deductible.',
          'Handing a patient a Medicare ABN to sign AFTER an MRI was already completed.',
        ],
        misconception: 'Coders sometimes multiply coinsurance against the billed sticker price instead of the contracted ALLOWED amount after deductible; always compute Deductible first -> Coinsurance × (Allowed − Deductible) -> Cap at Remaining OOP Max!',
        dataRows: [
          ['Medicare RBRVS Math', '[(wRVU×wGPCI) + (peRVU×peGPCI) + (mpRVU×mpGPCI)] × CF', 'Adding RVUs without weighting by geographic GPCI'],
          ['Patient Cost-Sharing', 'Deductible 1st -> Coinsurance % on remainder -> Cap OOP Max', 'Calculating coinsurance on raw sticker price before deductible'],
          ['NCD / LCD / ABN', 'NCD=National · LCD=Regional MAC · ABN (-GA) BEFORE service', 'Using blanket ABNs or signing ABN after service is done'],
        ],
        retrieval: [
          'Compute patient responsibility on a $1,500 allowed claim with $300 remaining deductible, 20% coinsurance, and $2,000 remaining OOP max.',
          'What exact modifier indicates a valid Advance Beneficiary Notice (ABN) is on file for a Medicare Part B claim?',
        ],
        transfer: 'Always compute payer math on ALLOWED amounts (never billed charges): Deductible -> Coinsurance -> OOP cap; RBRVS = Σ(RVU×GPCI)×CF.',
        check: {
          prompt: 'Which HCPCS modifier indicates that a valid Advance Beneficiary Notice (ABN) was signed by a Medicare patient BEFORE a potentially non-covered service was rendered?',
          choices: [
            'Modifier -GA',
            'Modifier -50 bilateral split',
            'Modifier -25 distinct clinic E/M',
            'Modifier -53 discontinued scope',
          ],
          answerIndex: 0,
          rationale: 'Modifier -GA reports that a required Advance Beneficiary Notice (ABN) is properly signed on file prior to service delivery, allowing patient billing if Medicare denies for medical necessity.',
        },
      },
    ],
  },
];

function buildAapcCpcDiagrams() {
  return [
    {
      id: 'aapc-cpc-diag-01',
      chapterId: 'aapc-cpc-ch-01',
      title: 'ICD-10-CM Decision Tree: Outpatient vs. Inpatient, Excludes1/2 & 7th-Character Rules',
      caption: 'Visual decision map for uncertain diagnoses, Excludes1 vs. Excludes2, Adverse Effect vs. Poisoning, and 7th-character A/D/S.',
      altText: 'Four-panel ICD-10-CM diagram: Panel 1 Outpatient vs Inpatient Uncertain Diagnosis (Outpatient = Symptoms only; Inpatient = Code probable at discharge except HIV/COVID); Panel 2 Excludes1 (1 code only) vs Excludes2 (2 codes allowed); Panel 3 Adverse Effect (Manifestation first) vs Poisoning (Drug first); Panel 4 7th Char A (Active), D (Healing), S (Residual first + Injury S).',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="ICD-10-CM Coding Decision Tree"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">ICD-10-CM Core Conventions &amp; Sequencing Rules</text><rect x="20" y="52" width="164" height="144" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="102" y="78" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#1e3a8a">Uncertain Dx</text><text x="102" y="108" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e40af">Outpt: Symptoms ONLY</text><text x="102" y="136" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e40af">Inpt: Code Probable</text><text x="102" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e3a8a">(Except HIV/COVID)</text><rect x="194" y="52" width="164" height="144" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="276" y="78" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#14532d">Excludes1 vs 2</text><text x="276" y="108" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#166534">Excludes1: 1 Code Only</text><text x="276" y="136" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#166534">Excludes2: 2 Codes OK</text><text x="276" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#14532d">"With" = Presumed Link</text><rect x="368" y="52" width="164" height="144" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="450" y="78" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#78350f">Drug Reactions</text><text x="450" y="108" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#92400e">Adverse: Manifest 1st</text><text x="450" y="136" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#92400e">Poisoning: Drug 1st</text><text x="450" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#78350f">Underdosing: Manifest</text><rect x="542" y="52" width="158" height="144" rx="8" fill="#f3e8ff" stroke="#7e22ce"/><text x="621" y="78" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#581c87">7th Char A/D/S</text><text x="621" y="108" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b21a8">A = Active Treatment</text><text x="621" y="136" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b21a8">D = Routine Healing</text><text x="621" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#581c87">S = Residual 1st + S</text></svg>',
    },
    {
      id: 'aapc-cpc-diag-02',
      chapterId: 'aapc-cpc-ch-02',
      title: '2023/2024 E/M 2-of-3 MDM Matrix & Anesthesia Payment Formula',
      caption: 'Visual guide to 2-of-3 Medical Decision Making leveling, Total Time minimums, and Anesthesia unit math.',
      altText: 'Two-part diagram showing E/M Selection (2 of 3 elements from Problems, Data, Risk OR Provider Total Date Time; ED = MDM only) and Anesthesia Formula: (Highest Base Units + Time/15 + P3-P5/QC Units) times Conversion Factor.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="E/M MDM and Anesthesia Formula"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">CPT E/M 2-of-3 MDM Selection &amp; Anesthesia Unit Math</text><rect x="24" y="52" width="330" height="146" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="189" y="78" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#0c4a6e">2023/2024 E/M Leveling</text><text x="189" y="106" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#075985">MDM: Meet/Exceed 2 of 3 (Problems · Data · Risk)</text><text x="189" y="132" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#075985">OR Total Provider Time on Date of Service</text><text x="189" y="158" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#0c4a6e">New: 15/30/45/60m · Est: 10/20/30/40m</text><text x="189" y="182" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#b91c1c">ED = MDM ONLY · Critical Care &gt;= 30 min</text><rect x="372" y="52" width="324" height="146" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="534" y="78" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="700" fill="#78350f">Anesthesia Formula</text><text x="534" y="108" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#92400e">(Highest Base + Min/15 + Mod) × CF</text><text x="534" y="136" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#78350f">P1/P2/P6 = 0 · P3 = +1 · P4 = +2 · P5 = +3</text><text x="534" y="160" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#78350f">QC: Age &lt;1/&gt;70 (+1) · Emergency (+2)</text><text x="534" y="182" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="700" fill="#92400e">Never sum base units across 2 procedures</text></svg>',
    },
    {
      id: 'aapc-cpc-diag-03',
      chapterId: 'aapc-cpc-ch-03',
      title: 'Surgical Coding Laws: Excision Diameter, Repair Summation & Infusion Thresholds',
      caption: 'Visual summary of integumentary excision math, repair summation rules, global packages, and IV infusion clock cutoffs.',
      altText: 'Three-column surgical rules chart: Excision Total Diameter = Lesion + 2 times Narrowest Margin (never sum lesions; Flaps bundle excision); Wound Repair = Sum lengths ONLY for Same Complexity plus Same Anatomic Group; IV Infusions = 1 Initial per visit (Chemo over Therapeutic over Hydration), Infusions >= 16 min, Additional Hour >= 31 min.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Surgical Excision Repair and Infusion Rules"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">High-Yield Surgical, Radiology &amp; Infusion Rules</text><rect x="24" y="54" width="212" height="142" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="130" y="80" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#14532d">Lesion Excision</text><text x="130" y="108" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#166534">Lesion + (2 × Margin)</text><text x="130" y="136" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#166534">Code each lesion separately</text><text x="130" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#14532d">Flap BUNDLES excision</text><rect x="254" y="54" width="212" height="142" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="360" y="80" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#1e3a8a">Wound Repairs</text><text x="360" y="108" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#1e40af">SUM Same Complexity</text><text x="360" y="136" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#1e40af">+ Same Anatomic Group</text><text x="360" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e3a8a">Simple bundled in excision</text><rect x="484" y="54" width="212" height="142" rx="8" fill="#f3e8ff" stroke="#7e22ce"/><text x="590" y="80" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="700" fill="#581c87">IV Infusions &amp; Rad</text><text x="590" y="108" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b21a8">Infusion &gt;=16m · Push &lt;=15m</text><text x="590" y="136" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#6b21a8">Add Hr &gt;=31m · Hyd &gt;=31m</text><text x="590" y="164" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#581c87">Oral contrast != With Contrast</text></svg>',
    },
    {
      id: 'aapc-cpc-diag-04',
      chapterId: 'aapc-cpc-ch-04',
      title: 'Medicare RBRVS, Multiple-Procedure Payment & Patient Cost-Sharing Pipeline',
      caption: 'Step-by-step reimbursement math from RBRVS/GPCI allowed amounts through -50/-51 reductions and deductible/coinsurance/OOP-max.',
      altText: 'Reimbursement flowchart: Step 1 RBRVS Allowed = [(wRVU*wGPCI)+(peRVU*peGPCI)+(mpRVU*mpGPCI)]*CF; Step 2 Surgical Multipliers (-50 = 150%, -51 = 100% + 50% + 50%); Step 3 Patient Share = Remaining Deductible first + Coinsurance % on remainder, capped at Remaining OOP Max; Step 4 NCCI PTP (0=never, 1=distinct doc) and ABN (-GA before service).',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 220" role="img" aria-label="Medicare RBRVS and Patient Cost Sharing Pipeline"><rect width="720" height="220" fill="#f8fafc" rx="12"/><text x="24" y="34" font-family="sans-serif" font-size="16" font-weight="700" fill="#0f172a">Medicare RBRVS, Multiple-Procedure &amp; Patient Share Pipeline</text><rect x="20" y="54" width="218" height="76" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="129" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#1e3a8a">1. RBRVS Allowed</text><text x="129" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e40af">Σ(RVU × GPCI) × CF</text><rect x="252" y="54" width="216" height="76" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="360" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#14532d">2. Multipliers</text><text x="360" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#166534">-50: 150% · -51: 100%+50%</text><rect x="482" y="54" width="218" height="76" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="591" y="80" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#78350f">3. Patient Share</text><text x="591" y="106" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#92400e">Ded 1st + Coins% &lt;= OOP Max</text><rect x="20" y="146" width="680" height="50" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="360" y="176" text-anchor="middle" font-family="sans-serif" font-size="12" font-weight="700" fill="#7f1d1d">COMPLIANCE: NCCI PTP (0=Never, 1=Doc -59/X) · MUE Daily Cap · ABN (-GA Pre-Service) · Stark (Strict) vs AKS (Criminal)</text></svg>',
    },
  ];
}

module.exports = {
  AAPC_CPC_CHAPTER_SPECS,
  buildAapcCpcDiagrams,
};

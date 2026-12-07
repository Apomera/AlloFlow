'use strict';

// Study Layers for NHA CMAA (Certified Medical Administrative Assistant — Core Foundations)
// (`nha-cmaa-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored NHA CMAA workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { CMAA_UNITS, CMAA_TOPICS } = require('./nha_cmaa_blueprint.cjs');

function buildCmaaStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cmaa-qr-01',
      unitId: CMAA_UNITS[0].id,
      title: 'D1 Quick Reference: Delivery Models, Terminology, Communication, ADA & Telephone Triage',
      formulas: [
        'Telephone Standards: Answer <= 3 rings · Ask permission BEFORE hold · Check back every 30–60 seconds',
        '7-Point Phone Message Log: Date/Time + Patient Name/DOB + Callback # + Caller ID + Reason + Action + Initials',
        'Joint Commission Dosage Format: ALWAYS Leading Zero (0.5 mg) · NEVER Trailing Zero (5 mg, not 5.0 mg)',
        'ADA Service Animal Rule: Exactly 2 permitted questions (1. Disability need? 2. Trained task?) · 0 ID/vest demands',
        'Plain Health Literacy Target: 6th–8th grade reading level + Teach-Back verification',
      ],
      decisionRules: [
        'Delivery Models: Primary = longitudinal gatekeeper; Urgent = non-emergent acute; ED = life/limb (EMTALA); PCMH = team primary care; ACO = multi-provider shared savings; Telehealth = 2 IDs + physical address + private room + consent.',
        'Terminology & Do-Not-Use: Parse suffix first (-ectomy excise, -otomy incise, -ostomy opening); Ban U, IU, QD, QOD, MS/MSO4/MgSO4, trailing zero (5.0), missing leading zero (.5).',
        'Communication, ADA & Triage: De-escalate with calm low voice + validate + private space; Qualified interpreter FREE & speak directly TO patient (never minors); Red-flag chest pain/SOB/stroke/bleed/anaphylaxis/suicide -> immediate 911 + clinical alert.',
      ],
      cautions: [
        'Never place a caller describing acute chest pain, shortness of breath, or stroke signs on hold to check clinic openings.',
        'Never use a patient’s minor child or untrained relative to interpret clinical intake or consent instructions.',
      ],
    },
    {
      id: 'cmaa-qr-02',
      unitId: CMAA_UNITS[1].id,
      title: 'D2 Quick Reference: Scheduling Models, Matrix, Check-In, Legal Forms & Patient Flow',
      formulas: [
        'Daily Stream Capacity: Slots = (Clinic Hours × 60) / Minutes per Slot (e.g., 8 hr @ 15 min = 32 slots)',
        'Wave / Modified Wave Capacity: Wave = Patients/hr × Hours · Modified Wave = (:00 + :30 pts) × Hours',
        'No-Show Rate: (No-Shows / Total Scheduled Appointments) × 100% (Benchmark target < 5%–8%)',
        'Schedule Utilization: (Completed or Booked Visits / Total Available Slots) × 100%',
        'Total Patient Cycle Time: Lobby Wait + Rooming + Provider Exam + Check-Out Minutes',
      ],
      decisionRules: [
        'Scheduling Methodologies: Stream = fixed times; Wave = 3–4 at :00; Modified Wave = staggered (:00 & :30) + catch-up; Cluster = similar visits blocked; Open-Hours = walk-in; Double-Booking = emergencies/planned overlap only.',
        'Matrix & Registration: Matrix Step 1 = block UNAVAILABLE provider times FIRST; New Patient = NO visit in same specialty/group within 3 YEARS; Verify 2 IDs + photo ID (Red Flags) + scan FRONT & BACK of insurance card.',
        'Legal Forms & Flow: Informed consent = MD duty; AOB = insurer pays clinic directly; NPP refusal = document & STILL treat; Living Will (wishes) vs. Durable POA (surrogate); NEVER delete no-shows; Delay >= 15–20 min -> proactive update.',
      ],
      cautions: [
        'Never delete a patient no-show from the EHR schedule—keep the documented missed visit and outreach notes for legal abandonment defense.',
        'Never disclose another patient’s clinical emergency when explaining why a provider is running behind schedule.',
      ],
    },
    {
      id: 'cmaa-qr-03',
      unitId: CMAA_UNITS[2].id,
      title: 'D3 Quick Reference: EHR/ROI, HIPAA Safeguards, Breach Rules, Retention & Safety/Inventory',
      formulas: [
        'HIPAA Right of Access Deadline: <= 30 calendar days (+ at most ONE written 30-day extension = 60 days max)',
        'HITECH Breach Notification: Individuals <= 60 days · >= 500 = Individuals + HHS + Media <= 60 days · < 500 = Annual HHS log',
        'Statutory Retention Floors: HIPAA Docs >= 6 yrs · Medicare >= 5–7 yrs · Minors = Majority + State Yrs · OSHA Exposure = Emp + 30 yrs',
        'OSHA Incident Reporting: Workplace Fatality <= 8 hours · Inpatient Hospitalization, Amputation, or Eye Loss <= 24 hours',
        'Supply Reorder Point (ROP): (Daily Usage × Lead Time in Days) + Safety Stock · Order Qty = Par Level - On-Hand',
      ],
      decisionRules: [
        'EHR & ROI: EMR = single clinic vs. EHR = interoperable HIE; Scan QA = 2 IDs on EVERY page; TPO = no authorization; Never withhold patient records over unpaid bills; Judge Court Order = mandatory vs. Attorney Subpoena = escalate to Privacy Officer.',
        'HIPAA Security & BAA: Administrative (policies/training/risk analysis), Physical (locks/privacy filters), Technical (unique logins/auto-logoff/encryption/audit trails); Execute BAA BEFORE vendors touch PHI.',
        'Corrections, Safety & Stock: Paper = single line + date/initials; EHR = signed dated ADDENDUM (never delete!); Cross-cut shred + Certificate of Destruction; Lobby cough -> mask + isolate; HazCom = 16-section SDS; Fire = RACE & PASS (aim base); FIFO rotation.',
      ],
      cautions: [
        'Never share front-desk EHR usernames or passwords—doing so violates Technical Safeguards and invalidates legal audit trails.',
        'Never withhold a patient’s requested copy of their medical record because the account carries an unpaid balance.',
      ],
    },
    {
      id: 'cmaa-qr-04',
      unitId: CMAA_UNITS[3].id,
      title: 'D4 Quick Reference: Eligibility/COB, Payers, POS Math, ABN & Daily Financial Proof',
      formulas: [
        'Contractual Adjustment (Write-Off): Billed Charge - Payer Allowed Amount (NEVER balance-bill in-network!)',
        'POS Patient Responsibility: Min(OOP Max Remaining, Copay + Deductible Remaining + Coinsurance% × [Allowed - Copay - Ded])',
        'No Surprises Act GFE Dispute Trigger: Final Self-Pay Bill >= $400 over Good Faith Estimate (File within 120 calendar days)',
        'Day-Sheet Balance Proof: Ending A/R = Previous A/R + Charges - Payments - Adjustments',
        'Petty Cash & Revenue KPIs: Cash + Vouchers = Imprest · Net Coll Rate = Pay / (Chg - Adj) × 100% · Days in A/R = Total A/R / Avg Daily Chg',
      ],
      decisionRules: [
        'Eligibility & COB: Verify 24–48 hr prior (270/271); Referral = PCP -> specialist vs. Prior Auth = PAYER -> procedure; COB = Own > Spouse, Birthday Rule = Calendar MONTH & DAY ONLY (ignore birth year!), Medicaid = ALWAYS payer of last resort.',
        'Payers: HMO(Ref/In), PPO(NoRef/In+Out), POS(Ref/In+Out), EPO(NoRef/In); Medicare A=Hospital, B=Outpatient(80/20), C=Advantage, D=Rx; TRICARE=military vs. CHAMPVA=disabled/deceased vet family; Workers’ Comp = separate account ($0 patient).',
        'Charge Capture & Closing: ICD-10-CM = WHY, CPT = WHAT, HCPCS II = drugs/DME; ABN (CMS-R-131) = BEFORE service, specific reason/cost/3 options (NO blanket ABNs); Restrictive check endorsement; Exclude cash float from deposit; Refund verified credit balances promptly.',
      ],
      cautions: [
        'Never apply coinsurance to gross billed charges or ignore the remaining annual Out-of-Pocket Maximum cap.',
        'Never ask a Medicare beneficiary to sign a retroactive ABN after a denied service has already been performed.',
      ],
    },
  ];

  const glossary = [
    { term: 'Patient-Centered Medical Home (PCMH)', definition: 'Team-based primary care delivery model emphasizing coordinated longitudinal care, expanded access, preventive tracking, and quality measurement.', unitId: CMAA_UNITS[0].id },
    { term: 'Accountable Care Organization (ACO)', definition: 'Integrated network of physicians, hospitals, and healthcare facilities accountable for total cost and quality outcomes under shared-savings agreements.', unitId: CMAA_UNITS[0].id },
    { term: 'Joint Commission Do-Not-Use List', definition: 'Official medication safety standard banning dangerous abbreviations (U, IU, QD, QOD, MS/MgSO4), trailing zeros (5.0 mg), and missing leading zeros (.5 mg).', unitId: CMAA_UNITS[0].id },
    { term: 'Therapeutic De-Escalation', definition: 'Structured front-office response to agitated patients combining a calm low vocal tone, uninterrupted listening, objective empathy, relocation to privacy, and concrete next steps.', unitId: CMAA_UNITS[0].id },
    { term: 'Teach-Back Method', definition: 'Health-literacy verification technique asking patients to restate appointment preparations or follow-up instructions in their own plain words.', unitId: CMAA_UNITS[0].id },
    { term: 'Qualified Medical Interpreter & ADA Access', definition: 'Trained healthcare interpreter provided at zero patient cost for LEP or deaf/hard-of-hearing patients; staff always speak directly to the patient and never rely on minor children.', unitId: CMAA_UNITS[0].id },
    { term: 'ADA Service Animal Two-Question Rule', definition: 'Federal access rule permitting staff to ask only whether an animal is required for a disability and what task it is trained to perform, with zero certification or vest demands.', unitId: CMAA_UNITS[0].id },
    { term: 'Stream, Wave & Modified Wave Scheduling', definition: 'Outpatient booking models: Stream uses fixed clock times; Wave books 3–4 patients at :00; Modified Wave staggers arrivals (e.g., :00 and :30) with catch-up buffers.', unitId: CMAA_UNITS[1].id },
    { term: 'Cluster (Categorization) Scheduling', definition: 'Scheduling method grouping similar appointment types or procedures into dedicated time blocks (such as morning physicals or afternoon minor procedures) to optimize workflow.', unitId: CMAA_UNITS[1].id },
    { term: 'Appointment Matrix', definition: 'Foundational scheduling template created FIRST by blocking out unavailable provider times (meetings, rounds, lunch, holidays) before booking patient slots.', unitId: CMAA_UNITS[1].id },
    { term: 'Recall (Tickler) System', definition: 'Chronological EHR or follow-up tracking system prompting staff to contact patients due for preventive screenings, chronic-care checkups, or post-op visits.', unitId: CMAA_UNITS[1].id },
    { term: 'New vs. Established Patient (3-Year Rule)', definition: 'CPT/CMS rule defining a new patient as one who has received zero professional services from the same specialty/subspecialty in the same group within the past 3 years (36 months).', unitId: CMAA_UNITS[1].id },
    { term: 'Assignment of Benefits (AOB)', definition: 'Signed intake authorization instructing a patient’s insurance payer to remit claim payments directly to the rendering healthcare provider or practice.', unitId: CMAA_UNITS[1].id },
    { term: 'Notice of Privacy Practices (NPP)', definition: 'Mandatory HIPAA document detailing how a practice uses/discloses PHI and patient privacy rights; requires a good-faith signature effort (document refusal without denying care).', unitId: CMAA_UNITS[1].id },
    { term: 'Living Will vs. Durable Healthcare POA', definition: 'Advance directives separating written end-of-life treatment instructions (Living Will) from the designation of a trusted surrogate decision-maker (Durable Power of Attorney for Healthcare).', unitId: CMAA_UNITS[1].id },
    { term: 'EMR vs. EHR Interoperability', definition: 'EMR is a single-clinic digital chart, whereas an EHR supports secure cross-organization data sharing across Health Information Exchanges (HIEs) via HL7/FHIR standards.', unitId: CMAA_UNITS[2].id },
    { term: 'HIPAA TPO (Treatment, Payment, Operations)', definition: 'Core healthcare activities permitting covered entities to use or disclose PHI without written patient authorization while upholding minimum necessary rules for payment and operations.', unitId: CMAA_UNITS[2].id },
    { term: 'HIPAA 30-Day Right of Access', definition: 'Federal mandate (45 CFR 164.524) requiring delivery of a patient’s requested medical records within 30 calendar days (one 30-day written extension max), never withheld for unpaid bills.', unitId: CMAA_UNITS[2].id },
    { term: 'HIPAA Security Rule Safeguards', definition: 'Three mandatory ePHI protection layers: Administrative (policies/training/risk analysis), Physical (locks/privacy filters), and Technical (unique logins, auto-logoff, encryption, audit logs).', unitId: CMAA_UNITS[2].id },
    { term: 'Business Associate Agreement (BAA)', definition: 'Legally required written contract binding third-party vendors (billing, EHR, IT, shredding, answering services) to HIPAA/HITECH privacy and security compliance before accessing PHI.', unitId: CMAA_UNITS[2].id },
    { term: 'HITECH 60-Day Breach Notification Rule', definition: 'Federal mandate requiring notice to affected individuals within 60 days of unsecured PHI breach discovery, plus HHS and prominent local media notice within 60 days when >= 500 individuals are affected.', unitId: CMAA_UNITS[2].id },
    { term: 'EHR Addendum & Audit Trail', definition: 'Compliant method for correcting finalized EHR notes by appending a dated, signed addendum without deleting original text, tracked permanently by user-ID audit logs.', unitId: CMAA_UNITS[2].id },
    { term: 'OSHA HazCom SDS & RACE/PASS', definition: 'Workplace safety pillars: 16-section Safety Data Sheets accessible to all staff for chemical hazards, RACE fire response, and PASS extinguisher aiming at the fire’s base.', unitId: CMAA_UNITS[2].id },
    { term: 'Supply Reorder Point (ROP) & FIFO', definition: 'Inventory control formula ROP = (Daily Usage × Lead Time) + Safety Stock paired with First-In, First-Out rotation to prevent stockouts and expired supplies.', unitId: CMAA_UNITS[2].id },
    { term: 'Coordination of Benefits (COB) Birthday Rule', definition: 'Dual-coverage rule designating the parent whose calendar MONTH AND DAY (never birth year) occurs earlier in the year as primary payer for a dependent child.', unitId: CMAA_UNITS[3].id },
    { term: 'Referral vs. Prior Authorization', definition: 'A Referral is a PCP order authorizing specialist consultation (HMO/POS), whereas a Prior Authorization is payer approval confirming medical necessity before high-cost tests or procedures.', unitId: CMAA_UNITS[3].id },
    { term: 'Contractual Write-Off & Out-of-Pocket Max', definition: 'Contractual write-off equals Billed minus Allowed (never balance-billed in-network); Out-of-Pocket Maximum caps a patient’s annual covered in-network cost-sharing at 100% plan coverage thereafter.', unitId: CMAA_UNITS[3].id },
    { term: 'No Surprises Act Good Faith Estimate (GFE)', definition: 'Mandatory upfront written cost estimate for uninsured/self-pay patients; a final bill exceeding the GFE by >= $400 qualifies for federal dispute resolution within 120 days.', unitId: CMAA_UNITS[3].id },
    { term: 'Advance Beneficiary Notice (ABN, CMS-R-131)', definition: 'Pre-service Medicare notice informing a beneficiary why Part B is expected to deny a service for medical necessity, with estimated cost and three patient-selection options.', unitId: CMAA_UNITS[3].id },
    { term: 'Day-Sheet Balance Proof & Imprest Petty Cash', definition: 'Daily financial proofs verifying Ending A/R = Prev A/R + Charges - Payments - Adjustments and confirming Petty Cash on Hand + Signed Vouchers = Fixed Imprest Fund.', unitId: CMAA_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cmaa-pb-01',
      unitId: CMAA_UNITS[0].id,
      title: 'Conquering Do-Not-Use Abbreviations, ADA Interpreters/Service Animals & Red-Flag Telephone Escalation',
      misconception: 'Reversing leading vs. trailing zeros, letting a patient’s child interpret, demanding service-animal ID cards, or putting acute chest-pain callers on hold.',
      remediationSteps: [
        'Lock Joint Commission safety: ALWAYS leading zero (0.5 mg), NEVER trailing zero (5.0 mg); spell out unit, International Unit, daily, every other day, morphine sulfate, magnesium sulfate.',
        'Enforce ADA equity: Qualified medical interpreter FREE to patient + speak directly TO the patient (never minors!); Service animal = ONLY 2 questions (disability? trained task?), zero paperwork.',
        'Drill phone triage: Answer <= 3 rings, ask permission BEFORE hold, check back 30–60 s; Red flags (chest pain/SOB/FAST stroke/severe bleeding/anaphylaxis/suicide) -> immediate 911 + clinical alert; log all 7 message fields.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2), ...byTopic('1.5').slice(0, 2)],
    },
    {
      id: 'cmaa-pb-02',
      unitId: CMAA_UNITS[1].id,
      title: 'Separating Wave, Modified Wave & Cluster Scheduling, Matrix Order & the 3-Year New Patient Rule',
      misconception: 'Confusing Wave with Cluster scheduling, opening slots before blocking provider absences, classifying a returning group patient as "new," or deleting no-shows.',
      remediationSteps: [
        'Differentiate booking methods cleanly: Stream = fixed times; Wave = 3–4 at :00; Modified Wave = staggered (:00 + :30) + catch-up; Cluster = same visit-type blocks; Matrix Step 1 = block UNAVAILABLE provider times first.',
        'Lock check-in compliance: New Patient = > 3 YEARS since same specialty/group; Verify 2 IDs + photo ID (Red Flags) + scan FRONT & BACK of insurance card; Use peel-off sign-in sheets.',
        'Protect legal intake & flow: Informed consent = MD; AOB = direct payer payment; NPP refusal = document & STILL treat; NEVER delete no-shows (document + outreach); Delay >= 15–20 min -> proactive update without PHI.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 2), ...byTopic('2.2').slice(0, 1), ...byTopic('2.3').slice(0, 1), ...byTopic('2.4').slice(0, 1), ...byTopic('2.5').slice(0, 1)],
    },
    {
      id: 'cmaa-pb-03',
      unitId: CMAA_UNITS[2].id,
      title: 'Mastering HIPAA 30-Day ROI Access, Subpoenas, 3 Security Safeguards & 60-Day Breach Rules (>= 500)',
      misconception: 'Withholding records for unpaid bills, releasing charts on unsigned attorney subpoenas, mixing up Physical vs. Technical safeguards, or skipping media notice at >= 500 breached patients.',
      remediationSteps: [
        'Lock ROI boundaries: TPO = no authorization; Patient Access = <= 30 calendar days (+1 30-day ext), cost-based fee only, NEVER hold for unpaid balance; Judge Court Order = mandatory vs. Attorney Subpoena = escalate to Privacy Officer.',
        'Separate the 3 Security Safeguards: Administrative = policies/training/risk analysis; Physical = locks/privacy screens/workstations; Technical = unique logins/auto-logoff/encryption/audit trails; Vendors = signed BAA first.',
        'Verify HITECH Breach thresholds: All breaches -> affected individuals <= 60 days; >= 500 individuals -> HHS + prominent local MEDIA <= 60 days; < 500 -> annual HHS log <= 60 days after year-end.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 3), ...byTopic('3.3').slice(0, 3)],
    },
    {
      id: 'cmaa-pb-04',
      unitId: CMAA_UNITS[2].id,
      title: 'Zero-Error Chart Addenda, Retention Schedules, OSHA HazCom/RACE-PASS & Supply Reorder Math',
      misconception: 'Deleting mistaken EHR entries, shredding minor records too early, aiming fire extinguishers at flame tips, or omitting safety stock from Reorder Point calculations.',
      remediationSteps: [
        'Lock record lifecycle rules: Facility owns record / patient owns info access; Follow LONGEST retention (HIPAA >= 6 yrs, Minors >= majority+); Paper = single line + date/initials; EHR = signed dated ADDENDUM (never delete!).',
        'Verify office safety standards: Lobby cough -> mask + hand hygiene + separate; OSHA HazCom = 16-section SDS accessible to ALL; Fatality <= 8 hr / Hosp <= 24 hr; Fire = RACE & PASS (aim at BASE); Ergonomics = eye-level monitor + headset.',
        'Compute inventory accurately: FIFO oldest stock first; ROP = (Daily Usage × Lead Time) + Safety Stock; Order Qty = Par Level - On-Hand.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 1), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 3)],
    },
    {
      id: 'cmaa-pb-05',
      unitId: CMAA_UNITS[3].id,
      title: 'Eliminating COB Birthday Rule, Referral vs. Prior Auth, EPO/POS & Medicare Part A–D Errors',
      misconception: 'Using birth year on the Birthday Rule, treating a PCP referral as a payer prior auth, swapping EPO with POS, or billing personal insurance for Workers’ Compensation.',
      remediationSteps: [
        'Master Eligibility & COB: Verify 24–48 hr prior (270/271); Referral = PCP -> specialist vs. Prior Auth = PAYER -> procedure; COB Birthday Rule = calendar MONTH & DAY ONLY (ignore birth year!); Medicaid = ALWAYS last resort.',
        'Lock Commercial & Government Payers: HMO(Ref/In), PPO(NoRef/In+Out), POS(Ref/In+Out), EPO(NoRef/In); Medicare A=Hospital, B=Outpatient(80/20), C=Advantage, D=Rx; Medigap pairs with A+B only.',
        'Separate Special Payers: TRICARE = active/retired military vs. CHAMPVA = disabled/deceased vet dependents; Workers’ Comp = separate account/chart and NEVER collect copays or bill the patient.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 3), ...byTopic('4.2').slice(0, 3)],
    },
    {
      id: 'cmaa-pb-06',
      unitId: CMAA_UNITS[3].id,
      title: 'Zero-Error POS Deductible/Coinsurance/OOP Math, GFE/ABN Rules & Day-Sheet/Petty Cash Proofs',
      misconception: 'Computing coinsurance on gross billed charges, skipping the OOP Max cap, issuing retroactive or blanket ABNs, adding adjustments on day sheets, or paying refunds from petty cash.',
      remediationSteps: [
        'Execute POS math in exact sequence: Use ALLOWED amount (write off Billed - Allowed); Apply Deductible FIRST -> Coinsurance % on remainder -> Cap total at remaining OOP Max; Self-pay GFE >= $400 over -> 120-day dispute.',
        'Verify Charge Capture & ABN: ICD-10-CM = WHY, CPT = WHAT, HCPCS II = drugs/DME; Link diagnosis pointers; Medicare ABN (CMS-R-131) = BEFORE service, specific service/reason/cost + 3 options, NO blanket ABNs.',
        'Prove daily financials: Ending A/R = Prev A/R + Charges - Payments - Adjustments; Exclude fixed float from bank deposit; Petty Cash = Cash + Vouchers = Imprest; Refund verified credit balances; Net Coll = Pay/(Chg-Adj).',
      ],
      practiceItemIds: [...byTopic('4.3').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cmaa-ws-01-communication-ada-triage',
      title: 'Workshop 1: Telehealth Intake, Do-Not-Use Abbreviations, ADA Equity & Red-Flag Telephone Triage',
      chapterId: 'cmaa-ch-01',
      unitId: CMAA_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a busy Monday morning shift at a Patient-Centered Medical Home (PCMH), handle four front-office communication scenarios: (1) A patient enters the lobby with a guide dog wearing no vest, uses American Sign Language (ASL), and brings her 10-year-old son who offers to interpret; (2) An angry established patient raises his voice at the check-in desk over a 30-minute wait while other patients listen; (3) You transcribe a clinical phone message reading "Give .5 mg morphine Q.D. and 5.0 mg tablet Q.O.D."; and (4) A caller interrupts reporting sudden slurred speech, right-sided facial droop, and chest tightness while asking for a same-day afternoon appointment. Deliver complete administrative actions.',
      stimulus: 'ADA service dog + ASL patient w/ 10-yr child | Shouting lobby patient | ".5 mg Q.D. & 5.0 mg Q.O.D." | Slurred speech + facial droop + chest tightness caller.',
      taskParts: [
        'Specify exact ADA service-animal inquiries permitted, prohibited demands, and legally compliant interpreter arrangement for the ASL patient.',
        'Outline exact verbal and environmental de-escalation steps for the angry waiting-room patient while protecting confidentiality.',
        'Rewrite the medication message to eliminate every Joint Commission Do-Not-Use hazard and detail immediate emergency escalation plus all 7 message-log elements for the red-flag caller.',
      ],
      planningFrame: [
        { step: '1. ADA & Interpreter Access', guidance: 'Service animal -> ask ONLY TWO questions: (1) Is the animal required because of a disability? (2) What work or task is it trained to perform? NEVER request ID cards, vests, or proof! ASL interpreter -> decline using the 10-year-old child; arrange a QUALIFIED ASL medical interpreter (in-person or effective VRI) at NO COST to the patient, and speak directly TO THE PATIENT!' },
        { step: '2. Lobby De-Escalation', guidance: 'Stay calm, lower vocal volume and pace, maintain open non-threatening posture, listen uninterrupted, validate feelings empathetically ("I understand how frustrating a 30-minute delay is"), invite the patient to a PRIVATE alcove/room to protect lobby privacy, and offer concrete options (updated wait estimate, alternate provider, or reschedule).' },
        { step: '3. Do-Not-Use & Red-Flag 911', guidance: 'Rewrite: "0.5 mg morphine sulfate daily and 5 mg tablet every other day" (adds leading zero 0.5, removes trailing zero 5.0, spells out morphine sulfate, daily, and every other day!). Red-flag caller (stroke FAST signs + chest tightness) -> NEVER place on hold or book an afternoon slot! Instruct immediate 911 activation (verify current address/location), alert clinic nurse/MD immediately, and document all 7 message fields (date/time, patient name+DOB, callback #, caller ID, objective symptoms, action taken, staff initials).' },
      ],
      sampleOutline: [
        'ADA & Interpreter Compliance: Under ADA rules, ask only whether the dog is a service animal required because of a disability and what task it is trained to perform—never demand vests or registration cards. Decline using the 10-year-old child as an interpreter; provide a qualified ASL interpreter (in-person or effective VRI) at clinic expense and address all intake questions directly to the patient.',
        'Therapeutic De-Escalation: Respond with a calm, lowered voice and open posture, listen without interrupting, validate the patient’s frustration objectively, move the conversation away from the crowded counter to a private space, and present realistic options such as a partner provider or penalty-free reschedule.',
        'Medication Safety & Emergency Escalation: Correct all Joint Commission Do-Not-Use hazards to read "0.5 mg morphine sulfate daily and 5 mg tablet every other day." For the caller reporting acute facial droop, slurred speech, and chest tightness, never place them on hold or schedule an office visit—direct immediate 911 activation (confirming physical location), alert the clinician immediately, and log all seven required EHR telephone encounter elements.',
      ],
      commonPitfalls: [
        'Demanding service-animal registration paperwork or allowing the 10-year-old child to interpret "just for check-in."',
        'Forgetting to add the leading zero (0.5 mg) or remove the trailing zero (5 mg), or placing the acute stroke/chest-pain caller on hold for triage.',
      ],
      successCriteria: [
        'Exact two ADA service-animal questions, zero paperwork demand, free qualified ASL interpreter, and direct patient address are exact.',
        'Calm lowered tone, empathetic validation, relocation to private area, and concrete next steps are exact.',
        'Rewritten safe dosage ("0.5 mg ... daily" / "5 mg ... every other day"), immediate 911 escalation, and all 7 message elements are exact.',
      ],
    },
    {
      id: 'cmaa-ws-02-scheduling-intake-flow',
      title: 'Workshop 2: Modified Wave Capacity, Matrix Setup, New vs. Established Check-In & Legal Forms',
      chapterId: 'cmaa-ch-02',
      unitId: CMAA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Manage four scheduling and patient-intake operations for a multi-provider internal medicine clinic: (1) Dr. Alvarez works an 8-hour clinic day using a Modified Wave template booking 2 patients at :00 and 1 patient at :30 every hour, with 4 no-shows out of 50 total clinic scheduled visits today; (2) A patient who last saw Dr. Patel (another internist in the same group) 22 months ago arrives for Dr. Alvarez and refuses to sign the HIPAA Notice of Privacy Practices (NPP) receipt while asking you to explain risks for next week’s endoscopy; (3) The same patient asks whether their Living Will or Durable Power of Attorney names their spouse as decision-maker and why an Assignment of Benefits (AOB) is needed; and (4) Dr. Alvarez falls 25 minutes behind while a second patient misses their appointment entirely and a coworker suggests deleting the no-show to tidy the grid. Deliver exact calculations and workflow actions.',
      stimulus: '8-hr Modified Wave (2 @ :00, 1 @ :30) + 4/50 no-shows | Same-group internist 22 mo ago + NPP refusal + endoscopy consent | Living Will vs POA + AOB | 25-min delay + no-show deletion.',
      taskParts: [
        'Calculate Dr. Alvarez’s daily Modified Wave appointment capacity and the clinic’s exact no-show rate, plus state the first step in building next month’s Appointment Matrix.',
        'Classify the returning patient as New or Established under the 3-year rule, resolve the NPP signature refusal, and address the endoscopy informed consent request.',
        'Distinguish Living Will, Durable Healthcare POA, and Assignment of Benefits, and specify exact actions for the 25-minute provider delay and the coworker’s suggestion to delete the no-show.',
      ],
      planningFrame: [
        { step: '1. Scheduling Math & Matrix', guidance: 'Modified Wave daily capacity = (2 + 1) × 8 hours = 24 appointments/day! Clinic No-Show Rate = (4 / 50) × 100% = 8.0%! Appointment Matrix Step 1 = ALWAYS block out UNAVAILABLE provider times (hospital rounds, meetings, lunch, PTO, holidays) FIRST before opening any patient slots.' },
        { step: '2. 3-Year Rule, NPP & Consent', guidance: '22 months (< 36 months / 3 years) since seeing another physician of the SAME specialty in the SAME group -> ESTABLISHED Patient! NPP Refusal -> document "NPP provided; patient declined to sign" in the EHR and STILL proceed with care (never turn away!). Endoscopy Informed Consent -> exclusively the PERFORMING PHYSICIAN’S legal duty; alert Dr. Alvarez rather than explaining procedural risks.' },
        { step: '3. Advance Directives, AOB & Flow', guidance: 'Durable Power of Attorney for Healthcare (Healthcare Proxy) names the spouse as surrogate decision-maker; Living Will states specific medical treatment wishes. Assignment of Benefits (AOB) authorizes the insurer to pay claim benefits DIRECTLY to the clinic. 25-min delay -> proactively notify lobby patients (zero PHI!) with wait estimate, alternate provider, or free reschedule options. No-show -> NEVER delete! Mark "No-Show" in the EHR and document outreach attempts to defend against abandonment claims.' },
      ],
      sampleOutline: [
        'Capacity, KPIs & Matrix: Dr. Alvarez’s Modified Wave template supports (2 + 1) × 8 = 24 appointments per day, and 4 no-shows out of 50 scheduled visits yields an 8.0% no-show rate. Next month’s Appointment Matrix must begin by blocking all unavailable provider times (meetings, rounds, lunch, PTO) before opening slots.',
        'Classification, NPP & Consent: Because the patient saw an internist in the same group 22 months ago (under the 3-year / 36-month threshold), register them as an Established Patient and verify demographic/insurance changes. Document their refusal to sign the HIPAA NPP acknowledgment and proceed normally with check-in; refer all endoscopy risk/benefit questions to the performing physician because obtaining informed consent cannot be delegated.',
        'Legal Forms & Patient Flow: Explain that a Durable Healthcare Power of Attorney names the spouse as surrogate decision-maker whereas a Living Will states treatment preferences, and that the AOB directs insurance reimbursement straight to the clinic. Update lobby patients proactively regarding the 25-minute delay without sharing clinical PHI, and keep the missed visit documented as a "No-Show" with outreach logs rather than deleting it from the EHR.',
      ],
      commonPitfalls: [
        'Classifying the returning patient as "New" simply because they switched physicians within the same specialty group.',
        'Turning the patient away for declining to sign the NPP receipt or deleting the no-show entry from the schedule.',
      ],
      successCriteria: [
        '24 daily Modified Wave slots, 8.0% no-show rate, and blocking unavailable provider times first are exact.',
        'Established patient classification, documenting NPP refusal while still treating, and physician informed consent duty are exact.',
        'Durable Healthcare POA vs. Living Will, AOB direct payer payment, proactive delay update, and retaining/documenting the no-show are exact.',
      ],
    },
    {
      id: 'cmaa-ws-03-ehr-hipaa-safety-inventory',
      title: 'Workshop 3: HIPAA 30-Day Access, Subpoenas, 60-Day Breach (>= 500), Addenda & Inventory ROP',
      chapterId: 'cmaa-ch-03',
      unitId: CMAA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Conduct a quarterly compliance and operations audit addressing four clinic incidents: (1) A patient with a $240 overdue balance requests an electronic copy of their chart while an attorney faxes an unsigned subpoena duces tecum for another patient’s records; (2) An unencrypted backup drive holding 560 local patients’ ePHI goes missing from an unlocked closet before a shredding vendor even signed a BAA; (3) A receptionist discovers an incorrect phone entry in a finalized EHR encounter note and asks whether to delete the entry; and (4) A coughing febrile walk-in arrives at reception while inventory shows 150 exam-table paper rolls on hand (daily usage = 25 rolls, vendor lead time = 5 days, safety stock = 35 rolls, par level = 300 rolls). Deliver complete compliance actions and calculations.',
      stimulus: 'Unpaid $240 ROI + attorney subpoena | 560-patient unencrypted drive + no BAA | Finalized EHR typo | Coughing walk-in + 150 rolls (25/d, 5d lead, 35 safety, 300 par).',
      taskParts: [
        'Resolve both ROI demands (patient access timeline, unpaid-balance rule, fee limit, and subpoena escalation) and classify the missing-drive safeguards violated.',
        'State exact HITECH Breach Notification recipients and deadlines for 560 individuals, the BAA mandate, and the compliant EHR correction procedure.',
        'Specify CDC waiting-room respiratory precautions, calculate the exact Reorder Point (ROP) and order quantity to reach Par Level, and state whether a reorder is due today.',
      ],
      planningFrame: [
        { step: '1. ROI Access & Subpoena', guidance: 'Patient’s own record request -> HIPAA 30-Day Right of Access (45 CFR 164.524): provide electronic copy within <= 30 calendar days (one written 30-day extension max), cost-based fee ONLY (no retrieval fee), and NEVER withhold records over the $240 unpaid balance! Attorney-issued subpoena duces tecum (not a judge-signed court order) -> do NOT release automatically; verify patient authorization or satisfactory legal notice assurances and escalate immediately to the Privacy Officer.' },
        { step: '2. Breach (>= 500), BAA & Addendum', guidance: 'Unlocked closet = Physical Safeguard failure; unencrypted drive = Technical Safeguard failure! Hiring a shredding vendor without a signed BAA violates HIPAA/HITECH (execute BAA BEFORE vendor touches PHI!). Breach of 560 local individuals (>= 500 threshold!) -> notify ALL 560 affected individuals, HHS OCR, AND prominent local MEDIA within <= 60 CALENDAR DAYS of discovery! Finalized EHR error -> NEVER delete! Append a dated, time-stamped, signed ADDENDUM preserving original note and audit trail.' },
        { step: '3. Lobby Infection Control & ROP Math', guidance: 'Coughing febrile walk-in -> CDC Respiratory Hygiene/Cough Etiquette: offer surgical mask immediately, hand sanitizer, separate >= 3–6 ft or escort straight into a private exam room! Inventory math: Reorder Point ROP = (25 rolls/day × 5-day lead time) + 35 safety stock = 125 + 35 = 160 rolls! Current stock (150 rolls) is BELOW ROP (160) -> REORDER TODAY! Order Qty to reach Par (300) = 300 - 150 = 150 rolls (and rotate FIFO on delivery).' },
      ],
      sampleOutline: [
        'ROI & Legal Compliance: Fulfill the patient’s electronic record copy within 30 calendar days at a reasonable cost-based fee only—never withhold records because of the $240 unpaid balance. Escalate the attorney subpoena duces tecum to the Privacy Officer to verify valid authorization or HIPAA legal notice assurances before any release.',
        'Breach Notification, BAA & Addenda: The stolen unencrypted drive in an unlocked room reflects both Physical and Technical safeguard failures, and no shredding vendor may handle PHI without a signed BAA. Because 560 local individuals (>= 500) are impacted, notify affected patients, HHS, and prominent local media within 60 calendar days of discovery. Correct the finalized EHR typo solely via a signed, dated addendum without deleting the original entry.',
        'Waiting-Room Safety & Inventory Control: Implement CDC Respiratory Hygiene immediately by offering a surgical mask, hand sanitizer, and rapid rooming/isolation. Computing Reorder Point = (25 × 5) + 35 = 160 rolls shows current stock (150 rolls) has dropped below ROP, requiring an immediate order of 300 - 150 = 150 rolls to restore the 300-roll Par Level using FIFO rotation.',
      ],
      commonPitfalls: [
        'Holding the patient’s chart for the $240 balance or failing to notify prominent local media for a 560-patient breach.',
        'Calculating ROP without safety stock (125 instead of 160) and falsely concluding 150 rolls does not require reordering today.',
      ],
      successCriteria: [
        '30-day access rule, zero unpaid-balance hold, and Privacy Officer subpoena escalation are exact.',
        '60-day notice to patients + HHS + local media (>= 500), mandatory pre-access BAA, and signed EHR addendum are exact.',
        'Mask/isolation cough etiquette, ROP = 160 rolls, immediate reorder triggered (150 < 160), and 150-roll order quantity to Par 300 are exact.',
      ],
    },
    {
      id: 'cmaa-ws-04-revenue-cycle-reconciliation',
      title: 'Workshop 4: COB Birthday Rule, POS Cost-Sharing & GFE Math, Medicare ABN & Day-Sheet Proof',
      chapterId: 'cmaa-ch-04',
      unitId: CMAA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Execute four front-office revenue-cycle and end-of-day reconciliation scenarios: (1) A dependent child is covered under Dad (born November 8, 1980) and Mom (born March 15, 1984), while an in-network PPO adult has a visit with $420 billed charge, $300 allowed amount, $100 remaining deductible, 20% coinsurance, and $500 remaining OOP max; (2) An uninsured self-pay patient receives a $750 Good Faith Estimate but is billed $1,180, while an Original Medicare patient requests a non-covered routine screening lab expected to be denied; (3) Day-end totals show Previous A/R $25,000, Daily Charges $4,850, Daily Payments $3,100, and Contractual Adjustments $750, alongside a $200 imprest petty cash box holding $62.50 cash and $137.50 in signed receipts; and (4) Monthly A/R totals $120,000 with $18,000 aged over 90 days and average daily charges of $4,000. Deliver every exact figure and compliance step.',
      stimulus: 'COB Dad 11/8/80 vs Mom 3/15/84 | PPO $420 billed/$300 allowed/$100 ded/20% | GFE $750 vs $1,180 + Medicare ABN | Day Sheet $25k+$4,850-$3,100-$750 + $200 petty cash | $120k A/R ($18k >90d, $4k/d).',
      taskParts: [
        'Determine the primary payer under the COB Birthday Rule and compute exact contractual write-off and total PPO patient responsibility.',
        'Evaluate No Surprises Act GFE dispute eligibility (variance vs. threshold and filing window) and detail valid Medicare ABN (CMS-R-131) timing and required content.',
        'Compute exact Ending A/R, petty cash replenishment check amount, percent of A/R > 90 days, and Days in A/R.',
      ],
      planningFrame: [
        { step: '1. COB & POS Math', guidance: 'Birthday Rule uses calendar MONTH & DAY ONLY (ignore birth year!): March 15 < November 8 -> MOM’S plan is PRIMARY! PPO Contractual Write-Off = Billed $420 - Allowed $300 = $120 (NEVER balance-bill!). Patient POS Responsibility = $100 deductible + 20% of ($300 - $100 = $200) = $100 + $40 = $140 total (under $500 OOP max remaining).' },
        { step: '2. GFE Dispute & Medicare ABN', guidance: 'Self-pay bill $1,180 - GFE $750 = $430 variance (>= $400 federal threshold!) -> Patient IS ELIGIBLE for No Surprises Act Patient-Provider Dispute Resolution within 120 calendar days! Medicare expected denial -> issue Form CMS-R-131 (ABN) BEFORE service listing exact test, specific reason for expected denial, estimated cost, and Options 1/2/3 for patient signature (never blanket or retroactive!).' },
        { step: '3. Day Sheet, Petty Cash & A/R KPIs', guidance: 'Day-Sheet Balance Proof: Ending A/R = $25,000 + $4,850 - $3,100 - $750 = $26,000! Petty Cash Check: $62.50 cash + $137.50 receipts = $200.00 (balanced!) -> write replenishment check for $137.50! A/R > 90 Days % = ($18,000 / $120,000) × 100% = 15.0%! Days in A/R = $120,000 / $4,000 = 30.0 days!' },
      ],
      sampleOutline: [
        'COB & Point-of-Service Collection: Under the Birthday Rule (month and day only), Mom’s policy (March 15) is primary over Dad’s (November 8). For the PPO visit, write off the $120 contractual adjustment ($420 - $300) and collect $140 from the patient ($100 deductible + 20% × $200 post-deductible allowed balance).',
        'No Surprises Act GFE & Medicare ABN: Because the $1,180 final self-pay bill exceeds the $750 Good Faith Estimate by $430 (>= $400 threshold), the patient qualifies for federal dispute resolution within 120 calendar days. For the Original Medicare screening test, obtain a signed, specific Form CMS-R-131 (ABN) detailing the test, expected denial reason, estimated cost, and three options BEFORE performing the draw.',
        'Financial Reconciliation & A/R KPIs: The Day-Sheet proof verifies Ending A/R = $25,000 + $4,850 - $3,100 - $750 = $26,000. The $200 imprest petty cash fund balances ($62.50 cash + $137.50 vouchers) and requires a $137.50 replenishment check. Monthly metrics show 15.0% of A/R aged over 90 days ($18,000 / $120,000) and a healthy 30.0 Days in A/R ($120,000 / $4,000).',
      ],
      commonPitfalls: [
        'Selecting Dad’s plan as primary based on birth year 1980 or calculating 20% coinsurance on the full $300 allowed amount ($160 instead of $140).',
        'Adding the $750 contractual adjustment to Ending A/R ($27,500) instead of subtracting it ($26,000).',
      ],
      successCriteria: [
        'Mom’s plan primary (March 15), $120 contractual write-off, and $140 PPO patient responsibility are exact.',
        '$430 GFE variance (>= $400, 120-day dispute window) and pre-service specific CMS-R-131 ABN criteria are exact.',
        '$26,000 Ending A/R, $137.50 petty cash replenishment, 15.0% A/R > 90 days, and 30.0 Days in A/R are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cmaa-fc-01', unitId: CMAA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Primary Care, Urgent Care, Emergency Department, PCMH, ACO, and Telehealth verification steps.', back: 'Primary = longitudinal gatekeeper; Urgent = non-emergent acute; ED = life/limb (EMTALA); PCMH = team primary care; ACO = multi-provider shared savings; Telehealth = verify 2 IDs + physical address + private room + consent.' },
    { id: 'cmaa-fc-02', unitId: CMAA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast -ectomy, -otomy, and -ostomy, and state The Joint Commission Do-Not-Use abbreviation & zero rules.', back: '-ectomy = removal, -otomy = incision, -ostomy = permanent opening; Joint Commission bans U, IU, QD, QOD, MS/MSO4/MgSO4, trailing zeros (5.0 mg -> 5 mg), and missing leading zeros (.5 mg -> 0.5 mg).' },
    { id: 'cmaa-fc-03', unitId: CMAA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize active listening, open vs. closed questions, empathy vs. sympathy, and lobby de-escalation steps.', back: 'Open-ended explores narratives, closed verifies facts; Empathy validates feelings objectively without pity (sympathy); De-escalate with calm lowered voice, uninterrupted listening, validation, private space, and clear action steps.' },
    { id: 'cmaa-fc-04', unitId: CMAA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall ADA qualified interpreter rules, Teach-Back health literacy, and the exact two ADA service-animal questions.', back: 'Provide qualified medical interpreters FREE to patient, speak directly TO the patient (never use minors); Teach-Back asks patients to restate instructions; Service animal = ONLY 2 questions (disability need? trained task?), never demand ID/vest.' },
    { id: 'cmaa-fc-05', unitId: CMAA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State front-desk telephone etiquette, red-flag emergency escalation, and all 7 required phone message elements.', back: 'Answer <= 3 rings, state clinic + name + offer help, ask permission BEFORE hold & check back 30–60 s; Red flags (chest pain/SOB/stroke/bleed/anaphylaxis/suicide) -> immediate 911 + clinical alert; Log date/time, name+DOB, phone, caller, reason, action, initials.' },
    { id: 'cmaa-fc-06', unitId: CMAA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Stream, Wave, Modified Wave, Cluster, Open-Hours, and Double-Booking scheduling methodologies.', back: 'Stream = fixed individual clock times; Wave = 3–4 at top of hour (:00); Modified Wave = staggered (:00 & :30) + catch-up buffer; Cluster = same visit-type blocks; Open-Hours = walk-in; Double-Booking = identical slot (emergencies/planned overlap only).' },
    { id: 'cmaa-fc-07', unitId: CMAA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain Appointment Matrix Step 1, same-day buffers, Recall/Tickler systems, Waitlists, and Utilization %.', back: 'Matrix Step 1 = block UNAVAILABLE provider times (meetings, rounds, lunch, PTO) FIRST; Same-day buffers absorb urgent calls; Recall/Tickler triggers proactive follow-ups; Waitlist backfills cancellations; Utilization = (Completed / Available) × 100%.' },
    { id: 'cmaa-fc-08', unitId: CMAA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the 3-Year New vs. Established rule, Red Flags photo ID check, insurance card scanning, and lobby sign-in privacy.', back: 'New Patient = NO professional service from same specialty/group within past 3 YEARS (36 months); Verify 2 IDs + legal name + photo ID (Red Flags Rule); Scan FRONT & BACK of insurance cards; Confirm changes every established visit; Use peel-off sign-in sheets.' },
    { id: 'cmaa-fc-09', unitId: CMAA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate General vs. Informed Consent, AOB, NPP signature refusal, Living Will, and Durable Healthcare POA.', back: 'General = routine care vs. Informed = physician discloses risks/alternatives; AOB = insurer pays clinic directly; NPP refusal = document refusal & STILL provide care; Living Will = treatment wishes vs. Durable POA = named surrogate.' },
    { id: 'cmaa-fc-10', unitId: CMAA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall proper management of late arrivals, no-show EHR documentation, provider delays, and no-show rate math.', back: 'Late arrivals -> check grace policy (10–15 min) & clinician; NEVER delete no-shows (document missed visit + outreach for legal defense); Delay >= 15–20 min -> proactive update + options (no PHI); No-Show % = (No-Shows / Total Scheduled) × 100%.' },
    { id: 'cmaa-fc-11', unitId: CMAA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast EMR vs. EHR interoperability, document scanning QA rules, SOAP sections, and patient portal boundaries.', back: 'EMR = single-clinic digital chart vs. EHR = interoperable record shared via HIE (HL7/FHIR); Scan QA = check 2 IDs on EVERY page + legibility before shredding; SOAP = Subjective/Objective/Assessment/Plan; Portal = non-urgent admin handled, clinical routed.' },
    { id: 'cmaa-fc-12', unitId: CMAA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State HIPAA TPO exemptions, 30-Day Patient Right of Access rules, unpaid-balance prohibition, and Subpoena handling.', back: 'TPO (Treatment/Payment/Operations) needs NO authorization; Patient Access = <= 30 calendar days (+1 written 30-day ext), cost-based fee only, NEVER hold for unpaid bills; Judge Court Order = mandatory vs. Attorney Subpoena = escalate to Privacy Officer.' },
    { id: 'cmaa-fc-13', unitId: CMAA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate HIPAA Administrative, Physical, and Technical Safeguards, BAA rules, and HITECH 60-Day Breach Notice.', back: 'Admin = policies/training/risk analysis; Physical = locks/privacy screens; Technical = unique logins/auto-logoff/encryption/audit logs; Vendors need signed BAA first; Breach <= 60 days (>= 500 = Patients + HHS + Local Media; < 500 = annual HHS log).' },
    { id: 'cmaa-fc-14', unitId: CMAA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize record ownership, retention floors, paper vs. EHR error correction, audit trails, and secure destruction.', back: 'Facility owns record / patient owns info access; Follow LONGEST retention (HIPAA >= 6 yrs, Minors >= majority+); Paper = single line + date/initials; EHR = signed dated ADDENDUM (never delete!); Destroy = cross-cut shred + BAA + Certificate of Destruction.' },
    { id: 'cmaa-fc-15', unitId: CMAA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall waiting-room cough etiquette, OSHA HazCom/8h-24h reporting, RACE/PASS, ergonomics, and Supply Reorder Point.', back: 'Coughing patient -> mask + hand hygiene + separate; HazCom = 16-section SDS accessible to all; OSHA report = 8 hr fatality / 24 hr hosp; Fire = RACE & PASS (aim base); Ergonomics = eye-level monitor + headset; FIFO; ROP = (Daily × Lead) + Safety Stock.' },
    { id: 'cmaa-fc-16', unitId: CMAA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Referral vs. Prior Authorization, the COB Birthday Rule, and Medicaid’s payer-priority position.', back: 'Verify eligibility 24–48 hr prior (270/271); Referral = PCP order for specialist vs. Prior Auth = PAYER approval for costly tests/procedures; COB Birthday Rule = calendar MONTH & DAY ONLY (never birth year!); Medicaid = ALWAYS payer of last resort.' },
    { id: 'cmaa-fc-17', unitId: CMAA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare HMO, PPO, POS, EPO, Medicare Parts A–D, TRICARE vs. CHAMPVA, and Workers’ Compensation billing rules.', back: 'HMO(Ref/In), PPO(NoRef/In+Out), POS(Ref/In+Out), EPO(NoRef/In); Medicare A=Hospital, B=Outpatient(80/20), C=Advantage, D=Rx; TRICARE=military vs. CHAMPVA=disabled/deceased vet family; Workers’ Comp = separate account & NEVER bill patient.' },
    { id: 'cmaa-fc-18', unitId: CMAA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the exact POS patient-responsibility calculation sequence, contractual write-off, and No Surprises Act GFE rules.', back: 'Write off Billed - Allowed (no in-network balance billing); Patient = Copay + Ded + Coins% × (Allowed - Copay - Ded), capped at remaining OOP Max; Uninsured/self-pay GFE <= 1 bus day (3–9d) / <= 3 bus days (>= 10d); Bill >= $400 over GFE -> 120-day dispute.' },
    { id: 'cmaa-fc-19', unitId: CMAA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast ICD-10-CM, CPT, and HCPCS Level II, clean claim scrubbing, and Medicare ABN (CMS-R-131) validity rules.', back: 'ICD-10-CM = Diagnosis (WHY), CPT = Procedures/E&M (WHAT), HCPCS II = drugs/DME/supplies; Link diagnosis pointers; Clean claim passes first pass; ABN (CMS-R-131) = BEFORE service, specific service/reason/cost + 3 options, NO blanket or retroactive ABNs.' },
    { id: 'cmaa-fc-20', unitId: CMAA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recall Day-Sheet Balance Proof, Imprest Petty Cash reconciliation, Credit Balance refunds, and A/R Aging KPIs.', back: 'End A/R = Prev A/R + Charges - Payments - Adjustments; Restrictive check endorsement; Exclude float from deposit; Petty Cash = Cash + Vouchers = Imprest; Refund verified credit balances promptly; Net Coll = Pay/(Chg-Adj); Days in A/R = Total A/R / Daily Chg.' },
  ];

  const memoryAids = [
    {
      id: 'cmaa-aid-01',
      unitId: CMAA_UNITS[0].id,
      title: 'D1 Memory Anchor: "PCMH=Team · ACO=Savings · 0.5 YES / 5.0 NO · Interpreter=FREE/Direct · ADA=2 Qs · RedFlags=911"',
      content: 'Parse suffixes first (-ectomy remove, -otomy cut, -ostomy opening); Ban U/IU/QD/QOD/MS; De-escalate with calm low voice + validate + privacy; Teach-Back verifies literacy; Phone <= 3 rings, ask BEFORE hold, log all 7 fields.',
    },
    {
      id: 'cmaa-aid-02',
      unitId: CMAA_UNITS[1].id,
      title: 'D2 Memory Anchor: "Matrix=Block First · Wave=:00 / ModWave=:00+:30 · New=>3 Yrs · AOB=DirectPay · NEVER Delete No-Show"',
      content: 'Cluster = same visit type; 2 IDs + photo ID (Red Flags) + scan front/back of insurance card; Informed consent = MD; NPP refusal = document & STILL treat; Living Will (wishes) vs. Durable POA (proxy); Delay >= 15–20 min -> proactive update.',
    },
    {
      id: 'cmaa-aid-03',
      unitId: CMAA_UNITS[2].id,
      title: 'D3 Memory Anchor: "TPO=NoAuth · Access≤30d (No Hold) · Breach≤60d (≥500=HHS+Media) · EHR=Addendum · ROP=Daily×Lead+Safety"',
      content: 'EMR = single clinic vs. EHR = interoperable HIE; 2 IDs on every scanned page; Admin(policy)/Phys(locks)/Tech(logins+encrypt); BAA before vendor access; HIPAA >= 6 yrs; Paper=single line; Fire=RACE/PASS; OSHA 8h fatality/24h hosp.',
    },
    {
      id: 'cmaa-aid-04',
      unitId: CMAA_UNITS[3].id,
      title: 'D4 Memory Anchor: "Ref=PCP / PA=Payer · Birthday=Month/Day · Medicaid=Last · Ded->Coins->OOP · GFE≥$400 · ABN=Before · EndAR=Prev+Chg-Pay-Adj"',
      content: 'HMO(Ref/In), PPO(NoRef/Out), POS(Ref/Out), EPO(NoRef/In); Medicare A=Hosp, B=Out(80/20), C=Adv, D=Rx; WC = separate/$0 patient; ICD-10=WHY, CPT=WHAT; Petty Cash = Cash+Vouchers = Imprest; Refund credit balances; Work A/R > 90 days.',
    },
  ];

  const topicDiagnosticRoutes = CMAA_TOPICS.map((t) => {
    const unit = CMAA_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cmaa-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = CMAA_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cmaa-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted NHA CMAA items.`,
    };
  });

  const spacedReviewPlans = CMAA_UNITS.map((u, idx) => ({
    id: `cmaa-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = CMAA_UNITS.map((u, idx) => ({
    id: `cmaa-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cmaa-diag-0${idx + 1}-${['foundations-communication', 'scheduling-patient-intake', 'records-ehr-compliance-safety', 'revenue-cycle-front-office'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cmaa-ladder-foundation',
      title: 'Ladder 1: Core Front-Office Foundations — Delivery Models, Scheduling Types, HIPAA Basics & Payers (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cmaa-ladder-applied',
      title: 'Ladder 2: Applied Administrative Workflows — Capacity Math, ROI/Breach Rules, COB & POS Collections (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cmaa-ladder-mastery',
      title: 'Ladder 3: Multi-Step Front-Office Judgment — Emergency Escalation, Subpoenas, ABN/GFE & Day-Sheet Proof (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of CMAA_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `cmaa-form-${fIdx + 1}`,
      title: `NHA CMAA Timed Practice Form ${fIdx + 1} (100 Items · 120 Min)`,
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

module.exports = { buildCmaaStudyLayers };

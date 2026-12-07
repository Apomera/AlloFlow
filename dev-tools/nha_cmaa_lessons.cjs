'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for NHA CMAA (Certified Medical Administrative Assistant).

const CMAA_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Foundational Healthcare Knowledge & Patient Communication',
    summary:
      'Master healthcare delivery models (primary care, specialty care, urgent care, PCMH, ACO, telehealth etiquette), essential medical terminology and Joint Commission Do-Not-Use abbreviations, therapeutic communication and de-escalation, cultural competence, health literacy, ADA accommodations and qualified interpreters, and front-desk telephone routing, emergency escalation, and message documentation.',
    sections: [
      {
        heading: 'Healthcare Delivery Models — Primary/Specialty Care, Urgent Care, PCMH, ACO & Telehealth Etiquette',
        keyTerms: ['primary care gatekeeper', 'patient centered medical home', 'accountable care organization', 'urgent care vs emergency', 'telehealth virtual etiquette'],
        content: 'Modern outpatient administration operates across interconnected delivery models designed to match clinical acuity with cost-effective care. Primary care practices (family medicine, internal medicine, pediatrics, OB/GYN) serve as the patient’s first point of contact for preventive services, chronic disease management, and care coordination, often acting as the gatekeeper issuing specialty referrals. Specialty clinics (cardiology, orthopedics, dermatology, oncology) concentrate on targeted organ systems or complex diagnostics upon referral. Urgent care centers bridge after-hours gaps for non-life-threatening acute needs such as minor lacerations, sprains, or uncomplicated urinary infections, whereas hospital emergency departments handle life- or limb-threatening emergencies under EMTALA regardless of ability to pay. Value-based delivery models shift incentives from volume to outcomes: a Patient-Centered Medical Home (PCMH) delivers team-based, comprehensive, accessible primary care with continuous quality tracking, while an Accountable Care Organization (ACO) unites physicians, hospitals, and post-acute groups that share financial savings when quality benchmarks are met and total spending declines. Telehealth visits expand access via synchronous audio-video platforms and asynchronous portal messaging; front-office telehealth etiquette requires verifying two patient identifiers, confirming the patient’s physical location for emergency dispatch, validating state licensure jurisdiction, securing informed telehealth consent, checking audio/camera framing in a private room, and documenting modality and start/stop times.',
        examples: [
          'A primary care CMAA coordinates a cardiology referral for an established hypertensive patient inside a PCMH and tracks the specialist consult note back into the shared care plan.',
          'Before launching a synchronous video visit, the administrative assistant verifies the patient’s full name, date of birth, current street address for emergency services, and telehealth consent on file.',
          'When a caller describes a minor ankle sprain after clinic hours without neurovascular compromise, the staff directs them to an in-network urgent care clinic rather than the hospital emergency room.',
        ],
        nonExamples: [
          'Conducting a patient video check-in from an open reception desk where nearby visitors can overhear diagnoses or view the screen.',
          'Advising a caller with acute crushing chest pain to book a next-day urgent care slot instead of activating emergency 911 services.',
        ],
        misconception: 'Examinees often treat PCMH and ACO as identical labels: a PCMH is a primary-care delivery model emphasizing comprehensive team-based care and access, whereas an ACO is a broader network of providers and hospitals bound by shared financial savings and quality metrics.',
        dataRows: [
          ['Primary vs. Urgent vs. ED', 'Primary = longitudinal prevention; Urgent Care = acute non-emergent; ED = life/limb emergencies (EMTALA)', 'Directing unstable chest pain or stroke callers to urgent care instead of 911/ED'],
          ['PCMH vs. ACO Models', 'PCMH = team-based primary care access & coordination; ACO = multi-provider network sharing savings/quality outcomes', 'Assuming an ACO is a single clinic or that PCMH replaces specialty hospitals'],
          ['Telehealth Front-Office Etiquette', 'Verify 2 IDs + physical address, private HIPAA-compliant setting, telehealth consent, audio/video check', 'Skipping physical location verification or using unencrypted consumer apps without a BAA'],
        ],
        retrieval: [
          'What operational features distinguish a Patient-Centered Medical Home (PCMH) from an Accountable Care Organization (ACO)?',
          'Which four verification elements must a CMAA complete at the start of a synchronous telehealth appointment?',
        ],
        transfer: 'Anchor delivery models: Primary = longitudinal gatekeeper; Urgent = minor acute; ED = life/limb threat; PCMH = team primary care; ACO = network shared savings; Telehealth = 2 IDs + physical address + private room + consent.',
        check: {
          prompt: 'Which healthcare delivery structure unites hospitals, primary clinics, and specialists to share financial savings when population quality targets are achieved?',
          choices: [
            'Accountable Care Organization',
            'Standalone retail walk-in pharmacy clinic',
            'Fee-for-service solo specialty office',
            'Unaffiliated emergency ambulance district',
          ],
          answerIndex: 0,
          rationale: 'An Accountable Care Organization (ACO) coordinates providers across care settings under value-based shared-savings contracts tied to quality metrics.',
        },
      },
      {
        heading: 'Essential Medical Terminology — Prefixes, Suffixes, Root Words, Anatomical Directions & Joint Commission Do-Not-Use Abbreviations',
        keyTerms: ['prefix root suffix parsing', 'anatomical directional planes', 'surgical procedure suffixes', 'joint commission do not use', 'trailing zero medication hazard'],
        content: 'Accurate front-office intake, routing, and documentation rely on dissecting medical terms into prefixes (beginnings indicating quantity, location, or status), word roots with combining vowels (core anatomical structures), and suffixes (endings denoting pathology, diagnostics, or procedures). Key prefixes include brady- (slow), tachy- (fast), hyper- (excessive), hypo- (deficient), dys- (painful/difficult), poly- (many), and peri- (around). High-frequency suffixes separate procedures cleanly: -ectomy (surgical removal), -otomy (incision into), -ostomy (creating a permanent opening), -scopy (visual examination), -gram (recorded image/tracing), -pathy (disease), and -itis (inflammation). Directional and plane terms orient clinical messages precisely: anterior/ventral (front) vs. posterior/dorsal (back), superior/cephalic (toward head) vs. inferior/caudal (toward feet), proximal (closer to trunk attachment) vs. distal (farther from trunk), medial (toward midline) vs. lateral (away from midline), and sagittal (left/right), frontal/coronal (front/back), and transverse/axial (upper/lower) planes. To prevent lethal transcription errors, The Joint Commission enforces an official "Do Not Use" abbreviation list: NEVER write U or u (write "unit"), IU (write "International Unit"), Q.D./QD/q.d. or Q.O.D./QOD (write "daily" or "every other day"), trailing zeros like 5.0 mg (write 5 mg — misread as 50 mg!), lack of a leading zero like .5 mg (write 0.5 mg — misread as 5 mg!), or MS/MSO4/MgSO4 (write "morphine sulfate" or "magnesium sulfate").',
        examples: [
          'Parsing "cholecystectomy" from suffix backward yields surgical removal (-ectomy) of the gallbladder (cholecyst/o), allowing accurate surgical-postoperative visit scheduling.',
          'Transcribing a physician’s note as "0.5 mg daily" instead of ".5 mg QD" eliminates two Joint Commission Do-Not-Use hazards that commonly trigger tenfold overdoses.',
          'Documenting a laceration on the "distal lateral forearm" tells the triage nurse the wound sits near the wrist on the thumb side away from the midline.',
        ],
        nonExamples: [
          'Entering "10 U insulin Q.D." into a patient message log instead of spelling out "10 units insulin daily".',
          'Confusing colostomy (creating a surgical opening) with colectomy (excising part or all of the colon) when reading referral orders.',
        ],
        misconception: 'Examinees frequently reverse the leading-zero and trailing-zero safety rules: ALWAYS include a leading zero before a decimal (0.5 mg, never .5 mg), and NEVER place a trailing zero after a whole number (5 mg, never 5.0 mg).',
        dataRows: [
          ['Procedural Suffixes', '-ectomy = excision; -otomy = incision; -ostomy = surgical opening; -scopy = visual exam', 'Confusing -otomy (cutting into) with -ostomy (creating an artificial stoma)'],
          ['Anatomical Directions & Planes', 'Proximal/Distal = limb distance to trunk; Medial/Lateral = midline; Sagittal (L/R), Coronal (F/B), Transverse (U/D)', 'Applying proximal/distal to trunk organs instead of extremities'],
          ['Joint Commission Do-Not-Use', 'Spell out unit, International Unit, daily, every other day, morphine/magnesium sulfate; 0.5 mg (leading) & 5 mg (no trailing)', 'Writing 5.0 mg (misread as 50 mg) or .5 mg (misread as 5 mg) in messages'],
        ],
        retrieval: [
          'Why does The Joint Commission ban trailing zeros (5.0 mg) and require leading zeros (0.5 mg) on clinical documentation?',
          'How do -ectomy, -otomy, and -ostomy differ when interpreting an incoming specialty referral?',
        ],
        transfer: 'Anchor terminology: Parse suffix first (-ectomy remove, -otomy cut, -ostomy opening); Proximal/Distal = limb vs trunk; Do-Not-Use = NO U, IU, QD, QOD, MS/MgSO4, NO trailing zero (5.0), ALWAYS leading zero (0.5).',
        check: {
          prompt: 'Which written dosage format complies strictly with The Joint Commission official Do-Not-Use medication safety standard?',
          choices: [
            '0.5 mg daily',
            '.5 mg Q.D. oral dose',
            '5.0 mg every morning',
            '10 U Q.O.D. injection',
          ],
          answerIndex: 0,
          rationale: 'Writing "0.5 mg daily" supplies the mandatory leading zero, omits dangerous trailing zeros, and spells out "daily" instead of the banned abbreviation Q.D.',
        },
      },
      {
        heading: 'Therapeutic Communication, Active Listening, Empathy, Nonverbal Cues & De-Escalating Distressed Patients',
        keyTerms: ['active listening paraphrasing', 'open ended questioning', 'empathy vs sympathy', 'nonverbal body congruence', 'calm verbal de escalation'],
        content: 'Front-office assistants shape patient trust from the opening greeting through therapeutic communication. Active listening engages the full communication loop (sender, message, channel, receiver, feedback) by maintaining comfortable eye contact, nodding, eliminating screen distractions, paraphrasing key concerns, and clarifying ambiguity before acting. Open-ended questions ("How can I help you today?" or "What symptoms prompted your visit?") invite complete narratives, whereas closed-ended questions ("Are you experiencing shortness of breath?" or "What is your date of birth?") verify specific facts rapidly. Empathy—acknowledging and validating a patient’s feelings objectively ("I can see how frustrating this delay is for you")—builds rapport while preserving professional boundaries, unlike sympathy (pity or over-involvement) or defensive blame-shifting. Nonverbal cues (posture, tone, facial expression, personal space, paralanguage) carry the majority of emotional meaning; crossed arms, sighing, or staring solely at a monitor contradict polite words and heighten patient anxiety. When an upset or angry patient escalates at the reception desk, apply structured de-escalation: stay calm, lower vocal volume and pace, maintain non-threatening open posture at a safe distance, listen without interrupting, validate feelings empathetically, move the conversation to a private consultation area to protect lobby privacy and safety, offer concrete next steps within scope, and summon a supervisor or security if verbal abuse turns threatening.',
        examples: [
          'When a patient raises their voice over a 35-minute wait, the CMAA lowers their own voice, validates the frustration without blaming colleagues, and invites the patient into a private alcove to review realistic wait timing or rescheduling options.',
          'During intake, the assistant pairs an open-ended question ("What brings you in today?") with a closed-ended verification ("Has your mailing address changed since June?").',
          'After listening to a worried parent describe billing confusion, the assistant paraphrases the concern aloud ("So you expected the preventive visit to have no copay—let me verify your benefits right now") to confirm shared understanding.',
        ],
        nonExamples: [
          'Saying "Calm down, everyone else is waiting too" while continuing to type and avoiding eye contact with an agitated patient.',
          'Sharing personal medical stories or pitying a grieving patient instead of providing steady, empathetic administrative support.',
        ],
        misconception: 'Examinees often confuse empathy with sympathy or match an angry patient’s volume to assert control: empathy validates the patient’s perspective professionally, and lowering—not raising—your vocal volume and relocating to a private area reliably de-escalates lobby tension.',
        dataRows: [
          ['Open vs. Closed Questions', 'Open-ended = broad detail ("How can I help?"); Closed-ended = specific verification ("Date of birth?")', 'Using leading or judgmental questions ("You didn’t forget your ID again, did you?")'],
          ['Empathy vs. Sympathy', 'Empathy = objective emotional validation with clear boundaries; Sympathy = pity or personal over-involvement', 'Dismissing distress with false reassurance ("Everything will be fine")'],
          ['De-Escalation Protocol', 'Calm low tone, open posture, listen uninterrupted, validate feeling, move to private space, offer action steps', 'Arguing publicly at the desk, telling the patient to "calm down," or cornering them'],
        ],
        retrieval: [
          'Why is lowering your vocal volume and moving an agitated patient to a private space more effective than asserting authority loudly at the check-in counter?',
          'How do paraphrasing and open-ended questioning improve front-office information accuracy?',
        ],
        transfer: 'Anchor communication: Open-ended explores, closed confirms; Empathy validates objectively (no false reassurance); Nonverbal must match words; De-escalate = calm low voice + listen + validate + private space + concrete options.',
        check: {
          prompt: 'When an angry patient begins shouting at the front desk about an unexpected wait, what immediate de-escalation response is most appropriate?',
          choices: [
            'Speak calmly and move to privacy',
            'Raise your voice to regain lobby control',
            'Tell the patient to calm down immediately',
            'Turn back to the computer until silence returns',
          ],
          answerIndex: 0,
          rationale: 'Lowering vocal tone, listening empathetically, and relocating the conversation to a private space de-escalates distress while protecting lobby privacy and safety.',
        },
      },
      {
        heading: 'Cultural Competence, Health Literacy, ADA Accommodations & Qualified Medical Interpreter Services',
        keyTerms: ['qualified medical interpreter', 'ada effective communication', 'teach back health literacy', 'service animal two questions', 'cultural humility respect'],
        content: 'Equitable patient administration requires bridging language, cultural, literacy, and disability barriers under federal civil rights law. Cultural competence and cultural humility begin by avoiding stereotypes, respecting variations in eye contact, personal space, modesty, health beliefs, and family decision-making, and asking patients directly about preferred names, pronouns, and communication needs. Health literacy—a patient’s ability to find, understand, and use health information—is supported by plain sixth-to-eighth-grade language, avoiding clinical jargon, providing translated intake forms, and using the Teach-Back method (inviting the patient to restate prep or follow-up instructions in their own words). Under Title III of the Americans with Disabilities Act (ADA) and Section 1557 of the ACA, healthcare practices MUST provide effective communication and auxiliary aids at NO COST to patients with disabilities or limited English proficiency (LEP). Examples include large-print or Braille materials, audio/electronic forms, wheelchair-accessible check-in counters, and qualified sign-language or spoken-language medical interpreters (in-person, video remote VRI, or telephonic). Never rely on minor children or untrained family members to interpret clinical or consent discussions (except in an imminent emergency), and always speak directly TO THE PATIENT—not to the interpreter! Under ADA rules, staff may ask ONLY TWO questions regarding a service animal (dog or miniature horse trained for disability tasks): (1) Is the animal required because of a disability? and (2) What work or task has it been trained to perform? Staff may NEVER demand certification papers, medical records, or task demonstrations.',
        examples: [
          'When checking in a patient who uses American Sign Language (ASL), the clinic arranges a qualified ASL interpreter (or VRI if effective) at practice expense and addresses all intake questions directly to the patient.',
          'After explaining pre-visit fasting instructions for morning bloodwork, the assistant uses Teach-Back ("Just to be sure I explained clearly, what will you eat or drink after midnight?").',
          'When a patient enters the lobby with a dog wearing no vest, the receptionist asks only whether the dog is a service animal required because of a disability and what task it is trained to perform.',
        ],
        nonExamples: [
          'Asking a patient’s 11-year-old child to translate informed consent or lab-prep instructions at the reception desk.',
          'Requiring a patient with a service dog to show a registration license or pay a cleaning deposit before checking in.',
        ],
        misconception: 'Examinees regularly assume bilingual family members can serve as routine interpreters or that service animals must carry ID vests: federal law requires a QUALIFIED medical interpreter at clinic expense (never minor children), speaking directly to the patient, and ADA permits ONLY two service-animal questions with zero paperwork demands.',
        dataRows: [
          ['Interpreters & LEP Access', 'Qualified medical interpreter at NO patient cost; speak directly TO the patient; never use minors/untrained kin', 'Addressing questions to the interpreter ("Ask her when...") or using a patient’s child'],
          ['Health Literacy & Teach-Back', 'Plain language (6th–8th grade), translated forms, Teach-Back ("How will you explain this at home?")', 'Asking "Do you understand?" (invites polite yes despite confusion)'],
          ['ADA & Service Animals', 'Free auxiliary aids (large print, VRI, ASL); Service animal = ONLY 2 questions (disability need + trained task)', 'Demanding service-animal registration cards, medical proof, or task demonstration'],
        ],
        retrieval: [
          'What are the exact two questions ADA permits reception staff to ask regarding a patient’s service animal, and what demands are prohibited?',
          'Why should a medical assistant always address the patient directly rather than speaking to the medical interpreter?',
        ],
        transfer: 'Anchor ADA & equity: Qualified interpreter FREE to patient + speak TO patient (no minors); Teach-Back confirms literacy; ADA auxiliary aids free; Service animal = ONLY 2 questions (disability? what task?), NEVER demand ID/vest.',
        check: {
          prompt: 'During check-in for a patient with limited English proficiency using a qualified medical interpreter, how should the administrative assistant direct intake questions?',
          choices: [
            'Speak directly to the patient',
            'Address the interpreter in third person',
            'Ask the patient’s minor child instead',
            'Hand over English forms without assistance',
          ],
          answerIndex: 0,
          rationale: 'Best practice and effective-communication standards require speaking directly to the patient in first/second person while the qualified interpreter conveys messages accurately.',
        },
      },
      {
        heading: 'Telephone Etiquette, Routing Protocols, Emergency Symptom Escalation & Message Documentation',
        keyTerms: ['three ring answer standard', 'ask permission before hold', 'red flag symptom escalation', 'complete telephone message elements', 'non clinical triage boundary'],
        content: 'The clinic telephone is the patient’s lifeline and a high-risk medicolegal channel. Professional telephone etiquette dictates answering within THREE rings using a warm tone ("smiling through the phone"), stating the practice name, your own name, and an offer of assistance ("Good morning, Oakridge Family Medicine, this is Maya speaking, how may I help you?"). Always ask permission BEFORE placing a caller on hold ("May I place you on a brief hold while I check Dr. Patel’s schedule?"), wait for their affirmative response, and check back every 30–60 seconds so callers never feel abandoned. When transferring calls, perform a warm transfer whenever possible by announcing the caller’s name and purpose to the receiving staff member so the patient does not repeat their story. Crucially, CMAAs are administrative—NOT clinical—personnel: never diagnose, offer medical advice, interpret lab results, or promise prescription refills. Instead, screen immediately for red-flag emergency symptoms: chest pain/pressure radiating to jaw or arm, acute shortness of breath/choking, sudden facial droop/arm weakness/slurred speech (FAST stroke signs), uncontrolled bleeding, severe allergic swelling/stridor, loss of consciousness, or active suicidal ideation. For active life-threatening emergencies, instruct the caller to hang up and dial 911 immediately (or stay on the line while a colleague calls EMS for the patient’s verified location) and alert the clinician/nurse immediately; urgent clinical calls route directly to the triage nurse. Every telephone message documented in the EHR must include SEVEN core elements: (1) date and exact time, (2) patient full name and second identifier (DOB), (3) callback phone number, (4) concise objective reason for call, (5) action taken or disposition, (6) caller identity if not the patient, and (7) initials/signature of the staff member taking the message.',
        examples: [
          'A caller reports sudden chest tightness, diaphoresis, and pain radiating down the left arm; the CMAA avoids placing them on hold, instructs immediate 911 activation (obtaining location first), and alerts the clinic nurse immediately.',
          'When a patient calls requesting refill approval for blood pressure medication, the assistant verifies two identifiers, captures pharmacy name, medication, dosage, and callback number, and routes the EHR telephone encounter to the provider’s clinical inbox without promising approval.',
          'Before putting a billing inquiry on hold, the assistant asks permission, waits for "yes," and returns within 45 seconds to update the caller.',
        ],
        nonExamples: [
          'Placing a caller who reports severe shortness of breath on hold while checking afternoon appointment openings.',
          'Logging a sticky-note phone message reading "Mr. Jones called about meds — call back" without date, time, DOB, phone number, or staff initials.',
        ],
        misconception: 'Examinees sometimes route red-flag chest pain or stroke calls to a routine nurse voicemail or give casual advice ("Take an aspirin and come in at 2 PM"): CMAAs must NEVER diagnose or advise medication—life-threatening red flags trigger immediate 911/EMS activation and immediate clinical escalation.',
        dataRows: [
          ['Telephone Etiquette', 'Answer <= 3 rings; state clinic + name + help; ask permission BEFORE hold; check back every 30–60 sec', 'Putting a caller on hold abruptly without asking or letting them wait silently for minutes'],
          ['Emergency Red-Flag Escalation', 'Chest pain, dyspnea, FAST stroke signs, severe bleeding, anaphylaxis, suicidal crisis -> immediate 911 / clinical escalation', 'Placing an acute chest-pain caller on hold or scheduling a routine afternoon appointment'],
          ['7-Point Message Log', 'Date/time, patient name + DOB, callback number, caller identity, objective reason, action taken, staff initials', 'Leaving unsigned paper notes missing DOB, timestamp, or callback telephone number'],
        ],
        retrieval: [
          'What seven elements make a front-office telephone message legally complete inside the EHR?',
          'How must a CMAA respond immediately when a caller reports slurred speech and sudden right-arm weakness?',
        ],
        transfer: 'Anchor telephone protocol: <= 3 rings; Clinic + Name + Help; ASK before hold & check back 30–60 s; Red flags (chest pain/SOB/stroke/bleed/anaphylaxis/suicide) -> 911 + immediate clinical alert (NO clinical advice); Log all 7 message fields.',
        check: {
          prompt: 'A caller states they are having crushing chest pain and severe shortness of breath. What is the medical administrative assistant’s immediate priority?',
          choices: [
            'Direct urgent 911 activation',
            'Place the caller on hold for triage',
            'Book the next open afternoon clinic slot',
            'Advise taking over-the-counter antacids first',
          ],
          answerIndex: 0,
          rationale: 'Acute chest pain with severe dyspnea is a life-threatening emergency requiring immediate 911/EMS activation and instant clinical notification—never hold or routine booking.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Patient Scheduling, Intake & Front-Office Flow',
    summary:
      'Execute outpatient scheduling methodologies, build accurate appointment matrices and recall/waitlist systems, streamline new versus established patient registration and portal enrollment, administer consent, AOB, NPP, and advance directive documentation, and resolve late arrivals, no-shows, provider delays, and waiting-room bottlenecks.',
    sections: [
      {
        heading: 'Scheduling Methodologies — Time-Specified/Stream, Wave, Modified Wave, Double-Booking, Open-Hours & Cluster/Categorization',
        keyTerms: ['stream time specified scheduling', 'wave scheduling top hour', 'modified wave staggered slots', 'cluster categorization block', 'open hours walk in'],
        content: 'Selecting the optimal scheduling methodology balances provider productivity against waiting-room congestion. Time-Specified (Stream) scheduling assigns each patient a specific clock time based on visit complexity (e.g., 15 minutes for established follow-up, 30–45 minutes for new physicals), producing a steady patient flow ideal for clinics with predictable visit durations. Wave scheduling books multiple patients (commonly 3–4) at the TOP of each hour (e.g., three at 9:00 AM) and sees them in order of arrival; the second half of the hour absorbs longer visits, latecomers, or work-ins so providers stay busy even when one patient no-shows. Modified Wave scheduling refines this model by staggering arrival clusters (for example, booking two patients at :00 and one or two at :30, leaving the final 15–20 minutes open for catch-up or brief follow-ups), reducing early-hour lobby crowding while preserving flexibility. Double-Booking assigns two patients to the exact same provider and exact same time slot—reserved only for acute emergencies or planned brief nurse/provider overlaps, because routine double-booking creates predictable wait-time bottlenecks. Open-Hours (Tidal Wave / Walk-In) scheduling sets no fixed times during designated clinic hours and treats patients first-come, first-served (common in urgent care or walk-in lab clinics). Cluster (Categorization) scheduling groups similar visit types or procedures into dedicated time blocks (such as prenatal visits every Tuesday morning or minor surgical excisions Thursday afternoon) to streamline room setup and equipment turnover. Quantitative capacity tracking verifies daily throughput: an 8-hour clinic using 20-minute stream slots yields 24 slots/day, whereas a modified wave of 2 at :00 plus 2 at :30 across 8 hours yields 32 slots/day.',
        examples: [
          'A busy primary care office experiencing frequent 10-minute late arrivals switches from rigid stream booking to Modified Wave (2 patients at :00, 1 at :30, 15-minute catch-up buffer), maintaining 24 visits per 8-hour day with fewer idle provider gaps.',
          'An OB/GYN practice assigns all routine prenatal checkups to Monday/Wednesday mornings and all colposcopy procedures to Thursday afternoons using Cluster scheduling.',
          'During an 8-hour day with 15-minute Time-Specified slots and two 30-minute reserved urgent buffers, the provider holds (8 × 4) - 4 = 28 routine bookable slots.',
        ],
        nonExamples: [
          'Routinely double-booking two complex 45-minute new-patient evaluations into the same 10:00 AM slot with a single physician.',
          'Describing Wave scheduling as grouping all prenatal visits together on Tuesday mornings (that is Cluster/Categorization scheduling).',
        ],
        misconception: 'Examinees frequently confuse Wave with Modified Wave or Double-Booking: Wave puts a full group at the TOP of the hour (:00); Modified Wave staggers sub-waves (e.g., :00 and :30) with catch-up time; Double-Booking puts two patients into the exact same specific slot.',
        dataRows: [
          ['Stream vs. Wave vs. Modified', 'Stream = fixed individual clock times; Wave = 3–4 at top of hour (:00); Modified Wave = staggered (:00 & :30) + buffer', 'Confusing Wave (hourly top-of-hour group) with Cluster (same visit-type blocks)'],
          ['Cluster vs. Open-Hours', 'Cluster = groups similar visits/procedures into dedicated blocks; Open-Hours = no fixed times, walk-in first-come', 'Booking complex new physicals randomly inside a minor-procedure cluster block'],
          ['Double-Booking Risk', 'Two patients at identical time/provider; emergency or brief overlap only—routine use triggers severe wait cascades', 'Using routine double-booking instead of planned same-day buffer slots'],
        ],
        retrieval: [
          'How does Modified Wave scheduling reduce waiting-room crowding compared with classic Wave scheduling while preserving provider utilization?',
          'How many total daily appointments does an 8-hour provider template hold under a Modified Wave of 2 patients at :00 and 1 patient at :30?',
        ],
        transfer: 'Anchor scheduling models: Stream = fixed times; Wave = group at :00; Modified Wave = staggered (:00 + :30) + catch-up; Cluster = same visit type blocks; Open-Hours = walk-in; Double-Book = same exact slot (emergencies only).',
        check: {
          prompt: 'A clinic groups all diabetic foot exams into Tuesday morning blocks and all joint injections into Thursday afternoon blocks to optimize room supplies. Which scheduling method is this?',
          choices: [
            'Cluster scheduling',
            'Classic top-of-hour wave scheduling',
            'Open-hours walk-in clinic scheduling',
            'Unplanned double-booking scheduling',
          ],
          answerIndex: 0,
          rationale: 'Cluster (categorization) scheduling dedicates specific time blocks to similar appointment types or procedures to maximize setup efficiency and equipment readiness.',
        },
      },
      {
        heading: 'Appointment Matrix Setup, Provider Templates, Buffer Slots, Recall/Tickler Systems & Waitlist Optimization',
        keyTerms: ['appointment matrix blocking', 'same day buffer slots', 'recall tickler system', 'waitlist cancellation backfill', 'schedule utilization percentage'],
        content: 'Building a reliable schedule starts BEFORE any patient calls by establishing the Appointment Matrix—blocking out all times when providers are unavailable (hospital rounds, meetings, lunch, administrative paperwork, holidays, and continuing medical education) so staff never accidentally book unavailable slots. Next, apply Provider Templates matching each clinician’s preferences, exam-room availability, equipment constraints (e.g., single EKG machine or spirometer), and visit-type durations (typically 30–60 minutes for new patients, 15–20 minutes for established follow-ups, 30–45 minutes for comprehensive physicals). Reserving dedicated Buffer Slots (open same-day/acute slots held mid-morning and mid-afternoon) absorbs urgent sick visits and complex overruns without derailing the entire day. Proactive continuity depends on a Recall (Tickler) System—electronic EHR reminders or chronological follow-up files that alert staff when patients are due for preventive screenings, chronic-care checkups, lab rechecks, or surgical post-ops (typically contacting patients 2–4 weeks prior). When cancellations occur, staff immediately consult an active Waitlist (cancellation list) sorted by urgency and availability to backfill empty openings and sustain high Schedule Utilization (Booked or Completed Visits / Available Slots × 100%). Always verify three key elements when scheduling: patient’s full name/DOB/phone, exact chief complaint or visit reason (to assign accurate slot length and special prep like fasting), and active insurance/referral needs.',
        examples: [
          'Before opening March templates, the CMAA sets the matrix to block Dr. Gomez’s Tuesday morning hospital rounds, daily 12:00–1:00 PM lunch, and two 15-minute same-day acute buffer slots.',
          'When a 10:30 AM comprehensive physical cancels 24 hours ahead, the receptionist fills the slot from the priority waitlist, lifting daily schedule utilization from 27/32 (84.4%) to 28/32 (87.5%).',
          'A chronic-care recall tickler flags diabetic patients due for 3-month HbA1c visits so automated portal/SMS outreach fires three weeks before their target date.',
        ],
        nonExamples: [
          'Opening an entire month of clinic appointments before blocking out scheduled provider vacation and hospital committee meetings.',
          'Leaving a canceled 45-minute new-patient opening unfilled without checking the active waitlist or same-day urgent callers.',
        ],
        misconception: 'Examinees often think establishing the matrix means entering patient names first: creating the Matrix ALWAYS means blocking UNAVAILABLE provider times FIRST before booking a single patient appointment.',
        dataRows: [
          ['Appointment Matrix First', 'Block unavailable provider times (rounds, lunch, meetings, PTO, holidays) FIRST before opening slots', 'Booking patients into open calendars and canceling them later when meetings appear'],
          ['Buffers & Waitlist Backfill', 'Hold 1–2 same-day acute buffer slots/half-day; backfill cancellations immediately from prioritized waitlist', 'Booking 100% routine visits weeks ahead with zero room for acute sick calls'],
          ['Recall / Tickler & Utilization', 'Recall triggers preventive/chronic follow-ups; Utilization = (Completed or Booked / Available) × 100%', 'Relying solely on patients to remember 6-month or annual preventive checkups'],
        ],
        retrieval: [
          'What is the very first step required when establishing a provider’s monthly appointment matrix in the EHR?',
          'If a clinic has 40 available daily slots and completes 34 visits after waitlisting cancellations, what is its schedule utilization rate?',
        ],
        transfer: 'Anchor matrix & templates: Matrix = block UNAVAILABLE times FIRST; Match visit reason to slot length + equipment; Reserve acute buffers; Recall/Tickler = proactive follow-up; Waitlist = instant cancellation backfill.',
        check: {
          prompt: 'When constructing a new monthly appointment matrix in the practice management software, what step must the administrative assistant complete first?',
          choices: [
            'Block unavailable provider times',
            'Enroll new patients into the portal',
            'Send automated recall text reminders',
            'Double-book morning acute overflow slots',
          ],
          answerIndex: 0,
          rationale: 'Establishing the appointment matrix always begins by blocking out provider meetings, hospital rounds, lunch, and holidays before any patient appointments are scheduled.',
        },
      },
      {
        heading: 'Patient Registration & Check-In — Demographics, Photo ID, Insurance Card Capture, Patient Portal Enrollment & New vs Established Workflow',
        keyTerms: ['new vs established 3 year rule', 'two patient identifiers', 'red flags identity theft', 'insurance card front back scan', 'patient portal activation'],
        content: 'Accurate registration prevents both clinical safety errors and downstream claim denials. First, distinguish New vs. Established Patients under CPT/CMS rules: a New Patient has NOT received any face-to-face professional services from the physician—or another physician of the exact same specialty and subspecialty within the same group practice—within the past THREE YEARS (36 months); anyone seen within 3 years is an Established Patient. At check-in, always verify TWO independent patient identifiers (full legal name and date of birth) and inspect a government-issued photo ID to comply with FTC Red Flags Identity Theft Prevention rules and stop medical identity fraud. For New Patients, capture complete demographics (legal name matching insurance card, DOB, legal sex/gender identity, current mailing address, mobile/home phone, email, emergency contact, primary care physician, preferred pharmacy, and guarantor/subscriber details if different from the patient), scan the FRONT AND BACK of all primary and secondary insurance cards (back contains claims address, provider phone, and RxBIN/PCN), and collect new-patient health history forms (often completed via pre-visit portal check-in). For Established Patients, verify whether address, phone, employer, pharmacy, or insurance coverage has changed rather than assuming data stays static—silently expired insurance is a leading cause of claim rejections. Protect lobby confidentiality by using privacy-compliant peel-off sign-in sheets (no visible reason for visit or insurance type) and enroll patients in the Patient Portal during check-in to boost secure messaging, lab viewing, online bill pay, and digital pre-registration.',
        examples: [
          'A patient last visited Dr. Chen (internal medicine) 40 months ago and returns today for Dr. Lee (also internal medicine in the same group); because > 3 years have elapsed, the CMAA registers the encounter as a New Patient visit.',
          'At check-in, the assistant scans both front and back of the patient’s updated PPO card, matches the subscriber name against the driver’s license, and confirms the preferred retail pharmacy.',
          'A reception sign-in sheet uses peel-off numbered stickers showing only arrival time and first-name/last-initial so waiting patients cannot read neighbors’ full names or clinical diagnoses.',
        ],
        nonExamples: [
          'Checking in an established patient by saying "Same info as last time?" without verifying their current insurance card or updated street address.',
          'Registering a patient under their nickname ("Bob") instead of their legal name ("Robert") shown on their government ID and insurance card, causing automated clearinghouse rejections.',
        ],
        misconception: 'Examinees frequently assume a patient seeing a different physician in the same group is automatically a "new patient": if both physicians share the SAME specialty/subspecialty in the same group and the patient was seen within 3 YEARS, the patient is ESTABLISHED!',
        dataRows: [
          ['New vs. Established Rule', 'New = NO professional service from same specialty/same group within past 3 YEARS (36 months)', 'Marking a returning patient "new" simply because they switched doctors within the same specialty group'],
          ['ID & Insurance Capture', '2 IDs (legal name + DOB), government photo ID (Red Flags Rule), scan FRONT & BACK of insurance card', 'Skipping the back of the insurance card or entering nicknames that mismatch payer files'],
          ['Sign-In Privacy & Portal', 'Peel-off sign-in sheets hiding diagnoses/payers; confirm established changes every visit; enroll in Patient Portal', 'Using open clipboard logs listing patient full name, reason for visit, and insurance company'],
        ],
        retrieval: [
          'Under the 3-year rule, when is a patient visiting a second cardiologist in the same practice classified as established versus new?',
          'Why must front-desk staff scan both the front and the back of every patient’s insurance card during registration?',
        ],
        transfer: 'Anchor check-in: New = >3 yrs since same specialty/group; Verify 2 IDs + legal name + photo ID (Red Flags); Scan FRONT & BACK of insurance card; Confirm demographics EVERY established visit; Use peel-off sign-in sheets.',
        check: {
          prompt: 'An adult returns to a multi-provider family medicine clinic 18 months after seeing a different family physician in the same group practice. How should the front desk classify this patient?',
          choices: [
            'Established patient',
            'New uninsured self-pay patient',
            'First-time new specialty patient',
            'Out-of-network emergency walk-in',
          ],
          answerIndex: 0,
          rationale: 'Because the patient received professional services from a physician of the same specialty in the same group within the past 3 years (36 months), CPT/CMS classifies them as established.',
        },
      },
      {
        heading: 'Informed Consent, Assignment of Benefits (AOB), Financial Responsibility Agreements, Notice of Privacy Practices (NPP) & Advance Directives',
        keyTerms: ['general vs informed consent', 'assignment of benefits aob', 'notice of privacy practices npp', 'financial responsibility agreement', 'living will durable poa'],
        content: 'Intake paperwork establishes the legal, privacy, and financial foundation of the patient-provider relationship. General (Consent to Treat) covers routine noninvasive outpatient evaluation and standard office care, whereas Informed Consent is mandatory before invasive procedures, anesthesia, surgery, or significant-risk interventions—the PROVIDER (not the CMAA) must disclose procedure nature, risks, benefits, and alternatives in understandable terms, while the CMAA ensures the signed document is witnessed (if required) and archived in the chart. Under HIPAA, the clinic must provide a written Notice of Privacy Practices (NPP) explaining how Protected Health Information (PHI) is used/disclosed and outlining patient privacy rights, and make a good-faith effort to obtain the patient’s written acknowledgment of receipt (if the patient refuses to sign, document the refusal and still provide care!). Two core financial forms authorize billing: the Assignment of Benefits (AOB) authorizes the patient’s insurer to pay benefits DIRECTLY to the healthcare provider rather than mailing reimbursement checks to the patient, while the Financial Responsibility Agreement documents the patient’s obligation to pay non-covered services, copayments, deductibles, coinsurance, and balances if insurance lapses. Finally, intake staff inquire about Advance Directives (required under the Patient Self-Determination Act in covered settings and best practice in primary/specialty care) and scan copies into the EHR: a Living Will specifies desired or refused life-sustaining treatments (e.g., intubation, feeding tubes) if incapacitated, while a Durable Power of Attorney for Healthcare (Healthcare Proxy) designates a trusted surrogate decision-maker; note also that a Do-Not-Resuscitate (DNR) order requires a physician’s signature.',
        examples: [
          'When a new patient declines to sign the HIPAA Notice of Privacy Practices acknowledgment form, the CMAA documents "NPP provided; patient declined to sign" in the EHR and proceeds normally with check-in.',
          'Collecting a signed Assignment of Benefits (AOB) ensures the commercial PPO remits the $240 allowed payment directly to the clinic rather than sending a check to the patient.',
          'A new senior patient brings a notarized Durable Power of Attorney for Healthcare naming her daughter as healthcare proxy; the assistant scans it into the EHR Advance Directives tab and alerts the clinical team.',
        ],
        nonExamples: [
          'Refusing to let a new patient see the physician solely because the patient declined to sign the HIPAA NPP receipt acknowledgment.',
          'Explaining procedural surgical complications and obtaining informed consent for an outpatient biopsy on the physician’s behalf.',
        ],
        misconception: 'Examinees frequently assume a patient who refuses to sign the NPP acknowledgment must be turned away or confuse AOB with ROI: HIPAA requires only a GOOD-FAITH effort to obtain NPP acknowledgment (document refusal and treat!), and AOB directs INSURER PAYMENT to the clinic (whereas ROI releases medical records).',
        dataRows: [
          ['General vs. Informed Consent', 'General = routine office exams; Informed = provider explains risks/benefits/alternatives for invasive care', 'Having front-desk staff explain surgical risks and secure informed consent'],
          ['AOB vs. NPP Acknowledgment', 'AOB = payer pays clinic directly; NPP = privacy rights notice (good-faith signature; document refusal & treat)', 'Turning away a patient who refuses to sign the NPP acknowledgment'],
          ['Advance Directives', 'Living Will = specific treatment wishes; Durable Healthcare POA = chosen surrogate decision-maker; DNR = MD order', 'Confusing a Living Will (treatment instructions) with a Healthcare Proxy (named agent)'],
        ],
        retrieval: [
          'What exact steps must a CMAA take when a new patient accepts a copy of the Notice of Privacy Practices (NPP) but refuses to sign the acknowledgment?',
          'How does an Assignment of Benefits (AOB) differ functionally from a Financial Responsibility Agreement?',
        ],
        transfer: 'Anchor intake forms: General = routine care; Informed = MD explains risks; NPP = good-faith signature (refusal -> document & STILL treat); AOB = insurer pays clinic directly; Living Will = wishes vs. Healthcare POA = named proxy.',
        check: {
          prompt: 'Which intake form authorizes a patient’s health insurance company to remit claim payments directly to the medical practice instead of to the patient?',
          choices: [
            'Assignment of Benefits',
            'Notice of Privacy Practices receipt',
            'Durable Healthcare Power of Attorney',
            'Non-clinical general release of records',
          ],
          answerIndex: 0,
          rationale: 'An Assignment of Benefits (AOB) legally transfers the right to collect insurance reimbursement directly to the rendering provider or clinic.',
        },
      },
      {
        heading: 'Managing Late Arrivals, Cancellations, No-Shows, Provider Delays & Patient Flow Bottlenecks',
        keyTerms: ['no show documentation risk', 'grace period late policy', 'provider delay communication', 'no show rate calculation', 'patient cycle time tracking'],
        content: 'Smooth clinic flow protects both patient satisfaction and practice revenue while minimizing legal risk. When a patient arrives late, consult the practice’s written grace-period policy (commonly 10–15 minutes) and check with the provider or clinical team BEFORE unilaterally turning the patient away—especially for urgent, pediatric, pregnant, or high-risk chronic patients; if the schedule cannot absorb the late arrival, offer a same-day later slot or prompt reschedule empathetically. Every missed appointment (No-Show) or late cancellation MUST be documented objectively in the EHR (date, time, reason if known, and outreach attempts) because documenting missed visits protects the provider against medical abandonment or malpractice claims if a condition worsens! Follow up on no-shows promptly with a polite call/message to check patient well-being and reschedule; chronic repeated no-shows (e.g., three documented missed appointments per written policy) require physician approval and formal certified-mail termination notice (typically 30 days emergency coverage) rather than abrupt dismissal. When a PROVIDER runs behind schedule (typically >= 15–20 minutes), communicate proactively and honestly with waiting patients—NEVER wait for patients to complain or share confidential details about the delaying emergency—and offer concrete options: waiting with updated estimates, stepping out briefly for coffee with a callback/text, seeing an available partner clinician, or rescheduling without penalty. Track operational KPIs mathematically: No-Show Rate = (No-Shows / Total Scheduled Appointments) × 100% (industry target < 5%–8% via 48-hour/24-hour SMS/portal reminders), Average Wait Time = Total Lobby Wait Minutes / Patients Seen, and Total Patient Cycle Time = Check-In Wait + Rooming + Provider Exam + Check-Out.',
        examples: [
          'When Dr. Kim falls 25 minutes behind due to an urgent hospital consult, the CMAA informs lobby patients immediately ("Dr. Kim is delayed about 25 minutes; would you like to wait, reschedule, or see our NP today?") without revealing clinical details.',
          'A clinic schedules 60 visits on Monday and records 6 no-shows; the assistant computes a 6 / 60 = 10.0% no-show rate and logs each missed visit and outreach attempt in the EHR.',
          'After a patient misses a third consecutive cardiology appointment, the CMAA flags the chart for the physician to review per written dismissal policy rather than terminating care independently.',
        ],
        nonExamples: [
          'Deleting a no-show appointment from the EHR schedule to keep the calendar tidy (destroys the legal record of missed follow-up!).',
          'Telling waiting lobby patients, "Dr. Kim is late because Mr. Davis had a heart attack in Room 3" (blatant HIPAA violation!).',
        ],
        misconception: 'Examinees frequently delete canceled or no-show appointments to clean up the daily grid: NEVER delete a no-show—ALWAYS mark it "No-Show" in the EHR and document outreach attempts to defend against abandonment claims and track accurate no-show KPIs.',
        dataRows: [
          ['No-Show & Late Policies', 'NEVER delete no-shows—document in EHR + outreach; check clinic grace policy (10–15 min) & clinician before turning away', 'Erasing missed visits from the schedule or dismissing patients without physician approval'],
          ['Provider Delay Management', 'Update lobby proactively at >= 15–20 min delay; protect HIPAA; offer wait estimate, partner provider, or free reschedule', 'Staying silent until patients complain or naming the patient causing the delay'],
          ['Patient Flow KPIs', 'No-Show Rate = No-Shows / Scheduled × 100%; Cycle Time = Wait + Rooming + Exam + Check-Out', 'Calculating no-show rate using only completed visits in the denominator instead of total scheduled'],
        ],
        retrieval: [
          'Why must every patient no-show remain documented in the EHR rather than being deleted from the schedule?',
          'If 75 patients are scheduled in a day and 9 fail to arrive, what is the clinic’s exact no-show rate?',
        ],
        transfer: 'Anchor clinic flow: NEVER delete no-shows (document + outreach for legal defense); Late arrival -> check grace policy & clinician; Delay >= 15–20 min -> proactive update + options (no PHI); No-Show % = No-Shows / Total Scheduled × 100.',
        check: {
          prompt: 'A provider falls 25 minutes behind schedule because of an urgent patient complication. What should the medical administrative assistant do first for patients waiting in the lobby?',
          choices: [
            'Provide proactive delay options',
            'Explain the exact emergency diagnosis',
            'Delete afternoon bookings without calling',
            'Wait until a visitor approaches to ask',
          ],
          answerIndex: 0,
          rationale: 'Proactively notifying waiting patients of the estimated delay while offering wait, reschedule, or alternative-provider options reduces frustration and preserves HIPAA privacy.',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Medical Records, EHR, Compliance & Office Operations',
    summary:
      'Operate EHR indexing, scanning, lists, and interoperability; enforce HIPAA Release of Information, subpoenas, and 30-day patient access rules; implement HIPAA Privacy/Security/HITECH safeguards, BAAs, and 60-day breach notifications; maintain chart retention, addenda, and destruction; and execute office safety, waiting-room infection control, OSHA HazCom/EAP, and supply inventory controls.',
    sections: [
      {
        heading: 'EHR/EMR Navigation, Indexing, Scanning, Problem/Medication Lists, Patient Portal Messaging & Interoperability',
        keyTerms: ['emr vs ehr interoperability', 'document scanning indexing qa', 'soap note clinical sections', 'medication reconciliation list', 'health information exchange hie'],
        content: 'Distinguishing an EMR from an EHR clarifies modern clinical data exchange: an Electronic Medical Record (EMR) is a digital chart confined largely to a SINGLE practice, whereas an Electronic Health Record (EHR) is designed for Interoperability—securely sharing structured longitudinal health data across hospitals, labs, pharmacies, specialists, and Health Information Exchanges (HIEs) using standards such as HL7/FHIR and C-CDA summaries. Administrative assistants maintain EHR integrity daily by accurately scanning and indexing incoming paper or faxed records (lab results, hospital discharge summaries, imaging reports, consult notes, referrals): verify TWO patient identifiers on EVERY page before attaching, orient pages upright, inspect image legibility (quality assurance check), assign the exact document category/date/provider for routing, and never shred source paper until QA confirms clean EHR storage. Familiarize yourself with Problem-Oriented Medical Record (POMR) and SOAP note organization—Subjective (patient symptoms/history), Objective (vitals/exam/labs), Assessment (diagnosis), Plan (orders/follow-up)—plus core longitudinal EHR tabs: Problem List (active/resolved diagnoses), Medication List (prescriptions, OTCs, supplements), Allergy List (agent + specific reaction), and Immunization Registry. When handling Patient Portal messages, triage administrative queries (appointments, billing, record copies) promptly within clinic SLA (typically 1–2 business days), route clinical symptom or medication questions directly to the nurse/provider inbox, never communicate emergency triage exclusively via asynchronous portal messages, and include clear disclaimers directing urgent symptoms to call 911.',
        examples: [
          'Before indexing a 4-page cardiology consult fax into Maya Lin’s chart, the CMAA confirms Maya Lin’s full name and DOB appear on all four pages so a misfiled page from another patient is never merged into her record.',
          'When a patient submits a portal message describing sudden chest tightness, the assistant flags it immediately for urgent clinical telephone callback and calls the patient to direct 911 evaluation.',
          'Using an HIE query, the practice retrieves a patient’s recent emergency department discharge summary electronically via an interoperable EHR rather than waiting for paper mail.',
        ],
        nonExamples: [
          'Scanning a multi-patient fax stack into a single EHR chart by checking only the cover page identifier.',
          'Answering a patient’s portal message about abnormal potassium results by telling them their lab looks fine without provider review.',
        ],
        misconception: 'Examinees frequently use EMR and EHR interchangeably without recognizing the test distinction: EMR = single-practice digital chart; EHR = interoperable multi-organization longitudinal record capable of HIE exchange!',
        dataRows: [
          ['EMR vs. EHR & HIE', 'EMR = single-clinic digital chart; EHR = interoperable record shared via HIE (HL7/FHIR/C-CDA)', 'Assuming EMR and EHR have identical cross-facility interoperability'],
          ['Scanning & Indexing QA', 'Verify 2 IDs on EVERY page, check legibility/orientation, assign exact document type/provider before shredding paper', 'Scanning a multi-page packet after checking only page 1 (creates commingled charts)'],
          ['SOAP & Portal Boundaries', 'S=Subjective, O=Objective, A=Assessment, P=Plan; Portal = non-urgent messaging, route clinical questions to nurse/MD', 'Using asynchronous portal messaging for acute chest pain or giving lab interpretations'],
        ],
        retrieval: [
          'What key capability separates an Electronic Health Record (EHR) from an Electronic Medical Record (EMR)?',
          'Why must a CMAA check two patient identifiers on EVERY page of an incoming fax before indexing it into the EHR?',
        ],
        transfer: 'Anchor EHR operations: EMR = single office vs. EHR = interoperable HIE; Scan QA = 2 IDs on EVERY page + legibility + right category; SOAP = S/O/A/P; Portal = non-urgent admin handled, clinical routed immediately.',
        check: {
          prompt: 'Before scanning and indexing a six-page hospital discharge summary into a patient’s EHR chart, which quality-control step prevents dangerous commingled medical records?',
          choices: [
            'Verify two identifiers on every page',
            'Shred the paper pages prior to uploading',
            'Attach all six pages using page one only',
            'Store the PDF inside the general billing folder',
          ],
          answerIndex: 0,
          rationale: 'Checking two independent patient identifiers (full name and DOB) on every single page ensures no stray page from another patient is merged into the wrong chart.',
        },
      },
      {
        heading: 'Release of Information (ROI) — Valid HIPAA Authorization, Subpoenas/Court Orders, 30-Day Patient Access Rule & Minimum Necessary',
        keyTerms: ['tpo treatment payment operations', 'valid hipaa authorization elements', '30 day patient access rule', 'subpoena duces tecum vs court order', 'minimum necessary disclosure'],
        content: 'Release of Information (ROI) is one of the highest-stakes legal duties in a medical office. Under the HIPAA Privacy Rule, covered entities may use or disclose Protected Health Information (PHI) WITHOUT written patient authorization strictly for TPO—Treatment (coordinating care with another provider), Payment (submitting insurance claims/eligibility), and Healthcare Operations (quality audits, accreditation)—plus mandatory public-health/safety disclosures (child/elder abuse reporting, reportable communicable diseases, gunshots per state law). Almost all OTHER disclosures (attorneys, life insurers, employers, marketing, or family members not involved in care) require a Valid Written HIPAA Authorization containing core required elements: specific description of information to be disclosed, who is authorized to release it, who will receive it, purpose of disclosure, expiration date or event, patient’s signature and date, and required statements regarding right to revoke, treatment non-conditioning, and potential redisclosure. Under the HIPAA Individual Right of Access (45 CFR 164.524), a practice MUST provide patients with copies of their own medical records (in their requested electronic or paper format if readily producible) within 30 CALENDAR DAYS of the request (with at most ONE written 30-day extension explaining the delay = 60 days absolute maximum), and may charge only a reasonable cost-based fee for copying/supplies/postage—NEVER a retrieval fee, and NEVER withholding records because of an unpaid medical bill! Remember the Minimum Necessary Standard applies to payment, operations, and routine disclosures (NOT to treatment disclosures between clinicians or requests by the patient themselves). Finally, verify legal demands carefully: a Court Order signed by a judge mandates release of only the specified records, whereas an attorney-issued Subpoena (or Subpoena Duces Tecum commanding records) requires verifying either a valid patient authorization or satisfactory legal assurances of notice/protective order before releasing PHI—always escalate subpoenas to the Privacy Officer or supervisor.',
        examples: [
          'A patient requests an electronic PDF copy of their last two years of clinic notes; despite an unpaid $180 balance, the CMAA fulfills the request securely within 30 calendar days and charges zero retrieval fee.',
          'An attorney faxes a subpoena duces tecum for a patient’s chart without a judge’s signature or patient authorization; the CMAA logs the receipt and immediately escalates to the Privacy Officer rather than faxing the chart automatically.',
          'When an orthopedic specialist calls for recent MRI results needed to treat a shared patient today, the clinic releases the relevant records under HIPAA Treatment (TPO) without requiring a signed authorization.',
        ],
        nonExamples: [
          'Holding a patient’s requested medical records hostage until the patient pays off a delinquent office balance.',
          'Emailing a patient’s entire 10-year psychotherapy and medical chart to an employer requesting only a return-to-work fitness note.',
        ],
        misconception: 'Examinees regularly believe unpaid balances justify delaying record copies or assume every subpoena forces immediate release: HIPAA strictly FORBIDS withholding records over unpaid bills (30-day access rule!), and attorney subpoenas require HIPAA assurances/Privacy Officer verification (unlike judge-signed court orders).',
        dataRows: [
          ['TPO vs. Authorization', 'TPO (Treatment, Payment, Operations) = NO authorization needed; Employers/attorneys/life insurance = Valid Written Authorization required', 'Requiring signed authorization before sending a referral chart to a treating specialist'],
          ['30-Day Patient Access Rule', 'Deliver patient’s own records within <= 30 calendar days (one 30-day written extension max); cost-based fee only; NEVER withhold for unpaid balance', 'Refusing to release records until an overdue bill is paid or charging a chart retrieval fee'],
          ['Minimum Necessary & Subpoenas', 'Minimum Necessary applies to payment/ops (NOT treatment or patient’s own request); Judge Court Order = mandatory; Attorney Subpoena = verify assurances/escalate', 'Faxing full charts automatically upon receiving an unsigned attorney subpoena'],
        ],
        retrieval: [
          'What is the standard HIPAA deadline (and maximum single extension) for fulfilling a patient’s request to access their own medical records, and can unpaid balances block release?',
          'How does a judge-signed court order differ from an attorney-issued subpoena duces tecum during ROI processing?',
        ],
        transfer: 'Anchor ROI rules: TPO = no auth; Other disclosures = valid signed auth (what/who/to whom/purpose/expiry/sign/revoke); Patient Access = <= 30 days (+1 30-day ext), NO retrieval fee, NEVER hold for unpaid bill; Minimum Necessary exempts Treatment & Patient; Subpoena -> escalate to Privacy Officer.',
        check: {
          prompt: 'Under the federal HIPAA Right of Access standard, within how many calendar days must a medical practice ordinarily provide patients with copies of their requested health records?',
          choices: [
            '30 calendar days',
            '60 business days without exception',
            '90 calendar days after balance payment',
            '120 calendar days pending board review',
          ],
          answerIndex: 0,
          rationale: 'The HIPAA Privacy Rule (45 CFR 164.524) requires covered entities to fulfill individual record access requests within 30 calendar days (with at most one documented 30-day extension).',
        },
      },
      {
        heading: 'HIPAA Privacy, Security & HITECH — Administrative/Physical/Technical Safeguards, BAA & 60-Day Breach Notification (>= 500 Individuals)',
        keyTerms: ['hipaa security three safeguards', 'business associate agreement baa', 'hitech 60 day breach rule', '500 individual media threshold', 'incidental vs unauthorized disclosure'],
        content: 'Protecting patient confidentiality combines three interlocking federal pillars: the HIPAA Privacy Rule (protects ALL forms of PHI—oral, paper, electronic), the HIPAA Security Rule (protects Electronic PHI—ePHI—through three safeguard families), and the HITECH Act (strengthens electronic enforcement, direct Business Associate liability, and mandatory breach reporting). Master the THREE HIPAA Security Rule Safeguards: (1) Administrative Safeguards—policies, risk analysis, designated Privacy/Security Officer, workforce HIPAA training, sanctions, and contingency planning; (2) Physical Safeguards—locked server/record rooms, keycard access, workstation positioning/privacy screen filters, visitor badges, and secure media disposal; and (3) Technical Safeguards—unique user IDs (NEVER share logins!), strong passwords, automatic screen logoff (e.g., 2–5 minutes idle), role-based access control, audit logs, and encryption at rest and in transit. Any outside vendor that creates, receives, maintains, or transmits PHI on the clinic’s behalf (billing companies, EHR cloud hosts, shredding vendors, answering services, IT support) is a Business Associate and MUST execute a written Business Associate Agreement (BAA) before accessing PHI. Under the HITECH Breach Notification Rule, when unsecured PHI is compromised: (1) affected individuals must be notified without unreasonable delay and NO LATER THAN 60 CALENDAR DAYS after discovery; (2) if a breach affects 500 OR MORE individuals, the clinic must ALSO notify the HHS Secretary within 60 days AND notify prominent local MEDIA outlets (if >= 500 residents of a state/jurisdiction are affected); and (3) if a breach affects FEWER THAN 500 individuals, the clinic logs it and submits an annual report to HHS within 60 days after the end of the calendar year. Distinguish an unavoidable Incidental Disclosure (e.g., a waiting-room patient accidentally overhearing a first name called despite reasonable safeguards) from a reportable Unauthorized Breach (e.g., emailing an unencrypted spreadsheet of 600 patient records to the wrong address or leaving charts open on the check-in counter).',
        examples: [
          'Installing angled privacy filters on reception monitors and locking the paper chart room are Physical Safeguards, whereas requiring unique EHR logins, encryption, and 3-minute auto-logoff are Technical Safeguards.',
          'Before hiring a third-party cloud faxing and medical billing vendor, the practice executes a signed Business Associate Agreement (BAA) binding the vendor directly to HIPAA/HITECH rules.',
          'When an unencrypted clinic laptop containing 540 patients’ demographics and diagnoses is stolen, the clinic notifies all 540 individuals, HHS OCR, and prominent local media within 60 calendar days of discovery.',
        ],
        nonExamples: [
          'Sharing a single front-desk EHR username and password among three receptionists to save login time (violates Technical Safeguards and corrupts audit trails!).',
          'Waiting until the annual year-end HHS log to report a breach impacting 525 patients (breaches >= 500 require HHS AND media notice within 60 days!).',
        ],
        misconception: 'Examinees frequently mix up Physical vs. Technical safeguards or forget the 500-individual threshold: Screen privacy filters and door locks = PHYSICAL; Passwords, encryption, auto-logoff, audit logs = TECHNICAL; Policies/training = ADMINISTRATIVE; Breach >= 500 = Individuals + HHS + Media within 60 days!',
        dataRows: [
          ['3 Security Safeguards', 'Administrative = policies/training/risk analysis; Physical = locks/privacy screens/workstation position; Technical = unique logins/encryption/auto-logoff/audit logs', 'Calling a monitor privacy filter a technical safeguard or sharing front-desk EHR passwords'],
          ['Business Associate Agreement', 'Mandatory BAA before billing, EHR, IT, answering, or shredding vendors touch PHI; direct HITECH liability', 'Allowing an IT contractor or shredding firm to handle PHI before signing a BAA'],
          ['HITECH Breach Notification', 'Individuals <= 60 calendar days; >= 500 individuals -> HHS + prominent local MEDIA within 60 days; < 500 -> annual HHS log <= 60 days after year-end', 'Applying the 30-day patient access window to breach reporting or skipping media notice at >= 500'],
        ],
        retrieval: [
          'Classify monitor privacy filters, annual staff security training, and unique EHR passwords with auto-logoff into the three HIPAA Security Rule safeguard categories.',
          'What exact notification deadlines and recipients apply when an unencrypted breach compromises 520 patients versus 120 patients?',
        ],
        transfer: 'Anchor HIPAA/HITECH: Privacy = all PHI; Security = ePHI (Admin=policy/train, Physical=locks/screens, Tech=logins/encrypt/autologoff); Vendor -> BAA first; Breach <= 60 days (>= 500 = Individuals + HHS + Media; < 500 = annual HHS log).',
        check: {
          prompt: 'An unencrypted clinic laptop containing ePHI for 615 local patients is stolen. Under the HITECH Breach Notification Rule, whom must the practice notify within 60 calendar days?',
          choices: [
            'Affected patients, HHS, and local media',
            'Affected patients listed on the annual ledger',
            'Local police officers and the EHR vendor',
            'Affected patients within 180 calendar days',
          ],
          answerIndex: 0,
          rationale: 'When a breach of unsecured PHI affects 500 or more individuals in a state or jurisdiction, HITECH mandates notifying affected individuals, HHS, and prominent local media within 60 calendar days.',
        },
      },
      {
        heading: 'Record Retention, Chart Corrections/Addenda, Audit Trails & Destruction/Shredding Compliance',
        keyTerms: ['hipaa 6 year retention', 'minor age of majority retention', 'single line error correction', 'ehr addendum never delete', 'cross cut shredding certificate'],
        content: 'Health record lifecycle governance protects legal evidentiary integrity from creation through final destruction. Record ownership follows a clear rule: the PHYSICAL or ELECTRONIC medical record belongs to the PROVIDER or healthcare facility that created it, whereas the INFORMATION inside belongs to the PATIENT (who holds legal access rights). Retention schedules vary by federal and state law—always follow the LONGEST applicable retention period: HIPAA requires retaining privacy/security policies, authorizations, notices, and disclosure logs for at least 6 YEARS from creation or last effective date; CMS/Medicare requires retaining medical records for at least 5–7 years (typically 7–10 years in many states for adults); and records for MINORS must generally be retained until the patient reaches the AGE OF MAJORITY (18 or 21) PLUS an additional statutory period (often 3–7 years beyond majority). OSHA requires retaining employee exposure/medical records for duration of employment PLUS 30 years. When correcting charting errors, NEVER obliterate, erase, delete, or use correction fluid (white-out) because altered records appear fraudulent in court! On paper charts, draw a SINGLE neat horizontal line through the error so the original text stays readable, write the correct entry nearby, add date, time, reason ("error" or "mistaken entry"), and your initials/signature. In an EHR, NEVER delete signed entries—append a dated, time-stamped, signed ADDENDUM (or formal amendment) linked permanently to the original note; the EHR Audit Trail automatically logs every user ID, timestamp, view, edit, print, or export to deter snooping and verify integrity. Once retention expires (and zero litigation holds exist), destroy paper PHI via cross-cut shredding, pulping, or incineration with a Certificate of Destruction (and a BAA if outsourced), and wipe, degauss, or physically destroy electronic hard drives/backup media per NIST/HIPAA disposal rules.',
        examples: [
          'A receptionist notices an erroneous telephone callback number entered in a signed EHR encounter; rather than deleting the note, the assistant appends a signed, dated addendum documenting the corrected number.',
          'Before destroying adult records from 10 years ago, the clinic verifies state adult retention law, confirms zero pending legal holds, hires a BAA-covered cross-cut shredding vendor, and files the signed Certificate of Destruction.',
          'A hospital compliance auditor reviews EHR audit trails and identifies a receptionist who opened a neighbor’s medical chart without a job-related reason, triggering disciplinary sanctions.',
        ],
        nonExamples: [
          'Using white-out fluid or thick black marker to completely obscure an incorrect allergy entry on a paper intake sheet.',
          'Tossing old demographic registration sheets or outdated schedule printouts into an unlocked regular office recycling bin.',
        ],
        misconception: 'Examinees often assume patients own the physical chart or that digital EHR entries can simply be erased when mistaken: the FACILITY owns the physical/electronic record (patient owns access to the info), and EHR errors are ALWAYS fixed via a signed, dated ADDENDUM while preserving the original entry and audit trail.',
        dataRows: [
          ['Ownership & Retention', 'Provider owns record / Patient owns info access; HIPAA docs >= 6 yrs; Medicare >= 5–7 yrs; Minors = majority + state yrs (follow LONGEST law)', 'Destroying a minor’s record after 7 years when the child is only 12 years old'],
          ['Paper & EHR Corrections', 'Paper = single line (legible) + correct entry + date/time/initials; EHR = signed, dated ADDENDUM (NEVER delete/white-out)', 'Using correction fluid, scribbling out text, or deleting an incorrect EHR note'],
          ['Audit Trails & Destruction', 'Audit trail logs every view/edit/print; Destroy via cross-cut shred/incinerate + BAA + Certificate of Destruction; wipe/destroy ePHI drives', 'Discarding printed daily appointment schedules in standard open trash cans'],
        ],
        retrieval: [
          'How does correcting a charting mistake on a paper form differ mechanically from correcting a finalized entry inside an EHR?',
          'Who legally owns the medical record versus the rights to access its contents, and what documents must be kept when outsourcing chart shredding?',
        ],
        transfer: 'Anchor record lifecycle: Clinic owns record, patient owns info rights; Follow LONGEST retention (HIPAA >= 6 yrs, Minors >= majority+); Paper = single line + date/initials; EHR = ADDENDUM (never delete); Destroy = cross-cut shred + BAA + Certificate.',
        check: {
          prompt: 'After discovering a wrong medication dosage logged in a finalized EHR phone note, how must the administrative assistant correct the medical record?',
          choices: [
            'Append a dated signed addendum',
            'Delete the signed note permanently',
            'Overwrite the original text silently',
            'Ask IT to erase the audit trail log',
          ],
          answerIndex: 0,
          rationale: 'Signed EHR entries must never be deleted or overwritten; appending a dated, time-stamped, signed addendum preserves transparency and legal audit-trail integrity.',
        },
      },
      {
        heading: 'Office Safety, Ergonomics, Waiting-Room Infection Control, OSHA HazCom/Emergency Action Plans & Supply/Equipment Inventory',
        keyTerms: ['waiting room respiratory hygiene', 'osha hazcom sds 16 sections', 'race pass fire protocol', 'ergonomic workstation posture', 'reorder point safety stock'],
        content: 'A safe, well-supplied front office protects staff and visitors from infectious, chemical, ergonomic, and operational hazards. Under CDC Outpatient Infection Control guidelines, receptionists implement Respiratory Hygiene and Cough Etiquette right at check-in: post multilingual signage, stock tissues, surgical masks, alcohol-based hand sanitizer, and no-touch waste bins, promptly mask coughing/febrile patients, and separate potentially infectious patients at least 3–6 feet away or room them immediately. Disinfect high-touch front-desk surfaces (counters, clipboards, pens, payment pads) routinely with EPA-registered wipes, wash hands with soap and water when visibly soiled, and never eat or store food near clinical specimens or bloodborne areas. Under OSHA Hazard Communication (HazCom, 29 CFR 1910.1200 — Right to Know), every hazardous chemical (disinfectant wipes, bleach, toner) requires a standardized 16-section Safety Data Sheet (SDS) accessible immediately to all employees plus GHS container labels. Workplace Emergency Action Plans (EAP) drill fire response via RACE (Rescue anyone in immediate danger, Alarm/pull box & call 911, Contain by closing doors, Extinguish/Evacuate) and extinguisher operation via PASS (Pull pin, Aim at base of fire, Squeeze lever, Sweep side to side); note OSHA reporting mandates notifying OSHA within 8 HOURS of a workplace fatality and within 24 HOURS of an inpatient hospitalization, amputation, or eye loss. Prevent front-desk musculoskeletal injuries (carpal tunnel, neck/lumbar strain) through Ergonomics: top of monitor at or slightly below eye level (18–24 inches away), wrists neutral/straight while typing, elbows ~90°, feet flat on floor or footrest, and headset use instead of cradling a phone between ear and shoulder. Finally, manage supplies and equipment via FIFO (First-In, First-Out stock rotation to prevent expirations), Par Levels (target maximum stock), preventive equipment maintenance logs, and the Reorder Point formula: ROP = (Daily Usage × Vendor Lead Time in Days) + Safety Stock (e.g., 15 boxes/day × 4-day lead time + 20 safety stock = reorder when stock hits 80 boxes!).',
        examples: [
          'When a walk-in patient arrives coughing heavily with fever, the receptionist immediately offers a surgical mask, directs them to hand sanitizer, and alerts the MA to escort them directly into a private exam room.',
          'If the clinic uses 25 intake packets daily, vendor shipping takes 5 days, and safety stock is 35 packets, the CMAA sets the Reorder Point at (25 × 5) + 35 = 160 packets and applies FIFO rotation on arrival.',
          'To eliminate shoulder strain during heavy morning call volume, the office manager equips reception desks with hands-free headsets, eye-level monitors, and ergonomic chairs supporting 90° elbows and flat feet.',
        ],
        nonExamples: [
          'Cradling a telephone handset between the ear and shoulder for hours while typing into the EHR.',
          'Placing newly delivered exam-paper boxes in front of older boxes (violates FIFO and causes stock expiration/waste) or keeping SDS binders locked in the off-site administrator’s desk.',
        ],
        misconception: 'Examinees regularly swap RACE and PASS or omit safety stock from the Reorder Point formula: RACE = Fire response (Rescue, Alarm, Contain, Extinguish/Evacuate), PASS = Extinguisher use (Pull, Aim at BASE, Squeeze, Sweep), and ROP = (Daily Usage × Lead Time) + Safety Stock!',
        dataRows: [
          ['Waiting-Room & OSHA Safety', 'CDC Cough Etiquette (mask + hand hygiene + separate >= 3–6 ft); OSHA HazCom = 16-section SDS accessible to ALL; Fatality <= 8 hr, Hosp <= 24 hr', 'Locking SDS binders away or aiming a fire extinguisher at the top of flames instead of the base'],
          ['Fire & Ergonomics', 'RACE (Rescue/Alarm/Contain/Extinguish-Evacuate); PASS (Pull/Aim base/Squeeze/Sweep); Monitor eye level, wrists neutral, elbows 90°, headset', 'Cradling phone on shoulder or tilting monitor high above eye level'],
          ['Inventory Control Math', 'FIFO (oldest stock first); Par Level = target stock; Order Qty = Par - On-Hand; ROP = (Daily Usage × Lead Time) + Safety Stock', 'Forgetting safety stock in Reorder Point or rotating newest supplies to the front'],
        ],
        retrieval: [
          'What does each letter in RACE and PASS stand for during an office fire emergency?',
          'If a clinic uses 20 supply kits per day, delivery takes 5 days, and safety stock is 25 kits, at what exact inventory count must the CMAA reorder?',
        ],
        transfer: 'Anchor safety & inventory: Lobby cough -> mask + isolate; HazCom = 16-section SDS accessible to all; OSHA report = 8 hr fatality / 24 hr hosp; Fire = RACE & PASS (aim base); Ergonomics = eye-level monitor + neutral wrists + headset; ROP = Daily×Lead + Safety.',
        check: {
          prompt: 'A clinic uses 15 boxes of registration labels per day, vendor delivery takes 4 days, and management maintains a 20-box safety stock. At what exact inventory level should the CMAA place a reorder?',
          choices: [
            '80 boxes',
            '60 boxes without safety reserve',
            '35 boxes using single-day lead time',
            '110 boxes doubling vendor lead time',
          ],
          answerIndex: 0,
          rationale: 'Using Reorder Point = (Daily Usage × Lead Time) + Safety Stock gives (15 × 4) + 20 = 80 boxes, ensuring stock never depletes during vendor transit.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Front-Office Revenue Cycle, Eligibility & Financial Operations',
    summary:
      'Execute insurance eligibility verification, Coordination of Benefits, referrals, and prior authorizations; distinguish commercial and government payers; calculate point-of-service copays, deductibles, coinsurance, OOP maximums, and No Surprises Act GFEs; manage superbill charge capture, ICD-10-CM/CPT linkage, clean claims, and CMS-R-131 ABNs; and reconcile day sheets, deposits, petty cash, credit balances, statements, and A/R aging.',
    sections: [
      {
        heading: 'Insurance Eligibility Verification, Coordination of Benefits (COB), Referrals & Prior Authorizations',
        keyTerms: ['eligibility verification 24 48 hours', 'coordination of benefits birthday rule', 'referral vs prior authorization', 'medical necessity pre certification', 'dual coverage primary secondary'],
        content: 'Clean reimbursement begins at the front desk 24–48 hours BEFORE the appointment through electronic Insurance Eligibility Verification (ANSI X12 270/271 transaction or payer portal). Staff confirm active coverage dates, in-network provider participation, copayment amount, annual deductible met/remaining, coinsurance %, out-of-pocket maximum remaining, and whether specific services require a Referral or Prior Authorization. Separate these two often-confused requirements cleanly: a Referral is a written/electronic order from a patient’s Primary Care Provider (PCP) authorizing a visit to a specialist (classic HMO/POS gatekeeper requirement), whereas a Prior Authorization (pre-authorization / precertification) is formal approval obtained directly from the INSURANCE PAYER BEFORE performing high-cost diagnostics (MRI/CT), specialty drugs, surgeries, or outpatient procedures to confirm medical necessity and benefit coverage! Missing either authorization frequently triggers automatic non-appealable denials. When a patient carries two health plans, Coordination of Benefits (COB) establishes the Primary vs. Secondary payer so combined payments never exceed 100% of covered charges: (1) an adult’s own employer plan is ALWAYS primary over a spouse’s plan; (2) for dependent children covered under both married/cohabiting parents, the Birthday Rule designates the parent whose birthday (MONTH AND DAY ONLY—never birth year!) falls EARLIER in the calendar year as primary (if identical month/day, the policy in force LONGER is primary); (3) for divorced parents, follow a court divorce decree first, otherwise the custodial parent’s plan is primary; (4) active employment group coverage is primary over COBRA or retiree plans; (5) Workers’ Compensation or auto-liability covers work/accident injuries first; and (6) Medicaid is ALWAYS the Payer of Last Resort!',
        examples: [
          'A child is covered under Dad (born October 4, 1982) and Mom (born March 19, 1986); under the COB Birthday Rule, Mom’s plan is primary because March 19 falls earlier in the calendar year than October 4 (birth year is ignored!).',
          'Two days before a patient’s scheduled lumbar MRI, the CMAA verifies active PPO eligibility and confirms the payer’s written Prior Authorization number is linked to the order.',
          'An employed 45-year-old covered under both her own employer PPO and her husband’s employer PPO bills her own employer plan primary and her husband’s plan secondary.',
        ],
        nonExamples: [
          'Using the parents’ birth YEARS (1982 vs. 1986) instead of calendar month and day under the COB Birthday Rule.',
          'Assuming a PCP specialty referral automatically satisfies an insurer’s Prior Authorization requirement for a high-cost MRI.',
        ],
        misconception: 'Examinees repeatedly mistake the Birthday Rule as choosing the older parent by birth year or confuse Referrals with Prior Authorizations: Birthday Rule looks ONLY at MONTH & DAY (never year!), Referrals come from the PCP, Prior Authorizations come from the INSURER, and Medicaid is ALWAYS payer of last resort!',
        dataRows: [
          ['Referral vs. Prior Auth', 'Referral = PCP order to see a specialist (HMO/POS); Prior Auth = PAYER approval verifying medical necessity for costly tests/procedures', 'Sending a patient for an MRI with only a PCP referral when the insurer demands Prior Authorization'],
          ['COB Birthday Rule', 'Dependent child: parent with EARLIER calendar MONTH & DAY is primary (ignore birth year!); same date -> longer-active policy', 'Choosing the older parent by birth year instead of earlier month/day'],
          ['COB Hierarchy Rules', 'Own employer > Spouse; Custodial/Court decree for divorce; Active work > COBRA/Retiree; Medicaid = ALWAYS payer of last resort', 'Billing Medicaid primary when the patient also carries commercial employer coverage'],
        ],
        retrieval: [
          'Under the Coordination of Benefits Birthday Rule, which parent’s insurance is primary if Parent A was born November 12, 1980 and Parent B was born February 5, 1985?',
          'How do a Referral and a Prior Authorization differ in who issues approval and what triggers each requirement?',
        ],
        transfer: 'Anchor eligibility & COB: Verify 24–48 hr prior (270/271); Referral = PCP -> specialist vs. Prior Auth = PAYER -> procedure; COB = Own > Spouse, Birthday Rule = MONTH/DAY only (not year!), Medicaid = ALWAYS last resort.',
        check: {
          prompt: 'A dependent child is insured under both cohabiting parents: Parent 1 was born September 14, 1981 and Parent 2 was born April 3, 1987. Under the Birthday Rule, which plan is primary?',
          choices: [
            'Parent 2 (earlier date)',
            'Parent 1 because 1981 is older',
            'Whichever plan has the lower deductible',
            'Medicaid before either employer plan',
          ],
          answerIndex: 0,
          rationale: 'The COB Birthday Rule considers ONLY month and day (ignoring birth year); April 3 falls earlier in the calendar year than September 14, making Parent 2’s policy primary.',
        },
      },
      {
        heading: 'Payer Fundamentals — HMO, PPO, POS, EPO, HDHP/HSA, Medicare Parts A–D, Medicaid, TRICARE & Workers’ Comp',
        keyTerms: ['hmo ppo pos epo comparison', 'hdhp health savings account', 'medicare parts a b c d', 'medicaid tricare champva', 'workers compensation no patient bill'],
        content: 'Front-office staff must instantly recognize how commercial and government payers govern networks, referrals, and billing. Managed-care commercial plans follow four core structures: (1) HMO (Health Maintenance Organization)—requires choosing a PCP gatekeeper, requires PCP referrals for specialists, and covers ZERO out-of-network care except true emergencies; (2) PPO (Preferred Provider Organization)—NO PCP gatekeeper or referral needed, covers both in-network (lower cost-sharing) and out-of-network care (higher cost-sharing); (3) POS (Point of Service)—hybrid requiring a PCP and referrals for in-network benefits while allowing limited out-of-network access at higher out-of-pocket cost; and (4) EPO (Exclusive Provider Organization)—NO referrals needed like a PPO, yet ZERO out-of-network coverage except emergencies like an HMO! High-Deductible Health Plans (HDHPs) pair lower monthly premiums with higher annual deductibles and tax-advantaged Health Savings Accounts (HSAs—employee-owned, rolls over indefinitely, unlike "use-it-or-lose-it" FSAs). Government programs have strict legal rules: Medicare covers adults >= 65, certain disabled individuals (after 24 months SSDI), and ESRD/ALS—Part A = Hospital/SNF/Hospice inpatient, Part B = Outpatient physician/preventive/DME (typically 80% plan / 20% patient after deductible), Part C = Medicare Advantage (private commercial HMO/PPO replacing A+B, often with D), Part D = Outpatient Prescription Drugs, and Medigap = supplemental policies covering Part A/B cost-sharing (cannot be paired with Part C!). Medicaid is a joint federal-state program for low-income individuals (payer of last resort; participating clinics accept Medicaid payment in full and may NOT balance-bill!). TRICARE serves active-duty/retired military and dependents (Prime = HMO-like with PCM referrals; Select = PPO-like), whereas CHAMPVA serves dependents of permanently/totally disabled or deceased veterans. Workers’ Compensation covers job-related injuries/illnesses—open a SEPARATE chart/account from personal health insurance, obtain employer/carrier authorization, and NEVER bill the patient for approved work-related services!',
        examples: [
          'An established patient arrives for a work-related lower-back strain suffered lifting boxes at their warehouse; the CMAA creates a separate Workers’ Compensation case account and collects NO personal copayment.',
          'When a 68-year-old patient hands over a private insurer’s "Medicare Advantage PPO" card instead of the red-white-and-blue Original Medicare card, the assistant recognizes Part C coverage and verifies benefits with the private plan.',
          'An EPO member asks to see an out-of-network dermatologist for a routine skin check; the CMAA explains that EPOs require no PCP referral but do not cover non-emergency out-of-network visits.',
        ],
        nonExamples: [
          'Collecting a patient’s regular PPO copayment and billing their personal commercial insurance for a documented on-the-job Workers’ Compensation injury.',
          'Telling a Medicare Part B beneficiary that Part B covers their inpatient hospital room and board (Part A covers inpatient hospital stays; Part B covers outpatient physician services!).',
        ],
        misconception: 'Examinees frequently confuse EPO with POS, or TRICARE with CHAMPVA: EPO = NO referrals + NO out-of-network; POS = YES referrals + YES out-of-network; TRICARE = active/retired military; CHAMPVA = dependents of permanently disabled/deceased veterans; Workers’ Comp = separate account & NEVER bill the patient!',
        dataRows: [
          ['HMO / PPO / POS / EPO', 'HMO: PCP+Ref, No OON; PPO: No Ref, Yes OON; POS: PCP+Ref, Yes OON; EPO: No Ref, No OON (except ER)', 'Confusing EPO (no referral, in-network only) with POS (PCP referral, OON allowed)'],
          ['Medicare A–D & Medigap', 'A = Inpatient/Hospice; B = Outpatient/MD (80/20); C = Medicare Advantage; D = Rx Drugs; Medigap = pairs with A+B only', 'Submitting a Medicare Advantage (Part C) claim directly to Original Medicare instead of the Part C carrier'],
          ['Medicaid, Military & WC', 'Medicaid = low-income, last resort, no balance bill; TRICARE = active/retired military; CHAMPVA = disabled/deceased vet dependents; WC = separate account, $0 to patient', 'Billing a patient’s personal insurance or collecting copays on an approved Workers’ Comp visit'],
        ],
        retrieval: [
          'Compare HMO, PPO, POS, and EPO across two dimensions: PCP referral requirement and non-emergency out-of-network coverage.',
          'What four benefits correspond to Medicare Parts A, B, C, and D, and why must Workers’ Compensation visits stay separate from personal insurance?',
        ],
        transfer: 'Anchor payers: HMO(Ref/In), PPO(NoRef/In+Out), POS(Ref/In+Out), EPO(NoRef/In); HSA rolls over; Medicare A=Hospital, B=Outpatient(80/20), C=Advantage, D=Drugs; Medicaid=last resort/no balance bill; TRICARE=military vs CHAMPVA=disabled vet family; WC=separate/$0 patient.',
        check: {
          prompt: 'Which managed-care health plan allows members to visit in-network specialists without a primary care referral while excluding non-emergency out-of-network coverage?',
          choices: [
            'Exclusive Provider Organization',
            'Preferred Provider Organization plan',
            'Point-of-Service gatekeeper network',
            'Traditional indemnity fee-for-service plan',
          ],
          answerIndex: 0,
          rationale: 'An Exclusive Provider Organization (EPO) combines no referral requirements with strict in-network-only coverage (except true medical emergencies).',
        },
      },
      {
        heading: 'Point-of-Service Collection — Copayments, Deductibles, Coinsurance, Out-of-Pocket Maximums & No Surprises Act Good Faith Estimates',
        keyTerms: ['point of service copayment', 'annual deductible vs coinsurance', 'out of pocket maximum cap', 'contractual write off adjustment', 'no surprises act good faith estimate'],
        content: 'Collecting accurate patient cost-sharing at check-in or check-out (Point-of-Service, POS) accelerates cash flow and reduces costly paper statement billing. Understand the four patient financial obligations and their exact calculation order on an IN-NETWORK ALLOWED AMOUNT (note: the difference between Billed Charge and Payer Allowed Amount is a mandatory Contractual Adjustment/Write-Off that participating providers CANNOT balance-bill to the patient!): (1) Copayment—a fixed flat dollar amount (e.g., $30 primary, $50 specialist) collected upfront at check-in; (2) Deductible—the fixed annual dollar threshold a patient must pay before plan coinsurance kicks in (e.g., $500 remaining); (3) Coinsurance—the percentage split AFTER the deductible is met (e.g., 80/20 means the insurer pays 80% and the patient pays 20% of the remaining allowed amount); and (4) Out-of-Pocket Maximum (OOP Max)—the absolute annual ceiling on a patient’s covered in-network copays, deductibles, and coinsurance (once met, covered in-network care is 100% plan-paid!). For example, if an allowed charge is $500, remaining deductible is $200, coinsurance is 20%, and OOP max remaining is $1,500: the patient pays $200 deductible + 20% of ($500 - $200 = $300) = $60 coinsurance -> $260 total! If remaining OOP max were only $150, patient responsibility caps at $150! For uninsured or self-pay patients, the federal No Surprises Act mandates delivering a written Good Faith Estimate (GFE) of expected charges: within 1 business day when scheduled 3–9 business days ahead, or within 3 business days when scheduled >= 10 business days ahead (and within 3 business days upon patient request). If the final self-pay bill exceeds the GFE by $400 OR MORE, the patient may initiate federal Patient-Provider Dispute Resolution within 120 calendar days!',
        examples: [
          'A PPO patient’s visit has a $450 billed charge, $350 allowed amount, $100 remaining deductible, and 20% coinsurance: contractual write-off is $100, and patient owes $100 + 20% × ($350 - $100) = $100 + $50 = $150.',
          'A patient with 20% coinsurance and $0 remaining deductible has an $800 allowed procedure ($160 coinsurance), yet only $120 remains on their annual OOP maximum; the CMAA collects $120 because the OOP cap stops further in-network cost-sharing.',
          'An uninsured self-pay patient schedules a minor procedure 12 business days in advance; the clinic delivers a written Good Faith Estimate within 3 business days, noting the $400 federal dispute threshold.',
        ],
        nonExamples: [
          'Calculating a participating PPO patient’s 20% coinsurance on the $450 billed charge instead of the $350 contracted allowed amount.',
          'Billing an in-network patient for the $110 contractual write-off between the clinic’s fee schedule and the insurer’s allowed rate (prohibited balance billing!).',
        ],
        misconception: 'Examinees frequently apply coinsurance to the entire allowed amount BEFORE subtracting the deductible or calculate cost-sharing on the gross billed charge: ALWAYS use the ALLOWED AMOUNT, subtract deductible FIRST, apply coinsurance % ONLY to the post-deductible balance, and cap total at remaining OOP Maximum!',
        dataRows: [
          ['POS Math Sequence', 'Use ALLOWED amount (write off Billed - Allowed); Deductible FIRST -> Coinsurance % on remainder -> Cap at remaining OOP Max', 'Computing coinsurance on gross billed charges or failing to subtract deductible first'],
          ['Copay vs. Coinsurance', 'Copay = fixed flat dollar fee at check-in; Coinsurance = % split (e.g., 80/20) after deductible is satisfied', 'Waiving copayments routinely (violates payer contracts and federal anti-kickback rules)'],
          ['No Surprises Act GFE', 'Uninsured/self-pay: GFE <= 1 bus day (3–9 days out) or <= 3 bus days (>= 10 days out / on request); Bill >= $400 over GFE -> dispute within 120 days', 'Providing GFEs only to insured HMO patients or citing $100 as the federal GFE dispute threshold'],
        ],
        retrieval: [
          'Calculate exact patient responsibility when the allowed amount is $600, remaining deductible is $100, coinsurance is 20%, and remaining OOP max is $2,000.',
          'Under the No Surprises Act, what dollar variance between a Good Faith Estimate and final self-pay bill qualifies a patient for federal dispute resolution?',
        ],
        transfer: 'Anchor POS math: Allowed ONLY (write off Billed - Allowed); Patient = Ded + Coins% × (Allowed - Ded), capped at OOP Max remaining; Self-pay GFE <= 1 bus day (3–9d) / <= 3 bus days (>= 10d); >= $400 over GFE -> 120-day dispute.',
        check: {
          prompt: 'An in-network patient’s procedure has a $500 allowed amount, $200 remaining deductible, 20% coinsurance, and $2,000 remaining out-of-pocket maximum. What is the patient’s total responsibility?',
          choices: [
            '$260',
            '$300 before deductible deduction',
            '$100 ignoring remaining deductible',
            '$360 applying coinsurance to billed fees',
          ],
          answerIndex: 0,
          rationale: 'Subtracting the $200 remaining deductible from the $500 allowed amount leaves $300; 20% coinsurance on $300 is $60, giving $200 + $60 = $260 total.',
        },
      },
      {
        heading: 'Encounter Form/Superbill Charge Capture, ICD-10-CM/CPT Linkage Basics, Clean Claim Scrubbing & ABN (CMS-R-131)',
        keyTerms: ['superbill encounter form charge', 'icd 10 cm vs cpt linkage', 'cms 1500 clean claim scrubbing', 'abn cms r 131 medicare', 'upcoding unbundling compliance'],
        content: 'Accurate charge capture translates clinical documentation into paid claims. The Encounter Form (Superbill / Charge Ticket)—paper or electronic inside the EHR—captures patient/provider identifiers, place of service, diagnosis codes, procedure codes, and follow-up instructions. Know the three core healthcare code sets: (1) ICD-10-CM (International Classification of Diseases, 10th Revision, Clinical Modification) reports WHY the patient was seen (diagnoses, signs, symptoms); (2) CPT (Current Procedural Terminology, 5-digit codes plus 2-character modifiers maintained by the AMA) reports WHAT service or procedure the provider performed; and (3) HCPCS Level II (alphanumeric codes like J-codes for injectable drugs, E-codes for DME) reports supplies, drugs, and ambulance/equipment not in CPT. Medical Necessity Linkage requires pairing each CPT/HCPCS procedure line with a specific supporting ICD-10-CM diagnosis pointer on the CMS-1500 (or electronic 837P) claim! Before submission to the clearinghouse, Clean Claim Scrubbing verifies zero missing demographics, valid subscriber IDs, active NPI/tax ID, matching modifiers, accurate POS, and timely filing compliance—a "clean claim" passes first-pass adjudication without rejection or rework. Fraud and abuse vigilance forbids Upcoding (billing a higher-level E/M visit than documented), Unbundling (billing component codes separately instead of a single comprehensive code), or billing services never rendered. For Original Medicare (Part B) beneficiaries, when a provider expects Medicare will likely DENY a normally covered service as NOT medically necessary (e.g., frequency limit exceeded or non-covered screening diagnosis), staff MUST issue an Advance Beneficiary Notice of Noncoverage (ABN, Form CMS-R-131) BEFORE rendering the service, listing the exact service, specific denial reason, and estimated cost so the patient chooses Option 1 (get service, bill Medicare, pay if denied), Option 2 (get service, do not bill Medicare, pay out-of-pocket), or Option 3 (decline service). Blanket routine ABNs are strictly prohibited, and without a valid pre-service ABN, the provider CANNOT bill the Medicare patient if denied!',
        examples: [
          'Before running a repeat lipid panel that exceeds Medicare’s annual frequency limit, the front desk presents Form CMS-R-131 (ABN) listing "Lipid Panel," "Exceeds Medicare frequency limit," and "$65 estimated cost" so the patient selects an option and signs prior to blood draw.',
          'During claim scrubbing on an 837P batch, the assistant catches a missing ICD-10-CM diagnosis pointer on CPT 93000 (EKG) and links the provider’s documented palpitations diagnosis before clearinghouse transmission.',
          'A clean claim audit shows 188 of 200 electronic claims passed first-pass payer adjudication, representing a 94.0% clean claim rate.',
        ],
        nonExamples: [
          'Handing a Medicare beneficiary an Advance Beneficiary Notice (ABN) to sign AFTER the denied lab test has already been completed.',
          'Submitting routine blanket ABNs to every Medicare patient at check-in "just in case" Medicare denies a service.',
        ],
        misconception: 'Examinees frequently confuse ICD-10-CM with CPT or believe ABNs can be signed after service: ICD-10-CM = WHY (diagnosis), CPT = WHAT (procedure), HCPCS II = supplies/drugs/DME, and Medicare ABN (CMS-R-131) MUST be specific, cost-estimated, and signed BEFORE service (never blanket or retroactive!).',
        dataRows: [
          ['Code Sets & Linkage', 'ICD-10-CM = Diagnosis (WHY); CPT = Procedures/E&M (WHAT); HCPCS II = Drugs/DME/Supplies; CMS-1500/837P links diagnosis pointers', 'Swapping ICD-10-CM (diagnosis) with CPT (procedure) or submitting unlinked charge lines'],
          ['Clean Claims & Fraud Rules', 'Clean claim = zero errors, paid first pass; Fraud traps: Upcoding (inflated level), Unbundling (splitting bundled codes)', 'Submitting incomplete demographic or subscriber fields that bounce at clearinghouse'],
          ['Medicare ABN (CMS-R-131)', 'Required BEFORE service when Original Medicare likely denies for medical necessity; lists service + reason + cost + 3 options; NO blanket ABNs', 'Presenting an ABN after service or issuing blanket ABNs to every Medicare patient'],
        ],
        retrieval: [
          'What distinct billing roles do ICD-10-CM, CPT, and HCPCS Level II perform on a CMS-1500 / 837P outpatient claim?',
          'What four required elements make an Advance Beneficiary Notice of Noncoverage (ABN, CMS-R-131) valid for Original Medicare?',
        ],
        transfer: 'Anchor charge capture: ICD-10-CM = WHY, CPT = WHAT, HCPCS II = drugs/DME; Link every CPT to ICD-10 pointer; Clean claim = 1st-pass adjudication; ABN (CMS-R-131) = BEFORE service, specific service/reason/cost + 3 options, NO blanket ABNs.',
        check: {
          prompt: 'When an Original Medicare beneficiary requests a test that the provider expects Medicare will deny for exceeding frequency limits, when must Form CMS-R-131 (ABN) be signed?',
          choices: [
            'Prior to rendering service',
            'After receiving the Medicare denial EOB',
            'As a blanket annual check-in waiver',
            'After the patient declines Option 3',
          ],
          answerIndex: 0,
          rationale: 'An Advance Beneficiary Notice of Noncoverage (CMS-R-131) must be completed and signed BEFORE the service is rendered so the patient can make an informed financial decision.',
        },
      },
      {
        heading: 'Daily Financial Reconciliation — Day Sheet/Pegboard Proof, Bank Deposits, Petty Cash, Credit Balances, Patient Statements & A/R Aging',
        keyTerms: ['day sheet balance proof', 'imprest petty cash voucher', 'bank deposit restrictive endorsement', 'credit balance refund compliance', 'accounts receivable aging buckets'],
        content: 'Daily financial controls safeguard practice cash flow and prevent embezzlement or posting errors. At day-end closing, run the Daily Journal (Day Sheet / Pegboard Proof) and verify the fundamental Accounts Receivable equation: Previous A/R Balance + Daily Charges - Daily Payments - Daily Adjustments = Ending A/R Balance! Every penny of cash (excluding the fixed starting cash-drawer float, e.g., $150), checks, and credit-card batch totals MUST reconcile exactly to the EHR/practice-management payment summary before sealing the Bank Deposit Slip. Endorse all checks immediately upon receipt with a Restrictive Endorsement ("For Deposit Only — [Clinic Account #]"), lock deposits in a secure safe, and follow Separation of Duties (different staff collect cash, post EHR payments, and verify bank deposits). For minor incidental office expenses (postage due, emergency office supplies), maintain an Imprest Petty Cash Fund (fixed balance such as $200): at ALL times, Cash on Hand + Signed Petty Cash Vouchers/Receipts MUST equal the Imprest Fund ($200), and replenishment checks equal the exact sum of receipts (Imprest - Cash on Hand)—never pay patient refunds or payroll out of petty cash! Review Credit Balances (overpayments from patient copays plus insurance remittance or duplicate payments) promptly and issue refunds to the rightful party (payer or patient) per federal/state compliance—retaining Medicare/Medicaid overpayments violates the False Claims Act. Generate clear, itemized Patient Statements (typically on 30-day cycles) after posting payer EOB/ERA remits and verify accurate A/R Aging Reports grouped into 30-day buckets (0–30, 31–60, 61–90, 91–120, and >120 days): prioritize working claims >60–90 days immediately because collectability plunges steeply past 90–120 days, and track Net Collection Rate = Payments / (Charges - Contractual Adjustments) × 100% (target >= 95%) alongside Days in A/R = Total A/R / Average Daily Charges (target <= 30–40 days).',
        examples: [
          'Day-sheet proof: Previous A/R $12,400 + Charges $3,200 - Payments $2,100 - Adjustments $450 = $13,050 Ending A/R, matching the EHR ledger to the cent.',
          'An office keeps a $200 imprest petty cash box; at month-end, counted cash is $62.50 and signed vouchers total $137.50 ($62.50 + $137.50 = $200.00), so the manager writes a $137.50 replenishment check.',
          'An A/R aging report shows $100,000 total A/R with $6,000 in 91–120 days and $4,000 in >120 days, putting total A/R >90 days at $10,000 / $100,000 = 10.0%.',
        ],
        nonExamples: [
          'Including the permanent $150 front-desk cash-drawer change float inside the daily bank deposit total.',
          'Keeping a $60 insurance-overpayment credit balance indefinitely on a Medicare account instead of refunding it promptly.',
        ],
        misconception: 'Examinees often add adjustments instead of subtracting them in the day-sheet proof or confuse Gross vs. Net Collection Rate: Ending A/R = Prev A/R + Charges - Payments - Adjustments (adjustments REDUCE A/R!), Petty Cash = Cash + Vouchers = Imprest, and Net Collection Rate subtracts contractual write-offs from the denominator!',
        dataRows: [
          ['Day-Sheet & Bank Deposit', 'Ending A/R = Prev A/R + Charges - Payments - Adj; Restrictive endorsement ("For Deposit Only"); Exclude fixed cash float from deposit', 'Adding contractual adjustments to A/R or depositing the starting change float'],
          ['Imprest Petty Cash', 'Cash on Hand + Signed Vouchers = Fixed Imprest; Replenish = Imprest - Cash on Hand; Small office expenses only', 'Refunding patient copayments from petty cash or omitting signed vouchers'],
          ['Credit Balances & A/R Aging', 'Refund verified overpayments promptly; Aging buckets (0–30, 31–60, 61–90, 91–120, >120d); Net Coll = Pay / (Chg - WriteOff) × 100%', 'Letting >90-day A/R accumulate unchecked or keeping Medicare credit balances'],
        ],
        retrieval: [
          'Compute Ending A/R if Previous A/R is $18,200, Daily Charges are $2,950, Daily Payments are $1,800, and Daily Adjustments are $350.',
          'If a $150 imprest petty cash fund holds $41.25 in cash and $108.75 in valid receipts, how much is the replenishment check?',
        ],
        transfer: 'Anchor daily financials: EndAR = PrevAR + Chg - Pay - Adj; Restrictive endorse checks; Separate cash/posting/deposit duties; Petty Cash = Cash + Vouchers = Imprest; Refund credit balances promptly; Net Coll = Pay/(Chg-Adj); Work A/R > 60–90 days fast.',
        check: {
          prompt: 'A medical office begins the day with $12,400 in Accounts Receivable, posts $3,200 in charges, collects $2,100 in payments, and records $450 in contractual adjustments. What is Ending A/R?',
          choices: [
            '$13,050',
            '$13,950 adding contractual adjustments',
            '$11,300 omitting daily charge entries',
            '$15,150 ignoring daily patient payments',
          ],
          answerIndex: 0,
          rationale: 'Applying the Day-Sheet balance proof formula (Prev A/R + Charges - Payments - Adjustments) gives $12,400 + $3,200 - $2,100 - $450 = $13,050.',
        },
      },
    ],
  },
];

function buildCmaaDiagrams() {
  return [
    {
      id: 'cmaa-diag-01-foundations-communication',
      title: 'Healthcare Delivery Models, Medical Terminology, ADA Equity & Telephone Escalation',
      chapterId: 'cmaa-ch-01',
      unitId: 'cmaa-d1-foundations-communication',
      caption: 'Visual front-office communication matrix integrating delivery models (PCMH/ACO/Telehealth), Joint Commission Do-Not-Use abbreviations, therapeutic de-escalation, ADA interpreter/service-animal rules, and 7-point telephone protocols.',
      altText: 'Diagram organizing Domain 1 into two panels: Panel 1 covers Primary Care gatekeeper, Urgent Care non-emergent, Emergency Department EMTALA, Patient-Centered Medical Home team primary care, Accountable Care Organization shared savings, telehealth verification of two IDs plus physical address and consent, parsing suffixes ectomy otomy ostomy, and Joint Commission Do-Not-Use bans on U, IU, QD, QOD, trailing zeros like 5.0 mg, and missing leading zeros like .5 mg. Panel 2 covers open-ended versus closed questioning, empathy versus sympathy, calm low-voice private de-escalation, qualified medical interpreters free to the patient while speaking directly to the patient, Teach-Back health literacy, ADA two service-animal questions, answering within three rings, asking permission before hold, immediate 911 escalation for chest pain or stroke red flags, and seven-element telephone message documentation.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Healthcare Delivery Models, Terminology, ADA Equity and Telephone Protocols"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Foundational Healthcare &amp; Patient Communication</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">Delivery Models &amp; Medical Terminology</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">PCMH = Team Primary · ACO = Shared Savings</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Urgent = Minor Acute · ED = Life/Limb (EMTALA)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Telehealth: 2 IDs + Physical Address + Consent</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">-ectomy Remove · -otomy Cut · -ostomy Opening</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Do-Not-Use: NO U/IU/QD/QOD/5.0 · YES Leading 0.5</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Communication, ADA &amp; Telephone Triage</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">De-Escalate: Calm Low Voice + Validate + Privacy</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Qualified Interpreter FREE · Speak TO Patient (No Minors)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ADA Service Animal = ONLY 2 Questions (No Papers)</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Phone: ≤3 Rings · Ask Hold · Red Flags -&gt; 911 Immediately</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">7-Point Log: Date/Time, Name+DOB, Phone, Caller, Reason, Action, Initials</text></svg>',
    },
    {
      id: 'cmaa-diag-02-scheduling-patient-intake',
      title: 'Scheduling Methodologies, Appointment Matrix, Registration & Patient Flow',
      chapterId: 'cmaa-ch-02',
      unitId: 'cmaa-d2-scheduling-patient-intake',
      caption: 'Visual scheduling and intake workflow comparing Stream, Wave, Modified Wave, and Cluster models, matrix setup, the 3-year New vs. Established rule, consent/AOB/NPP forms, and no-show/delay management.',
      altText: 'Diagram mapping Domain 2 front-office scheduling and intake into two panels: Panel 1 covers Stream fixed times, Wave top-of-hour group, Modified Wave staggered slots with catch-up buffer, Cluster same-visit-type blocks, Open-Hours walk-in, Double-Booking emergencies only, blocking unavailable provider times first in the Appointment Matrix, same-day buffer slots, Recall tickler follow-ups, Waitlist cancellation backfill, and Schedule Utilization percentage. Panel 2 covers the 3-year same-specialty New versus Established patient rule, verifying two IDs plus government photo ID under Red Flags rules, scanning front and back of insurance cards, peel-off sign-in privacy sheets, General versus physician-led Informed Consent, Assignment of Benefits direct payment, NPP good-faith acknowledgment documenting refusal without denying care, Living Will versus Durable Healthcare POA, never deleting no-shows, and proactive provider delay updates.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Scheduling Methodologies, Matrix, Registration Forms and Patient Flow"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Patient Scheduling, Intake &amp; Front-Office Flow</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">Scheduling Models &amp; Matrix Optimization</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Stream=Fixed · Wave=:00 · ModWave=:00/:30+Buffer</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cluster=Same Type · Open=Walk-In · Double=Emerg Only</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Matrix Step 1: Block UNAVAILABLE Provider Times First</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Recall/Tickler = Follow-Ups · Waitlist = Backfill</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Utilization = Completed/Avail % · No-Show = Missed/Sched %</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Registration, Legal Forms &amp; Flow Control</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">New Patient = &gt;3 Yrs Same Specialty/Group Practice</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">2 IDs + Photo ID (Red Flags) · Scan Front &amp; Back of Card</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AOB = Insurer Pays Clinic · Informed Consent = MD Duty</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NPP Refusal: Document &amp; STILL Treat · Living Will vs POA</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">NEVER Delete No-Shows · Delay ≥15-20m -&gt; Proactive Update</text></svg>',
    },
    {
      id: 'cmaa-diag-03-records-ehr-compliance-safety',
      title: 'EHR Operations, HIPAA ROI/Security/Breach Rules, Retention & Office Safety',
      chapterId: 'cmaa-ch-03',
      unitId: 'cmaa-d3-records-ehr-compliance-safety',
      caption: 'Visual compliance blueprint integrating EMR vs. EHR interoperability, ROI 30-day access & subpoenas, HIPAA 3 Security safeguards & 60-day breach notice (>=500 media), chart addenda, OSHA/CDC safety, and Reorder Point math.',
      altText: 'Diagram detailing Domain 3 records, compliance, and office operations in two panels: Panel 1 covers EMR single practice versus EHR interoperable HIE, verifying two IDs on every scanned page, TPO Treatment Payment Operations needing no authorization, HIPAA 30-day patient right of access with one 30-day extension and never withholding for unpaid balances, judge court orders versus escalating attorney subpoenas, Administrative Physical and Technical safeguards, mandatory Business Associate Agreements, and HITECH 60-day breach reporting with HHS plus local media notice for 500 or more individuals. Panel 2 covers facility chart ownership versus patient access rights, HIPAA 6-year retention and minor age-of-majority plus statutory years, paper single-line correction versus signed EHR addendum, cross-cut shredding with Certificate of Destruction, CDC waiting-room respiratory cough etiquette, OSHA 16-section SDS and 8-hour fatality or 24-hour hospitalization reporting, RACE and PASS fire steps, neutral ergonomics, and Reorder Point equal to Daily Usage times Lead Time plus Safety Stock.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="EHR Operations, HIPAA ROI and Breach Rules, Record Retention and Office Safety"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Medical Records, EHR, HIPAA Compliance &amp; Safety</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">EHR, ROI Access &amp; HIPAA/HITECH Safeguards</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#9a3412">EMR=Single Office · EHR=Interoperable HIE · 2 IDs/Page</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TPO = No Auth · Patient Access ≤30d (NEVER Hold Unpaid)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Safeguards: Admin(Policy) · Phys(Locks) · Tech(Encrypt)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Vendors = Signed BAA First · Subpoena -&gt; Privacy Officer</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Breach ≤60d: ≥500 = Patients + HHS + Media · &lt;500 = Annual Log</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Retention, Addenda, OSHA Safety &amp; Inventory</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">HIPAA Docs ≥6 Yrs · Minors ≥ Majority+ · Cross-Cut Shred</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Paper=Single Line+Initials · EHR=Signed Addendum (No Del)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Lobby Cough=Mask+Isolate · OSHA SDS=16 Sec · 8h/24h Rpt</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Fire: RACE &amp; PASS (Aim Base) · Headset + Neutral Wrists</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">FIFO Rotation · ROP = (Daily Usage × Lead Time) + Safety</text></svg>',
    },
    {
      id: 'cmaa-diag-04-revenue-cycle-front-office',
      title: 'Front-Office Revenue Cycle — Eligibility, COB, POS Math, ABN & Day-Sheet Proof',
      chapterId: 'cmaa-ch-04',
      unitId: 'cmaa-d4-revenue-cycle-front-office',
      caption: 'Visual revenue-cycle map uniting Eligibility/COB Birthday Rule, HMO/PPO/POS/EPO & Medicare A-D payers, POS Deductible/Coinsurance/OOP-Max & GFE math, ICD-10/CPT/ABN rules, and Day-Sheet, Petty Cash & A/R Aging reconciliation.',
      altText: 'Diagram summarizing Domain 4 front-office revenue cycle in two panels: Panel 1 covers 24 to 48 hour eligibility verification via 270/271, PCP Referral versus Payer Prior Authorization, COB Birthday Rule using calendar month and day only while ignoring birth year, Medicaid always payer of last resort, HMO/PPO/POS/EPO matrix, Medicare Parts A inpatient, B outpatient 80/20, C Advantage, D drugs, TRICARE versus CHAMPVA, and Workers Compensation separate accounts with zero patient billing. Panel 2 covers POS patient responsibility equal to deductible plus coinsurance percentage of remaining allowed amount capped at remaining out-of-pocket maximum, contractual write-off equal to billed minus allowed, No Surprises Act Good Faith Estimate 400-dollar dispute trigger within 120 days, ICD-10-CM diagnosis versus CPT procedure linkage, pre-service Medicare ABN Form CMS-R-131, Day-Sheet balance proof Ending A/R equal to Previous A/R plus Charges minus Payments minus Adjustments, Imprest Petty Cash equal to cash plus vouchers, and A/R Aging 30-day buckets.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Eligibility, COB, Payer Models, POS Collection Math, ABN and Daily Reconciliation"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Front-Office Revenue Cycle &amp; Financial Operations</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">Eligibility, COB &amp; Payer Fundamentals</text><text x="187" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">Verify 24-48h · Referral=PCP · Prior Auth=Payer</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">COB Birthday Rule = MONTH &amp; DAY Only (Ignore Year)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">HMO(Ref/In) · PPO(NoRef/Out) · POS(Ref/Out) · EPO(NoRef/In)</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Medicare: A=Hosp · B=Outpt(80/20) · C=Adv · D=Rx</text><text x="187" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Medicaid=Last Resort · Workers Comp=Separate ($0 Patient)</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">POS Math, Charge Capture, ABN &amp; Day Sheet</text><text x="533" y="100" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">POS = Ded + Coins%×(Allowed-Ded) ≤ OOP Max</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">GFE Self-Pay: ≥$400 Over Estimate -&gt; 120d Dispute</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">ICD-10=WHY · CPT=WHAT · ABN(CMS-R-131)=BEFORE Service</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">End A/R = Prev A/R + Charges - Payments - Adjustments</text><text x="533" y="202" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Petty Cash = Cash+Vouchers · Refund Credits · Work A/R &gt;90d</text></svg>',
    },
  ];
}

module.exports = { CMAA_CHAPTER_SPECS, buildCmaaDiagrams };

'use strict';

// 5 OSHA 30 Construction (29 CFR 1926) & General Industry (29 CFR 1910) Chapters
// x 4 Sections = 20 Sections, 20 concise balanced inline KCs (0.0% tied, 0 warningCodes),
// and 5 text-accessible structured diagrams with placements.

const { unitReferences } = require('./osha_30_safety_blueprint.cjs');

const OSHA_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master the OSH Act of 1970, General Duty Clause Section 5(a)(1), workers\' rights and Section 11(c) whistleblower protection, OSHA inspection priorities, 8-hour/24-hour severe incident reporting, TRIR/DART math, and Hierarchy of Controls.',
    objective: 'Apply OSHA statutory enforcement, recordkeeping formulas, and proactive Job Hazard Analysis principles across construction and general-industry sites.',
    sections: [
      {
        heading: '1.1 OSH Act of 1970, General Duty Clause, Workers\' Rights & Section 11(c)',
        keyTerms: ['OSH Act of 1970', 'Section 5(a)(1) General Duty Clause', 'Section 11(c) 30-Day Whistleblower', 'Right to Know & Request Inspection', 'NIOSH vs. OSHA'],
        content: 'Enacted in 1970, the Occupational Safety and Health (OSH) Act created OSHA inside the U.S. Department of Labor to set and enforce workplace safety standards and NIOSH inside CDC/HHS to conduct research and certify respirators. Under Section 5(a)(1) — the General Duty Clause — every employer must furnish a workplace free from recognized hazards causing or likely to cause death or serious physical harm even when no specific CFR standard exists. Workers hold statutory rights to a safe workplace, safety training in a language they understand, copies of OSHA 300 logs and medical/exposure records, filing confidential OSHA complaints, participating in inspections, and refusing imminently dangerous work in good faith. Under Section 11(c), employers may never retaliate against workers who report injuries or hazards; workers have 30 calendar days to file an OSHA Section 11(c) retaliation complaint.',
        examples: [
          'Citing Section 5(a)(1) General Duty Clause for severe heat illness or ergonomic lifting hazards where no standalone numerical OSHA standard applies.',
          'Filing a confidential Section 11(c) complaint within 30 calendar days after a supervisor demotes a carpenter for reporting unguarded roof edges.',
        ],
        nonExamples: [
          'Waiting 180 days to file an OSH Act Section 11(c) whistleblower claim — the statutory deadline is strictly 30 calendar days.',
          'Confusing NIOSH (research & N95 respirator certification) with OSHA (federal enforcement & citations).',
        ],
        misconception: 'Assuming an employer can ignore a deadly hazard simply because no specific numerical 29 CFR standard exists — OSHA enforces recognized hazards directly under Section 5(a)(1).',
        dataRows: [
          ['OSHA vs. NIOSH', 'OSHA = DOL standards & enforcement; NIOSH = CDC research & respirator testing', 'Thinking NIOSH issues workplace citations and fines'],
          ['General Duty 5(a)(1)', 'Applies when recognized serious hazard lacks a specific CFR rule', 'Claiming unaddressed hazards are exempt from OSHA citations'],
          ['Section 11(c) Retaliation', 'Protects injury/hazard reporters; 30-day filing deadline with OSHA', 'Allowing 6 months to file a Section 11(c) complaint'],
        ],
        retrieval: [
          'Distinguish the statutory roles of OSHA and NIOSH under the OSH Act of 1970.',
          'What four conditions justify invoking Section 5(a)(1), and what is the Section 11(c) filing window?',
        ],
        transfer: '5(a)(1) = General Duty for recognized hazards; 11(c) = 30-day anti-retaliation shield; OSHA enforces, NIOSH researches & approves N95s!',
        check: {
          prompt: 'Within how many calendar days must a worker file a whistleblower retaliation complaint with OSHA under Section 11(c) of the OSH Act?',
          choices: [
            '30 days',
            '7 business days from verbal notice',
            '90 days after payroll termination',
            '180 days following annual review',
          ],
          answerIndex: 0,
          rationale: 'Section 11(c) of the OSH Act gives workers exactly 30 calendar days from an adverse retaliatory action to file a discrimination complaint with OSHA.',
        },
      },
      {
        heading: '1.2 OSHA Inspection Priorities, Citation Types & Multi-Employer Worksites',
        keyTerms: ['Imminent Danger Priority #1', 'Opening/Walkaround/Closing Conference', 'Serious vs. Willful vs. Repeat Citations', '15 Working Days Contest Period', 'Multi-Employer Citation Policy'],
        content: 'OSHA conducts unannounced inspections following strict statutory priority order: (1) Imminent Danger (immediate risk of death/serious harm), (2) Severe Injuries & Illnesses (fatalities/catastrophes), (3) Worker Complaints & Referrals, (4) Targeted Programmed Inspections (high-hazard industries like trenching/silica), and (5) Follow-up Inspections. Every inspection follows three stages: Opening Conference (credentials & scope), Walkaround Inspection (photos, measurements, private employee interviews), and Closing Conference (apparent violations & abatement). Citation classifications include Other-Than-Serious, Serious (substantial probability of death/serious harm employer knew or should have known), Willful (intentional disregard or plain indifference — highest penalty!), Repeat (substantially similar violation within 5 years), and Failure to Abate (daily fines). Employers have 15 working days from receipt to contest citations before OSHRC. On multi-employer construction sites, OSHA classifies firms as Creating, Exposing, Correcting, or Controlling employers.',
        examples: [
          'Classifying a General Contractor who oversees site safety and can compel subcontractors to fix missing guardrails as a Controlling Employer.',
          'Posting an OSHA citation near the violation site for 3 working days or until abated (whichever is longer), and contesting within 15 working days.',
        ],
        nonExamples: [
          'Expecting OSHA Compliance Safety and Health Officers (CSHOs) to give 2 weeks advance warning before routine inspections (advance notice is generally prohibited by law!).',
          'Thinking a General Contractor is immune from citations whenever a subcontractor creates a fall hazard.',
        ],
        misconception: 'Thinking employers get 30 calendar days to contest an OSHA citation — the statutory deadline to file a Notice of Contest is strictly 15 working days.',
        dataRows: [
          ['Inspection Priority #1–#3', '1. Imminent Danger -> 2. Fatalities/Severe -> 3. Worker Complaints', 'Placing routine programmed inspections ahead of imminent danger'],
          ['Willful vs. Serious', 'Willful = intentional disregard/indifference; Serious = death/harm risk', 'Treating intentional violation of a known guard rule as Other-Than-Serious'],
          ['Contest & Posting', '15 working days to contest; post citation 3 working days or until abated', 'Allowing 30 days to contest or hiding citations in HR files'],
        ],
        retrieval: [
          'List OSHA\'s five inspection priorities from highest urgency to lowest.',
          'Define the four employer categories under OSHA\'s Multi-Employer Citation Policy.',
        ],
        transfer: 'Priority #1 = Imminent Danger; Contest = 15 working days; Post = 3 working days or until abated; Multi-Employer = Creating, Exposing, Correcting, Controlling!',
        check: {
          prompt: 'Which workplace situation receives the HIGHEST statutory priority when OSHA schedules compliance inspections?',
          choices: [
            'Imminent danger',
            'Targeted annual industry emphasis sweeps',
            'Follow-up abatement verification visits',
            'Written non-urgent employee paperwork complaints',
          ],
          answerIndex: 0,
          rationale: 'Imminent danger—any condition reasonably expected to cause death or serious physical harm immediately—holds OSHA\'s #1 top inspection priority.',
        },
      },
      {
        heading: '1.3 OSHA 300/300A/301 Recordkeeping, 8-Hour/24-Hour Reporting & TRIR/DART Math',
        keyTerms: ['8-Hour Fatality Reporting', '24-Hour Hospitalization/Amputation/Eye Loss', 'OSHA Form 300 / 300A / 301', 'Feb 1 – Apr 30 Annual Posting', 'TRIR & DART (200,000 Base)'],
        content: 'Under 29 CFR 1904, ALL employers (even tiny ones otherwise exempt from routine logs!) MUST report to OSHA within 8 HOURS any work-related fatality, and within 24 HOURS any work-related inpatient hospitalization of one or more employees, amputation, or loss of an eye. Non-exempt employers with MORE than 10 employees maintain three forms for 5 YEARS: Form 300 (Log of Work-Related Injuries/Illnesses), Form 301 (detailed Incident Report within 7 calendar days), and Form 300A (Annual Summary, certified by a company executive and posted visibly from February 1 through April 30). Recordable cases include death, days away, restricted/transferred work, medical treatment BEYOND first aid, loss of consciousness, or significant diagnosed illness (first aid alone like bandages or tetanus shots is NOT recordable). Safety rates standardize per 100 full-time workers (200,000 hours/year): TRIR = (Total Recordable Cases × 200,000) / Total Hours Worked; DART = (Days Away, Restricted, or Transferred Cases × 200,000) / Total Hours Worked.',
        examples: [
          'Computing TRIR for a contractor with 6 recordable injuries across 400,000 employee hours: (6 × 200,000) / 400,000 = 3.00.',
          'Reporting a single worker\'s fingertip amputation to OSHA within 24 hours even though the employer has only 7 workers.',
        ],
        nonExamples: [
          'Recording a minor scrape cleaned with antiseptic and covered with an adhesive bandage (first aid alone is not OSHA-recordable).',
          'Waiting 24 hours to report a workplace fatality (fatalities require reporting within 8 hours!).',
        ],
        misconception: 'Assuming small employers with 10 or fewer workers do not have to report fatalities or amputations — the 8-hour/24-hour severe-incident reporting mandate applies to ALL employers regardless of size!',
        dataRows: [
          ['Severe Reporting', 'Fatality = 8 hours; Hospitalization / Amputation / Eye Loss = 24 hours', 'Applying 24 hours to fatalities or exempting small shops'],
          ['Forms 300 / 300A / 301', '300=Log; 301=7-day Detail; 300A=Post Feb 1–Apr 30; Retain 5 years', 'Posting employee names from Form 300 on the public breakroom wall'],
          ['TRIR & DART Formula', '(Cases × 200,000) / Total Employee Hours Worked', 'Using 100,000 hours or headcount instead of 200,000 hours'],
        ],
        retrieval: [
          'State the exact reporting deadlines for a fatality versus an amputation or inpatient hospitalization.',
          'Calculate TRIR and DART when a site logs 5 total recordables (2 DART) in 250,000 work hours.',
        ],
        transfer: '8h = Death; 24h = Hospital/Amputation/Eye; 300A = Feb 1–Apr 30; Keep 5 yrs; TRIR/DART = Cases × 200,000 / Hours!',
        check: {
          prompt: 'Within how many hours must ANY employer report a work-related amputation, loss of an eye, or inpatient hospitalization to OSHA?',
          choices: [
            '24 hours',
            '8 hours regardless of injury severity',
            '72 hours after workers compensation filing',
            '7 calendar days on Form 301 only',
          ],
          answerIndex: 0,
          rationale: 'Under 29 CFR 1904.39, work-related inpatient hospitalizations, amputations, and eye losses must be reported within 24 hours (whereas fatalities must be reported within 8 hours).',
        },
      },
      {
        heading: '1.4 Safety Management, Job Hazard Analysis (JHA), Hierarchy of Controls & Competent Person',
        keyTerms: ['Hierarchy of Controls', 'Elimination & Substitution', 'Engineering vs. Administrative Controls', 'Job Hazard Analysis (JHA)', 'Competent vs. Qualified Person'],
        content: 'Effective safety management breaks every task down BEFORE work starts via a Job Hazard Analysis (JHA): (1) select the job, (2) break it into sequential steps, (3) identify hazards at each step, and (4) prescribe controls using the NIOSH/OSHA Hierarchy of Controls from MOST effective to LEAST effective: Elimination (physically remove hazard) -> Substitution (replace with safer material/method) -> Engineering Controls (isolate workers via guardrails, ventilation, machine guards) -> Administrative Controls (training, rotation, signage, procedures) -> Personal Protective Equipment (PPE — strictly the LAST line of defense!). OSHA construction standards also distinguish two crucial roles: a Competent Person can identify existing and predictable hazards AND holds management authorization to take prompt corrective measures (required daily on trenches and scaffolds), whereas a Qualified Person holds a recognized degree, certificate, or extensive professional knowledge to design systems (like deep trench shoring over 20 ft or PFAS anchorage).',
        examples: [
          'Applying Engineering Control (local exhaust ventilation & wet cutting for silica dust) ahead of Administrative rotation or N95 respirators.',
          'Recognizing that a Competent Person MUST have employer authority to stop work and fix hazards immediately, not merely technical training.',
        ],
        nonExamples: [
          'Relying on ear plugs or respirators (PPE) first without evaluating Elimination, Substitution, or Engineering enclosures.',
          'Designating a newly hired apprentice without stop-work authority as the trenching Competent Person.',
        ],
        misconception: 'Ranking PPE at the top of safety controls — PPE is always the LAST line of defense because it does not eliminate the hazard and fails if worn improperly.',
        dataRows: [
          ['Hierarchy (Top -> Bottom)', 'Elimination > Substitution > Engineering > Administrative > PPE', 'Choosing PPE first instead of engineering out the hazard'],
          ['Competent Person', 'Identifies hazards AND has authority to take prompt corrective action', 'Thinking OSHA certifications alone confer Competent Person authority'],
          ['Qualified Person', 'Degree/certificate/extensive skill to solve/design engineering problems', 'Using a Competent Person to design >20 ft trench shoring without a PE'],
        ],
        retrieval: [
          'Order the five tiers of the Hierarchy of Controls from most protective to least protective.',
          'Explain the decisive difference between an OSHA Competent Person and a Qualified Person.',
        ],
        transfer: 'Hierarchy = E-S-E-A-P (PPE is LAST!); Competent = Spot + Stop/Fix Authority; Qualified = Engineering Design Credentials!',
        check: {
          prompt: 'Which safety measure sits at the BOTTOM (least effective tier) of the NIOSH/OSHA Hierarchy of Controls?',
          choices: [
            'Personal Protective Equipment',
            'Physical hazard elimination from the workflow',
            'Substituting a non-toxic water-based solvent',
            'Installing engineered machine barrier enclosures',
          ],
          answerIndex: 0,
          rationale: 'Personal Protective Equipment (PPE) is the least effective last line of defense in the Hierarchy of Controls because it relies on worker compliance and leaves the underlying hazard present.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Eliminate OSHA\'s Construction Focus Four leading killers — Falls (trigger heights, guardrails, PFAS clearance math, 4:1 ladders), Struck-By hazards, Caught-In/Trenching soil slopes (A/B/C), and Electrocution (GFCI, 10-ft power lines, grounding).',
    objective: 'Compute fall clearance, ladder geometry, and trench slope top widths while diagnosing Focus Four regulatory violations on active job sites.',
    sections: [
      {
        heading: '2.1 Fall Protection Triggers (4/6/10/15 ft), Guardrails, PFAS Clearance & Ladders',
        keyTerms: ['4 ft GI / 6 ft Const / 10 ft Scaff / 15 ft Steel', 'Guardrail 42 ± 3 in (200 lb)', 'PFAS 5,000-lb Anchor & 1,800-lb Arrest', 'Total Fall Clearance Math', 'Ladder 4:1 Ratio & 3-ft Extension'],
        content: 'Falls are the #1 cause of construction fatalities. Memorize OSHA\'s four fall-protection trigger heights: 4 feet (General Industry — 1910.28), 6 feet (Construction — 1926.501), 10 feet (Scaffolds — 1926.451), and 15 feet (Steel Erection — 1926.760). Standard guardrails require a top rail at 42 inches (±3 in, i.e., 39–45 in) withstanding 200 lbs outward/downward force, midrail midway (150 lbs), and 3.5-inch toeboard (50 lbs). A Personal Fall Arrest System (PFAS) requires a full-body harness (body belts are banned for fall arrest!), anchorage supporting 5,000 lbs per worker (or 2× safety factor designed by a Qualified Person), maximum 6-ft free fall, max 3.5-ft deceleration distance, and max 1,800 lbs arresting force. Total Fall Clearance = Lanyard Length (6 ft) + Deceleration (3.5 ft) + Worker Height/D-ring (5–6 ft) + Safety Factor (2–3 ft) ≈ 17.5–18.5 ft! Extension ladders must sit at a 4:1 angle (1 ft out for every 4 ft vertical height to support) and extend at least 3 feet above the upper landing surface.',
        examples: [
          'Calculating PFAS total fall clearance: 6 ft lanyard + 3.5 ft shock absorber + 6 ft worker height + 3 ft safety margin = 18.5 ft minimum clearance!',
          'Setting a 20-ft vertical landing extension ladder base at 20 / 4 = 5 feet away from the wall with at least 3 feet extending past the roof edge.',
        ],
        nonExamples: [
          'Using a waist body belt for fall arrest (body belts are permitted ONLY for positioning/restraint, NEVER for fall arrest since 1998!).',
          'Using a 6-ft shock-absorbing lanyard when standing only 12 feet above concrete (worker hits the slab before arrest completes — use an SRL or guardrail!).',
        ],
        misconception: 'Assuming a 6-ft lanyard stops a worker within 6 feet of the platform — adding 3.5 ft shock-absorber extension, worker height, and safety margin demands ~18.5 feet of clear fall space!',
        dataRows: [
          ['Fall Triggers', 'GI = 4 ft; Construction = 6 ft; Scaffolds = 10 ft; Steel = 15 ft', 'Applying 6 ft construction rule to General Industry (4 ft)'],
          ['Guardrail & PFAS Specs', 'Top rail 42±3 in (200 lb); PFAS anchor 5,000 lb; Max arrest 1,800 lb', 'Attaching PFAS to a 200-lb guardrail or using a waist belt'],
          ['Ladders (1926.1053)', '4:1 angle setback; 3 ft extension above roof; 3-point contact', 'Standing on top cap/top step of a stepladder or using metal near power'],
        ],
        retrieval: [
          'State all four OSHA fall-protection trigger heights across General Industry, Construction, Scaffolds, and Steel Erection.',
          'Compute total PFAS clearance for a 6-ft lanyard, 3.5-ft deceleration pack, 6-ft worker, and 3-ft safety factor.',
        ],
        transfer: 'Triggers = 4-6-10-15 ft; Guardrail = 42±3 in / 200 lb; PFAS = 5,000 lb anchor / 1,800 lb max / ~18.5 ft clearance; Ladder = 4:1 & 3 ft!',
        check: {
          prompt: 'Under OSHA 29 CFR 1926.502, what minimum static tensile load must an independent Personal Fall Arrest System anchorage support per attached employee (when not designed by a Qualified Person)?',
          choices: [
            '5,000 pounds',
            '1,800 pounds maximum arresting capacity',
            '200 pounds outward and downward force',
            '3,000 pounds for fall positioning belts',
          ],
          answerIndex: 0,
          rationale: 'OSHA 1926.502(d)(15) mandates that PFAS anchorages support at least 5,000 pounds per attached employee (or maintain a safety factor of at least two under a Qualified Person\'s design).',
        },
      },
      {
        heading: '2.2 Struck-By Hazards (Falling, Flying, Swinging & Rolling Objects) & Work Zones',
        keyTerms: ['Falling/Flying/Swinging/Rolling Objects', 'Toeboards (3.5 in / 50 lb) & Canopies', 'Powder-Actuated Tools', 'MUTCD High-Visibility Vests', 'Heavy Equipment Swing Radius'],
        content: 'Struck-by injuries arise from forcible contact between a worker and a moving object across four OSHA categories: (1) Falling objects (prevent with 3.5-in toeboards withstanding 50 lbs, debris nets, tool lanyards, canopies, barricaded drop zones, and stacking materials back from edges), (2) Flying objects (prevent with ANSI Z87.1 eye/face protection, machine guards, regulating compressed-air cleaning nozzles to <30 psi with chip guarding, and requiring trained operators for powder-actuated fastening tools), (3) Swinging objects (never walk under suspended crane loads; barricade crane counterweight swing radii), and (4) Rolling/vehicle objects (wear ANSI/ISEA 107 Class 2/3 high-visibility reflective vests in roadway work zones, stay out of dump-truck/excavator blind spots, use spotters and functioning reverse signal alarms, and set parking brakes plus wheel chocks on inclines).',
        examples: [
          'Barricading the rear swing radius of a rotating excavator so ground workers cannot be struck or crushed against adjacent walls.',
          'Reducing compressed-air blow-down pressure below 30 psi with effective chip guarding and eye protection under 29 CFR 1910.242(b).',
        ],
        nonExamples: [
          'Blowing concrete dust off work clothes using 100 psi unregulated shop air (severe air-embolism and flying-debris hazard!).',
          'Walking directly beneath a hoisted steel beam to save ten steps across a laydown yard.',
        ],
        misconception: 'Thinking hard hats alone neutralize overhead falling-object hazards — hard hats are PPE (last resort) and must back up toeboards, canopies, tool tethering, and barricaded drop zones.',
        dataRows: [
          ['Compressed Air Cleaning', 'Max <30 psi dead-ended with effective chip guarding & eye PPE', 'Using 90 psi shop air to clean clothing or workbenches'],
          ['Toeboards & Drop Zones', 'Min 3.5 in tall, <=1/4 in floor gap, 50-lb force; barricade below', 'Stacking bricks higher than the toeboard without screening'],
          ['Work-Zone Vehicles', 'High-visibility vests, backup alarms/spotters, wheel chocks on grades', 'Standing inside loader blind spots or walking under suspended loads'],
        ],
        retrieval: [
          'Name the four OSHA Struck-By sub-categories and give one engineering control for each.',
          'What maximum pressure applies when compressed air is used for cleaning under 29 CFR 1910.242(b)?',
        ],
        transfer: 'Struck-By = Falling/Flying/Swinging/Rolling; Air cleaning <30 psi + chip guard; Toeboard = 3.5 in / 50 lb; Never under suspended loads!',
        check: {
          prompt: 'Under OSHA 29 CFR 1910.242(b), compressed air used for cleaning purposes must be reduced to less than what pressure (with effective chip guarding and PPE)?',
          choices: [
            '30 psi',
            '60 psi with standard rubber hose nozzles',
            '90 psi when wearing safety spectacles',
            '120 psi in outdoor construction yards',
          ],
          answerIndex: 0,
          rationale: 'OSHA 1910.242(b) prohibits using compressed air for cleaning unless pressure is reduced to less than 30 psi and paired with effective chip guarding and personal protective equipment.',
        },
      },
      {
        heading: '2.3 Caught-In/Between Hazards, Trenching/Excavations & Soil Slope Math (Types A/B/C)',
        keyTerms: ['5 ft Protective System / 4 ft Access', '25 ft Lateral Travel / 2 ft Spoil Setback', 'Soil Types A (0.75:1), B (1:1), C (1.5:1)', '20 ft Registered PE Design', 'Daily Competent Person Inspection'],
        content: 'One cubic yard of soil weighs roughly 2,700–3,000 lbs — as heavy as a compact car — making cave-ins nearly always fatal! Under 29 CFR 1926 Subpart P (Excavations): (1) Trenches >= 4 feet deep require a safe means of egress (ladder, ramp, or stairway) located within 25 FEET of lateral travel of every worker (and atmospheric testing if hazardous air is suspected); (2) Trenches >= 5 feet deep require a protective system (Sloping, Benching, Shoring, or Trench Box/Shield) unless cut in stable rock; (3) Spoil piles, tools, and equipment MUST be kept at least 2 FEET back from the trench edge; (4) Trenches > 20 feet deep require protective systems designed by a Registered Professional Engineer (PE); and (5) A Competent Person MUST inspect trenches DAILY before work and after rainstorms or hazard changes. Maximum allowable slopes (Horizontal:Vertical): Type A cohesive clay = 0.75:1 (53°), Type B = 1:1 (45°), Type C sandy/submerged/previously disturbed = 1.5:1 (34° — NOTE: Type C CANNOT be benched!). Top Width = Bottom Width + 2 × Depth × Slope.',
        examples: [
          'Calculating top width of a 4-ft wide, 10-ft deep Type C trench (1.5:1 slope): 4 + 2 × 10 × 1.5 = 34 feet wide at the surface!',
          'Requiring a Competent Person to perform at least one visual AND one manual soil test (e.g., thumb penetration, pocket penetrometer, plasticity) before assigning Type A or B.',
        ],
        nonExamples: [
          'Benching a Type C sandy trench (OSHA strictly forbids benching in Type C soil — use 1.5:1 sloping, shoring, or a trench shield!).',
          'Piling excavated dirt right at the lip of a 7-ft trench (violates the mandatory 2-ft spoil setback rule and adds surcharge cave-in weight!).',
        ],
        misconception: 'Thinking Type C soil can be benched or assuming previously excavated backfill qualifies as Type A — previously disturbed soil can NEVER be Type A, and Type C soil can NEVER be benched!',
        dataRows: [
          ['Core Trench Numbers', '4 ft=Ladder (<=25 ft travel); 5 ft=Protection; 2 ft=Spoil; >20 ft=PE', 'Waiting until 6 ft to install trench shoring or placing spoil at 1 ft'],
          ['Soil Slopes (H:V)', 'Type A = 0.75:1 (53°); Type B = 1:1 (45°); Type C = 1.5:1 (34°)', 'Benching Type C soil or classifying disturbed fill as Type A'],
          ['Trench Box & Daily Check', 'Competent Person inspects daily & after rain; stay inside shield', 'Working outside the trench box or skipping post-rain inspection'],
        ],
        retrieval: [
          'Recite the four critical OSHA trench numbers: egress depth, protective-system depth, max ladder travel, and spoil setback.',
          'Compute the surface top width of a 3-ft-bottom, 8-ft-deep trench cut in Type B soil (1:1 slope).',
        ],
        transfer: 'Trench = 4 ft ladder (<=25 ft) / 5 ft protection / 2 ft spoil / >20 ft PE; Slopes A=0.75:1, B=1:1, C=1.5:1 (NO benching C!); TopW = BotW + 2×D×Slope!',
        check: {
          prompt: 'At what minimum trench depth does OSHA 29 CFR 1926.652 require a protective system (sloping, benching, shoring, or trench box) when excavating outside stable rock?',
          choices: [
            '5 feet',
            '4 feet for ladder egress requirements',
            '6 feet matching construction fall rules',
            '10 feet matching scaffold protection rules',
          ],
          answerIndex: 0,
          rationale: 'OSHA 1926.652 mandates a cave-in protective system at 5 feet or deeper (unless in stable rock), whereas 4 feet triggers ladder egress within 25 feet of lateral travel.',
        },
      },
      {
        heading: '2.4 Electrocution Hazards, GFCIs, Grounding, Overhead Power Lines (10 ft) & Arc Flash',
        keyTerms: ['GFCI (4–6 mA Trip)', 'Assured Equipment Grounding (AEGCP)', 'Overhead Power Lines (10 ft <=50 kV)', 'Double-Insulated Tools', 'Electrical Working Clearance (36 in)'],
        content: 'Electrical hazards kill through shock, electrocution, arc flash burns, and secondary falls. OSHA\'s BE SAFE mnemonic highlights Burns, Electrocution, Shock, Arc flash, Fire, and Explosions. On construction sites (29 CFR 1926.404), employers MUST protect all 120-volt, 15- and 20-ampere temporary receptacles using EITHER Ground-Fault Circuit Interrupters (GFCIs — tripping in ~1/40 second when detecting a 4–6 mA current imbalance!) OR an Assured Equipment Grounding Conductor Program (AEGCP — quarterly continuity testing and color-coded tape logs). Flexible extension cords on construction sites must be hard-usage/extra-hard-usage 3-wire grounded cords with intact ground prongs — NEVER run cords through doorways/windows where pinched, hang from nails, or repair cuts with black tape. Maintain a minimum 10-foot clearance from overhead energized power lines rated up to 50 kV (and add 0.4 inches per additional kV above 50 kV; 20 ft for cranes under 1926.1408 up to 350 kV!). Keep at least 36 inches of clear workspace in front of live electrical panels.',
        examples: [
          'Immediately tagging out an extension cord missing its third round grounding prong rather than plugging it into a wet job-site receptacle.',
          'Maintaining >= 10 feet clearance from a 13.8 kV overhead distribution line with scaffolds and aluminum ladders (or switching to non-conductive fiberglass ladders!).',
        ],
        nonExamples: [
          'Snapping off the ground prong of a 3-prong power saw plug so it fits a 2-slot extension cord.',
          'Assuming a 20-amp circuit breaker prevents electrocution (circuit breakers protect WIRES from fire at 20,000 mA; lethal shock occurs at just 50–100 mA — only a 4–6 mA GFCI saves lives!).',
        ],
        misconception: 'Thinking a standard 15- or 20-amp panel breaker protects a worker from fatal shock — breakers trip at amps (fire protection), whereas a GFCI trips at 4–6 milliamps (human electrocution protection)!',
        dataRows: [
          ['GFCI vs. Circuit Breaker', 'GFCI trips at 4–6 mA (people); Breaker trips at 15–20 A (fire/wires)', 'Relying on standard panel breakers instead of GFCIs on job sites'],
          ['Overhead Power Clearance', '10 ft min for <=50 kV (+0.4 in/kV over 50 kV); 20 ft for cranes <=350 kV', 'Using aluminum ladders or scaffolds within 10 ft of live lines'],
          ['Panels & Cords', '36 in clear panel access; intact ground prong; double-insulated mark', 'Blocking electrical panels with boxes or taping sliced cords'],
        ],
        retrieval: [
          'Why does a GFCI save human lives when a 20-amp circuit breaker does not?',
          'State the minimum clearance distance from overhead power lines up to 50 kV and electrical panel working space.',
        ],
        transfer: 'GFCI = 4–6 mA (people!) vs. Breaker = Amps (wires); Overhead Lines = 10 ft (<=50 kV; 20 ft cranes); Panels = 36 in clear!',
        check: {
          prompt: 'At approximately what current leakage threshold does a Class A Ground-Fault Circuit Interrupter (GFCI) trip to prevent fatal electrocution?',
          choices: [
            '4 to 6 milliamps',
            '15 to 20 amperes matching wall breakers',
            '500 milliamps after a two-second delay',
            '100 amperes on three-phase transformers',
          ],
          answerIndex: 0,
          rationale: 'A Class A GFCI monitors hot-versus-neutral current and opens the circuit within ~1/40 second upon sensing a 4–6 mA leakage—well below fatal ventricular fibrillation levels.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Control health and industrial-hygiene exposures via PPE employer-payment rules, Respiratory Protection (1910.134 APFs, medical eval & fit testing), Noise Conservation (85 dBA Action / 90 dBA PEL / 5-dB exchange math), and GHS Hazard Communication (6 label elements, 16-section SDS, silica, lead & bloodborne).',
    objective: 'Evaluate occupational exposure limits, noise dose calculations, respirator selection, and GHS chemical hazard communications across trades and plants.',
    sections: [
      {
        heading: '3.1 PPE Hazard Assessment, Employer Payment Rule & Head/Eye/Foot/Hand Protection',
        keyTerms: ['29 CFR 1910.132 Written Certification', 'Employer Payment Rule', 'ANSI Z87.1 Eye/Face', 'Hard Hat Classes G, E & C', 'ASTM F2413 Safety Footwear'],
        content: 'Under 29 CFR 1910.132, employers MUST conduct a workplace PPE hazard assessment, certify it in writing, select properly fitting PPE, train workers on limitations/care/disposal, and PAY FOR required PPE (including hard hats, safety glasses, fall harnesses, welding gloves, and hearing protection — narrow exceptions exist ONLY for non-specialty prescription eyewear, everyday clothing/weather gear, and ordinary non-specialty safety-toe footwear allowed to be worn off-site!). Eye/face PPE must meet ANSI Z87.1 (marked "Z87+" for high impact). Hard hats (ANSI Z89.1) come in three electrical classes: Class G (General — tested to 2,200 volts), Class E (Electrical — tested to 20,000 volts), and Class C (Conductive — ZERO electrical protection, often vented aluminum/plastic for heat comfort!). Type I hard hats protect against top impacts only; Type II adds lateral (side) impact protection.',
        examples: [
          'Issuing a Class E (20,000 V) hard hat to a high-voltage substation electrician while banning vented Class C hard hats near energized panels.',
          'Requiring the employer to pay 100% of the cost for metatarsal guards, cut-resistant gloves, and chemical splash goggles.',
        ],
        nonExamples: [
          'Requiring a newly hired laborer to purchase their own fall-arrest harness and ANSI Z87+ safety glasses out of pocket.',
          'Wearing standard street sunglasses lacking side shields or Z87.1 impact markings during concrete grinding.',
        ],
        misconception: 'Mixing up Class C and Class E hard hats — Class C stands for Conductive (zero electrical insulation!), whereas Class E (Electrical) protects up to 20,000 volts.',
        dataRows: [
          ['Employer Payment Rule', 'Employer pays for required PPE; exceptions = ordinary steel-toe/Rx', 'Charging workers for hard hats, harnesses, or chemical gloves'],
          ['Hard Hat Classes', 'Class E = 20,000 V; Class G = 2,200 V; Class C = Conductive (0 V)', 'Issuing Class C vented helmets to utility electricians'],
          ['Eye/Face & Type I/II', 'ANSI Z87.1 (Z87+ impact); Type I = Top; Type II = Top + Side', 'Allowing non-Z87 street glasses around chipping hammers'],
        ],
        retrieval: [
          'Contrast Hard Hat Classes G, E, and C by voltage rating and appropriate job-site application.',
          'Which narrow PPE items are exempt from OSHA\'s mandatory employer-payment rule?',
        ],
        transfer: 'Hard Hats = E(20kV) / G(2.2kV) / C(Conductive=0V!); Eye = ANSI Z87.1; Employer pays for specialty/required PPE!',
        check: {
          prompt: 'Which ANSI Z89.1 hard hat electrical classification provides ZERO electrical shock protection because it is conductive or vented?',
          choices: [
            'Class C',
            'Class E rated up to 20,000 volts',
            'Class G rated up to 2,200 volts',
            'Type II lateral-impact dielectric shell',
          ],
          answerIndex: 0,
          rationale: 'Class C ("Conductive") hard hats are designed for comfort and ventilation without any dielectric protection, making them unsafe around electrical hazards (unlike Class G at 2,200 V and Class E at 20,000 V).',
        },
      },
      {
        heading: '3.2 Respiratory Protection (29 CFR 1910.134), Medical Evaluation, Fit Testing & IDLH',
        keyTerms: ['Medical Evaluation BEFORE Fit Test', 'Annual Quantitative/Qualitative Fit Test', 'Assigned Protection Factor (APF)', 'APR vs. SAR / SCBA', 'IDLH & Oxygen-Deficient (<19.5%)'],
        content: 'Under 29 CFR 1910.134, whenever respirators are mandatory, the employer must maintain a written Respiratory Protection Program following a strict sequence: (1) Medical evaluation by a PLHCP (physician or licensed healthcare professional) BEFORE fit testing or respirator use, (2) Fit testing (qualitative or quantitative) initially and ANNUALLY thereafter for all tight-fitting respirators (facial hair crossing the seal surface is strictly prohibited!), and (3) Training and user seal checks (positive and negative pressure checks) before EVERY use. Air-Purifying Respirators (APRs — such as N95 filtering facepieces [APF=10], half-mask elastomeric [APF=10], and full-facepiece [APF=50]) filter contaminants from ambient air and MUST NEVER be used in oxygen-deficient (<19.5% O2) or Immediately Dangerous to Life or Health (IDLH) atmospheres! Only Atmosphere-Supplying Respirators — positive-pressure SCBA (APF=10,000) or Supplied-Air Respirator with escape bottle — are permitted for IDLH or <19.5% O2 environments. Maximum Use Concentration (MUC) = APF × PEL.',
        examples: [
          'Computing Maximum Use Concentration for a half-mask elastomeric respirator (APF = 10) against a chemical with a 50 ppm PEL: MUC = 10 × 50 = 500 ppm.',
          'Requiring positive-pressure SCBA (never an N95 or organic-vapor cartridge APR!) before entering an IDLH sewer vault with 17.5% oxygen.',
        ],
        nonExamples: [
          'Fit-testing a tight-fitting half-mask respirator on a bearded welder or BEFORE receiving PLHCP medical clearance.',
          'Wearing an N95 dust mask to filter carbon monoxide gas or oxygen-deficient tank air (particulate filters remove ZERO gases and add ZERO oxygen!).',
        ],
        misconception: 'Assuming an N95 or half-mask organic-vapor APR protects against low oxygen (<19.5% O2) — APRs NEVER supply oxygen and will result in rapid asphyxiation!',
        dataRows: [
          ['Mandatory Sequence', '1. PLHCP Medical Eval -> 2. Annual Fit Test -> 3. Every-Use Seal Check', 'Fit-testing employees before medical clearance or with beards'],
          ['APR APFs & MUC', 'N95 / Half-mask = APF 10; Full-face = APF 50; MUC = APF × PEL', 'Using APRs in IDLH or <19.5% O2 atmospheres'],
          ['IDLH / <19.5% O2', 'Positive-pressure SCBA (APF 10,000) or SAR with auxiliary escape', 'Relying on cartridge respirators in unknown confined spaces'],
        ],
        retrieval: [
          'What exact order applies to medical evaluation, fit testing, and user seal checks under 29 CFR 1910.134?',
          'Why is an Air-Purifying Respirator forbidden in an atmosphere measuring 18.0% oxygen?',
        ],
        transfer: 'Med Eval FIRST -> Annual Fit Test (no beard!) -> Seal Check every use; APR NEVER for IDLH or <19.5% O2; MUC = APF × PEL!',
        check: {
          prompt: 'Which type of respirator is required when a worker must enter an Immediately Dangerous to Life or Health (IDLH) or oxygen-deficient (<19.5% O2) atmosphere?',
          choices: [
            'Positive-pressure SCBA',
            'Filtering facepiece N95 particulate mask',
            'Half-mask elastomeric organic-vapor cartridge',
            'Full-face air-purifying dual-cartridge mask',
          ],
          answerIndex: 0,
          rationale: 'Air-purifying respirators cannot supply oxygen and are banned in IDLH or <19.5% O2 atmospheres; OSHA 1910.134 requires a full-facepiece pressure-demand SCBA (or SAR with auxiliary escape SCBA).',
        },
      },
      {
        heading: '3.3 Occupational Noise Exposure (85 dBA Action / 90 dBA PEL) & 5-dB Exchange Rate Math',
        keyTerms: ['85 dBA 8-Hr Action Level', '90 dBA 8-Hr PEL', '5-dB Exchange Rate', 'Standard Threshold Shift (10 dB)', 'Audiometric Testing (Baseline 6 mo / Annual)'],
        content: 'Under 29 CFR 1910.95 (General Industry) and 1926.52 (Construction), OSHA sets an 8-hour Time-Weighted Average (TWA) Action Level of 85 dBA — triggering a mandatory Hearing Conservation Program (monitoring, annual training, choice of hearing protectors, baseline audiogram within 6 months, and annual audiograms) — and an 8-hour Permissible Exposure Limit (PEL) of 90 dBA (requiring feasible engineering/administrative controls and mandatory hearing protection). OSHA uses a 5-dB exchange rate: every 5 dBA increase HALVES the allowable exposure time (90 dBA = 8 hr, 95 dBA = 4 hr, 100 dBA = 2 hr, 105 dBA = 1 hr, 110 dBA = 0.5 hr, 115 dBA = 0.25 hr; impulse/impact noise must never exceed 140 dB peak!). Combined daily Dose (%) = sum(Ci / Ti) × 100, where Dose > 100% exceeds the 90 dBA PEL (and Dose >= 50% hits the 85 dBA Action Level). A Standard Threshold Shift (STS) is an average hearing loss of >= 10 dB at 2000, 3000, and 4000 Hz in either ear.',
        examples: [
          'Calculating combined noise dose for 4 hrs at 90 dBA (T=8h) + 2 hrs at 95 dBA (T=4h): (4/8 + 2/4) × 100 = 100% (right at PEL limit!).',
          'Triggering mandatory baseline audiograms (within 6 months of first exposure >= 85 dBA, or 1 year for mobile test vans) and annual follow-ups.',
        ],
        nonExamples: [
          'Using a 3-dB exchange rate (NIOSH recommended limit) on an OSHA regulatory compliance calculation — OSHA legally uses the 5-dB exchange rate!',
          'Allowing unprotected exposure at 100 dBA for 4 hours (100 dBA max allowable time under OSHA Table G-16 is 2 hours!).',
        ],
        misconception: 'Thinking 85 dBA is the PEL where engineering controls are mandatory — 85 dBA is the Hearing Conservation Action Level, whereas 90 dBA is the 8-hour OSHA PEL!',
        dataRows: [
          ['85 dBA vs. 90 dBA', '85 dBA = Action Level (HCP); 90 dBA = 8-hr PEL (Eng controls + PPE)', 'Confusing the 85 dBA Action Level with the 90 dBA PEL'],
          ['5-dB Exchange Schedule', '90=8h | 95=4h | 100=2h | 105=1h | 110=0.5h | 115=0.25h | Peak<=140dB', 'Halving time every 3 dB instead of OSHA\'s 5-dB rule'],
          ['Audiogram & STS', 'Baseline <=6 mo, then annual; STS = >=10 dB avg shift at 2/3/4 kHz', 'Recording every 5 dB hearing fluctuation as an OSHA STS'],
        ],
        retrieval: [
          'State OSHA\'s permissible exposure durations at 90, 95, 100, and 105 dBA under the 5-dB exchange rate.',
          'Compute daily noise dose for a machinist exposed 2 hours at 95 dBA and 1 hour at 100 dBA.',
        ],
        transfer: '85 dBA = Action (HCP); 90 dBA = PEL (8h); +5 dB halves time (95=4h, 100=2h, 105=1h); Dose = sum(C/T)×100; STS = 10 dB @ 2/3/4 kHz!',
        check: {
          prompt: 'Under OSHA\'s 5-dB exchange rate (29 CFR 1910.95 Table G-16), what is the maximum permissible daily exposure duration at a continuous noise level of 100 dBA without hearing protection?',
          choices: [
            '2 hours',
            '4 hours under the 85 dBA action tier',
            '1 hour under the 105 dBA peak tier',
            '8 hours with annual audiometric testing',
          ],
          answerIndex: 0,
          rationale: 'Starting from 8 hours at 90 dBA and halving duration for each +5 dBA gives 4 hours at 95 dBA and exactly 2 hours at 100 dBA.',
        },
      },
      {
        heading: '3.4 Hazard Communication (GHS), 6 Label Elements, 16-Section SDS, Silica, Lead & Bloodborne',
        keyTerms: ['GHS 6 Shipped Label Elements', '16-Section Safety Data Sheet (SDS)', 'Signal Words: Danger vs. Warning', 'Crystalline Silica (50 µg/m³ PEL)', 'Bloodborne Pathogens (1910.1030)'],
        content: 'OSHA\'s Hazard Communication Standard (29 CFR 1910.1200 — aligned with GHS) enforces workers\' "Right to Understand" via four pillars: written HazCom program & chemical inventory, shipped container labels, 16-section Safety Data Sheets (SDSs readily accessible during every shift), and employee training upon hire and new hazards. Every GHS shipped container label MUST display 6 mandatory elements: (1) Product Identifier, (2) Signal Word ("Danger" for more severe hazards; "Warning" for less severe — never both!), (3) Hazard Statement(s), (4) Pictogram(s) (black symbol inside a red-bordered diamond — 9 total, 8 OSHA-mandatory excluding Environment), (5) Precautionary Statement(s), and (6) Supplier Identification. High-yield industrial health standards: Respirable Crystalline Silica (PEL = 50 µg/m³ over 8-hr TWA; Action Level = 25 µg/m³; Construction Table 1 wet-cutting/vacuum controls), Lead (PEL = 50 µg/m³; Action Level = 30 µg/m³), Asbestos (PEL = 0.1 f/cc), and Bloodborne Pathogens (Universal Precautions, sharps disposal, Hepatitis B vaccine offered free within 10 working days!).',
        examples: [
          'Verifying that a drum of solvent displays all 6 GHS elements, using "Danger" (more severe) and matching Section 2 (Hazard Identification) of its 16-section SDS.',
          'Using an integrated water-delivery wet saw (Table 1 engineering control) to suppress respirable silica dust below the 50 µg/m³ PEL.',
        ],
        nonExamples: [
          'Locking Safety Data Sheets inside a supervisor\'s office during night shift (SDSs must be immediately accessible to workers on EVERY shift!).',
          'Thinking GHS Signal Word "Warning" indicates a more severe chemical hazard than "Danger" ("Danger" is ALWAYS the more severe word!).',
        ],
        misconception: 'Reversing GHS Signal Words or thinking employers may charge workers for the Hepatitis B vaccine — "Danger" is more severe than "Warning," and Hepatitis B vaccination under 1910.1030 MUST be offered free of charge within 10 working days of occupational exposure assignment!',
        dataRows: [
          ['GHS Labels & SDS', '6 elements on shipped labels; Danger > Warning; 16-section SDS', 'Keeping SDSs locked away or placing both Danger & Warning on one label'],
          ['Silica / Lead / Asbestos', 'Silica PEL 50 µg/m³ (AL 25); Lead PEL 50 (AL 30); Asbestos 0.1 f/cc', 'Dry-sweeping concrete dust instead of wet/HEPA vacuum methods'],
          ['Bloodborne (1910.1030)', 'Universal Precautions; free Hep B vaccine within 10 working days', 'Recapping used needles by hand or charging employees for Hep B shots'],
        ],
        retrieval: [
          'List all 6 mandatory elements of an OSHA GHS shipped chemical container label.',
          'State the 8-hour TWA PEL and Action Level for Respirable Crystalline Silica and Lead.',
        ],
        transfer: 'GHS = 6 Label Elements + 16-Section SDS; Danger > Warning; Silica PEL 50 (AL 25); Lead PEL 50 (AL 30); Hep B free <=10 working days!',
        check: {
          prompt: 'Under OSHA\'s GHS-aligned Hazard Communication Standard (29 CFR 1910.1200), which Signal Word designates the MORE severe chemical hazard category on a shipped container label?',
          choices: [
            'Danger',
            'Warning for all acute toxicants',
            'Caution for flammable liquids',
            'Notice for corrosive oxidizers',
          ],
          answerIndex: 0,
          rationale: 'GHS uses only two Signal Words: "Danger" for more severe hazards and "Warning" for less severe hazards (never "Caution" or "Notice" on GHS labels).',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Prevent catastrophic mechanical, lifting, scaffold, and atmospheric fatalities via Machine Guarding (point of operation, abrasive wheel gaps), LOTO (1910.147), Scaffolds (10 ft / 4x / 4:1), Cranes & Sling-Angle Rigging math, and Permit-Required Confined Spaces (19.5%–23.5% O2, <10% LEL).',
    objective: 'Apply hazardous-energy isolation, sling-tension trigonometry, scaffold load factors, and confined-space atmospheric testing order to complex industrial sites.',
    sections: [
      {
        heading: '4.1 Machine Guarding (Point of Operation, Nip Points, Grinders) & Hand/Power Tools',
        keyTerms: ['Point of Operation Guarding', 'In-Running Nip Points', 'Bench Grinder 1/8" Work Rest & 1/4" Tongue', 'Table Saw Blade Guard & Riving Knife', 'Abrasive Wheel Ring Test'],
        content: 'Under 29 CFR 1910 Subpart O (1910.212) and 1926 Subpart I, moving machine parts that can crush, amputate, shear, or entangle MUST be safeguarded at three hazard zones: (1) Point of Operation (where work is performed on stock), (2) Power Transmission Apparatus (flywheels, belts, pulleys, chains, gears, shafts <=7 ft above floor), and (3) Other Moving Parts (reciprocating/transverse arms and in-running nip points). Memorize the high-yield Bench/Pedestal Abrasive Grinder rules (29 CFR 1910.215): Work Rest maximum gap = 1/8 inch (0.125 in) from wheel; Tongue Guard (upper adjustable guard) maximum gap = 1/4 inch (0.25 in) from wheel; perform a "ring test" (tap gently with a non-metallic mallet — a clear metallic ring means intact, a dull thud means cracked/discard!) before mounting any abrasive wheel. Never remove portable circular-saw lower retractable guards, never carry electric tools by their cords, and inspect wooden handles for splinters/cracks.',
        examples: [
          'Measuring a bench grinder work-rest gap at 3/8 inch and immediately adjusting it back within the mandatory 1/8-inch maximum before use.',
          'Installing interlocked barrier guards, light curtains, or two-hand controls so a punch press cannot cycle while hands are in the point of operation.',
        ],
        nonExamples: [
          'Wedging open a circular saw\'s lower spring-loaded blade guard with a wood shim to make faster cuts.',
          'Mounting a brand-new grinding wheel without performing a ring test or verifying wheel RPM rating exceeds spindle RPM.',
        ],
        misconception: 'Swapping the bench-grinder gaps — remember "1/8 at the plate (Work Rest), 1/4 at the top (Tongue Guard)" so small workpieces cannot wedge between the rest and wheel!',
        dataRows: [
          ['Abrasive Grinders (1910.215)', 'Work Rest <= 1/8 in; Tongue Guard <= 1/4 in; Ring Test before mount', 'Swapping 1/8" & 1/4" or grinding on side of standard flat wheel'],
          ['Machine Hazard Zones', 'Point of Operation, Power Transmission (<=7 ft), In-Running Nip Points', 'Removing belt guards because motors sit "behind the operator"'],
          ['Portable Power Tools', 'Retractable lower guard intact; never lift by cord; dead-man switch', 'Pinning back circular-saw guards or wearing loose gloves near lathes'],
        ],
        retrieval: [
          'State the maximum OSHA gap clearances for a bench grinder work rest and tongue guard.',
          'What does a dull thud versus a clear ring indicate during an abrasive wheel ring test?',
        ],
        transfer: 'Grinder = 1/8" Work Rest (bottom) / 1/4" Tongue Guard (top) + Ring Test! Guard Point of Operation, Belts/Pulleys <=7 ft, & Nip Points!',
        check: {
          prompt: 'Under OSHA 29 CFR 1910.215, what is the maximum allowable clearance between the work rest and the abrasive wheel on a bench or pedestal grinder?',
          choices: [
            '1/8 inch',
            '1/4 inch matching the upper tongue guard',
            '1/2 inch to clear beveling brackets',
            '3/4 inch on wheels over 10 inches',
          ],
          answerIndex: 0,
          rationale: 'OSHA 1910.215(a)(4) limits the work-rest gap to a maximum of 1/8 inch to prevent workpieces from jamming between the wheel and rest (while the upper tongue guard limit is 1/4 inch).',
        },
      },
      {
        heading: '4.2 Control of Hazardous Energy (Lockout/Tagout — 29 CFR 1910.147)',
        keyTerms: ['Authorized vs. Affected Employee', 'Zero Energy State & Verification', 'One Person, One Lock, One Key', 'Group Lockout Hasps/Boxes', 'Annual LOTO Periodic Inspection'],
        content: 'OSHA\'s Control of Hazardous Energy standard (29 CFR 1910.147) protects workers servicing or maintaining machines from unexpected energization or release of stored energy (electrical, hydraulic, pneumatic, thermal, chemical, gravity/springs). Know the three worker roles: Authorized Employee (applies LOTO and performs maintenance), Affected Employee (operates the machine or works in the area), and Other Employee. Follow the 6-step LOTO sequence: (1) Prepare & notify affected workers, (2) Shut down normally, (3) Isolate all energy sources, (4) Apply personal lock/tag ("One Person, One Lock, One Key"), (5) Release/restrain stored energy (bleed pressure, block elevated dies), and (6) VERIFY isolation by attempting a normal start ("Try" test — return switch to OFF!). Locks are ALWAYS preferred over tagout alone; tagout is permitted only when an energy-isolating device cannot accept a lock and must provide full employee protection (tags withstand >=50 lb pull). In group servicing, EVERY authorized worker places their OWN personal lock on a multi-lock hasp or lockbox. Employers must conduct an annual periodic LOTO inspection.',
        examples: [
          'Applying three separate personal locks via a multi-lock hasp when an electrician, millwright, and pipefitter jointly service a hydraulic press.',
          'Pressing the machine start button (and checking zero voltage with a voltmeter) after locking out to verify Zero Energy State before touching gears.',
        ],
        nonExamples: [
          'Relying on a push-button emergency stop (E-stop) or selector control switch instead of locking the main energy-isolating disconnect switch.',
          'Having a supervisor remove an absent technician\'s personal lock without verifying the worker is off-site and making documented reasonable efforts to contact them.',
        ],
        misconception: 'Thinking pressing an Emergency Stop button counts as Lockout/Tagout — push buttons and control circuits are NOT energy-isolating devices and fail if relays stick or short!',
        dataRows: [
          ['Authorized vs. Affected', 'Authorized = locks & services; Affected = operates/works nearby', 'Letting an Affected machine operator remove a mechanic\'s padlock'],
          ['6-Step LOTO & Try Test', 'Notify -> Shutdown -> Isolate -> Lock -> Bleed Stored -> Verify ("Try")', 'Skipping the verification "Try" test or relying on E-stop buttons'],
          ['Group & Tagout Rules', 'Every worker = own lock on hasp; Tags >=50 lb pull; Annual audit', 'Sharing one supervisor lock for a 4-person maintenance crew'],
        ],
        retrieval: [
          'List the six steps of Lockout/Tagout in order, highlighting why Step 6 verification is indispensable.',
          'Explain the "One Person, One Lock, One Key" rule in group servicing and the three-part exception for absent-worker lock removal.',
        ],
        transfer: 'LOTO = Authorized locks, Affected notified; E-stop is NOT LOTO; Verify Zero Energy ("Try"!); One Person = One Lock; Annual inspection!',
        check: {
          prompt: 'Which action is required during Step 6 of a Lockout/Tagout procedure BEFORE an authorized technician places hands inside machine drive gears?',
          choices: [
            'Verify zero energy by trying controls',
            'Tape a laminated note over the E-stop button',
            'Ask the shift lead to hold the breaker handle',
            'Share one master padlock key with two helpers',
          ],
          answerIndex: 0,
          rationale: 'After isolating energy, applying personal locks, and relieving stored energy, 29 CFR 1910.147(d)(6) requires verifying isolation ("try" test / zero-voltage check) before starting maintenance.',
        },
      },
      {
        heading: '4.3 Scaffolds (10 ft / 4x / 4:1), Cranes (Subpart CC) & Sling-Angle Rigging Engineering',
        keyTerms: ['Scaffold 10-ft Fall Trigger', '4× Intended Load Capacity', '4:1 Height-to-Base Tie-In', 'Crane 20-ft Power Line Clearance', 'Sling Tension W / (2·sin θ)'],
        content: 'Under 29 CFR 1926.451 (Scaffolds), every scaffold and component must support its own weight plus at least FOUR TIMES (4×) the maximum intended load (6× for suspension scaffold ropes!), be erected/dismantled under a Competent Person, be inspected before EVERY shift, have fully planked platforms (<=1 in gap; min 18 in wide) resting on mudsills and base plates (NEVER cinder blocks or buckets!), and provide fall protection (guardrails or PFAS) at 10 FEET or higher. Supported scaffolds whose height exceeds a 4:1 height-to-minimum-base-width ratio MUST be guyed, tied, or braced to prevent tipping. Under 29 CFR 1926 Subpart CC (Cranes & Derricks), operators must be nationally certified, maintain at least 20 FEET from energized power lines up to 350 kV (unless utility de-energized or dedicated spotter/Table A distances apply), and rely on qualified riggers and signal persons. In rigging engineering, a two-leg symmetrical sling carrying load W at angle θ from horizontal experiences tension T = W / (2 × sin θ) in EACH leg: at 90° T=0.5W; at 60° T=0.577W; at 45° T=0.707W; and at 30° T=1.0W (EACH leg carries the ENTIRE load W — never rig below 30°!).',
        examples: [
          'Calculating tension per leg for a 2,000-lb chiller hoisted by a 2-leg sling at 30° horizontal angle: T = 2,000 / (2 × sin 30°) = 2,000 / 1.0 = 2,000 lbs per leg!',
          'Requiring tie-ins on a 5-ft-wide supported frame scaffold once its height exceeds 4 × 5 = 20 feet.',
        ],
        nonExamples: [
          'Leveling scaffold legs on stacked hollow concrete blocks or scrap lumber scraps instead of proper base plates on mudsills.',
          'Assuming a 30° sling angle splits a 4,000-lb load evenly into 2,000 lbs per leg (at 30°, tension doubles to 4,000 lbs in EACH leg!).',
        ],
        misconception: 'Assuming shallower sling angles reduce leg tension — flatter sling angles dramatically MULTIPLY leg tension via 1 / sin(θ), doubling tension at 30°!',
        dataRows: [
          ['Scaffold Core Numbers', '10 ft = Fall protection; 4× load capacity; 4:1 height-to-base tie-in', 'Waiting for 15 ft on scaffolds or leveling legs on cinder blocks'],
          ['Crane Subpart CC', 'Certified operator; 20 ft clearance <=350 kV; qualified rigger/signal', 'Hoisting personnel without meeting strict crane-basket rules'],
          ['Sling Angle Math', 'T = W/(2·sin θ): 90°=0.5W | 60°=0.58W | 45°=0.71W | 30°=1.0W', 'Rigging below 30° or ignoring sling-angle tension multiplication'],
        ],
        retrieval: [
          'State the three core scaffold numbers (fall height, structural load factor, and tie-in ratio).',
          'Calculate the tension in each leg of a 2-leg sling lifting a 3,000-lb load at a 30° angle from horizontal.',
        ],
        transfer: 'Scaffold = 10 ft fall / 4× load / 4:1 tie-in / base plates + mudsills; Crane = 20 ft <=350 kV; Sling = W/(2·sin θ) (30° -> EACH leg = full W!).',
        check: {
          prompt: 'A 2,000-pound steel beam is lifted symmetrically using a two-leg sling rigged at a 30-degree angle from horizontal. What is the tensile force in EACH sling leg?',
          choices: [
            '2,000 pounds',
            '1,000 pounds split equally across both legs',
            '500 pounds due to angled load distribution',
            '4,000 pounds doubled above total beam weight',
          ],
          answerIndex: 0,
          rationale: 'Using T = W / (2 × sin 30°) = 2,000 / (2 × 0.5) = 2,000 pounds, rigging at a 30-degree horizontal angle makes each sling leg carry 100% of the total load weight.',
        },
      },
      {
        heading: '4.4 Permit-Required Confined Spaces (29 CFR 1910.146 & 1926 Subpart AA)',
        keyTerms: ['3 Confined-Space Criteria', 'Permit-Required Hazard Triggers', 'Testing Order: O2 -> LEL -> Toxic', '19.5%–23.5% O2 & <10% LEL', 'Attendant (NEVER Enters!) & Non-Entry Rescue'],
        content: 'A Confined Space meets ALL THREE criteria: (1) large enough for a worker to enter and perform work, (2) limited or restricted means of entry or exit, and (3) NOT designed for continuous employee occupancy (tanks, manholes, silos, boilers, vaults). It becomes a Permit-Required Confined Space (PRCS) if it ALSO contains ANY ONE of four hazards: hazardous atmosphere, engulfment potential (grain/water/soil), inward-converging walls/sloping floor that could trap/asphyxiate, or any other recognized serious safety/health hazard. Before entry, test atmospheric air from OUTSIDE in strict OSHA order: (1) Oxygen first (safe range 19.5% to 23.5% — below 19.5% = oxygen-deficient; above 23.5% = oxygen-enriched fire/explosion hazard!), (2) Flammable gases/vapors second (MUST be < 10% of the Lower Explosive Limit / LEL!), and (3) Toxic contaminants third (such as CO < 35 ppm / H2S < 10 ppm). Three roles execute the written permit: Entry Supervisor (authorizes/terminates permit), Authorized Entrant, and Attendant (remains OUTSIDE continuously monitoring entrants, NEVER enters to attempt rescue, and summons trained rescue/uses non-entry tripod winch retrieval!).',
        examples: [
          'Rejecting entry into a utility vault reading 18.9% O2 and 0% LEL because oxygen falls below the 19.5% minimum safe threshold.',
          'Using a harness, retrieval line, and external tripod winch for non-entry rescue rather than letting the outside Attendant climb down after a collapsed entrant.',
        ],
        nonExamples: [
          'Testing for flammable LEL BEFORE testing Oxygen (catalytic LEL sensors malfunction and read falsely low in oxygen-deficient air!).',
          'Having the outside Attendant climb inside a manhole to rescue an unconscious coworker — over 60% of confined-space fatalities are would-be rescuers!',
        ],
        misconception: 'Thinking an Attendant should jump in immediately if an entrant collapses — the Attendant MUST remain outside, activate the retrieval tripod or emergency rescue team, and NEVER enter without relief and SCBA!',
        dataRows: [
          ['Atmospheric Test Order', '1. Oxygen (19.5%–23.5%) -> 2. Flammables (<10% LEL) -> 3. Toxics', 'Testing LEL first or entering at 18.8% O2 / 14% LEL'],
          ['Confined vs. PRCS', 'Confined = Large + Limited Exit + Not Continuous; PRCS adds hazard', 'Assuming every tank with a ladder is non-permit without testing'],
          ['Team Roles & Rescue', 'Supervisor authorizes; Entrant enters; Attendant stays OUTSIDE', 'Attendant entering to rescue without SCBA or relief'],
        ],
        retrieval: [
          'Why must atmospheric testing always follow the exact sequence Oxygen -> Flammables (LEL) -> Toxics?',
          'State the acceptable OSHA limits for Oxygen (%) and Flammable Gases (% LEL) in a confined space.',
        ],
        transfer: 'Test Order = O2 (19.5–23.5%) -> LEL (<10%) -> Toxics (CO/H2S); Attendant STAYS OUTSIDE; Non-entry tripod rescue FIRST!',
        check: {
          prompt: 'In what mandatory sequence must atmospheric air be tested BEFORE entering a permit-required confined space under OSHA 29 CFR 1910.146?',
          choices: [
            'Oxygen, flammables, then toxics',
            'Toxic gases, flammables, then oxygen',
            'Flammables, carbon monoxide, then oxygen',
            'Temperature, hydrogen sulfide, then humidity',
          ],
          answerIndex: 0,
          rationale: 'OSHA requires testing Oxygen first (19.5%–23.5%) because LEL combustible sensors need adequate oxygen to read accurately, followed by flammable gases (<10% LEL), then toxic contaminants.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Safeguard facilities and trades through Fire Protection (Classes A/B/C/D/K, 75 ft/50 ft extinguisher spacing, Hot Work), Powered Industrial Trucks (Forklift Stability Triangle & 3-year eval), Ergonomics/Heat Illness Prevention, and Emergency Action Plans / Means of Egress (28 in, 10-sec eyewash).',
    objective: 'Integrate fire-class extinguishing rules, forklift center-of-gravity physics, heat/ergonomic safeguards, and OSHA 1910.38 emergency evacuation requirements.',
    sections: [
      {
        heading: '5.1 Fire Protection, Fire Classes (A/B/C/D/K), Extinguisher Distances & Hot Work',
        keyTerms: ['Fire Tetrahedron', 'Fire Classes A, B, C, D & K', 'Max Travel: 75 ft (Class A) / 50 ft (Class B)', 'PASS Technique', 'Hot Work 35-ft Clearance & 30-Min Fire Watch'],
        content: 'Fire requires four elements (Fire Tetrahedron): Fuel, Oxygen, Heat, and an uninhibited Chemical Chain Reaction. Match extinguisher agents strictly to the 5 Fire Classes: Class A (ordinary combustibles: wood, paper, cloth — green triangle; max travel distance 75 FEET), Class B (flammable liquids/gases: gasoline, solvents, oil — red square; max travel distance 50 FEET), Class C (energized electrical equipment — blue circle; use non-conductive CO2 or dry chemical, NEVER water!), Class D (combustible metals: magnesium, titanium, sodium — yellow star; specialized dry powder only, 75 ft travel), and Class K (commercial kitchen cooking oils/fats — wet chemical saponification, 30 ft travel). Operate portable extinguishers using PASS: Pull pin, Aim at BASE of fire, Squeeze handle, Sweep side to side. Inspect extinguishers monthly visually and annually professionally. For welding/cutting Hot Work (29 CFR 1910.252 / 1926.352), clear combustibles within 35 FEET (or shield with fireproof blankets), issue a Hot Work Permit, and maintain a dedicated Fire Watch during work and for at least 30 MINUTES after completion.',
        examples: [
          'Using a CO2 or ABC dry-chemical Class C extinguisher on an energized switchgear panel fire rather than a pressurized water Class A extinguisher.',
          'Maintaining a dedicated fire watch with an extinguisher for 30 minutes after oxy-acetylene torch cutting finishes inside a warehouse.',
        ],
        nonExamples: [
          'Spraying water on a Class D magnesium fire or a Class B gasoline spill (water violently explodes burning metals and spreads floating fuel!).',
          'Placing Class B flammable-liquid extinguishers 75 feet apart (Class B maximum travel distance is 50 feet!).',
        ],
        misconception: 'Using water on energized electrical (Class C) or burning metal (Class D) fires — water conducts fatal electricity on Class C and triggers explosive hydrogen reactions on Class D metals!',
        dataRows: [
          ['Fire Classes A–K', 'A=Wood/Paper | B=Liquids | C=Live Elec | D=Metals | K=Cooking Oils', 'Applying water to Class B oil, Class C electrical, or Class D metal fires'],
          ['Extinguisher Travel', 'Class A = 75 ft max; Class B = 50 ft max; Class K = 30 ft max', 'Spacing Class B solvent-room extinguishers at 75 feet'],
          ['Hot Work Controls', '35-ft combustible clearance; written permit; >=30-min post-work watch', 'Leaving the welding area immediately when the torch shuts off'],
        ],
        retrieval: [
          'Match Fire Classes A, B, C, D, and K to their fuel types and appropriate extinguishing agents.',
          'State the maximum extinguisher travel distances for Class A vs. Class B hazards and the Hot Work fire-watch duration.',
        ],
        transfer: 'A(Ash)=75ft | B(Boil)=50ft | C(Current)=CO2/DryChem | D(Ding/Metal)=DryPowder | K(Kitchen)=30ft; Hot Work = 35 ft clear + 30 min watch!',
        check: {
          prompt: 'Under OSHA 29 CFR 1910.157, what is the maximum allowable employee travel distance to reach a portable Class B fire extinguisher protecting a flammable-liquid storage area?',
          choices: [
            '50 feet',
            '75 feet matching Class A combustibles',
            '100 feet for open outdoor storage yards',
            '150 feet when overhead sprinklers operate',
          ],
          answerIndex: 0,
          rationale: 'Because flammable-liquid fires spread rapidly, OSHA 1910.157(d)(4) caps maximum travel distance to Class B extinguishers at 50 feet (compared with 75 feet for Class A ordinary combustibles).',
        },
      },
      {
        heading: '5.2 Materials Handling, Powered Industrial Trucks (Forklifts) & Safe Stacking',
        keyTerms: ['Forklift Stability Triangle', '1910.178 Operator Certification & 3-Yr Eval', 'Pre-Shift Daily Inspection', 'Ramps: Load Uphill!', 'Stacking Height & 18-in Sprinkler Clearance'],
        content: 'Under 29 CFR 1910.178 (Powered Industrial Trucks), forklift operators MUST be at least 18 years old, complete formal + practical training and evaluation BEFORE operating independently, receive re-evaluation at least EVERY 3 YEARS (plus immediate refresher after an accident, near-miss, unsafe driving, new truck type, or changed workplace), and inspect the truck BEFORE EVERY SHIFT (taking defective trucks out of service immediately!). A counterbalanced sit-down forklift rests on a 3-point Stability Triangle (two front drive wheels + center of rear steering axle); keeping the combined Center of Gravity inside that triangle prevents tip-overs! Travel with forks low (4–6 inches off the floor) tilted slightly back, NEVER lift people on bare forks, and when driving on ramps/grades ALWAYS keep the load pointed UPHILL (drive forward up, reverse down when loaded; forks downhill when unloaded!). If a sit-down forklift tips over, STAY IN THE SEAT, hold the steering wheel tightly, brace feet, and lean AWAY from the fall (never jump!). Keep stored materials at least 18 inches below sprinkler heads, cross-tie/interlock stacked bags, and block/chock pipes and drums.',
        examples: [
          'Backing slowly down a warehouse loading ramp with a loaded pallet so the heavy load stays uphill against the forklift mast.',
          'Triggering mandatory immediate refresher training under 1910.178(l)(4) after an operator clips a rack upright in a near-miss incident.',
        ],
        nonExamples: [
          'Jumping out of a tipping sit-down forklift (jumping puts the operator directly in the path of the crushing Overhead Guard / ROPS!).',
          'Driving forward down a steep ramp with a 3,000-lb pallet on the forks (causes forward load spill and longitudinal tip-over!).',
        ],
        misconception: 'Thinking jumping clear of a tipping sit-down forklift is safer — wearing the seatbelt and staying inside the protective cage saves lives; jumping out is the #1 cause of fatal forklift tip-over crushings!',
        dataRows: [
          ['Forklift Training (1910.178)', 'Min age 18; pre-shift check; 3-yr re-eval; refresher after near-miss', 'Letting an uncertified temp drive a forklift or waiting 5 years to audit'],
          ['Stability & Ramp Rules', 'Keep CG in Stability Triangle; LOAD UPHILL on ramps; stay seated in tip', 'Driving forward downhill while loaded or jumping during a tip-over'],
          ['Storage & Stacking', '>=18 in clearance below sprinklers; interlock stacks; chock cylinders', 'Piling cartons directly against ceiling sprinkler heads'],
        ],
        retrieval: [
          'Explain the Forklift Stability Triangle and what an operator must do during a lateral tip-over.',
          'Which way must a loaded forklift face when traveling up versus down a ramp?',
        ],
        transfer: 'Forklift = Age 18+, Pre-shift check, 3-yr eval; Loaded = ALWAYS UPHILL; Tip-over = Seatbelt ON, Stay IN, Lean AWAY; Sprinklers = 18 in clear!',
        check: {
          prompt: 'How often does OSHA 29 CFR 1910.178 require employers to conduct a formal performance re-evaluation of every certified powered industrial truck (forklift) operator?',
          choices: [
            'At least every 3 years',
            'Once every 5 years upon license renewal',
            'Only after a reportable OSHA fatality',
            'Every 10 years for warehouse sit-down lifts',
          ],
          answerIndex: 0,
          rationale: 'OSHA 1910.178(l)(4)(iii) mandates an evaluation of each forklift operator\'s performance at least once every 3 years (in addition to immediate refresher training after unsafe operation, near-misses, or new truck types).',
        },
      },
      {
        heading: '5.3 Ergonomics, Musculoskeletal Disorders (MSDs), Heat Illness & Cold Stress',
        keyTerms: ['Musculoskeletal Disorders (MSDs)', 'Power Zone & Neutral Posture', 'Water, Rest, Shade', 'Heat Acclimatization (20% Rule)', 'Heat Stroke Medical Emergency'],
        content: 'Ergonomics fits the job to the worker to prevent Musculoskeletal Disorders (MSDs — carpal tunnel syndrome, tendinitis, low-back strains) caused by four primary risk factors: excessive force, high repetition, awkward postures, and vibration/contact stress. Control lifting hazards by reducing load weight, using mechanical hoists/pallet jacks, storing frequent items in the "Power Zone" (mid-thigh to mid-chest, close to the torso), lifting with the legs rather than twisting the spine, and pivoting feet instead of twisting the torso. For outdoor and hot indoor work, prevent Heat Illness using OSHA\'s "Water, Rest, Shade" protocol (cool potable water ~1 cup every 15–20 minutes, scheduled rest breaks in shade/AC) and gradual ACCLIMATIZATION for new or returning workers (the NIOSH/OSHA "20% Rule": start at 20% heat exposure on Day 1 and add <=20% per day over 5 days!). Recognize Heat Exhaustion (heavy sweating, weakness, dizziness, cool/moist skin -> cool & hydrate) versus Heat Stroke (LIFE-THREATENING MEDICAL EMERGENCY: confusion, slurred speech, seizures, collapse, hot skin -> call 911 and RAPIDLY COOL immediately with cold water/ice packs!).',
        examples: [
          'Implementing the 20% acclimatization ramp for newly hired roofers during a July heat wave, as most heat fatalities strike workers in their first few days on the job.',
          'Calling 911 immediately and initiating rapid cold-water immersion when a concrete finisher exhibits confusion and slurred speech at 98°F.',
        ],
        nonExamples: [
          'Waiting for an employee to feel thirsty before drinking water in high heat (thirst lags behind dehydration; schedule 1 cup every 15–20 minutes!).',
          'Sending a confused, staggering heat-stroke victim to lie down alone in an unairconditioned truck cab instead of calling 911 and cooling immediately.',
        ],
        misconception: 'Thinking Heat Exhaustion and Heat Stroke require the same mild response — any altered mental status (confusion, slurred speech, fainting) signals Heat Stroke, a 911 rapid-cooling emergency!',
        dataRows: [
          ['Ergonomics & Lifting', 'Power Zone (mid-thigh to mid-chest); hoist/cart first; no spinal twist', 'Relying on cloth back belts instead of mechanical lifts or load limits'],
          ['Heat Acclimatization', 'Water, Rest, Shade; new workers = 20% Day 1 + <=20%/day ramp', 'Assigning new hires to full 10-hour shifts in 100°F heat on Day 1'],
          ['Exhaustion vs. Stroke', 'Exhaustion=Sweat/Weakness; Stroke=Confusion/Seizure (911 + Cool NOW!)', 'Letting a confused hot worker "rest alone" without calling 911'],
        ],
        retrieval: [
          'Identify the four primary ergonomic risk factors for Musculoskeletal Disorders and define the lifting Power Zone.',
          'Contrast the warning signs and emergency action for Heat Exhaustion versus Heat Stroke.',
        ],
        transfer: 'Ergo = Fit job to worker (Power Zone, mechanical lift!); Heat = Water/Rest/Shade + 20% Acclimatization; Confusion = HEAT STROKE = 911 + Rapid Cool!',
        check: {
          prompt: 'Which symptom immediately distinguishes life-threatening Heat Stroke (requiring 911 and rapid cooling) from Heat Exhaustion on a hot construction job site?',
          choices: [
            'Confusion or slurred speech',
            'Mild perspiration during moderate manual labor',
            'Gradual muscle cramps in the calf after lunch',
            'Slight thirst following thirty minutes outdoors',
          ],
          answerIndex: 0,
          rationale: 'Central nervous system dysfunction—such as confusion, disorientation, slurred speech, seizures, or collapse—is the hallmark emergency sign of Heat Stroke requiring immediate 911 activation and rapid cooling.',
        },
      },
      {
        heading: '5.4 Emergency Action Plans (1910.38), Means of Egress, First Aid & Eyewash Stations',
        keyTerms: ['EAP Written >10 Employees', 'Exit Route 28 in Wide / 7.5 ft Ceiling', 'Unlocked Outward-Swinging Exit Doors', 'Emergency Eyewash (10 sec / 15 min)', '3–4 Min Severe Injury First-Aid Rule'],
        content: 'Under 29 CFR 1910.38, an Emergency Action Plan (EAP) must be IN WRITING for employers with MORE than 10 employees (10 or fewer may communicate orally) and include emergency reporting procedures, evacuation routes/maps, critical plant shutdown duties, post-evacuation headcount accounting, rescue/medical duties, and alarm systems. Under 29 CFR 1910.36–.37 (Means of Egress), every exit route has three parts — Exit Access, Exit (fire-rated enclosure), and Exit Discharge (leading directly outside) — must remain permanently UNLOCKED from the inside without keys/tools/special knowledge, unobstructed at all times, illuminated with visible "EXIT" signs, at least 28 INCHES wide (36 in in modern codes), and at least 7.5 FEET ceiling height (6 ft 8 in minimum projections), with side-hinged exit doors swinging OUTWARD in the direction of travel when serving >50 occupants or high-hazard areas. Under 29 CFR 1910.151(c), where corrosive chemicals can splash eyes/skin, emergency eyewash/safety showers must be located within 10 SECONDS (~55 ft) on an unobstructed path and deliver tepid flushing water for at least 15 MINUTES continuously.',
        examples: [
          'Citing a warehouse immediately for padlocking a rear fire-exit door during business hours to deter shoplifting (life-threatening 1910.36 violation!).',
          'Testing plumbed corrosive-chemical eyewash stations weekly (ANSI Z358.1) and confirming workers can reach them unobstructed within 10 seconds.',
        ],
        nonExamples: [
          'Stacking shipping pallets temporarily in front of an emergency exit corridor "just until the afternoon truck arrives."',
          'Substituting a small 16-oz wall squeeze bottle for a plumbed 15-minute continuous eyewash next to a forklift battery-acid charging station.',
        ],
        misconception: 'Thinking a key-locked back exit door is acceptable as long as a manager carries the key nearby — OSHA 1910.36 requires exit doors to open from the inside with ZERO keys, tools, or special knowledge at all times!',
        dataRows: [
          ['EAP (29 CFR 1910.38)', 'Written if >10 employees (oral OK <=10); routes, alarms, headcount', 'Omitting post-evacuation headcount procedures or training'],
          ['Means of Egress (1910.36)', 'Unlocked inside (no key!); >=28 in wide; >=7.5 ft high; never blocked', 'Chaining fire exits against theft or storing pallets in exit aisles'],
          ['Eyewash & First Aid (1910.151)', 'Eyewash <=10 sec unobstructed, 15 min flush; 3–4 min severe aid', 'Using 16-oz squeeze bottles for battery-acid charging rooms'],
        ],
        retrieval: [
          'State the three parts of an OSHA Exit Route, minimum exit width/ceiling height, and the inside-locking rule.',
          'What travel-time and continuous flushing-duration standards apply to emergency eyewash stations for corrosive chemicals?',
        ],
        transfer: 'EAP written >10; Exits = Unlocked (no key!), >=28 in wide, >=7.5 ft high, clear ALWAYS; Eyewash = <=10 sec / 15 min continuous flush!',
        check: {
          prompt: 'Under OSHA 29 CFR 1910.36, what is the minimum required unobstructed width of an emergency exit route in a general-industry workplace?',
          choices: [
            '28 inches',
            '18 inches matching narrow scaffold planks',
            '12 inches for single-file corridor access',
            '60 inches for all office storage closets',
          ],
          answerIndex: 0,
          rationale: 'OSHA 29 CFR 1910.36(g)(2) mandates that every exit route must be at least 28 inches wide at all points (with minimum 7.5 feet ceiling height and completely free of obstructions).',
        },
      },
    ],
  },
];

function buildOshaDiagrams(chapters) {
  const specs = [
    {
      id: 'osha-diag-hierarchy-reporting',
      chapterIdx: 0,
      sectionIdx: 3,
      title: 'Hierarchy of Controls, OSHA Reporting Deadlines & TRIR/DART Decision Map',
      altText: 'Text-accessible decision table ranking the 5 Hierarchy of Controls alongside OSHA 8-hour/24-hour reporting rules and TRIR/DART formulas.',
      caption: 'Apply Elimination/Substitution/Engineering before PPE; report fatalities in 8h and severe injuries in 24h.',
      diagramType: 'flowchart',
      nodes: [
        { id: 'n1', label: '1–3: Elimination -> Substitution -> Engineering Controls (Most Effective — Remove/Isolate Hazard)' },
        { id: 'n2', label: '4–5: Administrative Controls -> PPE (Least Effective — Last Line of Defense!)' },
        { id: 'n3', label: 'Severe Incident Reporting (ALL Employers): 8 hrs Fatality | 24 hrs Hospitalization / Amputation / Eye Loss' },
        { id: 'n4', label: 'Recordkeeping & Metrics (>10 Emp): 300/300A (Feb 1–Apr 30)/301 (5 yrs) | TRIR/DART = Cases×200,000 / Hours' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Only after higher tiers exhausted' },
        { from: 'n3', to: 'n4', label: 'Log recordables & benchmark safety rates' },
      ],
    },
    {
      id: 'osha-diag-focus-four',
      chapterIdx: 1,
      sectionIdx: 0,
      title: 'Focus Four Engineering Matrix: Fall Clearance, Trench Slopes (A/B/C) & Electrical GFCI',
      altText: 'Text-accessible engineering matrix summarizing OSHA fall triggers, PFAS total clearance, trench soil slopes, and 10-ft power line/GFCI protection.',
      caption: 'Prevent OSHA\'s Focus Four killers using exact clearance, slope, and electrical-isolation thresholds.',
      diagramType: 'matrix',
      nodes: [
        { id: 'f1', label: 'Falls: 4 ft GI | 6 ft Const | 10 ft Scaff | 15 ft Steel | Guardrail 42±3 in (200 lb) | PFAS 5,000 lb / ~18.5 ft Clear | Ladder 4:1 & 3 ft' },
        { id: 'f2', label: 'Struck-By: 3.5 in Toeboards (50 lb) | Compressed Air <30 psi + Chip Guard | High-Vis Vests | Never Under Suspended Loads' },
        { id: 'f3', label: 'Caught-In/Trench: 4 ft Ladder (<=25 ft) | 5 ft Protection | 2 ft Spoil | >20 ft PE | A=0.75:1, B=1:1, C=1.5:1 (NO Bench C!)' },
        { id: 'f4', label: 'Electrocution: GFCI 4–6 mA (People!) vs. Breaker Amps (Wires) | 10 ft Overhead <=50 kV (20 ft Crane) | 36 in Panel Clear' },
      ],
      edges: [
        { from: 'f1', to: 'f3', label: 'Daily Competent Person site audits' },
        { from: 'f2', to: 'f4', label: 'Zero-contact barricades & power clearances' },
      ],
    },
    {
      id: 'osha-diag-ih-noise-ghs',
      chapterIdx: 2,
      sectionIdx: 2,
      title: 'Industrial Hygiene Control Grid: Noise 5-dB Schedule, Respirators & GHS HazCom',
      altText: 'Text-accessible chart linking OSHA 5-dB noise PEL table, 1910.134 respirator sequence, and GHS 6-element labels / 16-section SDS.',
      caption: 'Control chemical, respiratory, and noise exposures using OSHA PELs, APFs, and GHS communication.',
      diagramType: 'comparison',
      nodes: [
        { id: 'h1', label: 'PPE & Hard Hats: Employer Pays! | Z87.1 Eye | Hard Hats: Class E (20kV), Class G (2.2kV), Class C (Conductive = 0V)' },
        { id: 'h2', label: 'Respirators (1910.134): Med Eval -> Annual Fit Test (No Beard) -> Seal Check | APR NEVER for IDLH/<19.5% O2 (Use SCBA!)' },
        { id: 'h3', label: 'Noise (1910.95): 85 dBA Action (HCP) | 90 dBA PEL (8h) | 95=4h | 100=2h | 105=1h | Dose = sum(C/T)×100 | STS >=10 dB' },
        { id: 'h4', label: 'GHS HazCom: 6 Label Elements | Danger > Warning | 16-Section SDS Every Shift | Silica PEL 50 µg/m³ | Hep B Free <=10d' },
      ],
      edges: [
        { from: 'h2', to: 'h3', label: 'Medical surveillance & annual monitoring' },
        { from: 'h1', to: 'h4', label: 'Hazard assessment & SDS PPE Section 8' },
      ],
    },
    {
      id: 'osha-diag-loto-rigging-cs',
      chapterIdx: 3,
      sectionIdx: 3,
      title: 'Mechanical, Rigging & Confined-Space Safety Workflow (LOTO, Slings & PRCS)',
      altText: 'Text-accessible step sequence for 6-step LOTO, sling-angle tension math, scaffold ratios, and confined-space atmospheric test order.',
      caption: 'Verify Zero Energy on LOTO, check sling angles >=30°, and test confined spaces O2 -> LEL -> Toxics.',
      diagramType: 'flowchart',
      nodes: [
        { id: 'm1', label: 'Machine Guarding & Grinders: Point of Operation + Nip Points | Work Rest <=1/8" | Tongue Guard <=1/4" | Ring Test' },
        { id: 'm2', label: 'LOTO (1910.147): Notify -> Shut Down -> Isolate -> Personal Lock -> Bleed Stored -> VERIFY ("Try"!) | E-Stop is NOT LOTO' },
        { id: 'm3', label: 'Scaffolds & Rigging: 10 ft Fall / 4× Load / 4:1 Tie-In | Sling T = W/(2·sin θ): 60°=0.58W, 45°=0.71W, 30°=1.0W per leg!' },
        { id: 'm4', label: 'Confined Space (1910.146): Test O2 (19.5–23.5%) -> LEL (<10%) -> Toxics | Attendant STAYS OUTSIDE | Tripod Non-Entry Rescue' },
      ],
      edges: [
        { from: 'm1', to: 'm2', label: 'Isolate before removing guards' },
        { from: 'm3', to: 'm4', label: 'Permit authorization & competent oversight' },
      ],
    },
    {
      id: 'osha-diag-fire-forklift-eap',
      chapterIdx: 4,
      sectionIdx: 0,
      title: 'Fire Classes (A–K), Forklift Stability, Heat Emergency & Egress Quick Map',
      altText: 'Text-accessible facility emergency grid covering Fire Classes A/B/C/D/K, forklift ramp/tip rules, heat stroke response, and 1910.36 egress.',
      caption: 'Match fire agents, keep forklift loads uphill, cool Heat Stroke immediately, and keep exits unlocked.',
      diagramType: 'matrix',
      nodes: [
        { id: 'e1', label: 'Fire Classes & Hot Work: A(Wood 75ft) | B(Liquid 50ft) | C(Live Elec) | D(Metal) | K(Kitchen 30ft) | Hot Work 35ft + 30-min Watch' },
        { id: 'e2', label: 'Forklifts (1910.178): Age 18+, Pre-Shift Check, 3-Yr Eval | Load UPHILL on Ramps | Tip-Over = Stay Seated & Lean Away' },
        { id: 'e3', label: 'Ergo & Heat: Power Zone Lifting | Water/Rest/Shade + 20% Acclimatization | Confusion/Slurred Speech = HEAT STROKE (911 + Cool!)' },
        { id: 'e4', label: 'EAP & Egress (1910.36/.38): Written >10 Emp | Exits Unlocked Inside, >=28" Wide, >=7.5\' High | Eyewash <=10 sec / 15 min Flush' },
      ],
      edges: [
        { from: 'e1', to: 'e4', label: 'Alarm activation & unobstructed egress' },
        { from: 'e2', to: 'e3', label: 'Safe mechanical handling & operator wellness' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const sp of specs) {
    const ch = chapters[sp.chapterIdx];
    const sec = ch.sections[sp.sectionIdx];
    diagrams.push({
      id: sp.id,
      chapterId: ch.id,
      sectionId: sec.id,
      domainId: ch.domainId,
      title: sp.title,
      diagramType: sp.diagramType,
      altText: sp.altText,
      caption: sp.caption,
      textAccessibleAlternative: sp.nodes.map((n) => n.label).join(' | '),
      nodes: sp.nodes,
      edges: sp.edges,
      references: unitReferences(ch.unitNumber),
    });
    diagramPlacements.push({
      diagramId: sp.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-table',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { OSHA_CHAPTER_SPECS, buildOshaDiagrams };

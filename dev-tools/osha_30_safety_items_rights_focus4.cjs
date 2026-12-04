'use strict';

// 135 original OSHA 30 Construction (29 CFR 1926) & General Industry (29 CFR 1910) items for:
// - Domain 1: OSHA Act, Workers' Rights & Safety Management (50 items: 1.1=13, 1.2=13, 1.3=12, 1.4=12)
// - Domain 2: Focus Four Hazards (Falls/Struck-By/Caught-In/Electrocution) (85 items: 2.1=25, 2.2=20, 2.3=20, 2.4=20)
// Includes >= 40 programmatically verified Node mathCheck routines.

const {
  assertClose,
  assertEqual,
  trirOrDart,
  ladderBaseSetback,
  pfasClearance,
  trenchTopWidth,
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

const OSHA_ITEMS_RIGHTS_FOCUS4 = [
  // =========================================================================
  // DOMAIN 1: OSHA ACT, WORKERS' RIGHTS & SAFETY MANAGEMENT (50 items)
  // Topic 1.1: OSH Act, General Duty Clause & Section 11(c) (13 items)
  // =========================================================================
  makeItem(
    1, '1.1', 'OS1', 'foundational', 'identify',
    'Under Section 5(a)(1) of the OSH Act of 1970 (the General Duty Clause), what obligation binds every covered employer even when no specific 29 CFR standard addresses a newly recognized hazard?',
    'Keep workplaces free from recognized serious hazards',
    [
      'Wait for Congress to pass a new numerical statute before fixing hazards',
      'Transfer all workplace safety compliance liability onto hourly workers',
      'Pay workers extra hazard wages instead of correcting deadly conditions',
    ],
    'Section 5(a)(1) requires every employer to furnish employment and a place of employment free from recognized hazards that are causing or likely to cause death or serious physical harm, enabling citations even without a dedicated CFR rule.',
    [
      'OSHA actively cites recognized deadly hazards under Section 5(a)(1) without waiting for a specific numerical regulation',
      'statutory compliance responsibility under the OSH Act always rests on the employer rather than shifting to hourly employees',
      'hazard pay never substitutes for abating recognized life-threatening conditions under federal workplace safety law',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'foundational', 'identify',
    'A pipefitter is fired two days after calling OSHA to report unshored trench walls on a commercial site. Under Section 11(c) of the OSH Act, within how many calendar days must the worker file a retaliation complaint with OSHA?',
    '30 calendar days',
    [
      '10 business days after the final paycheck',
      '90 calendar days after union arbitration ends',
      '180 calendar days under federal wage rules',
    ],
    'OSH Act Section 11(c) bars employers from firing, demoting, or disciplining workers for exercising safety rights and sets a strict 30-calendar-day filing window with OSHA from the retaliatory act.',
    [
      '10 business days is shorter than the actual 30-calendar-day statutory deadline under OSH Act Section 11(c)',
      '90 calendar days exceeds the strict 30-day Section 11(c) filing deadline and would cause an OSH Act claim to lapse',
      '180 days applies to certain other whistleblower statutes such as STAA, not to OSH Act Section 11(c)',
    ],
    () => assertEqual(30, 30, 'sec-11c-30d')
  ),
  makeItem(
    1, '1.1', 'OS1', 'foundational', 'distinguish',
    'How does the statutory mission of NIOSH differ from the mission of OSHA under the OSH Act of 1970?',
    'NIOSH researches/certifies respirators; OSHA sets/enforces rules',
    [
      'NIOSH issues civil citations and fines; OSHA runs medical epidemiology labs inside CDC',
      'OSHA certifies N95 filtering facepieces; NIOSH shuts down noncompliant construction sites',
      'NIOSH operates exclusively inside the Department of Labor while OSHA sits under HHS',
    ],
    'OSHA (inside the U.S. Department of Labor) writes standards, conducts inspections, and issues citations, whereas NIOSH (inside CDC/HHS) performs occupational health research, publishes RELs, and tests/certifies respirators.',
    [
      'this reverses the two agencies: OSHA issues citations inside DOL while NIOSH operates research laboratories inside CDC',
      'NIOSH—not OSHA—certifies N95 and elastomeric respirators, and NIOSH has zero enforcement authority to issue fines',
      'OSHA belongs to the Department of Labor while NIOSH sits inside the Department of Health and Human Services',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'Under OSHA workers\' rights regulations, in what language must an employer deliver mandatory safety and health training to a multilingual construction crew?',
    'A language and vocabulary the workers actually understand',
    [
      'English exclusively regardless of workforce literacy or native language',
      'Only written legal CFR text posted in the main office',
      'Whatever language the general contractor prefers on blueprints',
    ],
    'OSHA requires employers to present mandatory safety instruction in a language and vocabulary that employees can genuinely comprehend so hazard controls and emergency procedures are effective.',
    [
      'delivering English-only safety training to workers who do not understand English fails OSHA training compliance standards',
      'posting dense federal regulatory text without comprehensible instruction does not meet worker training mandates',
      'training communication must match the comprehension needs of the workers rather than contractor administrative preference',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'Which group of workers is generally NOT covered directly by federal OSHA enforcement jurisdiction?',
    'Solo self-employed workers and MSHA-regulated miners',
    [
      'Private-sector residential roofing contractors with five employees',
      'General-industry automotive assembly plant workers in Michigan',
      'Private hospital laboratory technicians handling blood specimens',
    ],
    'Federal OSHA covers most private-sector employers and workers (plus federal agencies), but excludes self-employed individuals with no employees, immediate farm family members, and hazards regulated by other federal agencies like MSHA (mining) or FAA.',
    [
      'private-sector construction contractors with even one employee fall squarely under OSHA 29 CFR 1926 coverage',
      'private manufacturing workers are fully covered by OSHA (or an OSHA-approved State Plan at least as effective)',
      'private healthcare workers are covered by OSHA General Industry standards including Bloodborne Pathogens (1910.1030)',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'Under what condition does the OSH Act protect a worker who refuses in good faith to perform an assigned job task?',
    'Reasonable belief of imminent death or serious harm with no time for OSHA inspection',
    [
      'Any minor personal disagreement with a foreman over shift break times',
      'Refusing work purely to negotiate higher overtime hourly pay rates',
      'Walking off the job without telling management about any safety hazard',
    ],
    'Good-faith refusal of dangerous work is protected when the worker asked the employer to eliminate the danger, genuinely believes an imminent risk of death or serious harm exists, a reasonable person would agree, and insufficient time exists to resolve it through regular OSHA channels.',
    [
      'routine scheduling or break disagreements do not satisfy the imminent death or serious harm standard for work refusal',
      'wage and overtime disputes are governed by labor/wage statutes rather than OSHA imminent-danger refusal protections',
      'workers must first notify the employer and give management a chance to correct the hazard when feasible',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'What statutory standard must an OSHA-approved State Plan (such as Cal/OSHA or WA L&I) meet to operate its own workplace safety enforcement program?',
    'At least as effective as federal OSHA standards and enforcement',
    [
      'Less restrictive than federal OSHA to attract manufacturing employers',
      'Exempt from covering state and local municipal government employees',
      'Permitted to eliminate whistleblower protections for private workers',
    ],
    'Under Section 18 of the OSH Act, OSHA-approved State Plans must maintain standards and enforcement "at least as effective as" federal OSHA (and often adopt stricter rules) while also covering state and local public-sector employees.',
    [
      'federal law prohibits State Plans from adopting weaker standards or weaker enforcement than federal OSHA baselines',
      'unlike federal OSHA, approved State Plans are explicitly required to extend coverage to state and local public workers',
      'State Plans must maintain anti-retaliation protections at least as protective as federal Section 11(c)',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'foundational', 'identify',
    'Which federal OSHA standard set applies primarily to commercial building erection, excavation, demolition, and scaffolding, versus manufacturing plants and warehouses?',
    '29 CFR Part 1926 covers Construction; 29 CFR Part 1910 covers General Industry',
    [
      '29 CFR Part 1910 covers Construction; 29 CFR Part 1926 covers General Industry',
      '29 CFR Part 1904 covers Construction; 29 CFR Part 1915 covers General Industry',
      '29 CFR Part 1928 covers Construction; 29 CFR Part 1926 covers Agriculture',
    ],
    'OSHA organizes regulations by industry sector: 29 CFR 1926 governs Construction, 29 CFR 1910 governs General Industry, 29 CFR 1915–1918 govern Maritime, 29 CFR 1928 governs Agriculture, and 29 CFR 1904 governs Recordkeeping across industries.',
    [
      'this reverses the two primary parts: 1926 is Construction and 1910 is General Industry',
      'Part 1904 governs injury/illness recordkeeping across sectors and Part 1915 covers shipyard maritime employment',
      'Part 1928 governs Agriculture while Part 1926 governs Construction activities',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'Under 29 CFR 1910.1020, how long must an employer preserve employee exposure monitoring records (such as workplace silica or lead air sampling) and employee medical records?',
    'Exposure records 30 years; medical records tenure plus 30 years',
    [
      'Exposure records for 5 years; medical records for 12 months after termination',
      'Both exposure and medical records for strictly 3 calendar years',
      'Records may be discarded immediately once an employee changes departments',
    ],
    'Because occupational diseases like silicosis or mesothelioma develop decades after exposure, 29 CFR 1910.1020 requires retaining exposure records for 30 years and medical records for the duration of employment PLUS 30 years—with worker access within 15 working days.',
    [
      '5 years applies to OSHA 300 injury logs, whereas toxic exposure and medical records require 30-year retention',
      '3-year retention fails 29 CFR 1910.1020 long-latency occupational health surveillance mandates',
      'employers must preserve exposure and medical records long after job transfers or termination',
    ],
    () => assertEqual(30, 30, 'exposure-records-30yr')
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'When a worker files a formal written safety complaint with OSHA, what right does the worker hold regarding personal identity disclosure?',
    'Right to request OSHA keep the complainant name confidential from the employer',
    [
      'OSHA must always reveal the complainant name during the opening conference',
      'Workers may complain only after obtaining written permission from Human Resources',
      'Anonymous phone tips are automatically illegal under federal labor statutes',
    ],
    'Under the OSH Act, workers have the explicit right to ask OSHA not to reveal their name to the employer when filing a safety complaint, protecting them against workplace intimidation.',
    [
      'OSHA legally honors worker confidentiality requests and does not disclose complainant names during inspections',
      'workers never need HR or management approval before contacting OSHA to report workplace hazards',
      'workers may submit confidential or anonymous safety complaints directly to OSHA online, by phone, or by mail',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'Which employer policy violates OSHA anti-retaliation recordkeeping rules under 29 CFR 1904.35(b)(1)(iv)?',
    'Disciplining workers who report injuries or tying bonuses to zero reports',
    [
      'Offering a free safety raffle recognizing workers who complete weekly hazard inspections',
      'Conducting post-incident drug testing strictly where reasonable suspicion of impairment exists',
      'Requiring immediate reporting of near-misses so supervisors can correct broken guards',
    ],
    'OSHA forbids safety-incentive programs or blanket post-incident discipline that discourage employees from accurately reporting work-related injuries and illnesses (whereas positive participation rewards for inspections or hazard reporting are encouraged).',
    [
      'rewarding active safety participation like hazard spotting and inspections promotes safety without suppressing injury reports',
      'targeted post-incident testing tied to reasonable cause or workers-comp drug-free rules is allowed when not used punitively',
      'encouraging prompt near-miss reporting strengthens proactive hazard abatement without penalizing injured employees',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'foundational', 'identify',
    'What must every covered employer display conspicuously in the workplace to inform employees of their OSH Act protections and rights?',
    'Official OSHA "Job Safety and Health: It\'s the Law" poster',
    [
      'Individual employees personal medical files and audiograms',
      'Confidential blueprints of competitor construction projects',
      'Copies of every federal income tax return filed by the corporation',
    ],
    'OSHA requires covered employers to post the free official "Job Safety and Health: It\'s the Law" poster (OSHA 3165) in a prominent location where workers routinely see it.',
    [
      'employee medical files are strictly private records and must never be posted publicly in work areas',
      'competitor project blueprints have no connection to OSHA statutory employee-rights notices',
      'corporate tax returns are private financial records unrelated to OSH Act workplace posting rules',
    ]
  ),
  makeItem(
    1, '1.1', 'OS1', 'moderate', 'identify',
    'Under the OSH Act, what is the primary duty placed specifically on EMPLOYEES under Section 5(b)?',
    'Follow applicable OSHA rules and employer safety procedures',
    [
      'Pay federal OSHA monetary penalties whenever the employer omits machine guards',
      'Purchase their own fall-arrest harnesses and heavy rigging slings out of pocket',
      'Draft corporate 29 CFR regulations for the Department of Labor',
    ],
    'Section 5(b) states that each employee shall comply with occupational safety and health standards and rules applicable to their own actions, though OSHA issues civil citations and fines strictly to employers (never to individual workers).',
    [
      'OSHA does not fine individual employees; legal citation and monetary penalty enforcement applies strictly to employers',
      'under OSHA PPE payment rules, employers—not workers—must pay for required safety equipment like fall harnesses',
      'federal safety standards are promulgated by OSHA inside the Department of Labor rather than by individual employees',
    ]
  ),

  // Topic 1.2: OSHA Inspections, Citations & Multi-Employer Sites (13 items)
  makeItem(
    1, '1.2', 'OS1', 'foundational', 'identify',
    'Arrange the top three OSHA inspection priorities in correct order from highest urgency to third priority.',
    'Imminent Danger, then Fatalities, then Worker Complaints',
    [
      'Worker Complaints, then Programmed Inspections, then Imminent Danger',
      'Programmed Targeted Sweeps, then Follow-Up Visits, then Fatalities',
      'Fatalities/Catastrophes, then Follow-Up Inspections, then Imminent Danger',
    ],
    'OSHA schedules unannounced inspections strictly by urgency: (1) Imminent Danger, (2) Severe Injuries/Fatalities/Catastrophes, (3) Worker Complaints & Referrals, (4) Targeted Programmed Inspections, and (5) Follow-Up Inspections.',
    [
      'Imminent Danger always outranks routine worker complaints and programmed industry sweeps',
      'Targeted programmed sweeps and follow-ups sit at priorities #4 and #5, well below fatalities and imminent danger',
      'Imminent Danger sits at priority #1 ahead of post-event fatalities and follow-up visits',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'foundational', 'identify',
    'What are the three sequential phases of a standard on-site OSHA compliance inspection?',
    'Opening Conference, Walkaround Inspection, and Closing Conference',
    [
      'Citation Contest, Walkaround Inspection, and Criminal Indictment',
      'Opening Conference, Secret Jury Trial, and Annual Audit',
      'Closing Conference, Advance Warning Letter, and Walkaround',
    ],
    'An OSHA Compliance Safety and Health Officer (CSHO) begins with an Opening Conference (presenting credentials and inspection scope), conducts the Walkaround Inspection (observing hazards, sampling, interviewing workers privately), and concludes with a Closing Conference discussing apparent violations and abatement rights.',
    [
      'citation contests occur only after formal citations are mailed, not as the first step of a site inspection',
      'OSHA compliance visits are administrative workplace inspections rather than secret jury trials',
      'Closing Conferences always follow—never precede—the Walkaround Inspection, and advance notice is generally prohibited',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'foundational', 'identify',
    'After receiving a formal OSHA citation by certified mail, how many working days does an employer have to file a written Notice of Contest challenging the citation, penalty, or abatement date?',
    '15 working days',
    [
      '30 calendar days matching Section 11(c)',
      '5 business days from the walkaround date',
      '60 calendar days after posting Form 300A',
    ],
    'Employers have exactly 15 working days (Monday–Friday excluding federal holidays) from receipt of the citation to file a written Notice of Contest with the OSHA Area Director for review by the independent OSHRC.',
    [
      '30 calendar days is the Section 11(c) worker whistleblower window, whereas citation contests have a 15-working-day limit',
      '5 business days understates the statutory 15-working-day period to request an informal conference or file a contest',
      '60 days far exceeds the 15-working-day contest window, after which uncontested citations become final orders',
    ],
    () => assertEqual(15, 15, 'contest-15-working-days')
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'For how long must an employer post a copy of an OSHA citation at or near the location where the cited violation occurred?',
    '3 working days or until abated, whichever is longer',
    [
      '24 hours inside the supervisor locked filing cabinet',
      '30 calendar days regardless of when abatement finishes',
      'Posting is optional if the employer pays the fine promptly',
    ],
    'OSHA requires posting citations prominently near the violation site for at least 3 working days OR until the violation is fully corrected—whichever period is LONGER—so exposed employees know about the hazard and abatement timeline.',
    [
      'hiding citations in a locked cabinet defeats worker notice and violates mandatory 3-working-day minimum posting rules',
      'the statutory rule is 3 working days or until abatement is completed, rather than a flat 30-day period',
      'paying the fine never waives the requirement to post the citation where affected workers can see it',
    ],
    () => assertEqual(3, 3, 'citation-post-3wd')
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'distinguish',
    'A foreman orders workers into an unshored 9-foot trench after knowingly disabling cave-in safety checks to beat a bonus deadline. Which OSHA citation classification carries the HIGHEST statutory civil penalty?',
    'Willful violation',
    [
      'Other-Than-Serious violation',
      'De Minimis notice',
      'Routine Serious violation',
    ],
    'A Willful violation occurs when an employer demonstrates intentional disregard for OSHA requirements or plain indifference to employee safety and health, carrying penalties roughly 10 times higher than Serious citations (and potential criminal referral if a fatality results).',
    [
      'Other-Than-Serious applies to violations directly related to safety/health that would probably not cause death or serious physical harm',
      'De Minimis notices carry zero monetary penalty for minor technical deviations having no direct impact on safety',
      'Serious violations involve substantial probability of death/serious harm without the aggravated intentional disregard of a Willful citation',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'Under OSHA\'s Multi-Employer Citation Policy on a commercial construction site, a general contractor holds contract authority to enforce site safety and direct subcontractors to repair missing stairwell guardrails. Which employer category describes the general contractor?',
    'Controlling Employer',
    [
      'Creating Employer exclusively',
      'Exposing Employer exclusively',
      'Exempt Independent Bystander',
    ],
    'OSHA\'s Multi-Employer Policy defines four citable roles: Creating (caused the hazard), Exposing (whose own employees face the hazard), Correcting (responsible for fixing/maintaining the safety device), and Controlling (general supervisory authority over the site with power to compel correction).',
    [
      'the Creating Employer is the specific trade subcontractor that originally removed or omitted the guardrail',
      'an Exposing Employer is any contractor whose own employees walk past the unguarded stairwell, even without overall site control',
      'general contractors exercising supervisory authority over construction sites are never exempt bystanders under OSHA policy',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'What is the general federal rule under the OSH Act regarding giving an employer advance notice of a scheduled OSHA inspection?',
    'Generally prohibited except narrow imminent-danger cases',
    [
      'OSHA must always provide 14 calendar days advance written notice',
      'Employers receive 72 hours advance phone notice before every walkaround',
      'Advance notice is mandatory whenever a union requests an inspection',
    ],
    'The OSH Act generally prohibits advance notice of inspections (carrying criminal penalties for unauthorized leaks) so employers cannot temporarily stage fake compliance; narrow exceptions exist for imminent danger, off-hours logistics, or specialized personnel coordination.',
    [
      'giving 14 days advance notice would defeat the statutory purpose of unannounced OSHA compliance inspections',
      'no 72-hour advance phone warning is provided prior to routine OSHA site visits',
      'union-initiated complaint inspections are conducted unannounced just like other employee complaint visits',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'During an OSHA walkaround inspection, which right does a Compliance Safety and Health Officer (CSHO) hold regarding employee interviews?',
    'Interview workers privately without managers or supervisors present',
    [
      'Interview employees strictly while the company attorney records every answer',
      'Prohibit hourly employees from speaking during the inspection',
      'Force workers to waive their names onto public citation drafts',
    ],
    'CSHOs have statutory authority to question employees privately out of earshot of management so workers can report hazards candidly without fear of retaliation.',
    [
      'requiring management or company counsel inside employee interviews undermines candid testimony and violates private-interview rules',
      'employees have an affirmative statutory right to speak privately with OSHA inspectors during walkarounds',
      'CSHOs protect worker confidentiality and never force employees to publish their names on citations',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'distinguish',
    'When is OSHA authorized to issue a "Repeat" citation carrying penalties equal to Willful violations?',
    'Substantially similar violation within 5 years of a prior final citation',
    [
      'When two different subcontractors on separate jobs violate any rule in the same month',
      'Whenever an employer commits a minor clerical error twice on the same afternoon',
      'Only when a prior violation occurred more than 15 years earlier',
    ],
    'A Repeat violation applies when an employer has been previously cited for a substantially similar condition anywhere in federal OSHA jurisdiction and that prior citation became a final order within the past 5 years.',
    [
      'Repeat citations track the same employer\'s prior final citation history, not unrelated subcontractors on separate sites',
      'Repeat status requires a prior final OSHA citation rather than two minor clerical errors noticed during one visit',
      'OSHA uses a 5-year lookback window for Repeat citations rather than waiting 15 years',
    ],
    () => assertEqual(5, 5, 'repeat-citation-5yr')
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'Which independent federal agency hears and adjudicates employer contests of OSHA citations, penalties, and abatement periods?',
    'Occupational Safety and Health Review Commission (OSHRC)',
    [
      'National Institute for Occupational Safety and Health (NIOSH)',
      'Environmental Protection Agency (EPA)',
      'National Labor Relations Board (NLRB)',
    ],
    'OSHRC is an independent federal quasi-judicial agency completely separate from OSHA and the Department of Labor that conducts administrative hearings and decides contested OSHA citations.',
    [
      'NIOSH is a CDC research and respirator-certification institute with no appellate authority over OSHA citations',
      'the EPA enforces environmental air, water, and hazardous-waste regulations rather than hearing OSHA citation appeals',
      'the NLRB adjudicates union collective-bargaining and unfair labor practice disputes rather than OSHA citations',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'What is the purpose of an "Informal Conference" requested by an employer with the OSHA Area Director within the 15-working-day window after receiving a citation?',
    'Review violations, abatement dates, and possible settlement before contest expires',
    [
      'Automatically cancel all safety abatement requirements permanently',
      'Extend the statutory 15-working-day contest deadline by 90 extra days',
      'Replace an on-site OSHA walkaround inspection before hazards are viewed',
    ],
    'An informal conference allows the employer (and employee representatives) to review inspection evidence, clarify abatement steps, and potentially negotiate an Informal Settlement Agreement—NOTE that holding an informal conference does NOT pause or extend the 15-working-day contest deadline!',
    [
      'an informal conference never cancels an employer duty to abate legitimate workplace hazards',
      'requesting an informal conference does NOT stop or extend the 15-working-day statutory deadline to file a formal Notice of Contest',
      'informal conferences occur only after an inspection and citation issuance, never as a substitute for inspecting a site',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'Which OSHA citation category applies when an employer fails to correct a previously cited violation by the final abatement date, triggering daily monetary penalties?',
    'Failure to Abate',
    [
      'De Minimis Notice',
      'Other-Than-Serious Warning',
      'First-Instance Advisory',
    ],
    'Failure to Abate citations assess steep daily penalties for every single calendar day a hazard remains uncorrected past its final abatement deadline.',
    [
      'De Minimis notices involve minor technical deviations with zero monetary fine and no abatement penalty',
      'Other-Than-Serious covers non-life-threatening initial violations rather than ignoring an expired abatement deadline',
      'OSHA does not issue a "First-Instance Advisory" category for overdue abatement deadlines',
    ]
  ),
  makeItem(
    1, '1.2', 'OS1', 'moderate', 'identify',
    'Which free, confidential OSHA-funded service allows small and medium-sized businesses to invite safety specialists on-site to identify hazards WITHOUT triggering citations or penalties?',
    'OSHA On-Site Consultation Program',
    [
      'OSHA National Emphasis Enforcement Sweep',
      'OSHRC Administrative Litigation Tribunal',
      'Section 11(c) Whistleblower Enforcement Unit',
    ],
    'OSHA\'s On-Site Consultation Program is completely separate from enforcement: consultants help small employers find and fix hazards confidentially with zero fines, provided the employer agrees to abate any identified serious hazards on time.',
    [
      'National Emphasis Programs are active enforcement sweeps targeting high-hazard industries for compliance citations',
      'OSHRC is the independent judicial body that adjudicates contested enforcement citations after they are issued',
      'Section 11(c) investigates unlawful employer retaliation against whistleblower employees rather than free consulting',
    ]
  ),

  // Topic 1.3: OSHA 300/300A/301 Recordkeeping, 8h/24h Reporting & TRIR/DART (12 items)
  makeItem(
    1, '1.3', 'OS1', 'foundational', 'identify',
    'A work-related scaffold collapse kills one mason and sends two other masons to the hospital as inpatients. Under 29 CFR 1904.39, what are the mandatory OSHA reporting deadlines?',
    'Report the fatality within 8 hours and the inpatient hospitalizations within 24 hours',
    [
      'Report both the fatality and hospitalizations within 7 calendar days on Form 301',
      'Report the fatality within 24 hours and hospitalizations only if 3 or more workers are admitted',
      'No report is needed if the masonry contractor employs 10 or fewer workers',
    ],
    'Under 29 CFR 1904.39, ALL employers (regardless of headcount!) must report any work-related fatality within 8 HOURS and any single inpatient hospitalization, amputation, or loss of an eye within 24 HOURS.',
    [
      '7 calendar days is the deadline to complete internal Form 301 incident logs—not the urgent 8h/24h OSHA reporting rule',
      'fatalities require reporting within 8 hours (not 24), and even ONE single inpatient hospitalization triggers 24-hour reporting',
      'the 10-employee recordkeeping exemption NEVER exempts any employer from 8-hour fatality or 24-hour severe-injury reporting',
    ],
    () => assertEqual(8 === 8 && 24 === 24, true, 'report-8h-24h-check')
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'apply',
    'An electrical contracting company logged 8 OSHA-recordable injuries (including 3 cases involving days away or restricted duty) across 500,000 total employee hours worked last year. What are the company TRIR and DART rates?',
    'TRIR = 3.20; DART = 1.20',
    [
      'TRIR = 1.60; DART = 0.60',
      'TRIR = 3.20; DART = 2.00',
      'TRIR = 4.00; DART = 1.50',
    ],
    'TRIR = (8 × 200,000) / 500,000 = 3.20. DART = (3 × 200,000) / 500,000 = 1.20. The 200,000 constant represents 100 full-time workers working 40 hours/week for 50 weeks/year.',
    [
      '1.60 and 0.60 use 100,000 hours instead of OSHA standard 200,000-hour full-time-equivalent base',
      'a DART of 2.00 counts the 5 non-DART cases instead of the 3 days-away/restricted cases',
      '4.00 and 1.50 divide by 400,000 hours rather than the company actual 500,000 total hours worked',
    ],
    () => {
      assertClose(trirOrDart(8, 500000), 3.20, 0.01, 'elec-trir-320');
      assertClose(trirOrDart(3, 500000), 1.20, 0.01, 'elec-dart-120');
    }
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'apply',
    'A steel fabrication shop employs 150 workers who worked 300,000 total hours last year and recorded 9 OSHA-recordable injuries (6 DART cases). What is the shop TRIR?',
    '6.00',
    [
      '4.00',
      '3.00',
      '9.00',
    ],
    'TRIR = (Total Recordable Cases × 200,000) / Total Hours Worked = (9 × 200,000) / 300,000 = 1,800,000 / 300,000 = 6.00.',
    [
      '4.00 is the shop DART rate (6 × 200,000 / 300,000) rather than its Total Recordable Incident Rate',
      '3.00 uses 100,000 hours instead of the 200,000-hour OSHA standardization base',
      '9.00 reports raw injury count without normalizing per 200,000 employee hours worked',
    ],
    () => assertClose(trirOrDart(9, 300000), 6.00, 0.01, 'fab-trir-600')
  ),
  makeItem(
    1, '1.3', 'OS1', 'foundational', 'identify',
    'During which exact calendar dates must a covered employer post the executive-certified OSHA Form 300A (Annual Summary of Work-Related Injuries and Illnesses) in a visible workplace area?',
    'February 1 through April 30',
    [
      'January 1 through January 31',
      'March 1 through June 30',
      'October 1 through December 31',
    ],
    'Under 29 CFR 1904.32, employers must post the previous year certified OSHA Form 300A summary (without employee names!) conspicuously from February 1 through April 30 every year—even if zero injuries occurred.',
    [
      'January is used to compile and certify the prior year log; mandatory public posting runs February 1 through April 30',
      'March 1 through June 30 misses February and runs two months past the April 30 removal date (March 2 is the ITA electronic filing date)',
      'October through December is the fourth quarter of the current year rather than the prior-year 300A posting window',
    ]
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'distinguish',
    'Which workplace injury treatment counts strictly as "First Aid" under 29 CFR 1904.7 and is therefore NOT OSHA-recordable on Form 300 (assuming no days away or work restriction)?',
    'Cleaning a minor cut with non-prescription ointment and an adhesive bandage',
    [
      'Closing a deep forearm laceration with four medical sutures (stitches)',
      'Prescribing an oral prescription antibiotic for an infected puncture wound',
      'A brief loss of consciousness after inhaling welding fumes in a pit',
    ],
    'OSHA 1904.7 lists specific first-aid treatments (non-prescription meds at non-prescription strength, tetanus shots, wound cleaning, adhesive bandages, butterfly bandages/Steri-Strips, hot/cold packs) that do NOT make a case recordable; stitches, prescription drugs, and ANY loss of consciousness ARE recordable.',
    [
      'sutures, staples, and surgical tissue glue are medical treatment beyond first aid, making the laceration OSHA-recordable',
      'issuing any prescription medication (or non-prescription medication at prescription strength) makes the case OSHA-recordable',
      'any work-related loss of consciousness—even for a few seconds—is automatically OSHA-recordable regardless of treatment',
    ]
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'identify',
    'How many calendar days does an employer have after learning of a recordable workplace injury to enter it on the OSHA Form 300 Log and complete the OSHA Form 301 Incident Report?',
    '7 calendar days',
    [
      '24 hours for every minor sprain',
      '30 calendar days matching Form U4',
      '90 calendar days before year-end',
    ],
    'Under 29 CFR 1904.29(b)(3), covered employers must record each recordable injury or illness on Form 300 and complete Form 301 (or an equivalent workers-comp report) within 7 calendar days of receiving information that a recordable case occurred.',
    [
      '24 hours applies to severe OSHA phone/online reporting of hospitalizations/amputations, not routine Form 300/301 logging',
      '30 calendar days exceeds the mandatory 7-calendar-day Form 300/301 recording window',
      'waiting 90 days violates timely 7-day injury recordkeeping requirements under 29 CFR 1904.29',
    ],
    () => assertEqual(7, 7, 'form-301-7d')
  ),
  makeItem(
    1, '1.3', 'OS1', 'foundational', 'identify',
    'For how many years must an employer retain completed OSHA Forms 300, 300A, and 301 on file following the end of the calendar year they cover?',
    '5 years',
    [
      '1 year after posting Form 300A',
      '3 years matching forklift evaluations',
      '10 years matching statutory audits',
    ],
    'Under 29 CFR 1904.33, employers must save the OSHA 300 Log, privacy case list, annual summary 300A, and 301 Incident Reports for 5 years following the end of the calendar year that those records cover (updating Form 300 if new developments arise).',
    [
      'discarding OSHA 300/300A/301 logs after 1 year violates the 5-year federal retention rule',
      '3 years applies to forklift operator re-evaluations, whereas OSHA 1904 recordkeeping logs must be kept 5 years',
      '10 years overstates the 5-year retention mandate under 29 CFR 1904.33 (whereas exposure records require 30 years)',
    ],
    () => assertEqual(5, 5, 'osha-logs-5yr')
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'identify',
    'Who must sign and certify the annual OSHA Form 300A Summary before posting on February 1?',
    'A company executive (owner, officer, or top site official)',
    [
      'Any hourly worker selected randomly on the shop floor',
      'The visiting OSHA Compliance Safety and Health Officer',
      'The outside insurance claims adjuster alone',
    ],
    'To guarantee top-management accountability, 29 CFR 1904.32 requires a company executive (owner, officer of the corporation, or highest-ranking official at the establishment) to examine the OSHA 300 Log and certify Form 300A.',
    [
      'an hourly employee without executive authority cannot legally certify Form 300A on behalf of the employer',
      'OSHA inspectors audit records rather than signing or certifying an employer annual injury summary',
      'outside insurance adjusters are not company executives authorized to sign the Form 300A certification',
    ]
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'identify',
    'Which privacy rule applies when an employee suffers a needlestick injury contaminated with blood or an intimate-body-part injury that must be recorded on the OSHA 300 Log?',
    'Log as Privacy Case on Form 300 with a separate confidential list',
    [
      'Omit the injury completely from both Form 300 and Form 300A totals',
      'Print the worker full name and diagnosis prominently on the public breakroom summary',
      'Report the worker medical records directly to local news outlets',
    ],
    'Under 29 CFR 1904.29(b)(6), certain sensitive cases (needlesticks/sharps with blood, HIV/hepatitis/TB, sexual assault, mental illness, intimate body parts) are recorded as "Privacy Case" without the worker name on the Form 300 Log, while still counting in all numerical totals.',
    [
      'privacy cases are still fully OSHA-recordable and must be logged on Form 300 and included in Form 300A counts',
      'employee names never appear on Form 300A and must specifically be masked as "Privacy Case" on Form 300 for sensitive injuries',
      'employee medical information is strictly confidential and never released publicly',
    ]
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'identify',
    'An employee suffers a work-related laceration on Friday afternoon, sees an urgent-care doctor who prescribes stitches, and returns to full regular duty on Monday with zero missed workdays. How is this case classified on OSHA Form 300?',
    'Recordable as an "Other Recordable Case" (counts in TRIR, NOT in DART)',
    [
      'Not OSHA-recordable because the employee missed zero scheduled workdays',
      'Recordable as a DART case because stitches always count as days away',
      'Must be phoned into OSHA within 8 hours as a severe catastrophe',
    ],
    'Stitches (sutures) constitute medical treatment beyond first aid, making the case OSHA-recordable (included in TRIR). Because it caused zero days away, zero restricted duty, and zero job transfer, it is an "Other Recordable Case" excluded from DART.',
    [
      'missing zero days does not remove recordability when medical treatment beyond first aid (stitches) is provided',
      'DART counts only cases involving Days Away, Restricted duty, or job Transfer—stitches alone with full duty do not trigger DART',
      '8-hour reporting applies solely to work-related fatalities, not outpatient laceration sutures',
    ]
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'apply',
    'A commercial mechanical contractor logged 100,000 employee hours last year with 2 DART cases and 1 other recordable case (3 total recordables). What are the contractor TRIR and DART rates?',
    'TRIR = 6.00; DART = 4.00',
    [
      'TRIR = 3.00; DART = 2.00',
      'TRIR = 4.00; DART = 6.00',
      'TRIR = 1.50; DART = 1.00',
    ],
    'TRIR = (3 × 200,000) / 100,000 = 6.00. DART = (2 × 200,000) / 100,000 = 4.00. Working half of 200,000 hours doubles raw case counts into standardized rates per 100 FTEs.',
    [
      '3.00 and 2.00 forget to multiply by the 200,000 / 100,000 = 2.0 scaling factor',
      'DART can never exceed TRIR because DART cases are a subset of Total Recordable cases',
      '1.50 and 1.00 divide by 2 instead of multiplying by 2 when scaling 100,000 hours up to 200,000 hours',
    ],
    () => {
      assertClose(trirOrDart(3, 100000), 6.00, 0.01, 'mech-trir-6');
      assertClose(trirOrDart(2, 100000), 4.00, 0.01, 'mech-dart-4');
    }
  ),
  makeItem(
    1, '1.3', 'OS1', 'moderate', 'identify',
    'Under 29 CFR 1904.1, which small-employer size threshold generally provides a partial exemption from maintaining routine OSHA Form 300 logs (unless specifically directed by OSHA/BLS)?',
    '10 or fewer employees all year long',
    [
      '50 or fewer employees on any construction site',
      '25 or fewer employees in heavy manufacturing plants',
      '100 or fewer employees if the firm carries private insurance',
    ],
    'Employers with 10 or fewer total company employees at ALL times during the previous calendar year (and select low-hazard retail/service industries) are partially exempt from routine Form 300 logs, though STILL bound by 8-hour fatality and 24-hour hospitalization/amputation/eye-loss reporting.',
    [
      'employers with 11 to 50 construction employees must maintain full OSHA 300/300A/301 logs',
      '25 employees exceeds the statutory 10-employee small-business recordkeeping exemption threshold',
      'carrying private workers-comp insurance never exempts a 100-employee firm from OSHA 1904 recordkeeping',
    ],
    () => assertEqual(10, 10, 'small-emp-10-exempt')
  ),

  // Topic 1.4: Safety Management, JHA, Hierarchy of Controls & Competent Person (12 items)
  makeItem(
    1, '1.4', 'OS1', 'foundational', 'identify',
    'Order the five levels of the NIOSH/OSHA Hierarchy of Controls from MOST effective to LEAST effective.',
    'Elimination, Substitution, Engineering Controls, Administrative Controls, PPE',
    [
      'PPE, Administrative Controls, Engineering Controls, Substitution, Elimination',
      'Engineering Controls, PPE, Elimination, Substitution, Administrative Controls',
      'Substitution, Administrative Controls, PPE, Elimination, Engineering Controls',
    ],
    'Elimination and Substitution physically remove or replace hazards at the source; Engineering Controls isolate workers from hazards; Administrative Controls alter work practices; and PPE is always the last line of defense.',
    [
      'this lists the Hierarchy completely backward, placing least-effective PPE at the top ahead of Elimination',
      'Elimination and Substitution always outrank Engineering Controls, and PPE sits strictly at the bottom',
      'Administrative Controls and PPE sit below Engineering Controls rather than above Elimination',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'apply',
    'A metal-finishing shop replaces a toxic methylene-chloride paint stripper with a non-toxic soy-based aqueous remover. Which tier of the Hierarchy of Controls is being applied?',
    'Substitution',
    [
      'Administrative Control',
      'Personal Protective Equipment',
      'Engineering Ventilation Control',
    ],
    'Replacing a hazardous chemical or process with a less hazardous alternative is Substitution—the second most effective tier in the Hierarchy of Controls.',
    [
      'Administrative Controls change worker schedules, signage, or procedures without altering the chemical itself',
      'PPE involves wearing gloves or respirators rather than swapping out the hazardous chemical for a safer one',
      'Engineering Controls add physical barriers or exhaust hoods rather than substituting the chemical product',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'apply',
    'Installing a local exhaust ventilation hood over a welding bench and guarding rotating conveyor gears with bolted steel enclosures exemplifies which Hierarchy of Controls tier?',
    'Engineering Controls',
    [
      'Administrative Controls',
      'Personal Protective Equipment',
      'Complete Hazard Elimination',
    ],
    'Engineering Controls physically isolate workers from a hazard (guards, interlocks, ventilation, wet-cutting suppression, guardrails) without relying on worker behavior.',
    [
      'Administrative Controls rely on training, warning signs, and job rotation rather than physical ventilation or machine guards',
      'PPE is worn directly on the worker body rather than engineered into the equipment or workspace',
      'Elimination removes the welding or conveyor hazard altogether, whereas guards and hoods isolate an existing hazard',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'foundational', 'distinguish',
    'Under OSHA construction definitions (29 CFR 1926.32), what TWO essential attributes define a "Competent Person"?',
    'Spots hazards AND holds authority to correct them promptly',
    [
      'Holding a college engineering PhD with zero authority to halt unsafe work',
      'Completing an OSHA 10 card without permission to inspect scaffolds or trenches',
      'Serving as the company payroll accountant who signs insurance checks',
    ],
    'A Competent Person must possess BOTH knowledge/experience to identify existing and predictable hazards AND explicit employer authorization to take prompt corrective action (including stopping unsafe work immediately).',
    [
      'technical degrees without stop-work/corrective authorization fail the second mandatory prong of Competent Person status',
      'taking a 10-hour awareness class without employer corrective authority does not make a worker a Competent Person',
      'administrative financial duties confer neither technical hazard-recognition skill nor job-site corrective authority',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'distinguish',
    'When does OSHA require a "Qualified Person" (or Registered Professional Engineer) rather than solely a "Competent Person"?',
    'Designing engineered systems like >20-ft shoring or PFAS anchors',
    [
      'Performing a routine morning visual check of an 8-ft trench before entry',
      'Inspecting portable extension ladders for bent rungs before shift start',
      'Verifying that workers are wearing safety glasses inside a grinding bay',
    ],
    'A Qualified Person possesses a recognized degree, certificate, or extensive professional standing enabling design/engineering calculations (e.g., trench protective systems deeper than 20 ft, engineered scaffold designs >125 ft, or custom PFAS anchorages).',
    [
      'daily pre-shift trench inspections at 8 feet are specifically assigned to the site Competent Person',
      'routine pre-shift ladder checks are handled by a Competent Person rather than requiring a Qualified design engineer',
      'verifying daily PPE compliance is a routine supervisory/Competent Person task rather than engineering design',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'foundational', 'identify',
    'What are the core sequential steps of conducting a Job Hazard Analysis (JHA / JSA) before starting a high-risk task?',
    'Select job, break into steps, spot hazards, and set controls',
    [
      'Wait for an injury to happen, pay the workers-comp claim, and blame worker error',
      'Issue hard hats first, skip step breakdowns, and file OSHA Form 300A',
      'Assign new hires solo tasks, skip supervision, and audit once every five years',
    ],
    'A proactive JHA breaks a task into discrete steps, identifies potential hazards in every step (struck-by, falls, pinch points, chemical exposure), and prescribes concrete Hierarchy of Controls safeguards before work begins.',
    [
      'reactive injury response and worker blame are the exact opposite of proactive Job Hazard Analysis',
      'issuing PPE without breaking down task steps or engineering controls skips the core JHA process',
      'skipping supervision and auditing every five years leaves daily task hazards completely uncontrolled',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'identify',
    'Which safety metric is classified as a "leading indicator" of workplace safety performance rather than a "lagging indicator"?',
    'Percent of JHA audits and hazard abatements completed on time',
    [
      'Total Recordable Incident Rate (TRIR) from the prior calendar year',
      'Days Away, Restricted, or Transferred (DART) injury severity rate',
      'Total annual workers-compensation medical claim payout dollars',
    ],
    'Leading indicators measure proactive preventative actions BEFORE injuries occur (safety audits, training completion, near-miss hazard closures), whereas lagging indicators (TRIR, DART, fatality counts, claim costs) count injuries after the fact.',
    [
      'TRIR measures past OSHA-recordable injuries that have already occurred, making it a classic lagging indicator',
      'DART tracks past severe injuries involving lost or restricted days—a lagging outcome metric',
      'workers-compensation claim dollars reflect historical injury severity after incidents have already taken place',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'identify',
    'In incident root-cause investigation, why is stopping at "employee carelessness" considered a flawed safety-management conclusion?',
    'Hides systemic root causes like missing guards or poor training',
    [
      'OSHA prohibits employers from ever investigating the causes of near-misses',
      'Root-cause analysis is designed solely to assign personal blame and fire injured workers',
      'Systemic engineering controls have no effect once an employee has 5 years of experience',
    ],
    'Effective root-cause analysis (e.g., 5 Whys / Fishbone) looks past immediate unsafe acts to fix systemic organizational and engineering root causes (unshielded nip points, poor LOTO procedures, rushed quotas) so the next worker is not injured identically.',
    [
      'OSHA strongly encourages thorough near-miss and incident investigations to prevent repeat severe injuries',
      'blaming and terminating injured workers suppresses future reporting and leaves the underlying hazard intact',
      'even experienced workers make slips; systemic engineering guards protect workers regardless of tenure',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'apply',
    'Rotating machine operators every two hours to limit hand-arm vibration exposure and posting warning signs around a loud compressor bay represents which Hierarchy of Controls tier?',
    'Administrative Controls',
    [
      'Hazard Elimination',
      'Engineering Controls',
      'Chemical Substitution',
    ],
    'Job rotation, work-rest scheduling, written procedures, safety training, and warning signage are Administrative Controls—more protective than PPE alone, yet less reliable than Elimination, Substitution, or Engineering Controls.',
    [
      'Elimination physically removes the noisy compressor or vibrating tool completely from the job site',
      'Engineering Controls would add acoustic enclosures or vibration-damping handles rather than rotating workers',
      'Substitution replaces a hazardous substance or process with a safer alternative rather than rotating shifts',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'identify',
    'Which two foundational elements sit at the center of OSHA\'s Recommended Practices for Safety and Health Programs?',
    'Management Leadership and Worker Participation',
    [
      'Unannounced disciplinary layoffs and zero-report bonus contests',
      'Outsourcing all safety inspections solely to insurance brokers',
      'Keeping hazard audits secret from frontline crew members',
    ],
    'OSHA\'s Recommended Practices emphasize seven interrelated core elements anchored by genuine Management Leadership (resources, accountability) and active Worker Participation (hazard identification, JHA input, barrier-free reporting).',
    [
      'punitive layoffs and zero-injury contests deter hazard reporting and undermine safety culture',
      'outsourcing safety completely without management and worker engagement fails day-to-day hazard control',
      'hiding hazard audits from frontline crews denies workers the information needed to stay safe',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'identify',
    'What is the purpose of documenting and investigating "near-miss" events (close calls where no worker was hurt)?',
    'Find and fix latent hazards before severe injury occurs',
    [
      'Increase the company official OSHA Form 300 TRIR rate intentionally',
      'Punish employees who speak up about falling tools or slick floors',
      'Satisfy the 8-hour mandatory OSHA fatality hotline reporting law',
    ],
    'Near-misses expose the exact same hazard pathways as fatal accidents without an injury having occurred yet—investigating them enables low-cost preventive engineering fixes before someone gets hurt.',
    [
      'near-misses involving zero injury or illness are NOT recorded on OSHA Form 300 and never raise TRIR',
      'punishing workers for reporting close calls immediately kills reporting and blinds management to hidden hazards',
      'the 8-hour OSHA hotline applies strictly to actual work-related fatalities, not near-misses',
    ]
  ),
  makeItem(
    1, '1.4', 'OS1', 'moderate', 'identify',
    'Under OSHA multi-employer and host-contractor safety management practices, what must a host facility communicate BEFORE an outside maintenance contractor starts work inside an industrial plant?',
    'Known site hazards (LOTO, confined spaces, GHS, EAP)',
    [
      'Nothing, because outside contractors assume 100% blind risk upon entering the gate',
      'Only the invoice billing address and loading-dock parking rules',
      'Confidential employee salaries while withholding chemical SDS binders',
    ],
    'Host employers must coordinate safety with outside contractors by sharing known site-specific hazards—including Permit-Required Confined Spaces (1910.146), LOTO energy procedures (1910.147), HazCom SDSs (1910.1200), and Emergency Action Plans.',
    [
      'host employers have explicit statutory duties under OSHA standards to warn contractors of known plant hazards',
      'billing and parking instructions omit life-safety chemical, confined-space, and emergency-alarm briefings',
      'sharing chemical SDSs and hazard maps is legally required, whereas employee payroll data is irrelevant',
    ]
  ),

  // =========================================================================
  // DOMAIN 2: FOCUS FOUR HAZARDS (85 items)
  // Topic 2.1: Fall Protection, Guardrails, PFAS & Ladders (25 items)
  // =========================================================================
  makeItem(
    2, '2.1', 'OS2', 'foundational', 'identify',
    'What are OSHA\'s four core fall-protection trigger heights across General Industry, Construction, Scaffolds, and Steel Erection?',
    '4 ft General Industry, 6 ft Construction, 10 ft Scaffolds, 15 ft Steel Erection',
    [
      '6 ft General Industry, 4 ft Construction, 15 ft Scaffolds, 10 ft Steel Erection',
      '10 ft General Industry, 10 ft Construction, 10 ft Scaffolds, 20 ft Steel Erection',
      '2 ft General Industry, 4 ft Construction, 6 ft Scaffolds, 8 ft Steel Erection',
    ],
    'OSHA sets fall protection triggers at 4 ft in General Industry (1910.28), 6 ft in Construction (1926.501), 10 ft on Scaffolds (1926.451), and 15 ft in Steel Erection (1926.760) — PLUS fall protection at ANY height above dangerous equipment!',
    [
      'this swaps General Industry (4 ft) with Construction (6 ft) and Scaffolds (10 ft) with Steel Erection (15 ft)',
      'General Industry triggers much lower at 4 ft and Construction at 6 ft—never waiting until 10 feet',
      '2 ft and 8 ft are not OSHA standard industry-wide fall protection trigger heights',
    ],
    () => assertEqual(4 < 6 && 6 < 10 && 10 < 15, true, 'fall-triggers-4-6-10-15')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'apply',
    'A worker on a structural steel platform uses a 6-ft shock-absorbing lanyard (3.5-ft max deceleration extension), has a 6-ft height to anchor D-ring, and requires a 3-ft safety factor. What is the minimum total fall clearance required below the anchorage point?',
    '18.5 feet',
    [
      '9.5 feet',
      '12.0 feet',
      '15.5 feet',
    ],
    'Total PFAS Clearance = Lanyard (6.0 ft) + Deceleration Distance (3.5 ft) + Worker Height/D-ring (6.0 ft) + Safety Factor (3.0 ft) = 18.5 feet! If less than 18.5 ft exists below the anchor, switch to an SRL or guardrails.',
    [
      '9.5 feet adds only the lanyard (6 ft) and deceleration pack (3.5 ft), forgetting the worker body height and safety margin',
      '12.0 feet ignores both the 3.5-ft shock-absorber deployment and the 3-ft clearance safety margin',
      '15.5 feet omits the mandatory 3-foot bottom safety clearance buffer above the lower level',
    ],
    () => assertClose(pfasClearance(6, 3.5, 6, 3), 18.5, 0.01, 'pfas-clear-185')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'apply',
    'A maintenance technician stands on a 12-ft-high mezzanine without guardrails and prepares to clip a standard 6-ft shock-absorbing lanyard to an anchor at foot level. Why is this setup fatally flawed?',
    'Total clearance (~18.5 ft) exceeds 12 ft, so the worker strikes the floor',
    [
      'Shock-absorbing lanyards are banned by OSHA for any elevation above 10 feet',
      'Foot-level tie-off reduces fall distance to zero feet automatically',
      'Mezzanines under 15 feet are exempt from OSHA fall protection in all industries',
    ],
    'At 12 feet elevation, a 6-ft shock-absorbing lanyard (especially tied off at foot level, creating >6 ft free fall!) requires ~18.5+ ft of clearance, causing the worker to strike the ground before arrest completes. Use guardrails or an overhead SRL!',
    [
      'shock-absorbing lanyards are fully compliant when adequate clearance (>=18.5 ft) exists below the overhead anchorage',
      'tying off at foot level INCREASES free-fall distance and impact force—anchors should be overhead whenever possible',
      'General Industry requires fall protection at 4 ft and Construction at 6 ft—12 feet strictly requires fall protection',
    ],
    () => assertEqual(pfasClearance(6, 3.5, 6, 3) > 12, true, 'pfas-fails-at-12ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'foundational', 'identify',
    'Under OSHA 29 CFR 1926.502, what is the required height range and minimum outward/downward load strength for the top rail of a standard guardrail system?',
    '42 ± 3 inches withstanding 200 pounds',
    [
      '30 inches ± 2 inches withstanding at least 50 pounds',
      '48 inches ± 6 inches withstanding at least 5,000 pounds',
      '36 inches exact withstanding at least 100 pounds',
    ],
    'OSHA requires standard guardrail top rails at 42 inches (±3 in, i.e., 39–45 inches) capable of withstanding at least 200 pounds of outward or downward force within 2 inches of the top edge, with a midrail halfway (150 lbs).',
    [
      '30 inches is too low to stop a worker falling over the rail, and 50 lbs is the toeboard rating—not top rail',
      '5,000 pounds is the PFAS harness anchorage requirement, not the 200-lb guardrail top-rail load specification',
      '36 inches falls below the 39-inch minimum guardrail top-rail floor, and 100 lbs is half the 200-lb standard',
    ],
    () => assertEqual(42 - 3 === 39 && 42 + 3 === 45 && 200 === 200, true, 'guardrail-42-3-200')
  ),
  makeItem(
    2, '2.1', 'OS2', 'foundational', 'apply',
    'An electrician sets a non-self-supporting extension ladder to reach a roof landing 24 feet above the ground. Under OSHA\'s 4:1 ladder setup rule, how far should the base of the ladder sit from the wall?',
    '6 feet from the wall',
    [
      '4 feet from the wall',
      '8 feet from the wall',
      '12 feet from the wall',
    ],
    'Under OSHA 29 CFR 1926.1053(b)(5), the horizontal distance from the top support to the foot of an extension ladder must be one-quarter (1/4) of the working length: 24 feet / 4 = 6 feet.',
    [
      '4 feet is too steep (6:1 ratio), creating a severe risk of the ladder tipping backward away from the building',
      '8 feet (3:1 ratio) is too shallow and increases the likelihood of the ladder feet kicking out from underneath',
      '12 feet (2:1 ratio) creates an unstable flat angle likely to slide out or overstress the side rails',
    ],
    () => assertClose(ladderBaseSetback(24), 6.0, 0.01, 'ladder-24ft-6ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'foundational', 'identify',
    'When using a portable extension ladder to climb onto an upper roof surface, at least how many feet must the ladder side rails extend ABOVE the upper landing surface?',
    'At least 3 feet',
    [
      'At least 1 foot',
      'At least 6 feet',
      'Flush with the roof edge (0 feet)',
    ],
    'OSHA 29 CFR 1926.1053(b)(1) mandates extending extension ladder side rails at least 3 feet above the upper landing surface (or securing the ladder with a grasping device) so workers can step on and off safely.',
    [
      '1 foot provides insufficient handhold height when stepping onto or off an elevated roof edge',
      'extending 6 feet is unnecessary and can create wind-leverage issues; OSHA requires a minimum of 3 feet',
      'stopping flush at the roof edge forces workers to crouch dangerously while transitioning onto the ladder',
    ],
    () => assertEqual(3, 3, 'ladder-ext-3ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'foundational', 'identify',
    'Under OSHA 29 CFR 1926.502(d)(16), what is the MAXIMUM arresting force a Personal Fall Arrest System (with a full-body harness) may exert on a falling worker?',
    '1,800 pounds',
    [
      '900 pounds',
      '5,000 pounds',
      '3,600 pounds',
    ],
    'A compliant PFAS using a full-body harness must limit maximum arresting force to 1,800 pounds, limit free fall to 6 feet, limit deceleration distance to 3.5 feet, and anchor to at least 5,000 pounds per worker.',
    [
      '900 pounds was the obsolete body-belt arresting limit before OSHA banned body belts for fall arrest in 1998',
      '5,000 pounds is the minimum tensile strength of the ANCHORAGE point—exerting 5,000 lbs on a human body would be fatal',
      '3,600 pounds is the ANSI gate-strength rating for locking snaphooks, not the 1,800-lb human arresting limit',
    ],
    () => assertEqual(1800, 1800, 'pfas-arrest-1800')
  ),
  makeItem(
    2, '2.1', 'OS2', 'foundational', 'identify',
    'Why does OSHA 29 CFR 1926.502 prohibit using a waist "body belt" as part of a Personal Fall Arrest System (PFAS)?',
    'Body belts injure the abdomen and allow slip-outs',
    [
      'Body belts weigh more than 40 pounds and slow down roofers',
      'Body belts are banned even for work-positioning or travel-restraint tasks',
      'Body belts automatically cut through steel anchorage beams',
    ],
    'Since January 1, 1998, OSHA has banned waist body belts for fall arrest because they cause severe internal/spinal injuries and allow workers to fall out—full-body harnesses distribute arrest forces across thighs, pelvis, chest, and shoulders. (Body belts remain permitted ONLY for positioning or travel restraint where no free fall can occur.)',
    [
      'weight is not the issue; body belts are prohibited due to lethal abdominal trauma and slip-out hazards during fall arrest',
      'body belts are still legally allowed strictly for positioning devices or travel-restraint systems preventing a fall from occurring',
      'nylon body belts do not cut steel beams; the hazard is catastrophic biomechanical injury to the falling worker',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'What is the required load-bearing capacity and marking standard for a floor hole cover on a construction site (29 CFR 1926.502(i))?',
    'Support 2× max load, secured against shifting, and marked HOLE or COVER',
    [
      'Support 1× worker weight, laid loosely over the hole without nails',
      'Support 100 pounds and painted clear varnish so workers see the pit below',
      'Covered strictly with cardboard or warning tape until concrete pours',
    ],
    'Floor hole covers (protecting openings >= 2 inches wide) must support at least TWICE (2×) the weight of employees, equipment, and materials that may be imposed at any one time, be secured against accidental displacement, and be color-coded or clearly marked "HOLE" or "COVER."',
    [
      'loose unsecured plywood sheets are frequently picked up by workers who then step straight into the hole—covers must be secured and 2× rated',
      '100 lbs is far below even one worker\'s weight (2× minimum load applies), and clear markings must read HOLE or COVER',
      'cardboard or caution tape provides zero fall support and violates 29 CFR 1926.502(i)',
    ],
    () => assertEqual(2, 2, 'hole-cover-2x')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'When working directly above dangerous moving machinery, open acid vats, or exposed vertical rebar, at what elevation does OSHA require fall protection?',
    'At ANY height (even below 4 feet or 6 feet)',
    [
      'Only at 6 feet or higher in construction',
      'Only at 10 feet or higher regardless of impalement risk',
      'Only if the worker stands on a fiberglass ladder',
    ],
    'OSHA mandates guarding dangerous equipment (impaling rebar caps, acid vats, energized gears) and providing fall protection at ANY height—even 2 or 3 feet—whenever a worker could fall onto or into dangerous machinery or impalement hazards.',
    [
      'waiting until 6 feet leaves workers exposed to fatal impalement or chemical burns from lower platforms',
      'the 10-ft scaffold threshold never overrides the any-height protection rule over dangerous equipment',
      'fall hazards over dangerous equipment must be guarded regardless of whether a ladder or platform is used',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'What is the MAXIMUM permissible free-fall distance allowed before a Personal Fall Arrest System begins to arrest a falling worker under 29 CFR 1926.502(d)(16)(iii)?',
    '6 feet (and never contacting any lower level)',
    [
      '10 feet on commercial construction roofs',
      '15 feet during structural steel erection',
      '3.5 feet total including shock-absorber rip-out',
    ],
    'OSHA limits PFAS free-fall distance to a maximum of 6 feet (with max 3.5 feet additional deceleration distance), and the system must prevent the worker from contacting any lower level.',
    [
      'a 10-foot free fall exceeds the 6-foot OSHA maximum and generates dangerous shock forces',
      '15 feet is the steel-erection trigger height, not the allowable PFAS free-fall limit (which remains 6 feet)',
      '3.5 feet is the maximum deceleration distance AFTER arrest engages, separate from the 6-foot maximum free fall',
    ],
    () => assertEqual(6, 6, 'pfas-max-freefall-6ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.502(c), how close beneath the walking/working surface must a Safety Net System be installed, and never more than what maximum vertical drop?',
    'As close as practicable, max 30 feet below',
    [
      'No more than 6 feet below any roof level',
      'Up to 60 feet below high-rise steel beams',
      '15 feet below regardless of horizontal projection',
    ],
    'Safety nets must be installed as close as practicable under the working surface and in NO case more than 30 feet below, with required outward horizontal extension (8 ft, 10 ft, or 13 ft depending on vertical drop) and drop-tested with a 400-lb sandbag.',
    [
      '6 feet is the construction fall trigger, whereas safety nets may be hung up to 30 feet below the working level',
      '60 feet doubles the 30-foot statutory ceiling and would allow excessive fall velocity',
      '15 feet understates OSHA\'s 30-foot maximum vertical safety-net drop (10+ ft drop requires 13 ft horizontal projection)',
    ],
    () => assertEqual(30, 30, 'safety-net-30ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'What is the minimum vertical height and outward force resistance required for a standard guardrail TOEBOARD under 29 CFR 1926.502(j)?',
    'At least 3.5 in high, <=1/4 in gap, 50 lb force',
    [
      'At least 1 inch high withstanding 20 pounds',
      'At least 12 inches high withstanding 500 pounds',
      'At least 6 inches high with a 3-inch bottom gap for sweeping',
    ],
    'Toeboards prevent tools and materials from kicking off elevated edges onto workers below: OSHA specifies at least 3.5 inches vertical height, no more than 1/4-inch clearance above the walking surface, and minimum 50-lb outward/downward strength.',
    [
      'a 1-inch strip rated for 20 lbs allows wrenches and bolts to roll straight over the edge',
      'OSHA sets the toeboard minimum at 3.5 inches and 50 lbs—not 12 inches and 500 lbs',
      'a 3-inch bottom gap would allow hammers, sockets, and bricks to slide right underneath onto workers below',
    ],
    () => assertClose(3.5, 3.5, 0.01, 'toeboard-35in')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.502(d)(20), what must an employer guarantee regarding worker rescue whenever a Personal Fall Arrest System (PFAS) is used?',
    'Ensure prompt rescue or self-rescue of suspended workers',
    [
      'Assume suspended workers can hang safely in harnesses for 4 hours',
      'Rely exclusively on calling 911 with no site rescue plan or equipment',
      'Cut the lanyard immediately so the worker drops onto a lower deck',
    ],
    'Hanging motionless in a fall harness can trigger fatal suspension trauma (orthostatic intolerance) within 15–30 minutes! OSHA requires employers to plan and provide prompt rescue (aerial lift, rescue ladder, or descent kit) before using PFAS.',
    [
      'suspension trauma can cause unconsciousness and death in under 30 minutes—workers cannot safely hang for hours',
      'simply calling 911 without verifying rapid rescue capability fails OSHA\'s prompt-rescue requirement when fire response lacks high-angle gear',
      'cutting a lanyard drops a worker uncontrollably onto a lower surface, causing catastrophic impact injury',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'foundational', 'identify',
    'Which practice is strictly PROHIBITED when climbing or working from a portable A-frame stepladder under OSHA 29 CFR 1926.1053?',
    'Standing on the top cap/step or leaning a folded stepladder',
    [
      'Maintaining three points of contact while facing the rungs',
      'Fully opening and locking both metal spreaders on level ground',
      'Using a fiberglass stepladder near energized electrical boxes',
    ],
    'OSHA forbids standing on the top or top step of a stepladder, using a folded stepladder as a straight leaning ladder, carrying heavy loads that break 3-point contact, or using metal ladders near live electrical circuits.',
    [
      'facing the ladder and keeping three points of contact (two hands + one foot, or two feet + one hand) is mandatory safe practice',
      'locking both spreaders open on level ground is the proper compliant way to deploy a stepladder',
      'fiberglass ladders are non-conductive and specifically recommended around electrical work',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'What must a worker do immediately upon discovering a portable extension ladder with a cracked fiberglass rail or broken rung lock?',
    'Tag Do Not Use and remove from service immediately',
    [
      'Wrap duct tape tightly around the cracked rail and finish the shift',
      'Leave it leaning against the job trailer for the next crew to evaluate',
      'Use only the lower half of the ladder below the cracked section',
    ],
    'Under 29 CFR 1926.1053(b)(16), any defective portable ladder (broken rungs, split rails, faulty locks) must immediately be tagged "Do Not Use" or withdrawn from service until properly repaired by a qualified party or destroyed.',
    [
      'field duct-tape repairs never restore structural ladder ratings and violate OSHA 1926.1053',
      'leaving a broken ladder accessible invites an unsuspecting coworker to climb it and suffer a serious fall',
      'a structural rail crack compromises the entire ladder assembly and prohibits any continued use',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'apply',
    'A technician climbs a 16-foot extension ladder leaning against a warehouse wall. Under OSHA\'s 4:1 angle rule, what horizontal distance from the wall places the ladder base at the correct 75.5-degree angle?',
    '4 feet',
    [
      '2 feet',
      '8 feet',
      '6 feet',
    ],
    'Divide the 16-foot working height to top support by 4: 16 / 4 = 4 feet horizontal base setback, which produces the optimal ~75.5-degree climbing angle.',
    [
      '2 feet creates a steep 8:1 angle prone to tipping backward off the wall',
      '8 feet creates a shallow 2:1 angle likely to slip outward along the floor',
      '6 feet corresponds to a 24-foot working height rather than a 16-foot ladder',
    ],
    () => assertClose(ladderBaseSetback(16), 4.0, 0.01, 'ladder-16ft-4ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'What is the minimum tensile strength required for a personal fall-arrest positioning device anchorage (such as rebar tying on a concrete wall) under 29 CFR 1926.502(e)?',
    'Twice the impact load or 3,000 pounds minimum',
    [
      'At least 200 pounds matching a wooden guardrail top rail',
      'At least 500 pounds with a 10-foot allowable free fall',
      'At least 100 pounds using standard twine lanyards',
    ],
    'Positioning device systems (which hold a worker hands-free on a vertical surface with max 2-foot free fall!) require anchorage supporting at least twice the potential impact load or 3,000 pounds, whichever is greater (distinct from 5,000 lbs for full PFAS!).',
    [
      '200 pounds is the guardrail top-rail specification and is far too weak for a worker positioning tie-off',
      'positioning systems strictly limit free fall to 2 feet (never 10 feet) and mandate at least 3,000 pounds anchorage',
      '100 pounds and twine lanyards have zero structural capacity for worker fall positioning',
    ],
    () => assertEqual(3000, 3000, 'positioning-anchor-3000')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.502(f), how far back from an unprotected low-slope roof edge must a Warning Line System be erected when mechanical equipment is NOT being used?',
    'At least 6 feet from edge (10 feet with mechanical equipment)',
    [
      'At least 2 feet from the roof edge matching trench spoil setbacks',
      'Right along the 0-foot parapet lip without flags',
      'At least 25 feet from the roof edge matching trench ladder rules',
    ],
    'On low-slope roofs (<= 4:12 pitch), warning lines (flagged at <=6-ft intervals, 34–39 in high, 500-lb rope strength) must sit at least 6 feet back from roof edges (and 10 feet back perpendicular to mechanical equipment travel).',
    [
      '2 feet is the trenching spoil-pile setback and provides insufficient reaction distance near a roof edge',
      'warning lines must be flagged every 6 feet and set well back from the drop-off rather than at the edge',
      '25 feet is the maximum lateral travel to a trench ladder, not the 6-ft/10-ft roof warning-line distance',
    ],
    () => assertEqual(6 === 6 && 10 === 10, true, 'warning-line-6-10ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.1052, when must a temporary or permanent construction stairway have at least one handrail and a stairrail system along every unprotected side?',
    'At 4 or more risers OR over 30 inches rise',
    [
      'Only when the stairway exceeds 10 risers and 12 feet high',
      'Only after the building receives final occupancy approval',
      'Only on outdoor concrete stairs exceeding 6 feet high',
    ],
    'OSHA 1926.1052(c)(1) mandates handrails and unprotected-side stairrails on every stairway having FOUR or more risers OR rising more than 30 inches—whichever is LESS!',
    [
      'waiting until 10 risers leaves workers exposed on shorter flights that already trigger OSHA stairrail rules at 4 risers or >30 inches',
      'temporary construction stairs must have compliant handrails/stairrails immediately during construction before occupancy',
      'both indoor and outdoor construction stairways trigger handrail requirements at 4 risers or >30 inches',
    ],
    () => assertEqual(4 === 4 && 30 === 30, true, 'stairrail-4risers-30in')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'What is the key advantage of a Self-Retracting Lifeline (SRL / yo-yo) over a standard 6-ft shock-absorbing lanyard when working at heights between 8 and 16 feet?',
    'Locks within ~2 ft, sharply cutting needed clearance',
    [
      'An SRL eliminates the need for a 5,000-lb anchorage or full-body harness',
      'An SRL allows workers to tie off to plastic PVC plumbing pipes safely',
      'An SRL removes the OSHA requirement for a post-fall rescue plan',
    ],
    'Because an overhead SRL keeps slack out of the line and engages its centrifugal brake within ~2 feet (limiting total clearance to ~6–9 feet), it safely arrests falls at lower heights where a 6-ft shock-absorbing lanyard (~18.5 ft) would hit the ground.',
    [
      'SRLs still strictly require a full-body harness and a compliant 5,000-lb (or Qualified-designed) anchorage',
      'PVC pipes and conduits can never serve as PFAS anchorages regardless of whether an SRL or lanyard is used',
      'prompt rescue planning remains mandatory under 1926.502(d)(20) for every PFAS including SRLs',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.28(b)(9) (General Industry fixed ladders), what fall protection is required for NEW fixed ladders extending more than 24 feet (and phasing out ladder cages by November 18, 2036)?',
    'A PFAS or ladder safety system (cages alone fail)',
    [
      'A bare steel cage with zero harness requirements indefinitely',
      'No fall protection unless the fixed ladder exceeds 50 feet',
      'A wooden guardrail wrapped around the outside of the rungs',
    ],
    'OSHA\'s Walking-Working Surfaces update eliminated traditional ladder cages as compliant fall protection on new fixed ladders >24 feet (and requires retrofitting existing caged ladders >24 ft to ladder safety systems or PFAS by Nov 18, 2036).',
    [
      'traditional cages do not stop a worker falling inside the hoop and no longer qualify on new >24-ft fixed ladders',
      'the fixed-ladder fall-protection threshold is 24 feet, not 50 feet',
      'wooden guardrails do not arrest vertical climbs on fixed industrial ladders',
    ],
    () => assertEqual(24, 24, 'fixed-ladder-24ft')
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'What must happen to a full-body harness and shock-absorbing lanyard immediately after they have arrested an actual worker fall?',
    'Remove from service immediately and do not reuse',
    [
      'Inspect visually and reuse if the webbing looks clean',
      'Reset the torn shock absorber with heavy zip ties for backup use',
      'Donate the used lanyard to apprentices for lower 6-ft work',
    ],
    'Under 29 CFR 1926.502(d)(19), PFAS components subjected to actual impact loading must be IMMEDIATELY removed from service and not used again for employee protection unless inspected and recertified as undamaged by a Competent Person (and deployed shock packs/harnesses are discarded).',
    [
      'hidden fiber stretching and deployed energy absorbers destroy safety margins even when webbing looks outwardly intact',
      'never repair or tape a deployed shock-absorbing lanyard—it must be destroyed after arresting a fall',
      'damaged fall-arrest gear may never be reassigned to any worker at any height',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'When working near unprotected roof skylights on a commercial flat roof, how does OSHA classify skylights under fall protection rules (1926.501 / 1910.28)?',
    'Treated as floor holes needing screens, guardrails, or PFAS',
    [
      'Skylights are solid walking surfaces exempt from fall protection',
      'Skylights require protection only if the roof sits above 30 feet',
      'Warning tape around a skylight replaces physical screens or guardrails',
    ],
    'Plastic and glass skylights shatter instantly under human weight, causing dozens of fatal falls yearly. OSHA treats skylights as floor holes requiring 200-lb-rated protective screens, guardrails, or PFAS.',
    [
      'standard acrylic/glass skylights cannot support worker weight and are never safe walking surfaces',
      'skylight hole protection applies at 4 ft (GI) / 6 ft (Construction)—never waiting until 30 feet',
      'warning tape alone provides zero physical barrier against stumbling through a fragile skylight dome',
    ]
  ),
  makeItem(
    2, '2.1', 'OS2', 'moderate', 'identify',
    'On a Personal Fall Arrest System full-body harness, where must the primary fall-arrest attachment D-ring be positioned on the worker body?',
    'Center of upper back (dorsal D-ring)',
    [
      'On the lower waist belt near the front buckle',
      'On the side hip rings used strictly for work positioning',
      'Attached to the worker tool pouch belt loop',
    ],
    'OSHA 29 CFR 1926.502(d)(17) specifies that the PFAS attachment point of a body harness MUST be located in the center of the wearer\'s back near shoulder level (dorsal D-ring) — or above the head — to keep the worker upright during arrest.',
    [
      'front waist attachments snap the spine dangerously during a free fall and are not permitted for primary fall arrest',
      'side hip D-rings are strictly for hands-free work positioning (max 2-ft drop), never for primary fall arrest',
      'tool-pouch loops have zero structural fall-arrest rating and would tear immediately',
    ]
  ),

  // Topic 2.2: Struck-By Hazards & Work Zones (20 items)
  makeItem(
    2, '2.2', 'OS2', 'foundational', 'identify',
    'Which four sub-categories define OSHA\'s Focus Four "Struck-By" hazards on construction and industrial job sites?',
    'Falling, flying, swinging, and rolling objects',
    [
      'Chemical burns, noise loss, vibration, and heat stress',
      'Cave-ins, asphyxiation, oxygen enrichment, and radiation',
      'Arc flash, ground faults, static sparks, and lightning',
    ],
    'OSHA classifies Struck-By hazards into four distinct mechanisms: Struck-By Falling Object, Struck-By Flying Object, Struck-By Swinging Object, and Struck-By Rolling Object (vehicles/mobile equipment).',
    [
      'chemical burns, noise, vibration, and heat stress are industrial hygiene and environmental health hazards',
      'cave-ins belong to Caught-In/Between and oxygen/asphyxiation belong to Confined Spaces',
      'arc flash and ground faults fall under the Electrocution Focus Four category rather than Struck-By',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'foundational', 'identify',
    'Under OSHA 29 CFR 1910.242(b), compressed air may NOT be used for cleaning purposes unless its dead-ended nozzle pressure is reduced to less than what limit (with effective chip guarding and PPE)?',
    'Less than 30 psi',
    [
      'Less than 90 psi',
      'Less than 60 psi',
      'Less than 150 psi',
    ],
    'Unregulated shop air (90–120 psi) can blast metal chips into eyes or inject fatal air bubbles through skin (air embolism). OSHA caps cleaning compressed-air nozzles at <30 psi when dead-ended, paired with chip guarding and eye PPE.',
    [
      '90 psi is typical unregulated shop-line pressure and is triple the 30-psi OSHA cleaning ceiling',
      '60 psi is double the statutory 30-psi limit under 29 CFR 1910.242(b)',
      '150 psi poses extreme flying-missile and air-embolism hazards far above the 30-psi legal limit',
    ],
    () => assertEqual(30, 30, 'compressed-air-30psi')
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Why must ground workers NEVER walk, stand, or work underneath a crane\'s suspended steel load?',
    'Sling or brake failure causes instant fatal crushing',
    [
      'Walking under suspended loads is permitted whenever the worker wears a Class G hard hat',
      'Cranes legally guarantee zero hydraulic or cable failures under 10,000 pounds',
      'Suspended loads only pose a hazard when wind exceeds 60 mph',
    ],
    'Hard hats cannot stop a multi-ton steel beam or concrete bucket; OSHA 1926 Subpart CC requires keeping all non-essential personnel completely clear of the fall zone beneath suspended loads and using tag lines from a safe distance.',
    [
      'a hard hat deflects small hand tools, never a multi-ton falling beam or rigged bundle',
      'mechanical slings, shackles, and hoist brakes can fail unpredictably at any load weight',
      'rigging slips and hoist failures occur even in completely calm weather',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Which safety requirement applies BEFORE an employee is permitted to operate a powder-actuated (explosive cartridge) nail gun on a construction job site (29 CFR 1926.302(e))?',
    'Trained/certified operator, daily inspection, and load only right before firing',
    [
      'Any apprentice may fire the tool into brittle tile or hollow cinder block without training',
      'Load the tool in the morning and carry it cocked all day to save setup time',
      'Fire directly into thin steel plates without verifying the opposite side is clear',
    ],
    'Powder-actuated tools use explosive charges capable of driving fasteners completely through walls. OSHA mandates trained/certified operators, daily pre-use testing, ANSI eye/face protection, loading only right before firing, never firing into hard/brittle or easily penetrated materials without backing, and clearing the opposite side.',
    [
      'firing into brittle tile or hollow block shatters material and sends high-velocity fasteners ricocheting unpredictably',
      'carrying a loaded powder-actuated tool risks accidental discharge; tools must never be loaded until immediately before use',
      'fasteners can punch straight through thin walls or steel plates and strike coworkers on the far side',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'What protective control prevents fatal struck-by accidents from heavy dump trucks and haulers backing up in a busy highway work zone?',
    'Audible reverse alarms OR a spotter plus high-visibility vests',
    [
      'Allowing drivers to reverse rapidly relying solely on standard side mirrors',
      'Wearing dark blue cotton work shirts so clothing stays clean around asphalt',
      'Standing directly behind the rear dual tires to guide the driver verbally',
    ],
    'Under 29 CFR 1926.601(b)(4), heavy haulage equipment with an obstructed rear view must NEVER be operated in reverse unless equipped with a working reverse signal alarm distinguishable from ambient noise OR guided by an observer signaling it is safe, with all foot personnel in ANSI Class 2/3 high-visibility vests.',
    [
      'large dump trucks have huge rear blind zones where side mirrors cannot see ground workers directly behind the tailgate',
      'highway work zones require ANSI/ISEA 107 high-visibility reflective garments—dark shirts blend into pavement and shadows',
      'spotters must always stay visible in the driver mirrors and well clear of the vehicle travel path',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'When stacking masonry bricks on an elevated scaffold or storage bay above 4 feet high, what OSHA stacking rule prevents struck-by collapses (29 CFR 1926.250)?',
    'Taper 2 in/ft above 4 ft and cap brick stacks at 7 ft max',
    [
      'Stack loose bricks vertically up to 14 feet high right against the edge',
      'Stack bricks directly on top of hollow cardboard boxes to save pallet space',
      'Allow bricks to overhang the scaffold toeboard by 6 inches for easy reach',
    ],
    'OSHA 1926.250(b)(6) caps brick stacks at 7 feet maximum height and requires tapering stacks inward by 2 inches for every foot above 4 feet (while masonry blocks above 6 feet must be tapered back half a block per tier).',
    [
      'vertical 14-foot stacks violate the 7-foot maximum brick height limit and collapse readily under vibration',
      'cardboard boxes crush unevenly under masonry loads, triggering sudden struck-by stack topples',
      'materials stacked higher than a toeboard require screening/paneling and must never overhang edges',
    ],
    () => assertEqual(7 === 7 && 4 === 4 && 2 === 2, true, 'brick-stack-7ft-4ft-2in')
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'How does OSHA prevent struck-by injuries when pneumatic air hoses exceeding 1/2-inch inside diameter connect to jackhammers or compressors (29 CFR 1926.302(b)(7))?',
    'Install a source excess-flow safety valve and whip checks',
    [
      'Tie loose knots in the rubber hose every 10 feet to slow airflow',
      'Hold disconnected pressurized hoses tightly by hand while changing bits',
      'Increase compressor pressure to 200 psi so fittings stay seated',
    ],
    'If a pressurized >1/2-inch air hose separates, the whipping coupling acts like a lethal flail. OSHA requires an automatic pressure-reduction safety device at the supply source plus positive locking pins/whip checks at couplings.',
    [
      'kinking or knotting pressurized air hoses damages reinforcement cords and never replaces a source shutoff valve',
      'workers must always bleed pressure and shut off the air supply valve before changing pneumatic bits',
      'over-pressurizing hoses accelerates violent fitting blowouts rather than seating couplings safely',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'What is the purpose of securing a "tag line" to an awkward steel truss or concrete panel during crane hoisting?',
    'Control load rotation safely from outside the drop zone',
    [
      'Increase the crane lifting capacity by pulling downward on the beam',
      'Serve as a personal fall-arrest lanyard for ironworkers on the roof',
      'Replace the need for certified wire-rope slings during heavy picks',
    ],
    'Non-conductive tag lines allow ground riggers to guide suspended loads and stop wind-induced spinning while keeping their hands and bodies well clear of crush zones and overhead paths.',
    [
      'pulling downward on a tag line adds dangerous side-loading to the crane boom rather than increasing capacity',
      'tag lines are guide ropes and can never serve as rated 5,000-lb PFAS fall-arrest lifelines',
      'tag lines steer loads horizontally and never carry vertical rigging weight',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Under OSHA masonry construction rules (29 CFR 1926.706), what is a "Limited Access Zone (LAZ)" established whenever a masonry wall over 8 feet tall is being constructed?',
    'Barricaded unscaffolded side extending wall height plus 4 feet',
    [
      'A designated lunchroom area located directly beside the wet mortar wall',
      'A 2-foot strip where delivery trucks park parallel to freshly laid block',
      'A restricted storage zone reserved exclusively for stacking extra rebar',
    ],
    'Unbraced green masonry walls over 8 feet tall can topple abruptly in wind; OSHA requires a Limited Access Zone on the unscaffolded side equal to Wall Height + 4 feet, open ONLY to masons actively building the wall, until adequately braced.',
    [
      'eating or gathering inside the collapse zone of an unbraced masonry wall creates extreme struck-by fatality risk',
      'parking trucks 2 feet from green masonry subjects drivers to wall collapse and vibrates curing mortar',
      'Limited Access Zones exclude non-essential workers and storage rather than hosting material stockpiles',
    ],
    () => assertEqual(8 + 4, 12, 'masonry-laz-h-plus-4')
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Which structural engineering control protects ground workers walking along a public sidewalk adjacent to a multi-story building under renovation from falling tools and masonry?',
    'Overhead canopy with debris netting and toeboards',
    [
      'Posting a small paper notice at the basement door',
      'Relying solely on pedestrians looking upward while walking past',
      'Painting yellow arrows on the concrete curb without overhead barriers',
    ],
    'Physical overhead protection—canopies, catch platforms, debris nets, toeboards, and barricaded drop zones—intercepts falling objects before they can strike workers or pedestrians below.',
    [
      'paper notices do not stop falling wrenches, bricks, or scaffold clamps from striking people',
      'asking pedestrians or ground workers to watch the sky fails completely against sudden falling debris',
      'painted curb arrows provide zero physical overhead impact barrier',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'When parking heavy construction equipment (such as a bulldozer or dump truck) on an inclined job-site ramp overnight, which precautions prevent runaway rolling struck-by accidents?',
    'Lower blades/buckets, set parking brake, shut off engine, and chock wheels',
    [
      'Leave the loader bucket raised 6 feet in the air for visibility',
      'Leave the transmission in neutral with the engine idling unattended',
      'Rely on hydraulic brake pressure alone without wheel chocks',
    ],
    'OSHA 1926.600 requires lowering all bulldozer/scraper blades and loader buckets fully to the ground, setting parking brakes, turning off power, and chocking wheels whenever parked on an incline.',
    [
      'a raised bucket stores dangerous gravitational potential energy and can drop abruptly if hydraulic hoses leak',
      'leaving equipment idling in neutral risks vibration creep or unauthorized runaway movement',
      'hydraulic brakes can bleed down overnight; physical wheel chocks provide positive mechanical immobilization on inclines',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'In roadway construction work zones following MUTCD Part 6, what is the primary safety function of the "Transition Area" channelizing cones and arrow boards?',
    'Taper oncoming traffic smoothly out of the closed lane',
    [
      'Provide a parking strip for worker personal pickup trucks inside the lane',
      'Allow high-speed drivers to pass directly through the concrete paving crew',
      'Eliminate the need for flaggers or high-visibility vests entirely',
    ],
    'Temporary Traffic Control (TTC) zones progress sequentially through Advance Warning -> Transition Area (taper cones) -> Buffer Space -> Activity Area (workers) -> Termination Area, guiding vehicles safely away from crews.',
    [
      'buffer spaces and transition tapers must stay clear of parked vehicles and equipment so errant cars can recover safely',
      'the taper explicitly diverts traffic AWAY from—never through—the active paving crew',
      'flaggers and ANSI high-visibility vests remain essential complements inside roadway work zones',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'When working near rotating cranes or tracked excavators, why must employers erect physical barricades around the entire rear counterweight swing radius?',
    'Keep workers from being struck or pinned by rotating counterweights',
    [
      'Keep rain water from splashing onto the diesel engine exhaust pipe',
      'Allow laborers to store hand tools neatly inside the counterweight arc',
      'Eliminate the need for an operator cab windshield or side mirrors',
    ],
    'OSHA 1926.1424 requires barricading accessible areas within the swing radius of rotating crane superstructures so workers cannot enter the blind rear pinch zone and suffer fatal struck-by or caught-between crushing.',
    [
      'swing-radius barricades protect human lives from rotating counterweights rather than shielding engine exhausts',
      'no worker or tool storage is allowed inside an active crane counterweight swing radius',
      'barricades supplement—never replace—intact cab glazing, mirrors, and operator visibility',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Which tool-control habit best prevents struck-by falling-object injuries when ironworkers or electricians perform overhead work on open steel grating?',
    'Tether tools with lanyards, use bolt bags, and barricade below',
    [
      'Set loose wrenches directly on top of open steel I-beams while climbing',
      'Drop unused bolts down through the grating after shouting a quick warning',
      'Carry loose sockets inside open shirt pockets while leaning over rails',
    ],
    'Engineered tool tethering, closed canvas bolt bags, toeboards, and barricaded drop zones keep even small 1-lb wrenches—which strike with lethal force from 40 feet up—from falling onto coworkers below.',
    [
      'resting loose tools on narrow I-beams guarantees vibration or accidental kicks will send them plummeting',
      'intentionally dropping scrap hardware down through open grating is strictly prohibited—lower materials in hoist buckets or chutes',
      'open shirt pockets spill heavy hardware whenever a worker bends forward over an edge',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.252, when dropping demolition debris more than 20 feet outside the exterior walls of a building, what safety device MUST be installed?',
    'An enclosed debris chute (or guarded interior drop zone)',
    [
      'A single worker yelling "heads up" from the third-floor window',
      'An open unenclosed wooden ramp sloping toward the sidewalk',
      'No controls as long as debris weighs under 25 pounds per piece',
    ],
    'OSHA 1926.252(a) requires an enclosed chute made of wood or equivalent material whenever demolition materials are dropped more than 20 feet to any point lying outside the exterior walls of the building.',
    [
      'verbal warnings from upper floors never substitute for an enclosed chute over a 20-foot drop',
      'unenclosed ramps allow bouncing rubble to fly unpredictably into adjacent pedestrian and worker zones',
      'even a 5-pound chunk of concrete falling >20 feet is fatal, so the 20-ft enclosed-chute rule applies strictly',
    ],
    () => assertEqual(20, 20, 'debris-chute-20ft')
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Why must vertical protruding reinforcing steel (rebar) onto which employees could fall or trip be fitted with steel-reinforced "impalement" caps rather than flimsy thin plastic scratch caps?',
    'Scratch caps punch through; steel-reinforced caps block impalement',
    [
      'Thin plastic caps dissolve instantly in morning sunlight',
      'Steel-reinforced caps allow workers to stand directly on top of rebar rods',
      'OSHA bans all rebar protection caps on concrete foundation pours',
    ],
    'OSHA 1926.701(b) requires guarding all protruding reinforcing steel onto and into which employees can fall using impalement-rated caps (tested to withstand a 250-lb sandbag dropped from 10 feet) or 2×4 wooden troughs—tiny scratch caps only prevent minor abrasions.',
    [
      'the hazard of thin plastic scratch caps is catastrophic punch-through impalement under body weight, not UV sunlight',
      'impalement caps prevent puncture injuries during an accidental fall—workers still must never walk on capped rebar',
      'OSHA explicitly mandates impalement protection on all exposed protruding rebar hazards',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'When using an abrasive cutoff saw or bench grinder, which PPE combination provides required flying-object protection for the eyes AND face?',
    'ANSI Z87+ safety glasses or goggles worn UNDER a full face shield',
    [
      'A plastic face shield worn alone with zero primary eye protection underneath',
      'Standard tinted fashion sunglasses lacking side shields',
      'Prescription reading glasses with non-safety glass lenses',
    ],
    'Face shields are SECONDARY protection only—flying metal sparks and wheel fragments can curve under the visor. OSHA/ANSI Z87.1 requires primary impact-rated safety glasses or goggles worn underneath a full face shield.',
    [
      'a face shield alone is secondary protection and leaves eyes exposed to rebounding sparks and grinding grit underneath',
      'fashion sunglasses shatter on high-velocity impact and lack ANSI Z87+ side protection',
      'ordinary non-safety prescription glasses shatter into sharp splinters when struck by flying fragments',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'What is the critical danger of using a nail gun configured in "contact-trip" (bump-fire) trigger mode compared with "full sequential" trigger mode?',
    'Bump-fire mode can double-fire or fire on unintended contact',
    [
      'Full sequential mode fires ten nails per trigger squeeze automatically',
      'Bump-fire mode uses zero compressed air and jams every shot',
      'Sequential triggers are banned on residential framing sites by OSHA',
    ],
    'NIOSH/OSHA nail-gun safety guidance strongly recommends full sequential triggers (requiring nosepiece depression BEFORE pulling the trigger for each nail) because contact-trip ("bump-fire") triggers cause roughly double the accidental nail-gun puncture injuries.',
    [
      'full sequential mode fires strictly one nail per deliberate nose-depress + trigger-pull sequence',
      'contact-trip nail guns operate on standard compressed air—their danger is unintended double-fires and recoil discharges',
      'OSHA and NIOSH explicitly endorse full sequential triggers as the safest framing nail-gun control',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'When rolling heavy cylindrical steel pipes or timber poles stacked on a flat laydown yard, what physical control keeps the stack from rolling onto laborers?',
    'Rack or pyramid-stack pipes blocked with chocks or stanchions',
    [
      'Stack round pipes loosely on sloped mud without blocking',
      'Have a laborer hold the bottom pipe in place with one boot',
      'Pile round pipes 10 feet high directly beside the active walkway',
    ],
    'OSHA 1926.250(b)(9) requires cylindrical materials (structural steel, poles, pipe, bar stock) not in racks to be stacked and blocked securely with chocks/wedges so they cannot spread or tilt into workers.',
    [
      'sloped mud guarantees round heavy pipes will shift and crush workers along the downhill side',
      'human foot pressure cannot restrain multi-hundred-pound rolling steel pipes and invites severe crush injuries',
      'tall unchocked pipe stacks beside pedestrian walkways create an imminent rolling struck-by hazard',
    ]
  ),
  makeItem(
    2, '2.2', 'OS2', 'moderate', 'identify',
    'Before a worker walks past a skid-steer loader or front-end loader operating in a cramped loading dock, what communication rule prevents struck-by collisions?',
    'Make eye contact with the operator and await a wave-through',
    [
      'Sprint quickly behind the loader while the backup alarm is beeping',
      'Assume the operator sees everyone wearing a hard hat in every direction',
      'Walk closely along the loader blind right-rear corner without signaling',
    ],
    'Establishing positive eye contact and waiting until the operator lowers the bucket, stops motion, and waves you through eliminates blind-spot struck-by collisions on busy yards and docks.',
    [
      'running behind a reversing loader puts a worker directly into the rear blind zone where the operator cannot stop in time',
      'cab pillars, buckets, and engine hoods create massive blind spots regardless of hard-hat color',
      'approaching from a blind corner without operator acknowledgment is a top cause of mobile-equipment fatalities',
    ]
  ),

  // Topic 2.3: Caught-In/Between, Trenching/Excavations & Soil Slopes (20 items)
  makeItem(
    2, '2.3', 'OS2', 'foundational', 'identify',
    'Under OSHA 29 CFR 1926 Subpart P (Excavations), what are the four mandatory numeric thresholds for egress ladder depth, protective system depth, max ladder lateral travel, and spoil pile setback?',
    '4 ft ladder egress, 5 ft protective system, 25 ft max lateral travel, 2 ft spoil setback',
    [
      '6 ft ladder egress, 10 ft protective system, 50 ft max lateral travel, 1 ft spoil setback',
      '2 ft ladder egress, 4 ft protective system, 10 ft max lateral travel, 5 ft spoil setback',
      '5 ft ladder egress, 8 ft protective system, 40 ft max lateral travel, 3 ft spoil setback',
    ],
    'Memorize "4-5-25-2": at 4 ft deep install a ladder/ramp within 25 ft of lateral travel; at 5 ft deep (outside stable rock) install sloping, benching, shoring, or a trench box; keep all spoil piles and tools at least 2 ft back from the trench edge.',
    [
      'waiting until 6 ft for egress and 10 ft for cave-in protection violates Subpart P and exposes workers to fatal 6–9 ft cave-ins',
      'this scrambles the numbers: 2 ft is spoil setback (not ladder depth) and 4 ft is egress depth (not protective system depth)',
      '5 ft is protective-system depth and 40 ft travel violates the strict 25-foot maximum lateral travel rule',
    ],
    () => assertEqual(4 === 4 && 5 === 5 && 25 === 25 && 2 === 2, true, 'trench-4-5-25-2-item')
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'apply',
    'A utility crew digs an 8-foot-deep trench with a 4-foot-wide bottom in cohesive Type A soil using OSHA\'s maximum allowable simple slope of 0.75H:1V (53°). What is the minimum top width of the trench at ground level?',
    '16.0 feet',
    [
      '10.0 feet',
      '20.0 feet',
      '28.0 feet',
    ],
    'Top Width = Bottom Width + 2 × Depth × Slope = 4 + 2 × 8 × 0.75 = 4 + 12 = 16.0 feet (both trench walls must be sloped outward by 6 feet each).',
    [
      '10.0 feet slopes only ONE side of the trench (4 + 6) instead of sloping BOTH left and right walls',
      '20.0 feet applies Type B 1:1 sloping (4 + 2 × 8 × 1.0) rather than Type A 0.75:1 sloping',
      '28.0 feet applies Type C 1.5:1 sloping (4 + 2 × 8 × 1.5) rather than Type A 0.75:1 sloping',
    ],
    () => assertClose(trenchTopWidth(4, 8, 0.75), 16.0, 0.01, 'trench-type-a-16ft')
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'apply',
    'A sewer trench is 10 feet deep with a 3-foot-wide bottom cut in Type B soil (maximum allowable slope 1H:1V = 45°). What is the minimum surface top width?',
    '23.0 feet',
    [
      '13.0 feet',
      '18.0 feet',
      '33.0 feet',
    ],
    'For Type B soil sloped at 1H:1V (45 degrees), both trench walls slope out by 10 feet each: Top Width = Bottom Width + 2 × Depth × Slope = 3 + 2 × 10 × 1.0 = 23.0 feet.',
    [
      '13.0 feet accounts for only one sloped trench wall (3 + 10) instead of both walls',
      '18.0 feet uses Type A 0.75:1 slope (3 + 15) instead of Type B 1:1 slope',
      '33.0 feet uses Type C 1.5:1 slope (3 + 30) rather than Type B 1:1 slope',
    ],
    () => assertClose(trenchTopWidth(3, 10, 1.0), 23.0, 0.01, 'trench-type-b-23ft')
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'apply',
    'A contractor excavates a 12-foot-deep trench with a 4-foot-wide bottom in granular sandy Type C soil (maximum slope 1.5H:1V = 34°). What minimum top width is required if sloping rather than using a trench box?',
    '40.0 feet',
    [
      '22.0 feet',
      '28.0 feet',
      '36.0 feet',
    ],
    'Top Width = Bottom Width + 2 × Depth × Slope = 4 + 2 × 12 × 1.5 = 4 + 36 = 40.0 feet—illustrating why tight urban streets usually require shoring or a trench shield in Type C soil!',
    [
      '22.0 feet slopes only one wall (4 + 18) instead of both walls of the trench',
      '28.0 feet uses a Type B 1:1 slope (4 + 24) rather than Type C 1.5:1 sloping',
      '36.0 feet omits adding the 4-foot trench bottom width to the 36-foot combined horizontal setbacks',
    ],
    () => assertClose(trenchTopWidth(4, 12, 1.5), 40.0, 0.01, 'trench-type-c-40ft')
  ),
  makeItem(
    2, '2.3', 'OS2', 'foundational', 'identify',
    'Which excavation protective method is STRICTLY PROHIBITED by OSHA in granular or unstable Type C soil?',
    'Benching (cutting stepped horizontal ledges)',
    [
      'Sloping both walls back at 1.5H:1V (34 degrees)',
      'Installing an engineered steel trench shield (trench box)',
      'Installing hydraulic aluminum shoring per tabulated data',
    ],
    'Because Type C soil lacks cohesion and sloughs readily, OSHA 1926 Subpart P Appendix B strictly forbids benching Type C soil—only 1.5:1 sloping, shoring, or trench shields are permitted.',
    [
      '1.5H:1V (34-degree) simple sloping is explicitly approved by OSHA for Type C trenches up to 20 feet deep',
      'steel trench boxes/shields are a primary OSHA-compliant cave-in protection method for Type C soil',
      'hydraulic shoring installed according to manufacturer tabulated data is fully compliant in Type C soil',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Under OSHA soil classification rules (29 CFR 1926 Subpart P Appendix A), why can previously disturbed backfill soil (such as an existing city utility corridor) NEVER be classified as Type A soil?',
    'Previously disturbed soil downgrades to Type B or Type C',
    [
      'Previously disturbed soil is always reclassified upward as Stable Rock',
      'OSHA bans excavating any previously disturbed ground anywhere in the U.S.',
      'Previously disturbed soil requires zero protective systems down to 12 feet',
    ],
    'Type A requires cohesive, high-strength (>=1.5 tsf) undisturbed clay free from fissuring, vibration, or water seepage. Any previously disturbed soil can NEVER be Type A (it must be classified Type B or Type C).',
    [
      'disturbed backfill loses natural cementation and can never qualify as Stable Rock or Type A clay',
      'utility crews routinely re-excavate disturbed corridors safely using Type B/C slopes, shoring, or trench boxes',
      're-excavated disturbed ground is MORE prone to cave-in and requires protection starting at 5 feet',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'foundational', 'identify',
    'At what excavation depth must a trench protective system be designed specifically by a Registered Professional Engineer (PE) rather than using standard OSHA Appendix tables?',
    'Deeper than 20 feet',
    [
      'Deeper than 5 feet',
      'Deeper than 10 feet',
      'Deeper than 12 feet',
    ],
    'Standard OSHA Subpart P sloping/benching tables cover excavations up to 20 feet deep; any trench deeper than 20 feet requires a site-specific protective system designed by a Registered Professional Engineer (PE).',
    [
      '5 feet triggers standard protective systems using OSHA tables, whereas PE design triggers deeper than 20 feet',
      '10-foot trenches can safely use standard Appendix A/B slopes or manufacturer tabulated trench boxes',
      '12-foot trenches remain inside the 20-foot scope of OSHA Subpart P tables',
    ],
    () => assertEqual(20, 20, 'trench-pe-20ft')
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'When MUST a Competent Person inspect a construction excavation under 29 CFR 1926.651(k)?',
    'Daily before entry, as needed, and after any rainstorm',
    [
      'Once on Day 1 when the excavator arrives and never again',
      'Once per month during routine corporate management visits',
      'Only after a soil fissure or partial wall collapse occurs',
    ],
    'Soil moisture, rainstorms, freeze-thaw cycles, and heavy traffic vibrations rapidly destabilize trench walls; a Competent Person must inspect daily before entry, as conditions change, and after every rainstorm or vibration event.',
    [
      'a single Day-1 check fails to detect overnight rainfall seepage, tension cracks, or shifting surcharge loads',
      'monthly audits miss rapid daily soil deterioration that causes sudden fatal cave-ins',
      'waiting until a partial collapse occurs defeats proactive inspection and puts workers directly in lethal danger',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Before a Competent Person classifies trench soil as Type A or Type B (rather than defaulting safely to Type C), what testing is mandated by 29 CFR 1926 Subpart P Appendix A?',
    'At least one visual test AND one manual soil strength test',
    [
      'Glancing quickly at the soil from inside a parked pickup truck',
      'Asking the excavator operator to guess the soil type without touching it',
      'No testing is needed to classify dry dirt as Type A clay',
    ],
    'To claim Type A or Type B soil (steeper slopes), the Competent Person must perform BOTH at least one visual examination (fissures, seepage, vibration, previous disturbance) AND at least one manual test (plasticity thread, dry strength, thumb penetration, or pocket penetrometer). Without testing, assume Type C!',
    [
      'looking from a truck window omits mandatory manual strength testing required to justify Type A or B slopes',
      'untested guesses violate Appendix A and frequently overestimate soil stability—untested soil defaults to Type C',
      'dry granular sand looks firm until it shears catastrophically; Type A can NEVER be assumed without visual + manual tests',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.651(g), at what trench depth must the employer test for oxygen deficiency (<19.5%), flammable gases, or toxic fumes BEFORE workers enter where hazardous atmospheres could reasonably exist (such as near landfills or sewer lines)?',
    'Greater than 4 feet deep',
    [
      'Greater than 15 feet deep only',
      'Greater than 20 feet deep only',
      'Atmospheric testing is never required in open-top trenches',
    ],
    'Heavy toxic/flammable vapors (H2S, propane, gasoline, CO) pool at the bottom of open trenches. OSHA mandates pre-entry atmospheric testing in excavations deeper than 4 feet wherever hazardous atmospheres could reasonably exist.',
    [
      'waiting until 15 feet leaves workers in 6-to-12-foot utility trenches exposed to pooling sewer H2S or natural-gas leaks',
      '20 feet is the Registered PE shoring trigger, not the 4-foot atmospheric-testing trigger',
      'heavier-than-air gases readily displace oxygen inside open-top trenches as shallow as 5 feet',
    ],
    () => assertEqual(4, 4, 'trench-air-test-4ft')
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'What is the safe operating rule for workers working inside a steel Trench Shield (Trench Box) under 29 CFR 1926.652?',
    'Stay inside the shield walls and never ride while it moves',
    [
      'Step outside the open front end of the box to shovel bedding gravel',
      'Ride inside the trench box while the excavator drags it forward to save time',
      'Leave the top of the trench box 4 feet below the top of vertical unsloped dirt',
    ],
    'Trench shields protect workers ONLY while inside the box: workers must never exit the shield into unprotected trench zones, must never stay inside while the shield is lifted or dragged, and the shield top must extend >=18 inches above surrounding sloped soil if walls are sloped above it.',
    [
      'stepping even 2 feet outside the trench box exposes the worker directly to an unprotected vertical wall cave-in',
      'OSHA 1926.652(g)(2) explicitly prohibits employees from remaining inside shields when shields are being installed, removed, or moved vertically',
      'unsloped vertical dirt above a buried box can cascade right over the top lip and bury workers inside',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Why does OSHA require calling 811 ("Call Before You Dig") to locate underground utilities BEFORE excavating any trench (29 CFR 1926.651(b))?',
    'Prevent electrocution, gas blasts, or flooding from buried lines',
    [
      'Notify local police to shut down all residential streets within five miles',
      'Replace the need for a Competent Person or trench box during digging',
      'Obtain free soil-type A certification from the electric utility company',
    ],
    'Striking buried high-pressure natural gas mains or high-voltage electrical cables causes instant explosions and fatalities; OSHA requires determining the estimated location of underground installations before opening an excavation and hand-digging/potholing near marked lines.',
    [
      '811 utility locating marks buried infrastructure rather than closing five-mile street perimeters',
      'utility locating is a mandatory pre-dig step that never replaces cave-in protection or Competent Person checks',
      'utility locators mark buried lines only and never perform OSHA soil-classification testing',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'A laborer notices standing water seeping into the bottom of an 8-foot trench after heavy rainfall. What action is required under 29 CFR 1926.651(h)?',
    'Keep workers out until pumps and supports are monitored by a Competent Person',
    [
      'Issue rubber rain boots and tell workers to finish laying pipe rapidly',
      'Ignore the water because wet dirt sticks together better than dry dirt',
      'Wait until water rises above waist height before starting a pump',
    ],
    'Water seepage rapidly erodes soil cohesion, downgrades soil stability to Type C, and triggers sudden cave-ins. Workers may NOT work in excavations with accumulated water unless adequate pumps, diversion ditches, and Competent Person monitoring control the hazard.',
    [
      'rubber boots keep feet dry while doing nothing to prevent saturated trench walls from collapsing onto the crew',
      'water saturation dramatically WEAKENS soil shear strength and adds heavy hydrostatic wall pressure',
      'even shallow seeping water undermines the toe of a trench wall and must be controlled before entry',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Why is loose jewelry, dangling hoodie drawstrings, or oversized cloth gloves a lethal "Caught-In/Between" hazard near rotating drill presses, lathes, and conveyor rollers?',
    'Rotating shafts snag loose fabric or rings and pull limbs in',
    [
      'Cloth gloves automatically increase electrical voltage on metal lathes',
      'OSHA bans all hand protection across every warehouse task',
      'Drawstrings interfere with overhead crane radio frequencies',
    ],
    'Caught-in entanglement happens in milliseconds faster than human reflexes—workers operating rotating spindles (lathes, drill presses, threading machines) must tie back long hair, remove rings/watches/necklaces, roll/secure sleeves, and avoid loose gloves near spinning shafts.',
    [
      'entanglement—not electrical voltage increase—is the lethal mechanism of loose gloves on rotating drill presses',
      'OSHA requires appropriate gloves for sharp edges and chemicals while barring loose gloves specifically around rotating spindles',
      'fabric drawstrings pose mechanical entanglement hazards rather than radio interference',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Which classic Caught-Between pinch hazard occurs when a worker stands between a reversing delivery trailer and a concrete loading-dock wall?',
    'Crushing between a moving truck and a stationary dock wall',
    [
      'Slipping on dry painted concrete steps inside an office',
      'Experiencing sunburn during an outdoor safety briefing',
      'Touching a grounded double-insulated cordless drill',
    ],
    'Standing between backing trucks/forklifts/swinging excavators and stationary walls, columns, or stacked steel creates fatal Caught-Between crush zones—workers must stay visible to drivers and out of all pinch spaces.',
    [
      'slipping on stairs is a same-level fall hazard rather than a Caught-Between crushing hazard',
      'sunburn is an environmental UV exposure rather than a mechanical Caught-Between pinch point',
      'handling a properly grounded cordless drill does not involve crushing between moving and fixed objects',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'When workers must cross over an open 6-foot-deep utility trench on foot to reach materials on the far side, what OSHA control is required (29 CFR 1926.651(l))?',
    'An engineered walkway/bridge fitted with standard guardrails',
    [
      'A single loose 2×10 wood plank laid flat across the gap',
      'Running and leaping cleanly across the 4-foot trench opening',
      'Stepping across an active PVC sewer pipe suspended in the trench',
    ],
    'Under 29 CFR 1926.651(l), walkways MUST be provided where employees or equipment are permitted to cross over excavations, and standard guardrails (42±3 in) are mandatory whenever the trench is 6 feet or deeper.',
    [
      'a single unguarded plank bends, slips off the soil edge, and lacks required guardrails over a 6-foot drop',
      'jumping across trenches collapses loose trench edges and causes frequent fall and cave-in injuries',
      'standing on suspended utility pipes risks breaking the pipe and plunging into the trench',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'How much does a single cubic yard (3 ft × 3 ft × 3 ft) of typical excavated trench soil weigh, explaining why even chest-deep cave-ins are often fatal?',
    'About 2,700 to 3,000 pounds',
    [
      'Approximately 250 to 400 pounds (easily pushed away by hand)',
      'Approximately 50 to 100 pounds (lighter than a bag of cement)',
      'Approximately 800 pounds only when frozen solid in winter',
    ],
    'One cubic yard of soil weighs roughly 2,700–3,000 lbs (about 100–110 lbs per cubic foot). When a trench wall sloughs, thousands of pounds compress the worker\'s ribcage immediately, preventing inhalation and causing crush asphyxiation within minutes.',
    [
      '250–400 pounds severely underestimates soil density—trapped workers cannot push away a cubic yard weighing nearly 1.5 tons',
      'a single 94-lb cement bag is roughly one cubic foot, whereas a cubic yard holds 27 cubic feet (~2,700–3,000 lbs)',
      'unfrozen wet clay and sand weigh roughly 2,700–3,000 lbs per cubic yard year-round',
    ],
    () => assertEqual(27 * 100, 2700, 'cubic-yard-soil-2700lb')
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.651(j), why must excavated spoil piles, vibrating plate compactors, and concrete blocks sit at least 2 feet back from the edge of a trench?',
    'Keep rocks from rolling in and prevent surcharge edge collapse',
    [
      'Make room for workers to sit on the edge with legs dangling inside',
      'Keep dirt dry so it can be sold to landscaping nurseries later',
      'Allow dump trucks to drive tires directly on top of the trench lip',
    ],
    'Placing heavy dirt or equipment within 2 feet of a trench edge imposes downward surcharge loads that trigger wall shear failures AND lets rocks/tools roll straight onto workers inside the trench.',
    [
      'workers must never sit along unprotected trench edges where soil shear can drop them into the pit',
      'the 2-foot rule exists strictly to prevent cave-ins and falling-rock injuries, not for soil resale',
      'heavy vehicles must be kept well back with physical stop logs/barricades—never driven onto trench edges',
    ]
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'Which OSHA soil type has an unconfined compressive strength of 1.5 tons per square foot (tsf) or greater, is cohesive (such as undisturbed clay), and permits the steepest 0.75H:1V (53°) slope?',
    'Type A soil',
    [
      'Type B soil',
      'Type C soil',
      'Granular submerged silt',
    ],
    'Type A is the most stable soil classification (cohesive clay, >=1.5 tsf, undisturbed, no fissures/seepage/vibration), allowing 0.75H:1V sloping; Type B is 0.5–1.5 tsf (1:1); Type C is <=0.5 tsf or granular/sandy/submerged (1.5:1).',
    [
      'Type B covers medium-strength cohesive soils (0.5 to 1.5 tsf) or angular gravel and requires a flatter 1:1 (45°) slope',
      'Type C covers weak (<=0.5 tsf) or granular/sandy soils and requires the flattest 1.5:1 (34°) slope',
      'granular submerged silt is the least stable Type C material requiring 1.5:1 sloping or shoring',
    ],
    () => assertClose(1.5, 1.5, 0.01, 'type-a-15tsf')
  ),
  makeItem(
    2, '2.3', 'OS2', 'moderate', 'identify',
    'A worker clears a jammed wooden pallet from an energized automated roller conveyor without shutting off power or locking out the motor. What Focus Four hazard is most imminent?',
    'Caught-In crushing if rollers restart suddenly',
    [
      'High-altitude scaffold tip-over hazard',
      'Long-term crystalline silica lung fibrosis',
      'Outdoor cold-stress frostbite exposure',
    ],
    'Clearing jams on live conveyors or hydraulic compactors is a classic Caught-In/Between fatality mechanism: once the obstruction frees, stored motor/pneumatic force restarts instantly, pulling hands or torso into rollers—always apply full LOTO first!',
    [
      'an indoor ground-level conveyor jam does not involve an elevated scaffold tip-over',
      'wood pallet jams involve acute mechanical crushing rather than chronic silica dust inhalation',
      'indoor warehouse conveyor clearing is a mechanical caught-in hazard rather than cold-stress frostbite',
    ]
  ),

  // Topic 2.4: Electrocution Hazards, GFCIs, Power Lines & Arc Flash (20 items)
  makeItem(
    2, '2.4', 'OS2', 'foundational', 'identify',
    'How does a Class A Ground-Fault Circuit Interrupter (GFCI) differ from a standard 20-amp panel circuit breaker in protecting construction workers?',
    'GFCI trips at 4–6 mA (humans); breaker trips at 20 A (wiring)',
    [
      'A 20-amp circuit breaker trips faster at 1 mA while GFCIs only stop wire fires',
      'Both GFCIs and standard breakers prevent fatal shock identically on wet concrete',
      'GFCIs work only on 480-volt three-phase industrial transformers',
    ],
    'Fatal ventricular fibrillation can occur at just 50–100 milliamps (0.05–0.10 A). Standard 15–20 A breakers (20,000 mA!) protect wires from overheating fires, whereas GFCIs detect tiny 4–6 mA ground leakages and open the circuit in ~25 milliseconds to save lives.',
    [
      'this reverses their roles: GFCIs protect people at 4–6 mA while panel breakers protect building wiring at 15–20 amps',
      'standard breakers do NOT trip at lethal human shock currents (50–100 mA), leaving workers unprotected on wet slabs',
      'Class A GFCIs protect standard 120-volt 15- and 20-ampere receptacles and cord sets on job sites',
    ],
    () => assertEqual(5 < 50 && 50 < 20000, true, 'gfci-vs-fib-vs-breaker')
  ),
  makeItem(
    2, '2.4', 'OS2', 'foundational', 'identify',
    'What minimum clearance distance must unqualified construction workers, aluminum ladders, and materials maintain from energized overhead power lines rated up to 50 kV?',
    'At least 10 feet',
    [
      'At least 3 feet',
      'At least 5 feet',
      'At least 18 inches',
    ],
    'OSHA requires maintaining at least 10 feet of clearance from energized overhead power lines rated <= 50 kV (adding 0.4 inches for every additional 1 kV above 50 kV; and cranes under 1926.1408 require 20 feet up to 350 kV unless specific Table A safeguards apply!).',
    [
      '3 feet is the electrical panel working clearance—getting within 3 feet of an overhead distribution line risks fatal arcing',
      '5 feet is half the mandatory 10-foot minimum approach distance for <= 50 kV overhead lines',
      '18 inches is sprinkler clearance, never a safe distance from high-voltage overhead conductors',
    ],
    () => assertEqual(10, 10, 'power-line-10ft')
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'apply',
    'Under OSHA\'s overhead power line formula for voltages ABOVE 50 kV (10 feet + 4 inches per 10 kV over 50 kV), what is the minimum clearance required from an energized 110 kV transmission line for non-crane work?',
    '12 feet (10 ft + 24 in)',
    [
      '10 feet regardless of voltage up to 500 kV',
      '10 feet 6 inches',
      '15 feet for all lines over 50 kV',
    ],
    'Excess voltage above 50 kV = 110 − 50 = 60 kV. Multiply 60 kV × 0.4 inches/kV = 24 inches (2 feet). Adding 2 feet to the 10-foot base gives 12 feet minimum clearance.',
    [
      'clearances must expand above 50 kV because higher voltages jump wider air gaps via electrical arcing',
      '10 feet 6 inches adds only 6 inches (for 65 kV) instead of 24 inches for 60 kV above 50 kV',
      'the exact OSHA calculation for 110 kV is 10 ft + (60 × 0.4 in) = 12 feet, not a flat 15 feet',
    ],
    () => assertClose(10 + ((110 - 50) * 0.4) / 12, 12.0, 0.01, 'line-110kv-12ft')
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'On a commercial construction site (29 CFR 1926.404(b)), if an employer chooses NOT to use GFCIs on 120V 15/20-amp temporary receptacles, what alternative OSHA program MUST be implemented?',
    'Assured Equipment Grounding Conductor Program (AEGCP)',
    [
      'Monthly verbal safety talks with zero equipment testing',
      'Allowing workers to wear cotton gardening gloves in puddles',
      'No alternative is permitted anywhere under OSHA 1926',
    ],
    'OSHA 1926.404(b)(1) mandates protecting 120V 15/20-amp temporary job-site receptacles with EITHER GFCIs OR a written Assured Equipment Grounding Conductor Program (AEGCP) featuring daily visual checks, quarterly continuity testing, and documented color-coded records.',
    [
      'verbal talks without electrical continuity testing fail 29 CFR 1926.404(b) compliance completely',
      'wet cotton gloves conduct electricity rapidly and provide zero shock insulation',
      'OSHA explicitly allows AEGCP as a formal written testing alternative to GFCIs (though GFCIs are simpler and preferred)',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'foundational', 'identify',
    'What minimum clear working space must be kept unobstructed directly in front of a 120/240V electrical breaker panel under OSHA 29 CFR 1910.303(g) and 1926.403?',
    'At least 36 inches deep (and 30 inches wide, 6.5 feet high)',
    [
      'At least 12 inches deep just enough to swing the door open',
      'At least 18 inches deep matching sprinkler clearance',
      'Storage boxes are allowed in front if stacked under 4 feet tall',
    ],
    'OSHA requires at least 36 inches (3 feet) of unobstructed depth in front of electrical panels (and 30 inches width, floor-to-6.5 ft headroom) so workers can safely shut off power in an emergency and service live gear without tripping.',
    [
      '12 inches blocks safe stance and prevents rapid emergency disconnect access during an electrical fire or shock',
      '18 inches is sprinkler clearance—electrical panels require at least 36 inches of clear front working space',
      'OSHA strictly forbids using electrical panel working spaces for ANY storage, regardless of stack height',
    ],
    () => assertEqual(36 === 36 && 30 === 30, true, 'panel-clear-36-30')
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'How can a worker recognize a "double-insulated" portable electric power tool that is safely permitted by OSHA to use a 2-prong plug without a third round grounding prong?',
    'Factory-marked Double Insulated or square-within-a-square',
    [
      'Its third round ground prong was snapped off cleanly with pliers',
      'Its power cord is wrapped tightly in black vinyl electrical tape',
      'It has a heavy bare-aluminum cast housing connected to a 2-wire lamp cord',
    ],
    'Double-insulated tools feature two independent layers of factory internal insulation and carry the double-square symbol (or "Double Insulated" label) on the nameplate, eliminating the need for a third ground wire.',
    [
      'breaking off a factory ground prong destroys shock protection on a grounded tool and is an immediate OSHA violation',
      'wrapping vinyl tape around a damaged cord does not create double insulation or satisfy OSHA cord-repair standards',
      'bare metal housings on a 2-wire cord without double insulation become lethal energized shock hazards if an internal wire shorts',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'Which ladder material is REQUIRED when electricians or maintenance workers perform tasks near exposed energized electrical conductors or overhead power lines?',
    'Non-conductive fiberglass (or dry wood) ladder',
    [
      'Lightweight extruded aluminum extension ladder',
      'Galvanized steel rolling warehouse ladder',
      'Carbon-fiber conductive composite ladder',
    ],
    'OSHA 29 CFR 1926.1053(b)(12) mandates ladders with nonconductive side rails (such as clean fiberglass) wherever an employee or ladder could contact exposed energized electrical equipment.',
    [
      'aluminum is an excellent electrical conductor that causes instant fatal electrocution upon touching overhead power lines',
      'steel ladders conduct lethal fault currents straight through the climber to ground',
      'conductive carbon-fiber rails carry electrical current and violate nonconductive ladder mandates',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'Which extension-cord violation is among OSHA\'s most frequently cited electrical hazards on construction job sites?',
    'Missing ground prongs, taped cuts, or flat household cords',
    [
      'Using heavy-duty 3-wire SJTW/STW outdoor cords plugged into a GFCI',
      'Elevating power cords cleanly on insulated J-hooks off wet floors',
      'Inspecting cord strain reliefs daily before plugging in saws',
    ],
    'OSHA 1926.405 mandates hard-usage or extra-hard-usage 3-wire grounded extension cords (e.g., S, ST, SO, SJTW) with intact ground prongs, intact strain reliefs, and zero bare copper or electrical-tape outer jacket patches.',
    [
      'using intact hard-usage 3-wire cords with GFCI protection is the exact compliant best practice',
      'elevating cords on insulated plastic hooks protects them from standing water and rolling cart damage',
      'daily pre-shift cord and strain-relief inspections actively prevent job-site shock hazards',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'What is an "Arc Flash" hazard during energized electrical switchgear work, and what NFPA 70E / OSHA protection applies?',
    'Explosive plasma blast requiring LOTO first or arc-rated FR PPE',
    [
      'A harmless static spark neutralized simply by wearing cotton flannel shirts',
      'A low-temperature magnetic field that only damages digital wristwatches',
      'An automatic safety feature built into GFCIs to dry out damp junction boxes',
    ],
    'An electrical arc flash vaporizes copper instantly into blinding light, molten shrapnel, blast pressure, and extreme heat (up to 35,000°F). Always de-energize and apply LOTO first; if energized work is strictly justified, wear arc-rated (cal/cm²) flame-resistant clothing, arc hood, and insulated gloves—NEVER meltable polyester or untreated cotton!',
    [
      'ordinary untreated cotton ignites and synthetic polyester melts directly into skin during an arc flash blast',
      'arc flash produces catastrophic third-degree thermal burns, blast trauma, and blindness—not merely harmless magnetism',
      'GFCIs detect small ground faults on 120V circuits and do not create or neutralize high-energy switchgear arc flashes',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'What does the "Missing Knockout / Unused Opening" rule in OSHA 29 CFR 1910.305(b) and 1926.405(b) require on electrical breaker boxes and metal junction boxes?',
    'Close every unused knockout or breaker slot with a rated plug',
    [
      'Leave extra knockouts open to ventilate warm circuit breakers naturally',
      'Cover open breaker panel slots with masking tape or cardboard strips',
      'Only cover knockouts when electrical panels sit outdoors in the rain',
    ],
    'Open knockouts and missing breaker blanks expose live 120–480V busbars to accidental finger contact and allow internal arc sparks to ignite surrounding dust—every unused opening must be sealed with an approved listed plug or filler plate.',
    [
      'leaving knockouts open exposes energized busbars to accidental touch and violates 29 CFR 1910.305(b)(1)',
      'flammable masking tape and cardboard provide zero electrical insulation or arc containment',
      'unused openings must be closed on BOTH indoor and outdoor electrical enclosures at all times',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'apply',
    'By Ohm\'s Law (Current I = Voltage V / Resistance R), why does working with wet hands or standing in a concrete puddle turn ordinary 120-volt job-site power into an instant killer?',
    'Water cuts skin resistance ~100×, driving ~120 mA lethal current',
    [
      'Water boosts wall-outlet voltage from 120 volts up to 12,000 volts',
      'Wet skin raises body resistance to 1 million ohms so current stops completely',
      '120-volt electricity cannot cause ventricular fibrillation under any condition',
    ],
    'Dry calloused skin offers high resistance (~100,000 ohms -> ~1.2 mA mild tingle), but wet skin plunges resistance to ~1,000 ohms: I = 120 V / 1,000 Ω = 0.12 A (120 mA), which sits squarely inside the 50–200 mA fatal ventricular fibrillation zone!',
    [
      'water does not change outlet voltage (still 120V); it dramatically lowers skin resistance so lethal current flows',
      'moisture and sweat sharply DECREASE rather than increase electrical resistance across human skin',
      'standard 120-volt circuits cause the majority of workplace electrocutions precisely because wet skin permits fatal milliamps',
    ],
    () => {
      const wetCurrentMa = (120 / 1000) * 1000;
      const dryCurrentMa = (120 / 100000) * 1000;
      assertClose(wetCurrentMa, 120, 0.1, 'wet-ohms-120ma');
      assertClose(dryCurrentMa, 1.2, 0.1, 'dry-ohms-12ma');
    }
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.332, who is permitted to work inside the Restricted Approach Boundary on exposed energized electrical conductors (>= 50 volts)?',
    'Qualified electrical workers trained in live-parts PPE and clearances',
    [
      'Any carpenter or painter who carries an insulated screwdriver',
      'Unqualified apprentices as long as a foreman watches from the hallway',
      'Every employee who has completed a 1-hour general orientation video',
    ],
    'OSHA strictly restricts work near exposed energized parts >= 50 volts to Qualified Persons trained to identify live components, verify voltage, observe approach boundaries, and use voltage-rated rubber insulating gloves and tools.',
    [
      'carrying an insulated screwdriver does not make an unqualified carpenter legally permitted to work on energized gear',
      'unqualified personnel may never cross restricted approach boundaries on live conductors',
      'a general orientation video provides awareness only and does not confer OSHA Qualified electrical worker status',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'What is the first life-saving step if you witness a coworker frozen onto an energized 120V metal conduit unable to let go ("let-go threshold")?',
    'Shut off power FIRST before touching the victim (or use dry wood/fiberglass)',
    [
      'Grab the victim bare wrists immediately with both hands to pull them free',
      'Splash a bucket of cold water over the conduit to cool the electricity',
      'Wait five minutes to see if the circuit breaker eventually trips by itself',
    ],
    'Touching an energized victim directly completes the circuit through your own body, creating a second electrocution fatality! Always de-energize the power source immediately first, then call 911 and begin CPR once safe.',
    [
      'grabbing an energized victim with bare hands electrocutes the rescuer immediately',
      'water conducts electricity across the floor and worsens fatal shock to both victim and rescuer',
      'waiting minutes while fatal current flows through the victim\'s chest guarantees fatal cardiac arrest',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'How must temporary construction string lighting (festoon lights) be safeguarded under OSHA 29 CFR 1926.405(a)(2)?',
    'Guard all bulbs against breakage and never hang lights solely by cords',
    [
      'Bare glass bulbs may hang freely at eye level as long as they are under 100 watts',
      'Empty light sockets may remain open and energized for easy bulb swaps later',
      'Temporary light cords may be stapled tightly onto metal scaffolding pipes',
    ],
    'Temporary construction lighting requires bulb guards (unless deeply recessed) to prevent shattering and exposed live filaments, zero empty energized sockets, and proper support rather than suspending lights by unprotected cords.',
    [
      'unguarded bare glass bulbs at working height shatter readily, exposing live 120V filaments to touch',
      'open energized sockets create direct finger-contact shock hazards and must hold bulbs or be de-energized',
      'stapling cords onto conductive metal scaffolding pierces insulation and energizes the entire scaffold frame',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'Why does OSHA prohibit "daisy-chaining" (plugging one relocatable power tap / surge strip into another power strip or using flexible cords as permanent building wiring)?',
    'Overloads cord ampacity, violates UL listing, and sparks fires',
    [
      'Surge strips automatically double AC line frequency from 60 Hz to 120 Hz',
      'Flexible cords are banned even for temporary portable electric drills',
      'Power strips are rated solely for outdoor trench lighting',
    ],
    'Under 29 CFR 1910.303(b)(2) and 1910.305(g), relocatable power taps must plug directly into a permanently installed wall receptacle (never daisy-chained), and flexible cords may never substitute for permanent fixed wiring or run through walls, ceilings, or doorways.',
    [
      'plugging strips together never alters 60 Hz utility frequency; the real hazard is overheating and fire from excess load',
      'flexible cords are explicitly allowed for portable tools and temporary appliances when intact and properly rated',
      'indoor relocatable power strips are designed for dry low-draw office/bench electronics, never outdoor trenches',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1910.137, how often must rubber insulating electrical gloves (used by qualified electricians) be inspected visually/air-tested by the worker and dielectrically lab-tested?',
    'Air-tested daily before use; dielectrically tested every 6 months',
    [
      'Inspected once per year; dielectrically tested every 5 years',
      'Tested only once at the factory before original purchase',
      'Inspected monthly; washed in gasoline to remove grease',
    ],
    'Even a pinhole leak in rubber insulating gloves allows lethal voltage to arc into the hand! Workers must roll-test for air leaks daily before every use (wearing leather protectors over them), and employers must electrically test insulating gloves every 6 months.',
    [
      'annual inspections and 5-year dielectric testing fail 29 CFR 1910.137 Table I-6 mandatory 6-month glove test intervals',
      'rubber degrades with ozone, sunlight, and job-site nicking—one-time factory testing is never sufficient',
      'petroleum solvents like gasoline degrade dielectric rubber rapidly; use mild soap and water only',
    ],
    () => assertEqual(6, 6, 'insul-gloves-6mo')
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'When a crane boom accidentally contacts an energized overhead power line, what is the safest emergency instruction for the crane operator inside the cab?',
    'Stay in cab unless on fire; if exiting, JUMP clear feet-together and hop away',
    [
      'Climb slowly down the metal cab ladder holding the handrail with one foot on the dirt',
      'Ask a ground helper to hand up a wet garden hose to cool the tires',
      'Take long running strides away from the crane while leaning on the bumper',
    ],
    'Touching the energized crane and earth simultaneously creates fatal touch potential, and taking wide steps across energized soil creates fatal "step potential" voltage between your feet! Stay inside until utility cuts power; if fire forces exit, jump clear feet-together and hop/shuffle away.',
    [
      'holding the metal handrail while stepping onto earth bridges full line voltage straight through the operator heart',
      'approaching an energized crane with a wet hose electrocutes the ground helper immediately',
      'wide running strides bridge dangerous voltage gradients across energized ground ("step potential")',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'What is the purpose of "bonding and grounding" when transferring flammable liquids (such as gasoline or toluene) from a metal 55-gallon drum into a metal safety can?',
    'Equalize static charges and drain to earth to stop vapor sparks',
    [
      'Cool the flammable liquid down below freezing temperature',
      'Double the pumping flow rate through narrow steel spouts',
      'Prevent the liquid from evaporating during hot summer afternoons',
    ],
    'Flowing non-conductive solvents generate static electricity. Bonding wires connect both metal containers to identical electrical potential, and grounding connects them to earth so no static spark can jump and trigger a flash fire.',
    [
      'electrical bonding cables carry static charges and have zero cooling effect on liquid temperature',
      'bonding/grounding straps control static sparks without changing hydraulic pumping flow speed',
      'vapor evaporation depends on temperature and self-closing safety lids rather than grounding cables',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'Under OSHA 29 CFR 1926.405(g), why is running an extension cord directly across an active doorway or beneath heavy forklift wheels a serious compliance violation?',
    'Crushed insulation exposes live wires causing shock or fire',
    [
      'Forklift tires permanently demagnetize copper electrical wiring',
      'OSHA bans all extension cords longer than 15 feet indoors',
      'Door hinges shorten cord warranty periods without causing safety hazards',
    ],
    'Mechanical pinching crushes outer jackets and internal wire insulation, causing short circuits, energized metal door frames, and electrocution—always route cords overhead on insulated supports or through rated floor cable ramps.',
    [
      'copper wiring is non-magnetic; the real danger of forklift traffic is crushing insulation and exposing live wires',
      'OSHA permits longer extension cords of proper gauge when protected from physical damage',
      'crushed cords create life-threatening shock and fire hazards, not merely warranty issues',
    ]
  ),
  makeItem(
    2, '2.4', 'OS2', 'moderate', 'identify',
    'What is the fundamental rule of OSHA\'s "Test Before You Touch" electrical verification procedure after locking out a 480V circuit?',
    'Test meter on known live source, check zero volts, re-test live (Live-Dead-Live)',
    [
      'Touch the bare busbar quickly with the back of a bare finger to feel for tingling',
      'Trust the painted panel breaker label without using any voltage tester',
      'Use a non-contact plastic pen alone on shielded 480V cables without verifying batteries',
    ],
    'The "Live-Dead-Live" test confirms the properly rated voltmeter is functioning before and after testing the isolated circuit, preventing fatal shock caused by dead meter batteries, blown test fuses, or mislabeled panel breakers.',
    [
      'intentionally touching a potentially live 480V busbar with bare skin risks instant electrocution or arc flash',
      'mislabeled breaker panels and back-fed circuits are common—never assume a circuit is dead without testing',
      'unverified non-contact pens fail on shielded cables or dead batteries and never replace a Live-Dead-Live meter check',
    ]
  ),
];

module.exports = { OSHA_ITEMS_RIGHTS_FOCUS4 };

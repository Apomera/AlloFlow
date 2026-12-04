'use strict';

// Study layers for shrm-cp-foundation-pilot:
// 4 quickReference, 30 glossary, 6 misconceptionRemediationPlaybooks,
// 4 unique unscored SHRM-CP Situational Judgment & HR Policy workshops, 20 source-reviewed flashcards,
// 4 memoryAids, 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, and 3 timed 75-item practiceForms.

const { SHRM_CP_UNITS, TOPIC_SPECS, unitReferences } = require('./shrm_cp_blueprint.cjs');

function buildShrmCpStudyLayers(chapters, items) {
  const quickReference = [
    {
      id: 'shrm-qr-01',
      domainId: SHRM_CP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Domain 1: SHRM BASK Behavioral & Situational Judgment Sheet',
      summary: 'Consultative HR discovery, change leadership, ethical boundaries, conflict modes, and P&L acumen.',
      entries: [
        'SJI Golden Rule: Diagnose root cause with data first -> consult stakeholders -> align with business KPIs -> uphold ethics.',
        'Change frameworks: Lewin (Unfreeze-Change-Refreeze) and Kotter 8-Step (Urgency -> Guiding Coalition -> Quick Wins -> Anchor).',
        'Ethics & Privacy: Promise need-to-know discretion (never 100% secrecy) on harassment; strictly prevent retaliation even on unsubstantiated good-faith reports.',
        'Conflict styles: Collaborating (strategic win-win), Competing (urgent safety/legal), Compromising (time-bound split), Accommodating (minor relationship preserve).',
      ],
    },
    {
      id: 'shrm-qr-02',
      domainId: SHRM_CP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Domain 2: People Analytics, L&D Kirkpatrick & Total Rewards Sheet',
      summary: 'Exact formulas for recruiting funnels, turnover, Kirkpatrick 1-4 + ROI, compa-ratio, and range penetration.',
      entries: [
        'Recruiting: Cost-per-Hire = (Internal + External) / Hires; Applicants Needed = Hires / Product of Stage Yields.',
        'Retention: Turnover = (Separations / Avg HC) x 100%; isolate regrettable voluntary exits; use Stay Interviews proactively.',
        'L&D: ADDIE + Kirkpatrick (L1 Reaction, L2 Learning, L3 Behavior transfer, L4 Results); ROI = ((Net Benefit - Cost) / Cost) x 100%.',
        'Rewards: Compa-Ratio = Pay / Midpoint; Range Penetration = (Pay - Min) / (Max - Min); Red-circled -> lump-sum merit.',
      ],
    },
    {
      id: 'shrm-qr-03',
      domainId: SHRM_CP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Domain 3: Organization Design, Employee Relations & HR Tech Sheet',
      summary: 'Ulrich 3-pillar HR model, RACI, M&A due diligence, FTE/absenteeism, progressive discipline, and AI ATS compliance.',
      entries: [
        'Ulrich HR Model: Shared Services (transactional Tier 0/1), Centers of Excellence (specialist design), HRBPs (embedded P&L advisors).',
        'Org Design & M&A: RACI allows strictly ONE "A" (Accountable) per task; run HR M&A due diligence BEFORE deal close.',
        'Workforce Math: FTE = Total Weekly Hours / 40; Absenteeism = Absent Days / (Avg HC x Workdays) x 100%.',
        'Relations & Tech: Mediation facilitates voluntary settlement vs. Arbitration decides; employer remains legally liable for vendor AI hiring bias.',
      ],
    },
    {
      id: 'shrm-qr-04',
      domainId: SHRM_CP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Domain 4: Workplace Global HR, EEOC 4/5ths & U.S. Employment Law Sheet',
      summary: 'Threshold ladder (15/20/50/100), FLSA regular rate, FMLA 12/1250/50, WARN 60-day, EEOC 4/5ths, and NLRA Sec 7.',
      entries: [
        'Threshold Ladder: 15+ (Title VII, ADA, GINA, PWFA) | 20+ (ADEA 40+, COBRA) | 50+ (FMLA, ACA ALE) | 100+ (WARN, EEO-1).',
        'FLSA Overtime: 1.5x regular rate (MUST include nondiscretionary bonuses) >40h; no private-sector comp time; pay unauthorized OT & discipline separately.',
        'FMLA & WARN: FMLA = 12 mo + 1,250 worked hrs + 50 emps/75 mi (12w / 26w mil); WARN = 60-day notice (50+ & >=33%, or 500+).',
        'EEOC & NLRA: 4/5ths Rule flags Protected Rate / Highest Rate < 80%; NLRA Sec 7 protects BOTH union & non-union wage discussions.',
      ],
    },
  ];

  const glossaryRaw = [
    ['SHRM BASK', 'SHRM Body of Applied Skills and Knowledge organizing behavioral competencies and technical People, Organization, and Workplace domains.', 0],
    ['Lewin Change Model', 'Three-stage organizational change framework progressing through Unfreeze, Change, and Refreeze.', 0],
    ['Interest-Based Negotiation', 'Collaborative bargaining approach uncovering underlying party needs rather than locking into rigid opening positions.', 0],
    ['Five Whys Analysis', 'Iterative root-cause diagnostic questioning method tracing surface workplace symptoms to systemic sources.', 0],
    ['Leading vs. Lagging Indicator', 'Forward-looking predictive HR metrics (pulse engagement, pipeline yield) versus backward-looking outcomes (turnover).', 0],
    ['Ethnocentrism', 'Biased assumption that headquarters cultural norms and workplace practices are superior across all global markets.', 0],
    ['SWOT Analysis', 'Strategic planning tool scanning internal Strengths and Weaknesses alongside external Opportunities and Threats.', 1],
    ['Job Analysis', 'Systematic study of duties and KSAOs producing legally defensible Job Descriptions and Job Specifications.', 1],
    ['Structured Interview', 'Standardized selection method asking all candidates identical job-related behavioral questions scored on pre-set rubrics.', 1],
    ['Yield Ratio', 'Recruiting funnel metric measuring the percentage of candidates advancing from one selection stage to the next.', 1],
    ['Cost-per-Hire', 'Talent acquisition efficiency ratio equal to total internal plus external recruiting costs divided by total hires.', 1],
    ['Stay Interview', 'Proactive structured conversation with current strong performers to uncover engagement drivers and prevent turnover.', 1],
    ['Kirkpatrick Four Levels', 'Training evaluation framework measuring Reaction (L1), Learning (L2), Job Behavior (L3), and Business Results (L4).', 1],
    ['Compa-Ratio', 'Compensation alignment ratio equal to an employee\'s base salary divided by the pay-grade midpoint (1.00 = midpoint).', 1],
    ['Range Penetration', 'Position of salary within a pay band equal to (Salary - Min) divided by (Max - Min).', 1],
    ['Red-Circle Rate', 'Employee base salary sitting above the pay-grade maximum, typically managed via lump-sum merit payouts.', 1],
    ['Ulrich HR Model', 'Three-pillar HR operating structure pairing Shared Services, Centers of Excellence (CoEs), and embedded HRBPs.', 2],
    ['RACI Matrix', 'Role-clarity chart mapping Responsible, Accountable (strictly one per task), Consulted, and Informed stakeholders.', 2],
    ['Markov Analysis', 'Quantitative internal-supply forecasting matrix tracking historical promotion, transfer, and exit transition probabilities.', 2],
    ['Full-Time Equivalent (FTE)', 'Standardized headcount measure equal to total weekly scheduled employee hours divided by a full-time 40-hour week.', 2],
    ['Progressive Discipline', 'Escalating corrective-action process (coaching, written, final warning, termination) preserving immediate-term exceptions for gross misconduct.', 2],
    ['Mediation vs. Arbitration', 'ADR distinction between a neutral facilitator guiding voluntary settlement (mediation) and a neutral decision-maker (arbitration).', 2],
    ['Balance-Sheet Approach', 'Expatriate pay methodology using housing, COLA, and tax equalization to preserve home-country purchasing power.', 3],
    ['Adverse Impact (4/5ths Rule)', 'EEOC threshold indicating disparate impact when a protected group\'s selection rate falls below 80% of the highest group\'s rate.', 3],
    ['OSHA TRIR', 'Total Recordable Incident Rate equal to (OSHA Recordable Cases x 200,000) divided by Total Employee Hours Worked.', 3],
    ['FLSA Regular Rate', 'Hourly baseline including base wages plus nondiscretionary bonuses used to calculate mandatory 1.5x overtime pay.', 3],
    ['FMLA Eligibility (12/1250/50)', 'Statutory requirement of 12 months tenure, 1,250 actual hours worked, and 50+ employees within 75 miles for FMLA leave.', 3],
    ['WARN Act', 'Federal statute requiring covered 100+ FT employers to provide 60 days\' written notice before qualifying closings or mass layoffs.', 3],
    ['ADA Interactive Process', 'Collaborative employer-employee dialogue required under the ADA to identify effective reasonable accommodations without undue hardship.', 3],
    ['NLRA Section 7', 'Federal labor provision protecting concerted activity—including wage discussions—by BOTH union and non-union private-sector employees.', 3],
  ];

  const glossary = glossaryRaw.map(([term, definition, uIdx], idx) => ({
    id: `shrm-gloss-${String(idx + 1).padStart(2, '0')}`,
    term,
    definition,
    domainId: SHRM_CP_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
  }));

  const misconceptionRemediationPlaybooks = [
    {
      id: 'shrm-play-01',
      domainId: SHRM_CP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'Mastering SHRM-CP Situational Judgment: Diagnose Before Prescribing',
      misconception: 'Jumping directly to punitive policy memos or off-the-shelf training workshops before investigating root causes with line managers.',
      diagnosticSignal: 'Missed Domain 1 SJI items picking unilateral compliance mandates or immediate training purchases.',
      remediationSteps: [
        'Run a 3-second SJI check: did HR gather facts, listen to stakeholders, and verify root cause first?',
        'Distinguish skill gaps (fixable by training) from unclear goals, broken software, or leadership misalignment.',
        'Favor collaborative win-win consultation paired with measurable business KPIs over rigid policing.',
      ],
    },
    {
      id: 'shrm-play-02',
      domainId: SHRM_CP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Keeping Compa-Ratio, Range Penetration & Training ROI Exact',
      misconception: 'Dividing by Grade Max instead of Midpoint for compa-ratio, or omitting "- Cost" in Training ROI calculations.',
      diagnosticSignal: 'Calculation misses on Topics 2.4 and 2.5 involving compensation bands and L&D financial return.',
      remediationSteps: [
        'Compa-Ratio = Salary / Midpoint (values > 1.00 sit above midpoint); Range Penetration = (Salary - Min) / (Max - Min).',
        'Distinguish Benefit-Cost Ratio (Benefit / Cost) from Training ROI (((Benefit - Cost) / Cost) x 100%).',
        'Anchor Kirkpatrick levels strictly: L1 Satisfaction, L2 Test/Learning, L3 On-the-job Behavior, L4 Business Results.',
      ],
    },
    {
      id: 'shrm-play-03',
      domainId: SHRM_CP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Separating Employment-at-Will Myths from Defensible Investigations',
      misconception: 'Assuming at-will status removes documentation needs, or promising 100% absolute secrecy during harassment complaints.',
      diagnosticSignal: 'Errors on Topics 1.2 and 3.4 involving harassment reporting, retaliation, and progressive discipline.',
      remediationSteps: [
        'Never promise total secrecy on harassment or safety claims; promise strict need-to-know discretion and investigate promptly.',
        'Monitor good-faith complainants against subtle retaliation even if the initial claim proves inconclusive.',
        'Keep progressive discipline consistent while preserving explicit gross-misconduct exceptions for theft or violence.',
      ],
    },
    {
      id: 'shrm-play-04',
      domainId: SHRM_CP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Eliminating FLSA Overtime, Nondiscretionary Bonus & Exempt Traps',
      misconception: 'Excluding promised production bonuses from regular rate, offering private-sector comp time, or classifying exempt by job title alone.',
      diagnosticSignal: 'Missed Topic 4.4 wage-and-hour calculation and classification items.',
      remediationSteps: [
        'Check BOTH FLSA tests for exempt status: Salary Basis/Level AND actual primary Job Duties—never job title alone.',
        'Add nondiscretionary bonuses into total straight-time earnings, divide by total hours for regular rate, then add 0.5 x regular rate x OT hours.',
        'Always pay unauthorized nonexempt overtime worked and address the schedule violation via separate coaching/discipline.',
      ],
    },
    {
      id: 'shrm-play-05',
      domainId: SHRM_CP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Applying the Federal Employer-Size Threshold Ladder & NLRA Sec 7',
      misconception: 'Confusing 15/20/50/100 statutory thresholds or assuming NLRA wage-discussion rights apply only to unionized workers.',
      diagnosticSignal: 'Errors on Topics 4.4 and 4.5 involving ADEA, FMLA, WARN, ADA, and non-union pay-secrecy policies.',
      remediationSteps: [
        'Drill the exact ladder: 15 (Title VII, ADA, PWFA, GINA) -> 20 (ADEA 40+, COBRA) -> 50 (FMLA 12/1250/75mi) -> 100 (WARN 60-day).',
        'Remember NLRA Section 7 protects concerted wage and working-condition discussions in NON-UNION private workplaces too.',
        'Check ADA compliance: zero pre-offer medical questions; launch the Interactive Process promptly upon accommodation notice.',
      ],
    },
    {
      id: 'shrm-play-06',
      domainId: SHRM_CP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'Executing EEOC Four-Fifths Adverse-Impact Audits & AI Vendor Governance',
      misconception: 'Comparing raw headcounts instead of group selection rates, or assuming an AI recruiting vendor absorbs EEOC liability.',
      diagnosticSignal: 'Errors on Topics 3.5 and 4.2 involving disparate-impact math and automated resume screening.',
      remediationSteps: [
        'Compute each group\'s selection rate = Selected / Applied, then divide each protected group\'s rate by the highest group\'s rate.',
        'Flag any ratio strictly below 0.80 (80%) as prima facie adverse impact requiring validity proof or test redesign.',
        'Audit third-party ATS/AI algorithms regularly because the hiring employer remains legally liable under Title VII.',
      ],
    },
  ];

  // 4 Unique Unscored SHRM-CP Situational Judgment & HR Policy Workshops
  const constructedResponseWorkshops = [
    {
      id: 'shrm-ws-01',
      domainId: SHRM_CP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'SHRM-CP Situational Judgment Lab: Change Resistance & Ethical Escalation',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'A regional logistics VP announces a mandatory return-to-office shift with one week\'s notice, triggering a 22% spike in supervisor resignations; simultaneously, a senior dispatcher privately asks HR to keep "100% secret" an allegation that her manager demanded off-the-clock weekend work and made hostile age-related remarks toward a 52-year-old colleague. Draft a structured HRBP action plan resolving both dilemmas using SHRM BASK Leadership, Ethical Practice, and Consultation competencies.',
      taskParts: [
        'Diagnose the change-management breakdown in the RTO rollout using Lewin/Kotter principles and draft a consultative stakeholder reset plan.',
        'Draft HR\'s exact ethical confidentiality script responding to the dispatcher\'s "100% secret" request without breaching legal duties.',
        'Outline a prompt, impartial investigation and anti-retaliation plan addressing both the FLSA off-the-clock allegation and the ADEA age-harassment claim.',
        'Define leading and lagging metrics HR will share with the VP to connect manager coaching and ethical compliance directly to retention ROI.',
      ],
      planningFrame: [
        'Triage & Legal Duty (6 min): separate urgent legal duties (FLSA off-the-clock + ADEA harassment inquiry) from broader RTO change reset.',
        'Confidentiality Script (6 min): explain need-to-know discretion, zero retaliation, and non-negotiable duty to investigate.',
        'Consultative VP Reset (10 min): bring turnover cost data, propose supervisor listening sessions and phased Kotter coalition.',
        'Metrics & Follow-Up (8 min): set 30/60/90-day stay interviews, pulse checks, and post-inquiry retaliation audits.',
      ],
      successCriteria: [
        'Declines "100% secrecy" empathetically while committing clearly to need-to-know discretion and zero retaliation.',
        'Addresses BOTH the wage-and-hour FLSA off-the-clock risk (mandatory pay for all hours worked) and ADEA age-40+ harassment promptly.',
        'Frames the RTO reset to the VP using retention-cost business acumen rather than adversarial scolding.',
        'Integrates frontline supervisors into a guiding coalition to rebuild trust and refreeze expectations.',
      ],
      sampleOutline: [
        'Ethical Response: Thank dispatcher for speaking up; clarify HR cannot promise total secrecy when wage theft and age harassment are alleged, but will protect privacy strictly on a need-to-know basis and enforce zero retaliation.',
        'Impartial Investigation: Interview complainant, 52-year-old coworker, manager, and timecard logs promptly; remediate any unpaid FLSA hours immediately with back pay.',
        'RTO Change Reset: Present replacement-cost math of the 22% supervisor exit spike to the VP; launch manager listening sessions, clarify business rationale, and offer a 30-day transition window.',
        'Sustained Governance: Conduct 60-day stay interviews, track weekly pulse scores, and audit post-complaint schedules to verify zero retaliation.',
      ],
      commonPitfalls: [
        'Promising the dispatcher absolute secrecy and failing to investigate serious FLSA and ADEA allegations.',
        'Lecturing the VP emotionally without linking supervisor turnover directly to operational and replacement-cost P&L impact.',
        'Waiting until the next annual employee survey to address acute post-RTO attrition.',
      ],
    },
    {
      id: 'shrm-ws-02',
      domainId: SHRM_CP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'Total Rewards, Recruiting Funnel & Training ROI Business Case',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 35,
      prompt: 'A 400-employee healthcare-tech company suffers 20% annual turnover among clinical support specialists (average salary $72,000, midpoint $80,000, range $64,000-$96,000) and needs to hire 16 specialists next quarter. Recruiting conversion rates are 25% applicant-to-screen, 40% screen-to-interview, 50% interview-to-offer, and 80% offer acceptance. Meanwhile, HR proposes a $60,000 manager-coaching program projected to save $150,000 in first-year turnover costs. Build a quantitative CFO-ready People & Total Rewards brief.',
      taskParts: [
        'Calculate current Compa-Ratio and Range Penetration for the $72,000 average specialist pay and diagnose external market lag and compression risk.',
        'Work backward through the recruiting yield ratios to determine exact applicants needed to land 16 hires and compute Cost-per-Hire on $72,000 total recruiting spend.',
        'Compute Training ROI (%) and Benefit-Cost Ratio (BCR) for the $60,000 manager-coaching program and design a Kirkpatrick Level 3 & 4 measurement plan.',
        'Recommend a balanced Total Rewards retention package addressing both base-pay market alignment and non-monetary career development.',
      ],
      planningFrame: [
        'Compensation Diagnostics (8 min): Compa-Ratio = 72k/80k = 0.90; Range Penetration = (72k-64k)/(96k-64k) = 25%.',
        'Recruiting Funnel Math (10 min): Combined yield = 0.25 x 0.40 x 0.50 x 0.80 = 0.04 -> 16 / 0.04 = 400 applicants; CPH = $72,000 / 16 = $4,500.',
        'L&D Financial Case (9 min): ROI = ((150k - 60k) / 60k) x 100% = 150%; BCR = 150k / 60k = 2.50.',
        'Retention Action Plan (8 min): market adjustment toward midpoint, stay interviews, and Level 3 manager 1:1 audits.',
      ],
      successCriteria: [
        'Computes exact Compa-Ratio (0.90), Range Penetration (25%), Applicants Needed (400), Cost-per-Hire ($4,500), and Training ROI (150%).',
        'Interprets a 0.90 compa-ratio accurately as lagging market midpoint by 10%, driving voluntary turnover.',
        'Includes Kirkpatrick Level 3 (manager coaching behavior observed) and Level 4 (turnover drop) rather than stopping at Level 1 surveys.',
        'Ties all People recommendations clearly to CFO P&L cost avoidance.',
      ],
      sampleOutline: [
        'Comp Audit: Average $72,000 sits at 0.90 compa-ratio (10% below $80,000 market midpoint) and 25% range penetration—explaining competitor poaching.',
        'Hiring Plan: Need 16 / (0.25 x 0.40 x 0.50 x 0.80) = 400 qualified applicants; $72,000 budget yields $4,500 Cost-per-Hire, reducible via structured referrals.',
        'Coaching ROI: $60,000 investment yielding $150,000 turnover savings produces 150% ROI (BCR 2.5:1), tracked via 60-day Level 3 manager behavior audits and Level 4 12-month retention.',
        'Total Rewards Mix: Phase targeted market equity raises toward 0.96-1.00 compa-ratio, publish personalized Total Rewards statements, and launch structured stay interviews.',
      ],
      commonPitfalls: [
        'Confusing Benefit-Cost Ratio (2.5x) with Training ROI (150%) by forgetting to subtract program cost in the numerator.',
        'Dividing by Grade Max ($96,000) instead of Midpoint ($80,000) when computing Compa-Ratio.',
        'Adding stage yield percentages instead of multiplying them sequentially.',
      ],
    },
    {
      id: 'shrm-ws-03',
      domainId: SHRM_CP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'Post-Acquisition M&A Org Integration, RACI & HRIS Governance Plan',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 30,
      prompt: 'A 600-employee software firm is acquiring a 180-employee regional analytics startup that currently has no formal HRIS, relies on an unaudited third-party AI resume screener, and uses a flat unstructured reporting style that clashes with the parent\'s matrix structure. Design a pre-close to Day-100 HR integration plan covering due diligence, Ulrich HR model scaling, RACI governance, retention, and HRIS/AI compliance.',
      taskParts: [
        'List five priority HR due-diligence checks to complete BEFORE closing (pay/benefit liabilities, FLSA classification, I-9s, key-talent retention, culture gaps).',
        'Design a clean Matrix RACI charter for cross-company product teams ensuring strictly ONE Accountable owner per deliverable.',
        'Map how the parent\'s Ulrich 3-pillar HR model (Shared Services, CoEs, HRBPs) absorbs the 180 new employees smoothly without burying HRBPs in payroll tickets.',
        'Specify an HRIS migration and EEOC 4/5ths algorithmic bias audit protocol for the startup\'s AI resume screener before reusing it.',
      ],
      planningFrame: [
        'Pre-Close Due Diligence (8 min): audit FLSA exemptions, PTO accruals, equity vesting, I-9s, and key-engineer retention risk.',
        'Day 1-30 Stabilization (8 min): migrate payroll/benefits to Shared Services, launch clear welcome comms, and issue retention agreements.',
        'Org Clarity & RACI (7 min): define dotted-line matrix roles with single-owner Accountability.',
        'HR Tech & AI Audit (7 min): pause unaudited AI screener pending 4/5ths adverse-impact validation; migrate master data under least-privilege RBAC.',
      ],
      successCriteria: [
        'Engages HR in pre-close due diligence BEFORE final purchase agreement rather than post-close cleanup.',
        'Enforces the single-Accountable ("A") RACI rule cleanly to resolve matrix ambiguity.',
        'Routes transactional onboarding/payroll to Shared Services while dedicating HRBPs to cultural integration and leadership coaching.',
        'Explicitly recognizes employer Title VII liability for third-party AI screening tools and pauses use until audited.',
      ],
      sampleOutline: [
        'Pre-Close Audit: Review startup FLSA exempt classifications, accrued PTO liabilities, benefit-plan parity, pending EEO claims, and top-20 engineer retention incentives.',
        'Ulrich Integration: HR Shared Services handles HRIS master-data import and benefits enrollment; Total Rewards CoE harmonizes job grades; embedded HRBPs run culture listening sessions.',
        'Matrix Governance: Publish RACI charters assigning one single Accountable product owner per joint roadmap stream to eliminate dual-boss friction.',
        'AI & Privacy Gate: Suspend unaudited vendor AI resume ranking until EEOC 4/5ths adverse-impact validation passes; enforce MFA and role-based access in the unified HRIS.',
      ],
      commonPitfalls: [
        'Continuing to run an unaudited third-party AI hiring screener under the false assumption the vendor holds all legal liability.',
        'Leaving HR out until Day 1 after closing, triggering immediate surprise departures of core startup engineers.',
        'Assigning multiple executives as "Accountable" on joint integration deliverables.',
      ],
    },
    {
      id: 'shrm-ws-04',
      domainId: SHRM_CP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: 'U.S. Employment-Law Audit: FLSA, FMLA, ADA, EEOC 4/5ths & WARN Compliance',
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 35,
      prompt: 'A 240-employee manufacturing plant asks HR to audit four urgent compliance situations: (1) nonexempt technicians worked 48 hours @ $22/hr plus a promised $120 weekly output bonus; (2) an employee with 16 months tenure and 1,380 hours worked requests intermittent leave for physical therapy; (3) a new written aptitude test passed 48 of 80 male applicants (60%) and 18 of 40 female applicants (45%); and (4) leadership plans to lay off 85 full-time employees at the plant in 30 days. Perform a complete statutory compliance audit with exact math and corrective actions.',
      taskParts: [
        'Calculate exact FLSA regular rate of pay and gross weekly overtime compensation including the nondiscretionary $120 production bonus.',
        'Evaluate FMLA eligibility across all three statutory criteria (12 mo, 1,250 hrs, 50+ emps/75 mi) and also evaluate ADA interactive-process intersection.',
        'Compute the EEOC Four-Fifths adverse-impact ratio comparing 45% vs. 60% selection rates and state the required legal remediation steps.',
        'Evaluate WARN Act coverage (240 >= 100 FT emps; 85 >= 50 AND 85/240 = 35.4% >= 33%) and explain why a 30-day layoff timeline violates federal law.',
      ],
      planningFrame: [
        'FLSA Overtime Math (9 min): Straight = 48x$22 + $120 = $1,176; Reg Rate = $1,176/48 = $24.50; Half-time OT = 8 x $12.25 = $98 -> Total = $1,274.',
        'FMLA & ADA Review (8 min): 16 mo >= 12, 1,380 >= 1,250, 240 >= 50 -> eligible for intermittent FMLA + ADA interactive dialogue.',
        'EEOC 4/5ths Math (9 min): 45% / 60% = 75.0% < 80% -> adverse impact! Pause/validate job-relatedness or switch to less discriminatory rubric.',
        'WARN Act Gate (9 min): 85 / 240 = 35.4% >= 33% AND >= 50 -> triggers mandatory 60-day written notice (extend layoff date or provide pay-in-lieu).',
      ],
      successCriteria: [
        'Computes exact FLSA total pay of $1,274.00 by folding the nondiscretionary bonus into the $24.50 regular rate before half-time overtime.',
        'Confirms FMLA intermittent-leave eligibility AND flags concurrent ADA interactive-process consideration.',
        'Computes exact 75.0% adverse-impact ratio (< 80%) and cites job-relatedness/business-necessity validation or alternative selection tools.',
        'Flags the 30-day layoff as a WARN Act violation requiring 60 calendar days\' advance written notice to employees and state/local officials.',
      ],
      sampleOutline: [
        'FLSA Audit: $120 output bonus is nondiscretionary -> ($1,056 + $120) / 48 = $24.50 regular rate -> 8 OT hrs x $12.25 half-time = $98 -> Total pay = $1,274.00 (no comp time allowed).',
        'FMLA/ADA Audit: Employee meets 12-month, 1,250-hour, and 50-employee/75-mile rules; approve intermittent FMLA with maintained health coverage and open ADA interactive review if needed.',
        'EEOC 4/5ths Audit: 45% / 60% = 75.0% (< 80% threshold) signals adverse impact; halt unvalidated use, conduct job-analysis validation, or adopt validated work-sample assessments.',
        'WARN Audit: 240 FT emps (>=100) laying off 85 (35.4% >= 33% and >=50) triggers WARN; delay separation to 60 full days after written notice (or provide full 60-day back-pay/benefits).',
      ],
      commonPitfalls: [
        'Computing FLSA overtime on base $22/hr alone and forgetting to fold the nondiscretionary $120 bonus into the regular rate.',
        'Treating a 15-percentage-point difference (60% - 45%) as passing instead of dividing 45% / 60% = 75% (< 80%).',
        'Proceeding with a 30-day mass layoff without 60-day WARN notice, exposing the company to 60 days of back pay and civil penalties.',
      ],
    },
  ];

  // 20 Source-Reviewed Flashcards (5 per domain, backs >= 80 chars)
  const flashcardRaw = [
    [0, 'What is HR\'s highest-leverage first step on a SHRM-CP Situational Judgment item when a manager complains about low morale?', 'Diagnose the root cause objectively using data, Five Whys, and stakeholder listening sessions before prescribing training or issuing unilateral policy memos.'],
    [0, 'How should HR respond ethically when an employee asks to keep a workplace harassment report "100% secret"?', 'Explain empathetically that employers have a legal duty to investigate harassment, so HR cannot promise total secrecy but will protect privacy strictly on a need-to-know basis with zero retaliation.'],
    [0, 'Contrast Collaborating, Compromising, and Competing in the Thomas-Kilmann Conflict Model.', 'Collaborating builds integrative win-win solutions for high-stakes issues, Compromising splits differences under time pressure, and Competing acts decisively during urgent safety or legal crises.'],
    [0, 'How does an Income Statement (P&L) differ from a Balance Sheet for HR business acumen?', 'The Income Statement tracks revenues minus operating and labor expenses over a period to show net profit, whereas the Balance Sheet captures assets, liabilities, and equity at one point in time.'],
    [0, 'What is ethnocentrism in global HR, and how does cultural intelligence counter it?', 'Ethnocentrism assumes headquarters norms are universally superior; cultural intelligence adapts communication, feedback, and recognition respectfully across high- and low-context cultures.'],
    [1, 'In SWOT environmental scanning, how do you distinguish internal factors from external factors?', 'Strengths and Weaknesses are always internal organizational capabilities or deficits, whereas Opportunities and Threats are always external market, labor, or regulatory forces.'],
    [1, 'State the exact formulas for Cost-per-Hire, Turnover Rate, and Recruiting Funnel Applicants Needed.', 'Cost-per-Hire = (Internal + External Costs) / Hires; Turnover = (Separations / Avg Headcount) x 100%; Applicants Needed = Target Hires / Product of Stage Yield Rates.'],
    [1, 'Distinguish Reliability from Validity in employee selection testing.', 'Reliability means a selection tool produces consistent repeatable scores across administrations, whereas Validity proves the score accurately predicts actual job performance.'],
    [1, 'Name Kirkpatrick\'s four training evaluation levels plus Jack Phillips\' Level 5 Training ROI formula.', 'Level 1 Reaction (satisfaction), Level 2 Learning (knowledge test), Level 3 Behavior (on-the-job transfer), Level 4 Results (KPI impact), and Level 5 ROI = ((Net Benefit - Cost) / Cost) x 100%.'],
    [1, 'Contrast Compa-Ratio, Range Penetration, and how HR manages Red-Circled pay rates.', 'Compa-Ratio = Salary / Midpoint; Range Penetration = (Salary - Min) / (Max - Min); Red-circled employees above grade max typically receive lump-sum merit bonuses rather than base raises.'],
    [2, 'Describe the three pillars of Dave Ulrich\'s HR operating model.', 'HR Shared Services delivers efficient transactional payroll/benefits support, Centers of Excellence design specialist programs (Comp, L&D, TA), and HRBPs advise business-unit leaders strategically.'],
    [2, 'What is the golden governance rule of a RACI matrix inside a Matrix organization?', 'Every deliverable must have strictly ONE Accountable (A) owner holding final sign-off authority so dual-reporting matrix relationships never diffuse responsibility.'],
    [2, 'State the exact formulas for FTE conversion and Employee Absenteeism Rate.', 'FTE = Total Weekly Scheduled Hours / 40 hours; Absenteeism Rate = (Unscheduled Absent Days / (Average Headcount x Scheduled Workdays)) x 100%.'],
    [2, 'Contrast Mediation and Arbitration in Alternative Dispute Resolution (ADR), and explain Employment-at-Will limits.', 'Mediation uses a neutral facilitator to help parties reach voluntary agreement, while Arbitration issues a formal decision; at-will discharge never overrides EEO, FMLA, NLRA, or public-policy protections.'],
    [2, 'Who is legally liable under EEOC rules if a third-party vendor\'s AI resume screener causes unlawful adverse impact?', 'The hiring employer remains legally accountable under Title VII and ADA and must proactively audit third-party AI selection tools for 4/5ths adverse impact and accessibility.'],
    [3, 'Contrast the Balance-Sheet expatriate pay approach with Repatriation planning best practices.', 'The Balance-Sheet Approach uses housing, COLA, and tax equalization to preserve home purchasing power; Repatriation planning begins 6-12 months early to prevent post-assignment attrition.'],
    [3, 'Explain the EEOC Four-Fifths (80%) Rule for adverse impact and the legal defense if triggered.', 'If a protected group\'s selection rate is below 80% of the highest-selected group\'s rate, prima facie adverse impact exists, requiring proof of job-relatedness and business necessity or a less biased alternative.'],
    [3, 'State the FLSA overtime rule for nondiscretionary bonuses, unauthorized overtime, and private-sector comp time.', 'Fold nondiscretionary bonuses into total earnings divided by hours for the regular rate before adding 0.5x OT premium; always pay unauthorized OT worked; private employers cannot substitute comp time.'],
    [3, 'State the exact FMLA eligibility thresholds (12/1250/50) and the WARN Act notice triggers.', 'FMLA requires 12 months tenure, 1,250 actual worked hours, and 50+ employees within 75 miles (12 wks / 26 wks military); WARN requires 100+ FT employers to give 60 days\' notice for 50+ (>=33%) or 500+ layoffs.'],
    [3, 'Recite the U.S. federal employer-size threshold ladder and NLRA Section 7\'s non-union rule.', '15+ (Title VII, ADA, GINA, PWFA), 20+ (ADEA age 40+, COBRA), 50+ (FMLA, ACA ALE), 100+ (WARN, EEO-1); NLRA Section 7 protects concerted wage discussions by BOTH union and non-union workers.'],
  ];

  const flashcards = flashcardRaw.map(([uIdx, front, back], idx) => ({
    id: `shrm-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: SHRM_CP_UNITS[uIdx].id,
    chapterId: chapters[uIdx].id,
    sectionId: chapters[uIdx].sections[idx % 5].id,
    front,
    back,
    reviewStatus: 'source-reviewed-editorial-pass',
    references: unitReferences(uIdx + 1),
  }));

  const memoryAids = [
    {
      id: 'shrm-mem-01',
      domainId: SHRM_CP_UNITS[0].id,
      chapterId: chapters[0].id,
      title: 'D-E-C-R Behavioral SJI Filter',
      mnemonic: 'Diagnose root cause -> Ethics/zero retaliation -> Consult/Collaborate -> ROI proof',
      explanation: 'Screen every SHRM-CP Situational Judgment choice through D-E-C-R to eliminate knee-jerk memos, broken confidentiality promises, and unverified training fixes.',
    },
    {
      id: 'shrm-mem-02',
      domainId: SHRM_CP_UNITS[1].id,
      chapterId: chapters[1].id,
      title: 'R-L-B-R Kirkpatrick & Compa-Midpoint Anchor',
      mnemonic: 'Kirkpatrick: Reaction -> Learning -> Behavior -> Results | Compa divides by Midpoint',
      explanation: 'Link Level 3 to workplace Behavior transfer, Level 4 to business Results, and remember Compa-Ratio divides by Midpoint while Range Penetration divides by (Max - Min).',
    },
    {
      id: 'shrm-mem-03',
      domainId: SHRM_CP_UNITS[2].id,
      chapterId: chapters[2].id,
      title: 'S-C-B Ulrich HR Model & One-A RACI Rule',
      mnemonic: 'Shared Services (Transactions) + CoEs (Specialists) + HRBPs (Business Strategy) | Strictly ONE "A"',
      explanation: 'Keep transactional volume in Shared Services, specialist design in CoEs, strategic advising with HRBPs, and one single Accountable owner per RACI row.',
    },
    {
      id: 'shrm-mem-04',
      domainId: SHRM_CP_UNITS[3].id,
      chapterId: chapters[3].id,
      title: '15-20-50-100 U.S. Employment-Law Threshold Ladder',
      mnemonic: '15 (Title VII/ADA/PWFA) -> 20 (ADEA 40+/COBRA) -> 50 (FMLA 12/1250/75mi) -> 100 (WARN 60d)',
      explanation: 'Anchor federal coverage counts rapidly and remember FLSA, Equal Pay Act, and NLRA Section 7 wage-discussion rights apply across covered private employers regardless of union status.',
    },
  ];

  // 20 Topic Diagnostic Routes
  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const unit = SHRM_CP_UNITS[t.unit - 1];
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const topicItems = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `shrm-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      domainId: unit.id,
      chapterId: ch.id,
      sectionId: sec.id,
      title: `Topic ${t.id}: ${t.label}`,
      recommendedAction: `Study ${sec.heading}, pass its inline knowledge check, then complete ${topicItems.length} aligned SHRM-CP knowledge & SJI items.`,
      itemIds: topicItems.map((it) => it.id),
    };
  });

  // 10 Study Session Plans (30 items each)
  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const start = idx * 30;
    const slice = items.slice(start, start + 30);
    const primaryDomainId = slice[0].domainId;
    const ch = chapters.find((c) => c.domainId === primaryDomainId) || chapters[0];
    return {
      id: `shrm-session-${String(idx + 1).padStart(2, '0')}`,
      title: `SHRM-CP Study Session ${idx + 1}: ${ch.shortTitle} (${idx % 2 === 0 ? 'Core BASK Concepts' : 'SJI & Compliance Drill'})`,
      domainId: primaryDomainId,
      chapterId: ch.id,
      estimatedMinutes: 40,
      itemIds: slice.map((it) => it.id),
      goal: `Complete 30 ${ch.shortTitle} items with full SJI rationale and statutory threshold review.`,
    };
  });

  // 4 Spaced Review Plans
  const spacedReviewPlans = SHRM_CP_UNITS.map((u, idx) => ({
    id: `shrm-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chapters[idx].id,
    title: `${u.shortLabel} 1-3-7-14 Spaced Retention Cycle`,
    intervalsDays: [1, 3, 7, 14],
    flashcardIds: flashcards.filter((f) => f.domainId === u.id).map((f) => f.id),
    checkIds: chapters[idx].knowledgeChecks.map((k) => k.id),
  }));

  // 4 Unit Review Routes
  const unitReviewRoutes = SHRM_CP_UNITS.map((u, idx) => {
    const domainItems = items.filter((it) => it.domainId === u.id);
    return {
      id: `shrm-unit-route-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chapters[idx].id,
      title: `Domain ${u.unitNumber} Complete Review: ${u.shortLabel}`,
      sectionIds: chapters[idx].sections.map((s) => s.id),
      workshopId: constructedResponseWorkshops[idx].id,
      itemCount: domainItems.length,
      sampleItemIds: domainItems.slice(0, 15).map((it) => it.id),
    };
  });

  // 3 Review Ladders
  const reviewLadders = [
    {
      id: 'shrm-ladder-01',
      title: 'Tier 1: Core SHRM BASK Principles & Federal Law Thresholds',
      level: 'foundational',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 60).map((it) => it.id),
      targetAccuracyPct: 80,
    },
    {
      id: 'shrm-ladder-02',
      title: 'Tier 2: HR Analytics, Total Rewards & Applied Compliance',
      level: 'intermediate',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 80).map((it) => it.id),
      targetAccuracyPct: 78,
    },
    {
      id: 'shrm-ladder-03',
      title: 'Tier 3: Complex Situational Judgment & Multi-Statute Mastery',
      level: 'advanced',
      itemIds: items.filter((it) => it.difficulty === 'hard').slice(0, 60).map((it) => it.id),
      targetAccuracyPct: 75,
    },
  ];

  // 3 Timed Practice Forms (75 balanced items each)
  const byDomain = SHRM_CP_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (let d = 0; d < 4; d += 1) {
      const take = d < 3 ? 19 : 18;
      const offset = fIdx * take;
      formItems.push(...byDomain[d].slice(offset, offset + take));
    }
    return {
      id: `shrm-form-${String(fIdx + 1).padStart(2, '0')}`,
      title: `SHRM-CP Foundations Timed Practice Form ${String.fromCharCode(65 + fIdx)} (75 Items)`,
      timeLimitMinutes: 110,
      itemCount: formItems.length,
      itemIds: formItems.map((it) => it.id),
      disclaimer: 'Unofficial practice simulation; scores are not official SHRM-CP scaled scores (120-200) or certification decisions.',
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

module.exports = { buildShrmCpStudyLayers };

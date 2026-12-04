'use strict';

// 4 Official SHRM BASK Chapters x 5 Sections = 20 Sections,
// 20 concise inline Knowledge Checks (balanced [5,5,5,5], 0.0% tied-or-longer, 0 warningCodes),
// and 4 accessible SVG/text diagrams + placements for shrm-cp-foundation-pilot.

const SHRM_CP_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Master SHRM BASK Behavioral Competencies tested heavily on SHRM-CP Situational Judgment Items: Leadership & Navigation, Ethical Practice, Communication, Consultation, and Business Acumen.',
    objective: 'Apply consultative, ethical, data-informed, and business-aligned HR leadership across real-world workplace dilemmas.',
    sections: [
      {
        heading: 'Leadership & Navigation: Change Management & Influence',
        keyTerms: ['change management', 'Kotter 8-step model', 'Lewin unfreeze-change-refreeze', 'stakeholder buy-in', 'transformational leadership'],
        content: 'HR professionals lead organizational initiatives primarily through consultative influence rather than command-and-control authority. Effective change leadership applies structured frameworks such as Lewin\'s Unfreeze-Change-Refreeze model and Kotter\'s 8-step process—building urgency, assembling a guiding coalition of line managers, communicating the vision transparently, securing early wins, and anchoring new behaviors into performance metrics. On SHRM-CP Situational Judgment items, the best first move during resistance is diagnosing stakeholder concerns and partnering with managers rather than issuing unilateral HR memos.',
        examples: [
          'Change resistance: holding listening sessions with skeptical plant supervisors before rolling out a new scheduling system.',
          'Kotter guiding coalition: recruiting respected peer managers from operations and finance to co-champion a hybrid work shift.',
          'Refreezing change: aligning manager bonuses and onboarding checklists to reinforce the new coaching process permanently.',
        ],
        nonExamples: [
          'Emailing a sudden top-down policy mandate on Friday afternoon with zero manager preparation or feedback channels.',
          'Declaring a merger culture change finished after a single town-hall slide deck without measuring adoption.',
        ],
        misconception: 'Candidates often choose punitive policy enforcement as HR\'s first response to manager resistance, whereas SHRM-CP favors collaborative consultation, root-cause inquiry, and business-case persuasion first.',
        dataRows: [
          ['Lewin Change Model', 'Unfreeze -> Change -> Refreeze behaviors', 'Skipping "Refreeze" so old habits return rapidly'],
          ['Kotter 8-Step Process', 'Urgency -> Coalition -> Vision -> Quick wins', 'Announcing change without frontline manager allies'],
          ['Consultative Influence', 'Diagnose root concern -> co-design solution', 'Issuing unilateral HR policy decrees immediately'],
        ],
        retrieval: [
          'Why is assembling a guiding coalition of operational leaders essential before launching an enterprise HR system change?',
          'How do you "refreeze" a newly adopted performance-coaching habit so managers do not revert next quarter?',
        ],
        transfer: 'On Leadership Situational Judgment prompts, pick the option that listens first, aligns with business goals, and builds manager ownership.',
        check: {
          prompt: 'In Kurt Lewin\'s three-stage change model, which phase anchors new workplace behaviors into permanent daily routines?',
          choices: [
            'Refreezing',
            'Unfreezing legacy mindsets',
            'Initial status-quo disruption',
            'Ad-hoc emergency piloting',
          ],
          answerIndex: 0,
          rationale: 'Refreezing solidifies newly adopted behaviors into policies, metrics, and cultural norms so teams do not slip back into legacy habits.',
        },
      },
      {
        heading: 'Ethical Practice: Integrity, Confidentiality & Whistleblower Protection',
        keyTerms: ['ethical practice', 'confidentiality', 'conflict of interest', 'whistleblower protection', 'anti-retaliation'],
        content: 'Ethical Practice is the non-negotiable foundation of HR credibility. HR practitioners must uphold legal and organizational standards impartially—even when senior executives pressure HR to bend rules or conceal misconduct. Protecting sensitive medical (ADA/FMLA), payroll, and investigation records strictly on a need-to-know basis preserves employee trust. When employees report suspected fraud, harassment, or safety violations in good faith, HR must ensure prompt, objective investigation and strict zero-tolerance enforcement against retaliation.',
        examples: [
          'Executive pressure: privately advising a VP why skipping a structured hiring process for a relative creates conflict-of-interest and legal exposure.',
          'Confidentiality boundary: storing ADA medical accommodation files locked separately from general personnel folders.',
          'Anti-retaliation: monitoring a whistleblower\'s schedule and performance ratings post-report to ensure no covert demotion occurs.',
        ],
        nonExamples: [
          'Promising an employee "100% absolute secrecy" when they disclose severe workplace harassment (HR must act on a need-to-know basis).',
          'Ignoring a top salesperson\'s expense-report falsification because their quota revenue is high.',
        ],
        misconception: 'HR should NEVER promise absolute confidentiality during a harassment or safety complaint; instead, promise strict "need-to-know" discretion while fulfilling the legal duty to investigate.',
        dataRows: [
          ['Investigation Confidentiality', 'Promise need-to-know discretion, never total secrecy', 'Promising zero disclosure when law requires inquiry'],
          ['Conflict of Interest', 'Disclose transparently and recuse from decisions', 'Allowing managers to hire or rate close relatives'],
          ['Retaliation Prevention', 'Protect good-faith complainants even if unsubstantiated', 'Penalizing an employee after an inconclusive claim'],
        ],
        retrieval: [
          'Why can an employer still be liable for illegal retaliation even when the underlying discrimination complaint proves unsubstantiated?',
          'What is the proper way to handle an employee\'s request to keep a sexual-harassment allegation "strictly between us"?',
        ],
        transfer: 'Whenever an ethics scenario pits short-term executive convenience against integrity, fairness, or anti-retaliation, uphold the ethical standard constructively and escalate if blocked.',
        check: {
          prompt: 'When an employee reports harassment and asks HR to keep it "100% secret," what should HR commit to instead?',
          choices: [
            'Need-to-know discretion',
            'Unconditional permanent silence',
            'Publishing full details company-wide',
            'Ignoring the report until witnesses appear',
          ],
          answerIndex: 0,
          rationale: 'Employers have an affirmative legal duty to investigate harassment claims, so HR explains it will limit disclosure strictly on a need-to-know basis.',
        },
      },
      {
        heading: 'Relationship Management, Negotiation & Conflict Resolution',
        keyTerms: ['interest-based negotiation', 'Thomas-Kilmann modes', 'active listening', 'psychological safety', 'mediation'],
        content: 'Relationship Management builds trust across executives, frontline managers, employees, and union representatives. Effective HR communicators tailor messages to audience needs, practice active listening (paraphrasing and checking understanding), and select conflict styles purposefully using the Thomas-Kilmann framework: Collaborating (win-win for high-stakes strategic issues), Compromising (split differences under time pressure), Accommodating (preserve relationships on minor issues), Competing (urgent safety/legal emergencies), and Avoiding (cool-down or trivial disputes). Interest-based negotiation uncovers underlying needs behind rigid opening positions.',
        examples: [
          'Interest-based bargaining: discovering a team objecting to shift changes actually needs predictable school-pickup hours, enabling staggered start windows.',
          'Collaborating mode: co-designing a cross-departmental onboarding workflow with Engineering and Sales leaders.',
          'Competing mode: halting an unsafe warehouse procedure immediately when an imminent OSHA fall hazard is spotted.',
        ],
        nonExamples: [
          'Using Avoiding mode indefinitely when two department directors\' feud is driving 30% team turnover.',
          'Broadcasting a major benefits reduction solely via a dense 12-page legal PDF without manager Q&A prep.',
        ],
        misconception: 'Many candidates assume "Compromising" is always the highest conflict style, when "Collaborating" (integrative win-win addressing both parties\' core interests) beats 50/50 compromise on high-stakes strategic issues.',
        dataRows: [
          ['Collaborating (High/High)', 'Integrative win-win for complex strategic needs', 'Forcing quick 50/50 compromise on core values'],
          ['Interest-Based Negotiation', 'Explore underlying "why" behind stated positions', 'Locking into rigid zero-sum positional haggling'],
          ['Audience-Tailored Comms', 'Match channel & framing to managers vs. frontline', 'Sending one jargon-heavy memo to all roles'],
        ],
        retrieval: [
          'Under what exact workplace emergency is the "Competing" (assertive, uncooperative) conflict style actually the right choice?',
          'How does interest-based negotiation break an impasse between two managers arguing over one open headcount slot?',
        ],
        transfer: 'Ask first: does this conflict involve urgent safety/law (Competing), high strategic value (Collaborating), or minor preference (Accommodating)?',
        check: {
          prompt: 'Which Thomas-Kilmann conflict style seeks an integrative win-win solution satisfying both parties\' core strategic interests?',
          choices: [
            'Collaborating',
            'Avoiding the dispute',
            'Unilateral competing',
            'Passive accommodating',
          ],
          answerIndex: 0,
          rationale: 'Collaborating combines high assertiveness and high cooperativeness to uncover underlying needs and craft a mutually beneficial win-win resolution.',
        },
      },
      {
        heading: 'Consultation, Root-Cause Analysis & Evidence-Based Critical Evaluation',
        keyTerms: ['root-cause analysis', 'Five Whys', 'fishbone diagram', 'evidence-based HR', 'leading vs lagging indicators'],
        content: 'Consultative HR professionals act as diagnostic business partners rather than reactive order-takers. When a manager demands "give my team a communication workshop," consultative HR gathers data first—running exit/stay interviews, reviewing turnover and engagement trends, and applying root-cause tools (Five Whys, Ishikawa fishbone diagram) to distinguish skill gaps from workload, tool, or leadership barriers. Critical Evaluation pairs lagging indicators (turnover, absenteeism) with leading indicators (engagement pulse scores, manager 1:1 completion, offer acceptance) to drive objective, verifiable interventions.',
        examples: [
          'Diagnostic consulting: discovering rising call-center errors stem from an outdated CRM screen—not lack of motivation—before wasting money on a pep-talk workshop.',
          'Leading vs. lagging: tracking 90-day onboarding pulse scores (leading) to prevent annual voluntary turnover spikes (lagging).',
          'Pilot testing: trialing a new shift schedule in one distribution center and measuring productivity before rolling out nationwide.',
        ],
        nonExamples: [
          'Immediately purchasing an expensive training platform whenever a manager complains about low team morale without diagnosing root causes.',
          'Relying solely on a single loud executive anecdote while ignoring company-wide HRIS retention metrics.',
        ],
        misconception: 'A classic SHRM-CP trap is jumping straight to training as the default fix for every performance problem; training fixes ONLY skill/knowledge deficits, never broken processes, unclear goals, or misaligned incentives.',
        dataRows: [
          ['Consultative Discovery', 'Diagnose root cause with data before prescribing fixes', 'Acting as an order-taker for requested workshops'],
          ['Leading vs. Lagging Metrics', 'Pulse/interview scores (leading) vs. turnover (lagging)', 'Waiting for annual exit data after talent leaves'],
          ['Pilot & Measure', 'Test intervention on small group, verify KPI lift', 'Deploying untested policies company-wide blindly'],
        ],
        retrieval: [
          'Why should HR check workflow tools, clarity of expectations, and incentives before approving a manager\'s training request?',
          'Give two examples of leading HR indicators and two examples of lagging HR indicators.',
        ],
        transfer: 'On SHRM-CP Consultation items, always look for the choice that diagnoses root cause with evidence BEFORE launching a costly solution.',
        check: {
          prompt: 'Which diagnostic technique asks iterative causal questions to trace a workplace symptom back to its underlying systemic source?',
          choices: [
            'Five Whys analysis',
            'Unstructured rumor polling',
            'Random disciplinary warnings',
            'Annual holiday survey blasts',
          ],
          answerIndex: 0,
          rationale: 'The Five Whys root-cause technique drills systematically past surface symptoms to identify the true underlying process, skill, or leadership driver.',
        },
      },
      {
        heading: 'Business Acumen & Global/Cultural Effectiveness',
        keyTerms: ['business acumen', 'gross margin', 'P&L statement', 'cultural intelligence', 'ethnocentrism'],
        content: 'Business Acumen empowers HR leaders to speak the language of operations and finance—reading income statements (revenue, COGS, gross margin, EBITDA), balance sheets, and cash-flow constraints to frame HR investments in measurable business ROI. Instead of pitching "we need better onboarding," business-savvy HR quantifies how cutting first-year attrition from 24% to 14% saves $650,000 in replacement costs and accelerates revenue per FTE. Global & Cultural Effectiveness avoids ethnocentrism (judging host-country practices solely by headquarters norms) by adapting communication, feedback styles, and recognition practices respectfully across high-context and low-context cultures.',
        examples: [
          'Financial framing: showing the CFO how a $60,000 supervisor coaching program yielding $180,000 in turnover reduction delivers a 200% ROI.',
          'Cultural adaptation: adjusting blunt public praise or direct confrontation when leading teams in high-context, collectivist cultures where saving face matters deeply.',
          'Revenue per FTE: tracking total company revenue divided by full-time equivalent headcount to benchmark workforce productivity.',
        ],
        nonExamples: [
          'Presenting HR proposals solely in abstract morale language with zero link to revenue, margin, quality, or cost avoidance.',
          'Forcing headquarters\' exact holiday calendar and blunt feedback norms onto overseas subsidiaries without local cultural input.',
        ],
        misconception: 'Business acumen does NOT mean putting short-term cost cuts ahead of people; it means demonstrating quantitatively how talent, safety, and culture directly drive sustainable financial performance.',
        dataRows: [
          ['Income Statement (P&L)', 'Revenue - Expenses = Net Income over a period', 'Confusing P&L flow with a point-in-time Balance Sheet'],
          ['High- vs. Low-Context Culture', 'Implicit/relationship cues vs. explicit direct wording', 'Assuming blunt HQ style works identically globally'],
          ['HR Business Case', 'Tie talent initiative to ROI, margin, or risk avoided', 'Pitching HR programs without financial or KPI links'],
        ],
        retrieval: [
          'How does an Income Statement (P&L) differ from a Balance Sheet when HR reviews company financial health?',
          'Why is ethnocentrism a major risk when rolling out global performance-appraisal systems across subsidiaries?',
        ],
        transfer: 'Translate every HR recommendation into executive currency: productivity, retention cost avoided, revenue per FTE, or regulatory risk mitigated.',
        check: {
          prompt: 'Which financial statement summarizes a company\'s revenues, operating expenses, and net profit over a specific quarter or year?',
          choices: [
            'Income report (P&L)',
            'Point-in-time balance sheet',
            'Employee handbook policy',
            'Job evaluation point table',
          ],
          answerIndex: 0,
          rationale: 'The Income Statement (Profit & Loss) tracks revenue minus operating and labor expenses over a defined period to show net profitability.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Master SHRM BASK People domains: HR Strategic Planning, Talent Acquisition analytics, Employee Engagement & Performance, ADDIE/Kirkpatrick L&D ROI, and Total Rewards compensation.',
    objective: 'Design strategic recruiting, retention, learning, and total-rewards programs backed by quantitative HR metrics.',
    sections: [
      {
        heading: 'HR Strategic Planning: SWOT, PESTLE & Balanced Scorecard',
        keyTerms: ['SWOT analysis', 'PESTLE analysis', 'Balanced Scorecard', 'strategic alignment', 'environmental scanning'],
        content: 'HR Strategic Planning aligns workforce capabilities directly with the enterprise\'s multi-year competitive strategy (cost leadership, differentiation, or niche focus). Environmental scanning applies SWOT (internal Strengths/Weaknesses; external Opportunities/Threats) and PESTLE (Political, Economic, Social, Technological, Legal, Environmental trends) to anticipate labor-market shifts, AI disruption, and statutory changes before crises hit. The Balanced Scorecard tracks organizational execution across four linked perspectives—Financial, Customer, Internal Business Processes, and Learning & Growth—ensuring HR initiatives drive measurable enterprise outcomes.',
        examples: [
          'SWOT classification: strong engineering culture (internal Strength) vs. tightening regional nursing labor supply (external Threat).',
          'PESTLE scanning: tracking upcoming state pay-transparency laws (Legal) and generative-AI skill demand (Technological) two years ahead.',
          'Balanced Scorecard link: investing in technician certification (Learning & Growth) -> cutting repair rework (Internal Process) -> lifting NPS (Customer) -> expanding margin (Financial).',
        ],
        nonExamples: [
          'Writing an annual HR activity list in isolation without reading the company\'s 3-year strategic growth plan.',
          'Classifying an internal aging payroll system as an external "Threat" instead of an internal "Weakness" in SWOT.',
        ],
        misconception: 'Candidates frequently misclassify SWOT factors: Strengths and Weaknesses are ALWAYS internal to the organization, while Opportunities and Threats are ALWAYS external market or regulatory forces.',
        dataRows: [
          ['SWOT Internal vs. External', 'S/W = inside company; O/T = outside market forces', 'Putting internal legacy tech under external Threats'],
          ['PESTLE Macro Scan', 'Political, Economic, Social, Tech, Legal, Env', 'Ignoring labor-law changes until fines arrive'],
          ['Balanced Scorecard', 'Financial, Customer, Internal Process, Learning', 'Measuring HR solely by training hours completed'],
        ],
        retrieval: [
          'In SWOT analysis, how do you instantly separate a Weakness from a Threat?',
          'Which four perspectives form Kaplan & Norton\'s Balanced Scorecard?',
        ],
        transfer: 'Always align HR priorities directly to the business\'s competitive strategy (e.g., efficiency/automation for cost leaders; innovation/L&D for differentiators).',
        check: {
          prompt: 'In a SWOT environmental scan, how should an organization classify a newly passed state minimum-wage law?',
          choices: [
            'External threat',
            'Internal operational weakness',
            'Internal core strength',
            'Controllable budget surplus',
          ],
          answerIndex: 0,
          rationale: 'New legislation originates outside the organization\'s direct control and raises labor-cost pressure, making it an external factor (Threat) in SWOT.',
        },
      },
      {
        heading: 'Talent Acquisition: Job Analysis, Structured Interviews & Recruiting Analytics',
        keyTerms: ['job analysis', 'job description', 'structured interview', 'yield ratio', 'cost per hire'],
        content: 'Effective Talent Acquisition starts with thorough Job Analysis—observing and interviewing incumbents to capture exact essential duties and KSAOs (Knowledge, Skills, Abilities, Other characteristics)—which feeds accurate Job Descriptions (tasks/essential functions) and Job Specifications (minimum qualifications). Structured behavioral interviews (asking every candidate the exact same job-related questions scored on pre-set behaviorally anchored rubrics) maximize predictive validity and minimize legal bias compared to unstructured chats. Key recruiting analytics include Yield Ratios (conversion % across funnel stages), Offer Acceptance Rate, Time-to-Fill, and Cost-per-Hire = (Internal + External Recruiting Costs) / Total Hires.',
        examples: [
          'Funnel yield math: needing 10 hires with 50% offer acceptance, 25% interview-to-offer, and 20% screen-to-interview requires 10 / (0.50 x 0.25 x 0.20) = 400 applicants.',
          'Cost-per-Hire: ($32,000 internal recruiter/ATS costs + $48,000 agency/job-board costs) / 20 hires = $4,000 per hire.',
          'Structured behavioral question: "Tell me about a time you reconciled conflicting stakeholder deadlines" scored against a 1-5 rubric.',
        ],
        nonExamples: [
          'Using unstructured "gut feel" interviews that introduce halo/horn and similarity biases while weakening Title VII defensibility.',
          'Copying a 10-year-old job description without conducting a fresh job analysis after technology changed the role.',
        ],
        misconception: 'Hiring managers often confuse Reliability (a test produces consistent repeatable scores) with Validity (a test actually predicts on-the-job performance); a test can be reliably wrong if it lacks job-related validity.',
        dataRows: [
          ['Job Description vs. Spec', 'Tasks & essential duties (Desc) vs. KSAOs (Spec)', 'Listing non-essential degree barriers in Job Specs'],
          ['Reliability vs. Validity', 'Consistency (Reliability) vs. job prediction (Validity)', 'Assuming a consistent test is automatically valid'],
          ['Cost-per-Hire Formula', '(Internal + External Recruiting Costs) / Total Hires', 'Omitting internal HR staff and ATS software costs'],
        ],
        retrieval: [
          'Why do structured behavioral interviews and work-sample tests outperform unstructured interviews on both validity and legal compliance?',
          'How do you work backward through funnel yield ratios to estimate total applicants needed for 10 hires?',
        ],
        transfer: 'Ground every selection tool in Job Analysis (KSAOs), score candidates consistently on structured rubrics, and verify funnel yield math cleanly.',
        check: {
          prompt: 'Which selection practice maximizes predictive validity while minimizing interviewer bias across candidates?',
          choices: [
            'Structured rubric interviews',
            'Unscripted casual coffee chats',
            'Graphology handwriting analysis',
            'Gut-feeling affinity impressions',
          ],
          answerIndex: 0,
          rationale: 'Structured behavioral interviews ask identical job-related questions scored on pre-defined rubrics, boosting predictive validity and fairness.',
        },
      },
      {
        heading: 'Employee Engagement, Retention & Performance Management',
        keyTerms: ['employee engagement', 'stay interview', 'voluntary turnover', 'rater bias', 'SMART goals'],
        content: 'Employee Engagement reflects emotional commitment and discretionary effort toward organizational goals—driven most strongly by frontline manager quality, psychological safety, fair recognition, and career growth. Proactive Stay Interviews uncover why high performers remain and fix friction BEFORE resignation, complementing reactive Exit Interviews. Annual Turnover Rate = (Separations / Average Headcount) x 100%, tracked separately as voluntary vs. involuntary and regrettable vs. non-regrettable. Performance Management pairs continuous feedback and SMART goals with calibration sessions to prevent rater biases such as Halo/Horn effect, Recency bias, Central Tendency, and Contrast effect.',
        examples: [
          'Turnover math: 36 annual separations across 300 average employees equals 36 / 300 = 12.0% annual turnover.',
          'Recency bias fix: coaching managers to log brief monthly coaching notes so year-end reviews cover all 12 months instead of only November-December.',
          'eNPS score: 58% Promoters minus 18% Detractors yields an Employee Net Promoter Score of +40.',
        ],
        nonExamples: [
          'Waiting until the once-a-year December appraisal to surprise an employee with performance problems that began in March.',
          'Treating all turnover identically instead of isolating regrettable voluntary turnover among top performers.',
        ],
        misconception: 'HR teams sometimes rely purely on annual exit interviews to curb attrition, overlooking that exiting employees have already left—regular stay interviews and manager coaching stop preventable turnover early.',
        dataRows: [
          ['Stay vs. Exit Interviews', 'Proactive retention of current stars vs. post-departure data', 'Relying solely on exit interviews after talent quits'],
          ['Halo / Recency / Central Bias', 'One trait skews all / recent events only / all mid-scores', 'Running appraisals without calibration or BARS rubrics'],
          ['Turnover Rate Formula', '(Separations / Avg Headcount) x 100%', 'Ignoring regrettable vs. non-regrettable splits'],
        ],
        retrieval: [
          'How do Halo effect, Recency bias, and Central Tendency each distort performance ratings?',
          'Why is distinguishing regrettable voluntary turnover from overall turnover critical for executive action?',
        ],
        transfer: 'Focus performance management on year-round coaching, clear BARS/SMART standards, and calibration rather than once-a-year surprise grading.',
        check: {
          prompt: 'Which performance-rating error occurs when a manager evaluates an entire year based mainly on the employee\'s last three weeks?',
          choices: [
            'Recency bias',
            'Central tendency error',
            'Strictness leniency shift',
            'Forced distribution curve',
          ],
          answerIndex: 0,
          rationale: 'Recency bias overweights recent weeks right before the review period while overlooking performance across earlier months of the year.',
        },
      },
      {
        heading: 'Learning & Development: ADDIE, Kirkpatrick 4 Levels & Training ROI',
        keyTerms: ['ADDIE model', 'Kirkpatrick four levels', 'needs assessment', 'transfer of training', 'training ROI'],
        content: 'Structured Learning & Development applies the ADDIE instructional design lifecycle: Analysis (organizational, task, and person needs assessment), Design (learning objectives and assessment plan), Development (creating materials/e-learning), Implementation (delivery), and Evaluation. Donald Kirkpatrick\'s Four Levels measure training impact progressively: Level 1 Reaction (post-class satisfaction), Level 2 Learning (pre/post knowledge/skill test), Level 3 Behavior (on-the-job transfer observed 60-90 days later), and Level 4 Results (business KPI lift such as lower defects or higher sales). Jack Phillips adds Level 5 ROI = ((Monetary Benefits - Program Costs) / Program Costs) x 100%.',
        examples: [
          'Training ROI math: a $75,000 leadership program generating $180,000 in verified turnover reduction achieves (($180,000 - $75,000) / $75,000) x 100% = 140% ROI (BCR = 2.4).',
          'Level 3 Behavior check: observing call-center reps 60 days post-workshop to verify they apply de-escalation steps on live calls.',
          'Blended adult learning: pairing brief micro-learning modules with peer practice and immediate manager reinforcement on the job.',
        ],
        nonExamples: [
          'Citing a 4.8/5.0 Level 1 post-workshop "smile sheet" as proof that sales revenue increased.',
          'Skipping the Analysis phase and buying generic off-the-shelf courses that ignore actual workplace skill gaps.',
        ],
        misconception: 'Organizations frequently stop evaluating at Kirkpatrick Level 1 (Reaction surveys), which measures whether learners enjoyed the lunch and trainer—not whether they learned (L2) or changed workplace behavior (L3).',
        dataRows: [
          ['ADDIE Lifecycle', 'Analyze -> Design -> Develop -> Implement -> Evaluate', 'Skipping Needs Analysis before building slides'],
          ['Kirkpatrick Levels 1-4', 'Reaction -> Learning -> Behavior -> Business Results', 'Equating L1 "smile sheets" with L4 business ROI'],
          ['Training ROI Formula', '((Net Benefit - Cost) / Cost) x 100%', 'Dividing gross benefit by cost without subtracting cost'],
        ],
        retrieval: [
          'What is the difference between Kirkpatrick Level 2 (Learning) and Level 3 (Behavior)?',
          'How do Benefit-Cost Ratio (BCR = Benefit / Cost) and Training ROI (%) relate algebraically?',
        ],
        transfer: 'Verify the exact Kirkpatrick level requested: satisfaction = L1; test score = L2; workplace application = L3; business KPI = L4; financial % return = L5 ROI.',
        check: {
          prompt: 'Which Kirkpatrick evaluation level measures whether trainees actually apply newly learned skills back on the job?',
          choices: [
            'Level 3 (Behavior)',
            'Level 1 (Reaction survey)',
            'Level 2 (Quiz recall)',
            'Pre-course registration count',
          ],
          answerIndex: 0,
          rationale: 'Kirkpatrick Level 3 (Behavior) evaluates real-world transfer of training—whether employees change daily work behaviors after returning to their roles.',
        },
      },
      {
        heading: 'Total Rewards: Job Evaluation, Compa-Ratio, Range Penetration & Benefits',
        keyTerms: ['Total Rewards', 'compa-ratio', 'range penetration', 'red-circle rate', 'pay compression'],
        content: 'Total Rewards integrates base pay, variable incentives (bonuses/commissions), health and retirement benefits, well-being, and career development to attract and retain talent competitively. Internal equity relies on Job Evaluation (such as the Point-Factor method scoring skill, effort, responsibility, and working conditions), while external competitiveness uses market salary surveys to set Pay Grades (Min, Midpoint, Max). Compa-Ratio = Salary / Grade Midpoint (1.00 = at market midpoint); Range Penetration = (Salary - Min) / (Max - Min). Employees paid above grade max are "red-circled" (typically given lump-sum merit payouts instead of base increases), while those below min are "green-circled" (raised toward minimum).',
        examples: [
          'Compa-ratio math: an analyst paid $76,000 in a grade with an $80,000 midpoint has a compa-ratio of 76,000 / 80,000 = 0.95 (95%).',
          'Range penetration math: earning $72,000 in a $60,000-$90,000 range yields (72,000 - 60,000) / (90,000 - 60,000) = 12,000 / 30,000 = 40%.',
          'Pay compression fix: auditing tenured nurses\' salaries when tight hiring markets push new-graduate offers close to veteran pay.',
        ],
        nonExamples: [
          'Adding permanent base-salary raises on top of an already red-circled employee paid above grade maximum.',
          'Ignoring total benefits load (~25-35% of total compensation) when communicating Total Rewards statements to employees.',
        ],
        misconception: 'Candidates frequently mix up Compa-Ratio (salary divided by midpoint, can exceed 1.0) with Range Penetration (where salary sits from 0% Min to 100% Max across the band).',
        dataRows: [
          ['Compa-Ratio', 'Salary / Midpoint (1.00 = exact market midpoint)', 'Dividing Salary by Grade Max instead of Midpoint'],
          ['Range Penetration', '(Salary - Min) / (Max - Min) x 100%', 'Dividing (Salary - Min) by Midpoint'],
          ['Red- vs. Green-Circled', 'Above Max (lump sum) vs. Below Min (raise to min)', 'Cutting red-circled base pay abruptly instead of freezing/lump sum'],
        ],
        retrieval: [
          'Why do compensation teams usually give red-circled employees a lump-sum merit bonus rather than increasing their base salary?',
          'What causes pay compression, and why does it trigger regrettable turnover among experienced staff?',
        ],
        transfer: 'Memorize both anchor ratios: Compa-Ratio divides by Midpoint; Range Penetration divides (Salary - Min) by Range Width (Max - Min).',
        check: {
          prompt: 'How do compensation teams typically handle a high-performing "red-circled" employee already paid above the grade maximum?',
          choices: [
            'Award a lump-sum bonus',
            'Cut base pay immediately below midpoint',
            'Add a permanent 8% base-pay raise',
            'Eliminate all retirement benefits',
          ],
          answerIndex: 0,
          rationale: 'A non-compounding lump-sum payout rewards strong performance without pushing the employee\'s permanent base salary further above the pay grade maximum.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Master SHRM BASK Organization domains: HR Operating Models, Organizational Design & M&A, Workforce Forecasting, Employee/Labor Relations, and HRIS/People Analytics.',
    objective: 'Architect scalable HR operating structures, lead fair workplace investigations, forecast headcount accurately, and govern modern HR technology ethically.',
    sections: [
      {
        heading: 'Structure of the HR Function: Shared Services, CoEs & HRBPs',
        keyTerms: ['Ulrich HR model', 'HR Shared Services', 'Center of Excellence', 'HR Business Partner', 'HR-to-employee ratio'],
        content: 'Large organizations commonly structure HR around Dave Ulrich\'s three-legged operating model: (1) HR Shared Services / Tier-1 Operations (standardized high-volume transactions such as payroll, benefits enrollment, and leave administration via self-service portals), (2) Centers of Excellence (CoEs — deep technical specialists designing enterprise Total Rewards, Talent Acquisition, L&D, and Employment-Law programs), and (3) HR Business Partners (HRBPs — strategic advisors embedded directly inside business units translating strategy into talent action). Smaller firms typically run HR Generalists covering multiple disciplines before scaling into specialized tiers.',
        examples: [
          'Tiered service delivery: employee updates direct deposit in HRIS self-service (Tier 0), calls Shared Services for a benefits deduction question (Tier 1), and escalates complex pay-band redesign to the Total Rewards CoE (Tier 2).',
          'HRBP focus: partnering with the VP of Sales on territory org design and succession rather than processing routine address changes.',
          'HR-to-employee ratio: 12 HR staff serving 800 employees equals (12 / 800) x 100 = 1.50 HR staff per 100 employees.',
        ],
        nonExamples: [
          'Pulling strategic HRBPs away from business-unit workforce planning to manually key routine timecard fixes.',
          'Letting each regional plant build incompatible payroll systems instead of consolidating transactions in Shared Services.',
        ],
        misconception: 'HR Business Partners do NOT replace CoEs or Shared Services; all three pillars must coordinate cleanly so HRBPs stay strategic without reinventing technical compensation or payroll workflows.',
        dataRows: [
          ['HR Shared Services', 'Efficient transactional payroll, benefits & self-service', 'Burying strategic HRBPs in routine payroll tickets'],
          ['Centers of Excellence (CoE)', 'Deep specialist design (Comp, L&D, TA, Legal)', 'Building CoE policies without business-unit input'],
          ['HR Business Partners (HRBP)', 'Embedded strategic advisors aligned to P&L leaders', 'Acting solely as administrative rule enforcers'],
        ],
        retrieval: [
          'What distinct role does each leg of the Ulrich three-pillar HR operating model play?',
          'How does employee self-service (Tier 0 HRIS) free HR capacity for higher-value strategic work?',
        ],
        transfer: 'Route transactional/high-volume inquiries to Shared Services, deep design questions to CoEs, and business-unit strategic partnering to HRBPs.',
        check: {
          prompt: 'In the Ulrich HR operating model, which pillar designs specialized compensation, benefits, and talent-management programs?',
          choices: [
            'Centers of Excellence',
            'Tier-0 employee self-service',
            'Transactional payroll desk',
            'External temporary staffing',
          ],
          answerIndex: 0,
          rationale: 'Centers of Excellence (CoEs) house deep subject-matter experts who design enterprise-wide Total Rewards, L&D, and Talent Acquisition frameworks.',
        },
      },
      {
        heading: 'Organizational Effectiveness, Structures & M&A Culture Integration',
        keyTerms: ['functional structure', 'matrix structure', 'span of control', 'organizational development', 'M&A due diligence'],
        content: 'Organizational Effectiveness aligns structure, culture, and workflows with strategy. Functional structures group specialists (Finance, Marketing, HR) for deep expertise and efficiency but risk silos; Divisional structures organize by product, region, or customer for market agility; Matrix structures combine dual reporting (functional + product/project managers) to share scarce talent, requiring crisp role clarity to avoid authority confusion. Narrow spans of control (4-6 direct reports) suit complex coaching-heavy work, while wider spans (12-20) suit standardized repeatable roles. During Mergers & Acquisitions (M&A), early HR due diligence audits culture fit, benefit liabilities, retention risks, and WARN/union obligations before deal close.',
        examples: [
          'Matrix clarity: deploying a RACI chart (Responsible, Accountable, Consulted, Informed) so engineers with two dotted-line bosses know who owns final sign-off.',
          'M&A due diligence: discovering an acquired firm\'s underfunded pension liability and incompatible sales-commission plan prior to closing price sign-off.',
          'Span of control: 144 warehouse associates reporting to 12 shift leads yields an average span of control of 144 / 12 = 12:1.',
        ],
        nonExamples: [
          'Waiting until Day 1 AFTER an acquisition closes to discover cultural clashes and key-talent flight risk.',
          'Assigning two separate people as "Accountable" (A) on the same RACI deliverable (only ONE person can hold final Accountability).',
        ],
        misconception: 'Most M&A deals fail to hit projected value NOT from spreadsheet accounting errors, but from neglected cultural integration, delayed leadership alignment, and unaddressed key-talent retention.',
        dataRows: [
          ['Functional vs. Matrix Org', 'Deep silos (Functional) vs. dual reporting (Matrix)', 'Launching a Matrix without clear RACI authority'],
          ['RACI Matrix Rule', 'Exactly ONE "A" (Accountable) per deliverable', 'Assigning multiple Accountable owners per task'],
          ['M&A HR Due Diligence', 'Audit culture, pay/benefits, retention, labor contracts', 'Bringing HR into M&A only after contracts are signed'],
        ],
        retrieval: [
          'What is the biggest operational pitfall of a Matrix organizational structure, and how does RACI prevent it?',
          'Name four critical HR due-diligence items to inspect before finalizing a corporate acquisition.',
        ],
        transfer: 'Spot dual-boss confusion -> clarify authority with RACI; spot M&A surprise -> involve HR early in pre-close due diligence and retention planning.',
        check: {
          prompt: 'In a RACI responsibility matrix, how many individuals should be designated "Accountable" (A) for a single deliverable?',
          choices: [
            'Exactly one person',
            'Every consulted team member',
            'At least three senior executives',
            'Zero when teams are self-managed',
          ],
          answerIndex: 0,
          rationale: 'Exactly one person must hold final Accountability (A) for each deliverable so ownership and sign-off never diffuse across committees.',
        },
      },
      {
        heading: 'Workforce Management: Forecasting, Succession Planning & FTE Analytics',
        keyTerms: ['workforce planning', 'Markov analysis', 'succession planning', 'FTE', 'absenteeism rate'],
        content: 'Strategic Workforce Management ensures the organization has the right talent, skills, and headcount at the right time and cost. Gap Analysis compares projected future labor demand (from revenue and product forecasts) against internal labor supply (modeled via replacement charts and Markov transition matrices tracking promotions, transfers, and exits). Action plans close gaps through Build (upskilling), Buy (external hiring), Borrow (contingent/contractors), or Bot (automation). Succession Planning prepares deep ready-now and ready-in-1-2-years benches for critical roles (not just the CEO) using 9-box talent reviews. Core metrics include Full-Time Equivalent (FTE = total scheduled hours / 40) and Absenteeism Rate = (Absent Days / (Avg Headcount x Workdays)) x 100%.',
        examples: [
          'FTE math: 30 full-time staff (40 hr/wk) + 16 part-time staff (20 hr/wk) = (1,200 + 320) / 40 = 38.0 FTEs.',
          'Absenteeism math: 180 unscheduled sick days across 200 employees over 20 workdays = 180 / 4,000 = 4.5% absenteeism.',
          'Succession depth: identifying high-potential technical leads for mission-critical cybersecurity architect roles—not only C-suite officers.',
        ],
        nonExamples: [
          'Treating succession planning as naming one single secret emergency backup for the CEO only.',
          'Laying off experienced machinists during a 3-month dip only to pay steep recruiting costs rehiring them next quarter instead of using furloughs or cross-training.',
        ],
        misconception: 'Succession planning is NOT limited to executive C-suite positions; any single-point-of-failure technical, clinical, or operational role whose sudden vacancy disrupts business continuity requires a succession bench.',
        dataRows: [
          ['Supply vs. Demand Gap', 'Build (train), Buy (hire), Borrow (temp), Bot (automate)', 'Reacting to retirements only after notice is given'],
          ['FTE Calculation', 'Total Weekly Scheduled Hours / Standard 40 Hours', 'Counting a 20-hr part-timer as 1.0 full FTE'],
          ['Absenteeism Rate', 'Absent Days / (Avg Employees x Workdays) x 100%', 'Confusing scheduled paid vacation with absenteeism'],
        ],
        retrieval: [
          'What is the difference between a Replacement Chart (short-term emergency backup) and long-term Succession Planning?',
          'How do you convert mixed full-time and part-time headcount into exact FTEs?',
        ],
        transfer: 'Verify whether a staffing gap is temporary (Borrow/overtime/cross-train) or structural long-term (Build/Buy/redesign).',
        check: {
          prompt: 'Which quantitative workforce-planning tool tracks historical rates of employee promotions, transfers, and exits across job levels?',
          choices: [
            'Markov analysis',
            'Single exit-interview note',
            'Point-factor pay grading',
            'Random lottery selection',
          ],
          answerIndex: 0,
          rationale: 'Markov analysis builds a transitional probability matrix from historical movement data to forecast internal labor supply across roles.',
        },
      },
      {
        heading: 'Employee & Labor Relations: Discipline, Investigations, ADR & Bargaining',
        keyTerms: ['progressive discipline', 'workplace investigation', 'alternative dispute resolution', 'collective bargaining', 'employment at will'],
        content: 'Employee Relations fosters fair, consistent, and legally defensible workplace treatment. Even in U.S. employment-at-will states (where either party may end employment at any time for any lawful reason, subject to statutory, public-policy, and implied-contract exceptions), progressive discipline (verbal coaching -> written warning -> final warning/PIP -> termination) builds fairness and documentation—while preserving the right to skip straight to termination for gross misconduct (violence, theft). Objective workplace investigations interview complainant, respondent, and witnesses promptly, assess credibility based on corroborating facts, document findings thoroughly, and take proportional corrective action. Alternative Dispute Resolution (open-door, peer review, mediation, arbitration) resolves disputes faster than litigation. In unionized settings, good-faith collective bargaining covers mandatory subjects (wages, hours, working conditions).',
        examples: [
          'Employment-at-will limit: firing an employee for filing a lawful OSHA safety complaint violates the public-policy exception even in an at-will state.',
          'Mediation vs. arbitration: a neutral mediator facilitates a voluntary mutual settlement; an arbitrator hears evidence and issues a decision (often binding).',
          'Investigation integrity: keeping factual observation notes ("Witness B confirmed...") instead of unsupported legal conclusions ("harassment occurred illegally").',
        ],
        nonExamples: [
          'Waiting six weeks to interview witnesses after a serious workplace harassment complaint is filed.',
          'Refusing to negotiate over mandatory bargaining subjects (base wages, shift hours, health benefits) with a certified union.',
        ],
        misconception: 'Many managers believe "Employment at Will" lets them fire any employee for ANY reason; in reality, federal/state anti-discrimination laws (Title VII/ADA/ADEA), retaliation bans, FMLA/NLRA rights, and public-policy exceptions strictly limit at-will discharge.',
        dataRows: [
          ['Progressive Discipline', 'Coaching -> Written -> Final -> Term (skip for gross)', 'Failing to reserve right to bypass steps for theft/violence'],
          ['Mediation vs. Arbitration', 'Voluntary facilitator (Mediation) vs. decider (Arbitration)', 'Assuming a mediator forces a binding verdict'],
          ['Bargaining Subjects', 'Mandatory (wages/hours), Permissive, Illegal (closed shop)', 'Bargaining to impasse over a permissive subject'],
        ],
        retrieval: [
          'What distinguishes Mandatory, Permissive, and Illegal subjects in U.S. collective bargaining?',
          'Why should HR reserve explicit handbook language allowing immediate termination for gross misconduct despite a progressive discipline policy?',
        ],
        transfer: 'In Employee Relations prompts, prioritize prompt impartial investigation, consistent documentation, zero retaliation, and due-process fairness.',
        check: {
          prompt: 'How does workplace mediation differ fundamentally from binding arbitration in Alternative Dispute Resolution?',
          choices: [
            'Mediator guides voluntary agreement',
            'Mediator issues an enforceable verdict',
            'Arbitrator cannot review written evidence',
            'Mediation occurs only inside federal court',
          ],
          answerIndex: 0,
          rationale: 'A neutral mediator helps disputing parties reach their own voluntary settlement without imposing a binding ruling, whereas an arbitrator decides the outcome.',
        },
      },
      {
        heading: 'HR Technology: HRIS, ATS, People Analytics & Employee Data Privacy',
        keyTerms: ['HRIS', 'Applicant Tracking System', 'people analytics', 'AI hiring bias audit', 'employee data privacy'],
        content: 'Modern HR Technology integrates core HRIS (system of record for employee master data, org charts, and payroll), Applicant Tracking Systems (ATS for requisitions, resume screening, and OFCCP/EEO compliance tracking), LMS (learning delivery/compliance records), and People Analytics dashboards. Selecting HR tech requires cross-functional needs assessment, RFP vendor scoring, data-migration planning, cybersecurity review, and user adoption training. As employers adopt AI resume-screening tools, HR must audit vendor algorithms regularly for EEOC 4/5ths adverse impact and state AI-hiring transparency laws while safeguarding PII under GDPR, CCPA/CPRA, and strict role-based access controls.',
        examples: [
          'HRIS selection: gathering payroll, IT security, and frontline-manager requirements BEFORE issuing vendor RFPs.',
          'AI ATS audit: testing a vendor\'s automated resume ranker across demographic groups to ensure it does not penalize career breaks or women\'s colleges.',
          'Data privacy hygiene: enforcing role-based permissions and MFA on HRIS payroll/SSN records and purging expired applicant files per retention schedules.',
        ],
        nonExamples: [
          'Buying an HRIS solely because of a flashy sales demo without confirming payroll-tax and ERP integration needs.',
          'Assuming an external AI recruiting vendor holds 100% legal liability if its screening tool causes unlawful adverse impact (the EMPLOYER remains legally liable under Title VII/EEOC guidance).',
        ],
        misconception: 'Under EEOC guidance, using a third-party AI hiring software vendor NEVER shields the employer from Title VII or ADA disparate-impact liability—the employer is accountable for auditing vendor selection tools.',
        dataRows: [
          ['HRIS vs. ATS vs. LMS', 'Master records (HRIS), hiring (ATS), training (LMS)', 'Buying disconnected point tools with zero integration'],
          ['AI Hiring Tool Liability', 'Employer remains legally accountable for vendor bias', 'Assuming vendor contracts transfer EEOC liability'],
          ['HR Data Governance', 'Role-based least privilege, encryption, retention limits', 'Storing employee SSNs in shared unencrypted spreadsheets'],
        ],
        retrieval: [
          'Why is an employer still legally responsible if a third-party ATS AI screening algorithm discriminates against older or disabled applicants?',
          'What is the proper first step before issuing an RFP to replace a legacy HRIS?',
        ],
        transfer: 'On HR Tech prompts, anchor on stakeholder needs analysis before vendor selection, seamless integration, data privacy, and algorithmic fairness auditing.',
        check: {
          prompt: 'If a third-party AI resume-screening vendor causes unlawful adverse impact against protected applicants, who remains legally liable under EEOC rules?',
          choices: [
            'The hiring employer',
            'Only the software sales rep',
            'Nobody because software is automated',
            'The job applicant\'s prior employer',
          ],
          answerIndex: 0,
          rationale: 'Under EEOC guidance and Title VII, employers cannot outsource legal compliance and remain liable for adverse impact caused by vendor selection tools.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Master SHRM BASK Workplace domains: Global HR assignments, DEI & EEOC 4/5ths adverse impact, Risk Management/CSR, and U.S. Employment Law (FLSA, FMLA, WARN, Title VII, ADA, ADEA, NLRA).',
    objective: 'Navigate complex U.S. federal employment statutes, adverse-impact compliance, global mobility, and workplace risk governance accurately.',
    sections: [
      {
        heading: 'Managing a Global Workforce: Mobility, Compensation & Host Compliance',
        keyTerms: ['balance-sheet approach', 'host-country national', 'third-country national', 'repatriation', 'extraterritoriality'],
        content: 'Global HR balances global corporate consistency with local legal and cultural compliance across headquarters (Parent-Country Nationals, PCNs), local subsidiaries (Host-Country Nationals, HCNs), and international transfers (Third-Country Nationals, TCNs). Expatriate compensation often uses the Balance-Sheet Approach (equalizing housing, goods/services COLA, and tax equalization so the expat maintains home-country purchasing power) or Local-Plus for longer localized assignments. Because international assignments carry steep failure and post-return attrition costs, structured cross-cultural preparation for the employee AND family plus early Repatriation career planning (6-12 months before return) protect ROI. Importantly, U.S. EEO laws (Title VII, ADA, ADEA) apply extraterritorially to U.S. citizens working abroad for U.S.-controlled companies unless compliance directly violates host-country law.',
        examples: [
          'Balance-sheet COLA: adding a 25% cost-of-living allowance ($30,000) to a $120,000 base salary during a Tokyo assignment so living standards stay neutral.',
          'Repatriation retention: mapping a defined promotion/role 6 months before an expat returns to prevent post-assignment resignation.',
          'Host-country law priority: honoring stricter EU works-council notice and statutory vacation laws rather than applying U.S. employment-at-will in Germany.',
        ],
        nonExamples: [
          'Applying U.S. "employment-at-will" terminations in European or Latin American countries that require statutory severance and works-council consultation.',
          'Providing cultural orientation strictly to the transferred manager while ignoring spouse/family adjustment (the leading cause of early expat returns).',
        ],
        misconception: 'U.S. companies often assume American at-will employment travels overseas; in nearly every other country, terminating an employee requires statutory cause, notice periods, or mandatory severance under local labor codes.',
        dataRows: [
          ['PCN / HCN / TCN', 'HQ citizen / Local citizen / Third-country citizen', 'Ignoring local host-country labor statutes abroad'],
          ['Balance-Sheet Pay', 'Preserves home purchasing power (COLA, housing, tax)', 'Using balance-sheet pay indefinitely for permanent transfers'],
          ['Repatriation Planning', 'Start career re-entry planning 6-12 months early', 'Returning expats with no defined role (high attrition)'],
        ],
        retrieval: [
          'What is the single most common non-work cause of premature expatriate assignment failure?',
          'When do U.S. federal anti-discrimination statutes apply extraterritorially to employees stationed overseas?',
        ],
        transfer: 'Remember: host-country employment laws govern local workers; U.S. EEO laws cover U.S. citizens at U.S.-controlled firms abroad unless barred by foreign law.',
        check: {
          prompt: 'Which global compensation method uses housing, COLA, and tax equalization to keep an expatriate\'s home-country purchasing power intact?',
          choices: [
            'Balance-sheet approach',
            'Pure local-only pay cut',
            'Unadjusted home base pay',
            'Hourly nonexempt overtime',
          ],
          answerIndex: 0,
          rationale: 'The Balance-Sheet Approach adjusts housing, goods/services (COLA), and taxes so expatriates neither gain nor lose purchasing power relative to home peers.',
        },
      },
      {
        heading: 'DEI, Pay Equity & the EEOC Four-Fifths (80%) Adverse-Impact Rule',
        keyTerms: ['adverse impact', 'four-fifths rule', 'disparate treatment', 'pay equity audit', 'belonging'],
        content: 'Diversity (representation), Equity (fair access to pay, promotion, and resources), and Inclusion (psychological safety and voice) strengthen innovation, retention, and legal compliance. Employment law distinguishes Disparate Treatment (intentional discrimination against a protected individual) from Disparate / Adverse Impact (a facially neutral policy—like a height cutoff or unvalidated test—that disproportionately screens out a protected group). Under the EEOC Uniform Guidelines\' Four-Fifths (80%) Rule, if a protected group\'s selection rate is less than 80% of the highest-selected group\'s rate, prima facie adverse impact exists—requiring the employer to prove the criterion is job-related and consistent with business necessity or adopt a less discriminatory alternative.',
        examples: [
          'Four-fifths calculation: Group A selection rate = 50% (40/80); Group B = 35% (14/40). Ratio = 35% / 50% = 70% < 80% -> adverse impact detected!',
          'Business necessity test: validating a lifting requirement for warehouse loaders via job analysis rather than keeping an arbitrary 100-lb lift rule for desk clerks.',
          'Pay equity audit: conducting attorney-client privileged statistical regressions controlling for legitimate role, tenure, and performance factors to close unexplained pay gaps.',
        ],
        nonExamples: [
          'Establishing rigid racial or gender hiring quotas (illegal under Title VII; lawful affirmative goals expand outreach without quotas).',
          'Assuming a facially neutral policy applied equally to everyone cannot violate Title VII (unvalidated policies with adverse impact still violate Title VII).',
        ],
        misconception: 'Hiring quotas based on race or sex are ILLEGAL under Title VII; lawful DEI and federal-contractor affirmative action expand diverse recruiting pipelines and remove biased barriers so selection remains merit-based.',
        dataRows: [
          ['Disparate Treatment vs. Impact', 'Intentional bias vs. neutral rule hurting protected group', 'Assuming "neutral" rules are immune from Title VII'],
          ['EEOC 4/5ths (80%) Rule', 'Protected Rate / Highest Rate < 0.80 -> adverse impact', 'Comparing raw headcounts instead of selection rates'],
          ['Lawful DEI Outreach', 'Broaden sourcing, structured rubrics, remove barriers', 'Imposing illegal fixed demographic hiring quotas'],
        ],
        retrieval: [
          'How do you calculate selection rates and apply the EEOC four-fifths rule step by step?',
          'If adverse impact is flagged on a pre-employment test, what legal defense must the employer demonstrate?',
        ],
        transfer: 'Always compute group SELECTION RATES (selected / applied) first—never raw applicant counts—before dividing by the highest group\'s rate against 80%.',
        check: {
          prompt: 'Under the EEOC Four-Fifths Rule, adverse impact is indicated when a protected group\'s selection rate falls below what percentage of the highest group\'s rate?',
          choices: [
            '80%',
            '50% (one-half)',
            '95% (near parity)',
            '25% (one-quarter)',
          ],
          answerIndex: 0,
          rationale: 'Four-fifths equals 80%: a selection-rate ratio below 0.80 signals prima facie adverse impact requiring job-relatedness validation or redesign.',
        },
      },
      {
        heading: 'Workplace Risk Management, Safety Culture & Corporate Social Responsibility',
        keyTerms: ['enterprise risk management', 'business continuity plan', 'OSHA TRIR', 'workplace violence prevention', 'CSR'],
        content: 'HR protects people and organizational continuity through proactive Risk Management—identifying hazards across physical safety, workplace violence, cyber/data breaches, pandemic disruptions, and reputational ethics, then applying the four risk responses: Avoid, Mitigate (reduce likelihood/impact), Transfer (insurance), or Accept. Business Continuity Plans (BCPs) establish emergency communication trees, backup payroll systems, and remote-work protocols BEFORE disasters strike. HR tracks safety metrics including OSHA TRIR = (Recordable Incidents x 200,000) / Total Hours Worked and partners on workers\' compensation return-to-work light-duty programs. Corporate Social Responsibility (CSR) embeds ethical labor supply chains, community engagement, and transparent ESG governance.',
        examples: [
          'TRIR calculation: 8 OSHA recordable injuries across 500,000 employee hours = (8 x 200,000) / 500,000 = 3.2 TRIR.',
          'Return-to-work program: offering temporary light-duty clerical tasks to an injured warehouse worker cuts workers\' comp indemnity costs and accelerates recovery.',
          'Workplace violence prevention: training managers to spot early threat warning signs, setting clear zero-tolerance policies, and establishing a cross-functional threat-assessment team.',
        ],
        nonExamples: [
          'Offering cash raffle prizes for "zero reported injuries" (discourages lawful OSHA reporting and violates anti-retaliation rules).',
          'Waiting until a hurricane disables headquarters to ask how employees will receive emergency alerts or Friday paychecks.',
        ],
        misconception: 'Safety incentive programs that penalize teams or deny bonuses whenever someone reports an injury violate OSHA anti-retaliation standards; reward proactive leading safety behaviors (hazard reports, completed audits) instead.',
        dataRows: [
          ['Risk Responses', 'Avoid, Mitigate, Transfer (insurance), Accept', 'Buying insurance without mitigating preventable hazards'],
          ['OSHA TRIR Formula', '(Recordable Cases x 200,000) / Total Hours Worked', 'Using 100,000 instead of 200,000 base hours'],
          ['Business Continuity (BCP)', 'Backup payroll, alert trees, tested tabletop drills', 'Writing a binder BCP and never testing it'],
        ],
        retrieval: [
          'Why does OSHA discourage "pizza party for zero reported accidents" programs while encouraging leading-indicator safety awards?',
          'What four risk-management strategies guide enterprise HR risk decisions?',
        ],
        transfer: 'Verify OSHA TRIR with the 200,000-hour constant (= 100 full-time employees working 2,000 hours/year) and prioritize tested continuity plans.',
        check: {
          prompt: 'Which risk-management strategy shifts financial loss exposure from a workplace disaster onto a third-party insurance carrier?',
          choices: [
            'Risk transfer',
            'Risk avoidance only',
            'Passive risk acceptance',
            'Ignoring safety audits',
          ],
          answerIndex: 0,
          rationale: 'Purchasing workers\' compensation, cyber, or employment practices liability insurance transfers residual financial loss exposure to an insurer.',
        },
      },
      {
        heading: 'U.S. Wage, Hour & Leave Law: FLSA, FMLA & WARN Act',
        keyTerms: ['FLSA overtime', 'regular rate of pay', 'exempt vs nonexempt', 'FMLA 12/1250/50 rule', 'WARN Act'],
        content: 'The Fair Labor Standards Act (FLSA) sets federal minimum wage, child-labor rules, recordkeeping, and mandatory overtime pay of 1.5x the employee\'s "regular rate of pay" for all hours worked over 40 in a workweek for nonexempt employees. Nondiscretionary bonuses (production/attendance bonuses promised in advance) MUST be included in the regular rate before computing overtime; true Exempt status (Executive, Administrative, Professional) requires passing BOTH the Salary Basis/Level test AND the Job Duties test—job title alone NEVER makes someone exempt. The Family and Medical Leave Act (FMLA) grants eligible employees (12 months tenure, 1,250 hours worked in prior 12 months, at a site with 50+ employees within 75 miles) up to 12 weeks/year of unpaid job-protected leave with maintained group health insurance (26 weeks for military caregiver leave). The WARN Act requires covered employers (100+ FT employees) to give 60 calendar days\' advance written notice of a plant closing (50+ losses) or mass layoff (50+ AND >=33% of site workforce, or 500+ regardless of %).',
        examples: [
          'FLSA nondiscretionary bonus: 50 hours @ $20/hr ($1,000) + $100 production bonus = $1,100 -> regular rate = $1,100 / 50 = $22/hr -> OT half-time premium = 10 x $11 = $110 -> Total = $1,210.',
          'FMLA eligibility check: employee with 14 months tenure, 1,320 hours worked, at a 65-employee branch qualifies cleanly for 12 weeks unpaid job-protected leave.',
          'WARN check: laying off 70 full-time staff at a 200-person site (70 >= 50 AND 70/200 = 35% >= 33%) triggers mandatory 60-day WARN notice.',
        ],
        nonExamples: [
          'Paying a nonexempt receptionist a fixed salary and labeling them "Office Manager" to avoid paying overtime (fails the FLSA duties test).',
          'Allowing a private-sector nonexempt employee to bank "comp time" in lieu of paying FLSA overtime cash wages (comp time is lawful ONLY for qualifying public-sector employers).',
        ],
        misconception: 'Private-sector employers CANNOT substitute unpaid "comp time" next month instead of paying FLSA overtime pay for hours over 40 in a single workweek, AND unauthorized overtime worked by a nonexempt employee MUST still be paid (discipline the rule violation separately).',
        dataRows: [
          ['FLSA Overtime', '1.5x regular rate (incl. nondiscretionary bonus) >40h', 'Using private-sector comp time or skipping unauthorized OT'],
          ['FMLA Eligibility', '12 mo tenure + 1,250 hrs + 50 emps within 75 mi', 'Counting paid vacation hours toward the 1,250 worked hours'],
          ['WARN Act Notice', '100+ FT emps -> 60-day notice (50 & >=33%, or 500+)', 'Applying WARN to a 35-person small business'],
        ],
        retrieval: [
          'Why must an employer STILL pay overtime to a nonexempt employee who worked 44 hours against a manager\'s explicit "no overtime" instruction?',
          'Which three statutory thresholds must an employee satisfy to be eligible for federal FMLA leave?',
        ],
        transfer: 'Verify exact federal numbers on every law prompt: FLSA >40h (plus nondiscretionary bonus in regular rate); FMLA 12 mo / 1,250 worked hrs / 50 emps in 75 mi; WARN 100+ emps / 60 days.',
        check: {
          prompt: 'Which federal statute requires 100+ full-time employers to give 60 days\' written notice before a qualifying plant closing or mass layoff?',
          choices: [
            'WARN Act',
            'FLSA overtime statute',
            'COBRA health continuation',
            'ERISA pension reporting',
          ],
          answerIndex: 0,
          rationale: 'The Worker Adjustment and Retraining Notification (WARN) Act mandates 60 calendar days\' advance written notice for covered plant closings and mass layoffs.',
        },
      },
      {
        heading: 'U.S. EEO & Labor Law: Title VII, ADA, ADEA, Equal Pay, PWFA & NLRA',
        keyTerms: ['Title VII', 'ADA interactive process', 'ADEA age 40+', 'PWFA accommodation', 'NLRA Section 7'],
        content: 'Core U.S. Equal Employment Opportunity statutes protect employees and applicants across key thresholds: Title VII of the Civil Rights Act (15+ employees — bars discrimination and harassment based on race, color, religion, sex [including pregnancy, sexual orientation, and gender identity], and national origin); the Americans with Disabilities Act (ADA, 15+ employees — mandates a good-faith Interactive Process to provide reasonable accommodations for qualified individuals with disabilities unless causing undue hardship, and bars pre-offer medical exams); the Pregnant Workers Fairness Act (PWFA, 15+ employees — requires reasonable accommodations for pregnancy/childbirth limitations); the Age Discrimination in Employment Act (ADEA, 20+ employees — protects workers age 40 and older); and the Equal Pay Act (equal pay for substantially equal work regardless of sex). Under the National Labor Relations Act (NLRA) Section 7, BOTH union AND non-union private-sector nonsupervisory employees have the protected right to engage in concerted activity—including discussing their own wages and working conditions!',
        examples: [
          'ADA interactive process: meeting collaboratively with a deaf customer-support applicant to provide captioning software rather than rejecting them summarily.',
          'NLRA Section 7 trap: disciplining two non-union warehouse workers for comparing pay stubs on lunch break is an unlawful Unfair Labor Practice (ULP)!',
          'OWBPA / ADEA release: giving a terminated 48-year-old worker at least 21 days to review (45 days in a group layoff) plus 7 days to revoke an ADEA waiver.',
        ],
        nonExamples: [
          'Posting an employee-handbook policy prohibiting employees from discussing their salaries with coworkers (directly violates NLRA Section 7).',
          'Asking a job applicant during an interview "Do you have any medical conditions requiring time off?" (unlawful pre-offer ADA disability inquiry).',
        ],
        misconception: 'A huge SHRM-CP exam trap is assuming the NLRA applies only to unionized workplaces; NLRA Section 7 protects concerted wage/working-condition discussions by NON-UNION private-sector employees too!',
        dataRows: [
          ['Title VII / ADA / PWFA', '15+ employees; ADA interactive process, no pre-offer med', 'Asking medical/disability questions before conditional offer'],
          ['ADEA (Age 40+)', '20+ employees; OWBPA 21-day (45d group) + 7d revoke', 'Thinking ADEA covers 15+ employers or age 50+ only'],
          ['NLRA Section 7', 'Protects BOTH union & non-union concerted wage talk', 'Enforcing a "pay secrecy" ban on non-union employees'],
        ],
        retrieval: [
          'What exact employer-size thresholds trigger Title VII/ADA/PWFA (15+) versus ADEA/COBRA (20+) versus FMLA (50+) versus WARN (100+)?',
          'Why is a handbook rule forbidding non-union employees from discussing pay unlawful under federal labor law?',
        ],
        transfer: 'Memorize the U.S. HR Threshold Ladder: 15 (Title VII, ADA, GINA, PWFA) -> 20 (ADEA, COBRA) -> 50 (FMLA, ACA ALE) -> 100 (WARN, EEO-1).',
        check: {
          prompt: 'Which federal law protects BOTH union and non-union private-sector employees who discuss their pay and working conditions together?',
          choices: [
            'NLRA Section 7',
            'ADEA age-40 statute',
            'WARN 60-day notice law',
            'COBRA 18-month coverage',
          ],
          answerIndex: 0,
          rationale: 'Section 7 of the National Labor Relations Act guarantees private-sector nonsupervisory employees—union or non-union—the right to protected concerted activity, including discussing wages.',
        },
      },
    ],
  },
];

function buildShrmCpDiagrams(chapters) {
  const specs = [
    {
      id: 'shrm-diag-01',
      unit: 1,
      title: 'SHRM BASK Consultative Decision & Change Leadership Loop',
      altText: 'Four-stage HR consultative loop moving from Root-Cause Discovery (Five Whys & Data) to Ethical & Legal Check, Stakeholder Coalition Building (Kotter/Lewin), and Measured Business ROI (P&L/KPIs).',
      caption: 'Use this four-step SHRM BASK behavioral lens on every Situational Judgment item before selecting an HR action.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="16" y="34" width="142" height="132" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="87" y="60" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">1. Diagnose First</text><text x="87" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Five Whys + Data</text><text x="87" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Skill vs. Process?</text><text x="87" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Listen actively</text><rect x="172" y="34" width="142" height="132" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="243" y="60" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">2. Ethics &amp; Law</text><text x="243" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Need-to-know privacy</text><text x="243" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Zero retaliation</text><text x="243" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Impartial inquiry</text><rect x="328" y="34" width="142" height="132" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="399" y="60" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">3. Co-Design</text><text x="399" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Guiding coalition</text><text x="399" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Collaborate win-win</text><text x="399" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Pilot &amp; adapt</text><rect x="484" y="34" width="140" height="132" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="554" y="60" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">4. Prove ROI</text><text x="554" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Refreeze in KPIs</text><text x="554" y="112" text-anchor="middle" font-size="11" fill="#1e293b">Track P&amp;L impact</text><text x="554" y="136" text-anchor="middle" font-size="11" fill="#1e293b">Scale cleanly</text></svg>',
    },
    {
      id: 'shrm-diag-02',
      unit: 2,
      title: 'People Analytics, Kirkpatrick L&D & Total Rewards Formula Grid',
      altText: 'Three-panel reference displaying Talent Acquisition formulas (Cost-per-Hire and Yield Funnel), Kirkpatrick Levels 1-4 plus Training ROI, and Total Rewards formulas (Compa-Ratio and Range Penetration).',
      caption: 'Anchor recruiting funnels, L&D evaluation levels, and compensation metrics with exact formulas.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="18" y="30" width="188" height="140" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="112" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">Talent Acquisition</text><text x="112" y="88" text-anchor="middle" font-size="11" fill="#1e293b">CPH = (Int + Ext) / Hires</text><text x="112" y="114" text-anchor="middle" font-size="11" fill="#1e293b">Apps = Hires / Prod(Yields)</text><text x="112" y="140" text-anchor="middle" font-size="11" fill="#1e293b">Turnover = Sep / Avg HC</text><rect x="226" y="30" width="188" height="140" rx="8" fill="#ede9fe" stroke="#6d28d9"/><text x="320" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#4c1d95">L&amp;D Kirkpatrick &amp; ROI</text><text x="320" y="88" text-anchor="middle" font-size="11" fill="#1e293b">L1 React -&gt; L2 Learn</text><text x="320" y="114" text-anchor="middle" font-size="11" fill="#1e293b">L3 Behavior -&gt; L4 Results</text><text x="320" y="140" text-anchor="middle" font-size="11" fill="#1e293b">ROI = (Ben - Cost) / Cost</text><rect x="434" y="30" width="188" height="140" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="528" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">Total Rewards</text><text x="528" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Compa = Pay / Midpoint</text><text x="528" y="114" text-anchor="middle" font-size="11" fill="#1e293b">Pen = (Pay-Min)/(Max-Min)</text><text x="528" y="140" text-anchor="middle" font-size="11" fill="#1e293b">Red-Circle -&gt; Lump Sum</text></svg>',
    },
    {
      id: 'shrm-diag-03',
      unit: 3,
      title: 'Ulrich 3-Pillar HR Operating Model & Workforce Planning Matrix',
      altText: 'Architecture chart linking HR Shared Services (Tier 0/1 transactions), Centers of Excellence (specialist design), and embedded HR Business Partners alongside FTE, Markov supply, and ADR resolution ladders.',
      caption: 'Align transactional scale, specialist program design, and embedded business partnering cleanly.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="18" y="30" width="188" height="140" rx="8" fill="#e0f2fe" stroke="#0369a1"/><text x="112" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#0c4a6e">HR Shared Services</text><text x="112" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Tier 0 HRIS Self-Service</text><text x="112" y="114" text-anchor="middle" font-size="11" fill="#1e293b">Payroll &amp; Leave Admin</text><text x="112" y="140" text-anchor="middle" font-size="11" fill="#1e293b">High-volume efficiency</text><rect x="226" y="30" width="188" height="140" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="320" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">Centers of Excellence</text><text x="320" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Total Rewards &amp; L&amp;D</text><text x="320" y="114" text-anchor="middle" font-size="11" fill="#1e293b">Talent Acquisition &amp; DEI</text><text x="320" y="140" text-anchor="middle" font-size="11" fill="#1e293b">EEOC &amp; AI Bias Audits</text><rect x="434" y="30" width="188" height="140" rx="8" fill="#dcfce7" stroke="#15803d"/><text x="528" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#14532d">HR Business Partners</text><text x="528" y="88" text-anchor="middle" font-size="11" fill="#1e293b">Embedded in P&amp;L units</text><text x="528" y="114" text-anchor="middle" font-size="11" fill="#1e293b">Org Design &amp; Succession</text><text x="528" y="140" text-anchor="middle" font-size="11" fill="#1e293b">M&amp;A Culture Integration</text></svg>',
    },
    {
      id: 'shrm-diag-04',
      unit: 4,
      title: 'U.S. Federal Employment-Law Employer-Size Threshold Ladder',
      altText: 'Stepped compliance chart ordering federal HR statutes by employer size: 15+ (Title VII, ADA, GINA, PWFA), 20+ (ADEA age 40+, COBRA), 50+ (FMLA 12mo/1250h/75mi, ACA ALE), and 100+ (WARN 60-day notice, EEO-1) plus universal FLSA & NLRA Section 7.',
      caption: 'Verify employer-size thresholds and universal rules (FLSA, Equal Pay Act, NLRA Sec 7) on every compliance prompt.',
      svg: '<svg viewBox="0 0 640 200" xmlns="http://www.w3.org/2000/svg"><rect width="640" height="200" fill="#f8fafc"/><rect x="16" y="32" width="142" height="136" rx="8" fill="#dbeafe" stroke="#1d4ed8"/><text x="87" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#1e3a8a">15+ Employees</text><text x="87" y="86" text-anchor="middle" font-size="11" fill="#1e293b">Title VII (EEO)</text><text x="87" y="110" text-anchor="middle" font-size="11" fill="#1e293b">ADA &amp; PWFA</text><text x="87" y="134" text-anchor="middle" font-size="11" fill="#1e293b">GINA (Genetic)</text><rect x="172" y="32" width="142" height="136" rx="8" fill="#ede9fe" stroke="#6d28d9"/><text x="243" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#4c1d95">20+ Employees</text><text x="243" y="86" text-anchor="middle" font-size="11" fill="#1e293b">ADEA (Age 40+)</text><text x="243" y="110" text-anchor="middle" font-size="11" fill="#1e293b">OWBPA (21d/45d)</text><text x="243" y="134" text-anchor="middle" font-size="11" fill="#1e293b">COBRA (18/36m)</text><rect x="328" y="32" width="142" height="136" rx="8" fill="#fef3c7" stroke="#b45309"/><text x="399" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#78350f">50+ Employees</text><text x="399" y="86" text-anchor="middle" font-size="11" fill="#1e293b">FMLA (12w/26w)</text><text x="399" y="110" text-anchor="middle" font-size="11" fill="#1e293b">12mo + 1,250h</text><text x="399" y="134" text-anchor="middle" font-size="11" fill="#1e293b">Within 75 miles</text><rect x="484" y="32" width="140" height="136" rx="8" fill="#fee2e2" stroke="#b91c1c"/><text x="554" y="58" text-anchor="middle" font-size="12" font-weight="bold" fill="#7f1d1d">100+ &amp; All</text><text x="554" y="86" text-anchor="middle" font-size="11" fill="#1e293b">WARN (60 days)</text><text x="554" y="110" text-anchor="middle" font-size="11" fill="#1e293b">EEO-1 Report</text><text x="554" y="134" text-anchor="middle" font-size="11" fill="#1e293b">All: FLSA/NLRA</text></svg>',
    },
  ];

  const diagrams = specs.map((s) => ({
    id: s.id,
    chapterId: chapters[s.unit - 1].id,
    domainId: chapters[s.unit - 1].domainId,
    title: s.title,
    altText: s.altText,
    caption: s.caption,
    svg: s.svg,
    decorative: false,
    requiredForComprehension: false,
    textAlternativeComplete: true,
  }));

  const diagramPlacements = specs.map((s, idx) => ({
    id: `shrm-place-${String(idx + 1).padStart(2, '0')}`,
    diagramId: s.id,
    chapterId: chapters[s.unit - 1].id,
    sectionId: chapters[s.unit - 1].sections[0].id,
    position: 'after-intro',
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { SHRM_CP_CHAPTER_SPECS, buildShrmCpDiagrams };

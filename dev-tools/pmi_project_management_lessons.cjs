'use strict';

// Native Learning Library Chapters (5 chapters x 4 sections = 20 sections, 20 inline KCs)
// and 5 text-accessible PM diagrams for PMI Project Management (PMP / CAPM Foundations).

const { unitReferences } = require('./pmi_project_management_blueprint.cjs');

const PMI_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Covers PMI ECO People Part I: Thomas-Kilmann conflict modes, servant leadership and emotional intelligence, Tuckman team development stages, team charters, and motivation/coaching frameworks.',
    objective: 'Lead project teams through conflict, stages of team formation, and performance coaching using servant-leadership principles.',
    sections: [
      {
        heading: '1.1 Conflict Resolution Modes & Root-Cause De-Escalation',
        keyTerms: ['Collaborate / Problem Solve', 'Compromise / Reconcile', 'Smooth / Accommodate', 'Force / Direct', 'Withdraw / Avoid', 'Conflict Escalation'],
        content: 'PMI emphasizes resolving conflict early, privately, and constructively at the lowest possible level. Five classic conflict techniques carry distinct durability trade-offs: Collaborate/Problem Solve analyzes root causes across perspectives to produce a lasting win-win consensus; Compromise/Reconcile asks each side to give up something for a temporary lose-lose settlement; Smooth/Accommodate emphasizes areas of agreement while leaving the root dispute unresolved; Force/Direct imposes one viewpoint rapidly (win-lose, justified only in true safety or legal emergencies); and Withdraw/Avoid postpones engagement to cool tempers without fixing the problem.',
        examples: [
          'Two senior engineers disagree over API architecture; facilitating a structured workshop evaluating both designs against requirements applies Collaborate/Problem Solve.',
          'An emergency data-center fire alarm demands immediate Force/Direct evacuation commands rather than lengthy consensus workshops.',
        ],
        nonExamples: [
          'Escalating a minor sprint-task disagreement straight to the executive sponsor before speaking privately with the two team members violates PMI leadership standards.',
          'Labeling a compromise where both sides sacrifice key priorities as a permanent win-win solution confuses Compromise with Collaborate.',
        ],
        misconception: 'Assuming the project manager should always escalate interpersonal friction to functional managers instead of facilitating direct team problem solving first.',
        dataRows: [
          ['Collaborate (Win-Win)', 'Open root-cause dialogue producing lasting consensus', 'Using Force/Direct when time exists for collaborative analysis'],
          ['Compromise (Lose-Lose)', 'Both sides concede partially for quick partial agreement', 'Mistaking Compromise for true win-win Collaboration'],
          ['Smooth vs. Withdraw', 'Smooth downplays differences; Withdraw retreats/postpones', 'Expecting Smoothing to eliminate an underlying technical defect'],
        ],
        retrieval: [
          'Which conflict resolution mode creates the most durable win-win commitment when sufficient time exists?',
          'In what rare scenario is Force/Direct considered appropriate on a PMI exam?',
        ],
        transfer: 'On PMI conflict questions, prefer private, face-to-face Collaborate/Problem Solve first; reserve Force/Direct strictly for immediate emergencies.',
        check: {
          prompt: 'Two lead developers disagree sharply on whether to adopt a relational or document database for an upcoming release, slowing sprint planning. With two days before commitment, which approach yields the most durable win-win resolution?',
          choices: [
            'Collaborate / Problem Solve',
            'Force / Direct one architecture immediately without gathering team input',
            'Withdraw / Avoid the disagreement until after the software launches',
            'Smooth / Accommodate by hiding technical concerns to keep meetings pleasant',
          ],
          answerIndex: 0,
          rationale: 'Collaborate/Problem Solve brings both viewpoints together to inspect technical requirements objectively and build shared consensus, producing the only durable win-win outcome.',
        },
      },
      {
        heading: '1.2 Servant Leadership, Emotional Intelligence & Situational Leadership',
        keyTerms: ['Servant Leadership', 'Emotional Intelligence (EQ)', 'Self-Awareness', 'Empathy', 'Situational Leadership', 'Impediment Removal'],
        content: 'Modern PMI exams center on Servant Leadership—especially in agile and hybrid environments—where the project manager leads by supporting the team, shielding them from external distractions, removing organizational impediments, and fostering psychological safety rather than issuing command-and-control orders. Emotional Intelligence (EQ) spans four core competencies: Self-Awareness, Self-Management, Social Awareness (empathy), and Relationship Management. Situational leadership adapts style to team maturity—directing newly formed teams with unclear tasks, coaching developing members, supporting capable contributors, and delegating autonomy to mature high-performing teams.',
        examples: [
          'When a finance approval bottleneck stalls a sprint, a servant leader personally clears the procurement sign-off so developers stay focused on building product value.',
          'Noticing a quiet analyst looks stressed during daily stand-ups and checking in privately demonstrates Social Awareness and Empathy.',
        ],
        nonExamples: [
          'Assigning every user story unilaterally to individual developers during sprint planning undermines self-organizing agile teams.',
          'Publicly criticizing a developer\'s missed estimate in front of stakeholders erodes psychological safety and Emotional Intelligence.',
        ],
        misconception: 'Believing servant leadership means being passive or letting team members ignore project constraints, when servant leaders actively protect focus, uphold standards, and clear blockers.',
        dataRows: [
          ['Servant Leader Role', 'Remove blockers, coach growth, shield team from distractions', 'Micromanaging daily task assignments on a self-organizing team'],
          ['Emotional Intelligence', 'Self-awareness, self-management, empathy, relationship skill', 'Reprimanding a struggling team member publicly during a review'],
          ['Situational Tailoring', 'Direct -> Coach -> Support -> Delegate as maturity grows', 'Applying rigid directive orders to a seasoned autonomous team'],
        ],
        retrieval: [
          'How does a servant leader respond when an external department repeatedly interrupts developers with ad-hoc requests mid-sprint?',
          'What are the four core quadrants of Emotional Intelligence?',
        ],
        transfer: 'Choose answers that coach, remove blockers, protect focus, and build psychological safety over command-and-control micromanagement or premature escalation.',
        check: {
          prompt: 'A cross-functional agile team loses four hours per week waiting for security review approvals from an external department. How should a servant leader address this recurring bottleneck?',
          choices: [
            'Clear the organizational impediment',
            'Instruct developers to work unpaid weekends to absorb the approval delay',
            'Assign individual tasks daily and penalize team members for waiting',
            'Escalate immediately to human resources to replace the software engineers',
          ],
          answerIndex: 0,
          rationale: 'A servant leader prioritizes impediment removal—working directly with the external security team to streamline approval workflows so the delivery team maintains steady flow.',
        },
      },
      {
        heading: '1.3 Tuckman Team Development Ladder, Ground Rules & Team Charters',
        keyTerms: ['Forming', 'Storming', 'Norming', 'Performing', 'Adjourning', 'Team Charter'],
        content: 'Bruce Tuckman\'s five-stage team ladder describes predictable group dynamics: Forming (polite orientation, unclear roles, high reliance on PM direction), Storming (friction over authority, approaches, and priorities requiring coaching and mediation), Norming (mutual trust, shared norms, and working agreements emerge), Performing (high-autonomy interdependent unit delivering peak velocity), and Adjourning (celebrating completion, transferring knowledge, and releasing staff cleanly). Teams co-create a Team Charter (social contract) early during Forming to establish shared values, meeting etiquette, communication norms, decision-making rules, and conflict protocols—and note that adding or losing a team member temporarily resets a Performing team back toward Forming or Storming.',
        examples: [
          'Co-authoring a Team Charter during kickoff lets members agree on core working hours, pull-request response times, and how disagreements are settled.',
          'Recognizing that onboarding two new senior architects temporarily nudges a Performing team back into Forming/Storming guides timely coaching.',
        ],
        nonExamples: [
          'Writing the Team Charter secretly by the PM alone and emailing it as a mandate defeats team ownership and buy-in.',
          'Expecting a brand-new Forming team to operate immediately at Performing autonomy without clarifying roles and norms.',
        ],
        misconception: 'Assuming a team passes through Tuckman\'s stages linearly once and never regresses when team membership or scope changes.',
        dataRows: [
          ['Forming -> Storming', 'Polite orientation shifts into role/approach friction', 'Panicking during Storming instead of coaching through norms'],
          ['Norming -> Performing', 'Trust builds into autonomous high-velocity collaboration', 'Micromanaging a mature Performing team with directive rules'],
          ['Team Charter Ownership', 'Co-created collaboratively by the entire team at kickoff', 'PM drafting ground rules unilaterally without team consensus'],
        ],
        retrieval: [
          'What typically happens to a Performing team\'s Tuckman stage when two veteran members depart and three new hires join?',
          'Who should author the Team Charter / ground rules for a new project team?',
        ],
        transfer: 'Spot stage cues quickly: polite/unclear = Forming; clashing over roles = Storming; agreeing on habits = Norming; seamless autonomy = Performing; wrap-up = Adjourning.',
        check: {
          prompt: 'Three weeks into a project, previously polite team members begin clashing openly over coding standards, meeting lengths, and decision authority. Which Tuckman stage is the team experiencing?',
          choices: [
            'Storming',
            'Adjourning as members release resources and archive project files',
            'Performing with autonomous high-trust interdependent delivery',
            'Forming where members first introduce themselves politely in kickoff',
          ],
          answerIndex: 0,
          rationale: 'Storming is characterized by friction over working methods, roles, and authority as polite initial boundaries give way; coaching and revisiting the Team Charter guide the team into Norming.',
        },
      },
      {
        heading: '1.4 Motivation Theories & Team Performance Coaching',
        keyTerms: ['Herzberg Hygiene vs. Motivators', 'Maslow Hierarchy', 'McGregor Theory X/Y', 'McClelland Three Needs', 'Expectancy Theory', 'T-Shaped Skills'],
        content: 'PMI links motivation science directly to team retention and performance. Herzberg\'s Two-Factor Theory separates Hygiene Factors (pay, job security, safe working conditions—whose absence causes dissatisfaction, yet raising them alone does not sustain high motivation) from Motivating Agents (achievement, recognition, meaningful growth, autonomy). Maslow\'s Hierarchy progresses from physiological/safety through belonging and esteem to self-actualization; McGregor contrasts Theory X (micromanagement assuming workers avoid effort) with Theory Y (empowerment assuming people seek responsibility); McClelland highlights Achievement, Affiliation, and Power; and Vroom\'s Expectancy Theory ties effort to expected performance and valued rewards. Cross-training builds T-shaped generalizing specialists (deep in one skill, broad across adjacent skills) to prevent single-person bottlenecks.',
        examples: [
          'Pairing a database specialist with a frontend developer to cross-train builds T-shaped resilience so vacations never halt deployments.',
          'Providing challenging ownership and public peer recognition activates Herzberg Motivators once fair pay Hygiene factors are satisfied.',
        ],
        nonExamples: [
          'Relying solely on punitive overtime mandates (Theory X) to boost creative software quality destroys intrinsic motivation.',
          'Assuming a clean office desk (Hygiene factor) alone will spark sustained innovative performance without growth or recognition.',
        ],
        misconception: 'Thinking salary increases alone are Herzberg Motivators, when Herzberg explicitly classifies base pay and working conditions as Hygiene Factors.',
        dataRows: [
          ['Herzberg Two-Factor', 'Hygiene prevents dissatisfaction; Motivators drive excellence', 'Calling base pay or office lighting a Herzberg Motivator'],
          ['Theory X vs. Theory Y', 'X = command/control distrust; Y = self-motivated empowerment', 'Applying Theory X policing to skilled knowledge workers'],
          ['T-Shaped Specialists', 'Deep core craft + broad adjacent skills eliminating silos', 'Keeping one isolated specialist as a single point of failure'],
        ],
        retrieval: [
          'Under Herzberg\'s Two-Factor Theory, why does fixing a Hygiene Factor eliminate complaints without guaranteeing peak motivation?',
          'How do T-shaped team members reduce schedule risk on agile and hybrid projects?',
        ],
        transfer: 'Connect people problems to empowering fixes: skill bottlenecks -> mentoring/T-shaped cross-training; morale drops -> Herzberg Motivators & recognition; distrust -> Theory Y autonomy.',
        check: {
          prompt: 'Under Herzberg\'s Two-Factor Theory, a project team receives fair market pay and safe workspaces yet still shows low engagement. Which lever acts as a true Motivating Agent rather than a Hygiene Factor?',
          choices: [
            'Meaningful autonomy and recognition',
            'Upgrading office air-conditioning ducts and parking lot lighting',
            'Adjusting base payroll cycle dates from biweekly to semimonthly',
            'Publishing stricter daily badge-swipe attendance policy memos',
          ],
          answerIndex: 0,
          rationale: 'Herzberg classifies working conditions, base pay, and company policies as Hygiene Factors; genuine Motivating Agents include meaningful work, autonomy, achievement, growth, and recognition.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Covers PMI ECO People Part II: empowering self-organizing teams, virtual/hybrid collaboration, communication channel math, stakeholder analysis matrices, and win-win negotiation.',
    objective: 'Engage diverse stakeholders, calculate and manage communication complexity, and empower distributed teams effectively.',
    sections: [
      {
        heading: '2.1 Empowering Cross-Functional Teams, Impediment Removal & Mentoring',
        keyTerms: ['Self-Organizing Team', 'Decision Autonomy', 'Training Gap Assessment', 'Knowledge Transfer', 'Psychological Safety', 'Coaching vs. Directing'],
        content: 'High-performing project teams are empowered to make day-to-day technical and task estimates closest to the work. When a team member lacks a required technical skill, PMI favors root-cause skill-gap assessment followed by targeted training, mentoring, or pair programming rather than immediately replacing the worker. Effective project managers clarify decision boundaries (e.g., team owns architecture/sprint tasking while sponsor owns budget/charter), track organizational impediments on a visible impediment log, and protect psychological safety so bad news surfaces early while fixes are still cheap.',
        examples: [
          'Discovering a junior tester lacks automated Playwright skills and arranging a 2-day workshop plus senior pairing closes the gap sustainably.',
          'Logging a slow vendor sandbox provisioning process on the impediment log and resolving it with IT Ops restores sprint velocity.',
        ],
        nonExamples: [
          'Asking HR to fire a dedicated team member immediately after one unfamiliar cloud-tool mistake skips training and coaching.',
          'Hiding an early technical risk from the sponsor until the milestone slips destroys trust and removes recovery options.',
        ],
        misconception: 'Assuming the project manager must personally solve every technical design problem instead of empowering domain experts on the team to decide.',
        dataRows: [
          ['Skill Gap Response', 'Assess exact gap -> train, mentor, or pair-program', 'Demanding immediate replacement before offering coaching'],
          ['Empowerment Boundary', 'Team owns task execution/estimates; PM removes blockers', 'PM estimating story points unilaterally without developers'],
          ['Psychological Safety', 'Encourage early risk candor without fear of blame', 'Punishing team members who flag schedule slippage early'],
        ],
        retrieval: [
          'When a capable team member struggles with a newly introduced framework, what should a PM do first?',
          'Who should estimate task durations and agile story points on an empowered project team?',
        ],
        transfer: 'Empower first: let the people doing the work estimate it, coach skill gaps before replacing staff, and surface risks candidly.',
        check: {
          prompt: 'A skilled backend developer assigned to a cloud migration struggles with an unfamiliar container orchestration tool, causing two missed sprint tasks. What is the best first action for the project manager?',
          choices: [
            'Arrange targeted training or pairing',
            'Request immediate termination from the functional director today',
            'Reassign all container work secretly without telling the developer',
            'Report the developer as non-compliant in the executive steering deck',
          ],
          answerIndex: 0,
          rationale: 'PMI emphasizes diagnosing skill gaps constructively and providing targeted training, coaching, or peer pairing to build team capability before considering reassignment.',
        },
      },
      {
        heading: '2.2 Virtual Teams, Colocation & Communication Channel Math',
        keyTerms: ['n(n - 1) / 2 Channels', 'Colocation / Osmotic Comm', 'Push / Pull / Interactive', 'Information Radiator', 'Time-Zone Overlap', 'Communications Mgmt Plan'],
        content: 'Project managers spend up to 90% of their time communicating. Total bilateral communication channels grow quadratically via n(n - 1) / 2 (so 10 stakeholders have 45 channels, and adding 2 more raises channels to 66—an increase of 21!). Co-located teams benefit from osmotic communication (overhearing helpful context naturally), whereas virtual/distributed teams require intentional tooling: shared video stand-ups during overlapping core hours, visible digital information radiators (Kanban boards, burndown charts), and an explicit Communications Management Plan specifying Push (emails/memos), Pull (wikis/intranets for large datasets), and Interactive (live calls/workshops for complex alignment) methods.',
        examples: [
          'Adding 2 stakeholders to an existing 10-person project increases bilateral channels from 10*9/2 = 45 to 12*11/2 = 66 (+21 channels).',
          'Using interactive video workshops rather than long email chains resolves ambiguous scope requirements across London and Austin teams rapidly.',
        ],
        nonExamples: [
          'Scheduling mandatory daily stand-ups at 02:00 local time for overseas engineers burns out virtual teams instead of rotating or finding core overlap windows.',
          'Emailing a 400-page specification PDF weekly (Push) instead of hosting a searchable living wiki (Pull) buries stakeholders in noise.',
        ],
        misconception: 'Assuming adding 2 people to a 10-person project adds only 2 communication channels rather than applying n(n - 1) / 2 (which adds 21 channels).',
        dataRows: [
          ['Channel Formula', 'Channels = n(n - 1) / 2 (always include the PM in n!)', 'Forgetting to include the PM in n or assuming linear growth'],
          ['Push / Pull / Interactive', 'Interactive = live alignment; Pull = self-serve wiki; Push = alert', 'Using one-way Push email to resolve contentious scope conflicts'],
          ['Virtual Team Norms', 'Core overlap hours, video on, shared digital Kanban radiator', 'Excluding remote teammates from hallway whiteboard decisions'],
        ],
        retrieval: [
          'How many communication channels exist among 8 stakeholders, and how many NEW channels appear when 2 more join?',
          'When is Pull communication preferred over Push or Interactive communication?',
        ],
        transfer: 'Verify whether n already includes the PM before computing n(n-1)/2, and match medium to ambiguity: high ambiguity -> Interactive; large reference docs -> Pull.',
        check: {
          prompt: 'A project currently has 8 total stakeholders (including the project manager). Two new regulatory stakeholders are added. How many ADDITIONAL communication channels are created?',
          choices: [
            '17 new communication channels',
            '2 new communication channels added linearly across the team',
            '45 new communication channels spanning every regulatory office',
            '28 new communication channels replacing the prior eight-person mesh',
          ],
          answerIndex: 0,
          rationale: 'Before adding the two stakeholders: 8(7)/2 = 28 channels. With 10 stakeholders: 10(9)/2 = 45 channels. The net increase is 45 - 28 = 17 additional channels.',
        },
      },
      {
        heading: '2.3 Stakeholder Identification, Power/Interest Grid & Engagement Matrix',
        keyTerms: ['Stakeholder Register', 'Power/Interest Grid', 'Manage Closely', 'Keep Satisfied', 'Engagement Assessment Matrix', 'Progressive Elaboration'],
        content: 'Stakeholder identification begins at project initiation (Charter) and continues iteratively throughout the entire lifecycle whenever new regulators, vendors, or user groups appear. The Stakeholder Register logs roles, expectations, influence, and classification. The Power/Interest Grid guides effort: High Power + High Interest = Manage Closely; High Power + Low Interest = Keep Satisfied; Low Power + High Interest = Keep Informed; Low Power + Low Interest = Monitor. The Stakeholder Engagement Assessment Matrix maps each stakeholder\'s Current (C) versus Desired (D) engagement across five states—Unaware, Resistant, Neutral, Supportive, and Leading—so the Stakeholder Engagement Plan targets exact gaps.',
        examples: [
          'A skeptical compliance director with High Power and High Interest belongs in Manage Closely, transitioning from Resistant (C) to Supportive (D) via early walkthroughs.',
          'Updating the Stakeholder Register immediately when a newly hired VP joins mid-project prevents late surprise scope rejections.',
        ],
        nonExamples: [
          'Treating stakeholder identification as a one-time Week 1 checklist misses mid-project leadership or regulatory changes.',
          'Ignoring a Resistant High-Power stakeholder hoping they stay quiet invites project cancellation near launch.',
        ],
        misconception: 'Confusing the Communications Management Plan (what/when/how info flows) with the Stakeholder Engagement Plan (tailored strategies to build support and overcome resistance).',
        dataRows: [
          ['Power/Interest Grid', 'Hi/Hi = Manage Closely; Hi/Lo = Keep Satisfied; Lo/Hi = Inform', 'Putting a High-Power/Low-Interest CFO into Monitor only'],
          ['Engagement Matrix (C->D)', 'Unaware -> Resistant -> Neutral -> Supportive -> Leading', 'Ignoring Resistant stakeholders instead of engaging proactively'],
          ['Register Timing', 'Created during Initiation and updated continuously all lifecycle', 'Freezing the Stakeholder Register permanently after Charter sign-off'],
        ],
        retrieval: [
          'How should a PM treat a stakeholder with High Power and Low Interest versus Low Power and High Interest?',
          'What is the difference between the Stakeholder Register and the Stakeholder Engagement Plan?',
        ],
        transfer: 'Whenever a new or upset stakeholder appears mid-project: FIRST update the Stakeholder Register, analyze their power/interest/concerns, and tailor the Stakeholder Engagement Plan.',
        check: {
          prompt: 'Midway through a hospital IT upgrade, a newly appointed Chief Nursing Officer with High Power and High Interest expresses skepticism about workflow changes. Which Power/Interest quadrant guides the PM\'s engagement?',
          choices: [
            'Manage Closely',
            'Monitor with minimal automated monthly status digests',
            'Keep Informed through one-way newsletter blasts without meetings',
            'Exclude from the Stakeholder Register until deployment completes',
          ],
          answerIndex: 0,
          rationale: 'Stakeholders possessing both High Power and High Interest fall into the Manage Closely quadrant, requiring active collaboration, tailored engagement, and early alignment.',
        },
      },
      {
        heading: '2.4 Negotiation, Shared Vision & Vendor/Stakeholder Alignment',
        keyTerms: ['Interest-Based Negotiation', 'Shared Project Vision', 'BATNA', 'Consensus Techniques', 'Fist of Five / Roman Voting', 'Active Listening'],
        content: 'Project managers negotiate continuously—securing functional resources, aligning conflicting sponsor priorities, and finalizing vendor SLAs—often without direct hierarchical authority over contributors. Effective PMI negotiation focuses on underlying interests rather than rigid positions, uses objective market/schedule data, clarifies Best Alternative to a Negotiated Agreement (BATNA), and aligns parties around the shared project vision. Inside agile and hybrid ceremonies, lightweight consensus techniques like Fist of Five, Roman Voting, and Dot Voting gauge alignment rapidly while active listening verifies mutual understanding before documenting agreements.',
        examples: [
          'Demonstrating how sharing a senior architect 50% for four weeks unlocks a shared company compliance milestone wins functional-manager support through mutual interest.',
          'Using Fist of Five voting after a design review surfaces a hesitant "2" vote immediately so concerns are addressed before work starts.',
        ],
        nonExamples: [
          'Demanding functional staff with threats to complain to the CEO damages long-term matrix partnerships.',
          'Assuming silence in a virtual meeting equals enthusiastic agreement without checking consensus explicitly.',
        ],
        misconception: 'Thinking a project manager in a balanced or weak matrix can simply order functional managers to release staff without negotiating priorities.',
        dataRows: [
          ['Interest-Based Negotiating', 'Focus on shared business goals & objective schedule evidence', 'Positional ultimatums threatening functional managers'],
          ['Fist of Five / Dot Voting', 'Fast visible consensus checks surfacing silent objections', 'Treating muted-mic silence as full stakeholder sign-off'],
          ['Matrix Resource Acquisition', 'Negotiate skills/dates collaboratively with functional leads', 'Assuming PM holds direct hiring/firing authority in a weak matrix'],
        ],
        retrieval: [
          'How should a PM in a balanced matrix secure a scarce specialist controlled by a busy functional manager?',
          'Why is Fist of Five voting superior to assuming silence means consensus during a remote workshop?',
        ],
        transfer: 'In matrix resource and stakeholder disputes, negotiate around shared organizational value using objective data—never threaten or bypass functional managers prematurely.',
        check: {
          prompt: 'In a balanced matrix organization, a functional manager hesitates to assign a senior QA analyst needed for an upcoming critical-path integration test. What is the most effective PMI negotiation approach?',
          choices: [
            'Negotiate using objective schedule data',
            'Order the QA analyst directly to ignore functional assignments',
            'Escalate straight to the board of directors before holding a discussion',
            'Skip integration testing completely to avoid asking for QA time',
          ],
          answerIndex: 0,
          rationale: 'In a balanced matrix, functional managers control staff allocation; collaborating with objective critical-path dates and shared business priorities builds win-win resource agreements.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Covers PMI ECO Process Part I: predictive/agile/hybrid lifecycle selection, Project Charter, WBS and integrated change control, CPM/PERT scheduling, and Scrum/Kanban delivery metrics.',
    objective: 'Tailor project lifecycles, control scope baselines, calculate critical paths and PERT estimates, and manage iterative Scrum/Kanban flow.',
    sections: [
      {
        heading: '3.1 Predictive, Iterative, Incremental, Agile & Hybrid Lifecycle Selection',
        keyTerms: ['Predictive (Waterfall)', 'Iterative Delivery', 'Incremental Delivery', 'Agile (Adaptive)', 'Hybrid Lifecycle', 'Stacey Complexity Matrix'],
        content: 'PMI rejects one-size-fits-all methodology: teams tailor lifecycles to requirements certainty and rate of change. Predictive (plan-driven) lifecycles fit well-understood, stable scope with high cost of change (such as bridge construction or fixed regulatory filings). Iterative lifecycles refine a solution through repeated feedback loops; Incremental lifecycles deliver usable product slices frequently for speed; Agile (adaptive) combines BOTH iterative refinement and frequent incremental releases for high-uncertainty, rapidly evolving software/R&D. Hybrid lifecycles blend predictive fixed milestones (e.g., hardware procurement or regulatory compliance gates) with agile sprints for software customization.',
        examples: [
          'Constructing a hospital wing (predictive fixed blueprint) while building its custom patient check-in app in 2-week sprints (agile) exemplifies a Hybrid lifecycle.',
          'Using an Agile lifecycle when customer requirements evolve weekly after seeing live prototypes cuts rework waste.',
        ],
        nonExamples: [
          'Forcing rigid 18-month upfront predictive specifications onto an experimental AI product whose market requirements change monthly.',
          'Attempting unstructured 1-week agile sprints to pour cured concrete foundations with fixed structural engineering specs.',
        ],
        misconception: 'Assuming Agile means zero planning or documentation, when Agile relies on continuous progressive planning (roadmaps, release plans, sprint plans) and just-enough documentation.',
        dataRows: [
          ['Predictive vs. Agile', 'Predictive = stable scope/fixed plan; Agile = high change/short cycles', 'Using rigid Waterfall when customer needs evolve every sprint'],
          ['Iterative vs. Incremental', 'Iterative = feedback accuracy; Incremental = frequent speed/slices', 'Confusing single-delivery iterative loops with frequent incremental ship'],
          ['Hybrid Sweet Spot', 'Combines predictive hardware/compliance gates + agile software sprints', 'Assuming a project must be 100% pure Waterfall or 100% pure Scrum'],
        ],
        retrieval: [
          'What distinguishes a Hybrid lifecycle from pure Predictive or pure Agile delivery?',
          'How does Agile combine both Iterative and Incremental characteristics?',
        ],
        transfer: 'Match lifecycle to requirement uncertainty: stable/fixed -> Predictive; fast-changing/exploratory -> Agile; mixed hardware/compliance + software -> Hybrid.',
        check: {
          prompt: 'A manufacturer is installing standardized robotic assembly hardware on a fixed factory schedule while simultaneously developing custom analytics dashboards whose user requirements evolve after each demo. Which lifecycle fits best?',
          choices: [
            'Hybrid delivery approach',
            'Pure Predictive waterfall locking every dashboard screen 12 months early',
            'Pure Ad-hoc execution with zero schedule milestones or backlog',
            'Pure Operational maintenance bypassing formal project chartering',
          ],
          answerIndex: 0,
          rationale: 'A Hybrid lifecycle cleanly pairs predictive milestone control for fixed hardware installation with agile iterative sprints for the evolving analytics dashboards.',
        },
      },
      {
        heading: '3.2 Project Charter, WBS, Scope Baseline & Integrated Change Control',
        keyTerms: ['Project Charter', 'Work Breakdown Structure (WBS)', 'Scope Baseline', 'Scope Creep vs. Gold Plating', 'Perform Integrated Change Control', 'Change Control Board (CCB)'],
        content: 'The Project Charter—issued by the project sponsor—formally authorizes the project\'s existence and grants the project manager authority to apply organizational resources. On predictive projects, the Scope Baseline comprises three exact artifacts: the Project Scope Statement, the Work Breakdown Structure (WBS—100% hierarchical decomposition of deliverables down to Work Packages), and the WBS Dictionary. Unapproved scope additions create Scope Creep (external/client drift) or Gold Plating (team adding unrequested "extras"). Every baseline change must flow through Perform Integrated Change Control: document a Change Request, analyze impact across scope/schedule/cost/quality/risk, submit to the Change Control Board (CCB) for approval/rejection, update baselines if approved, and communicate to stakeholders.',
        examples: [
          'When a client verbally asks a developer to add an extra export button during a demo, the PM logs a formal Change Request and analyzes schedule/cost impact BEFORE doing the work.',
          'Decomposing 100% of project deliverables into noun-based Work Packages inside the WBS prevents hidden unbudgeted tasks.',
        ],
        nonExamples: [
          'Implementing a sponsor\'s casual hallway feature request immediately without evaluating cost/schedule impact or logging a Change Request.',
          'Allowing a developer to add an unrequested animated dashboard "to delight the client" (Gold Plating), introducing untested bugs and schedule slip.',
        ],
        misconception: 'Thinking a project manager should immediately reject or immediately implement a change request—PMI ALWAYS requires logging the request and analyzing cross-constraint impact first!',
        dataRows: [
          ['Scope Baseline Trio', 'Scope Statement + WBS + WBS Dictionary (100% Rule)', 'Equating the Requirements Traceability Matrix with the Scope Baseline'],
          ['Change Control Sequence', 'Log CR -> Analyze Impact -> CCB Decision -> Update Baselines -> Inform', 'Implementing or rejecting a change before evaluating impact'],
          ['Gold Plating Trap', 'Unrequested team "bonuses" add cost/risk with zero approved value', 'Praising developers for slipping unapproved extra features into releases'],
        ],
        retrieval: [
          'What three exact documents make up the Predictive Scope Baseline?',
          'When a stakeholder asks for a new feature mid-project on a predictive project, what must the PM do FIRST?',
        ],
        transfer: 'Golden PMI Change Rule: Never build unapproved changes, never auto-reject without analysis—ALWAYS document the CR, assess integrated impact, and route through CCB.',
        check: {
          prompt: 'During a predictive software rollout, a key customer asks a developer directly to add a new custom report not in the approved scope baseline. What should the project manager do first?',
          choices: [
            'Log a change request and assess impact',
            'Tell the developer to build the report quietly over the weekend',
            'Reject the customer\'s request immediately without evaluating its value',
            'Update the project charter unilaterally and increase the contingency budget',
          ],
          answerIndex: 0,
          rationale: 'Under Perform Integrated Change Control, every proposed baseline change must be documented as a formal Change Request and analyzed for scope, schedule, cost, and risk impact before CCB review.',
        },
      },
      {
        heading: '3.3 Critical Path Method (CPM), Float, PERT Three-Point & Compression',
        keyTerms: ['Critical Path (Zero Float)', 'Total Float vs. Free Float', 'PERT Beta (O+4M+P)/6', 'Standard Deviation (P-O)/6', 'Crashing vs. Fast Tracking', 'Resource Leveling vs. Smoothing'],
        content: 'The Critical Path is the longest path through a network diagram determining the shortest possible project duration—activities on the critical path normally have Total Float = 0 (Float = LS - ES = LF - EF). Total Float is how long an activity can slip without delaying the project end date; Free Float is how long it can slip without delaying the next activity\'s Early Start. PERT three-point Beta estimating computes Expected Duration E = (O + 4M + P) / 6 and Standard Deviation SD = (P - O) / 6 (triangular uses (O + M + P) / 3). Schedule compression uses two distinct levers: Crashing adds cost/resources to critical-path tasks (increases cost, minimal rework risk), while Fast Tracking runs normally sequential critical-path activities in parallel (adds rework and risk, minimal direct cost). Resource Leveling resolves overallocation even if it extends the critical path, whereas Resource Smoothing stays strictly within existing float.',
        examples: [
          'For Optimistic = 6 days, Most Likely = 12 days, Pessimistic = 24 days, PERT Beta mean is (6 + 48 + 24)/6 = 13 days with SD = (24 - 6)/6 = 3 days.',
          'Adding a second crane to shorten a critical-path steel erection task at higher cost is Crashing.',
        ],
        nonExamples: [
          'Paying overtime to crash a non-critical activity that already has 10 days of float wastes money without moving the project finish date by a single day.',
          'Applying Resource Smoothing when an overallocation occurs on a zero-float critical-path task fails because Smoothing cannot extend the end date.',
        ],
        misconception: 'Thinking Crashing and Fast Tracking apply equally to any task, when compressing schedule ONLY works on Critical Path activities!',
        dataRows: [
          ['PERT Beta vs. Triangular', 'Beta = (O+4M+P)/6, SD = (P-O)/6; Triangular = (O+M+P)/3', 'Using (O+M+P)/3 when a problem specifies Beta PERT weighting'],
          ['Crashing vs. Fast Tracking', 'Crashing = adds cost (on CP); Fast Tracking = parallel + rework risk', 'Crashing a non-critical task with 8 days of float (zero date gain)'],
          ['Leveling vs. Smoothing', 'Leveling CAN extend end date; Smoothing stays strictly within float', 'Assuming Resource Smoothing fixes overallocated zero-float tasks'],
        ],
        retrieval: [
          'What is the PERT Beta expected duration and standard deviation for O = 6, M = 12, P = 24?',
          'Why does Crashing a non-critical task with 5 days of float fail to shorten the overall project schedule?',
        ],
        transfer: 'Verify critical-path membership before compressing; pair Crashing -> higher cost, Fast Tracking -> parallel/rework risk, Leveling -> may lengthen schedule, Smoothing -> within float.',
        check: {
          prompt: 'A critical-path task has an Optimistic estimate of 6 days, Most Likely of 12 days, and Pessimistic of 24 days. Using the PERT Beta distribution, what are the expected duration and standard deviation?',
          choices: [
            '13 days; SD = 3 days',
            '14 days expected duration with a standard deviation of 6 days',
            '12 days expected duration with a standard deviation of 4 days',
            '15 days expected duration with a standard deviation of 9 days',
          ],
          answerIndex: 0,
          rationale: 'PERT Beta mean = (O + 4M + P) / 6 = (6 + 48 + 24) / 6 = 78 / 6 = 13 days, and standard deviation SD = (P - O) / 6 = (24 - 6) / 6 = 3 days.',
        },
      },
      {
        heading: '3.4 Scrum Events, Backlog Prioritization, Velocity, Burndown & Kanban WIP',
        keyTerms: ['Product Owner vs. Scrum Master', 'Definition of Done (DoD)', 'Sprint Review vs. Retrospective', 'Velocity & Burndown', 'Kanban WIP Limits', 'Lead Time vs. Cycle Time'],
        content: 'In Scrum, accountability splits cleanly across three roles: the Product Owner maximizes product value and owns/prioritizes the Product Backlog; Developers self-organize to build a "Done" Increment meeting the shared Definition of Done (DoD); and the Scrum Master coaches Scrum practices and clears impediments. Five timeboxed events create cadence: the Sprint (<= 1 month), Sprint Planning, Daily Scrum (15-min Developer sync—not a status report to the PM!), Sprint Review (inspecting the working Increment with stakeholders for product feedback), and Sprint Retrospective (inspecting team process for continuous improvement). Velocity averages completed story points per sprint to forecast release dates (never used to pit two teams against each other!), Burndown charts track remaining work, and Kanban visualizes flow while capping Work In Progress (WIP) via Little\'s Law to slash Cycle Time.',
        examples: [
          'With an average team velocity of 30 story points/sprint and 180 points remaining in the release backlog, release completion forecasts cleanly at 180 / 30 = 6 sprints.',
          'Raising a recurring testing bottleneck during the Sprint Retrospective leads to adding an automated CI check in the next sprint.',
        ],
        nonExamples: [
          'Using the 15-minute Daily Scrum as a 45-minute executive status interrogation violates Scrum\'s Developer-owned synchronization purpose.',
          'Comparing Team Alpha\'s 50-point velocity against Team Beta\'s 35-point velocity to judge productivity fails because story points are strictly relative per team.',
        ],
        misconception: 'Confusing Sprint Review (inspecting the PRODUCT with stakeholders) with Sprint Retrospective (inspecting TEAM PROCESS internally).',
        dataRows: [
          ['Review vs. Retrospective', 'Review = Product demo + stakeholders; Retro = Team process', 'Holding a stakeholder product demo inside the Sprint Retrospective'],
          ['Product Owner Role', 'Sole authority ordering Product Backlog by business value', 'Scrum Master reprioritizing the Product Backlog unilaterally'],
          ['Kanban WIP Limits', 'Restrict concurrent work to uncover bottlenecks & cut Cycle Time', 'Starting 12 parallel tasks simultaneously to look "busy"'],
        ],
        retrieval: [
          'Who holds sole authority to order and reprioritize items inside the Scrum Product Backlog?',
          'How does a Sprint Review differ from a Sprint Retrospective?',
        ],
        transfer: 'Lock agile role boundaries: PO = Product value/backlog; Developers = How/estimates/DoD; Scrum Master = Process coach/blockers; Review = Product; Retro = Process.',
        check: {
          prompt: 'During a Scrum sprint, a team realizes its automated code-review handoff consistently delays QA testing by two days. Which timeboxed Scrum event is specifically designed for the team to inspect and improve this internal process?',
          choices: [
            'Sprint Retrospective',
            'Sprint Review demonstrating the increment to external customers',
            'Daily Scrum strictly limited to a 15-minute developer sync',
            'Product Backlog Refinement decomposing future business epics',
          ],
          answerIndex: 0,
          rationale: 'The Sprint Retrospective concludes each sprint so the Scrum team inspects its own people, processes, and tools and commits to actionable improvements for the next sprint.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Covers PMI ECO Process Part II: Earned Value Management (EVM) formulas, Quality Assurance/Control & COQ, Risk EMV/reserves/responses, procurement contracts (FFP/T&M/CPIF/PTA), and formal closure.',
    objective: 'Compute Earned Value health forecasts, analyze quality and risk quantitatively, select optimal contract structures, and execute formal project closure.',
    sections: [
      {
        heading: '4.1 Earned Value Management (CV, SV, CPI, SPI, EAC, ETC, VAC, TCPI)',
        keyTerms: ['PV / EV / AC / BAC', 'CV & SV', 'CPI & SPI', 'EAC = BAC / CPI', 'ETC & VAC', 'TCPI'],
        content: 'Earned Value Management (EVM) integrates scope, schedule, and cost objectively using three baselines: Planned Value (PV—budgeted cost of work scheduled), Earned Value (EV—budgeted cost of work actually completed), and Actual Cost (AC—real money spent). Key variances and indices always put EV first: Cost Variance CV = EV - AC (negative = over budget); Schedule Variance SV = EV - PV (negative = behind schedule); Cost Performance Index CPI = EV / AC (< 1.0 = over budget); Schedule Performance Index SPI = EV / PV (< 1.0 = behind schedule). Forecasting uses Estimate at Completion: typical continuing CPI gives EAC = BAC / CPI; one-time atypical variance gives EAC = AC + (BAC - EV); combined CPI and SPI gives EAC = AC + (BAC - EV) / (CPI * SPI). Remaining funds needed are ETC = EAC - AC, final variance is VAC = BAC - EAC, and required future cost efficiency is TCPI = (BAC - EV) / (BAC - AC).',
        examples: [
          'With BAC = $200k, EV = $80k, AC = $100k, PV = $90k: CV = -$20k, SV = -$10k, CPI = 0.80, SPI = 0.89, typical EAC = $200k / 0.80 = $250k, ETC = $150k, VAC = -$50k, TCPI = 120k / 100k = 1.20.',
          'CPI = 1.15 and SPI = 0.85 diagnose a project that is UNDER budget yet BEHIND schedule.',
        ],
        nonExamples: [
          'Computing CPI as AC / EV instead of EV / AC inverts the ratio and flips over-budget projects to look under-budget.',
          'Using atypical EAC = AC + (BAC - EV) when a permanent structural labor rate increase will persist through project completion.',
        ],
        misconception: 'Thinking a project with AC < PV is automatically under budget, when spending less than planned simply because work is behind schedule can still yield CPI < 1.0 if EV < AC.',
        dataRows: [
          ['EV Always First!', 'CV = EV - AC; SV = EV - PV; CPI = EV / AC; SPI = EV / PV', 'Computing AC - EV or PV / EV and misreading project health'],
          ['Typical vs. Atypical EAC', 'Typical = BAC / CPI; Atypical = AC + (BAC - EV)', 'Using typical BAC/CPI for a strictly one-time non-recurring spike'],
          ['TCPI (> 1.0 = Harder)', 'TCPI = (BAC - EV) / (BAC - AC) = Work Left / Money Left', 'Assuming TCPI = 1.25 means the project has 25% spare budget'],
        ],
        retrieval: [
          'If BAC = $200,000, EV = $80,000, and AC = $100,000, what are CPI, typical EAC, ETC, and TCPI?',
          'What does CPI = 0.85 paired with SPI = 1.12 tell a sponsor immediately?',
        ],
        transfer: 'Put EV first on every variance/index (negative variance or index < 1.0 = bad!), check whether variance is typical or atypical for EAC, and read TCPI as Work Left / Funds Left.',
        check: {
          prompt: 'A software project has BAC = $200,000, Earned Value (EV) = $80,000, and Actual Cost (AC) = $100,000. Assuming current cost efficiency continues through completion, what is the Estimate at Completion (EAC)?',
          choices: [
            '$250,000',
            '$220,000 assuming all remaining work executes at original budget',
            '$160,000 projecting a $40,000 final budget surplus at closure',
            '$180,000 subtracting current cost variance directly from BAC',
          ],
          answerIndex: 0,
          rationale: 'CPI = EV / AC = $80,000 / $100,000 = 0.80. When current cost performance continues (typical variance), EAC = BAC / CPI = $200,000 / 0.80 = $250,000.',
        },
      },
      {
        heading: '4.2 Quality Assurance vs. Quality Control, Cost of Quality & Seven Basic Tools',
        keyTerms: ['Manage Quality (QA)', 'Control Quality (QC)', 'Prevention over Inspection', 'Cost of Quality (COQ)', 'Pareto 80/20 Chart', 'Control Chart (Rule of 7)'],
        content: 'PMI stresses "prevention over inspection" because preventing defects costs far less than catching and reworking them later. Manage Quality (Quality Assurance / QA) is process-oriented—auditing whether the team follows sound processes to prevent defects—whereas Control Quality (QC) is deliverable-oriented—inspecting outputs to verify they meet acceptance criteria. Cost of Quality (COQ) splits into Cost of Conformance (Prevention: training, equipment + Appraisal: testing, inspections) and Cost of Nonconformance (Internal Failure: scrap, rework before delivery + External Failure: warranty claims, recalls, lost reputation). Key quality tools include Fishbone/Ishikawa diagrams (root cause), Pareto charts (80/20 vital few causes), Histograms, Scatter diagrams (correlation), and Control Charts (tracking stability between Upper/Lower Control Limits, where 7 consecutive points on one side of the mean trigger the Rule of Seven out-of-control alert).',
        examples: [
          'Plotting defect frequencies on a Pareto chart reveals 82% of production bugs stem from just 2 legacy modules, focusing remediation cleanly.',
          'Spotting 7 consecutive sample measurements above the mean on a Control Chart—even inside control limits—triggers a Rule of Seven investigation.',
        ],
        nonExamples: [
          'Confusing Quality Assurance (auditing the manufacturing process) with Quality Control (inspecting finished widgets at the loading dock).',
          'Classifying customer warranty recalls as Cost of Conformance instead of External Failure Cost of Nonconformance.',
        ],
        misconception: 'Assuming a process is "in control" as long as data points stay inside Specification Limits, when statistical control requires staying inside tighter Control Limits without triggering a Rule of Seven trend.',
        dataRows: [
          ['QA vs. QC', 'QA (Manage Quality) = Process audits; QC = Deliverable inspection', 'Calling unit testing of finished deliverables Quality Assurance'],
          ['Cost of Quality (COQ)', 'Conformance = Prevent/Appraise; Nonconformance = Internal/External', 'Grouping field warranty recalls under Appraisal Conformance cost'],
          ['Control vs. Spec Limits', 'Control limits = process voice (+/-3 SD); Spec limits = customer', 'Ignoring 7 points in a row above the mean inside control limits'],
        ],
        retrieval: [
          'How do Quality Assurance (Manage Quality) and Quality Control (Control Quality) differ in target focus?',
          'Which quality tool visualizes the 80/20 principle to isolate the vital few defect drivers?',
        ],
        transfer: 'Match tool to question: Root cause -> Fishbone/Ishikawa; Vital few 80/20 -> Pareto; Process stability/Rule of 7 -> Control Chart; Two-variable correlation -> Scatter Diagram.',
        check: {
          prompt: 'A quality engineer plots 12 categories of software defects and wants to focus limited remediation budget on the vital few root categories causing roughly 80% of all customer tickets. Which quality tool is purpose-built for this?',
          choices: [
            'Pareto chart',
            'Control chart tracking consecutive sample points against sigma limits',
            'Scatter diagram plotting correlation between two continuous variables',
            'Network logic diagram computing early and late critical-path dates',
          ],
          answerIndex: 0,
          rationale: 'A Pareto chart ranks defect categories in descending order with a cumulative percentage curve to highlight the 80/20 vital few drivers so teams target maximum impact first.',
        },
      },
      {
        heading: '4.3 Risk Register, Qualitative/Quantitative EMV, Reserves & Responses',
        keyTerms: ['Risk Register', 'Expected Monetary Value (EMV)', 'Contingency vs. Management Reserve', 'Threat Responses (ATMEA)', 'Opportunity Responses (ESEEA)', 'Secondary vs. Residual Risk'],
        content: 'Risks are uncertain future events that can be negative (Threats) or positive (Opportunities)—whereas an already-occurring problem belongs in the Issue Log. Quantitative Expected Monetary Value computes EMV = Probability x Impact (summing negative threats and positive opportunities for decision trees and reserve sizing). PMI separates two distinct reserves: Contingency Reserve sits INSIDE the Cost Baseline under the PM\'s authority for identified "known-unknowns," whereas Management Reserve sits OUTSIDE the Cost Baseline (inside Total Project Budget) requiring sponsor/CCB approval for unidentified "unknown-unknowns." Five Threat responses are Escalate, Avoid (eliminate root cause), Transfer (shift financial impact via insurance/FFP contract), Mitigate (reduce probability/impact), and Accept; five Opportunity responses are Escalate, Exploit (100% capture), Share (partner/JV), Enhance (boost probability/impact), and Accept.',
        examples: [
          'Buying a Fixed-Price vendor contract or cyber-insurance policy shifts financial threat impact using Transfer.',
          'Assigning the company\'s top architect to guarantee an early launch bonus applies Exploit (Opportunity).',
        ],
        nonExamples: [
          'Spending Management Reserve unilaterally without formal CCB/sponsor approval violates Cost Baseline governance.',
          'Logging a server outage that already happened today inside the Risk Register instead of the Issue Log confuses active issues with uncertain risks.',
        ],
        misconception: 'Thinking Contingency Reserve covers unknown-unknowns, when Contingency covers identified known-unknowns inside the Cost Baseline and Management Reserve covers unknown-unknowns outside it.',
        dataRows: [
          ['Contingency vs. Mgmt Res', 'Contingency = Known-Unknowns (PM/Baseline); Mgmt = Unknown-Unknowns', 'Including Management Reserve inside the Cost Baseline for EVM'],
          ['Risk vs. Issue', 'Risk = Future uncertainty (Risk Register); Issue = Active now (Issue Log)', 'Logging a realized vendor strike solely as a future Risk'],
          ['Threat vs. Opportunity', 'Threat = Avoid/Transfer/Mitigate; Opp = Exploit/Share/Enhance', 'Choosing Mitigate when asked how to capture a positive Opportunity'],
        ],
        retrieval: [
          'What is the net EMV of a 30% chance of a -$40,000 delay penalty paired with a 40% chance of a +$50,000 early bonus?',
          'Which reserve sits inside the Cost Baseline under PM control versus outside the Cost Baseline requiring sponsor approval?',
        ],
        transfer: 'Verify whether an event is future (Risk) or present (Issue), negative (Avoid/Transfer/Mitigate) or positive (Exploit/Share/Enhance), and known-unknown (Contingency) vs. unknown-unknown (Management).',
        check: {
          prompt: 'An unforeseen regulatory mandate strikes mid-project ("unknown-unknown") requiring $35,000 in unplanned audit work. Which funding pool covers this shock, and who authorizes moving it into the Cost Baseline?',
          choices: [
            'Management Reserve via CCB sign-off',
            'Contingency Reserve spent directly by the PM with zero change request',
            'Sunk cost overhead deducted silently from completed Earned Value',
            'Vendor Fixed-Price margin reclaimed unilaterally without contract review',
          ],
          answerIndex: 0,
          rationale: 'Management Reserve sits outside the Cost Baseline specifically for unidentified "unknown-unknowns" and requires formal Change Control / sponsor authorization before moving into the baseline.',
        },
      },
      {
        heading: '4.4 Procurement Contracts (FFP, T&M, CPIF, PTA) & Formal Project Closure',
        keyTerms: ['Fixed Price (FFP / FPIF)', 'Cost Reimbursable (CPFF / CPIF)', 'Time & Materials (T&M)', 'Point of Total Assumption (PTA)', 'Close Project or Phase', 'Lessons Learned Repository'],
        content: 'Procurement contract types allocate cost risk cleanly between buyer and seller: Firm Fixed Price (FFP) places maximum cost risk on the SELLER (best for crystal-clear scope); Cost Reimbursable (CPFF, CPIF, CPAF) places maximum cost risk on the BUYER (used when scope is uncertain/R&D); and Time & Materials (T&M) shares risk as a hybrid for quick staff augmentation (always add a Not-to-Exceed cap!). In Fixed-Price Incentive Fee (FPIF) contracts, Point of Total Assumption computes the seller\'s cost ceiling above which the seller bears 100% of additional overruns: PTA = ((Ceiling Price - Target Price) / Buyer Share) + Target Cost. Formal Closure (Close Project or Phase) executes whether a project finishes OR is terminated early: obtain formal written customer acceptance, close all procurements, archive final Lessons Learned into Organizational Process Assets (OPAs), celebrate, and release team resources.',
        examples: [
          'For Target Cost = $100k, Target Price = $110k, Ceiling Price = $122k, and 80/20 buyer/seller split: PTA = (($122k - $110k) / 0.80) + $100k = $115,000.',
          'Even when a sponsor cancels a project midway due to market shifts, the PM still conducts formal closure, documents partial deliverables, closes vendor contracts, and archives Lessons Learned.',
        ],
        nonExamples: [
          'Releasing the entire project team immediately after testing finishes without obtaining formal written customer acceptance or archiving Lessons Learned.',
          'Selecting Firm Fixed Price (FFP) for an exploratory R&D prototype with completely undefined scope invites massive change-order friction or inflated vendor padding.',
        ],
        misconception: 'Assuming an early-cancelled project skips formal closure procedures, when PMI mandates formal closure, procurement settlement, and Lessons Learned archival even on cancelled projects.',
        dataRows: [
          ['Buyer vs. Seller Risk', 'FFP = Seller bears max cost risk; Cost-Plus = Buyer bears max risk', 'Assigning maximum buyer cost risk to a Firm Fixed Price contract'],
          ['PTA Formula (FPIF)', 'PTA = ((Ceiling Price - Target Price) / Buyer Share) + Target Cost', 'Dividing by Seller Share instead of Buyer Share in PTA math'],
          ['Formal Closure Order', 'Written acceptance -> Close contracts -> Archive Lessons -> Release team', 'Releasing the team before archiving Lessons Learned and closing POs'],
        ],
        retrieval: [
          'Which contract type places maximum cost risk on the seller versus on the buyer?',
          'What exact actions must a PM still perform if a sponsor terminates a project halfway through execution?',
        ],
        transfer: 'Match scope clarity to contract: Clear -> FFP; Unclear R&D -> Cost-Reimbursable; Quick staff aug -> T&M with NTE cap; Never release team before formal acceptance & Lessons Learned.',
        check: {
          prompt: 'A sponsor cancels a software project at 60% completion because the company acquired a competitor with a ready-made product. What must the project manager do next?',
          choices: [
            'Execute formal closure and archive lessons',
            'Release every team member immediately and delete all unfinished artifacts',
            'Continue building the remaining 40% silently so the budget is spent',
            'Leave open vendor purchase orders active indefinitely without settlement',
          ],
          answerIndex: 0,
          rationale: 'Formal Close Project or Phase procedures apply to BOTH completed and early-terminated projects: document partial deliverable status, settle open procurements, archive Lessons Learned, and formally release resources.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Covers PMI ECO Business Environment: compliance and governance, business cases and NPV/IRR/ROI/Payback financial selection, organizational structures and PMOs, and PMBOK 7 value delivery principles.',
    objective: 'Align projects with organizational compliance, financial value realization, PMO governance, and PMBOK 7 value delivery systems.',
    sections: [
      {
        heading: '5.1 Regulatory Compliance, Governance Frameworks & PMI Code of Ethics',
        keyTerms: ['Compliance Categories', 'Governance Framework', 'Phase Gates / Kill Points', 'PMI Code of Ethics', 'Escalation Threshold', 'Audit Verification'],
        content: 'Projects operate inside internal corporate governance (phase gates, steering committees, audit tolerances) and external regulatory environments (data privacy GDPR/HIPAA, workplace safety OSHA, environmental and financial reporting laws). Project managers identify compliance requirements early, trace them in the Requirements Traceability Matrix, verify compliance continuously, and escalate non-compliance immediately rather than hiding defects. The PMI Code of Ethics and Professional Conduct rests on four aspirational and mandatory values—Responsibility, Respect, Fairness, and Honesty—strictly prohibiting bribery, facilitation payments, plagiarized credentials, undisclosed conflicts of interest, and falsified status reports.',
        examples: [
          'Stopping a product launch at a Phase Gate when HIPAA encryption testing fails—and escalating transparently to governance—protects compliance and PMI Honesty/Responsibility.',
          'Disclosing immediately to the sponsor that a bidding vendor is owned by a relative upholds PMI Fairness and conflict-of-interest standards.',
        ],
        nonExamples: [
          'Marking a red compliance test "green" on a steering committee slide to preserve schedule bonuses violates PMI Honesty.',
          'Paying an off-the-books "expediting fee" to bypass a municipal inspection violates PMI Code of Ethics even if local informal custom tolerates it.',
        ],
        misconception: 'Assuming regulatory compliance is strictly the legal department\'s concern rather than a core project constraint tracked in scope, risk, and quality.',
        dataRows: [
          ['PMI 4 Ethical Values', 'Responsibility, Respect, Fairness, Honesty (mandatory standards)', 'Concealing a conflict of interest or fudging red status reports'],
          ['Phase Gate (Kill Point)', 'Governance review checking business-case viability & compliance', 'Skipping a failed compliance gate to hit an arbitrary launch date'],
          ['Compliance Traceability', 'Capture legal/regulatory rules early in RTM & Risk Register', 'Waiting until final UAT week to check mandatory privacy laws'],
        ],
        retrieval: [
          'What are the four core values of the PMI Code of Ethics and Professional Conduct?',
          'How should a project manager respond if asked by a sponsor to report inaccurate "green" status before an audit?',
        ],
        transfer: 'On ethics and compliance questions, uphold Responsibility, Respect, Fairness, and Honesty unconditionally—disclose conflicts, verify legal compliance early, and never falsify data.',
        check: {
          prompt: 'During vendor selection, a project manager realizes one finalist consulting firm is co-owned by their sibling. According to the PMI Code of Ethics (Fairness), what must the project manager do?',
          choices: [
            'Disclose the conflict and recuse',
            'Keep the relationship private and score every vendor objectively alone',
            'Quietly disqualify the sibling\'s firm without telling procurement leads',
            'Award the contract to the sibling\'s firm if its bid is competitive',
          ],
          answerIndex: 0,
          rationale: 'PMI Fairness mandates proactively disclosing any real or perceived conflict of interest to appropriate stakeholders and recusing oneself from scoring or awarding decisions.',
        },
      },
      {
        heading: '5.2 Business Case, Benefits Realization & Financial Selection (NPV, IRR, ROI, Payback)',
        keyTerms: ['Business Case', 'Benefits Management Plan', 'Net Present Value (NPV)', 'Internal Rate of Return (IRR)', 'Payback Period & ROI', 'Benefit-Cost Ratio (BCR)'],
        content: 'Projects exist to deliver measurable business value defined before initiation in the Business Case and tracked post-launch via the Benefits Management Plan (owned by the sponsor/business owner, monitored jointly with the PM). Four classic economic selection metrics compare mutually exclusive candidate projects: Net Present Value (NPV—present value of cash inflows minus outflows; ALWAYS pick the HIGHER positive NPV when choosing between projects!); Internal Rate of Return (IRR—discount rate where NPV = 0; higher IRR is preferred); Benefit-Cost Ratio (BCR > 1.0 means benefits exceed costs); Return on Investment (ROI = Net Benefit / Investment); and Payback Period (shorter time to recover initial investment reduces risk, though ignores post-payback cash flows and time value of money). Sunk costs—money already spent—must NEVER drive future continuation decisions.',
        examples: [
          'Comparing Project A (NPV = $180,000, Payback = 3 yrs) versus Project B (NPV = $95,000, Payback = 1.5 yrs), Project A delivers far greater total discounted economic value.',
          'Ignoring $200,000 already spent (sunk cost) when deciding whether to cancel an obsolete product focuses strictly on future NPV.',
        ],
        nonExamples: [
          'Continuing a doomed project solely "because we already spent $400,000 on it" commits the Sunk Cost Fallacy.',
          'Choosing a project with BCR = 0.85 ($0.85 benefit per $1.00 spent) destroys organizational value.',
        ],
        misconception: 'Assuming a shorter Payback Period always overrides a dramatically higher positive Net Present Value (NPV).',
        dataRows: [
          ['NPV Rule (King of Metrics)', 'Accounts for time value of money; ALWAYS prefer higher positive NPV', 'Picking a lower-NPV project solely for slightly faster Payback'],
          ['BCR & IRR Rules', 'BCR > 1.0 is favorable; higher IRR beats hurdle rate cleanly', 'Selecting a project with BCR < 1.0 or negative NPV'],
          ['Sunk Cost Trap', 'Already-spent cash is unrecoverable; ignore in future go/no-go', 'Keeping a failing project alive just to "justify" past spend'],
        ],
        retrieval: [
          'Between Project X (NPV = $220,000) and Project Y (NPV = $140,000), which project should be selected on financial value?',
          'Why should sunk costs be excluded from a mid-project phase-gate continuation decision?',
        ],
        transfer: 'Financial hierarchy: positive higher NPV dominates; BCR > 1.0; higher IRR; shorter Payback; NEVER let sunk costs justify throwing good money after bad.',
        check: {
          prompt: 'A steering committee must fund ONE of two mutually exclusive initiatives: Bid One yields $180,000 discounted value (3.0-year breakeven), whereas Bid Two yields $95,000 (1.8-year breakeven). Which selection rule governs?',
          choices: [
            'Pick higher positive NPV',
            'Project Beta because Payback Period overrides Net Present Value always',
            'Neither project because both require more than one year to break even',
            'Both projects simultaneously because both show positive cash inflows',
          ],
          answerIndex: 0,
          rationale: 'Net Present Value (NPV) accounts for the time value of money across the entire cash-flow horizon; between mutually exclusive investments, the higher positive NPV ($180,000 vs. $95,000) creates greater value.',
        },
      },
      {
        heading: '5.3 Organizational Structures, PMOs & Organizational Change Management',
        keyTerms: ['Functional / Matrix / Projectized', 'Supportive PMO', 'Controlling PMO', 'Directive PMO', 'ADKAR / Change Readiness', 'Enterprise Environmental Factors (EEFs)'],
        content: 'Organizational structure defines PM authority over budgets and staff: in a Functional organization, the functional manager holds authority and the PM is often a part-time coordinator; Matrix organizations share authority (Weak Matrix favors functional manager, Balanced splits evenly, Strong Matrix gives full-time PM primary authority); and Projectized organizations grant the PM near-total authority over dedicated teams. Project Management Offices (PMOs) span three control levels: Supportive (consultative templates, training, lessons learned — low control), Controlling (requires compliance with governance frameworks/templates — moderate control), and Directive (directly manages projects and assigns PMs — high control). Organizational Change Management (e.g., ADKAR: Awareness, Desire, Knowledge, Ability, Reinforcement) prepares end users to actually adopt deliverables so benefits materialize.',
        examples: [
          'A PMO that mandates standard risk templates and audits project compliance without directly managing projects is a Controlling PMO.',
          'Running early user-champion workshops and training before rolling out a new ERP system ensures organizational adoption rather than shelfware.',
        ],
        nonExamples: [
          'Labeling a consultative PMO that only shares optional templates as a Directive PMO confuses low control with direct project takeover.',
          'Shipping a technically flawless CRM on time that zero salespeople adopt due to missing change management fails Benefits Realization.',
        ],
        misconception: 'Confusing Enterprise Environmental Factors (EEFs—external/internal conditions outside team control like market laws, culture, infrastructure) with Organizational Process Assets (OPAs—internal templates, policies, historical Lessons Learned).',
        dataRows: [
          ['PMO Control Ladder', 'Supportive (low) -> Controlling (moderate) -> Directive (high)', 'Calling a template-auditing Controlling PMO a Directive PMO'],
          ['PM Authority Ladder', 'Functional < Weak Matrix < Balanced < Strong Matrix < Projectized', 'Assuming a Weak Matrix PM controls full project hiring/budgets'],
          ['EEFs vs. OPAs', 'EEFs = external/cultural constraints; OPAs = templates/lessons/policies', 'Classifying government safety regulations as internal OPAs'],
        ],
        retrieval: [
          'How do Supportive, Controlling, and Directive PMOs differ in their level of project control?',
          'In which organizational structure does the project manager hold the highest formal authority over team resources?',
        ],
        transfer: 'Rank PMO control (Supportive < Controlling < Directive), rank PM authority (Functional -> Strong Matrix -> Projectized), and separate EEFs (environment/laws) from OPAs (templates/history).',
        check: {
          prompt: 'A company\'s PMO mandates standard risk-register templates, enforces phase-gate compliance audits, and checks adherence to governance rules, while business-unit project managers still run day-to-day execution. Which PMO type is this?',
          choices: [
            'Controlling PMO',
            'Supportive PMO offering strictly optional templates and coaching',
            'Directive PMO directly taking over operational management of projects',
            'Functional department silo eliminating project managers entirely',
          ],
          answerIndex: 0,
          rationale: 'A Controlling PMO exercises moderate control by requiring compliance with standardized templates, tools, and governance frameworks without directly managing the projects itself.',
        },
      },
      {
        heading: '5.4 Value Delivery Systems, PMBOK 7 Twelve Principles & Eight Domains',
        keyTerms: ['Value Delivery System', 'Portfolio / Program / Project', 'PMBOK 7 Twelve Principles', 'Eight Performance Domains', 'Tailoring & Stewardship', 'Outcomes over Outputs'],
        content: 'The PMBOK Guide Seventh Edition shifted project management from prescriptive process checklists to principle-based Value Delivery Systems linking Portfolios (strategic investment alignment), Programs (interrelated projects managed together for synergy), Projects (temporary endeavors producing unique outcomes), and Operations (ongoing value sustainment). It establishes 12 Project Management Principles (Stewardship, Team, Stakeholders, Value, Systems Thinking, Leadership, Tailoring, Quality, Complexity, Risk, Adaptability & Resiliency, Change) and 8 Project Performance Domains (Stakeholders, Team, Development Approach & Life Cycle, Planning, Project Work, Delivery, Measurement, Uncertainty). Above all, modern PMI prioritizes business OUTCOMES (measurable customer value and benefits) over merely shipping on-time OUTPUTS.',
        examples: [
          'Evaluating a newly launched portal by whether customer support call volume dropped 30% (Outcome) rather than merely whether 12 web pages shipped (Output) exemplifies Value Delivery.',
          'Managing three interrelated regional warehouse upgrades together as a Program captures bulk vendor discounts impossible if run as isolated projects.',
        ],
        nonExamples: [
          'Treating ongoing daily help-desk ticket processing (Operations) as a temporary unique Project confuses operations with projects.',
          'Applying all 49 legacy processes blindly to a 3-week internal script violates the PMBOK 7 Tailoring principle.',
        ],
        misconception: 'Believing a project that finishes on schedule and on budget automatically succeeded, even if market shifts rendered the delivered output obsolete with zero business value.',
        dataRows: [
          ['Portfolio / Program / Project', 'Portfolio = Strategy; Program = Related synergy; Project = Unique output', 'Calling unrelated strategic initiatives a single Program'],
          ['Outcomes vs. Outputs', 'Output = Artifact shipped; Outcome = Measurable business benefit', 'Celebrating on-time software shipping that zero customers adopt'],
          ['PMBOK 7 Shift', '12 Principles + 8 Performance Domains emphasizing Tailoring & Value', 'Applying heavy prescriptive templates rigidly without tailoring'],
        ],
        retrieval: [
          'How does a Program differ from a Portfolio inside an organizational Value Delivery System?',
          'Why does PMBOK 7 emphasize Outcomes over Outputs when evaluating project success?',
        ],
        transfer: 'Anchor PMBOK 7 thinking: Projects are temporary/unique (Operations are ongoing); tailor frameworks to context; always optimize measurable Business Value Outcomes.',
        check: {
          prompt: 'An enterprise coordinates four interdependent software, hardware, and training projects together to realize cross-project scheduling efficiencies and shared vendor savings that could not be achieved individually. What structure is this?',
          choices: [
            'A Program',
            'Ongoing business-as-usual Operations with no defined end date',
            'A single isolated Work Package inside a departmental WBS',
            'An informal Supportive PMO optional document library',
          ],
          answerIndex: 0,
          rationale: 'A Program groups related, interdependent projects managed in a coordinated manner to obtain synergistic benefits and control not available from managing them individually.',
        },
      },
    ],
  },
];

function buildPmiDiagrams(chapters) {
  const specs = [
    {
      id: 'pmi-diag-01',
      unit: 1,
      secIdx: 2,
      title: 'Tuckman Team Development Ladder & Situational Leadership Alignment',
      caption: 'Maps how team dynamics progress from Forming through Performing and how leadership style adapts at each stage.',
      asciiDiagram: [
        '[1. FORMING]   Polite orientation, unclear roles    ---> PM Style: DIRECTING + Co-create Team Charter',
        '       |',
        '[2. STORMING]  Friction over methods & authority    ---> PM Style: COACHING + Collaborate/Problem Solve',
        '       |',
        '[3. NORMING]   Shared trust & working agreements    ---> PM Style: SUPPORTING + Facilitate flow',
        '       |',
        '[4. PERFORMING] Autonomous high-velocity synergy    ---> PM Style: DELEGATING + Clear impediments',
        '       |       (Note: New/departing member temporarily resets team toward Forming/Storming)',
        '[5. ADJOURNING] Celebrate, archive lessons, release ---> PM Style: RECOGNIZE & Formal Closure',
      ].join('\n'),
      altText: 'Text-accessible vertical flow showing Tuckman stages Forming, Storming, Norming, Performing, and Adjourning paired with Directing, Coaching, Supporting, Delegating, and Closure leadership styles.',
      keyTakeaways: [
        'Co-create the Team Charter during Forming so norms guide the team smoothly through Storming.',
        'Adding or losing team members temporarily shifts a Performing team back toward Forming/Storming.',
      ],
    },
    {
      id: 'pmi-diag-02',
      unit: 2,
      secIdx: 2,
      title: 'Stakeholder Power/Interest Grid & Engagement Matrix Strategy',
      caption: 'Prioritizes stakeholder effort across the four Power/Interest quadrants and tracks Current (C) to Desired (D) engagement.',
      asciiDiagram: [
        'HIGH POWER | [KEEP SATISFIED]               | [MANAGE CLOSELY]',
        '           | Executive sponsors / CFO       | Active decision-makers & key leads',
        '           | Concise milestones; no floods  | High-touch collaboration & reviews',
        '-----------+--------------------------------+------------------------------------',
        'LOW POWER  | [MONITOR]                      | [KEEP INFORMED]',
        '           | Peripheral observers           | End-user champions & SMEs',
        '           | Light periodic Pull updates    | Regular demos & feedback loops',
        '           +--------- LOW INTEREST ---------+----------- HIGH INTEREST ----------',
      ].join('\n'),
      altText: 'Text-accessible 2x2 Power/Interest Grid placing Keep Satisfied (High Power/Low Interest), Manage Closely (High Power/High Interest), Monitor (Low/Low), and Keep Informed (Low Power/High Interest).',
      keyTakeaways: [
        'Update the Stakeholder Register continuously whenever new stakeholders appear mid-project.',
        'Pair the Power/Interest Grid with the C->D Engagement Assessment Matrix to win over Resistant leaders.',
      ],
    },
    {
      id: 'pmi-diag-03',
      unit: 3,
      secIdx: 1,
      title: 'Integrated Change Control Workflow & Lifecycle Tailoring Guide',
      caption: 'Shows the strict PMI predictive change-control pipeline preventing Scope Creep and Gold Plating.',
      asciiDiagram: [
        '[Proposed Change Identified (Client / Team / Regulator)]',
        '      |',
        '      +--> 1. Log Formal Change Request (NEVER build silently or auto-reject)',
        '      +--> 2. Analyze Integrated Impact (Scope, Schedule, Cost, Quality, Risk)',
        '      +--> 3. Present Recommendation to Change Control Board (CCB)',
        '                +--> [APPROVED] -> Update Baselines/Plans -> Communicate -> Implement',
        '                +--> [REJECTED] -> Log Decision in Change Log -> Inform Requester',
      ].join('\n'),
      altText: 'Text-accessible flowchart of Perform Integrated Change Control: Log Change Request, Analyze Integrated Impact, submit to CCB, and either update baselines and communicate on approval or log decision on rejection.',
      keyTakeaways: [
        'Always log a Change Request and analyze integrated impact BEFORE seeking CCB approval or altering baselines.',
        'On Agile backlogs, the Product Owner reprioritizes new requests continuously against business value.',
      ],
    },
    {
      id: 'pmi-diag-04',
      unit: 4,
      secIdx: 0,
      title: 'Earned Value Management (EVM) Quick-Diagnostic Formula Dashboard',
      caption: 'Summarizes all core EVM variance, performance index, forecasting (EAC/ETC/VAC), and TCPI equations with EV-first signs.',
      asciiDiagram: [
        'Metric | Formula                          | Good Signal  | Warning Signal',
        '-------+----------------------------------+--------------+------------------------',
        'CV     | EV - AC                          | > 0 (Under)  | < 0 (Over Budget)',
        'SV     | EV - PV                          | > 0 (Ahead)  | < 0 (Behind Schedule)',
        'CPI    | EV / AC                          | > 1.0        | < 1.0 (Over Budget)',
        'SPI    | EV / PV                          | > 1.0        | < 1.0 (Behind Schedule)',
        'EAC    | BAC / CPI (Typical)              | <= BAC       | > BAC (Projected Overrun)',
        'EAC    | AC + (BAC - EV) (Atypical 1-time)| <= BAC       | > BAC',
        'ETC    | EAC - AC  |  VAC = BAC - EAC     | VAC >= 0     | VAC < 0 (Shortfall)',
        'TCPI   | (BAC - EV) / (BAC - AC)          | <= 1.0 Easy  | > 1.0 Harder to hit BAC',
      ].join('\n'),
      altText: 'Text-accessible EVM formula reference table covering CV, SV, CPI, SPI, Typical and Atypical EAC, ETC, VAC, and TCPI alongside positive and warning interpretation cues.',
      keyTakeaways: [
        'Earned Value (EV) comes first in CV, SV, CPI, and SPI—negative variance or index < 1.0 signals trouble.',
        'TCPI > 1.0 means the team must work MORE efficiently than originally budgeted to finish within BAC.',
      ],
    },
    {
      id: 'pmi-diag-05',
      unit: 5,
      secIdx: 2,
      title: 'Organizational PM Authority, PMO Control & Value Delivery Hierarchy',
      caption: 'Connects Portfolio/Program/Project value governance with organizational authority and PMO control tiers.',
      asciiDiagram: [
        '[Corporate Strategy] -> [PORTFOLIO] (Right Investments: Highest Positive NPV)',
        '                            |',
        '             +--------------+--------------+',
        '             v                             v',
        '        [PROGRAM] (Synergy)           [STANDALONE PROJECT] -> [OPERATIONS] (Sustains Value)',
        '             |',
        '     [Project A + Project B]',
        'PM Authority: Functional < Weak Matrix < Balanced < Strong Matrix < Projectized',
        'PMO Control:  Supportive (Templates) < Controlling (Compliance) < Directive (Manages Directly)',
      ].join('\n'),
      altText: 'Text-accessible hierarchy connecting Corporate Strategy, Portfolio, Program, Projects, and Operations alongside the PM Authority ladder and PMO Control spectrum.',
      keyTakeaways: [
        'Portfolios align investments with strategy; Programs coordinate related projects for synergy; Operations sustain value.',
        'PMO control rises strictly from Supportive (low) to Controlling (moderate) to Directive (high).',
      ],
    },
  ];

  const diagrams = specs.map((d) => ({
    id: d.id,
    domainId: chapters[d.unit - 1].domainId,
    chapterId: chapters[d.unit - 1].id,
    sectionId: chapters[d.unit - 1].sections[d.secIdx].id,
    title: d.title,
    caption: d.caption,
    format: 'text-diagram',
    asciiDiagram: d.asciiDiagram,
    altText: d.altText,
    requiredForComprehension: false,
    keyTakeaways: d.keyTakeaways,
    references: unitReferences(d.unit),
  }));

  const diagramPlacements = diagrams.map((d) => ({
    diagramId: d.id,
    chapterId: d.chapterId,
    sectionId: d.sectionId,
    position: 'after-table',
    optionalVisual: true,
  }));

  return { diagrams, diagramPlacements };
}

module.exports = { PMI_CHAPTER_SPECS, buildPmiDiagrams };

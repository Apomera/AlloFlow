'use strict';

// 55 Original PMI Project Management (PMP/CAPM) Wave 2 Items (People & Business Environment):
// - Unit 1 (People I: Leadership, Conflict & Team Performance): +18 (1.1x5, 1.2x4, 1.3x5, 1.4x4)
// - Unit 2 (People II: Empowerment, Virtual Teams & Stakeholders): +17 (2.1x4, 2.2x5, 2.3x4, 2.4x4)
// - Unit 5 (Business Environment: Governance, Benefits, Change & PMBOK 7): +20 (5.1x5, 5.2x5, 5.3x5, 5.4x5)
// Carries 16 executable Node-verified mathCheck() routines!

const {
  assertClose,
  assertEqual,
  commChannels,
} = require('./pmi_project_management_blueprint.cjs');

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit, topicId, practiceId, difficulty, cognitiveProcess,
    prompt, answer, distractors, rationale, wrongReasons,
    ...(typeof mathCheck === 'function' ? { mathCheck } : {}),
  };
}

const PMI_WAVE2_PEOPLE_BIZ = [
  // ---- 1.1 Conflict Resolution Modes (+5 items) ----
  mk(1, '1.1', 'PM1', 'foundational', 'apply',
    'Two senior architects on a hospital ERP rollout disagree over whether to adopt an event-driven bus or batch nightly ETL. Both designs carry valid regulatory and latency trade-offs, and there is time to run a joint spike. Which conflict resolution mode should the project manager facilitate first?',
    'Collaborate / problem-solve to reach a consensus win-win design',
    ['Force / direct by issuing a unilateral top-down architecture mandate', 'Withdraw / avoid by postponing the decision until user acceptance testing', 'Smooth / accommodate by emphasizing personal friendliness over technical gaps'],
    'Collaborating (problem-solving) incorporates multiple viewpoints through open dialogue and shared evidence, producing long-term commitment and win-win resolution when time and stakes justify joint analysis.',
    ['Forcing creates a win-lose outcome that erodes architect buy-in and is reserved for true emergencies.', 'Withdrawing leaves a critical architectural dependency unresolved and multiplies rework cost during testing.', 'Smoothing downplays substantive latency and compliance differences rather than addressing root technical trade-offs.']),
  mk(1, '1.1', 'PM1', 'intermediate', 'apply',
    'A production safety incident requires shutting down an automated warehouse conveyor within 90 seconds while two floor supervisors argue over restart checklists. Which conflict management technique is most appropriate in this immediate emergency?',
    'Force / direct to halt the hazard immediately and protect worker safety',
    ['Withdraw / avoid until both supervisors finish debating the checklist items', 'Compromise by running the conveyor at half speed during the safety review', 'Smooth / accommodate by praising both supervisors for careful teamwork'],
    'Forcing (directing) pushes one viewpoint at the expense of others and creates a win-lose dynamic, yet PMI recognizes it as necessary during urgent safety emergencies where immediate unilateral action prevents harm.',
    ['Withdrawing during an active physical hazard endangers workers and violates safety leadership duties.', 'Compromising on an active conveyor safety incident leaves an unsafe condition running at reduced speed.', 'Smoothing prioritizes temporary harmony while ignoring an immediate life-safety shutdown requirement.']),
  mk(1, '1.1', 'PM1', 'intermediate', 'apply',
    'Two department heads deadlock over which analytics dashboard theme ships in Release 1, and the sprint review starts in one hour. Neither preference affects compliance or performance. Which conflict mode resolves the impasse quickly with partial satisfaction for both?',
    'Compromise / reconcile so each side concedes minor preferences to ship on time',
    ['Collaborate through a three-week enterprise design-thinking workshop series', 'Withdraw completely and cancel the sprint review for all business stakeholders', 'Force by escalating both department heads to the corporate audit committee'],
    'Compromising (reconciling) finds a middle-ground solution where each party gives up something of secondary value, delivering a fast lose-lose yet workable settlement for low-stakes, time-constrained disputes.',
    ['A three-week workshop misses the one-hour sprint review deadline over a purely cosmetic dashboard preference.', 'Withdrawing cancels a scheduled inspection event and stalls feedback over a minor visual disagreement.', 'Escalating a cosmetic UI preference to the audit committee wastes executive governance capacity unnecessarily.']),
  mk(1, '1.1', 'PM1', 'advanced', 'analyze',
    'During a heated retrospective, a developer begins shouting personal insults at a QA lead over a missed regression bug. Emotions are too raw for productive root-cause analysis right now. What should the project manager do immediately?',
    'Use temporary withdraw / cooling-off and reconvene calmly with agreed ground rules',
    ['Smooth over the outburst by announcing that missed regression bugs never matter', 'Force the QA lead to apologize publicly so the retrospective ends five minutes early', 'Ignore the hostile behavior and record the personal insult inside the project charter'],
    'Temporary withdrawal (retreating to cool off) is appropriate when emotional escalation prevents rational dialogue; pausing briefly and reconvening under the team charter ground rules enables constructive problem-solving afterward.',
    ['Dismissing regression defects as unimportant undermines quality accountability and fails to address respectful conduct.', 'Forcing a targeted team member to apologize rewards unprofessional shouting and damages psychological safety.', 'The project charter authorizes the project at a high level and never logs interpersonal behavioral outbursts.']),
  mk(1, '1.1', 'PM1', 'intermediate', 'apply',
    'According to PMI conflict management principles, which underlying factor is the MOST common structural source of project conflict ahead of personality clashes?',
    'Scarce resources, scheduling priorities, and technical work procedures',
    ['Personal hobbies, differing lunch breaks, and office seating preferences', 'Software font choices, badge lanyard colors, and parking lot assignments', 'Historical corporate logos, holiday music playlists, and cafeteria menus'],
    'PMI emphasizes that most project conflicts stem from structural constraints—specifically scarce resources, competing schedule priorities, and differing technical or administrative procedures—rather than mere personality traits.',
    ['Personal lifestyle habits rarely drive major project delivery friction compared with shared resource bottlenecks.', 'Cosmetic workplace aesthetics do not account for the core delivery conflicts tracked on project teams.', 'Corporate branding trivia and cafeteria choices are unrelated to project resource and schedule constraints.']),

  // ---- 1.2 Servant Leadership, EI & Situational Leadership (+4 items) ----
  mk(1, '1.2', 'PM1', 'foundational', 'apply',
    'An Agile project manager notices that an external security approval queue is idling three developers for four days every sprint. Acting as a servant leader, what is the project manager\'s primary duty?',
    'Shield the team from organizational friction and remove the external approval bottleneck',
    ['Write the production encryption code personally while the developers wait', 'Assign mandatory weekend overtime so developers catch up after delays occur', 'Rank developers publicly by individual story points completed each Friday'],
    'Servant leaders prioritize the team\'s growth and flow by shielding members from distractions, coaching continuous improvement, and actively clearing systemic organizational impediments outside the team\'s direct control.',
    ['Taking over specialized coding neglects the systemic queue bottleneck and violates team self-organization.', 'Mandating weekend overtime punishes developers for an external governance bottleneck instead of fixing it.', 'Public individual velocity rankings undermine cross-functional collaboration and violate Agile team norms.']),
  mk(1, '1.2', 'PM1', 'intermediate', 'apply',
    'After receiving harsh sponsor criticism during a steering committee meeting, a project manager pauses, identifies her own rising frustration, refrains from defensive retorts, and calmly asks clarifying questions about the sponsor\'s metric concerns. Which two emotional intelligence competencies did she demonstrate?',
    'Self-awareness and self-regulation (self-management) under executive pressure',
    ['Coercive positional power and autocratic command-and-control delegation', 'Earned value forecasting and Monte Carlo schedule sensitivity modeling', 'Transactional penalty enforcement and formal contract claims arbitration'],
    'Recognizing one\'s internal emotional reaction in real time is self-awareness, and deliberately choosing a calm, inquiry-based response instead of defensive reactivity demonstrates self-regulation (self-management).',
    ['Coercive positional authority relies on threats rather than emotional intelligence and constructive inquiry.', 'Earned value and Monte Carlo simulation are quantitative project controls rather than EI competencies.', 'Contract claims arbitration and penalties address commercial disputes rather than personal emotional mastery.']),
  mk(1, '1.2', 'PM1', 'intermediate', 'apply',
    'A newly hired junior data analyst joins an analytics team with high enthusiasm but minimal experience building SQL pipelines. Under Hersey-Blanchard Situational Leadership, which style fits this analyst best initially?',
    'Directing (high task guidance and structured step-by-step onboarding)',
    ['Delegating with zero technical check-ins during the analyst\'s first month', 'Laissez-faire observation while waiting for production queries to break', 'Punitive micromanagement focused solely on penalizing syntax mistakes'],
    'Situational Leadership matches leader behavior to follower readiness: an enthusiastic beginner (high commitment, low task competence) benefits most from a Directing style offering clear instructions, milestones, and frequent structured feedback.',
    ['Full delegating suits highly competent, self-motivated veterans rather than a brand-new junior hire.', 'Passive laissez-faire waiting creates avoidable production defects and erodes a new hire\'s confidence.', 'Punitive micromanagement destroys psychological safety instead of building structured technical capability.']),
  mk(1, '1.2', 'PM1', 'advanced', 'analyze',
    'A project manager holds no formal line authority over functional engineers in a weak matrix organization, yet engineers consistently volunteer for her projects because they trust her integrity and deep domain mastery. Which two power bases is she leveraging?',
    'Referent power (trust and respect) combined with expert power (domain mastery)',
    ['Punitive coercive power combined with formal executive budget authority', 'Legal statutory authority combined with unilateral hiring and firing rights', 'Reward bonus authority combined with exclusive vendor contracting power'],
    'Referent power grows from genuine respect, trust, and interpersonal credibility, while expert power derives from recognized technical or project-management mastery—the two most sustainable power bases in matrix environments.',
    ['In a weak matrix, the project manager lacks formal executive authority and coercive line control over staff.', 'Statutory legal power and unilateral termination rights belong to executive HR or legal officers, not PMs.', 'Bonus allocation and sole vendor contracting authority reside with functional or procurement managers in a weak matrix.']),

  // ---- 1.3 Tuckman Team Development, Ground Rules & Team Charters (+5 items; 1 mathCheck) ----
  mk(1, '1.3', 'PM1', 'foundational', 'apply',
    'Four weeks into a cloud migration, developers and DBAs begin openly challenging each other\'s deployment standards and questioning sprint ownership boundaries. Which stage of Bruce Tuckman\'s team development ladder is the team experiencing?',
    'Storming, where members push boundaries and negotiate roles and work habits',
    ['Forming, where members remain polite, tentative, and unclear on basic goals', 'Performing, where the team operates interdependently with minimal friction', 'Adjourning, where the team completes final handoff and celebrates release'],
    'During the Storming stage, initial politeness fades as team members confront task realities, challenge technical approaches, and contest role expectations; active coaching and clear ground rules help transition the group into Norming.',
    ['Forming is marked by cautious politeness and orientation rather than open friction over deployment ownership.', 'Performing features high mutual trust and smooth autonomous delivery well past role disagreements.', 'Adjourning occurs at project closure when deliverables transition and the team disbands cleanly.']),
  mk(1, '1.3', 'PM1', 'intermediate', 'apply',
    'A high-performing five-person Scrum team is operating smoothly in the Performing stage when two veteran engineers transfer out and three new contractors join. According to Tuckman\'s model, what happens to the team\'s development stage?',
    'The team regresses back to Forming and must re-establish norms and trust',
    ['The team remains locked permanently in Performing regardless of turnover', 'The team jumps straight into Adjourning before any new sprint work starts', 'The team skips Storming automatically whenever contractors sign NDAs'],
    'Tuckman\'s ladder is non-linear: adding or replacing team members alters group dynamics and resets the team back to Forming, requiring refreshed team charter alignment, onboarding, and coaching.',
    ['Significant roster changes disrupt established working agreements and never leave Performing dynamics untouched.', 'Adjourning applies only to final project or phase closure rather than mid-project onboarding.', 'Non-disclosure agreements address confidentiality legally and do not replace interpersonal norming.']),
  mk(1, '1.3', 'PM1', 'intermediate', 'apply',
    'At kickoff, a newly formed hybrid product team wants clear expectations on core overlap hours, code-review turnaround, decision rules, and respectful debate norms. Which artifact should the team co-create?',
    'A Team Charter (social contract) authored collaboratively by all team members',
    ['A fixed-price procurement Statement of Work signed solely by legal counsel', 'A corporate balance sheet summarizing prior-year capital depreciation rates', 'A formal issue log restricted exclusively to closed production incidents'],
    'A Team Charter (team working agreement / social contract) documents shared values, communication standards, meeting etiquette, and decision protocols; co-creating it builds collective ownership and cuts recurring friction.',
    ['A procurement SOW defines vendor deliverables legally rather than internal team working norms.', 'A corporate balance sheet is a financial accounting statement unrelated to team behavioral expectations.', 'An issue log tracks active project obstacles rather than establishing proactive team ground rules.']),
  mk(1, '1.3', 'PM1', 'intermediate', 'apply',
    'A project manager conducts a skills-gap assessment before kickoff and discovers two testers lack automated Playwright experience required in Month 3. Which proactive action aligns with PMI team development standards?',
    'Schedule targeted upskilling workshops and pair mentoring inside the resource plan',
    ['Wait until Month 3 testing stalls before requesting external emergency staff', 'Hide the skill gap from the sponsor and skip automated regression suites', 'Replace both testers immediately without checking training budget or timeline'],
    'PMI directs project managers to evaluate team competencies early and embed targeted training, coaching, or mentoring into the resource management plan (and cost/schedule baselines) before critical work arrives.',
    ['Waiting until Month 3 converts a predictable capability gap into an expensive schedule crisis.', 'Concealing capability gaps and skipping regression testing violates PMI ethics and quality standards.', 'Immediate termination wastes domain knowledge when timely training can close the skill gap cost-effectively.']),
  mk(1, '1.3', 'PM1', 'intermediate', 'apply',
    'A delivery team of 6 full-time engineers allocates 15% of each 40-hour workweek to formal cross-training and refactoring during Norming to boost future velocity. How many total team hours per week are invested in engineering work versus cross-training?',
    '204 hours on project delivery and 36 hours on cross-training (240 total)',
    ['216 hours on project delivery and 24 hours on cross-training (240 total)', '192 hours on project delivery and 48 hours on cross-training (240 total)', '220 hours on project delivery and 20 hours on cross-training (240 total)'],
    'Six engineers × 40 hours = 240 total team hours per week; 15% allocated to cross-training equals 0.15 × 240 = 36 hours, leaving 240 − 36 = 204 hours per week for direct project delivery.',
    ['24 hours represents 10% of 240 total team hours rather than the planned 15% cross-training allocation.', '48 hours represents 20% of 240 total team hours rather than the planned 15% allocation.', '20 hours is roughly 8.3% of 240 total hours and does not match the 15% calculation.'],
    () => {
      const total = 6 * 40;
      const training = total * 0.15;
      assertEqual(total, 240, 'pmi-w2-1.3-total');
      assertEqual(training, 36, 'pmi-w2-1.3-train');
      assertEqual(total - training, 204, 'pmi-w2-1.3-delivery');
    }),

  // ---- 1.4 Motivation Theories & KPI Coaching (+4 items) ----
  mk(1, '1.4', 'PM1', 'foundational', 'apply',
    'According to Frederick Herzberg\'s Two-Factor (Motivation-Hygiene) Theory, what happens if an organization offers competitive base pay and clean offices (hygiene factors) but provides zero autonomy, recognition, or growth opportunities?',
    'Employees are not actively dissatisfied, yet they lack true intrinsic motivation',
    ['Employees automatically reach peak creative engagement and high retention', 'Employees immediately quit because hygiene factors destroy job satisfaction', 'Employees ignore compensation completely once office lighting is improved'],
    'Herzberg distinguished hygiene factors (salary, safe conditions, fair policies) from motivating factors (achievement, recognition, autonomy, meaningful work): adequate hygiene removes dissatisfaction but only motivators generate high intrinsic engagement.',
    ['Hygiene factors alone prevent dissatisfaction without triggering deep intrinsic motivation or peak engagement.', 'Strong hygiene factors prevent active dissatisfaction rather than causing immediate resignations.', 'Compensation remains a vital hygiene baseline whose absence quickly causes dissatisfaction.']),
  mk(1, '1.4', 'PM1', 'intermediate', 'apply',
    'Under Victor Vroom\'s Expectancy Theory, an engineer believes that working hard will definitely deliver the module on time (high expectancy) and that on-time delivery guarantees a $500 gift card (high instrumentality), but she does not care about the gift card at all (near-zero valence). What is her predicted motivation level?',
    'Near zero, because Expectancy, Instrumentality, and Valence multiply together',
    ['Very high, because Expectancy and Instrumentality outweigh zero Valence', 'Exactly 67%, because two of the three motivation factors are satisfied', 'Unchanged, because Expectancy Theory ignores personal reward preferences'],
    'Expectancy Theory models motivation multiplicatively (Motivation = Expectancy × Instrumentality × Valence); if the employee places zero personal value (valence) on the promised reward, overall motivational force collapses near zero.',
    ['Because the three components multiply rather than add, strong expectancy cannot compensate for zero valence.', 'Vroom\'s model does not average percentages across three factors; a zero term zeroes the product.', 'Personal reward value (valence) is explicitly one of the three core pillars of Expectancy Theory.']),
  mk(1, '1.4', 'PM1', 'intermediate', 'apply',
    'A functional manager insists that team members naturally dislike work, avoid accountability, and must be constantly monitored with strict penalties to produce output. Which Douglas McGregor management theory does this mindset represent?',
    'Theory X (authoritarian assumption requiring tight external supervision)',
    ['Theory Y (participative assumption that people seek ownership and mastery)', 'Theory Z (long-term employment security with consensual team culture)', 'Maslow Self-Actualization (autonomy focused on peak personal fulfillment)'],
    'McGregor\'s Theory X assumes employees inherently dislike work and require strict supervision and coercion, whereas Theory Y assumes employees are self-motivated, creative, and willing to accept responsibility under supportive leadership.',
    ['Theory Y assumes workers enjoy meaningful work and thrive with empowerment rather than punitive oversight.', 'Ouchi\'s Theory Z emphasizes mutual loyalty, holistic employee well-being, and collective decision-making.', 'Maslow\'s self-actualization sits at the top of human needs and assumes intrinsic pursuit of full potential.']),
  mk(1, '1.4', 'PM1', 'intermediate', 'apply',
    'Under David McClelland\'s Acquired Needs Theory, a lead systems architect repeatedly volunteers for complex technical puzzles, seeks rapid objective performance metrics, and prefers individual ownership over managing large staff. Which dominant need drives this architect?',
    'Need for Achievement (nAch), focused on challenging goals and clear feedback',
    ['Need for Affiliation (nAff), focused primarily on social harmony and approval', 'Need for Institutional Power (nPow), focused on directing large hierarchies', 'Physiological Survival Need, focused exclusively on basic shift meal breaks'],
    'McClelland\'s Theory of Needs classifies acquired motivators into Achievement, Affiliation, and Power: high-achievement individuals thrive on moderately challenging, measurable goals with prompt, objective feedback on personal mastery.',
    ['High-affiliation individuals prioritize warm interpersonal harmony and group acceptance over solo technical puzzles.', 'High-power individuals seek influence and leadership over organizational teams rather than individual technical craft.', 'Basic physiological needs come from Maslow\'s hierarchy rather than McClelland\'s acquired needs model.']),

  // ---- 2.1 Empowering Teams, Impediment Removal & Mentoring (+4 items) ----
  mk(2, '2.1', 'PM1', 'foundational', 'apply',
    'A cross-functional Agile team keeps pausing work because only one database specialist knows how to write migration scripts, creating a chronic single-point-of-failure bottleneck. Which staffing profile should the project manager coach the team to build?',
    'T-shaped (generalizing specialist) skills combining deep mastery with broad backup',
    ['Strictly siloed I-shaped specialists barred from viewing adjacent codebases', 'Zero-specialist generalists who outsource every database task to third parties', 'Single-hero ownership rewarding the sole DBA for working nights and weekends'],
    'T-shaped (generalizing specialist) team members maintain deep expertise in one primary craft (the vertical bar) while developing collaborative proficiency across adjacent skills (the horizontal bar), eliminating handoff bottlenecks and single points of failure.',
    ['Strict I-shaped silos amplify single-point-of-failure risk whenever the lone specialist is overloaded or absent.', 'Outsourcing core database work increases external queue latency instead of strengthening cross-functional ownership.', 'Rewarding lone-hero overtime institutionalizes burnout and perpetuates the exact bottleneck hurting flow.']),
  mk(2, '2.1', 'PM1', 'intermediate', 'apply',
    'During a sprint, a team member asks the project manager to pick which automated testing library the developers should adopt. The team already possesses full technical expertise and budget parameters. How should an empowering leader respond?',
    'Delegate the technical selection to the developers within clear guardrails',
    ['Choose the library unilaterally without consulting any team developers', 'Escalate the library pick to the CEO and board of directors for approval', 'Postpone library selection indefinitely and rely solely on manual checks'],
    'Empowering project managers delegate technical execution decisions to the people closest to the work while clarifying constraints (budget, security, maintainability), strengthening ownership, speed, and accountability.',
    ['Unilateral top-down selection undermines team autonomy and ignores hands-on engineering expertise.', 'Escalating routine tooling choices to the CEO clogs executive governance with operational minutiae.', 'Avoiding test automation slows feedback loops and increases long-term defect escape rates.']),
  mk(2, '2.1', 'PM1', 'intermediate', 'apply',
    'A Scrum team identifies three blockers during Daily Scrum: an expired staging TLS certificate, an unclear product backlog acceptance criterion, and a slow corporate VPN ticket. Where should these systemic obstacles be tracked transparently until cleared?',
    'An Impediment Log (or visible blocker board) with assigned owners and due dates',
    ['The closed corporate annual tax archive stored in the finance vault', 'The signed vendor invoice ledger maintained by accounts payable clerks', 'The confidential HR salary band spreadsheet restricted to executives'],
    'Maintaining a transparent Impediment Log (or blocker column on the information radiator) with clear owners, escalation paths, and target resolution dates keeps obstacles visible and accountable until resolved.',
    ['Corporate tax archives have nothing to do with active sprint impediments or daily delivery flow.', 'Accounts payable invoice ledgers track vendor payments rather than engineering delivery blockers.', 'Confidential HR salary files are restricted personnel records unsuitable for tracking sprint blockers.']),
  mk(2, '2.1', 'PM1', 'advanced', 'analyze',
    'A senior project manager pairs a newly promoted team lead with an experienced release manager for biweekly career guidance, organizational navigation advice, and reflective Q&A over six months. Which capability-building practice is this?',
    'Mentoring focused on long-term professional growth and organizational insight',
    ['Formal disciplinary corrective action following repeated policy violations', 'Scope baseline verification auditing completed deliverables against WBS criteria', 'Procurement bidder conferencing answering RFP questions from outside vendors'],
    'Mentoring pairs a less experienced practitioner with a seasoned advisor for ongoing career development, organizational wisdom, and holistic growth—distinct from short-term task training or formal performance discipline.',
    ['Disciplinary action addresses misconduct or non-compliance rather than proactive biweekly career guidance.', 'Scope verification inspects deliverable conformance rather than developing leadership judgment over six months.', 'Bidder conferences ensure equal RFP information access for external suppliers during procurement.']),

  // ---- 2.2 Virtual & Hybrid Teams, Colocation & Comm Channels (+5 items; 4 mathCheck) ----
  mk(2, '2.2', 'PM3', 'foundational', 'apply',
    'A global software project starts with 8 core stakeholders. Mid-project, 3 new regulatory compliance officers join the communication network (bringing total stakeholders to 11). Using n(n − 1) / 2, how many NEW communication channels were added?',
    '27 new channels (rising from 28 channels to 55 total channels)',
    ['3 new channels (rising from 8 channels to 11 total channels)', '18 new channels (rising from 28 channels to 46 total channels)', '33 new channels (rising from 22 channels to 55 total channels)'],
    'With n = 8 stakeholders, channels = 8 × 7 / 2 = 28. With n = 11 stakeholders, channels = 11 × 10 / 2 = 55. Adding 3 stakeholders creates 55 − 28 = 27 new communication paths, demonstrating quadratic growth.',
    ['Adding 3 people creates far more than 3 channels because each newcomer connects to every existing member.', '11 × 10 / 2 equals 55 total channels rather than 46, so the net increase is 27, not 18.', 'For 8 stakeholders, 8 × 7 / 2 equals 28 initial channels rather than 22.'],
    () => {
      assertEqual(commChannels(8), 28, 'pmi-w2-2.2-c8');
      assertEqual(commChannels(11), 55, 'pmi-w2-2.2-c11');
      assertEqual(commChannels(11) - commChannels(8), 27, 'pmi-w2-2.2-delta1');
    }),
  mk(2, '2.2', 'PM3', 'intermediate', 'apply',
    'A project manager oversees a core team of 14 stakeholders, including herself. If 2 part-time external advisors roll off the project cleanly at Phase 2 gate (leaving 12 stakeholders), how many communication channels remain?',
    '66 communication channels remain (down by 25 from 91 channels)',
    ['78 communication channels remain (down by 13 from 91 channels)', '55 communication channels remain (down by 36 from 91 channels)', '132 communication channels remain (down by 50 from 182 channels)'],
    'At n = 14, channels = 14 × 13 / 2 = 91. At n = 12, channels = 12 × 11 / 2 = 66, reducing communication pathways by 91 − 66 = 25 channels.',
    ['78 channels corresponds to n = 13 stakeholders (13 × 12 / 2) rather than n = 12.', '55 channels corresponds to n = 11 stakeholders (11 × 10 / 2) rather than n = 12.', '132 forgets to divide n(n − 1) by 2, double-counting bidirectional links.'],
    () => {
      assertEqual(commChannels(14), 91, 'pmi-w2-2.2-c14');
      assertEqual(commChannels(12), 66, 'pmi-w2-2.2-c12');
      assertEqual(commChannels(14) - commChannels(12), 25, 'pmi-w2-2.2-delta2');
    }),
  mk(2, '2.2', 'PM1', 'intermediate', 'apply',
    'A distributed Agile team spans Boston (UTC−5), Dublin (UTC+0), and Bengaluru (UTC+5:30). To avoid burnout while maintaining fast collaboration, which practice best supports this virtual team?',
    'Rotate meeting windows fairly, use async written updates, and keep shared boards',
    ['Lock every daily ceremony permanently at 9:00 AM Boston time all year', 'Disable recorded demos and require full attendance regardless of local midnight', 'Eliminate all written documentation so every question requires a live phone call'],
    'Virtual teams spanning wide time zones thrive on equitable meeting rotation (or golden overlap windows), rich asynchronous documentation, shared digital information radiators, and explicit response-time norms.',
    ['Permanently anchoring meetings to one time zone forces overseas teammates into late-night burnout.', 'Requiring midnight live attendance without recordings destroys morale and inclusivity across geographies.', 'Replacing async documentation with constant live calls multiplies scheduling bottlenecks across time zones.']),
  mk(2, '2.2', 'PM3', 'intermediate', 'apply',
    'A virtual team has 16 stakeholders total (15 team/sponsor members plus the PM). Using the communication channels formula n(n − 1) / 2, how many unique bilateral communication channels exist?',
    '120 unique bilateral communication channels',
    ['105 unique bilateral communication channels', '240 unique bilateral communication channels', '136 unique bilateral communication channels'],
    'Remember to include the project manager in n: with n = 16 total participants, channels = 16 × 15 / 2 = 120 unique bilateral communication paths.',
    ['105 equals 15 × 14 / 2, which mistakenly excludes the project manager from the 16-person network.', '240 equals 16 × 15 without dividing by 2, double-counting every pairwise communication link.', '136 equals 17 × 16 / 2, which adds an extra nonexistent participant beyond 16.'],
    () => assertEqual(commChannels(16), 120, 'pmi-w2-2.2-c16')),
  mk(2, '2.2', 'PM3', 'advanced', 'analyze',
    'A distributed team tracks synchronous overlap hours across two hubs: Hub A works 08:00–16:00 UTC and Hub B works 13:00–21:00 UTC. If the team reserves 1.5 hours of that overlap for core ceremonies, how many overlap hours remain daily for ad-hoc pairing?',
    '1.5 hours of daily overlap remain (from 3.0 total overlap hours)',
    ['3.0 hours of daily overlap remain (from 4.5 total overlap hours)', '0.5 hours of daily overlap remain (from 2.0 total overlap hours)', '4.5 hours of daily overlap remain (from 6.0 total overlap hours)'],
    'The working-hour intersection between 08:00–16:00 UTC and 13:00–21:00 UTC is 13:00–16:00 UTC, giving 3.0 total synchronous overlap hours; reserving 1.5 hours for ceremonies leaves 3.0 − 1.5 = 1.5 hours daily for ad-hoc pairing.',
    ['The hubs overlap strictly between 13:00 and 16:00 UTC (3.0 hours), not 4.5 hours.', 'Subtracting 13:00 from 16:00 yields 3.0 total overlap hours rather than 2.0 hours.', '6.0 hours exceeds the actual 3.0-hour intersection between the two hub shifts.'],
    () => {
      const overlap = 16 - 13;
      assertClose(overlap, 3.0, 1e-6, 'pmi-w2-2.2-overlap');
      assertClose(overlap - 1.5, 1.5, 1e-6, 'pmi-w2-2.2-pair');
    }),

  // ---- 2.3 Stakeholder Identification, Power/Interest & Engagement Matrix (+4 items) ----
  mk(2, '2.3', 'PM1', 'foundational', 'apply',
    'On a Power/Interest Grid, a municipal zoning commissioner has HIGH authority to halt construction permits but currently shows LOW day-to-day interest in technical design details. How should the project manager engage this stakeholder?',
    'Keep Satisfied with concise milestone compliance briefings without overload',
    ['Manage Closely with daily technical standup invites and raw code commits', 'Monitor minimally with zero proactive permit or compliance notifications', 'Keep Informed with lengthy weekly technical logs despite high halt power'],
    'High-power, low-interest stakeholders belong in the "Keep Satisfied" quadrant: provide concise, timely assurance on regulatory or executive concerns so their authority never turns into an unexpected blocker, without drowning them in minutiae.',
    ['Manage Closely applies to high-power, high-interest stakeholders; daily technical invites irritate low-interest officials.', 'Monitor applies to low-power, low-interest groups; neglecting a high-power regulator risks immediate permit stops.', 'Keep Informed fits low-power, high-interest stakeholders rather than high-power permit authorities.']),
  mk(2, '2.3', 'PM1', 'intermediate', 'apply',
    'A Stakeholder Engagement Assessment Matrix shows a key regional clinic director currently at "Resistant" (C) while the project needs her at "Supportive" (D) before clinical go-live. What is the project manager\'s best next step?',
    'Meet one-on-one to uncover root concerns and tailor an engagement action plan',
    ['Remove the clinic director from the stakeholder register to simplify reporting', 'Wait until go-live morning and announce the clinic cutover via mass email', 'Replace the Engagement Matrix with a network diagram showing critical float'],
    'Closing a Current-to-Desired engagement gap (Resistant -> Supportive) requires proactive listening, root-cause discovery of workflow fears, and targeted updates to the Stakeholder Engagement Plan.',
    ['Deleting a resistant stakeholder from the register hides major adoption risk instead of resolving it.', 'Surprising a resistant operational leader at go-live virtually guarantees rollout refusal and disruption.', 'A network diagram models schedule dependencies rather than stakeholder resistance and alignment.']),
  mk(2, '2.3', 'PM1', 'intermediate', 'apply',
    'Halfway through a payroll modernization, a newly appointed VP of Finance replaces the original sponsor and expresses skepticism about the project\'s ROI. What must the project manager do FIRST?',
    'Update the Stakeholder Register and schedule an alignment meeting on project value',
    ['Continue reporting exclusively to the departed sponsor\'s archived email address', 'Halt all development work permanently without reviewing the business case', 'Add unauthorized extra features to impress the new VP without change control'],
    'Stakeholder identification is continuous throughout the entire project lifecycle: whenever key personnel change, the PM must immediately update the Stakeholder Register, assess the new VP\'s expectations, and align on the Business Case.',
    ['Reporting to a departed sponsor leaves the active executive decision-maker uninformed and alienated.', 'Unilaterally halting an authorized project bypasses formal sponsor governance and charter authority.', 'Adding unapproved features constitutes gold plating and violates integrated change control.']),
  mk(2, '2.3', 'PM1', 'advanced', 'analyze',
    'A project team maps stakeholders using the Salience Model (Power, Urgency, Legitimacy). A neighborhood advocacy group has strong moral legitimacy and urgent safety concerns about truck traffic, yet holds zero formal corporate power. How does the Salience Model classify them, and why does it matter?',
    'Dependent stakeholders who can gain power quickly via media or regulators',
    ['Dormant stakeholders who possess total authority yet zero urgency or claim', 'Definitive stakeholders who already exercise all three salience attributes', 'Non-stakeholders who can be safely excluded from all communications'],
    'In Mitchell, Agle, and Wood\'s Salience Model, stakeholders holding Legitimacy and Urgency without direct Power are "Dependent"—they depend on powerful allies (city council, regulators, press) and can rapidly escalate into Definitive stakeholders if ignored.',
    ['Dormant stakeholders possess Power alone with neither Urgency nor Legitimacy.', 'Definitive stakeholders already combine Power, Urgency, and Legitimacy simultaneously.', 'Excluding legitimate, urgent community groups frequently triggers regulatory delays and public opposition.']),

  // ---- 2.4 Negotiation, Consensus Building & Shared Vision (+4 items; 1 mathCheck) ----
  mk(2, '2.4', 'PM1', 'foundational', 'apply',
    'During a feature prioritization workshop, 8 stakeholders must select 1 release theme out of 4 proposals. Two options are close, and the group wants to ensure the final choice has strictly more than 50% support. Which decision rule is being applied?',
    'Majority rule (requiring at least 5 of 8 votes to pass)',
    ['Unanimity (requiring all 8 of 8 stakeholders to vote identically)', 'Plurality (picking whichever option gets the most votes even under 50%)', 'Autocratic decree (letting a single facilitator override all 8 votes)'],
    'Majority voting requires strictly more than 50% of the group; for 8 voters, 50% is 4, so strictly more than half requires at least 5 votes.',
    ['Unanimity requires 100% agreement (all 8 votes), not merely exceeding 50%.', 'Plurality selects the largest bloc even if it wins only 3 of 8 votes (37.5%), below a majority.', 'Autocratic decision-making bypasses group voting completely rather than requiring > 50% support.'],
    () => {
      const voters = 8;
      const majorityMin = Math.floor(voters / 2) + 1;
      assertEqual(majorityMin, 5, 'pmi-w2-2.4-maj8');
    }),
  mk(2, '2.4', 'PM1', 'intermediate', 'apply',
    'A team uses Fist-of-Five voting to gauge consensus on a new release-readiness checklist. Four members hold up 4 or 5 fingers, while one QA engineer holds up 1 finger. What should the facilitator do next?',
    'Invite the 1-finger voter to share specific concerns and refine the checklist',
    ['Declare consensus immediately because 80% of voters raised four fingers', 'Ask the QA engineer to leave the room so the remaining four can agree', 'Abandon the release-readiness checklist completely with no further discussion'],
    'In Fist-of-Five consensus checks, any vote of 1 or 2 signals serious reservations; the facilitator must surface those objections openly, resolve substantive risks, and re-vote until everyone can support the decision (3+ fingers).',
    ['Overruling a 1-finger blocker violates Fist-of-Five norms and silences vital quality warnings.', 'Excluding dissenting voices destroys psychological safety and invites downstream release defects.', 'Abandoning the checklist throws away useful consensus instead of addressing the specific objection.']),
  mk(2, '2.4', 'PM1', 'intermediate', 'apply',
    'Before entering a vendor rate negotiation, a project manager clarifies her team\'s BATNA (Best Alternative to a Negotiated Agreement). Why does knowing the BATNA strengthen negotiation outcomes?',
    'It sets an objective walk-away floor so the team avoids accepting a bad deal',
    ['It guarantees the vendor must cut prices by 50% regardless of market costs', 'It eliminates the need for a written contract or Statement of Work', 'It hides project scope requirements so the supplier cannot estimate effort'],
    'A well-prepared BATNA establishes the fallback option if talks fail, giving the project manager objective leverage and preventing panic concessions worse than the walk-away alternative.',
    ['BATNA defines your walk-away benchmark rather than forcing an automatic 50% price slash.', 'Every negotiated procurement still requires a clear written contract and Statement of Work.', 'Concealing legitimate scope requirements triggers change-order disputes rather than fair pricing.']),
  mk(2, '2.4', 'PM1', 'advanced', 'analyze',
    'Two product lines share one platform team and fight over Q3 engineering capacity. Rather than haggling over arbitrary headcount percentages, the project manager brings both VPs together to align on shared customer retention targets and uncover overlapping API work they can reuse. Which negotiation style is this?',
    'Integrative (interest-based) negotiation expanding mutual value across teams',
    ['Distributive zero-sum haggling assuming one side\'s gain is another\'s loss', 'Passive capitulation surrendering all platform backlog capacity to one VP', 'Adversarial litigation filing formal legal claims between internal VPs'],
    'Integrative (interest-based) negotiation looks past rigid positions ("I need 70% of headcount") to underlying shared interests (customer retention, reusable APIs), expanding the pie so both stakeholders achieve better outcomes.',
    ['Distributive bargaining treats capacity as a fixed zero-sum pie instead of unlocking shared reuse.', 'Passive capitulation neglects one product line\'s valid strategic goals and breeds resentment.', 'Internal business units align through portfolio governance and collaborative negotiation, not litigation.']),

  // ---- 5.1 Regulatory Compliance, Governance & Ethics (+5 items; 1 mathCheck) ----
  mk(5, '5.1', 'PM4', 'foundational', 'apply',
    'A healthcare portal team discovers a new state privacy statute taking effect in 90 days that mandates patient consent audit logs. The feature was not in the original scope baseline. What must the project manager do FIRST?',
    'Assess compliance impact and submit a formal change request to governance',
    ['Ignore the new law until Version 2 because the baseline is already frozen', 'Build the logging feature silently without telling the sponsor or CCB', 'Ask developers to falsify compliance test reports to pass the state audit'],
    'Regulatory compliance is non-negotiable: the project manager must evaluate schedule, cost, and risk impacts of the new statutory requirement and route a prioritized change request through governance/CCB immediately.',
    ['Shipping non-compliant software violates statutory law and exposes the organization to severe fines.', 'Unapproved silent changes bypass cost/schedule visibility and violate integrated change control.', 'Falsifying audit evidence is a severe breach of the PMI Code of Ethics and Professional Conduct.']),
  mk(5, '5.1', 'PM4', 'intermediate', 'apply',
    'During a vendor RFP evaluation, a bidding supplier offers the project manager two VIP concert tickets "as a friendly thank-you" before contract selection closes. Under the PMI Code of Ethics (Fairness & Honesty), what is the mandatory response?',
    'Politely decline the tickets and report the offer per company ethics policy',
    ['Accept the tickets privately as long as you still try to score bids fairly', 'Accept the tickets and share one with the procurement lead for balance', 'Cancel the entire RFP immediately and blacklist every bidding company'],
    'PMI\'s Code of Ethics requires avoiding both actual and perceived conflicts of interest during procurement; declining gifts from active bidders and reporting the incident transparently upholds fairness and integrity.',
    ['Accepting gifts from an active bidder creates a blatant conflict of interest regardless of intent.', 'Sharing an improper gift with a colleague implicates two staff members in an ethics breach.', 'Punishing unrelated honest bidders by blacklisting everyone is unfair and disproportionate.']),
  mk(5, '5.1', 'PM4', 'intermediate', 'apply',
    'Which governance mechanism verifies at predefined lifecycle checkpoints whether a project still aligns with strategic objectives, budget tolerances, and compliance criteria before releasing funds for the next phase?',
    'Phase-gate (stage-gate / kill-point) governance reviews',
    ['Daily 15-minute developer standup synchronization huddles', 'Informal hallway chats between two junior QA analysts', 'Automated code-formatter linting checks on pull requests'],
    'Phase gates (stage gates or kill points) serve as formal governance decision checkpoints between phases where sponsors and steering committees authorize proceeding, pivoting, or terminating a project based on current viability.',
    ['Daily Scrums inspect short-term sprint progress within the team rather than authorizing phase funding.', 'Informal peer chats lack formal governance authority to approve or terminate project phases.', 'Code linters verify syntactic formatting rather than strategic business alignment and phase funding.']),
  mk(5, '5.1', 'PM4', 'intermediate', 'apply',
    'A compliance officer estimates a 25% probability that skipping an accessibility remediation audit will trigger an $80,000 regulatory fine, whereas running the audit upfront costs $12,000 guaranteed. Comparing Expected Monetary Value (EMV), what is the net expected savings of running the audit?',
    '$8,000 net expected savings ($20,000 expected fine minus $12,000 audit cost)',
    ['$68,000 net expected savings ($80,000 fine minus $12,000 audit cost)', '$3,000 net expected savings ($15,000 expected fine minus $12,000 audit cost)', 'Negative $4,000 net cost ($8,000 expected fine minus $12,000 audit cost)'],
    'Expected Monetary Value of the unmitigated fine = 0.25 × $80,000 = $20,000. Spending $12,000 upfront to eliminate that $20,000 expected exposure saves $20,000 − $12,000 = $8,000 in expected value.',
    ['$68,000 mistakenly treats the $80,000 fine as 100% certain rather than multiplying by 25%.', '0.25 × $80,000 equals $20,000, not $15,000, so net expected savings is $8,000.', '0.25 × $80,000 is $20,000, not $8,000, making the preventive audit strongly cost-positive.'],
    () => {
      const emvFine = 0.25 * 80000;
      assertEqual(emvFine, 20000, 'pmi-w2-5.1-emv');
      assertEqual(emvFine - 12000, 8000, 'pmi-w2-5.1-net');
    }),
  mk(5, '5.1', 'PM4', 'advanced', 'analyze',
    'Who owns the ultimate accountability for ensuring a project\'s compliance framework is embedded into project governance and tracked continuously across deliverables?',
    'The project manager collaborates with compliance officers while governance enforces oversight',
    ['External end-user customers bear sole legal liability for internal QA defects', 'Junior interns sign final statutory compliance attestations for the enterprise', 'Compliance checks occur once five years after project closure and archiving'],
    'While legal/compliance specialists define statutory rules and steering committees provide executive oversight, the project manager is accountable for integrating compliance categories, tracking activities, and verifying deliverables meet every regulatory standard throughout execution.',
    ['Organizations cannot offload statutory regulatory compliance obligations onto unsuspecting end users.', 'Statutory compliance attestations require authorized governance owners rather than junior interns.', 'Waiting years after launch leaves unlawful non-compliance active throughout production operations.']),

  // ---- 5.2 Business Case, Benefits Realization & Financial Selection (+5 items; 5 mathCheck) ----
  mk(5, '5.2', 'PM3', 'foundational', 'apply',
    'An executive steering committee evaluates two mutually exclusive projects: Project Alpha has NPV = +$45,000 and Payback = 3.5 years; Project Beta has NPV = +$72,000 and Payback = 4.0 years. Using Net Present Value as the primary financial criterion, which project should be selected?',
    'Project Beta, because higher positive NPV maximizes total discounted value',
    ['Project Alpha, because shorter payback always overrides a lower NPV', 'Neither project, because any payback beyond 2 years is financially negative', 'Both projects simultaneously, even though they are mutually exclusive'],
    'NPV accounts for the time value of money across the entire cash-flow horizon; when choosing between mutually exclusive initiatives, selecting the higher positive NPV (+$72,000 vs. +$45,000) maximizes net economic wealth created.',
    ['Payback period ignores cash flows after the break-even year and ignores time value of money, so NPV dominates.', 'A 4-year payback with +$72,000 NPV is strongly value-creating after discounting all future cash flows.', 'Mutually exclusive alternatives allow selecting at most one project due to shared constraints or conflict.'],
    () => assertEqual(72000 > 45000, true, 'pmi-w2-5.2-npv-cmp')),
  mk(5, '5.2', 'PM3', 'intermediate', 'apply',
    'A warehouse automation upgrade costs $200,000 upfront and generates $132,000 at the end of Year 1 and $121,000 at the end of Year 2. At a 10% annual discount rate, what is the project\'s Net Present Value (NPV)?',
    '+$20,000 (PV inflows = $120,000 + $100,000 = $220,000 minus $200,000)',
    ['+$53,000 (undiscounted inflows $253,000 minus $200,000 initial cost)', '+$10,000 (PV inflows = $110,000 + $100,000 = $210,000 minus $200,000)', '−$20,000 (discounting reduces total inflows below $180,000)'],
    'Discounting at 10%: Year 1 PV = $132,000 / 1.10 = $120,000; Year 2 PV = $121,000 / 1.10² = $121,000 / 1.21 = $100,000. Total PV = $220,000, so NPV = $220,000 − $200,000 = +$20,000.',
    ['+$53,000 forgets to discount Year 1 and Year 2 cash inflows for the 10% time value of money.', 'Year 1 PV is $132,000 / 1.10 = $120,000, not $110,000, yielding +$20,000 total NPV.', 'Total discounted inflows equal $220,000, which exceeds the $200,000 outlay for a positive NPV.'],
    () => {
      const pv1 = 132000 / 1.1;
      const pv2 = 121000 / (1.1 ** 2);
      assertClose(pv1, 120000, 1e-4, 'pmi-w2-5.2-pv1');
      assertClose(pv2, 100000, 1e-4, 'pmi-w2-5.2-pv2');
      assertClose(pv1 + pv2 - 200000, 20000, 1e-4, 'pmi-w2-5.2-npv');
    }),
  mk(5, '5.2', 'PM3', 'intermediate', 'apply',
    'A clinical scheduling platform requires a $150,000 investment and delivers $210,000 in discounted lifetime benefits. What are its Benefit-Cost Ratio (BCR) and Return on Investment (ROI)?',
    'BCR = 1.40 and ROI = 40% (net benefit $60,000 divided by $150,000)',
    ['BCR = 0.71 and ROI = 71% (cost divided by total discounted benefit)', 'BCR = 1.40 and ROI = 140% (forgetting to subtract initial cost in ROI)', 'BCR = 2.40 and ROI = 60% (adding initial cost to discounted benefits)'],
    'BCR = Total Benefits / Total Costs = $210,000 / $150,000 = 1.40 (indicating $1.40 return per $1.00 spent). ROI = (Benefits − Costs) / Costs = ($210,000 − $150,000) / $150,000 = $60,000 / $150,000 = 40%.',
    ['Dividing cost by benefit inverts BCR (0.71) and misstates ROI as cost-to-benefit ratio.', 'ROI measures net profit over cost; forgetting to subtract the $150,000 cost inflates ROI to 140%.', 'BCR never adds initial cost into the benefit numerator; $210k / $150k equals 1.40.'],
    () => {
      assertClose(210000 / 150000, 1.40, 1e-6, 'pmi-w2-5.2-bcr');
      assertClose(((210000 - 150000) / 150000) * 100, 40, 1e-6, 'pmi-w2-5.2-roi');
    }),
  mk(5, '5.2', 'PM3', 'intermediate', 'apply',
    'A company has already spent $400,000 on an internal legacy billing rewrite. A market shift reveals that finishing it will cost another $300,000 while yielding only $220,000 in total future value, whereas buying a commercial SaaS suite costs $180,000 for $260,000 in value. How should the $400,000 already spent influence the continue-vs-pivot decision?',
    'Ignore the $400,000 as a sunk cost and pivot to the +$80,000 net-value SaaS option',
    ['Continue the rewrite to avoid "wasting" the $400,000 already spent', 'Add $400,000 to the SaaS purchase price so both options look equally negative', 'Keep paying $300,000 more because past cash outflows guarantee future profits'],
    'Sunk costs ($400,000 already spent and unrecoverable) must be excluded from forward-looking economic decisions: finishing yields −$80,000 net ($220k − $300k), whereas pivoting to SaaS yields +$80,000 net ($260k − $180k).',
    ['Continuing a value-destroying project purely to justify past spending is the classic sunk-cost fallacy.', 'Past internal rewrite costs were already incurred regardless and do not add to the SaaS vendor price.', 'Historical cash outlays never guarantee positive incremental return on future investments.'],
    () => {
      assertEqual(220000 - 300000, -80000, 'pmi-w2-5.2-cont');
      assertEqual(260000 - 180000, 80000, 'pmi-w2-5.2-saas');
    }),
  mk(5, '5.2', 'PM3', 'intermediate', 'apply',
    'An enterprise can fund only ONE of three projects: Project X (NPV = $110,000), Project Y (NPV = $85,000), or Project Z (NPV = $60,000). If management chooses Project X, what is the Opportunity Cost of that selection?',
    '$85,000 (the value of the single best forgone alternative, Project Y)',
    ['$145,000 (the combined sum of both Project Y and Project Z together)', '$25,000 (the difference between Project X and Project Y)', '$60,000 (the value of the lowest-ranked alternative, Project Z)'],
    'Opportunity cost equals the value of the next-best alternative forgone when committing scarce resources to a chosen option; here, selecting Project X ($110,000) forgoes Project Y ($85,000).',
    ['Because only one alternative could have been funded instead of X, opportunity cost is never the sum of all others.', '$25,000 is the incremental advantage of X over Y, not the forgone value of the next-best option.', 'Opportunity cost always measures the best forgone choice ($85,000), not the weakest choice ($60,000).'],
    () => {
      const forgone = [85000, 60000];
      assertEqual(Math.max(...forgone), 85000, 'pmi-w2-5.2-oppcost');
    }),

  // ---- 5.3 Organizational Structures, PMOs & Change Management (+5 items; 2 mathCheck) ----
  mk(5, '5.3', 'PM4', 'foundational', 'apply',
    'A company establishes a Project Management Office (PMO) that supplies standardized templates, lessons-learned repositories, and optional coaching while letting individual project managers retain full delivery autonomy. Which type of PMO is this?',
    'Supportive PMO with a low degree of organizational control',
    ['Controlling PMO enforcing mandatory compliance audits and strict frameworks', 'Directive PMO directly assigning and managing all project managers', 'Functional payroll office focused strictly on quarterly tax filings'],
    'PMI classifies PMOs by control level: Supportive PMOs act as consultative repositories of templates, best practices, and training with low control; Controlling PMOs require framework compliance (moderate); Directive PMOs directly run projects (high).',
    ['Controlling PMOs mandate adherence to specific methodologies, templates, and governance audits.', 'Directive PMOs take direct management control of projects by assigning internal PMO managers.', 'Payroll tax administration belongs to finance/HR rather than any PMI PMO archetype.']),
  mk(5, '5.3', 'PM4', 'intermediate', 'apply',
    'In which organizational structure does the project manager hold the HIGHEST level of authority, full-time dedicated staff, and direct control over the project budget—while team members often face "no home" anxiety near closure?',
    'Project-oriented (projectized) organization',
    ['Weak matrix organization where the PM serves mostly as a coordinator', 'Classic functional hierarchy organized strictly by permanent silos', 'Virtual volunteer network with zero formal budget or reporting lines'],
    'Project-oriented (projectized) organizations structure teams directly around projects, granting project managers near-total authority and dedicated resources, at the trade-off of staff transition uncertainty when projects close.',
    ['In a weak matrix, functional managers retain primary budget and staffing authority while the PM coordinates.', 'Functional organizations keep staff inside permanent departments where functional heads hold top authority.', 'Informal volunteer networks lack dedicated budgets and formal full-time reporting authority.']),
  mk(5, '5.3', 'PM4', 'intermediate', 'apply',
    'Under Kotter\'s 8-Step Organizational Change Model, a company launches an enterprise CRM rollout but faces immediate employee skepticism and inertia. What must leaders establish FIRST before forming a coalition or rewriting policies?',
    'Create a compelling sense of urgency tied to clear business realities',
    ['Declare total victory immediately after the first pilot login succeeds', 'Anchor new habits in corporate culture before communicating any vision', 'Terminate skeptical employees before explaining why the CRM is needed'],
    'Kotter\'s Step 1 is creating a clear, authentic sense of urgency so stakeholders understand why the status quo is unsustainable before building a guiding coalition, articulating a vision, and removing adoption barriers.',
    ['Declaring premature victory is one of Kotter\'s classic change failures that stalls momentum early.', 'Anchoring changes in culture is Step 8 (the final stage), which cannot happen before early adoption.', 'Punishing early questions destroys trust and drives covert resistance rather than genuine buy-in.']),
  mk(5, '5.3', 'PM4', 'intermediate', 'apply',
    'In the ADKAR organizational change model (Awareness, Desire, Knowledge, Ability, Reinforcement), frontline nurses understand WHY a new EHR medication scanner is needed and WANT to use it, yet struggle to operate the handheld workflow accurately during live shifts. Which two ADKAR stages require targeted investment now?',
    'Knowledge (how to use the workflow) and Ability (hands-on practice proficiency)',
    ['Awareness only, because nurses have never heard of the new EHR project', 'Desire only, because nurses refuse to acknowledge patient-safety benefits', 'Reinforcement only, because nurses already execute every scan flawlessly'],
    'When staff possess Awareness and Desire but cannot yet perform the new process smoothly, the change gap sits in Knowledge (training on steps/tools) and Ability (supervised sandbox practice and floor coaching to build real fluency).',
    ['The scenario explicitly states nurses already understand why the change is needed (Awareness achieved).', 'The scenario confirms nurses want to adopt the scanner (Desire achieved), pointing to skill execution instead.', 'Reinforcement sustains behaviors after Ability is demonstrated rather than teaching initial operational steps.'],
    () => {
      const adkar = ['Awareness', 'Desire', 'Knowledge', 'Ability', 'Reinforcement'];
      assertEqual(adkar.indexOf('Knowledge'), 2, 'pmi-w2-5.3-adkar-k');
      assertEqual(adkar.indexOf('Ability'), 3, 'pmi-w2-5.3-adkar-a');
    }),
  mk(5, '5.3', 'PM4', 'advanced', 'analyze',
    'A balanced matrix firm splits 5 engineers across Project Alpha (60% allocation) and functional operations (40% allocation) for a 40-hour week. How many combined engineering hours per week are genuinely available to Project Alpha?',
    '120 engineering hours per week (5 engineers × 24 hours each)',
    ['200 engineering hours per week (5 engineers × 40 hours each)', '80 engineering hours per week (5 engineers × 16 hours each)', '150 engineering hours per week (5 engineers × 30 hours each)'],
    'Each engineer contributes 60% × 40 hours = 24 hours per week to Project Alpha; across 5 engineers, total dedicated weekly project capacity is 5 × 24 = 120 hours, while 80 hours remain committed to functional duties.',
    ['200 hours assumes 100% full-time dedication and ignores the 40% functional operations workload.', '80 hours represents the 40% functional operations slice (5 × 16 hours), not the 60% project slice.', '150 hours corresponds to a 75% allocation (30 hours per engineer) rather than 60%.'],
    () => {
      assertEqual(5 * 40 * 0.60, 120, 'pmi-w2-5.3-mat-proj');
      assertEqual(5 * 40 * 0.40, 80, 'pmi-w2-5.3-mat-ops');
    }),

  // ---- 5.4 Value Delivery Systems, PMBOK 7 Twelve Principles & Eight Performance Domains (+5 items; 2 mathCheck) ----
  mk(5, '5.4', 'PM4', 'foundational', 'apply',
    'How does PMBOK Guide Seventh Edition structurally organize project delivery guidance compared with the Sixth Edition\'s 5 Process Groups and 10 Knowledge Areas?',
    'Around 12 Project Management Principles and 8 Project Performance Domains',
    ['Around 49 mandatory sequential waterfall processes with zero tailoring allowed', 'Around 3 rigid accounting ledgers replacing all Agile and hybrid practices', 'Around 100 software-only coding rules excluding construction and healthcare'],
    'PMBOK 7 shifted from a prescriptive process-based standard to a principle-based Value Delivery System featuring 12 stewardship/delivery principles and 8 interdependent Project Performance Domains applicable across predictive, agile, and hybrid work.',
    ['PMBOK 7 moved away from prescriptive sequential processes toward outcome-focused tailoring.', 'PMBOK 7 explicitly embraces predictive, agile, and hybrid approaches rather than accounting ledgers.', 'PMBOK 7 is industry-agnostic across construction, healthcare, manufacturing, and technology.'],
    () => {
      const principles = 12;
      const domains = 8;
      assertEqual(principles + domains, 20, 'pmi-w2-5.4-pmbok7');
    }),
  mk(5, '5.4', 'PM4', 'intermediate', 'apply',
    'Within PMI\'s System for Value Delivery, how do Portfolios, Programs, Projects, and Operations relate to one another?',
    'Portfolios align programs, projects, and operations to deliver strategic outcomes',
    ['Projects always sit above corporate portfolios and dictate enterprise strategy', 'Operations exist completely outside value delivery and never sustain benefits', 'Programs are unrelated collections of random tasks with zero shared benefits'],
    'In PMI\'s Value Delivery System, portfolios align strategic objectives with subsidiary programs (related initiatives managed together for synergy), standalone projects, and ongoing operations that sustain realized benefits.',
    ['Strategic direction flows downward from enterprise strategy and portfolios to programs and projects.', 'Ongoing operations are essential to sustaining and harvesting project outputs into lasting business value.', 'Programs specifically group related projects to obtain benefits unavailable from managing them separately.']),
  mk(5, '5.4', 'PM4', 'intermediate', 'apply',
    'A team releases an online tax filing feature on time and under budget (output delivered), yet 70% of taxpayers abandon the form at Step 3 because instructions are confusing. Under PMBOK 7\'s Value principle, how should this result be assessed?',
    'Output was delivered, but intended business outcome and value were not realized',
    ['Total project success, because meeting cost and schedule guarantees full value', 'A procurement contract violation requiring immediate legal vendor litigation', 'Proof that user-centered usability testing wastes schedule without benefit'],
    'PMBOK 7 draws a sharp distinction between outputs (a deployed artifact) and outcomes (measurable value realized by users and the business); shipping an unusable feature on budget fails the Value principle until adoption friction is resolved.',
    ['On-time, on-budget delivery of a feature that 70% of users abandon fails to deliver meaningful business value.', 'Usability drop-off reflects unmet user-experience design needs rather than an automatic vendor legal breach.', 'High user abandonment demonstrates the exact opposite—early usability feedback would have protected value.']),
  mk(5, '5.4', 'PM4', 'intermediate', 'apply',
    'A Minimum Viable Product (MVP) releases in Month 2 and immediately starts generating $15,000/month in net value for 10 remaining months of the year, whereas a Big-Bang release waits until Month 10 and earns $15,000/month for only 2 months. How much extra Year-1 cumulative value does incremental MVP delivery capture?',
    '$120,000 more Year-1 value ($150,000 vs. $30,000 via earlier realization)',
    ['$30,000 more Year-1 value ($60,000 vs. $30,000 via shorter testing)', '$150,000 more Year-1 value ($180,000 vs. $30,000 across twelve months)', '$0 difference, because both approaches eventually earn $15,000 per month'],
    'Delivering an MVP in Month 2 captures 10 months × $15,000 = $150,000 in Year 1, compared with 2 months × $15,000 = $30,000 for the Month-10 Big-Bang launch—an advantage of $150,000 − $30,000 = $120,000 in earlier value realization.',
    ['Ten months of $15,000/month equals $150,000, not $60,000, so the advantage is $120,000.', 'Month 2 release earns 10 remaining months ($150,000), not 12 months ($180,000).', 'Waiting eight extra months permanently forfeits $120,000 of Year-1 value that cannot be recovered.'],
    () => {
      const mvpVal = 10 * 15000;
      const bigBangVal = 2 * 15000;
      assertEqual(mvpVal, 150000, 'pmi-w2-5.4-mvp');
      assertEqual(bigBangVal, 30000, 'pmi-w2-5.4-bb');
      assertEqual(mvpVal - bigBangVal, 120000, 'pmi-w2-5.4-diff');
    }),
  mk(5, '5.4', 'PM4', 'advanced', 'analyze',
    'Which PMBOK 7 principle emphasizes adapting governance artifacts, cadence, and delivery practices deliberately to fit a specific project\'s risk profile, team maturity, and regulatory context rather than blindly copying every enterprise template?',
    'Tailor Based on Context to keep governance lean and fit for purpose',
    ['Optimize Risk Responses strictly by eliminating every positive opportunity', 'Demonstrate Leadership solely by enforcing identical checklists everywhere', 'Build Quality into Processes by doubling manual sign-offs on trivial edits'],
    'Tailoring Based on Context directs project managers and teams to select just enough methodology, cadence, and documentation for the project\'s unique complexity and compliance environment, maximizing value while avoiding bureaucratic waste.',
    ['Optimizing risk responses seeks to enhance positive opportunities as well as reduce negative threats.', 'Rigidly copying identical heavy checklists across every project contradicts context-driven tailoring.', 'Doubling bureaucratic sign-offs on trivial work adds delay waste rather than genuine built-in quality.']),
];

module.exports = { PMI_WAVE2_PEOPLE_BIZ };

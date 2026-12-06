'use strict';

// Study Layers for BACB RBT Registered Behavior Technician (`bacb-rbt-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored RBT ABA workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { BACB_RBT_UNITS, BACB_RBT_TOPICS } = require('./bacb_rbt_blueprint.cjs');

function buildBacbRbtStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'rbt-qr-01',
      unitId: BACB_RBT_UNITS[0].id,
      title: 'D1 Quick Reference: Continuous/Discontinuous Measurement, Graphing & IOA',
      formulas: [
        'Rate = Count / Time (Per Min = Count / Minutes · Per Hour = (Count / Minutes) x 60)',
        'Latency = Time from SD to Response Onset · Interresponse Time (IRT) = End of R1 to Start of R2 (N responses -> N-1 IRTs)',
        'Percentage of Opportunities = (Independent Correct / Total Opportunities) x 100 · Trials-to-Criterion = Sum of Trials to Mastery',
        'Total-Count IOA = (Smaller Count / Larger Count) x 100 · Interval / Trial-by-Trial IOA = (Agreements / Total) x 100 (Target >= 80%)',
        'Interval Count = (Session Minutes x 60) / Interval Seconds (e.g., 30 min / 30 s = 60 intervals)',
      ],
      decisionRules: [
        'Discontinuous Bias: Partial Interval (ANY time) OVERestimates duration (use for DECREASE); Whole Interval (ENTIRE interval) UNDERestimates duration (use for INCREASE); MTS = exact end moment (groups/multitasking).',
        'Equal-Interval Line Graph: X-axis (abscissa) = time/sessions, Y-axis (ordinate) = behavior; NEVER connect data points across vertical Phase-Change Lines; evaluate Level, Trend, and Variability.',
        'IOA Selection: Scored-Interval IOA for very low-rate behavior; Unscored-Interval IOA for very high-rate behavior; observers must score independently.',
      ],
      cautions: [
        'Never compare raw frequencies across sessions of different lengths without converting to Rate.',
        'Never include mentalisms ("angry," "stubborn," "manipulative") inside an Operational Definition.',
      ],
    },
    {
      id: 'rbt-qr-02',
      unitId: BACB_RBT_UNITS[1].id,
      title: 'D2 Quick Reference: Preference Assessments, ABC/FBA, DTT/NET, Chaining & Prompts',
      formulas: [
        'Paired Stimulus Total Pairs = n x (n - 1) / 2 (e.g., 5 items = 10 pairs; 6 items = 15 pairs; 7 items = 21 pairs)',
        'Preference Selection % = (Times Selected / Times Presented) x 100 (Rank highest % -> lowest %)',
        'DTT 5-Part Cycle = Discriminative Stimulus (SD) -> [Prompt] -> Response -> Consequence -> Brief Intertrial Interval (ITI 1–5s)',
        'Task Analysis Accuracy = (Independent Steps Completed / Total Chain Steps) x 100',
        'Mastery Check Example = >= 80% Independent Responding across 3 Consecutive Sessions (zero dips below threshold)',
      ],
      decisionRules: [
        'Preference Matrix: Free Operant (no item removal, low problem behavior); Single Stimulus (1 item, no scanning); Paired Stimulus (2 items, exact hierarchy); MSWO (remove chosen, fast rank); MSW (keep chosen, top favorite).',
        'FBA Roles: Indirect (interviews/scales, subjective) -> Descriptive ABC (direct observation, hypotheses/correlation) -> BCBA-led Experimental FA (ONLY method proving causation).',
        'Chaining vs. Shaping: Chaining links multiple task-analysis steps (Forward=Step 1, Backward=Final Step for natural payoff, Total-Task=all steps); Shaping refines ONE behavior via successive approximations + extinction of earlier forms.',
      ],
      cautions: [
        'A preferred item on an MSWO is only a POTENTIAL reinforcer until data confirm it increases target responding.',
        'Stimulus Generalization = same behavior across new people/settings; Response Generalization = new untrained equivalent forms under the same condition.',
      ],
    },
    {
      id: 'rbt-qr-03',
      unitId: BACB_RBT_UNITS[2].id,
      title: 'D3 Quick Reference: Four Functions, Antecedents, Schedules, DR & Extinction Safety',
      formulas: [
        'FR Reinforcer Count = Total Responses / Ratio Requirement (e.g., 35 responses on FR-5 = 7 reinforcers)',
        'VR / VI Mean = Sum of Response Counts or Intervals / Number of Deliveries (e.g., [2, 6, 4, 4] -> VR-4)',
        'Token Board Response Cost = Required Tokens x Token Earning Schedule (e.g., 5 tokens at FR-3 = 15 responses)',
        'NCR / DRO Delivery Count = Session Minutes / Fixed Time Interval (e.g., FT-2 min across 30 min = 15 deliveries)',
        'Four Functions (SEAT) = Sensory (Automatic) · Escape (Social Negative) · Attention (Social Positive) · Tangible (Social Positive)',
      ],
      decisionRules: [
        'MO vs. SD: MO alters reinforcer VALUE (EO = value UP, evokes; AO = value DOWN, abates); SD signals reinforcer AVAILABILITY.',
        'Schedules: CRF (1:1 acquisition); FR (high + post-reinforcement pause); VR (highest steady rate + max extinction resistance); FI (scallop); VI (moderate steady); FT/VT = response-independent NCR.',
        'Differential Reinforcement: DRA = appropriate alternative (FCT = communicative DRA matching function); DRI = physically IMPOSSIBLE with problem behavior; DRO = ZERO occurrences for interval; DRL = lower rate of OK behavior.',
      ],
      cautions: [
        'Extinction is NOT always "ignoring": withhold the SPECIFIC maintaining reinforcer (Escape Extinction keeps the demand in place!). Expect an Extinction Burst and Spontaneous Recovery.',
        'Imminent physical danger overrides extinction—execute the written Crisis/Emergency Safety Protocol immediately and notify the BCBA.',
      ],
    },
    {
      id: 'rbt-qr-04',
      unitId: BACB_RBT_UNITS[3].id,
      title: 'D4 Quick Reference: Objective Notes, BACB 5% Supervision, Privacy & Ethics Code (2.0)',
      formulas: [
        'BACB Monthly Supervision Minimum = Total Monthly RBT Service Hours x 0.05 (e.g., 60h -> 3.0h; 70h -> 3.5h; 80h -> 4.0h)',
        'Monthly Face-to-Face Minimum = >= 2 Synchronous Contacts (In-Person or Live Video) with >= 1 Individual AND >= 1 Direct Client Observation',
        'Supervision Documentation Retention = Maintain Signed Dated Logs for >= 7 Years for BACB Audit',
        'RBT Ethics Code (2.0) Thresholds: Gift Ceiling <= $10 USD (Occasional/Customary Only) · Post-Service Romantic Wait >= 2 Years',
        'BACB Mandatory Self-Reporting Window = Within 30 Calendar Days of Qualifying Legal, Credential, Name/Contact, or Health Events',
      ],
      decisionRules: [
        'Objective Session Notes: Record strictly observable behaviors, exact numbers, BIP fidelity, and attributed caregiver setting-variable reports (sleep/meds)—ZERO mentalisms and ZERO fabricated data.',
        'Client Rights: Legal Informed Consent (parent/guardian) does NOT erase Client Assent (ongoing active willingness); honor dignity, privacy, cultural responsiveness, and Least Restrictive Environment (LRE).',
        'Confidentiality vs. Mandatory Reporting: Protect HIPAA (clinical PHI) and FERPA (school records), ZERO social media posts/personal follows, yet ALWAYS file mandatory CPS/APS abuse reports promptly + alert BCBA.',
      ],
      cautions: [
        'Satisfying 5% supervision hours in a single monthly meeting FAILS BACB rules—at least 2 synchronous face-to-face contacts are required every active month.',
        'Never accept babysitting, personal favors, recurring $10 gifts, or >$10 gifts from client families, and never practice ABA without an active BACB supervisor.',
      ],
    },
  ];

  const glossary = [
    { term: 'Operational Definition', definition: 'Objective, clear, and complete description of a target behavior’s observable topography, onset/offset boundaries, and examples/non-examples so independent observers score identically.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Rate vs. Frequency', definition: 'Frequency is a raw event count of discrete responses, whereas Rate divides frequency by observation duration (responses per minute or hour) to compare unequal sessions fairly.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Latency', definition: 'Continuous temporal-locus metric measuring elapsed time from presentation of a discriminative stimulus (SD) or instruction until the learner initiates the target response.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Interresponse Time (IRT)', definition: 'Continuous metric measuring elapsed time between the offset of one response and the onset of the next consecutive response in the same class; inversely related to response rate.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Partial Interval Recording (PIR)', definition: 'Discontinuous sampling scoring occurrence if behavior happens at ANY point during an interval; systematically overestimates total duration and fits behaviors targeted for decrease.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Whole Interval Recording (WIR)', definition: 'Discontinuous sampling scoring occurrence ONLY if behavior persists continuously across the entire interval; systematically underestimates duration and fits behaviors targeted for increase.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Momentary Time Sampling (MTS)', definition: 'Discontinuous recording checking whether behavior is occurring strictly at the exact instant an interval ends; unbiased for duration and highly practical in group settings.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Permanent Product Recording', definition: 'Ex post facto measurement evaluating lasting tangible environmental outcomes left after behavior concludes (e.g., completed worksheets, folded clothes) without live observation.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Phase-Change Line', definition: 'Vertical line drawn on an equal-interval line graph to separate distinct clinical conditions (such as Baseline and Intervention); data paths must never connect across it.', unitId: BACB_RBT_UNITS[0].id },
    { term: 'Interobserver Agreement (IOA)', definition: 'Percentage measure quantifying scoring consistency between two independent simultaneous observers (e.g., Total-Count smaller/larger x 100; target >= 80% reliability).', unitId: BACB_RBT_UNITS[0].id },
    { term: 'MSWO vs. MSW Preference Assessment', definition: 'Multiple Stimulus Without Replacement removes each chosen item to generate a fast rank hierarchy, whereas Multiple Stimulus With Replacement keeps the chosen item and swaps unchosen ones.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Paired Stimulus (Forced Choice)', definition: 'Preference assessment presenting two items simultaneously until every item pairs with every other item (n(n-1)/2 pairs), producing a highly precise preference hierarchy.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'ABC Descriptive Data', definition: 'Direct natural-environment recording of immediate Antecedents, observable Behavior, and immediate Consequences to identify recurring correlations and form FBA hypotheses.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Discrete Trial Training (DTT)', definition: 'Structured, adult-directed instructional format cycling cleanly through Discriminative Stimulus (SD), optional Prompt, Response, Consequence, and brief Intertrial Interval (ITI).', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Natural Environment Teaching (NET)', definition: 'Learner-initiated ABA teaching embedded into natural play and daily routines that captures current motivation and delivers direct functional reinforcers for stronger generalization.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Task Analysis & Chaining', definition: 'Breaking a multi-step routine into ordered teachable steps and instructing them via Forward (1st step), Backward (final step for natural payoff), or Total-Task (all steps) chaining.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Shaping', definition: 'Building a new single topography by systematically reinforcing progressively closer successive approximations toward a terminal behavior while extinguishing earlier approximations.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Stimulus Control Transfer & Prompt Fading', definition: 'Systematically removing supplementary prompts (via most-to-least, least-to-most, or time delay) so control shifts cleanly from the prompt to the natural discriminative stimulus.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Stimulus vs. Response Generalization', definition: 'Stimulus generalization performs the same learned skill across untrained people, settings, or materials; response generalization emits untrained functionally equivalent response variations.', unitId: BACB_RBT_UNITS[1].id },
    { term: 'Four Functions of Behavior (SEAT)', definition: 'Operant consequences maintaining behavior: Sensory/Automatic (self-generated), Escape (social negative), Attention (social positive), and Tangible access (social positive).', unitId: BACB_RBT_UNITS[2].id },
    { term: 'Motivating Operation (EO / AO)', definition: 'Environmental variable altering current reinforcer value and behavior frequency: Establishing Operations (EO) increase value/evoke behavior, whereas Abolishing Operations (AO) decrease value/abate.', unitId: BACB_RBT_UNITS[2].id },
    { term: 'Noncontingent Reinforcement (NCR)', definition: 'Proactive antecedent intervention delivering a known functional reinforcer on a response-independent Fixed-Time or Variable-Time schedule to abolish motivation for problem behavior.', unitId: BACB_RBT_UNITS[2].id },
    { term: 'High-p Sequence & Premack Principle', definition: 'High-p presents 3–5 quick easy requests before a difficult task to build momentum; Premack ("First-Then") makes a preferred high-probability activity contingent on completing a low-p task.', unitId: BACB_RBT_UNITS[2].id },
    { term: 'Token Economy & Ratio Strain', definition: 'System awarding conditioned tokens traded later for backup reinforcers; thinning token or ratio requirements too rapidly triggers ratio strain (abrupt responding collapse or outbursts).', unitId: BACB_RBT_UNITS[2].id },
    { term: 'DRA, DRI, DRO, DRL & FCT', definition: 'Differential reinforcement procedures reinforcing appropriate alternatives (DRA), communicative mands (FCT), physically incompatible acts (DRI), zero occurrences (DRO), or lower pacing (DRL).', unitId: BACB_RBT_UNITS[2].id },
    { term: 'Extinction Burst & Spontaneous Recovery', definition: 'Expected temporary escalation in frequency/intensity shortly after withholding maintaining reinforcement (burst), and brief reappearance weeks after reaching zero (spontaneous recovery).', unitId: BACB_RBT_UNITS[2].id },
    { term: 'Objective Session Note vs. Mentalism', definition: 'Accurate clinical documentation stating observable actions, counts, and BIP fidelity while strictly excluding inferred internal emotions or character labels ("lazy," "manipulative").', unitId: BACB_RBT_UNITS[3].id },
    { term: 'BACB 5% Ongoing Supervision', definition: 'Mandatory RBT standard requiring supervision for >= 5% of monthly service hours across >= 2 synchronous face-to-face contacts (>= 1 individual, >= 1 live client observation) with 7-year log retention.', unitId: BACB_RBT_UNITS[3].id },
    { term: 'Client Assent vs. Informed Consent', definition: 'Informed Consent is legal authorization signed by a guardian or adult client, whereas Assent is the client’s ongoing vocal or behavioral willingness to participate in session activities.', unitId: BACB_RBT_UNITS[3].id },
    { term: 'Multiple Relationships & 30-Day Self-Report', definition: 'RBT Ethics Code (2.0) prohibitions against blending clinical and personal/financial roles (plus $10 occasional gift ceiling and 2-yr romantic wait) and mandatory 30-day BACB reporting.', unitId: BACB_RBT_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'rbt-pb-01',
      unitId: BACB_RBT_UNITS[0].id,
      title: 'Separating Latency vs. IRT, PIR vs. WIR Estimation Bias & Phase-Change Line Rules',
      misconception: 'Swapping latency and IRT stopwatch triggers, inverting PIR overestimation vs. WIR underestimation, or connecting graph lines across phase-change lines.',
      remediationSteps: [
        'Anchor stopwatch triggers: Duration = Behavior start -> Behavior stop; Latency = SD/Instruction -> Behavior start; IRT = End of Behavior 1 -> Start of Behavior 2.',
        'Lock discontinuous bias direction: Partial Interval (any second = "+") OVERestimates duration (best for behavior DECREASE); Whole Interval (100% of interval = "+") UNDERestimates duration (best for skill INCREASE); MTS checks strictly the exact final instant.',
        'Check graph integrity: X = time/sessions, Y = behavior, break the connecting line at every vertical phase-change line, and separate Level (height), Trend (slope), and Variability (bounce).',
      ],
      practiceItemIds: [...byTopic('1.1').slice(0, 2), ...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(0, 2)],
    },
    {
      id: 'rbt-pb-02',
      unitId: BACB_RBT_UNITS[0].id,
      title: 'Zero-Error IOA Selection (Total-Count vs. Scored/Unscored) & Mentalism-Free Operational Definitions',
      misconception: 'Assuming 100% Total-Count IOA guarantees identical interval scoring, or inserting inferred feelings into operational definitions.',
      remediationSteps: [
        'Compute Total-Count IOA = (Smaller / Larger) x 100, and Interval or Trial-by-Trial IOA = (Agreements / Total) x 100 (benchmark >= 80%).',
        'Match stringent interval IOA to behavior rate: use Scored-Interval IOA for very LOW-rate behaviors and Unscored-Interval IOA for very HIGH-rate behaviors.',
        'Test every operational definition with the Stranger Test: two strangers must be able to count the exact same visible/audible events with zero assumptions about mood or intent.',
      ],
      practiceItemIds: [...byTopic('1.3').slice(0, 2), ...byTopic('1.5').slice(0, 4)],
    },
    {
      id: 'rbt-pb-03',
      unitId: BACB_RBT_UNITS[1].id,
      title: 'Distinguishing MSWO vs. MSW, Paired Stimulus Math & Descriptive ABC vs. Functional Analysis',
      misconception: 'Returning chosen items in an MSWO, calling a preferred item a confirmed reinforcer prematurely, or claiming ABC data prove causation.',
      remediationSteps: [
        'Lock preference procedures: Free Operant (no item removal), Single Stimulus (1 item), Paired Stimulus (2 items; n(n-1)/2 pairs), MSWO (REMOVE chosen item for fast rank), MSW (KEEP chosen item, replace unchosen).',
        'Verify reinforcer status strictly by data: a stimulus is a confirmed reinforcer ONLY after it increases the future frequency of a target behavior.',
        'Separate FBA evidence levels: Indirect (interviews, subjective) -> Descriptive ABC (direct observation, correlations/hypotheses) -> Experimental FA (BCBA-directed manipulation, ONLY proof of causation).',
      ],
      practiceItemIds: [...byTopic('2.1').slice(0, 3), ...byTopic('2.2').slice(0, 3)],
    },
    {
      id: 'rbt-pb-04',
      unitId: BACB_RBT_UNITS[1].id,
      title: 'Mastering Chaining vs. Shaping, Prompting Hierarchies & Stimulus vs. Response Generalization',
      misconception: 'Confusing Forward/Backward Chaining with Shaping, classifying stimulus prompts as response prompts, or swapping Stimulus and Response Generalization.',
      remediationSteps: [
        'Apply the step test: Multi-step task analysis = Chaining (Forward = Step 1 first; Backward = Final step first for natural terminal reinforcer; Total-Task = all steps every session); Refining ONE single behavior = Shaping (reinforce closer approximations + extinguish earlier ones).',
        'Order response prompts cleanly (Full Phys -> Partial Phys -> Model -> Gestural -> Verbal -> Independent) and remember Stimulus Prompts alter materials (size, position, highlight) while MTL = errorless fade, LTM = independent first, and Time Delay inserts wait seconds.',
        'Lock generalization types: Stimulus Generalization = SAME behavior in NEW settings/people/materials; Response Generalization = NEW untrained equivalent behavior forms under the SAME condition.',
      ],
      practiceItemIds: [...byTopic('2.3').slice(0, 2), ...byTopic('2.4').slice(0, 2), ...byTopic('2.5').slice(0, 2)],
    },
    {
      id: 'rbt-pb-05',
      unitId: BACB_RBT_UNITS[2].id,
      title: 'Eliminating Negative Reinforcement vs. Punishment, DRA vs. DRI & Extinction-Equals-Ignoring Traps',
      misconception: 'Confusing Negative Reinforcement with Punishment, calling hand-raising DRI for talking out, or using planned ignoring on escape-maintained behavior.',
      remediationSteps: [
        'Apply the 2x2 operant grid: Reinforcement = INCREASES future behavior (Pos = ADD, Neg = REMOVE aversive/escape); Punishment = DECREASES future behavior (Pos = ADD aversive, Neg = REMOVE reinforcer like Response Cost).',
        'Apply the physical-impossibility test: Can the client do BOTH behaviors simultaneously? YES -> DRA (or FCT if communicative); NO (physically impossible) -> DRI; ZERO problem behavior for interval -> DRO; lower rate of OK behavior -> DRL.',
        'Match Extinction strictly to function: Attention = ignore, Escape = keep demand in place (NEVER ignore and let them escape!), Tangible = block item access; stay calm through Extinction Bursts & Spontaneous Recovery, and prioritize Crisis Safety whenever physical danger arises.',
      ],
      practiceItemIds: [...byTopic('3.1').slice(0, 2), ...byTopic('3.4').slice(0, 2), ...byTopic('3.5').slice(0, 2)],
    },
    {
      id: 'rbt-pb-06',
      unitId: BACB_RBT_UNITS[3].id,
      title: 'Locking BACB 5% Supervision Math, Assent vs. Consent, Mandatory CPS Reporting & Ethics Code 2.0 Limits',
      misconception: 'Meeting 5% supervision in a single monthly contact, letting HIPAA block CPS reporting, or misunderstanding the $10 occasional gift ceiling and 30-day BACB self-report rule.',
      remediationSteps: [
        'Verify ALL monthly BACB supervision criteria: >= 5% of total monthly RBT service hours + >= 2 synchronous face-to-face contacts + >= 1 individual contact + >= 1 live client observation + 7-year log retention.',
        'Separate legal Consent (parent intake authorization) from ongoing Client Assent (active willingness); never share client info on social media or personal phones, yet ALWAYS report suspected abuse/neglect to CPS/APS promptly + notify BCBA.',
        'Anchor Ethics Code 2.0 boundaries: ZERO multiple relationships (no babysitting, bartering, or personal favors), decline gifts > $10 USD or recurring tokens (<= $10 only if occasional/customary), wait >= 2 years for former-client romance, and self-report qualifying events to BACB within 30 calendar days.',
      ],
      practiceItemIds: [...byTopic('4.2').slice(0, 2), ...byTopic('4.4').slice(0, 2), ...byTopic('4.5').slice(0, 2)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'rbt-ws-01-measurement-graph-ioa-audit',
      title: 'Workshop 1: Measurement Selection, Rate/Interval/IOA Computations & Visual Graphing Audit',
      chapterId: 'rbt-ch-01',
      unitId: BACB_RBT_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a clinical data-integrity review, your BCBA presents four session logs for a 7-year-old learner: (1) Vocal protests occurred 18 times in a 45-minute Monday session and 20 times in a 60-minute Tuesday session—a trainee claims Tuesday was worse; (2) A classroom technician uses 30-second Whole Interval Recording for silent reading and scores interval 5 as "+" even though the learner stared out the window for 4 seconds; (3) Two independent observers record 16 and 20 instances of hand-biting in the same 30-minute observation, while on a separate 20-trial DTT sheet they agree on 17 trials; and (4) After Baseline ends on Session 10 and FCT starts on Session 11, the trainee connects dot 10 straight to dot 11 across the phase-change line. Audit and correct every measurement and graphing error.',
      stimulus: 'Mon 18/45m vs Tue 20/60m | 30s WIR with 4s break scored "+" | IOA counts 16 vs 20 & DTT 17/20 | Connected dots across Session 10->11 phase line.',
      taskParts: [
        'Compute exact hourly and per-minute rates for Monday and Tuesday to prove which session actually had the higher rate of vocal protests.',
        'Correct the Whole Interval Recording scoring error on interval 5 and explain the directional estimation bias of WIR vs. Partial Interval Recording.',
        'Calculate exact Total-Count IOA and Trial-by-Trial IOA percentages (comparing against the 80% clinical reliability benchmark) and specify the proper equal-interval graphing fix for Session 10 to Session 11.',
      ],
      planningFrame: [
        { step: '1. Rate Comparison', guidance: 'Monday = 18 / 45 min = 0.40/min (24.0/hr). Tuesday = 20 / 60 min = 0.33/min (20.0/hr). Monday was HIGHER—raw frequency misled because session lengths differed!' },
        { step: '2. WIR Bias & Score', guidance: 'WIR requires 100% continuous engagement across all 30 seconds -> 4s off-task MUST score "-". WIR systematically UNDERestimates duration (best for behaviors targeted for INCREASE), whereas PIR OVERestimates (best for DECREASE).' },
        { step: '3. IOA & Graph Fix', guidance: 'Total-Count IOA = (16 / 20) x 100 = 80.0% (meets >=80% benchmark, though does not verify identical instances!). Trial-by-Trial IOA = (17 / 20) x 100 = 85.0% (PASS). Graphing: BREAK the data path at the vertical phase-change line between Sessions 10 and 11!' },
      ],
      sampleOutline: [
        'Rate Conversion: Comparing raw counts across 45-minute and 60-minute sessions is invalid. Monday’s rate is 18 / 45 = 0.40 responses/minute (24.0/hour), whereas Tuesday’s rate is 20 / 60 = 0.33 responses/minute (20.0/hour); vocal protests actually DECREASED on Tuesday.',
        'Discontinuous Measurement Correction: Under Whole Interval Recording (WIR), an interval scores "+" ONLY when the target behavior persists continuously across the entire 30 seconds. Because the learner looked away for 4 seconds, interval 5 must be corrected to "-". This strict rule causes WIR to underestimate total duration (conservative for increasing on-task behavior), unlike Partial Interval Recording which overestimates duration.',
        'IOA & Graphing Remediation: Total-Count IOA is (16 / 20) x 100 = 80.0% and Trial-by-Trial IOA is (17 / 20) x 100 = 85.0%, both meeting the standard >= 80% reliability benchmark (with the caveat that Total-Count IOA does not prove both observers scored identical instances). On the equal-interval line graph, insert the labeled vertical phase-change line between Session 10 and Session 11 and disconnect the data path across it.',
      ],
      commonPitfalls: [
        'Comparing 18 raw protests vs. 20 raw protests without dividing by 45 minutes and 60 minutes.',
        'Forgetting that WIR underestimates duration and PIR overestimates duration, or leaving Baseline connected to Intervention across a phase-change line.',
      ],
      successCriteria: [
        'Monday 24.0/hr (0.40/min) vs. Tuesday 20.0/hr (0.33/min) calculation and direction are exact.',
        'WIR correction to "-" plus WIR underestimation vs. PIR overestimation distinction are accurate.',
        'Total-Count IOA 80.0%, Trial-by-Trial IOA 85.0%, and broken phase-change line rule are stated cleanly.',
      ],
    },
    {
      id: 'rbt-ws-02-preference-abc-chaining-prompting',
      title: 'Workshop 2: Preference Assessment Design, ABC Analysis, Chaining & Prompt-Fading Plan',
      chapterId: 'rbt-ch-02',
      unitId: BACB_RBT_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'You are supporting a BCBA onboarding a 5-year-old client across four assessment and skill-acquisition tasks: (1) The BCBA asks you to prepare a Paired Stimulus preference assessment with 6 toys and separately asks why a 5-item MSWO might be risky if the client hits whenever toys are removed; (2) During baseline observation, you see the child hit a peer whenever a toy train is taken, causing the peer to hand it back; (3) The client needs to learn a 7-step coat-zipping routine and benefits from immediate natural reinforcement (going outside to recess); and (4) During receptive picture identification, the client now stares at your finger waiting for a point prompt before touching any card. Outline the exact RBT implementation steps.',
      stimulus: '6-toy Paired Stimulus & MSWO removal risk | Peer takes train -> hit -> train returned | 7-step coat routine -> recess | Waiting for point prompt (prompt dependency).',
      taskParts: [
        'Calculate the exact number of pairs required for the 6-toy Paired Stimulus assessment, explain the MSWO removal risk, and recommend the safer alternative preference format.',
        'Record the observed playground episode in objective ABC format and state why descriptive ABC data generate a hypothesis rather than experimental proof.',
        'Select the ideal chaining method for the 7-step coat routine (justifying immediate terminal reinforcement) and specify two prompt-fading / stimulus control transfer steps to eliminate finger-point prompt dependency.',
      ],
      planningFrame: [
        { step: '1. Preference Format', guidance: '6-toy Paired Stimulus = 6 x 5 / 2 = 15 pairs! MSWO removes each chosen toy after brief play, risking tangible-maintained hitting -> recommend Free Operant observation (zero item removal; record duration) to the BCBA.' },
        { step: '2. Objective ABC', guidance: 'A = Peer took toy train from client; B = Client struck peer’s arm once with open hand; C = Peer returned toy train immediately -> Tangible access hypothesis. Descriptive ABC shows correlation only; ONLY BCBA-led Functional Analysis proves causation.' },
        { step: '3. Backward Chain & Fade', guidance: 'Backward Chaining: RBT completes Steps 1–6 (putting arms in, aligning zipper) and learner pulls zipper up on Step 7 to go straight outside to recess (immediate natural terminal reinforcer)! Prompt Dependency: use Constant/Progressive Time Delay (e.g., 0s -> 3s wait) + Differential Reinforcement (bigger/better reinforcement for independent responses than prompted ones) under BCBA direction.' },
      ],
      sampleOutline: [
        'Preference Assessment Plan: A 6-toy Paired Stimulus assessment requires n(n - 1) / 2 = (6 x 5) / 2 = 15 trials so every item is paired once with every other item. Because MSWO requires removing each selected toy after brief access, it can evoke tangible-maintained hitting; Free Operant Observation (allowing unrestricted play with no removals while tracking engagement duration) is the safer alternative to propose to the BCBA.',
        'Objective ABC & FBA Scope: Log strictly observable events—Antecedent: peer removed toy train; Behavior: client struck peer’s arm once with open palm; Consequence: peer dropped train and client regained it. Repeated patterns support a tangible-access hypothesis, yet descriptive ABC data establish correlation only; causal confirmation requires a BCBA-directed experimental Functional Analysis.',
        'Chaining & Prompt Fading: Implement Backward Chaining for the 7-step coat routine so the RBT completes Steps 1–6 and the client masters Step 7 (pulling the zipper up) first, immediately contacting the natural reinforcer of going out to recess. To resolve prompt dependency on receptive cards, follow BCBA stimulus-control-transfer procedures: introduce 3-second Constant or Progressive Time Delay to let the learner beat the gestural prompt, fade gestural cues, and provide higher-magnitude reinforcement strictly for unprompted independent touches.',
      ],
      commonPitfalls: [
        'Computing 6 pairs instead of 15 pairs for a 6-item Paired Stimulus preference assessment.',
        'Calling the coat-zipping multi-step sequence "shaping" instead of Backward Chaining, or assuming ABC data prove functional causation.',
      ],
      successCriteria: [
        '15 pairs formula and Free Operant safety rationale vs. MSWO are exact.',
        'Objective ABC columns without mentalisms and correlation-vs-FA-causation distinction are exact.',
        'Backward Chaining for immediate terminal payoff plus Time Delay + Differential Reinforcement for prompt dependency are exact.',
      ],
    },
    {
      id: 'rbt-ws-03-function-schedules-dr-extinction',
      title: 'Workshop 3: Function-Based Antecedents, Reinforcement Schedules, Differential Reinforcement & Extinction Safety',
      chapterId: 'rbt-ch-03',
      unitId: BACB_RBT_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A BCBA’s Behavior Intervention Plan addresses three distinct client behaviors: (1) During math worksheets, a student flips desks and teachers send him into the hallway—a staff member suggests "just ignore him and let him sit there"; (2) To maintain reading fluency, the student uses a 6-token board where tokens are earned on an FR-3 schedule, then the BCBA wants to shift to a VR schedule with stronger resistance to extinction; and (3) On Day 2 of implementing FCT ("Break please") paired with escape extinction, desk-flipping spikes from 3 to 9 times per hour and the learner begins hurling heavy metal chairs toward classmates. Specify the exact ABA analysis and RBT response.',
      stimulus: 'Math desk-flip -> hallway (escape) | 6-token board at FR-3 -> VR shift | Day 2 spike 3->9/hr + throwing heavy metal chairs at peers.',
      taskParts: [
        'Identify the function of desk-flipping, explain why "ignoring him and letting him sit idle" backfires, and design two proactive antecedent interventions (choosing among High-p, Premack, and NCR).',
        'Calculate total responses required to fill the 6-token board at FR-3, explain why a VR schedule resists extinction better than FR, and warn against ratio strain.',
        'Classify the Day 2 spike from 3 to 9 occurrences per hour, explain how FCT operates as DRA, and state the immediate RBT priority the moment heavy metal chairs endanger peers.',
      ],
      planningFrame: [
        { step: '1. Escape & Antecedents', guidance: 'Function = Social Negative (Escape from math demands). Planned ignoring + sitting idle DELIVERS escape reinforcement (makes it WORSE)! Antecedents: High-p request sequence (3–5 easy math/motor tasks before worksheet) + Premack First-Then ("First 3 problems -> Then 2-min break") or scheduled FT NCR breaks.' },
        { step: '2. Token & VR Math', guidance: '6 tokens x FR-3 = 18 total responses per backup reinforcer! VR delivers reinforcement after an unpredictable average response count -> highest steady rate, minimal post-reinforcement pause, MAX extinction resistance. Thin gradually to prevent Ratio Strain!' },
        { step: '3. Burst, FCT & Crisis', guidance: '3 -> 9/hr on Day 2 = classic Extinction Burst! FCT ("Break please") = communicative DRA delivering the EXACT functional reinforcer (escape/break). The instant heavy metal chairs threaten classmates -> IMMINENT SAFETY HAZARD -> STOP extinction-only routine, execute written Crisis/Emergency Safety Protocol to protect peers/client, and notify BCBA immediately!' },
      ],
      sampleOutline: [
        'Function & Antecedent Plan: Desk-flipping is maintained by Social Negative Reinforcement (escape from math demands). Applying planned ignoring while letting the student avoid math inadvertently reinforces escape! Effective proactive antecedents include a High-Probability Request Sequence (3–5 rapid easy tasks with praise immediately before math) and the Premack Principle ("First complete 3 problems, then earn a 2-minute preferred break"), plus FT Noncontingent Breaks as authorized.',
        'Token Economy & Schedule Thinning: Filling a 6-token board on an FR-3 schedule requires 6 x 3 = 18 responses before trading tokens for the backup reinforcer. Shifting gradually to a Variable Ratio (VR) schedule removes predictability, eliminating FR post-reinforcement pauses and producing the highest steady response rate and greatest resistance to extinction; schedules must always be thinned incrementally to prevent ratio strain.',
        'Extinction Burst, FCT & Crisis Safety: Teaching "Break please" via Functional Communication Training (FCT) functions as DRA by delivering the matching escape reinforcer for an appropriate mand while escape extinction keeps demands in place during protests. The Day 2 jump from 3 to 9/hour is a classic Extinction Burst. However, the moment the client hurls heavy metal chairs toward peers, physical safety overrides extinction: immediately clear peers, implement the agency-trained Crisis/Emergency Safety Protocol in the written BIP, keep everyone safe, document objectively, and alert the supervising BCBA.',
      ],
      commonPitfalls: [
        'Recommending planned ignoring for an escape-maintained behavior.',
        'Attempting to enforce strict escape extinction while heavy metal chairs are actively endangering classmates instead of activating the Crisis Safety Protocol.',
      ],
      successCriteria: [
        'Escape function, anti-ignoring rationale, and two valid antecedent interventions (High-p, Premack, or NCR) are exact.',
        '18 responses (6 x 3), VR extinction resistance advantage, and ratio strain warning are exact.',
        'Extinction burst, FCT-as-DRA match, and immediate Crisis/Emergency Safety Protocol activation are exact.',
      ],
    },
    {
      id: 'rbt-ws-04-documentation-supervision-ethics-audit',
      title: 'Workshop 4: Objective Documentation, BACB 5% Supervision Audit, Confidentiality & Ethics Code (2.0)',
      chapterId: 'rbt-ch-04',
      unitId: BACB_RBT_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During a monthly compliance audit, an RBT encounters four professional-conduct scenarios: (1) In May, the RBT logged 90 hours of direct ABA therapy and completed ONE 5-hour live client-observation meeting with their BCBA, plus three email check-ins; (2) A draft session note reads: "Maya was lazy and intentionally sabotaged speech trials because she wanted to irritate me"; (3) A grateful parent offers the RBT a $35 restaurant gift card and asks if the RBT can babysit Maya on Friday night; and (4) At an in-home session, Maya shows unexplained cigarette burns on her forearm and whispers that her stepfather burned her, while the RBT also just changed their legal last name after marriage. Resolve all four scenarios under BACB standards.',
      stimulus: '90 RBT hrs + ONE 5h live obs + emails | "Lazy/intentionally sabotaged" note | $35 gift card + Friday babysitting | Unexplained burns/abuse disclosure + legal name change.',
      taskParts: [
        'Audit the May supervision record against ALL BACB ongoing supervision rules (exact 5% minimum hours, face-to-face contact count, individual/client-observation criteria, and log retention period).',
        'Identify the documentation defect in the draft session note and rewrite it into a compliant objective behavioral entry.',
        'Resolve the $35 gift card and babysitting request under RBT Ethics Code (2.0), execute the exact mandatory abuse-reporting protocol, and state the exact BACB self-reporting deadline for the legal name change.',
      ],
      planningFrame: [
        { step: '1. Supervision Audit', guidance: '5% of 90 hours = 4.5 hours required -> 5.0 hours MEETS the 5% total, AND live client observation meets the 1-individual + 1-observation rules, YET it FAILS because there was only ONE synchronous face-to-face contact (minimum is TWO/month; emails do NOT count!). Keep logs >= 7 years.' },
        { step: '2. Objective Rewrite', guidance: 'Draft uses subjective mentalisms ("lazy," "intentionally sabotaged," "wanted to irritate"). Rewrite strictly with observable topography, exact trial counts/durations, and BIP steps followed.' },
        { step: '3. Ethics, CPS & 30d', guidance: '$35 gift card EXCEEDS $10 occasional threshold -> politely decline & inform BCBA! Babysitting = prohibited Multiple Relationship -> decline immediately! Cigarette burns + abuse disclosure = MANDATORY immediate CPS report per state law + notify BCBA (do NOT investigate or confront stepfather!). Legal name change = self-report to BACB within 30 calendar days!' },
      ],
      sampleOutline: [
        'BACB Supervision Audit: Five percent of 90 monthly service hours is 4.5 hours. Although the single 5-hour live observation exceeded 4.5 hours and satisfied the individual and direct client observation elements, the month FAILS BACB ongoing supervision standards because it included only ONE synchronous face-to-face contact instead of the mandatory minimum of TWO (asynchronous emails never count). Schedule a second synchronous face-to-face contact promptly and maintain signed logs for at least 7 years.',
        'Objective Session Note Rewrite: Remove all subjective mentalisms ("lazy," "intentionally," "irritate"). Objective version: "During 15 vocal-imitation trials, Maya looked away from materials on 9 trials, pushed picture cards off the desk 3 times, and responded independently on 6/15 trials (40%); RBT implemented the written 3-second time-delay prompt and DRA token protocol."',
        'Ethics Boundaries, Mandatory Reporting & 30-Day Self-Report: Politely decline the $35 gift card (exceeds RBT Ethics Code 2.0 Standard 1.11’s $10 occasional nominal limit) and decline the Friday babysitting request (creates a prohibited multiple relationship), informing the BCBA of both. For Maya’s unexplained burns and abuse disclosure, mandatory reporting overrides HIPAA confidentiality: document strictly objective observations, file an immediate report with Child Protective Services (CPS) per state law, notify your BCBA right away, and NEVER confront the stepfather or conduct a personal investigation. Finally, report your legal name change to the BACB within 30 calendar days.',
      ],
      commonPitfalls: [
        'Declaring May supervision compliant solely because 5 hours >= 4.5 hours while overlooking the 2-contact synchronous minimum.',
        'Assuming HIPAA prevents calling CPS without parent consent, or waiting until annual renewal to report a legal name change to the BACB.',
      ],
      successCriteria: [
        '4.5-hour 5% calculation, failure due to only 1 synchronous face-to-face contact (emails invalid), and 7-year retention are exact.',
        'Mentalism removal and observable, measurable note rewrite are exact.',
        '$35 gift decline (>$10), babysitting multiple-relationship decline, immediate CPS + BCBA mandatory report (no confronting/investigating), and 30-day BACB self-report are exact.',
      ],
    },
  ];

  const flashcards = [
    { id: 'rbt-fc-01', unitId: BACB_RBT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Rate, Duration, Latency, and Interresponse Time (IRT) with their exact stopwatch triggers.', back: 'Rate divides count by time (compares unequal sessions); Duration times onset-to-offset; Latency times SD/instruction-to-response onset; IRT times offset of one response to onset of the next (N responses yield N-1 IRTs).' },
    { id: 'rbt-fc-02', unitId: BACB_RBT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the scoring rules and systematic duration bias for Partial Interval, Whole Interval, and Momentary Time Sampling.', back: 'Partial Interval scores "+" for ANY occurrence and OVERestimates duration (target decrease); Whole Interval requires 100% continuous occurrence and UNDERestimates duration (target increase); MTS checks strictly the exact end instant (ideal for groups).' },
    { id: 'rbt-fc-03', unitId: BACB_RBT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Permanent Product Recording, Percentage of Opportunities, and Trials-to-Criterion.', back: 'Permanent Product scores tangible lasting outcomes after behavior ends; Percentage of Opportunities computes (Independent Correct / Total Opportunities) x 100; Trials-to-Criterion counts cumulative trials needed to hit a mastery criterion (lower = faster).' },
    { id: 'rbt-fc-04', unitId: BACB_RBT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Identify the X/Y axes, phase-change line rule, and three visual analysis properties of an equal-interval line graph.', back: 'The horizontal X-axis (abscissa) tracks sessions/time and vertical Y-axis (ordinate) tracks behavior; NEVER connect data points across vertical Phase-Change Lines; interpret graphs by Level (height), Trend (slope), and Variability (bounce).' },
    { id: 'rbt-fc-05', unitId: BACB_RBT_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the formulas for Total-Count IOA and Interval/Trial IOA, plus when to use Scored vs. Unscored-Interval IOA.', back: 'Total-Count IOA = (Smaller / Larger) x 100 and Interval/Trial IOA = (Agreements / Total) x 100 (benchmark >= 80%); use Scored-Interval IOA for very low-rate behaviors and Unscored-Interval IOA for very high-rate behaviors.' },
    { id: 'rbt-fc-06', unitId: BACB_RBT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Free Operant, Single Stimulus, Paired Stimulus, MSWO, and MSW preference assessments.', back: 'Free Operant never removes items (low behavior risk); Single presents 1 item; Paired presents 2 items in n(n-1)/2 pairs (highest precision); MSWO removes each CHOSEN item for fast ranking; MSW keeps the chosen item and replaces unchosen ones.' },
    { id: 'rbt-fc-07', unitId: BACB_RBT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Indirect FBA, Descriptive ABC Data, and Experimental Functional Analysis (FA).', back: 'Indirect methods use interviews/rating scales (fast, subjective); Descriptive ABC logs observable Antecedent-Behavior-Consequence correlations to build hypotheses; ONLY a BCBA-directed Experimental FA proves causal functional control.' },
    { id: 'rbt-fc-08', unitId: BACB_RBT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Discrete Trial Training (DTT) and Natural Environment Teaching (NET).', back: 'DTT is adult-led, structured massed practice cycling SD -> Prompt -> Response -> Consequence -> brief ITI (1–5s); NET is learner-initiated, follows current motivation in natural routines, and delivers direct functional reinforcers for stronger generalization.' },
    { id: 'rbt-fc-09', unitId: BACB_RBT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Forward Chaining, Backward Chaining, Total-Task Presentation, and Shaping.', back: 'Chaining teaches multi-step task analyses: Forward teaches Step 1 first, Backward teaches the FINAL step first for immediate natural reinforcement, and Total-Task teaches all steps each trial; Shaping refines ONE behavior via successive approximations.' },
    { id: 'rbt-fc-10', unitId: BACB_RBT_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast Most-to-Least, Least-to-Most, Time Delay, Stimulus Generalization, Response Generalization, and Maintenance.', back: 'MTL fades down from high support (errorless); LTM gives independent chance first; Time Delay adds wait seconds to transfer stimulus control; Stimulus Gen = same skill across new settings/people; Response Gen = untrained equivalent forms; Maintenance = endures over time.' },
    { id: 'rbt-fc-11', unitId: BACB_RBT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Name the Four Functions of Behavior (SEAT) and distinguish Negative Reinforcement from Punishment.', back: 'SEAT = Sensory/Automatic, Escape (Social Negative), Attention (Social Positive), and Tangible (Social Positive); Reinforcement ALWAYS increases future behavior (Negative = remove aversive demand), whereas Punishment ALWAYS decreases future behavior.' },
    { id: 'rbt-fc-12', unitId: BACB_RBT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast EO vs. AO (Motivating Operations), Noncontingent Reinforcement (NCR), High-p Sequence, and Premack Principle.', back: 'EO increases reinforcer value and evokes behavior while AO decreases value and abates; NCR delivers reinforcers on response-independent FT/VT schedules; High-p runs 3–5 easy requests before a hard one; Premack pairs First low-p -> Then high-p.' },
    { id: 'rbt-fc-13', unitId: BACB_RBT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Match CRF, FR, VR, FI, VI, and Token Economies to their response patterns and extinction resistance.', back: 'CRF builds new skills; FR yields high rates + post-reinforcement pause; VR yields the highest steady rate and max extinction resistance; FI produces a scallop; VI produces steady moderate rates; Tokens act as conditioned reinforcers traded for backups.' },
    { id: 'rbt-fc-14', unitId: BACB_RBT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate DRA, FCT, DRI, DRO, and DRL with their defining operational rules.', back: 'DRA reinforces an appropriate alternative (FCT teaches a communicative mand matching function); DRI reinforces a physically IMPOSSIBLE behavior; DRO reinforces ZERO problem behavior across an interval; DRL reduces an acceptable behavior to a lower rate.' },
    { id: 'rbt-fc-15', unitId: BACB_RBT_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Function-Matched Extinction, Extinction Burst, Spontaneous Recovery, Response Cost, and Crisis Priority.', back: 'Extinction withholds the specific maintaining reinforcer (Escape Extinction keeps the demand in place!); expect an early Burst and later Spontaneous Recovery; Response Cost is Negative Punishment; imminent danger triggers the Crisis Safety Protocol first.' },
    { id: 'rbt-fc-16', unitId: BACB_RBT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State the core rules of objective RBT session notes, data integrity, and timely supervisor reporting.', back: 'Session notes describe strictly observable behaviors, exact metrics, BIP fidelity, and attributed caregiver reports (sleep/meds) with ZERO mentalisms; never fabricate missed data, and report spikes, injuries, data loss, or parent concerns promptly to the BCBA.' },
    { id: 'rbt-fc-17', unitId: BACB_RBT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List every BACB monthly ongoing RBT supervision requirement and log retention standard.', back: 'RBTs require >= 5% of total monthly behavior-technician service hours across >= 2 synchronous face-to-face contacts (in-person or live video), including >= 1 individual meeting and >= 1 live client observation, with signed logs retained >= 7 years.' },
    { id: 'rbt-fc-18', unitId: BACB_RBT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Informed Consent from Client Assent, and summarize Dignity, Cultural Humility, and LRE.', back: 'Informed Consent is legal guardian/adult authorization while Assent is the client’s ongoing active willingness (respect assent withdrawal per BCBA protocol); uphold privacy/respectful speech, honor family cultural values, and prioritize Least Restrictive positive supports.' },
    { id: 'rbt-fc-19', unitId: BACB_RBT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize HIPAA/FERPA confidentiality, social media boundaries, and mandatory abuse/neglect reporting duties.', back: 'Protect clinical PHI (HIPAA) and school records (FERPA) on encrypted agency devices with ZERO client social media posts or personal follows; suspected abuse/neglect legally overrides confidentiality—report promptly to CPS/APS + BCBA without investigating.' },
    { id: 'rbt-fc-20', unitId: BACB_RBT_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State RBT Ethics Code (2.0) thresholds for Multiple Relationships, Gifts, Romantic Boundaries, and BACB Self-Reporting.', back: 'Avoid all multiple relationships (no babysitting, bartering, or social favors); decline gifts > $10 USD or recurring tokens (<= $10 only if occasional/customary); wait >= 2 years for former-client romance; self-report qualifying events to BACB within 30 calendar days.' },
  ];

  const memoryAids = [
    {
      id: 'rbt-aid-01',
      unitId: BACB_RBT_UNITS[0].id,
      title: 'D1 Memory Anchor: "Rate=Count/Time · Lat=SD->Start · IRT=R->R · PIR Over / WIR Under · Break Phase Lines"',
      content: 'Use Rate whenever session lengths vary. PIR (any second) OVERestimates -> target DECREASE; WIR (entire interval) UNDERestimates -> target INCREASE; MTS = exact end moment. Graph: X = time, Y = behavior, NEVER connect across phase lines. Total-Count IOA = Smaller/Larger x 100 (>=80%).',
    },
    {
      id: 'rbt-aid-02',
      unitId: BACB_RBT_UNITS[1].id,
      title: 'D2 Memory Anchor: "Paired=n(n-1)/2 · MSWO=Remove Chosen · ABC=Hypoth / FA=Cause · BackChain=Last Step First"',
      content: 'Free Operant = zero removal; MSWO removes chosen for fast rank; MSW keeps chosen. DTT = SD->Prompt->R->Sr+->ITI; NET = learner MO + direct natural reinforcer. Chaining = multi-step (Backward = immediate terminal payoff); Shaping = 1 behavior refined. Stim Gen = new settings; Resp Gen = new forms.',
    },
    {
      id: 'rbt-aid-03',
      unitId: BACB_RBT_UNITS[2].id,
      title: 'D3 Memory Anchor: "SEAT Functions · MO=Value / SD=Avail · VR=Max Persist / FI=Scallop · DRI=Impossible Together"',
      content: 'Negative Reinforcement (Escape) INCREASES behavior; Punishment DECREASES behavior. NCR = time-based (FT/VT), response-independent! High-p = 3–5 easy -> 1 hard; Premack = First-Then. DRI = physically impossible together; FCT = communicative DRA. Extinction matches function (NOT always ignore!); Danger -> Crisis Protocol FIRST.',
    },
    {
      id: 'rbt-aid-04',
      unitId: BACB_RBT_UNITS[3].id,
      title: 'D4 Memory Anchor: "Zero Mentalisms · 5% + 2 Face-to-Face + 7-Yr Logs · CPS Beats HIPAA · Gifts <= $10 · 30d Report"',
      content: 'Notes = observable/measurable only. Supervision = >=5% monthly hours + >=2 synchronous contacts (>=1 indiv, >=1 live client obs); never practice alone. Legal Consent != Client Assent. Zero social media posts. Suspected abuse -> CPS/APS + BCBA (no investigating!). No babysitting; Gifts <= $10 occasional only; Self-report <= 30 calendar days.',
    },
  ];

  const topicDiagnosticRoutes = BACB_RBT_TOPICS.map((t) => {
    const unit = BACB_RBT_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `rbt-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.75,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = BACB_RBT_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `rbt-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 30,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted BACB RBT items.`,
    };
  });

  const spacedReviewPlans = BACB_RBT_UNITS.map((u, idx) => ({
    id: `rbt-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = BACB_RBT_UNITS.map((u, idx) => ({
    id: `rbt-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `rbt-diag-0${idx + 1}-${['measurement-graphing-ioa', 'assessment-skill-acquisition', 'behavior-reduction-reinforcement', 'documentation-supervision-ethics'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'rbt-ladder-foundation',
      title: 'Ladder 1: Measurement Basics, Preference Assessments, SEAT Functions & Objective Notes (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'rbt-ladder-applied',
      title: 'Ladder 2: Interval Bias, DTT/NET, Chaining/Prompts, Schedules, DR & BACB Supervision (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'rbt-ladder-mastery',
      title: 'Ladder 3: Multi-Rule IOA/Rate Math, Extinction Safety, CPS Mandatory Reporting & Ethics Code 2.0 (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of BACB_RBT_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `rbt-form-${fIdx + 1}`,
      title: `BACB RBT Registered Behavior Technician Timed Form ${fIdx + 1} (100 Items · 105 Min)`,
      timeLimitMinutes: 105,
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

module.exports = { buildBacbRbtStudyLayers };

'use strict';

// 45 Original PMI Project Management (PMP/CAPM) Wave 2 Items (Process):
// - Unit 3 (Process I: Lifecycles, Scope, CPM/PERT & Agile Delivery): +23 (3.1x5, 3.2x6, 3.3x6, 3.4x6)
// - Unit 4 (Process II: EVM, Quality, Risk, Contracts & Closure): +22 (4.1x6, 4.2x5, 4.3x6, 4.4x5)
// Carries 26 executable Node-verified mathCheck() routines!

const {
  assertClose,
  assertEqual,
  pertMean,
  pertSd,
  contractPta,
} = require('./pmi_project_management_blueprint.cjs');

function mk(unit, topicId, practiceId, difficulty, cognitiveProcess, prompt, answer, distractors, rationale, wrongReasons, mathCheck) {
  return {
    unit, topicId, practiceId, difficulty, cognitiveProcess,
    prompt, answer, distractors, rationale, wrongReasons,
    ...(typeof mathCheck === 'function' ? { mathCheck } : {}),
  };
}

const PMI_WAVE2_PROCESS = [
  // ---- 3.1 Lifecycles (Predictive, Iterative, Incremental, Agile, Hybrid) (+5 items) ----
  mk(3, '3.1', 'PM2', 'foundational', 'apply',
    'A civil engineering firm is constructing a standardized concrete highway overpass with stable blueprints, strict DOT inspection milestones, and prohibitively high cost of mid-build structural changes. Which development lifecycle best fits this project?',
    'Predictive (plan-driven / waterfall) lifecycle with upfront scope baseline',
    ['Pure exploratory Agile with weekly unbaselined structural pillar redesigns', 'Ad-hoc Kanban skipping formal engineering blueprints before pouring concrete', 'Pure iterative prototyping demolishing finished bridge piers every two weeks'],
    'Predictive lifecycles excel when requirements are well understood upfront, regulatory checkpoints are rigid, and late physical changes are prohibitively expensive—allowing comprehensive upfront engineering and baseline control.',
    ['Weekly structural redesigns during active concrete pouring would trigger catastrophic safety and cost failure.', 'Skipping formal structural engineering blueprints violates public safety codes and DOT compliance.', 'Demolishing physical piers repeatedly is financially and structurally absurd for civil construction.']),
  mk(3, '3.1', 'PM2', 'intermediate', 'apply',
    'A medical device manufacturer must combine fixed hardware regulatory certification milestones (FDA physical testing) with rapidly evolving embedded companion-app UI requirements driven by clinician trials. Which delivery approach is optimal?',
    'Hybrid lifecycle pairing predictive hardware gates with Agile software sprints',
    ['Pure waterfall freezing every mobile app UI button two years before trials', 'Pure Agile skipping mandatory FDA hardware verification documentation', 'Retire-only lifecycle outsourcing all regulatory compliance to end patients'],
    'A hybrid lifecycle tailors the best of both worlds: plan-driven stage gates manage rigid physical hardware manufacturing and FDA testing, while short Agile iterations adapt the companion app rapidly from clinician feedback.',
    ['Freezing mobile UI details years before clinician feedback risks shipping an unusable medical workflow.', 'Skipping mandatory FDA hardware verification is illegal and prevents regulatory clearance.', 'Patients cannot assume manufacturer regulatory certification responsibilities under medical device law.']),
  mk(3, '3.1', 'PM2', 'intermediate', 'apply',
    'How do an Iterative lifecycle and an Incremental lifecycle differ in their primary optimization goal according to the PMI Agile Practice Guide?',
    'Iterative refines correctness via prototypes; Incremental speeds up usable deliveries',
    ['Iterative forbids customer feedback until closure; Incremental forbids testing', 'Iterative applies strictly to bridges; Incremental applies strictly to accounting', 'Iterative removes all planning; Incremental requires one single final launch'],
    'Iterative approaches refine a solution through successive prototypes and feedback loops to improve correctness, whereas incremental approaches deliver finished, usable slices rapidly to speed value realization; Agile blends both.',
    ['Iterative development depends heavily on frequent stakeholder feedback on prototypes to refine correctness.', 'Both lifecycle patterns are industry-agnostic delivery strategies rather than sector-locked templates.', 'Incremental delivery releases multiple usable slices progressively rather than waiting for one single launch.']),
  mk(3, '3.1', 'PM2', 'intermediate', 'apply',
    'On the Stacey Complexity Matrix, an R&D team faces HIGH requirements uncertainty (customers keep shifting priorities) and HIGH technical uncertainty (brand-new AI model architecture). Which lifecycle strategy minimizes wasted investment?',
    'Adaptive (Agile) short timeboxed iterations with frequent inspect-and-adapt spikes',
    ['Detailed five-year upfront Gantt baseline locking every technical task on Day 1', 'Fixed-price turnkey contract bidding out undefined specs to the lowest bidder', 'Zero-feedback execution hiding the product from users until Month 24'],
    'High requirements and technical uncertainty place the work in the Complex zone of the Stacey Matrix, where short Agile feedback cycles, architectural spikes, and empirical inspection outperform rigid upfront forecasting.',
    ['A rigid five-year upfront plan becomes obsolete within weeks under high requirements and tech uncertainty.', 'Bidding undefined scope as a fixed-price contract invites massive risk premiums and change-order disputes.', 'Hiding evolving R&D outputs for two years maximizes the chance of building the wrong product.']),
  mk(3, '3.1', 'PM2', 'advanced', 'analyze',
    'A pharmaceutical company wants to transition gradually from predictive delivery to Agile on a regulated drug-trial portal without shocking compliance auditors. Which hybrid transition pattern introduces low-risk agility first?',
    'Keep predictive release governance while running Agile sprints inside execution',
    ['Delete all audit trails overnight and ban written validation test protocols', 'Fire all project managers on Day 1 before training product owners or teams', 'Run waterfall planning forever while renaming status meetings "Daily Scrums"'],
    'Embedding iterative Agile development cycles within a familiar predictive regulatory release wrapper ("Agile inside predictive governance") delivers rapid feedback and defect reduction while preserving full audit compliance.',
    ['Deleting regulatory audit trails violates FDA/GxP validation law and jeopardizes trial approval.', 'Removing delivery leadership before Agile roles mature creates governance chaos and missed milestones.', 'Merely renaming traditional status calls without empirical iteration yields zero real Agile agility.']),

  // ---- 3.2 Charter, WBS, Scope Baseline, Gold Plating & Change Control (+6 items; 1 mathCheck) ----
  mk(3, '3.2', 'PM2', 'foundational', 'apply',
    'Which three components together form the formal Scope Baseline in a predictive project?',
    'Project Scope Statement, WBS, and WBS Dictionary (all three)',
    ['Project Charter, Stakeholder Register, and Issue Log', 'Network Diagram, Risk Register, and Vendor Invoice Ledger', 'Team Charter, Daily Scrum Notes, and Sprint Burndown Chart'],
    'In PMI predictive project management, the approved Scope Baseline consists strictly of the Project Scope Statement, the hierarchical WBS, and the WBS Dictionary detailing each work package—changes require formal CCB approval.',
    ['The Project Charter authorizes the project at kickoff rather than forming part of the Scope Baseline.', 'Network diagrams, risk registers, and invoices belong to schedule, risk, and procurement management.', 'Team charters and burndown charts are Agile collaboration artifacts rather than a predictive Scope Baseline.']),
  mk(3, '3.2', 'PM2', 'intermediate', 'apply',
    'A well-meaning front-end developer finishes an approved checkout form two days early and decides on his own to add an unrequested animated loyalty-points widget "to delight the client." What scope defect is this, and how must the PM respond?',
    'Gold plating — halt the unauthorized addition and follow formal change control',
    ['Progressive elaboration — reward the developer for bypassing scope sign-off', 'Fast tracking — approve the widget automatically because it took two days', 'Value engineering — skip QA testing since the client did not pay for it'],
    'Gold plating is adding unapproved extras beyond the scope baseline; even if "free," it introduces untested defect, maintenance, and security risks and must be stopped or routed through formal Integrated Change Control.',
    ['Progressive elaboration refines approved scope details systematically; it never justifies unapproved extras.', 'Fast tracking compresses schedules by overlapping planned activities, not adding unrequested features.', 'Unrequested features still require full testing and support, making silent additions risky rather than free.']),
  mk(3, '3.2', 'PM2', 'intermediate', 'apply',
    'What is the core 100% Rule governing a properly decomposed Work Breakdown Structure (WBS)?',
    'The WBS captures 100% of authorized project work—no missing scope and no extras',
    ['Every work package must take exactly 100 hours of developer effort', 'The WBS must be split into exactly 100 leaf nodes regardless of project size', '100% of WBS entries must list individual employee names rather than deliverables'],
    'The WBS 100% Rule states that the sum of child elements at every level must equal 100% of the parent deliverable, ensuring all authorized project and management deliverables are included while excluding out-of-scope work.',
    ['Work package duration varies by project complexity (often 8–80 hours) rather than a rigid 100-hour rule.', 'WBS size scales naturally with project scope instead of forcing an arbitrary 100-node count.', 'A WBS is strictly deliverable-oriented (nouns), whereas resource assignments sit in a RAM/RACI chart.']),
  mk(3, '3.2', 'PM2', 'intermediate', 'apply',
    'During execution of a predictive ERP upgrade, a department manager emails a developer directly asking for a custom PDF export not in the WBS. What is the exact first action the project manager should take once informed?',
    'Log a formal change request and analyze its cost, schedule, and risk impacts',
    ['Tell the developer to code the PDF export quietly before the sponsor notices', 'Reject the department manager\'s request permanently without evaluating value', 'Update the Cost Baseline immediately before consulting the Change Control Board'],
    'Integrated Change Control requires documenting every requested scope addition as a formal change request, evaluating its integrated impacts across schedule, budget, quality, and risk, and presenting options to the CCB for approval or rejection.',
    ['Silent unapproved implementation causes scope creep and destroys baseline integrity.', 'Dismissing stakeholder requests without impact analysis misses legitimate high-value business improvements.', 'Updating baselines before formal CCB approval violates baseline governance rules.']),
  mk(3, '3.2', 'PM2', 'intermediate', 'apply',
    'How do the Validate Scope and Control Quality processes differ during predictive project execution?',
    'Control Quality checks internal correctness; Validate Scope secures customer acceptance',
    ['Control Quality happens only after project closure; Validate Scope happens at kickoff', 'Validate Scope checks internal unit tests; Control Quality signs vendor invoices', 'Control Quality and Validate Scope are identical synonyms used interchangeably'],
    'Control Quality is typically performed first internally by the project team to verify deliverables meet technical specifications (producing Verified Deliverables), followed by Validate Scope where the customer/sponsor formally inspects and accepts them (Accepted Deliverables).',
    ['Both processes occur during execution and monitoring well before final project closure.', 'Internal unit/defect testing belongs to Control Quality, while formal customer sign-off belongs to Validate Scope.', 'PMI explicitly distinguishes technical correctness (Control Quality) from formal stakeholder acceptance (Validate Scope).']),
  mk(3, '3.2', 'PM2', 'advanced', 'analyze',
    'A WBS decomposes a portal into 4 Level-2 deliverables, each containing 5 Level-3 work packages. If every work package averages 32 hours of effort, what is the bottom-up total effort estimate across the WBS?',
    '640 hours total (20 work packages × 32 hours each)',
    ['480 hours total (15 work packages × 32 hours each)', '128 hours total (4 deliverables × 32 hours each)', '800 hours total (25 work packages × 32 hours each)'],
    'With 4 deliverables × 5 work packages = 20 work packages total, bottom-up WBS roll-up yields 20 × 32 hours = 640 hours of estimated work.',
    ['4 × 5 equals 20 work packages rather than 15, making 480 hours an underestimate.', '128 hours applies 32 hours per Level-2 deliverable instead of per Level-3 work package.', '25 work packages would require 5 deliverables × 5 packages rather than 4 × 5.'],
    () => {
      const wps = 4 * 5;
      assertEqual(wps, 20, 'pmi-w2-3.2-wps');
      assertEqual(wps * 32, 640, 'pmi-w2-3.2-hrs');
    }),

  // ---- 3.3 CPM, Float/Slack, PERT Three-Point & Compression (+6 items; 6 mathCheck) ----
  mk(3, '3.3', 'PM3', 'foundational', 'apply',
    'During a warehouse ERP rollout, two independent workstreams merge at Go-Live: Stream Alpha runs Design(5d) -> Build(9d) -> Cutover(4d), while Stream Beta runs Training(6d) -> Staging(8d). What are the Critical Path duration and Stream Beta\'s Total Float?',
    'Critical path = 18 days (Stream Alpha); Stream Beta has 4 days float',
    ['Critical path = 14 days (Path 2); Path 1 has 4 days of total float', 'Critical path = 32 days (both paths summed); total float is 0 days', 'Critical path = 18 days (Path 1); Path 2 has 0 days of total float'],
    'Path 1 duration = 5 + 9 + 4 = 18 days; Path 2 duration = 6 + 8 = 14 days. The longest path (18 days) is the Critical Path with zero float, and Path 2 has 18 − 14 = 4 days of total float.',
    ['The critical path is always the longest network duration (18 days), never the shorter 14-day path.', 'Parallel paths run concurrently rather than sequentially, so their durations do not sum to 32 days.', 'Path 2 finishes 4 days earlier than the 18-day critical path, giving it 4 days of float, not 0.'],
    () => {
      const p1 = 5 + 9 + 4;
      const p2 = 6 + 8;
      assertEqual(p1, 18, 'pmi-w2-3.3-p1');
      assertEqual(p2, 14, 'pmi-w2-3.3-p2');
      assertEqual(p1 - p2, 4, 'pmi-w2-3.3-flt');
    }),
  mk(3, '3.3', 'PM3', 'intermediate', 'apply',
    'Activity M has Early Start (ES) = Day 7, Duration = 5 days, and Late Finish (LF) = Day 19. Using standard zero-based CPM convention (EF = ES + Dur, LS = LF − Dur), what are Early Finish (EF), Late Start (LS), and Total Float?',
    'EF = Day 12, LS = Day 14, and Total Float = 7 days',
    ['EF = Day 12, LS = Day 14, and Total Float = 2 days', 'EF = Day 14, LS = Day 12, and Total Float = 5 days', 'EF = Day 12, LS = Day 19, and Total Float = 12 days'],
    'EF = ES + Duration = 7 + 5 = Day 12. LS = LF − Duration = 19 − 5 = Day 14. Total Float = LS − ES = 14 − 7 = 7 days (equivalently LF − EF = 19 − 12 = 7 days).',
    ['LS − ES = 14 − 7 = 7 days, whereas 2 days mistakenly subtracts EF (12) from LS (14).', 'EF = 7 + 5 = 12 and LS = 19 − 5 = 14; swapping them produces an invalid negative float.', 'LS equals LF minus duration (14), not LF itself (19).'],
    () => {
      const es = 7, dur = 5, lf = 19;
      const ef = es + dur;
      const ls = lf - dur;
      assertEqual(ef, 12, 'pmi-w2-3.3-ef');
      assertEqual(ls, 14, 'pmi-w2-3.3-ls');
      assertEqual(ls - es, 7, 'pmi-w2-3.3-tf');
    }),
  mk(3, '3.3', 'PM3', 'intermediate', 'apply',
    'An engineer provides three-point estimates for database schema migration: Optimistic (O) = 8 days, Most Likely (M) = 14 days, Pessimistic (P) = 32 days. What are the Beta (PERT) expected duration and standard deviation?',
    'Expected duration = 16 days and standard deviation = 4 days',
    ['Expected duration = 18 days and standard deviation = 4 days', 'Expected duration = 16 days and standard deviation = 8 days', 'Expected duration = 14 days and standard deviation = 6 days'],
    'PERT Beta mean = (O + 4M + P) / 6 = (8 + 56 + 32) / 6 = 96 / 6 = 16 days. Standard deviation σ = (P − O) / 6 = (32 − 8) / 6 = 24 / 6 = 4 days.',
    ['18 days is the simple triangular mean (8 + 14 + 32) / 3 rather than the Beta-weighted PERT mean.', 'Dividing (32 − 8) by 3 instead of 6 doubles the standard deviation to 8 days.', '14 days is merely the Most Likely estimate, ignoring the heavy pessimistic skew toward 32 days.'],
    () => {
      assertClose(pertMean(8, 14, 32), 16, 1e-6, 'pmi-w2-3.3-pert-m');
      assertClose(pertSd(8, 32), 4, 1e-6, 'pmi-w2-3.3-pert-sd');
    }),
  mk(3, '3.3', 'PM3', 'intermediate', 'apply',
    'A critical-path task has PERT expected duration = 20 days and standard deviation σ = 2.5 days. What is the approximate 95% confidence interval (±2σ) for completing this activity?',
    '15 to 25 days (20 ± 2 × 2.5 days)',
    ['17.5 to 22.5 days (20 ± 1 × 2.5 days)', '12.5 to 27.5 days (20 ± 3 × 2.5 days)', '18 to 22 days (20 ± 2 days flat)'],
    'Under the normal approximation for PERT estimates, ±1σ covers ~68%, ±2σ covers ~95%, and ±3σ covers ~99.7%. Here 2σ = 2 × 2.5 = 5 days, producing a 95% range of 20 − 5 = 15 days to 20 + 5 = 25 days.',
    ['17.5 to 22.5 days represents the ±1σ (~68%) confidence interval rather than the 95% (±2σ) range.', '12.5 to 27.5 days represents the ±3σ (~99.7%) interval rather than ±2σ (~95%).', 'Adding ±2 days ignores the 2.5-day standard deviation magnitude.'],
    () => {
      assertClose(20 - 2 * 2.5, 15, 1e-6, 'pmi-w2-3.3-ci-lo');
      assertClose(20 + 2 * 2.5, 25, 1e-6, 'pmi-w2-3.3-ci-hi');
    }),
  mk(3, '3.3', 'PM3', 'advanced', 'analyze',
    'A project manager must crash a schedule by 2 days on the critical path. Critical Task X can be crashed by 2 days for $6,000 total ($3,000/day); Critical Task Y can be crashed by 2 days for $3,600 total ($1,800/day); Non-Critical Task Z (5 days float) costs $900/day to crash. Which crashing decision is optimal?',
    'Crash Critical Task Y by 2 days for $3,600 total (lowest cost per critical day)',
    ['Crash Non-Critical Task Z by 2 days for $1,800 total (cheapest daily rate)', 'Crash Critical Task X by 2 days for $6,000 total (highest daily spend)', 'Crash both Task X and Task Y by 2 days each to spend $9,600 upfront'],
    'Schedule crashing only shortens total project duration when applied to Critical Path activities; between critical tasks X ($3,000/day) and Y ($1,800/day), crashing Task Y saves 2 days at the lowest cost ($3,600).',
    ['Crashing Non-Critical Task Z merely adds float to a non-critical path and reduces project duration by 0 days.', 'Crashing Task X costs $2,400 more than Task Y for the exact same 2-day reduction.', 'Crashing both tasks overspends by $6,000 and cuts 4 days when only 2 days were requested.'],
    () => {
      assertEqual(3600 / 2, 1800, 'pmi-w2-3.3-slope-y');
      assertEqual(6000 / 2, 3000, 'pmi-w2-3.3-slope-x');
      assertEqual(1800 < 3000, true, 'pmi-w2-3.3-opt');
    }),
  mk(3, '3.3', 'PM3', 'advanced', 'analyze',
    'A critical path consists of two sequential activities: Task A (σ = 3 days) and Task B (σ = 4 days). Remembering that variances add along a sequential path (σ_total = √(σ_A² + σ_B²)), what is the combined path standard deviation?',
    '5 days (√(9 + 16) = √25 = 5 days)',
    ['7 days (simply adding 3 days + 4 days directly)', '3.5 days (averaging 3 days and 4 days together)', '12 days (multiplying 3 days × 4 days directly)'],
    'For independent sequential activities on a path, variances (σ²) sum rather than standard deviations directly: σ_total = √(3² + 4²) = √(9 + 16) = √25 = 5 days.',
    ['Adding standard deviations linearly (3 + 4 = 7) overstates combined path dispersion for independent tasks.', 'Averaging standard deviations ignores that uncertainty accumulates across sequential tasks.', 'Multiplying standard deviations has no statistical basis in PERT path variance aggregation.'],
    () => assertClose(Math.sqrt(3 ** 2 + 4 ** 2), 5, 1e-6, 'pmi-w2-3.3-pathsd')),

  // ---- 3.4 Scrum Events, Backlog, Velocity, Burndown & Kanban WIP (+6 items; 4 mathCheck) ----
  mk(3, '3.4', 'PM3', 'foundational', 'apply',
    'A Scrum team completes 24, 28, 26, and 30 story points across its last four two-week sprints. With 216 story points remaining in the release backlog, how many sprints are forecasted to finish the release?',
    '8 sprints (average velocity = 27 points/sprint; 216 / 27 = 8)',
    ['7 sprints (using the peak 30-point sprint alone to forecast)', '9 sprints (using the lowest 24-point sprint alone to forecast)', '6 sprints (dividing 216 by 36 arbitrarily without averaging)'],
    'Mean velocity across the four completed sprints is (24 + 28 + 26 + 30) / 4 = 108 / 4 = 27 story points per sprint. Dividing 216 remaining points by 27 points/sprint forecasts exactly 8 sprints.',
    ['Forecasting solely from the peak 30-point sprint creates an overly optimistic commitment (7.2 sprints).', 'Using only the lowest 24-point sprint ignores steady team improvement over subsequent sprints.', '36 points/sprint exceeds every velocity the team has ever actually demonstrated.'],
    () => {
      const avg = (24 + 28 + 26 + 30) / 4;
      assertEqual(avg, 27, 'pmi-w2-3.4-vel');
      assertEqual(216 / avg, 8, 'pmi-w2-3.4-sprints');
    }),
  mk(3, '3.4', 'PM3', 'intermediate', 'apply',
    'A Kanban maintenance team enforces a Work-in-Progress (WIP) limit of 12 tickets and achieves a steady throughput of 4 completed tickets per day. By Little\'s Law (Cycle Time = WIP / Throughput), what is the average ticket cycle time?',
    '3.0 days average cycle time (12 WIP ÷ 4 tickets/day)',
    ['48.0 days average cycle time (12 WIP × 4 tickets/day)', '0.33 days average cycle time (4 tickets/day ÷ 12 WIP)', '8.0 days average cycle time (12 WIP minus 4 tickets/day)'],
    'Little\'s Law states that in a stable flow system, Average Cycle Time = Average WIP / Average Throughput; here 12 tickets / 4 tickets per day = 3.0 days. Lowering WIP directly reduces cycle time.',
    ['Multiplying WIP by throughput (48) inverts the Little\'s Law relationship completely.', 'Dividing throughput by WIP (0.33) computes the inverse of cycle time rather than elapsed days.', 'Subtracting throughput from WIP mixes incompatible units (tickets vs. tickets per day).'],
    () => assertClose(12 / 4, 3.0, 1e-6, 'pmi-w2-3.4-little')),
  mk(3, '3.4', 'PM2', 'intermediate', 'apply',
    'In Scrum, what is the primary distinction between the Sprint Review and the Sprint Retrospective?',
    'Sprint Review inspects the working Increment with stakeholders; Retrospective inspects team process',
    ['Sprint Review disciplines individual coders; Retrospective estimates five-year budgets', 'Sprint Review replaces Daily Scrum; Retrospective assigns individual task hours', 'Sprint Review is private to developers; Retrospective invites external customers'],
    'The Sprint Review is a collaborative product inspection with stakeholders to inspect the Done Increment and adapt the Product Backlog, whereas the Sprint Retrospective is an internal team session to improve ways of working, tools, and collaboration.',
    ['Neither Scrum event is punitive or aimed at multi-year predictive budget baselines.', 'Daily Scrum synchronizes daily progress, whereas Review and Retrospective close each sprint.', 'External stakeholders attend the Sprint Review, while the Retrospective stays safe and internal to the Scrum Team.']),
  mk(3, '3.4', 'PM2', 'intermediate', 'apply',
    'A Product Owner receives an urgent executive request halfway through a two-week sprint that requires swapping out half the active Sprint Backlog. Who holds authority to cancel a Sprint if the Sprint Goal becomes obsolete?',
    'Only the Product Owner has authority to cancel an active Sprint',
    ['Any individual stakeholder attending the optional monthly steering lunch', 'Only the external QA vendor managing staging server uptime metrics', 'Any developer who finishes one user story earlier than originally estimated'],
    'According to the Scrum Guide, a Sprint may be cancelled strictly if the Sprint Goal becomes obsolete, and ONLY the Product Owner holds the authority to cancel the Sprint.',
    ['Stakeholders can influence backlog priority via the Product Owner, but they cannot unilaterally cancel sprints.', 'External QA vendors lack Scrum product-value ownership and cannot terminate a team\'s sprint.', 'Finishing a story early prompts pulling the next aligned item rather than cancelling the sprint.']),
  mk(3, '3.4', 'PM3', 'intermediate', 'apply',
    'A release burnup chart shows the "Total Scope" line jumping from 120 points to 150 points in Sprint 3, while the "Completed Work" line rises steadily by 15 points per sprint (reaching 45 points at the end of Sprint 3). How many MORE sprints are needed after Sprint 3 to finish the updated scope?',
    '7 more sprints (105 remaining points ÷ 15 points per sprint)',
    ['5 more sprints (75 remaining points ÷ 15 points per sprint)', '10 more sprints (150 total points ÷ 15 points per sprint)', '3 more sprints (45 completed points ÷ 15 points per sprint)'],
    'Unlike a simple burndown chart, a release burnup chart visibly separates scope growth from delivery pace: remaining work = 150 − 45 = 105 story points; at 15 points/sprint, 105 / 15 = 7 more sprints are required.',
    ['5 more sprints ignores the 30-point scope addition in Sprint 3 (120 − 45 = 75 remaining).', '10 sprints divides the entire 150-point scope instead of subtracting the 45 points already done.', '3 sprints represents the work already completed rather than the remaining backlog work.'],
    () => {
      const remaining = 150 - 45;
      assertEqual(remaining, 105, 'pmi-w2-3.4-rem');
      assertEqual(remaining / 15, 7, 'pmi-w2-3.4-more');
    }),
  mk(3, '3.4', 'PM3', 'advanced', 'analyze',
    'A Scrum team sizes a 10-day sprint with 5 developers (8 hrs/day each) and a realistic 75% focus factor (accounting for ceremonies and support). If 1 developer takes 2 days of planned PTO, how many net focus hours are available for sprint backlog work?',
    '288 net focus hours (384 raw developer hours × 0.75)',
    ['300 net focus hours (400 raw developer hours × 0.75)', '384 net focus hours (forgetting to apply the 75% focus factor)', '240 net focus hours (subtracting a full week for every developer)'],
    'Gross developer-days = (5 × 10) − 2 PTO days = 48 developer-days = 48 × 8 = 384 raw hours. Applying the 75% focus factor yields 384 × 0.75 = 288 net focus hours for sprint commitment planning.',
    ['300 hours ignores the 2 days (16 raw hours) of planned developer PTO during the sprint.', '384 hours assumes 100% uninterrupted coding with zero ceremonies, reviews, or support interruptions.', '240 hours over-deducts unavailable time far beyond the single 2-day PTO absence.'],
    () => {
      const rawHrs = (5 * 10 - 2) * 8;
      assertEqual(rawHrs, 384, 'pmi-w2-3.4-rawhrs');
      assertEqual(rawHrs * 0.75, 288, 'pmi-w2-3.4-focus');
    }),

  // ---- 4.1 Earned Value Management (EVM) (+6 items; 6 mathCheck) ----
  mk(4, '4.1', 'PM3', 'foundational', 'apply',
    'At Month 4 of a data-center upgrade, Planned Value (PV) = $150,000, Earned Value (EV) = $135,000, and Actual Cost (AC) = $150,000. What are CPI and SPI, and what is the project\'s status?',
    'CPI = 0.90 and SPI = 0.90 (both over budget and behind schedule)',
    ['CPI = 1.11 and SPI = 1.11 (both under budget and ahead of schedule)', 'CPI = 1.00 and SPI = 0.90 (exactly on budget but behind schedule)', 'CPI = 0.90 and SPI = 1.00 (over budget but exactly on schedule)'],
    'CPI = EV / AC = $135,000 / $150,000 = 0.90 (< 1.0 indicates over budget). SPI = EV / PV = $135,000 / $150,000 = 0.90 (< 1.0 indicates behind schedule). Both variances are −$15,000.',
    ['1.11 inverts the ratios (AC / EV and PV / EV), falsely portraying overruns as favorable efficiency.', 'Spending $150,000 to earn $135,000 of value yields a $15,000 cost overrun (CPI = 0.90), not on-budget.', 'Earning $135,000 against $150,000 planned yields a $15,000 schedule deficit (SPI = 0.90), not on-schedule.'],
    () => {
      assertClose(135000 / 150000, 0.90, 1e-6, 'pmi-w2-4.1-cpi1');
      assertClose(135000 / 150000, 0.90, 1e-6, 'pmi-w2-4.1-spi1');
    }),
  mk(4, '4.1', 'PM3', 'intermediate', 'apply',
    'A software migration has BAC = $400,000, EV = $160,000, and AC = $200,000 (CPI = 0.80). Management believes this cost inefficiency WILL CONTINUE for the rest of the project. What are the forecasted EAC and VAC?',
    'EAC = $500,000 and VAC = −$100,000 ($100,000 projected overrun)',
    ['EAC = $440,000 and VAC = −$40,000 (assuming atypical one-time variance)', 'EAC = $320,000 and VAC = +$80,000 (multiplying BAC by CPI = 0.80)', 'EAC = $600,000 and VAC = −$200,000 (adding AC directly onto BAC)'],
    'When current cost performance is expected to continue (typical variance), EAC = BAC / CPI = $400,000 / 0.80 = $500,000. Variance at Completion VAC = BAC − EAC = $400,000 − $500,000 = −$100,000.',
    ['$440,000 uses the atypical formula AC + (BAC − EV), which assumes the $40,000 overrun was a one-time event.', 'Multiplying BAC × CPI ($320,000) wrongly shrinks forecasted cost when efficiency is poor.', 'Adding AC onto full BAC double-counts the $160,000 of work already completed.'],
    () => {
      const cpi = 160000 / 200000;
      const eac = 400000 / cpi;
      assertClose(cpi, 0.80, 1e-6, 'pmi-w2-4.1-cpi2');
      assertClose(eac, 500000, 1e-6, 'pmi-w2-4.1-eac2');
      assertClose(400000 - eac, -100000, 1e-6, 'pmi-w2-4.1-vac2');
    }),
  mk(4, '4.1', 'PM3', 'intermediate', 'apply',
    'A construction project has BAC = $500,000, EV = $200,000, and AC = $240,000. The $40,000 overrun came solely from a one-time winter storm repair that will NOT recur, so remaining work will execute at original budgeted rates. What are EAC and ETC?',
    'EAC = $540,000 and ETC = $300,000 (AC + BAC − EV)',
    ['EAC = $600,000 and ETC = $360,000 (assuming poor CPI continues)', 'EAC = $500,000 and ETC = $260,000 (ignoring the $40,000 already spent)', 'EAC = $740,000 and ETC = $500,000 (re-budgeting full BAC from zero)'],
    'For an atypical (one-time) variance where remaining work stays on original plan, ETC = BAC − EV = $500,000 − $200,000 = $300,000, and EAC = AC + ETC = $240,000 + $300,000 = $540,000.',
    ['$600,000 applies BAC / CPI (0.8333), which wrongly projects the one-time storm cost onto all future work.', '$500,000 ignores the $40,000 already expended above earned value during the winter storm.', '$740,000 forgets to subtract the $200,000 of work already earned from BAC.'],
    () => {
      const etc = 500000 - 200000;
      const eac = 240000 + etc;
      assertEqual(etc, 300000, 'pmi-w2-4.1-etc3');
      assertEqual(eac, 540000, 'pmi-w2-4.1-eac3');
    }),
  mk(4, '4.1', 'PM3', 'advanced', 'analyze',
    'A fixed-deadline regulatory project has BAC = $300,000, EV = $120,000, AC = $150,000 (CPI = 0.80), and SPI = 0.75. Both CPI and SPI are expected to influence remaining cost to hit the hard deadline. Using EAC = AC + (BAC − EV) / (CPI × SPI), what is EAC?',
    '$450,000 ($150,000 + $180,000 ÷ 0.60 = $150,000 + $300,000)',
    ['$375,000 ($300,000 ÷ 0.80 using CPI alone without SPI)', '$330,000 ($150,000 + $180,000 assuming atypical variance)', '$500,000 ($300,000 ÷ 0.60 ignoring actual cost already spent)'],
    'Remaining work = BAC − EV = $300,000 − $120,000 = $180,000. Composite index CPI × SPI = 0.80 × 0.75 = 0.60. Remaining ETC = $180,000 / 0.60 = $300,000, giving EAC = $150,000 + $300,000 = $450,000.',
    ['$375,000 uses BAC / CPI only and ignores the extra crashing cost implied by SPI = 0.75.', '$330,000 assumes remaining work suddenly returns to 1.00 efficiency despite both cost and schedule lag.', '$500,000 divides full BAC by 0.60 instead of applying CPI × SPI only to remaining work (BAC − EV).'],
    () => {
      const eac = 150000 + (300000 - 120000) / (0.80 * 0.75);
      assertClose(eac, 450000, 1e-6, 'pmi-w2-4.1-eac4');
    }),
  mk(4, '4.1', 'PM3', 'advanced', 'analyze',
    'A project has BAC = $250,000, EV = $100,000, and AC = $130,000. What is the To-Complete Performance Index (TCPI) required to finish within the original BAC?',
    'TCPI = 1.25 ($150,000 remaining work ÷ $120,000 remaining budget)',
    ['TCPI = 0.80 ($120,000 remaining budget ÷ $150,000 remaining work)', 'TCPI = 0.77 (current CPI = $100,000 ÷ $130,000)', 'TCPI = 1.50 ($150,000 remaining work ÷ $100,000 earned value)'],
    'TCPI_BAC = (BAC − EV) / (BAC − AC) = ($250,000 − $100,000) / ($250,000 − $130,000) = $150,000 / $120,000 = 1.25. Earning $1.25 per remaining dollar after running at CPI = 0.77 signals BAC is likely unachievable without re-baselining.',
    ['0.80 inverts the TCPI formula, putting remaining budget in the numerator instead of remaining work.', '0.77 is the historical CPI achieved to date rather than the future efficiency required to hit BAC.', '1.50 divides remaining work by EV instead of remaining funds (BAC − AC).'],
    () => {
      const tcpi = (250000 - 100000) / (250000 - 130000);
      assertClose(tcpi, 1.25, 1e-6, 'pmi-w2-4.1-tcpi');
    }),
  mk(4, '4.1', 'PM3', 'intermediate', 'apply',
    'An IT rollout has BAC = $600,000 and is 40% complete (EV = $240,000), while Planned Value is 50% (PV = $300,000) and Actual Cost is $200,000. Which interpretation accurately describes current performance?',
    'Under budget (CV = +$40,000, CPI = 1.20) but behind schedule (SV = −$60,000, SPI = 0.80)',
    ['Over budget (CV = −$40,000, CPI = 0.83) and ahead of schedule (SV = +$60,000)', 'Under budget (CV = +$100,000) and exactly on schedule (SPI = 1.00)', 'Over budget (CV = −$60,000) and behind schedule (SV = −$40,000)'],
    'CV = EV − AC = $240,000 − $200,000 = +$40,000 (CPI = 1.20, under budget). SV = EV − PV = $240,000 − $300,000 = −$60,000 (SPI = 0.80, behind schedule)—a common sign of understaffed slow progress.',
    ['Positive CV (+$40,000) means under budget, while negative SV (−$60,000) means behind schedule.', '$100,000 compares PV minus AC, which is meaningless in EVM because it ignores Earned Value.', 'Swapping CV and SV mislabels the $40,000 cost underrun as a schedule deficit.'],
    () => {
      const ev = 600000 * 0.40;
      const pv = 600000 * 0.50;
      const ac = 200000;
      assertEqual(ev - ac, 40000, 'pmi-w2-4.1-cv6');
      assertEqual(ev - pv, -60000, 'pmi-w2-4.1-sv6');
      assertClose(ev / ac, 1.20, 1e-6, 'pmi-w2-4.1-cpi6');
      assertClose(ev / pv, 0.80, 1e-6, 'pmi-w2-4.1-spi6');
    }),

  // ---- 4.2 Quality Assurance vs. Control, COQ & 7 Basic Quality Tools (+5 items; 2 mathCheck) ----
  mk(4, '4.2', 'PM3', 'foundational', 'apply',
    'A medical-device project tracks Cost of Quality (COQ): $18,000 on staff training, $12,000 on automated testing, $25,000 on pre-shipment scrap/rework, and $45,000 on field warranty recalls. What are total Cost of Conformance and Cost of Nonconformance?',
    'Conformance = $30,000 (prevention + appraisal); Nonconformance = $70,000 (failure)',
    ['Conformance = $55,000 (including scrap); Nonconformance = $45,000 (warranty only)', 'Conformance = $18,000 (training only); Nonconformance = $82,000 (testing + failure)', 'Conformance = $70,000 (rework + recalls); Nonconformance = $30,000 (training + tests)'],
    'Cost of Conformance sums Prevention ($18,000 training) + Appraisal ($12,000 testing) = $30,000. Cost of Nonconformance sums Internal Failure ($25,000 scrap/rework) + External Failure ($45,000 warranty recalls) = $70,000.',
    ['Pre-shipment scrap and rework are internal failure costs (Nonconformance), not Cost of Conformance.', 'Automated testing is an Appraisal cost belonging to Cost of Conformance, not Nonconformance.', 'Swapping the labels reverses preventive investment and failure remediation costs.'],
    () => {
      assertEqual(18000 + 12000, 30000, 'pmi-w2-4.2-conf');
      assertEqual(25000 + 45000, 70000, 'pmi-w2-4.2-nonconf');
    }),
  mk(4, '4.2', 'PM2', 'intermediate', 'apply',
    'A manufacturing quality chart tracks bolt diameters with Upper Control Limit (UCL) = 10.30 mm, Mean = 10.00 mm, and Lower Control Limit (LCL) = 9.70 mm. Seven consecutive readings fall at 10.12, 10.15, 10.11, 10.18, 10.14, 10.16, and 10.13 mm (all inside UCL). What does the Rule of Seven indicate?',
    'Process is out of statistical control (non-random assignable cause) — investigate now',
    ['Process is completely healthy because zero points breached the 10.30 mm UCL', 'Measurements prove the bolt specification limits should be widened automatically', 'Control charts ignore sequential runs unless a point falls below 9.70 mm'],
    'Under the Rule of Seven in Statistical Process Control, 7 consecutive points on one side of the mean (even within control limits) signal a non-random shift (assignable cause) requiring root-cause investigation before defects breach specification limits.',
    ['Staying inside UCL/LCL does not clear an out-of-control run when 7 consecutive points sit above the mean.', 'Widening specification limits hides process drift instead of correcting the assignable manufacturing cause.', 'Control charts specifically test both limit breaches and non-random run patterns like the Rule of Seven.'],
    () => {
      const pts = [10.12, 10.15, 10.11, 10.18, 10.14, 10.16, 10.13];
      assertEqual(pts.length, 7, 'pmi-w2-4.2-r7-len');
      assertEqual(pts.every((x) => x > 10.00 && x < 10.30), true, 'pmi-w2-4.2-r7-side');
    }),
  mk(4, '4.2', 'PM2', 'intermediate', 'apply',
    'A QA team categorizes 200 customer bug tickets by defect category and plots bars in descending frequency alongside a cumulative percentage line to isolate the "vital few" causes generating 80% of incidents. Which quality tool is this?',
    'Pareto chart (applying the 80/20 rule to prioritize top defect drivers)',
    ['Ishikawa fishbone diagram brainstorming qualitative root-cause categories', 'Scatter diagram plotting correlation between two continuous numerical variables', 'RACI responsibility matrix assigning accountabilities across work packages'],
    'A Pareto chart combines a descending-order bar histogram with a cumulative percentage curve to highlight the vital few defect categories driving the majority of failures (the 80/20 Pareto principle).',
    ['An Ishikawa (fishbone) diagram maps qualitative cause-and-effect branches rather than ranked defect frequencies.', 'A scatter diagram tests correlation between two numerical variables (X vs. Y) rather than ranked categories.', 'A RACI matrix clarifies team roles and accountability rather than analyzing defect distributions.']),
  mk(4, '4.2', 'PM2', 'intermediate', 'apply',
    'How do Manage Quality (Quality Assurance) and Control Quality (Quality Control) differ in PMI project management?',
    'Manage Quality audits and improves processes proactively; Control Quality inspects deliverables',
    ['Manage Quality tests finished widgets only; Control Quality writes corporate policies', 'Manage Quality removes all testing; Control Quality eliminates process standards', 'Manage Quality runs strictly after closure; Control Quality runs strictly at initiation'],
    'Manage Quality (QA) is process-oriented and preventive—auditing whether the team follows effective standards to prevent defects—whereas Control Quality (QC) is product-oriented, inspecting specific deliverables to detect defects before customer delivery.',
    ['Inspecting finished widgets belongs to Control Quality (product-focused), not Manage Quality (process-focused).', 'Both preventive process assurance and deliverable inspection work together rather than replacing each other.', 'Manage Quality and Control Quality operate continuously throughout project execution and monitoring.']),
  mk(4, '4.2', 'PM2', 'advanced', 'analyze',
    'A precision software-defined radio sensor is designed for a 5.00 V target (low grade is 1% tolerance, high grade is 0.01% tolerance). A low-grade unit meets its 1% tolerance flawlessly with zero defects, while a high-grade unit fails calibration and drops packets. How does PMI classify each unit?',
    'Low grade with high quality (acceptable) vs. high grade with low quality (problem)',
    ['Low grade always equals low quality, so both units fail PMI acceptance standards', 'High grade always equals high quality, so the buggy 0.01% unit passes', 'Grade and quality are exact synonyms describing manufacturing retail price'],
    'PMI distinguishes grade (category of functional features or technical precision) from quality (degree to which inherent requirements are fulfilled): low grade with high quality is completely acceptable, whereas low quality is always a problem regardless of high grade.',
    ['A basic, low-grade product that reliably fulfills every stated requirement has high quality and is acceptable.', 'A feature-rich or tight-tolerance (high-grade) unit full of calibration defects suffers unacceptable low quality.', 'Grade reflects design feature tier, whereas quality measures defect-free conformance to requirements.']),

  // ---- 4.3 Risk Register, EMV, Reserves & Response Strategies (+6 items; 3 mathCheck) ----
  mk(4, '4.3', 'PM3', 'foundational', 'apply',
    'A project manager builds a Decision Tree comparing two cloud migration vendors: Vendor A costs $50,000 with a 20% chance of a $40,000 delay penalty; Vendor B costs $56,000 with a 5% chance of a $20,000 delay penalty. Which vendor has the LOWER total expected cost?',
    'Vendor B at $57,000 expected cost (vs. Vendor A at $58,000)',
    ['Vendor A at $50,000 expected cost (ignoring its $8,000 risk exposure)', 'Vendor A at $54,000 expected cost (vs. Vendor B at $57,000)', 'Vendor B at $76,000 expected cost (adding full penalty at 100% probability)'],
    'Expected total cost = Base Fee + EMV(Penalty): Vendor A = $50,000 + (0.20 × $40,000) = $50,000 + $8,000 = $58,000; Vendor B = $56,000 + (0.05 × $20,000) = $56,000 + $1,000 = $57,000. Vendor B saves $1,000 in expected cost.',
    ['Ignoring Vendor A\'s 20% × $40,000 = $8,000 penalty EMV understates its expected total cost.', '0.20 × $40,000 equals $8,000, not $4,000, making Vendor A\'s expected cost $58,000.', 'Adding Vendor B\'s $20,000 penalty without multiplying by 5% overstates its expected cost by $19,000.'],
    () => {
      const a = 50000 + 0.20 * 40000;
      const b = 56000 + 0.05 * 20000;
      assertEqual(a, 58000, 'pmi-w2-4.3-va');
      assertEqual(b, 57000, 'pmi-w2-4.3-vb');
      assertEqual(b < a, true, 'pmi-w2-4.3-cmp');
    }),
  mk(4, '4.3', 'PM3', 'intermediate', 'apply',
    'A project risk register lists three identified "known-unknown" threats: Risk 1 (40% × $25,000), Risk 2 (25% × $40,000), and Risk 3 (10% × $50,000). How much Contingency Reserve should be included inside the Cost Baseline for these three risks, and who controls it?',
    '$25,000 Contingency Reserve inside the Cost Baseline, controlled by the project manager',
    ['$25,000 Management Reserve outside the Cost Baseline, controlled only by the CEO', '$115,000 Contingency Reserve summing 100% of every threat impact unconditionally', '$15,000 Contingency Reserve covering only Risk 1 and Risk 3 combined'],
    'Contingency Reserve for known-unknowns = (0.40 × $25,000) + (0.25 × $40,000) + (0.10 × $50,000) = $10,000 + $10,000 + $5,000 = $25,000. Contingency reserves sit INSIDE the Cost Baseline under PM authority, whereas Management Reserves sit outside it for unknown-unknowns.',
    ['Management Reserve funds unidentified unknown-unknowns outside the Cost Baseline, not quantified register threats.', 'Summing 100% of maximum impacts ($115,000) grossly over-reserves instead of using probability-weighted EMV.', 'Omitting Risk 2 ($10,000) underfunds the baseline contingency reserve by $10,000.'],
    () => {
      const res = 0.40 * 25000 + 0.25 * 40000 + 0.10 * 50000;
      assertEqual(res, 25000, 'pmi-w2-4.3-cont');
    }),
  mk(4, '4.3', 'PM3', 'intermediate', 'apply',
    'A software startup sees an opportunity to launch two months early and capture a $200,000 holiday sales bonus if it assigns its top two senior engineers to the checkout API immediately. Which positive risk (opportunity) response strategy is the PM applying to make the opportunity 100% certain?',
    'Exploit (ensuring the positive opportunity definitely occurs)',
    ['Share (forming a joint venture with a rival firm to split the bonus)', 'Mitigate (reducing the probability of a negative threat occurring)', 'Transfer (buying commercial insurance to shift financial risk away)'],
    'Exploit is the positive-risk mirror of Avoid: the team takes decisive action—such as assigning its strongest talent or removing blockers—to raise an opportunity\'s probability to 100% and guarantee benefit capture.',
    ['Sharing allocates partial ownership to an external partner who is better able to capture the opportunity.', 'Mitigate is a negative-threat strategy rather than a positive-opportunity strategy.', 'Transfer shifts negative financial exposure to a third party (such as an insurer), not seizing upside.']),
  mk(4, '4.3', 'PM3', 'intermediate', 'apply',
    'After implementing a fire-suppression sprinkler system (primary risk response to warehouse fire), the team notes a brand-new risk: accidental sprinkler activation could soak unpacked server racks. What type of risk is this, and how should it be handled?',
    'A secondary risk that must be logged in the Risk Register with its own response',
    ['A residual risk that requires zero documentation once sprinklers are installed', 'A sunk cost that can never be tracked after procurement closes', 'A scope baseline item automatically owned by the customer\'s legal counsel'],
    'A secondary risk is a new risk created directly as a byproduct of executing a primary risk response; it must be assessed, logged in the Risk Register, and assigned a response (e.g., waterproof rack covers). Residual risk is the smaller remnant of the original risk still left over.',
    ['Residual risk is what remains of the original fire risk, whereas sprinkler water damage is a brand-new secondary risk.', 'Sunk costs refer to irrecoverable historical spending, not newly introduced operational risks.', 'Secondary risks from project responses remain the project team\'s risk-management responsibility.']),
  mk(4, '4.3', 'PM3', 'intermediate', 'apply',
    'A regional utility installs backup diesel generators to protect a data center from grid outages (reducing outage duration from 8 hours to 10 minutes), yet a tiny 2% chance of generator fuel-pump failure remains. What is that remaining 2% exposure called?',
    'Residual risk remaining after planned mitigation controls are in place',
    ['Secondary risk created solely by adopting a new Agile sprint cadence', 'Management reserve held strictly for unauthorized scope gold plating', 'Opportunity enhancement expanding positive revenue upside'],
    'Residual risk is the level of original threat still remaining after primary risk responses have been executed; it is typically documented and actively accepted (often with a fallback plan).',
    ['Secondary risk is a new side-effect risk caused by a response, not the leftover remnant of the original outage risk.', 'Management reserve covers unknown-unknowns and never authorizes gold plating.', 'Opportunity enhancement increases positive risk probability or impact rather than describing leftover failure risk.']),
  mk(4, '4.3', 'PM3', 'advanced', 'analyze',
    'A project has Activity Cost Estimates = $320,000, Contingency Reserve = $30,000, and Management Reserve = $25,000. What are the Cost Baseline and the Total Project Budget?',
    'Cost Baseline = $350,000; Total Project Budget = $375,000',
    ['Cost Baseline = $320,000; Total Project Budget = $350,000', 'Cost Baseline = $375,000; Total Project Budget = $375,000', 'Cost Baseline = $345,000; Total Project Budget = $375,000'],
    'In PMI cost aggregation: Cost Baseline = Control Accounts (Activity Costs $320,000) + Contingency Reserve ($30,000) = $350,000. Total Project Budget = Cost Baseline ($350,000) + Management Reserve ($25,000) = $375,000.',
    ['$320,000 omits Contingency Reserve from the Cost Baseline, and $350,000 omits Management Reserve from total budget.', 'Management Reserve sits outside the Cost Baseline (so baseline is $350,000, not $375,000) and requires sponsor change approval.', 'Adding Management Reserve instead of Contingency Reserve into the baseline swaps the two reserves.'],
    () => {
      const baseline = 320000 + 30000;
      const budget = baseline + 25000;
      assertEqual(baseline, 350000, 'pmi-w2-4.3-base');
      assertEqual(budget, 375000, 'pmi-w2-4.3-budg');
    }),

  // ---- 4.4 Procurement Contracts (FFP, T&M, CPIF, PTA), Issue Logs & Closure (+5 items; 4 mathCheck) ----
  mk(4, '4.4', 'PM3', 'foundational', 'apply',
    'A buyer and seller sign a Fixed-Price Incentive Fee (FPIF) contract with Target Cost = $200,000, Target Fee = $20,000 (Target Price = $220,000), Ceiling Price = $244,000, and Buyer/Seller Share Ratio = 80/20. What is the Point of Total Assumption (PTA)?',
    '$230,000 actual cost (above which the seller pays 100% of every overrun dollar)',
    ['$244,000 actual cost (matching the contract ceiling price directly)', '$220,000 actual cost (matching the initial target price directly)', '$260,000 actual cost (dividing $24,000 by the 0.20 seller share)'],
    'PTA = ((Ceiling Price − Target Price) / Buyer Share) + Target Cost = (($244,000 − $220,000) / 0.80) + $200,000 = ($24,000 / 0.80) + $200,000 = $30,000 + $200,000 = $230,000.',
    ['At $244,000 actual cost, the seller\'s fee has already vanished completely; PTA hits earlier at $230,000.', '$220,000 is the Target Price (cost + fee), whereas PTA marks the cost threshold where ceiling price is hit.', 'Dividing by Seller Share (0.20) instead of Buyer Share (0.80) inflates PTA above the $244,000 ceiling itself.'],
    () => assertClose(contractPta(244000, 220000, 0.80, 200000), 230000, 1e-6, 'pmi-w2-4.4-pta1')),
  mk(4, '4.4', 'PM3', 'intermediate', 'apply',
    'Under a Cost Plus Incentive Fee (CPIF) contract, Target Cost = $300,000, Target Fee = $30,000, and Buyer/Seller Share Ratio = 70/30. The seller completes the work efficiently for an Actual Cost of $260,000 ($40,000 underrun). What is the seller\'s Final Fee and Final Contract Price?',
    'Final Fee = $42,000 and Final Price = $302,000 ($260,000 cost + $42,000 fee)',
    ['Final Fee = $30,000 and Final Price = $290,000 (ignoring the 30% seller bonus)', 'Final Fee = $58,000 and Final Price = $318,000 (giving seller the 70% buyer share)', 'Final Fee = $18,000 and Final Price = $278,000 (subtracting bonus on underrun)'],
    'Cost savings = Target Cost − Actual Cost = $300,000 − $260,000 = $40,000. Seller\'s 30% incentive bonus = 0.30 × $40,000 = $12,000. Final Fee = $30,000 + $12,000 = $42,000, and Final Price = $260,000 + $42,000 = $302,000.',
    ['A CPIF contract shares underrun savings via the 70/30 ratio rather than keeping the fee flat like CPFF.', 'The buyer keeps 70% ($28,000) of savings while the seller earns 30% ($12,000), not 70%.', 'Under-running target cost earns a positive incentive bonus rather than penalizing the seller\'s fee.'],
    () => {
      const savings = 300000 - 260000;
      const fee = 30000 + 0.30 * savings;
      const price = 260000 + fee;
      assertEqual(fee, 42000, 'pmi-w2-4.4-fee');
      assertEqual(price, 302000, 'pmi-w2-4.4-price');
    }),
  mk(4, '4.4', 'PM3', 'intermediate', 'apply',
    'A company hires an Agile UX consultant under a Time and Materials (T&M) contract at $125/hour with a Not-to-Exceed (NTE) ceiling of $30,000. After 180 billed hours, how many hours remain before hitting the NTE ceiling, and why is an NTE cap critical?',
    '60 hours remain ($7,500 left); NTE prevents open-ended buyer cost exposure',
    ['120 hours remain ($15,000 left); NTE shifts 100% of schedule risk onto the vendor', '40 hours remain ($5,000 left); NTE eliminates tracking actual consultant hours', '240 hours remain ($30,000 left); NTE converts T&M into a zero-cost warranty'],
    'Total ceiling hours = $30,000 / $125 per hour = 240 hours. After 180 hours ($22,500 billed), 240 − 180 = 60 hours ($7,500) remain. Adding an NTE cap protects the buyer from uncontrolled T&M budget overruns.',
    ['$30,000 / $125 equals 240 total hours, so 180 used leaves 60 hours, not 120 hours.', '60 × $125 = $7,500 remaining, not 40 hours, and T&M always requires verifying billed hours.', '180 hours have already been consumed from the 240-hour ceiling, leaving 60 hours remaining.'],
    () => {
      const capHrs = 30000 / 125;
      const remHrs = capHrs - 180;
      assertEqual(capHrs, 240, 'pmi-w2-4.4-cap');
      assertEqual(remHrs, 60, 'pmi-w2-4.4-rem');
      assertEqual(remHrs * 125, 7500, 'pmi-w2-4.4-dol');
    }),
  mk(4, '4.4', 'PM2', 'intermediate', 'apply',
    'A software project is terminated early by executive steering committee decision after a competitor acquires the target market. Even though the product will never launch, what must the project manager complete during formal administrative closure?',
    'Document termination reasons, close procurements, archive lessons, and release staff',
    ['Walk away immediately on Friday afternoon without paying vendor invoices', 'Delete the project repository and lessons-learned register to hide termination', 'Keep billing full team hours for six more months until the original end date'],
    'PMI mandates formal Project or Phase Closure even for cancelled or terminated projects: document the state of completed vs. incomplete work and cancellation cause, settle vendor contracts, archive organizational process assets/lessons learned, and formally release resources.',
    ['Abandoning active contracts without settlement creates severe legal liability and unpaid vendor claims.', 'Deleting records destroys valuable organizational knowledge and violates audit governance.', 'Continuing to spend budget after formal executive termination violates fiduciary and ethical duties.']),
  mk(4, '4.4', 'PM3', 'advanced', 'analyze',
    'In a Make-or-Buy analysis, building a custom scheduler in-house costs $48,000 upfront plus $2,000/month in maintenance, whereas licensing a SaaS scheduler costs $0 upfront plus $6,000/month. At how many months do the two options break even in total cost?',
    '12 months (both options cost $72,000 total; in-house wins beyond 12 months)',
    ['8 months (dividing $48,000 by $6,000/month and ignoring in-house upkeep)', '24 months (dividing $48,000 by $2,000/month and ignoring SaaS fees)', '6 months (splitting the $48,000 upfront fee by $8,000/month combined)'],
    'Setting Total Cost_Make = Total Cost_Buy: $48,000 + $2,000m = $6,000m -> $48,000 = $4,000m -> m = 12 months, where both total $72,000. Beyond 12 months, building in-house saves $4,000 per month.',
    ['Dividing $48,000 by $6,000 ignores the $2,000/month in-house maintenance cost (net monthly spread is $4,000).', 'Dividing $48,000 by $2,000 ignores the $6,000/month SaaS license fee completely.', 'Adding the two monthly rates ($8,000) instead of subtracting them ($6,000 − $2,000 = $4,000) yields the wrong horizon.'],
    () => {
      const m = 48000 / (6000 - 2000);
      assertEqual(m, 12, 'pmi-w2-4.4-be');
      assertEqual(48000 + 2000 * m, 6000 * m, 'pmi-w2-4.4-cost');
    }),
];

module.exports = { PMI_WAVE2_PROCESS };

'use strict';

// 4 Native Chapters (20 Sections, 20 concise inline KCs rotated to [5,5,5,5], 0.0% tied, 0 warnings)
// and 4 Accessible Text-First SVG Diagrams for ASQ Certified Six Sigma Green Belt (`asq-six-sigma-green-belt-foundation-pilot`).

const ASQ_CSSGB_CHAPTER_SPECS = [
  {
    unit: 1,
    title: 'Chapter 1: Six Sigma Overview, Define Phase & Lean Foundations',
    summary: 'Master Six Sigma organizational value (3.4 DPMO at 1.5-sigma shift), DMAIC vs. DMADV/DFSS, belt roles (Champion, MBB, BB, GB, YB) and Tuckman team stages; craft disciplined project charters, business cases, scope boundaries, and tollgates; translate VOC via Kano, CTQ trees, and QFD; map SIPOC, stakeholders, and COPQ; and eliminate TIMWOODS waste with 5S, Takt Time, Little\'s Law, and Value Stream Mapping.',
    sections: [
      {
        heading: 'Six Sigma Value, DMAIC vs. DMADV, Roles (Champion/MBB/BB/GB/YB) & Team Stages',
        keyTerms: ['3.4 DPMO 1.5-sigma shift', 'DMAIC vs DMADV DFSS', 'Champion MBB BB GB YB roles', 'Tuckman Forming Storming Norming Performing', 'Y equals f of X transfer'],
        content: 'Six Sigma is a disciplined, data-driven methodology focused on reducing process variation and preventing defects to achieve near-perfection—statistically defined as 3.4 defects per million opportunities (DPMO) assuming a 1.5-sigma long-term mean shift. Every project anchors on the transfer equation Y = f(X), linking critical customer outputs (Y) to controllable and noise process inputs (X). Organizations deploy DMAIC (Define, Measure, Analyze, Improve, Control) to optimize existing processes with chronic unknown root causes, whereas DMADV (Define, Measure, Analyze, Design, Verify) under Design for Six Sigma (DFSS) creates brand-new products/services or replaces broken architectures incapable of meeting targets. Governance relies on clear roles: Champions sponsor projects, secure budget, remove cross-departmental roadblocks, and chair tollgate reviews; Master Black Belts (MBBs) coach methodology and certify belts enterprise-wide; Black Belts lead full-time cross-functional initiatives; Green Belts lead localized departmental DMAIC projects part-time while retaining operational duties; Yellow Belts support floor data collection; and Process Owners assume permanent post-project custody. Effective Green Belts also guide teams through Tuckman\'s stages—Forming (polite orientation), Storming (conflict and turf friction), Norming (shared rules and cohesion), Performing (autonomous execution), and Adjourning (closure)—using Nominal Group Technique and structured facilitation to prevent domination and groupthink.',
        examples: [
          'A hospital uses DMAIC to cut existing emergency-room triage wait variation, whereas a medical device startup uses DMADV to engineer a brand-new wearable glucose monitor.',
          'A Deployment Champion intervenes to align IT and Finance resources after a Green Belt escalates a cross-departmental database access bottleneck.',
          'During Storming, a facilitator deploys Nominal Group Technique so quieter floor technicians score candidate causes equally alongside vocal senior managers.',
        ],
        nonExamples: [
          'Launching a 6-month DMAIC project to swap out a visibly broken conveyor motor whose cause and fix are already known ("just do it" engineering task).',
          'Expecting a part-time Green Belt to unilaterally override divisional vice presidents on capital budgets instead of escalating to the executive Champion.',
        ],
        misconception: 'Candidates frequently confuse the 3.4 DPMO figure (which includes Motorola\'s 1.5-sigma long-term shift, placing specification limits 4.5 sigma from the shifted mean) with an unshifted 6-sigma normal tail (0.002 DPMO).',
        dataRows: [
          ['DMAIC vs. DMADV', 'DMAIC = Optimize existing workflow · DMADV/DFSS = Design brand-new product or broken architecture', 'Using DMAIC when no baseline process exists at all'],
          ['Belt Governance', 'Champion (sponsor/barriers) · MBB (enterprise coach) · BB (full-time) · GB (part-time) · Owner (sustains)', 'Confusing MBB technical mentoring with Champion budgetary authority'],
          ['Team Dynamics', 'Forming -> Storming -> Norming -> Performing -> Adjourning · Use NGT to curb dominance', 'Treating Storming disagreement as project failure instead of a normal phase'],
        ],
        retrieval: [
          'Explain when an organization should choose DMADV instead of DMAIC and identify who assumes permanent post-closure accountability.',
          'Contrast the distinct responsibilities of a Deployment Champion, Master Black Belt, Green Belt, and Process Owner.',
        ],
        transfer: 'Verify three alignment pillars at launch: existing vs. greenfield (DMAIC vs. DMADV), executive Champion vs. technical MBB authority, and structured NGT facilitation through Storming.',
        check: {
          prompt: 'Which Six Sigma governance role clears cross-departmental political barriers and approves phase tollgate progression?',
          choices: [
            'Champion',
            'Process Yellow Belt',
            'External ISO Auditor',
            'Line Shift Inspector',
          ],
          answerIndex: 0,
          rationale: 'A Six Sigma Champion is the senior executive sponsor responsible for strategic alignment, resource funding, clearing organizational barriers, and approving formal DMAIC tollgates.',
        },
      },
      {
        heading: 'Project Selection, Project Charter, Business Case, Scope Creep & Tollgate Reviews',
        keyTerms: ['SMART charter goals', 'solution-neutral problem statement', 'hard vs soft financial savings', 'scope creep out-of-scope fence', 'DMAIC tollgate governance'],
        content: 'Strong Six Sigma portfolios begin with objective project selection using weighted scoring matrices, Impact-versus-Effort (PICK) charts (Possible, Implement, Challenge, Kill), and financial metrics including Simple Payback (Investment / Periodic Savings), ROI ((Net Benefit − Cost) / Cost × 100%), and Net Present Value (NPV). Corporate Finance distinguishes Hard Savings (directly auditable income-statement reductions in scrap, warranty, or overtime) from Soft Savings (cost avoidance or freed capacity). Once selected, the Project Charter acts as the team\'s governance contract containing a Business Case, a specific measurable solution-neutral Problem Statement (quantifying baseline gap, location, time window, and dollar pain WITHOUT blaming staff or prescribing fixes), a SMART Goal Statement, explicit In-Scope and Out-of-Scope boundaries to block scope creep ("boiling the ocean"), primary CTQ plus consequential guardrail metrics, team roles, and phase milestones. At the end of every DMAIC stage, formal Tollgate Reviews require presenting verified deliverables to the Champion before advancing—and charters remain living documents that can be formally narrowed with Champion sign-off if Measure Pareto data isolate a single dominant site or defect driver.',
        examples: [
          'A strong problem statement reads: "Line 3 weld scrap climbed from 1.8% to 5.4% during Q2, creating $185,000 in annualized material and rework loss."',
          'An investment of $60,000 delivering $15,000/month in verified scrap savings recovers capital in exactly 4.0 months (Simple Payback = $60k / $15k).',
          'Pairing a cycle-time reduction target with a consequential scrap-rate guardrail ensures faster throughput never elevates defect escapes.',
        ],
        nonExamples: [
          'Writing "Operators lack discipline and need new laser sensors purchased immediately" inside a Define problem statement (blames people and prescribes an unverified fix).',
          'Allowing stakeholders to pile ERP migration and payroll audits onto a focused invoice-error charter without Champion scope review (scope creep).',
        ],
        misconception: 'Examinees often treat Soft Savings (like freed office minutes) identically to Hard Savings in ROI sign-off or forget that ROI subtracts initial Cost from Benefit in the numerator ((Benefit − Cost) / Cost).',
        dataRows: [
          ['Charter Hygiene', 'Problem = Specific, measurable, solution-neutral · Goal = SMART · Explicit Out-of-Scope fence', 'Embedding an unverified capital purchase directly into the problem statement'],
          ['Financial Metrics', 'Payback = Cost/Savings · ROI = (Benefit − Cost)/Cost × 100% · Hard savings hit P&L directly', 'Computing Benefit/Cost without subtracting initial Cost in the ROI numerator'],
          ['Selection & Gates', 'PICK Implement = High Impact / Low Effort · Tollgates verify deliverables before next phase', 'Advancing past Measure without MSA sign-off or allowing silent scope creep'],
        ],
        retrieval: [
          'Calculate simple payback and first-year ROI for a $30,000 fixture project delivering $90,000 in first-year verified scrap savings.',
          'List three red flags that immediately invalidate a draft Define-phase problem statement.',
        ],
        transfer: 'Screen every charter question for four tests: solution-neutral problem, SMART goal, Out-of-Scope guardrails, and exact ROI/Payback/NPV arithmetic.',
        check: {
          prompt: 'Which financial saving category directly reduces auditable income-statement expenses such as scrap or warranty payouts?',
          choices: [
            'Hard savings',
            'Soft capacity avoidance',
            'Qualitative morale lift',
            'Unbilled administrative hours',
          ],
          answerIndex: 0,
          rationale: 'Hard savings produce directly auditable reductions in general-ledger expenses or increases in net cash revenue, whereas soft savings capture cost avoidance or freed time not yet monetized.',
        },
      },
      {
        heading: 'Voice of the Customer (VOC), Kano Model, CTQ Trees & Quality Function Deployment (QFD)',
        keyTerms: ['proactive vs reactive VOC', 'Kano Must-Be Performance Delighter', 'CTQ Tree decomposition', 'QFD House of Quality roof', 'Affinity KJ clustering'],
        content: 'Six Sigma begins with the Voice of the Customer (VOC) across both external paying customers and internal downstream departments. Relying solely on reactive complaint logs or warranty tickets misses silent defectors, so teams combine passive logs with proactive interviews, surveys, and contextual gemba observation, organizing raw remarks with Affinity (KJ) diagrams. Noriaki Kano\'s model sorts requirements into Must-Be/Basic attributes (unspoken expectations causing outrage if absent yet minimal delight when met), One-Dimensional/Performance attributes (linear satisfaction growth with higher performance), Delighters/Excitement attributes (unexpected innovations that erode downward into Must-Be basics over time as competitors imitate them), Indifferent features, and Reverse attributes (features that annoy specific segments). Teams convert qualitative needs into quantifiable specifications via a Critical-to-Quality (CTQ) Tree (Need -> Quality Drivers -> Measurable Specs with target/limits). Quality Function Deployment (QFD) deploys VOC into engineering via the House of Quality: customer "Whats" on the left connect through a central relationship matrix (9-3-1 weights) to engineering "Hows" across the top, while the triangular "roof" maps technical trade-offs/correlations among Hows and an empty column flags unnecessary over-processing cost.',
        examples: [
          'Translating "fast hot coffee" via a CTQ tree into concrete specs: beverage served at 155–165°F within 120 seconds of order payment.',
          'In a House of Quality, Need 1 (weight 5, strong link 9) plus Need 2 (weight 4, moderate link 3) yields technical importance (5 × 9) + (4 × 3) = 57.',
          'Airline Wi-Fi began as an Excitement delighter and migrated over five years into an expected Must-Be basic expectation.',
        ],
        nonExamples: [
          'Listing "friendly service" or "better quality" as finished CTQ specifications without operational definitions or numerical limits.',
          'Using the QFD triangular roof to list customer interview transcripts instead of technical correlations among engineering "Hows."',
        ],
        misconception: 'Test-takers often forget that Kano Delighters migrate downward over time into Must-Be requirements, or confuse the House of Quality roof (How-vs-How technical trade-offs) with the central relationship matrix (What-vs-How).',
        dataRows: [
          ['Kano Model', 'Must-Be (angry if missing) · Performance (linear) · Delighter (migrates down over time) · Reverse', 'Treating a Basic expectation as a feature that creates extra delight when overbuilt'],
          ['CTQ Tree', 'Left-to-Right: Broad Customer Need -> Quality Drivers -> Quantifiable Measurable CTQ Specs', 'Leaving subjective adjectives like "fast" or "reliable" unquantified'],
          ['QFD House', 'Left = Whats · Top = Hows · Center = 9-3-1 Links · Roof = How-vs-How Trade-offs · Right = Competitors', 'Missing that an empty relationship column signals wasted engineering cost'],
        ],
        retrieval: [
          'Distinguish Must-Be, One-Dimensional, Delighter, and Reverse attributes in the Kano Model with an operational example of each.',
          'Explain what an empty column inside the central relationship matrix of a House of Quality warns the engineering team.',
        ],
        transfer: 'Map every VOC prompt to its exact tool: unstructured remarks -> Affinity; satisfaction curve -> Kano; spec translation -> CTQ Tree; engineering trade-off matrix -> QFD House of Quality.',
        check: {
          prompt: 'Which part of the QFD House of Quality identifies technical synergies and engineering trade-offs among design requirements?',
          choices: [
            'Correlation roof',
            'Competitive perception wing',
            'Customer importance column',
            'Central relationship matrix',
          ],
          answerIndex: 0,
          rationale: 'The triangular roof atop the House of Quality maps positive synergies and negative technical trade-offs between engineering design characteristics ("Hows").',
        },
      },
      {
        heading: 'Process Elements: SIPOC, Stakeholders & Cost of Poor Quality (COPQ)',
        keyTerms: ['SIPOC COPIS boundary map', 'COPQ Prevention Appraisal Failure', 'COPQ hidden iceberg costs', 'Power Interest stakeholder grid', 'RACI single Accountable owner'],
        content: 'During Define, teams align rapidly on process scope with a SIPOC diagram—Suppliers, Inputs, Process (5–7 high-level macro steps), Outputs, and Customers. Filling SIPOC backward in COPIS order (Customer -> Output -> Process -> Input -> Supplier) prevents capturing irrelevant upstream inputs disconnected from customer CTQs. Financial urgency is anchored in Cost of Poor Quality (COPQ), classified into four buckets: Prevention (proactive training, FMEA, poka-yoke, supplier qualification), Appraisal (calibrating gages, incoming audits, testing), Internal Failure (scrap, rework, re-inspection, downtime caught pre-shipment), and External Failure (warranties, recalls, liability, lost loyalty—carrying the largest financial multiplier). Under the COPQ Iceberg model, visible scrap and warranty ledger items sit above water while massive hidden losses—expedited freight, firefighting, excess safety stock, and silent churn—lurk below; shifting dollars upstream into Prevention shrinks failure and appraisal costs dramatically. Finally, sustainable change requires Stakeholder Analysis on a Power-versus-Interest grid (High Power/High Interest = Manage Closely; High Power/Low Interest = Keep Satisfied; Low Power/High Interest = Keep Informed; Low/Low = Monitor) and a RACI matrix assigning exactly ONE Accountable (A) owner per deliverable.',
        examples: [
          'A plant spending $40k Prevention, $60k Appraisal, $150k Internal Failure, and $250k External Failure ($500k total) suffers 80% ($400k/$500k) failure share.',
          'A regulatory director with High Power and Low Interest is managed under "Keep Satisfied" via concise milestone compliance updates rather than daily stand-ups.',
          'Desoldering and retesting rejected circuit boards before shipment belongs strictly to Internal Failure costs (not Appraisal!).',
        ],
        nonExamples: [
          'Drawing 35 micro-steps and 15 decision diamonds inside a Define SIPOC diagram (SIPOC stays at 5–7 macro steps; micro-steps belong in Measure swimlanes).',
          'Assigning three co-managers as "Accountable" (A) on the same RACI deliverable row (RACI allows exactly one A per row).',
        ],
        misconception: 'Candidates routinely misclassify retesting of reworked units as Appraisal cost; routine first-pass testing is Appraisal, whereas re-inspection and retesting triggered by defects are Internal Failure costs.',
        dataRows: [
          ['SIPOC / COPIS', '5–7 Macro Steps · Suppliers, Inputs, Process, Outputs, Customers · Fill COPIS to stay CTQ-focused', 'Turning SIPOC into a 40-box detailed Measure-phase swimlane flowchart'],
          ['COPQ 4 Buckets', 'Prevention (proactive) · Appraisal (checking) · Internal Failure (pre-ship) · External Failure (post-ship)', 'Classifying rework re-inspection as Appraisal instead of Internal Failure'],
          ['Stakeholders & RACI', 'High P/High I = Manage Closely · High P/Low I = Keep Satisfied · RACI = Exactly 1 Accountable', 'Ignoring high-power resistant union or compliance stakeholders until rollout'],
        ],
        retrieval: [
          'Classify each expense into its exact COPQ bucket: FMEA workshops, incoming gauge calibration, pre-shipment rework retesting, and field warranty recalls.',
          'State the engagement strategy for all four quadrants of a Power-versus-Interest stakeholder grid.',
        ],
        transfer: 'Ask two quick filters on COPQ questions: "Was this spent to prevent/inspect before a defect occurred?" (Prevention/Appraisal) and "Did the defective item leave the building?" (Internal vs. External Failure).',
        check: {
          prompt: 'Which Cost of Poor Quality bucket records pre-shipment scrap, rework labor, and retesting of defective batches?',
          choices: [
            'Internal failure',
            'Appraisal inspection cost',
            'Proactive prevention budget',
            'External warranty liability',
          ],
          answerIndex: 0,
          rationale: 'Internal failure costs capture scrap, rework, downtime, and re-inspection/retesting incurred because nonconforming output was produced and caught prior to customer shipment.',
        },
      },
      {
        heading: 'Lean Principles: Value-Added vs. NVA, Eight Wastes (TIMWOODS), 5S, Takt Time & VSM',
        keyTerms: ['VA vs BVA vs NVA', 'TIMWOODS eight Lean wastes', '5S Sort Set Shine Standardize Sustain', 'Takt Time and Littles Law', 'Value Stream Mapping PCE'],
        content: 'Lean eliminates waste (Muda), unevenness (Mura), and overburden (Muri) to compress lead time and maximize customer flow. An activity is purely Value-Added (VA) only if (1) the customer pays for it, (2) it transforms the product/service, and (3) it is done right the first time; legally required steps like FDA batch signatures are Business Value-Added (NVA-Necessary) to be streamlined, while pure NVA steps are eliminated. The eight wastes follow TIMWOODS: Transportation (moving materials), Inventory (excess WIP/stock), Motion (people walking/reaching), Waiting, Overproduction (the worst waste because it triggers inventory, transport, waiting, and hidden defects), Over-processing (gold-plating beyond specs), Defects, and Skills (unused human talent). Workplace organization uses 5S in strict sequence—Sort (red-tag clutter), Set in Order (shadow boards/labels), Shine (clean + inspect), Standardize, and Sustain. Flow math anchors on Takt Time = Available Production Time / Customer Demand, Little\'s Law (WIP = Throughput × Lead Time, so Lead Time = WIP / Throughput), Process Cycle Efficiency (PCE = VA Time / Total Lead Time × 100%), and theoretical minimum stations = ceil(Total Work Content / Takt Time), visualized end-to-end with material AND information flows on a Value Stream Map (VSM).',
        examples: [
          'A 480-min shift minus 40 min breaks (440 min = 26,400 s) serving 220 units/shift yields Takt Time = 26,400 / 220 = 120 seconds/unit.',
          'With WIP = 240 claims and Throughput = 40 claims/day, Little\'s Law gives Lead Time = 240 / 40 = 6.0 days.',
          'An operator walking 35 feet for torque tools is Motion waste (people moving), whereas hauling pallets across buildings is Transportation waste (materials moving).',
        ],
        nonExamples: [
          'Speeding up a 40-second upstream station while a 75-second bottleneck exceeds 60-second Takt Time (merely piles up excess WIP inventory).',
          'Using gross shift time (480 min) without subtracting planned breaks/meetings when computing Takt Time.',
        ],
        misconception: 'Candidates frequently swap Transportation waste (materials/parts moving) with Motion waste (people walking/bending/searching) or divide Takt Time using gross shift minutes instead of net available working time.',
        dataRows: [
          ['TIMWOODS & 3M', 'Transp · Inv · Motion · Wait · Overprod (worst) · Over-proc · Defects · Skills | Mura/Muri -> Muda', 'Confusing Motion (people moving) with Transportation (materials moving)'],
          ['5S Sequence', 'Sort (red tag) -> Set in Order (shadow board) -> Shine (clean/inspect) -> Standardize -> Sustain', 'Skipping Sort and organizing obsolete clutter on neatly labeled shelves'],
          ['Flow & VSM Math', 'Takt = Net Avail / Demand · Little: LT = WIP / TH · PCE = VA / LT · Min Stations = ceil(Sum CT / Takt)', 'Forgetting to subtract planned breaks before computing Takt Time'],
        ],
        retrieval: [
          'Compute Takt Time (seconds), Little\'s Law Lead Time, and Process Cycle Efficiency from a VSM with 440 net working minutes, 220 units demand, 18 min VA time, and 360 min total lead time.',
          'Explain why Overproduction is considered the worst of the eight Lean wastes.',
        ],
        transfer: 'Always subtract planned breaks for Takt Time, separate Motion (people) from Transportation (parts), and attack the bottleneck exceeding Takt before optimizing non-bottlenecks.',
        check: {
          prompt: 'Which of the eight TIMWOODS Lean wastes specifically describes unnecessary operator walking, reaching, and searching for tools?',
          choices: [
            'Motion waste',
            'Transportation material waste',
            'Excess inventory holding',
            'Over-processing feature waste',
          ],
          answerIndex: 0,
          rationale: 'Motion waste captures unnecessary physical movement of people (walking, bending, reaching, searching), whereas Transportation waste captures unnecessary movement of materials or goods.',
        },
      },
    ],
  },
  {
    unit: 2,
    title: 'Chapter 2: Measure Phase, Data Collection, MSA & Process Capability',
    summary: 'Master cross-functional flowcharts, operational definitions, and sampling plans; classify NOIR scales and summarize data with descriptive stats, histograms, boxplots, and Pareto charts; apply Normal, Binomial, Poisson, and CLT rules; validate gages via Bias, Linearity, Stability, Gage R&R, and Kappa; and compute Cp/Cpk, Pp/Ppk, Sigma Level, DPU/DPO/DPMO, FTY, and RTY.',
    sections: [
      {
        heading: 'Process Mapping, Flowcharting, Operational Definitions & Sampling Strategies',
        keyTerms: ['swimlane deployment flowchart', 'operational definition consistency', 'stratified vs cluster sampling', 'systematic cyclic aliasing', 'rational subgrouping principle'],
        content: 'Measure translates Define\'s macro SIPOC into verifiable "as-is" process reality by walking the gemba—never merely copying stale ISO manuals—using standard ANSI flowchart symbols (oval start/end, rectangle task, diamond decision gate) and cross-functional swimlane flowcharts that expose departmental handoff loops. Before capturing a single tally mark on a Check Sheet or Defect Concentration Diagram, the team writes crystal-clear Operational Definitions locking down exact start/stop triggers, tools, and pass/fail criteria across all shifts, along with stratification tags (shift, cavity, supplier, operator) inside a complete 6-part Data Collection Plan. Whenever feasible, teams preserve continuous variables data rather than binary pass/fail counts to gain superior statistical precision with smaller samples. Unbiased sampling demands choosing the right design: Simple Random Sampling (equal probability), Stratified Random Sampling (divide into homogeneous strata and randomly sample every stratum proportionally), Cluster Sampling (randomly pick whole depots/clusters and audit inside them), or Systematic Sampling (every k-th unit—watching strictly for cyclic aliasing such as sampling every 25th bottle on a 25-head filler!). Convenience sampling is rejected for baseline capability due to severe selection bias, while Rational Subgrouping groups homogeneous consecutive units so within-subgroup variation captures pure common cause.',
        examples: [
          'Sampling every 25th bottle off a 25-head rotary filler causes catastrophic periodic aliasing, measuring only Head #1 while blinding the team to Heads #2–25.',
          'Auditing every pallet inside 8 randomly selected warehouses out of 80 regional depots is Cluster Sampling; drawing proportional samples from all 4 geographic regions is Stratified Sampling.',
          'Marking scratch X-coordinates onto a bumper outline sketch (Defect Concentration Diagram) pinpoints a misaligned guide rail immediately.',
        ],
        nonExamples: [
          'Pulling the first 30 cartons from the top layer of a finished pallet (convenience sampling) and reporting the result as unbiased plant capability.',
          'Allowing Shift A to stop order cycle time at warehouse scan while Shift B stops at customer delivery scan (broken operational definition).',
        ],
        misconception: 'Examinees frequently confuse Stratified Sampling (randomly sampling inside EVERY stratum) with Cluster Sampling (randomly choosing a subset of clusters/sites and inspecting all units inside only those chosen clusters).',
        dataRows: [
          ['Flowcharts & Checks', 'Diamond = Decision · Swimlane = Cross-dept handoffs · Defect Location = Spatial map', 'Mapping "what the manual says" instead of walking the actual "as-is" gemba'],
          ['Sampling Plans', 'Stratified = Sample EVERY group · Cluster = Pick SOME groups, audit all inside · Beware cyclic k-th', 'Using convenience grabs or matching systematic step k to machine head count'],
          ['Variables & Subgroups', 'Prefer continuous data over pass/fail · Rational subgroups minimize within-group shift', 'Pooling multi-cavity or multi-shift output into one inflated subgroup'],
        ],
        retrieval: [
          'Distinguish Stratified Random Sampling from Cluster Sampling and describe when systematic sampling suffers from cyclic aliasing.',
          'Explain why continuous variables data are strongly preferred over attribute pass/fail data whenever collection is economical.',
        ],
        transfer: 'Verify sampling scenarios in three steps: random vs. convenience, every stratum vs. selected clusters, and check whether systematic interval k matches a physical machine cycle.',
        check: {
          prompt: 'Which sampling strategy divides a population into regional groups and draws proportional random observations from EVERY group?',
          choices: [
            'Stratified sampling',
            'Cluster geographic sampling',
            'Convenience walk-in sampling',
            'Judgmental expert sampling',
          ],
          answerIndex: 0,
          rationale: 'Stratified random sampling partitions a heterogeneous population into non-overlapping strata and randomly samples within every stratum to ensure proportional subgroup representation.',
        },
      },
      {
        heading: 'Measurement Scales (NOIR), Descriptive Statistics & Graphical Summaries',
        keyTerms: ['NOIR Nominal Ordinal Interval Ratio', 'sample variance Bessel n minus 1', 'resistant median and IQR', 'Tukey 1.5 IQR outlier fence', 'cost-weighted Pareto and bimodal histograms'],
        content: 'Measurement precision follows the NOIR hierarchy: Nominal (unordered labels like defect categories), Ordinal (ranked categories with unequal gaps like 1–5 Likert ratings), Interval (equal numeric units with arbitrary zero like Celsius or calendar years), and Ratio (equal units plus true absolute zero like weight, Kelvin, or cycle time). For symmetric distributions, arithmetic mean and sample standard deviation (using Bessel\'s n − 1 denominator for unbiased variance s²) summarize location and spread, while Coefficient of Variation (CV = s / x-bar) compares relative dispersion across different scales. For skewed data (where right-skew orders Mode < Median < Mean), resistant measures—Median and Interquartile Range (IQR = Q3 − Q1)—prevent outlier distortion, with Tukey fences at Q1 − 1.5·IQR and Q3 + 1.5·IQR flagging outliers on side-by-side Boxplots. Diagnostic graphical tools expose hidden physical clues: Bimodal Histograms signal mixed shifts, machines, or suppliers; Cliff-edged Truncated Histograms expose 100% pre-sorting at a specification wall; Run Charts preserve chronological time-order shifts; and Cost-Weighted Pareto Charts isolate the vital few categories driving the largest financial loss rather than chasing high-count low-cost annoyances.',
        examples: [
          'For sample [10, 12, 14, 16, 18], mean = 14, SS = 40, unbiased sample variance s² = 40 / (5 − 1) = 10.0, and s = 3.162.',
          'With Q1 = 62 s and Q3 = 78 s (IQR = 16 s), Tukey\'s upper outlier fence lies at 78 + 1.5(16) = 102 seconds.',
          'Weighting warranty Pareto bars by dollar cost prioritizes 15 seal leaks ($27,000) ahead of 400 trim clips ($2,000).',
        ],
        nonExamples: [
          'Treating 40°C as "twice as hot" as 20°C (Celsius is an Interval scale with an arbitrary zero; only Ratio scales like Kelvin support valid multiplicative ratios).',
          'Using arithmetic mean and total range to summarize heavily right-skewed emergency-room trauma wait times.',
        ],
        misconception: 'Test-takers regularly classify Celsius/Fahrenheit as Ratio scales (wrong—they are Interval!) or divide sample variance by n instead of (n − 1).',
        dataRows: [
          ['NOIR Scales', 'Nominal (labels) · Ordinal (Likert ranks) · Interval (°C, arbitrary 0) · Ratio (kg, sec, K, true 0)', 'Classifying degrees Celsius as Ratio or Likert 1–5 surveys as Interval'],
          ['Location & Spread', 'Skewed -> Median & IQR · Tukey Fences = Q1−1.5·IQR, Q3+1.5·IQR · CV = s / x-bar · s² uses n−1', 'Using mean/range on skewed data or dividing sample variance by n'],
          ['Graph Signatures', 'Bimodal = 2 mixed streams · Cliff = 100% pre-sorting · Cost Pareto = Financial vital few', 'Sorting warranty Pareto strictly by raw counts when severities differ 300x'],
        ],
        retrieval: [
          'Compute sample variance s² for [10, 12, 14, 16, 18] and Tukey\'s upper fence when Q1 = 62 and Q3 = 78.',
          'Explain what a bimodal histogram and a cliff-edged truncated histogram each diagnose on a manufacturing floor.',
        ],
        transfer: 'Check zero meaning for NOIR (true zero -> Ratio; arbitrary zero -> Interval), switch to Median/IQR whenever skewness appears, and always inspect histograms for twin peaks or spec-wall cliffs.',
        check: {
          prompt: 'Which descriptive summary pair best resists distortion from extreme upper outliers in strongly right-skewed wait times?',
          choices: [
            'Median and IQR',
            'Mean and standard deviation',
            'Arithmetic mean and range',
            'Midrange and sample variance',
          ],
          answerIndex: 0,
          rationale: 'Both the median (50th percentile) and interquartile range (Q3 − Q1) depend on middle-ordered quantiles rather than extreme tail magnitudes, making them resistant to skewed outliers.',
        },
      },
      {
        heading: 'Probability Distributions: Normal Empirical Rule, Binomial, Poisson & Central Limit Theorem',
        keyTerms: ['Normal 68 95 99.7 empirical rule', 'z-score standardization', 'Binomial vs Poisson vs Hypergeometric', 'Central Limit Theorem SE', 'Anderson-Darling normality p-value'],
        content: 'Six Sigma inference relies on matching process physics to the correct probability model. Continuous symmetric measurements follow the Normal curve obeying the Empirical Rule (±1σ = 68.27%, ±2σ = 95.45%, ±3σ = 99.73%), standardized via z = (x − μ) / σ; Anderson-Darling tests check normality (p < 0.05 rejects normality—remember "p is low, null must go"). Discrete attribute counts follow three distinct models: Binomial (defective items in n fixed independent trials with constant p: μ = np, σ = sqrt(np(1 − p))), Hypergeometric (sampling without replacement from a small finite lot where sample exceeds 5–10% of lot size), and Poisson (rare independent defects per unit area/length/time with mean λ, variance = λ, SD = sqrt(λ), and zero-defect probability P(0) = e^(−λ)), while continuous waiting times between Poisson arrivals follow the Exponential distribution (mean 1/λ). Crucially, the Central Limit Theorem (CLT) guarantees that subgroup sample means x-bar approach Normality with mean μ and Standard Error SE = σ / sqrt(n) even when individual measurements are moderately skewed—explaining both why X-bar charts stay robust and why halving standard error requires quadrupling (4×) sample size n.',
        examples: [
          'With μ = 100 ohms and σ = 6 ohms, 88 ohms has z = (88 − 100) / 6 = −2.0, putting exactly 2.28% (half of 4.55%) in the lower tail below 88 ohms.',
          'For Binomial n = 100, p = 0.20: μ = 20 defective caps and σ = sqrt(100 × 0.20 × 0.80) = 4.0 caps.',
          'With σ = 12 g and subgroup n = 36, CLT gives SE = 12 / sqrt(36) = 2.0 g; cutting SE to 1.0 g requires n = 144 (4× larger).',
        ],
        nonExamples: [
          'Using the Binomial formula when drawing 5 parts without replacement from a tiny lot of 20 parts (25% of lot -> Hypergeometric required!).',
          'Reporting 4.55% instead of 2.28% for a ONE-sided tail area below z = −2.0 (4.55% combines BOTH tails).',
        ],
        misconception: 'Students routinely confuse two-tail vs. one-tail Normal percentages (4.55% vs. 2.28% at ±2σ) or assume doubling sample size cuts standard error in half (it takes 4× sample size because of sqrt(n)).',
        dataRows: [
          ['Normal & z-Score', '±1σ=68.3% · ±2σ=95.4% (2.28% 1-tail) · ±3σ=99.7% (0.135% 1-tail) · z = (x − μ)/σ', 'Using two-tail 4.55% when asked strictly for values BELOW −2σ'],
          ['Discrete Models', 'Binomial (fixed n, w/ repl: μ=np, σ=√npq) · Poisson (defects/area: σ=√λ, P0=e^-λ) · Hypergeom (small lot)', 'Using Binomial on continuous fabric-area blemishes instead of Poisson'],
          ['CLT & Normality', 'SE = σ / √n (4× n to halve SE) · Anderson-Darling p < 0.05 rejects Normality', 'Thinking CLT turns individual skewed parts into a Normal distribution'],
        ],
        retrieval: [
          'Calculate the mean and standard deviation for a Binomial process (n = 100, p = 0.20) and for a Poisson process (λ = 9).',
          'Explain why cutting standard error of the mean in half requires quadrupling sample size n.',
        ],
        transfer: 'Sort every distribution question cleanly: defective whole units in fixed n -> Binomial; defects per area/time -> Poisson; small finite lot without replacement -> Hypergeometric; subgroup averages -> CLT.',
        check: {
          prompt: 'By what factor must sample size increase to cut the standard error of a sample mean exactly in half?',
          choices: [
            '4 times',
            '2 times original count',
            '8 times original count',
            '16 times original count',
          ],
          answerIndex: 0,
          rationale: 'Because Standard Error equals σ / sqrt(n), cutting SE in half requires doubling sqrt(n), which requires quadrupling (2² = 4×) the sample size n.',
        },
      },
      {
        heading: 'Measurement Systems Analysis (MSA): Bias, Linearity, Stability, Gage R&R & Attribute Kappa',
        keyTerms: ['accuracy bias linearity stability', 'Repeatability EV vs Reproducibility AV', 'Gage R&R %Tolerance %StudyVar ndc', 'Rule of Ten 10 to 1 discrimination', 'Attribute Agreement Cohens Kappa'],
        content: 'Before trusting Measure-phase baselines or running Analyze tests, a Green Belt MUST validate the measurement system via MSA. Accuracy comprises Bias (offset from a NIST master), Linearity (whether bias changes across the operating range), and Stability (whether master readings stay in statistical control over time). Precision comprises Repeatability (EV: same operator re-measuring the same part with the same gage) and Reproducibility (AV: differences among different operators measuring identical parts), combining via orthogonal variance addition σ_GRR = sqrt(σ²_rep + σ²_reprod). Modern ANOVA Gage R&R is preferred over Average-and-Range because ANOVA isolates Operator × Part interaction; destructive tests use Nested Gage R&R on matched homogeneous batch units. Under AIAG guidelines, %Tolerance = (6·σ_GRR / (USL − LSL)) × 100% and %StudyVar = (σ_GRR / σ_total) × 100% are rated Acceptable (< 10%), Marginal (10–30%), and Unacceptable (> 30%), while Number of Distinct Categories ndc = floor(1.41 × σ_part / σ_GRR) must be >= 5 and gage resolution must satisfy the 10:1 Rule of Ten. For pass/fail visual inspection, Attribute Agreement Analysis computes chance-adjusted Cohen\'s Kappa κ = (Po − Pe) / (1 − Pe), targeting κ >= 0.75.',
        examples: [
          'With σ_rep = 0.6 mm and σ_reprod = 0.8 mm, σ_GRR = sqrt(0.36 + 0.64) = 1.0 mm (NOT 0.6 + 0.8 = 1.4 mm!).',
          'For tolerance = 40 mm and σ_GRR = 0.5 mm, %Tolerance = (6 × 0.5 / 40) × 100% = 7.5% (< 10% Acceptable!).',
          'With observed agreement Po = 0.90 and chance Pe = 0.50, Cohen\'s Kappa = (0.90 − 0.50) / (1 − 0.50) = 0.80 (Strong).',
        ],
        nonExamples: [
          'Adding σ_rep + σ_reprod linearly instead of root-sum-of-squares sqrt(σ²_rep + σ²_reprod).',
          'Replacing a precise micrometer when ANOVA shows 4% Repeatability and 39% Reproducibility (fix operator training/clamping SOPs instead!).',
        ],
        misconception: 'Many candidates mistakenly buy new hardware when Reproducibility is high; low Repeatability proves the gage is precise, whereas high Reproducibility proves inconsistent operator technique/SOPs.',
        dataRows: [
          ['Accuracy vs Precision', 'Accuracy = Bias, Linearity, Stability · Precision = Repeatability (EV, same op) & Reproducibility (AV, diff ops)', 'Swapping Repeatability (equipment) and Reproducibility (appraisers)'],
          ['AIAG Gage Criteria', '<10% Acceptable · 10–30% Marginal · >30% Unacceptable · ndc = floor(1.41·σ_p/σ_GRR) >= 5 · 10:1 Rule', 'Proceeding to Analyze when %StudyVar is 38% or ndc is below 5'],
          ['Special MSA Designs', 'ANOVA isolates Op×Part interaction · Destructive -> Nested R&R · Attribute -> Kappa (Po−Pe)/(1−Pe) >= 0.75', 'Running a crossed Gage R&R on destructive pull-to-failure weld tests'],
        ],
        retrieval: [
          'Compute σ_GRR, %Tolerance, and ndc when σ_rep = 0.3, σ_reprod = 0.4, σ_part = 2.0, and USL − LSL = 40.',
          'Explain why a gage can show acceptable %Tolerance (8%) alongside unacceptable %StudyVar (45%).',
        ],
        transfer: 'Diagnose every MSA table in order: check 10:1 resolution, check %Tol/%SV (<10/10–30/>30%) and ndc >= 5, then route high EV to hardware/fixturing and high AV to operator SOP training.',
        check: {
          prompt: 'What minimum Number of Distinct Categories (ndc) satisfies AIAG adequacy guidelines for a variables Gage R&R study?',
          choices: [
            '5 categories',
            '2 distinct categories',
            '10 distinct categories',
            '3 distinct categories',
          ],
          answerIndex: 0,
          rationale: 'AIAG Measurement Systems Analysis guidelines require an ndc of at least 5 (ndc = floor(1.41 × σ_part / σ_GRR) >= 5) so the gage can adequately distinguish between parts.',
        },
      },
      {
        heading: 'Process Capability & Performance: Cp/Cpk, Pp/Ppk, Sigma Level, DPU/DPO/DPMO, FTY & RTY',
        keyTerms: ['short-term Cp and Cpk', 'long-term Pp and Ppk', 'Cpk less than or equal to Cp', 'DPU DPO DPMO formulas', 'FTY vs RTY hidden factory'],
        content: 'Once MSA passes and SPC confirms statistical stability plus Normality, capability indices quantify how well the process fits customer specifications. Potential short-term capability Cp = (USL − LSL) / (6·σ_within) evaluates spread relative to tolerance width, while actual centered capability Cpk = min((USL − μ)/(3·σ_within), (μ − LSL)/(3·σ_within)) accounts for mean off-centering (note Cpk <= Cp ALWAYS, unilateral specs use Cpu or Cpl only, and Cpk turns negative if μ lies outside specs!). Long-term performance indices Pp and Ppk use identical formulas with overall sample standard deviation (σ_overall); high Cpk paired with low Ppk diagnoses significant shift-to-shift or lot-to-lot drift over time. Short-term sigma level links directly via Z_ST = 3 × Cpk (with Z_LT = Z_ST − 1.5; benchmarks: 3σ ≈ 66,807 DPMO, 4σ ≈ 6,210 DPMO, 5σ ≈ 233 DPMO, 6σ ≈ 3.4 DPMO). For discrete defects, DPU = Defects / Units, DPO = Defects / (Units × Opportunities), and DPMO = DPO × 1,000,000 (never inflate Opportunities artificially!). Finally, Rolled Throughput Yield RTY = FTY_1 × FTY_2 × ... × FTY_k (or ≈ e^(−DPU)) exposes the "hidden factory" of internal rework concealed by traditional Final Yield.',
        examples: [
          'With LSL = 94, USL = 106, μ = 103, σ = 1.5: Cp = 12 / 9 = 1.33, while Cpk = min((106−103)/4.5, (103−94)/4.5) = 0.67 -> recenter mean immediately!',
          'Inspecting 500 boards with 8 opportunities/board and 12 defects yields DPU = 0.024, DPO = 0.003, and DPMO = 3,000.',
          'Serial first-pass yields of 95%, 90%, and 80% multiply to RTY = 0.95 × 0.90 × 0.80 = 68.4% (vs. misleading 88.3% average!).',
        ],
        nonExamples: [
          'Reporting Cp/Cpk on an unstable out-of-control or heavily skewed distribution without stabilizing or transforming data first.',
          'Inserting artificial LSL = 0 to compute Cp on a one-sided call-hold-time metric (use one-sided Cpu only).',
        ],
        misconception: 'Candidates often average step yields instead of multiplying them for RTY, or assume buying tighter equipment is needed when Cp = 1.80 and Cpk = 0.72 (simply recentering the mean fixes Cpk at near-zero cost!).',
        dataRows: [
          ['Cp/Cpk vs Pp/Ppk', 'Cp/Cpk use σ_within (short-term) · Pp/Ppk use σ_overall (long-term) · Cpk <= Cp ALWAYS', 'Reporting Cpk > Cp or failing to recenter when Cp is high and Cpk is low'],
          ['DPMO & Sigma', 'DPU = D/U · DPO = D/(U·O) · DPMO = DPO×10^6 · Z_ST = 3·Cpk · 3σ=66,807 · 4σ=6,210 · 6σ=3.4', 'Forgetting to divide by Opportunities (O) before multiplying by 1,000,000'],
          ['FTY vs RTY', 'FTY = First-Pass Good / Starts · RTY = Product(FTY_i) ≈ e^(-DPU) · Exposes hidden rework', 'Counting reworked items inside FTY (that is Final Yield, not FTY/RTY)'],
        ],
        retrieval: [
          'Calculate Cp and Cpk for LSL = 94, USL = 106, μ = 103, σ_within = 1.5, and recommend the lowest-cost improvement.',
          'Explain what high short-term Cpk (1.70) paired with weak long-term Ppk (0.92) diagnoses about a production line.',
        ],
        transfer: 'Verify stability + normality first; compare Cp vs. Cpk for centering, Cpk vs. Ppk for temporal drift, and always multiply (never average) FTYs for RTY.',
        check: {
          prompt: 'Which capability metric evaluates strictly one upper specification boundary, such as maximum customer hold time?',
          choices: [
            'Cpu ratio',
            'Two-sided Cp ratio',
            'Pooled Pp spread ratio',
            'Rolled Throughput Yield',
          ],
          answerIndex: 0,
          rationale: 'Because Cp and Pp require both USL and LSL, a unilateral upper specification (such as maximum hold time) is validly assessed using the one-sided upper capability index Cpu = (USL − μ) / (3σ).',
        },
      },
    ],
  },
  {
    unit: 3,
    title: 'Chapter 3: Analyze Phase, Root Cause, Regression & Hypothesis Testing',
    summary: 'Master exploratory Multi-Vari charts, Ishikawa Fishbone diagrams, 5 Whys, and stratification; prioritize risk with DFMEA/PFMEA Severity, Occurrence, Detection, RPN, and Action Priority; fit and diagnose Pearson r, R², simple linear regression, and residuals; design hypothesis tests with alpha/beta/power, p-values, CIs, and sample sizes; and execute t-tests, ANOVA, Chi-Square, and non-parametric tests.',
    sections: [
      {
        heading: 'Exploratory Data Analysis: Multi-Vari Charts, Fishbone Diagrams, 5 Whys & Stratification',
        keyTerms: ['Multi-Vari positional cyclical temporal', 'Ishikawa 6M and 4P Fishbone', '5 Whys systemic root cause', 'stratification and Simpsons Paradox', 'C&E X-Y priority matrix'],
        content: 'Analyze integrates the "process door" (qualitative failure and workflow mapping) with the "data door" (quantitative graphical and statistical proof) to isolate the vital few root causes (Xs) driving CTQ variation (Y). Multi-Vari charts passively observe production without disruption to separate three variation families: Positional (within-unit, such as edge vs. center of a wafer), Cyclical (unit-to-unit or cavity-to-cavity), and Temporal (hour-to-hour or shift-to-shift jumps)—screening out minor sources before costly DOE. Qualitative cause ideation organizes hypotheses via Ishikawa (Fishbone) diagrams (6M in manufacturing: Manpower, Machine, Method, Material, Measurement, Mother Nature; 4P in service: Policies, Procedures, People, Plant), ranks candidate Xs against customer Ys using a Cause-and-Effect (X-Y) Matrix, maps Boolean top-down hardware hazards via Fault Tree Analysis (FTA), identifies systemic drivers via Interrelationship Digraphs (high outgoing arrows), and drills past surface symptoms ("operator forgot") using iterative 5 Whys until reaching process-design gaps. Crucially, Data Stratification splits pooled metrics by shift, tenure, or risk mix—exposing hidden drivers and catching Simpson\'s Paradox when aggregate trends reverse subgroup truth.',
        examples: [
          'A Multi-Vari plot showing tight readings within each minute but sharp step changes every 8 hours isolates Temporal shift-change variation.',
          'Tracing blown fuse -> overload -> seized bearing -> dry lubricant -> missing preventive lubrication schedule via 5 Whys exposes a systemic TPM gap.',
          'Stratifying pooled 7.5-min call duration reveals veterans average 5.8 min while new hires average 11.2 min.',
        ],
        nonExamples: [
          'Treating brainstormed Fishbone branches as proven root causes without verifying them statistically using data.',
          'Stopping a 5 Whys chain at "operator error" and issuing a "be more careful" memo instead of adding physical mistake-proofing.',
        ],
        misconception: 'Teams frequently treat a completed Fishbone diagram as proof of causality; Ishikawa diagrams generate structured hypotheses ONLY—statistical testing or DOE must prove which branches actually drive Y.',
        dataRows: [
          ['Multi-Vari Families', 'Positional (within-piece) · Cyclical (piece-to-piece) · Temporal (shift/time-to-time)', 'Confusing passive Multi-Vari observation with active DOE manipulation'],
          ['Root-Cause Tools', 'Fishbone (6M/4P) · C&E Matrix (0-1-3-9) · 5 Whys (systemic gap) · FTA (AND/OR gates)', 'Stopping 5 Whys at human blame instead of systemic process design'],
          ['Stratification', 'Split pooled data by shift, cavity, supplier, tenure · Watch for Simpson\'s Paradox', 'Trusting aggregate averages that reverse inside stratified subgroups'],
        ],
        retrieval: [
          'Compare Positional, Cyclical, and Temporal variation on a Multi-Vari chart and explain why Multi-Vari precedes DOE.',
          'Explain how Simpson\'s Paradox arises when comparing aggregated hospital or plant performance across unbalanced risk strata.',
        ],
        transfer: 'Always pair qualitative screening (Fishbone, 5 Whys, C&E Matrix) with stratified data plots (Multi-Vari, boxplots) before advancing to formal hypothesis testing.',
        check: {
          prompt: 'Which Multi-Vari variation family captures differences between the left edge and center of a single semiconductor wafer?',
          choices: [
            'Positional',
            'Cyclical lot-to-lot',
            'Temporal shift-to-shift',
            'Seasonal market trend',
          ],
          answerIndex: 0,
          rationale: 'Positional (within-unit) variation measures dimensional or physical differences across distinct locations within a single individual unit such as wafer edge versus center.',
        },
      },
      {
        heading: 'Failure Mode and Effects Analysis (FMEA): Severity, Occurrence, Detection, RPN & Action Priority',
        keyTerms: ['DFMEA vs PFMEA scope', 'Severity Occurrence Detection 1 to 10', 'RPN equals S times O times D', 'AIAG-VDA Action Priority table', 'FMEA living link to Control Plan'],
        content: 'Failure Mode and Effects Analysis (FMEA) is a proactive, living risk-assessment discipline—Design FMEA (DFMEA) prevents design flaws before tooling freeze, while Process FMEA (PFMEA) prevents manufacturing or service execution breakdowns. Every row traces Failure Mode (how it fails) -> Failure Effect (customer consequence -> Severity S) -> Failure Cause (mechanism -> Occurrence O) -> Current Controls (ability to catch before customer -> Detection D, where 10 = zero detection ability and 1 = near-certain prevention/detection). Traditional Risk Priority Number multiplies RPN = S × O × D (range 1–1,000), yet raw RPN can tie a Severity-10 safety hazard (10 × 2 × 5 = 100) with a Severity-5 cosmetic blemish (5 × 5 × 4 = 100). Consequently, best practice and the harmonized AIAG-VDA standard use Action Priority (High / Medium / Low) weighting Severity first, Occurrence second, and Detection third. Risk reduction follows a strict hierarchy: redesign to cut Severity (the ONLY way to reduce S), deploy poka-yoke/SPC to slash Occurrence, and rely last on inspection to lower Detection (manual inspection is ~80–85% effective and never stops scrap). After actions are verified, teams re-score S/O/D and transfer critical controls straight into the Control Plan.',
        examples: [
          'A PFMEA row rated S=9, O=4, D=7 computes RPN = 9 × 4 × 7 = 252.',
          'Reducing a seal crimping row from S=7, O=8, D=6 (RPN = 336) to S=7, O=4, D=3 (RPN = 84) achieves a 75% RPN drop while properly keeping Severity at 7.',
          'Installing a physical pin blocking reversed connector insertion directly slashes Occurrence, whereas adding an end-of-line camera lowers Detection only.',
        ],
        nonExamples: [
          'Lowering Severity from 9 to 4 after installing an end-of-line inspection camera (inspection lowers Detection ONLY; failure impact on the customer never changed!).',
          'Ignoring a Severity 10 safety mode simply because its RPN of 100 falls below an arbitrary plant cutoff of 150.',
        ],
        misconception: 'The single biggest FMEA exam trap is claiming inspection or preventive maintenance reduces Severity—Severity reflects the intrinsic customer effect and can ONLY drop through fundamental design change.',
        dataRows: [
          ['S / O / D Scales', '1–10 Ordinal · High = Worse (D=10 means CANNOT detect!) · RPN = S × O × D (1–1,000)', 'Reversing Detection so 10 means perfect detection instead of zero detection'],
          ['Priority & Hierarchy', 'AIAG-VDA Action Priority weights S -> O -> D · Fix S (redesign), then O (poka-yoke), last D (inspect)', 'Treating equal RPN=100 ties identically when one row has Severity 10'],
          ['Living Lifecycle', 'Process Map -> C&E Matrix -> PFMEA -> Improve Actions -> Re-rate S/O/D -> Control Plan', 'Archiving FMEA after Define instead of updating post-pilot and feeding Control Plans'],
        ],
        retrieval: [
          'Explain why adding an automated vision camera lowers Detection without reducing Occurrence or Severity.',
          'Compute the percentage RPN reduction when ratings improve from S=7, O=8, D=6 to S=7, O=4, D=3.',
        ],
        transfer: 'Check three FMEA rules on every question: D=10 is worst, Severity 9–10 overrides raw RPN ties, and only physical redesign lowers Severity.',
        check: {
          prompt: 'Which FMEA risk rating generally can ONLY be reduced through a fundamental product or system redesign rather than added inspection?',
          choices: [
            'Severity',
            'Detection control score',
            'Occurrence frequency rank',
            'Action Priority tier',
          ],
          answerIndex: 0,
          rationale: 'Severity reflects the intrinsic consequence of the failure effect on the end customer; inspection lowers Detection and poka-yoke lowers Occurrence, whereas only design changes lower Severity.',
        },
      },
      {
        heading: 'Correlation (r), Coefficient of Determination (R²), Simple Linear Regression & Residuals',
        keyTerms: ['Pearson correlation r minus 1 to 1', 'R-squared explained variance SSR SST', 'OLS slope b1 and intercept b0', 'residual diagnostics homoscedasticity autocorrelation', 'Adjusted R-squared and VIF multicollinearity'],
        content: 'When both input X and response Y are continuous, Scatter Plots, Pearson Correlation (r, bounded −1 to +1), and Ordinary Least Squares (OLS) Simple Linear Regression model their linear relationship. Remember two ironclad cautions: correlation NEVER proves causation without controlled experimentation, and Pearson r detects straight-line trends ONLY—missing crisp curved U-shaped relationships completely unless you inspect the scatter plot! In simple regression, Coefficient of Determination R² = r² = SSR / SST = 1 − SSE / SST quantifies the percentage of Y variation explained linearly by X (and r takes the exact sign of slope b1 = r·(sy / sx), with b0 = y-bar − b1·x-bar). OLS chooses the line minimizing Sum of Squared vertical Residuals SSE = Σ(y − y-hat)², where Residual = Observed − Predicted (y − y-hat). Every model requires residual diagnostics: Residuals vs. Fitted must show random scatter (a megaphone funnel flags heteroscedasticity/non-constant variance), Residuals vs. Order must show no drift (waves/trends flag time autocorrelation), Residuals must be approximately Normal, avoid extrapolating far outside tested X bounds, watch high-leverage influential points (Cook\'s Distance), and in multiple regression use Adjusted R² (penalizes useless Xs) and VIF (< 5–10 to avoid multicollinearity).',
        examples: [
          'If r = −0.90, then R² = (−0.90)² = 0.81 (81% of variance explained); conversely if R² = 0.64 with negative slope, r = −sqrt(0.64) = −0.80.',
          'For y-hat = 50 − 1.5x at x = 10: predicted y-hat = 35; if observed y = 38, residual = 38 − 35 = +3.',
          'Given SSR = 720 and SST = 900: SSE = 900 − 720 = 180 and R² = 720 / 900 = 0.80.',
        ],
        nonExamples: [
          'Reporting R² = −0.81 when squaring r = −0.90 (R² is ALWAYS non-negative between 0 and 1!).',
          'Using a regression model fit on 150–200°C data to predict bond strength at 350°C (dangerous extrapolation).',
        ],
        misconception: 'Examinees frequently flip the residual sign to (Predicted − Observed) instead of (Observed − Predicted) or assume p < 0.001 on slope b1 automatically means R² is high.',
        dataRows: [
          ['r & R² Math', '−1 <= r <= +1 (sign = slope) · R² = r² = SSR/SST = 1 − SSE/SST (0 to 1) · Residual = y − y-hat', 'Forgetting negative sign when recovering r from R² with a negative slope'],
          ['OLS & Prediction', 'b1 = r·(sy/sx) · b0 = y-bar − b1·x-bar · Minimizes Σ(y − y-hat)² · Never extrapolate far outside X', 'Inverting (sy/sx) to (sx/sy) or declaring causation from observational r'],
          ['Diagnostics', 'Funnel = Heteroscedasticity · Order wave = Autocorrelation · VIF > 5–10 = Multicollinearity · Adj R²', 'Adding junk predictors to boost raw R² without checking Adjusted R² and VIF'],
        ],
        retrieval: [
          'Given x-bar = 10, y-bar = 25, r = 0.80, sx = 4, and sy = 10, derive OLS slope b1 and intercept b0.',
          'Identify which OLS assumption is violated by (a) a widening megaphone in Residuals vs. Fitted and (b) steady upward drift in Residuals vs. Time Order.',
        ],
        transfer: 'Always inspect the scatter plot first, verify residual plots (normal, flat band, random order), check VIF/Adjusted R² in multiple regression, and never extrapolate blindly.',
        check: {
          prompt: 'Which diagnostic metric detects severe predictor-to-predictor multicollinearity in a multiple regression model?',
          choices: [
            'VIF score',
            'Pearson correlation sign',
            'Simple intercept constant',
            'Anderson-Darling p-value',
          ],
          answerIndex: 0,
          rationale: 'The Variance Inflation Factor (VIF) quantifies how strongly each predictor correlates with other predictors; VIF values above 5–10 signal severe multicollinearity destabilizing slopes.',
        },
      },
      {
        heading: 'Hypothesis Testing Foundations: Null/Alternative, Alpha/Beta/Power, p-Value, CIs & Sample Size',
        keyTerms: ['Type I alpha vs Type II beta', 'Statistical Power 1 minus beta', 'conditional p-value interpretation', 'confidence interval test duality', 'sample size rounding up ceiling'],
        content: 'Hypothesis testing frames an operational decision around population parameters (μ, σ, p—never sample x-bar): H0 carries the equality (=, status quo / no shift), while Ha states the directional (one-tailed) or non-directional (≠, two-tailed) research claim. Two decision errors exist: Type I Error (α, false alarm / producer\'s risk) rejects a true H0, whereas Type II Error (β, missed shift / consumer\'s risk) fails to reject a false H0; Statistical Power = 1 − β (target >= 0.80) is the probability of detecting a genuine practical shift δ, raised most cleanly by increasing sample size n (tightening α at fixed n raises β and lowers Power!). A p-value is P(data as or more extreme | H0 is true)—NEVER "the probability H0 is true"; if p < α reject H0, otherwise "fail to reject H0" (absence of proof is not proof of equality). Furthermore, huge samples can make trivial shifts statistically significant (p < 0.001) despite zero practical ROI. Confidence intervals act as exact duals to two-tailed tests (if a 95% CI for μ1 − μ2 excludes 0, H0 is rejected at α = 0.05; higher confidence widens the interval). Sample size formulas—n = ceil((z·σ / E)²) for means and n = ceil((z / E)²·p(1 − p)) using conservative p = 0.50 for proportions—ALWAYS round UP to the next integer, and avoid running multiple unadjusted pairwise t-tests that inflate family-wise error (1 − 0.95^20 = 64.2%!).',
        examples: [
          'With β = 0.15, Statistical Power = 1 − 0.15 = 85%.',
          'For n = 16, x-bar = 52, μ0 = 50, s = 4: SE = 4 / sqrt(16) = 1.0, giving t = (52 − 50) / 1.0 = +2.00 with df = 15.',
          'Estimating a mean with σ = 10, E = ±2, z = 1.96 gives n = (1.96 × 10 / 2)² = 96.04 -> round UP to n = 97 observations.',
        ],
        nonExamples: [
          'Interpreting p = 0.018 as "there is a 1.8% probability that H0 is true" (classic Bayesian inversion fallacy).',
          'Rounding n = 96.04 DOWN to 96 (sample size calculations ALWAYS round UP using ceiling so precision stays <= E).',
        ],
        misconception: 'Test-takers frequently think increasing confidence from 90% to 99% narrows a confidence interval (it WIDENS it because critical z rises from 1.645 to 2.576) or forget that tightening α lowers Power at fixed n.',
        dataRows: [
          ['Error Matrix', 'Type I (α) = Reject true H0 (false alarm) · Type II (β) = Keep false H0 (miss) · Power = 1 − β', 'Confusing 1 − α (Confidence) with 1 − β (Statistical Power)'],
          ['p-Value & CIs', 'p < α -> Reject H0 · p >= α -> Fail to reject H0 · 95% CI excluding 0 == Reject at α=0.05', 'Equating statistical significance (p < 0.01) with practical financial value'],
          ['Sample Size Math', 'Mean: ceil((z·σ/E)²) · Prop: ceil((z/E)²·p(1−p)) with p=0.50 · t = (x-bar − μ0)/(s/√n), df=n−1', 'Rounding sample size down or omitting p(1 − p) = 0.25 in proportion sizing'],
        ],
        retrieval: [
          'Compute required integer sample size for (a) mean estimation with σ = 10, E = 2, z = 1.96 and (b) conservative proportion estimation with E = 0.05, z = 2.0.',
          'Explain why tightening α from 0.05 to 0.01 at fixed sample size reduces Statistical Power.',
        ],
        transfer: 'Verify four checks on every inference item: α vs. β direction, exact conditional p-value wording, statistical vs. practical impact, and ceiling rounding on n.',
        check: {
          prompt: 'Which statistical mistake occurs when an analyst rejects a null hypothesis that is actually true in reality?',
          choices: [
            'Type I error',
            'Type II consumer error',
            'Multicollinearity inflation',
            'Heteroscedastic residual bias',
          ],
          answerIndex: 0,
          rationale: 'A Type I error (probability α, false alarm / producer\'s risk) occurs when random sample variation leads the analyst to reject a true null hypothesis.',
        },
      },
      {
        heading: 'Parametric & Non-Parametric Tests: t-Tests, One-Way ANOVA, Chi-Square & Mann-Whitney/Kruskal-Wallis',
        keyTerms: ['Paired vs Welch 2-sample t-test', 'One-Way ANOVA F equals MSB over MSW', 'Tukey HSD post-hoc control', 'Chi-Square independence and expected cell', 'Mann-Whitney Kruskal-Wallis Wilcoxon'],
        content: 'Selecting the right hypothesis test depends on Y data type (continuous vs. attribute), number of groups, pairing structure, and normality/variance checks. For continuous normal data: 1-Sample t-test compares one mean against target μ0 (df = n − 1); Paired t-test analyzes matched before/after differences on the exact same units to block out unit-to-unit baseline variance; 2-Sample t-test compares two independent means (default to Welch\'s unpooled t-test when variances differ, checked via robust Levene\'s test rather than normality-sensitive Bartlett\'s); and One-Way ANOVA compares 3+ independent means in one F-test (F = MSB / MSW, df_between = k − 1, df_within = N − k) without inflating family-wise α, followed by Tukey\'s HSD to pinpoint differing pairs. When continuous data fail normality badly, swap to exact non-parametric rank counterparts: Wilcoxon Signed-Rank (paired), Mann-Whitney U (2 independent groups), and Kruskal-Wallis H (3+ independent groups)—keeping in mind parametric tests yield higher power whenever normality holds. For discrete attribute counts: 2-Proportion z-test compares two defect rates, while Chi-Square tests Goodness-of-Fit (1 factor vs. expected) or Independence (r × c contingency table, df = (r − 1)(c − 1), Expected E_ij = (Row × Col) / N, χ² = Σ(O − E)² / E, requiring expected counts >= 5).',
        examples: [
          'One-Way ANOVA with k = 4 groups, N = 28, SSB = 180, SSW = 240 gives dfB = 3, dfW = 24, MSB = 60, MSW = 10, F = 60 / 10 = 6.00.',
          'In a 3 × 4 shift-by-defect table (N = 400, Row = 80, Col = 100), df = (3 − 1)(4 − 1) = 6 and Expected cell count = (80 × 100) / 400 = 20.0.',
          'Comparing skewed claim times across 5 independent carriers uses Kruskal-Wallis H (not Mann-Whitney U, which handles only 2 groups).',
        ],
        nonExamples: [
          'Running six separate unadjusted 2-sample t-tests across four coating lines instead of One-Way ANOVA + Tukey HSD.',
          'Using an independent 2-sample t-test on before-and-after blood pressure readings taken from the exact same 18 patients (use Paired t-test!).',
        ],
        misconception: 'Candidates frequently mix up the three non-parametric rank tests—remember: Paired = Wilcoxon Signed-Rank, 2 Independent = Mann-Whitney U, 3+ Independent = Kruskal-Wallis H.',
        dataRows: [
          ['Continuous Parametric', '1-Sample t · Paired t (same units) · Welch 2-Sample t · One-Way ANOVA (3+, F=MSB/MSW) + Tukey HSD', 'Using pooled t when variances differ or running multiple t-tests instead of ANOVA'],
          ['Continuous Non-Param', 'Skewed/Non-Normal: Paired -> Wilcoxon Signed-Rank · 2 Indep -> Mann-Whitney U · 3+ -> Kruskal-Wallis', 'Picking Mann-Whitney U when comparing four or five skewed groups'],
          ['Attribute & Variance', '2-Prop z · Chi-Square (df=(r−1)(c−1), E=R·C/N, E>=5) · Variance Equality -> Levene (robust)', 'Using Bartlett\'s test on skewed data or Chi-Square when expected cells are < 5'],
        ],
        retrieval: [
          'Compute df_between, df_within, MSB, MSW, and F for k = 4 groups, N = 28, SSB = 180, and SSW = 240.',
          'Map each parametric test to its exact non-parametric counterpart: Paired t, 2-Sample t, and One-Way ANOVA.',
        ],
        transfer: 'Walk the test selector tree in 4 seconds: Continuous or Attribute? -> Normal or Non-Normal? -> 1, 2-Paired, 2-Indep, or 3+ groups? -> Exact test pops out cleanly.',
        check: {
          prompt: 'Which non-parametric rank test replaces One-Way ANOVA when comparing heavily skewed lead times across five independent carriers?',
          choices: [
            'Kruskal-Wallis H',
            'Mann-Whitney two-group test',
            'Wilcoxon paired difference test',
            'Chi-Square contingency test',
          ],
          answerIndex: 0,
          rationale: 'The Kruskal-Wallis H test is the rank-based non-parametric counterpart to One-Way ANOVA for comparing three or more independent non-normal groups.',
        },
      },
    ],
  },
  {
    unit: 4,
    title: 'Chapter 4: Improve Phase, DOE, Lean Execution & Control / SPC',
    summary: 'Master 2^k full and fractional DOE (randomization, blocking, replication, main effects, interactions, resolution, center points, RSM); select and pilot solutions with Pugh matrices, PDCA, and Force Field Analysis; deploy Poka-Yoke, SMED, Pull/Kanban, TPM/OEE, and Kaizen; govern stability via variables/attributes SPC charts and Nelson rules; and sustain gains with Control Plans, SOPs, Visual Management, OCAP, and closure.',
    sections: [
      {
        heading: 'Design of Experiments (DOE): Factors, Blocking, Randomization, 2^k Full & Fractional Factorials',
        keyTerms: ['factorial DOE vs OFAT', 'Randomization Replication Blocking', '2^k full and fractional Resolution III IV V', 'main effect and interaction plots', 'center points curvature RSM confirmation'],
        content: 'Design of Experiments (DOE) actively manipulates multiple input factors (Xs) simultaneously across coded levels (−1, +1) to prove causality and uncover two-factor interactions that One-Factor-At-a-Time (OFAT) trials completely miss. Experimental rigor rests on three pillars: Randomization (neutralizes unknown temporal drift), Replication (estimates pure error and improves precision), and Blocking (isolates known nuisance factors like days or material lots by confounding them with negligible high-order interactions like ABC). A full 2^k design requires 2^k unique corners (plus replicates and 3–5 center points to check quadratic curvature cheaply) and contains k(k − 1)/2 two-factor interactions; orthogonal coded matrices keep all contrasts uncorrelated (VIF = 1). Main Effect equals Avg(+) − Avg(−), while crossing/non-parallel lines on an interaction plot prove active synergy or antagonism; unreplicated designs screen active effects on Half-Normal plots. When k is large, Fractional Factorials (2^(k−p)) cut runs at the cost of aliasing governed by Resolution: Resolution III aliases main effects with 2FIs, Resolution IV keeps main effects clear of 2FIs (2FIs alias with 2FIs), and Resolution V keeps both main effects and 2FIs completely clear (e.g., 2^(5−1) = 16 runs). Significant center-point curvature triggers sequential Response Surface (Central Composite) augmentation, Taguchi Robust Design crosses control inner arrays with noise outer arrays, and Confirmation Runs ALWAYS verify predicted optima on the live line.',
        examples: [
          'A full 2^4 DOE with 2 replicates plus 4 center points requires (16 × 2) + 4 = 36 total runs and estimates 4 × 3 / 2 = 6 two-factor interactions.',
          'A half-fraction 2^(5−1) executes 16 unique runs and achieves Resolution V (E = ABCD), separating every main effect and 2FI cleanly.',
          'In a 2^2 DOE with averages (A−,B−)=68, (A+,B−)=78, (A−,B+)=74, (A+,B+)=90: Main Effect A = ((78+90)/2) − ((68+74)/2) = 84 − 71 = +13.0.',
        ],
        nonExamples: [
          'Confounding a primary main effect (like Oven Temperature A) with Day Blocks instead of confounding the negligible three-factor interaction ABC.',
          'Releasing optimal DOE settings straight to full production without executing live Confirmation Runs first.',
        ],
        misconception: 'Examinees frequently confuse DOE Main Effect (full change from −1 to +1 = Avg(+) − Avg(−)) with the coded regression slope coefficient (half-effect = Main Effect / 2).',
        dataRows: [
          ['DOE Pillars & Math', 'Randomize (unknown drift) · Replicate (pure error) · Block (known nuisance) · Runs = R·2^(k−p) + CP', 'Confusing Randomization (unknown noise) with Blocking (known nuisance factor)'],
          ['Resolution & Plots', 'Res III (ME=2FI) · Res IV (ME clear, 2FI=2FI) · Res V (ME & 2FI clear) · Crossing lines = Interaction', 'Assuming parallel lines show interaction or Resolution IV keeps 2FIs unaliased'],
          ['Sequential DOE', 'Center points test curvature -> CCD/RSM for quadratic peak · Taguchi inner/outer · Confirmation runs', 'Deleting center points when curvature is significant instead of running CCD/RSM'],
        ],
        retrieval: [
          'Calculate total runs and 2-factor interaction count for a 2^4 full factorial with 2 replicates and 4 center points.',
          'Distinguish Resolution III, IV, and V fractional factorial designs in terms of aliasing between main effects and two-factor interactions.',
        ],
        transfer: 'Memorize the DOE design ladder: 2^(k−p) screening (Res III/IV/V) -> full 2^k + center points -> CCD/RSM if curved -> mandatory Confirmation Runs.',
        check: {
          prompt: 'Which DOE resolution keeps all main effects AND all two-factor interactions clear of aliasing with one another?',
          choices: [
            'Resolution V',
            'Resolution III screening',
            'Resolution IV half-design',
            'One-Factor-At-a-Time trial',
          ],
          answerIndex: 0,
          rationale: 'In a Resolution V fractional factorial design (such as 2^(5−1) = 16 runs), main effects alias only with 4-factor interactions and 2-factor interactions alias only with 3-factor interactions.',
        },
      },
      {
        heading: 'Root Cause Elimination, Brainstorming, Pugh Matrix, Pilot Testing & Solution Implementation',
        keyTerms: ['SCAMPER and Reverse Brainstorming', 'Pugh Concept Selection Datum', 'PDCA pilot validation and rollback', 'Lewin Force Field restraining forces', 'PDPC rollout contingency chart'],
        content: 'Converting proven Analyze root causes into durable operational fixes demands structured ideation, objective selection, controlled piloting, and disciplined change management. Beyond standard brainstorming, teams break cognitive ruts with SCAMPER (Substitute, Combine, Adapt, Modify, Put to another use, Eliminate, Reverse) and Reverse/Negative Brainstorming (asking how to deliberately sabotage performance, then inverting each mechanism into preventive controls). Candidate solutions are screened objectively with a Pugh Concept Selection Matrix—anchoring one baseline "Datum" (S/0) and scoring alternatives as Better (+), Same (S), or Worse (−) across weighted CTQ criteria, then hybridizing strengths from top candidates—followed by Cost-Benefit Analysis (CBA) verifying lifecycle ROI. Before enterprise rollout, teams run a revised Pilot PFMEA, draft a Process Decision Program Chart (PDPC) for cutover contingencies, and execute a bounded PDCA (Plan-Do-Check-Act) Pilot Test with pre-defined quantitative success thresholds, guardrail metrics, and rollback triggers. Pilot data are validated statistically (e.g., 2-Proportion test or t-test vs. baseline) before scaling, while Kurt Lewin\'s Force Field Analysis emphasizes removing Restraining Forces (ergonomic barriers, training gaps, misaligned KPIs) rather than merely pushing harder from top-down authority.',
        examples: [
          'In a Pugh Matrix across Speed (wt 5: +1), Cost (wt 3: −1), and Ergonomics (wt 4: +1), Concept B scores +5 − 3 + 4 = +6 net weighted points above Datum.',
          'When a pilot cuts cycle time 32% yet pushes guardrail scrap from 1.5% to 4.8%, the Green Belt holds full rollout to fix the rework driver first.',
          'Following a pilot billing-error drop from 6.2% to 1.1% on 500 invoices, a 2-Proportion hypothesis test validates statistical significance before multi-site launch.',
        ],
        nonExamples: [
          'Rolling out an untested workflow simultaneously across all 12 regional distribution centers without a pilot or updated PFMEA.',
          'Ignoring Site 2\'s local operator coaching and Force Field barriers after Site 1 succeeded ("not invented here" reversion).',
        ],
        misconception: 'Teams frequently pick the single highest-scoring Pugh column mechanically without attempting to hybridize the best attributes of top candidates into an even stronger composite concept.',
        dataRows: [
          ['Ideation & Pugh', 'SCAMPER · Reverse Brainstorming · Pugh (+/S/− vs Datum) -> Hybridize top strengths + CBA', 'Ignoring criterion weights in Pugh scoring or skipping hybrid synthesis'],
          ['Pilot Discipline', 'Pre-set targets, guardrails, sample size & rollback · Update PFMEA · Verify with hypothesis test', 'Scaling immediately when primary speed improves while guardrail scrap spikes'],
          ['Change & Rollout', 'PDCA loop · PDPC contingency tree · Lewin Force Field: weaken restraining barriers + local coaching', 'Pushing harder with mandates while ignoring frontline restraining obstacles'],
        ],
        retrieval: [
          'Compute the weighted Pugh score for a candidate rated (+1 on wt 5), (−1 on wt 3), and (+1 on wt 4) relative to the Datum.',
          'Explain why weakening Restraining Forces outperforms pushing harder on Driving Forces in Lewin\'s Force Field Analysis.',
        ],
        transfer: 'Verify the Improve gate sequence: Ideate -> Pugh + CBA -> Pilot PFMEA + PDPC -> Controlled PDCA Pilot -> Statistical + Guardrail Proof -> Multi-site Force Field Rollout.',
        check: {
          prompt: 'Which selection matrix scores candidate improvement concepts as Better (+), Same (S), or Worse (−) relative to a baseline datum?',
          choices: [
            'Pugh matrix',
            'SIPOC boundary diagram',
            'Ishikawa cause matrix',
            'Anderson-Darling summary',
          ],
          answerIndex: 0,
          rationale: 'A Pugh Concept Selection Matrix anchors a baseline Datum and evaluates competing design or process concepts qualitatively (+, S, −) across weighted customer and operational criteria.',
        },
      },
      {
        heading: 'Lean Improvement Tools: Poka-Yoke, SMED Quick Changeover, Pull/Kanban, TPM/OEE & Kaizen',
        keyTerms: ['Poka-Yoke mistake-proofing levels', 'SMED internal vs external setup', 'Pull Kanban Heijunka Jidoka', 'TPM Autonomous Maintenance and OEE', 'Kaizen Event and TOC Five Steps'],
        content: 'Lean execution tools eliminate defects, changeover downtime, and inventory queues directly at the workstation. Poka-Yoke (Shingo) engineers physical guides, asymmetric pins, or electrical interlocks making errors physically impossible (prevention) or halting cycles instantly (detection/shutdown). SMED (Single-Minute Exchange of Die) shrinks changeover stops under 10 minutes by (1) separating Internal tasks (machine stopped) from External tasks (machine running), (2) converting Internal steps like die pre-heating and cart staging into External offline steps, and (3) streamlining remaining Internal steps with quick-release clamps. Pull/Kanban replenishment authorizes upstream output strictly upon downstream consumption (Kanban bin count N = ceil((Demand × Lead Time × (1 + Safety)) / Container Size)), smoothed by Heijunka mix/volume leveling, U-shaped single-piece flow cells, and Jidoka ("autonomation" automatic stop + Andon alert). Total Productive Maintenance (TPM) engages operators in daily Autonomous Maintenance (Jishu Hozen) to attack the Six Big Losses quantified by Overall Equipment Effectiveness: OEE = Availability × Performance × Quality (world-class ~85%). Focused 3–5 day Kaizen Events drive rapid frontline waste removal, while Goldratt\'s Theory of Constraints (Identify -> Exploit -> Subordinate -> Elevate -> Repeat) squeezes maximum output from existing bottlenecks before buying capital machinery.',
        examples: [
          'Externalizing 15 min pre-heating + 10 min staging and saving 12 min via cam clamps cuts a 50-min stamping changeover to 50 − 37 = 13 minutes.',
          'Availability 90% × Performance 80% × Quality 95% = 0.90 × 0.80 × 0.95 = 68.4% OEE (note: multiplying 400/450 × 360/400 × 342/360 simplifies directly to 342/450 = 76.0%!).',
          'Demand 200/hr, Lead Time 2 hr, 25% safety factor, 50/bin yields ceil((200 × 2 × 1.25) / 50) = 10 Kanban bins.',
        ],
        nonExamples: [
          'Averaging Availability, Performance, and Quality ((90 + 80 + 95) / 3 = 88.3%) instead of multiplying them for OEE.',
          'Buying a $2M second bottleneck machine immediately (Step 4 Elevate) before executing Step 2 Exploit (eliminating downtime and setup waste).',
        ],
        misconception: 'Candidates often define SMED "External" setup as "done outdoors or by outside contractors"—External strictly means tasks performed OFFLINE while the equipment is still running production.',
        dataRows: [
          ['Poka-Yoke & SMED', 'Poka-Yoke = Prevent/halt human error · SMED = Internal (stopped) -> External (running) -> Quick clamps', 'Thinking SMED External means outsourced contractors instead of machine running'],
          ['Pull, Flow & Jidoka', 'Kanban N = ceil(D·L·(1+SS)/C) · Heijunka = Mix leveling · Jidoka = Auto-stop + Andon · U-cell flow', 'Building large forecast batches (Push) and calling it a Pull supermarket'],
          ['TPM, OEE & TOC', 'OEE = A × P × Q (Six Big Losses; ~85% world-class) · Autonomous Maint · TOC: Exploit before Elevate', 'Averaging A, P, and Q percentages instead of multiplying them for OEE'],
        ],
        retrieval: [
          'Compute OEE from raw shift counts: 450 planned min, 400 run min, 360 total cases (1 case/min ideal), and 342 good cases.',
          'Distinguish SMED Internal vs. External setup tasks and calculate required Kanban bins for D = 200/hr, L = 2 hr, SS = 25%, C = 50.',
        ],
        transfer: 'Verify multiplicative OEE math (A × P × Q), SMED stopped-vs-running separation, Kanban ceiling rounding, and TOC Exploit-before-Elevate discipline.',
        check: {
          prompt: 'In SMED quick changeover, which category covers setup tasks performed offline while the equipment is still running production?',
          choices: [
            'External setup',
            'Internal stopped setup',
            'Unplanned breakdown repair',
            'Corrective rework batching',
          ],
          answerIndex: 0,
          rationale: 'In Single-Minute Exchange of Die (SMED), External setup tasks (such as pre-heating molds or staging tool carts) can be executed safely while the machine remains running production.',
        },
      },
      {
        heading: 'Statistical Process Control (SPC): Common vs. Special Cause, Variables & Attributes Charts + Nelson Rules',
        keyTerms: ['Common vs Special Cause tampering', 'X-bar R vs X-bar S vs I-MR', 'p np c u attribute chart selector', 'Western Electric and Nelson run rules', 'EWMA and CUSUM small-shift detection'],
        content: 'Statistical Process Control (SPC) distinguishes inherent systemic Common Cause variation from sporadic assignable Special Cause shifts—preventing Deming\'s "tampering" (over-adjusting common-cause scatter, which inflates variance!). Chart selection follows an exact decision tree: Continuous data -> n = 1 uses I-MR; n = 2–9 uses X-bar/R (UCL_Xbar = X-double-bar + A2·R-bar; UCL_R = D4·R-bar; LCL_R = D3·R-bar; ALWAYS check the R-chart FIRST because X-bar limits depend on stable R-bar!); n >= 10 uses X-bar/S; small 0.5σ–1.5σ drifts use time-weighted EWMA or CUSUM. Discrete Attribute data -> Defective items (Binomial pass/fail): constant n uses np-chart, varying n uses p-chart (p-bar ± 3·sqrt(p-bar(1 − p-bar)/n)); Defect counts (Poisson multiple flaws/unit): constant area/n uses c-chart (c-bar ± 3·sqrt(c-bar)), varying area/n uses u-chart (u-bar ± 3·sqrt(u-bar/n)), clamping any negative LCL at 0. NEVER plot customer USL/LSL onto an X-bar chart because X-bar plots subgroup AVERAGES (spread σ/sqrt(n)), whereas specs govern INDIVIDUAL parts! Beyond single points outside ±3σ (Rule 1), Western Electric / Nelson run rules detect non-random special causes inside limits: 9 consecutive points on one side of CL (Rule 2 mean shift), 6 points monotonically climbing/falling (Rule 3 tool wear/drift), 14 alternating up/down (Rule 4 two streams), and 15 consecutive points hugging within ±1σ (Rule 7 stratification or stale overly wide limits).',
        examples: [
          'For n = 5 (A2 = 0.577, D4 = 2.114), X-double-bar = 100, R-bar = 4: UCL_Xbar = 100 + 0.577(4) = 102.308 and UCL_R = 2.114(4) = 8.456.',
          'For a p-chart with p-bar = 0.10, n = 100: SE = sqrt(0.10 × 0.90 / 100) = 0.03 -> UCL = 0.190, LCL = 0.010.',
          'For a c-chart with c-bar = 16 flaws/roll: UCL = 16 + 3·sqrt(16) = 28.0 and LCL = 16 − 12 = 4.0.',
        ],
        nonExamples: [
          'Drawing USL and LSL directly onto an X-bar subgroup-average chart to judge whether individual parts pass customer tolerances.',
          'Interpreting X-bar chart points as stable when the accompanying R-chart has multiple points out of control above D4·R-bar.',
        ],
        misconception: 'Test-takers frequently confuse p/np charts (Binomial defective ITEMS, pass/fail) with c/u charts (Poisson DEFECTS per unit/area where one unit can hold multiple flaws) or read X-bar before checking R.',
        dataRows: [
          ['Variables Charts', 'n=1: I-MR · n=2–9: X-bar/R (check R FIRST!) · n>=10: X-bar/S · Small shifts: EWMA / CUSUM', 'Plotting customer USL/LSL directly onto an X-bar chart of averages'],
          ['Attributes Charts', 'Defective Items (Binom): p (vary n) / np (const n) · Defects (Poiss): u (vary n) / c (const n)', 'Using a c-chart or np-chart when daily sample size fluctuates wildly'],
          ['Nelson Run Rules', '1 pt >3σ · 9 pts same side (shift) · 6 pts trend (wear) · 14 alternating · 15 inside ±1σ (stratified)', 'Ignoring 9 points above centerline just because none crossed UCL'],
        ],
        retrieval: [
          'Select the exact SPC chart for (a) single weekly batch viscosity, (b) varying daily fraction defective, and (c) varying daily glass bubbles per pane.',
          'Calculate UCL and LCL for a c-chart with c-bar = 16 and explain what 15 consecutive points inside ±1σ diagnose.',
        ],
        transfer: 'Run the 3-step SPC drill: (1) Continuous vs. Binomial Item vs. Poisson Defect + Constant vs. Varying n -> Exact chart; (2) Check R/S first; (3) Check both ±3σ limits AND Nelson run rules.',
        check: {
          prompt: 'Which attribute control chart monitors the number of defects per unit when daily inspection sample sizes vary?',
          choices: [
            'u-chart',
            'c-chart for fixed lots',
            'np-chart for fixed counts',
            'X-bar and R chart',
          ],
          answerIndex: 0,
          rationale: 'A u-chart tracks Poisson defects per unit (u = c / n) across variable sample sizes or inspection areas, producing stepped control limits u-bar ± 3·sqrt(u-bar / n_i).',
        },
      },
      {
        heading: 'Control Plans, Standard Operating Procedures, Visual Management, OCAP & Project Closure',
        keyTerms: ['Process Control Plan living playbook', 'Out-of-Control Action Plan OCAP', 'Visual Management and Layered Process Audits', 'recalculating tightened SPC limits', 'Finance sign-off Yokoten closure'],
        content: 'The Control phase locks verified Improve gains permanently so performance never decays after the Green Belt exits. Its anchor artifact is the Process Control Plan—linking every vital-few upstream input (X, proactive prevention) and critical customer output (Y) to specifications, calibrated measurement methods (with scheduled NIST calibration/MSA re-checks), sampling frequency, responsible owner, and an explicit Out-of-Control Action Plan (OCAP) giving operators step-by-step containment, troubleshooting, and escalation rules whenever SPC alarms trigger. Control reliability follows a strict hierarchy from strongest to weakest: Poka-Yoke physical prevention > Automated interlocks/SPC > Visual Management (shadow boards, color gauge zones, Andon boards) & updated visual SOPs with cross-shift training > Manual inspection/verbal reminders. Once Improve cuts process variance (e.g., by 40%), teams MUST recalculate and lock tighter SPC trial limits using >= 20–25 stable post-improvement subgroups rather than leaving stale wide limits active. Permanent sustainment relies on formal Process Owner sign-off (only after ALL shifts—including Night Shift—demonstrate OCAP competency!), scheduled Layered Process Audits (LPAs), independent Finance Representative verification of hard-dollar savings, horizontal replication (Yokoten) to sister lines/sites, and a Lessons Learned archive with team recognition.',
        examples: [
          'Recalculating tighter SPC limits after cutting CNC variance 40% prevents Nelson Rule 7 hugging and keeps operators sensitive to early regressions.',
          'Before requesting Process Owner handoff signature, a Green Belt completes hands-on OCAP drills with Night Shift operators.',
          'Sharing a verified poka-yoke clamp and Control Plan from Line 1 across four sister facilities (Yokoten) multiplies enterprise ROI fivefold.',
        ],
        nonExamples: [
          'Closing a project and leaving old wide baseline control limits on the chart so no alarms ever sound.',
          'Accepting equipment vendor projections as official realized savings instead of independent Finance Controller ledger validation.',
        ],
        misconception: 'Many teams think Control ends when the Green Belt posts an SPC chart; without an actionable OCAP, updated all-shift SOPs, tightened control limits, and scheduled Process Owner LPAs, gains rapidly erode.',
        dataRows: [
          ['Control Plan & OCAP', 'Links vital Xs + CTQ Ys -> Spec, Gage/Calib, Sample Plan, Owner & OCAP containment/escalation', 'Posting an SPC chart on the wall with zero OCAP troubleshooting steps'],
          ['Control Hierarchy', 'Strongest: Poka-Yoke -> Automated SPC/Interlocks -> Visual Mgmt/SOPs -> Weakest: Manual Inspection', 'Relying on reminder emails or uncalibrated gages to hold gains long term'],
          ['Closure & Sustainment', 'Tighten SPC limits · Train ALL shifts · Process Owner sign-off · LPAs · Finance audit · Yokoten', 'Signing off closure while Night Shift remains untrained or Finance has not audited'],
        ],
        retrieval: [
          'List the six mandatory deliverables required to pass a DMAIC Control-phase Tollgate and Project Closure review.',
          'Explain why post-improvement SPC control limits must be recalculated after variance drops by 40%.',
        ],
        transfer: 'Verify sustainment on every Control question: monitor vital Xs + Ys, pair SPC with OCAP, train every shift, audit via LPAs, validate hard savings with Finance, and replicate via Yokoten.',
        check: {
          prompt: 'Which independent corporate partner verifies realized hard-dollar financial savings before DMAIC project closure?',
          choices: [
            'Finance Controller',
            'Equipment Sales Representative',
            'External Marketing Agency',
            'Shift Assembly Trainee',
          ],
          answerIndex: 0,
          rationale: 'An independent Finance representative (Controller or Financial Analyst) audits general-ledger actuals to validate hard-dollar savings and protect Six Sigma program credibility.',
        },
      },
    ],
  },
];

function buildAsqCssgbDiagrams() {
  return [
    {
      id: 'cssgb-diag-01-overview-define',
      title: 'Six Sigma DMAIC Overview, Charter Governance, VOC/QFD, COPQ & Lean Foundations',
      chapterId: 'cssgb-ch-01',
      unitId: 'cssgb-d1-overview-define',
      caption: 'Visual blueprint unifying DMAIC vs. DMADV, belt roles, SMART charters, Kano/CTQ/QFD translation, SIPOC/COPQ buckets, and TIMWOODS/5S/Takt/Little\'s Law.',
      altText: 'Diagram summarizing Six Sigma 3.4 DPMO at 1.5-sigma shift, DMAIC versus DMADV, Champion, Master Black Belt, Black Belt, Green Belt, and Process Owner roles, Tuckman stages, SMART charters and hard savings, Kano Must-Be, Performance, and Delighter curves, CTQ Trees, QFD House of Quality roof, SIPOC and four COPQ buckets, and TIMWOODS eight wastes, 5S, Takt Time, and Little\'s Law.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Six Sigma Define Phase, Charter, VOC, COPQ and Lean Foundations"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Define Phase: DMAIC Governance, VOC/QFD, COPQ &amp; Lean Flow</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eff6ff" stroke="#1d4ed8" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#1e3a8a">DMAIC Governance, Charter &amp; VOC</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#1d4ed8">Y = f(X) · 6σ = 3.4 DPMO (1.5σ Shift) · DMAIC vs DMADV</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Roles: Champion · MBB · BB · GB · YB · Process Owner</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Charter: Solution-Neutral Problem · SMART Goal · Out-of-Scope</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Kano: Must-Be · Performance · Delighter (Decays) · Reverse</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">CTQ Tree: Need -&gt; Driver -&gt; Spec · QFD Roof = Trade-Offs</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#1e3a8a">Payback = Cost / Savings · ROI = (Benefit - Cost) / Cost</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#ecfdf5" stroke="#047857" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#064e3b">SIPOC, COPQ &amp; Lean Flow Math</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#047857">SIPOC (5–7 Steps, COPIS) · RACI = 1 Accountable</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">COPQ: Prevention · Appraisal · Internal &amp; External Failure</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">TIMWOODS: Transp · Inv · Motion · Wait · Overprod · Over-proc</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">5S: Sort -&gt; Set in Order -&gt; Shine -&gt; Standardize -&gt; Sustain</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">Takt = Net Avail / Demand · Little: LT = WIP / Throughput</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#064e3b">PCE = VA Time / Lead Time · Min Stations = ceil(Sum CT/Takt)</text></svg>',
    },
    {
      id: 'cssgb-diag-02-measure-msa-capability',
      title: 'Measure Phase: Sampling, NOIR Stats, Distributions, MSA Gage R&R & Capability',
      chapterId: 'cssgb-ch-02',
      unitId: 'cssgb-d2-measure-msa-capability',
      caption: 'Visual statistical reference unifying NOIR scales, empirical/CLT rules, AIAG Gage R&R & Kappa benchmarks, and Cp/Cpk, Pp/Ppk, DPMO, and RTY equations.',
      altText: 'Diagram detailing Stratified versus Cluster sampling, NOIR measurement scales, Median and IQR for skewed data, Normal 68-95-99.7 rule, Binomial, Poisson, and Central Limit Theorem standard error, AIAG Gage R&R thresholds under 10 percent acceptable and over 30 percent unacceptable with ndc at least 5 and Kappa at least 0.75, plus Cp, Cpk, Pp, Ppk, DPMO, and Rolled Throughput Yield equations.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Measure Phase Sampling, Distributions, MSA Gage R and R and Process Capability"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Measure Phase: Data, Distributions, MSA &amp; Process Capability</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#fefce8" stroke="#a16207" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#713f12">NOIR Scales, Distributions &amp; MSA</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">NOIR: Nominal · Ordinal · Interval (°C) · Ratio (True 0)</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Normal: 68.3% / 95.4% / 99.7% · CLT: SE = σ / sqrt(n)</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#854d0e">Gage R&amp;R: σ_GRR = sqrt(σ_rep² + σ_reprod²) · 10:1 Rule</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">AIAG: &lt;10% OK · 10–30% Marginal · &gt;30% Fail · ndc &gt;= 5</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">EV = Repeatability (Equip) · AV = Reproducibility (Ops)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#713f12">Attribute Agreement: Kappa = (Po - Pe)/(1 - Pe) &gt;= 0.75</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">Capability (Cp/Cpk/Pp/Ppk) &amp; Yield</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Cp = (USL - LSL) / (6σ) · Cpk = min((USL-μ)/3σ, (μ-LSL)/3σ)</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cp/Cpk = Short-Term (σ_w) · Pp/Ppk = Long-Term (σ_all)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Cpk &lt;= Cp ALWAYS · High Cp / Low Cpk -&gt; Recenter Mean!</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">DPU = D/U · DPO = D/(U·O) · DPMO = DPO x 1,000,000</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">RTY = FTY1 x FTY2 x ... x FTYk ≈ e^(-DPU) (Hidden Factory)</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Requires Stability + Normality · Z_ST = 3 x Cpk</text></svg>',
    },
    {
      id: 'cssgb-diag-03-analyze-fmea-hypothesis',
      title: 'Analyze Phase: Multi-Vari, FMEA/RPN, Linear Regression & Hypothesis Test Selector',
      chapterId: 'cssgb-ch-03',
      unitId: 'cssgb-d3-analyze-hypothesis-fmea',
      caption: 'Visual decision blueprint covering Multi-Vari/Fishbone/5 Whys, FMEA RPN & Action Priority, OLS regression diagnostics, and parametric/non-parametric hypothesis test routing.',
      altText: 'Diagram detailing Multi-Vari Positional, Cyclical, and Temporal families, 6M Fishbone and 5 Whys, FMEA RPN equals Severity times Occurrence times Detection with Severity 9 to 10 safety priority, OLS R-squared equals r-squared and residual checks, Type I alpha, Type II beta, Power equals 1 minus beta, and parametric versus non-parametric hypothesis test selection for t-tests, ANOVA, Chi-Square, Mann-Whitney, and Kruskal-Wallis.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Analyze Phase Multi-Vari, FMEA, Regression and Hypothesis Testing"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Analyze Phase: Root Cause, FMEA, Regression &amp; Hypothesis Tests</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#eef2ff" stroke="#4338ca" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#312e81">Root Cause, FMEA &amp; Regression</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Multi-Vari: Positional · Cyclical · Temporal · 6M Fishbone</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#4338ca">FMEA: RPN = S x O x D (1–1,000) · Action Priority: S -&gt; O -&gt; D</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Only Redesign Cuts Severity · D=10 Means Zero Detection</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">OLS: R² = r² = SSR/SST · Residual = y - y_hat · VIF &lt; 5</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Check Scatter Plot for Curves · Funnel = Heteroscedasticity</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#312e81">Correlation != Causation · Never Extrapolate Far Outside X</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fff7ed" stroke="#c2410c" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#7c2d12">Hypothesis Testing Selector Tree</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">α = Type I (False Alarm) · β = Type II (Miss) · Power = 1 - β</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#c2410c">p &lt; α Reject H0 · Sample Size n = ceil((z·σ/E)²)</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Paired: Paired t / Wilcoxon · 2 Indep: Welch t / Mann-Whitney</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">3+ Indep: One-Way ANOVA (F=MSB/MSW + Tukey) / Kruskal-Wallis</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Variance Equality: Levene (Robust) · Proportions: 2P z-Test</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7c2d12">Chi-Square: df = (r-1)(c-1) · Expected E = (R x C) / N &gt;= 5</text></svg>',
    },
    {
      id: 'cssgb-diag-04-improve-doe-spc-control',
      title: 'Improve & Control: 2^k DOE, Lean Execution, SPC Chart Selector & Control Plan Governance',
      chapterId: 'cssgb-ch-04',
      unitId: 'cssgb-d4-improve-doe-control-spc',
      caption: 'Visual execution and sustainment blueprint unifying 2^k DOE, Poka-Yoke/SMED/Kanban/OEE, variables/attributes SPC charts & Nelson rules, and Control Plan/OCAP handoff.',
      altText: 'Diagram summarizing 2^k full and fractional DOE with randomization, blocking, replication, Resolution III, IV, and V, center points, Pugh matrix, Poka-Yoke, SMED internal versus external setup, Kanban sizing, OEE equals Availability times Performance times Quality, SPC chart selector for I-MR, X-bar/R, X-bar/S, p, np, c, and u charts, Nelson run rules, Control Plan, OCAP, Layered Process Audits, and Finance closure sign-off.',
      svgMarkup: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 260" role="img" aria-label="Improve DOE, Lean Tools, SPC Control Charts and Control Plans"><rect width="720" height="260" fill="#f8fafc" rx="12"/><text x="360" y="28" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="bold" fill="#0f172a">Improve &amp; Control: DOE, Lean Execution, SPC &amp; Sustainment</text><rect x="24" y="48" width="326" height="190" rx="10" fill="#f5f3ff" stroke="#6d28d9" stroke-width="2"/><text x="187" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#4c1d95">DOE &amp; Lean Improvement Execution</text><text x="187" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#5b21b6">DOE: Randomize · Replicate · Block · 2^(k-p) Res III/IV/V</text><text x="187" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Center Points Check Curvature -&gt; CCD/RSM + Confirm Runs</text><text x="187" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Pugh Matrix (+/S/- vs Datum) · Pilot PFMEA · PDCA Rollback</text><text x="187" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Poka-Yoke (Prevent) · SMED (Internal -&gt; External Setup)</text><text x="187" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">OEE = Availability x Performance x Quality (~85% Target)</text><text x="187" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#4c1d95">Kanban N = ceil(D·L·(1+SS)/C) · TOC: Exploit Before Elevate</text><rect x="370" y="48" width="326" height="190" rx="10" fill="#fef2f2" stroke="#dc2626" stroke-width="2"/><text x="533" y="72" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="bold" fill="#991b1b">SPC Control Charts &amp; Control Plans</text><text x="533" y="98" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Variables: n=1 I-MR · n=2–9 X-bar/R (Check R 1st!) · n&gt;=10 S</text><text x="533" y="124" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="bold" fill="#b91c1c">Attributes: Defective p/np · Defects u/c · Small Shift EWMA</text><text x="533" y="148" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Nelson: 1&gt;3σ · 9 Same Side · 6 Trend · 15 Inside ±1σ</text><text x="533" y="172" text-anchor="middle" font-family="sans-serif" font-size="11" fill="#1e293b">Never Put USL/LSL on X-bar · Avoid Common-Cause Tampering</text><text x="533" y="198" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Control Plan (Xs + Ys) · OCAP · Tighten Limits Post-Improve</text><text x="533" y="220" text-anchor="middle" font-family="sans-serif" font-size="10" fill="#7f1d1d">Owner Sign-Off (All Shifts) · LPAs · Finance Audit · Yokoten</text></svg>',
    },
  ];
}

module.exports = { ASQ_CSSGB_CHAPTER_SPECS, buildAsqCssgbDiagrams };

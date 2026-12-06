'use strict';

// Study Layers for ASQ Certified Six Sigma Green Belt (`asq-six-sigma-green-belt-foundation-pilot`):
// 4 quickReference, 30 glossary, 6 playbooks, 4 unique unscored applied DMAIC workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 4 memoryAids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 4 spacedReviewPlans,
// 4 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { ASQ_CSSGB_UNITS, ASQ_CSSGB_TOPICS } = require('./asq_six_sigma_green_belt_blueprint.cjs');

function buildAsqCssgbStudyLayers({ items, chapters }) {
  const byTopic = (tid) => items.filter((it) => it.topicId === tid).map((it) => it.id);

  const quickReference = [
    {
      id: 'cssgb-qr-01',
      unitId: ASQ_CSSGB_UNITS[0].id,
      title: 'D1 Quick Reference: DMAIC Governance, Charter Math, VOC/QFD, COPQ & Lean Flow',
      formulas: [
        'Six Sigma Target: 3.4 DPMO (with 1.5σ long-term shift; Z_LT = 4.5σ) · Transfer Function: Y = f(X)',
        'Project Finance: Simple Payback = Cost / Savings · ROI = ((Benefit − Cost) / Cost) × 100% · NPV = Σ CF_t / (1 + r)^t − Cost',
        'QFD Technical Importance = Σ (Customer Weight × Relationship Score 9/3/1) · Roof = Technical How-vs-How Trade-offs',
        'Lean Flow Math: Takt Time = Net Available Time / Customer Demand · Little\'s Law: WIP = Throughput × Lead Time',
        'Process Cycle Efficiency: PCE = (VA Time / Total Lead Time) × 100% · Min Stations = ceil(Total Work Content / Takt Time)',
      ],
      decisionRules: [
        'Choose DMAIC for chronic defects in existing processes; choose DMADV (DFSS) for brand-new products or broken architectures.',
        'Classify COPQ cleanly: Prevention (training/FMEA/poka-yoke), Appraisal (calibrating/testing), Internal Failure (pre-ship scrap/rework/retesting), External Failure (warranties/recalls).',
        'Separate Motion waste (people walking/searching) from Transportation waste (materials/pallets moving); Overproduction is the worst TIMWOODS waste.',
      ],
      cautions: [
        'A Define problem statement must NEVER blame operators or prescribe an unverified engineering fix, and RACI permits strictly ONE Accountable owner per deliverable.',
        'Always subtract planned breaks and meetings from shift length before calculating Takt Time, and remember Kano Delighters decay downward into Must-Be basics over time.',
      ],
    },
    {
      id: 'cssgb-qr-02',
      unitId: ASQ_CSSGB_UNITS[1].id,
      title: 'D2 Quick Reference: NOIR Stats, Distributions, AIAG Gage R&R, Capability & Yield',
      formulas: [
        'Descriptive & Outliers: Sample Variance s² = Σ(x − x-bar)² / (n − 1) · CV = s / x-bar · Tukey Fences = Q1 − 1.5·IQR, Q3 + 1.5·IQR',
        'Distributions & CLT: z = (x − μ) / σ · Binomial σ = sqrt(np(1 − p)) · Poisson σ = sqrt(λ), P(0) = e^(−λ) · CLT SE = σ / sqrt(n)',
        'MSA Formulas: σ_GRR = sqrt(σ_rep² + σ_reprod²) · %Tol = (6·σ_GRR / (USL − LSL)) × 100 · ndc = floor(1.41·σ_part / σ_GRR) · κ = (Po − Pe)/(1 − Pe)',
        'Capability: Cp = (USL − LSL)/(6σ_w) · Cpk = min((USL − μ)/(3σ_w), (μ − LSL)/(3σ_w)) · Z_ST = 3·Cpk (Pp/Ppk use σ_overall)',
        'Discrete Yield: DPU = D/U · DPO = D/(U·O) · DPMO = DPO × 10^6 · RTY = FTY_1 × FTY_2 × ... × FTY_k ≈ e^(−DPU)',
      ],
      decisionRules: [
        'AIAG MSA Thresholds: <10% Acceptable, 10–30% Marginal, >30% Unacceptable; ndc >= 5; 10:1 resolution rule; Attribute Kappa >= 0.75.',
        'High Repeatability (EV) points to gage/fixture hardware wear; high Reproducibility (AV) points to operator technique inconsistency and SOP training gaps.',
        'Verify stability + normality before reporting Cp/Cpk; high Cp with low Cpk -> recenter mean immediately; high Cpk with low Ppk -> fix between-shift drift.',
      ],
      cautions: [
        'Cpk can NEVER exceed Cp, degrees Celsius is an Interval scale (NOT Ratio!), and cutting standard error in half requires 4× (NOT 2×) sample size.',
        'Never average sequential workstation yields for RTY—always multiply first-time yields to expose the hidden rework factory.',
      ],
    },
    {
      id: 'cssgb-qr-03',
      unitId: ASQ_CSSGB_UNITS[2].id,
      title: 'D3 Quick Reference: Multi-Vari, FMEA/RPN, OLS Regression & Hypothesis Test Selector',
      formulas: [
        'FMEA: RPN = Severity × Occurrence × Detection (1–1,000; D=10 = zero detection) · AIAG-VDA Action Priority weights S -> O -> D',
        'OLS Regression: R² = r² = SSR/SST = 1 − SSE/SST · b1 = r·(sy/sx) · b0 = y-bar − b1·x-bar · Residual = y − y-hat',
        'Inference & Sample Size: Power = 1 − β · t = (x-bar − μ0)/(s/√n) · Mean n = ceil((z·σ/E)²) · Prop n = ceil((z/E)²·p(1 − p))',
        'One-Way ANOVA: df_between = k − 1 · df_within = N − k · MSB = SSB/dfB · MSW = SSW/dfW · F = MSB / MSW (follow with Tukey HSD)',
        'Chi-Square Contingency: df = (r − 1)(c − 1) · Expected E_ij = (Row_i × Col_j) / N (>= 5) · χ² = Σ (O − E)² / E',
      ],
      decisionRules: [
        'Test Selector (Continuous Normal): 1 group -> 1-Sample t; Matched pairs -> Paired t; 2 indep -> Welch 2-Sample t; 3+ indep -> One-Way ANOVA + Tukey HSD.',
        'Test Selector (Continuous Skewed/Non-Normal): Paired -> Wilcoxon Signed-Rank; 2 indep -> Mann-Whitney U; 3+ indep -> Kruskal-Wallis H; Variances -> Levene.',
        'Check scatter plots for curves (r ≈ 0 misses U-shapes!), residual vs. fitted for funnels (heteroscedasticity), residual vs. order for drift (autocorrelation), and VIF < 5.',
      ],
      cautions: [
        'Inspection lowers Detection ONLY—only fundamental design change lowers Severity; never treat a p-value as "the probability H0 is true."',
        'Always round sample size n UP using ceiling, and distinguish statistical significance (p < α) from practical business ROI.',
      ],
    },
    {
      id: 'cssgb-qr-04',
      unitId: ASQ_CSSGB_UNITS[3].id,
      title: 'D4 Quick Reference: 2^k DOE, Lean Execution, SPC Control Charts & Sustainment Control Plans',
      formulas: [
        'DOE Sizing: Runs = Replicates × 2^(k − p) + Center Points · 2FI Count = k(k − 1)/2 · Main Effect = Avg(+) − Avg(−)',
        'Lean Execution: OEE = Availability × Performance × Quality (~85% world-class) · Kanban Bins N = ceil((D × L × (1 + SS)) / C)',
        'Variables SPC (n=2–9 X-bar/R): UCL_Xbar = X-double-bar + A2·R-bar · UCL_R = D4·R-bar · LCL_R = D3·R-bar (n=1 -> I-MR; n>=10 -> X-bar/S)',
        'Attributes SPC (Defective Items): p-chart p-bar ± 3·√(p-bar(1 − p-bar)/n) (varying n) · np-chart (constant n)',
        'Attributes SPC (Defects/Unit): c-chart c-bar ± 3·√c-bar (constant area) · u-chart u-bar ± 3·√(u-bar/n) (varying area; LCL >= 0)',
      ],
      decisionRules: [
        'DOE Resolution: Res III (ME aliased with 2FI), Res IV (ME clear, 2FI aliased with 2FI), Res V (ME & 2FI completely clear); run CCD/RSM if center points show curvature.',
        'ALWAYS check the R-chart (or S/MR chart) BEFORE reading the X-bar/I chart; never draw customer USL/LSL onto an X-bar chart of subgroup averages.',
        'Nelson Run Rules: 1 pt >3σ · 9 consecutive same side (shift) · 6 consecutive trend (wear) · 14 alternating · 15 inside ±1σ (stratification/stale wide limits).',
      ],
      cautions: [
        'Over-adjusting common-cause scatter (tampering) inflates total variance; after Improve shrinks variance, recalculate and lock tighter SPC limits.',
        'Never close a DMAIC project until ALL shifts complete OCAP/SOP training, Process Owner signs off, Layered Process Audits launch, and Finance audits hard savings.',
      ],
    },
  ];

  const glossary = [
    { term: 'DMAIC vs. DMADV (DFSS)', definition: 'DMAIC (Define-Measure-Analyze-Improve-Control) optimizes existing processes with chronic defects, whereas DMADV (Define-Measure-Analyze-Design-Verify) builds brand-new products or replaces broken architectures.', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'Deployment Champion', definition: 'Senior executive sponsor who aligns Six Sigma projects with strategy, provides budget and resources, clears cross-departmental political roadblocks, and approves DMAIC tollgate reviews.', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'Tuckman Team Stages', definition: 'Five canonical group development phases—Forming (polite orientation), Storming (conflict/turf friction), Norming (shared norms/cohesion), Performing (high autonomous output), and Adjourning (closure).', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'Kano Model', definition: 'Customer satisfaction framework separating Must-Be basics (outrage if missing), One-Dimensional performance (linear gain), Delighters (innovations decaying into basics over time), Indifferent, and Reverse attributes.', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'Quality Function Deployment (QFD)', definition: 'Structured product-planning matrix (House of Quality) translating customer "Whats" via 9-3-1 relationships into engineering "Hows," with a triangular roof exposing technical trade-offs.', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'SIPOC / COPIS Diagram', definition: 'High-level 5-to-7-step Define boundary map documenting Suppliers, Inputs, Process, Outputs, and Customers—often built backward (COPIS) to anchor scope on customer outputs.', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'Cost of Poor Quality (COPQ)', definition: 'Quality accounting framework grouping Prevention, Appraisal, Internal Failure (pre-shipment scrap/rework/retesting), and External Failure (warranties/recalls/hidden iceberg losses).', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'TIMWOODS (Eight Wastes)', definition: 'Lean Muda mnemonic covering Transportation, Inventory, Motion, Waiting, Overproduction (worst waste), Over-processing, Defects, and Skills (unused employee talent).', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'Takt Time & Little\'s Law', definition: 'Takt Time equals Net Available Production Time divided by Customer Demand (the heartbeat pace), while Little\'s Law (Lead Time = WIP / Throughput) proves shrinking WIP directly compresses lead time.', unitId: ASQ_CSSGB_UNITS[0].id },
    { term: 'Operational Definition', definition: 'Unambiguous written rule specifying exact criteria, measurement device, boundaries, and timestamps so every operator across every shift classifies defects and metrics identically.', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'NOIR Measurement Scales', definition: 'Four data levels ascending in mathematical richness: Nominal (labels), Ordinal (ranked Likert scales), Interval (equal spacing with arbitrary zero like °C), and Ratio (equal spacing with absolute true zero).', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'Central Limit Theorem (CLT)', definition: 'Foundational theorem proving subgroup sample means approach a Normal distribution with mean μ and standard error σ / sqrt(n) as n grows, even when underlying individual measurements are skewed.', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'Repeatability (EV) vs. Reproducibility (AV)', definition: 'In Gage R&R, Repeatability is within-operator equipment variation on the same part, whereas Reproducibility is between-operator variation on identical parts; combined σ_GRR = sqrt(σ_rep² + σ_reprod²).', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'Number of Distinct Categories (ndc)', definition: 'AIAG MSA resolution metric calculated as floor(1.41 × σ_part / σ_GRR) indicating how many non-overlapping process buckets the gage can distinguish; adequate gages require ndc >= 5.', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'Cohen\'s Kappa (Attribute MSA)', definition: 'Chance-adjusted agreement statistic κ = (Po − Pe) / (1 − Pe) measuring inspector consistency on categorical pass/fail evaluations, targeting κ >= 0.75 for reliable attribute screening.', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'Cp/Cpk vs. Pp/Ppk', definition: 'Short-term capability (Cp, Cpk) uses within-subgroup σ_within while long-term performance (Pp, Ppk) uses overall sample σ_overall; Cpk <= Cp always, and gaps diagnose centering or shift-to-shift drift.', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'DPU, DPO & DPMO', definition: 'Discrete defect metrics: Defects Per Unit (D/U), Defects Per Opportunity (D / (U × O)), and Defects Per Million Opportunities (DPO × 10^6), standardized to Sigma Levels via 1.5σ shift tables.', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'Rolled Throughput Yield (RTY)', definition: 'Multiplicative product of sequential workstation First-Time Yields (FTY_1 × FTY_2 × ... × FTY_k ≈ e^(−DPU)) that exposes hidden internal scrap and rework masked by Final Yield.', unitId: ASQ_CSSGB_UNITS[1].id },
    { term: 'Multi-Vari Chart', definition: 'Passive graphical Analyze tool separating Positional (within-piece), Cyclical (piece-to-piece), and Temporal (shift/time-to-time) variation families prior to running costly active DOE.', unitId: ASQ_CSSGB_UNITS[2].id },
    { term: 'FMEA & Action Priority', definition: 'Proactive risk framework scoring Severity, Occurrence, and Detection (1–10; RPN = S × O × D); AIAG-VDA Action Priority weights S -> O -> D directly so safety hazards override raw RPN ties.', unitId: ASQ_CSSGB_UNITS[2].id },
    { term: 'Coefficient of Determination (R²)', definition: 'Proportion of total response variation explained linearly by regression (R² = r² = SSR / SST, bounded 0 to 1); in multiple regression, Adjusted R² penalizes adding useless predictors.', unitId: ASQ_CSSGB_UNITS[2].id },
    { term: 'Heteroscedasticity & VIF', definition: 'Heteroscedasticity (megaphone funnel in Residuals vs. Fitted) violates constant OLS variance, while Variance Inflation Factor (VIF > 5–10) flags severe predictor multicollinearity destabilizing slopes.', unitId: ASQ_CSSGB_UNITS[2].id },
    { term: 'Type I (α), Type II (β) & Power', definition: 'Type I error (α) rejects a true null (false alarm); Type II error (β) fails to reject a false null (missed shift); Statistical Power (1 − β >= 0.80) rises cleanly when sample size n increases.', unitId: ASQ_CSSGB_UNITS[2].id },
    { term: 'One-Way ANOVA & Tukey HSD', definition: 'Parametric F-test (F = MSB / MSW) evaluating equality of 3+ group means simultaneously without inflating family-wise α, followed by Tukey HSD post-hoc comparisons to pinpoint differing pairs.', unitId: ASQ_CSSGB_UNITS[2].id },
    { term: 'Fractional Factorial Resolution (III/IV/V)', definition: 'DOE aliasing tier: Resolution III confounds main effects with 2-factor interactions, Resolution IV keeps main effects clear of 2FIs, and Resolution V keeps both main effects and 2FIs unaliased.', unitId: ASQ_CSSGB_UNITS[3].id },
    { term: 'Pugh Concept Selection Matrix', definition: 'Weighted Improve-phase screening table scoring candidate solutions as Better (+), Same (S), or Worse (−) against a baseline Datum to rank alternatives and synthesize superior hybrid designs.', unitId: ASQ_CSSGB_UNITS[3].id },
    { term: 'Poka-Yoke & SMED', definition: 'Poka-Yoke mistake-proofs workstations to prevent or halt human errors mechanically, while SMED converts stopped Internal setup tasks into running External offline tasks to cut changeovers under 10 minutes.', unitId: ASQ_CSSGB_UNITS[3].id },
    { term: 'Overall Equipment Effectiveness (OEE)', definition: 'Multiplicative TPM equipment productivity metric (OEE = Availability × Performance × Quality, world-class ~85%) capturing all Six Big Losses across breakdowns, slow cycles, and defects.', unitId: ASQ_CSSGB_UNITS[3].id },
    { term: 'Common Cause vs. Special Cause (SPC)', definition: 'Common cause is inherent stable system noise (over-adjusting it is tampering that inflates variance), whereas Special cause is an identifiable sporadic shift flagged by ±3σ limits or Nelson run rules.', unitId: ASQ_CSSGB_UNITS[3].id },
    { term: 'Process Control Plan & OCAP', definition: 'Living Control-phase handoff document linking vital Xs and CTQ Ys to gages, sampling plans, owners, and an Out-of-Control Action Plan specifying immediate containment, troubleshooting, and escalation.', unitId: ASQ_CSSGB_UNITS[3].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'cssgb-pb-01',
      unitId: ASQ_CSSGB_UNITS[0].id,
      title: 'Fixing Charter Bias, COPQ Rework Misclassification & Takt/TIMWOODS Traps',
      misconception: 'Writing solution-prescribing problem statements, classifying rework re-inspection as Appraisal instead of Internal Failure, swapping Motion with Transportation waste, or forgetting to subtract breaks in Takt Time.',
      remediationSteps: [
        'Audit every draft problem statement for solution neutrality: quantify baseline, time window, and dollar impact with ZERO blame and ZERO preconceived technical fixes.',
        'Apply the two-gate COPQ filter: first-pass testing is Appraisal; ANY retesting, sorting, or rework triggered by defects before shipping is Internal Failure.',
        'Lock in Lean exactness: Motion = people moving; Transportation = parts/materials moving; Takt Time = (Gross Shift − Planned Breaks) / Customer Demand; Little\'s Law LT = WIP / Throughput.',
      ],
      practiceItemIds: [...byTopic('1.2').slice(0, 2), ...byTopic('1.4').slice(4, 6), ...byTopic('1.5').slice(4, 6), ...byTopic('1.5').slice(8, 10)],
    },
    {
      id: 'cssgb-pb-02',
      unitId: ASQ_CSSGB_UNITS[1].id,
      title: 'Eliminating NOIR Scale, Sampling Aliasing & MSA Gage R&R Diagnostic Errors',
      misconception: 'Calling degrees Celsius a Ratio scale, confusing Stratified with Cluster sampling, adding σ_rep + σ_reprod linearly, or replacing precise hardware when Reproducibility (AV) is the real culprit.',
      remediationSteps: [
        'Check true absolute zero for NOIR: Kelvin, weight, and cycle time are Ratio; Celsius/Fahrenheit are Interval; 1–5 Likert ratings are Ordinal.',
        'Compute Gage R&R via orthogonal variance addition σ_GRR = sqrt(σ_rep² + σ_reprod²), apply AIAG gates (<10% OK, 10–30% Marginal, >30% Fail, ndc >= 5), and verify 10:1 resolution.',
        'Route MSA fixes accurately: high EV (Repeatability) -> fix/calibrate gage hardware; high AV (Reproducibility) or Op×Part -> standardize clamping SOPs and operator training.',
      ],
      practiceItemIds: [...byTopic('2.1').slice(3, 5), ...byTopic('2.2').slice(1, 3), ...byTopic('2.4').slice(5, 8), ...byTopic('2.4').slice(12, 13)],
    },
    {
      id: 'cssgb-pb-03',
      unitId: ASQ_CSSGB_UNITS[1].id,
      title: 'Mastering Cp/Cpk vs. Pp/Ppk, Unilateral Specs, DPMO Opportunities & RTY',
      misconception: 'Reporting Cpk > Cp, averaging sequential step yields instead of multiplying them for RTY, using Cp on one-sided hold times, or omitting Opportunities per Unit (O) in DPMO.',
      remediationSteps: [
        'Always verify stability + normality first, compute Cp = (USL − LSL)/(6σ_w) and Cpk = min((USL − μ)/(3σ_w), (μ − LSL)/(3σ_w)), and remember Cpk <= Cp ALWAYS.',
        'Diagnose capability gaps immediately: High Cp + Low Cpk -> recenter the mean cheaply; High Cpk + Low Ppk -> eliminate between-shift/lot drift; unilateral spec -> Cpu or Cpl only.',
        'Compute DPMO = (Defects / (Units × Opportunities)) × 10^6 and multiply serial FTYs (RTY = FTY_1 × FTY_2 × ... × FTY_k) to reveal the hidden factory.',
      ],
      practiceItemIds: [...byTopic('2.5').slice(0, 4), ...byTopic('2.5').slice(5, 8), ...byTopic('2.5').slice(11, 13)],
    },
    {
      id: 'cssgb-pb-04',
      unitId: ASQ_CSSGB_UNITS[2].id,
      title: 'Zero-Error FMEA Severity Rules, OLS Residual Diagnostics & p-Value Interpretation',
      misconception: 'Lowering Severity after adding inspection, flipping residuals to (Predicted − Observed), trusting r ≈ 0 on curved scatter plots, or stating p = 0.018 means a 1.8% chance H0 is true.',
      remediationSteps: [
        'Enforce the FMEA triad: D=10 means zero detection, Severity 9–10 overrides raw RPN ties (Action Priority S -> O -> D), and ONLY redesign cuts Severity.',
        'Verify OLS math and diagnostics: R² = r² >= 0, Residual = y − y-hat, inspect scatter plots for U-curves, funnel plots for heteroscedasticity, time plots for autocorrelation, and VIF < 5.',
        'State p-value strictly conditionally: P(data as extreme | H0 true); always round sample size n UP with ceiling; never equate statistical significance with practical ROI.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(2, 5), ...byTopic('3.3').slice(1, 5), ...byTopic('3.4').slice(2, 5)],
    },
    {
      id: 'cssgb-pb-05',
      unitId: ASQ_CSSGB_UNITS[2].id,
      title: 'Routing Parametric vs. Non-Parametric Hypothesis Tests & ANOVA/Chi-Square Math',
      misconception: 'Running six unadjusted 2-sample t-tests instead of One-Way ANOVA, mixing up Wilcoxon/Mann-Whitney/Kruskal-Wallis, or forgetting (r − 1)(c − 1) degrees of freedom in Chi-Square.',
      remediationSteps: [
        'Use the exact parametric -> non-parametric mapping: Paired t -> Wilcoxon Signed-Rank; 2-Sample Welch t -> Mann-Whitney U; One-Way ANOVA (3+) -> Kruskal-Wallis H.',
        'Drill ANOVA cleanly: dfB = k − 1, dfW = N − k, MSB = SSB/dfB, MSW = SSW/dfW, F = MSB/MSW, followed by Tukey HSD to identify differing pairs.',
        'Drill Chi-Square cleanly: Expected E_ij = (Row × Col) / N (require E >= 5), df = (r − 1)(c − 1), χ² = Σ(O − E)² / E.',
      ],
      practiceItemIds: [...byTopic('3.5').slice(0, 7), ...byTopic('3.5').slice(8, 10)],
    },
    {
      id: 'cssgb-pb-06',
      unitId: ASQ_CSSGB_UNITS[3].id,
      title: 'Locking In DOE Resolution, Multiplicative OEE, SPC Chart Selection & Control Plan Handoff',
      misconception: 'Averaging A/P/Q for OEE, putting customer USL/LSL on X-bar charts, reading X-bar before R, swapping p/np with c/u charts, or keeping stale wide limits after improvement.',
      remediationSteps: [
        'Verify DOE sizing & resolution: Runs = R·2^(k−p) + CP; Res III (ME=2FI), Res IV (ME clear), Res V (ME & 2FI clear); center-point curvature -> CCD/RSM; always run Confirmation Runs.',
        'Apply the SPC Chart Selector verbatim: Continuous (n=1 I-MR, n=2–9 X-bar/R [check R FIRST!], n>=10 X-bar/S, small shifts EWMA/CUSUM); Defective Items (p vary n / np const n); Defects (u vary n / c const n).',
        'Close Control properly: recalculate tighter SPC limits post-Improve, pair vital Xs + Ys with OCAP containment, train ALL shifts, get Process Owner + Finance sign-offs, launch LPAs, and share via Yokoten.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(1, 6), ...byTopic('4.3').slice(5, 7), ...byTopic('4.4').slice(2, 8), ...byTopic('4.5').slice(8, 10)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'cssgb-ws-01-define-charter-copq-takt-vsm',
      title: 'Workshop 1: Define Phase — Charter Diagnosis, COPQ Audit, QFD Rating & Lean Takt/VSM Analysis',
      chapterId: 'cssgb-ch-01',
      unitId: ASQ_CSSGB_UNITS[0].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A medical pump plant proposes a Green Belt project with the draft problem statement: "Night-shift technicians are careless and need $90,000 laser welders bought immediately." Quarterly quality ledger costs show $40,000 Prevention, $60,000 Appraisal, $150,000 Internal Failure (rework & retesting), and $250,000 External Failure. The assembly cell operates a 480-minute shift with 40 minutes of scheduled breaks against customer demand of 220 pumps/shift; Value Stream Mapping shows 18 minutes Value-Added work across stations (Station 1 = 40 s, Station 2 = 75 s, Station 3 = 45 s), 360 minutes total lead time, and WIP = 240 pumps completing at 40 pumps/day. Produce a complete Define-phase engineering assessment.',
      stimulus: 'Draft problem blames staff & mandates $90k welder | COPQ: $40k Prev, $60k Appr, $150k Int, $250k Ext | Shift: 480 min − 40 min breaks, 220/shift demand | VSM: 18 min VA, 360 min LT, Stations 40s/75s/45s, WIP 240, TH 40/day.',
      taskParts: [
        'Critique the draft problem statement against Six Sigma charter standards, rewrite it in solution-neutral SMART-ready form, and calculate total COPQ plus combined Failure Cost percentage.',
        'Compute exact Takt Time (seconds/pump), Process Cycle Efficiency (%), Little\'s Law Lead Time (days), and identify which workstation is the governing bottleneck.',
        'Classify the three Lean improvement priorities (bottleneck offload, 5S Sort/Set in Order for walking motion, and stakeholder governance for High-Power/Low-Interest compliance directors).',
      ],
      planningFrame: [
        { step: '1. Charter & COPQ Audit', guidance: 'Draft violates solution neutrality by blaming staff ("careless") and mandating an unverified $90k capital fix! Rewrite quantifying specific defect baseline, timeframe, and $400k quarterly failure pain. Total COPQ = $40k + $60k + $150k + $250k = $500,000; Combined Failure = ($150k + $250k) / $500k = 80.0%.' },
        { step: '2. Takt, PCE & Little\'s Law', guidance: 'Net available time = (480 − 40) × 60 = 26,400 seconds -> Takt = 26,400 / 220 = 120 seconds/pump (2.0 min). PCE = (18 / 360) × 100 = 5.0%. Little\'s Law LT = 240 / 40 = 6.0 days. Note: all three stations (40s, 75s, 45s) sit below 120s Takt, with Station 2 (75s) as the pacing constraint (sum = 160s -> theoretical min stations = ceil(160/120) = 2 stations if balanced!).' },
        { step: '3. Lean & Governance Alignment', guidance: 'Focus improvement on pacing Station 2 (75s) and cutting WIP (240 pumps driving 6-day lead time) rather than speeding up Station 1; separate operator walking (Motion waste) from material hauling (Transportation); engage High-Power/Low-Interest regulatory directors under "Keep Satisfied" via concise milestone compliance updates.' },
      ],
      sampleOutline: [
        'Charter Correction & COPQ Quantification: The draft problem statement fails Define governance because it blames personnel ("careless") and prescribes an unverified $90,000 hardware purchase prior to Measure/Analyze. A solution-neutral rewrite states the quantified baseline defect gap, affected line, time window, and verified cost without naming causes or fixes. Quarterly Cost of Quality totals $40k + $60k + $150k + $250k = $500,000, with combined Internal ($150k, properly including rework retesting) and External ($250k) failures representing 80.0% ($400k) of total quality spending.',
        'Lean Flow & VSM Calculations: Subtracting 40 minutes of scheduled breaks yields 440 net minutes (26,400 seconds) per shift; dividing by 220 pumps gives a Takt Time of 120 seconds/pump. Process Cycle Efficiency equals (18 / 360) × 100 = 5.0% (95% non-value-added delay). Applying Little\'s Law yields Lead Time = 240 / 40 = 6.0 days. Station 2 (75 s) is the slowest pacing constraint (total work content 40 + 75 + 45 = 160 s, requiring a theoretical minimum of ceil(160 / 120) = 2 balanced stations).',
        'Lean Prioritization & Stakeholder Strategy: Reducing excess WIP (240 pumps) via pull control compresses the 6-day lead time far faster than speeding up non-bottleneck Station 1. Pair 5S Sort/Set in Order to cut operator Motion waste, assign exactly one Accountable owner per RACI row, and manage High-Power/Low-Interest regulatory directors under "Keep Satisfied" with crisp compliance milestone briefings.',
      ],
      commonPitfalls: [
        'Dividing gross 480-minute shift (28,800 s) by 220 pumps (getting 130.9 s) instead of subtracting the 40 minutes of planned breaks first.',
        'Classifying re-inspection/retesting of reworked pumps under Appraisal instead of Internal Failure.',
      ],
      successCriteria: [
        'Solution-neutral charter critique and exact $500,000 total COPQ / 80% failure share are verified.',
        'Takt Time (120 s/pump), PCE (5.0%), Little\'s Law Lead Time (6.0 days), and pacing-station analysis are mathematically exact.',
        'Motion vs. Transportation distinction, single RACI Accountable rule, and Keep-Satisfied stakeholder routing are explicit.',
      ],
    },
    {
      id: 'cssgb-ws-02-measure-msa-capability-dpmo-rty',
      title: 'Workshop 2: Measure Phase — ANOVA Gage R&R Audit, Capability (Cp/Cpk/Pp/Ppk), DPMO & RTY',
      chapterId: 'cssgb-ch-02',
      unitId: ASQ_CSSGB_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'Before launching Analyze on a precision hydraulic valve body (LSL = 94.0 mm, USL = 106.0 mm; tolerance = 12.0 mm), a Green Belt runs an ANOVA Gage R&R study yielding σ_rep = 0.06 mm, σ_reprod = 0.08 mm, and σ_part = 0.60 mm. Once the gage is verified and SPC confirms stability and Normality, baseline production shows mean μ = 103.0 mm, within-subgroup σ_within = 1.50 mm, and overall σ_overall = 2.00 mm. Meanwhile, a parallel 3-step electronics board line inspects 500 boards (8 opportunities/board), finding 12 defects with serial First-Time Yields of 95%, 90%, and 80%. Complete a full Measure-phase technical audit.',
      stimulus: 'Specs: 94–106 mm (Tol 12 mm) | MSA: σ_rep=0.06, σ_reprod=0.08, σ_part=0.60 | Baseline: μ=103, σ_w=1.50, σ_all=2.00 | Boards: 500 units, 8 opps, 12 defects, FTY 95%/90%/80%.',
      taskParts: [
        'Calculate σ_GRR, %Tolerance (6σ basis), and ndc = floor(1.41·σ_part / σ_GRR), rate the gage against AIAG thresholds, and verify the Rule of Ten minimum micrometer resolution.',
        'Compute short-term Cp, Cpk, and Z_ST, plus long-term Pp and Ppk; diagnose BOTH the centering gap (Cp vs. Cpk) and the temporal drift gap (Cpk vs. Ppk) with exact engineering priorities.',
        'Calculate DPU, DPO, DPMO, and Rolled Throughput Yield (RTY) for the board line, explaining why RTY exposes hidden rework concealed by Final Yield.',
      ],
      planningFrame: [
        { step: '1. MSA Gage R&R Math', guidance: 'σ_GRR = sqrt(0.06² + 0.08²) = sqrt(0.0036 + 0.0064) = 0.10 mm! %Tolerance = (6 × 0.10 / 12.0) × 100 = 5.0% (<10% Acceptable!). ndc = floor(1.41 × 0.60 / 0.10) = floor(8.46) = 8 (>=5 Adequate!). Rule of Ten: 12.0 mm / 10 = 1.2 mm (or finer; 0.10 mm digital caliper easily passes).' },
        { step: '2. Capability & Performance', guidance: 'Cp = (106 − 94)/(6 × 1.50) = 12 / 9 = 1.33; Cpk = min((106 − 103)/4.5, (103 − 94)/4.5) = 3 / 4.5 = 0.67 (Z_ST = 3 × 0.67 = 2.0σ)! Pp = 12 / (6 × 2.0) = 1.00; Ppk = min(3/6, 9/6) = 0.50! Priority 1: Recenter mean from 103 down to 100 mm (doubles Cpk from 0.67 to 1.33 at near-zero cost!). Priority 2: Eliminate shift-to-shift drift closing the 1.50 vs. 2.00 sigma gap.' },
        { step: '3. DPMO & RTY Math', guidance: 'DPU = 12 / 500 = 0.024; DPO = 12 / (500 × 8) = 0.003; DPMO = 0.003 × 10^6 = 3,000 DPMO! RTY = 0.95 × 0.90 × 0.80 = 0.684 (68.4%), proving 31.6% of boards fail at least one step right the first time even if reworked boards inflate Final Yield.' },
      ],
      sampleOutline: [
        'MSA Verification: Combining orthogonal variance components gives σ_GRR = sqrt(0.06² + 0.08²) = 0.10 mm (never 0.06 + 0.08 = 0.14 mm). %Tolerance equals (6 × 0.10 / 12.0) × 100 = 5.0%, passing AIAG\'s <10% Acceptable tier, and ndc = floor(1.41 × 0.60 / 0.10) = 8, exceeding the >=5 minimum. Under the 10:1 Rule of Ten, gage resolution must be <= 1.2 mm (0.1 mm or 0.01 mm recommended).',
        'Capability & Performance Diagnosis: Short-term Cp = 12 / (6 × 1.5) = 1.33 while Cpk = min((106 − 103)/4.5, (103 − 94)/4.5) = 0.67 (Z_ST = 2.0σ); long-term Pp = 12 / 12 = 1.00 and Ppk = 3 / 6 = 0.50. The wide gap between Cp (1.33) and Cpk (0.67) proves the immediate, near-zero-cost lever is recentering the mean from 103 mm to 100 mm (lifting Cpk straight to 1.33). Secondarily, the drop from σ_within (1.50) to σ_overall (2.00) signals between-subgroup shift/lot drift requiring Analyze stratification.',
        'Discrete Yield Audit: For the electronics line, DPU = 12 / 500 = 0.024, DPO = 12 / 4,000 = 0.003, and DPMO = 3,000. Multiplying serial first-pass yields gives RTY = 0.95 × 0.90 × 0.80 = 68.4% (contrasted with a misleading 88.3% average), exposing the hidden factory where 31.6% of units suffer scrap or rework.',
      ],
      commonPitfalls: [
        'Adding σ_rep + σ_reprod linearly (0.14 mm) instead of root-sum-of-squares (0.10 mm), inflating %Tolerance to 7.0%.',
        'Averaging 95%, 90%, and 80% (88.3%) instead of multiplying them for RTY (68.4%), or forgetting Opportunities = 8 in DPMO.',
      ],
      successCriteria: [
        'Exact σ_GRR (0.10 mm), %Tolerance (5.0% Acceptable), ndc (8 >= 5), and Rule of Ten compliance are verified.',
        'Exact Cp (1.33), Cpk (0.67), Pp (1.00), Ppk (0.50), recentering priority, and temporal drift diagnosis are complete.',
        'Exact DPU (0.024), DPO (0.003), DPMO (3,000), and RTY (68.4%) math and hidden-factory rationale are exact.',
      ],
    },
    {
      id: 'cssgb-ws-03-analyze-fmea-ols-anova-chisquare',
      title: 'Workshop 3: Analyze Phase — FMEA Action Priority, OLS Regression Diagnostics, ANOVA & Chi-Square',
      chapterId: 'cssgb-ch-03',
      unitId: ASQ_CSSGB_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During Analyze on a coating line, PFMEA lists Row 1 (Safety thermal fault: S=10, O=2, D=5) and Row 2 (Cosmetic gloss streak: S=5, O=5, D=4). Simple linear regression predicting coating thickness from line speed x gives y-hat = 50 − 1.5x with r = −0.90, SSR = 720, SST = 900, and a test reading of y = 38 microns at x = 10 m/min (while Residuals vs. Fitted displays a widening funnel). Separately, One-Way ANOVA across k = 4 spray nozzles (N = 28 panels) yields SSB = 180 and SSW = 240, and a 3 × 4 Shift-by-Defect Chi-Square table (N = 400) has Night Shift row sum = 80 and Scratch column sum = 100. Deliver a rigorous Analyze verdict.',
      stimulus: 'FMEA: Row 1 (10/2/5) vs Row 2 (5/5/4) | OLS: y-hat=50−1.5x, r=−0.90, SSR=720, SST=900, obs 38 @ x=10, funnel resid | ANOVA: k=4, N=28, SSB=180, SSW=240 | Chi²: 3×4, N=400, Row=80, Col=100.',
      taskParts: [
        'Compare Row 1 and Row 2 RPNs, explain why Row 1 strictly overrides Row 2 under AIAG-VDA Action Priority, and state which engineering actions reduce Severity vs. Occurrence vs. Detection.',
        'Compute R² from r = −0.90 (and from SSR/SST), SSE, predicted thickness and residual at x = 10 m/min, and diagnose the widening residual funnel.',
        'Compute exact ANOVA df_between, df_within, MSB, MSW, F-ratio (plus required post-hoc test) and Chi-Square df and Expected Night-Scratch cell frequency (plus required non-parametric ANOVA alternative if skewed).',
      ],
      planningFrame: [
        { step: '1. FMEA & Priority Hierarchy', guidance: 'Both rows have RPN = 100 (10×2×5 = 100; 5×5×4 = 100), YET Row 1 (S=10 safety hazard) strictly takes top priority under AIAG-VDA Action Priority (S -> O -> D)! Only design change lowers S; poka-yoke/process control lowers O; inspection lowers D only.' },
        { step: '2. OLS Regression & Residual', guidance: 'R² = (−0.90)² = 0.81 (and 720/900 = 0.80 in the second model summary; SSE = 900 − 720 = 180). At x = 10: y-hat = 50 − 1.5(10) = 35 microns; Residual = Observed − Predicted = 38 − 35 = +3 microns! Widening funnel in Residuals vs. Fitted violates constant variance (heteroscedasticity) -> apply Box-Cox/log transformation.' },
        { step: '3. ANOVA & Chi-Square Math', guidance: 'ANOVA: dfB = 4 − 1 = 3, dfW = 28 − 4 = 24, MSB = 180/3 = 60, MSW = 240/24 = 10, F = 60/10 = 6.00 -> follow with Tukey HSD to identify differing nozzles (if skewed/non-normal, use Kruskal-Wallis H!). Chi-Square 3×4: df = (3−1)(4−1) = 6; Expected Night-Scratch E = (80 × 100)/400 = 20.0 (>=5 passes!).' },
      ],
      sampleOutline: [
        'FMEA Prioritization: Although Row 1 (10 × 2 × 5 = 100) and Row 2 (5 × 5 × 4 = 100) share identical RPNs, Row 1 demands immediate priority because AIAG-VDA Action Priority weights Severity 9–10 safety hazards ahead of Occurrence and Detection. Only redesigning the thermal fault lowers Severity; mistake-proofing lowers Occurrence; adding automated inspection lowers Detection only.',
        'OLS Regression & Residual Diagnostics: Squaring r = −0.90 yields R² = 0.81 (non-negative; 81% linear variance explained), and from the ANOVA partition SSR = 720, SST = 900 gives SSE = 180 and R² = 0.80. At x = 10 m/min, y-hat = 50 − 1.5(10) = 35 microns, giving residual y − y-hat = 38 − 35 = +3 microns. The widening megaphone funnel in Residuals vs. Fitted exposes heteroscedasticity (non-constant error variance), requiring a Box-Cox or log response transformation.',
        'ANOVA & Chi-Square Verification: One-Way ANOVA yields df_between = 3, df_within = 24, MSB = 60, MSW = 10, and F = 6.00; follow a significant F with Tukey\'s HSD to pinpoint differing nozzle pairs without inflating family-wise α (or use Kruskal-Wallis H if residuals fail normality). In the 3 × 4 Shift-by-Defect table, Chi-Square df = (3 − 1)(4 − 1) = 6 and expected Night-Scratch count equals (80 × 100) / 400 = 20.0 (comfortably >= 5).',
      ],
      commonPitfalls: [
        'Reporting R² = −0.81 or flipping residual to −3 (Predicted − Observed), or claiming inspection lowers Severity.',
        'Dividing SSB directly by SSW (180/240 = 0.75) instead of converting to Mean Squares (MSB / MSW = 60 / 10 = 6.00).',
      ],
      successCriteria: [
        'Equal RPN=100 tie broken by S=10 Action Priority and S/O/D mitigation hierarchy are exact.',
        'R² (0.81 / 0.80), SSE (180), y-hat (35), residual (+3), and heteroscedasticity diagnosis are verified.',
        'ANOVA (dfB=3, dfW=24, F=6.00 + Tukey HSD / Kruskal-Wallis) and Chi-Square (df=6, E=20.0) are exact.',
      ],
    },
    {
      id: 'cssgb-ws-04-improve-doe-oee-spc-controlplan',
      title: 'Workshop 4: Improve & Control — 2^k DOE Sizing, OEE/SMED Math, X-bar/R & c-Chart SPC + OCAP Closure',
      chapterId: 'cssgb-ch-04',
      unitId: ASQ_CSSGB_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'During Improve, a team plans a 2^4 full factorial DOE with 2 replicates plus 4 center points (while also considering a 5-factor 2^(5−1) screening option). On the stamping press, a 450-minute planned shift runs 400 minutes producing 360 cases (ideal 1 case/min) with 342 good cases, while SMED shifts 25 min of setup offline and cam clamps save 12 min from a 50-min stop. Entering Control, continuous subgroups of n = 5 (A2 = 0.577, D3 = 0, D4 = 2.114) show X-double-bar = 100.0 mm and R-bar = 4.0 mm, a visual roll c-chart averages c-bar = 16 flaws, and 9 consecutive points fall above centerline on the X-bar chart. Produce a complete Improve-and-Control engineering handover.',
      stimulus: 'DOE: 2^4 × 2 reps + 4 CP & 2^(5−1) | Press: 450 plan, 400 run, 360 total, 342 good; SMED 50−(25+12) | SPC: n=5 Xbar-bar=100, R-bar=4 (A2=0.577, D4=2.114); c-bar=16; 9 pts above CL.',
      taskParts: [
        'Calculate total runs and 2FI count for the 2^4 replicated + center-point DOE, state the run count and Resolution of 2^(5−1), explain what significant center-point curvature triggers next, and specify mandatory live verification before rollout.',
        'Calculate exact OEE (%) from raw shift figures and remaining stamping changeover downtime (minutes) after SMED externalization and quick clamps.',
        'Calculate X-bar UCL/LCL, R-chart UCL/LCL, and c-chart UCL/LCL, diagnose the 9-point run above centerline (plus state which chart is checked first), and list the mandatory Control Plan/OCAP closure gates.',
      ],
      planningFrame: [
        { step: '1. DOE Design & Verification', guidance: '2^4 full × 2 reps + 4 CP = (16 × 2) + 4 = 36 runs with C(4,2) = 6 two-factor interactions! Half-fraction 2^(5−1) = 16 runs at Resolution V (ME & 2FIs completely clear!). Significant center-point curvature triggers sequential CCD/Response Surface augmentation; always finish with live Confirmation Runs.' },
        { step: '2. OEE & SMED Math', guidance: 'A = 400/450 = 88.89%; P = 360/400 = 90.0%; Q = 342/360 = 95.0% -> OEE = 0.8889 × 0.90 × 0.95 = 342/450 = 76.0%! SMED downtime = 50 − (25 + 12) = 13 minutes (74% changeover reduction!).' },
        { step: '3. SPC Limits, Rules & Closure', guidance: 'Check R-chart FIRST! UCL_R = 2.114 × 4 = 8.456 mm, LCL_R = 0. UCL_Xbar = 100 + 0.577(4) = 102.308 mm, LCL_Xbar = 97.692 mm (NEVER plot USL/LSL on X-bar!). c-chart: 16 ± 3·sqrt(16) = 16 ± 12 -> UCL = 28.0, LCL = 4.0. 9 consecutive points above CL = Nelson Rule 2 special-cause mean shift! Closure requires tightened post-Improve limits, Control Plan (Xs + Ys) + OCAP, all-shift SOP training, Process Owner sign-off, LPAs, Finance audit, and Yokoten.' },
      ],
      sampleOutline: [
        'DOE Sizing & Sequential Optimization: The full 2^4 design with 2 replicates and 4 center points requires (16 × 2) + 4 = 36 total runs and estimates 4 × 3 / 2 = 6 two-factor interactions. The 5-factor half-fraction 2^(5−1) runs 16 trials at Resolution V, keeping all main effects and 2FIs unaliased. If center points show significant curvature, augment with axial star points into a Central Composite Response Surface Design, and always execute live Confirmation Runs before scaling.',
        'Lean OEE & SMED Quantification: Availability (400/450 = 88.89%) × Performance (360/400 = 90.0%) × Quality (342/360 = 95.0%) yields exact OEE = 342 / 450 = 76.0%. Externalizing 25 minutes offline while running plus saving 12 minutes via cam clamps shrinks press changeover downtime from 50 minutes to 13 minutes.',
        'SPC Verification & Control Closure: Always check the R-chart FIRST: UCL_R = 2.114 × 4 = 8.456 mm and LCL_R = 0. Once R is stable, X-bar limits equal 100.0 ± (0.577 × 4) = [97.692, 102.308] mm (never draw individual USL/LSL on X-bar). For the c-chart, 16 ± 3·sqrt(16) yields UCL = 28.0 and LCL = 4.0 flaws. Nine consecutive points above centerline breach Nelson Rule 2 (sustained mean shift), triggering immediate OCAP investigation. Complete closure by locking tightened post-Improve limits, monitoring vital Xs + Ys in the Control Plan, training every shift on SOPs/OCAP, obtaining Process Owner and Finance Controller sign-offs, launching LPAs, and replicating via Yokoten.',
      ],
      commonPitfalls: [
        'Reading X-bar before verifying R-chart stability, plotting USL/LSL onto X-bar, or ignoring 9 consecutive points above CL because none exceeded ±3σ.',
        'Averaging A, P, and Q for OEE or reporting 37 minutes (time saved) instead of 13 minutes (remaining SMED downtime).',
      ],
      successCriteria: [
        'Exact 36 DOE runs, 6 2FIs, 16-run Resolution V 2^(5−1), CCD curvature trigger, and Confirmation Runs are verified.',
        'Exact 76.0% OEE and 13-minute remaining SMED downtime are verified.',
        'Exact X-bar (97.692–102.308), R (0–8.456), and c-chart (4.0–28.0) limits, R-first rule, Nelson Rule 2, and full Control/Finance/Yokoten handoff are complete.',
      ],
    },
  ];

  const flashcards = [
    { id: 'cssgb-fc-01', unitId: ASQ_CSSGB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Contrast DMAIC vs. DMADV, state the Six Sigma 1.5σ DPMO benchmark, and list belt roles plus Tuckman stages.', back: 'DMAIC optimizes existing workflows; DMADV (DFSS) designs new products/architectures. Six Sigma = 3.4 DPMO (with 1.5σ shift; Y = f(X)). Roles: Champion (sponsor/barriers), MBB (coach), BB (full-time), GB (part-time), Process Owner (sustains). Tuckman: Forming-Storming-Norming-Performing-Adjourning.' },
    { id: 'cssgb-fc-02', unitId: ASQ_CSSGB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State charter problem-statement rules, Hard vs. Soft savings, Simple Payback, ROI, and Tollgate governance.', back: 'Problem statements must be specific, measurable, and solution-neutral (no blame or prescribed fix) paired with SMART goals, Out-of-Scope fences, and guardrail metrics. Hard savings hit P&L directly; Payback = Cost/Savings; ROI = (Benefit−Cost)/Cost × 100%; Tollgates verify phase deliverables.' },
    { id: 'cssgb-fc-03', unitId: ASQ_CSSGB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Distinguish Kano categories, CTQ Tree flow, and the key structural sections of a QFD House of Quality.', back: 'Kano: Must-Be (outrage if absent), Performance (linear), Delighter (decays downward into Must-Be over time), Indifferent, Reverse. CTQ Tree: Need -> Drivers -> Quantified Specs. QFD House: Left Whats, Top Hows, Center 9-3-1 matrix (empty column = waste), Roof = technical How-vs-How trade-offs.' },
    { id: 'cssgb-fc-04', unitId: ASQ_CSSGB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain SIPOC/COPIS, all four COPQ buckets, the Power-Interest grid, and the RACI Accountable rule.', back: 'SIPOC maps 5–7 macro steps (fill COPIS backward from Customers). COPQ: Prevention (proactive), Appraisal (testing), Internal Failure (pre-ship scrap/rework/retesting), External Failure (warranties/recalls/iceberg). High P/High I = Manage Closely; High P/Low I = Keep Satisfied; RACI = exactly 1 Accountable.' },
    { id: 'cssgb-fc-05', unitId: ASQ_CSSGB_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite VA criteria, TIMWOODS wastes, 5S sequence, Takt Time, Little\'s Law, and Process Cycle Efficiency.', back: 'VA = Customer pays + Transforms + Right first time. TIMWOODS: Transp (parts), Inv, Motion (people), Wait, Overprod (worst), Over-proc, Defects, Skills. 5S: Sort-Set in Order-Shine-Standardize-Sustain. Takt = Net Avail/Demand; Little: LT = WIP/TH; PCE = VA/LT.' },
    { id: 'cssgb-fc-06', unitId: ASQ_CSSGB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Differentiate swimlanes, operational definitions, Stratified vs. Cluster sampling, and systematic aliasing.', back: 'Swimlanes expose departmental handoffs; gemba mapping captures "as-is" reality. Operational definitions unify shift counting. Stratified samples EVERY group proportionally; Cluster picks SOME groups and audits inside; systematic k-th sampling suffers cyclic aliasing if k matches machine heads.' },
    { id: 'cssgb-fc-07', unitId: ASQ_CSSGB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Order NOIR scales, state resistant skewed stats, Tukey fences, sample variance denominator, and histogram clues.', back: 'NOIR: Nominal (labels), Ordinal (Likert), Interval (°C, arbitrary 0), Ratio (true 0). Sample s² divides by (n − 1). Skewed data use Median & IQR; Tukey fences = Q1−1.5·IQR & Q3+1.5·IQR. Bimodal histogram = 2 mixed streams; cliff wall = 100% pre-sorting; weight Pareto by cost.' },
    { id: 'cssgb-fc-08', unitId: ASQ_CSSGB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize Normal 68-95-99.7 rule, Binomial, Poisson, Hypergeometric, Exponential, and CLT standard error.', back: 'Normal: ±1σ=68.3%, ±2σ=95.4% (2.28% 1-tail), ±3σ=99.7%; z=(x−μ)/σ. Binomial: fixed n, σ=√(npq); Hypergeom: small lot w/o repl; Poisson: defects/area, σ=√λ, P(0)=e^(−λ); Exponential: wait time 1/λ. CLT: SE = σ/√n (4× n to halve SE); AD p < 0.05 rejects Normality.' },
    { id: 'cssgb-fc-09', unitId: ASQ_CSSGB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define MSA accuracy/precision, σ_GRR, AIAG thresholds, ndc, 10:1 rule, Nested R&R, and Attribute Kappa.', back: 'Accuracy = Bias, Linearity, Stability; Precision = Repeatability (EV, same op) & Reproducibility (AV, diff ops); σ_GRR = √(σ_rep²+σ_reprod²). AIAG: <10% OK, 10–30% Marginal, >30% Fail; ndc = floor(1.41·σ_p/σ_GRR) >= 5; 10:1 resolution. Destructive -> Nested R&R; Attribute -> Kappa = (Po−Pe)/(1−Pe) >= 0.75.' },
    { id: 'cssgb-fc-10', unitId: ASQ_CSSGB_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Compare Cp/Cpk vs. Pp/Ppk, state DPU/DPO/DPMO and Sigma benchmarks, and contrast FTY vs. RTY.', back: 'Cp=(USL−LSL)/(6σ_w), Cpk=min((USL−μ)/3σ_w,(μ−LSL)/3σ_w) <= Cp (Pp/Ppk use σ_overall; unilateral uses Cpu/Cpl). High Cp/Low Cpk -> recenter; High Cpk/Low Ppk -> fix shift drift. DPMO = D/(U·O)×10^6 (3σ=66,807; 4σ=6,210; 6σ=3.4). RTY = Product(FTY_i) ≈ e^(−DPU) exposes hidden rework.' },
    { id: 'cssgb-fc-11', unitId: ASQ_CSSGB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List Multi-Vari families, 6M/4P Fishbone ribs, 5 Whys discipline, C&E Matrix, FTA, and Simpson\'s Paradox.', back: 'Multi-Vari passively separates Positional (within-unit), Cyclical (unit-to-unit), and Temporal (shift/time) variation. Fishbone uses 6M (mfg) or 4P (service) for hypotheses ONLY; C&E Matrix ranks Xs vs. Ys; 5 Whys drills past human blame to systemic gaps; Simpson\'s Paradox reverses pooled trends.' },
    { id: 'cssgb-fc-12', unitId: ASQ_CSSGB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Explain DFMEA vs. PFMEA, S/O/D scales, RPN vs. AIAG-VDA Action Priority, and the FMEA mitigation hierarchy.', back: 'DFMEA prevents design flaws; PFMEA prevents process execution flaws. RPN = S×O×D (1–1,000; D=10 = zero detection!). AIAG-VDA Action Priority weights S -> O -> D so S=9–10 safety overrides equal RPN ties. ONLY redesign cuts Severity; poka-yoke cuts Occurrence; inspection cuts Detection only.' },
    { id: 'cssgb-fc-13', unitId: ASQ_CSSGB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'State Pearson r, R², OLS slope/intercept/residual formulas, residual diagnostic traps, Adjusted R², and VIF.', back: '−1 <= r <= +1 (linear only; check scatter plots for curves!); R² = r² = SSR/SST >= 0; b1 = r(sy/sx), b0 = y-bar − b1·x-bar; Residual = y − y-hat. Funnel residuals = heteroscedasticity; time drift = autocorrelation; VIF > 5–10 = multicollinearity; Adjusted R² penalizes useless predictors; never extrapolate.' },
    { id: 'cssgb-fc-14', unitId: ASQ_CSSGB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Type I (α), Type II (β), Power, conditional p-value, CI duality, and mean/proportion sample-size rules.', back: 'Type I (α) rejects true H0 (false alarm); Type II (β) misses false H0; Power = 1 − β (raise n to boost Power!). p-value = P(data extreme | H0 true); p < α rejects H0. 95% CI excluding 0 == Reject at α=0.05 (99% CI is wider!). Sample size ceil((zσ/E)²) & ceil((z/E)²p(1−p)) ALWAYS round UP.' },
    { id: 'cssgb-fc-15', unitId: ASQ_CSSGB_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Map parametric tests to non-parametric counterparts and recite One-Way ANOVA F and Chi-Square formulas.', back: 'Paired t <-> Wilcoxon Signed-Rank; Welch 2-Sample t <-> Mann-Whitney U; One-Way ANOVA (3+, F=MSB/MSW, dfB=k−1, dfW=N−k + Tukey HSD) <-> Kruskal-Wallis H; Variances -> Levene. Attributes: 2-Prop z & Chi-Square (df=(r−1)(c−1), E=R·C/N >= 5, χ²=Σ(O−E)²/E).' },
    { id: 'cssgb-fc-16', unitId: ASQ_CSSGB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Summarize DOE pillars, 2^k runs/2FIs, Resolution III/IV/V, center points/CCD, Taguchi, and Confirmation Runs.', back: 'Randomize (unknown drift), Replicate (pure error), Block (known nuisance via ABC). Runs = R·2^(k−p) + CP; 2FIs = k(k−1)/2; Main Effect = Avg(+)−Avg(−); crossing lines = interaction. Res III (ME=2FI), Res IV (ME clear), Res V (ME & 2FI clear). Curvature -> CCD/RSM; ALWAYS run Confirmation Runs.' },
    { id: 'cssgb-fc-17', unitId: ASQ_CSSGB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite SCAMPER, Reverse Brainstorming, Pugh Matrix scoring, PDCA pilots, PDPC, and Lewin Force Field.', back: 'SCAMPER & Reverse Brainstorming break ruts. Pugh scores +/S/− vs. Datum (hybridize top strengths + CBA). Before rollout: update PFMEA, map PDPC contingencies, run bounded PDCA pilot with preset targets/guardrails/rollback, validate statistically, and weaken Lewin Restraining Forces.' },
    { id: 'cssgb-fc-18', unitId: ASQ_CSSGB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Define Poka-Yoke, SMED Internal/External setup, Pull/Kanban math, Heijunka, Jidoka, OEE, and TOC Exploit.', back: 'Poka-Yoke prevents/halts errors; SMED converts stopped Internal setup into running External setup + quick clamps. Pull Kanban N = ceil(D·L·(1+SS)/C); Heijunka levels mix; Jidoka auto-stops + Andon. TPM Autonomous Maint attacks Six Big Losses; OEE = A×P×Q (~85%); TOC Exploits bottleneck before buying machines.' },
    { id: 'cssgb-fc-19', unitId: ASQ_CSSGB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Recite the complete SPC chart selector, R-first rule, tampering hazard, and Western Electric / Nelson run rules.', back: 'Variables: n=1 I-MR, n=2–9 X-bar/R (check R FIRST!), n>=10 X-bar/S, small shifts EWMA/CUSUM. Attributes: Defective p (vary n)/np (const n); Defects u (vary n)/c (const n). Never draw USL/LSL on X-bar; avoid tampering. Nelson: 1>3σ, 9 same side, 6 trend, 14 alternating, 15 inside ±1σ.' },
    { id: 'cssgb-fc-20', unitId: ASQ_CSSGB_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'List Control Plan contents, control hierarchy, OCAP role, limit tightening, LPAs, Finance audit, and Yokoten.', back: 'Control Plan links vital Xs + CTQ Ys to gages/calibration, sampling, owner, and OCAP containment/escalation. Hierarchy: Poka-Yoke > Auto SPC > Visual/SOPs > Manual Inspection. Tighten SPC limits post-Improve, train ALL shifts, get Process Owner + Finance Controller sign-offs, launch LPAs, replicate via Yokoten.' },
  ];

  const memoryAids = [
    {
      id: 'cssgb-aid-01',
      unitId: ASQ_CSSGB_UNITS[0].id,
      title: 'D1 Memory Anchor: "3.4 DPMO · DMAIC/DMADV · Solution-Neutral Charter · Kano Decay · COPQ 4 · TIMWOODS & Takt"',
      content: 'Y = f(X); 6σ = 3.4 DPMO (1.5σ shift). Champion removes barriers; MBB coaches; Owner sustains. Charter problem = zero blame/solution; ROI = (Ben−Cost)/Cost; RACI = 1 Accountable. QFD Roof = technical trade-offs; Kano Delighters decay to Must-Be. Rework retesting = Internal Failure! Motion = people, Transp = parts; Takt = (Shift − Breaks)/Demand; Little: LT = WIP/TH.',
    },
    {
      id: 'cssgb-aid-02',
      unitId: ASQ_CSSGB_UNITS[1].id,
      title: 'D2 Memory Anchor: "NOIR (°C=Interval) · CLT 4× n · σ_GRR √(EV²+AV²) · 10/30%/ndc>=5 · Cpk<=Cp · Multiply RTY"',
      content: 'Stratified = EVERY group; Cluster = SOME groups. Celsius = Interval (Kelvin = Ratio). Skewed -> Median/IQR (Tukey ±1.5 IQR). CLT SE = σ/√n (4× n halves SE). Gage R&R: <10% OK, >30% Fail, ndc>=5, 10:1 rule, Kappa >=0.75 (EV=equip, AV=ops). Cp/Cpk (σ_w) vs Pp/Ppk (σ_all); high Cp/low Cpk -> recenter! DPMO = D/(U·O)×10^6; RTY = Product(FTY).',
    },
    {
      id: 'cssgb-aid-03',
      unitId: ASQ_CSSGB_UNITS[2].id,
      title: 'D3 Memory Anchor: "Multi-Vari PCT · FMEA S->O->D (D=10 Worst) · R²=r² · y−y_hat · α/β/Power · W-MW-KW Non-Param"',
      content: 'Multi-Vari = Positional, Cyclical, Temporal. FMEA: ONLY redesign cuts Severity; S=9–10 overrides RPN ties. OLS: R²=r²=SSR/SST>=0; Residual = y − y-hat; funnel = heteroscedasticity; VIF>5 = collinearity. Type I (α) false alarm, Power=1−β; ceil() sample size UP! Non-param: Paired->Wilcoxon, 2->Mann-Whitney, 3+->Kruskal-Wallis; ANOVA F=MSB/MSW + Tukey; Chi² df=(r−1)(c−1), E=RC/N>=5.',
    },
    {
      id: 'cssgb-aid-04',
      unitId: ASQ_CSSGB_UNITS[3].id,
      title: 'D4 Memory Anchor: "DOE Res III/IV/V · OEE A×P×Q · SMED Int->Ext · SPC R-First (I-MR/Xbar/p/np/c/u) · OCAP + Finance"',
      content: 'DOE: Randomize/Replicate/Block (ABC); Runs=R·2^(k−p)+CP; Res V keeps ME & 2FI clear; Curvature -> CCD/RSM + Confirm Runs. Pugh +/S/− vs Datum. SMED: stopped Internal -> running External. OEE = A×P×Q (~85%). SPC: check R FIRST; NO USL/LSL on X-bar; p/np=defective, u/c=defects; Nelson 1/9/6/14/15. Control Plan (Xs+Ys) + OCAP + tighter limits + all-shift SOP + Owner/Finance sign-off + LPAs + Yokoten.',
    },
  ];

  const topicDiagnosticRoutes = ASQ_CSSGB_TOPICS.map((t) => {
    const unit = ASQ_CSSGB_UNITS.find((u) => u.id === t.unitId);
    return {
      topicId: t.id,
      topicLabel: t.label,
      unitId: t.unitId,
      chapterId: `cssgb-ch-0${unit.number}`,
      itemIds: byTopic(t.id),
      recommendedThreshold: 0.70,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const uIdx = Math.floor(idx / 2.5);
    const ch = chapters[Math.min(uIdx, chapters.length - 1)];
    const startSec = (idx % 2) * 2;
    const secSlice = ch.sections.slice(startSec, startSec + 3);
    const topicIds = ASQ_CSSGB_TOPICS.filter((t) => t.unitId === ch.unitId).slice(startSec, startSec + 3).map((t) => t.id);
    const targetItems = items.filter((it) => topicIds.includes(it.topicId)).slice(0, 15);
    return {
      id: `cssgb-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${ch.title.replace(/^Chapter \d+: /, '')} — Block ${(idx % 2) + 1}`,
      unitId: ch.unitId,
      chapterId: ch.id,
      estimatedMinutes: 35,
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 70% on 15 targeted ASQ CSSGB items.`,
    };
  });

  const spacedReviewPlans = ASQ_CSSGB_UNITS.map((u, idx) => ({
    id: `cssgb-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = ASQ_CSSGB_UNITS.map((u, idx) => ({
    id: `cssgb-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `cssgb-diag-0${idx + 1}-${['overview-define', 'measure-msa-capability', 'analyze-fmea-hypothesis', 'improve-doe-spc-control'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'cssgb-ladder-foundation',
      title: 'Ladder 1: DMAIC Definitions, Belt Roles, NOIR Scales, FMEA & Core SPC Rules (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'cssgb-ladder-applied',
      title: 'Ladder 2: Takt/COPQ Math, MSA Gage R&R, Capability, Regression, Hypothesis & DOE (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'cssgb-ladder-mastery',
      title: 'Ladder 3: Advanced Diagnostics, Multi-Factor DOE, OEE/SPC Edge Cases & Governance (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of ASQ_CSSGB_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 25, fIdx * 25 + 25));
    }
    return {
      id: `cssgb-form-${fIdx + 1}`,
      title: `ASQ Certified Six Sigma Green Belt Timed Practice Form ${fIdx + 1} (100 Items · 180 Min)`,
      timeLimitMinutes: 180,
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

module.exports = { buildAsqCssgbStudyLayers };

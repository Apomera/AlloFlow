'use strict';

// Native study layers for CompTIA Data+ (DA0-001 / Data Analytics Foundations):
// 5 quickRef, 30 glossary, 6 playbooks, 4 unique unscored Data+ SQL/KPI/governance workshops,
// 20 source-reviewed-editorial-pass flashcards (back >= 80c), 5 aids,
// 20 topicDiagnosticRoutes, 10 studySessionPlans, 5 spacedReviewPlans, 5 unitReviewRoutes,
// 3 reviewLadders, 3 practiceForms.

const { COMPTIA_DATA_UNITS, TOPIC_SPECS } = require('./comptia_data_plus_blueprint.cjs');

function buildCompTiaDataPlusStudyLayers(chapters, items) {
  const byTopic = (tid) => items.filter((it) => (it.topicIds || []).includes(tid)).map((it) => it.id);

  const quickReference = [
    {
      id: 'dp-qr-01',
      unitId: COMPTIA_DATA_UNITS[0].id,
      title: 'Domain 1 Quick Ref: Schemas, Normalization, NoSQL & ETL/ELT',
      formulas: [
        'Fact Table Grain = Store Count x SKU Count x Days | Parquet Compression = (Raw - Compressed) / Raw',
        'ETL Throughput = Loaded Rows / Elapsed Seconds | SCD Type 2 = Insert new dated row preserving history',
      ],
      decisionRules: [
        'Star Schema (flat denormalized dims) = fastest BI reads; Snowflake = normalized hierarchical dims',
        '1NF = atomic single values; 2NF = no partial composite key dep; 3NF = no transitive non-key dep',
        'ETL = Transform pre-load (strip PII before cloud); ELT = Load raw lake first, SQL transform in cloud',
      ],
      cautions: [
        'JSON/XML/Parquet are SEMI-STRUCTURED (self-describing keys), never unstructured raw media.',
        'Store ZIP codes as VARCHAR (never INTEGER) and currency as exact DECIMAL (never binary FLOAT).',
      ],
    },
    {
      id: 'dp-qr-02',
      unitId: COMPTIA_DATA_UNITS[1].id,
      title: 'Domain 2 Quick Ref: SQL Execution, Joins, Windows & Outlier Fences',
      formulas: [
        'Tukey Outlier Fences: IQR = Q3 - Q1 | Lower = Q1 - 1.5(IQR) | Upper = Q3 + 1.5(IQR)',
        'Min-Max Scaling: (x - min) / (max - min) in [0, 1] | Z-Score Scaling: (x - mean) / SD',
        'CROSS JOIN Rows = M x N | Watch 1:M Join Fan-Out before calling SUM() on parent totals!',
      ],
      decisionRules: [
        'SQL Logical Order: FROM/JOIN -> WHERE (rows) -> GROUP BY -> HAVING (groups) -> SELECT -> ORDER BY',
        'COUNT(*) includes NULLs; COUNT(col) and AVG(col) IGNORE NULLs; use IS NULL (never = NULL)',
        'Ties [100, 90, 90, 80]: ROW_NUMBER = 1,2,3,4 | RANK = 1,2,2,4 | DENSE_RANK = 1,2,2,3',
      ],
      cautions: [
        'Putting a right-table filter in WHERE instead of ON silently converts LEFT JOIN into INNER JOIN.',
        'Never blindly fill missing numeric measurements with 0 or delete real VIP/fraud outliers uninvestigated.',
      ],
    },
    {
      id: 'dp-qr-03',
      unitId: COMPTIA_DATA_UNITS[2].id,
      title: 'Domain 3 Quick Ref: Stats Tests, Regression, Time Series & F1',
      formulas: [
        'SE = s / sqrt(n) | 4x sample size cuts Margin of Error in half | R^2 = r^2 (% variance explained)',
        'Chi-Square df = (rows - 1)(cols - 1) | YoY% = ((Curr - Prev)/Prev) x 100 | CAGR = (End/Start)^(1/n) - 1',
        'Precision = TP/(TP+FP) | Recall = TP/(TP+FN) | F1 = 2(P x R)/(P + R) | Power = 1 - beta',
      ],
      decisionRules: [
        '2 Group Means -> t-Test; 3+ Group Means -> One-Way ANOVA (+ Tukey post-hoc); Categories -> Chi-Square',
        'Right-Skew (tail right -> Mean > Median) -> report Median & IQR; Symmetric Normal -> Mean & SD',
        'p < alpha -> Reject H0 (p is P(Data|H0 true), NEVER P(H0 true)!); avoid A/B early peeking',
      ],
      cautions: [
        'Accuracy fails badly on imbalanced 99:1 fraud/disease classes—use Recall, Precision, F1, and AUC-ROC.',
        'Correlation never proves causation (check confounders / Simpson’s Paradox) and avoid extrapolation.',
      ],
    },
    {
      id: 'dp-qr-04',
      unitId: COMPTIA_DATA_UNITS[3].id,
      title: 'Domain 4 Quick Ref: Charts, Funnel/SaaS KPIs & WCAG 2.1 AA',
      formulas: [
        'NRR = (Starting MRR + Expansion - Churn) / Starting MRR | LTV:CAC >= 3:1 healthy SaaS benchmark',
        'Conversion Rate = Conversions / Visitors | NPS = % Promoters (9-10) - % Detractors (0-6)',
        'WCAG 2.1 AA Contrast: Normal Text >= 4.5:1 | Large Text & Chart Graphics >= 3.0:1',
      ],
      decisionRules: [
        'Categories = Bar (baseline 0!); Time = Line; 2 Numeric = Scatter; Spread/Outliers = Box; Bridge = Waterfall',
        'Dashboard Tiers: Strategic (Exec KPIs), Tactical (Manager Drill-Down), Operational (Live Alerts/Queues)',
        'Never rely on color alone—pair colorblind-safe Blue/Orange with direct labels, shapes, dashes & alt text',
      ],
      cautions: [
        'Never truncate Bar Chart Y-axes or build 12-slice 3D pie charts that distort visual magnitude.',
        'Always stamp Data Source, Refresh Timestamp (UTC), active filters, and KPI formulas on reports.',
      ],
    },
    {
      id: 'dp-qr-05',
      unitId: COMPTIA_DATA_UNITS[4].id,
      title: 'Domain 5 Quick Ref: Governance Roles, 6 DQ Dimensions & Privacy',
      formulas: [
        'Completeness = (Total - Nulls) / Total | Uniqueness = Unique Entities / Total Rows',
        'Validity = Conforming Format Rows / Total | Timeliness = On-Time SLA Deliveries / Total',
        'GDPR: 72-Hour Breach Notice & 30-Day DSAR | CCPA/CPRA: 45-Day Consumer Request Window',
      ],
      decisionRules: [
        'Data Owner (Exec policy/classification) · Data Steward (Daily quality/glossary) · Custodian (IT ops/security)',
        'MDM creates 1 Golden Record across silos; Data Lineage maps upstream root-cause & downstream impact',
        'Enforce RBAC Least Privilege + Row-Level Security (RLS) + Masking/Tokenization/k-Anonymity',
      ],
      cautions: [
        'A record can be 100% Complete and Valid format yet fail Accuracy (real-world truth) or Consistency (cross-system).',
        'Deleting Name alone does NOT anonymize data—quasi-identifiers (ZIP + DOB + Gender) re-identify individuals.',
      ],
    },
  ];

  const glossary = [
    { term: 'Star Schema', definition: 'Dimensional data-warehouse layout connecting denormalized flat dimension tables directly to a central quantitative fact table for fast BI queries.', unitId: COMPTIA_DATA_UNITS[0].id },
    { term: 'Snowflake Schema', definition: 'Dimensional schema normalizing dimension tables into hierarchical sub-tables to cut storage redundancy at the expense of extra query joins.', unitId: COMPTIA_DATA_UNITS[0].id },
    { term: 'Slowly Changing Dimension (SCD Type 2)', definition: 'Warehouse technique inserting a new effective-dated row whenever a dimension attribute changes, preserving full historical reporting accuracy.', unitId: COMPTIA_DATA_UNITS[0].id },
    { term: 'Third Normal Form (3NF)', definition: 'Relational design eliminating repeating groups (1NF), partial composite-key dependencies (2NF), and transitive non-key dependencies (3NF).', unitId: COMPTIA_DATA_UNITS[0].id },
    { term: 'Schema-on-Write vs. Schema-on-Read', definition: 'Warehouses validate strict schemas upfront before loading (on-write); Data Lakes land raw files first and parse schemas dynamically at query time (on-read).', unitId: COMPTIA_DATA_UNITS[0].id },
    { term: 'ETL vs. ELT', definition: 'ETL transforms/masks data on a staging server before loading; ELT lands raw data in cloud storage first and transforms using target SQL compute.', unitId: COMPTIA_DATA_UNITS[0].id },
    { term: 'Join Fan-Out', definition: 'Silent row multiplication when joining a parent table (1 row) to a child table (many rows), inflating naive SUM() aggregations unless pre-aggregated.', unitId: COMPTIA_DATA_UNITS[1].id },
    { term: 'UNION vs. UNION ALL', definition: 'Vertical SQL set operators stacking compatible result sets: UNION removes duplicates via sorting, whereas UNION ALL preserves all rows faster.', unitId: COMPTIA_DATA_UNITS[1].id },
    { term: 'Window Function', definition: 'SQL analytic expression using OVER(PARTITION BY ... ORDER BY ...) to compute ranks, running totals, or LAG/LEAD deltas without collapsing rows.', unitId: COMPTIA_DATA_UNITS[1].id },
    { term: 'Change Data Capture (CDC)', definition: 'Incremental ingestion pattern reading database transaction logs to stream only inserted, updated, and deleted rows with minimal OLTP overhead.', unitId: COMPTIA_DATA_UNITS[1].id },
    { term: 'Tukey 1.5×IQR Outlier Fences', definition: 'Nonparametric outlier boundaries at Q1 - 1.5(IQR) and Q3 + 1.5(IQR) identifying extreme low or high points for analyst investigation.', unitId: COMPTIA_DATA_UNITS[1].id },
    { term: 'One-Hot Encoding', definition: 'Feature transformation converting nominal unordered categories into binary 0/1 indicator columns so models never infer artificial numeric order.', unitId: COMPTIA_DATA_UNITS[1].id },
    { term: 'Skewness (Right vs. Left)', definition: 'Distribution asymmetry named after the long tail: right-skew pulls Mean > Median; left-skew pulls Mean < Median.', unitId: COMPTIA_DATA_UNITS[2].id },
    { term: 'p-Value', definition: 'Probability of observing data at least as extreme as the sample result assuming the Null Hypothesis H0 is true—never P(H0 is true).', unitId: COMPTIA_DATA_UNITS[2].id },
    { term: 'Type I vs. Type II Error', definition: 'Type I (alpha) is a False Positive rejecting a true H0; Type II (beta) is a False Negative missing a true effect (Power = 1 - beta).', unitId: COMPTIA_DATA_UNITS[2].id },
    { term: 'One-Way ANOVA', definition: 'Omnibus hypothesis test comparing numeric means across three or more independent groups simultaneously without inflating Type I false positives.', unitId: COMPTIA_DATA_UNITS[2].id },
    { term: 'Coefficient of Determination (R²)', definition: 'Proportion of variance in the dependent variable explained by regression predictors (equals r² in simple linear regression).', unitId: COMPTIA_DATA_UNITS[2].id },
    { term: 'Precision, Recall & F1 Score', definition: 'Imbalanced classification metrics: Precision = TP/(TP+FP), Recall = TP/(TP+FN), and F1 = harmonic mean 2PR/(P+R).', unitId: COMPTIA_DATA_UNITS[2].id },
    { term: 'Waterfall Chart', definition: 'Bridge visualization showing step-by-step positive and negative deltas connecting a starting value (e.g., Q1 ARR) to an ending total.', unitId: COMPTIA_DATA_UNITS[3].id },
    { term: 'Cohort Retention Analysis', definition: 'Tracking identical acquisition-month user groups over successive months to measure true retention decay independent of new user spikes.', unitId: COMPTIA_DATA_UNITS[3].id },
    { term: 'Net Revenue Retention (NRR)', definition: 'SaaS growth health ratio (Starting MRR + Expansion - Churn) / Starting MRR; exceeding 100% proves existing customers expand faster than churn.', unitId: COMPTIA_DATA_UNITS[3].id },
    { term: 'Operational vs. Strategic Dashboard', definition: 'Operational boards monitor live same-day SLA queues and alerts; Strategic boards summarize high-level executive KPIs and quarterly trends.', unitId: COMPTIA_DATA_UNITS[3].id },
    { term: 'WCAG 2.1 AA Contrast', definition: 'Accessibility luminance minimums requiring >= 4.5:1 contrast for normal body text and >= 3.0:1 for large text and non-text chart elements.', unitId: COMPTIA_DATA_UNITS[3].id },
    { term: 'Data Owner vs. Steward vs. Custodian', definition: 'Owner holds executive policy accountability; Steward enforces daily quality and glossary rules; Custodian operates IT storage, backups, and security.', unitId: COMPTIA_DATA_UNITS[4].id },
    { term: 'Six Data Quality Dimensions', definition: 'Canonical evaluation metrics: Completeness, Accuracy, Consistency, Timeliness, Uniqueness, and Validity.', unitId: COMPTIA_DATA_UNITS[4].id },
    { term: 'Master Data Management (MDM)', definition: 'Governance architecture reconciling duplicate enterprise silos into one authoritative Golden Record for Customers, Products, and Suppliers.', unitId: COMPTIA_DATA_UNITS[4].id },
    { term: 'Data Lineage', definition: 'End-to-end map tracing data from origin sources through every SQL/ETL transformation to BI dashboards for debugging and impact analysis.', unitId: COMPTIA_DATA_UNITS[4].id },
    { term: 'Row-Level Security (RLS)', definition: 'Access control dynamically filtering shared warehouse/BI tables so each user queries strictly the territory or department rows they are authorized to see.', unitId: COMPTIA_DATA_UNITS[4].id },
    { term: 'Quasi-Identifiers & k-Anonymity', definition: 'Indirect attributes (ZIP + DOB + Gender) that re-identify people when combined; k-anonymity generalizes fields so at least k individuals share each profile.', unitId: COMPTIA_DATA_UNITS[4].id },
    { term: 'GDPR vs. CCPA Timelines', definition: 'EU GDPR mandates 72-hour breach notice and 30-day DSAR response (opt-in consent); California CCPA/CPRA grants 45 days for consumer requests (opt-out of sale).', unitId: COMPTIA_DATA_UNITS[4].id },
  ];

  const misconceptionRemediationPlaybooks = [
    {
      id: 'dp-pb-01',
      title: 'Stop SQL Join Fan-Out & WHERE-vs-ON LEFT JOIN Bugs',
      unitId: COMPTIA_DATA_UNITS[1].id,
      misconception: 'Summing parent totals directly after a 1-to-many join or filtering right-table columns inside WHERE on a LEFT JOIN.',
      remediationSteps: [
        'Inspect primary keys on both sides BEFORE joining: if right side is 1:M, aggregate right side to parent grain inside a CTE first.',
        'Place filters on the optional right table inside the ON clause whenever unmatched left rows (with NULLs) must survive.',
        'Sanity-check total row counts and grand SUM(Revenue) before and after every JOIN.',
      ],
      practiceItemIds: byTopic('2.1').slice(0, 6),
    },
    {
      id: 'dp-pb-02',
      title: 'Fix SQL NULL Semantics in COUNT, AVG & NOT IN',
      unitId: COMPTIA_DATA_UNITS[1].id,
      misconception: 'Assuming AVG(col) divides by total rows including NULLs, or writing WHERE col = NULL / NOT IN (nullable subquery).',
      remediationSteps: [
        'Remember COUNT(*) counts all rows while COUNT(col) and AVG(col) ignore NULLs completely.',
        'Always use IS NULL / IS NOT NULL (never = NULL), and replace NOT IN with NOT EXISTS whenever NULLs may appear.',
        'Apply COALESCE(col, 0) strictly when missing genuinely means zero—never for missing ages or temperatures.',
      ],
      practiceItemIds: byTopic('2.2').slice(0, 6),
    },
    {
      id: 'dp-pb-03',
      title: 'Eliminate p-Value Fallacies & Imbalanced Accuracy Traps',
      unitId: COMPTIA_DATA_UNITS[2].id,
      misconception: 'Explaining p = 0.04 as "4% chance H0 is true" or celebrating 99% accuracy on rare-event fraud models.',
      remediationSteps: [
        'Translate p strictly as P(Observed Data or more extreme | H0 is true), and pair p with Effect Size and practical business ROI.',
        'On rare-event classification, build the Confusion Matrix immediately and compute Recall = TP/(TP+FN), Precision = TP/(TP+FP), and F1.',
        'Lock A/B sample size before launch so early peeking never inflates Type I false positives.',
      ],
      practiceItemIds: [...byTopic('3.2').slice(0, 3), ...byTopic('3.4').slice(0, 3)],
    },
    {
      id: 'dp-pb-04',
      title: 'Match Every Statistical Test Cleanly to Data Types',
      unitId: COMPTIA_DATA_UNITS[2].id,
      misconception: 'Running multiple pairwise t-tests across 4 groups or using Pearson correlation on unordered categories.',
      remediationSteps: [
        'Count groups and check variable types: 1–2 numeric means = t-Test; 3+ numeric means = One-Way ANOVA (+ Tukey HSD).',
        'Use Chi-Square (df = (r-1)(c-1)) for categorical contingency counts; Pearson r/OLS only for linear continuous pairs.',
        'Always plot a scatter plot first so U-shaped non-linear patterns (`r = 0`) never fool you.',
      ],
      practiceItemIds: byTopic('3.3').slice(0, 6),
    },
    {
      id: 'dp-pb-05',
      title: 'Audit Dashboards for Truncated Axes & WCAG Colorblind Gaps',
      unitId: COMPTIA_DATA_UNITS[3].id,
      misconception: 'Zooming bar baselines above zero or encoding KPI status purely with red/green dots.',
      remediationSteps: [
        'Anchor EVERY bar/column chart baseline strictly at zero so visual length matches numeric magnitude honestly.',
        'Replace red/green palettes with Blue/Orange (or Okabe-Ito) paired with redundant shapes, dash patterns, or direct labels.',
        'Verify WCAG 2.1 AA contrast (>= 4.5:1 text; >= 3.0:1 graphics) plus alt text and accessible summary tables.',
      ],
      practiceItemIds: [...byTopic('4.1').slice(0, 3), ...byTopic('4.4').slice(0, 3)],
    },
    {
      id: 'dp-pb-06',
      title: 'Separate the 6 Data Quality Dimensions & Governance Roles',
      unitId: COMPTIA_DATA_UNITS[4].id,
      misconception: 'Confusing Validity (format rules) with Accuracy (truth) or mixing up Owner, Steward, and Custodian.',
      remediationSteps: [
        'Test each defect cleanly: NULL -> Completeness; Duplicate -> Uniqueness; Format/Range -> Validity; Wrong Truth -> Accuracy; Cross-System Clash -> Consistency; Late -> Timeliness.',
        'Assign Owner (Executive Policy), Steward (Daily Quality SME), and Custodian (IT Technical Security/Backups).',
        'Check quasi-identifiers (ZIP + DOB + Gender) before calling any export "anonymized."',
      ],
      practiceItemIds: [...byTopic('5.1').slice(0, 3), ...byTopic('5.2').slice(0, 3)],
    },
  ];

  const constructedResponseWorkshops = [
    {
      id: 'dp-ws-01-sql-fanout-cleaning',
      title: 'Workshop 1: SQL Join Fan-Out Debugging, Window Ranking & Tukey Outlier Audit',
      chapterId: 'dp-ch-02',
      unitId: COMPTIA_DATA_UNITS[1].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An analyst joins `Orders` (2 rows: Order 1 = $400, Order 2 = $250) directly to `OrderItems` (3 items for Order 1; 2 items for Order 2) and runs `SELECT SUM(o.Total)` plus `LEFT JOIN ... WHERE r.Status = "Active"`. Separately, delivery times have Q1 = 20 min, Q3 = 36 min, and one logged delivery at 68 min. Draft a remediation brief explaining: (1) exact inflated fan-out total vs. true $650 total and CTE fix, (2) why WHERE broke LEFT JOIN, and (3) exact Tukey Upper Fence and outlier investigation plan.',
      stimulus: 'Orders: O1=$400 (3 line items), O2=$250 (2 line items) | LEFT JOIN with right filter in WHERE | Delivery Quartiles: Q1=20, Q3=36, candidate=68 min.',
      taskParts: [
        'Calculate the exact inflated fan-out sum ($400×3 + $250×2) and write a grain-safe CTE fix.',
        'Explain how moving `r.Status = "Active"` from `WHERE` to `ON` restores unmatched left-table rows.',
        'Compute IQR and Tukey Upper Fence `Q3 + 1.5(IQR)` to classify 68 min and outline investigate-before-drop steps.',
      ],
      planningFrame: [
        { step: '1. Fan-Out Audit', guidance: 'Naive join sums ($400×3) + ($250×2) = $1,700 vs true $650! Pre-aggregate `OrderItems` by `OrderID` inside a CTE before joining.' },
        { step: '2. LEFT JOIN Fix', guidance: '`WHERE r.Status = "Active"` discards NULL unmatched rows (silent INNER JOIN); move condition into `ON ... AND r.Status = "Active"`.' },
        { step: '3. Tukey Fence', guidance: 'IQR = 36 - 20 = 16; Upper Fence = 36 + 1.5(16) = 60 min; 68 > 60 -> flagged outlier! Verify weather/delay vs clock typo before capping.' },
      ],
      sampleOutline: [
        'Join Fan-Out: Joining 1-to-many inflates `SUM(o.Total)` from $650 to $1,700; aggregate `OrderItems` to Order grain in a CTE (`WITH item_agg AS (SELECT OrderID, COUNT(*) ... GROUP BY OrderID)`) before joining to `Orders`.',
        'LEFT JOIN Preservation: Filtering right-table `r.Status = "Active"` inside `WHERE` drops all unmatched NULL rows; moving it into the `ON` clause preserves unmatched left rows cleanly.',
        'Outlier Triage: `IQR = 16`, `Upper Fence = 36 + 24 = 60 min`, flagging 68 min as an upper outlier—audit dispatch logs to distinguish a genuine storm delay (keep/segment) from a broken timestamp (correct/exclude).',
      ],
      commonPitfalls: [
        'Trying to fix join fan-out by running `SUM(DISTINCT o.Total)` (silently breaks whenever two real orders share the same dollar price!).',
        'Deleting the 68-minute delivery immediately without checking whether it was a genuine operational SLA breach.',
      ],
      successCriteria: [
        'Exact inflated ($1,700) vs true ($650) totals and CTE pre-aggregation fix are specified.',
        'Exact `WHERE` vs `ON` LEFT JOIN explanation is accurate.',
        'Tukey Upper Fence (60 min) is verified mathematically with investigation-first outlier protocol.',
      ],
    },
    {
      id: 'dp-ws-02-ab-stats-classification',
      title: 'Workshop 2: A/B Test Power, p-Value Communication & Fraud Classifier Triage',
      chapterId: 'dp-ch-03',
      unitId: COMPTIA_DATA_UNITS[2].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A product manager peeks on Day 2 of an A/B test (`Control = 4.0%`, `Treatment = 4.8%`, `p = 0.042`) and wants to ship immediately claiming "there is only a 4.2% chance Control is better." Separately, a fraud model on 10,000 transactions scores `TP = 80, FP = 20, FN = 40, TN = 9,860`. Draft an executive memo correcting both statistical interpretations and computing exact absolute/relative lift, Accuracy, Precision, Recall, and F1.',
      stimulus: 'A/B Day-2 Peek: Control 4.0% vs Treatment 4.8% (p=0.042) | Fraud Confusion Matrix: TP=80, FP=20, FN=40, TN=9860.',
      taskParts: [
        'Compute exact absolute lift (+0.8 pp) and relative lift (+20.0%), and explain why Day-2 peeking and the p-value statement are flawed.',
        'Compute Accuracy, Precision, Recall, and F1 for the fraud classifier cleanly.',
        'Recommend concrete next actions for both the A/B test (wait for planned n) and fraud model (threshold tuning to lift Recall).',
      ],
      planningFrame: [
        { step: '1. A/B Rigor', guidance: 'Abs lift = +0.8 pp; Rel lift = 0.8/4.0 = +20%. Peeking inflates Type I false positives; p=0.042 is P(Data|H0 true), NOT P(H0 true).' },
        { step: '2. Confusion Math', guidance: 'Acc = 9940/10000 = 99.4%; Prec = 80/100 = 80.0%; Rec = 80/120 = 66.7%; F1 = 2(0.80×0.667)/(1.467) = 0.727.' },
        { step: '3. Action Plan', guidance: 'Hold A/B launch until pre-calculated sample size completes; lower fraud probability cutoff to reduce 40 missed FN frauds.' },
      ],
      sampleOutline: [
        'A/B Experiment: Observed lift is +0.8 pp (+20.0% relative), yet stopping early on Day 2 ("peeking") inflates Type I false positives, and `p = 0.042` means a 4.2% chance of data this extreme IF H0 is true—complete the full pre-planned sample window.',
        'Fraud Classifier: Despite 99.4% Accuracy (masked by 98.8% non-fraud imbalance), Recall is only 66.7% (missing 40 of 120 real frauds!), Precision is 80.0%, and F1 is 0.727.',
        'Recommendations: Complete the A/B cycle (verifying zero SRM) and tune the fraud decision threshold to improve Recall while monitoring false-alarm Precision.',
      ],
      commonPitfalls: [
        'Endorsing the 99.4% Accuracy figure as proof of an excellent fraud model.',
        'Agreeing with the PM’s inverse-probability p-value interpretation.',
      ],
      successCriteria: [
        'Exact lifts (+0.8 pp / +20%), Accuracy (99.4%), Precision (80.0%), Recall (66.7%), and F1 (0.727) are calculated.',
        'Both peeking bias and the p-value fallacy are explained clearly in plain executive language.',
      ],
    },
    {
      id: 'dp-ws-03-kpi-funnel-wcag-redesign',
      title: 'Workshop 3: SaaS Funnel & NRR Audit + WCAG Accessible Executive Redesign',
      chapterId: 'dp-ch-04',
      unitId: COMPTIA_DATA_UNITS[3].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'A SaaS leadership deck shows a 10-slice 3D pie chart of regions, a bar chart of revenue truncated at $900k–$1,000k, and red/green dots with no labels. Funnel counts: 20,000 visitors -> 5,000 signups -> 1,000 active trials -> 250 paid customers. SaaS MRR: Starting $200,000, Expansion $34,000, Churn $14,000. Compute step conversions, overall conversion, and NRR, and specify four exact visual/WCAG 2.1 AA fixes.',
      stimulus: 'Funnel: 20,000 -> 5,000 -> 1,000 -> 250 | MRR: Start $200k + Exp $34k - Churn $14k | Deck Defects: 3D pie, truncated bar, red/green unlabelled dots.',
      taskParts: [
        'Calculate each sequential funnel step conversion rate, overall conversion rate, and pinpoint the steepest bottleneck.',
        'Compute exact Net Revenue Retention (NRR) and interpret whether existing accounts grow net of churn.',
        'Specify exact replacements for the 3D pie, truncated bar axis, and unlabelled red/green dots citing WCAG 2.1 AA thresholds.',
      ],
      planningFrame: [
        { step: '1. Funnel Math', guidance: 'Visit->Signup = 25% (5k/20k); Signup->Active = 20% (1k/5k — steepest leak!); Active->Paid = 25% (250/1k); Overall = 1.25% (250/20k).' },
        { step: '2. NRR Math', guidance: 'NRR = ($200k + $34k - $14k) / $200k = $220k / $200k = 110.0% (>100% healthy net expansion!).' },
        { step: '3. WCAG Redesign', guidance: 'Sorted horizontal bar (0 baseline!), waterfall for MRR bridge, Blue/Orange + icons/labels, >= 4.5:1 text / >= 3.0:1 graphics, alt text + table.' },
      ],
      sampleOutline: [
        'Funnel & NRR: Step conversions are 25.0% -> 20.0% -> 25.0% (overall 1.25%), pinpointing Signup-to-Active Trial (20%) as the top onboarding bottleneck; NRR equals 110.0%, proving organic account expansion outpaces churn.',
        'Visual Integrity Fixes: Replace the 10-slice 3D pie with a sorted horizontal bar chart; anchor the revenue bar chart baseline strictly at $0 (never $900k); use a Waterfall chart to show the $200k -> $220k MRR bridge.',
        'WCAG 2.1 AA Accessibility: Replace unlabelled red/green dots with Blue/Orange plus direct text/icon indicators (never color alone), verify >= 4.5:1 text & >= 3.0:1 graphic contrast, and add alt text plus a timestamped source footer.',
      ],
      commonPitfalls: [
        'Missing that Signup-to-Active Trial (20%) is steeper than Visit-to-Signup (25%) and Active-to-Paid (25%).',
        'Forgetting to add redundant non-color cues alongside Blue/Orange palettes.',
      ],
      successCriteria: [
        'All funnel rates (25%, 20%, 25%, 1.25%) and NRR (110.0%) are verified.',
        'All three visual distortions and WCAG 4.5:1 / 3.0:1 / color-independence rules are resolved.',
      ],
    },
    {
      id: 'dp-ws-04-governance-dq-gdpr-audit',
      title: 'Workshop 4: Data Quality Scorecard, MDM Lineage & GDPR/CCPA Privacy Response',
      chapterId: 'dp-ch-05',
      unitId: COMPTIA_DATA_UNITS[4].id,
      scored: false,
      officialPrompt: false,
      estimatedMinutes: 15,
      prompt: 'An enterprise customer table has 4,000 rows: 160 rows have NULL phone numbers, 120 rows are duplicate accounts, and 80 rows hold invalid future birth dates. An engineer plans to drop `customer_name` and share `ZIP + DOB + Gender` with a contractor, while an EU breach is discovered today. Compute exact Completeness, Uniqueness, and Validity rates, assign Owner/Steward/Custodian duties, block the quasi-identifier leak, and cite GDPR/CCPA deadlines.',
      stimulus: '4,000 Customer Rows: 160 NULL phones, 120 duplicates, 80 invalid dates | Proposed ZIP+DOB+Gender export | Active EU personal-data breach.',
      taskParts: [
        'Compute exact Completeness, Uniqueness, and Validity percentage scores across the 4,000 rows.',
        'Assign remediation tasks accurately across Data Owner, Data Steward, Data Custodian, MDM, and Data Lineage.',
        'Explain why dropping `customer_name` alone fails anonymization (quasi-identifiers) and cite exact GDPR (72h/30d) vs. CCPA (45d) statutory timelines.',
      ],
      planningFrame: [
        { step: '1. DQ Math', guidance: 'Completeness = 3840/4000 = 96.0%; Uniqueness = 3880/4000 = 97.0%; Validity = 3920/4000 = 98.0%.' },
        { step: '2. Governance & MDM', guidance: 'Owner approves policy/sharing; Steward defines MDM Golden Record dedup & date rules; Custodian enforces RBAC/masking & checks Lineage before schema fixes.' },
        { step: '3. Privacy & Timelines', guidance: 'ZIP+DOB+Gender are quasi-identifiers (require k-anonymity/generalization/masking); GDPR breach <= 72h, DSAR <= 30d; CCPA <= 45d.' },
      ],
      sampleOutline: [
        'Data Quality Scorecard: Completeness = 96.0% (3,840/4,000), Uniqueness = 97.0% (3,880/4,000), and Validity = 98.0% (3,920/4,000).',
        'Governance Ownership: Data Owner approves contractor access policy; Data Steward defines MDM Golden Record survivorship and birth-date validation rules; Data Custodian implements RBAC/Row-Level Security and checks Data Lineage before deploying pipeline fixes.',
        'Privacy & Breach Response: Block raw `ZIP + DOB + Gender` sharing (quasi-identifiers uniquely re-identify most adults—apply k-anonymity/age-band generalization instead); trigger GDPR 72-hour supervisory breach notification (30-day DSAR window; CCPA 45-day window).',
      ],
      commonPitfalls: [
        'Assuming removing `customer_name` renders `ZIP + DOB + Gender` safely anonymous.',
        'Confusing GDPR’s 72-hour breach clock with its 30-day DSAR or CCPA’s 45-day request window.',
      ],
      successCriteria: [
        'Exact quality rates (96.0%, 97.0%, 98.0%) are computed accurately.',
        'Owner/Steward/Custodian, MDM, Lineage, quasi-identifier risk, and GDPR/CCPA timelines are completely accurate.',
      ],
    },
  ];

  const flashcards = [
    { id: 'dp-fc-01', chapterId: 'dp-ch-01', unitId: COMPTIA_DATA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Star Schema vs. Snowflake Schema', back: 'Star Schema connects flat denormalized dimensions directly to one central fact table for fastest BI joins; Snowflake normalizes dimensions into sub-tables saving storage at higher join cost.' },
    { id: 'dp-fc-02', chapterId: 'dp-ch-01', unitId: COMPTIA_DATA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'SCD Type 1 vs. Type 2 vs. Type 3', back: 'SCD Type 1 overwrites old attributes (no history); Type 2 inserts a new effective-dated row preserving full history; Type 3 keeps one single "previous value" column.' },
    { id: 'dp-fc-03', chapterId: 'dp-ch-01', unitId: COMPTIA_DATA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: '1NF, 2NF & 3NF Normalization', back: '1NF enforces atomic single cell values; 2NF removes partial dependencies on composite primary keys; 3NF removes transitive dependencies between non-key columns.' },
    { id: 'dp-fc-04', chapterId: 'dp-ch-01', unitId: COMPTIA_DATA_UNITS[0].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'ETL vs. ELT & Warehouse vs. Lake', back: 'Warehouses use Schema-on-Write (structured) and ETL transforms/masks PII before load; Lakes use Schema-on-Read (raw) and ELT transforms inside elastic cloud compute.' },
    { id: 'dp-fc-05', chapterId: 'dp-ch-02', unitId: COMPTIA_DATA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'SQL Logical Execution Order', back: 'Engines execute FROM/JOIN -> WHERE (raw rows) -> GROUP BY -> HAVING (aggregated groups) -> SELECT -> ORDER BY -> LIMIT; never place aggregates like SUM() inside WHERE.' },
    { id: 'dp-fc-06', chapterId: 'dp-ch-02', unitId: COMPTIA_DATA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'JOIN Fan-Out & UNION vs. UNION ALL', back: '1:M joins duplicate parent rows and inflate naive SUM() unless pre-aggregated in a CTE; UNION deduplicates vertical stacks via sorting while UNION ALL keeps all rows faster.' },
    { id: 'dp-fc-07', chapterId: 'dp-ch-02', unitId: COMPTIA_DATA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'SQL NULL Rules & Window Ranking', back: 'COUNT(*) includes NULLs while COUNT(col) and AVG(col) ignore NULLs; use IS NULL (never = NULL). On ties [100,90,90,80]: ROW_NUMBER=1,2,3,4; RANK=1,2,2,4; DENSE_RANK=1,2,2,3.' },
    { id: 'dp-fc-08', chapterId: 'dp-ch-02', unitId: COMPTIA_DATA_UNITS[1].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Tukey Outlier Fences & Feature Scaling', back: 'IQR = Q3 - Q1; Lower Fence = Q1 - 1.5(IQR); Upper Fence = Q3 + 1.5(IQR). Min-Max scales to [0,1]; Z-Score centers at mean 0, SD 1 (better when outliers exist).' },
    { id: 'dp-fc-09', chapterId: 'dp-ch-03', unitId: COMPTIA_DATA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Skewness Direction & Robust Summary', back: 'Skew is named after the long tail: Right-skewed pulls Mean > Median; Left-skewed pulls Mean < Median. Always summarize skewed or outlier-heavy data with Median and IQR.' },
    { id: 'dp-fc-10', chapterId: 'dp-ch-03', unitId: COMPTIA_DATA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'p-Value Meaning, Type I/II Errors & Power', back: 'p-value is P(Data >= Observed | H0 true)—never P(H0 true). Type I (alpha) = False Positive; Type II (beta) = False Negative; Power = 1 - beta; 4x sample size halves CI width.' },
    { id: 'dp-fc-11', chapterId: 'dp-ch-03', unitId: COMPTIA_DATA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Statistical Test Selector & R-Squared', back: '2 numeric means -> t-Test; 3+ means -> One-Way ANOVA (+ Tukey HSD); categorical counts -> Chi-Square (df=(r-1)(c-1)); simple linear R² = r² (% variance explained).' },
    { id: 'dp-fc-12', chapterId: 'dp-ch-03', unitId: COMPTIA_DATA_UNITS[2].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Classification Metrics & Time-Series Growth', back: 'Precision = TP/(TP+FP); Recall = TP/(TP+FN); F1 = 2PR/(P+R) (vital on imbalanced fraud/disease!). YoY removes seasonality; CAGR = (End/Start)^(1/n) - 1.' },
    { id: 'dp-fc-13', chapterId: 'dp-ch-04', unitId: COMPTIA_DATA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Chart Selection & Zero-Baseline Rule', back: 'Bar (zero baseline!) for categories, Line for continuous time, Scatter for 2 numeric variables, Box Plot for quartiles/outliers, Waterfall for bridges; avoid 3D pies and truncated bars.' },
    { id: 'dp-fc-14', chapterId: 'dp-ch-04', unitId: COMPTIA_DATA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Dashboard Tiers: Strategic vs. Tactical vs. Operational', back: 'Strategic serves executive KPI summaries; Tactical supports manager drill-down root-cause analysis; Operational displays real-time frontline SLA queues and alerts.' },
    { id: 'dp-fc-15', chapterId: 'dp-ch-04', unitId: COMPTIA_DATA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Funnel Conversion, Cohort Retention & NRR', back: 'Funnels isolate steepest drop-off step; Cohorts track retention by signup month; NRR = (Starting MRR + Expansion - Churn) / Starting MRR (>100% proves organic growth).' },
    { id: 'dp-fc-16', chapterId: 'dp-ch-04', unitId: COMPTIA_DATA_UNITS[3].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'WCAG 2.1 AA Visualization Accessibility', back: 'Normal text >= 4.5:1 contrast; large text & chart graphics >= 3.0:1; NEVER encode by color alone—pair Blue/Orange palettes with labels, shapes, dashes, alt text, and data tables.' },
    { id: 'dp-fc-17', chapterId: 'dp-ch-05', unitId: COMPTIA_DATA_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Data Owner vs. Steward vs. Custodian', back: 'Data Owner is the accountable business executive setting access/classification policy; Steward manages daily quality & glossary definitions; Custodian handles IT storage/backups/security.' },
    { id: 'dp-fc-18', chapterId: 'dp-ch-05', unitId: COMPTIA_DATA_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'Six Data Quality Dimensions', back: 'Completeness (non-null %), Accuracy (real-world truth), Consistency (cross-system agreement), Timeliness (SLA freshness), Uniqueness (no duplicates), and Validity (format/range rules).' },
    { id: 'dp-fc-19', chapterId: 'dp-ch-05', unitId: COMPTIA_DATA_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'MDM Golden Record & Data Lineage', back: 'Master Data Management merges siloed customer/product records into one authoritative Golden Record; Data Lineage tracks end-to-end flow for root-cause debugging and impact analysis.' },
    { id: 'dp-fc-20', chapterId: 'dp-ch-05', unitId: COMPTIA_DATA_UNITS[4].id, reviewStatus: 'source-reviewed-editorial-pass', front: 'PII Masking, Quasi-Identifiers & GDPR/CCPA', back: 'Protect PII via RBAC, RLS, masking, tokenization, and k-anonymity (guard ZIP+DOB+Gender quasi-identifiers!); GDPR = 72h breach & 30d DSAR; CCPA = 45d consumer request.' },
  ];

  const memoryAids = [
    { id: 'dp-aid-01', chapterId: 'dp-ch-01', unitId: COMPTIA_DATA_UNITS[0].id, title: 'Architecture Anchor: Star Speed · 1-2-3NF · ETL vs ELT', content: 'Star = flat dims (fast BI); Snowflake = normalized sub-dims; SCD2 = history rows. 1NF atomic, 2NF whole key, 3NF no non-key chain. ETL = clean PII pre-load; ELT = cloud SQL post-load.' },
    { id: 'dp-aid-02', chapterId: 'dp-ch-02', unitId: COMPTIA_DATA_UNITS[1].id, title: 'SQL & Cleaning Anchor: FWGHSO · NULLs · 1.5x IQR', content: 'SQL order: From -> Where -> Group -> Having -> Select -> Order. COUNT(*) keeps NULLs; AVG ignores NULLs. Watch 1:M Join Fan-Out! Tukey Fences = Q1 - 1.5(IQR) and Q3 + 1.5(IQR).' },
    { id: 'dp-aid-03', chapterId: 'dp-ch-03', unitId: COMPTIA_DATA_UNITS[2].id, title: 'Statistics Anchor: Tail = Skew · p Low H0 Go · P/R/F1', content: 'Right tail -> Mean > Median. p < alpha -> Reject H0 (4x n = half CI width!). 2 Means = t, 3+ = ANOVA, Categories = Chi-Square. Imbalanced classes -> Precision TP/(TP+FP) & Recall TP/(TP+FN).' },
    { id: 'dp-aid-04', chapterId: 'dp-ch-04', unitId: COMPTIA_DATA_UNITS[3].id, title: 'Viz & WCAG Anchor: Bar@0 · 4.5:1 / 3.0:1 · Blue/Orange', content: 'Bars MUST start at 0! Waterfall = bridge, Box = spread/outliers, Line = time. Strategic (Exec) · Tactical (Drill) · Operational (Live). WCAG AA: 4.5:1 text, 3.0:1 graphics, NEVER color alone.' },
    { id: 'dp-aid-05', chapterId: 'dp-ch-05', unitId: COMPTIA_DATA_UNITS[4].id, title: 'Governance Anchor: O-S-C · CACTUV · 72h/30d vs 45d', content: 'Owner (Exec) · Steward (SME) · Custodian (IT). 6 Quality Dimensions: Completeness, Accuracy, Consistency, Timeliness, Uniqueness, Validity. MDM = Golden Record; GDPR = 72h/30d; CCPA = 45d.' },
  ];

  const topicDiagnosticRoutes = TOPIC_SPECS.map((t) => {
    const ch = chapters[t.unit - 1];
    const sec = ch.sections[t.sec];
    const linked = items.filter((it) => (it.topicIds || []).includes(t.id));
    return {
      id: `dp-route-${t.id.replace('.', '-')}`,
      topicId: t.id,
      title: `Topic ${t.id}: ${t.label}`,
      unitId: COMPTIA_DATA_UNITS[t.unit - 1].id,
      chapterId: ch.id,
      sectionId: sec.id,
      recommendedItemIds: linked.slice(0, 6).map((it) => it.id),
      studyStep: `Review ${sec.heading}, complete the inline check, then drill ${linked.length} CompTIA Data+ items for Topic ${t.id}.`,
    };
  });

  const studySessionPlans = Array.from({ length: 10 }, (_, idx) => {
    const unitIdx = idx % 5;
    const ch = chapters[unitIdx];
    const startSec = idx < 5 ? 0 : 2;
    const secSlice = ch.sections.slice(startSec, startSec + 2);
    const topicIds = secSlice.map((s) => s.topicId);
    const targetItems = items.filter((it) => (it.topicIds || []).some((tid) => topicIds.includes(tid))).slice(0, 15);
    return {
      id: `dp-session-${String(idx + 1).padStart(2, '0')}`,
      title: `Session ${idx + 1}: ${COMPTIA_DATA_UNITS[unitIdx].shortLabel} — Block ${Math.floor(idx / 5) + 1}`,
      durationMinutes: 40,
      unitId: COMPTIA_DATA_UNITS[unitIdx].id,
      chapterIds: [ch.id],
      sectionIds: secSlice.map((s) => s.id),
      topicIds,
      practiceItemIds: targetItems.map((it) => it.id),
      goal: `Complete ${secSlice.map((s) => s.heading).join(' & ')} and score >= 75% on 15 targeted Data+ items.`,
    };
  });

  const spacedReviewPlans = COMPTIA_DATA_UNITS.map((u, idx) => ({
    id: `dp-spaced-d${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Spaced Review — ${u.shortLabel}`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((f) => f.unitId === u.id).map((f) => f.id),
    checkpointItemIds: items.filter((it) => it.domainId === u.id).slice(0, 15).map((it) => it.id),
  }));

  const unitReviewRoutes = COMPTIA_DATA_UNITS.map((u, idx) => ({
    id: `dp-unit-route-${idx + 1}`,
    unitId: u.id,
    chapterId: chapters[idx].id,
    title: `Domain ${idx + 1} Complete Review: ${u.shortLabel}`,
    quickReferenceId: quickReference[idx].id,
    memoryAidId: memoryAids[idx].id,
    diagramId: `dp-diag-0${idx + 1}-${['schema-etl', 'sql-execution-joins', 'stats-test-selector', 'viz-wcag-kpis', 'governance-privacy'][idx]}`,
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
  }));

  const reviewLadders = [
    {
      id: 'dp-ladder-foundation',
      title: 'Ladder 1: Schemas, SQL Basics, Descriptive Stats & Governance Roles (50 Items)',
      level: 'Foundation',
      itemIds: items.filter((it) => it.difficulty === 'easy').slice(0, 50).map((it) => it.id),
    },
    {
      id: 'dp-ladder-applied',
      title: 'Ladder 2: Joins/Windows, Outlier Fences, Hypothesis Tests & SaaS KPIs (60 Items)',
      level: 'Applied',
      itemIds: items.filter((it) => it.difficulty === 'medium').slice(0, 60).map((it) => it.id),
    },
    {
      id: 'dp-ladder-mastery',
      title: 'Ladder 3: Fan-Out Audits, F1/CAGR/Chi-Square & Enterprise Privacy Mastery (45 Items)',
      level: 'Exam Readiness',
      itemIds: items.filter((it) => it.difficulty === 'hard' || it.difficulty === 'medium').slice(0, 45).map((it) => it.id),
    },
  ];

  const practiceForms = [0, 1, 2].map((fIdx) => {
    const formItems = [];
    for (const u of COMPTIA_DATA_UNITS) {
      const uItems = items.filter((it) => it.domainId === u.id);
      formItems.push(...uItems.slice(fIdx * 18, fIdx * 18 + 18));
    }
    return {
      id: `dp-form-${fIdx + 1}`,
      title: `CompTIA Data+ Timed Practice Form ${fIdx + 1} (90 Items · 90 Min)`,
      timeLimitMinutes: 90,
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

module.exports = { buildCompTiaDataPlusStudyLayers };

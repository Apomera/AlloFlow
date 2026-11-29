#!/usr/bin/env node
'use strict';

// Full AP Microeconomics study layers:
// - 6 Quick Reference Cards (1 per unit)
// - 24 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 6 Unscored FRQ Planning Workshops (1 per unit)
// - 18 Flashcards, 6 Memory Aids, 18 topicDiagnosticRoutes, 8 studySessionPlans,
//   6 spacedReviewPlans, 6 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { MICRO_UNITS, unitReferences } = require('./ap_microeconomics_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP Microeconomics planning workshop with a synthetic stimulus. AlloFlow does not score written responses or drawings. Not an official College Board free-response question, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'PPC Efficiency, Comparative Advantage & Marginal Utility Choice',
      purpose: 'Anchors productive vs. allocative efficiency, output/input opportunity cost ratios, sunk cost rules, and MUx/Px = MUy/Py consumer equilibrium.',
      checklist: [
        'Check table units before computing opportunity cost: Output table -> Other Over; Input table -> Input Over.',
        'Ignore irrecoverable sunk costs and evaluate strictly marginal benefit versus marginal cost (MB >= MC).',
        'Divide each marginal utility by its price (MU/P) before deciding which good to buy more of.',
      ],
      formulas: [
        'Output Opp. Cost of X = Y / X ; Input Opp. Cost of X = Input_X / Input_Y.',
        'Terms of Trade Bound: Lower Domestic Opp. Cost < Trade Price < Higher Domestic Opp. Cost.',
        'Marginal Decision Rule: Expand activity up to last unit where MB >= MC (stop at MB = MC).',
        'Consumer Utility-Maximization Rule: MUx / Px = MUy / Py while spending full budget.',
      ],
      decisionRules: [
        'When MUx / Px > MUy / Py -> buy MORE X and LESS Y until marginal utility per dollar equalizes.',
        'When producing on the PPC frontier with the wrong mix -> productively efficient yet allocatively inefficient.',
        'When inputs are equally adaptable -> straight-line PPC with constant opportunity cost.',
      ],
      cautions: [
        'Never equalize raw MUx = MUy when Px and Py differ; always equalize MUx/Px = MUy/Py.',
        'Do not treat prepaid nonrefundable tickets as a reason to persist in a low-benefit activity.',
        'Falling positive marginal utility still raises total utility; total utility falls only if MU turns negative.',
      ],
    },
    {
      unit: 2,
      title: 'Elasticities, Surplus Triangles, Tax Incidence & Import Tariffs',
      purpose: 'Secures PED/PES/XED/YED signs and Total Revenue test, CS/PS/DWL triangle math, elasticity-based tax incidence, and tariff welfare.',
      checklist: [
        'Keep absolute values for PED/PES ONLY; preserve plus/minus signs on Cross-Price (XED) and Income (YED) elasticities.',
        'Verify whether a price ceiling (below P*) or price floor (above P*) is binding before drawing DWL.',
        'Identify the steeper (more inelastic) curve to determine who pays the larger share of any per-unit tax.',
      ],
      formulas: [
        'PED = |%dQd / %dP| ; Total Revenue Test: P up + TR up = Inelastic; P up + TR down = Elastic.',
        'XED > 0 (Substitutes), XED < 0 (Complements) ; YED > 0 (Normal), YED < 0 (Inferior).',
        'Triangle Surplus: CS = 0.5 x Q* x (Pmax - P*) ; PS = 0.5 x Q* x (P* - Pmin).',
        'Per-Unit Tax / Tariff: Gov Revenue = Wedge x Q_taxed ; DWL = 0.5 x Wedge x (Q_before - Q_after).',
      ],
      decisionRules: [
        'When demand is more inelastic than supply -> buyers bear more than 50% of a per-unit excise tax.',
        'When moving down a linear demand curve -> PED falls from elastic (upper) to unit elastic (midpoint, max TR) to inelastic (lower).',
        'When world price lies below domestic P* -> free trade expands CS by more than PS falls, boosting total surplus.',
      ],
      cautions: [
        'Linear demand has constant slope but continuously changing elasticity—never equate slope with elasticity.',
        'Statutory tax collection (buyers vs. sellers) does not alter economic tax incidence.',
        'A price ceiling above P* or floor below P* is non-binding and generates zero DWL.',
      ],
    },
    {
      unit: 3,
      title: 'Production Costs, Shutdown Rule & Perfect Competition Efficiency',
      purpose: 'Connects diminishing returns to MC/AVC/ATC intersections, accounting vs. economic profit, P < AVC shutdown, and long-run zero-profit entry/exit.',
      checklist: [
        'Check whether a cost change is fixed (shifts AFC/ATC only; MC unchanged) or variable (shifts MC, AVC, ATC).',
        'Always compare P against TWO thresholds at MR = MC: P vs. AVC (short-run shutdown) and P vs. ATC (profit/loss).',
        'Track both the market graph (S/D shifts) and the side-by-side firm graph (horizontal P = MR = D = AR).',
      ],
      formulas: [
        'TC = TFC + TVC ; ATC = AFC + AVC ; MC = dTC / dQ (cuts AVC and ATC at exact minimums).',
        'Economic Profit = Total Revenue - Explicit Costs - Implicit Opportunity Costs (= 0 at Normal Profit).',
        'Short-Run Shutdown Rule: Produce at MR = MC if P >= AVC; Shut Down (Q = 0, loss = -TFC) if P < AVC.',
        'Long-Run PC Equilibrium: P = MR = MC = min ATC (Zero Economic Profit + Productive & Allocative Efficiency).',
      ],
      decisionRules: [
        'When AVC <= P < ATC -> stay open in the short run (loss < TFC), then firms exit in the long run until P = min ATC.',
        'When P > ATC in the short run -> new firms enter in the long run, shifting market S right until P drops to min ATC.',
        'When all inputs scale up together -> classify economies/constant/diseconomies of scale along LRATC.',
      ],
      cautions: [
        'Never shut down a short-run firm simply because P < ATC; shut down ONLY when P < AVC.',
        'Zero economic profit (normal profit) covers all opportunity costs—firms do NOT exit at zero economic profit.',
        'Do not confuse short-run diminishing marginal returns with long-run diseconomies of scale.',
      ],
    },
    {
      unit: 4,
      title: 'Monopoly MR < P, Price Discrimination, Monopolistic Comp. & Game Theory',
      purpose: 'Masters monopoly 3-step optimization and regulation, perfect price discrimination DWL elimination, monopolistic competition excess capacity, and 2x2 Nash Equilibrium.',
      checklist: [
        'For monopoly, follow 1-2-3: locate MR = MC -> read UP to Demand for Pm -> drop to ATC for profit box.',
        'Check whether monopoly operates on the elastic demand segment (always true when MC > 0).',
        'On 2x2 payoff matrices, compare Row payoffs VERTICALLY per column and Column payoffs HORIZONTALLY per row.',
      ],
      formulas: [
        'Single-Price Monopoly: MR < P ; Profit = (Pm - ATC) x Qm ; DWL = 0.5 x (Pm - MC) x (Qpc - Qm).',
        'Natural Monopoly Regulation: Socially Optimal (P = MC, needs lump-sum subsidy) vs. Fair Return (P = ATC, zero profit).',
        'Perfect (1st-Degree) Price Discrimination: MR = D -> Q expands to Qpc, DWL = $0, CS = $0, Profit maximized.',
        'Monopolistic Comp. Long Run: P = ATC (zero economic profit) strictly left of min ATC (Excess Capacity, P > MC).',
      ],
      decisionRules: [
        'When a natural monopoly is regulated at P = MC -> output rises and DWL vanishes, yet firm needs a lump-sum subsidy.',
        'When a cell in a 2x2 matrix holds best-response underlines for BOTH players -> it is a Nash Equilibrium.',
        'When both players have a dominant strategy yielding lower joint profit than collusion -> diagnose Prisoner Dilemma.',
      ],
      cautions: [
        'Never read monopoly price off the MR = MC intersection; always go straight up to the Demand curve.',
        'Perfect price discrimination ELIMINATES deadweight loss while transferring all Consumer Surplus to the seller.',
        'A game can have a clean Nash Equilibrium even if one or both firms lack a dominant strategy.',
      ],
    },
    {
      unit: 5,
      title: 'Derived Factor Demand (MRP), Least-Cost Rule & Monopsony Power',
      purpose: 'Links MRP = MP x P to competitive labor hiring (MRP = W), multi-input cost minimization (MPL/PL = MPK/PK), and monopsony MFC > S.',
      checklist: [
        'Determine whether the firm hires in a competitive labor market (horizontal MRC = W) or a monopsony (MFC > S).',
        'Check product market type for MRP: competitive seller uses MP x P; monopolistic seller uses MP x MR.',
        'Divide MP by input price for EVERY input before advising how to shift between labor and capital.',
      ],
      formulas: [
        'Marginal Revenue Product: MRP = dTR / dL (= MP x P for competitive product seller).',
        'Competitive Firm Hiring Rule: Hire workers up to last unit where MRP >= W (stop at MRP = MRC = W).',
        'Least-Cost Input Combination: MPL / PL = MPK / PK (shift toward higher MP/P input).',
        'Monopsony Hiring Rule: MFC > W; hire where MRP = MFC, then drop DOWN to Supply curve for wage Wm.',
      ],
      decisionRules: [
        'When final product price or worker productivity rises -> MRP shifts right -> higher wage and hiring.',
        'When MPL / PL > MPK / PK -> hire MORE labor and LESS capital to lower total cost at constant output.',
        'When a moderate minimum wage sits between monopsony Wm and competitive W* -> BOTH wage and employment increase.',
      ],
      cautions: [
        'Higher market wages reduce QUANTITY of labor demanded along MRP—they do NOT shift MRP leftward.',
        'Never read the monopsony wage off the MRP = MFC intersection; always drop DOWN to the labor supply curve.',
        'Profit maximization across two inputs requires MPL/PL = MPK/PK = 1/P (so MRPL = PL and MRPK = PK).',
      ],
    },
    {
      unit: 6,
      title: 'Externalities (MSB/MSC), Public Goods, Antitrust & Lorenz/Gini Equity',
      purpose: 'Unifies Pigouvian tax/subsidy corrections, 2x2 rivalry/excludability classification, monopoly ceilings, and Lorenz/Gini income inequality analysis.',
      checklist: [
        'Diagnose externality type: Negative -> MSC > MPC -> Overproduces -> Per-Unit Tax; Positive -> MSB > MPB -> Underconsumes -> Per-Unit Subsidy.',
        'Test goods with two questions: Rival? Excludable? (Non-rival + Non-excludable = Pure Public Good).',
        'Compute (Tax Paid / Total Income) at low vs. high incomes to classify Progressive, Proportional, or Regressive.',
      ],
      formulas: [
        'Social Optimum: MSB = MSC ; Optimal Pigouvian Tax = MEC (MSC - MPC) ; Optimal Subsidy = MEB (MSB - MPB).',
        'Externality DWL = 0.5 x |External Cost or Benefit| x |Qmkt - Qopt| (triangle points strictly to Qopt).',
        'Public Good Market Demand: Sum individual Marginal Benefits VERTICALLY at each quantity.',
        'Gini Coefficient = Area A / (Area A + Area B), ranging from 0 (perfect equality) to 1 (complete inequality).',
      ],
      decisionRules: [
        'When property rights are clear and negotiation costs are near zero -> private bargaining solves externalities (Coase Theorem).',
        'When a P = MC price ceiling is imposed on a single-price monopoly -> output INCREASES and DWL disappears.',
        'When post-tax Lorenz curve shifts inward toward the 45-degree line -> Gini falls and inequality narrows.',
      ],
      cautions: [
        'Lump-sum taxes do NOT internalize negative externalities because they leave MPC and short-run output unchanged.',
        'Not every government-run service is a pure economic public good—check rivalry and excludability directly.',
        'A uniform percentage retail sales tax is REGRESSIVE with respect to income, not proportional.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = MICRO_UNITS[spec.unit - 1];
    return {
      id: `ap-micro-reference-${String(spec.unit).padStart(2, '0')}`,
      domainId: unit.id,
      domainLabel: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklistLabel: 'Before answering',
      formulasLabel: 'Core equations & frameworks',
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      originalStudyAid: true,
      officialExamReference: false,
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const rawTerms = [
    // Unit 1
    { unit: 1, sec: 1, term: 'Allocative efficiency', aliases: ['social optimum'], definition: 'Resource allocation producing the exact mix of goods most valued by society, occurring where marginal benefit equals marginal cost (P = MC or MSB = MSC).' },
    { unit: 1, sec: 2, term: 'Comparative advantage', aliases: ['lowest opportunity cost'], definition: 'Ability of a person, firm, or country to produce a good at a lower opportunity cost than rivals, enabling mutually beneficial specialization and trade.' },
    { unit: 1, sec: 3, term: 'Sunk cost', aliases: ['irrecoverable past outlay'], definition: 'Cost already incurred and impossible to recover, which rational forward-looking microeconomic decision-makers exclude from marginal cost-benefit analysis.' },
    { unit: 1, sec: 3, term: 'Utility-maximizing rule', aliases: ['equimarginal principle'], definition: 'Consumer optimization condition requiring equal marginal utility per dollar across all purchased goods (MUx / Px = MUy / Py) while exhausting the budget.' },
    // Unit 2
    { unit: 2, sec: 2, term: 'Price elasticity of demand (PED)', aliases: ['demand elasticity'], definition: 'Absolute ratio of percentage change in quantity demanded to percentage change in price, governing consumer responsiveness and the Total Revenue test.' },
    { unit: 2, sec: 2, term: 'Cross-price elasticity (XED)', aliases: ['substitute-complement elasticity'], definition: 'Percentage change in quantity demanded of Good B divided by percentage change in price of Good A: positive for substitutes and negative for complements.' },
    { unit: 2, sec: 3, term: 'Tax incidence', aliases: ['economic tax burden'], definition: 'Distribution of a per-unit tax burden between buyers and sellers determined strictly by relative elasticities, with the more inelastic side paying the larger share.' },
    { unit: 2, sec: 3, term: 'Deadweight loss (DWL)', aliases: ['excess burden'], definition: 'Net loss in total economic surplus (CS + PS) occurring when taxes, tariffs, controls, market power, or externalities prevent mutually beneficial trades.' },
    // Unit 3
    { unit: 3, sec: 1, term: 'Law of diminishing marginal returns', aliases: ['diminishing marginal product'], definition: 'Short-run production principle stating that adding successive variable inputs to fixed capital eventually causes marginal product to decline and marginal cost to rise.' },
    { unit: 3, sec: 2, term: 'Economies of scale', aliases: ['falling LRATC'], definition: 'Long-run cost advantage occurring when expanding all production inputs proportionally lowers Long-Run Average Total Cost through specialization and bulk technology.' },
    { unit: 3, sec: 2, term: 'Normal profit', aliases: ['zero economic profit'], definition: 'Minimum accounting profit required to cover all explicit and implicit opportunity costs, yielding zero economic profit and zero incentive to enter or exit.' },
    { unit: 3, sec: 3, term: 'Short-run shutdown point', aliases: ['P equals min AVC'], definition: 'Price threshold equal to minimum Average Variable Cost below which a firm minimizes short-run losses by halting production (Q = 0) and losing only TFC.' },
    // Unit 4
    { unit: 4, sec: 1, term: 'Natural monopoly', aliases: ['scale-economy monopoly'], definition: 'Industry where continuous economies of scale allow one single firm to supply entire market demand at lower ATC than two or more competing firms.' },
    { unit: 4, sec: 2, term: 'Perfect price discrimination', aliases: ['first-degree price discrimination'], definition: 'Pricing strategy charging every buyer their exact maximum willingness to pay, expanding output to P = MC, eliminating DWL, and transferring all CS to profit.' },
    { unit: 4, sec: 2, term: 'Excess capacity', aliases: ['monopolistic competition gap'], definition: 'Difference between a monopolistically competitive firm long-run output (where D is tangent to falling ATC) and the larger output minimizing ATC.' },
    { unit: 4, sec: 3, term: 'Nash equilibrium', aliases: ['strategic equilibrium'], definition: 'Outcome in a game-theory payoff matrix from which no player can raise their payoff by unilaterally switching strategies given rival actions.' },
    // Unit 5
    { unit: 5, sec: 1, term: 'Marginal revenue product (MRP)', aliases: ['value of marginal product'], definition: 'Additional total revenue generated by hiring one more unit of a factor input (MP x P for competitive output sellers), forming the firm factor demand curve.' },
    { unit: 5, sec: 2, term: 'Least-cost input combination', aliases: ['cost-minimizing input rule'], definition: 'Production rule stating that a firm minimizes total cost for a given output when marginal product per dollar equalizes across inputs (MPL / PL = MPK / PK).' },
    { unit: 5, sec: 3, term: 'Monopsony', aliases: ['single labor buyer'], definition: 'Factor market dominated by a single major buyer facing upward-sloping labor supply where Marginal Factor Cost exceeds wage (MFC > W), depressing wages and hiring.' },
    { unit: 5, sec: 3, term: 'Marginal factor cost (MFC)', aliases: ['marginal resource cost'], definition: 'Change in total factor cost from hiring one additional unit of an input, exceeding the market wage in a monopsony because earlier hires also receive raises.' },
    // Unit 6
    { unit: 6, sec: 1, term: 'Pigouvian tax', aliases: ['corrective externality tax'], definition: 'Per-unit excise tax set equal to marginal external cost (MSC - MPC) at socially optimal output to internalize a negative externality and eliminate DWL.' },
    { unit: 6, sec: 1, term: 'Coase theorem', aliases: ['private externality bargaining'], definition: 'Proposition that private parties can negotiate an efficient resolution to an externality regardless of initial property-right assignment if rights are clear and transaction costs are low.' },
    { unit: 6, sec: 2, term: 'Free-rider problem', aliases: ['public-good underprovision'], definition: 'Market failure in which non-excludability lets individuals enjoy a pure public good without paying, causing private markets to underprovide it.' },
    { unit: 6, sec: 3, term: 'Gini coefficient', aliases: ['Lorenz inequality index'], definition: 'Summary measure of income inequality derived from the Lorenz curve, ranging from 0 (perfect equality along the 45-degree diagonal) to 1 (complete concentration).' },
  ];

  return rawTerms.map((entry, idx) => {
    const chapter = chapters[entry.unit - 1];
    const section = chapter.sections[entry.sec - 1];
    return {
      id: `ap-micro-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      aliases: entry.aliases,
      chapterIds: [chapter.id],
      domainIds: [chapter.domainId],
      linkage: {
        occurrences: [
          {
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            domainId: chapter.domainId,
            domain: chapter.title,
            sectionId: section.id,
            sectionHeading: section.heading,
            occurrences: 1,
          },
        ],
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(entry.unit),
    };
  });
}

function buildMisconceptions(items) {
  const byUnit = (unitNums) => items.filter((item) => unitNums.includes(Number(item.id.match(/-u(\d+)-/)[1]))).slice(0, 12).map((item) => item.id);

  const specs = [
    {
      slug: 'marginal-utility-and-sunk-costs',
      label: 'Raw MU Comparison & Sunk-Cost Fallacy',
      description: 'Learners equalize raw marginal utilities (MUx = MUy) instead of marginal utility per dollar (MUx/Px = MUy/Py), or factor nonrefundable sunk costs into forward marginal decisions.',
      remediationMove: 'Always divide MU by Price for every good first, buy more of the HIGHER MU/P good, and cross out irrecoverable sunk costs immediately.',
      title: 'Securing Consumer Equimarginal Choice and Sunk-Cost Boundaries',
      recognitionCue: 'You bought more of the good with higher raw MU despite a higher price, or stayed in an activity solely to "get your money worth" from a prepaid ticket.',
      repairQuestion: 'Which choice delivers higher marginal benefit per dollar right now after ignoring already-spent sunk costs?',
      units: [1],
    },
    {
      slug: 'elasticity-slope-and-tax-incidence',
      label: 'Equating Slope with Elasticity & Statutory Tax Burden',
      description: 'Learners assume constant slope means constant elasticity along a straight-line demand curve, drop negative signs on XED/YED, or believe whoever legally remits an excise tax bears its economic burden.',
      remediationMove: 'Map linear demand elasticity (Upper = Elastic, Midpoint = Unit/Max TR, Lower = Inelastic), keep signs on XED/YED, and assign heavier tax burden to the steeper/more inelastic curve.',
      title: 'Mastering Elasticity Signs, Total Revenue Test, and Tax Incidence',
      recognitionCue: 'You said elasticity is constant on a straight line, claimed a price hike always raises revenue, or assigned 100% of a tax to sellers just because they remit the check.',
      repairQuestion: 'Is the market on the elastic or inelastic range, what does the sign of XED/YED indicate, and which curve is steeper (more inelastic)?',
      units: [2],
    },
    {
      slug: 'fixed-cost-mc-and-shutdown',
      label: 'Shifting MC on Fixed Costs & Shutting Down Whenever P < ATC',
      description: 'Learners shift Marginal Cost when a lump-sum fixed fee rises, or tell a competitive firm to shut down immediately whenever it earns a short-run economic loss (P < ATC) instead of checking P < AVC.',
      remediationMove: 'Apply the two-check cost test: fixed fee changes shift AFC/ATC ONLY (never MC or AVC); stay open in the short run whenever P >= AVC even if P < ATC.',
      title: 'Separating Fixed vs. Variable Cost Shifts and Short-Run Shutdown Rules',
      recognitionCue: 'You shifted MC upward after a flat business license tax, or shut down a firm with P = $34, AVC = $30, and ATC = $40.',
      repairQuestion: 'Does the cost vary with output Q (variable/MC) or stay flat (fixed/ATC only), and does price still exceed AVC?',
      units: [3],
    },
    {
      slug: 'monopoly-price-pd-and-matrix',
      label: 'Monopoly Price at MR=MC, Price Discrimination DWL & Matrix Directions',
      description: 'Learners read monopoly price off the MR = MC intersection instead of Demand, assume perfect price discrimination raises DWL, or compare Row player payoffs horizontally instead of vertically.',
      remediationMove: 'Go UP from MR = MC to Demand for Pm; remember 1st-degree PD gives DWL = 0 and CS = 0; underline Row best choices VERTICALLY and Column best choices HORIZONTALLY.',
      title: 'Eliminating Imperfect-Competition Graph and Game-Theory Matrix Traps',
      recognitionCue: 'You set monopoly price equal to MC, predicted higher DWL under perfect price discrimination, or picked the cooperative cell as Nash Equilibrium despite a unilateral cheat incentive.',
      repairQuestion: 'Did I read up to Demand for Pm, and did I check both players unilateral deviation incentives cell by cell?',
      units: [4],
    },
    {
      slug: 'least-cost-and-monopsony-wage',
      label: 'Raw MP Input Mix & Reading Monopsony Wage Off MRP = MFC',
      description: 'Learners compare raw MPL vs. MPK without dividing by input prices, shift labor demand on wage changes, or read the monopsony wage at MRP = MFC instead of dropping down to the labor supply curve.',
      remediationMove: 'Compute MP / Price for each input and expand the higher ratio; on a monopsony graph, find L at MRP = MFC and drop straight DOWN to Supply for Wm.',
      title: 'Correcting Factor-Market Least-Cost Ratios and Monopsony Wage Markdowns',
      recognitionCue: 'You hired more capital simply because MPK > MPL without dividing by PK, or set the monopsony wage equal to MFC instead of Supply.',
      repairQuestion: 'Which input delivers more marginal product per dollar, and did I drop down to the Supply curve to read the monopsony wage?',
      units: [5],
    },
    {
      slug: 'externality-lump-sum-and-regressive',
      label: 'Lump-Sum Pollution Taxes, Public-Good Myths & Regressive Sales Taxes',
      description: 'Learners prescribe lump-sum taxes for externalities, call any government facility a pure public good, or classify uniform retail sales taxes as proportional rather than regressive with respect to income.',
      remediationMove: 'Fix externalities with PER-UNIT taxes (= MEC) or subsidies (= MEB); test Rivalry + Excludability; compute Tax / Income at low vs. high income to identify regressive sales taxes.',
      title: 'Securing Externality Corrections, Public Good Criteria, and Tax Equity',
      recognitionCue: 'You used a lump-sum fee to cut factory pollution, summed public-good demand horizontally, or called an 8% sales tax proportional with respect to income.',
      repairQuestion: 'Does the tax change marginal private cost per unit, is the good both non-rival and non-excludable, and how does tax/income change as income rises?',
      units: [6],
    },
  ];

  const misconceptionFamilies = specs.map((spec) => ({
    id: `ap-micro-mf-${spec.slug}`,
    label: spec.label,
    description: spec.description,
    remediationMove: spec.remediationMove,
    remediationPlaybookId: `ap-micro-pb-${spec.slug}`,
    itemIds: byUnit(spec.units),
  }));

  const misconceptionRemediationPlaybooks = specs.map((spec) => ({
    id: `ap-micro-pb-${spec.slug}`,
    familyId: `ap-micro-mf-${spec.slug}`,
    familyLabel: spec.label,
    title: spec.title,
    recognitionCue: spec.recognitionCue,
    repairQuestion: spec.repairQuestion,
    stages: [
      {
        order: 1,
        id: 'recognize',
        label: 'Recognize',
        instruction: `Inspect the missed prompt and flag the exact wording or graphical trap behind "${spec.label}" before rereading the options.`,
        requiredOutput: 'A two-line note identifying the tempting distractor clue and the microeconomic rule or boundary it violated.',
      },
      {
        order: 2,
        id: 'repair',
        label: 'Repair',
        instruction: spec.remediationMove,
        requiredOutput: 'A written step-by-step correction showing exact marginal ratios, surplus triangles, or graph points.',
      },
      {
        order: 3,
        id: 'practice',
        label: 'Targeted practice',
        instruction: 'Work two contrasting AP Microeconomics scenarios side by side (e.g., short run vs. long run, or competitive vs. market power) and disqualify every wrong choice.',
        requiredOutput: 'Two annotated solutions naming the winning marginal rule and explaining why all three distractors fail.',
      },
      {
        order: 4,
        id: 'retry',
        label: 'Retry & transfer',
        instruction: 'Re-attempt the missed item and solve an unfamiliar item from the same misconception family without notes.',
        requiredOutput: 'Accurate answers on both items paired with a one-sentence verification rule.',
      },
    ],
    status: 'internal-remediation-playbook',
    reviewStatus: 'source-reviewed-editorial-pass',
    releaseEligible: false,
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildMicroWorkshops() {
  const specs = [
    {
      unit: 1, topicIds: ['1.4', '1.5', '1.6'], taskType: 'FRQ Short: Consumer Choice & Comparative Advantage',
      title: 'Optimize a consumer budget with MU/P and determine input-table comparative advantage',
      prompt: 'Plan an analytical microeconomics response solving a two-good utility-maximization problem and verifying comparative advantage from an input-hours table. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: Maya has an exact weekly budget of $26 to spend on smoothies ($4 each) and protein bowls ($6 each). For her current bundle, the last smoothie yields MU = 24 utils and the last bowl yields MU = 36 utils, while a 4th bowl would yield 30 utils. Separately, Studio Alpha needs 10 hours per desk and 5 hours per lamp, while Studio Beta needs 12 hours per desk and 4 hours per lamp.',
      taskParts: [
        'Calculate MU/P for both smoothies and protein bowls at Maya current bundle and verify whether she has maximized total utility (explaining what happens if smoothie price drops to $3).',
        'Using the input-hours table, compute each studio opportunity cost of 1 desk and identify which studio holds comparative advantage in desks versus lamps.',
        'Specify a mutually beneficial terms-of-trade ratio between desks and lamps and explain why a prepaid $50 nonrefundable studio tour fee is irrelevant to future production choices.',
      ],
      planningFrame: [
        { label: 'MU/P Check', guidance: 'Compute 24/$4 = 6 utils/$ for smoothies and 36/$6 = 6 utils/$ for bowls -> equalized! If P_smoothie drops to $3, 24/$3 = 8 > 6 so buy MORE smoothies.' },
        { label: 'Input Formula', guidance: 'Confirm table shows HOURS REQUIRED (input), so apply Input Over: Alpha 1 desk = 10/5 = 2 lamps; Beta 1 desk = 12/4 = 3 lamps.' },
        { label: 'Specialization', guidance: 'Assign desks to Alpha (2 < 3) and lamps to Beta (1/3 < 1/2); select terms of trade strictly between 2 and 3 (e.g., 1 desk = 2.5 lamps).' },
        { label: 'Sunk Cost', guidance: 'Identify the $50 nonrefundable tour fee as an irrecoverable sunk cost that does not enter forward marginal cost.' },
      ],
      successCriteria: [
        'Verifies MUx/Px = MUy/Py = 6 utils/$ at the initial bundle and correctly predicts buying more smoothies when smoothie price falls to $3.',
        'Applies the input-table opportunity cost rule correctly (Alpha = 2 lamps/desk, Beta = 3 lamps/desk) without inverting ratios.',
        'Chooses a terms-of-trade ratio strictly inside (2, 3) lamps per desk and proves both studios gain.',
        'Clearly explains why sunk costs are excluded from marginal cost-benefit optimization.',
      ],
      commonPitfalls: [
        'Saying Maya should buy more bowls simply because raw MU of bowls (36) exceeds smoothies (24).',
        'Applying the output-table rule (5/10 = 0.5) to an input-hours table and reversing comparative advantage.',
        'Picking a trade ratio outside (2, 3) such as 1 desk = 3.5 lamps.',
        'Including the nonrefundable $50 tour fee inside marginal production costs.',
      ],
      sampleOutline: [
        'Consumer choice: Smoothies yield 24/$4 = 6 utils/$ and bowls yield 36/$6 = 6 utils/$, maximizing utility at the current bundle; if smoothie price drops to $3 (8 utils/$ > 6), Maya buys more smoothies.',
        'Comparative advantage: Input rule gives Alpha 10/5 = 2 lamps/desk and Beta 12/4 = 3 lamps/desk; Alpha specializes in desks, Beta in lamps, trading at 1 desk = 2.5 lamps.',
        'Sunk cost boundary: The $50 nonrefundable fee cannot be recovered regardless of future output, so marginal production choices compare only future MB against future MC.',
      ],
    },
    {
      unit: 2, topicIds: ['2.3', '2.6', '2.8', '2.9'], taskType: 'FRQ Long: Elasticity, Excise Tax Incidence, DWL & Tariff Welfare',
      title: 'Quantify CS, PS, per-unit tax incidence, deadweight loss, and trade tariff revenue',
      prompt: 'Plan a complete welfare-analysis outline calculating pre-tax surpluses, post-tax buyer and seller incidence, tax revenue, deadweight loss, and tariff effects. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: A competitive regional widget market has a linear demand curve with vertical intercept $30 and a linear supply curve with vertical intercept $2, intersecting at equilibrium P* = $10 and Q* = 40 units. The state levies a $6 per-unit excise tax on sellers, reducing quantity traded to 30 units, raising the buyer price to $14, and lowering the seller net price to $8.',
      taskParts: [
        'Calculate pre-tax Consumer Surplus (CS) and Producer Surplus (PS) in dollars using the triangle area formula.',
        'Calculate government tax revenue, post-tax deadweight loss (DWL), and the exact dollar and percentage tax burden borne by buyers versus sellers (stating which curve is more inelastic).',
        'Explain why shifting legal tax remittance from sellers to buyers leaves economic tax incidence unchanged, and explain how a $4 per-unit tariff cutting imports to 40 units differs from free trade.',
      ],
      planningFrame: [
        { label: 'Pre-Tax Surplus', guidance: 'CS = 0.5 x 40 x ($30 - $10) = $400; PS = 0.5 x 40 x ($10 - $2) = $160; Total Surplus = $560.' },
        { label: 'Tax Wedge & DWL', guidance: 'Tax Revenue = $6 x 30 = $180; DWL = 0.5 x $6 x (40 - 30) = $30.' },
        { label: 'Incidence Check', guidance: 'Buyers pay $14 - $10 = $4/unit (66.7%); sellers bear $10 - $8 = $2/unit (33.3%) -> demand is more inelastic than supply.' },
        { label: 'Legal & Tariff', guidance: 'Statutory collection does not alter relative elasticities; a $4 tariff on 40 imports raises $160 tariff revenue yet creates two DWL triangles lowering net domestic surplus.' },
      ],
      successCriteria: [
        'Computes exact pre-tax CS = $400 and PS = $160 with explicit base and height values.',
        'Computes exact Tax Revenue = $180 and DWL = $30 from the $6 wedge and 10 lost units.',
        'Correctly calculates buyer share ($4 = 66.7%) vs. seller share ($2 = 33.3%) and links heavier buyer burden to relatively more inelastic demand.',
        'Explains statutory invariance of tax incidence and identifies tariff revenue ($160) plus the two DWL triangles.',
      ],
      commonPitfalls: [
        'Multiplying the $6 tax by the pre-tax quantity (40 -> $240) instead of post-tax quantity (30 -> $180).',
        'Forgetting the 0.5 factor on the DWL triangle ($6 x 10 = $60 instead of $30).',
        'Claiming sellers bear 100% of the tax simply because the statute levies it on sellers.',
        'Claiming a protective tariff increases total domestic economic surplus.',
      ],
      sampleOutline: [
        'Pre-tax welfare: CS = 0.5 x 40 x 20 = $400; PS = 0.5 x 40 x 8 = $160 (total surplus = $560, zero DWL).',
        'Tax outcomes: Tax revenue = $6 x 30 = $180; DWL = 0.5 x $6 x 10 = $30. Buyers pay $4 (66.7%) vs. sellers $2 (33.3%) because demand is relatively more inelastic than supply.',
        'Remittance & tariff: Moving statutory collection to buyers leaves buyer/seller incidence identical ($14/$8); a $4 tariff on 40 imports collects $160 revenue while creating production and consumption DWL triangles.',
      ],
    },
    {
      unit: 3, topicIds: ['3.2', '3.5', '3.6', '3.7'], taskType: 'FRQ Long: Short-Run Cost Schedules & Side-by-Side Perfect Competition',
      title: 'Evaluate shutdown vs. production and trace constant-cost long-run competitive exit',
      prompt: 'Plan a full side-by-side Perfect Competition analysis diagnosing a short-run loss, verifying the shutdown boundary, and tracing long-run exit back to productive and allocative efficiency. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: GreenLeaf Farms operates in a constant-cost perfectly competitive organic basil market. At its profit-maximizing output Q = 20 crates where MR = MC, Total Fixed Cost is $200, Total Variable Cost is $600 (AVC = $30, ATC = $40), and the current market price drops to $34 per crate.',
      taskParts: [
        'Calculate GreenLeaf Farms Total Cost, Total Revenue, and short-run economic profit or loss at Q = 20, and prove mathematically whether the farm should produce or shut down in the short run.',
        'Determine the exact price threshold below which GreenLeaf Farms would immediately shut down in the short run and calculate its loss if market price plunged to $28.',
        'Describe side-by-side market and firm graphs showing how this constant-cost industry adjusts in the long run, identifying the final equilibrium price, firm profit, and both efficiency conditions.',
      ],
      planningFrame: [
        { label: 'Short-Run Math', guidance: 'TR = $34 x 20 = $680; TC = $200 + $600 = $800 -> Economic Loss = -$120; since P ($34) > AVC ($30), -$120 beats shutdown loss (-$200 TFC) -> PRODUCE.' },
        { label: 'Shutdown Point', guidance: 'Shutdown triggers below min AVC ($30); at P = $28 (< $30), producing loses -$240 whereas shutting down loses only -$200 TFC -> SHUT DOWN.' },
        { label: 'Long-Run Exit', guidance: 'Short-run losses cause firms to exit -> Market Supply shifts LEFT -> Market Price rises -> Firm horizontal P = MR = D = AR rises to min ATC.' },
        { label: 'Efficiency', guidance: 'At final long-run equilibrium, economic profit = $0 (normal profit), P = min ATC (productive efficiency), and P = MC (allocative efficiency).' },
      ],
      successCriteria: [
        'Computes TC = $800, TR = $680, and -$120 short-run loss, proving why staying open saves $80 compared with shutting down (-$200 TFC).',
        'Correctly identifies P < AVC ($30) as the shutdown rule and shows -$240 vs. -$200 loss at P = $28.',
        'Traces long-run exit shifting market supply leftward until price rises to minimum ATC and economic profit reaches $0.',
        'Explicitly verifies both productive efficiency (P = min ATC) and allocative efficiency (P = MC) in long-run equilibrium.',
      ],
      commonPitfalls: [
        'Advising the farm to shut down at P = $34 simply because P < ATC ($40) yields a loss.',
        'Claiming shutting down produces $0 loss by forgetting sunk Total Fixed Cost (-$200).',
        'Shifting market demand instead of market supply during long-run firm exit.',
        'Confusing zero economic profit with financial insolvency.',
      ],
      sampleOutline: [
        'Short-run at $34: TR = $680, TC = $800, loss = -$120. Because P ($34) > AVC ($30), staying open covers all variable costs plus $80 toward fixed costs, beating the -$200 shutdown loss.',
        'Shutdown test: Shut down whenever P < min AVC ($30). At P = $28, producing loses -$240 vs. -$200 shutdown loss, so shutting down (Q = 0) minimizes loss.',
        'Long-run equilibrium: Persistent losses drive exit, shifting market supply left until P rises to min ATC; remaining firms earn zero economic profit with both productive (P = min ATC) and allocative (P = MC) efficiency.',
      ],
    },
    {
      unit: 4, topicIds: ['4.2', '4.3', '4.5'], taskType: 'FRQ Long: Single-Price Monopoly, Regulation & 2x2 Oligopoly Game Theory',
      title: 'Solve monopoly profit, DWL, natural-monopoly regulation, and a 2x2 Nash Equilibrium',
      prompt: 'Plan an imperfect-competition FRQ solution analyzing a single-price monopoly, natural-monopoly regulation, and a two-firm oligopoly payoff matrix. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: MetroFiber is an unregulated single-price monopoly. At Qm = 50 subscribers where MR = MC = $8, its Demand curve shows Pm = $18 and ATC = $11, while Demand intersects MC at Qpc = 80. Separately, two rival parcel carriers (Swift and Rapid) choose between Standard and Express pricing: (Standard, Standard) pays ($50, $50); (Express, Standard) pays ($70, $20); (Standard, Express) pays ($20, $70); (Express, Express) pays ($30, $30).',
      taskParts: [
        'Calculate MetroFiber short-run economic profit and Deadweight Loss (DWL), and explain why a profit-maximizing single-price monopoly never operates on the inelastic region of demand.',
        'Contrast what happens to MetroFiber output, DWL, and Consumer Surplus if it switches to perfect first-degree price discrimination versus if regulators enforce socially optimal pricing (P = MC) on a natural monopoly.',
        'Identify each carrier dominant strategy and the unique Nash Equilibrium in the Swift-Rapid payoff matrix, then explain how a $25 per-firm Express surcharge alters the Nash Equilibrium.',
      ],
      planningFrame: [
        { label: 'Monopoly Math', guidance: 'Profit = ($18 - $11) x 50 = $350; DWL = 0.5 x ($18 - $8) x (80 - 50) = $150; elastic region required because MR = MC > 0.' },
        { label: 'PD vs. Reg', guidance: 'Perfect PD: Q -> 80, DWL -> $0, CS -> $0, profit rises. Natural monopoly P = MC regulation: Q -> Qopt, DWL -> $0, CS rises, needs lump-sum subsidy (MC < ATC).' },
        { label: 'Matrix Solve', guidance: 'Underline vertically for Swift (70>50, 30>20 -> Express dominant) and horizontally for Rapid (70>50, 30>20 -> Express dominant) -> Nash = (Express, Express) at ($30, $30).' },
        { label: 'Policy Shift', guidance: 'Subtract $25 from every Express payoff: (Express, Standard) becomes $45 < $50 and (Express, Express) becomes $5 < $20 -> Standard becomes dominant -> Nash shifts to (Standard, Standard).' },
      ],
      successCriteria: [
        'Computes exact monopoly profit = $350 and DWL = $150 and explains MR = MC > 0 requires elastic demand.',
        'Contrasts CS = $0 under perfect price discrimination against higher CS plus lump-sum subsidy under natural-monopoly P = MC regulation.',
        'Identifies Express as dominant for both carriers and (Express, Express) as the initial Prisoner Dilemma Nash Equilibrium.',
        'Recalculates payoffs cleanly after the $25 Express surcharge to prove (Standard, Standard) becomes the new Nash Equilibrium.',
      ],
      commonPitfalls: [
        'Using MC = $8 as monopoly price instead of reading up to Demand Pm = $18.',
        'Claiming perfect price discrimination increases Consumer Surplus or creates more DWL.',
        'Calling cooperative (Standard, Standard) the initial Nash Equilibrium because $50 > $30.',
        'Comparing Row payoffs horizontally instead of vertically when checking dominant strategies.',
      ],
      sampleOutline: [
        'Monopoly: Profit = ($18 - $11) x 50 = $350; DWL = 0.5 x ($18 - $8) x 30 = $150. Because MC > 0, MR = MC must occur where MR > 0 (the elastic portion of demand).',
        'PD vs. natural monopoly: Perfect PD expands Q to 80 and sets DWL = $0 and CS = $0; P = MC regulation on a natural monopoly also eliminates DWL while boosting CS, requiring a lump-sum subsidy because MC < ATC.',
        'Game theory: Express dominates Standard for both ($70>$50, $30>$20), yielding Nash (Express, Express) at ($30, $30). A $25 Express surcharge cuts Express payoffs to $45 and $5, making (Standard, Standard) the new Nash Equilibrium.',
      ],
    },
    {
      unit: 5, topicIds: ['5.1', '5.3', '5.4'], taskType: 'FRQ Short: Competitive Factor Hiring, Least-Cost Mix & Monopsony',
      title: 'Apply MRP = MRC, least-cost MPL/PL = MPK/PK, and monopsony MFC > W',
      prompt: 'Plan a factor-markets analytical response covering competitive MRP hiring, two-input cost minimization, and monopsony wage markdowns with minimum wages. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: ClearView Optics sells lenses competitively at $5 each and hires technicians in a competitive labor market at $60 per day; its 5th technician adds 12 lenses/day while its 6th adds 9 lenses/day. Separately, ClearView currently uses labor (MPL = 30, PL = $15) and optical lathes (MPK = 60, PK = $30). In a neighboring isolated town, a single monopsony hospital pays $12/hr for 4 nurses and must pay $14/hr to all 5 nurses to hire a 5th nurse.',
      taskParts: [
        'Calculate MRP of the 5th and 6th technicians at ClearView Optics and determine the exact profit-maximizing number of technicians to hire.',
        'Verify whether ClearView Optics is operating at its least-cost combination of labor and optical lathes, and explain what adjustment is required if lathe rental rises to $60.',
        'Calculate the monopsony hospital Marginal Factor Cost (MFC) of the 5th nurse, explain why MFC exceeds the wage, and explain how a moderate minimum wage can raise both hospital wages and hiring.',
      ],
      planningFrame: [
        { label: 'MRP Hiring', guidance: '5th MRP = 12 x $5 = $60 (= W -> HIRE); 6th MRP = 9 x $5 = $45 (< $60 -> DO NOT HIRE); profit-maximizing L = 5.' },
        { label: 'Least-Cost Rule', guidance: 'Initially MPL/PL = 30/$15 = 2 and MPK/PK = 60/$30 = 2 (least-cost achieved!). If PK rises to $60, MPK/PK drops to 1 < 2 -> hire MORE labor and LESS capital.' },
        { label: 'Monopsony MFC', guidance: 'TLC(4) = 4 x $12 = $48; TLC(5) = 5 x $14 = $70 -> MFC(5th) = $70 - $48 = $22 > $14 because prior 4 nurses get a $2 raise ($8).' },
        { label: 'Min Wage Effect', guidance: 'A minimum wage between monopsony Wm and competitive W* makes MFC horizontal at Wmin over that range, expanding BOTH wage and employment.' },
      ],
      successCriteria: [
        'Computes MRP(5) = $60 and MRP(6) = $45 and selects exactly 5 technicians via MRP = MRC.',
        'Proves MPL/PL = MPK/PK = 2 initially and prescribes substituting toward MORE labor and LESS capital if PK rises to $60.',
        'Computes exact monopsony MFC = $22/hr and explains the wage-raise spillover onto previously hired workers.',
        'Accurately explains why a carefully placed minimum wage raises BOTH wage and employment in a monopsony.',
      ],
      commonPitfalls: [
        'Hiring the 6th technician because marginal physical product (9 lenses) is still positive.',
        'Claiming ClearView should rent more lathes initially because MPK (60) exceeds MPL (30).',
        'Reporting monopsony MFC of the 5th nurse as $14 instead of $22.',
        'Claiming every binding minimum wage always causes unemployment in a monopsony.',
      ],
      sampleOutline: [
        'Competitive hiring: MRP(5) = 12 x $5 = $60 = W (hire 5th); MRP(6) = 9 x $5 = $45 < $60 (stop at 5 technicians).',
        'Least-cost inputs: MPL/PL = 30/$15 = 2 = MPK/PK = 60/$30 confirms least cost; if PK rises to $60 (MPK/PK = 1 < 2), hire more labor and rent fewer lathes.',
        'Monopsony: MFC(5) = (5 x $14) - (4 x $12) = $22 > $14 because raising the wage applies to all 4 prior nurses; a minimum wage between Wm and W* flattens MFC and boosts both wages and hiring.',
      ],
    },
    {
      unit: 6, topicIds: ['6.2', '6.3', '6.5'], taskType: 'FRQ Short: Negative Externalities, Pigouvian Taxes, Public Goods & Lorenz/Gini',
      title: 'Correct pollution DWL with a Pigouvian tax and evaluate public goods and tax equity',
      prompt: 'Plan an integrated Unit 6 market-failure response quantifying negative externality DWL and Pigouvian taxation, classifying public goods, and analyzing Lorenz/Gini inequality shifts. Planning exercise only; not an official AP prompt or scored rubric.',
      stimulus: 'Original synthetic scenario: Unregulated cement production creates sulfur emissions such that Marginal Social Cost ($26/ton) exceeds Marginal Private Cost ($18/ton) by a constant $8/ton. The unregulated market produces 100 tons whereas MSB = MSC occurs at 75 tons. Separately, a state evaluates funding a non-rival, non-excludable flood-warning siren network via either a progressive income tax or an 8% flat retail sales tax.',
      taskParts: [
        'Calculate the unregulated Deadweight Loss (DWL) from cement overproduction, identify the exact per-unit Pigouvian tax needed to restore 75 tons, and explain why a lump-sum pollution fee fails to reduce short-run output.',
        'Explain why private markets underprovide the flood-warning siren network and describe how economists sum individual marginal benefits to determine socially optimal siren quantity.',
        'Compare how financing the sirens via a progressive income tax versus an 8% flat retail sales tax affects the post-tax Lorenz curve and Gini coefficient.',
      ],
      planningFrame: [
        { label: 'Externality Math', guidance: 'MEC = $26 - $18 = $8/ton; overproduction = 100 - 75 = 25 tons; DWL = 0.5 x $8 x 25 = $100; optimal Pigouvian tax = $8 per ton.' },
        { label: 'Lump-Sum Boundary', guidance: 'A lump-sum fee shifts fixed cost/ATC only without shifting MPC upward to MSC, leaving short-run profit-maximizing output stuck at 100 tons.' },
        { label: 'Public Good', guidance: 'Non-rival + non-excludable -> free-rider problem -> private underprovision; find optimal quantity by summing individual MBs VERTICALLY to equal MC.' },
        { label: 'Equity & Lorenz', guidance: 'Progressive income tax shifts post-tax Lorenz INWARD (Gini falls); flat 8% sales tax is REGRESSIVE with respect to income, bowing Lorenz OUTWARD (Gini rises).' },
      ],
      successCriteria: [
        'Computes exact DWL = $100 and optimal per-unit Pigouvian tax = $8/ton, pointing the DWL triangle toward Qopt = 75.',
        'Explains clearly why a lump-sum tax fails to shift MPC or reduce short-run pollution output.',
        'Connects non-rivalry and non-excludability to free riding and specifies VERTICAL summation of individual demand curves for public goods.',
        'Accurately classifies the flat 8% retail sales tax as regressive (higher Gini) versus the progressive income tax (lower Gini).',
      ],
      commonPitfalls: [
        'Setting the Pigouvian tax as a lump-sum fee instead of an $8 per-unit excise tax.',
        'Summing public-good marginal benefits horizontally instead of vertically.',
        'Calling a uniform 8% retail sales tax proportional with respect to household income.',
        'Claiming a higher Gini coefficient means more equal income distribution.',
      ],
      sampleOutline: [
        'Externality & Pigouvian tax: Market overproduces 25 tons with $8 external cost -> DWL = 0.5 x $8 x 25 = $100. An $8/ton per-unit tax shifts MPC up to MSC (restoring 75 tons), whereas a lump-sum tax leaves MPC unchanged.',
        'Public good: Non-rival, non-excludable sirens invite free riding; government funds sirens where vertically summed MSB equals MC.',
        'Tax equity: A progressive income tax pulls the Lorenz curve inward toward 45 degrees (lower Gini), whereas a flat 8% sales tax takes a larger income share from low-income shoppers (regressive, higher Gini).',
      ],
    },
  ];

  return specs.map((spec) => {
    const chapterId = `ap-micro-ch-${String(spec.unit).padStart(2, '0')}`;
    return {
      id: `ap-micro-workshop-${String(spec.unit).padStart(2, '0')}`,
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts.slice(),
      planningFrame: spec.planningFrame.map((step) => ({ label: step.label, guidance: step.guidance })),
      successCriteria: spec.successCriteria.slice(),
      commonPitfalls: spec.commonPitfalls.slice(),
      sampleOutline: spec.sampleOutline.slice(),
      unitIds: [spec.unit],
      chapterId,
      topicIds: spec.topicIds.slice(),
      references: unitReferences(spec.unit),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      syntheticStimulus: true,
      expertReviewStatus: 'pending',
      releaseEligible: false,
      rights: {
        secureCollegeBoardContentUsed: false,
        copiedOrRephrasedOfficialPrompt: false,
        copiedOfficialRubric: false,
        originalStimulus: true,
        status: 'pending-independent-rights-review',
      },
      accessibility: {
        textFirst: true,
        linearReadingOrder: true,
        promptPartsIndependentlyNavigable: true,
        visualDependence: false,
        handsFreeContentCompatible: true,
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => ({
      id: secIndex === 0
        ? `ap-micro-card-${String(chIndex + 1).padStart(2, '0')}`
        : `ap-micro-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIndex === 0
        ? chapter.objectives[0]
        : `What core microeconomic principle, formula, or graphical rule governs ${section.heading}?`,
      back: `${(section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '')}.`,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP Microeconomics foundation study card; independent subject-expert review remains pending.',
    }))
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Ignore sunk costs; maximize utility at MUx/Px = MUy/Py (buy MORE of higher MU/P); Input table = Input Over, Output table = Other Over.',
    'Linear demand is elastic up top, unit elastic at midpoint (max TR), inelastic below; Steeper/more inelastic curve always pays more of an excise tax.',
    'MC cuts AVC & ATC at minimums; Fixed fees NEVER shift MC; Shut down ONLY if P < AVC; Long-run PC hits P = min ATC = MC (zero economic profit).',
    'Monopoly: MR = MC -> read UP to D (always elastic); Perfect PD = DWL 0 & CS 0; Matrix: Row vertical, Col horizontal -> double underline = Nash.',
    'Competitive hiring: MRP = W; Least-cost mix: MPL/PL = MPK/PK; Monopsony: MFC > S -> find MRP = MFC -> drop DOWN to S for wage Wm.',
    'Neg ext = MSC > MPC -> overproduce -> Per-unit Tax; Pos ext = MSB > MPB -> underconsume -> Per-unit Subsidy; Public good = non-rival + non-excludable (vertical MB sum).',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-micro-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'reasoning cue',
    title: `${MICRO_UNITS[index].shortLabel}: high-yield reasoning anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP Microeconomics retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = MICRO_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const group = unit.sectionGroups[secIdx];
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-micro-diagnostic-u${unit.number}-s${secIdx + 1}`;
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: group.topics[0],
        topicLabel: section.heading,
        frameworkTopicIds: group.topics.slice(),
        learningObjectiveId: `ap-micro-lo-${group.topics[0].replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation concept check',
            purpose: 'Verify core definitions, marginal principles, and baseline market-structure boundaries.',
            sectionId: section.id,
            itemIds: fIds,
            secureAction: 'Continue to the depth set.',
            needsRepairAction: `Open ${pb.id} at the recognize/repair stage, review ${section.heading}, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-depth`,
            stage: 'depth',
            label: 'Depth and quantitative analysis check',
            purpose: 'Verify elasticity, surplus/DWL, cost-curve, monopoly, matrix, and factor-market calculations.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section data table, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-transfer`,
            stage: 'transfer',
            label: 'Transfer and market-intervention check',
            purpose: 'Apply microeconomic models to unfamiliar policy interventions, regulations, and strategic interactions.',
            sectionId: section.id,
            itemIds: tIds.length ? tIds : secItemIds.slice(-1),
            secureAction: 'Record a reflection and advance to the next section route.',
            needsRepairAction: `Open ${pb.id} at the retry stage and re-check the transfer move for ${section.heading}.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
        ],
        requiredSetOrder: [`${routeId}-foundation`, `${routeId}-depth`, `${routeId}-transfer`],
        misconceptionBoundary: section.commonMisconceptions[0],
        studyMove: section.transferMove,
        remediationPlaybookId: pb.id,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Complete recognize and repair steps, then retry the foundation set.' },
          { signal: 'depth-needs-repair', action: 'Rework the section data table and equations, then retry the depth set.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and marginal optimization check, then retry.' },
          { signal: 'set-secure', action: 'Advance to the next required set; after transfer, choose the next route.' },
        ],
        routingMode: 'learner-controlled-deterministic-formative',
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        psychometricInference: false,
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });

  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = MICRO_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams.find((d) => d.chapterId === chapter.id) || diagrams[0];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-microeconomics-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Move through "${unit.label}" (${unit.shortLabel}) from high-yield quick-reference review and concept flow to worked data analysis, targeted practice, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" step by step with its text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Complete the worked data tables and three inline knowledge checks across "${unit.shortLabel}" without peeking.` },
        { order: 4, id: 'targeted-drill', label: 'Targeted question drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked practice items for "${unit.label}" and verify every marginal rule and surplus calculation.` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and log one concrete check before your next set.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  // Add 2 cumulative mixed-unit sessions (8 total)
  const units1to3Sample = MICRO_UNITS.slice(0, 3).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 5).map((i) => i.id));
  const units4to6Sample = MICRO_UNITS.slice(3, 6).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 5).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-microeconomics-foundation-pilot-session-mixed-01',
      title: 'Units 1-3 Consumer Choice, Elasticity, Tax Welfare & Perfect Competition Synthesis',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave MU/P optimization, PED/XED/YED elasticities, tax incidence/DWL, short-run costs, shutdown rules, and long-run competitive equilibrium in 45 minutes.',
      durationMinutes: 45,
      chapterId: chapters[2].id,
      itemIds: units1to3Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Quick-reference sweep', durationMinutes: 5, action: 'Scan Units 1-3 formula cards: MU/P, elasticity signs, CS/PS/DWL triangles, MC/AVC/ATC, and P < AVC shutdown.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 1-3 without unit labels.' },
        { order: 3, id: 'repair', label: 'Cross-unit review', durationMinutes: 15, action: 'Audit missed elasticity, tax-wedge, and cost-schedule calculations and revisit linked lessons.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-microeconomics-foundation-pilot-session-mixed-02',
      title: 'Units 4-6 Monopoly, Game Theory, Factor Markets & Market Failure Capstone',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave monopoly pricing, 2x2 Nash Equilibrium, competitive/monopsony labor hiring, externalities, public goods, and Lorenz/Gini equity in 45 minutes.',
      durationMinutes: 45,
      chapterId: chapters[5].id,
      itemIds: units4to6Sample,
      steps: [
        { order: 1, id: 'orient', label: 'Quick-reference sweep', durationMinutes: 5, action: 'Review Units 4-6 anchors: MR = MC up to D, underline Nash method, MRP = MRC vs. monopsony MFC > S, and Pigouvian taxes/subsidies.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 4-6, emphasizing market-power and externality efficiency.' },
        { order: 3, id: 'repair', label: 'Capstone FRQ outline', durationMinutes: 15, action: 'Outline one unscored Unit 4 or Unit 6 FRQ workshop and check every DWL triangle vertex.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = MICRO_UNITS[idx];
    return {
      id: `ap-microeconomics-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed checks and sketch the unit microeconomic graph from memory', completionEvidence: `Record one corrected rationale for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve key marginal rules, curve intersections, and efficiency boundaries from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Rework a quantitative calculation or FRQ outline under changed cost or elasticity numbers', completionEvidence: 'State the marginal rule and surplus shift that holds in a new scenario.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Run a mixed-unit practice set and verify misconception traps stay closed', completionEvidence: 'Confirm independent accuracy across interleaved AP Microeconomics market structures.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = MICRO_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-microeconomics-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" (${unit.shortLabel}) across 3 lessons and ${unitItemIds.length} linked practice items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 40).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 40).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging' || i.practiceId === 'SK3' || i.practiceId === 'SK4').slice(0, 40).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-microeconomics-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation marginal rules, elasticities, and cost curves',
      studyMode: 'foundation',
      purpose: 'Build reliable recall across PPC efficiency, consumer MU/P, elasticity definitions, cost curves, and public-good criteria.',
      focus: ['Basic Concepts', 'Supply & Demand', 'Costs & Perfect Comp.'],
      itemIds: foundationalIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-microeconomics-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Applied market structures, tax welfare, and factor markets',
      studyMode: 'depth',
      purpose: 'Strengthen graphical analysis across taxes/tariffs, perfect competition, monopoly, monopolistic competition, and labor hiring.',
      focus: ['Costs & Perfect Comp.', 'Imperfect Competition', 'Factor Markets'],
      itemIds: moderateIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-microeconomics-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Quantitative welfare math, game theory, and policy remedies',
      studyMode: 'transfer',
      purpose: 'Master quantitative AP Microeconomics routines (surplus/DWL, shutdown, monopoly, 2x2 Nash, monopsony MFC, Pigouvian fixes).',
      focus: ['Manipulation', 'Graphing and Visuals', 'Market Failure & Policy'],
      itemIds: challengingIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 60; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-microeconomics-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP Microeconomics Foundation Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: MICRO_UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildMicroWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

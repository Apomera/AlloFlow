#!/usr/bin/env node
'use strict';

// GED Complete Native Study Layers:
// 20 flashcards (back >= 80c), 4 memory aids, 4 quick-reference cards, 30 glossary terms,
// 6 misconception playbooks, 4 unscored GED Extended-Response & Strategy Workshops,
// 20 topic diagnostic routes, 10 study sessions, 4 spaced review plans, 4 unit review routes,
// 3 review ladders, and 3 timed practice forms.

const { GED_DOMAINS, chapterReferences } = require('./ged_complete_blueprint.cjs');

function buildQuickReferenceCards() {
  const specs = [
    {
      title: 'Subject 1: Reasoning Through Language Arts (RLA) — Reading, Editing & Essay',
      formulas: [
        'Clause Joining: `Indep + , FANBOYS + Indep` OR `Indep + ; + Indep` OR `Indep + ; however, + Indep` (never a bare comma!).',
        'Extended Response Scoring: 3 Traits (`Argument & Evidence`, `Organization`, `Conventions`) x `0–2` pts each (`45` minutes total).',
        'Recommended 45-Minute Essay Pacing: `10 min` read/audit both texts -> `28 min` draft 4–5 paragraphs -> `7 min` proofread.',
      ],
      decisionRules: [
        'Central ideas unite ALL major paragraphs; reject choices that copy one isolated detail or use unsupported absolutes (`always`, `never`).',
        'Empirical studies, audited statistics, and representative samples always outweigh personal anecdotes or emotional appeals.',
        'Cross out prepositional phrases (`of...`, `along with...`) before matching a singular or plural subject to its verb.',
        'Place the person or thing performing an introductory `-ing` action immediately after the comma to prevent dangling modifiers.',
        'On the Extended Response, argue **which passage is better supported by evidence**—never write a personal-opinion essay!',
      ],
      cautions: [
        'Do not confuse `its` (possessive) with `it\'s` (`it is`), `whose` with `who\'s`, or `their` with `there`/`they\'re`.',
        'Watch for `post hoc` ("B happened after A, so A caused B") and `straw man` (exaggerating an opponent claim) fallacies.',
      ],
      checklist: [
        'Verify parallel grammatical forms across every `A, B, and C` series and `both X and Y` comparison.',
        'Cite specific evidence from BOTH passages in your Extended Response (proving why one succeeds and why the other falls short).',
      ],
    },
    {
      title: 'Subject 2: Mathematical Reasoning — Number Sense, Algebra, Functions & Geometry',
      formulas: [
        'Percent Change = `(New - Original) / Original * 100%`; Simple Interest `I = P * r * t` (`t` in years); Missing Score = `Mean * n - Known Sum`.',
        'Slope `m = (y2 - y1) / (x2 - x1)`; Slope-Intercept `y = mx + b`; Point-Slope `y - y1 = m(x - x1)`; Quadratic `x = (-b +/- sqrt(b^2 - 4ac)) / (2a)`.',
        'Circle `C = 2*pi*r`, `A = pi*r^2`; Cylinder `V = pi*r^2*h`; Cone `V = (1/3)*pi*r^2*h`; Sphere `V = (4/3)*pi*r^3`; Right Triangle `a^2 + b^2 = c^2`.',
      ],
      decisionRules: [
        'Reverse `<, >, <=, >=` whenever you **multiply or divide** both sides of an inequality by a **negative** number!',
        'Parallel lines have equal slopes (`m1 = m2`); perpendicular lines have **negative reciprocal** slopes (`m_perp = -1 / m`).',
        'A relation is a **function** iff no input `x` repeats with two different outputs `y` (Vertical Line Test).',
        'Halve any given **diameter** (`r = d / 2`) BEFORE substituting into circle, cylinder, cone, or sphere formulas!',
        'Sort data ascending FIRST before finding the median (average the two middle numbers when `n` is even).',
      ],
      cautions: [
        'Always enclose negative numbers in parentheses `(-3)^2 = 9` on a calculator so `-3^2 = -9` does not corrupt quadratic answers!',
        'Translate `"7 less than 3x"` as `3x - 7` (not `7 - 3x`), and update the remaining denominator on without-replacement probability draws.',
      ],
      checklist: [
        'Check units (inches vs feet, months vs years) before applying geometry or simple-interest formulas.',
        'Substitute solved `(x, y)` values back into both system equations to confirm arithmetic accuracy.',
      ],
    },
    {
      title: 'Subject 3: Science — Life Systems, Genetics, Physics Equations & Experimental Inquiry',
      formulas: [
        'Photosynthesis `6CO2 + 6H2O + Light -> C6H12O6 + 6O2` <-> Aerobic Respiration `C6H12O6 + 6O2 -> 6CO2 + 6H2O + ATP`.',
        'Physics: `v = d / t`, `a = (vf - vi) / t`, `F_net = m * a`, `p = m * v`, `W = F * d`, `KE = 0.5 * m * v^2`, `PE = m * g * h`, `v_wave = f * lambda`.',
        'Trophic Pyramid: ~`10%` of energy transfers to the next consumer level (`~90%` lost as metabolic heat); `pH < 7` Acid, `7` Neutral, `> 7` Base.',
      ],
      decisionRules: [
        'Independent Variable = manipulated by scientist (`x-axis`); Dependent Variable = measured outcome (`y-axis`); Control Group = untreated baseline.',
        'Valid experiments manipulate **strictly ONE independent variable** at a time while holding all **constants** identical.',
        'Monohybrid `Aa x Aa` cross -> `25% AA : 50% Aa : 25% aa` (`75%` dominant phenotype : `25%` recessive phenotype).',
        'Doubling velocity **quadruples** kinetic energy (`2^2 = 4`), while Newton 3rd Law collision forces on two colliding bodies are **always equal**.',
        'Balance chemical equations by adjusting front **coefficients** (never molecular subscripts!) to conserve atom counts.',
      ],
      cautions: [
        'Remember plant cells contain BOTH chloroplasts (to make glucose) and mitochondria (to generate ATP).',
        'Earth seasons come from its `23.5 deg` axial tilt, NOT changes in Earth-Sun distance.',
      ],
      checklist: [
        'Label `IV`, `DV`, `Control Group`, and `Constants` before answering experimental-design items.',
        'Check Punnett allele pairs and chemical atom counts on scratch paper rather than mentally.',
      ],
    },
    {
      title: 'Subject 4: Social Studies — Constitutional Civics, Primary Sources, Economics & Data',
      formulas: [
        'Electoral College: `538` total (`435` House + `100` Senate + `3` D.C.); **`270`** majority wins; State Electors = `House Seats + 2 Senators`.',
        'Constitutional Amendments (Art. V): Proposed by `2/3` House & Senate -> Ratified by `3/4` (`38` of `50`) states; Veto Override = `2/3` both chambers.',
        'CPI Inflation Rate = `(CPI_new - CPI_old) / CPI_old * 100%`; Per-Capita Rate = `Total / Population`.',
      ],
      decisionRules: [
        'Article I = Congress (laws, taxes/budget, war, Senate confirms/treaties); Article II = President (enforces, vetoes); Article III = Courts (judicial review).',
        'Federalism: Enumerated federal (currency, treaties, interstate trade) vs Concurrent shared (taxes, courts) vs 10th Amendment reserved state (schools, licenses).',
        'Read the **source attribution line** (author, date, audience) FIRST to separate primary vs secondary sources and spot perspective/bias.',
        'Opportunity cost is the **single highest-valued next-best alternative foregone** (never the sum of all unchosen options).',
        'Fiscal Policy = Congress/President (taxes & spending); Monetary Policy = Federal Reserve (interest rates & money supply).',
      ],
      cautions: [
        'Never confuse raw totals with **per-capita** or percentage rates when comparing states or decades of unequal population!',
        'Remember constitutional Bill of Rights (`1–10`) and `14th` Amendment Equal Protection/Due Process bind government actors.',
      ],
      checklist: [
        'Verify supply vs demand shift direction (`+Demand -> P up, Q up`; `+Supply -> P down, Q up`).',
        'Separate verifiable historical facts from value-judgment opinions inside political speeches and editorials.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = GED_DOMAINS[idx];
    return {
      id: `ged-qr-${String(idx + 1).padStart(2, '0')}`,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      checklist: spec.checklist,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    ['Central Idea', 'The overarching thesis or unifying point supported across all major sections of an informational text, distinct from isolated supporting details.', 1],
    ['Indirect Characterization', 'Literary technique revealing character traits and motives through dialogue, actions, hesitations, and choices rather than explicit labels.', 1],
    ['Empirical Evidence', 'Objective, verifiable support gathered from controlled trials, audited records, or representative statistical surveys.', 1],
    ['Hasty Generalization', 'Logical fallacy drawing a sweeping conclusion about an entire population from a tiny or unrepresentative sample.', 1],
    ['Post Hoc Fallacy', 'Logical fallacy assuming that because Event B occurred chronologically after Event A, Event A must have caused Event B.', 1],
    ['Comma Splice', 'Grammatical sentence-boundary error joining two complete independent clauses with only a comma and no coordinating conjunction.', 1],
    ['Dangling Modifier', 'Introductory descriptive phrase whose implied actor does not match the grammatical subject immediately following the comma.', 1],
    ['GED Extended Response', '45-minute RLA source-analysis essay scored on Argument/Evidence, Organization, and Conventions by proving which of two passages is better supported.', 1],
    ['Percent Change', 'Relative increase or decrease computed by dividing `(New Value - Original Value)` strictly by the `Original Value` and multiplying by `100%`.', 2],
    ['Scientific Notation', 'Compact representation `c * 10^n` where `1 <= |c| < 10` and `n` is an integer power of ten.', 2],
    ['Median', 'Middle value of an ordered dataset (or mean of the two middle values when count `n` is even), resistant to extreme outliers.', 2],
    ['Dependent Probability', 'Compound event probability where the first outcome is not replaced, changing both remaining counts and the denominator on subsequent draws.', 2],
    ['Slope (`m`)', 'Constant rate of change `(y2 - y1) / (x2 - x1)` along a line; perpendicular lines have negative reciprocal slopes (`-1/m`).', 2],
    ['Function', 'Mathematical relation assigning each input `x` in the domain to strictly one output `y` in the range (passes the Vertical Line Test).', 2],
    ['Pythagorean Theorem', 'Right-triangle relationship `a^2 + b^2 = c^2` linking legs `a` and `b` to the longest side `c` (hypotenuse) opposite the `90 deg` angle.', 2],
    ['Homeostasis', 'Maintenance of stable internal physiological conditions (such as core temperature or blood glucose) via negative feedback loops.', 3],
    ['Cellular Respiration', 'Mitochondrial metabolic pathway oxidizing glucose and oxygen (`C6H12O6 + 6O2`) into carbon dioxide, water, and cellular `ATP`.', 3],
    ['Heterozygous (`Aa`)', 'Genotype carrying one dominant allele and one recessive allele, expressing the dominant phenotype under complete Mendelian dominance.', 3],
    ['10% Trophic Rule', 'Ecological principle that roughly 10% of stored energy transfers from one trophic level to the next, with ~90% lost as metabolic heat.', 3],
    ['Kinetic Energy (`KE`)', 'Energy of motion `KE = 0.5 * m * v^2`, proportional to mass and to the **square** of velocity.', 3],
    ['Conservation of Mass', 'Chemical law stating atoms are neither created nor destroyed in reactions, requiring balanced stoichiometric coefficients.', 3],
    ['Independent vs Dependent Variable', 'In a controlled experiment, the researcher manipulates the independent variable and measures the resulting dependent variable.', 3],
    ['Checks and Balances', 'Constitutional safeguards empowering each federal branch to limit the others (veto, `2/3` override, Senate confirmation, judicial review).', 4],
    ['Federalism', 'Constitutional division of authority among enumerated national powers, reserved state powers (10th Amendment), and concurrent shared powers.', 4],
    ['Judicial Review', 'Constitutional power of federal courts (*Marbury v. Madison*) to invalidate legislative statutes or executive actions that violate the Constitution.', 4],
    ['Due Process & Equal Protection', 'Fourteenth Amendment guarantees barring states from depriving persons of life, liberty, or property unfairly or denying equal legal protection.', 4],
    ['Primary vs Secondary Source', 'Primary sources are firsthand artifacts/accounts created during the historical period studied; secondary sources analyze events afterward.', 4],
    ['Opportunity Cost', 'The value of the single highest-ranked next-best alternative given up when making an economic choice under scarcity.', 4],
    ['Fiscal vs Monetary Policy', 'Congressional tax/spending adjustments (fiscal) versus Federal Reserve interest-rate and money-supply management (monetary).', 4],
    ['Per-Capita Metric', 'Population-adjusted rate (`Total / Population`) enabling fair comparisons across states, nations, or eras of different population sizes.', 4],
  ];

  return entries.map(([term, definition, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `ged-gloss-${String(idx + 1).padStart(2, '0')}`,
      term,
      definition,
      aliases: [],
      domainId: ch.domainId,
      chapterIds: [ch.id],
      occurrenceRecords: [{ chapterId: ch.id, occurrences: 1 }],
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMisconceptions(items) {
  const specs = [
    {
      id: 'ged-mc-01',
      domainId: 'ged-rla',
      title: 'Writing a Personal-Opinion Essay Instead of an Evidence-Comparison Extended Response',
      pattern: 'Taking a personal stance ("I agree with Passage 1 from my own life") or picking emotional anecdotes over audited statistics on RLA items.',
      diagnosis: 'Treating GED RLA argument questions and the 45-minute Extended Response as personal persuasion rather than objective evidentiary evaluation.',
      repairSteps: [
        'Anchor your Extended Response thesis on **which author builds the better-supported case**, citing specific empirical data vs rival fallacies.',
        'Reject reading choices containing unsupported absolutes (`always`, `completely`, `never`) when the text uses qualified language.',
        'Check comma splices (`;` or `, FANBOYS`), subject-verb agreement across prepositional phrases, and introductory modifier subjects.',
      ],
      chapterNumber: 1,
    },
    {
      id: 'ged-mc-02',
      domainId: 'ged-math',
      title: 'Forgetting Negative Inequality Sign Flips, Unsorted Medians & Unparenthesized Negative Squares',
      pattern: 'Keeping `<=` unflipped after dividing by `-3`, picking the middle value of an unsorted list, or computing `-4^2 = -16` instead of `(-4)^2 = +16`.',
      diagnosis: 'Skipping sign-direction checks on negative division and omitting scratchpad sorting/parentheses.',
      repairSteps: [
        'Circle any negative coefficient on `x` in an inequality and immediately write `FLIP SIGN` before dividing or multiplying.',
        'Sort raw datasets from least to greatest before computing median or range, and divide percent change strictly by the **original** baseline.',
        'Always type parentheses `(-b)^2` when evaluating functions or `b^2 - 4ac` on the TI-30XS calculator.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'ged-mc-03',
      domainId: 'ged-math',
      title: 'Plugging Diameter `d` Directly Into Radius `r` Formulas & Adding Legs to Find a Missing Leg',
      pattern: 'Substituting `d = 12` as `r` inside `pi * r^2 * h` (`4x` error!) or computing `sqrt(13^2 + 5^2)` when `13` is already the hypotenuse.',
      diagnosis: 'Overlooking `r = d / 2` conversion and failing to label the longest side opposite `90 deg` as hypotenuse `c`.',
      repairSteps: [
        'Write `r = d / 2` first whenever the word **diameter** appears on a circle, cylinder, cone, or sphere problem.',
        'Remember cone/pyramid volume carries `(1/3)Bh` while prism/cylinder carries full `Bh`.',
        'Label hypotenuse `c` first on right triangles: `c = sqrt(a^2 + b^2)`, whereas a missing leg is `a = sqrt(c^2 - b^2)`.',
      ],
      chapterNumber: 2,
    },
    {
      id: 'ged-mc-04',
      domainId: 'ged-science',
      title: 'Swapping Independent/Dependent Variables & Confusing Control Groups with Constants',
      pattern: 'Calling the measured y-axis result the independent variable, or labeling identical soil/temperature constants as the "control group."',
      diagnosis: 'Blurring researcher-manipulated inputs, measured outputs, held-equal conditions, and untreated baseline groups.',
      repairSteps: [
        'Map **I**ndependent = **I** (the scientist) change (`x-axis`); **D**ependent = **D**ata measured (`y-axis`).',
        'Separate the **Control Group** (baseline group receiving zero treatment/placebo) from **Constants** (factors kept identical across all groups).',
        'Verify single-variable isolation: changing two variables simultaneously introduces a confounding flaw.',
      ],
      chapterNumber: 3,
    },
    {
      id: 'ged-mc-05',
      domainId: 'ged-science',
      title: 'Linearizing Quadratic `KE = 0.5mv^2`, Unequal Newton 3rd Forces & Changing Subscripts',
      pattern: 'Saying doubling speed doubles `KE` (it quadruples!), saying a truck hits a car harder than the car hits the truck, or changing `H2O` to `H2O2`.',
      diagnosis: 'Ignoring `v^2` scaling, confusing equal collision force with unequal acceleration (`a = F/m`), and altering chemical formulas instead of coefficients.',
      repairSteps: [
        'Square any velocity multiplier inside `KE = 0.5 * m * v^2` (`2x speed -> 4x KE`; `3x speed -> 9x KE`).',
        'Enforce Newton 3rd Law: impact forces on two colliding objects are **always equal in magnitude** (`a = F/m` makes the lighter object accelerate more).',
        'Balance chemical equations strictly by placing whole-number **coefficients** in front of formulas, never changing subscripts.',
      ],
      chapterNumber: 3,
    },
    {
      id: 'ged-mc-06',
      domainId: 'ged-social-studies',
      title: 'Mixing Up Fiscal vs Monetary Policy, Summing Opportunity Costs & Raw vs Per-Capita Data',
      pattern: 'Saying Congress sets Federal Reserve interest rates, summing all rejected options as opportunity cost, or picking largest raw total on a per-capita question.',
      diagnosis: 'Blurring legislative vs central-bank tools, misdefining opportunity cost, and skipping population normalization on data tables.',
      repairSteps: [
        'Lock in **Fiscal = Congress/President** (taxes & spending) vs **Monetary = Federal Reserve** (interest rates & money supply).',
        'Define **opportunity cost** strictly as the **single next-best alternative foregone**.',
        'Check whether a table or map asks for **raw total** vs **rate / percentage / per capita** (`Total / Population`) before selecting an answer.',
      ],
      chapterNumber: 4,
    },
  ];

  const misconceptionFamilies = specs.map((s) => ({
    id: s.id,
    domainId: s.domainId,
    title: s.title,
    pattern: s.pattern,
    diagnosis: s.diagnosis,
    itemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
  }));

  const misconceptionRemediationPlaybooks = specs.map((s) => ({
    id: `${s.id}-playbook`,
    familyId: s.id,
    domainId: s.domainId,
    title: `Repair Playbook: ${s.title}`,
    trigger: s.pattern,
    diagnosis: s.diagnosis,
    repairSteps: s.repairSteps,
    practiceItemIds: items.filter((it) => it.domainId === s.domainId).slice(0, 8).map((it) => it.id),
    references: chapterReferences(s.chapterNumber),
    unscored: true,
    releaseEligible: false,
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildGedWorkshops() {
  return [
    {
      id: 'ged-ws-01',
      title: 'RLA Extended-Response Dual-Passage Argument Essay',
      taskType: 'GED RLA 45-Minute Extended Response Workshop',
      domainId: 'ged-rla',
      topicIds: ['GED1.3', 'GED1.4', 'GED1.5'],
      estimatedMinutes: 45,
      calculatorUse: 'Unscored 45-minute source-based essay workspace aligned to GED RLA Traits 1, 2, and 3',
      prompt: 'Evaluate the two opposing municipal transit briefs below and write a structured multi-paragraph argument explaining WHICH position is better supported by relevant, specific evidence—analyzing both the empirical strengths of the stronger brief and the logical flaws of the weaker brief.',
      stimulus: 'Position A (Transit Fare-Free Pilot Report): Cites a 24-month audited pilot across three mid-sized bus networks showing a 28% ridership increase among low-income shift workers, a 19% drop in boarding dwell delays, and dedicated 0.25% payroll-tax replacement revenue offsetting farebox loss, while acknowledging peak-hour crowding requires 6 added buses.\nPosition B (Op-Ed Against Fare-Free Buses): Claims fare-free buses "will bankrupt every city overnight," citing two anonymous online comments about noisy afternoon riders and arguing that "cities must either charge $3 cash fares or shut down public transit completely."',
      taskParts: [
        'Part A (Comparative Evidence Thesis): Draft an objective 2-sentence introduction naming both positions and declaring clearly that Position A is better supported based on audited data and acknowledged trade-offs.',
        'Part B (Empirical Warrant & Rival Fallacy Critique): Write two focused body paragraphs—Paragraph 2 analyzing Position A multi-city 24-month metrics and funding plan, and Paragraph 3 exposing Position B anonymous anecdotes (hasty generalization) and either-or ultimatum (false dilemma).',
        'Part C (Synthesis & Conventions Check): Close with a concise synthesizing conclusion and proofread for semicolon/comma accuracy, agreement, and formal diction.',
      ],
      planningFrame: [
        { label: 'Step 1: 10-Min Evidence Audit', guidance: 'List Position A audited metrics (`24-month` study, `3` cities, `+28%` ridership, `-19%` dwell time, `0.25%` tax offset + crowding concession) vs Position B flaws (`2` anonymous comments, `"bankrupt overnight"` hyperbole, false dilemma).' },
        { label: 'Step 2: Comparative Thesis (P1)', guidance: 'State objectively why Position A builds the stronger evidentiary case without using `"I feel"` or personal anecdotes.' },
        { label: 'Step 3: Dual Body Analysis (P2–P3)', guidance: 'Paraphrase and integrate specific figures from Position A in P2; explain *why* Position B anecdotes and false dilemma fail logical scrutiny in P3.' },
        { label: 'Step 4: 7-Min Conventions Edit', guidance: 'Repair any comma splices (`; however,`), vague `"they"` pronouns, or non-parallel series before finishing.' },
      ],
      successCriteria: [
        'Takes an unambiguous comparative stance defending Position A on **evidentiary superiority** rather than personal opinion.',
        'Cites concrete empirical figures and the addressed counterargument (`6` peak buses + `0.25%` funding) from Position A in own words.',
        'Identifies at least two specific reasoning flaws in Position B (unverified anonymous anecdotes / hasty generalization and false dilemma).',
        'Maintains logical paragraph transitions and clean Standard English sentence boundaries free of comma splices.',
      ],
      commonPitfalls: [
        'Writing about your own local bus route instead of analyzing the two provided source passages.',
        'Summarizing Position A and Position B side-by-side without ever judging which argument is better supported.',
        'Copying entire sentences verbatim from the stimulus without analytical commentary.',
        'Rushing the final 5 minutes and leaving run-on comma splices around transitions like `however` and `therefore`.',
      ],
      sampleOutline: [
        '1. Introduction & Comparative Thesis: Contrast both transit briefs and establish that Position A presents the far better-supported argument through multi-city operational data and fiscal planning, whereas Position B relies on fallacies.',
        '2. Body 1 — Position A Empirical Strengths: Analyze the 24-month three-city audit (+28% shift-worker ridership, -19% boarding delay), dedicated 0.25% revenue offset, and realistic 6-bus capacity concession.',
        '3. Body 2 — Position B Evidentiary Weaknesses: Expose how two anonymous online complaints constitute a hasty generalization and how "charge $3 or shut down transit" commits a false dilemma.',
        '4. Conclusion: Reinforce that verifiable longitudinal audits and transparent budgeting outweigh unsupported alarmism.',
      ],
      references: chapterReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ged-ws-02',
      title: 'No-Calculator & Formula-Sheet Math Drill Strategy',
      taskType: 'GED Mathematical Reasoning Problem-Solving Workshop',
      domainId: 'ged-math',
      topicIds: ['GED2.1', 'GED2.3', 'GED2.4', 'GED2.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Part A strictly no-calculator; Parts B & C use GED Formula Sheet + TI-30XS setup',
      prompt: 'Work through a three-part GED Mathematical Reasoning problem set modeling (A) Part 1 no-calculator fraction/exponent/scientific-notation fluency, (B) linear system & inequality modeling for a community print shop, and (C) cylindrical-plus-hemispherical grain silo volume & surface paint budgeting.',
      stimulus: 'Scenario Data:\n• Part A (No Calculator): Evaluate `(-3)^2 - 4 * (-2)` and `(7.2 * 10^6) / (1.8 * 10^2)`.\n• Part B (Algebra): Print Shop Plan 1 charges `$45` setup + `$3.50` per shirt; Plan 2 charges `$15` setup + `$5.00` per shirt; Shop budget cap is `$255` under Plan 1 (`45 + 3.50s <= 255`).\n• Part C (Geometry): A vertical cylindrical storage tank has **diameter `12 ft`** and cylinder height `20 ft` (`pi ~= 3.14`).',
      taskParts: [
        'Part A (No-Calculator Sign & Exponent Check): Show step-by-step order of operations for `(-3)^2 - 4(-2)` and scientific-notation division `(7.2 * 10^6) / (1.8 * 10^2)`.',
        'Part B (Break-Even System & Budget Inequality): Write and solve `45 + 3.50s = 15 + 5.00s` for the break-even shirt count `s`, then solve `45 + 3.50s <= 255` for maximum shirts under Plan 1.',
        'Part C (Diameter-to-Radius & Cylinder Volume): Convert diameter `12 ft` to radius `r` first, then compute exact (`in terms of pi`) and approximate (`pi = 3.14`) cubic-foot capacity.',
      ],
      planningFrame: [
        { label: 'Step 1: No-Calculator PEMDAS', guidance: 'Square `(-3)^2 = +9` first, multiply `-4 * (-2) = +8`, sum `9 + 8 = 17`; divide `7.2 / 1.8 = 4.0` and subtract exponents `10^(6 - 2) = 10^4` (`40,000`).' },
        { label: 'Step 2: Break-Even System', guidance: 'Subtract `3.50s` and `15` -> `30 = 1.50s -> s = 20` shirts (verify both equal `$115` at `s = 20`).' },
        { label: 'Step 3: Budget Inequality', guidance: 'Subtract `45` from `255` -> `3.50s <= 210 -> s <= 60` shirts (dividing by positive `3.50` keeps `<=` unflipped).' },
        { label: 'Step 4: Cylinder Radius & Volume', guidance: 'Halve `d = 12 ft -> r = 6 ft`! Apply `V = pi * r^2 * h = pi * 36 * 20 = 720*pi ft^3 ~= 2,260.8 ft^3`.' },
      ],
      successCriteria: [
        'Evaluates `(-3)^2 = +9` and `-4(-2) = +8` -> `17`, and normalizes `4.0 * 10^4` (`40,000`) accurately without a calculator.',
        'Solves break-even `s = 20` shirts (`$115` each) and maximum budget `s <= 60` shirts cleanly.',
        'Explicitly halves diameter `12 ft` to `r = 6 ft` before squaring in `V = pi * r^2 * h`.',
        'Reports both exact (`720*pi ft^3`) and decimal (`2,260.8 ft^3`) volumes with cubic units (`ft^3`).',
      ],
      commonPitfalls: [
        'Computing `(-3)^2` as `-9` instead of `+9`, yielding `-1` instead of `17`.',
        'Adding exponents `6 + 2 = 8` instead of subtracting `6 - 2 = 4` during scientific-notation division.',
        'Plugging diameter `12` as `r` (`pi * 144 * 20 = 2880*pi`), inflating tank volume `4x`!',
      ],
      sampleOutline: [
        '1. Part A No-Calculator: `(-3)^2 - 4(-2) = 9 + 8 = 17`; `(7.2 / 1.8) * 10^(6-2) = 4.0 * 10^4 = 40,000`.',
        '2. Part B Linear System & Inequality: `45 + 3.5s = 15 + 5s -> 30 = 1.5s -> s = 20` shirts (`$115`); `45 + 3.5s <= 255 -> 3.5s <= 210 -> s <= 60` shirts.',
        '3. Part C Cylinder Volume: `r = 12 / 2 = 6 ft`; `V = pi * 6^2 * 20 = 720*pi ft^3 ~= 2,260.8 ft^3`.',
      ],
      references: chapterReferences(2),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ged-ws-03',
      title: 'Science Experimental-Design & Hypothesis Critique',
      taskType: 'GED Science Inquiry & Quantitative Data Workshop',
      domainId: 'ged-science',
      topicIds: ['GED3.1', 'GED3.3', 'GED3.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored scientific-method audit, confounding-variable repair, and mean/rate data synthesis',
      prompt: 'Critique and redesign a flawed student photosynthesis experiment investigating how dissolved carbon dioxide concentration affects aquatic *Elodea* oxygen-bubble output, then calculate mean production rates from corrected trial data.',
      stimulus: 'Flawed Trial Protocol: A student placed **1 sprig** of *Elodea* in Beaker 1 (`0.0%` baking soda, `15 deg C`, dim desk lamp `40 cm` away) and **4 sprigs** of *Elodea* in Beaker 2 (`0.5%` baking soda, `28 deg C`, bright LED lamp `10 cm` away), counting `O2` bubbles for 1 minute once (`Beaker 1 = 4 bubbles`, `Beaker 2 = 38 bubbles`) and concluding baking soda alone caused a 9.5x photosynthesis jump.\nCorrected 3-Trial Data at `25 deg C` & `15 cm` lamp (2 sprigs each): `0.0%` -> `[6, 8, 7]` bubbles/min; `0.25%` -> `[17, 19, 18]` bubbles/min; `0.50%` -> `[29, 31, 30]` bubbles/min.',
      taskParts: [
        'Part A (Variable Identification): Identify the intended **Independent Variable**, **Dependent Variable**, **Control Group**, and three **Confounding Variables** that invalidated the student original 2-beaker protocol.',
        'Part B (Controlled Redesign): State how many replicates and constants are needed so causal changes in `O2` output can be attributed solely to `NaHCO3` (`CO2`) concentration.',
        'Part C (Quantitative Data & Equation Link): Compute the mean `O2` rate for each corrected group (`0.0%`, `0.25%`, `0.50%`) and explain why `CO2` raises `O2` release using the photosynthesis equation.',
      ],
      planningFrame: [
        { label: 'Step 1: Isolate IV, DV & Control', guidance: 'IV = `% NaHCO3` (`CO2` source); DV = `O2` bubbles/min; Control Group = `0.0% NaHCO3` baseline beaker.' },
        { label: 'Step 2: Expose Confounders', guidance: 'Original protocol varied **3 extra factors** at once: sprig biomass (`1 vs 4`), water temperature (`15 vs 28 deg C`), and light intensity/distance (`40 cm dim vs 10 cm LED`), with `n = 1` trial!' },
        { label: 'Step 3: Standardize Constants', guidance: 'Hold sprig mass/count, water temperature (`25 deg C`), light wattage/distance (`15 cm`), beaker volume, and pH constant across `>= 3` repeated trials per dose.' },
        { label: 'Step 4: Compute Means & Mechanism', guidance: 'Means: `0.0% = 7`, `0.25% = 18`, `0.50% = 30` bubbles/min; in `6CO2 + 6H2O + light -> C6H12O6 + 6O2`, `CO2` is a limiting reactant driving chloroplast `O2` evolution.' },
      ],
      successCriteria: [
        'Accurately distinguishes Independent Variable (`NaHCO3/CO2` %), Dependent Variable (`O2` bubbles/min), and Control Group (`0.0%` baseline).',
        'Pinpoints all three confounding variables in the flawed protocol (plant biomass, water temperature, and light distance/wattage) plus single-trial noise.',
        'Computes exact group means (`7`, `18`, and `30` bubbles/min) from the corrected three-trial dataset.',
        'Connects `CO2` substrate availability directly to chloroplast `O2` byproduct release via `6CO2 + 6H2O + light -> C6H12O6 + 6O2`.',
      ],
      commonPitfalls: [
        'Calling `25 deg C` water temperature the "control group" instead of a **controlled constant**.',
        'Claiming the hypothesis was "proven 100% forever beyond revision" rather than **supported** within tested concentrations (`0.0%–0.50%`).',
        'Forgetting that single-trial measurements (`n = 1`) cannot rule out measurement error.',
      ],
      sampleOutline: [
        '1. Variables & Flaws: IV = `NaHCO3` % (`CO2`); DV = `O2` bubbles/min; Control Group = `0.0%` beaker. Original trial was invalidated by 3 confounders (sprig count `1 vs 4`, temp `15 vs 28 deg C`, lamp `40 cm vs 10 cm`) and `n = 1` run.',
        '2. Controlled Redesign: Standardize `2` equal-mass sprigs, `25 deg C` water bath, `15 cm` LED lamp, and equal water volume across `>= 3` trials per concentration.',
        '3. Quantitative Synthesis: Means rise from `7` (`0.0%`) -> `18` (`0.25%`) -> `30` (`0.50%`) bubbles/min, supporting the hypothesis because `CO2` is a direct reactant in `6CO2 + 6H2O + light -> C6H12O6 + 6O2`.',
      ],
      references: chapterReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ged-ws-04',
      title: 'Social Studies Primary-Source Bias & Civic Data Brief',
      taskType: 'GED Social Studies Source, Civics & Economic Data Workshop',
      domainId: 'ged-social-studies',
      topicIds: ['GED4.1', 'GED4.3', 'GED4.4', 'GED4.5'],
      estimatedMinutes: 25,
      calculatorUse: 'Unscored primary-source sourcing, constitutional federalism mapping, and per-capita/inflation check',
      prompt: 'Analyze a historical testimony excerpt alongside a two-state civic & economic dataset—separating primary vs secondary sources, constitutional federal vs state authority, real purchasing power under CPI inflation, and per-capita vs raw-total voter participation.',
      stimulus: 'Source 1 (1933 Congressional Hearing Excerpt, Mill Worker Testimony): "Twelve-hour shifts at fourteen cents an hour leave families unable to buy coal; only a federal minimum-wage floor across every state can stop mills from undercutting fair wages."\nSource 2 (Civic & Economic Table, Year 1 -> Year 2): Consumer Price Index rose from `200` to `212`; Nominal hourly wage rose from `$20.00` to `$20.60`. State M (`10,000,000` eligible adults) cast `5,500,000` ballots; State N (`1,000,000` eligible adults) cast `680,000` ballots.',
      taskParts: [
        'Part A (Historical Sourcing & Constitutional Clause): Classify Source 1 as primary or secondary, identify the speaker perspective/goal, and name which Article I constitutional clause empowers Congress to regulate multi-state industrial wages.',
        'Part B (Inflation vs Real Purchasing Power): Compute the CPI inflation rate (`200 -> 212`) vs the nominal wage growth (`$20.00 -> $20.60`), and determine whether real purchasing power rose or fell.',
        'Part C (Raw Total vs Per-Capita Turnout): Contrast raw ballots cast with voter-turnout percentages across State M and State N.',
      ],
      planningFrame: [
        { label: 'Step 1: Source & Clause Check', guidance: '1933 firsthand worker testimony before Congress = **primary source** advocating federal labor floors; Congress regulates multi-state industry under the **Article I Interstate Commerce Clause**.' },
        { label: 'Step 2: CPI vs Nominal Wage Math', guidance: 'CPI inflation `= (212 - 200) / 200 = 12 / 200 = 6.0%`; Nominal wage gain `= (20.60 - 20.00) / 20.00 = 0.60 / 20.00 = 3.0%` -> **Real purchasing power FELL** (`3% < 6%`)!' },
        { label: 'Step 3: Per-Capita Turnout Audit', guidance: 'State M raw total `5.5M > 0.68M`, BUT State N turnout rate `680,000 / 1,000,000 = 68%` beats State M `5,500,000 / 10,000,000 = 55%`!' },
        { label: 'Step 4: Fact vs Value Check', guidance: 'Separate verifiable metrics (`12-hour` shifts, `14c/hr`, `68%` turnout) from normative policy claims (`"only a federal floor can..."`).' },
      ],
      successCriteria: [
        'Classifies the 1933 worker testimony as a **primary source**, notes worker advocacy perspective, and links federal wage standards to the **Interstate Commerce Clause**.',
        'Calculates exact `6.0%` CPI inflation vs `3.0%` nominal wage increase and concludes real purchasing power declined by ~`3%`.',
        'Distinguishes State M higher raw ballot count (`5.5M`) from State N higher voter-turnout rate (`68%` vs `55%`).',
        'Cleanly separates factual data statements from policy value judgments.',
      ],
      commonPitfalls: [
        'Calling a 1933 Congressional hearing transcript a secondary source because it mentions national policy.',
        'Seeing nominal pay rise by `$0.60/hr` and concluding workers gained purchasing power without comparing `3%` wage growth against `6%` CPI inflation!',
        'Declaring State M had "higher voter engagement" based on `5.5M` raw votes without dividing by eligible population (`55% < 68%`).',
      ],
      sampleOutline: [
        '1. Sourcing & Federalism: Source 1 is a 1933 primary source from a mill worker urging federal action against interstate wage undercutting; Congress exercises this authority via the Article I Interstate Commerce Clause.',
        '2. Real Wage & CPI Analysis: Prices climbed `(212-200)/200 = 6.0%` while nominal wages rose only `(20.60-20.00)/20.00 = 3.0%`, eroding real purchasing power.',
        '3. Civic Turnout Comparison: State M cast more total ballots (`5.5M` vs `680k`), yet State N achieved significantly higher proportional turnout (`68%` vs `55%`).',
      ],
      references: chapterReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const specs = [
    ['RLA Central Idea vs Isolated Detail', 'A valid GED central idea synthesizes ALL major sections of a passage while respecting qualified phrasing (`often`, `suggests`). Eliminate choices that copy one narrow paragraph detail or exaggerate into absolutes (`always`, `never`).', 1],
    ['Literary Indirect Characterization & Point of View', 'Fiction authors reveal character motives indirectly through speech, gestures, hesitations, and choices. First-person (`"I"`) offers subjective immediacy; third-person limited tracks one protagonist inner thoughts; omniscient accesses all minds.', 1],
    ['Evaluating Arguments & Spotting Logical Fallacies', 'Empirical studies, multi-year audits, and representative surveys outweigh personal anecdotes! Watch for `hasty generalization` (tiny sample), `post hoc` (sequence != causation), `straw man` (distorting rival claim), and `false dilemma`.', 1],
    ['Fixing Comma Splices, Agreement & Dangling Modifiers', 'Join two independent clauses with `, + FANBOYS`, a semicolon `;`, or `; however,`—never a bare comma! Cross out `of/in/along with` prepositional phrases before matching verbs, and place the actor right after introductory `-ing` phrases.', 1],
    ['GED 45-Minute Extended Response Strategy', 'Do NOT write a personal-opinion essay! Declare and prove **which of the two passages is better supported by evidence**, citing specific empirical data in the stronger text and exposing logical fallacies/gaps in the weaker text.', 1],
    ['Percent Change, Multipliers & Simple Interest (`I = Prt`)', 'Percent Change = `(New - Original) / Original * 100%` (always divide by Original!). Chain discounts/tax via multipliers (`P * 0.80 * 1.07`). In `I = P * r * t`, convert rate `r` to a decimal and months to `m / 12` years!', 2],
    ['Missing-Score Mean, Sorted Median & Dependent Probability', 'Missing score = `(Target Mean * n) - Known Sum`. Sort numbers least-to-greatest BEFORE picking the median (resists outliers!). For draws **without replacement**, reduce both remaining target count and total denominator on Draw 2.', 2],
    ['Translating Algebra, Negative Distribution & Inequality Flips', '`"6 less than 4x"` writes `4x - 6` (not `6 - 4x`); distribute negatives across every inner term `-(3x - 5) = -3x + 5`. **Reverse `<, >, <=, >=` whenever multiplying or dividing both sides by a negative number!**', 2],
    ['Slope (`m`), Perpendicular Lines, Functions & Quadratics', 'Slope `m = (y2 - y1) / (x2 - x1)` is unit rate; `b` is initial value at `x = 0`. Parallel = same `m`; Perpendicular = `-1 / m`. A function maps each `x` to strictly ONE `y`. Wrap negatives `(-b)^2` in quadratic formula!', 2],
    ['Diameter Trap (`r = d/2`), 3D Volumes & Pythagorean Triples', 'Halve any given **diameter** (`r = d / 2`) before squaring in `pi*r^2*h` (cylinder), `(1/3)*pi*r^2*h` (cone), or `(4/3)*pi*r^3` (sphere)! On right triangles (`a^2 + b^2 = c^2`), watch triples `3-4-5`, `5-12-13`, `8-15-17`.', 2],
    ['Photosynthesis <-> Cellular Respiration & Homeostasis', 'Chloroplasts store solar energy (`6CO2 + 6H2O + light -> C6H12O6 + 6O2`); mitochondria in BOTH plants and animals release ATP (`C6H12O6 + 6O2 -> 6CO2 + 6H2O + ATP`). Negative feedback loops (insulin/glucagon, sweating) stabilize homeostasis.', 3],
    ['Mitosis vs Meiosis, Punnett Squares & 10% Trophic Rule', 'Mitosis = `2` identical diploid (`2n`) body cells; Meiosis = `4` unique haploid (`n`) gametes. `Aa x Aa` -> `75%` dominant : `25%` recessive phenotype. Roughly **10% of energy** passes up each food-web trophic level (~90% lost as heat).', 3],
    ['Newton Laws (`F = ma`), Work (`W = Fd`) & Quadratic `KE`', 'Net force `F = m * a` (`0 N` at constant velocity!); Newton 3rd Law collision forces are **strictly equal** on both objects. Work `W = F * d` (`0 J` if `d = 0`). Kinetic energy `KE = 0.5 * m * v^2` **quadruples** when speed doubles!', 3],
    ['Subatomic Particles, Chemical Balancing & pH (`0–14`)', 'Protons fix element identity; Neutrons vary in isotopes; Electrons vary in ions. Balance chemical equations strictly via front **coefficients** (conserving mass, never subscripts!). `pH < 7` acidic, `7` neutral, `> 7` basic (`10x` per unit).', 3],
    ['Experimental Variables, Control Groups & Earth Seasons', 'Independent Variable = manipulated (`x`); Dependent = measured (`y`); Control Group = untreated baseline; Constants = held identical across all groups. Earth four seasons stem from its **`23.5 deg` axial tilt**, never orbital distance!', 3],
    ['Three Federal Branches, Checks & Balances & Federalism', 'Art. I Congress makes laws/budgets, confirms nominees/treaties (Senate), & overrides vetoes (`2/3`); Art. II President enforces/vetoes; Art. III Courts hold judicial review. Federalism splits enumerated federal, 10th-Amendment state, & concurrent tax powers.', 4],
    ['Electoral College (`270/538`), Art. V Amendments & Key Cases', 'State electors = `House + 2 Senators` (`270` of `538` wins). Amendments need `2/3` Congress + `3/4` (`38`) states. Anchor *Marbury* (judicial review), *McCulloch* (supremacy), *Brown* (14th Equal Protection), *Gideon* (counsel), *Miranda* (5th/6th).', 4],
    ['Primary vs Secondary Sources, Bias & Fact vs Opinion', 'Read the **attribution line** first! Primary sources are firsthand period speeches/letters/cartoons; secondary sources are later histories. Author perspective/bias reveals historical motive; separate verifiable facts from value judgments.', 4],
    ['Opportunity Cost, Supply/Demand Shifts & Fiscal vs Monetary', 'Opportunity cost = **single next-best alternative foregone**. `+Demand` -> Price UP, Qty UP; `+Supply` -> Price DOWN, Qty UP. **Fiscal policy** = Congress taxes/spending; **Monetary policy** = Federal Reserve interest rates/money supply.', 4],
    ['Push/Pull Migration, Population Pyramids & Per-Capita Data', 'Push factors drive emigration out; pull factors attract immigration in. Wide-base pyramids signal rapid young growth. Always divide `Total / Population` for **per-capita** comparisons instead of picking the largest raw count!', 4],
  ];

  return specs.map(([front, back, chNum], idx) => {
    const ch = chapters[chNum - 1];
    return {
      id: `ged-fc-${String(idx + 1).padStart(2, '0')}`,
      front,
      back,
      domainId: ch.domainId,
      domain: ch.domain,
      chapterId: ch.id,
      references: chapterReferences(chNum),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildMemoryAids(chapters) {
  const specs = [
    {
      title: 'RLA Anchor: E-F-S-C Argument & Editing Checklist',
      mnemonic: 'EVIDENCE > OPINION / ; FANBOYS',
      content: 'Extended Response = judge WHICH passage has stronger empirical EVIDENCE (never personal opinion!). Fix comma splices with `;` or `, FANBOYS`; cross out `of...` phrases for verb agreement; put the actor right after introductory `-ing` phrases.',
      tags: ['rla-evidence', 'extended-response', 'comma-splice', 'modifiers'],
    },
    {
      title: 'Math Anchor: FLIP-NEG, SORT-MEDIAN & HALVE-DIAMETER',
      mnemonic: 'FLIP / SORT / r = d/2',
      content: '1) Multiply/divide inequality by NEGATIVE -> FLIP sign! 2) SORT ascending first for Median; Missing score = `Mean * n - Sum`. 3) Underline DIAMETER -> write `r = d/2` immediately! Perpendicular slope = `-1/m`; wrap `(-b)^2` in parentheses.',
      tags: ['inequality-flip', 'radius-trap', 'perpendicular-slope', 'median'],
    },
    {
      title: 'Science Anchor: I-Change / D-Measure, 10% Pyramid & v-Squared KE',
      mnemonic: 'IV-DV / 10% / v^2',
      content: 'Independent = I manipulate (`x`); Dependent = Data measured (`y`); Control Group = 0-dose baseline (Constants = held equal). `Aa x Aa` = 75%:25%; 10% trophic energy transfer; doubling speed = `4x` KE (`0.5mv^2`); balance coefficients ONLY!',
      tags: ['experimental-design', 'punnett-square', 'kinetic-energy', 'conservation-of-mass'],
    },
    {
      title: 'Social Studies Anchor: I-II-III Checks, 270/38 Thresholds & Fiscal vs Fed',
      mnemonic: 'I-II-III / 270 / FISCAL-FED',
      content: 'Art I Congress (laws, budget, `2/3` override, Senate confirms) | Art II President (enforce, veto) | Art III Courts (*Marbury* review). `270/538` wins Electoral College; `2/3 + 3/4 (38)` amends Constitution. Fiscal = Congress tax/spend; Monetary = Fed rates; check Per-Capita!',
      tags: ['checks-and-balances', 'electoral-college', 'fiscal-monetary', 'per-capita'],
    },
  ];

  return specs.map((spec, idx) => {
    const dom = GED_DOMAINS[idx];
    const chapter = chapters[idx];
    return {
      id: `ged-aid-${String(idx + 1).padStart(2, '0')}`,
      chapterId: chapter.id,
      domainId: dom.id,
      domain: dom.shortLabel,
      title: spec.title,
      mnemonic: spec.mnemonic,
      content: spec.content,
      tags: spec.tags,
      references: chapterReferences(dom.number),
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const dom = GED_DOMAINS[chIdx];
    chapter.sections.forEach((section, secIdx) => {
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const topicLabel = dom.topics[secIdx];
      const topicId = topicLabel.split(' ')[0];
      topicDiagnosticRoutes.push({
        id: `ged-route-${topicId.toLowerCase().replace('.', '-')}`,
        topicId,
        domainId: dom.id,
        chapterId: chapter.id,
        sectionId: section.id,
        title: `${topicId}: ${section.heading}`,
        itemIds: secItems.map((it) => it.id),
        flashcardId: flashcards[chIdx * 5 + secIdx]?.id || '',
        memoryAidId: memoryAids[chIdx]?.id || '',
        quickReferenceId: quickReference[chIdx]?.id || '',
        diagramId: diagrams[chIdx]?.id || '',
        playbookId: playbooks[Math.min(playbooks.length - 1, chIdx)]?.id || '',
        unscored: true,
        releaseEligible: false,
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const studySessionPlans = [
    ...GED_DOMAINS.map((dom, idx) => {
      const chId = chapters[idx].id;
      const chItems = items.filter((it) => (it.chapterIds || []).includes(chId)).slice(0, 20).map((it) => it.id);
      return {
        id: `ged-session-${String(idx + 1).padStart(2, '0')}`,
        title: `Subject ${dom.number} Mastery Block: ${dom.shortLabel}`,
        sessionType: 'GED subject mastery block',
        durationMinutes: 50,
        domainId: dom.id,
        purpose: `Master ${dom.label} across 5 structured lessons, 5 active-recall flashcards, 5 inline checks, and ${chItems.length} GED-style scenarios.`,
        itemIds: chItems,
        steps: [
          { order: 1, id: 'lesson', label: 'Study subject lessons', durationMinutes: 15, action: `Read all five sections of "${dom.label}" and review the summary tables.` },
          { order: 2, id: 'retrieval', label: 'Flashcard recall', durationMinutes: 7, action: 'Recall all 5 subject flashcards aloud before checking the backs.' },
          { order: 3, id: 'checks', label: 'Inline knowledge checks', durationMinutes: 8, action: 'Complete all 5 subject knowledge checks and audit every rationale.' },
          { order: 4, id: 'drill', label: 'Targeted 20-item subject drill', durationMinutes: 20, action: `Complete ${chItems.length} linked ${dom.shortLabel} practice items.` },
        ],
        unscored: true,
        releaseEligible: false,
      };
    }),
    {
      id: 'ged-session-05',
      title: 'RLA Argument Fallacies & 45-Minute Extended Response Lab',
      sessionType: 'Writing & argument lab',
      durationMinutes: 55,
      domainId: 'ged-rla',
      purpose: 'Combine RLA argument/fallacy evaluation (`GED1.3`) and editing (`GED1.4`) with a timed 45-minute Extended Response draft (`GED1.5`).',
      itemIds: items.filter((it) => ['GED1.3', 'GED1.4', 'GED1.5'].includes(it.topicIds[0])).slice(0, 15).map((it) => it.id),
      steps: [
        { order: 1, id: 'drill', label: '15-item argument & conventions warm-up', durationMinutes: 15, action: 'Solve 15 argument evaluation, grammar, and essay-planning items.' },
        { order: 2, id: 'ws', label: 'RLA Extended Response Workshop', durationMinutes: 40, action: 'Draft and self-check Workshop 1 comparing the two municipal transit briefs.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ged-session-06',
      title: 'No-Calculator Number Sense, Percents & Data Probability Sprint',
      sessionType: 'Quantitative problem-solving sprint',
      durationMinutes: 40,
      domainId: 'ged-math',
      purpose: 'Sharpen mental arithmetic, scientific notation, percent multipliers, missing-score means, sorted medians, and dependent probability.',
      itemIds: items.filter((it) => ['GED2.1', 'GED2.2'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'qr', label: 'Number sense & stats review', durationMinutes: 10, action: 'Review Quick Reference 2 and Playbook 2 sign/sorting rules.' },
        { order: 2, id: 'drill', label: '20-item quantitative sprint', durationMinutes: 30, action: 'Complete 20 arithmetic, percent, statistical, and probability problems.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ged-session-07',
      title: 'Algebraic Linear/Quadratic Models & 2D/3D Geometry Formula Lab',
      sessionType: 'Algebra & geometry workshop',
      durationMinutes: 45,
      domainId: 'ged-math',
      purpose: 'Master linear equations/inequalities/systems, slope/functions/quadratics, and prism/cylinder/cone/sphere/Pythagorean geometry.',
      itemIds: items.filter((it) => ['GED2.3', 'GED2.4', 'GED2.5'].includes(it.topicIds[0])).slice(0, 25).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Math Drill Strategy Workshop', durationMinutes: 15, action: 'Complete Workshop 2 practicing PEMDAS, break-even systems, and `r = d/2` cylinder volume.' },
        { order: 2, id: 'drill', label: '25-item algebra & geometry set', durationMinutes: 30, action: 'Solve 25 linear, function, quadratic, and geometric measurement items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ged-session-08',
      title: 'Scientific Method, Punnett Genetics & Quantitative Physics/Chemistry Lab',
      sessionType: 'Science inquiry & equation lab',
      durationMinutes: 45,
      domainId: 'ged-science',
      purpose: 'Integrate experimental IV/DV/control analysis with cellular energetics, Mendelian crosses, `F=ma` / `KE`, and balanced equations.',
      itemIds: items.filter((it) => ['GED3.2', 'GED3.3', 'GED3.4', 'GED3.5'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Experimental Design Critique Workshop', durationMinutes: 15, action: 'Complete Workshop 3 isolating confounders and computing corrected `O2` means.' },
        { order: 2, id: 'drill', label: '20-item science inquiry & equation drill', durationMinutes: 30, action: 'Solve 20 genetics, physics, chemistry, and experimental-design items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ged-session-09',
      title: 'U.S. Constitutional Civics, Primary Sources & Economic Market Shifts',
      sessionType: 'Civics, history & economics lab',
      durationMinutes: 45,
      domainId: 'ged-social-studies',
      purpose: 'Connect constitutional checks/federalism and primary-source bias with supply/demand shifts, CPI inflation, and per-capita data.',
      itemIds: items.filter((it) => ['GED4.1', 'GED4.3', 'GED4.4', 'GED4.5'].includes(it.topicIds[0])).slice(0, 20).map((it) => it.id),
      steps: [
        { order: 1, id: 'ws', label: 'Primary-Source & Civic Data Workshop', durationMinutes: 15, action: 'Complete Workshop 4 checking CPI real wages and per-capita turnout.' },
        { order: 2, id: 'drill', label: '20-item civics, history & economics drill', durationMinutes: 30, action: 'Solve 20 constitutional, historical-source, economic, and geographic data items.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ged-session-10',
      title: 'Full Four-Subject GED Battery Stamina Rehearsal (60 Mixed Items)',
      sessionType: 'Cross-subject GED battery rehearsal',
      durationMinutes: 75,
      domainId: 'ged-math',
      purpose: 'Rehearse multi-subject stamina across RLA, Mathematical Reasoning, Science, and Social Studies under realistic GED pacing.',
      itemIds: items.filter((_, i) => i % 5 === 0).slice(0, 60).map((it) => it.id),
      steps: [
        { order: 1, id: 'mixed', label: '60-item four-subject GED block', durationMinutes: 60, action: 'Complete 60 mixed items spanning all 4 GED subjects and all 20 topics.' },
        { order: 2, id: 'debrief', label: 'Misconception playbook review', durationMinutes: 15, action: 'Map any missed items to Playbooks 1–6 and review Quick References 1–4.' },
      ],
      unscored: true,
      releaseEligible: false,
    },
  ];

  const spacedReviewPlans = GED_DOMAINS.map((dom, idx) => ({
    id: `ged-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: dom.id,
    title: `${dom.shortLabel} Spaced Retrieval Schedule`,
    diagnosticRouteId: topicDiagnosticRoutes[idx * 5]?.id || '',
    intervals: [
      { step: 1, hoursAfterInitial: 0, label: 'Day 0: Subject lessons + 5-item diagnostic bank' },
      { step: 2, hoursAfterInitial: 24, label: 'Day 1: Subject flashcards + missed-concept retry' },
      { step: 3, hoursAfterInitial: 72, label: 'Day 3: Subject strategy workshop + 15-item mixed drill' },
      { step: 4, hoursAfterInitial: 168, label: 'Day 7: Quick-reference formulas + timed pacing check' },
    ],
    unscored: true,
    releaseEligible: false,
  }));

  const unitReviewRoutes = GED_DOMAINS.map((dom, idx) => {
    const chId = chapters[idx].id;
    const chItemIds = items.filter((i) => (i.chapterIds || []).includes(chId)).map((i) => i.id);
    return {
      id: `ged-unit-route-${String(idx + 1).padStart(2, '0')}`,
      unitNumber: dom.number,
      domainId: dom.id,
      chapterId: chId,
      title: `Subject ${dom.number} Consolidation: ${dom.shortLabel}`,
      purpose: `Consolidate "${dom.label}" across 5 lessons, 5 inline knowledge checks, and ${chItemIds.length} linked practice items.`,
      itemIds: chItemIds,
      unscored: true,
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 60).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 60).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging').slice(0, 60).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ged-ladder-foundation',
      stage: 'foundation',
      title: 'Ladder 1: Core Reading Main Ideas, Number Sense, Cell/Atom Basics & Three Branches',
      description: 'Build reliable accuracy on passage central ideas, sentence boundaries, percents/means, cell organelles, experimental variables, and U.S. branch powers.',
      itemIds: foundationalIds.length >= 20 ? foundationalIds : items.slice(0, 60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ged-ladder-depth',
      stage: 'depth',
      title: 'Ladder 2: Argument Fallacies, Linear/Geometry Models, Genetics/Physics & Market Shifts',
      description: 'Connect RLA evidence evaluation, linear inequalities/systems/3D geometry, Punnett squares/`F=ma`/`KE`, primary sources, and supply/demand.',
      itemIds: moderateIds.length >= 20 ? moderateIds : items.slice(60, 120).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
    {
      id: 'ged-ladder-transfer',
      stage: 'transfer',
      title: 'Ladder 3: Dual-Passage Synthesis, Multi-Step Quadratics/Composite Solids & Real-Wage/Per-Capita Audits',
      description: 'Tackle College-Ready (165–175+) multi-step synthesis across opposing arguments, quadratic/composite-geometry modeling, confounding-variable repair, and CPI/civic tables.',
      itemIds: challengingIds.length >= 20 ? challengingIds : items.slice(-60).map((i) => i.id),
      unscored: true,
      releaseEligible: false,
    },
  ];

  // 3 balanced timed practice forms (100 items each covering all 4 GED subjects = 300 total)
  const practiceForms = [0, 1, 2].map((formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length; i += 3) formItems.push(items[i].id);
    return {
      id: `ged-form-${formIdx + 1}`,
      title: `GED Complete Four-Subject Independent Practice Form ${formIdx + 1}`,
      description: `Unofficial ${formItems.length}-question balanced four-subject sampler (RLA, Mathematical Reasoning, Science, and Social Studies) for timed pacing practice only; does not predict official 100–200 GED Testing Service scaled scores.`,
      estimatedMinutes: 115,
      itemIds: formItems,
      unscored: true,
      officialItem: false,
      scorePrediction: false,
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
  buildGedWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

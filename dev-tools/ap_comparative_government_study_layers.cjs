#!/usr/bin/env node
'use strict';

// Study layers for the AP Comparative Government and Politics Native Learning Library (5 Official CED Units):
// 5 quickReference cards, 25 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unscored official-type FRQ workshops (Conceptual Analysis, Quantitative Analysis, Comparative Analysis, Argument Essay),
// 15 flashcards (all back >= 80c), 5 memoryAids, 15 topicDiagnosticRoutes,
// 8 studySessionPlans, 5 spacedReviewPlans, 5 unitReviewRoutes, 3 reviewLadders, 3 practiceForms.

const { COMP_GOV_UNITS, unitReferences } = require('./ap_comparative_government_blueprint.cjs');

function chId(unitNum) {
  return `ap-comp-gov-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return COMP_GOV_UNITS[unitNum - 1].id;
}

function buildCompGovStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (5 — 1 per unit)
  const quickReference = [
    {
      id: 'ap-comp-gov-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Methods, Indicators, Regimes, Territory & Legitimacy',
      formulas: [
        'Core Four: State (sovereign territory) vs. Regime (enduring rules) vs. Government (current leaders) vs. Nation (shared identity).',
        'Quantitative Indicators: Higher HDI (0-1) = better; Higher Gini (0-1 / 0-100) = MORE inequality; Higher Fragile States = LESS stable.',
        'Regime Map: Liberal Democracy (UK); Transitioning Democracies (Mexico, Nigeria); Authoritarian/Hybrid (China, Iran, Russia).',
        'Territorial Split: Unitary (China, Iran, UK w/ devolution) vs. Federal (Mexico 32, Nigeria 36, Russia asymmetric).',
        'Legitimacy Pillars: Traditional (custom/monarchy/clerics), Charismatic (founder), Rational-Legal (constitution/law), plus Performance.',
      ],
      decisionRules: [
        'Election turnover changes GOVERNMENT only; overthrowing constitutional rules changes REGIME.',
        'Never call the UK federal: Westminster retains legal parliamentary sovereignty over devolved Scotland/Wales/NI.',
        'Verify polarity of every index (higher Gini = worse inequality; higher HDI = higher development).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-comp-gov-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: 6-Country Executives, Legislatures & Courts',
      formulas: [
        'Parliamentary (UK): Monarch (HoS) + PM (HoG) fused in Commons; Bicameral (Commons/Lords); no fixed PM term limit; no-confidence removal.',
        'Presidential (Mexico, Nigeria): Single directly elected Pres (HoS+HoG); Mexico 1x6yr sexenio, Nigeria 2x4yr; Bicameral legislatures.',
        'Semi-Presidential (Russia): Dominant Pres (term clock reset 2020) + PM; Bicameral Federal Assembly (450 Duma + Fed Council).',
        'Single-Party (China) & Theocratic (Iran): Both UNICAMERAL (NPC ~3,000; Majles 290); Xi (CCP GenSec) & Supreme Leader hold apex power.',
        'Judicial Independence: UK SC checks ministers (cannot strike down Acts); Mex/Nig review laws; China/Iran/Russia = rule BY law.',
      ],
      decisionRules: [
        'Unicameral = China & Iran ONLY; the other four core countries are all Bicameral.',
        'In Iran, the unelected Supreme Leader (NOT the elected President) commands the military, IRGC, and judiciary.',
        'In China, CCP General Secretary (party office) carries more real power than PRC Premier (state head of government).',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-comp-gov-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Civil Society, Participation, Liberties & Cleavages',
      formulas: [
        'Civil Society: Voluntary non-state NGOs/unions; repressed via Russia foreign-agent laws & China police NGO registration.',
        'Participation: Conventional (voting, Mexico 50% gender parity) vs. Unconventional (#EndSARS Nigeria, Woman Life Freedom Iran).',
        'Digital Authoritarianism: China Great Firewall; Iran protest internet blackouts; Russia independent-media criminalization.',
        'Cleavages: Coinciding (stacking divides -> Nigeria North-South conflict) vs. Cross-Cutting (overlapping loyalties -> moderates strife).',
        'Key Country Fault Lines: UK (Scotland/NI/Brexit), China (coastal-inland, Xinjiang/Tibet), Mexico (North-South, Chiapas), Iran (Persian/Azeri/Kurd).',
      ],
      decisionRules: [
        'Never cite government ministries or state courts as "civil society" (civil society is strictly non-state!).',
        'Coinciding cleavages AMPLIFY polarization; cross-cutting cleavages MODERATE polarization.',
        'Remember Iran is predominantly Persian and ~90% Shia Muslim—NOT Arab or Sunni.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-comp-gov-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Electoral Math, Party Systems & Corporatism',
      formulas: [
        'SMD Plurality / FPTP (UK, Nigeria): Most votes wins -> large seat bonus, high Gallagher index, fewer parties (Duverger Law).',
        'Mixed-Member: Mexico Chamber (300 SMD + 200 PR, 8% over-rep cap); Russia Duma (225 SMD + 225 PR, 5% PR threshold).',
        'Special Rules: Nigeria Pres needs plurality + >= 25% in >= 24/36 states; Iran Guardian Council vets candidates.',
        'Party Systems: One-Party (China), Dominant (Russia), Multiparty (UK, Mexico, Nigeria), Factional Non-Party (Iran).',
        'Interest Groups: Pluralism (UK autonomous competition) vs. State Corporatism (China ACFTU peak monopoly) vs. Prebendalism (Nigeria).',
      ],
      decisionRules: [
        'One-Party (China: rivals illegal) != Dominant-Party (Russia: rivals legal on ballot yet structurally suppressed).',
        'Corporatism means state-chartered sector peak groups (labor/farmers), NOT rule by private corporations.',
        'Large seat-share bonus over vote-share in a data table signals SMD Plurality (FPTP).',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-comp-gov-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Liberalization, Supranationalism, Demographics & Rentier States',
      formulas: [
        'Liberalization: China SEZs/WTO (state capitalism); Mexico ISI -> NAFTA/USMCA; UK Thatcherism; Russia 1990s shock therapy -> oligarchs.',
        'Supranational Trade-Off: EU/Brexit (UK sovereignty vs. single market), IMF/World Bank SAPs (Nigerian subsidy cuts), OPEC, ECOWAS, WTO.',
        'Demographics: Aging/shrinking (China, Russia, UK pensions/NHS) vs. Youth Bulge (Nigeria >40% under 15 -> jobs/schools).',
        'Rentier States: Iran, Nigeria, Russia depend heavily on oil/gas exports (NIOC, NNPC, Gazprom/Rosneft).',
        'Resource Curse: Low citizen taxation weakens accountability; Dutch Disease hurts manufacturing; oil price drops wreck budgets.',
      ],
      decisionRules: [
        'Economic liberalization does NOT guarantee democratization (China and Russia prove authoritarian state capitalism).',
        'Compute rentier budget shocks quantitatively: oil_share * price_drop_pct = total budget revenue loss %.',
        'Keep demographic directions sharp: China & Russia = aging crisis; Nigeria = youth-bulge job/school pressure.',
      ],
      references: unitReferences(5),
    },
  ];

  // 2. Glossary (25 terms — 5 per unit)
  const glossarySpecs = [
    [1, 'Empirical vs. Normative Statement', 'Empirical claims describe observable, testable facts or data; normative claims express value judgments about what policies or regimes ought to be.'],
    [1, 'Political Regime', 'Enduring set of fundamental constitutional rules, norms, and power structures (democratic or authoritarian) persisting across changes in leadership.'],
    [1, 'Gini Coefficient', 'Statistical measure of income or wealth inequality ranging from 0 (perfect equality) to 1 or 100 (maximum concentration in one household).'],
    [1, 'Asymmetric Devolution', 'Delegation of legislative powers from a sovereign unitary parliament (UK Westminster) to regional assemblies (Scotland, Wales, NI) at differing scopes.'],
    [1, 'Rational-Legal Legitimacy', 'Citizen acceptance of state authority grounded in transparent constitutional rules, impersonal laws, and regular procedures rather than personal charisma or custom.'],
    [2, 'Fusion of Powers', 'Parliamentary arrangement (UK) where the Prime Minister and cabinet sit inside and depend directly upon a majority of the elected legislature.'],
    [2, 'Semi-Presidential System', 'Dual-executive structure (Russia) pairing a directly elected president (head of state) with a prime minister (head of government) accountable to parliament.'],
    [2, 'Sexenio', 'Mexico constitutional single non-renewable six-year presidential term designed after the 1910 Revolution to prevent personalist dictatorship.'],
    [2, 'Guardian Council (Iran)', 'Unelected 12-member body (6 clerics, 6 jurists) vetting electoral candidates and vetoing Majles legislation deemed contrary to Sharia or the constitution.'],
    [2, 'Rule of Law vs. Rule by Law', 'Rule of law binds rulers and citizens equally under independent courts; rule by law uses subordinate courts selectively as tools of regime control.'],
    [3, 'Civil Society', 'Voluntary citizen organizations independent of the state—NGOs, independent unions, civic clubs, faith charities—that aggregate interests and check power.'],
    [3, 'Political Efficacy', 'Citizens belief that they understand politics and that their individual or collective participation can meaningfully influence government decisions.'],
    [3, 'Digital Authoritarianism', 'State deployment of internet firewalls, content censorship, surveillance, and network shutdowns (China Great Firewall, Iran blackouts) to suppress dissent.'],
    [3, 'Coinciding Cleavages', 'Reinforcing societal fault lines where ethnicity, religion, region, and income align onto the same rival groups (e.g., Nigeria North-South divide), heightening conflict.'],
    [3, 'Cross-Cutting Cleavages', 'Intersecting social divisions that give citizens overlapping loyalties across multiple groups, moderating political polarization and facilitating compromise.'],
    [4, 'SMD Plurality (First-Past-the-Post)', 'Electoral rule awarding each single-member district seat to the candidate winning the most votes (even < 50%), magnifying majorities and penalizing minor parties.'],
    [4, 'Gallagher Disproportionality Index', 'Quantitative score sqrt(0.5 * sum((v_i - s_i)^2)) measuring the mismatch between parties national vote shares and legislative seat shares.'],
    [4, 'Dominant-Party System', 'Party system allowing multiple legal opposition parties on ballots while one ruling party (e.g., United Russia) wins continuously via state advantages.'],
    [4, 'State Corporatism', 'System where the state officially charters and co-opts one peak association per economic sector (e.g., China ACFTU) while suppressing independent rivals.'],
    [4, 'Prebendalism', 'Entrenched Nigerian patron-client practice in which elected or appointed officials treat state offices as personal fiefdoms to distribute oil rents to loyalists.'],
    [5, 'Import Substitution Industrialization (ISI)', 'Protectionist development strategy using high tariffs and state-owned firms (mid-20th-century Mexico) to replace foreign manufactured imports with domestic goods.'],
    [5, 'Special Economic Zones (SEZs)', 'Designated Chinese coastal zones opened under Deng Xiaoping offering tax incentives and market rules to attract foreign direct investment (FDI).'],
    [5, 'Hukou System', 'China household registration system tying healthcare, education, and welfare benefits to birthplace, historically disadvantaging rural-to-urban migrant workers.'],
    [5, 'Rentier State', 'State deriving a dominant portion of national fiscal revenue from exporting natural resources (oil/gas in Iran, Nigeria, Russia) rather than domestic taxation.'],
    [5, 'Dutch Disease', 'Resource-curse economic distortion in which booming natural-resource exports appreciate domestic currency and crowd out non-oil manufacturing and agriculture.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-comp-gov-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-comp-gov-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Separating State, Regime & Government and Reading Comparative Index Polarity',
      targetMisconception: 'Calling an election defeat a "regime change," labeling the UK federal, or misreading higher Gini as greater equality.',
      stages: [
        { stage: 1, title: 'Test Constitutional Rules', instruction: 'Ask whether constitutional rules changed (Regime) or only officeholders changed (Government); never conflate the two.' },
        { stage: 2, title: 'Check Legal Sovereignty of Regions', instruction: 'Memorize the 3-3 split: Unitary = China, Iran, UK (devolution revocable); Federal = Mexico, Nigeria, Russia.' },
        { stage: 3, title: 'Audit Indicator Direction First', instruction: 'Before answering any data item, label whether higher = better (HDI, GDP/cap) or higher = worse (Gini inequality, Fragile States).' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-comp-gov-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Mapping Real Apex Executive Power & Unicameral vs. Bicameral Legislatures',
      targetMisconception: 'Treating Iran elected President or China Premier as supreme leaders, or claiming the UK Supreme Court strikes down Acts of Parliament.',
      stages: [
        { stage: 1, title: 'Distinguish Formal Title from Real Power', instruction: 'Lock real apex power: Iran = Supreme Leader; China = CCP General Secretary; Russia = President; UK = PM; Mexico/Nigeria = President.' },
        { stage: 2, title: 'Lock the 4-vs-2 Chamber Split', instruction: 'Unicameral = China (NPC) and Iran (Majles) ONLY; Mexico, Nigeria, Russia, and UK are all Bicameral.' },
        { stage: 3, title: 'Apply Parliamentary Sovereignty Boundary', instruction: 'Confirm UK Supreme Court checks ministerial legality independently yet cannot invalidate primary Westminster Acts.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-comp-gov-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Fixing Coinciding vs. Cross-Cutting Cleavages & Non-State Civil Society Boundaries',
      targetMisconception: 'Reversing coinciding and cross-cutting effects on conflict or listing state institutions as civil society.',
      stages: [
        { stage: 1, title: 'Apply Non-State Civil Society Filter', instruction: 'Accept ONLY voluntary, non-state groups (NGOs, autonomous unions, civic associations); reject ministries, armies, and ruling-party bureaus.' },
        { stage: 2, title: 'Check Stacking vs. Overlap', instruction: 'Coinciding = ethnicity + religion + region stack (Nigeria North-South -> higher conflict); Cross-cutting = loyalties overlap (moderates conflict).' },
        { stage: 3, title: 'Verify Ethnic/Religious Demographics', instruction: 'Keep facts exact: Iran = Shia Persian (~90% Shia); China = >91% Han; Nigeria = ~50/50 Muslim North / Christian South.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-comp-gov-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Diagnosing Electoral Disproportionality, One-Party vs. Dominant-Party & Corporatism',
      targetMisconception: 'Confusing China one-party state with Russia dominant-party system, or mistaking corporatism for private corporate rule.',
      stages: [
        { stage: 1, title: 'Compare Vote Share to Seat Share', instruction: 'If leading party seat share vastly exceeds vote share (high Gallagher index), diagnose SMD Plurality / FPTP majority bonus.' },
        { stage: 2, title: 'Test Legality of Opposition Ballots', instruction: 'Rival parties constitutionally barred from contesting national power = One-Party (China); legal rivals structurally suppressed = Dominant-Party (Russia).' },
        { stage: 3, title: 'Define State Corporatism Precisely', instruction: 'Anchor corporatism to state-chartered peak sector monopolies (China ACFTU, historic PRI CTM) contrasting with UK pluralism.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-comp-gov-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Decoupling Economic Liberalization from Democratization & Matching Demographics',
      targetMisconception: 'Assuming market reform guarantees democracy, reversing ISI and neoliberalism, or confusing China aging crisis with Nigeria youth bulge.',
      stages: [
        { stage: 1, title: 'Test Modernization Theory Against China', instruction: 'Cite China SEZs + WTO boom alongside hardened CCP authoritarianism to prove market growth does not automatically bring democracy.' },
        { stage: 2, title: 'Contrast ISI vs. Neoliberalism', instruction: 'ISI = high tariffs + state enterprises shielding local industry; Neoliberalism = tariff cuts, privatization, FDI, and austerity.' },
        { stage: 3, title: 'Match Population Pyramid to Policy', instruction: 'China/Russia/UK = aging populations (pension & labor strain); Nigeria = youth bulge (>40% under 15 -> schools & employment strain).' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-comp-gov-pb-06',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Tracing the Rentier-State Resource Curse & Quantitative Comparative FRQ Execution',
      targetMisconception: 'Assuming oil wealth guarantees democratic stability or writing vague country comparisons without explicit causal links.',
      stages: [
        { stage: 1, title: 'Link Oil Rents to Taxation & Accountability', instruction: 'Trace oil export revenue -> low reliance on domestic income taxes -> weak legislative bargaining power + patronage funding.' },
        { stage: 2, title: 'Quantify Price-Shock Vulnerability', instruction: 'Multiply oil revenue share by crude price drop % to show immediate budget contraction (e.g., 75% * 40% = 30% revenue loss).' },
        { stage: 3, title: 'Close the Comparative Loop on FRQs', instruction: 'In every comparative response, explicitly name BOTH countries and explain HOW the institutional difference causes the outcome.' },
      ],
      references: unitReferences(5),
    },
  ];

  // 4. Four Unscored Official-Type FRQ Workshops (Conceptual, Quantitative, Comparative, Argument)
  const constructedResponseWorkshops = [
    {
      id: 'ap-comp-gov-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'FRQ Workshop 1 (Conceptual Analysis): Political Legitimacy, Devolution & Institutional Stability',
      frqType: 'Conceptual Analysis (AP Comparative Government FRQ 1 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Respond to all parts of the conceptual prompt without focusing on a single country unless specified. (a) Define political legitimacy. (b) Describe one difference between rational-legal legitimacy and traditional legitimacy. (c) Explain how a unitary state can use devolution to strengthen political legitimacy among regional minorities. (d) Explain one risk that asymmetric devolution poses to national political stability or unity in a unitary state.',
      taskParts: ['(a) Define political legitimacy accurately', '(b) Contrast rational-legal and traditional legitimacy', '(c) Explain how devolution enhances legitimacy in a unitary state', '(d) Explain one stability risk created by asymmetric devolution'],
      planningFrame: [
        'Part (a): Define political legitimacy precisely as citizens shared belief that the state/regime holds the rightful moral and legal authority to rule.',
        'Part (b): Contrast rational-legal (impersonal written constitutions, statutory procedures, competitive elections) vs. traditional (longstanding custom, monarchy, religious heritage).',
        'Part (c)-(d): Link devolution (UK Scotland/Wales/NI) -> local self-rule over education/health satisfies regional identity -> boosts legitimacy; Risk -> regional parliaments empower nationalist parties (SNP) demanding full independence referenda.',
      ],
      successCriteria: [
        'Defines legitimacy as citizen acceptance of the RIGHT to rule (not merely coercive compliance or popularity of one leader).',
        'Clearly distinguishes impersonal codified rules (rational-legal) from inherited custom/heritage (traditional).',
        'Closes the causal chain for BOTH how devolution calms grievances (local autonomy) AND how it can empower separatist movements.',
      ],
      sampleOutline: [
        'Definition: Political legitimacy is the widespread belief among citizens that a regime and its institutions possess the rightful authority to govern and make binding decisions.',
        'Contrast: Rational-legal legitimacy derives from impersonal constitutional rules, statutes, and transparent procedures, whereas traditional legitimacy rests on longstanding historical custom, hereditary succession, or sacred religious tradition.',
        'Devolution & Risk: Granting devolved legislative power to regional minorities (e.g., Scotland within the unitary UK) increases legitimacy by letting local voters control regional services like health and education. However, asymmetric devolution can foster distinct regional party systems (such as the SNP) that use devolved platforms to mobilize demands for complete secession, threatening unitary cohesion.',
      ],
      commonPitfalls: [
        'Confusing legitimacy (right to rule) with sovereignty (legal monopoly of force over territory) or mere stability.',
        'Describing devolution as creating a constitutionally sovereign federal system instead of revocable central delegation.',
        'Omitting the causal "because/therefore" link connecting regional parliaments to heightened separatist mobilization.',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-comp-gov-ws-02',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'FRQ Workshop 2 (Quantitative Analysis): Electoral Seat-Vote Disproportionality & Rentier Budgets',
      frqType: 'Quantitative Analysis (AP Comparative Government FRQ 2 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Consider comparative legislative election data for two core course countries: In Country A (650 seats, SMD Plurality), Party 1 wins 34.0% of the national vote and 412 seats (63.4%), Party 2 wins 23.7% of the vote and 121 seats (18.6%), and Party 3 wins 12.2% of the vote and 72 seats (11.1%). In Country B (500 seats, 300 SMD + 200 PR with an 8% single-party over-representation cap), the leading coalition wins 54.0% of the vote and 364 seats (72.8% across allied parties, with the largest single party capped below 60%). (a) Identify the numerical percentage-point seat bonus earned by Party 1 in Country A. (b) Describe the overall pattern of seat-vote disproportionality shown in Country A. (c) Explain how SMD plurality rules produce this quantitative pattern in Country A (UK). (d) Explain how adding 200 proportional representation seats and an 8% single-party over-representation cap in Country B (Mexico) alters minor-party representation compared to pure SMD plurality.',
      taskParts: ['(a) Calculate Party 1 exact percentage-point seat bonus in Country A', '(b) Describe the quantitative seat-vote pattern accurately', '(c) Explain the institutional SMD plurality mechanism creating the bonus', '(d) Explain how Mexico 200 PR seats + 8% cap modify minor-party seat shares'],
      planningFrame: [
        'Part (a): Compute 63.4% - 34.0% = +29.4 percentage points (412/650 = 63.38% minus 34.0% = +29.38 pp).',
        'Part (b): Describe clearly: the largest party (Party 1) is heavily OVER-represented (+29.4 pp bonus), whereas trailing parties (Party 2 and Party 3) are systematically UNDER-represented.',
        'Part (c)-(d): Explain FPTP winner-take-all districts reward pluralities across hundreds of constituencies (Duverger mechanical effect); Mexico 200 PR seats allocate proportional representation to smaller parties above 3% while capping any single party over-representation at +8 pp (though allied coalitions can still super-aggregate).',
      ],
      successCriteria: [
        'Reports the exact quantitative calculation (+29.4 percentage points) with clear units ("percentage points", not raw seats).',
        'Accurately contrasts over-representation of the front-runner against under-representation of trailing parties.',
        'Explains the mechanical winner-take-all SMD effect and correctly links Mexico 200 PR seats + 8% cap to preserving legislative voice for minor parties.',
      ],
      sampleOutline: [
        'Quantitative Bonus: Party 1 won 63.4% of seats on 34.0% of votes, producing an exact seat bonus of +29.4 percentage points (+29.38 pp).',
        'Pattern: Seat allocation in Country A (UK) is sharply disproportional—magnifying the largest party plurality into an overwhelming parliamentary majority while compressing trailing parties seat shares below their vote shares.',
        'SMD Mechanism: Under single-member district plurality (FPTP), winning a narrow 35% plurality in hundreds of individual constituencies awards 100% of each seat, wasting runners-up votes and creating a huge majority bonus.',
        'Mixed-Member Modification: In Country B (Mexico), allocating 200 of 500 seats via regional PR lists allows smaller parties failing to win local SMD districts to gain representation proportional to national vote share, while the 8% cap limits single-party seat inflation.',
      ],
      commonPitfalls: [
        'Subtracting raw seat count (412) from percentage (34%) instead of converting 412/650 to 63.4% first.',
        'Claiming SMD plurality requires winning > 50% of the district vote.',
        'Forgetting to specify how Mexico 200 PR seats specifically rescue minor parties that finish second or third in local districts.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-comp-gov-ws-03',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'FRQ Workshop 3 (Comparative Analysis): Executive-Legislative Checks in Two Core Countries',
      frqType: 'Comparative Analysis (AP Comparative Government FRQ 3 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Compare how executive power is checked by legislative institutions in TWO different AP Comparative Government core countries (for example, the United Kingdom and Nigeria, OR Mexico and China). (a) Define legislative oversight. (b) Describe one institutional mechanism through which the legislature checks the executive in Country 1. (c) Describe one institutional mechanism (or institutional constraint limiting oversight) in Country 2. (d) Explain why legislative checks on the executive operate more effectively in one of your two chosen countries than in the other.',
      taskParts: ['(a) Define legislative oversight precisely', '(b) Describe one concrete legislative check in Country 1', '(c) Describe one concrete legislative check or limit in Country 2', '(d) Explain the causal institutional reason why oversight is stronger in one country'],
      planningFrame: [
        'Part (a): Define legislative oversight as parliamentary/congressional monitoring, investigation, budget scrutiny, and accountability review of executive actions and bureaucracies.',
        'Part (b): Country 1 (United Kingdom): Weekly Prime Minister Questions (PMQs), select-committee hearings, and the ultimate power of a House of Commons vote of no confidence.',
        'Part (c)-(d): Country 2 (China): Although the NPC formally approves budgets and laws, it meets ~2 weeks/year and is dominated by CCP Politburo leadership (rubber stamp). Explain WHY UK oversight is stronger: competitive multiparty opposition, free press, and fusion accountability vs. CCP one-party monopoly.',
      ],
      successCriteria: [
        'Provides a crisp, accurate definition of legislative oversight.',
        'Names specific real institutions in BOTH chosen countries (e.g., House of Commons/PMQs/no-confidence in UK; National Assembly impeachment/budget in Nigeria; NPC/CCP Politburo in China).',
        'Explicitly compares BOTH countries in Part (d) with a causal explanation tied to regime type, party competition, or constitutional separation.',
      ],
      sampleOutline: [
        'Definition: Legislative oversight is the formal monitoring, auditing, questioning, and review of executive policies, spending, and administrative agencies by the national legislature.',
        'Country 1 (United Kingdom): In the House of Commons, the official opposition questions the Prime Minister weekly during PMQs, bipartisan Select Committees scrutinize ministers, and a Commons majority can remove the government via a vote of no confidence.',
        'Country 2 (China): While the unicameral National People Congress (NPC) constitutionally holds authority to amend laws and approve state budgets, it convenes briefly once annually and rarely challenges proposals pre-approved by the CCP Politburo Standing Committee.',
        'Comparative Explanation: Legislative checks operate far more effectively in the United Kingdom than in China because competitive multiparty elections and protected parliamentary opposition give British MPs independent incentives and legal authority to challenge ministers, whereas China single-party nomenklatura ensures NPC delegates remain subordinate to CCP leadership.',
      ],
      commonPitfalls: [
        'Choosing two countries yet describing only one in Part (d) without closing the explicit comparison.',
        'Describing China NPC formal constitutional powers on paper without noting CCP dominance in practice.',
        'Confusing UK Prime Minister Questions with judicial review.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-comp-gov-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'FRQ Workshop 4 (Argument Essay): Natural-Resource Wealth vs. Political Stability & Democratization',
      frqType: 'Argument Essay (AP Comparative Government FRQ 4 Style)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Develop an argument evaluating whether abundant natural-resource wealth (such as oil and natural gas) strengthens OR undermines long-term political stability and democratic governance. In your essay: (1) Articulate a defensible claim or thesis establishing a clear line of reasoning; (2) Support your claim with TWO specific pieces of evidence drawn from DIFFERENT AP Comparative Government core countries (China, Iran, Mexico, Nigeria, Russia, United Kingdom); (3) Use clear comparative reasoning to explain how your evidence proves your claim; and (4) Respond to an opposing or alternative perspective using concession, refutation, or rebuttal.',
      taskParts: ['(1) Defensible thesis with explicit line of reasoning', '(2) Two specific pieces of evidence from two different core countries', '(3) Explicit causal reasoning tying evidence back to thesis', '(4) Rebuttal or concession addressing an alternative perspective'],
      planningFrame: [
        'Thesis: Abundant hydrocarbon wealth primarily UNDERMINES long-term political stability and democratic governance because rentier oil revenues weaken citizen-taxation accountability, entrench corruption, and expose state budgets to volatile commodity shocks.',
        'Evidence 1 (Nigeria): Oil accounts for the bulk of export earnings and federal revenue via NNPC, fueling prebendal corruption, Niger Delta environmental grievances/militancy, and recurring fiscal crises whenever crude prices fall.',
        'Evidence 2 (Russia or Iran): Russia Gazprom/Rosneft energy rents financed Kremlin centralization, patronage, and repression of independent media/opposition while shielding the state from taxpayer bargaining.',
        'Counterargument & Rebuttal: Acknowledge alternative view that resource rents can fund stabilizing social subsidies or sovereign wealth funds (e.g., UK North Sea oil within pre-existing strong rational-legal institutions), then rebut by showing that without pre-existing rule of law (as in Nigeria, Iran, Russia), rents systematically entrench rentier fragility.',
      ],
      successCriteria: [
        'Thesis takes a clear, defensible stance with an explicit causal "because" line of reasoning (not merely restating the prompt).',
        'Supplies concrete, accurate evidence from TWO DIFFERENT core course countries (e.g., Nigeria + Russia/Iran, or UK contrast).',
        'Connects both country examples explicitly back to the thesis via rentier-state / resource-curse causal mechanisms.',
        'Directly addresses a counterargument (e.g., UK North Sea oil or short-term subsidy stability) with reasoned concession or rebuttal.',
      ],
      sampleOutline: [
        'Thesis: Although oil exports generate short-term fiscal windfalls, abundant natural-resource wealth ultimately undermines long-term political stability and democratic accountability because rentier revenues sever the taxation-representation link, fuel corruption, and create boom-and-bust fiscal crises.',
        'Evidence 1 (Nigeria): Nigeria heavy dependence on Niger Delta crude oil via NNPC entrenched prebendalism—officials diverting state oil rents into patron-client networks—while severe oil spills sparked militant unrest in the Delta and global oil downturns triggered painful fuel-subsidy cuts and protests.',
        'Evidence 2 (Iran / Russia): In Russia, state control of Gazprom and Rosneft hydrocarbon rents allowed the Kremlin to finance domestic security agencies and welfare handouts without bargaining with an independent tax-paying parliament, accelerating democratic backsliding.',
        'Counterargument & Rebuttal: Critics note that natural-resource revenues can bolster stability when invested prudently, as the United Kingdom did with North Sea oil revenues in the late 20th century. However, the UK already possessed centuries-old rational-legal institutions, an independent judiciary, and a diversified tax base BEFORE oil extraction began; where oil wealth precedes strong rule of law (as in Nigeria, Russia, and Iran), the resource curse systematically undermines accountability.',
      ],
      commonPitfalls: [
        'Writing a vague thesis ("Natural resources have both pros and cons") with no defensible stance or line of reasoning.',
        'Citing two examples from the SAME country or using non-core countries (like Norway or Saudi Arabia) instead of the 6 AP core countries.',
        'Ignoring the mandatory counterargument/rebuttal paragraph, which costs the final rubric point.',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (15 — 3 per unit, every back >= 85 chars!)
  const flashcardSpecs = [
    [1, 'How do political scientists distinguish a STATE, a REGIME, a GOVERNMENT, and a NATION?', 'A state is enduring sovereign territory; a regime is the lasting constitutional rules; a government is current officeholders; a nation is a group sharing cultural and political identity.'],
    [1, 'Which three AP Comparative Government core countries are UNITARY states, and which three are FEDERAL states?', 'China, Iran, and the United Kingdom (with revocable regional devolution) are unitary states; Mexico (32 entities), Nigeria (36 states), and Russia (asymmetric federation) are federal.'],
    [1, 'How do higher numerical scores on the UNDP HDI compare in meaning to higher scores on the Gini coefficient?', 'Higher HDI (closer to 1.0) signals BETTER health, education, and income outcomes, whereas a higher Gini coefficient signals GREATER income inequality (worse distribution).'],
    [2, 'Who holds real apex executive power in Iran and China compared to their secondary executive offices?', 'In Iran, the unelected Supreme Leader outranks the elected President; in China, the CCP General Secretary (paramount party leader) outranks the Premier of the State Council.'],
    [2, 'Which two core countries have UNICAMERAL national legislatures, and what body constrains each one?', 'China (National People Congress, ~3,000 seats, subordinate to the CCP Politburo) and Iran (Majles, 290 seats, checked by the unelected 12-member Guardian Council Sharia veto).'],
    [2, 'Why cannot the independent Supreme Court of the United Kingdom strike down a primary Act of Parliament?', 'Under the British constitutional principle of parliamentary sovereignty, Parliament is the supreme legal authority, so the UK Supreme Court reviews executive legality without voiding statutes.'],
    [3, 'What distinguishes independent CIVIL SOCIETY from state agencies, and how do Russia and China restrict it?', 'Civil society consists of voluntary non-state NGOs and associations; Russia enforces restrictive "foreign agent" laws while China requires police supervision and bans rival advocacy NGOs.'],
    [3, 'How do COINCIDING social cleavages differ from CROSS-CUTTING cleavages in their impact on political stability?', 'Coinciding cleavages stack ethnicity, religion, region, and poverty onto the same rival groups (Nigeria North-South), amplifying conflict; cross-cutting cleavages overlap identities and moderate strife.'],
    [3, 'What institutional reform dramatically increased women legislative representation in Mexico compared to Nigeria?', 'Mexico enacted binding constitutional 50/50 gender-parity quotas enforced across party ballots and PR lists, lifting women to ~50% of Congress compared to under 10% in Nigeria.'],
    [4, 'Why does Single-Member District Plurality (FPTP) in the UK produce high Gallagher disproportionality?', 'Winner-take-all pluralities across 650 districts magnify the leading party vote share into a large parliamentary majority bonus while penalizing geographically dispersed third parties.'],
    [4, 'What is the exact institutional difference between China ONE-PARTY system and Russia DOMINANT-PARTY system?', 'China constitutionally bars rival parties from contesting national power (CCP monopoly), whereas Russia allows legal opposition parties on Duma ballots while rigging media and resources for United Russia.'],
    [4, 'How does STATE CORPORATISM (e.g., China ACFTU) differ from DEMOCRATIC PLURALISM (e.g., the UK)?', 'Under state corporatism the government charters and co-opts one licensed peak association per sector to control society, whereas pluralism lets many autonomous interest groups compete freely.'],
    [5, 'How did Mexico economic transition from ISI to neoliberalism change its trade and industrial policy?', 'Mexico moved from high-tariff state-owned Import Substitution Industrialization (ISI) to privatizing state firms, lowering tariffs, expanding export maquiladoras, and joining NAFTA/USMCA.'],
    [5, 'How do China and Nigeria primary 21st-century demographic challenges point in opposite directions?', 'China faces rapid population aging and shrinking working-age cohorts straining pensions (legacy of One-Child Policy), whereas Nigeria faces a massive youth bulge (>40% under 15) straining jobs and schools.'],
    [5, 'Through what political and economic mechanisms does the RESOURCE CURSE afflict rentier states like Nigeria, Iran, and Russia?', 'Dependence on oil export rents reduces reliance on domestic citizen taxation (weakening democratic accountability), fuels corruption and Dutch Disease, and exposes budgets to global price crashes.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-comp-gov-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (5 — 1 per unit)
  const memoryAidSpecs = [
    [1, 'UNITARY CIU / FEDERAL MNR + GINI UP = UNEQUAL', 'Unitary = China, Iran, UK; Federal = Mexico, Nigeria, Russia; election turnover swaps Government, never Regime; higher Gini means more inequality.'],
    [2, 'UNICAMERAL CI / BICAMERAL MNRU + APEX POWER', 'Unicameral = China & Iran only; UK Supreme Court checks ministers yet obeys parliamentary sovereignty; Supreme Leader > Iran Pres; CCP GenSec > China Premier.'],
    [3, 'COINCIDING = CONFLICT STACKS / CROSS-CUTTING = CALMS', 'Nigeria North-South stacks religion, ethnicity, region, and poverty; civil society is strictly voluntary NON-STATE organizations.'],
    [4, 'FPTP MAGNIFIES MAJORITIES + 1-PARTY vs DOMINANT', 'UK FPTP inflates leading-party seats; China bans rival ruling parties (1-party) while Russia rigs ballots against legal rivals (dominant-party).'],
    [5, 'RENTIER = NO TAX, LESS REPRESENTATION + AGING vs YOUTH', 'Oil rents in Iran, Nigeria, Russia weaken tax accountability & invite price shocks; China/Russia age rapidly while Nigeria surges with a youth bulge.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-comp-gov-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Invoke this comparative anchor before answering ${COMP_GOV_UNITS[unit - 1].shortLabel} MCQs or FRQs.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (15 — 1 per section across all 5 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-comp-gov-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, verify all six core countries, and practice ${matchingItems.length} aligned Comparative Government items.`,
      });
    }
  }

  // 8. Study Session Plans (8 — 5 unit sprints + 3 cross-unit FRQ & exam sprints)
  const studySessionPlans = [
    ...COMP_GOV_UNITS.map((u, idx) => ({
      id: `ap-comp-gov-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} (${u.shortLabel}) Six-Country Mastery Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} (${u.officialWeightMin}%-${u.officialWeightMax}% exam weight) across all 6 core countries and 3 chapter sections.`,
      steps: [
        `Read all 3 sections of ${chapters[idx].title} and study the unit concept diagram.`,
        'Complete all 3 inline comparative knowledge checks before inspecting rationales.',
        `Drill ${u.targetItems} unit-aligned Comparative Government MCQs verifying exact country details.`,
        'Review the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-comp-gov-session-06',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 6: Conceptual & Quantitative FRQ Precision (FRQ 1 + FRQ 2)',
      durationMinutes: 55,
      focus: 'Execute crisp conceptual definitions, calculate electoral seat-vote bonuses and rentier budget shocks, and master Playbooks 1 & 4.',
      steps: [
        'Complete FRQ Workshop 1 (Conceptual Analysis) verifying legitimacy and devolution causal chains.',
        'Complete FRQ Workshop 2 (Quantitative Analysis) checking exact percentage-point seat bonuses and mixed-member caps.',
        'Drill Playbooks 1 and 4 alongside Units 1 & 4 flashcards.',
      ],
      sectionIds: [chapters[0].sections[0].id, chapters[0].sections[2].id, chapters[3].sections[0].id],
    },
    {
      id: 'ap-comp-gov-session-07',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Session 7: Six-Country Comparative Institutions & Argument Essay Lab (FRQ 3 + FRQ 4)',
      durationMinutes: 60,
      focus: 'Build complete 2-country institutional comparisons and write defensible thesis-evidence-rebuttal Argument Essays on the resource curse.',
      steps: [
        'Review the 6-Country Institutional Matrix diagram in Chapter 2.',
        'Complete FRQ Workshop 3 (Comparative Analysis) closing explicit two-country causal comparisons.',
        'Complete FRQ Workshop 4 (Argument Essay) verifying thesis, two distinct core-country evidences, and counterargument rebuttal.',
      ],
      sectionIds: [chapters[1].sections[0].id, chapters[1].sections[1].id, chapters[4].sections[2].id],
    },
    {
      id: 'ap-comp-gov-session-08',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 8: Full-Length 55-MCQ Timed Readiness Simulation & All-6-Country Audit',
      durationMinutes: 60,
      focus: 'Run a timed 55-question Practice Form A simulation (60 minutes) matching the official AP Comparative Government MCQ pace.',
      steps: [
        'Complete Practice Form A (55 original items across all 5 units and 6 core countries) under a 60-minute timer.',
        'Audit any country mix-ups (e.g., Iran vs. Nigeria, China vs. Russia) using Playbooks 2, 3, 5, and 6.',
        'Review all 15 flashcards and all 5 memory aids.',
      ],
      sectionIds: [chapters[2].sections[2].id, chapters[3].sections[1].id, chapters[4].sections[0].id, chapters[4].sections[1].id],
    },
  ];

  // 9. Spaced Review Plans (5 — 1 per unit)
  const spacedReviewPlans = COMP_GOV_UNITS.map((u, idx) => ({
    id: `ap-comp-gov-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Recall all six core countries institutional facts, quantitative definitions, and policy trajectories for ${u.shortLabel}.`,
  }));

  // 10. Unit Review Routes (5 — 1 per unit)
  const unitReviewRoutes = COMP_GOV_UNITS.map((u, idx) => ({
    id: `ap-comp-gov-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-comp-gov-ladder-01',
      title: 'Tier 1: Regimes, Sovereignty & Six-Country Institutional Architecture (Units 1-2)',
      description: 'Lock state/regime/government distinctions, unitary vs. federal rules, executives, legislatures, and judicial review across all 6 core countries.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id, constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-comp-gov-ladder-02',
      title: 'Tier 2: Civil Society, Cleavages, Electoral Math & Party Systems (Units 3-4)',
      description: 'Master coinciding vs. cross-cutting cleavages, SMD/PR/mixed electoral disproportionality, party systems, and pluralism vs. state corporatism.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[1].id],
    },
    {
      id: 'ap-comp-gov-ladder-03',
      title: 'Tier 3: Globalization, Demographics & Rentier-State Political Economy (Unit 5)',
      description: 'Synthesize economic liberalization, Brexit/IMF sovereignty trade-offs, aging vs. youth-bulge policy pressures, and the resource curse.',
      chapterIds: [chId(5)],
      workshopIds: [constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 full-length 55-MCQ official-format AP Comparative Gov simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 55 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 3) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-comp-gov-form-a',
      title: 'Practice Form A: Balanced AP Comparative Government 55-MCQ Exam Simulation',
      description: '55 original single-choice items sampling all 5 CED units and all 6 core countries under the official 60-minute MCQ timing.',
      estimatedMinutes: 60,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-comp-gov-form-b',
      title: 'Practice Form B: Institutions, Electoral Math & Party Systems 55-MCQ',
      description: '55 original single-choice items emphasizing executive-legislative relations, judicial review, disproportionality, and corporatism.',
      estimatedMinutes: 60,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-comp-gov-form-c',
      title: 'Practice Form C: Cleavages, Globalization & Rentier Political Economy 55-MCQ',
      description: '55 original single-choice items integrating social cleavages, demographic transitions, supranationalism, and resource-curse data.',
      estimatedMinutes: 60,
      itemIds: pickBalancedForm(2),
    },
  ];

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

module.exports = { buildCompGovStudyLayers };

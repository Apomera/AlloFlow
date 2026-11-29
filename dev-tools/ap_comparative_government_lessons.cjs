#!/usr/bin/env node
'use strict';

// Native AP Comparative Government and Politics Chapters (5 Official CED Units across 6 Core Countries):
// 5 chapters x 3 rich contentBlocks sections = 15 sections,
// 15 zero-leakage inline knowledge checks (0% tied-or-longer, 0 warningCodes),
// and 5 accessible 4-node diagrams (including a 6-Country Institutional Matrix) + 5 placements.

const { COMP_GOV_UNITS, unitReferences } = require('./ap_comparative_government_blueprint.cjs');

const COMP_GOV_CHAPTER_SPECS = [
  // ===================== UNIT 1: SYSTEMS, REGIMES & LEGITIMACY =====================
  {
    unit: 1,
    summary: 'Master empirical versus normative political science methods, state/regime/government/nation distinctions, democratic versus authoritarian regimes, federalism versus unitary devolution, and political legitimacy.',
    objective: 'Distinguish states, regimes, and governments cleanly and analyze how all six core countries build, sustain, or lose political legitimacy and stability.',
    sections: [
      {
        heading: 'Political Science Methods, Quantitative Indicators, and State vs. Regime vs. Government',
        keyTerms: ['Empirical vs. Normative', 'Gini Coefficient & HDI', 'State Sovereignty', 'Political Regime', 'Government vs. Nation'],
        content: 'Comparative political scientists separate EMPIRICAL statements (observable, testable facts such as "Mexico Gini index fell from 0.52 to 0.44") from NORMATIVE statements (value judgments about what governments ought to do). Quantitative indices summarize national performance: GDP per capita (average economic output), the Gini coefficient (income inequality from 0 perfect equality to 1 complete inequality), the UNDP Human Development Index (geometric mean of life expectancy, education, and GNI per capita), and Freedom House civil-liberty scores. Analytically, a STATE holds permanent territorial sovereignty and a monopoly on legitimate force; a REGIME comprises the enduring fundamental rules and institutional framework (democratic or authoritarian); a GOVERNMENT is the current leadership team occupying office; and a NATION is a cultural group sharing common identity and political aspirations.',
        examples: [
          'When voters in the United Kingdom replaced the Conservative government with a Labour government in 2024, the GOVERNMENT changed while the parliamentary democratic REGIME and British STATE remained intact.',
          'Iran 1979 Islamic Revolution overthrew the Pahlavi monarchy and created a theocratic republic, representing a full REGIME change within the continuing Iranian STATE.',
        ],
        nonExamples: [
          'Calling a routine presidential election defeat in Mexico or Nigeria a "regime change" when constitutional democratic rules persist.',
          'Treating a higher Gini coefficient as evidence of greater income equality (higher Gini strictly means MORE inequality!).',
        ],
        misconception: 'Conflating government turnover (changing prime ministers or presidents) with regime change (overthrowing the constitutional rules of the game) causes systematic errors on comparative FRQs.',
        dataRows: [
          ['State vs. Regime vs. Government', 'State = enduring sovereign territory; Regime = rules; Gov = current leaders', 'Election turnover changes government, NOT regime'],
          ['Gini Index (0 to 1 / 0 to 100)', 'Higher Gini = HIGHER income inequality', 'Does NOT measure total wealth or average GDP'],
          ['UNDP HDI (geometric mean)', 'Combines health, education, and income (0 to 1)', 'Low score in one dimension drags down overall HDI'],
        ],
        retrieval: [
          'Classify each of the following as empirical or normative, and distinguish state, regime, government, and nation using Nigeria and the United Kingdom.',
          'Explain why a country can have high GDP per capita yet a mediocre HDI score or high Gini inequality.',
        ],
        transfer: 'On any AP Comp Gov data question, verify immediately whether higher index numbers mean BETTER (HDI, GDP/capita) or WORSE (Gini inequality, Fragile States Index).',
        check: {
          prompt: 'After a competitive national election in the United Kingdom, the opposition Labour Party wins a majority of House of Commons seats and forms a new cabinet, while the constitutional monarchy and parliamentary rules continue unchanged. Which political concept best describes this event?',
          choices: [
            'A change in government',
            'A full regime transition from authoritarianism to democracy',
            'The dissolution of the unitary British state into a federation',
            'A change in national identity across Great Britain',
          ],
          answerIndex: 0,
          rationale: 'Replacing the ruling prime minister and cabinet through routine elections changes the current GOVERNMENT while leaving the enduring parliamentary democratic regime and British state intact.',
        },
      },
      {
        heading: 'Democratic, Illiberal/Hybrid, and Authoritarian Regimes, Democratization & Sources of Authority',
        keyTerms: ['Procedural vs. Substantive Democracy', 'Illiberal / Hybrid Regime', 'Democratic Consolidation', 'Democratic Backsliding', 'Sources of Authority'],
        content: 'Regimes sit along a spectrum from liberal consolidated democracies (United Kingdom, plus democratizing Mexico and Nigeria since 1999-2000) through hybrid/illiberal competitive-authoritarian regimes (Russia under United Russia, where elections occur yet opposition media, courts, and challengers face systematic state repression) to consolidated authoritarian regimes (China single-party CCP rule and Iran dual theocratic-republican system led by the Supreme Leader). Procedural democracy holds competitive elections, whereas SUBSTANTIVE democracy also guarantees rule of law, independent courts, free press, and minority protections. Democratization consolidates only when democracy becomes "the only game in town" through peaceful turnovers (such as Nigeria 2015 and Mexico 2000), while backsliding erodes checks and balances from within.',
        examples: [
          'Mexico 2000 presidential victory by PAN Vicente Fox ended 71 years of PRI single-party dominance peacefully, marking a milestone in democratic transition.',
          'Russia retains formal multi-party elections and a written constitution yet restricts independent media, disqualifies opposition candidates, and centralizes judicial power—defining an illiberal/authoritarian regime.',
        ],
        nonExamples: [
          'Classifying Iran or Russia as liberal democracies simply because citizens cast ballots in regular presidential and legislative elections.',
          'Describing China as a military junta rather than a civilian single-party authoritarian state where the CCP strictly controls the PLA.',
        ],
        misconception: 'Equating the mere existence of elections with democracy overlooks that authoritarian and hybrid regimes routinely hold tightly managed or vetted elections to manufacture legitimacy.',
        dataRows: [
          ['Liberal Democracy (UK)', 'Free/fair elections + rule of law + independent judiciary + free press', 'Power alternates peacefully via voters'],
          ['Transitioning Democracies (Mexico, Nigeria)', 'Competitive multiparty elections with peaceful turnovers since 1999-2000', 'Tested by corruption, cartel/insurgent violence'],
          ['Authoritarian / Hybrid (China, Iran, Russia)', 'CCP monopoly; clerical Guardian Council vetting; Kremlin media/court capture', 'Elections either absent nationally (China) or non-free'],
        ],
        retrieval: [
          'Explain two institutional mechanisms that distinguish a substantive liberal democracy from an illiberal hybrid regime.',
          'Compare the primary source of regime authority in China (CCP Marxist-nationalist performance), Iran (Velayat-e Faqih Shia clerical jurist), and the UK (parliamentary sovereignty & common law).',
        ],
        transfer: 'Always pair the label "authoritarian" or "illiberal" with a SPECIFIC institutional mechanism (e.g., Guardian Council vetting in Iran, CCP nomenklatura in China, Kremlin media control in Russia).',
        check: {
          prompt: 'Which institutional feature best explains why political scientists classify the Russian Federation as an authoritarian or hybrid regime rather than a substantive liberal democracy despite regular national elections?',
          choices: [
            'Systematic executive control over courts, media, and ballot access',
            'The existence of a written constitution with a bicameral legislature',
            'The formal division of the territory into subnational federal regions',
            'The presence of a directly elected president serving fixed terms',
          ],
          answerIndex: 0,
          rationale: 'Substantive democracy requires independent judiciaries, free press, and open opposition competition; Kremlin capture of media, courts, and candidate registration hollows out electoral fairness.',
        },
      },
      {
        heading: 'Federal vs. Unitary Systems, Devolution, Legitimacy, and State Stability',
        keyTerms: ['Unitary vs. Federal', 'Asymmetric Devolution (UK)', 'Traditional/Charismatic/Rational-Legal Legitimacy', 'Performance Legitimacy', 'State Capacity & Stability'],
        content: 'Territorial power is organized either in UNITARY states—where the central government holds supreme sovereignty and can create or revoke subnational powers (United Kingdom, China, Iran)—or in FEDERAL states—where a constitution divides sovereignty between national and regional governments (Mexico 32 entities, Nigeria 36 states, Russia asymmetric federation). In the UK, unitary Parliament enacted DEVOLUTION creating regional parliaments in Scotland, Wales, and Northern Ireland while legally retaining parliamentary sovereignty to amend or suspend them. Political LEGITIMACY (citizens belief that the regime has the right to rule) rests on Weber three types—traditional (UK monarchy, Iran Shia clerics), charismatic (Mao Zedong, Ayatollah Khomeini), and rational-legal (constitutional rule of law)—reinforced by economic performance legitimacy (China rapid growth) and nationalism.',
        examples: [
          'Nigeria federalism distributes oil revenues and requires presidential winners to secure 25% of votes in at least two-thirds (24 of 36) states to bridge deep North-South ethnic and religious divides.',
          'Russia is constitutionally federal on paper, yet Putin eliminated independent gubernatorial power via federal districts and vertical-of-power centralization, producing "asymmetric federalism" in practice.',
        ],
        nonExamples: [
          'Classifying the United Kingdom as a federal state because Scotland has its own parliament (Scottish powers are DEVOLVED by unitary Westminster statute, not constitutionally sovereign!).',
          'Equating political stability with political legitimacy (a regime can maintain temporary stability through coercion even as popular legitimacy erodes).',
        ],
        misconception: 'Confusing devolution in a unitary state (UK) with constitutional federalism (Mexico/Nigeria) misses that Westminster legally retains authority to alter devolved powers unilaterally.',
        dataRows: [
          ['Unitary States (UK, China, Iran)', 'Central authority supreme; UK uses asymmetric devolution to Scotland/Wales/NI', 'Devolution is revocable by central statute'],
          ['Federal States (Mexico, Nigeria, Russia)', 'Constitutional division of powers between center and states/republics', 'Russia centralizes federal autonomy heavily in practice'],
          ['Weber Three Legitimacy Types', 'Traditional (custom), Charismatic (leader), Rational-Legal (rules/law)', 'Most real regimes blend multiple legitimacy pillars'],
        ],
        retrieval: [
          'Contrast how devolution in the United Kingdom differs legally from constitutional federalism in Nigeria and Mexico.',
          'Identify two threats to state capacity and political stability in Nigeria and Mexico.',
        ],
        transfer: 'Remember the clean 3-vs-3 split across our 6 core countries: Unitary = China, Iran, UK; Federal = Mexico, Nigeria, Russia.',
        check: {
          prompt: 'Which set of three AP Comparative Government core countries are constitutionally organized as UNITARY states rather than federal systems?',
          choices: [
            'China, Iran, and the United Kingdom',
            'Mexico, Nigeria, and the Russian Federation',
            'China, Russia, and the United Kingdom',
            'Iran, Mexico, and the United Kingdom',
          ],
          answerIndex: 0,
          rationale: 'China, Iran, and the United Kingdom are unitary states (even though the UK has devolved regional assemblies), whereas Mexico, Nigeria, and Russia are constitutionally federal systems.',
        },
      },
    ],
  },

  // ===================== UNIT 2: POLITICAL INSTITUTIONS =====================
  {
    unit: 2,
    summary: 'Compare parliamentary, presidential, semi-presidential, single-party, and theocratic executives, bicameral versus unicameral legislatures, removal rules, and judicial independence across all six core countries.',
    objective: 'Map exact institutional linkages among heads of state, heads of government, legislative chambers, and courts across China, Iran, Mexico, Nigeria, Russia, and the United Kingdom.',
    sections: [
      {
        heading: 'Parliamentary, Presidential, Semi-Presidential & Dual Executives Across All 6 Countries',
        keyTerms: ['Fusion of Powers', 'Separation of Powers', 'Head of State vs. Head of Government', 'Semi-Presidential Dual Executive', 'Theocratic Supreme Leader'],
        content: 'Institutional architecture dictates executive-legislative dynamics. In a PARLIAMENTARY system (United Kingdom), executive and legislative branches are FUSED: the Prime Minister (head of government) and Cabinet sit inside the House of Commons, derive authority from a parliamentary majority, and coexist with a ceremonial monarch (head of state). In a PRESIDENTIAL system (Mexico, Nigeria), executive and legislative powers are SEPARATED with independent fixed elections, and a single directly elected President combines Head of State and Head of Government. In a SEMI-PRESIDENTIAL system (Russia), a directly elected President (head of state with dominant foreign/security powers and decree authority) shares executive duties with a Prime Minister (head of government managing domestic policy). Unique authoritarian variants include China dual party-state hierarchy (CCP General Secretary / PRC President Xi Jinping + Premier of the State Council) and Iran dual theocratic-republican executive (unelected Supreme Leader holding supreme command over military/judiciary/media + directly elected President managing day-to-day administration).',
        examples: [
          'In the UK, strong party discipline plus fusion of powers lets a majority Prime Minister pass legislation swiftly without divided-government gridlock, unlike presidential Mexico or Nigeria.',
          'In Iran, the elected President cannot command the Armed Forces or Revolutionary Guard (IRGC) or override the Supreme Leader, who appoints the Chief Justice and half of the Guardian Council.',
        ],
        nonExamples: [
          'Claiming the British Prime Minister is directly elected on a separate national presidential ballot (voters elect local MPs; the majority party leader becomes PM!).',
          'Describing China Premier (head of government) as more powerful than the CCP General Secretary (paramount leader of the party-state).',
        ],
        misconception: 'Assuming the directly elected President of Iran holds supreme state power misses that the unelected Supreme Leader (Faqih) holds ultimate authority over security, courts, and vetting.',
        dataRows: [
          ['UK (Parliamentary)', 'Head of State: Monarch; Head of Gov: Prime Minister (in Commons)', 'Fused branches; no fixed executive gridlock'],
          ['Mexico & Nigeria (Presidential)', 'Single directly elected President = BOTH Head of State & Gov', 'Separated branches; fixed terms; checks & balances'],
          ['Russia, China, Iran (Dual)', 'Russia: Pres + PM; China: GenSec/Pres + Premier; Iran: Supreme Leader + Pres', 'Unequal dual power favors Pres / GenSec / Supreme Leader'],
        ],
        retrieval: [
          'Identify both Head of State and Head of Government for all six AP Comparative Government core countries.',
          'Explain one policy-making advantage and one accountability risk of parliamentary fusion of powers compared to presidential separation of powers.',
        ],
        transfer: 'Verify who holds REAL supreme executive power: UK = PM; Mexico & Nigeria = President; Russia = President; China = CCP General Secretary; Iran = Supreme Leader.',
        check: {
          prompt: 'In which pair of AP Comparative Government core countries does a single directly elected executive combine the roles of BOTH Head of State and Head of Government within a presidential separation-of-powers system?',
          choices: [
            'Mexico and Nigeria',
            'Russia and the United Kingdom',
            'China and the Islamic Republic of Iran',
            'Nigeria and the Russian Federation',
          ],
          answerIndex: 0,
          rationale: 'Both Mexico and Nigeria operate presidential systems with separated branches where one directly elected president serves simultaneously as Head of State and Head of Government.',
        },
      },
      {
        heading: 'Executive Term Limits, Removal Mechanisms, and Legislative Structures & Autonomy',
        keyTerms: ['Vote of No Confidence', 'Impeachment & Sexenio', 'Term-Limit Abolition', 'Bicameral vs. Unicameral', 'Rubber-Stamp Legislature'],
        content: 'Executive turnover rules reveal regime resilience. Parliamentary UK imposes NO fixed term limits on Prime Ministers yet allows rapid removal via a House of Commons vote of no confidence or internal party caucus revolt. Presidential Mexico enforces a strict single non-renewable six-year term (SEXENIO) to prevent dictatorship, while Nigeria limits presidents to two four-year terms with impeachment by the bicameral National Assembly. Conversely, authoritarian leaders removed constitutional term limits to consolidate personal power: China NPC abolished the two-term presidential limit in 2018, and Russia 2020 constitutional amendments reset Putin presidential term clock! Legislatures vary widely in structure and autonomy: bicameral in UK (Commons + unelected Lords), Mexico (Chamber of Deputies + Senate), Nigeria (House of Representatives + Senate), and Russia (State Duma + Federation Council), versus UNICAMERAL in China (3,000-member National People Congress, largely a rubber stamp for CCP Politburo bills) and Iran (290-seat Majles, constrained by Guardian Council Sharia veto).',
        examples: [
          'In 2022, UK Conservative MPs forced Prime Ministers Boris Johnson and Liz Truss out of office rapidly without waiting for a general election, illustrating parliamentary party-caucus accountability.',
          'Even though China National People Congress (NPC) is constitutionally the "highest organ of state power," it meets briefly once a year and has never rejected a major CCP Politburo proposal.',
        ],
        nonExamples: [
          'Claiming the UK House of Lords can permanently veto money bills or remove the Prime Minister (the Commons holds decisive supremacy; Lords can only delay non-money bills).',
          'Describing Iran Majles as bicameral (the Majles is UNICAMERAL; the 12-member Guardian Council acts as an unelected vetting and constitutional/Sharia review body, not an elected upper house!).',
        ],
        misconception: 'Treating China NPC or Russia State Duma as independent checks merely because constitutions grant them formal lawmaking power ignores party discipline and executive capture in practice.',
        dataRows: [
          ['Unicameral Legislatures (2)', 'China (NPC ~3,000 seats) & Iran (Majles 290 seats)', 'Constrained by CCP Standing Committee / Guardian Council'],
          ['Bicameral Legislatures (4)', 'UK (Commons/Lords), Mexico, Nigeria, Russia (Duma/Fed Council)', 'Lower house dominates budget and legislation in UK & Russia'],
          ['Term Limits Contrast', 'Mexico: 1x6 yr; Nigeria: 2x4 yr; UK: none; China/Russia: removed/reset', 'Term limits check personalization; abolition signals autocratization'],
        ],
        retrieval: [
          'Explain why removing executive term limits in China (2018) and resetting them in Russia (2020) weakened institutional predictability.',
          'Compare how a chief executive is removed before term end in the United Kingdom versus Nigeria and Iran.',
        ],
        transfer: 'Remember the clean 4-vs-2 legislative split: Unicameral = China & Iran; Bicameral = Mexico, Nigeria, Russia, UK.',
        check: {
          prompt: 'Which pair of AP Comparative Government core countries have UNICAMERAL national legislatures?',
          choices: [
            'China and Iran',
            'Mexico and Nigeria',
            'Russia and the United Kingdom',
            'China and the Russian Federation',
          ],
          answerIndex: 0,
          rationale: 'China (National People Congress) and Iran (Majles) have unicameral legislatures, whereas Mexico, Nigeria, Russia, and the United Kingdom all have bicameral parliaments or congresses.',
        },
      },
      {
        heading: 'Judicial Systems, Rule of Law vs. Rule by Law, and Judicial Independence',
        keyTerms: ['Rule of Law vs. Rule by Law', 'Common Law vs. Code Law', 'Judicial Review', 'Sharia & Guardian Council', 'Supreme Court Independence'],
        content: 'An independent judiciary enforces RULE OF LAW—meaning laws apply equally to rulers and citizens alike—whereas authoritarian regimes practice RULE BY LAW, weaponizing courts to punish dissidents while shielding regime elites. Legal traditions span English Common Law (UK and Nigeria federal/southern courts, relying on precedent), Code/Civil Law (Mexico and Russia), Socialist/CCP-controlled law (China Supreme People Court, explicitly subordinate to CCP leadership with ~99% criminal conviction rates), and Islamic Sharia law (Iran clerical courts and northern Nigerian states). Judicial review varies dramatically: the UK Supreme Court (created in 2009) interprets statutes and human-rights compatibility yet CANNOT strike down Acts of Parliament due to parliamentary sovereignty; Mexico Supreme Court (SCJN) and Nigeria Supreme Court exercise formal constitutional judicial review (though Mexico 2024 judicial overhaul toward elected judges sparked fierce independence debates); Russia Constitutional Court rarely checks the Kremlin.',
        examples: [
          'In 2019, the UK Supreme Court ruled Prime Minister Boris Johnson five-week prorogation (suspension) of Parliament unlawful, demonstrating genuine judicial independence even without authority to strike down primary Acts of Parliament.',
          'In Iran, the Guardian Council (six clerics appointed by the Supreme Leader, six jurists nominated by the Chief Justice) exercises theological and constitutional veto power over every bill passed by the Majles.',
        ],
        nonExamples: [
          'Claiming the UK Supreme Court can declare an Act of Parliament unconstitutional and void (parliamentary sovereignty prevents striking down primary Westminster statutes!).',
          'Asserting China Supreme People Court exercises independent constitutional review over CCP Politburo decrees.',
        ],
        misconception: 'Assuming every Supreme Court possesses American-style power to strike down national legislation misses UK parliamentary sovereignty and CCP judicial subordination in China.',
        dataRows: [
          ['United Kingdom Supreme Court', 'Independent common-law court; checks executive legality', 'Cannot overturn primary Acts of Parliament (sovereignty)'],
          ['Mexico & Nigeria Supreme Courts', 'Formal judicial review + electoral/federal dispute resolution', 'Face executive pressure, corruption, or reform debates'],
          ['China, Iran & Russia Courts', 'Subordinate to CCP / Supreme Leader (Sharia) / Kremlin', 'Practice "rule by law" rather than independent rule of law'],
        ],
        retrieval: [
          'Distinguish "rule of law" from "rule by law" using specific institutional evidence from the United Kingdom and China or Russia.',
          'Explain how Nigeria dual legal heritage incorporates both British common law and northern Sharia courts.',
        ],
        transfer: 'Whenever an FRQ mentions the UK Supreme Court, explicitly note BOTH its independence from ministers AND the boundary of parliamentary sovereignty.',
        check: {
          prompt: 'How does the constitutional authority of the Supreme Court of the United Kingdom differ fundamentally from that of the Supreme Courts of Mexico and Nigeria?',
          choices: [
            'It cannot invalidate primary Acts of Parliament',
            'Its justices are appointed directly by the Prime Minister without screening',
            'It enforces Islamic Sharia jurisprudence across all British territories',
            'It serves as a rubber-stamp body subordinate to a single ruling party',
          ],
          answerIndex: 0,
          rationale: 'Under the doctrine of parliamentary sovereignty, the independent UK Supreme Court can review executive actions and issue declarations of incompatibility, yet it cannot invalidate primary Acts of Parliament.',
        },
      },
    ],
  },

  // ===================== UNIT 3: POLITICAL CULTURE & PARTICIPATION =====================
  {
    unit: 3,
    summary: 'Examine civil society, political culture, competing ideologies, conventional and unconventional participation, civil liberties, and coinciding versus cross-cutting social cleavages.',
    objective: 'Analyze how civil society, ideology, media control, and ethnic/religious/regional cleavages shape political behavior and state stability across the six core countries.',
    sections: [
      {
        heading: 'Civil Society, Political Culture, Socialization, and Competing Ideologies',
        keyTerms: ['Civil Society & NGOs', 'Political Socialization', 'Political Efficacy', 'Foreign-Agent Laws', 'Political Ideologies'],
        content: 'CIVIL SOCIETY encompasses voluntary citizen associations independent of the state—unions, religious charities, advocacy NGOs, and civic clubs—that build social capital and check government abuse in democracies (strongest in the UK, growing in Mexico and Nigeria). Authoritarian regimes restrict independent civil society while cultivating state-controlled NGOs (GONGOs): Russia enforces "foreign agent" and "undesirable organization" laws against independent watchdogs; China restricts foreign NGOs under police oversight while permitting non-political local environmental groups; Iran suppresses autonomous feminist and labor activists. POLITICAL CULTURE reflects shared citizen attitudes toward authority, trust, and efficacy (belief that participation matters), transmitted via family, schools, religion, and media. Core ideologies span liberalism (individual rights/free markets), conservatism (tradition/order), socialism/social democracy (redistribution/welfare), communism (state/party economic leadership), populism (anti-elite appeals to "the people"), and theocracy (clerical religious sovereignty).',
        examples: [
          'In Mexico, President Andres Manuel Lopez Obrador (AMLO) and MORENA blended left-wing social welfare transfers with anti-establishment POPULISM criticizing technocratic elites.',
          'China officially espouses "Socialism with Chinese Characteristics," pairing Marxist-Leninist single-party political monopoly with state-guided market capitalism and civic nationalism.',
        ],
        nonExamples: [
          'Classifying state-run agencies or mandatory ruling-party youth leagues as independent "civil society" organizations.',
          'Equating political ideology (policy beliefs that vary across parties) with political culture (deeper shared norms about how politics operates).',
        ],
        misconception: 'Assuming authoritarian states ban 100% of civic associations overlooks that China and Russia selectively tolerate charitable or non-political groups while crushing rights-advocacy NGOs.',
        dataRows: [
          ['Robust Civil Society (UK, Mexico, Nigeria)', 'Independent NGOs, labor unions, free churches/press check state', 'Faces cartel intimidation in Mexico & state friction in Nigeria'],
          ['Restricted Civil Society (China, Iran, Russia)', 'Foreign-agent laws (Russia); police NGO registration (China); clerical crackdowns (Iran)', 'Permits state-aligned charities; crushes political dissent'],
          ['Ideological Spectrum Examples', 'UK Conservatism/Labour; Mexico MORENA populism; Iran Velayat-e Faqih', 'Ideologies adapt pragmatically to retain power'],
        ],
        retrieval: [
          'Explain why Russia "foreign agent" law weakens civil society while preserving the appearance of legal procedure.',
          'Contrast political culture and political socialization in Iran (mosques, Basij, state TV) versus the United Kingdom (plural press, BBC, civic tradition).',
        ],
        transfer: 'Define civil society strictly as VOLUNTARY, NON-STATE organizations—never list government ministries, legislatures, or courts as examples of civil society.',
        check: {
          prompt: 'Why have governments in Russia and China enacted strict foreign-funding restrictions and police registration requirements on independent nongovernmental organizations (NGOs)?',
          choices: [
            'To block autonomous groups from organizing opposition',
            'To satisfy European Union membership criteria for fiscal transparency',
            'To expand pluralist interest-group competition inside national legislatures',
            'To transfer national welfare administration fully to foreign charities',
          ],
          answerIndex: 0,
          rationale: 'Authoritarian regimes restrict foreign-funded advocacy NGOs (such as Russia foreign-agent laws) specifically to block autonomous civil society networks from organizing challenges to regime rule.',
        },
      },
      {
        heading: 'Political Participation, Media Control, Civil Liberties, and Gender Quotas',
        keyTerms: ['Conventional vs. Unconventional Participation', 'Coerced Participation', 'Digital Authoritarianism', 'Civil Rights vs. Civil Liberties', 'Gender Quotas'],
        content: 'Citizens engage politically through CONVENTIONAL participation (voting, campaigning, petitioning, joining parties) and UNCONVENTIONAL participation (street protests, strikes, boycotts, civil disobedience—such as Iran 2022 "Woman, Life, Freedom" protests, Nigeria #EndSARS youth movement against police brutality, or China 2022 "White Paper" anti-lockdown protests). Authoritarian states also mobilize COERCED or state-orchestrated participation (rallying state workers to vote or attend pro-regime marches) while deploying DIGITAL AUTHORITARIANISM—China "Great Firewall" internet censorship and social surveillance, Iran internet blackouts during protests, and Russia criminalization of independent war reporting. Conversely, democracies expand inclusion through reforms such as Mexico constitutional gender parity mandate (50/50 candidate lists), giving Mexico one of the highest proportions of female legislators worldwide (~50%), far exceeding Nigeria low female parliamentary representation (< 10%).',
        examples: [
          'Mexico 2014 and 2019 constitutional gender parity reforms pushed women representation in both chambers of Congress to roughly 50%, demonstrating how institutional electoral rules directly alter participation.',
          'In 2020, Nigerian youth leveraged social media in the decentralized #EndSARS protests demanding abolition of the abusive Special Anti-Robbery Squad, showing unconventional participation in a young democracy.',
        ],
        nonExamples: [
          'Describing high official turnout in tightly controlled authoritarian elections as proof of high democratic political efficacy.',
          'Confusing civil LIBERTIES (individual freedoms protected from state intrusion, like free speech) with civil RIGHTS (equal protection against group discrimination).',
        ],
        misconception: 'Assuming citizens in authoritarian regimes never protest misses recurring grassroots waves (Iran 2009 Green Movement & 2022 Mahsa Amini protests; China local labor/anti-lockdown protests) despite heavy state repression.',
        dataRows: [
          ['Conventional vs. Unconventional', 'Voting/campaigns vs. protests/strikes (#EndSARS, Woman Life Freedom)', 'Unconventional surges when formal channels fail or are closed'],
          ['Media & Digital Control', 'UK/Mexico/Nigeria: competitive press; China/Iran/Russia: state censorship', 'Great Firewall (China) and internet shutdowns (Iran)'],
          ['Gender Representation Gap', 'Mexico ~50% women (constitutional parity); UK ~40%; Nigeria < 10%', 'Mandatory PR list quotas accelerate legislative parity rapidly'],
        ],
        retrieval: [
          'Compare state responses to unconventional protest in Nigeria (#EndSARS) versus Iran ("Woman, Life, Freedom") or China ("White Paper" protests).',
          'Explain why mandatory gender quotas work far more effectively in Mexico mixed-member/PR lists than in Nigeria single-member plurality districts.',
        ],
        transfer: 'On FRQs asking for participation in an authoritarian state, always specify BOTH a formal/managed channel AND an unconventional protest or state-repression dynamic.',
        check: {
          prompt: 'Which institutional reform primarily explains why women hold roughly half of the seats in Mexico national legislature compared to fewer than 10 percent in Nigeria?',
          choices: [
            'Constitutional gender-parity quotas enforced on party candidate lists',
            'A parliamentary fusion-of-powers cabinet replacing presidential elections',
            'Compulsory single-party nomination by a centralized politburo',
            'Elimination of proportional representation seats in favor of pure plurality',
          ],
          answerIndex: 0,
          rationale: 'Mexico enacted binding constitutional gender-parity mandates requiring parties to nominate 50% female candidates across ballots and PR lists, whereas Nigeria lacks enforceable statutory quotas.',
        },
      },
      {
        heading: 'Political and Social Cleavages: Coinciding vs. Cross-Cutting Divisions',
        keyTerms: ['Social Cleavage', 'Coinciding (Reinforcing) Cleavages', 'Cross-Cutting Cleavages', 'Regional & Ethno-Religious Divides', 'Separatism & Devolution'],
        content: 'SOCIAL CLEAVAGES are deep societal divisions along ethnic, religious, regional, linguistic, or socioeconomic lines that become political when mobilized into party competition or conflict. COINCIDING (reinforcing) cleavages stack multiple divisions on top of one another—intensifying polarization and instability—whereas CROSS-CUTTING cleavages intersect across groups, moderating conflict by giving citizens overlapping identities. Nigeria exhibits classic coinciding cleavages: the predominantly Muslim, Hausa-Fulani, economically poorer North contrasts sharply with the predominantly Christian, Yoruba/Igbo, oil-rich South—managed through federalism, zoning/power-sharing norms, and the 25%-in-24-states presidential rule. Other pivotal cleavages include UK regional/national identities (Scottish independence referendum 2014, Northern Ireland Catholic-Protestant/Brexit border, urban-rural Brexit divide), Mexico North-South economic and Indigenous (Chiapas) divide, China urban-rural (hukou) and ethnic minority tensions (Uyghurs in Xinjiang, Tibetans), Russia Chechen/North Caucasus separatism, and Iran Persian majority versus Azeri/Kurdish minorities and conservative clerical versus urban reformist youth.',
        examples: [
          'In Nigeria, ethnic identity (Hausa-Fulani vs. Igbo/Yoruba), religion (Islam vs. Christianity), geography (North vs. South), and poverty largely coincide, straining national unity and fueling Boko Haram insurgency in the northeast.',
          'In the UK, Scotland distinct national identity and pro-EU vote (62% Remain in 2016) clashed with England Leave majority, intensifying Scottish National Party (SNP) demands for a second independence referendum.',
        ],
        nonExamples: [
          'Claiming coinciding cleavages reduce political conflict (coinciding cleavages AMPLIFY conflict; CROSS-CUTTING cleavages moderate conflict!).',
          'Describing Iran as ethnically Arab or Sunni majority (Iran is predominantly Persian and ~90% Shia Muslim, with significant Azeri and Kurdish minorities!).',
        ],
        misconception: 'Reversing coinciding and cross-cutting cleavages is one of the most frequent AP Comparative Government exam errors: remember "Coinciding = Conflict stacks; Cross-cutting = Calms divisions."',
        dataRows: [
          ['Nigeria (Coinciding Cleavages)', 'North (Muslim, Hausa-Fulani, poorer) vs. South (Christian, Igbo/Yoruba, oil)', 'Managed via federalism & 25% in 2/3 states rule'],
          ['United Kingdom (Regional / Class)', 'Scotland/Wales/Northern Ireland devolution; urban Remain vs. rural Leave', 'Cross-cutting class/region moderated past strife'],
          ['China, Iran, Mexico, Russia', 'China: coastal-inland/Xinjiang; Iran: Persian-Azeri/Kurd; Mex: North-South/Indigenous', 'States respond with devolution, subsidies, or coercion'],
        ],
        retrieval: [
          'Define coinciding versus cross-cutting cleavages and explain why Nigeria cleavages pose a sharper threat to stability than traditional British class divisions.',
          'Identify one ethnic or regional cleavage in China and one in Mexico, and compare how each state responds.',
        ],
        transfer: 'Verify country demographic facts cleanly: Iran is Shia Persian (NOT Arab Sunni); China is >91% Han; Nigeria splits roughly 50/50 Muslim North / Christian South.',
        check: {
          prompt: 'Why do political scientists view COINCIDING social cleavages as a greater threat to political stability than cross-cutting cleavages?',
          choices: [
            'Ethnic, religious, and economic divides stack onto the same camps',
            'Citizens share overlapping loyalties across rival parties that foster compromise',
            'Coinciding cleavages eliminate all regional differences within unitary states',
            'Voters abandon ethnic and religious identities entirely during national elections',
          ],
          answerIndex: 0,
          rationale: 'When ethnicity, religion, region, and income align along the exact same fault line (as in Nigeria North-South divide), polarization intensifies because rival groups share few bridging identities.',
        },
      },
    ],
  },

  // ===================== UNIT 4: PARTIES, ELECTIONS & GROUPS =====================
  {
    unit: 4,
    summary: 'Analyze SMD plurality, proportional representation, mixed-member, and runoff election rules, Duverger law, seat-vote disproportionality, party systems, and pluralist versus corporatist interest groups.',
    objective: 'Predict how electoral rules shape party fragmentation, seat-share bonuses, coalition bargaining, and state-society linkage across all six core countries.',
    sections: [
      {
        heading: 'Electoral Systems, Seat-Vote Disproportionality, Thresholds, and Candidate Vetting',
        keyTerms: ['SMD Plurality (FPTP)', 'Proportional Representation (PR)', 'Mixed-Member System', 'Two-Round Runoff', 'Gallagher Disproportionality'],
        content: 'Electoral rules powerfully shape who wins seats and how many parties survive! SINGLE-MEMBER DISTRICT PLURALITY (SMD/FPTP—used in UK House of Commons and Nigeria National Assembly) awards each district to whoever wins the most votes (even < 50%), mechanically manufacturing large parliamentary majorities while penalizing geographically dispersed minor parties (Duverger Law -> fewer effective parties and high Gallagher disproportionality!). PROPORTIONAL REPRESENTATION (PR) allocates seats in multi-member districts in proportion to party vote share, producing low disproportionality, multiparty coalitions, and statutory minimum thresholds (e.g., Russia 5% PR threshold) to curb extreme fragmentation. MIXED-MEMBER systems combine both: Mexico Chamber of Deputies elects 300 SMD + 200 PR seats (capping any single party at 300 seats and <= 8 percentage points over-representation), while Russia State Duma elects 225 SMD + 225 PR seats. Iran uses multi-member plurality/runoff districts for the Majles and a two-round presidential runoff—yet the unelected Guardian Council vets and disqualifies reformist candidates BEFORE ballots are printed!',
        examples: [
          'In UK FPTP elections, a party winning 34%-44% of the national popular vote routinely captures > 55%-63% of the 650 House of Commons seats, whereas smaller nationwide parties (Liberal Democrats, Reform UK) win far smaller seat shares.',
          'In Nigeria presidential elections, winning a nationwide plurality is NOT enough: the candidate must also win at least 25% of the vote in at least two-thirds (24 of 36) states to prove broad national cross-regional support.',
        ],
        nonExamples: [
          'Claiming SMD plurality requires a winning candidate to secure an absolute majority (> 50%) of votes in a district (plurality means simply the MOST votes!).',
          'Describing China national leadership as chosen by direct multiparty PR elections (direct competitive elections occur only at local village level; higher People Congresses are indirectly elected under CCP control!).',
        ],
        misconception: 'Assuming proportional representation guarantees every tiny party enters parliament overlooks statutory electoral thresholds (such as 3%-5%) designed to block splinter factions.',
        dataRows: [
          ['SMD Plurality / FPTP (UK, Nigeria)', 'Most votes wins single seat -> large majority bonus, high disproportionality', 'Punishes dispersed third parties (Duverger Law)'],
          ['Mixed-Member (Mexico 300/200, Russia 225/225)', 'Combines local SMD accountability with PR party-list proportionality', 'Thresholds (Russia 5%) & caps (Mexico 8%) tune outcomes'],
          ['Authoritarian Vetting / Indirect (Iran, China)', 'Iran: Guardian Council disqualifies candidates; China: indirect NPC selection', 'Rules restrict competition before voters ever vote'],
        ],
        retrieval: [
          'Compute the seat-vote bonus when a UK party wins 35% of the popular vote and 390 of 650 Commons seats, and explain how FPTP creates this gap.',
          'Contrast how Mexico mixed-member rules balance majority governance and minority representation compared to Russia 5% PR threshold.',
        ],
        transfer: 'Whenever an FRQ shows a table where Party A wins 38% of votes yet 60% of seats, immediately diagnose SMD plurality (FPTP) manufacturing a majority bonus!',
        check: {
          prompt: 'In an election table for Country X, Party A receives 38% of the national popular vote yet wins 61% of legislative seats, while Party C receives 18% of the national vote yet wins only 4% of seats. Which electoral system best explains this high seat-vote disproportionality?',
          choices: [
            'Single-member district plurality (first-past-the-post)',
            'Closed-list proportional representation with a 1% national threshold',
            'Single transferable vote across large ten-member national districts',
            'Pure proportional allocation with mandatory nationwide seat matching',
          ],
          answerIndex: 0,
          rationale: 'Single-member district plurality (FPTP, as in the UK) produces steep seat-vote disproportionality by awarding a large majority bonus to the leading party while penalizing geographically dispersed minor parties.',
        },
      },
      {
        heading: 'Political Party Systems Across All Six Core Countries',
        keyTerms: ['One-Party System (China)', 'Dominant-Party System (Russia)', 'Two-Plus / Multiparty System (UK)', 'Competitive Multiparty (Mexico, Nigeria)', 'Factional Non-Party System (Iran)'],
        content: 'Party systems translate citizen demands into government agendas (interest aggregation) and recruit leaders. The six core countries illustrate five distinct party architectures: (1) ONE-PARTY authoritarian monopoly in China (Chinese Communist Party holds constitutional monopoly; eight tiny "democratic parties" exist strictly as subordinate advisory bodies); (2) DOMINANT-PARTY authoritarian system in Russia (United Russia wins consistent supermajorities aided by Kremlin state media, patronage, and compliant "systemic opposition" parties); (3) COMPETITIVE MULTIPARTY / TWO-PLUS system in the UK (historically Labour vs. Conservatives under FPTP, joined by regional/third parties SNP, Liberal Democrats, Reform UK); (4) TRANSITIONED MULTIPARTY systems in Mexico (formerly PRI dominant-party until 2000; then competitive PAN/PRI/PRD, now reshaped by dominant populist MORENA) and Nigeria (competitive patronage-oriented catch-all parties APC and PDP); and (5) FACTIONAL NON-PARTY system in Iran, where formal Western-style parties are weak and candidates align with fluid Principalist (conservative) versus Reformist/Pragmatist clerical factions.',
        examples: [
          'Mexico transformation from a 71-year PRI dominant-party system (1929-2000) to multiparty alternation (PAN 2000, PRI 2012, MORENA 2018 & 2024) demonstrates how party systems evolve over time.',
          'Nigeria requires registered political parties to maintain national offices across at least two-thirds of states and reflect "federal character," preventing purely ethnic regional parties from legally monopolizing ballots.',
        ],
        nonExamples: [
          'Calling Russia a "one-party state" like China (Russia legally allows multiple opposition parties in the Duma—making it a DOMINANT-PARTY system, whereas China legally forbids rival ruling parties!).',
          'Describing Iran as having disciplined mass-membership political parties like the UK Conservatives and Labour.',
        ],
        misconception: 'Confusing a ONE-PARTY system (only one party legally permitted to rule, as in China) with a DOMINANT-PARTY system (multiple parties contest elections, yet one party wins repeatedly via advantages, as in Russia or pre-2000 Mexico).',
        dataRows: [
          ['One-Party vs. Dominant-Party', 'China (CCP sole ruling party) vs. Russia (United Russia + systemic rivals)', 'Dominant-party allows legal minor parties on the ballot'],
          ['Multiparty Democracies', 'UK (Labour/Conservative + SNP/LibDem); Mexico (MORENA/PAN/PRI); Nigeria (APC/PDP)', 'Competitive alternation of executive power'],
          ['Factional Non-Party (Iran)', 'Principalists (hardliners) vs. Reformists/Moderates', 'Weak formal party labels; Guardian Council vets candidates'],
        ],
        retrieval: [
          'Distinguish China one-party system from Russia dominant-party system using specific electoral and constitutional evidence.',
          'Explain why Nigeria bans purely ethnic or regional political parties from national ballot registration.',
        ],
        transfer: 'Always check whether rival parties are ILLEGAL (one-party: China) versus LEGAL but structurally disadvantaged (dominant-party: Russia).',
        check: {
          prompt: 'What is the key institutional distinction between China one-party system and Russia dominant-party system?',
          choices: [
            'Russia lets rival parties onto ballots while rigging state advantages',
            'China uses national proportional representation while Russia bans all elections',
            'Russia forbids any opposition party from holding seats in the State Duma',
            'China allows opposition coalitions to form cabinets after local elections',
          ],
          answerIndex: 0,
          rationale: 'In China one-party state the CCP holds a constitutional monopoly with no rival parties competing for national power, whereas Russia dominant-party system allows rival parties (e.g., CPRF, LDPR) on Duma ballots while stacking state resources behind United Russia.',
        },
      },
      {
        heading: 'Interest Groups, Pluralism vs. Corporatism, and Social Movements',
        keyTerms: ['Interest Articulation', 'Democratic Pluralism', 'State Corporatism', 'Patron-Clientelism', 'Grassroots Social Movements'],
        content: 'INTEREST GROUPS articulate specific sector demands without seeking formal office directly. In PLURALIST systems (exemplified by the United Kingdom), numerous independent voluntary groups (business federations, trade unions, environmental lobbies) compete freely to influence Parliament and ministries without state licensing. In STATE CORPORATIST systems (historically PRI Mexico with state-linked labor CTM and peasant CNC, and today China All-China Federation of Trade Unions), the state officially sanctions, funds, and co-opts a single peak association per economic sector—trading limited policy access for strict political loyalty and suppression of rival independent unions! Across Mexico (historical PRI camarillas) and Nigeria ("godfatherism" and prebendalism), PATRON-CLIENT networks trade state jobs, oil contracts, or cash handouts directly for bloc votes. When formal parties and corporatist peak groups ignore grievances, GRASSROOTS SOCIAL MOVEMENTS (Mexico Zapatista EZLN indigenous movement, Nigeria MEND/environmental Niger Delta activism, Iran women-led movements) mobilize outside institutional channels.',
        examples: [
          'Under China state corporatism, independent labor unions are illegal; workers must belong to the CCP-supervised All-China Federation of Trade Unions (ACFTU), which mediates disputes while preventing autonomous nationwide strikes.',
          'Since Mexico 2000 democratization, its historically tight PRI state-corporatist grip loosened significantly toward hybrid pluralism, allowing independent business chambers and NGOs to lobby Congress directly.',
        ],
        nonExamples: [
          'Describing corporatism as "rule by private business corporations" (political science CORPORATISM means state-chartered peak sector associations—labor, farmers, business—integrated under state coordination!).',
          'Equating pluralist lobbying competition with state-licensed monopoly unions.',
        ],
        misconception: 'Mistaking political science "corporatism" for "corporate greed / big business" completely misses its true meaning: state-sanctioned peak-group representation designed to manage and co-opt organized labor and society.',
        dataRows: [
          ['Pluralism (UK; post-2000 Mexico shift)', 'Many autonomous groups compete freely for policy access', 'High independence; unequal money/resource risk'],
          ['State Corporatism (China; PRI Mexico)', 'State charters ONE peak union/group per sector to co-opt society', 'Suppresses independent rival labor organizations'],
          ['Patron-Clientelism / Prebendalism', 'Elites trade public contracts/jobs directly for political loyalty (Nigeria)', 'Erodes rational-legal bureaucracy and fuels corruption'],
        ],
        retrieval: [
          'Define state corporatism accurately and contrast it with pluralism using China ACFTU and British trade unions.',
          'Explain how prebendalism in Nigeria differs from programmatic pluralist interest-group politics.',
        ],
        transfer: 'If a prompt mentions "state-sanctioned peak associations," "licensed monopoly union," or "co-opting labor into the ruling party," immediately select STATE CORPORATISM.',
        check: {
          prompt: 'Which feature accurately distinguishes a STATE CORPORATIST interest-group system (such as China or 20th-century PRI Mexico) from a pluralist system (such as the United Kingdom)?',
          choices: [
            'Official sanctioning of one licensed peak association per sector',
            'Private multinational corporations directly draft and enact national constitutional statutes',
            'Hundreds of competing autonomous unions lobby rival legislative committees freely',
            'Citizens are constitutionally barred from joining any economic or labor organization',
          ],
          answerIndex: 0,
          rationale: 'State corporatism licenses and integrates a single state-recognized peak association (such as China ACFTU) per economic sector to channel demands while blocking independent rival groups, whereas pluralism features open competition among autonomous organizations.',
        },
      },
    ],
  },

  // ===================== UNIT 5: GLOBALIZATION, ECONOMY & RESOURCES =====================
  {
    unit: 5,
    summary: 'Evaluate globalization, economic liberalization, supranational organizations, social welfare adaptation, environmental and demographic shifts, and the rentier-state resource curse.',
    objective: 'Connect global market forces, structural reforms, demographic trajectories, and natural-resource dependence to state sovereignty and domestic political stability.',
    sections: [
      {
        heading: 'Globalization, Neoliberal Economic Liberalization, and Supranational Organizations',
        keyTerms: ['Economic Liberalization', 'Neoliberalism & Privatization', 'Import Substitution (ISI)', 'Special Economic Zones (SEZs)', 'Supranational Sovereignty Trade-Off'],
        content: 'GLOBALIZATION accelerates cross-border flows of capital, trade, technology, and migrants—boosting GDP growth while challenging national sovereignty and widening domestic inequality. Core countries pursued contrasting liberalization paths: UK Prime Minister Margaret Thatcher (1980s) privatized state industries and curbed union power; China Deng Xiaoping launched "Reform and Opening Up" (1978), creating coastal Special Economic Zones (SEZs) and attracting massive Foreign Direct Investment (FDI) under state capitalism; Mexico shifted from state-led Import Substitution Industrialization (ISI) to neoliberal trade integration (NAFTA 1994 / USMCA 2020) and maquiladora export zones; Russia endured chaotic 1990s "shock therapy" privatization that birthed wealthy oligarchs before Putin reasserted state control over strategic energy firms; Nigeria accepted unpopular IMF/World Bank Structural Adjustment Programs (SAPs) cutting fuel subsidies. Supranational organizations—the EU (from which the UK exited via Brexit in 2020 to reclaim legislative/immigration sovereignty), WTO, IMF, World Bank, OPEC, and ECOWAS—provide trade/credit benefits while constraining domestic policy autonomy.',
        examples: [
          'Brexit (2016 referendum, 2020 UK exit from the EU) illustrates the classic globalization backlash: voters prioritized national parliamentary sovereignty and immigration control over frictionless EU single-market trade access.',
          'China accession to the WTO (2001) and Belt and Road Initiative (BRI) lifted hundreds of millions out of absolute poverty while deepening coastal-versus-inland income inequality (higher Gini).',
        ],
        nonExamples: [
          'Claiming China economic liberalization automatically produced political democratization (modernization theory failed in China: the CCP paired market openness with tighter political control!).',
          'Describing Import Substitution Industrialization (ISI) as a free-trade policy (ISI uses high TARIFFS and state-owned firms to shield domestic industry from foreign imports!).',
        ],
        misconception: 'Assuming economic liberalization (free markets, FDI, privatization) inevitably brings liberal democracy ignores China and Russia state-capitalist authoritarian models.',
        dataRows: [
          ['China ("Reform & Opening Up")', 'Coastal SEZs + FDI + WTO (2001) under CCP state capitalism', 'Massive poverty reduction + coastal-inland Gini rise'],
          ['Mexico (ISI -> NAFTA / USMCA)', 'Shifted from high-tariff ISI to export maquiladoras; partial PEMEX opening', 'Northern export boom vs. southern Chiapas inequality'],
          ['Supranational Trade-Off (UK / Nigeria)', 'Brexit reclaimed UK sovereignty at trade cost; IMF SAPs cut Nigerian subsidies', 'Economic integration constrains domestic autonomy'],
        ],
        retrieval: [
          'Contrast how China gradual SEZ liberalization differed politically and economically from Russia 1990s "shock therapy."',
          'Explain why UK voters chose Brexit despite warnings of higher trade friction with the European Union.',
        ],
        transfer: 'Always pair any supranational organization (EU, IMF, WTO, OPEC) with BOTH one benefit (market access/loans/price coordination) AND one sovereignty constraint.',
        check: {
          prompt: 'Which policy shift accurately describes Mexico late-20th-century economic transition from Import Substitution Industrialization (ISI) toward neoliberalism?',
          choices: [
            'Lowering trade tariffs, privatizing state enterprises, and joining NAFTA/USMCA',
            'Raising protective tariffs while nationalizing all foreign-owned assembly factories',
            'Abolishing private land ownership to establish centralized five-year command plans',
            'Withdrawing from the World Trade Organization to isolate domestic markets',
          ],
          answerIndex: 0,
          rationale: 'Mexico abandoned high-tariff, state-led ISI after the 1982 debt crisis in favor of neoliberal privatization, tariff reduction, foreign investment, and North American trade integration under NAFTA (now USMCA).',
        },
      },
      {
        heading: 'Social Welfare Adaptation, Industrialization, Environment, and Demographic Change',
        keyTerms: ['Welfare State & NHS', 'Hukou Household Registration', 'Demographic Transition', 'Aging Population vs. Youth Bulge', 'Environmental Governance'],
        content: 'Rapid economic change forces states to adapt social welfare, environmental regulation, and demographic policy. The UK debates funding and privatization pressures inside its universal tax-funded National Health Service (NHS) amid an aging population. China abolished its decades-old One-Child Policy (shifting to two- and three-child limits) yet faces a rapidly shrinking workforce, rising old-age dependency ratio, and social-service inequality under the HUKOU household registration system that historically denied rural migrants urban healthcare and schooling. Conversely, Nigeria confronts a massive YOUTH BULGE (> 40% of its population under age 15), straining schools, healthcare, and formal job creation. Rapid industrialization also generated severe pollution in China coal-powered cities, oil spills in Nigeria Niger Delta (fueling regional grievance), and air/water stress in Mexico City—pushing China into massive renewable-energy investment alongside ongoing coal use.',
        examples: [
          'China demographic reversal—aging retirees rising relative to working-age adults (15-64)—threatens pension solvency and slows labor-driven GDP growth, forcing incremental retirement-age and hukou reforms.',
          'Nigeria removal of costly federal fuel subsidies in 2023 aimed to relieve fiscal deficits yet immediately spiked consumer transport and food costs, sparking labor-union strikes and urban protest.',
        ],
        nonExamples: [
          'Describing Nigeria primary demographic challenge as an aging shrinking workforce (Nigeria has one of the world youngest, fastest-growing populations; CHINA and RUSSIA face rapid demographic aging and shrinkage!).',
          'Claiming China hukou system grants rural migrants automatic equal access to Beijing or Shanghai public hospitals and schools.',
        ],
        misconception: 'Mixing up demographic profiles across core countries misses the stark contrast: China, Russia, and UK face aging populations (high old-age dependency), whereas Nigeria faces a massive youth bulge (high youth dependency).',
        dataRows: [
          ['Aging / Shrinking (China, Russia, UK)', 'Rising old-age dependency -> pension/NHS strain, labor shortages', 'China ended One-Child Policy; Russia offers family incentives'],
          ['Youth Bulge (Nigeria; younger Iran/Mexico)', 'High youth dependency (>40% under 15 in Nigeria)', 'Requires massive schooling and job growth to avoid unrest'],
          ['Environmental & Social Friction', 'Niger Delta oil pollution; China urban smog -> green tech push', 'Industrial growth trades off against environmental health'],
        ],
        retrieval: [
          'Compare the fiscal and political pressures of China rising old-age dependency ratio against Nigeria massive youth dependency ratio.',
          'Explain how China hukou system reinforces urban-rural socioeconomic inequality.',
        ],
        transfer: 'Verify population-pyramid direction immediately: Aging/Shrinking = China & Russia (plus aging UK); Youth Bulge = Nigeria.',
        check: {
          prompt: 'How do the primary demographic challenges facing China and Nigeria differ in their implications for public policy?',
          choices: [
            'China faces an aging workforce while Nigeria faces a massive youth bulge',
            'China faces a rapid youth bulge straining primary schools, whereas Nigeria faces population shrinkage',
            'Both China and Nigeria face identical declining birthrates and shrinking working-age cohorts',
            'Neither state experiences demographic pressure on public budgets or labor markets',
          ],
          answerIndex: 0,
          rationale: 'Decades of China One-Child Policy produced rapid aging and a rising old-age dependency ratio pressuring pensions, whereas Nigeria high fertility rate created a massive youth bulge demanding schooling and employment.',
        },
      },
      {
        heading: 'Natural Resources, Rentier States, and the Political-Economic Resource Curse',
        keyTerms: ['Rentier State', 'Resource Curse', 'Dutch Disease', 'Fiscal Accountability Disconnect', 'State-Owned Oil Firms (PEMEX, NNPC, Gazprom, NIOC)'],
        content: 'A RENTIER STATE derives a dominant share of its government revenue from exporting abundant natural resources (oil, natural gas) to foreign buyers rather than taxing domestic citizens. Across the six core countries, Iran, Nigeria, and Russia exhibit classic rentier-state dynamics (with Mexico historically reliant on state oil firm PEMEX, though now far more diversified into manufacturing exports!). The RESOURCE CURSE describes the paradox where resource-rich countries frequently suffer slower long-term institutional development, volatile boom-and-bust budgets, corruption, and authoritarian persistence. Politically, because rentier governments do not depend on broad citizen income taxes to fund budgets, they face weaker pressure for democratic representation ("no taxation, less representation") and can fund patronage networks or security apparatuses directly from oil rents. Economically, "Dutch Disease" inflates exchange rates and starves non-oil manufacturing and agriculture of investment.',
        examples: [
          'When global crude oil prices plunge by 40%, a rentier state relying on oil for 75% of its fiscal budget instantly loses 30% of total government revenue, triggering currency crises, subsidy cuts, and social unrest (as seen repeatedly in Nigeria and Iran).',
          'Russia energy giants Gazprom and Rosneft fund both federal budgets and geopolitical leverage over gas pipelines, yet expose Russian public finances sharply to energy sanctions and commodity price swings.',
        ],
        nonExamples: [
          'Classifying the United Kingdom or China as classic rentier states (both collect the vast majority of state revenue from broad domestic taxation and diversified industrial/service economies!).',
          'Assuming abundant oil wealth automatically strengthens democratic accountability and economic diversification.',
        ],
        misconception: 'Thinking rentier oil wealth makes authoritarian states financially invincible overlooks extreme boom-and-bust vulnerability whenever global crude prices collapse or sanctions hit exports.',
        dataRows: [
          ['Rentier States (Iran, Nigeria, Russia)', 'Oil/gas rents fund large budget share via NIOC, NNPC, Gazprom/Rosneft', 'Vulnerable to oil price shocks, corruption, Dutch Disease'],
          ['Tax-Accountability Link Broken', 'Low reliance on domestic income taxes weakens pressure for representation', 'Oil rents fund patronage, subsidies, and coercion'],
          ['Diversified Contrast (UK, China, modern Mexico)', 'Broad tax base & manufacturing/services buffer commodity swings', 'Mexico diversified heavily away from PEMEX dependence'],
        ],
        retrieval: [
          'Explain BOTH one political mechanism and one economic mechanism of the resource curse using Nigeria and Russia or Iran.',
          'Calculate the percentage drop in total national budget when oil provides 75% of state revenue and global oil prices fall by 40%.',
        ],
        transfer: 'Whenever an FRQ asks about a "rentier state," explicitly connect OIL EXPORT RENTS -> REDUCED RELIANCE ON CITIZEN TAXATION -> WEAKER ACCOUNTABILITY + BUDGET VOLATILITY.',
        check: {
          prompt: 'Why does heavy reliance on natural-resource export rents in a rentier state such as Iran or Nigeria often weaken democratic accountability?',
          choices: [
            'External hydrocarbon revenues lower fiscal dependence on citizen taxes',
            'Petroleum exports legally bar the creation of national legislatures or courts',
            'High oil income maintains stable fiscal budgets insulated from global price swings',
            'Hydrocarbon budgets rapidly eliminate domestic patron-client networks and corruption',
          ],
          answerIndex: 0,
          rationale: 'Because rentier states derive dominant revenues from external oil/gas exports rather than broad domestic taxation, rulers rely less on citizen consent and can finance patronage or security forces without democratic accountability.',
        },
      },
    ],
  },
];

function buildCompGovDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sec: 0,
      id: 'ap-comp-gov-diag-u1-regimes',
      title: 'Comparative Foundations: State/Regime/Government, Regime Types & Legitimacy',
      caption: 'Separates empirical analysis from normative claims, distinguishes state/regime/government, and links territorial structure to legitimacy.',
      altText: 'Four-node Unit 1 diagram connecting empirical quantitative indicators and state-regime-government boundaries through democratic versus authoritarian regimes to unitary devolution, federalism, and legitimacy.',
      nodes: [
        { id: 'n1', label: '1. Empirical Indicators', detail: 'Separate testable facts from normative claims; read GDP/cap, Gini (higher = unequal), HDI.' },
        { id: 'n2', label: '2. State / Regime / Gov', detail: 'State = sovereign territory; Regime = enduring rules; Gov = current officeholders.' },
        { id: 'n3', label: '3. Regime Spectrum', detail: 'Liberal (UK) -> Transitioning (Mexico, Nigeria) -> Authoritarian/Hybrid (China, Iran, Russia).' },
        { id: 'n4', label: '4. Territory & Legitimacy', detail: 'Unitary (China, Iran, UK devolution) vs. Federal (Mexico, Nigeria, Russia); 3 Weber pillars.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'classify core political units' },
        { from: 'n2', to: 'n3', label: 'place rules on regime spectrum' },
        { from: 'n3', to: 'n4', label: 'anchor power via territory & legitimacy' },
      ],
    },
    {
      unit: 2, sec: 0,
      id: 'ap-comp-gov-diag-u2-matrix',
      title: '6-Country Institutional Matrix: Executives, Legislatures & Courts',
      caption: 'Side-by-side institutional architecture comparing executive type, legislative chambers, and judicial autonomy across all six core countries.',
      altText: 'Four-node Unit 2 6-Country Institutional Matrix grouping parliamentary UK, presidential Mexico and Nigeria, semi-presidential Russia, and party-theocratic China and Iran alongside judicial independence.',
      nodes: [
        { id: 'n1', label: '1. UK (Parliamentary)', detail: 'Monarch (HoS) + PM (HoG) fused in Bicameral Parliament (Commons/Lords); independent common-law SC (no statute strike-down).' },
        { id: 'n2', label: '2. Mexico & Nigeria (Presidential)', detail: 'Directly elected Pres (HoS+HoG; 1x6yr Mex, 2x4yr Nig); Bicameral Congress/Nat Assembly; formal judicial review.' },
        { id: 'n3', label: '3. Russia (Semi-Presidential)', detail: 'Dominant elected Pres + PM; Bicameral Federal Assembly (Duma/Fed Council); Kremlin-captured courts.' },
        { id: 'n4', label: '4. China & Iran (Unicameral Authoritarian)', detail: 'China: CCP GenSec + Premier, Unicameral NPC; Iran: Supreme Leader + Pres, Unicameral Majles + Guardian Council Sharia veto.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'contrast fusion vs. separation' },
        { from: 'n2', to: 'n3', label: 'examine hybrid executive dominance' },
        { from: 'n3', to: 'n4', label: 'compare single-party & theocratic checks' },
      ],
    },
    {
      unit: 3, sec: 0,
      id: 'ap-comp-gov-diag-u3-culture',
      title: 'Political Culture, Civil Society, Participation & Cleavage Dynamics',
      caption: 'Maps how civil society and media shape conventional versus unconventional participation and why coinciding cleavages intensify conflict.',
      altText: 'Four-node Unit 3 diagram linking civil society restrictions and socialization through conventional and unconventional participation to coinciding versus cross-cutting social cleavages.',
      nodes: [
        { id: 'n1', label: '1. Civil Society & Media', detail: 'Voluntary non-state NGOs (UK/Mex/Nig) vs. foreign-agent laws (Russia) & Great Firewall (China).' },
        { id: 'n2', label: '2. Participation Channels', detail: 'Conventional (voting, parity quotas in Mexico) vs. Unconventional (#EndSARS, Woman Life Freedom).' },
        { id: 'n3', label: '3. Coinciding Cleavages', detail: 'Stacked ethnicity + religion + region + poverty (Nigeria North-South) amplifies instability.' },
        { id: 'n4', label: '4. Cross-Cutting & Responses', detail: 'Overlapping identities moderate conflict; states use devolution (UK), federalism (Nigeria), or coercion (China).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'channel or repress mobilization' },
        { from: 'n2', to: 'n3', label: 'activate underlying social divides' },
        { from: 'n3', to: 'n4', label: 'compare institutional management' },
      ],
    },
    {
      unit: 4, sec: 0,
      id: 'ap-comp-gov-diag-u4-electoral',
      title: 'Electoral Rules, Seat-Vote Disproportionality, Party Systems & Corporatism',
      caption: 'Connects SMD/PR/Mixed electoral mechanics to party-system count and pluralist versus state-corporatist linkage.',
      altText: 'Four-node Unit 4 diagram connecting SMD plurality, mixed-member, and vetted election rules through party-system types to pluralist versus state-corporatist interest groups.',
      nodes: [
        { id: 'n1', label: '1. SMD vs. PR vs. Mixed', detail: 'UK/Nigeria FPTP boosts majorities (high Gallagher); Mexico (300/200) & Russia (225/225) mix SMD + PR.' },
        { id: 'n2', label: '2. Thresholds & Vetting', detail: 'Russia 5% PR threshold filters small parties; Nigeria 25%-in-24-states rule; Iran Guardian Council vetting.' },
        { id: 'n3', label: '3. Party Systems', detail: 'One-party (China), Dominant (Russia), Multiparty (UK, Mexico, Nigeria), Factional non-party (Iran).' },
        { id: 'n4', label: '4. Pluralism vs. Corporatism', detail: 'UK autonomous pluralist groups vs. China ACFTU state-corporatist monopoly & Nigerian patron-clientelism.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'apply filtering rules & caps' },
        { from: 'n2', to: 'n3', label: 'shape party count & competition' },
        { from: 'n3', to: 'n4', label: 'link organized groups to state' },
      ],
    },
    {
      unit: 5, sec: 0,
      id: 'ap-comp-gov-diag-u5-economy',
      title: 'Globalization, Liberalization, Demographics & the Rentier Resource Curse',
      caption: 'Integrates global trade/supranational sovereignty trade-offs with aging vs. youth-bulge demographics and oil-rent fiscal vulnerability.',
      altText: 'Four-node Unit 5 diagram connecting economic liberalization and supranational sovereignty trade-offs through demographic divergence to rentier-state oil dependence and the resource curse.',
      nodes: [
        { id: 'n1', label: '1. Liberalization Paths', detail: 'China SEZs + state capitalism; Mexico ISI -> USMCA; UK Thatcherism; Russia shock therapy -> oligarchs.' },
        { id: 'n2', label: '2. Supranational Trade-Offs', detail: 'Brexit reclaimed UK sovereignty over EU market access; IMF SAPs forced Nigerian subsidy cuts.' },
        { id: 'n3', label: '3. Demographic Divergence', detail: 'Aging/shrinking (China, Russia, UK pensions/NHS) vs. massive youth bulge (Nigeria jobs/schools).' },
        { id: 'n4', label: '4. Rentier Resource Curse', detail: 'Iran, Nigeria, Russia oil rents weaken tax accountability, fuel Dutch Disease, and expose budgets to price shocks.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'negotiate global institutional rules' },
        { from: 'n2', to: 'n3', label: 'adapt welfare to population shifts' },
        { from: 'n3', to: 'n4', label: 'evaluate fiscal & resource vulnerability' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const unitIdx = s.unit - 1;
    const ch = chapters[unitIdx];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: COMP_GOV_UNITS[unitIdx].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} — ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges: s.edges,
      essentialForComprehension: false,
      references: unitReferences(s.unit),
    });
    diagramPlacements.push({
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-content',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { COMP_GOV_CHAPTER_SPECS, buildCompGovDiagrams };

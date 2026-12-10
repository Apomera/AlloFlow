'use strict';

// 18 original AP U.S. Government & Politics deepening items for Unit 1 (Topics 1.1-1.9)
// 1 depth-slice + 1 transfer-slice per topic.
// Answer index distribution: 0:5, 1:5, 2:4, 3:4 (total 18).

module.exports = [
  // Topic 1.1: Ideals of Democracy
  {
    id: 'ap-usg-u1-261',
    topicId: '1.1',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C4',
    skillId: '4.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'analyze',
    prompt: 'In an essay defending colonial separation, a writer argues that when rulers repeatedly disregard citizens\' natural rights, the public may replace the regime. How does this argument align with the Declaration of Independence?',
    choices: [
      'It reflects the principle of consent of the governed, under which legitimate authority depends on protecting inherent rights.',
      'It reflects parliamentary supremacy, under which elected legislators may alter constitutional limits without public approval.',
      'It reflects judicial review, under which unelected courts resolve disputes over the legitimacy of executive decrees.',
      'It reflects cooperative federalism, under which national and regional governments jointly share authority over citizens.'
    ],
    answerIndex: 0,
    rationale: 'The Declaration of Independence grounds legitimate government in consent of the governed and natural rights, asserting that people may alter or abolish a regime that systematically violates those rights.',
    choiceRationales: [
      'The Declaration of Independence grounds legitimate government in consent of the governed and natural rights, asserting that people may alter or abolish a regime that systematically violates those rights.',
      'Parliamentary supremacy places final authority in a national legislature rather than recognizing an inherent popular right to replace a government that abuses natural rights.',
      'Judicial review empowers courts to invalidate unconstitutional actions within an existing system, whereas the passage addresses popular dissolution of an abusive regime.',
      'Cooperative federalism describes intergovernmental policy collaboration across national and state levels rather than the philosophical foundation of political legitimacy.'
    ]
  },
  {
    id: 'ap-usg-u1-262',
    topicId: '1.1',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A newly drafted municipal charter includes term limits, open public comment before ordinances take effect, and a bill of local rights enforceable against city officials. Which foundational concept best explains why the charter restricts city officials\' authority?',
    choices: [
      'Direct democracy, because residents vote in person on every routine administrative decision made by city staff.',
      'Limited government, because written institutional boundaries restrain officials from exercising arbitrary power over residents.',
      'Dual sovereignty, because municipalities enjoy the same independent constitutional standing as states under the Tenth Amendment.',
      'Unitary sovereignty, because local governments derive their authority solely from executive decrees issued by a governor.'
    ],
    answerIndex: 1,
    rationale: 'Limited government holds that governmental power is not absolute and must be constrained by written rules, structural checks, and enforceable individual rights that curb arbitrary official action.',
    choiceRationales: [
      'Allowing public comment before officials adopt ordinances is a transparency safeguard rather than direct democracy in which citizens enact all routine policies themselves.',
      'Limited government holds that governmental power is not absolute and must be constrained by written rules, structural checks, and enforceable individual rights that curb arbitrary official action.',
      'Municipalities are legal subdivisions of states rather than dual sovereigns with independent constitutional status equal to states under the Tenth Amendment.',
      'Unitary sovereignty concentrates power in a central authority, which contradicts a charter specifically designed to restrain officials through enforceable local rights and limits.'
    ]
  },

  // Topic 1.2: Types of Democracy
  {
    id: 'ap-usg-u1-263',
    topicId: '1.2',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C4',
    skillId: '4.A',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'In Federalist No. 39, James Madison argues that the proposed Constitution blends national and federal elements while deriving all authority ultimately from the people rather than a hereditary class. Which characteristic is central to his definition of a republic?',
    choices: [
      'All public laws must be approved directly by a unanimous assembly of eligible voters in every state.',
      'Executive officials serve lifetime appointments to shield national administration from short-term electoral pressure.',
      'Government officers derive their powers directly or indirectly from the great body of the people for limited terms or good behavior.',
      'State legislatures retain unilateral authority to nullify federal statutes whenever regional economic interests diverge.'
    ],
    answerIndex: 2,
    rationale: 'In Federalist No. 39, Madison defines a republic as a government deriving all its powers directly or indirectly from the great body of the people and administered by persons holding office for a limited period or during good behavior.',
    choiceRationales: [
      'Unanimous direct approval by all voters describes an impractical direct-democracy standard rather than Madison\'s representative republican framework in Federalist No. 39.',
      'Madison notes that republican offices are held for limited periods or during good behavior, not lifetime executive tenure insulated from popular accountability.',
      'In Federalist No. 39, Madison defines a republic as a government deriving all its powers directly or indirectly from the great body of the people and administered by persons holding office for a limited period or during good behavior.',
      'Federalist No. 39 explains the partly federal and partly national structure of ratification and representation rather than endorsing unilateral state nullification.'
    ]
  },
  {
    id: 'ap-usg-u1-264',
    topicId: '1.2',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.D',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'evaluate',
    prompt: 'A commentator claims that the prevalence of competing trade associations, labor unions, and environmental coalitions proves the U.S. system is purely elitist. Which rebuttal best uses pluralist theory to counter that claim?',
    choices: [
      'Interest groups are prohibited from testifying before congressional committees or submitting comments on agency rules.',
      'Pluralist theory holds that citizen referenda completely replace legislative representation in national policymaking.',
      'Elitist theory asserts that ordinary voters always possess equal lobbying resources across every economic sector.',
      'Competing groups bargain across institutions, preventing any single narrow faction from dominating all outcomes.'
    ],
    answerIndex: 3,
    rationale: 'Pluralist democracy argues that organized groups compete across multiple institutional access points, forcing compromise and preventing one cohesive elite from monopolizing policy decisions.',
    choiceRationales: [
      'Interest groups regularly testify in hearings and file rulemaking comments, so claiming they are prohibited misstates how American institutions operate.',
      'Citizen referenda reflect participatory democracy at the state and local level rather than pluralist group competition in national policymaking.',
      'Elitist theory actually contends the opposite—that concentrated wealth and institutional status give a small minority disproportionate political influence.',
      'Pluralist democracy argues that organized groups compete across multiple institutional access points, forcing compromise and preventing one cohesive elite from monopolizing policy decisions.'
    ]
  },

  // Topic 1.3: Government Power and Individual Rights
  {
    id: 'ap-usg-u1-265',
    topicId: '1.3',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C4',
    skillId: '4.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do the arguments in Federalist No. 10 and Brutus No. 1 directly disagree over the consequences of governing a large, geographically expansive republic?',
    choices: [
      'Federalist No. 10 argues size dilutes factions and refines representation, whereas Brutus No. 1 warns distance detaches rulers from citizens and invites centralized abuse.',
      'Federalist No. 10 insists small homogeneous republics best control factions, whereas Brutus No. 1 favors a vast unitary state to enforce uniform taxes.',
      'Federalist No. 10 calls for abolishing state legislatures entirely, whereas Brutus No. 1 demands expanding the Necessary and Proper Clause to protect liberty.',
      'Federalist No. 10 opposes any checks on majority rule, whereas Brutus No. 1 proposes an unelected lifetime senate to override popular majorities.'
    ],
    answerIndex: 0,
    rationale: 'Madison argued in Federalist No. 10 that an extended republic multiplies interests so no single faction can easily tyrannize the minority, whereas Brutus No. 1 warned that a vast territory weakens representation and empowers a distant national government.',
    choiceRationales: [
      'Madison argued in Federalist No. 10 that an extended republic multiplies interests so no single faction can easily tyrannize the minority, whereas Brutus No. 1 warned that a vast territory weakens representation and empowers a distant national government.',
      'This reverses the two essays: Brutus No. 1 favored small decentralized republics close to the people, while Federalist No. 10 defended the extended republic.',
      'Neither essay took these positions; Madison preserved state roles in a compound republic, and Brutus No. 1 specifically feared the broad reach of the Necessary and Proper Clause.',
      'Madison designed structural filters specifically to guard against majority faction tyranny, and Brutus No. 1 criticized distant unaccountable officials rather than advocating a lifetime senate.'
    ]
  },
  {
    id: 'ap-usg-u1-266',
    topicId: '1.3',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'During a debate over a proposed federal surveillance law, critics argue that broad statutory wording could allow national officials to expand authority indefinitely at the expense of local oversight. Which Anti-Federalist concern from Brutus No. 1 does this critique most closely echo?',
    choices: [
      'The claim that state governments lacked sufficient tax revenue to fund local court systems.',
      'The warning that the Necessary and Proper and Supremacy Clauses would steadily absorb state authority and threaten individual liberty.',
      'The proposal that a single national executive should hold unchecked authority during domestic emergencies.',
      'The belief that a large number of competing political factions would automatically neutralize executive overreach.'
    ],
    answerIndex: 1,
    rationale: 'Brutus No. 1 warned that elastic constitutional language like the Necessary and Proper Clause combined with the Supremacy Clause would enable the national government to expand its reach continuously and erode both state power and individual liberty.',
    choiceRationales: [
      'Brutus No. 1 feared federal taxation would crowd out state revenue, not that states already lacked legal authority to fund courts under the Articles.',
      'Brutus No. 1 warned that elastic constitutional language like the Necessary and Proper Clause combined with the Supremacy Clause would enable the national government to expand its reach continuously and erode both state power and individual liberty.',
      'Anti-Federalists strongly distrusted concentrated executive authority and argued against broad unchecked national powers rather than proposing them.',
      'Relying on competing factions across an extended republic was Madison\'s Federalist No. 10 argument, not the Anti-Federalist critique in Brutus No. 1.'
    ]
  },

  // Topic 1.4: Challenges of the Articles of Confederation
  {
    id: 'ap-usg-u1-267',
    topicId: '1.4',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Under the Articles of Confederation, why was Congress unable to resolve interstate tariff disputes and repay Revolutionary War debts effectively?',
    choices: [
      'The president repeatedly vetoed congressional trade agreements and debt-repayment bills.',
      'The federal Supreme Court struck down national commercial statutes as violations of state charters.',
      'Congress lacked the authority to regulate interstate commerce or levy taxes directly, and amendments required unanimous state consent.',
      'States were constitutionally prohibited from maintaining militias or coining currency without federal approval.'
    ],
    answerIndex: 2,
    rationale: 'The Articles of Confederation denied Congress direct taxing power and interstate commerce regulation, left revenue dependent on state requisitions, and required unanimous approval of all thirteen states to amend those defects.',
    choiceRationales: [
      'The Articles created no separate national executive and no presidential veto; Congress itself was the only national institution, so its failures came from its own limited powers, not an outside check.',
      'The Articles established no national judiciary or Supreme Court, so no federal court existed to strike down statutes; the national government\'s weakness lay in what Congress was allowed to do.',
      'The Articles of Confederation denied Congress direct taxing power and interstate commerce regulation, left revenue dependent on state requisitions, and required unanimous approval of all thirteen states to amend those defects.',
      'States actually retained broad independent powers, including issuing their own currencies and maintaining militias, which aggravated economic fragmentation.'
    ]
  },
  {
    id: 'ap-usg-u1-268',
    topicId: '1.4',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'connect',
    prompt: 'A regional alliance of independent provinces faces an armed tax revolt in one province, but its central council cannot raise troops or funds without voluntary compliance from member legislatures. Which historical episode in U.S. constitutional development most closely parallels this institutional breakdown?',
    choices: [
      'The ratification of the Seventeenth Amendment establishing direct popular election of U.S. senators.',
      'The Senate\'s rejection of executive nominees during a period of divided party government.',
      'The Supreme Court\'s assertion of judicial review over an act of Congress in Marbury v. Madison.',
      'Shays\' Rebellion, which exposed Congress\'s inability under the Articles to raise funds or keep order.'
    ],
    answerIndex: 3,
    rationale: 'Shays\' Rebellion in western Massachusetts demonstrated that the Confederation Congress lacked the fiscal and military capacity to respond to internal unrest, accelerating calls for the 1787 Constitutional Convention.',
    choiceRationales: [
      'The Seventeenth Amendment altered how U.S. senators were chosen within an already strong federal system rather than exposing confederal weakness in raising troops or taxes.',
      'Senate confirmation battles illustrate checks and balances inside the Constitution rather than a central council unable to fund or field forces.',
      'Marbury v. Madison defined judicial review under the Constitution, not the failure of a weak confederal league to quell an armed tax revolt.',
      'Shays\' Rebellion in western Massachusetts demonstrated that the Confederation Congress lacked the fiscal and military capacity to respond to internal unrest, accelerating calls for the 1787 Constitutional Convention.'
    ]
  },

  // Topic 1.5: Ratification of the U.S. Constitution
  {
    id: 'ap-usg-u1-269',
    topicId: '1.5',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How did the Great (Connecticut) Compromise and the Electoral College both reflect the framers\' effort to balance competing interests during the Constitutional Convention?',
    choices: [
      'Both blended population-based representation with state-equal representation to secure agreement between populous and less populous states.',
      'Both eliminated state participation in federal elections so national officials would answer only to a single nationwide electorate.',
      'Both transferred primary lawmaking power from elected legislatures to an appointed council of state governors.',
      'Both guaranteed that constitutional amendments could take effect with a simple majority of the House of Representatives.'
    ],
    answerIndex: 0,
    rationale: 'The Great Compromise combined a population-based House with an equal-state Senate, and the Electoral College allocated electors equal to each state\'s combined House and Senate seats, blending population and state equality.',
    choiceRationales: [
      'The Great Compromise combined a population-based House with an equal-state Senate, and the Electoral College allocated electors equal to each state\'s combined House and Senate seats, blending population and state equality.',
      'Both arrangements deliberately kept states at the center: the Senate gives each state equal seats, and electors are allocated state by state, so neither created a single nationwide electorate.',
      'Neither mechanism gave lawmaking power to state governors; legislative authority remained vested in the bicameral Congress.',
      'Article V requires supermajorities in both Congress (or a convention) and three-fourths of the states to ratify amendments, not a simple House majority.'
    ]
  },
  {
    id: 'ap-usg-u1-270',
    topicId: '1.5',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C4',
    skillId: '4.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'evaluate',
    prompt: 'In Federalist No. 39, Madison observes that ratifying the Constitution requires approval by conventions in the individual states, whereas amending it later requires supermajorities that are neither wholly national nor wholly federal. What institutional implication follows from this design?',
    choices: [
      'A narrow majority of the national population can unilaterally rewrite constitutional protections in a single election cycle.',
      'Major constitutional change requires broad geographic and popular consensus across states, making formal amendments rare and durable.',
      'State legislatures can pass ordinary statutes that automatically supersede provisions of the U.S. Constitution.',
      'Congress may formally amend the Constitution through an executive order signed by the president without state involvement.'
    ],
    answerIndex: 1,
    rationale: 'Because Article V blends national proposal thresholds with three-fourths state ratification, constitutional revision demands wide national and cross-state consensus, producing institutional stability and rare formal amendments.',
    choiceRationales: [
      'A bare national majority cannot amend the Constitution under Article V because ratification also requires approval by three-fourths of the states.',
      'Because Article V blends national proposal thresholds with three-fourths state ratification, constitutional revision demands wide national and cross-state consensus, producing institutional stability and rare formal amendments.',
      'The Supremacy Clause makes the Constitution supreme over conflicting state laws, so ordinary state statutes cannot override it; changing constitutional text requires the Article V amendment process.',
      'Neither Congress nor the president can formally amend the Constitution by executive order; Article V mandates supermajority proposal and state ratification.'
    ]
  },

  // Topic 1.6: Principles of American Government
  {
    id: 'ap-usg-u1-271',
    topicId: '1.6',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C4',
    skillId: '4.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why does James Madison argue in Federalist No. 51 that dividing the legislature into two distinct chambers and linking each branch\'s constitutional powers to personal motives protects liberty more reliably than parchment boundaries alone?',
    choices: [
      'It concentrates all budgetary and appointment authority in the House of Representatives so policy moves quickly.',
      'It ensures that political parties cannot form inside Congress or coordinate across different branches.',
      'It uses institutional ambition to counteract ambition, giving each branch means and incentives to resist encroachment by the others.',
      'It eliminates judicial independence so that voters can directly overturn unpopular federal court rulings.'
    ],
    answerIndex: 2,
    rationale: 'Madison reasoned in Federalist No. 51 that written prohibitions alone cannot stop power grabs; giving each branch constitutional checks and distinct constituencies channels officials\' ambition to defend their own branch against encroachment.',
    choiceRationales: [
      'Concentrating budgetary and appointment authority in one chamber would undermine the very bicameral and interbranch checks Madison defended.',
      'Federalist No. 51 relies on structural checks among institutions, not on banning parties; Madison expected factions to exist and designed the system to control their effects rather than prevent them.',
      'Madison reasoned in Federalist No. 51 that written prohibitions alone cannot stop power grabs; giving each branch constitutional checks and distinct constituencies channels officials\' ambition to defend their own branch against encroachment.',
      'Madison supported an independent judiciary with constitutional footing rather than subjecting federal court decisions to direct popular reversal.'
    ]
  },
  {
    id: 'ap-usg-u1-272',
    topicId: '1.6',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'When a president vetoes a major spending bill, Congress overrides the veto by a two-thirds vote in both chambers, and affected organizations later challenge part of the law in federal court. Which constitutional principle is best demonstrated across this entire sequence?',
    choices: [
      'Unitary executive authority, because the president\'s initial decision terminates legislative and judicial participation.',
      'Direct popular sovereignty, because voters directly approve or repeal each statutory provision on a national ballot.',
      'Confederal delegation, because state legislatures instruct federal judges on how to interpret congressional appropriations.',
      'Checks and balances, because multiple independent branches exercise overlapping constitutional powers to restrain one another.'
    ],
    answerIndex: 3,
    rationale: 'Presidential vetoes, congressional supermajority overrides, and subsequent judicial review exemplify checks and balances, where separated branches possess distinct constitutional tools to constrain each other\'s actions.',
    choiceRationales: [
      'A veto override and judicial challenge prove the president\'s action did not end legislative or judicial authority, contradicting unitary executive finality.',
      'The sequence involves elected legislators, the president, and federal courts rather than a direct popular vote on the spending bill.',
      'Federal judges are independent under Article III and do not receive binding instructions from state legislatures on interpreting federal laws.',
      'Presidential vetoes, congressional supermajority overrides, and subsequent judicial review exemplify checks and balances, where separated branches possess distinct constitutional tools to constrain each other\'s actions.'
    ]
  },

  // Topic 1.7: Relationship Between the States and the Federal Government
  {
    id: 'ap-usg-u1-273',
    topicId: '1.7',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do categorical grants differ from block grants in shaping the fiscal balance of power between the federal government and state governments?',
    choices: [
      'Categorical grants impose strict federal conditions for narrow purposes, whereas block grants give states broader discretion within a general policy area.',
      'Categorical grants require no compliance with federal civil rights rules, whereas block grants allow Congress to run state agencies directly.',
      'Categorical grants are funded exclusively by state sales taxes, whereas block grants are funded solely through municipal property taxes.',
      'Categorical grants are constitutional mandates that cannot be declined, whereas block grants must be approved by a two-thirds Senate vote.'
    ],
    answerIndex: 0,
    rationale: 'Categorical grants earmark federal funds for specific purposes with detailed conditions of aid, increasing national leverage, while block grants consolidate funding into broader functional areas with greater state discretion.',
    choiceRationales: [
      'Categorical grants earmark federal funds for specific purposes with detailed conditions of aid, increasing national leverage, while block grants consolidate funding into broader functional areas with greater state discretion.',
      'Both grant types can carry cross-cutting federal requirements such as nondiscrimination rules, and block grants increase rather than eliminate state administrative control.',
      'Both categorical and block grants are transfers of federal revenue to states or localities rather than purely state- or municipal-taxed funds.',
      'States may decline voluntary federal grants (unlike direct mandates), and ordinary appropriations statutes rather than two-thirds Senate votes establish block grants.'
    ]
  },
  {
    id: 'ap-usg-u1-274',
    topicId: '1.7',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C3',
    skillId: '3.D',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'interpret',
    prompt: 'Budget data show that over a ten-year period, federal transfers to states rose by 35 percent, with 88 percent distributed as categorical grants carrying strict performance benchmarks and 12 percent as block grants. What does this trend most clearly imply about federalism?',
    choices: [
      'States have achieved complete fiscal independence from federal revenue streams across major domestic programs.',
      'National policymakers have relied heavily on conditional funding to steer state implementation toward federal priorities.',
      'The Tenth Amendment has been interpreted to bar Congress from attaching policy conditions to federal grants.',
      'Unfunded mandates have completely replaced all federal grant-in-aid programs across state budgets.'
    ],
    answerIndex: 1,
    rationale: 'A sharp rise in transfers overwhelmingly structured as conditional categorical grants illustrates how Congress uses fiscal federalism and conditions of aid to shape state policy priorities.',
    choiceRationales: [
      'A 35 percent rise in federal transfers indicates increased fiscal interdependence rather than complete state fiscal independence.',
      'A sharp rise in transfers overwhelmingly structured as conditional categorical grants illustrates how Congress uses fiscal federalism and conditions of aid to shape state policy priorities.',
      'The Supreme Court has generally permitted Congress to attach reasonable, unambiguous conditions to federal grants under the Spending Clause rather than barring them under the Tenth Amendment.',
      'The data show grant-in-aid transfers growing by 35 percent, the opposite of being replaced; unfunded mandates impose requirements without money, while these transfers send money with conditions attached.'
    ]
  },

  // Topic 1.8: Constitutional Interpretations of Federalism
  {
    id: 'ap-usg-u1-275',
    topicId: '1.8',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How did the Supreme Court\'s constitutional reasoning in McCulloch v. Maryland (1819) differ from its reasoning in United States v. Lopez (1995) regarding the scope of congressional power?',
    choices: [
      'McCulloch narrowed federal taxing authority under the Tenth Amendment, whereas Lopez expanded federal police power over local public schools.',
      'McCulloch invalidated the Necessary and Proper Clause as vague, whereas Lopez upheld Congress\'s power to regulate all non-economic local conduct.',
      'McCulloch read the Necessary and Proper and Supremacy Clauses broadly to uphold implied federal powers, whereas Lopez enforced Commerce Clause limits to protect state authority.',
      'McCulloch required states to charter national banks, whereas Lopez abolished the Supremacy Clause for criminal legislation.'
    ],
    answerIndex: 2,
    rationale: 'McCulloch v. Maryland affirmed implied congressional powers under the Necessary and Proper Clause and shielded federal institutions via the Supremacy Clause, whereas United States v. Lopez ruled that gun possession near schools lacked a substantial effect on interstate commerce, curbing Commerce Clause expansion.',
    choiceRationales: [
      'This reverses the two landmarks: McCulloch expanded implied federal authority, while Lopez limited federal regulation of local non-economic activity.',
      'McCulloch relied directly on the Necessary and Proper Clause to uphold the national bank, and Lopez struck down rather than upheld the Gun-Free School Zones Act.',
      'McCulloch v. Maryland affirmed implied congressional powers under the Necessary and Proper Clause and shielded federal institutions via the Supremacy Clause, whereas United States v. Lopez ruled that gun possession near schools lacked a substantial effect on interstate commerce, curbing Commerce Clause expansion.',
      'McCulloch held that Congress—not the states—could charter a national bank and barred state taxes on it; Lopez preserved the Supremacy Clause while limiting Commerce Clause reach.'
    ]
  },
  {
    id: 'ap-usg-u1-276',
    topicId: '1.8',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.D',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'Suppose Congress enacts a statute criminalizing noise complaints in residential neighborhoods with no statutory link to commercial transactions or interstate movement. Based on United States v. Lopez (1995), how would a federal court most likely evaluate a constitutional challenge?',
    choices: [
      'It would uphold the law under the Full Faith and Credit Clause because all states enforce local noise ordinances.',
      'It would uphold the law because the Supremacy Clause automatically grants Congress general police power over local life.',
      'It would dismiss the challenge because federal courts lack authority to review statutes enacted under Article I.',
      'It would likely strike down the law under the Commerce Clause because local noise is non-economic conduct reserved to states.'
    ],
    answerIndex: 3,
    rationale: 'Under United States v. Lopez, Congress cannot invoke the Commerce Clause to regulate purely local, non-economic conduct lacking a substantial connection to interstate commerce, because doing so would create a general federal police power.',
    choiceRationales: [
      'The Full Faith and Credit Clause governs interstate recognition of public acts, records, and judicial proceedings, not congressional criminal lawmaking.',
      'The Supremacy Clause makes valid federal laws supreme, but Congress must first possess an enumerated or implied power; it does not hold a general local police power.',
      'Federal courts have exercised judicial review over Article I statutes since Marbury v. Madison and directly applied it in Lopez.',
      'Under United States v. Lopez, Congress cannot invoke the Commerce Clause to regulate purely local, non-economic conduct lacking a substantial connection to interstate commerce, because doing so would create a general federal police power.'
    ]
  },

  // Topic 1.9: Federalism in Action
  {
    id: 'ap-usg-u1-277',
    topicId: '1.9',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why does the existence of fifty state governments alongside a national government often produce uneven policy adoption across the United States in areas such as environmental regulation or education standards?',
    choices: [
      'Divided and reserved powers create multiple arenas where states respond differently to local preferences and resources.',
      'The U.S. Constitution prohibits Congress from passing any national environmental or education funding legislation.',
      'State governors must obtain unanimous approval from neighboring states before implementing any domestic policy.',
      'Federal agencies are required by the Tenth Amendment to assign identical budgets to every state regardless of population.'
    ],
    answerIndex: 0,
    rationale: 'Federalism divides policymaking across national and state arenas, enabling states to experiment as laboratories of democracy and tailor policies to regional priorities, which yields both innovation and cross-state variation.',
    choiceRationales: [
      'Federalism divides policymaking across national and state arenas, enabling states to experiment as laboratories of democracy and tailor policies to regional priorities, which yields both innovation and cross-state variation.',
      'Congress regularly enacts national environmental statutes and education funding grants under its commerce and spending powers.',
      'States exercise independent reserved authority within their borders and do not need neighboring governors\' approval to enact domestic policies.',
      'Neither the Tenth Amendment nor federal grant formulas require equal dollar amounts regardless of population or need.'
    ]
  },
  {
    id: 'ap-usg-u1-278',
    topicId: '1.9',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.B',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'argue',
    prompt: 'A policy analyst argues that federalism expands opportunities for civic participation even when national legislation stalls in Congress. Which piece of evidence best supports this claim?',
    choices: [
      'The president can issue a signing statement that replaces conflicting municipal zoning rules across all fifty states.',
      'Advocacy groups blocked federally can lobby state legislatures, pursue state initiatives, or petition city councils.',
      'The Tenth Amendment strips federal courts of jurisdiction over any constitutional challenge brought by private citizens.',
      'Congress must adjourn its legislative session whenever more than half of state legislatures adopt a competing policy.'
    ],
    answerIndex: 1,
    rationale: 'Because federalism creates multiple levels of government with independent policymaking authority, groups stalled in Washington can pursue policy change through state legislatures, governors, state courts, or local initiatives.',
    choiceRationales: [
      'Presidential signing statements express executive interpretation of federal statutes and cannot override local zoning rules nationwide.',
      'Because federalism creates multiple levels of government with independent policymaking authority, groups stalled in Washington can pursue policy change through state legislatures, governors, state courts, or local initiatives.',
      'The Tenth Amendment reserves non-delegated powers to the states or people; it does not eliminate federal judicial jurisdiction over constitutional claims.',
      'State policy adoption does not force Congress to adjourn; federal and state legislatures operate concurrently within their respective spheres.'
    ]
  }
];

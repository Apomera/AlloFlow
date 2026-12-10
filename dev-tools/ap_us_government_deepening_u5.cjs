'use strict';

// 26 original AP U.S. Government & Politics deepening items for Unit 5 (Topics 5.1-5.13)
// 1 depth-slice + 1 transfer-slice per topic.
// Answer index distribution: 0:6, 1:7, 2:6, 3:7 (total 26).

module.exports = [
  // Topic 5.1: Voting Rights and Models of Voting Behavior
  {
    id: 'ap-usg-u5-355',
    topicId: '5.1',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How does retrospective voting differ from prospective voting when citizens decide whether to support an incumbent official?',
    choices: [
      'Retrospective voting applies only to voters over age sixty-five, whereas prospective voting applies exclusively to first-time voters.',
      'Retrospective voters cast ballots exclusively in state primaries, whereas prospective voters vote only in presidential general elections.',
      'Retrospective voters always vote a straight party ticket regardless of outcomes, whereas prospective voters are legally barred from joining parties.',
      'Retrospective voters judge incumbents by past performance, while prospective voters weigh candidates\' future promises.'
    ],
    answerIndex: 3,
    rationale: 'Retrospective voting rewards or punishes incumbents based on their recent track record in office, while prospective voting evaluates competing candidates based on their future platforms and expected policy direction.',
    choiceRationales: [
      'Voters of any age can weigh either past performance or future policy promises when casting a ballot.',
      'Neither model is tied to a type of election; retrospective and prospective voting describe how a voter judges candidates, by past record or by future promises, in any primary or general election.',
      'Straight-ticket voting regardless of results is party loyalty, not retrospective judgment, which weighs an incumbent\'s actual record; and no law bars prospective voters from joining a party.',
      'Retrospective voting rewards or punishes incumbents based on their recent track record in office, while prospective voting evaluates competing candidates based on their future platforms and expected policy direction.'
    ]
  },
  {
    id: 'ap-usg-u5-356',
    topicId: '5.1',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'During the 1960s and 1970s, the Twenty-Fourth Amendment abolished poll taxes in federal elections and the Twenty-Sixth Amendment lowered the voting age to eighteen nationwide. Which broader constitutional trajectory do these amendments share with the Fifteenth and Nineteenth Amendments?',
    choices: [
      'Transferring voter-registration administration entirely from state election boards to federal courts.',
      'Expanding the electorate by removing racial, gender, poll-tax, and age barriers to voting via amendment.',
      'Replacing direct popular elections for the House of Representatives with appointments by state legislatures.',
      'Requiring all citizens to pass a uniform national civics examination before receiving a ballot.'
    ],
    answerIndex: 1,
    rationale: 'Across American constitutional history, the Fifteenth, Nineteenth, Twenty-Fourth, and Twenty-Sixth Amendments progressively widened suffrage by prohibiting states and the federal government from denying ballots based on race, sex, poll taxes, or ages eighteen to twenty.',
    choiceRationales: [
      'None of these amendments moved election administration to federal courts; states still run registration and elections, but the amendments forbid them to deny the vote on the listed grounds.',
      'Across American constitutional history, the Fifteenth, Nineteenth, Twenty-Fourth, and Twenty-Sixth Amendments progressively widened suffrage by prohibiting states and the federal government from denying ballots based on race, sex, poll taxes, or ages eighteen to twenty.',
      'House members have been elected directly by the people since 1789, and no amendment changed that; the related Seventeenth Amendment moved the other way, giving voters direct election of senators.',
      'The Voting Rights Act outlawed discriminatory literacy and civics tests rather than mandating a national voting exam.'
    ]
  },

  // Topic 5.2: Voter Turnout
  {
    id: 'ap-usg-u5-357',
    topicId: '5.2',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C3',
    skillId: '3.D',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'interpret',
    prompt: 'National election data show that in a presidential year, turnout among eligible voters aged 65 and older reached 74 percent compared with 51 percent among voters aged 18 to 29, and turnout dropped by roughly 15 percentage points across all groups in the subsequent midterm election. What do these patterns indicate about political participation?',
    choices: [
      'Age and election type have no measurable effect on voter turnout rates in U.S. national elections.',
      'Midterm congressional elections consistently draw higher turnout than presidential elections across every demographic.',
      'Election salience and demographic traits like age and residential stability create regular turnout gaps.',
      'Federal law restricts citizens under age 30 from voting in midterm congressional elections nationwide.'
    ],
    answerIndex: 2,
    rationale: 'Turnout consistently rises with age, education, and residential stability and surges in high-salience presidential elections compared with lower-visibility midterm contests, reflecting both demographic and structural participation barriers.',
    choiceRationales: [
      'The data show large effects: a 23-point gap between voters 65 and older and those 18 to 29, and a turnout drop of about 15 points from the presidential year to the midterm.',
      'The data clearly show the opposite—a 15-point drop in the midterm election relative to the presidential election.',
      'Turnout consistently rises with age, education, and residential stability and surges in high-salience presidential elections compared with lower-visibility midterm contests, reflecting both demographic and structural participation barriers.',
      'Under the Twenty-Sixth Amendment, all eligible citizens aged 18 and older have full voting rights in midterm as well as presidential elections.'
    ]
  },
  {
    id: 'ap-usg-u5-358',
    topicId: '5.2',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A state replaces its thirty-day pre-election voter registration deadline with automatic voter registration at motor-vehicle offices and adds two weeks of early in-person voting. Which factor influencing voter turnout is the state primarily targeting?',
    choices: [
      'Constitutional term limits on state governors and federal senators across election cycles.',
      'Judicial scrutiny of campaign-finance independent expenditures by outside political groups.',
      'The winner-take-all allocation of Electoral College votes in statewide presidential races.',
      'Structural registration barriers and time costs that make casting a ballot harder for voters.'
    ],
    answerIndex: 3,
    rationale: 'Because voter-registration deadlines and single-day weekday voting raise the time and administrative costs of voting, reforms like automatic registration and extended early voting aim to reduce structural barriers to turnout.',
    choiceRationales: [
      'Registration deadlines and early voting days control how easy it is to vote, not how long officials serve; term limits do not change the time and paperwork costs a voter faces.',
      'Court rulings on independent campaign spending shape how groups spend money in elections; they do not set registration deadlines or early voting periods, which are state election rules.',
      'Electoral College allocation rules affect how statewide votes convert into electors, not how citizens register or cast ballots early.',
      'Because voter-registration deadlines and single-day weekday voting raise the time and administrative costs of voting, reforms like automatic registration and extended early voting aim to reduce structural barriers to turnout.'
    ]
  },

  // Topic 5.3: Political Parties
  {
    id: 'ap-usg-u5-359',
    topicId: '5.3',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How do political parties function as linkage institutions connecting ordinary citizens to government policymaking?',
    choices: [
      'They recruit candidates, build platforms, mobilize voters, and organize legislative majorities to pass policy.',
      'They issue binding constitutional rulings whenever Congress and the president disagree over federal statutes.',
      'They replace the federal bureaucracy in collecting income taxes and enforcing environmental rules.',
      'They constitutionally prohibit interest groups and media outlets from covering congressional elections.'
    ],
    answerIndex: 0,
    rationale: 'As linkage institutions, political parties channel public preferences into government by recruiting candidates, structuring voter choices with recognizable policy labels, mobilizing voters, and coordinating lawmakers inside legislatures.',
    choiceRationales: [
      'As linkage institutions, political parties channel public preferences into government by recruiting candidates, structuring voter choices with recognizable policy labels, mobilizing voters, and coordinating lawmakers inside legislatures.',
      'Only courts issue binding rulings on what the Constitution means; parties link citizens to government by recruiting candidates, offering platforms, mobilizing voters and organizing lawmakers.',
      'Taxes are collected by the IRS and environmental rules are enforced by agencies such as the EPA; parties do not run government programs but connect voters to the officials who oversee them.',
      'Interest groups and news media operate alongside political parties as independent linkage institutions protected by the First Amendment.'
    ]
  },
  {
    id: 'ap-usg-u5-360',
    topicId: '5.3',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C4',
    skillId: '4.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'connect',
    prompt: 'Although James Madison warned in Federalist No. 10 about the dangers of factions, modern political scientists often note that broad national political parties can actually moderate narrow special interests. Which reasoning best supports that perspective?',
    choices: [
      'Political parties legally bar citizens from forming advocacy groups or donating to candidates.',
      'Winning nationwide majorities requires broad party coalitions, forcing competing factions to compromise.',
      'Federalist No. 10 required Congress to create exactly two official parties in Article I of the Constitution.',
      'National party committees can expel voters from their states if they disagree with a party platform.'
    ],
    answerIndex: 1,
    rationale: 'Echoing Madison\'s extended-republic logic, catch-all American political parties must assemble broad geographic and demographic coalitions to win elections, compelling narrower factions to bargain and temper extreme demands.',
    choiceRationales: [
      'Parties have no legal power to stop citizens from forming groups or donating; the First Amendment protects both, and the moderating effect comes from parties needing broad coalitions to win.',
      'Echoing Madison\'s extended-republic logic, catch-all American political parties must assemble broad geographic and demographic coalitions to win elections, compelling narrower factions to bargain and temper extreme demands.',
      'The Constitution does not mention political parties at all, and Federalist No. 10 warned against factions rather than mandating two parties.',
      'Party membership is voluntary, and parties cannot remove anyone from a state or take away the vote; parties temper factions because they need broad coalitions to win national majorities.'
    ]
  },

  // Topic 5.4: How and Why Political Parties Change and Adapt
  {
    id: 'ap-usg-u5-361',
    topicId: '5.4',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How did the widespread adoption of direct primary elections weaken traditional party bosses while elevating candidate-centered campaigns?',
    choices: [
      'Direct primaries banned candidates from appearing on television or raising money from individual donors.',
      'Direct primaries required state governors to pick all congressional nominees for both major parties.',
      'Direct primaries gave nomination power to voters, pushing candidates to build personal brands and donor networks.',
      'Direct primaries eliminated the constitutional need for general elections in November nationwide.'
    ],
    answerIndex: 2,
    rationale: 'When primary voters rather than party leaders select nominees, candidates rely less on party machines for nomination and instead build personal brands, independent fundraising networks, and direct appeals to primary electorates.',
    choiceRationales: [
      'Direct primaries actually expanded candidate reliance on media advertising and individual fundraising rather than banning them.',
      'In a direct primary the party\'s own voters choose its nominee by ballot; governors gain no power to pick nominees, and that shift away from insiders is exactly what weakened party bosses.',
      'When primary voters rather than party leaders select nominees, candidates rely less on party machines for nomination and instead build personal brands, independent fundraising networks, and direct appeals to primary electorates.',
      'Primaries choose each party\'s nominee, who then competes against rival nominees in the November general election.'
    ]
  },
  {
    id: 'ap-usg-u5-362',
    topicId: '5.4',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'Over two consecutive election cycles, a large bloc of suburban college-educated voters shifts enduringly from Party A to Party B while rural working-class voters move in the opposite direction, reshaping both parties\' core platforms. Which political phenomenon is occurring?',
    choices: [
      'A judicial incorporation event, because federal courts reassigned voters to new political parties.',
      'A pocket veto, because Congress adjourned before certifying state voter registration rolls.',
      'A pure patronage sweep, because career civil service workers replaced elected officials.',
      'A party realignment, as lasting demographic shifts reorganize party coalitions and priorities.'
    ],
    answerIndex: 3,
    rationale: 'A party realignment occurs when major demographic or regional blocs durably switch party allegiances, transforming the coalitional foundations and ideological focus of the two major parties.',
    choiceRationales: [
      'Judicial incorporation applies Bill of Rights protections to states and has nothing to do with voters switching party coalitions.',
      'A pocket veto is a bill dying unsigned because Congress adjourned within ten days of sending it to the president; it has nothing to do with voter rolls or with voter blocs durably switching parties.',
      'Patronage is handing government jobs to political supporters; the scenario describes whole voter groups switching parties for good over two elections, which reshapes coalitions rather than staffing.',
      'A party realignment occurs when major demographic or regional blocs durably switch party allegiances, transforming the coalitional foundations and ideological focus of the two major parties.'
    ]
  },

  // Topic 5.5: Third-Party Politics
  {
    id: 'ap-usg-u5-363',
    topicId: '5.5',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why do single-member districts with plurality ("winner-take-all") voting rules strongly reinforce a two-party system in the United States?',
    choices: [
      'Only the top finisher wins each seat, discouraging votes for minor parties while major parties absorb their issues.',
      'Because the U.S. Constitution explicitly outlaws forming any political party beyond the Democratic and Republican Parties.',
      'Because plurality voting automatically awards legislative seats proportionally to any party winning at least two percent of the vote.',
      'Because third-party candidates are prohibited from accepting individual campaign contributions under the First Amendment.'
    ],
    answerIndex: 0,
    rationale: 'Under Duverger\'s law, single-member plurality elections award zero seats to second- or third-place finishers, discouraging strategic voters and donors from backing third parties while motivating the two major parties to absorb rising third-party themes.',
    choiceRationales: [
      'Under Duverger\'s law, single-member plurality elections award zero seats to second- or third-place finishers, discouraging strategic voters and donors from backing third parties while motivating the two major parties to absorb rising third-party themes.',
      'The Constitution does not mention or restrict the number of political parties; minor parties legally organize and run nationwide.',
      'Proportional representation—not single-member plurality voting—awards seats based on vote share thresholds and tends to foster multiparty systems.',
      'Third-party candidates may lawfully raise private donations, though they often struggle to attract donors or qualify for public funding.'
    ]
  },
  {
    id: 'ap-usg-u5-364',
    topicId: '5.5',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.B',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'argue',
    prompt: 'A political analyst asserts that third parties still exert meaningful influence on American politics even though they rarely win the presidency or congressional seats. Which evidence best supports that claim?',
    choices: [
      'Third-party leaders hold automatic veto power over bills reported out of the House Rules Committee.',
      'They spotlight neglected issues, nudge major-party platforms, and can swing tight election margins.',
      'Every third-party candidate who collects 5,000 signatures receives an automatic seat in the U.S. Senate.',
      'Third parties directly appoint federal district court judges during periods of divided government.'
    ],
    answerIndex: 1,
    rationale: 'Even without winning office, third parties shape politics by spotlighting overlooked issues (such as deficit reduction or labor reform), incentivizing major parties to co-opt their agenda, and affecting close general-election margins.',
    choiceRationales: [
      'The House Rules Committee is run by the majority party, and third parties hold no veto there; their real influence is pushing issues the major parties later adopt and affecting close races.',
      'Even without winning office, third parties shape politics by spotlighting overlooked issues (such as deficit reduction or labor reform), incentivizing major parties to co-opt their agenda, and affecting close general-election margins.',
      'Signatures only get a candidate onto the ballot; a Senate seat still has to be won in a statewide election, which is why third parties rarely win and work through issues and spoiler effects instead.',
      'Federal district judges are nominated by the president and confirmed by the Senate; no party appoints judges, and third parties hold almost no seats in either branch involved.'
    ]
  },

  // Topic 5.6: Interest Groups Influencing Policymaking
  {
    id: 'ap-usg-u5-365',
    topicId: '5.6',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why do large public-interest groups advocating for collective goods like clean air often struggle more with the free-rider problem than smaller industry trade associations?',
    choices: [
      'Federal law bars public-interest groups from charging membership dues or accepting small individual donations.',
      'Industry trade associations are prohibited from lobbying congressional committees or submitting agency comments.',
      'Everyone benefits from collective goods without joining, whereas small trade groups have concentrated stakes.',
      'Public-interest groups are required to win a majority of Electoral College votes before lobbying Congress.'
    ],
    answerIndex: 2,
    rationale: 'When a group pursues a non-excludable collective good, rational individuals can enjoy the benefit without joining ("free riding"), forcing mass organizations to provide selective material or solidary incentives, whereas small industry groups have high per-firm stakes that motivate participation.',
    choiceRationales: [
      'No law stops public-interest groups from collecting dues or small gifts; their problem is that people enjoy clean air whether or not they pay, so many choose to free ride instead of joining.',
      'Trade associations lobby Congress and comment on agency rules all the time; their edge is that a few firms with large stakes each have strong reason to pay, so free riding is less tempting.',
      'When a group pursues a non-excludable collective good, rational individuals can enjoy the benefit without joining ("free riding"), forcing mass organizations to provide selective material or solidary incentives, whereas small industry groups have high per-firm stakes that motivate participation.',
      'Interest groups do not run candidates for the Electoral College; they seek to influence policymakers directly and indirectly.'
    ]
  },
  {
    id: 'ap-usg-u5-366',
    topicId: '5.6',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C4',
    skillId: '4.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'connect',
    prompt: 'In The Wealth of Nations, Adam Smith warns that merchants and manufacturers in the same trade rarely gather without seeking regulations or barriers that serve their narrow advantage at the public\'s expense. How does Smith\'s warning relate to modern critiques of interest-group lobbying?',
    choices: [
      'It argues that well-funded business associations never participate in legislative or regulatory policymaking.',
      'It supports eliminating judicial review so that economic regulations cannot be challenged in federal court.',
      'It claims that consumer coalitions always outspend concentrated industry groups in congressional lobbying.',
      'It echoes concern that concentrated economic interests lobby for favorable rules over diffuse consumers.'
    ],
    answerIndex: 3,
    rationale: 'Smith\'s warning against trade cartels capturing state regulations foreshadows modern political-science concerns about unequal lobbying clout, where well-resourced, concentrated economic groups shape policy more easily than diffuse consumer publics.',
    choiceRationales: [
      'Smith warned precisely that business groups actively seek favorable public rules, not that they abstain from politics.',
      'Smith\'s warning concerns merchants seeking rules that favor their trade over the public; it says nothing about courts, and ending judicial review would not limit lobbying by concentrated interests.',
      'Concentrated business and industry groups typically outspend diffuse consumer groups because each firm has a much larger financial stake.',
      'Smith\'s warning against trade cartels capturing state regulations foreshadows modern political-science concerns about unequal lobbying clout, where well-resourced, concentrated economic groups shape policy more easily than diffuse consumer publics.'
    ]
  },

  // Topic 5.7: Groups Influencing Policy Outcomes
  {
    id: 'ap-usg-u5-367',
    topicId: '5.7',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do interest groups use amicus curiae briefs differently from direct legislative lobbying to influence policy outcomes?',
    choices: [
      'Amicus briefs present legal arguments and evidence to courts, while direct lobbying supplies research and pressure to lawmakers.',
      'Amicus briefs replace congressional votes on federal appropriations, whereas direct lobbying overturns Supreme Court rulings automatically.',
      'Amicus briefs may be filed only by political parties, whereas direct lobbying is restricted exclusively to state governors.',
      'Amicus briefs are secret campaign donations, whereas direct lobbying is unconstitutional under the First Amendment.'
    ],
    answerIndex: 0,
    rationale: 'Interest groups work across multiple branches: they submit amicus curiae ("friend of the court") briefs to persuade judges on legal and empirical issues, while lobbying lawmakers and agencies directly on statutes and regulations.',
    choiceRationales: [
      'Interest groups work across multiple branches: they submit amicus curiae ("friend of the court") briefs to persuade judges on legal and empirical issues, while lobbying lawmakers and agencies directly on statutes and regulations.',
      'Amicus briefs inform courts during litigation rather than appropriating funds, and lobbying cannot automatically overturn constitutional rulings.',
      'Non-party advocacy groups, trade associations, and civil rights organizations routinely file amicus briefs and engage in direct lobbying.',
      'Amicus briefs are public legal filings, and petitioning government through lobbying is protected under the First Amendment.'
    ]
  },
  {
    id: 'ap-usg-u5-368',
    topicId: '5.7',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'When a major health-care bill reaches the Senate, a shifting coalition of hospital associations, patient advocacy nonprofits, insurance lobbyists, congressional staffers, and academic policy analysts debates reimbursement rules intensely before disbanding once the law passes. Which concept best describes this temporary, multi-actor policy cluster?',
    choices: [
      'A single-party unitary dictatorship, because no competing voices entered the policy debate.',
      'An issue network, where diverse experts, officials, and competing groups converge on a policy debate.',
      'A permanent constitutional convention, because the coalition amended Article II of the Constitution.',
      'A closed bipartisan filibuster, because the coalition blocked the bill from ever being debated.'
    ],
    answerIndex: 1,
    rationale: 'Unlike narrow, stable iron triangles, issue networks are fluid, open webs of competing interest groups, legislators, bureaucrats, journalists, and policy specialists who converge on a complex policy debate and shift as issues evolve.',
    choiceRationales: [
      'The scenario names hospitals, insurers, patient groups, staff and analysts all debating, so many competing voices took part; nothing about a passing coalition around one bill suggests one-party rule.',
      'Unlike narrow, stable iron triangles, issue networks are fluid, open webs of competing interest groups, legislators, bureaucrats, journalists, and policy specialists who converge on a complex policy debate and shift as issues evolve.',
      'The coalition argued over reimbursement rules in a statute and amended nothing; constitutional amendments need the Article V process, and this cluster only shaped ordinary legislation before disbanding.',
      'The bill passed after intense debate, so nothing blocked it; a filibuster is a Senate delaying tactic used by senators, not a coalition of outside groups, experts and staff that forms around one issue.'
    ]
  },

  // Topic 5.8: Electing a President
  {
    id: 'ap-usg-u5-369',
    topicId: '5.8',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why do presidential campaigns concentrate the vast majority of their general-election rallies and television spending in a handful of battleground states rather than distributing resources evenly nationwide?',
    choices: [
      'Federal election statutes prohibit presidential nominees from campaigning in states with populations over ten million.',
      'Only battleground states are permitted to hold presidential primaries and caucuses under the Constitution.',
      'Winner-take-all state electoral rules make narrow margins in swing states far more decisive than safe states.',
      'Safe states do not count their popular votes toward Electoral College totals under the Twelfth Amendment.'
    ],
    answerIndex: 2,
    rationale: 'Because almost all states allocate electors winner-take-all, additional votes in strongly Democratic or Republican states rarely change electoral outcomes, steering campaigns to focus time and advertising heavily on closely divided swing states.',
    choiceRationales: [
      'No federal law limits where nominees campaign; candidates skip large safe states like California because winner-take-all electors make extra votes there count for little, not because of a population rule.',
      'All fifty states hold primaries or caucuses during the nomination season; the swing-state focus arises from general-election Electoral College incentives.',
      'Because almost all states allocate electors winner-take-all, additional votes in strongly Democratic or Republican states rarely change electoral outcomes, steering campaigns to focus time and advertising heavily on closely divided swing states.',
      'Every state counts its popular votes to determine its slate of electors; safe states simply have predictable winner-take-all outcomes.'
    ]
  },
  {
    id: 'ap-usg-u5-370',
    topicId: '5.8',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How does an open presidential primary differ from a closed presidential primary in its strategic effects on party nominations?',
    choices: [
      'Open primaries allow foreign citizens to vote, whereas closed primaries allow only sitting members of Congress to vote.',
      'Open primaries abolish delegate allocation, whereas closed primaries select the president directly without a general election.',
      'Open primaries take place after the November general election, whereas closed primaries happen once every six years.',
      'Open primaries let unaffiliated voters pick a party ballot, whereas closed primaries restrict voting to registered members.'
    ],
    answerIndex: 3,
    rationale: 'Closed primaries limit participation to registered party voters, giving ideological party bases stronger sway over nominations, whereas open primaries allow unaffiliated voters (and sometimes crossover voters) to participate, which can broaden candidate appeal.',
    choiceRationales: [
      'All U.S. primaries are restricted to eligible U.S. citizen voters, and ordinary registered voters—not just members of Congress—participate in closed primaries.',
      'Both open and closed primaries award convention delegates to select party nominees for the general election.',
      'Presidential primaries are held before the party conventions and the November election in a four-year cycle; the real difference is who may vote, unaffiliated voters or party members only.',
      'Closed primaries limit participation to registered party voters, giving ideological party bases stronger sway over nominations, whereas open primaries allow unaffiliated voters (and sometimes crossover voters) to participate, which can broaden candidate appeal.'
    ]
  },

  // Topic 5.9: Congressional Elections
  {
    id: 'ap-usg-u5-371',
    topicId: '5.9',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why do incumbent members of the House of Representatives historically enjoy even higher reelection rates than incumbent U.S. senators?',
    choices: [
      'House seats are often safer districts with fewer strong rivals, while senators face statewide races and funded foes.',
      'House incumbents are constitutionally guaranteed automatic reelection unless impeached and convicted by the Senate.',
      'Senators are legally barred from raising campaign money from PACs or out-of-state individual contributors.',
      'House members serve staggered six-year terms that insulate them from national midterm election waves.'
    ],
    answerIndex: 0,
    rationale: 'Both chambers display incumbency advantages, but House seats are frequently safer partisan districts where incumbents face less visible challengers, whereas statewide Senate contests draw prominent, well-funded opponents and sharper media scrutiny.',
    choiceRationales: [
      'Both chambers display incumbency advantages, but House seats are frequently safer partisan districts where incumbents face less visible challengers, whereas statewide Senate contests draw prominent, well-funded opponents and sharper media scrutiny.',
      'House members must win reelection every two years and face primary and general challengers rather than automatic retention.',
      'Senate candidates may and do raise money from PACs and from donors in other states; their lower reelection rate comes from statewide races drawing stronger, better-funded challengers than many House districts.',
      'House members serve two-year terms and face every midterm election, while senators serve staggered six-year terms.'
    ]
  },
  {
    id: 'ap-usg-u5-372',
    topicId: '5.9',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C3',
    skillId: '3.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'interpret',
    prompt: 'Election returns across the past ten midterm cycles show that the sitting president\'s party lost seats in the House of Representatives in nine of those ten midterms, with losses steepest when presidential approval fell below 45 percent. What electoral pattern does this evidence demonstrate?',
    choices: [
      'The president\'s coattails consistently expand the president\'s congressional majority during midterm elections.',
      'Midterms often act as a referendum on the president, energizing opposition voters and costing the party seats.',
      'Incumbent House members lose their reelection bids more than 90 percent of the time in midterm years.',
      'Presidential approval ratings have zero statistical correlation with congressional election outcomes.'
    ],
    answerIndex: 1,
    rationale: 'Without the president on the ballot, midterm elections commonly function as a referendum on the White House—energizing out-party turnout and costing the president\'s party House seats, especially when presidential approval is weak.',
    choiceRationales: [
      'Presidential coattails occur in presidential years when a popular presidential nominee is at the top of the ticket, not in midterms where the president\'s party typically loses ground.',
      'Without the president on the ballot, midterm elections commonly function as a referendum on the White House—energizing out-party turnout and costing the president\'s party House seats, especially when presidential approval is weak.',
      'Even when the president\'s party loses dozens of seats, the vast majority of individual House incumbents still win reelection.',
      'The prompt explicitly notes losses were steepest when presidential approval fell below 45 percent, demonstrating a strong link.'
    ]
  },

  // Topic 5.10: Modern Campaigns
  {
    id: 'ap-usg-u5-373',
    topicId: '5.10',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How has the rise of professional political consultants, microtargeted digital advertising, and continuous fundraising reshaped modern American election campaigns?',
    choices: [
      'It has eliminated the cost of running for national office so candidates rarely need to fundraise.',
      'It has made local party committees the sole producers of all campaign messages nationwide.',
      'It has lengthened campaigns, deepened data-driven targeting, and sharply raised fundraising demands.',
      'It has replaced televised candidate debates and rallies with binding online opinion polls.'
    ],
    answerIndex: 2,
    rationale: 'Modern campaigns rely heavily on paid strategists, voter-file analytics, and tailored digital outreach across prolonged election cycles, dramatically raising campaign costs and shifting operations toward candidate-centered teams.',
    choiceRationales: [
      'Consultants, voter data and nonstop digital ads have made campaigns far more expensive, not cheaper, so candidates now spend more of their time raising money than they did before.',
      'Messages now come mainly from candidate teams, paid consultants and outside groups such as Super PACs; local party committees play a smaller role than before campaigns became candidate-centered.',
      'Modern campaigns rely heavily on paid strategists, voter-file analytics, and tailored digital outreach across prolonged election cycles, dramatically raising campaign costs and shifting operations toward candidate-centered teams.',
      'Debates and rallies still happen alongside digital ads, and online polls bind no one; only elections choose officeholders, so polls are tools for campaigns, not a substitute for voting.'
    ]
  },
  {
    id: 'ap-usg-u5-374',
    topicId: '5.10',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A Senate campaign merges consumer data, past voting history, and local polling to serve customized online ads about prescription drug costs to suburban retirees while sending messages about student-loan interest rates to college towns. Which modern campaign tactic is being deployed?',
    choices: [
      'Franking privilege, because incumbents are mailing official congressional newsletters at taxpayer expense.',
      'Closed-caucus nomination, because party leaders are selecting convention delegates behind closed doors.',
      'Split-ticket apportionment, because state election officials are redrawing legislative district lines.',
      'Microtargeting, using voter data to tailor distinct issue ads to narrow demographic groups.'
    ],
    answerIndex: 3,
    rationale: 'Microtargeting combines voter files, demographic attributes, and digital platforms to deliver customized policy messages to specific voter subgroups rather than relying solely on broad one-size-fits-all broadcasts.',
    choiceRationales: [
      'The franking privilege covers official constituent mailings by sitting members of Congress, not targeted paid digital campaign advertisements.',
      'A caucus is a party meeting that picks nominees or delegates; the campaign here sends different online ads to different voter groups based on their data, which is not a nomination step at all.',
      'Apportionment divides House seats among states after the census, and redistricting draws district lines; neither involves a campaign tailoring online ads to retirees and college towns.',
      'Microtargeting combines voter files, demographic attributes, and digital platforms to deliver customized policy messages to specific voter subgroups rather than relying solely on broad one-size-fits-all broadcasts.'
    ]
  },

  // Topic 5.11: Campaign Finance
  {
    id: 'ap-usg-u5-375',
    topicId: '5.11',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.A',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'What constitutional reasoning anchored the Supreme Court\'s decision in Citizens United v. FEC (2010), and what major campaign-finance development followed?',
    choices: [
      'It protected independent corporate and union political spending as First Amendment speech, spurring unlimited Super PACs.',
      'The Court ruled that Congress may prohibit all corporate, union, and individual political ads within ninety days of elections.',
      'The Court abolished the Federal Election Commission and eliminated all limits on direct corporate donations to candidate accounts.',
      'The Court held that federal campaign finance is a nonjusticiable political question outside federal judicial review.'
    ],
    answerIndex: 0,
    rationale: 'In Citizens United v. FEC, the Court ruled that restricting independent political expenditures by corporations and unions violated the First Amendment, while preserving disclosure rules and direct contribution caps—paving the way for unlimited independent spending via Super PACs.',
    choiceRationales: [
      'In Citizens United v. FEC, the Court ruled that restricting independent political expenditures by corporations and unions violated the First Amendment, while preserving disclosure rules and direct contribution caps—paving the way for unlimited independent spending via Super PACs.',
      'Citizens United struck down—rather than upheld—the Bipartisan Campaign Reform Act restriction on corporate and union electioneering broadcasts.',
      'Direct corporate treasury contributions to federal candidates remain prohibited and the FEC continues operating; the ruling protected independent expenditures.',
      'The Court actively exercised First Amendment judicial review in Citizens United rather than treating campaign finance as nonjusticiable.'
    ]
  },
  {
    id: 'ap-usg-u5-376',
    topicId: '5.11',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.D',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'An independent political committee raises $12 million from wealthy donors and corporations to run television ads supporting a congressional candidate, while legally avoiding any direct coordination with the candidate\'s campaign staff. How does federal campaign-finance law after Citizens United v. FEC (2010) treat this committee?',
    choices: [
      'It is barred from spending more than $5,000 per election cycle on television advertisements.',
      'It may raise and spend unlimited funds independently as a Super PAC, with donor disclosure.',
      'It must transfer half of its funds to the opposing party\'s nominee under the Fairness Doctrine.',
      'It is prohibited from mentioning any candidate\'s name within sixty days of a general election.'
    ],
    answerIndex: 1,
    rationale: 'Post-Citizens United doctrine permits independent-expenditure-only committees (Super PACs) to raise and spend unlimited sums advocating for or against candidates so long as they disclose donors as required and do not coordinate directly with campaigns.',
    choiceRationales: [
      'The $5,000 limit applies to traditional PAC direct contributions to a candidate per election, not independent Super PAC expenditures.',
      'Post-Citizens United doctrine permits independent-expenditure-only committees (Super PACs) to raise and spend unlimited sums advocating for or against candidates so long as they disclose donors as required and do not coordinate directly with campaigns.',
      'Neither federal campaign-finance law nor the repealed Fairness Doctrine requires transferring campaign funds to an opponent.',
      'That pre-election ban on independent corporate and union ads is the very rule Citizens United struck down; independent committees may now name candidates in ads right up to Election Day.'
    ]
  },

  // Topic 5.12: The Media
  {
    id: 'ap-usg-u5-377',
    topicId: '5.12',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How does "horse-race journalism" during national election campaigns shape voters\' understanding of candidates and public policy?',
    choices: [
      'It devotes nearly all broadcast airtime to detailed side-by-side analysis of legislative tax formulas.',
      'It prevents news outlets from reporting public opinion poll margins until after Election Day.',
      'Focusing on polls and strategy over policy boosts drama while leaving voters less informed on governing plans.',
      'It requires journalists to endorse whichever candidate currently trails in national tracking polls.'
    ],
    answerIndex: 2,
    rationale: 'Horse-race journalism treats elections like sporting contests—focusing heavily on who is ahead, fundraising scores, and gaffes—which captures attention but often crowds out substantive coverage of policy proposals and qualifications.',
    choiceRationales: [
      'Horse-race coverage does the opposite, centering on polls, momentum and who is ahead; detailed policy analysis is what it tends to crowd out, leaving voters less informed on governing plans.',
      'No rule stops outlets from reporting poll margins before the election; horse-race journalism is built around constant poll standings, which is why it is compared to a race.',
      'Horse-race journalism treats elections like sporting contests—focusing heavily on who is ahead, fundraising scores, and gaffes—which captures attention but often crowds out substantive coverage of policy proposals and qualifications.',
      'No rule makes journalists endorse anyone; horse-race coverage tracks who leads and who trails, often feeding the front-runner\'s momentum story rather than helping the candidate who is behind.'
    ]
  },
  {
    id: 'ap-usg-u5-378',
    topicId: '5.12',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'After a major investigative news series exposes safety failures at federally regulated rail bridges, congressional committees quickly schedule oversight hearings and public polling shows infrastructure safety rising to a top voter priority. Which role of the media as a linkage institution is most clearly illustrated?',
    choices: [
      'Judicial appointment confirmation, because investigative reporters are voting on federal judges.',
      'Partisan gerrymandering, because newspapers are redrawing congressional district boundaries.',
      'Executive rulemaking, because journalists are issuing binding federal transportation penalties.',
      'Watchdog reporting and agenda setting, elevating a neglected issue onto the public policy agenda.'
    ],
    answerIndex: 3,
    rationale: 'By uncovering institutional failures (the watchdog role) and focusing sustained public attention on them (agenda setting), news media link citizen awareness directly to legislative oversight and policymaking.',
    choiceRationales: [
      'Reporters do not vote on anything; only the Senate confirms federal judges, and the scenario shows the press exposing a problem that pushed Congress to hold hearings and voters to care.',
      'Newspapers cannot draw district lines; state legislatures or commissions do that, and the scenario shows news coverage raising an issue\'s priority and prompting congressional oversight hearings.',
      'Only authorized government agencies can issue binding safety regulations and penalties; reporters expose problems and spur official action.',
      'By uncovering institutional failures (the watchdog role) and focusing sustained public attention on them (agenda setting), news media link citizen awareness directly to legislative oversight and policymaking.'
    ]
  },

  // Topic 5.13: Changing Media
  {
    id: 'ap-usg-u5-379',
    topicId: '5.13',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How has the shift from a few broad broadcast networks to ideologically oriented cable channels, podcasts, and algorithm-driven social media affected political polarization?',
    choices: [
      'It eases selective exposure to partisan news, reinforcing existing views and distrust of rival outlets.',
      'It has required every citizen to watch the same nightly thirty-minute broadcast regardless of ideology.',
      'It has eliminated partisan commentary from American journalism by enforcing strict federal content neutrality.',
      'It has reduced the speed at which political news and campaign fundraising appeals spread during elections.'
    ],
    answerIndex: 0,
    rationale: 'High-choice digital and cable media expand access and voices, but they also enable ideologically oriented programming and algorithmic echo chambers that encourage selective exposure and deepen partisan polarization.',
    choiceRationales: [
      'High-choice digital and cable media expand access and voices, but they also enable ideologically oriented programming and algorithmic echo chambers that encourage selective exposure and deepen partisan polarization.',
      'The era of shared nightly broadcasts on three networks has been fragmented rather than strengthened by cable and social media.',
      'Modern cable and digital outlets feature more—not less—ideologically oriented commentary, especially after the end of the broadcast Fairness Doctrine.',
      'Digital platforms make news and fundraising appeals spread faster, not slower, with alerts and donation links reaching voters within minutes; that speed and choice also feed selective exposure.'
    ]
  },
  {
    id: 'ap-usg-u5-380',
    topicId: '5.13',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.D',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'evaluate',
    prompt: 'A commentator argues that the decline of traditional print newspapers has purely harmed American democracy by weakening public debate. Which concession and rebuttal offers the most balanced evaluation of changing media?',
    choices: [
      'Traditional newspapers never conducted investigative reporting, so their decline has had no impact on local accountability.',
      'Shrinking local newsrooms hurt oversight and misinformation spreads online, yet digital media broadens civic access.',
      'Social media platforms automatically verify every political claim before publication, eliminating all credibility concerns.',
      'Congress has replaced all private news outlets with a single federally operated social network nationwide.'
    ],
    answerIndex: 1,
    rationale: 'A balanced evaluation acknowledges real losses—such as reduced local investigative reporting and faster spread of partisan misinformation—while noting that digital platforms broaden access, grassroots mobilization, and diverse political perspectives.',
    choiceRationales: [
      'Local and national print newspapers historically anchored investigative journalism and local government coverage, so claiming they never did so is inaccurate.',
      'A balanced evaluation acknowledges real losses—such as reduced local investigative reporting and faster spread of partisan misinformation—while noting that digital platforms broaden access, grassroots mobilization, and diverse political perspectives.',
      'Social media platforms do not pre-verify all political claims, making media literacy and source credibility ongoing democratic challenges.',
      'American news media remain predominantly private and protected by the First Amendment rather than replaced by a state network.'
    ]
  }
];

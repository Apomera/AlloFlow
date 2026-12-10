'use strict';

// 30 original AP U.S. Government & Politics deepening items for Unit 2 (Topics 2.1-2.15)
// 1 depth-slice + 1 transfer-slice per topic.
// Answer index distribution: 0:7, 1:7, 2:8, 3:8 (total 30).

module.exports = [
  // Topic 2.1: Congress: The Senate and the House of Representatives
  {
    id: 'ap-usg-u2-279',
    topicId: '2.1',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do the constitutional term lengths and constituency sizes of the House of Representatives and the Senate shape differences in how each chamber operates?',
    choices: [
      'Equal state representation in the House slows bill passage, whereas proportional representation in the Senate encourages strict party leadership.',
      'Six-year terms make House members less responsive to voters, whereas two-year terms force senators to focus narrowly on single-county interests.',
      'Shorter district terms tie House members closely to local shifts, while six-year statewide Senate terms insulate broader debate.',
      'Both chambers serve identical four-year terms so that every federal lawmaker faces reelection on the same national ballot as the president.'
    ],
    answerIndex: 2,
    rationale: 'House members face voters every two years in smaller districts, fostering close constituency responsiveness and tighter floor rules, while senators serve staggered six-year statewide terms designed to cool short-term passions and support broader debate.',
    choiceRationales: [
      'Representation is proportional to population in the House and equal by state in the Senate, the opposite of what this choice states.',
      'This reverses the two chambers: House members serve two-year district terms, while senators serve six-year statewide terms.',
      'House members face voters every two years in smaller districts, fostering close constituency responsiveness and tighter floor rules, while senators serve staggered six-year statewide terms designed to cool short-term passions and support broader debate.',
      'House terms are two years and Senate terms are staggered six-year cycles; neither chamber uses four-year terms aligned solely with presidential elections.'
    ]
  },
  {
    id: 'ap-usg-u2-280',
    topicId: '2.1',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A bill raising federal excise taxes to fund highway repairs originates in the Senate Finance Committee and passes the Senate before any House action. Which constitutional rule creates an immediate procedural obstacle to this bill?',
    choices: [
      'The Senate is constitutionally barred from debating or amending any domestic infrastructure policy.',
      'The Supreme Court must issue an advisory opinion approving all federal tax increases before floor votes occur.',
      'Tax bills may only be introduced by the president during the annual State of the Union address.',
      'Article I requires bills for raising revenue to originate in the House, though the Senate may propose amendments.'
    ],
    answerIndex: 3,
    rationale: 'Under the Origination Clause of Article I, Section 7, all bills for raising revenue must originate in the House of Representatives, though the Senate may amend them once passed by the House.',
    choiceRationales: [
      'The Senate regularly debates and amends infrastructure and fiscal bills; its specific constitutional limit here is originating revenue-raising bills.',
      'Federal courts do not issue pre-enactment advisory opinions; they decide actual cases and controversies after laws take effect.',
      'Presidents may recommend tax legislation, but only members of Congress can formally introduce bills, and revenue bills must start in the House.',
      'Under the Origination Clause of Article I, Section 7, all bills for raising revenue must originate in the House of Representatives, though the Senate may amend them once passed by the House.'
    ]
  },

  // Topic 2.2: Structures, Powers, and Functions of Congress
  {
    id: 'ap-usg-u2-281',
    topicId: '2.2',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why is the House Rules Committee a major source of majority-party leverage in the House of Representatives, whereas no equivalent committee exists in the Senate?',
    choices: [
      'The House Rules Committee confirms cabinet nominees, whereas the Senate leaves all nomination scheduling to the vice president.',
      'The House Rules Committee can override a presidential veto by itself without a floor vote by full membership.',
      'The large House relies on strict debate and amendment rules, while the smaller Senate uses unanimous consent and open debate.',
      'Because the Senate lacks standing committees, senators debate every bill directly on the floor without prior committee review.'
    ],
    answerIndex: 2,
    rationale: 'In the large 435-member House, the Rules Committee acts as a traffic cop setting debate time and whether amendments are permitted; in the 100-member Senate, individual senators have greater floor power through holds, filibusters, and unanimous-consent negotiations.',
    choiceRationales: [
      'Confirming executive nominees is an exclusive Senate advice-and-consent power, not a function of the House Rules Committee.',
      'Overriding a veto requires a two-thirds vote in both full chambers of Congress, never action by a single committee.',
      'In the large 435-member House, the Rules Committee acts as a traffic cop setting debate time and whether amendments are permitted; in the 100-member Senate, individual senators have greater floor power through holds, filibusters, and unanimous-consent negotiations.',
      'The Senate has an extensive system of standing committees that mark up and screen legislation before floor consideration.'
    ]
  },
  {
    id: 'ap-usg-u2-282',
    topicId: '2.2',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C3',
    skillId: '3.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'analyze',
    prompt: 'Federal fiscal data show that mandatory spending on programs like Social Security and Medicare accounts for roughly two-thirds of annual outlays, while discretionary spending accounts for under one-third and net interest absorbs the remainder. What conclusion does this budget structure support?',
    choices: [
      'Congress can easily balance the federal budget in one fiscal year solely by trimming foreign aid and national parks.',
      'Annual appropriations bills determine every dollar of Social Security and Medicare payouts from scratch each October.',
      'Discretionary defense and nondefense programs automatically expand without congressional votes whenever inflation rises.',
      'Cutting deficits deeply is difficult without changing statutory entitlement eligibility or federal revenue laws.'
    ],
    answerIndex: 3,
    rationale: 'Because mandatory entitlement spending is governed by permanent eligibility formulas rather than annual appropriations, shrinking deficits meaningfully requires politically sensitive statutory reforms to entitlements or taxes, not just cuts to the smaller discretionary slice.',
    choiceRationales: [
      'Foreign aid and parks represent a tiny share of discretionary outlays, so cutting them alone cannot close large structural deficits.',
      'Mandatory entitlements continue automatically under existing eligibility statutes rather than being re-appropriated from scratch each year.',
      'Discretionary spending requires annual congressional appropriations, whereas mandatory programs are the ones driven automatically by statutory formulas.',
      'Because mandatory entitlement spending is governed by permanent eligibility formulas rather than annual appropriations, shrinking deficits meaningfully requires politically sensitive statutory reforms to entitlements or taxes, not just cuts to the smaller discretionary slice.'
    ]
  },

  // Topic 2.3: Congressional Behavior
  {
    id: 'ap-usg-u2-283',
    topicId: '2.3',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do the Supreme Court rulings in Baker v. Carr (1962) and Shaw v. Reno (1993) together define constitutional limits on legislative redistricting?',
    choices: [
      'Baker made malapportionment justiciable under Equal Protection, while Shaw subjected predominant racial gerrymandering to strict scrutiny.',
      'Baker prohibited states from drawing single-member congressional districts, while Shaw required states to draw all districts as perfect geometric squares.',
      'Baker declared all redistricting disputes nonjusticiable political questions, while Shaw banned states from conducting decennial census counts.',
      'Baker transferred congressional redistricting authority to the U.S. Senate, while Shaw allowed states to ignore population differences across districts.'
    ],
    answerIndex: 0,
    rationale: 'Baker v. Carr established that unequal district populations are justiciable under the Fourteenth Amendment Equal Protection Clause, and Shaw v. Reno ruled that bizarrely shaped districts drawn predominantly on the basis of race violate Equal Protection unless they survive strict scrutiny.',
    choiceRationales: [
      'Baker v. Carr established that unequal district populations are justiciable under the Fourteenth Amendment Equal Protection Clause, and Shaw v. Reno ruled that bizarrely shaped districts drawn predominantly on the basis of race violate Equal Protection unless they survive strict scrutiny.',
      'Neither ruling banned single-member districts or required perfect geometric squares; they enforced population equality and restricted predominant racial sorting.',
      'Baker did the opposite—it rejected the political-question bar for malapportionment—and the census is federally mandated every ten years.',
      'Redistricting remains primarily a state responsibility (subject to constitutional limits), and Equal Protection still requires substantially equal district populations.'
    ]
  },
  {
    id: 'ap-usg-u2-284',
    topicId: '2.3',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A House member from a competitive district votes with her constituents\' clear preference on a high-salience local farm bill, but relies on her own policy judgment on an obscure technical aviation treaty that few voters follow. Which model of representation best describes her approach?',
    choices: [
      'Pure delegate model, because she surveys voters and follows majority polling on every roll-call vote without exception.',
      'Politico model, because she shifts between delegate responsiveness on salient issues and trustee judgment on low-visibility ones.',
      'Pure trustee model, because she disregards district opinion on every vote in favor of national party leadership.',
      'Parliamentary whip model, because members of Congress lose their seats automatically if they break with party leadership.'
    ],
    answerIndex: 1,
    rationale: 'Under the politico model, lawmakers combine delegate and trustee roles—acting as delegates when constituents pay close attention and as trustees when issues are complex or low-salience.',
    choiceRationales: [
      'A pure delegate follows constituent preferences on all votes, whereas this lawmaker exercises independent judgment on the low-salience aviation measure.',
      'Under the politico model, lawmakers combine delegate and trustee roles—acting as delegates when constituents pay close attention and as trustees when issues are complex or low-salience.',
      'A pure trustee relies on independent judgment even against strong constituent sentiment, whereas she follows district preference on the salient farm bill.',
      'Members of Congress serve fixed constitutional terms and cannot be expelled from their seats simply for disagreeing with party leaders.'
    ]
  },

  // Topic 2.4: Roles and Powers of the President
  {
    id: 'ap-usg-u2-285',
    topicId: '2.4',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'What is a key difference between a formal treaty negotiated by the president and an executive agreement reached with a foreign government?',
    choices: [
      'Treaties require approval only by the House of Representatives, whereas executive agreements require ratification by three-fourths of state legislatures.',
      'Treaties can address only trade tariffs, whereas executive agreements can formally declare war without congressional involvement.',
      'Treaties need two-thirds Senate ratification and bind future presidents more durably, while executive agreements bypass the Senate.',
      'Treaties are informal press announcements with no legal force, whereas executive agreements automatically amend Article II of the Constitution.'
    ],
    answerIndex: 2,
    rationale: 'Formal treaties require advice and consent of two-thirds of the Senate under Article II, making them harder to pass but more durable; executive agreements do not require Senate ratification, giving presidents speed but allowing future presidents to alter or withdraw from them more readily.',
    choiceRationales: [
      'The Constitution assigns treaty ratification to two-thirds of the Senate—not the House—and state legislatures do not ratify executive agreements.',
      'Neither treaties nor executive agreements declare war; Article I assigns the power to declare war to Congress.',
      'Formal treaties require advice and consent of two-thirds of the Senate under Article II, making them harder to pass but more durable; executive agreements do not require Senate ratification, giving presidents speed but allowing future presidents to alter or withdraw from them more readily.',
      'Ratified treaties carry legal force under the Supremacy Clause, and executive agreements can never amend the Constitution.'
    ]
  },
  {
    id: 'ap-usg-u2-286',
    topicId: '2.4',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'During the final week of a congressional session, Congress sends a regulatory reform bill to the president, who neither signs nor returns it before Congress adjourns five days later. What is the constitutional effect of this presidential action?',
    choices: [
      'The bill automatically becomes law after ten days because adjournment cannot interrupt statutory enactment.',
      'The bill is sent directly to the Supreme Court for a binding tie-breaking vote on enactment.',
      'The president\'s inaction triggers an automatic override vote by the incoming Congress without reintroduction.',
      'The bill dies via a pocket veto and cannot be overridden without reintroducing it in a new session.'
    ],
    answerIndex: 3,
    rationale: 'When Congress adjourns within ten days (excluding Sundays) of sending a bill to the president and the president does not sign it, the measure fails by pocket veto and cannot be overridden without restarting the legislative process.',
    choiceRationales: [
      'A bill becomes law without signature after ten days only if Congress remains in session, not when adjournment prevents its return.',
      'The Supreme Court has no role in enacting legislation or breaking ties over unsigned bills; under Article I, an unsigned bill\'s fate depends on whether Congress is in session when the ten-day window ends.',
      'No automatic override vote exists: an override applies only to a bill the president returns with objections, and a bill that was never returned cannot carry over to be voted on by the next Congress.',
      'When Congress adjourns within ten days (excluding Sundays) of sending a bill to the president and the president does not sign it, the measure fails by pocket veto and cannot be overridden without restarting the legislative process.'
    ]
  },

  // Topic 2.5: Checks on the Presidency
  {
    id: 'ap-usg-u2-287',
    topicId: '2.5',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why does the Senate\'s advice-and-consent power often constrain a president more sharply on federal judicial nominations than on White House staff appointments?',
    choices: [
      'Federal judges require Senate confirmation and hold tenure during good behavior, while White House aides need no Senate vote.',
      'White House staff nominees require a three-fourths vote in both chambers, whereas federal judges require only a House committee vote.',
      'Federal judges serve two-year terms tied to presidential approval, whereas White House staff hold lifetime constitutional tenure.',
      'The Constitution requires senators to select every cabinet secretary and White House aide before the president takes office.'
    ],
    answerIndex: 0,
    rationale: 'Article II requires Senate confirmation for federal judges—whose lifetime tenure amplifies the stakes of confirmation—whereas personal White House Office advisers like the chief of staff serve at the president\'s pleasure without Senate confirmation.',
    choiceRationales: [
      'Article II requires Senate confirmation for federal judges—whose lifetime tenure amplifies the stakes of confirmation—whereas personal White House Office advisers like the chief of staff serve at the president\'s pleasure without Senate confirmation.',
      'The House does not confirm judges, and White House Office aides do not require a three-fourths vote of Congress.',
      'This reverses tenure: Article III federal judges hold office during good behavior (effectively life), while White House staff serve at the president\'s discretion.',
      'The president, not the Senate, chooses nominees; senators only confirm or reject certain nominees after the president names them, and nothing requires selection before the president takes office.'
    ]
  },
  {
    id: 'ap-usg-u2-288',
    topicId: '2.5',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.C',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'evaluate',
    prompt: 'A student argues that impeachment is an ineffective check on the presidency because no president has ever been removed from office by Senate conviction. Which line of reasoning best qualifies that claim?',
    choices: [
      'The Supreme Court can remove a sitting president by majority vote whenever impeachment stalls in the House.',
      'Impeachment inquiries still impose severe political costs and deter abuse alongside oversight, courts, and elections.',
      'Impeachment requires only a majority vote in the House to remove a president immediately from office.',
      'State governors may jointly remove a president if Congress declines to vote on articles of impeachment.'
    ],
    answerIndex: 1,
    rationale: 'Although the high two-thirds Senate conviction bar makes removal rare, the impeachment process still operates as an ultimate constitutional sanction with severe reputational and political consequences, working alongside judicial review, congressional oversight, and electoral accountability.',
    choiceRationales: [
      'No court can remove a president; the Constitution gives removal power only to Congress, through House impeachment followed by conviction by two-thirds of the Senate.',
      'Although the high two-thirds Senate conviction bar makes removal rare, the impeachment process still operates as an ultimate constitutional sanction with severe reputational and political consequences, working alongside judicial review, congressional oversight, and electoral accountability.',
      'A House majority only impeaches (formally charges) an official; removal requires conviction by two-thirds of the Senate.',
      'State governors have no constitutional power to remove federal officials; the only route to removing a president for misconduct is House impeachment followed by Senate conviction.'
    ]
  },

  // Topic 2.6: Expansion of Presidential Power
  {
    id: 'ap-usg-u2-289',
    topicId: '2.6',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C4',
    skillId: '4.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'analyze',
    prompt: 'In Federalist No. 70, why does Alexander Hamilton argue that vesting executive power in a single president rather than a multi-member council enhances both energy and democratic accountability?',
    choices: [
      'A single executive eliminates the need for congressional appropriations during national emergencies.',
      'A single executive prevents federal courts from reviewing executive orders or cabinet regulations.',
      'A single executive acts with speed and unity while making clear whom voters and Congress should hold accountable.',
      'A single executive guarantees that every president will command a supportive majority in both chambers of Congress.'
    ],
    answerIndex: 2,
    rationale: 'Hamilton argued in Federalist No. 70 that a unitary executive delivers decision, activity, secrecy, and dispatch, while preventing officials from hiding responsibility behind a divided council.',
    choiceRationales: [
      'Hamilton\'s case for energy in the executive never freed the president from Congress\'s power of the purse; under Article I, money is spent only through appropriations made by law.',
      'A unitary executive does not shield executive actions from the courts; orders and regulations can be challenged and struck down when they exceed statutory or constitutional limits.',
      'Hamilton argued in Federalist No. 70 that a unitary executive delivers decision, activity, secrecy, and dispatch, while preventing officials from hiding responsibility behind a divided council.',
      'Presidents and members of Congress are elected separately, so divided government is common; having one executive cannot guarantee a friendly majority in either chamber.'
    ]
  },
  {
    id: 'ap-usg-u2-290',
    topicId: '2.6',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.D',
    cognitiveDemand: 'application',
    cognitiveProcess: 'connect',
    prompt: 'Facing a deeply divided Congress that will not pass new labor legislation, a president issues an executive order raising wage standards for private firms holding federal procurement contracts. Which limitation still constrains this use of unilateral presidential power?',
    choices: [
      'Executive orders automatically expire thirty days after they are published in the Federal Register.',
      'Executive orders cannot take effect unless ratified by a majority of state governors across the country.',
      'Executive orders cannot be reviewed by federal judges once signed and issued by the sitting president.',
      'It must rest on existing law and can be overturned by Congress, struck down by courts, or revoked later.'
    ],
    answerIndex: 3,
    rationale: 'While executive orders allow presidents to direct federal administration without waiting for new statutes, they remain bound by existing law and the Constitution, subject to judicial review, congressional override, and unilateral repeal by future presidents.',
    choiceRationales: [
      'Executive orders do not carry an automatic thirty-day expiration clause; they remain in force until revoked, superseded, or invalidated.',
      'State governors have no constitutional role in approving federal executive orders, which take effect on presidential authority; ratification by states applies to constitutional amendments, not presidential directives.',
      'Federal courts routinely review executive orders and can block those that exceed the president\'s statutory or constitutional authority, as in Youngstown Sheet & Tube Co. v. Sawyer (1952).',
      'While executive orders allow presidents to direct federal administration without waiting for new statutes, they remain bound by existing law and the Constitution, subject to judicial review, congressional override, and unilateral repeal by future presidents.'
    ]
  },

  // Topic 2.7: Presidential Communication
  {
    id: 'ap-usg-u2-291',
    topicId: '2.7',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why has modern presidents\' use of the "bully pulpit" through televised addresses and social media often yielded mixed results in persuading opposition lawmakers?',
    choices: [
      'Fragmented media and polarization limit cross-party audiences, curbing presidential leverage over rival lawmakers\' voters.',
      'Federal communications statutes bar presidents from mentioning pending legislation during broadcast or online appearances.',
      'Members of Congress are constitutionally prohibited from responding publicly to a president\'s State of the Union address.',
      'Social media platforms automatically restrict presidential messages to residents of states won by the president in the last election.'
    ],
    answerIndex: 0,
    rationale: 'Although digital tools let presidents bypass traditional gatekeepers and mobilize supporters rapidly, selective media exposure and high polarization mean presidential appeals rarely shift opposition partisans enough to force rival lawmakers to switch votes.',
    choiceRationales: [
      'Although digital tools let presidents bypass traditional gatekeepers and mobilize supporters rapidly, selective media exposure and high polarization mean presidential appeals rarely shift opposition partisans enough to force rival lawmakers to switch votes.',
      'No statute stops presidents from discussing pending bills; going public to pressure Congress is a standard presidential strategy, so the limits on its success come from the audience, not the law.',
      'Opposition parties regularly deliver televised responses to the State of the Union and publicly contest presidential messaging.',
      'Social media reach is shaped by user choices and algorithms rather than geographic bans tied to Electoral College outcomes.'
    ]
  },
  {
    id: 'ap-usg-u2-292',
    topicId: '2.7',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C3',
    skillId: '3.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'interpret',
    prompt: 'Audience-measurement records show that a prime-time presidential address in 1978 reached 65 percent of U.S. households across three broadcast networks, whereas a comparable address in 2024 reached 22 percent on live television alongside millions of clipped excerpts on social media. Which shift in presidential communication does this pattern illustrate?',
    choices: [
      'Presidents have stopped communicating directly with citizens and rely exclusively on written reports to Congress.',
      'Smaller live broadcast audiences push presidents toward targeted, multi-platform messaging across fragmented media.',
      'Broadcast television networks have gained monopoly control over how every voter encounters presidential speeches.',
      'The Constitution now requires presidents to submit social media posts to the Federal Communications Commission before publication.'
    ],
    answerIndex: 1,
    rationale: 'As cable and digital platforms fragmented the national audience, presidents lost the near-universal live broadcast reach of the mid-twentieth century and adapted by targeting narrower groups across streaming, podcasts, and short-form social media.',
    choiceRationales: [
      'Presidents communicate publicly more frequently than ever; the data show a shift in channels rather than a retreat to congressional reports.',
      'As cable and digital platforms fragmented the national audience, presidents lost the near-universal live broadcast reach of the mid-twentieth century and adapted by targeting narrower groups across streaming, podcasts, and short-form social media.',
      'A drop from 65 percent to 22 percent demonstrates erosion—not growth—of broadcast networks\' monopoly over presidential audiences.',
      'Neither the Constitution nor any FCC rule requires prior approval of presidential messages; such a rule would raise prior-restraint concerns, and the data describe audience changes, not new legal limits.'
    ]
  },

  // Topic 2.8: The Judicial Branch
  {
    id: 'ap-usg-u2-293',
    topicId: '2.8',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'connect',
    prompt: 'How did Chief Justice John Marshall\'s opinion in Marbury v. Madison (1803) put into practice the judicial theory Alexander Hamilton had earlier defended in Federalist No. 78?',
    choices: [
      'Both argued that Congress should have final authority to interpret the Constitution whenever statutes conflict with judicial precedents.',
      'Both contended that federal judges should face periodic popular recall elections to keep rulings aligned with majority sentiment.',
      'Both reasoned that because the Constitution is fundamental law, independent courts must invalidate congressional statutes that conflict with it.',
      'Both held that the Supreme Court may exercise original jurisdiction over every dispute involving federal cabinet appointments.'
    ],
    answerIndex: 2,
    rationale: 'Hamilton argued in Federalist No. 78 that courts must uphold the supreme Constitution over contrary statutes; Marshall applied that principle in Marbury v. Madison by striking down a section of the Judiciary Act of 1789 that conflicted with Article III.',
    choiceRationales: [
      'Both Hamilton and Marshall explicitly rejected legislative supremacy over the Constitution, placing constitutional interpretation within the judiciary\'s duty.',
      'Hamilton defended tenure during good behavior in Federalist No. 78 precisely to insulate judges from popular pressure, and Marshall\'s Court never proposed recall elections for federal judges.',
      'Hamilton argued in Federalist No. 78 that courts must uphold the supreme Constitution over contrary statutes; Marshall applied that principle in Marbury v. Madison by striking down a section of the Judiciary Act of 1789 that conflicted with Article III.',
      'Marshall actually ruled the opposite in Marbury: Congress could not expand the Supreme Court\'s original jurisdiction beyond Article III\'s text.'
    ]
  },
  {
    id: 'ap-usg-u2-294',
    topicId: '2.8',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C4',
    skillId: '4.A',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'identify',
    prompt: 'Why did Alexander Hamilton describe the federal judiciary in Federalist No. 78 as the "least dangerous" branch of the proposed national government?',
    choices: [
      'Federal judges were barred from issuing binding rulings on any disputes involving states or federal agencies.',
      'The judiciary could overturn state laws only after receiving written consent from the president and Senate.',
      'Article III limited federal courts to hearing criminal trials rather than constitutional or statutory appeals.',
      'The judiciary holds neither the sword nor the purse and relies on the executive to enforce its judgments.'
    ],
    answerIndex: 3,
    rationale: 'Hamilton observed in Federalist No. 78 that while the executive commands force ("the sword") and Congress controls funding and lawmaking ("the purse"), the judiciary possesses only judgment and depends on the executive branch for enforcement.',
    choiceRationales: [
      'Federal courts regularly issue binding judgments in disputes involving both states and federal agencies under Article III.',
      'Courts exercise independent judicial review without asking the president or Senate for permission to invalidate unconstitutional laws.',
      'Article III explicitly extends federal judicial power to cases arising under the Constitution, federal laws, and treaties—not merely criminal trials.',
      'Hamilton observed in Federalist No. 78 that while the executive commands force ("the sword") and Congress controls funding and lawmaking ("the purse"), the judiciary possesses only judgment and depends on the executive branch for enforcement.'
    ]
  },

  // Topic 2.9: The Role of the Judicial Branch
  {
    id: 'ap-usg-u2-295',
    topicId: '2.9',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How does the doctrine of stare decisis contribute to legitimacy and predictability in the federal court system?',
    choices: [
      'Following established precedent promotes legal consistency while still allowing the Court to overrule flawed past decisions.',
      'By requiring every federal judge to defer automatically to the sitting president\'s interpretation of constitutional clauses.',
      'By prohibiting lower federal courts from hearing any case that raises a constitutional question not explicitly mentioned in 1787.',
      'By permanently locking in every prior Supreme Court decision so that no precedent can ever be reconsidered or overruled.'
    ],
    answerIndex: 0,
    rationale: 'Stare decisis ("let the decision stand") stabilizes legal expectations by guiding courts to follow precedent in comparable disputes, though the Supreme Court may still depart from precedent when earlier decisions prove unworkable or constitutionally unsound.',
    choiceRationales: [
      'Stare decisis ("let the decision stand") stabilizes legal expectations by guiding courts to follow precedent in comparable disputes, though the Supreme Court may still depart from precedent when earlier decisions prove unworkable or constitutionally unsound.',
      'Stare decisis refers to judicial respect for prior court rulings, not automatic deference to the sitting president.',
      'Federal courts routinely apply constitutional principles to modern issues such as digital privacy or broadcast media.',
      'The Supreme Court has overturned major precedents—such as Plessy v. Ferguson in Brown v. Board of Education—showing stare decisis is a strong presumption, not an absolute bar.'
    ]
  },
  {
    id: 'ap-usg-u2-296',
    topicId: '2.9',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'Suppose the Supreme Court overrules a forty-year-old precedent on state regulatory authority, citing changes in legal doctrine and practical unworkability, while dissenting justices warn that abandoning settled precedent erodes public trust. Which landmark transition best illustrates this tension over stare decisis?',
    choices: [
      'The Senate\'s adoption of a three-fifths cloture rule for ordinary legislation in the twentieth century.',
      'Brown v. Board of Education (1954), which overturned Plessy v. Ferguson\'s "separate but equal" doctrine.',
      'The House\'s passage of the War Powers Resolution over a presidential veto during the Nixon presidency.',
      'The ratification of the Twenty-Second Amendment limiting presidents to two elected four-year terms.'
    ],
    answerIndex: 1,
    rationale: 'In Brown v. Board of Education, the Supreme Court explicitly rejected the long-standing Plessy v. Ferguson precedent, demonstrating that stare decisis can yield when a prior constitutional interpretation is fundamentally unjust and incompatible with the Fourteenth Amendment.',
    choiceRationales: [
      'Senate cloture rules govern legislative floor debate rather than judicial adherence to or departure from legal precedent.',
      'In Brown v. Board of Education, the Supreme Court explicitly rejected the long-standing Plessy v. Ferguson precedent, demonstrating that stare decisis can yield when a prior constitutional interpretation is fundamentally unjust and incompatible with the Fourteenth Amendment.',
      'The War Powers Resolution (1973) was a law passed over Nixon\'s veto to limit presidential war-making; it reflects a legislative-executive conflict, not a court abandoning its own earlier precedent.',
      'A constitutional amendment alters the constitutional text through Article V rather than a judicial decision overturning precedent.'
    ]
  },

  // Topic 2.10: The Court in Action
  {
    id: 'ap-usg-u2-297',
    topicId: '2.10',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do judicial activism and judicial restraint differ in their approach to reviewing legislation passed by elected branches?',
    choices: [
      'Judicial activism applies only to state supreme courts, whereas judicial restraint applies exclusively to federal appellate courts.',
      'Judicial activism always favors conservative outcomes across cases, whereas judicial restraint always favors liberal outcomes.',
      'Restraint defers to elected legislatures absent clear constitutional violation, while activism more readily strikes down laws.',
      'Judicial restraint forbids judges from reading constitutional text, whereas judicial activism prohibits citing prior cases.'
    ],
    answerIndex: 2,
    rationale: 'Judicial restraint emphasizes deference to democratic majorities and narrow rulings unless a constitutional conflict is unmistakable, whereas judicial activism involves a more assertive judicial role in invalidating statutes or overturning precedents across ideological lines.',
    choiceRationales: [
      'Both philosophies describe approaches taken by justices on the U.S. Supreme Court as well as lower federal and state courts.',
      'Both liberal and conservative jurists have engaged in judicial activism and judicial restraint depending on the constitutional issue at hand.',
      'Judicial restraint emphasizes deference to democratic majorities and narrow rulings unless a constitutional conflict is unmistakable, whereas judicial activism involves a more assertive judicial role in invalidating statutes or overturning precedents across ideological lines.',
      'Restrained judges rely heavily on constitutional text and precedent, and activist judges also cite text and precedent to justify broader rulings.'
    ]
  },
  {
    id: 'ap-usg-u2-298',
    topicId: '2.10',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.A',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'argue',
    prompt: 'When a Supreme Court decision provokes sharp criticism from state officials who delay compliance, which claim best explains why the Court\'s institutional legitimacy matters so heavily to the impact of its rulings?',
    choices: [
      'The Court must secure unanimous approval from all fifty state attorneys general before a ruling takes effect.',
      'The Court can deploy its own independent national police force to arrest noncompliant state governors.',
      'Supreme Court opinions automatically lapse after two years unless Congress reauthorizes them by statute.',
      'Because the Court lacks its own enforcement arm, public and institutional respect drives compliance by other branches.'
    ],
    answerIndex: 3,
    rationale: 'As Hamilton noted in Federalist No. 78, the judiciary lacks direct enforcement power; therefore, durable compliance with controversial rulings depends heavily on perceived legitimacy and support from executive officials, legislatures, and the public.',
    choiceRationales: [
      'Supreme Court rulings bind state officials under the Supremacy Clause without any state consent; the difficulty lies in practical compliance, not in a legal requirement of approval from the states.',
      'The Court has no independent police or military force; enforcement relies on the executive branch and lower courts.',
      'Constitutional rulings remain in force until the Court itself overrules them or the Constitution is amended; nothing makes a ruling lapse or depend on congressional reauthorization.',
      'As Hamilton noted in Federalist No. 78, the judiciary lacks direct enforcement power; therefore, durable compliance with controversial rulings depends heavily on perceived legitimacy and support from executive officials, legislatures, and the public.'
    ]
  },

  // Topic 2.11: Checks on the Judicial Branch
  {
    id: 'ap-usg-u2-299',
    topicId: '2.11',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'If the Supreme Court strikes down a federal statute as unconstitutional, what constitutional avenues remain available to Congress and the states to alter the long-term legal outcome?',
    choices: [
      'Ratifying a constitutional amendment, enacting revised legislation that addresses the defect, or confirming future justices.',
      'Congress may overturn a constitutional ruling immediately by passing a nonbinding House resolution with a simple majority.',
      'The president may unilaterally fire sitting Supreme Court justices and replace them with senior cabinet officials.',
      'State governors may vote by simple majority to strip the Supreme Court of its constitutional existence under Article III.'
    ],
    answerIndex: 0,
    rationale: 'Although ordinary statutes cannot simply cancel a constitutional interpretation, Congress can draft a modified law meeting constitutional standards, propose an Article V amendment with three-fourths state ratification, or reshape future jurisprudence through Senate confirmation of nominees.',
    choiceRationales: [
      'Although ordinary statutes cannot simply cancel a constitutional interpretation, Congress can draft a modified law meeting constitutional standards, propose an Article V amendment with three-fourths state ratification, or reshape future jurisprudence through Senate confirmation of nominees.',
      'A nonbinding House resolution has no legal force and cannot override a Supreme Court constitutional ruling.',
      'Article III gives federal judges tenure during good behavior, so a president cannot fire a justice over a decision; justices can be removed only through impeachment and Senate conviction.',
      'Article III directly establishes one Supreme Court, and state governors have no authority to abolish it.'
    ]
  },
  {
    id: 'ap-usg-u2-300',
    topicId: '2.11',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'After the Supreme Court interprets an ambiguous federal environmental statute narrowly, Congress passes a new statute with explicit language clarifying that the agency does have authority to regulate the disputed pollutants. Which check on the judiciary is illustrated?',
    choices: [
      'Judicial impeachment, because Congress removed justices who disagreed with the agency\'s interpretation.',
      'Statutory revision, because Congress can amend federal laws to override judicial interpretations of statutory wording.',
      'Appellate jurisdiction stripping, because Congress abolished all federal circuit courts to block lawsuits.',
      'Executive non-enforcement, because the president refused to obey a final Supreme Court mandate.'
    ],
    answerIndex: 1,
    rationale: 'When a court bases its ruling on statutory interpretation rather than the Constitution, Congress can directly respond by passing clarifying legislation that amends the statute\'s text.',
    choiceRationales: [
      'Impeachment targets official misconduct rather than ordinary disagreements over statutory interpretation, and no justices were removed.',
      'When a court bases its ruling on statutory interpretation rather than the Constitution, Congress can directly respond by passing clarifying legislation that amends the statute\'s text.',
      'Congress here rewrote the environmental statute itself; jurisdiction stripping would instead limit which cases federal courts may hear, and Congress did not abolish or restrict any courts.',
      'Nothing in the scenario involves the president defying the Court; the response came from Congress passing new statutory language, a legislative action rather than an executive refusal to comply.'
    ]
  },

  // Topic 2.12: The Bureaucracy
  {
    id: 'ap-usg-u2-301',
    topicId: '2.12',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How did the Pendleton Civil Service Reform Act of 1883 reshape the staffing and operation of the federal bureaucracy?',
    choices: [
      'It required every federal agency head to be elected directly by voters every four years.',
      'It abolished cabinet departments and transferred all regulatory enforcement to private trade associations.',
      'It began replacing the patronage-based spoils system with a merit-based civil service relying on competitive exams and job protections.',
      'It eliminated congressional appropriations for executive agencies so departments could fund themselves through fines.'
    ],
    answerIndex: 2,
    rationale: 'The Pendleton Act launched the modern merit-based civil service, replacing political patronage with competitive examinations and professional qualifications to build technical competence and continuity in federal administration.',
    choiceRationales: [
      'Agency heads are still appointed by the president, often with Senate confirmation; the Pendleton Act changed how many lower-level federal employees were hired, not how leaders are chosen.',
      'Cabinet departments remained central to federal administration; the Pendleton Act reformed hiring practices within the bureaucracy rather than privatizing it.',
      'The Pendleton Act launched the modern merit-based civil service, replacing political patronage with competitive examinations and professional qualifications to build technical competence and continuity in federal administration.',
      'The Pendleton Act did nothing to Congress\'s power of the purse, which Article I keeps; agencies still depend on annual appropriations, not on self-funding through fines.'
    ]
  },
  {
    id: 'ap-usg-u2-302',
    topicId: '2.12',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'classify',
    prompt: 'A Congressional subcommittee on telecommunications, officials at the Federal Communications Commission, and lobbyists for broadband carriers coordinate closely over several years to shape spectrum-licensing policy with minimal outside publicity. Which policymaking relationship is illustrated?',
    choices: [
      'A constitutional convention, because state delegates are drafting formal amendments to Article I.',
      'A divided-government gridlock, because no policy consensus can emerge among the three political actors.',
      'An independent judicial review panel, because federal courts are adjudicating a First Amendment lawsuit.',
      'An iron triangle, because a committee, an agency, and an interest group form a mutually reinforcing alliance.'
    ],
    answerIndex: 3,
    rationale: 'An iron triangle consists of a stable, mutually beneficial alliance among a congressional committee or subcommittee, an executive agency, and an organized interest group working closely on a specialized policy domain.',
    choiceRationales: [
      'A constitutional convention would propose amendments under Article V, while this scenario shows ongoing policy coordination among legislators, regulators, and lobbyists over spectrum licensing.',
      'Gridlock means the actors cannot agree, but this scenario describes years of close, quiet cooperation; divided government also refers to party control of institutions, which the scenario never mentions.',
      'No federal court or constitutional litigation is involved; the interaction occurs among legislators, regulators, and lobbyists.',
      'An iron triangle consists of a stable, mutually beneficial alliance among a congressional committee or subcommittee, an executive agency, and an organized interest group working closely on a specialized policy domain.'
    ]
  },

  // Topic 2.13: Discretionary and Rulemaking Authority
  {
    id: 'ap-usg-u2-303',
    topicId: '2.13',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why does Congress frequently grant federal agencies broad discretionary and rulemaking authority when enacting complex statutes on air quality, pharmaceuticals, or financial markets?',
    choices: [
      'Lawmakers lack the time and specialized expertise to write every technical rule, so agencies translate statutory goals into regulations.',
      'The U.S. Constitution forbids Congress from writing detailed provisions into statutes governing interstate commerce.',
      'Federal executive agencies are completely exempt from judicial review whenever they issue technical regulations.',
      'Once Congress passes a law, executive agencies gain permanent authority to rewrite the statute\'s core goals without limits.'
    ],
    answerIndex: 0,
    rationale: 'Because technical policy domains evolve rapidly and require scientific or economic expertise, Congress delegates rulemaking discretion so career specialists can craft, update, and enforce detailed regulations within statutory guidelines.',
    choiceRationales: [
      'Because technical policy domains evolve rapidly and require scientific or economic expertise, Congress delegates rulemaking discretion so career specialists can craft, update, and enforce detailed regulations within statutory guidelines.',
      'Congress is free to legislate in fine detail whenever it chooses; delegation is a practical institutional choice rather than a constitutional ban.',
      'Agency regulations are regularly challenged in federal court for exceeding statutory authority or failing procedural requirements.',
      'Agencies must stay within the boundaries set by Congress and cannot unilaterally rewrite a statute\'s core legal mandate.'
    ]
  },
  {
    id: 'ap-usg-u2-304',
    topicId: '2.13',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'After Congress passes a statute requiring "safe drinking-water limits for emerging industrial chemicals," the Environmental Protection Agency publishes proposed numerical thresholds, invites public comments, and issues final binding standards. Which bureaucratic power is the EPA exercising?',
    choices: [
      'Treaty ratification, because the agency is binding foreign governments to international environmental law.',
      'Delegated rulemaking authority, because the agency uses statutory discretion to issue binding regulations.',
      'Original judicial jurisdiction, because the agency is resolving a constitutional dispute between two states.',
      'Executive clemency, because the agency is pardoning chemical manufacturers for past statutory violations.'
    ],
    answerIndex: 1,
    rationale: 'When Congress sets broad statutory objectives and an agency conducts notice-and-comment rulemaking to establish binding numerical standards, the agency is exercising delegated discretionary and rulemaking authority.',
    choiceRationales: [
      'Treaty ratification belongs exclusively to the Senate under Article II and concerns international agreements, not domestic EPA water standards.',
      'When Congress sets broad statutory objectives and an agency conducts notice-and-comment rulemaking to establish binding numerical standards, the agency is exercising delegated discretionary and rulemaking authority.',
      'Original jurisdiction over disputes between states belongs to the U.S. Supreme Court, not to an executive agency, and no state-versus-state dispute appears in this rulemaking scenario.',
      'Executive clemency is a presidential pardon power for federal offenses and is unrelated to setting environmental health standards.'
    ]
  },

  // Topic 2.14: Holding the Bureaucracy Accountable
  {
    id: 'ap-usg-u2-305',
    topicId: '2.14',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do congressional oversight tools and presidential management tools differ in holding independent regulatory commissions accountable?',
    choices: [
      'Presidents can fire independent commission members at will without cause, whereas Congress cannot modify agency budgets.',
      'Congress can replace agency leaders by executive order, whereas presidents conduct subpoena-backed committee hearings.',
      'Congress uses hearings, statutes, and funding, while presidents appoint leaders and propose budgets within removal limits.',
      'Neither branch can exercise any constitutional or statutory oversight over independent commissions once Congress creates them.'
    ],
    answerIndex: 2,
    rationale: 'Congress controls funding, statutory authority, confirmation, and oversight hearings, whereas presidents shape direction through appointments and OMB budget review—though staggered terms and for-cause removal protections insulate independent regulatory commissions from abrupt firing.',
    choiceRationales: [
      'Presidents generally face statutory "for-cause" removal restrictions on independent commissions, and Congress directly controls agency appropriations.',
      'This swaps the branches\' tools: only presidents issue executive orders, and Congress cannot remove agency leaders that way, while subpoena-backed hearings are a congressional committee power, not a presidential one.',
      'Congress controls funding, statutory authority, confirmation, and oversight hearings, whereas presidents shape direction through appointments and OMB budget review—though staggered terms and for-cause removal protections insulate independent regulatory commissions from abrupt firing.',
      'Creating an independent commission does not end accountability: Congress still writes its statute, sets its budget and holds hearings, the president nominates its members, and courts review its rules.'
    ]
  },
  {
    id: 'ap-usg-u2-306',
    topicId: '2.14',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'Following news reports of severe delays in processing veterans\' disability claims, a House committee subpoenas agency officials to testify under oath and attaches funding conditions to the next appropriations bill. Which mechanism of democratic accountability is operating?',
    choices: [
      'Judicial activism, because congressional legislators are overturning a federal appellate court decision.',
      'Patronage appointment, because legislators are filling civil service positions with campaign donors.',
      'Bicameral filibuster, because the House is using unlimited floor debate to block agency operations.',
      'Congressional oversight and power of the purse, using hearings and appropriations to compel reform.'
    ],
    answerIndex: 3,
    rationale: 'Subpoenaing agency officials for public testimony and conditioning appropriations on corrective action exemplify congressional oversight and the power of the purse used to hold the federal bureaucracy accountable.',
    choiceRationales: [
      'The action is taken by a House committee rather than a court and addresses administrative delays rather than judicial precedent.',
      'Patronage means handing government jobs to political supporters; here the committee is investigating claim delays and attaching funding conditions, which is oversight and the power of the purse, not hiring.',
      'The House does not have a filibuster, and the committee is actively using hearings and funding levers to improve performance.',
      'Subpoenaing agency officials for public testimony and conditioning appropriations on corrective action exemplify congressional oversight and the power of the purse used to hold the federal bureaucracy accountable.'
    ]
  },

  // Topic 2.15: Policy and the Branches of Government
  {
    id: 'ap-usg-u2-307',
    topicId: '2.15',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C4',
    skillId: '4.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'analyze',
    prompt: 'When a president\'s party controls the White House while the opposing party holds a majority in Congress, how does the separation-of-powers design defended in Federalist No. 51 typically affect national policymaking?',
    choices: [
      'Legislative compromise slows and executive rulemaking rises, triggering stronger congressional oversight and court challenges.',
      'The Constitution suspends congressional lawmaking until the next presidential election restores unified party control.',
      'Federal agencies automatically cease enforcing existing laws until both branches agree on a single party platform.',
      'The Supreme Court drafts and enacts the federal budget whenever Congress and the president disagree on spending.'
    ],
    answerIndex: 0,
    rationale: 'Under divided government, Madison\'s overlapping checks make sweeping legislation harder to pass without bipartisan compromise, encouraging presidents to use executive actions that then face scrutiny through congressional oversight and federal lawsuits.',
    choiceRationales: [
      'Under divided government, Madison\'s overlapping checks make sweeping legislation harder to pass without bipartisan compromise, encouraging presidents to use executive actions that then face scrutiny through congressional oversight and federal lawsuits.',
      'No constitutional rule pauses Congress under divided government; it keeps meeting and passing laws, though sweeping bills become harder to pass without compromise between the chambers and the president.',
      'Agencies keep carrying out existing statutes no matter which party controls each branch; divided government slows new legislation but does not switch off enforcement of laws already on the books.',
      'Only Congress holds the constitutional power to appropriate federal funds; the Supreme Court never drafts or enacts budgets.'
    ]
  },
  {
    id: 'ap-usg-u2-308',
    topicId: '2.15',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.D',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'evaluate',
    prompt: 'A critic claims that the growth of federal agency rulemaking proves Congress has completely surrendered its constitutional role in national policymaking. Which rebuttal best uses interbranch interactions to challenge that claim?',
    choices: [
      'Federal agencies cannot adopt any rule unless two-thirds of the Supreme Court signs off before publication.',
      'Congress retains major leverage through statutory mandates, annual funding, confirmation, oversight, and legislative override.',
      'Cabinet secretaries are prohibited from testifying before Congress once their nominations are confirmed by the Senate.',
      'The president cannot remove any cabinet secretary without first obtaining a joint resolution from both chambers of Congress.'
    ],
    answerIndex: 1,
    rationale: 'Even with substantial bureaucratic discretion, Congress remains central to policymaking because every agency operates under congressional statutes and appropriations and remains subject to oversight hearings, confirmation checks, and statutory override.',
    choiceRationales: [
      'The Supreme Court does not pre-approve agency rules; courts review regulations only when challenged in actual legal disputes.',
      'Even with substantial bureaucratic discretion, Congress remains central to policymaking because every agency operates under congressional statutes and appropriations and remains subject to oversight hearings, confirmation checks, and statutory override.',
      'Confirmation does not end a secretary\'s duty to Congress; confirmed cabinet secretaries regularly testify before committees on budgets and policy, which is one of the oversight tools that keeps Congress central.',
      'Presidents can fire cabinet secretaries on their own, with no vote of Congress; the rebuttal to the critic rests on Congress\'s statutes, funding, confirmation and oversight, not on a removal veto.'
    ]
  }
];

'use strict';

// 26 original AP U.S. Government & Politics deepening items for Unit 3 (Topics 3.1-3.13)
// 1 depth-slice + 1 transfer-slice per topic.
// Answer index distribution: 0:7, 1:6, 2:7, 3:6 (total 26).

module.exports = [
  // Topic 3.1: The Bill of Rights
  {
    id: 'ap-usg-u3-309',
    topicId: '3.1',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How do civil liberties protected in the Bill of Rights differ conceptually from civil rights enforced under the Equal Protection Clause?',
    choices: [
      'Civil liberties limit government intrusion into individual freedoms, while civil rights protect groups from discrimination.',
      'Civil liberties apply exclusively to noncitizens, whereas civil rights apply solely to elected federal and state officials.',
      'Civil liberties are created only by state statutes, whereas civil rights appear exclusively in presidential executive orders.',
      'Civil liberties permit unlimited government surveillance, whereas civil rights restrict judicial review of state laws.'
    ],
    answerIndex: 0,
    rationale: 'Civil liberties establish limits on what government may do to individuals—such as protecting speech, religion, and due process—whereas civil rights obligate government to prevent discrimination and ensure equal treatment across groups.',
    choiceRationales: [
      'Civil liberties establish limits on what government may do to individuals—such as protecting speech, religion, and due process—whereas civil rights obligate government to prevent discrimination and ensure equal treatment across groups.',
      'Both civil liberties and civil rights protect broad populations under constitutional guarantees, not solely noncitizens or elected officials.',
      'Both are anchored in the U.S. Constitution (especially the Bill of Rights and Fourteenth Amendment), alongside supporting statutes.',
      'Civil liberties specifically restrain arbitrary surveillance and searches, and civil rights rely heavily on judicial review of discriminatory laws.'
    ]
  },
  {
    id: 'ap-usg-u3-310',
    topicId: '3.1',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A city council bans all outdoor neighborhood rallies after 6:00 p.m. to reduce noise, and civic organizers challenge the ordinance as overly broad. Which fundamental constitutional tension must courts balance in resolving the challenge?',
    choices: [
      'Balancing federal treaty supremacy against state taxation of interstate commercial railroads.',
      'Balancing congressional impeachment procedures against executive privilege over cabinet records.',
      'Balancing individual freedom of assembly and expression against the government\'s interest in public order.',
      'Balancing the Electoral College\'s state allocation against proportional representation in the House.'
    ],
    answerIndex: 2,
    rationale: 'Civil liberties jurisprudence continually balances individual constitutional freedoms—such as speech and assembly—against government interests in public safety and order, permitting reasonable, content-neutral time, place, and manner limits while rejecting excessive restrictions.',
    choiceRationales: [
      'The dispute concerns local regulation of public assembly rather than federal treaties or interstate railroad taxes.',
      'Impeachment and executive privilege are disputes between Congress and the president; a city ordinance on evening rallies raises a First Amendment question about assembly and speech versus local public order.',
      'Civil liberties jurisprudence continually balances individual constitutional freedoms—such as speech and assembly—against government interests in public safety and order, permitting reasonable, content-neutral time, place, and manner limits while rejecting excessive restrictions.',
      'Electoral College allocation and House apportionment concern how votes become seats; a city\'s evening rally ban instead tests freedom of assembly and expression against the government\'s interest in public order.'
    ]
  },

  // Topic 3.2: First Amendment: Freedom of Religion
  {
    id: 'ap-usg-u3-311',
    topicId: '3.2',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.A',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How do the Supreme Court\'s holdings in Engel v. Vitale (1962) and Wisconsin v. Yoder (1972) illustrate the two distinct religion clauses of the First Amendment?',
    choices: [
      'Engel upheld compulsory school prayer under the Free Exercise Clause, while Yoder barred parents from choosing religious education.',
      'Both rulings held that public schools may mandate nondenominational devotionals as long as states fund private schools equally.',
      'Engel barred state-sponsored school prayer under Establishment, while Yoder protected Amish schooling choices under Free Exercise.',
      'Engel eliminated the Establishment Clause for state governments, while Yoder ruled that neutral laws can never burden religion.'
    ],
    answerIndex: 2,
    rationale: 'Engel v. Vitale held that state-composed prayer in public schools violates the Establishment Clause even when voluntary, whereas Wisconsin v. Yoder held that compelling Amish children to attend high school violated their sincere religious beliefs under the Free Exercise Clause.',
    choiceRationales: [
      'This gets both holdings backward: Engel struck down state-sponsored school prayer, and Yoder protected Amish parents\' religious exemption.',
      'Neither case allowed mandated devotionals: Engel struck down a state-written nondenominational prayer, and Yoder was about Amish families\' free exercise exemption from compulsory schooling, not school funding.',
      'Engel v. Vitale held that state-composed prayer in public schools violates the Establishment Clause even when voluntary, whereas Wisconsin v. Yoder held that compelling Amish children to attend high school violated their sincere religious beliefs under the Free Exercise Clause.',
      'Engel applied the Establishment Clause directly to state public schools, and Yoder recognized that a generally applicable compulsory-attendance law can unconstitutionally burden free exercise.'
    ]
  },
  {
    id: 'ap-usg-u3-312',
    topicId: '3.2',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.D',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A public school district drafts an official morning invocation to be broadcast over classroom intercoms each day, allowing students to remain silent if they object. Applying Engel v. Vitale (1962), how would a federal court most likely rule?',
    choices: [
      'It would uphold the broadcast because allowing students to remain silent removes all government sponsorship of religion.',
      'It would uphold the broadcast because the First Amendment restricts only Congress and never public school districts.',
      'It would dismiss the challenge because public schools have complete discretion over religious exercises under the Tenth Amendment.',
      'It would strike down the broadcast under the Establishment Clause because officials may not compose or sponsor school prayer.'
    ],
    answerIndex: 3,
    rationale: 'In Engel v. Vitale, the Supreme Court ruled that even a brief, nondenominational, opt-out prayer written and sponsored by public school officials violates the Establishment Clause by placing government authority behind a religious exercise.',
    choiceRationales: [
      'Engel v. Vitale specifically rejected the argument that an opt-out option cures unconstitutional state sponsorship of an official school prayer.',
      'The Establishment Clause has been incorporated against state and local governments, including public school districts, through the Fourteenth Amendment.',
      'The Tenth Amendment reserves powers to the states, but those powers stay bound by the incorporated Establishment Clause, so a district has no discretion to compose and broadcast an official prayer.',
      'In Engel v. Vitale, the Supreme Court ruled that even a brief, nondenominational, opt-out prayer written and sponsored by public school officials violates the Establishment Clause by placing government authority behind a religious exercise.'
    ]
  },

  // Topic 3.3: First Amendment: Freedom of Speech
  {
    id: 'ap-usg-u3-313',
    topicId: '3.3',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'How did the speech protection standard applied in Tinker v. Des Moines (1969) differ from the restriction upheld in Schenck v. United States (1919)?',
    choices: [
      'Tinker protected peaceful symbolic student protest absent substantial disruption, whereas Schenck upheld wartime restrictions where speech posed a "clear and present danger."',
      'Tinker banned all symbolic clothing in public schools, whereas Schenck established absolute protection for anti-draft leaflets during wartime.',
      'Both cases ruled that nonviolent political speech is completely unprotected whenever government officials disagree with its viewpoint.',
      'Tinker applied only to off-campus newspapers, whereas Schenck applied exclusively to commercial product advertisements.'
    ],
    answerIndex: 0,
    rationale: 'In Tinker, the Court protected students\' silent black armbands as symbolic political speech unless it caused a material and substantial disruption, whereas in Schenck the Court upheld wartime Espionage Act convictions under the "clear and present danger" test (later narrowed to imminent lawless action).',
    choiceRationales: [
      'In Tinker, the Court protected students\' silent black armbands as symbolic political speech unless it caused a material and substantial disruption, whereas in Schenck the Court upheld wartime Espionage Act convictions under the "clear and present danger" test (later narrowed to imminent lawless action).',
      'This reverses both rulings: Tinker protected the students\' symbolic armbands, while Schenck upheld the wartime conviction.',
      'Tinker explicitly affirmed that government officials cannot suppress student speech merely out of discomfort or viewpoint disagreement.',
      'Tinker involved on-campus symbolic armbands worn by students, and Schenck involved political leaflets opposing the military draft.'
    ]
  },
  {
    id: 'ap-usg-u3-314',
    topicId: '3.3',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.D',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'High school students quietly wear blue ribbons during class to protest a proposed local zoning change; teachers report no classroom interruptions or conflicts, yet the principal suspends the students to avoid political controversy. Based on Tinker v. Des Moines (1969), what is the strongest constitutional conclusion?',
    choices: [
      'The suspensions are valid because students surrender all First Amendment rights upon entering public school grounds.',
      'The suspensions likely violate the First Amendment because silent symbolic protest caused no substantial disruption.',
      'The suspensions are valid under Schenck v. United States because local zoning protests create a wartime national-security crisis.',
      'The suspensions must be upheld because symbolic ribbons receive less protection than commercial advertising.'
    ],
    answerIndex: 1,
    rationale: 'Under Tinker v. Des Moines, students retain First Amendment symbolic speech rights at school, and administrators may not punish peaceful political expression based merely on a desire to avoid discomfort or controversy absent substantial disruption.',
    choiceRationales: [
      'Tinker explicitly held that students do not shed their constitutional rights to freedom of speech or expression at the schoolhouse gate.',
      'Under Tinker v. Des Moines, students retain First Amendment symbolic speech rights at school, and administrators may not punish peaceful political expression based merely on a desire to avoid discomfort or controversy absent substantial disruption.',
      'Quietly protesting a local zoning proposal bears no resemblance to wartime incitement or imminent lawless action.',
      'Political symbolic expression sits near the core of First Amendment protection and generally receives stronger protection than commercial speech.'
    ]
  },

  // Topic 3.4: First Amendment: Freedom of the Press
  {
    id: 'ap-usg-u3-315',
    topicId: '3.4',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.A',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'In New York Times Co. v. United States (1971), why did the Supreme Court refuse to halt publication of the classified Pentagon Papers?',
    choices: [
      'The Court ruled that newspapers are exempt from all post-publication legal liability for every kind of reporting.',
      'The Court found that the documents had already been approved for release by a unanimous Senate vote.',
      'Prior restraint is presumptively unconstitutional, and the government failed to prove grave, irreparable security harm.',
      'The Court concluded that the executive branch lacks any constitutional role in foreign policy or defense classification.'
    ],
    answerIndex: 2,
    rationale: 'New York Times Co. v. United States reinforced a heavy presumption against prior restraint, ruling that the government had not met its extraordinary burden to justify blocking publication in advance.',
    choiceRationales: [
      'The ruling rejected prior restraint before publication; it did not grant absolute immunity from all post-publication legal claims such as defamation.',
      'The Pentagon Papers were leaked classified Defense Department documents, not materials cleared by a Senate vote.',
      'New York Times Co. v. United States reinforced a heavy presumption against prior restraint, ruling that the government had not met its extraordinary burden to justify blocking publication in advance.',
      'The Court acknowledged executive national-security responsibilities while insisting those claims alone cannot override the First Amendment ban on prior restraint.'
    ]
  },
  {
    id: 'ap-usg-u3-316',
    topicId: '3.4',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.D',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A state agency seeks a court injunction blocking an investigative news outlet from publishing leaked internal memos that reveal embarrassing budget waste but contain no military or immediate public-safety secrets. Applying New York Times Co. v. United States (1971), how should a court rule?',
    choices: [
      'Grant the injunction because avoiding political embarrassment is a compelling justification for prior restraint.',
      'Grant the injunction because freedom of the press protects only printed newspapers and not investigative digital outlets.',
      'Grant the injunction whenever an executive official declares internal documents confidential.',
      'Deny the injunction because prior restraint is heavily disfavored and budget embarrassment proves no grave, imminent harm.'
    ],
    answerIndex: 3,
    rationale: 'Under New York Times Co. v. United States, courts apply a heavy presumption against prior restraint; mere government embarrassment over leaked budget memos does not justify censoring publication in advance.',
    choiceRationales: [
      'Exposing government waste or causing official embarrassment is central to press accountability and never justifies prior restraint.',
      'First Amendment press protections extend to modern investigative news outlets as well as traditional print newspapers.',
      'Unchecked executive confidentiality claims were precisely what the Supreme Court rejected in the Pentagon Papers case.',
      'Under New York Times Co. v. United States, courts apply a heavy presumption against prior restraint; mere government embarrassment over leaked budget memos does not justify censoring publication in advance.'
    ]
  },

  // Topic 3.5: Second Amendment: Right to Bear Arms
  {
    id: 'ap-usg-u3-317',
    topicId: '3.5',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.A',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'What constitutional milestone did the Supreme Court establish in McDonald v. Chicago (2010)?',
    choices: [
      'It incorporated the Second Amendment individual right to self-defense against states via the Fourteenth Amendment.',
      'It invalidated all federal and state firearms licensing, background-check, and sensitive-place laws nationwide.',
      'It held that the Second Amendment applies only to organized state militias and never to individual homeowners.',
      'It ruled that municipal handgun bans are immune from federal constitutional review under the Tenth Amendment.'
    ],
    answerIndex: 0,
    rationale: 'Building on District of Columbia v. Heller, McDonald v. Chicago selectively incorporated the individual Second Amendment right to keep and bear arms for self-defense against state and municipal bans through the Fourteenth Amendment.',
    choiceRationales: [
      'Building on District of Columbia v. Heller, McDonald v. Chicago selectively incorporated the individual Second Amendment right to keep and bear arms for self-defense against state and municipal bans through the Fourteenth Amendment.',
      'McDonald explicitly noted that incorporation did not invalidate all longstanding regulatory measures such as bans on possession by felons or in sensitive places.',
      'McDonald affirmed an individual right to self-defense rather than limiting the Second Amendment solely to organized militias.',
      'The Court struck down Chicago\'s handgun ban specifically because municipal ordinances must comply with incorporated Bill of Rights protections.'
    ]
  },
  {
    id: 'ap-usg-u3-318',
    topicId: '3.5',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.D',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'A city passes an ordinance prohibiting all private residents from keeping any functional handgun inside their homes, arguing that the Second Amendment restricts only the federal government. Which precedent directly refutes the city\'s constitutional argument?',
    choices: [
      'United States v. Lopez (1995), which limited congressional authority under the Commerce Clause.',
      'McDonald v. Chicago (2010), which incorporated the right to keep a handgun at home against states and cities.',
      'Baker v. Carr (1962), which made legislative malapportionment justiciable in federal courts.',
      'Citizens United v. FEC (2010), which protected independent corporate political spending in elections.'
    ],
    answerIndex: 1,
    rationale: 'McDonald v. Chicago directly rejected the claim that cities are exempt from the Second Amendment, selectively incorporating the right to keep a handgun in the home for self-defense against state and local governments.',
    choiceRationales: [
      'United States v. Lopez invalidated a federal statute under the Commerce Clause rather than incorporating the Second Amendment against cities.',
      'McDonald v. Chicago directly rejected the claim that cities are exempt from the Second Amendment, selectively incorporating the right to keep a handgun in the home for self-defense against state and local governments.',
      'Baker v. Carr let federal courts hear challenges to unequal legislative districts under Equal Protection; it says nothing about guns or about whether the Second Amendment binds cities and states.',
      'Citizens United protected independent corporate election spending under the First Amendment; it did not address handguns or whether the Second Amendment applies to state and local governments.'
    ]
  },

  // Topic 3.6: Amendments: Balancing Individual Freedom with Public Order and Safety
  {
    id: 'ap-usg-u3-319',
    topicId: '3.6',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why have debates over bulk government collection of digital metadata created new constitutional tensions under the Fourth Amendment?',
    choices: [
      'The Fourth Amendment protects only handwritten paper letters and explicitly excludes all electronic communications.',
      'The Fourth Amendment prohibits law enforcement from ever obtaining judicial search warrants in national-security cases.',
      'Courts must weigh public-safety surveillance against reasonable privacy expectations when digital records reveal personal habits.',
      'The Eighth Amendment requires police to obtain unanimous jury consent before collecting any digital evidence.'
    ],
    answerIndex: 2,
    rationale: 'Modern digital metadata and cell-site tracking test Fourth Amendment boundaries between legitimate public-safety investigations and individuals\' reasonable expectations of privacy against warrantless searches.',
    choiceRationales: [
      'Federal courts have extended Fourth Amendment privacy analysis to modern electronic and cell-phone data rather than limiting it to paper mail.',
      'The Fourth Amendment\'s Warrant Clause is how searches are authorized, not forbidden; officers obtain warrants, including foreign-intelligence warrants, and the tension is over bulk collection without one.',
      'Modern digital metadata and cell-site tracking test Fourth Amendment boundaries between legitimate public-safety investigations and individuals\' reasonable expectations of privacy against warrantless searches.',
      'The Eighth Amendment governs excessive bail and cruel and unusual punishment, not pre-trial digital search warrants.'
    ]
  },
  {
    id: 'ap-usg-u3-320',
    topicId: '3.6',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.B',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'argue',
    prompt: 'A constitutional scholar argues that the Eighth Amendment\'s prohibition on cruel and unusual punishment has evolved over time through Supreme Court interpretation rather than remaining frozen in eighteenth-century practice. Which evidence best supports this argument?',
    choices: [
      'The Court ruled that Congress may set any criminal penalty it wishes without federal judicial review.',
      'The Court transferred all criminal sentencing authority from state trial judges to the federal executive branch.',
      'The Court eliminated the constitutional requirement of jury trials in serious felony prosecutions nationwide.',
      'The Court barred capital punishment for juveniles and intellectually disabled defendants under evolving standards.'
    ],
    answerIndex: 3,
    rationale: 'Supreme Court rulings restricting capital punishment for juveniles and individuals with intellectual disabilities show how Eighth Amendment analysis incorporates evolving standards of decency while balancing public safety and punishment.',
    choiceRationales: [
      'The Court actively reviews criminal punishments under the Eighth Amendment rather than granting Congress unchecked sentencing discretion.',
      'No ruling moved sentencing to the executive branch; judges still impose sentences, and the evolving-standards argument rests on the Court narrowing which punishments are allowed, such as death for juveniles.',
      'The jury-trial right still applies to serious crimes and binds the states; besides, it is a Sixth Amendment question, not evidence about how Eighth Amendment limits on punishment have changed.',
      'Supreme Court rulings restricting capital punishment for juveniles and individuals with intellectual disabilities show how Eighth Amendment analysis incorporates evolving standards of decency while balancing public safety and punishment.'
    ]
  },

  // Topic 3.7: Selective Incorporation
  {
    id: 'ap-usg-u3-321',
    topicId: '3.7',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'How does the process of selective incorporation alter the relationship between the Bill of Rights and state governments?',
    choices: [
      'The Court applies most core Bill of Rights guarantees to states case by case via Fourteenth Amendment due process.',
      'State legislatures vote individually on which amendments from the Bill of Rights they wish to honor each decade.',
      'Congress passes an annual statute suspending the Tenth Amendment across all fifty states without court involvement.',
      'The Supreme Court incorporated all ten amendments simultaneously in 1791 immediately following ratification.'
    ],
    answerIndex: 0,
    rationale: 'Originally, the Bill of Rights constrained only the federal government; through selective incorporation under the Fourteenth Amendment Due Process Clause, the Supreme Court has applied nearly all core Bill of Rights guarantees to states case by case.',
    choiceRationales: [
      'Originally, the Bill of Rights constrained only the federal government; through selective incorporation under the Fourteenth Amendment Due Process Clause, the Supreme Court has applied nearly all core Bill of Rights guarantees to states case by case.',
      'States cannot opt in or out of incorporated constitutional rights; incorporation makes those protections mandatory nationwide.',
      'Selective incorporation is a judicial doctrine grounded in the Fourteenth Amendment, not an annual congressional suspension of the Tenth Amendment.',
      'In Barron v. Baltimore (1833), the Court initially held the Bill of Rights bound only the federal government; selective incorporation developed gradually after the Fourteenth Amendment (1868).'
    ]
  },
  {
    id: 'ap-usg-u3-322',
    topicId: '3.7',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C2',
    skillId: '2.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'compare',
    prompt: 'What constitutional mechanism connects Gideon v. Wainwright (1963) and McDonald v. Chicago (2010), even though the two cases involved completely different amendments?',
    choices: [
      'Both cases expanded Congress\'s authority to tax state municipal bonds under Article I.',
      'Both selectively incorporated a core Bill of Rights protection against states via the Fourteenth Amendment.',
      'Both cases relied on the Third Amendment to strike down state emergency regulations.',
      'Both cases limited federal judicial review by returning constitutional disputes to state governors.'
    ],
    answerIndex: 1,
    rationale: 'Gideon incorporated the Sixth Amendment right to counsel in state felony trials, and McDonald incorporated the Second Amendment right to keep and bear arms against states and cities—both using selective incorporation via the Fourteenth Amendment.',
    choiceRationales: [
      'Neither case involved taxes or Article I; Gideon applied the Sixth Amendment right to counsel, and McDonald the Second Amendment right to bear arms, to the states through the Fourteenth Amendment.',
      'Gideon incorporated the Sixth Amendment right to counsel in state felony trials, and McDonald incorporated the Second Amendment right to keep and bear arms against states and cities—both using selective incorporation via the Fourteenth Amendment.',
      'The Third Amendment (quartering of soldiers) was not at issue in either Gideon (Sixth Amendment) or McDonald (Second Amendment).',
      'Both cases strengthened federal judicial enforcement of individual rights over state laws rather than deferring to governors.'
    ]
  },

  // Topic 3.8: Amendments: Due Process and the Rights of the Accused
  {
    id: 'ap-usg-u3-323',
    topicId: '3.8',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.A',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why did the Supreme Court rule in Gideon v. Wainwright (1963) that states must provide court-appointed defense counsel to indigent felony defendants?',
    choices: [
      'The Court found that state prosecutors are constitutionally barred from presenting witnesses unless defendants hire private attorneys.',
      'The Court concluded that the Eighth Amendment abolishes prison sentences for defendants who cannot afford bail.',
      'The Court held that the Sixth Amendment right to counsel is fundamental to a fair trial and therefore binding on states through the Fourteenth Amendment.',
      'The Court ruled that federal public defenders must replace all state courts in criminal felony cases.'
    ],
    answerIndex: 2,
    rationale: 'In Gideon v. Wainwright, the Court reasoned that lawyers in criminal courts are necessities rather than luxuries, incorporating the Sixth Amendment right to counsel through the Fourteenth Amendment to guarantee fair state felony trials.',
    choiceRationales: [
      'Prosecutors still present evidence; Gideon requires the state to furnish defense counsel so indigent defendants can mount an effective defense.',
      'Gideon concerned the Sixth Amendment right to legal counsel at trial, not Eighth Amendment bail or abolition of imprisonment.',
      'In Gideon v. Wainwright, the Court reasoned that lawyers in criminal courts are necessities rather than luxuries, incorporating the Sixth Amendment right to counsel through the Fourteenth Amendment to guarantee fair state felony trials.',
      'State courts still try state felony offenses; they simply must appoint counsel for defendants who cannot afford an attorney.'
    ]
  },
  {
    id: 'ap-usg-u3-324',
    topicId: '3.8',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'Police arrest a suspect in a burglary, place him in an interrogation room, and question him without informing him of his right to remain silent or to have an attorney present; the suspect confesses. Under established Fifth Amendment doctrine, what is the most likely consequence at trial?',
    choices: [
      'The confession must be admitted automatically because Miranda warnings apply only to federal agencies like the FBI.',
      'The court must dismiss all criminal charges permanently even if independent physical evidence proves guilt.',
      'The judge must admit the confession as long as the suspect signed a residential property lease in the state.',
      'The unwarned custodial confession is generally excluded from the prosecution\'s main case absent narrow exceptions.'
    ],
    answerIndex: 3,
    rationale: 'Under Miranda v. Arizona, custodial interrogation requires advising suspects of their Fifth Amendment protection against self-incrimination and Sixth Amendment right to counsel; unwarned statements are generally inadmissible in the prosecution\'s case-in-chief absent narrow exceptions like public safety.',
    choiceRationales: [
      'Miranda v. Arizona itself reviewed state police interrogations, and the Fifth Amendment is incorporated, so local police must give the warnings too; an unwarned custodial confession is generally excluded.',
      'Suppressing an unwarned confession excludes that statement from the prosecution\'s case-in-chief, but prosecutors may still proceed using valid independent evidence.',
      'Signing a property lease has no bearing on Fifth Amendment protections against compelled self-incrimination during custodial interrogation.',
      'Under Miranda v. Arizona, custodial interrogation requires advising suspects of their Fifth Amendment protection against self-incrimination and Sixth Amendment right to counsel; unwarned statements are generally inadmissible in the prosecution\'s case-in-chief absent narrow exceptions like public safety.'
    ]
  },

  // Topic 3.9: Amendments: Due Process and the Right to Privacy
  {
    id: 'ap-usg-u3-325',
    topicId: '3.9',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'On what constitutional foundation have Supreme Court majorities recognized unenumerated privacy and personal-autonomy rights even though the word "privacy" does not appear verbatim in the Constitution?',
    choices: [
      'Implied Bill of Rights privacy zones and Fourteenth Amendment substantive due process liberty, alongside the Ninth Amendment.',
      'By invoking the Commerce Clause to grant Congress sole control over family, reproductive, and medical decisions.',
      'By interpreting the Quartering Clause of the Third Amendment as the only constitutional source of individual autonomy.',
      'By treating presidential executive orders as permanent constitutional amendments protecting personal privacy.'
    ],
    answerIndex: 0,
    rationale: 'In cases such as Griswold v. Connecticut and later substantive due process rulings, justices rooted personal privacy in the liberty guarantee of the Fourteenth Amendment Due Process Clause and penumbras of the First, Third, Fourth, Fifth, and Ninth Amendments—while later rulings have also contested how far substantive due process extends.',
    choiceRationales: [
      'In cases such as Griswold v. Connecticut and later substantive due process rulings, justices rooted personal privacy in the liberty guarantee of the Fourteenth Amendment Due Process Clause and penumbras of the First, Third, Fourth, Fifth, and Ninth Amendments—while later rulings have also contested how far substantive due process extends.',
      'The Commerce Clause lets Congress regulate interstate economic activity; the privacy cases, starting with Griswold, rest on due process liberty and Bill of Rights penumbras, and they limit government rather than empower Congress.',
      'The Third Amendment was cited as one of several privacy-related provisions in Griswold, never as the sole source of personal autonomy.',
      'An executive order directs the executive branch and can be revoked by the next president; it cannot amend the Constitution, which takes the Article V process, so it cannot be the source of a constitutional right.'
    ]
  },
  {
    id: 'ap-usg-u3-326',
    topicId: '3.9',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.D',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'evaluate',
    prompt: 'When the Supreme Court narrows a previously recognized substantive due process privacy right and returns the policy question to elected legislatures, what constitutional debate is directly illustrated?',
    choices: [
      'Whether the Senate or the House holds the constitutional power to originate federal revenue bills.',
      'Protecting unenumerated liberties via judicial review versus deferring policy questions to elected legislatures.',
      'Whether ratified federal treaties take precedence over municipal traffic and zoning regulations.',
      'Whether the president may exercise a line-item veto on individual congressional appropriations.'
    ],
    answerIndex: 1,
    rationale: 'Debates over substantive due process pit judicial protection of unenumerated personal autonomy against arguments that rights not explicitly rooted in text or history should be decided through democratic legislation in the states or Congress.',
    choiceRationales: [
      'The Origination Clause involves interchamber legislative procedure in Congress rather than substantive due process privacy rights.',
      'Debates over substantive due process pit judicial protection of unenumerated personal autonomy against arguments that rights not explicitly rooted in text or history should be decided through democratic legislation in the states or Congress.',
      'Treaty supremacy over local rules is a Supremacy Clause question about federal versus local law; it has nothing to do with whether courts or legislatures should decide unenumerated privacy rights.',
      'The line-item veto is a budget-power dispute between Congress and the president, struck down in Clinton v. City of New York; it does not concern returning privacy questions to elected legislatures.'
    ]
  },

  // Topic 3.10: Social Movements and Equal Protection
  {
    id: 'ap-usg-u3-327',
    topicId: '3.10',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C4',
    skillId: '4.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'analyze',
    prompt: 'In Letter from a Birmingham Jail, how does Dr. Martin Luther King Jr. justify nonviolent direct action and civil disobedience against segregation ordinances?',
    choices: [
      'He argues that citizens should obey every local statute indefinitely until courts act on their own without protest.',
      'He contends that violent resistance is necessary whenever state governors criticize federal constitutional amendments.',
      'He distinguishes just from unjust laws, arguing open nonviolent disobedience with accepted penalties awakens conscience.',
      'He claims that the Fourteenth Amendment applies solely to federal agencies and cannot challenge state segregation.'
    ],
    answerIndex: 2,
    rationale: 'Dr. King reasoned in Letter from a Birmingham Jail that unjust laws degrading human personality lack moral authority, and that breaking them openly, lovingly, and with willingness to accept legal penalties exposes injustice and forces constructive negotiation.',
    choiceRationales: [
      'King explicitly rejected the call to "wait," observing that justice too long delayed is justice denied and that marginalized citizens must create constructive tension.',
      'King\'s letter defends disciplined nonviolence and the open acceptance of legal penalties; he never calls for violence, and his target was unjust segregation laws, not governors\' criticism of amendments.',
      'Dr. King reasoned in Letter from a Birmingham Jail that unjust laws degrading human personality lack moral authority, and that breaking them openly, lovingly, and with willingness to accept legal penalties exposes injustice and forces constructive negotiation.',
      'The Fourteenth Amendment directly restricts states from denying equal protection, which formed the constitutional anchor of the civil rights struggle.'
    ]
  },
  {
    id: 'ap-usg-u3-328',
    topicId: '3.10',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C4',
    skillId: '4.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'connect',
    prompt: 'How do the Emancipation Proclamation (1863) and the Gettysburg Address (1863) connect to later social movements invoking the Fourteenth Amendment\'s Equal Protection Clause?',
    choices: [
      'Both documents urged states to retain separate legal hierarchies as a permanent feature of American federalism.',
      'Both documents proposed abolishing the Bill of Rights in favor of unlimited wartime presidential authority.',
      'Both documents argued that constitutional equality applied exclusively to property-owning voters in northern states.',
      'Both advanced abolition and national equality, laying moral groundwork for Reconstruction amendments and civil rights.'
    ],
    answerIndex: 3,
    rationale: 'The Emancipation Proclamation made abolition a central Union war aim and the Gettysburg Address rededicated the nation to the proposition that all are created equal, helping propel the Thirteenth and Fourteenth Amendments that later movements invoked to demand equal protection.',
    choiceRationales: [
      'Both documents pushed against racial hierarchy: the Proclamation declared enslaved people in rebelling states free, and the Gettysburg Address recalled that all men are created equal, so neither defended separate legal castes.',
      'Neither document proposed abolishing the Bill of Rights; Lincoln framed the Union cause around preserving constitutional self-government and expanding freedom.',
      'The Gettysburg Address appealed to universal founding equality rather than restricting rights to northern property owners.',
      'The Emancipation Proclamation made abolition a central Union war aim and the Gettysburg Address rededicated the nation to the proposition that all are created equal, helping propel the Thirteenth and Fourteenth Amendments that later movements invoked to demand equal protection.'
    ]
  },

  // Topic 3.11: Government Responses to Social Movements
  {
    id: 'ap-usg-u3-329',
    topicId: '3.11',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why were congressional statutes like the Civil Rights Act of 1964 and the Voting Rights Act of 1965 crucial even after the Supreme Court decided Brown v. Board of Education (1954)?',
    choices: [
      'Because courts lack enforcement machinery, federal statutes, funding rules, and oversight were needed to enforce equality.',
      'Because Brown v. Board of Education applied only to private colleges and left public school segregation completely intact.',
      'Because the Supreme Court had ruled in Brown that Congress lacked any power to pass national civil rights legislation.',
      'Because the Voting Rights Act of 1965 immediately repealed the Fourteenth Amendment across southern states.'
    ],
    answerIndex: 0,
    rationale: 'Because courts depend on other branches for implementation and many states resisted Brown for a decade, landmark congressional statutes—backed by executive enforcement and federal funding conditions—were essential to desegregate schools, public accommodations, and voting.',
    choiceRationales: [
      'Because courts depend on other branches for implementation and many states resisted Brown for a decade, landmark congressional statutes—backed by executive enforcement and federal funding conditions—were essential to desegregate schools, public accommodations, and voting.',
      'Brown struck down state-required racial segregation in public elementary and secondary schools; the statutes were needed because many states resisted that ruling, not because it left public schools untouched.',
      'Congress possessed enforcement authority under both the Commerce Clause and the enforcement sections of the Fourteenth and Fifteenth Amendments.',
      'A statute cannot repeal a constitutional amendment; only Article V can do that, and the Voting Rights Act instead enforced the Fifteenth Amendment by banning literacy tests and adding federal oversight of elections.'
    ]
  },
  {
    id: 'ap-usg-u3-330',
    topicId: '3.11',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C3',
    skillId: '3.C',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'interpret',
    prompt: 'Historical registration records show that in one southern state, Black voter registration rose from 6.7 percent in 1964 to 59.8 percent by 1968 following passage of the Voting Rights Act of 1965. What institutional conclusion does this sharp shift best support?',
    choices: [
      'Voluntary state repeal of poll taxes had already achieved full racial voting equality before 1965.',
      'Federal bans on literacy tests and active oversight sharply expanded practical Fifteenth Amendment voting access.',
      'The Electoral College was abolished in 1965, causing immediate turnout surges across every state.',
      'Constitutional amendments alone always achieve immediate compliance without supporting congressional enforcement.'
    ],
    answerIndex: 1,
    rationale: 'Nearly a century after the Fifteenth Amendment was ratified, state barriers kept Black registration minimal until the Voting Rights Act of 1965 outlawed literacy tests and deployed federal oversight, producing rapid gains in registration.',
    choiceRationales: [
      'A 6.7 percent registration rate in 1964 demonstrates that entrenched barriers persisted until federal intervention in 1965.',
      'Nearly a century after the Fifteenth Amendment was ratified, state barriers kept Black registration minimal until the Voting Rights Act of 1965 outlawed literacy tests and deployed federal oversight, producing rapid gains in registration.',
      'The Electoral College still exists and has never been abolished; the jump from 6.7 to 59.8 percent followed the Voting Rights Act\'s ban on literacy tests and federal oversight of registration.',
      'The data actually show the opposite: the Fifteenth Amendment (1870) required vigorous congressional enforcement in 1965 to become widely effective.'
    ]
  },

  // Topic 3.12: Balancing Minority and Majority Rights
  {
    id: 'ap-usg-u3-331',
    topicId: '3.12',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C2',
    skillId: '2.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'connect',
    prompt: 'How did the Supreme Court\'s decision in Brown v. Board of Education (1954) advance the constitutional principle of protecting minority rights against discriminatory state majorities?',
    choices: [
      'It held that state legislatures may maintain racially separate public facilities whenever voters approve them in a referendum.',
      'It ruled that minority parents could sue only under local city charters rather than the U.S. Constitution.',
      'It held that state-mandated school segregation is inherently unequal, striking down Jim Crow laws under Equal Protection.',
      'It transferred all public school funding from local property taxes directly to the Department of Defense.'
    ],
    answerIndex: 2,
    rationale: 'In Brown v. Board of Education, a unanimous Court overruled Plessy\'s "separate but equal" rule in public education, affirming that the Equal Protection Clause bars state majorities from imposing racially segregated public schools.',
    choiceRationales: [
      'Brown held that state-mandated segregated schools violate Equal Protection whatever their popular support; a majority vote in a referendum cannot make an unconstitutional racial classification lawful.',
      'The plaintiffs prevailed specifically under the Fourteenth Amendment of the U.S. Constitution, not merely local charters.',
      'In Brown v. Board of Education, a unanimous Court overruled Plessy\'s "separate but equal" rule in public education, affirming that the Equal Protection Clause bars state majorities from imposing racially segregated public schools.',
      'Brown changed no school funding arrangements and gave no role to the Department of Defense; it declared state-required school segregation unconstitutional under the Equal Protection Clause of the Fourteenth Amendment.'
    ]
  },
  {
    id: 'ap-usg-u3-332',
    topicId: '3.12',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C1',
    skillId: '1.E',
    cognitiveDemand: 'application',
    cognitiveProcess: 'apply',
    prompt: 'When a state majority passes a ballot measure restricting access to public benefits for a historically disfavored minority group, what constitutional safeguard prevents majority preference alone from validating the measure?',
    choices: [
      'The Commerce Clause automatically blocks any state ballot initiative from appearing on an election ballot.',
      'The Senate filibuster empowers federal senators to veto state constitutional referenda directly.',
      'The Twenty-Fifth Amendment authorizes the vice president to nullify discriminatory state ballot measures.',
      'Equal Protection judicial review applies heightened scrutiny to suspect classifications to guard minority rights.'
    ],
    answerIndex: 3,
    rationale: 'In a constitutional republic, majority votes cannot override constitutional equality guarantees; federal courts apply heightened scrutiny under the Equal Protection Clause to guard minority groups against discriminatory state enactments.',
    choiceRationales: [
      'The Commerce Clause regulates interstate trade and does not block state ballot initiatives from the ballot.',
      'The filibuster is a Senate floor rule for delaying federal bills; it gives senators no power over state referenda, which are checked instead by courts applying the Equal Protection Clause.',
      'The Twenty-Fifth Amendment covers presidential succession and disability; the vice president has no power to void state laws, and discriminatory ballot measures are challenged in court under Equal Protection.',
      'In a constitutional republic, majority votes cannot override constitutional equality guarantees; federal courts apply heightened scrutiny under the Equal Protection Clause to guard minority groups against discriminatory state enactments.'
    ]
  },

  // Topic 3.13: Affirmative Action
  {
    id: 'ap-usg-u3-333',
    topicId: '3.13',
    practiceSlice: 'depth-slice',
    practiceAngle: 'depth',
    practiceId: 'C1',
    skillId: '1.B',
    cognitiveDemand: 'analysis',
    cognitiveProcess: 'explain',
    prompt: 'Why have Supreme Court rulings on race-conscious admissions programs consistently applied strict scrutiny under the Equal Protection Clause?',
    choices: [
      'Racial classifications are suspect, requiring a compelling interest and narrow tailoring and barring rigid quotas.',
      'Because the Equal Protection Clause requires all public universities to admit applicants solely by random lottery.',
      'Because strict scrutiny is the most lenient standard of judicial review and automatically upholds every university policy.',
      'Because federal courts may review admissions policies only at private universities that refuse federal research grants.'
    ],
    answerIndex: 0,
    rationale: 'Because the Fourteenth Amendment treats racial classifications as inherently suspect, courts apply strict scrutiny—demanding a compelling interest and narrow tailoring—which led the Court first to outlaw rigid quotas and more recently to reject race-conscious college admissions programs.',
    choiceRationales: [
      'Because the Fourteenth Amendment treats racial classifications as inherently suspect, courts apply strict scrutiny—demanding a compelling interest and narrow tailoring—which led the Court first to outlaw rigid quotas and more recently to reject race-conscious college admissions programs.',
      'The Equal Protection Clause sets no admissions method; strict scrutiny asks whether a racial classification serves a compelling interest by narrow means, and universities may still use holistic, race-neutral criteria.',
      'Strict scrutiny is the most demanding tier of review, which is why race-based policies usually fail it; the most lenient tier is rational basis review, which covers ordinary economic classifications.',
      'The Fourteenth Amendment applies directly to public universities, and Title VI extends nondiscrimination rules to private institutions receiving federal funds.'
    ]
  },
  {
    id: 'ap-usg-u3-334',
    topicId: '3.13',
    practiceSlice: 'transfer-slice',
    practiceAngle: 'transfer',
    practiceId: 'C5',
    skillId: '5.A',
    cognitiveDemand: 'argumentation',
    cognitiveProcess: 'argue',
    prompt: 'A public university replaces race-conscious admissions criteria with an automatic admission guarantee for the top ten percent of graduating students from every high school in the state, alongside essays on overcoming individual adversity. Which claim best characterizes this policy shift?',
    choices: [
      'It violates the First Amendment by banning students from discussing personal experiences in application essays.',
      'It uses race-neutral admissions tools to broaden access while complying with Equal Protection limits on race.',
      'It establishes a strict racial quota that guarantees exact demographic proportionality across every academic major.',
      'It removes public universities from oversight by state legislatures and federal constitutional courts.'
    ],
    answerIndex: 1,
    rationale: 'Top-percentage plans and individualized adversity essays are race-neutral tools universities adopt to promote broad opportunity and diverse perspectives without using prohibited racial preferences or quotas under Equal Protection doctrine.',
    choiceRationales: [
      'Adversity essays invite applicants to describe personal experience rather than ban it, so no speech is restricted; the change is a race-neutral admissions tool, not a First Amendment problem.',
      'Top-percentage plans and individualized adversity essays are race-neutral tools universities adopt to promote broad opportunity and diverse perspectives without using prohibited racial preferences or quotas under Equal Protection doctrine.',
      'Admission rests on class rank at each high school, a race-neutral criterion; a racial quota would reserve seats by race, which Bakke already forbade, and the plan guarantees no demographic mix by major.',
      'Changing an admissions formula does not change who oversees a public university; state legislatures still fund and govern it, and federal courts can still review its policies under the Constitution.'
    ]
  }
];

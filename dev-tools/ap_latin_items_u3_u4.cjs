#!/usr/bin/env node
'use strict';

// 67 Original Text-Accessible AP Latin (Revised 2025/2026 CED) Items:
// Unit 3: Pliny's Letters — Vesuvius, Governance & Imperial Context (34 items: 3.1=7, 3.2=7, 3.3=7, 3.4=7, 3.5=6)
// Unit 4: Teacher's Choice — Latin Poetry, Meter & Poetic Devices (33 items: 4.1=7, 4.2=7, 4.3=7, 4.4=6, 4.5=6)

const LATIN_ITEMS_U3_U4 = [
  // ===================== UNIT 3: PLINY — VESUVIUS, GOVERNANCE & IMPERIAL CONTEXT (34 items) =====================
  // Topic 3.1 (7 items): Eruption of Mount Vesuvius (79 CE — Epistulae 6.16 & 6.20) & Pliny the Elder
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'To whom did Pliny the Younger address both famous Mount Vesuvius letters (Epistulae 6.16 and 6.20), and for what stated purpose?',
    answer: 'To the historian Tacitus, to supply accurate material for his Histories',
    distractors: [
      'To Emperor Trajan, requesting emergency funds to rebuild Pompeii\'s walls',
      'To the poet Vergil, asking for an epic poem about Campania\'s coast',
      'To his wife Calpurnia, explaining why he missed a summer dinner party',
    ],
    rationale: 'Tacitus explicitly requested an eyewitness account of Pliny the Elder\'s death for his «Histories»—giving Pliny the Younger a golden opportunity to immortalize his uncle\'s courage and his own poise.',
    wrongReasons: [
      'Trajan is the imperial addressee of Book 10 from Bithynia-Pontus, not the Vesuvius letters in Book 6.',
      'Vergil died nearly a century earlier in 19 BCE, long before Vesuvius erupted in 79 CE.',
      'Although Calpurnia receives affectionate letters in Book 6, 6.16 and 6.20 are addressed directly to Tacitus.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Epistulae 6.16, to what natural object does Pliny compare the towering eruption cloud rising over Mount Vesuvius?',
    answer: 'A Mediterranean umbrella pine tree («pinus»)',
    distractors: [
      'A fleet of Greek warships sailing across the Aegean Sea',
      'A marble triumphal arch erected in the Roman Forum',
      'A flock of migrating cranes circling above the Tiber River',
    ],
    rationale: 'Pliny observes that no tree resembles the cloud\'s form more closely than a pine («pinus»), rising on a tall trunk before spreading into high boughs—creating the modern volcanological term "Plinian eruption."',
    wrongReasons: [
      'Although his uncle launched imperial warships from Misenum, the volcanic column itself is likened to a pine tree.',
      'Pliny uses a vivid organic natural simile («pinus») rather than a Roman triumphal arch.',
      'Cranes appear in epic similes in Homer and Vergil, not Pliny\'s description of the 79 CE cloud.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What official imperial command did Pliny the Elder hold at Misenum when Vesuvius erupted in 79 CE?',
    answer: 'Prefect (commander) of the imperial Roman naval fleet at Misenum',
    distractors: [
      'High priest of the Temple of Jupiter Optimus Maximus in Rome',
      'Provincial governor of Bithynia-Pontus on the Black Sea coast',
      'Chief architect directing the construction of the Colosseum',
    ],
    rationale: 'Pliny the Elder commanded the western imperial fleet («classi imperio praesens regebat») stationed at Misenum across the Bay of Naples, enabling him to launch quadriremes on a rescue mission.',
    wrongReasons: [
      'He served as an equestrian naval prefect and encyclopedic scholar («Naturalis Historia»), not high priest in Rome.',
      'Pliny the YOUNGER—not his uncle—later served as imperial governor of Bithynia-Pontus under Trajan.',
      'He was a naturalist and naval commander rather than an imperial amphitheater architect.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Epistulae 6.16, what urgent message transforms Pliny the Elder\'s scientific observation trip into a full-scale naval rescue mission?',
    answer: 'A plea from his friend Rectina trapped at the foot of the volcano with escape possible only by sea',
    distractors: [
      'An order from Emperor Domitian forbidding any ships from leaving Misenum harbor',
      'A rumor that pirates from Carthage had captured the island of Capri',
      'A request from Tacitus asking him to climb into the glowing crater alone',
    ],
    rationale: 'Receiving Rectina\'s desperate note («codicillos») begging rescue from the threatened shore, Pliny the Elder immediately switches from a light cutter to heavy warships to save her and densely populated coastal towns.',
    wrongReasons: [
      'Titus—not Domitian—reigned in 79 CE, and Pliny acted on his own courageous initiative as fleet commander.',
      'The emergency was volcanic ash, pumice, and pyroclastic hazards—never Carthaginian pirates.',
      'Tacitus requested the historical letter decades afterward rather than sending messages during the eruption.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Where did Pliny the Elder die during the Vesuvius disaster (6.16), and what physical detail does his nephew record about his body?',
    answer: 'On the shore at Stabiae from dense toxic fumes, appearing calm as if asleep',
    distractors: [
      'Inside his Misenum library crushed instantly by collapsing stone bookshelves',
      'Swept overboard during a naval battle near Ostia two weeks later',
      'Consumed completely by glowing lava inside Pompeii\'s amphitheater',
    ],
    rationale: 'Unable to launch back out against contrary winds at Stabiae, Pliny the Elder—who had weak breathing («stomachus»)—collapsed in dense sulfurous fumes; found days later unmarred, he looked more asleep than dead («dormienti quam defuncto»).',
    wrongReasons: [
      'Pliny the YOUNGER stayed behind studying at Misenum, while his uncle sailed across the bay to Stabiae.',
      'There was no naval battle near Ostia; the tragedy occurred on the Bay of Naples coast at Stabiae.',
      'Pliny explicitly emphasizes his uncle\'s intact, uninjured body rather than destruction by molten lava.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Epistulae 6.20, what natural phenomena does young Pliny observe at Misenum as he and his mother flee the advancing black ash cloud?',
    answer: 'Violent tremors, sea water sucked back stranding fish, lightning flashes, and pitch-black ash',
    distractors: [
      'Sudden winter snowfall freezing the Bay of Naples solid for three months',
      'A calm sunny breeze allowing residents to picnic undisturbed along the beach',
      'Clear blue daylight making the volcanic peak invisible from Misenum',
    ],
    rationale: 'Pliny\'s eye for natural detail captures earthquake-shaken carriages, tsunami-like sea recession stranding marine life on dry sand, eerie volcanic lightning, and darkness darker than a sealed room.',
    wrongReasons: [
      'The August 79 CE eruption brought suffocating hot ash and pumice rather than winter ice.',
      'Panicked crowds shrieked in pitch blackness as carriages lurched uncontrollably on level ground.',
      'Dense ash plunged daytime Misenum into total night («nox non qualis inlunis... sed qualis in locis clausis»).',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-4', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Why did 18-year-old Pliny stay behind at Misenum studying Livy instead of sailing with his uncle toward Vesuvius?',
    answer: 'He stayed to finish assigned excerpts from Livy—modeling discipline',
    distractors: [
      'He had broken both legs during a horseback accident the day before',
      'His uncle forbade him from ever setting foot aboard a Roman ship',
      'He did not believe any mountain existed across the Bay of Naples',
    ],
    rationale: 'His uncle offered to bring him along, yet young Pliny preferred finishing a Livy assignment his uncle himself had set—subtly showcasing Pliny\'s lifelong scholarly dedication even at eighteen.',
    wrongReasons: [
      'Pliny later walked briskly on foot leading his mother out of Misenum with no broken limbs.',
      'Pliny explicitly notes his uncle invited him to come («rogat ut una irem»), rather than barring him.',
      'Both Pliny and his mother watched the towering cloud directly across the bay from Misenum.',
    ],
  },

  // Topic 3.2 (7 items): Natural Inquiry, Crisis Leadership, Courage & Mortality in the Vesuvius Letters
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Epistulae 6.16, Pliny summarizes his uncle\'s noble transformation with the balanced phrase «Quod studioso animo inchoaverat, obit maximo.» What contrast does this praise?',
    answer: 'Moving from scholarly curiosity («studioso») to supreme heroic courage («maximo»)',
    distractors: [
      'Shifting from reckless cowardice to bitter resentment toward his sailors',
      'Giving up all interest in science after arriving at Stabiae',
      'Refusing to help terrified neighbors so he could keep dictating notes',
    ],
    rationale: 'The crisp antithesis elevates Pliny the Elder: what began as intellectual inquiry into an extraordinary natural phenomenon became an act of selfless heroic rescue.',
    wrongReasons: [
      'Pliny portrays his uncle as calm and fearless throughout rather than cowardly or resentful.',
      'Even while rescuing friends at Stabiae, his uncle kept dictating observations to his secretary.',
      'He deliberately sailed straight into danger to save Rectina and coastal residents rather than ignoring them.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'At Stabiae, how does Pliny the Elder deliberately calm his terrified friend Pomponianus while ash rains down and villas shake?',
    answer: 'By bathing, dining cheerfully, and sleeping calmly to steady his host',
    distractors: [
      'By ordering his guards to arrest anyone who cried out in panic',
      'By abandoning Pomponianus on the pier to sail back alone immediately',
      'By claiming the volcano was an optical illusion painted by local artists',
    ],
    rationale: 'Embracing Pomponianus, bathing, dining with real or feigned calm («hilaris aut, quod aeque magnum, similis hilari»), and resting soundly exemplify Roman Stoic leadership soothing panic by example.',
    wrongReasons: [
      'He calmed his host through warm affection and composed personal example rather than military arrests.',
      'Contrary winds trapped the ships, and he stayed steadfastly beside Pomponianus until dawn.',
      'He took the natural hazard seriously—even tying pillows to their heads as protection against falling pumice.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When the helmsman urges turning back from falling pumice in 6.16, Pliny the Elder famously declares «Fortes fortuna iuvat: Pomponianum pete!» What rhetorical device sharpens «Fortes fortuna»?',
    answer: 'Alliteration and terse sententia expressing fearless Roman resolve',
    distractors: [
      'Polysyndeton stringing together five conjunctions to slow the ship down',
      'Litotes downplaying bravery through a cautious double negative',
      'Dactylic hexameter line quoted directly from Homer\'s Odyssey',
    ],
    rationale: 'Punchy f-alliteration («Fortes fortuna») inside a proverb-like sententia dramatizes the commander\'s decisive leadership at the moment of peak danger.',
    wrongReasons: [
      'There are zero coordinating conjunctions in the terse three-word proverb, ruling out polysyndeton.',
      'The maxim asserts bold confidence directly rather than using double-negative understatement.',
      'It is a famous Roman prose/comic proverb (echoing Terence and Vergil\'s «audentis Fortuna iuvat»), not a Homeric hexameter.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Epistulae 6.20, Pliny\'s mother begs him to flee without her because her age and body slow them down. How does Pliny respond, and which Roman virtue does this enact?',
    answer: 'He refuses to flee alone and guides her onward—enacting filial «pietas»',
    distractors: [
      'He agrees immediately and runs ahead alone toward Capua for safety',
      'He scolds her harshly for slowing down his reading of Livy\'s history',
      'He leaves her inside the crumbling house while he boards a warship',
    ],
    rationale: 'Declaring he will not be safe unless alongside her («nisi una»), grasping her hand, and guiding her through suffocating darkness deliberately mirrors Aeneas\'s filial «pietas» in Aeneid Book 2.',
    wrongReasons: [
      'Pliny adamantly refuses to abandon his mother even when she implores him to save himself.',
      'He treats his mother with tender firmness rather than scolding her over Livy.',
      'Both leave the shaken town together on foot and endure the ash cloud side by side.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Amid the pitch-black darkness of 6.20, Pliny contrasts frantic crowds crying that the gods no longer exist and the world is ending against his own quiet fatalism. What attitude does young Pliny claim sustained him?',
    answer: 'Calm Stoic acceptance that he was perishing together with the whole world',
    distractors: [
      'Wild superstition praying frantically to dozens of newly invented deities',
      'Eager excitement hoping the ash would destroy his rival lawyers in Rome',
      'Total certainty that the eruption would end safely within five minutes',
    ],
    rationale: 'Pliny notes he uttered no cowardly groan, taking grim consolation («misero tamen magno mortalitatis solacio») in believing he was dying alongside the entire universe—displaying poised Stoic dignity.',
    wrongReasons: [
      'Pliny explicitly distances himself from panicked crowds inventing false omens or crying out that no gods existed.',
      'His focus was survival alongside his mother and dignified composure, never petty courtroom rivalry.',
      'He genuinely believed the final eternal night had arrived rather than expecting a five-minute clearing.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In 6.16, Pliny opens by calling truly blessed («beatos») those gifted by the gods either to do deeds worth writing about OR to write things worth reading—and most blessed («beatissimos») those who do BOTH. Whom does he mean?',
    answer: 'His uncle Pliny the Elder (heroic actor AND prolific naturalist author)',
    distractors: [
      'Anonymous gladiators who fought at Pompeii\'s amphitheater without writing',
      'Foreign pirates who raided merchant grain ships off Sicily',
      'Poets who avoided all civic service and military duties completely',
    ],
    rationale: 'Pliny\'s famous opening triad crowns his uncle—author of the encyclopedic «Naturalis Historia» and hero of the Vesuvius rescue—as «beatissimus», achieving both memorable action and lasting literature.',
    wrongReasons: [
      'Gladiators neither authored scholarly treatises nor exemplified Pliny\'s senatorial ideal of combined action and writing.',
      'Pirates are completely absent from 6.16\'s praise of literary immortality and civic virtue.',
      'Pliny praises those combining BOTH deeds and writing—specifically his uncle—above either half alone.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'At the end of 6.20, Pliny modestly tells Tacitus these personal memories are unworthy of history («haec nequaquam historia digna»). Why is this closing remark classic epistolary «modestia»?',
    answer: 'He feigns modesty right after crafting a heroic, Vergil-framed self-portrait',
    distractors: [
      'He sincerely expects Tacitus to burn the scroll unread without saving it',
      'He admits he fabricated the entire volcanic eruption out of boredom',
      'He announces that he will never publish any volume of his letters',
    ],
    rationale: 'After deliberately quoting Aeneid 2.12 and highlighting his Stoic calm and filial «pietas», Pliny\'s closing modesty trope gracefully invites Tacitus—and future readers—to admire his narrative.',
    wrongReasons: [
      'Pliny carefully preserved and published 6.20 in Book 6 so posterity would cherish his eyewitness drama.',
      'The 79 CE eruption was a catastrophic historical event witnessed across Campania, never fabrication.',
      'Including 6.20 inside his published Book 6 directly proves he wanted wide literary readership.',
    ],
  },

  // Topic 3.3 (7 items): Provincial Governance in Bithynia-Pontus & Correspondence with Trajan (Book 10)
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why did Emperor Trajan appoint Pliny as special imperial legate («legatus Augusti») to the province of Bithynia-Pontus around 110 CE?',
    answer: 'To audit corrupt municipal finances, stalled public works, and civic disorder',
    distractors: [
      'To lead a massive military invasion deep across the Sahara Desert',
      'To punish Pliny with exile for opposing Trajan\'s Senate legislation',
      'To close down all Greek-speaking cities along the Black Sea coast',
    ],
    rationale: 'Bithynia-Pontus (normally a senatorial province) suffered severe municipal debt, half-built theaters and aqueducts, and civic factions; Trajan trusted Pliny\'s financial and legal probity to restore order.',
    wrongReasons: [
      'Bithynia-Pontus lay in northern Asia Minor on the Black Sea, far from the Sahara, and the role was administrative.',
      'Trajan honored Pliny with special imperial trust («mi Secunde carissime») rather than punishing him.',
      'Pliny worked tirelessly to repair baths, aqueducts, and finances so Greek cities could thrive responsibly.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does the prose style of Book 10 (Pliny and Trajan) differ noticeably from Books 1–9?',
    answer: 'Book 10 uses brisk, practical administrative Latin—especially Trajan\'s terse rescripts',
    distractors: [
      'Book 10 is composed entirely in dactylic hexameter epic couplets',
      'Book 10 contains exclusively humorous ghost stories and hunting jokes',
      'Trajan writes ten-page flowery philosophical essays answering each question',
    ],
    rationale: 'Published posthumously from working administrative archives, Book 10 trades Books 1–9\'s literary polish for pragmatic governance reports from Pliny and razor-sharp, authoritative replies from Trajan.',
    wrongReasons: [
      'Book 10 consists strictly of official prose letters and imperial rescripts, not hexameter verse.',
      'Ghost stories (7.27) and hunting jokes (1.6) belong to Books 1–9, not Book 10\'s provincial administration.',
      'Trajan\'s replies are famously concise, businesslike, and direct rather than sprawling essays.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Epistulae 10.33–34, after a devastating fire sweeps Nicomedia, Pliny proposes organizing a 150-man fire brigade («collegium fabrorum»). Why does Emperor Trajan firmly say NO?',
    answer: 'He fears a local guild in Bithynia will become a political faction',
    distractors: [
      'He believes Nicomedia\'s wooden buildings are completely fireproof',
      'He orders Pliny to buy zero buckets or water pumps for the city',
      'He claims fires are beneficial for clearing ancient temple districts',
    ],
    rationale: 'Trajan instructs Pliny to supply firefighting tools and mobilize property owners directly, refusing a formal guild because Bithynian cities had been disrupted by political «hetaeriae» (factions).',
    wrongReasons: [
      'Trajan clearly acknowledges fire danger by instructing Pliny to procure proper firefighting equipment.',
      'Trajan explicitly directs Pliny to provide hooks, buckets, and apparatus—only forbidding the formal club.',
      'Trajan cares about municipal safety while prioritizing imperial political stability over organized guilds.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What respectful title does Pliny consistently use to address Emperor Trajan in Book 10, and how does Trajan warmly reply?',
    answer: 'Pliny writes «Domine»; Trajan replies «mi Secunde carissime»',
    distractors: [
      'Pliny writes «Amice» casually; Trajan replies with harsh threats of arrest',
      'Pliny writes «Imperator crudelis»; Trajan never signs any letter personally',
      'Both address each other solely by anonymous numeric code numbers',
    ],
    rationale: 'Deferential «Domine» paired with Trajan\'s affectionate «mi Secunde carissime» captures the cordial yet unmistakably hierarchical bond between loyal imperial legate and emperor.',
    wrongReasons: [
      'Pliny always respects imperial protocol with «Domine», and Trajan writes warmly and constructively.',
      'Pliny admired Trajan as the «optimus princeps» and received personal imperial rescripts.',
      'Named formal headings and warm personal vocatives appear throughout Book 10.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Epistulae 10.37–40, Pliny reports that Nicomedia squandered millions of sesterces on two failed aqueducts and Nicaea spent over ten million on a sinking, cracked theater. What does Trajan advise?',
    answer: 'Audit who wasted funds, finish viable projects practically, and avoid wasteful vanity spending',
    distractors: [
      'Send ten million more sesterces from Rome immediately with zero financial audit',
      'Demolish every public bath and road across the entire province in anger',
      'Allow local contractors to keep embezzled funds without investigation',
    ],
    rationale: 'Book 10 reveals practical Roman provincial stewardship: checking engineering soundness, investigating corruption, and curbing rival cities\' grandiose prestige buildings («aemulatio») that bankrupted local treasuries.',
    wrongReasons: [
      'Trajan specifically insists on careful local accountability and competent architects rather than blank checks.',
      'Trajan supports functional water supply and sensible repairs while halting reckless waste.',
      'Auditing dishonest builders and protecting municipal revenues was the very core of Pliny\'s mission.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why did Pliny ask Trajan for confirmation on seemingly modest provincial decisions (like moving a tomb or granting a courier pass «diploma»)?',
    answer: 'As an imperial legate setting legal precedents, consulting the emperor avoided exceeding authority',
    distractors: [
      'Because Roman law forbade provincial governors from reading any Latin law books',
      'Because Pliny had zero prior legal or courtroom training before Bithynia',
      'Because Trajan lived inside the very same palace courtyard in Nicomedia',
    ],
    rationale: 'Because Bithynia-Pontus required delicate financial and political oversight, verifying precedents directly with Rome reflected prudent bureaucratic loyalty under the principate rather than ignorance.',
    wrongReasons: [
      'Pliny was an experienced lawyer and former consul deeply versed in Roman statutes and legal archives.',
      'He had argued major Senate extortion trials for decades prior to his Bithynian appointment.',
      'Dispatches traveled weeks by imperial courier between Asia Minor and Trajan in Rome.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-1', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In Epistulae 10.120–121, Pliny apologizes earnestly for issuing an imperial courier pass («diploma») to his wife Calpurnia so she could rush home upon her grandfather\'s death. How does Trajan react?',
    answer: 'He warmly approves Pliny\'s confidence in his clemency and validates her urgent family journey',
    distractors: [
      'He strips Pliny immediately of his governorship for misusing official post horses',
      'He orders Calpurnia arrested at the border for traveling without a Senate vote',
      'He ignores the letter completely and bans wives from accompanying governors',
    ],
    rationale: 'Trajan\'s gracious reply («Merito habuisti, Secunde carissime, fiduciam animi mei») affirms that humane family urgency justified Pliny\'s trust—illustrating the personal warmth of Trajanic governance.',
    wrongReasons: [
      'Trajan explicitly praised Pliny\'s trust in his affection rather than punishing him.',
      'Trajan affirmed that a grieving granddaughter should reach her aunt swiftly without bureaucratic delay.',
      'Trajan answered promptly and warmly, validating Calpurnia\'s presence and urgent travel.',
    ],
  },

  // Topic 3.4 (7 items): Roman Law, Public Works, Civic Benefaction & Religious Policy (Epistulae 10.96-97)
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Why is Pliny\'s Epistulae 10.96 (and Trajan\'s reply 10.97) considered one of antiquity\'s most famous non-Christian historical documents?',
    answer: 'It gives the earliest Roman administrative record of Christian trials',
    distractors: [
      'It records the exact treaty ending the Second Punic War against Hannibal',
      'It contains the complete surviving text of Julius Caesar\'s lost speeches',
      'It describes the initial founding of the Roman Republic in 509 BCE',
    ],
    rationale: 'Written around 112 CE, Pliny\'s official inquiry to Trajan offers an invaluable primary Roman administrative window into early Christian assemblies, hymns, moral oaths, and imperial legal procedure.',
    wrongReasons: [
      'The Second Punic War ended in 201 BCE—more than three centuries before Pliny governed Bithynia.',
      'Letters 10.96–97 concern provincial legal hearings on Christians rather than Caesar\'s speeches.',
      'The founding of the Republic occurred six centuries before Trajan\'s principate.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Epistulae 10.96, what specific legal puzzle prompts Pliny to write to Trajan after never having attended prior Christian trials («cognitionibus de Christianis interfui numquam»)?',
    answer: 'Whether the bare name «Christian» is punishable and recanting earns pardon',
    distractors: [
      'Whether Christians should be elected automatically to the Roman Senate',
      'Whether Latin or Greek should be used to build a new harbor lighthouse',
      'Whether Trajan wanted to convert the Roman legions to Christianity immediately',
    ],
    rationale: 'Pliny systematically asks whether age matters, whether recantation earns forgiveness («venia ex paenitentia»), and whether punishment targets the bare name («nomen ipsum») or associated offenses («flagitia»).',
    wrongReasons: [
      'Pliny is deciding criminal procedure for provincial court hearings, not Senate elections.',
      'Harbor infrastructure appears in other Book 10 letters, whereas 10.96 focuses solely on legal trials of Christians.',
      'Traditional Roman state sacrifice remained official imperial policy; Trajan sought order, not conversion.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How did Pliny distinguish Roman citizens from non-citizens among steadfast accused Christians in 10.96?',
    answer: 'He executed stubborn non-citizens locally but marked Roman citizens to be sent to Rome for trial',
    distractors: [
      'He executed Roman citizens immediately while freeing all non-citizens without questions',
      'He fined every defendant ten sesterces regardless of citizenship status',
      'He sent every resident of Bithynia across the sea to Carthage',
    ],
    rationale: 'Respecting Roman citizens\' statutory right of appeal («provocatio»), Pliny listed citizens to be dispatched to Rome («in urbem remittendos») while exercising provincial capital jurisdiction over stubborn non-citizens.',
    wrongReasons: [
      'Roman citizens enjoyed special legal transfer rights to Rome rather than harsher summary execution.',
      'Capital charges—not minor ten-sesterce fines—were at stake for those refusing three times to recant.',
      'Imperial legal appeals went to Rome, never to Carthage.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What three-part "sacrifice test" did Pliny use in 10.96 to verify that defendants who denied being Christians were telling the truth?',
    answer: 'Invoking Roman gods, offering incense to Trajan\'s image, and cursing Christ',
    distractors: [
      'Reciting Book 1 of Vergil\'s Aeneid backward from memory in public',
      'Paying double provincial grain taxes to the temple of Jupiter',
      'Signing a written oath in Greek promising never to enter a theater',
    ],
    rationale: 'Pliny discharged those who proved loyalty to Rome\'s civic religion by calling on the gods, offering incense and wine before the emperor\'s image, and reviling Christ (which he heard genuine Christians could never be forced to do).',
    wrongReasons: [
      'The loyalty test centered on traditional civic cult acts rather than reciting Vergilian poetry.',
      'Tax payments did not settle religious loyalty accusations in Roman provincial hearings.',
      'The test involved ritual incense/wine offerings and renunciation rather than avoiding theaters.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'After interrogating former Christians and torturing two enslaved deaconesses («ministrae»), what did Pliny actually discover about Christian gatherings in 10.96?',
    answer: 'Peaceful dawn hymns, moral oaths against crime, and an ordinary shared meal',
    distractors: [
      'Armed stockpiles of stolen Roman swords hidden beneath provincial temples',
      'Proof of secret political plots to assassinate Governor Pliny at dawn',
      'Elaborate animal sacrifices performed daily to Emperor Trajan\'s image',
    ],
    rationale: 'Pliny candidly reports finding no crime—only peaceful pre-dawn gatherings singing hymns to Christ «quasi deo», binding themselves against moral crimes, and sharing ordinary harmless food, which he nonetheless labels an excessive «superstitio».',
    wrongReasons: [
      'Pliny found zero weapons or violent conspiracy despite vigorous interrogation.',
      'No assassination plot emerged; Pliny noted their oaths explicitly forbade theft, robbery, and breach of trust.',
      'Refusal to offer sacrifice to the gods or imperial image was precisely why they stood accused.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Trajan\'s famous rescript (10.97), what exact grammatical construction is «Conquirendi non sunt» ("They are not to be sought out")?',
    answer: 'Passive periphrastic (gerundive + «sunt») expressing binding imperial prohibition',
    distractors: [
      'Active future indicative predicting soldiers will never find them',
      'Deponent perfect participle stating they had already searched the province',
      'Indirect question asking whether Pliny wanted to search local villages',
    ],
    rationale: 'The gerundive «conquirendi» + «non sunt» forms a crisp passive periphrastic ("must not be hunted down"), embodying Trajan\'s decisive executive style.',
    wrongReasons: [
      '«-nd-» marks the passive gerundive of obligation rather than an active future indicative verb.',
      '«Conquiro» is a normal active transitive verb, not a deponent perfect participle.',
      'There is no interrogative word or subjunctive mood; it is a direct authoritative decree.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why does Trajan\'s rescript 10.97 emphasize BOTH firm legal order («si deferantur et arguantur, puniendi sunt») AND procedural restraint (no hunts, no anonymous pamphlets, pardon for recanters)?',
    answer: 'It exemplifies Roman imperial pragmatism balancing state authority with legal fairness',
    distractors: [
      'It proves Trajan misunderstood Pliny\'s question and answered a letter about aqueducts',
      'It grants Christians full tax exemption while outlawing traditional Roman temples',
      'It hands judicial authority over Bithynia completely to anonymous street crowds',
    ],
    rationale: 'Trajan refuses rigid blanket edicts («neque enim in universum aliquid... constitui potest»), pairing respect for legal due process and mercy with upholding public Roman cult order.',
    wrongReasons: [
      'Trajan\'s concise reply answers every single legal dilemma Pliny raised in 10.96 directly.',
      'Trajan explicitly maintains traditional civic cult offerings while curbing abusive prosecutions.',
      'Rejecting anonymous pamphlets («sine auctore») specifically blocks mob denunciations.',
    ],
  },

  // Topic 3.5 (6 items): Comparing Imperial Prose Contexts, Historical Inference & Paired-Passage Synthesis
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When comparing Pliny the Elder\'s conduct at Stabiae (Ep. 6.16) with Aeneas\'s leadership in Aeneid Book 1 (1.198–209), what shared Roman leadership trait unites BOTH portraits?',
    answer: 'Hiding personal fear or sorrow behind calm composure to steady terrified companions',
    distractors: [
      'Abandoning ships immediately to seek personal comfort far inland',
      'Rebuking anxious followers with harsh threats of execution',
      'Relying exclusively on divine prophecies while refusing practical action',
    ],
    rationale: 'Pliny the Elder displays calm cheer («hilaris aut similis hilari») to soothe Pomponianus, directly paralleling Aeneas feigning hope on his face while burying deep grief in his heart («spem vultu simulat, premit altum corde dolorem»).',
    wrongReasons: [
      'Both leaders stay resolutely beside their endangered companions rather than fleeing to personal comfort.',
      'Both steady followers through warmth, courage, and reassuring example rather than threats of execution.',
      'Both take decisive practical action—launching rescue ships and securing coastal survival.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Compare Pliny\'s treatment of clemency in Book 10 (Trajan pardoning recanting defendants, 10.97) with Anchises\'s Underworld mandate in Aeneid 6.853 («parcere subiectis et debellare superbos»). How do they align?',
    answer: 'Both tie Roman order to sparing those who yield while punishing defiance',
    distractors: [
      'Both demand merciless punishment of every person who ever repents',
      'Both reject Roman legal authority in favor of total provincial independence',
      'Both argue that emperors should ignore civic order entirely',
    ],
    rationale: 'Trajan\'s grant of «venia ex paenitentia» (pardon for those who submit) paired with punishment for «pertinacia et inflexibilis obstinatio» directly echoes Vergil\'s Roman imperial ethos of «parcere subiectis et debellare superbos».',
    wrongReasons: [
      'Both explicitly champion clemency toward the submissive or repentant rather than blanket cruelty.',
      'Both operate squarely inside Roman imperial governance and law rather than advocating secession.',
      'Both pair clemency with firm enforcement of public order against defiant resistance.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When historians use Pliny\'s Books 1–9 as primary sources for early second-century Roman society, what key source-criticism caution must they keep in mind?',
    answer: 'Pliny writes from an elite senatorial perspective curated to showcase his own virtues',
    distractors: [
      'Pliny\'s letters are medieval forgeries written in the fifteenth century',
      'Pliny was an enslaved provincial laborer with zero access to Rome\'s courts',
      'Pliny\'s letters contain zero authentic details about Roman law or geography',
    ],
    rationale: 'Because Books 1–9 reflect a wealthy senator\'s curated self-image, historians prize their vivid eyewitness texture while recognizing that non-elite, female, and enslaved voices appear only filtered through Pliny\'s lens.',
    wrongReasons: [
      'Pliny\'s Epistulae are universally authenticated classical primary texts corroborated by inscriptions and Tacitus.',
      'Pliny was an affluent consul and landowner at the summit of Roman society, not an enslaved laborer.',
      'His letters provide unmatched genuine evidence on Vesuvius, courts, villas, and Bithynian administration.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does genre difference shape a paired-passage comparison between Pliny\'s Vesuvius escape (Ep. 6.20) and Aeneas\'s escape from Troy (Aen. 2.707–746)?',
    answer: 'Pliny adapts epic cues to eyewitness prose; Vergil elevates myth in hexameter',
    distractors: [
      'Both texts are identical verse epics composed in quantitative Greek meter',
      'Pliny writes fictional mythology whereas Vergil writes an official provincial tax report',
      'Neither passage mentions family devotion or fleeing a burning catastrophe',
    ],
    rationale: 'Recognizing genre—Pliny\'s prose eyewitness letter alluding consciously to Vergil\'s mythic dactylic hexameter—lets AP Latin essayists analyze HOW literary form transforms shared themes of filial «pietas».',
    wrongReasons: [
      'Pliny writes Latin prose epistles, whereas Vergil writes Latin dactylic hexameter epic.',
      'The genres are reversed: Pliny reports lived 79 CE history while Vergil crafts foundational Roman myth.',
      'Both episodes famously center on a devoted son refusing to abandon an aged parent amid fire and ash.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What does Pliny\'s philanthropic endowment of a library, school funding, and child-support «alimenta» in his native Comum illustrate about Roman elite civic culture?',
    answer: 'Euergetism—wealthy elites funding local public amenities to honor their town and earn lasting esteem',
    distractors: [
      'Strict anonymity forbidding donors from inscribing their names on civic buildings',
      'Elimination of all private wealth through equal state land redistribution',
      'Indifference of Roman senators toward their Italian hometowns outside Rome',
    ],
    rationale: 'Roman «euergetism» expected prosperous senators to endow hometown infrastructure and education—benefiting local communities while immortalizing the benefactor\'s family name.',
    wrongReasons: [
      'Roman benefactors openly celebrated their generosity on monumental inscriptions—including Pliny\'s famous Comum inscription.',
      'Euergetism relied on vast private aristocratic estates rather than state wealth redistribution.',
      'Pliny\'s lifelong generosity toward Comum proves deep enduring devotion to his northern Italian hometown.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In an AP Latin paired-passage essay comparing Roman devotion to duty in Pliny and Vergil, which thesis statement is strongest?',
    answer: 'Both honor «pietas», yet Pliny stresses civic reason while Vergil shows tragic cost',
    distractors: [
      'Pliny and Vergil both wrote in Latin and lived during the Roman Empire.',
      'Aeneas and Pliny the Elder were very good leaders who liked helping people.',
      'Vergil\'s Aeneid is much more entertaining to read than Pliny\'s letters about Trajan.',
    ],
    rationale: 'A top-band comparative thesis pairs a concrete shared thread («pietas») with a nuanced analytical distinction (civic reason vs. tragic emotional cost) inviting direct textual evidence from both passages.',
    wrongReasons: [
      'Stating both authors wrote Latin during the Empire is an obvious biographical fact, not an arguable thesis.',
      'Calling both "very good leaders" is vague summary lacking analytical tension or textual nuance.',
      'Declaring one author "more entertaining" offers subjective personal taste rather than literary analysis.',
    ],
  },

  // ===================== UNIT 4: TEACHER'S CHOICE — LATIN POETRY, METER & POETIC DEVICES (33 items) =====================
  // Topic 4.1 (7 items): Dactylic Hexameter Mechanics (Quantity by Nature & Position, Dactyls, Spondees & 6 Feet)
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How many total metrical feet and total morae (time-units, where long = 2 and short = 1) compose EVERY regular Latin dactylic hexameter line?',
    answer: '6 feet totaling 24 morae (between 12 and 17 syllables)',
    distractors: [
      '5 feet totaling 10 stressed iambic syllables like English blank verse',
      '8 feet totaling 32 morae with mandatory rhyming couplets at line ends',
      '4 feet totaling 16 morae made exclusively of short syllables',
    ],
    rationale: 'Each dactyl (- u u = 2+1+1 = 4 morae) and spondee (- - = 2+2 = 4 morae) equals 4 morae; across 6 feet (with Foot 6 = - x counted as 4), every hexameter sums to 24 morae and 12–17 syllables.',
    wrongReasons: [
      'Five stressed iambic feet describe English iambic pentameter, not quantitative Latin hexameter.',
      'Classical Latin epic uses six unrhymed quantitative feet rather than eight rhyming feet.',
      'A line of exclusively short syllables violates hexameter rules since every foot starts with a long syllable.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Scan the opening line of Vergil\'s Aeneid: «Arma virumque cano, Troiae qui primus ab oris» (Aen. 1.1). What is the exact 6-foot pattern of dactyls (D) and spondees (S)?',
    answer: 'D D S S D S (15 syllables, 0 elisions)',
    distractors: [
      'S S S S D S (13 syllables with four opening spondees)',
      'D D D D D S (17 syllables with five consecutive dactyls)',
      'S D S D S S (14 syllables ending in a rare spondaic fifth foot)',
    ],
    rationale: 'Scanning foot by foot gives Ar-ma vi- (D) | rum-que ca- (D) | no, Tro- (S) | iae qui (S) | pri-mus ab (D) | o-ris (S): D D S S D S, totaling 15 syllables and 24 morae with zero elisions.',
    wrongReasons: [
      'Foot 1 «Ar-ma vi-» is clearly a dactyl (- u u), ruling out an opening spondee.',
      'Feet 3 and 4 contain heavy vowels and diphthongs («no, Tro- | iae qui»), ruling out five consecutive dactyls.',
      'Foot 5 «pri-mus ab» (- u u) is a standard dactyl rather than a rare spondaic fifth foot.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Which combination ALWAYS makes a preceding short vowel long (heavy) by position in Latin scansion?',
    answer: 'Two consonants (including across word boundaries) or double consonant «x» / «z»',
    distractors: [
      'A single consonant followed immediately by a short vowel in the next syllable',
      'The digraph «qu» standing before a short vowel inside a word',
      'Initial silent «h» standing alone between two short vowels',
    ],
    rationale: 'Two consonants (like «-nt», «-st», or word-final «-m» + initial «c-») and double consonants «x» (= ks) and «z» (= dz) close the preceding syllable, making it heavy by position.',
    wrongReasons: [
      'A single consonant starts the following syllable, leaving the preceding short vowel open and light.',
      '«Qu» counts strictly as a single labiovelar consonant and NEVER makes a preceding vowel heavy by position.',
      'Initial «h» is merely breathing and never counts as a consonant creating length by position.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Scan Vergil\'s famous cavalry line (Aeneid 8.596): «Quadrupedante putrem sonitu quatit ungula campum». How many dactyls appear in its first five feet?',
    answer: 'All five (D D D D D S — 17 syllables, maximum hexameter speed)',
    distractors: [
      'Zero dactyls (S S S S S S — 12 heavy syllables)',
      'Only one dactyl located exclusively inside the fifth foot',
      'Two dactyls balanced by four heavy consecutive spondees',
    ],
    rationale: 'Qua-dru-pe- (D) | dan-te pu- (D) | trem so-ni- (D) | tu qua-tit (D) | un-gu-la (D) | cam-pum (S) packs all five possible dactyls (17 syllables, 0 elisions) to imitate the thunder of galloping hooves.',
    wrongReasons: [
      'A purely spondaic 12-syllable line moves slowly, the opposite of rapid galloping dactyls.',
      'Only one dactyl would yield 13 syllables rather than the rapid 17-syllable maximum.',
      'Two dactyls produce 14 syllables rather than the five-dactyl rhythmic burst.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why is the final syllable of Foot 6 in a dactylic hexameter marked «anceps» (- x)?',
    answer: 'Either a long or a short final syllable counts equally as completing the line',
    distractors: [
      'Foot 6 always contains three short syllables instead of two',
      'The final syllable must always elide into the opening word of the next line',
      'Poets may omit Foot 6 whenever a sentence finishes early',
    ],
    rationale: 'Because a natural verse-end pause follows Foot 6, the final syllable may be either long (forming a spondee - -) or short (forming a trochee - u), both satisfying the 6th foot.',
    wrongReasons: [
      'Foot 6 ALWAYS has exactly two syllables (- x), never three short syllables.',
      'Elision between lines (synapheia) is extraordinarily rare; standard lines end with a clean verse boundary.',
      'Every complete hexameter contains all six feet (rare unfinished Vergilian "half-lines" reflect his untimely death).',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Latin poetry, why can a short vowel before a stop/mute plus liquid consonant cluster (such as «p-r», «t-r», «c-r» in «patris») scan EITHER light OR heavy?',
    answer: 'Mute + liquid clusters within a word may stay together in the next syllable or split',
    distractors: [
      'Because «r» and «l» are actually long vowels rather than consonants',
      'Because poets ignore all rules of Latin vowel quantity in Foot 1',
      'Because «patris» always undergoes elision before every following consonant',
    ],
    rationale: 'In «pa-tris» (open short syllable) versus «pat-ris» (closed heavy syllable), Latin prosody allows poets metrical flexibility before mute + liquid («b,c,d,g,p,t» + «l,r») within a single word.',
    wrongReasons: [
      '«R» and «l» are liquid consonants rather than vowels; the flexibility stems from syllabification.',
      'Poets obey strict quantitative meter in every foot, using mute+liquid flexibility purposefully.',
      'Elision occurs strictly across word-end vowels before initial vowels/h-, never inside «patris» before consonants.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which six classical Latin diphthongs are ALWAYS long (heavy) by nature in scansion?',
    answer: 'ae, au, ei, eu, oe, ui (pronounced as single blended vowel sounds)',
    distractors: [
      'ia, io, iu, ua, ue, uo (always blended into one heavy diphthong)',
      'Short single vowels a, e, i, o, u standing before a single consonant',
      'Any two consonants standing together at the start of a new verse',
    ],
    rationale: 'True Latin diphthongs («ae», «au», «ei», «eu», «oe», «ui» as in «Troiae», «cui») form one naturally long syllable without needing following consonants.',
    wrongReasons: [
      'Pairs like «ia» and «io» are typically two separate syllables (hiatus), not classical Latin diphthongs.',
      'Single short vowels before a single consonant remain light (short) rather than long by nature.',
      'Initial consonant pairs at line start do not lengthen a vowel that has not yet occurred.',
    ],
  },

  // Topic 4.2 (7 items): Elision, Ecthlipsis (-m Elision), Caesura, Diaeresis & Metrical Expressiveness
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Count the elisions in Aeneid 1.3: «litora, multum ille et terris iactatus et alto».',
    answer: '2 elisions: «mult(um) ill(e) et» (one -m ecthlipsis + one vowel elision)',
    distractors: [
      '0 elisions because final «-m» never elides in classical Latin verse',
      '1 elision occurring strictly between «terris» and «iactatus»',
      '4 elisions eliminating every conjunction in the entire line',
    ],
    rationale: 'Both «multum» before «ille» (final vowel+-m = ecthlipsis) and «ille» before «et» (final vowel before vowel) elide, compressing the opening into heavy consecutive spondees mirroring Aeneas\'s battering toil.',
    wrongReasons: [
      'Final «-m» after a vowel was lightly nasalized in Latin and ALWAYS elides (ecthlipsis) before an initial vowel or h-.',
      '«Terris» ends in «-s» before consonantal «i-» («iactatus»), so zero elision occurs there.',
      '«Iactatus et» (ending in -s) and «et alto» (ending in -t) do not elide—only two elisions occur.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the poetic phrase «atque hic ingens», why does «atque» elide into «hic»?',
    answer: 'Initial «h-» is metrically transparent and does not block vowel elision',
    distractors: [
      '«Atque» always loses its second syllable before every consonant in Latin',
      '«Hic» is a silent preposition that disappears completely from scansion',
      'Elision occurs solely whenever a word begins with a strong consonant',
    ],
    rationale: 'Because Latin «h-» is a light aspiration rather than a full consonant, word-final vowels and «-Vm» elide straight across «h-» («atqu(e) hic»).',
    wrongReasons: [
      'Before a true consonant (like «atque canit»), «atque» keeps both syllables intact without eliding.',
      '«Hic» stays pronounced and scanned—it is «atque»\'s final «-e» that elides into «hic».',
      'Elision happens exclusively before initial vowels or «h+vowel», never before true consonants.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is a «caesura» in a Latin dactylic hexameter, and where does the principal caesura most commonly fall?',
    answer: 'A word break inside a foot, typically in Foot 3',
    distractors: [
      'A word break occurring strictly at the very end of Foot 6 only',
      'The complete omission of a verb from an entire epic sentence',
      'Replacing all five dactyls with six identical rhyming words',
    ],
    rationale: 'A «caesura» ("cutting") occurs where a word ends INSIDE a metrical foot—most famously the strong 3rd-foot (penthemimeral) caesura dividing the hexameter into balanced musical halves.',
    wrongReasons: [
      'A word break at the exact boundary BETWEEN feet is a diaeresis, not a caesura.',
      'Omitting a verb («est/sunt») is grammatical ellipsis rather than metrical caesura.',
      'Classical hexameter is unrhymed quantitative verse defined by syllable lengths, not rhyme.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Vergil writes a line weighted heavily with four opening spondees (S S S S D S), what expressive poetic effect does the meter typically reinforce?',
    answer: 'Slowness, heavy labor, solemn grief, or monumental awe',
    distractors: [
      'Galloping hoofbeats, lightning flight, or breathless rapid chatter',
      'Light comedic laughter during a casual dinner conversation',
      'Metrical error showing Vergil forgot how to compose dactyls',
    ],
    rationale: 'Dense long syllables slow spoken recitation dramatically, physically enacting toil («Apparent rari nantes in gurgite vasto»), sorrow, massive stone structures, or solemn fate.',
    wrongReasons: [
      'Rapid galloping motion and swift speech are enacted by cascading dactyls (- u u), not heavy spondees.',
      'Solemn spondaic gravity contrasts sharply with brisk comedic banter.',
      'Vergil deliberately sculpted spondaic lines to align sonic weight with emotional meaning.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What distinguishes a «bucolic diaeresis» from a standard caesura in hexameter scansion?',
    answer: 'A word break between feet (after Foot 4) rather than inside a foot',
    distractors: [
      'A diaeresis deletes the final syllable of every noun in the line',
      'A diaeresis forces Foot 5 to become a heavy spondee every time',
      'A diaeresis occurs exclusively inside prose letters written by Pliny',
    ],
    rationale: 'When a word ending coincides cleanly with the boundary between Foot 4 and Foot 5 (a pause common in pastoral poetry), it forms a bucolic diaeresis rather than an internal-foot caesura.',
    wrongReasons: [
      'Deleting a syllable across vowel boundaries is elision, whereas diaeresis marks a foot-boundary pause.',
      'After a bucolic diaeresis, Foot 5 remains a standard crisp dactyl (- u u).',
      'Diaeresis is a metrical verse phenomenon rather than a feature of Pliny\'s prose.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Vergil\'s famous line describing the Cyclops Polyphemus—«monstrum horrendum, informe, ingens, cui lumen ademptum» (Aen. 3.658)—how do THREE jarring elisions enact the monster?',
    answer: 'Slurred, heavy colliding syllables mimic the grotesque, lumbering giant',
    distractors: [
      'Crisp, rapid dactyls portray a tiny graceful bird darting overhead',
      'Complete absence of elision creates smooth musical elegance',
      'Light rhyming endings make Polyphemus appear friendly and gentle',
    ],
    rationale: 'Stacking three harsh elisions («monstr(um) horrend(um), inform(e), ingens») amidst heavy spondees physically forces the reader\'s mouth to stumble, mirroring the blind monster\'s hulking horror.',
    wrongReasons: [
      'Heavy elided spondees enact hulking terror rather than a tiny darting bird.',
      'The line is famous precisely for having THREE harsh consecutive elisions.',
      'Unrhymed, jarring elisions evoke horror rather than gentle friendliness.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'What is a rare «spondaic line» («versus spondiacus») in Vergilian hexameter?',
    answer: 'A line featuring a spondee (- -) instead of the expected dactyl in Foot 5',
    distractors: [
      'Any normal line containing at least one spondee in Feet 1 through 4',
      'A defective seven-foot line accidentally left unedited by scribes',
      'A line containing zero long syllables from start to finish',
    ],
    rationale: 'Because Foot 5 is almost always a dactyl, placing a heavy spondee in Foot 5 (typically ending with a stately four-syllable word, often Greek) creates an extraordinary, solemn rhythmic brake.',
    wrongReasons: [
      'Spondees in Feet 1–4 are completely ordinary; only a 5th-foot spondee defines a «versus spondiacus».',
      'A spondaic line still has exactly six feet (24 morae), crafted deliberately for special gravity.',
      'Every hexameter foot opens with a long syllable; a spondee consists of TWO long syllables.',
    ],
  },

  // Topic 4.3 (7 items): Poetic Word Order (Hyperbaton, Chiasmus, Synchesis / Interlocking & Golden Line)
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In «saevasque ... iras» or «magno ... cum murmure montis» where an adjective sits far from its noun across a verse, what poetic word-order device is used?',
    answer: 'Hyperbaton (wide separation of grammatically linked words)',
    distractors: [
      'Anaphora (repeating the same opening word at consecutive clause starts)',
      'Asyndeton (dropping connecting conjunctions between parallel nouns)',
      'Litotes (affirming an idea by negating its opposite)',
    ],
    rationale: 'Inflected Latin lets poets separate modifying adjectives from their nouns across a clause or line («hyperbaton») to create suspense, pictorial enclosure, or dramatic span.',
    wrongReasons: [
      'Anaphora repeats an identical word at the beginning of successive clauses rather than separating modifiers.',
      'Asyndeton omits «et / -que» rather than stretching noun-adjective pairs apart.',
      'Litotes uses double negation (like «non ignara») rather than wide spatial word separation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Identify the word-order pattern in «litora litoribus contraria, fluctibus undas» (Aen. 4.628: noun1-noun1-adj, noun2-noun2) and the classic ABBA structure «altae moenia Romae» / «magnus amor, dolor ingens».',
    answer: 'Chiasmus (mirrored ABBA arrangement)',
    distractors: [
      'Synchesis (strict alternating ABAB interlocking word order)',
      'Tmesis (splitting a single compound word into two pieces)',
      'Zeugma (yoking two nouns to one verb in different senses)',
    ],
    rationale: 'Chiasmus (named for Greek chi, X) arranges paired grammatical parts in mirror symmetry (ABBA, e.g., adj-noun-noun-adj: «magnus amor, dolor ingens»), emphasizing contrast or collision.',
    wrongReasons: [
      'Synchesis interlocks elements in ABAB order («adj1-adj2-noun1-noun2»), not mirrored ABBA.',
      'Tmesis splits one single word apart (e.g., «circum dea fudit» = circumfudit) rather than mirroring pairs.',
      'Zeugma joins one verb to two objects in literal and figurative senses, not ABBA symmetry.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Examine «aurea purpuream subnectit fibula vestem» (Aen. 4.139: adj-A, adj-B, Verb, noun-A, noun-B). What celebrated poetic line architecture does this display?',
    answer: 'Golden Line (symmetric abVAB synchesis)',
    distractors: [
      'Spondaic line ending with two consecutive spondees in Feet 5–6',
      'Asyndetic tricolon listing three unlinked verbs in rapid series',
      'Prose periodic sentence lacking quantitative metrical feet',
    ],
    rationale: 'Framing central verb «subnectit» ("fastens") between matching adjective pairs («aurea» -> «fibula»; «purpuream» -> «vestem») in exact abVAB order creates a textbook Golden Line physically "fastening" Dido\'s cloak.',
    wrongReasons: [
      'Foot 5 «fi-bu-la» (- u u) is a crisp normal dactyl rather than a spondaic fifth foot.',
      'Only one central verb («subnectit») appears, not three unlinked verbs in tricolon.',
      'This line from Aeneid Book 4 is polished dactylic hexameter poetry, not prose.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Vergil writes «circum dea fudit» (splitting «circumfudit» around «dea») or «inque salutatum» (= insalutatumque), what vivid poetic device is operating?',
    answer: 'Tmesis (cutting a compound word open to enact surrounding or separation)',
    distractors: [
      'Onomatopoeia imitating the literal sound of rushing river water',
      'Oxymoron pairing two directly contradictory adjectives together',
      'Ecthlipsis dropping a word-final «-m» before an initial vowel',
    ],
    rationale: '«Tmesis» ("cutting") splits a compound verb or adjective around another word—here placing «dea» right inside «circum...fudit» so the goddess\'s protective mist literally wraps around Aeneas on the page!',
    wrongReasons: [
      'Splitting a compound verb is syntactic visual enactment rather than phonetic sound imitation.',
      'There is no paradoxical contradiction like "bitter sweet" inside «circum dea fudit».',
      'Ecthlipsis is metrical elision of «-Vm», unrelated to splitting a prefix from its verb root.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «totaque ... in urbe» (enclosing another phrase inside «tota ... urbe»), how does Latin poetic word order create "word picture" (iconic syntax)?',
    answer: 'The outer noun-adjective pair physically encloses the words situated inside the city',
    distractors: [
      'The separated words prove the noun and adjective do not agree in case',
      'Putting «in» between adjective and noun changes «urbe» to nominative',
      'The order prevents the reader from knowing which verb governs the clause',
    ],
    rationale: 'Iconic enclosure places «tota ... in urbe» around what happens inside the city, visually enacting physical containment right within the hexameter line.',
    wrongReasons: [
      'Both «tota» and «urbe» clearly agree in ablative feminine singular despite separation.',
      'Preposition «in» tucked between adjective and noun still governs ablative «urbe» cleanly.',
      'Clear inflectional endings keep clause governance unambiguous even with artistic word placement.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does «synchesis» (interlocking word order, ABAB) visually differ from «chiasmus» (ABBA)?',
    answer: 'Synchesis weaves matching pairs alternately (a-b-A-B); chiasmus mirrors them (a-A-B-b)',
    distractors: [
      'Synchesis occurs exclusively in prose letters; chiasmus occurs only in epic verse',
      'Synchesis deletes adjectives completely; chiasmus deletes all verbs',
      'Synchesis requires rhyming endings; chiasmus forbids repeated sounds',
    ],
    rationale: 'Tracking exact pairing order separates alternating interlocking «synchesis» (ABAB, often evoking entanglement or weaving) from symmetric mirror «chiasmus» (ABBA, often evoking confrontation or balance).',
    wrongReasons: [
      'Both figures appear across Latin poetry (and chiasmus also shines in Silver Latin prose).',
      'Both word-order patterns specifically arrange matching pairs of nouns and adjectives rather than deleting them.',
      'Neither Latin device depends on end-rhyme; both rest strictly on syntactic pair order.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «et procul: "o miseri, quae tanta insania, cives?"» (Aen. 2.42), Vergil omits the verb of speaking («clamat / inquit»). What stylistic device creates this abrupt immediacy?',
    answer: 'Ellipsis (omitting an obvious verb to plunge readers straight into Laocoön\'s cry)',
    distractors: [
      'Pleonasm (piling redundant synonymous verbs into one line)',
      'Zeugma (applying one verb simultaneously to two concrete objects)',
      'Hendiadys (expressing one single concept through two nouns joined by «et»)',
    ],
    rationale: 'Omitting «clamat» via dramatic ellipsis launches Laocoön\'s urgent shouted warning straight onto the page without slowing the narrative down.',
    wrongReasons: [
      'Pleonasm adds extra redundant words, the exact opposite of omitting an expected verb.',
      'Zeugma requires an expressed verb shared by two objects, whereas here the speaking verb is omitted.',
      'Hendiadys joins two nouns with «et» (e.g., «pateris et auro» = golden bowls) rather than dropping a verb.',
    ],
  },

  // Topic 4.4 (6 items): Figurative Language & Sound Craft (Epic Simile, Anaphora, Alliteration, Litotes, Enjambment)
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When Dido says «Non ignara mali miseris succurrere disco» (Aen. 1.630: "Not ignorant of misfortune, I learn to aid the wretched"), what figure of speech is «non ignara»?',
    answer: 'Litotes (emphatic affirmation through double negation)',
    distractors: [
      'Hyperbole (wild comedic exaggeration of Dido\'s physical height)',
      'Apostrophe (speaking directly to an inanimate mountain peak)',
      'Anaphora (repeating the same verb three times at line openings)',
    ],
    rationale: 'Negating «ignara» ("ignorant") with «non» produces poignant «litotes», underscoring how deeply and painfully Dido knows exile and suffering firsthand.',
    wrongReasons: [
      'Litotes works via understated double negation rather than wild exaggerated hyperbole.',
      'Dido speaks warmly in person to Ilioneus and the Trojans rather than addressing an absent object.',
      '«Non ignara» negates an adjective once rather than repeating opening clause words.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What is «enjambment» in Vergil\'s dactylic hexameter, and why is it such a powerful dramatic tool?',
    answer: 'Spilling syntax across a line break to spotlight the next opening word',
    distractors: [
      'Ending every sentence neatly with a period at the end of Foot 6',
      'Repeating identical initial consonants across four words inside one line',
      'Comparing two warriors to raging forest fires across ten lines',
    ],
    rationale: 'By spilling a clause over the verse boundary onto a single emphatic word at the start of the following line (before a sharp punctuation stop), Vergil creates shock, weight, or breathless urgency.',
    wrongReasons: [
      'Completing syntax cleanly at Foot 6 creates an "end-stopped" line, the opposite of enjambment.',
      'Repeating initial consonant sounds is alliteration rather than syntactic spillover across lines.',
      'An extended multi-line comparison introduced by «veluti / qualis» is an epic simile.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «pateris libamus et auro» (literally "we pour libations from bowls and gold" = "from golden bowls"), which signature Vergilian figure expresses one unified idea through two nouns linked by «et»?',
    answer: 'Hendiadys ("one through two")',
    distractors: [
      'Asyndeton (omitting «et» completely between nouns)',
      'Metonymy (replacing a king\'s name with "the crown")',
      'Synecdoche (using "keel" to signify an entire warship)',
    ],
    rationale: '«Hendiadys» (Greek *hen dia dyoin*, "one through two") splits a noun + modifier ("golden bowls") into two coordinate nouns («pateris et auro») for stately epic grandeur.',
    wrongReasons: [
      'Hendiadys explicitly uses a conjunction («et / -que»), whereas asyndeton omits conjunctions.',
      'Metonymy substitutes an associated attribute (e.g., «Bacchus» for wine) rather than pairing two coordinate nouns.',
      'Synecdoche uses a part for a whole (e.g., «carina» for ship) rather than splitting modifier and noun.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When Vergil writes «Cererem corruptam undis» ("Ceres spoiled by waves" = damp grain) or «implentur veteris Bacchi» ("they are filled with old Bacchus" = wine), which trope substitutes a deity\'s name for their domain?',
    answer: 'Metonymy',
    distractors: [
      'Anaphora',
      'Onomatopoeia',
      'Transferred epithet',
    ],
    rationale: 'Substituting «Ceres» for grain/bread, «Bacchus» for wine, or «Mars» for war is classic poetic metonymy, elevating ordinary camp rations into mythic epic diction.',
    wrongReasons: [
      'Anaphora repeats an opening word across clauses rather than substituting a god\'s name for grain or wine.',
      'Onomatopoeia mimics physical sounds rather than using divine names as cultural substitutes.',
      'Transferred epithet shifts an adjective onto a neighboring noun (e.g., "angry sword") rather than renaming grain.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What signals the start and resumption of a classic Vergilian «epic simile» (extended comparison)?',
    answer: 'Opening «veluti / qualis» paired with closing «sic / haud aliter»',
    distractors: [
      'Opening «utinam» followed by an optative wish for eternal peace',
      'Opening «num» expecting the definite answer "no" in courtroom prose',
      'Opening «postquam» followed by a brief historical date in ablative',
    ],
    rationale: 'Extended epic similes frame vivid multi-line parallels (like bustling Carthaginian bees or a wind-lashed oak) between opening «veluti / qualis» ("just as") and closing «sic / haud aliter» ("so / not otherwise").',
    wrongReasons: [
      '«Utinam» introduces an optative wish rather than an extended Homeric comparison.',
      '«Num» introduces a direct or indirect question rather than an epic simile.',
      '«Postquam» introduces a straightforward temporal clause ("after") rather than figurative comparison.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «atque altae moenia Romae» or «ibant obscuri sola sub nocte per umbram» (Aen. 6.268: literally "they went dark beneath the lonely night" — swapping "lonely" and "dark"), what striking Vergilian figure swaps expected adjectives?',
    answer: 'Transferred epithet',
    distractors: [
      'Polysyndeton',
      'Spondaic fifth foot',
      'Indirect statement',
    ],
    rationale: 'In «ibant obscuri sola sub nocte», logically the travelers are lonely («soli») and the night is dark («obscura»); swapping the adjectives via hypallage fuses the travelers\' isolation directly into the eerie Underworld gloom!',
    wrongReasons: [
      'No repeated coordinating conjunctions appear in «ibant obscuri sola sub nocte per umbram».',
      'Foot 5 «nocte per» («noc-te per» = - u u) is a standard dactyl rather than a rare spondaic fifth foot.',
      '«Ibant» is a direct imperfect indicative verb with no accusative + infinitive indirect statement.',
    ],
  },

  // Topic 4.5 (6 items): Sight-Poetry Translation, Poetic Morphology (Syncopated Forms, Greek Accusatives & Archaic Endings)
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Latin poetry, you read «tenuere» and «venere» with a plural nominative subject. How do these poetic forms map to standard prose?',
    answer: '3rd-person plural perfect active indicative («tenuerunt», «venerunt»)',
    distractors: [
      'Present active infinitives requiring a missing modal verb like «possunt»',
      '2nd-person singular passive imperatives addressing a Greek hero',
      'Ablative singular nouns borrowed from the fifth declension',
    ],
    rationale: 'Poets frequently substitute «-ere» (with long penult) for «-erunt» to fit dactylic hexameter cleanly, so «tenuere» means "they held" and «venere» means "they came."',
    wrongReasons: [
      'Reading «-ere» mechanically as an infinitive is the #1 sight-poetry parsing trap—always check the subject and perfect stem!',
      'Second-person passive imperatives end in «-re» built on the present stem («sequere»), never the perfect stem.',
      'Fifth-declension ablative singular ends in «-e» on a noun stem, whereas «tenu-» and «ven-» are verbal perfect stems.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «os umerosque deo similis» (Aen. 1.589: Aeneas revealed to Dido), what grammatical construction is «os umerosque»?',
    answer: 'Accusative of respect (Greek accusative) — "like a god in face and shoulders"',
    distractors: [
      'Direct objects of an active verb meaning Aeneas touched a statue\'s face',
      'Nominative plural subjects of a missing plural verb of motion',
      'Ablative of separation showing Aeneas walked away from the deity',
    ],
    rationale: 'Imitating Greek epic idiom, Latin poets pair an adjective or passive participle («similis») with an accusative specifying the body part or feature affected ("with respect to face and shoulders").',
    wrongReasons: [
      'No active transitive verb governs «os umerosque»; they specify respect for the adjective «similis».',
      '«Umeros» is unmistakably accusative masculine plural («-os»), never nominative.',
      'Ablative plural would appear as «umeris», whereas «umeros» is unambiguously accusative plural.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In sight poetry, you encounter the forms «Aenean», «Hectora», and «Didon». Why do these endings differ from standard 1st- and 3rd-declension Latin accusatives?',
    answer: 'Poets keep Greek accusative singular endings («-an», «-a») on mythic names',
    distractors: [
      'They are nominative plural forms referring to entire Trojan armies',
      'They are indeclinable Latin adverbs describing direction of wind',
      'They are future passive participles agreeing with «arma»',
    ],
    rationale: 'To preserve authentic Homeric resonance and metrical elegance, Vergil and Ovid regularly decline Greek hero names with Greek accusative endings («Aenean», «Hectora», «cratera»).',
    wrongReasons: [
      'All three are singular accusative direct objects of individual heroes rather than plural armies.',
      'They are declined proper names of central epic figures, not adverbs.',
      'Future passive participles (gerundives) carry «-nd-», completely absent from mythic names.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When a line of Latin verse reads simply «Sic fatus» or «Haec ubi dicta», what word has the poet omitted via standard poetic ellipsis?',
    answer: 'A form of «esse» («Sic fatus [est]»; «Haec ubi dicta [sunt]»)',
    distractors: [
      'A subordinating conjunction «ut» turning the phrase into a purpose clause',
      'A negative adverb «non» reversing the speaker\'s statement',
      'A vocative noun naming Emperor Trajan as the addressee',
    ],
    rationale: 'Poets routinely omit «est» or «sunt» with perfect participles («fatus [est]» = "having spoken / thus he spoke"; «dicta [sunt]» = "when these words had been spoken") to maintain brisk epic pace.',
    wrongReasons: [
      'No subjunctive verb appears; supplying «est/sunt» yields a complete indicative verb phrase.',
      'Ellipsis never silently drops a negation like «non» that would invert the meaning.',
      'Supplying the missing copula «esse» completes the predicate without inserting an unmentioned addressee.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Vergil\'s phrase «divum pater atque hominum rex» (Aen. 1.65) and «Danaum insidias», what case and number are «divum» and «Danaum»?',
    answer: 'Archaic/poetic genitive plural («divorum», «Danaorum»)',
    distractors: [
      'Accusative singular neuter nouns serving as direct objects',
      'Vocative singular names addressing one Greek soldier directly',
      'Dative plural forms governed by the adjective «rex»',
    ],
    rationale: 'In epic diction, 2nd-declension nouns frequently use the older shorter genitive plural «-um» instead of «-orum» («divum» = of the gods; «Danaum» = of the Greeks), adding solemn archaic weight.',
    wrongReasons: [
      'Paired parallel with «hominum» ("of humans") and modifying «pater» ("father") and «insidias» ("tricks"), both are clearly genitive plural.',
      'Vocative singular of 2nd-declension «-us» nouns ends in «-e», not «-um».',
      'Second-declension dative plural ends in «-is» («divis», «Danais»), not «-um».',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-2', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In sight poetry, you see «dixti» (= dixisti) and «noras» (= noveras). What morphological contraction is occurring?',
    answer: 'Syncope (dropping internal «-is-» or «-ve-» syllables for metrical fit)',
    distractors: [
      'Conversion of active verbs into deponent passive forms',
      'Shift from indicative mood into present passive imperative',
      'Creation of brand-new unrelated verbs with opposite definitions',
    ],
    rationale: 'Poetic syncope trims weak internal syllables in perfect-system forms («noveras» -> «noras», «amavisse» -> «amasse», «dixisti» -> «dixti») without altering tense, mood, or meaning.',
    wrongReasons: [
      'Syncopated forms remain strictly active in voice rather than becoming deponent.',
      '«Dixti» (2sg perfect) and «noras» (2sg pluperfect) stay firmly in the indicative mood.',
      'Syncope simply shortens pronunciation for meter while keeping exact lexical meaning intact.',
    ],
  },
];

module.exports = { LATIN_ITEMS_U3_U4 };

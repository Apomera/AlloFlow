#!/usr/bin/env node
'use strict';

// 67 Original Text-Accessible AP Latin (Revised 2025/2026 CED) Items:
// Unit 5: Vergil's Aeneid (Books 1 & 2) — Pietas, Fate & the Fall of Troy (33 items: 5.1=7, 5.2=7, 5.3=7, 5.4=6, 5.5=6)
// Unit 6: Vergil's Aeneid (Books 4, 6 & 12) — Duty, Underworld & Roman Destiny (34 items: 6.1=7, 6.2=7, 6.3=7, 6.4=7, 6.5=6)

const LATIN_ITEMS_U5_U6 = [
  // ===================== UNIT 5: VERGIL'S AENEID (BOOKS 1 & 2) (33 items) =====================
  // Topic 5.1 (7 items): Epic Proem (Arma virumque cano), Juno's Wrath (Ira) & Divine Machinery (Book 1)
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What literary program does Vergil announce in the first three words of the Aeneid, «Arma virumque cano» ("I sing of arms and the man")?',
    answer: 'Fusing the Iliad\'s war («arma») and Odyssey\'s wanderer («virum») into Rome\'s epic',
    distractors: [
      'Rejecting Homer completely in favor of Pliny\'s epistolary prose style',
      'Promising a comedic satire mocking Roman military armor and shields',
      'Announcing a historical biography strictly about Emperor Augustus\'s childhood',
    ],
    rationale: 'Opening with «Arma» (Books 7–12, war in Latium) and «virum» (Books 1–6, Aeneas\'s wanderings), Vergil boldly synthesizes both Homeric epics—and uses personal «cano» ("I sing") to claim Roman poetic authority.',
    wrongReasons: [
      'Vergil wrote a century before Pliny and directly engages Homeric epic tradition rather than rejecting it.',
      'The Aeneid is Rome\'s solemn national epic rather than a lighthearted satire on armor.',
      'While prophesying Augustus, the narrative centers on Trojan exile Aeneas founding the Roman race.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Aeneid Book 1, what double set of motives fuels Juno\'s unforgiving wrath («saevae memorem Iunonis ob iram») against the Trojans?',
    answer: 'Fear for her beloved Carthage\'s future doom PLUS old wounds (Judgment of Paris, Ganymede)',
    distractors: [
      'Anger that Aeneas refused to marry her daughter Proserpina in Sicily',
      'Gratitude toward the Greeks for saving her favorite temple in Rome',
      'A brief passing misunderstanding that Juno immediately forgets after line 50',
    ],
    rationale: 'Vergil layers geopolitical fear (Carthage fated to be overturned by Roman descendants of Troy) atop deeply personal mythic grievances (Paris awarding the golden apple to Venus; Jupiter honoring Trojan Ganymede).',
    wrongReasons: [
      'Proserpina is Ceres\'s daughter, not Juno\'s, and no marriage proposal occurred in Sicily.',
      'Carthage—not Rome—was Juno\'s dearest city («quam Iuno fertur terris magis omnibus unam... coluisse»).',
      'Calling her anger «memorem» ("unforgetting/mindful") highlights how enduring and implacable Juno\'s wrath remains.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'At the close of the proem (1.11), Vergil asks the Muse in bewildered sorrow: «Tantaene animis caelestibus irae?» ("Are there such great angers in heavenly minds?"). What thematic question does this pose?',
    answer: 'Why an innocent, pious hero must endure cruel divine wrath to fulfill destiny',
    distractors: [
      'Whether the Roman gods ever existed in Mediterranean mythology',
      'Why Aeneas angrily attacked Juno\'s sacred temple at the start of Book 1',
      'Whether storms in the Mediterranean occur more often in winter than summer',
    ],
    rationale: 'Questioning how «insignem pietate virum» (a man renowned for devotion) can suffer so grievously under divine «ira» frames the Aeneid\'s central problem of justice, suffering, and fate.',
    wrongReasons: [
      'Vergil\'s epic fully accepts the active presence of gods while interrogating the moral cost of their passions.',
      'Aeneas is introduced as pious and innocent of offense against Juno, making her wrath all the more troubling.',
      'The exclamation probes divine morality and human suffering rather than seasonal meteorology.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why does Vergil close his Book 1 proem with the memorable concluding line «Tantae molis erat Romanam condere gentem» (1.33)?',
    answer: 'To underscore the monumental toil and sacrifice required to found the Roman race',
    distractors: [
      'To joke lightly that building Rome took barely a single peaceful afternoon',
      'To announce that Aeneas abandoned his mission and sailed back to Asia',
      'To praise Carthage\'s rapid construction over Rome\'s slow decay',
    ],
    rationale: 'Weighty spondaic rhythm and «tantae molis» ("of so great a burden/effort") summarize the entire epic\'s gravity: Rome\'s birth demanded immense endurance and loss.',
    wrongReasons: [
      '«Tantae molis» emphasizes staggering burden and labor, the exact opposite of effortless ease.',
      'Aeneas presses onward toward Italy despite Juno\'s relentless storms and obstacles.',
      'The line explicitly honors the weighty founding of the Roman people («Romanam gentem»).',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Juno confronts King Aeolus in Book 1 to unleash the trapped winds against Aeneas\'s ships, how does she persuade him?',
    answer: 'By flattering his power and bribing him with the beautiful nymph Deiopea in marriage',
    distractors: [
      'By presenting a signed decree from Jupiter ordering the Trojans drowned',
      'By threatening to destroy Aeolus\'s mountain cavern with Neptune\'s trident',
      'By offering him gold coins stolen from Dido\'s Carthaginian treasury',
    ],
    rationale: 'Unable to overturn Fate openly, Juno works covertly—reminding Aeolus that she secured his kingship over winds and bribing him with the nymph Deiopea, showcasing unruly passion corrupting cosmic order.',
    wrongReasons: [
      'Jupiter explicitly supports Aeneas\'s destined voyage and never authorized Juno\'s unauthorized storm.',
      'Neptune—not Juno—wields the trident, and Neptune later rebukes Aeolus angrily for trespassing on the sea.',
      'Juno offers the sea-nymph Deiopea rather than Carthaginian treasury gold.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Book 1, Vergil invokes the Muse at line 8 («Musa, mihi causas memora...») AFTER opening with «Arma virumque cano» at line 1. How does this subtly modify Homer\'s openings?',
    answer: 'Placing «cano» first foregrounds Vergil\'s own poetic voice before asking the Muse for causes',
    distractors: [
      'It omits the Muse altogether from the entire twelve-book Aeneid',
      'It copies the exact Greek word order of the Odyssey\'s first line without change',
      'It asks the Muse solely to list the names of Greek ships at Troy',
    ],
    rationale: 'Whereas Homer commands the Muse in line 1 ("Sing, Goddess..."), Vergil claims first-person authorship with «cano» ("I sing") and turns to the Muse at line 8 specifically for the deeper moral «causas» of Juno\'s rage.',
    wrongReasons: [
      'Vergil invokes the Muse explicitly at line 8 (and again at the start of Book 7\'s war half).',
      'Delaying the Muse invocation to line 8 after «cano» is a deliberate Roman variation on Homer.',
      'Vergil asks for the causes («causas») of divine anger and suffering rather than a catalog of Greek ships.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'What relationship between «Fatum» (Fate) and the Olympian gods emerges across Aeneid Book 1?',
    answer: 'Fate rules supreme; Juno delays and wounds, while Jupiter reveals destiny',
    distractors: [
      'Juno easily rewrites Fate whenever she offers bribes to lesser wind deities',
      'Fate controls only minor mortals while Olympian gods act with zero limits',
      'Jupiter is completely unaware of Rome\'s future until Venus informs him',
    ],
    rationale: 'Even mighty Juno admits «quippe vetor fatis» ("I am barred by the Fates"); Jupiter unrolls fate\'s scrolls («volvens fatorum arcana») showing that Roman destiny is immovable despite painful detours.',
    wrongReasons: [
      'Juno\'s bribery of Aeolus delays Aeneas onto Africa\'s shore yet cannot prevent his eventual arrival in Italy.',
      'Even the Olympians—including Juno and Venus—operate beneath the immovable arc of «Fatum».',
      'Jupiter reassures an anxious Venus calmly because he already knows Fate\'s unshaken decree («manent immota tuorum fata»).',
    ],
  },

  // Topic 5.2 (7 items): Storm at Sea, Neptune's Calm (Statesman Simile) & Jupiter's Prophecy (Book 1)
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What is Aeneas\'s very FIRST reaction when we meet him amid the raging storm in Aeneid 1.92–101?',
    answer: 'He shudders in terror and wishes he had died honorably at Troy',
    distractors: [
      'He laughs boldly at the giant waves and dives fearlessly into the surf',
      'He curses Jupiter loudly and vows never to set foot on Italian soil',
      'He sleeps soundly below deck while his sailors steer calmly to shore',
    ],
    rationale: 'Vergil introduces Aeneas vulnerably—shuddering in terror («solvuntur frigore membra») and longing for a glorious Homeric death beside Sarpedon and Hector rather than drowning namelessly at sea.',
    wrongReasons: [
      'Aeneas is terrified rather than laughing boldly; his humanity makes his later Stoic leadership meaningful.',
      'Ever «pius», Aeneas raises his palms to the stars in anguish without cursing Jupiter or abandoning destiny.',
      'Aeneas is wide awake on deck confronting the storm\'s fury alongside his terrified fleet.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Neptune breaks off his furious rebuke of the trespassing winds mid-sentence—«Quos ego—sed motos praestat componere fluctus» (1.135)—what rhetorical device expresses his sudden self-restraint?',
    answer: 'Aposiopesis (breaking off mid-sentence to choose calm duty over wrath)',
    distractors: [
      'Hendiadys (joining two matching nouns with «et» to express one image)',
      'Polysyndeton (stacking repeated conjunctions to slow down the threat)',
      'Litotes (affirming Neptune\'s fury through subtle double negation)',
    ],
    rationale: 'Breaking off the angry threat «Quos ego—» ("Whom I [would punish]—but it is better first to calm the roused waves!") via «aposiopesis» visually enacts rational Roman self-control triumphing over «ira».',
    wrongReasons: [
      'Hendiadys links two nouns with «et», whereas «Quos ego—» cuts a spoken clause sharply in half.',
      'No chain of repeated conjunctions appears inside Neptune\'s brisk interrupted warning.',
      'Neptune interrupts a fierce threat abruptly rather than using double-negative understatement.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Aeneid 1.148–153, Vergil compares Neptune calming the stormy waves to a respected citizen («pietate gravem ac meritis») quieting a stone-throwing mob with words. What political memory would this evoke for Vergil\'s Augustan audience?',
    answer: 'A century of bloody Roman civil-war riots finally stilled by legitimate civic authority',
    distractors: [
      'Peaceful Athenian philosophical debates inside Plato\'s garden academy',
      'Pliny the Elder\'s scientific expedition to Mount Vesuvius a century later',
      'Carthaginian merchant sailors peacefully unloading grain at Ostia',
    ],
    rationale: 'Having lived through decades of late Republican street riots and civil wars, Vergil\'s readers recognized «pietate gravem» calming «furor» as the longed-for ideal of Augustan civic order restoring peace.',
    wrongReasons: [
      'Firebrands and flying stones («iamque faces et saxa volant») evoke Roman political street riots, not peaceful academies.',
      'Vergil died a century before Vesuvius erupted in 79 CE.',
      'The simile depicts an enraged urban crowd («ignobile vulgus») quelled by a revered Roman statesman, not peaceful grain unloading.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'After reaching the Libyan shore with only seven surviving ships, Aeneas rallies his exhausted crew (1.198–209) with «forsan et haec olim meminisse iuvabit» ("perhaps one day it will help to remember even these things"). What inner truth does Vergil reveal right after his speech?',
    answer: 'He feigns hope on his face while burying deep private anguish in his heart',
    distractors: [
      'He secretly believes the Trojans will never reach Italy and plans to stay',
      'He genuinely feels cheerful and untroubled by the loss of thirteen ships',
      'He mocks his men privately for crying over their missing companions',
    ],
    rationale: 'Vergil\'s poignant aside «spem vultu simulat, premit altum corde dolorem» (1.209) reveals the heavy emotional price of leadership: projecting steady hope externally while carrying sorrow alone.',
    wrongReasons: [
      'Aeneas explicitly reminds his crew that the fates show peaceful seats in Latium («tendimus in Latium»).',
      'Line 209 explicitly states he is sick with huge cares («curis ingentibus aeger»), not genuinely untroubled.',
      'Aeneas shares food and mourns missing friends («amissos longo socios sermone requirunt») with deep compassion.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When Venus tearfully complains to Jupiter that pious Aeneas is still blocked from Italy (1.227–253), what grand historical prophecy does Jupiter unveil in response?',
    answer: 'Aeneas -> Ascanius -> Romulus -> Caesar and Augustus\'s «imperium sine fine»',
    distractors: [
      'Aeneas will return to rebuild Troy in Asia Minor and abandon Italy forever',
      'Carthage will conquer Rome and rule the Mediterranean without end',
      'Juno will banish both Aeneas and Venus permanently to the Underworld',
    ],
    rationale: 'Jupiter unrolls Rome\'s entire destined timeline: three years for Aeneas in Lavinium, thirty for Ascanius/Iulus at Alba Longa, three hundred until twin Romulus founds Rome, culminating in boundless empire («imperium sine fine») and Augustan peace.',
    wrongReasons: [
      'Fate decrees a new Roman destiny in Italy rather than rebuilding old Troy in Asia.',
      'Jupiter promises Rome—not Carthage—boundless dominion and even predicts Juno will eventually favor the Romans.',
      'Jupiter affirms Venus\'s descendants will triumph rather than banishing Aeneas.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Jupiter\'s Book 1 prophecy end (1.291–296), visually symbolizing the Augustan Peace (Pax Romana)?',
    answer: 'War\'s Gates close tightly with «Furor impius» bound in chains inside',
    distractors: [
      'Roman legions burn every city in Greece and Egypt to the ground',
      'Neptune floods the entire Italian peninsula to punish rebellious winds',
      'Aeneas marries Dido and rules peacefully from Carthage\'s citadel',
    ],
    rationale: 'Shutting the iron Gates of War (Temple of Janus) over chained, foaming «Furor impius» creates an unforgettable Augustan emblem of peace—yet note «Furor» is BOUND, not dead, foreshadowing Book 12!',
    wrongReasons: [
      'Jupiter envisions harsh ages softening («aspera tum positis mitescent saecula bellis»), not endless burning.',
      'The closing image depicts peaceful civic law (Fides, Vesta, Quirinus with Remus), not catastrophic flooding.',
      'Carthage is a tragic detour; Jupiter\'s prophecy culminates squarely in Augustan Rome.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why is Jupiter\'s image of «Furor impius» still growling terribly with bloody mouth («fremet horridus ore cruento») inside its chains (1.296) subtly ominous?',
    answer: 'It implies destructive rage is restrained by law and vigilance, never permanently extinguished',
    distractors: [
      'It proves Jupiter made a factual mistake about the spelling of the Temple of Janus',
      'It guarantees that Aeneas will never feel anger at any moment in Books 2–12',
      'It refers exclusively to Greek ships burning on the beach at Troy',
    ],
    rationale: 'Leaving «Furor» alive and roaring behind chains subtly anticipates the recurring outbreaks of passion and wrath throughout the Aeneid—including Aeneas\'s own «furiis accensus et ira» at the end of Book 12.',
    wrongReasons: [
      'The vivid bloody imagery is deliberate poetic tension rather than an architectural error.',
      'Aeneas himself struggles repeatedly with battle-furor in Book 2, Book 10, and Book 12.',
      '«Furor impius» explicitly symbolizes Rome\'s own devastating civil wars («impius» = violating kinship/pietas).',
    ],
  },

  // Topic 5.3 (7 items): Arrival at Carthage, Dido as Leader (Dux femina facti), Temple Murals & Banquet (Book 1)
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Disguised as a Tyrian huntress in Book 1, Venus summarizes Dido\'s remarkable escape from Tyre and founding of Carthage in three famous words: «dux femina facti» (1.364). What does this phrase emphasize?',
    answer: 'Dido\'s courage and leadership as founder ("a woman led the deed")',
    distractors: [
      'That Dido relied entirely on her brother Pygmalion to build Carthage\'s walls',
      'That Venus despised Dido for attempting to rule an African city',
      'That Aeneas had already founded Carthage twenty years before Dido arrived',
    ],
    rationale: '«Dux femina facti» spotlights Dido as Aeneas\'s true heroic equal—a courageous exile who rescued her people from tyranny, bought land shrewdly, and built a thriving city.',
    wrongReasons: [
      'Dido fled her greedy brother Pygmalion after he murdered her husband Sychaeus for gold.',
      'Venus\'s narration emphasizes genuine respect for Dido\'s decisive leadership before tragic divine meddling.',
      'Aeneas arrives as a shipwrecked newcomer marveling at Dido\'s already rising citadel.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Looking down from a hill onto bustling Carthage (1.430–436), Vergil compares the Carthaginian builders to summer bees storing honey. What emotional response does this trigger in Aeneas?',
    answer: 'Wistful longing («O fortunati...») since his own city remains unbuilt',
    distractors: [
      'Furious jealousy driving him to burn Carthage\'s harbor immediately',
      'Contempt for organized civic architecture, law courts, and theaters',
      'Relief that he can retire permanently without ever sailing to Italy',
    ],
    rationale: 'The industrious bee simile frames Carthage as an admirable, well-ordered Roman-style commonwealth—deepening Aeneas\'s poignant envy («O fortunati!») as a still-homeless wanderer.',
    wrongReasons: [
      'Aeneas gazes in admiration and longing rather than attacking Carthage\'s builders.',
      'The rising walls, senate, laws, and theater mirror the very civic ideals Aeneas yearns to build.',
      'His wistful cry highlights how desperately he longs for his own promised walls in Italy.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Viewing Troy\'s tragic battles painted inside Carthage\'s temple (1.462), Aeneas weeps: «sunt lacrimae rerum et mentem mortalia tangunt.» What does this famous line convey?',
    answer: 'Human suffering evokes universal tears and mortal fortunes touch compassionate hearts',
    distractors: [
      'Only Trojan soldiers are capable of crying over military victories',
      'Carthaginian artists painted the murals poorly without realistic emotion',
      'Immortal gods weep constantly because they fear dying like mortals',
    ],
    rationale: 'Literally "there are tears for things [or of things], and mortal matters touch the mind," Aeneas\'s line captures Vergil\'s profound compassion for human tragedy—even amid the irony of Juno\'s temple.',
    wrongReasons: [
      'Aeneas takes comfort precisely in believing foreign Carthaginians share empathy for human sorrow.',
      'The vivid murals move Aeneas to tears precisely because their artistry feels so lifelike.',
      '«Mortalia» emphasizes fragile human mortality and compassion, not immortal gods fearing death.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Dido enters Juno\'s temple to administer justice (1.498–504), Vergil compares her to Diana leading mountain dances. What visual and thematic effect does this simile create?',
    answer: 'It highlights Dido\'s regal radiance and dignity before fatal love strikes',
    distractors: [
      'It mocks Dido as immature and unfit to govern Carthaginian citizens',
      'It shows Dido preparing to hunt down the shipwrecked Trojans with arrows',
      'It proves Dido is secretly an immortal Olympian goddess rather than human',
    ],
    rationale: 'Echoing Homer\'s Nausicaa simile, comparing Dido to tall, radiant Diana accentuates her chaste majesty («pulcherrima Dido») and poised authority—making her later Book 4 unraveling far more tragic.',
    wrongReasons: [
      'Right after the simile, Vergil depicts Dido issuing fair laws and assigning labor ably («iura dabat legesque»).',
      'Dido immediately grants the Trojans generous refuge and equal citizenship rather than hunting them.',
      'Dido is fully mortal; the simile highlights her noble stature rather than claiming divine nature.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does Dido welcome the Trojan spokesman Ilioneus even BEFORE Aeneas steps out of Venus\'s protective mist?',
    answer: 'With generous aid to sail on or equal citizenship in Carthage',
    distractors: [
      'By imprisoning the Trojans until they surrender their sacred household gods',
      'By refusing hospitality until Venus secretly shoots her with Cupid\'s arrow',
      'By demanding half of Troy\'s surviving ships as an entry tariff',
    ],
    rationale: 'Dido\'s unconditional royal hospitality—pledging zero distinction between Trojan and Tyrian—proves her natural magnanimity prior to any divine intervention by Cupid.',
    wrongReasons: [
      'Dido apologizes graciously for harsh coastal guards and welcomes the Trojans warmly into her palace.',
      'Her generous offer to Ilioneus happens BEFORE Cupid even arrives at the banquet.',
      'She offers supplies and escort freely («auxilio tutos dimittam opibusque iuvabo») rather than exacting tariffs.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why does Venus send Cupid disguised as Aeneas\'s son Ascanius to Dido\'s banquet at the end of Book 1 (1.657–722)?',
    answer: 'Fearing Juno\'s traps, Venus ignites Dido\'s passion—unleashing fatal love',
    distractors: [
      'To warn Dido honestly that Aeneas must leave Africa within three days',
      'Because the real Ascanius had drowned during the Book 1 sea storm',
      'To persuade Dido to abandon Carthage and sail to Greece with Venus',
    ],
    rationale: 'Distrusting Juno\'s «hospitia» (hospitality), Venus protects her son ruthlessly by having Cupid sit on Dido\'s lap, erasing Sychaeus\'s memory and breathing hidden fire/poison («occultum inspires ignem fallasque veneno») into the unsuspecting queen.',
    wrongReasons: [
      'Venus uses covert deception rather than honest warning, leaving Dido tragically «inscia» (unknowing).',
      'Venus safely lulls the real Ascanius to sleep in fragrant Idalian groves on Cyprus during the banquet.',
      'Venus seeks short-term shelter for Aeneas in Carthage rather than relocating Dido to Greece.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How does Book 1 conclude at the royal banquet (1.748–756)?',
    answer: '«Infelix Dido» falls deeply in love and asks Aeneas to recount Troy\'s fall',
    distractors: [
      'Aeneas immediately sets sail at midnight without answering Dido\'s questions',
      'Carthaginian soldiers storm the banquet hall to capture Trojan ships',
      'Jupiter sends a thunderbolt destroying Dido\'s palace before dinner ends',
    ],
    rationale: 'Vergil calls Dido «infelix» (doomed/ill-fated) as she drinks long draughts of love («longumque bibebat amorem») and prompts Aeneas\'s great first-person flashback across Books 2 and 3.',
    wrongReasons: [
      'Aeneas stays to narrate Books 2 and 3 throughout the banquet night rather than sailing immediately.',
      'The banquet is peaceful and lavish, featuring bard Iopas\'s cosmological song.',
      'No thunderbolt strikes the banquet; the catastrophe unfolds psychologically in Book 4.',
    ],
  },

  // Topic 5.4 (6 items): The Wooden Horse, Laocoön, Sinon's Deception & Rhetorical Persuasion (Book 2)
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Aeneid 2.49, what famous warning does the priest Laocoön shout as he rushes down from Troy\'s citadel toward the Wooden Horse?',
    answer: '«Quidquid id est, timeo Danaos et dona ferentis» ("I fear Greeks even bearing gifts")',
    distractors: [
      '«Arma virumque cano» ("I sing of arms and the exiled Trojan hero")',
      '«Parcere subiectis et debellare superbos» ("Spare the conquered and crush the proud")',
      '«Forsan et haec olim meminisse iuvabit» ("Perhaps it will help to remember this")',
    ],
    rationale: 'Laocoön shrewdly warns the Trojans against trusting any Greek "gift" («et dona ferentis», where «et» = "even") and drives a heavy spear into the horse\'s curved wooden belly, making its hollow cavern groan.',
    wrongReasons: [
      '«Arma virumque cano» is Vergil\'s opening line of Book 1, not Laocoön\'s Book 2 speech.',
      '«Parcere subiectis» is Anchises\'s Underworld mandate in Book 6, not Laocoön\'s warning.',
      '«Forsan et haec» is Aeneas\'s comforting speech to shipwrecked sailors in Book 1.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does the Greek agent Sinon manipulate the Trojans\' finest moral traits in Aeneid Book 2 (2.57–198)?',
    answer: 'With feigned tears and false oaths, he turns Trojan pity into a weapon',
    distractors: [
      'By bribing Trojan guards with chests of Mycenaean silver coins',
      'By hypnotizing King Priam with a magical golden wand from Circe',
      'By telling the blunt truth that Greek soldiers sit armed inside the horse',
    ],
    rationale: 'Aeneas bitterly recalls that Troy—unconquered by ten years of Greek warfare—fell to «insidiis periurique arte Sinonis» (2.195): Sinon\'s masterclass in pathetic rhetoric exploiting Trojan compassion.',
    wrongReasons: [
      'Sinon arrives seemingly bound and penniless, conquering Trojan minds through rhetoric rather than silver bribes.',
      'No magical wand is used; Sinon\'s weapon is purely psychological and rhetorical craft.',
      'Sinon lies convincingly that the huge horse is a sacred offering to Minerva too tall to fit through Troy\'s gates.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'According to Sinon\'s clever lie, why did the Greeks build the Wooden Horse so enormously huge?',
    answer: 'So Troy could not wheel it inside and gain Minerva\'s protection',
    distractors: [
      'Because Greek carpenters ran out of small saws on the island of Tenedos',
      'To use it as a permanent lighthouse guiding Roman ships to Italy',
      'So Trojan children could climb inside and play safely on the beach',
    ],
    rationale: 'Through brilliant reverse psychology, Sinon claims the Greeks deliberately made the horse too massive for Troy\'s gates lest Troy gain Minerva\'s blessing—baiting the Trojans to tear down their own sacred wall!',
    wrongReasons: [
      'Sinon\'s lie is a calculated strategic trap rather than an excuse about missing carpentry saws.',
      'Neither Sinon nor the Greeks mention Roman ships or lighthouses in his Book 2 speech.',
      'His story frames the giant horse as a solemn religious atonement to Minerva, not a beach toy.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Vergil\'s sensory imagery in the Laocoön serpent episode (2.199–227) heighten tragic horror?',
    answer: 'Hissing crests and a wounded-bull simile link priest and Troy in sacrifice',
    distractors: [
      'Playful aquatic imagery portraying harmless dolphins swimming beside the shore',
      'Brief two-word dismissal skipping over the serpents\' arrival completely',
      'Humorous commentary showing Laocoön escaping unscathed into the sea',
    ],
    rationale: 'Comparing Laocoön\'s dying screams to a mangled sacrificial bull («saucius taurus») symbolically makes the priest—strangled at his own altar—the first sacrificial victim of doomed Troy.',
    wrongReasons: [
      'Fiery bloodshot eyes and twin coils crushing father and sons evoke chilling horror, never playful dolphins.',
      'Vergil devotes nearly thirty vivid, unforgettable hexameter lines to the twin serpents from Tenedos.',
      'Laocoön and both of his young sons perish tragically while trying to free one another.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Even as the Trojans drag the Wooden Horse through their breached wall, what ominous signs do they tragically ignore (2.238–249)?',
    answer: 'It stalls four times with clashing arms inside while Cassandra goes unbelieved',
    distractors: [
      'Greek warships sail straight back to Athens permanently leaving zero men behind',
      'Hector arrives alive at the gate to welcome the wooden offering gladly',
      'Neptune lifts the horse gently over the citadel wall without touching stone',
    ],
    rationale: 'Four ominous stumbles at the threshold («quater ipso in limine portae»), audible clashing armor inside its belly, and cursed prophetess Cassandra\'s warnings all fail against blind «furor» («caeci furore», 2.244).',
    wrongReasons: [
      'The Greek fleet hid silently behind nearby Tenedos waiting for Sinon\'s fire signal by night.',
      'Hector had already been slain by Achilles and appears later only as a bloodied ghost in Aeneas\'s dream.',
      'The Trojans themselves laboriously cut through their own walls and rolled the horse inside.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Why does Aeneas tell Dido «et, si fata deum, si mens non laeva fuisset, impulerat ferro Argolicas foedare latebras, Troiaque nunc staret» (2.54–56)?',
    answer: 'To frame Troy\'s fall as a tragic intersection of inescapable Fate and human blindness',
    distractors: [
      'To brag cheerfully that Troy\'s walls still stand intact across the sea today',
      'To blame Laocoön personally for refusing to throw a spear at the horse',
      'To claim that divine Fate played zero role in the Greeks\' victory',
    ],
    rationale: 'Pairing «si fata deum» (divine destiny) with «si mens non laeva» (human clouded judgment) inside a poignant counterfactual («Troiaque nunc staret» = "and Troy would now be standing") deepens Book 2\'s tragic pathos.',
    wrongReasons: [
      'Imperfect subjunctive «staret» is present contrary-to-fact—Troy lies in ashes rather than still standing.',
      'Laocoön heroically threw his spear; Aeneas laments that fate and blindness stopped them from breaking it open.',
      'Explicitly naming «fata deum» places divine destiny right beside human misjudgment.',
    ],
  },

  // Topic 5.5 (6 items): Fall of Troy, Hector's Ghost, Priam's Death, Anchises & Aeneas's Transformation (Book 2)
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Appearing bloodied and dust-stained in Aeneas\'s dream as Greeks pour into Troy (2.268–297), what sacred mission does Hector\'s ghost entrust to Aeneas?',
    answer: 'Flee burning Troy, carry its household gods («Penates»), and seek grand new walls across the sea',
    distractors: [
      'Die fighting desperately beside Priam\'s burning palace until no Trojan survives',
      'Surrender Troy\'s sacred Penates immediately to Menelaus and Agamemnon',
      'Sail straight to Carthage to marry Queen Dido and remain in Africa',
    ],
    rationale: 'Hector\'s ghost solemnly declares Troy cannot be saved by arms («si Pergama dextra defendi possent...») and hands Aeneas the sacred «Penates»—passing the baton from Homeric warfare to Roman founding.',
    wrongReasons: [
      'Hector explicitly commands «Heu fuge, nate dea!» ("Flee!") rather than urging suicidal last-stand death.',
      'Hector entrusts the Penates to Aeneas to rescue and safeguard, never to surrender to the Greeks.',
      'Hector prophesies great new walls across the sea without mentioning Carthage or Dido.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Immediately after waking from Hector\'s urgent command to flee (2.314–317), how does Aeneas ACTUALLY behave—and what does this reveal about his character arc?',
    answer: 'He seizes arms in mad rage («arma amens capio»), showing he has not yet outgrown Homeric «furor»',
    distractors: [
      'He calmly packs the Penates and sails cleanly out of Troy without drawing a sword',
      'He immediately negotiates a peaceful surrender treaty with Pyrrhus',
      'He blames Hector\'s ghost for lying and goes back to sleep until dawn',
    ],
    rationale: 'Admitting «furor iraque mentem praecipitant, pulchrumque mori succurrit in armis», Aeneas instinctively defaults to suicidal Homeric battle-rage before Venus and omens teach him higher Roman «pietas».',
    wrongReasons: [
      'Aeneas spends half of Book 2 plunging recklessly through burning streets before finally returning home to Anchises.',
      'Aeneas fights fiercely against the Greeks and witnesses Pyrrhus\'s atrocities rather than signing a truce.',
      'Climbing the roof to see Troy ablaze drives him into desperate battle rather than back to sleep.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Pyrrhus (Neoptolemus) slaughters aged King Priam right at his household altar—leaving him a headless trunk on the shore («iacet ingens litore truncus, avulsumque umeris caput et sine nomine corpus», 2.557–558)—what recent Roman historical tragedy echoed in Vergil\'s lines?',
    answer: 'The beheading of Pompey left nameless on Egypt\'s shore (48 BCE)',
    distractors: [
      'The peaceful retirement of Cincinnatus returning to his small Roman farm',
      'The coronation of Emperor Trajan in the Roman Senate a century later',
      'The building of the Appian Way linking Rome to southern Italy',
    ],
    rationale: 'Roman readers immediately heard Pompey the Great—once ruler of Asia, beheaded and abandoned on Egypt\'s shore—in Priam\'s headless «ingens litore truncus», linking Troy\'s sacrilegious ruin to Rome\'s civil wars.',
    wrongReasons: [
      'Priam\'s brutal desecration at an altar evokes tragic civil-war murder, not peaceful agrarian retirement.',
      'Emperor Trajan ruled more than a century after Vergil composed the Aeneid.',
      'Highway engineering has zero resonance with a fallen king\'s beheaded corpse on a shore.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Book 2 (2.634–704), why does elderly Anchises initially refuse to leave Troy, and what twin divine omens finally change his mind?',
    answer: 'He vows to die at Troy until a flame on Ascanius and a comet change his mind',
    distractors: [
      'He fears seasickness until Aeneas threatens to leave him behind alone',
      'He wants to fight Pyrrhus in single combat until Sinon persuades him to sail',
      'He waits for Greek soldiers to offer him safe royal escort to Sparta',
    ],
    rationale: 'Anchises rejects exile until a sacred harmless tongue of flame plays around grandson Ascanius\'s temples—confirmed by Jupiter\'s thunder on the left and a guiding comet toward Mount Ida—revealing Rome\'s future lives in his grandson.',
    wrongReasons: [
      'Aeneas refuses to abandon his father («mene efferre pedem... te posse relicto?»), and Anchises\'s grief is patriotic, not seasickness.',
      'Aged crippled Anchises longs for quick death in Troy rather than dueling Pyrrhus or listening to Sinon.',
      'No Greek escort existed; Jupiter\'s double omen convinced Anchises that divine destiny called them forward.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In the iconic closing escape of Book 2 (2.707–729), why does Aeneas ask Anchises to hold the sacred «Penates» while Aeneas lifts Anchises onto his shoulders?',
    answer: 'Fresh battle blood stains Aeneas\'s hands, so Anchises holds the gods',
    distractors: [
      'Aeneas refuses to believe in Trojan household deities any longer',
      'The Penates were far too heavy for a young warrior to lift alone',
      'Ascanius dropped the statues into the harbor before leaving home',
    ],
    rationale: 'Refusing to touch sacred relics before washing off war-blood («me bello e tanto digressum et caede recenti attrectare nefas», 2.718–719) highlights Aeneas\'s scrupulous religious «pietas».',
    wrongReasons: [
      'Observing ritual purity before handling sacred icons proves deep reverence rather than disbelief.',
      'Aeneas carries BOTH his father AND the Penates atop his shoulders; ritual purity—not weight—governs who holds them.',
      'The Penates arrive safely at the rendezvous outside Troy and accompany Aeneas all the way to Italy.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What poignant role does the ghost of Aeneas\'s lost wife Creusa play at the very end of Book 2 (2.771–794)?',
    answer: 'She eases his grief, accepts divine will, and first names his Tiber destiny',
    distractors: [
      'She curses Aeneas bitterly and commands him to stay forever in burning Troy',
      'She reveals she escaped safely onto a Greek ship bound for Mycenae',
      'She warns Aeneas to marry Dido in Carthage and forget Italy',
    ],
    rationale: 'After Aeneas risks his life rushing back into burning Troy shouting her name, Creusa\'s enlarged ghost releases him lovingly from paralyzing grief and prophesies Hesperia, the Lydian Tiber, and a royal bride—showing the personal cost of «pietas».',
    wrongReasons: [
      'Creusa speaks with tender resignation («quid tantum insano iuvat indulgere dolori?») rather than cursing Aeneas.',
      'She assures him the Great Mother (Cybele) keeps her on Trojan shores so she will never suffer Greek enslavement.',
      'Creusa explicitly points him toward western Hesperia and the Tiber river, not Carthage.',
    ],
  },

  // ===================== UNIT 6: VERGIL'S AENEID (BOOKS 4, 6 & 12) (34 items) =====================
  // Topic 6.1 (7 items): Dido and Aeneas: Furor vs. Pietas, Rumor (Fama), Mercury's Command & Tragedy (Book 4)
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In the opening lines of Aeneid Book 4 (4.1–5), through what two dominant figurative images does Vergil portray Dido\'s growing passion for Aeneas?',
    answer: 'A hidden wound («vulnus») and silent fire («caeco igni»)',
    distractors: [
      'A sunlit calm harbor and a peaceful spring olive orchard',
      'A marble temple pillar standing unshaken in clear daylight',
      'A playful summer breeze cooling tired Carthaginian sailors',
    ],
    rationale: 'Opening Book 4 with «gravi iamdudum saucia cura vulnus alit venis et caeco carpitur igni» immediately codes Dido\'s passion as lethal, destructive «furor» foreshadowing both her funeral pyre and sword wound.',
    wrongReasons: [
      'Wound and hidden fire foreshadow tragic destruction rather than peaceful calm orchards.',
      'Unshaken solidity describes Aeneas\'s later oak-tree resolve, not Dido\'s consuming emotional pain.',
      'Burning «igni» and bleeding «vulnus» convey torment rather than a gentle cooling breeze.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Aeneid 4.68–73, Vergil compares love-struck Dido to a deer pierced in Crete by an unknowing shepherd («pastor agens telis... nescius») while the lethal reed stays fixed in her side. Why is the word «nescius» ("unknowing") crucial?',
    answer: 'It shows Aeneas causes mortal harm unwittingly rather than through deliberate villainy',
    distractors: [
      'It proves Aeneas intentionally hunted Dido across North Africa to seize her gold',
      'It criticizes Dido for forgetting how to govern her own city\'s army',
      'It reveals that the deer survives safely and escapes the shepherd\'s arrow',
    ],
    rationale: 'Calling the shepherd «nescius» preserves Aeneas\'s tragic innocence of malice while arousing intense reader pity for Dido carrying the «letalis harundo» (deadly shaft) inside her.',
    wrongReasons: [
      '«Nescius» literally means "unknowing/unaware," ruling out cold-blooded premeditated exploitation.',
      'The word «nescius» modifies the shepherd (Aeneas), not Dido\'s military governance.',
      'Vergil explicitly calls the lodged shaft «letalis» (deadly), directly foreshadowing Dido\'s suicide.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During the Juno-arranged hunting storm in Book 4 (4.165–172), Dido and Aeneas shelter in a cave while lightning flashes and nymphs howl overhead. How does Vergil\'s narrator judge what happens there?',
    answer: 'He calls it a day of death, noting Dido calls it marriage to veil her fault',
    distractors: [
      'He celebrates the cave union as a legally binding Roman wedding blessed by Jupiter',
      'He states that both Dido and Aeneas signed a formal marriage contract before witnesses',
      'He praises the union for strengthening Carthage\'s unfinished defensive towers',
    ],
    rationale: 'With somber tragedy («ille dies primus leti primusque malorum causa fuit»), Vergil reveals the fatal ambiguity: Dido views the cave as marriage, whereas Aeneas later insists he never held wedding torches («nec coniugis umquam praetendi taedas»).',
    wrongReasons: [
      'Jupiter never blesses the cave union—it is orchestrated by Juno and brings fatal ruin.',
      'There were no legal witnesses or formal Roman marriage rites, only lightning flashes and wailing nymphs.',
      'Right after the cave, Carthage\'s construction stalls completely («pendent opera interrupta», 4.88).',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How does Vergil personify «Fama» (Rumor, 4.173–197) as she spreads news of Dido and Aeneas across Libya?',
    answer: 'A swift winged monster covered in sleepless eyes and tongues mixing truth and lies',
    distractors: [
      'A quiet elderly scribe recording accurate legal decrees inside Carthage\'s archive',
      'A gentle sea nymph whispering helpful weather forecasts to Trojan pilots',
      'A silent stone statue standing immovable atop Mount Atlas',
    ],
    rationale: '«Fama, malum qua non aliud velocius ullum» grows from tiny beginnings until her head hides in clouds, clinging equally to invented falsehood and truth («tam ficti pravique tenax quam nuntia veri») until King Iarbas prays to Jupiter in fury.',
    wrongReasons: [
      'Fama spreads sensational scandal indiscriminately rather than recording verified legal archives.',
      'She is portrayed as a monstrous, terrifying herald of disaster rather than a kindly sea nymph.',
      'She flies ceaselessly through the midnight sky rather than standing still like stone.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Mercury descends from Jupiter to rebuke Aeneas in Book 4 (4.260–276), what shocking sight greets the messenger god?',
    answer: 'Aeneas in Tyrian purple happily building Carthage\'s walls («uxorius»)',
    distractors: [
      'Aeneas already out at sea rowing furiously toward Sicily in a storm',
      'Aeneas kneeling inside a temple praying for immediate departure to Italy',
      'Aeneas battling Carthaginian soldiers outside Dido\'s harbor walls',
    ],
    rationale: 'Seeing Aeneas dressed in Dido\'s lavish Tyrian purple cloak building a foreign rival\'s city—called stingingly «uxorius» ("wife-dominated")—explains Mercury\'s sharp reminder of Ascanius\'s stolen Roman inheritance.',
    wrongReasons: [
      'Aeneas had forgotten his Italian mission temporarily until Mercury\'s rebuke jolted him awake.',
      'He was actively helping construct Carthaginian citadels rather than praying to leave.',
      'Aeneas was living peacefully as Dido\'s consort rather than fighting Carthaginian troops.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In his agonized defense to Dido (4.333–361), Aeneas sums up his tragic obedience to divine fate in four famous words: «Italiam non sponte sequor.» What does this mean literally?',
    answer: 'I pursue Italy not of my own free will',
    distractors: [
      'I gladly abandon Italy to remain willingly in Carthage',
      'I never promised Jupiter that I would seek Italian shores',
      'I sail eagerly toward Italy solely out of personal ambition',
    ],
    rationale: '«Non sponte» ("not willingly / not of my own accord") reveals that Aeneas sacrifices personal desire to Jupiter\'s command and Ascanius\'s fate—a stoic answer that nonetheless sounds painfully cold to devastated Dido.',
    wrongReasons: [
      '«Sequor» (deponent active: "I pursue/follow") confirms he IS departing for Italy despite his grief.',
      'He explicitly cites Jupiter\'s messenger Mercury and his father\'s troubled nightly ghost as binding commands.',
      '«Non sponte» explicitly denies acting from selfish personal preference.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In the oak-tree simile (4.441–449), Alpine winds batter an ancient oak while leaves scatter to the ground, yet its roots grip as deeply toward Tartarus as its crown reaches heaven. How does this clarify Aeneas\'s inner state as Dido\'s sister Anna pleads?',
    answer: 'He feels deep grief (falling leaves), yet his resolve stands firm (roots)',
    distractors: [
      'He feels zero emotional pain whatsoever and mocks Anna\'s tearful pleas',
      'He yields immediately to Anna\'s prayers and burns his Trojan fleet',
      'He collapses emotionally and forgets Mercury\'s divine command completely',
    ],
    rationale: 'Ending «mens immota manet, lacrimae volvuntur inanes» ("his mind stays unmoved; tears roll in vain"), the oak simile insists Aeneas suffers profoundly («magno persentit pectore curas») even as «pietas» holds firm.',
    wrongReasons: [
      'Vergil explicitly describes Aeneas\'s mighty heart feeling sharp blows of grief, refuting cold apathy.',
      'The unmoved roots symbolize his steadfast refusal to reverse departure despite deep pain.',
      'Divine fate and duty keep his resolve anchored rather than collapsing.',
    ],
  },

  // Topic 6.2 (7 items): Descent to the Underworld (Katabasis), the Sibyl, Golden Bough & Dido's Shade (Book 6)
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Before Aeneas can descend alive into the Underworld at Cumae in Book 6, what two preparatory tasks does the Cumaean Sibyl require?',
    answer: 'Pluck the hidden Golden Bough for Proserpina AND properly bury his dead comrade Misenus',
    distractors: [
      'Defeat Turnus in single combat AND build a new fleet of forty ships',
      'Return briefly to Carthage AND offer gold coins to Queen Dido\'s sister',
      'Solve three mathematical riddles posed by King Priam\'s ghost',
    ],
    rationale: 'Both piety toward the unburied dead (Misenus\'s funeral rites) and fate\'s token (the «ramus aureus» guided by Venus\'s twin doves, yielding easily only to one called by fate) unlock the Underworld.',
    wrongReasons: [
      'The war against Turnus in Latium occurs AFTER Book 6, spanning Books 7–12.',
      'Aeneas never sails back to Carthage; he meets Dido next as a silent shade inside the Underworld.',
      'Priam\'s ghost never poses riddles in Book 6; the Sibyl instructs Aeneas at Apollo\'s shrine.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Aeneid 6.126–129, the Sibyl warns Aeneas: «facilis descensus Averno... sed revocare gradum superasque evadere ad auras, hoc opus, hic labor est.» What moral and mythic truth does she declare?',
    answer: 'Descending to Hades is easy; returning safely to daylight is the trial',
    distractors: [
      'No mortal hero can ever find the cave entrance near Lake Avernus',
      'Returning from the Underworld takes only a single effortless step',
      'Only Greek sailors are permitted to cross Charon\'s ferry alive',
    ],
    rationale: 'Contrasting effortless descent («facilis descensus») with the daunting return («hoc opus, hic labor est»—anaphora and climactic brevity) frames katabasis as a transformative test of worthiness.',
    wrongReasons: [
      '«Facilis descensus» explicitly notes that the dark door stands open night and day.',
      'The Sibyl emphasizes that escaping back to upper air—not descending—is the arduous labor.',
      'Charon normally bars ALL living bodies until the Sibyl displays the fated Golden Bough.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Aeneas sees throngs of unburied shades stretching out hands in longing for the farther bank of the River Styx (6.305–314), Vergil compares them to autumn leaves falling in early frost and migrating birds. What tone dominates this simile?',
    answer: 'Tender melancholy highlighting the universal fragility and pathos of mortal death',
    distractors: [
      'Triumphant military glee celebrating Rome\'s destruction of fallen enemies',
      'Playful pastoral comedy mocking clumsy ghosts crowding Charon\'s boat',
      'Scientific detachment cataloging Mediterranean bird flight speeds',
    ],
    rationale: 'Echoing Homer while adding tender pathos («tendebantque manus ripae ulterioris amore»), the falling-leaves simile evokes sorrow for countless unburied souls—including Aeneas\'s lost helmsman Palinurus.',
    wrongReasons: [
      'The crowd includes mothers, boys, and innocent youths, inspiring deep compassion rather than military glee.',
      'The tone is deeply solemn and elegiac rather than comedic mockery.',
      'Vergil uses seasonal nature imagery for emotional resonance rather than ornithological measurement.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In the Fields of Mourning («Lugentes Campi», 6.450–476), Aeneas encounters Dido\'s shade dim as a new moon through clouds and swears tearfully «invitus, regina, tuo de litore cessi» ("unwillingly, queen, I left your shore"). How does Dido respond?',
    answer: 'Unmoved as stone, she turns silently away to her first husband Sychaeus',
    distractors: [
      'She embraces Aeneas warmly and forgives his departure without bitterness',
      'She delivers a forty-line furious curse calling down lightning inside Hades',
      'She asks Aeneas to take her spirit back to Italy aboard his Trojan ships',
    ],
    rationale: 'Dido\'s stony, dignified silence—echoing Ajax turning silently from Odysseus in Odyssey 11—denies Aeneas easy absolution and proves that personal tragedy cannot simply be erased by imperial destiny.',
    wrongReasons: [
      'Far from forgiving him warmly, Dido keeps her gaze fixed downward and flees back to Sychaeus.',
      'Her fiery curses occurred alive in Book 4; in Book 6 her absolute silence is far more devastating.',
      'She turns decisively back into the shady grove to Sychaeus, who answers her love equally.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is Aeneas\'s tearful plea to Dido\'s shade («invitus, regina, tuo de litore cessi», 6.460) famous among classical scholars as a daring poetic allusion?',
    answer: 'It echoes Catullus 66\'s playful lock of hair, turning wit into tragedy',
    distractors: [
      'It quotes verbatim a tax ordinance written by Emperor Trajan in Bithynia',
      'It is the single line of the Aeneid written in prose instead of hexameter',
      'It repeats Laocoön\'s exact warning against the Wooden Horse word for word',
    ],
    rationale: 'Recasting Catullus\'s playful «invita, o regina, tuo de vertice cessi» (the Lock of Berenice) into Aeneas\'s anguished apology illustrates Vergil\'s astonishing intertextual mastery transforming Alexandrian wit into epic pathos.',
    wrongReasons: [
      'Trajan lived a century after Vergil; the allusion looks back to Republican poet Catullus.',
      'Line 6.460 is polished quantitative dactylic hexameter rather than prose.',
      'Laocoön\'s Book 2 warning («timeo Danaos») bears no verbal link to 6.460.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Book 6, what three-fold moral geography structures Vergil\'s Underworld?',
    answer: 'Neutral fields (Lugentes Campi), Tartarus (punishment), and Elysium (bliss)',
    distractors: [
      'One single dark pit where all heroes and villains suffer identical torment',
      'A cheerful sunny island where nobody remembers earthly deeds or sorrow',
      'Three identical military camps organized strictly by Greek city-states',
    ],
    rationale: 'Combining Homeric myth with Pythagorean/Platonic philosophy, Vergil maps distinct realms—untimely dead and lovers, walled Tartarus punishing impious tyrants and oath-breakers, and sunlit Elysium where Anchises awaits.',
    wrongReasons: [
      'Vergil carefully distinguishes righteous Elysian fields from Tartarus\'s punishments.',
      'Shades like Dido and Deiphobus still bear vivid memories and scars of mortal pain before Lethe.',
      'The realms reflect moral and philosophical states rather than Greek military encampments.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'When Aeneas finally meets his father Anchises in Elysium (6.700–702), what poignant Homeric gesture repeats three times?',
    answer: 'Three times Aeneas embraces him, and three times the shade slips like wind',
    distractors: [
      'Three times Anchises refuses to speak to his son until Jupiter intervenes',
      'Three times Aeneas drops the Golden Bough into the River Lethe',
      'Three times the Sibyl pushes Aeneas backward out of Elysium',
    ],
    rationale: 'Repeating the exact lines from Book 2\'s farewell to Creusa (echoing Odysseus and his mother Anticleia), the thrice-failed embrace captures enduring human tenderness across the gulf between living and dead.',
    wrongReasons: [
      'Anchises greets Aeneas joyfully with tears («venisti tandem, tuaque exspectata parenti vicit iter durum pietas!»).',
      'Aeneas already hung the Golden Bough safely on Proserpina\'s threshold before entering Elysium.',
      'The Sibyl guides Aeneas respectfully into Elysium so Anchises can reveal Rome\'s future.',
    ],
  },

  // Topic 6.3 (7 items): Parade of Future Roman Heroes, Anchises's Speech (Parcere subiectis) & Gates of Horn/Ivory (Book 6)
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Beside the River Lethe ("Forgetfulness") in Elysium, what philosophical explanation does Anchises give for the throngs of souls drinking its waters (6.713–751)?',
    answer: 'Purified souls drink forgetfulness before reincarnating in future Romans',
    distractors: [
      'Souls drink Lethe to erase all loyalty to Rome and remain ghosts forever',
      'Lethe transforms mortal humans permanently into Olympian weather gods',
      'Drinking Lethe grants souls immediate memory of every future century',
    ],
    rationale: 'Blending Stoic world-soul cosmology with Platonic reincarnation, Anchises explains how purified spirits shed earthly memories at Lethe before re-entering history as Rome\'s future leaders.',
    wrongReasons: [
      'Drinking Lethe prepares souls to re-enter mortal life as future Roman heroes rather than staying disembodied.',
      'Reincarnated souls return to mortal human bodies rather than becoming Olympian gods.',
      '«Lethe» literally means forgetfulness («longa oblivia»), erasing past memories rather than granting foresight.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'During the Parade of Heroes (6.788–807), how does Anchises present Augustus Caesar to Aeneas?',
    answer: 'As «Divi genus» restoring Latium\'s Golden Age and expanding Rome\'s empire',
    distractors: [
      'As an obscure minor poet who avoids all public Roman affairs',
      'As a defeated Carthaginian king conquered by Scipio Africanus',
      'As a reckless tyrant condemned by Anchises to Tartarus\'s chains',
    ],
    rationale: 'Anchises hails Augustus as «hic vir, hic est» ("this is the man!"), heralding the return of Saturn\'s Golden Age («aurea condet saecula») and global peace—the ideological high-water mark of the epic.',
    wrongReasons: [
      'Augustus is celebrated as Rome\'s transformative princeps restoring peace and empire, not an obscure poet.',
      'Augustus descends from Aeneas\'s Julian line, far from Carthaginian royalty.',
      'Anchises praises Augustus glowingly while reserving stern civil-war sorrow for Caesar and Pompey.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Even amid the glorious Parade of Heroes, how does Anchises address the future shades of Julius Caesar and Pompey (6.826–835)?',
    answer: 'With grief, begging them not to turn Rome\'s might inward in civil war',
    distractors: [
      'With enthusiastic applause urging them to fight fiercely across Italy',
      'By praising their civil war as the noblest achievement of the Republic',
      'By omitting both leaders completely from the entire Underworld vision',
    ],
    rationale: 'Anchises\'s heart-wrenching cry («ne, pueri, ne tanta animis adsuescite bella neu patriae validas in viscera vertite viris!», urging Julius Caesar first to drop his weapons) exposes Vergil\'s deep abhorrence of civil bloodshed.',
    wrongReasons: [
      'Anchises desperately pleads with them NOT to wage civil war rather than cheering them on.',
      'Calling civil war turning swords into the homeland\'s own gut condemns it as unnatural horror.',
      'Caesar and Pompey stand right beside one another in matching armor as one of Book 6\'s most moving moments.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Anchises\'s famous manifesto of Rome\'s destiny (6.847–853), what arts does he willingly concede to "others" («alii» — clearly the Greeks)?',
    answer: 'Lifelike bronze and marble sculpture, forensic oratory, and mapping the stars',
    distractors: [
      'Military engineering, provincial law courts, and civic governance',
      'Founding Carthage, sailing to Britain, and building aqueducts',
      'Writing Latin epic poetry in dactylic hexameter exclusively',
    ],
    rationale: 'Conceding bronze casting, marble carving, rhetoric, and astronomy gracefully to the Greeks («excudent alii spirantia mollius aera...»), Anchises sets up Rome\'s distinctive vocation: ruling nations in peace and law.',
    wrongReasons: [
      'Governance, peace, and law («regere imperio populos... pacique imponere morem») are claimed specifically as ROME\'s arts.',
      'Aqueducts and imperial administration were Roman hallmarks rather than the Greek arts named here.',
      'Anchises names visual arts, pleading speeches, and astronomy—not Latin hexameter poetry.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Translate literally Anchises\'s crowning imperial command in Aeneid 6.853: «parcere subiectis et debellare superbos.»',
    answer: 'To spare the conquered (submissive) and to battle down the proud',
    distractors: [
      'To conquer the poor and to flatter proud foreign kings',
      'To abandon weak allies and flee from bold enemies',
      'To punish all prisoners equally without ever showing mercy',
    ],
    rationale: 'Complementary infinitives governed by «memento» / «hae tibi erunt artes» pair «parcere» (+ dative «subiectis», "those brought under") with «debellare» (+ accusative «superbos», "the arrogant"), defining idealized Roman rule.',
    wrongReasons: [
      '«Parcere» means "to spare," and «debellare» means "to subdue completely in war," reversing flattery.',
      'Neither infinitive means abandoning allies or fleeing from battle.',
      'Sparing those who submit («parcere subiectis») explicitly mandates clemency rather than blanket punishment.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Who is the somber young shade closing the Parade of Heroes (6.860–886), whose premature death moves Anchises to scatter lilies in mourning?',
    answer: 'Young Marcellus, Augustus\'s beloved nephew who died in 23 BCE',
    distractors: [
      'King Priam\'s oldest brother who fell during the first year of Troy',
      'Hannibal\'s younger brother Hasdrubal defeated in northern Italy',
      'Pliny the Younger\'s adoptive uncle who died at Stabiae',
    ],
    rationale: 'Lamenting «Heu, miserande puer, si qua fata aspera rumpas, tu Marcellus eris!» casts bittersweet personal grief over Augustan triumph—reminding readers that even Rome\'s brightest youth falls to mortality.',
    wrongReasons: [
      'Marcellus is Augustus\'s contemporary nephew whose tragic 23 BCE death deeply shook Vergil\'s own Rome.',
      'The Parade showcases Roman future heroes—never Carthaginian enemy generals like Hasdrubal.',
      'Pliny the Elder lived a full century after Vergil composed Book 6.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'At the very end of Book 6 (6.893–898), Vergil describes twin Gates of Sleep: Horn for true shades («veris umbris») and gleaming Ivory for false dreams («falsa insomnia»). Anchises sends Aeneas and the Sibyl out through the IVORY Gate. Why has this choice fascinated critics for two millennia?',
    answer: 'It creates haunting ambiguity over whether Rome\'s vision is living or illusion',
    distractors: [
      'It proves Vergil accidentally mixed up the Latin words for horn and ivory',
      'It states explicitly that Aeneas stayed trapped in Elysium permanently',
      'It shows Anchises lied about every single Roman hero in the Parade',
    ],
    rationale: 'Scholars weigh literal explanations (living Aeneas is no «vera umbra», or it is before midnight) against thematic irony: closing the triumphant imperial vision through the gate of «falsa insomnia» quietly questions perfection and prepares readers for Book 12\'s dark cost.',
    wrongReasons: [
      'Vergil adapts the famous Gates of Horn and Ivory directly from Odyssey 19 with deliberate poetic intent, not error.',
      'Line 6.900 immediately shows Aeneas returning safely to his ships and sailing to Caieta.',
      'The Parade lists real celebrated Roman figures; the Ivory Gate adds philosophical nuance rather than claiming pure lies.',
    ],
  },

  // Topic 6.4 (7 items): War in Latium, Turnus vs. Aeneas, Pallas's Baldric & Final Duel Ambiguity (Book 12)
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In the final book of the Aeneid, why does Juno finally relent and consent to Aeneas\'s victory in Italy (12.791–842)?',
    answer: 'Jupiter agrees Troy\'s name will vanish and Rome will keep Latin speech',
    distractors: [
      'Venus promises to rename the city of Rome after Juno\'s favorite island Samos',
      'Aeneas agrees to abandon Lavinia and sail back permanently to Carthage',
      'Turnus voluntarily surrenders Latium before the final duel even begins',
    ],
    rationale: 'In a sweeping Augustan reconciliation, Jupiter assures Juno that Trojan customs and name will sink («occidit, occideritque sinas cum nomine Troia»), fusing Trojan blood into a Latin-speaking Italian Rome that honors Juno above all nations.',
    wrongReasons: [
      'Rome keeps its fated Roman and Latin identity rather than being named after Samos.',
      'Aeneas\'s marriage to Lavinia and founding of Lavinium remain firmly fixed by Fate.',
      'Turnus fights fiercely to the very last scene before being wounded by Aeneas\'s spear.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When wounded Turnus falls to one knee in Aeneid 12.930–938, how does he appeal to Aeneas\'s deepest core virtue («pietas»)?',
    answer: 'He yields Lavinia and invokes Anchises to beg mercy for his father Daunus',
    distractors: [
      'He curses Anchises loudly and threatens to burn Aeneas\'s ships overnight',
      'He offers Aeneas ten chests of gold stolen from King Evander\'s village',
      'He claims Juno has just ordered Aeneas to retreat back to Sicily',
    ],
    rationale: 'Turnus\'s dignified surrender («vicisti... tua est Lavinia coniunx») invoking paternal «pietas» («miseri te si qua parentis tangere cura potest... Dauni miserere senectae») nearly succeeds—causing Aeneas to pause his raised sword.',
    wrongReasons: [
      'Turnus humbles himself completely and appeals tenderly to father-son love rather than cursing Anchises.',
      'Turnus appeals to family compassion and conceded victory rather than offering stolen gold.',
      'Turnus knows the gods have deserted him («di me terrent et Iuppiter hostis») rather than claiming Juno\'s victory.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Just as Aeneas hesitates on the brink of sparing Turnus (12.938–946), what exact detail changes his mind in an instant?',
    answer: 'The sword-belt («balteus») Turnus stripped from Aeneas\'s slain ward Pallas',
    distractors: [
      'A sudden arrow fired from the wall by Turnus\'s sister Juturna',
      'An eagle dropping a written scroll from Jupiter demanding no mercy',
      'Turnus pulling a hidden poisoned dagger out of his bronze greave',
    ],
    rationale: 'Seeing the «infelix umero cum apparuit alto balteus»—trophy of King Evander\'s young son Pallas, entrusted to Aeneas\'s care—transforms hesitant clemency into blazing grief and vengeance.',
    wrongReasons: [
      'Juturna had already been driven sorrowfully off the field by Jupiter\'s Dira before the final blow.',
      'No divine scroll arrives; the shift comes purely from Aeneas\'s own eyes catching Pallas\'s baldric.',
      'Wounded Turnus kneels unarmed with outstretched right hand («dextramque precantem protendens»).',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'As Aeneas drives his sword into Turnus\'s chest, Vergil describes him as «furiis accensus et ira terribilis» (12.946–947) and has him cry «Pallas te hoc vulnere, Pallas immolat». What striking verb is «immolat»?',
    answer: '«Sacrifices»—framing the strike as ritual vengeance and blazing «furor»',
    distractors: [
      '«Forgives» — showing Aeneas gently pardoning Turnus in Pallas\'s honor',
      '«Crowns» — declaring Turnus co-ruler over all Latin cities',
      '«Buries» — performing a peaceful funeral rite after natural death',
    ],
    rationale: 'Pairing «Pallas ... immolat» (ritual sacrifice owed to Evander and slain Pallas) with «furiis accensus et ira» (inflamed by fury and wrath) compresses the Aeneid\'s supreme moral ambiguity into two unforgettable lines.',
    wrongReasons: [
      '«Immolat» literally means "sacrifices/slays as a sacrificial victim," the exact opposite of forgiveness.',
      'Aeneas plunges his blade into Turnus\'s breast («ferrum adverso sub pectore condit») rather than crowning him.',
      'Turnus is killed in blazing anger on the battlefield rather than dying peacefully of old age.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does the entire twelve-book Aeneid end at line 12.952 («vitaque cum gemitu fugit indignata sub umbras»)?',
    answer: 'Abruptly on Turnus\'s indignant shade fleeing below—with no happy epilogue',
    distractors: [
      'With a joyous three-hundred-line banquet celebrating Aeneas\'s marriage to Lavinia',
      'With Aeneas peacefully handing the kingship of Rome directly to Augustus',
      'With Turnus recovering from his wound and becoming Aeneas\'s loyal general',
    ],
    rationale: 'Cutting the epic off abruptly on a defeated enemy\'s groaning, resentful shade (repeating the exact line earlier used for young Camilla!) leaves readers confronting the stark human cost of founding Rome.',
    wrongReasons: [
      'Vergil deliberately omits any celebratory wedding or city-founding scene after Turnus falls.',
      'Augustus lies over a millennium in the future and appears only in prophecies and shield imagery.',
      'Turnus dies instantly in the final two lines («ast illi solvuntur frigore membra»—echoing Aeneas\'s own first line in Book 1!).',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How do "optimistic/Augustan" critics defend Aeneas\'s final killing of Turnus against "pessimistic/Harvard" critics who see a tragic lapse into «furor»?',
    answer: 'Augustan critics cite duty to avenge Pallas; pessimists cite «parcere subiectis» and «furor»',
    distractors: [
      'Optimistic critics claim Turnus never actually killed Pallas in Book 10',
      'Pessimistic critics claim Vergil hated Latin poetry and left Book 12 unfinished on purpose',
      'Both schools agree that Aeneas showed zero hesitation before striking Turnus',
    ],
    rationale: 'Both interpretive traditions rest on genuine Latin evidence in the poem: competing duties («pietas» to Evander/Pallas vs. «pietas» to Anchises\'s clemency) make Book 12 one of world literature\'s richest endings.',
    wrongReasons: [
      'Turnus unmistakably slew young Pallas and arrogantly stripped his sword-belt in Book 10.',
      'Even though Vergil planned final polish before his death, Book 12\'s closing line is universally recognized as his intentional structural ending.',
      'Line 12.940 («iam iamque magis cunctantem flectere sermo coeperat») clearly shows Aeneas hesitating before seeing the baldric.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Notice the eerie verbal ring-composition linking Book 1 and Book 12: Aeneas\'s very first appearance («extemplo Aeneae solvuntur frigore membra», 1.92) and Turnus\'s death («ast illi solvuntur frigore membra», 12.951). What does this exact echo suggest?',
    answer: 'Both victor and foe share human fragility—blurring simple hero-villain lines',
    distractors: [
      'Vergil accidentally reused a phrase because he forgot he had written it in Book 1',
      'Turnus is secretly revealed to be Aeneas\'s long-lost Trojan twin brother',
      'Aeneas freezes to death alongside Turnus in an Italian winter blizzard',
    ],
    rationale: 'Transferring «solvuntur frigore membra» ("limbs are loosed by chill") from terrified Aeneas in Book 1 to dying Turnus in Book 12 evokes tragic human sympathy for the fallen adversary at victory\'s summit.',
    wrongReasons: [
      'Deliberate verbal ring-composition framing the first and last scenes of the epic is signature Vergilian artistry.',
      'Turnus is a Rutulian Italian prince, not Aeneas\'s Trojan sibling.',
      '«Frigore» marks the chill of terror (1.92) and death (12.951), not a literal Italian snowstorm.',
    ],
  },

  // Topic 6.5 (6 items): Augustan Ideology, Intertextuality (Homer/Pliny–Vergil Dialogues) & Paired-Passage Argumentation
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does Vergil\'s Aeneid engage with Augustus\'s post-civil-war regime (29–19 BCE) without collapsing into crude one-sided propaganda?',
    answer: 'It honors Roman law and destiny while mourning the grief and violence empire costs',
    distractors: [
      'It openly calls for the violent overthrow of Augustus and restoration of Carthage',
      'It never mentions Rome, Augustus, or Italian history anywhere in twelve books',
      'It depicts war as painless, joyous sport with zero sympathetic fallen enemies',
    ],
    rationale: 'Vergil\'s enduring greatness lies in his "two voices": a resonant public voice celebrating Augustan order and «imperium sine fine» paired with a tender private voice weeping for Dido, Creusa, Pallas, Marcellus, and Turnus.',
    wrongReasons: [
      'Vergil worked closely inside Maecenas\'s Augustan literary circle and praised Augustus\'s peace, never calling for revolt.',
      'Jupiter\'s prophecy (Book 1), the Parade of Heroes (Book 6), and Aeneas\'s Shield (Book 8) directly highlight Rome and Augustus.',
      'Vergil portrays fallen foes like Turnus, Camilla, and Lausus with haunting compassion rather than painless triumph.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Vergil systematically reshape Homer\'s Iliad and Odyssey across the two halves of the Aeneid?',
    answer: 'Books 1–6 echo Odyssean voyages; Books 7–12 echo Iliadic war with Trojans invading',
    distractors: [
      'Books 1–6 copy the Iliad line by line while Books 7–12 summarize Pliny\'s letters',
      'Aeneas sails back home to Ithaca just like Odysseus without founding any city',
      'Vergil eliminates all divine councils, storms, and Underworld visits used by Homer',
    ],
    rationale: 'Unlike Odysseus returning to an old home, Aeneas voyages forward toward an unknown future; and in Italy, the defeated Trojans reverse the Iliad by besieging a native city over a promised bride (Lavinia) as Turnus claims to be a new Achilles!',
    wrongReasons: [
      'Books 1–6 correspond to the Odyssey (voyage) and Books 7–12 to the Iliad (war), and Pliny lived a century later.',
      'Aeneas leaves destroyed Troy forever to build a new destiny in Italy rather than returning to Ithaca.',
      'Vergil purposefully adapts Homeric storms, divine councils, funeral games, and katabasis for Roman ends.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In the Revised 2025/2026 AP Latin curriculum pairing Pliny\'s Letters with Vergil\'s Aeneid, which overarching cultural theme best unites BOTH authors across a century of Roman history?',
    answer: 'How Romans balanced duty («pietas»), restraint, and humanity under crisis',
    distractors: [
      'How to defeat the Carthaginian navy using wooden horses in Bithynia-Pontus',
      'Why both authors urged citizens to reject Latin literature and speak only Greek',
      'Why both authors opposed all forms of Roman law and provincial governance',
    ],
    rationale: 'Reading Pliny alongside Vergil reveals living continuity across Roman culture—from Augustan mythic «pietas» in crisis to Trajanic senatorial «humanitas», eyewitness duty at Vesuvius, and administrative clemency in Book 10.',
    wrongReasons: [
      'The Wooden Horse belongs solely to Troy in Vergil Book 2, unrelated to Bithynia-Pontus.',
      'Both Pliny and Vergil forged pinnacle masterpieces of Latin prose and poetry.',
      'Both deeply valued lawful civic order («pacique imponere morem» in Vergil; Trajanic legal restraint in Pliny).',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In an AP Latin analytical essay comparing a Pliny passage and a Vergil passage, what is the proper rule for citing Latin text as evidence?',
    answer: 'Cite brief exact Latin phrases, translate them faithfully, and tie them to your claim',
    distractors: [
      'Copy ten continuous lines of untranslated Latin to fill half the essay page',
      'Avoid citing any Latin words at all so graders focus solely on English plot summary',
      'Invent approximate Latin words from memory when the printed passage sits right in front of you',
    ],
    rationale: 'AP Latin essay rubrics reward pinpoint Latin citations (2–5 exact words from the printed passage) paired with faithful translation and immediate analysis of grammar, tone, or imagery.',
    wrongReasons: [
      'Copying long untranslated Latin blocks wastes time and earns zero credit without analytical translation.',
      'Analytical essays strictly require concrete Latin textual proof from BOTH printed passages.',
      'Accurate citation directly from the provided exam passages prevents careless spelling and meaning errors.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Compare how Pliny (Ep. 4.19 on Calpurnia; 3.16 on Arria) and Vergil (Aen. 1 & 4 on Dido) portray remarkable Roman or mythic women.',
    answer: 'Both honor women\'s courage and intellect while framing them in male-centered arenas',
    distractors: [
      'Both authors portray women exclusively as silent minor background figures with zero dialogue',
      'Both authors depict women holding formal consulships and commanding Roman legions',
      'Pliny condemns female bravery while Vergil refuses to give Dido any leadership role',
    ],
    rationale: 'Pairing Arria\'s Stoic «Paete, non dolet» and Calpurnia\'s devotion with Dido\'s commanding «dux femina facti» and tragic fall illuminates both Roman admiration for female fortitude and patriarchal limits.',
    wrongReasons: [
      'Arria speaks one of Latin prose\'s most famous lines and Dido delivers towering, unforgettable speeches in Books 1 and 4.',
      'Roman law barred women from consulships and legions; Dido\'s Tyrian queenship is mythic and unique.',
      'Pliny celebrates Arria\'s courage warmly, and Vergil opens Carthage with Dido ruling ably as founder.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Pliny quotes Vergil directly in his Vesuvius escape (Ep. 6.20.1: «quamquam animus meminisse horret», Aen. 2.12). What does this real historical citation prove about Vergil\'s place in Roman education a century after his death?',
    answer: 'The Aeneid served as Rome\'s shared cultural lens for interpreting lived crises',
    distractors: [
      'Vergil\'s Aeneid had been forgotten by elite readers until the Italian Renaissance',
      'Pliny believed Vergil had personally witnessed the 79 CE Vesuvius eruption',
      'Roman schools prohibited quoting epic poetry inside personal or historical letters',
    ],
    rationale: 'Quoting Aeneid Book 2 effortlessly to Tacitus demonstrates that within a century of publication, Vergil\'s epic had become the foundational school text and shared moral vocabulary of the Roman Empire.',
    wrongReasons: [
      'The Aeneid became an instant canonical Roman school text immediately after Vergil\'s death in 19 BCE.',
      'Pliny knew Vergil lived a century earlier and used the quote consciously as a resonant literary allusion.',
      'Weaving apt poetic quotations into prose letters was a cherished hallmark of educated Roman «humanitas».',
    ],
  },
];

module.exports = { LATIN_ITEMS_U5_U6 };

#!/usr/bin/env node
'use strict';

// Wave 11 deepening: 50 original text-accessible AP Latin (Revised 2025/2026 CED) items
// Unit 1 (Prose & Sight Foundations):    +17 items [1.1:+3, 1.2:+3, 1.3:+3, 1.4:+4, 1.5:+4] -> 50 total (10/topic)
// Unit 2 (Pliny: Society & Rhetoric):    +17 items [2.1:+3, 2.2:+3, 2.3:+3, 2.4:+4, 2.5:+4] -> 50 total (10/topic)
// Unit 3 (Pliny: Vesuvius & Empire):     +16 items [3.1:+3, 3.2:+3, 3.3:+3, 3.4:+3, 3.5:+4] -> 50 total (10/topic)

const LATIN_ITEMS_WAVE11_A = [
  // ===================== UNIT 1 (+17 items) =====================
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In the clause «Omnibus rebus paratis, naves solverunt», what case and declension is «rebus»?',
    answer: '5th-declension ablative plural within an ablative absolute',
    distractors: [
      '3rd-declension accusative plural acting as object of the main verb',
      '4th-declension genitive singular showing possession of the fleet',
      '2nd-declension nominative plural serving as subject of «solverunt»',
    ],
    rationale: '«Res, rei» (f.) belongs to the 5th declension, whose dative and ablative plural ending is «-ebus» («rebus»), here paired with «omnibus» and «paratis» as an ablative absolute.',
    wrongReasons: [
      'Third-declension accusative plural nouns end in «-es» or neuter «-a», whereas «rebus» is a 5th-declension ablative plural.',
      'Fourth-declension genitive singular forms end in long «-us», not the 5th-declension dative/ablative plural ending «-ebus».',
      'The nominative plural subject matching «solverunt» is «naves» ("the ships"), while «rebus» sits inside the introductory ablative phrase.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Consul legem civibus utilissimam promulgavit», what syntactic use of the dative is «civibus»?',
    answer: 'Dative with a special adjective («utilissimam», useful to)',
    distractors: [
      'Dative of possession paired with a third-person form of «sum»',
      'Dative of agent governed by a passive periphrastic gerundive',
      'Dative of separation governed by a compound verb of removal',
    ],
    rationale: 'Latin adjectives of utility, friendliness, proximity, or likeness (like «utilis» and its superlative «utilissimus») govern the dative case («civibus» = "most useful to the citizens").',
    wrongReasons: [
      'A dative of possession requires a form of the linking verb «sum», whereas this clause uses the active transitive verb «promulgavit».',
      'A dative of agent appears with a passive periphrastic gerundive ending in «-ndus», which is completely absent from this sentence.',
      'No compound verb of taking away or separation appears here; instead «civibus» depends directly on the superlative adjective «utilissimam».',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Orator clarior quam collega suus habitus est», how does «clarior» function morphologically?',
    answer: 'Comparative masculine nominative singular adjective («more famous»)',
    distractors: [
      'Superlative adverb modifying the passive verb «habitus est»',
      'First-person passive present indicative verb from «claro»',
      'Third-declension genitive plural noun meaning «of clear voices»',
    ],
    rationale: 'Regular Latin comparative adjectives add «-ior» (m./f.) or «-ius» (n.) to the base («clar-» -> «clarior»), paired here with «quam» to compare the speaker with his colleague.',
    wrongReasons: [
      'Latin superlative adverbs end in «-issime» (or «-errime» / «-illime»), not the masculine/feminine comparative adjective suffix «-ior».',
      'Although first-person passive verbs end in «-or», «clarior» is clearly the comparative degree of the adjective «clarus, -a, -um».',
      'Third-declension genitive plural nouns end in «-um» or «-ium», whereas «clarior» agrees with singular nominative «orator».',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which tense, voice, and mood describe the verb form «profecti erant» from the deponent verb «proficiscor, proficisci, profectus sum»?',
    answer: 'Pluperfect indicative with passive form and active meaning',
    distractors: [
      'Future perfect passive indicative meaning «they will have been sent»',
      'Imperfect active subjunctive expressing a wish in past time',
      'Present passive infinitive serving inside an indirect statement',
    ],
    rationale: 'Deponent verbs combine passive morphology with active meaning; the perfect participle «profecti» plus imperfect «erant» forms the pluperfect indicative ("they had set out").',
    wrongReasons: [
      'The future perfect uses «erint» rather than «erant», and deponent «proficiscor» translates actively ("had set out"), never passively.',
      'Imperfect subjunctive forms keep the full present infinitive plus personal endings rather than combining a participle with «erant».',
      'A present infinitive ends in «-i» («proficisci») rather than forming a finite compound indicative tense with «erant».',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is «audiet» translated «he will hear», whereas «monet» is translated «he warns»?',
    answer: '4th-conjugation «audio» uses «-e-» for future, while 2nd-conjugation «moneo» has stem «-e-» in present',
    distractors: [
      'All Latin verbs with «-e-» before «-t» are present indicative regardless of conjugation',
      'Second-conjugation verbs cannot form a future tense in classical Latin prose',
      'Fourth-conjugation verbs form their future tense exclusively with «-bo, -bis, -bit»',
    ],
    rationale: 'Third- and 4th-conjugation verbs mark the future indicative with «-a-/-e-» («audiam, audies, audiet»), whereas 2nd-conjugation verbs already have a present stem vowel «-e-» («monet») and use «-bit» for the future («monebit»).',
    wrongReasons: [
      'The thematic vowel «-e-» indicates present tense in 2nd conjugation («monet») but marks future tense in 3rd and 4th conjugations («audiet»).',
      'Second-conjugation verbs regularly form the future indicative with the tense sign «-bo/-bi-/-bu-», as in «monebo» and «monebit».',
      'Only 1st- and 2nd-conjugation verbs take «-bo/-bi-/-bu-» in the future; 3rd- and 4th-conjugation verbs take «-a-/-e-».',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the clause «Nuntii celeriter ad urbem feruntur», what is the correct tense, voice, and translation of «feruntur»?',
    answer: 'Present passive indicative of irregular «fero» («are carried / reported»)',
    distractors: [
      'Future active indicative of «fero» meaning «they will carry»',
      'Perfect active indicative meaning «they carried news quickly»',
      'Imperfect passive subjunctive meaning «they were being carried»',
    ],
    rationale: 'The irregular verb «fero, ferre, tuli, latus» forms its 3rd-plural present passive indicative as «feruntur» ("are carried / brought / reported"), often used idiomatically for news or rumors.',
    wrongReasons: [
      'The 3rd-plural future active indicative of «fero» is «ferent», not the passive present ending «-untur».',
      'The perfect active stem of «fero» is «tul-» («tulerunt»), completely distinct from the present stem «fer-».',
      'The imperfect passive subjunctive adds endings to the infinitive «ferre» («ferrentur»), whereas «feruntur» is present indicative.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Epistula mihi statim scribenda est», what construction appears and what role does «mihi» play?',
    answer: 'Passive periphrastic of obligation with «mihi» as dative of agent',
    distractors: [
      'Active gerund of purpose with «mihi» as indirect object of motion',
      'Future active participle expressing intention with dative of reference',
      'Perfect passive indicative with «mihi» as ablative of personal agent',
    ],
    rationale: 'A gerundive («scribenda») paired with «sum» («est») creates the passive periphrastic expressing necessity ("the letter must be written immediately"), and the person obligated stands in the dative of agent («mihi» = "by me").',
    wrongReasons: [
      'A gerund is always neuter singular and never agrees with feminine «epistula», unlike the passive verbal adjective «scribenda».',
      'Future active participles end in «-urus/-ura/-urum» («scriptura»), whereas «-nd-» marks the passive gerundive of obligation.',
      'Ablative of personal agent requires the preposition «a/ab» plus ablative («a me»), never the bare dative «mihi».',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the indirect statement «Senatores crediderunt pacem diu mansuram esse», what time relation does «mansuram esse» express?',
    answer: 'Action subsequent to «crediderunt» («that peace would remain»)',
    distractors: [
      'Action completed prior to «crediderunt» («that peace had remained»)',
      'Action simultaneous with «crediderunt» («that peace was remaining»)',
      'Passive necessity meaning «that peace had to be ordered by Rome»',
    ],
    rationale: 'A future active infinitive («mansuram esse») inside an indirect statement always expresses time AFTER the main verb; after past-tense «crediderunt», it translates naturally as "would remain."',
    wrongReasons: [
      'Action completed before the main verb would require a perfect infinitive («mansisse»), not the future infinitive «mansuram esse».',
      'Simultaneous action in indirect statement uses a present infinitive («manere»), rather than a future active participle with «esse».',
      'The suffix «-uram» forms the future active participle ("about to remain"), not a passive gerundive of necessity.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In «Ad pacem conservandam legati missi sunt», why is «conservandam» feminine accusative singular?',
    answer: 'It is a gerundive agreeing with «pacem» after «ad» to express purpose',
    distractors: [
      'It is an active gerund that always adopts the gender of «legati»',
      'It is a perfect passive participle showing peace was already lost',
      'It is a supine in «-um» governed by the passive participle «missi»',
    ],
    rationale: 'Classical Latin prose strongly prefers a gerundive construction («ad» + accusative noun + agreeing gerundive «conservandam») to express purpose ("for the sake of preserving peace / to preserve peace").',
    wrongReasons: [
      'A gerund is strictly neuter singular and never changes gender; here «conservandam» agrees with feminine singular «pacem», not masculine plural «legati».',
      'The «-nd-» suffix marks a gerundive of prospective purpose rather than a perfect passive participle («conservatam»).',
      'The accusative supine ends in «-um» (e.g., «conservatum») without a preposition and never takes the feminine ending «-am».',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Timeo ne tempestas naves deleat», how should «ne ... deleat» be translated accurately?',
    answer: '«that the storm may destroy the ships» (positive fear clause)',
    distractors: [
      '«that the storm will not destroy the ships» (negative fear clause)',
      '«so that the storm may destroy the ships» (adverbial purpose)',
      '«as the storm destroyed the ships» (temporal indicative clause)',
    ],
    rationale: 'After verbs of fearing («timeo, metuo, vereor»), Latin reverses «ne» and «ut»: «ne» introduces what the speaker fears WILL happen ("lest / that ... may"), while «ut» introduces what one fears will NOT happen.',
    wrongReasons: [
      'A fear that something will NOT happen is introduced by «ut» (or «ne non»), whereas bare «ne» expresses fear that the event will occur.',
      'Because «timeo» is a verb of fearing rather than an action verb of intent, «ne» introduces a substantive fear clause rather than purpose.',
      'The verb «deleat» is present subjunctive rather than indicative, ruling out a factual temporal clause.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Si dux adesset, milites non timerent», what type of conditional sentence is formed by the two imperfect subjunctives?',
    answer: 'Present contrary-to-fact condition («If the leader were present...»)',
    distractors: [
      'Past contrary-to-fact condition («If the leader had been present...»)',
      'Future less vivid condition («Should the leader be present...»)',
      'Future more vivid condition («If the leader will be present...»)',
    ],
    rationale: 'Paired imperfect subjunctives in both protasis («adesset») and apodosis («timerent») denote a present contrary-to-fact condition ("If the leader were here now, the soldiers would not be afraid").',
    wrongReasons: [
      'A past contrary-to-fact condition requires pluperfect subjunctives in both clauses («adfuisset ... timuissent») rather than imperfect subjunctives.',
      'A future less vivid condition pairs present subjunctives («adsit ... timeant») rather than imperfect subjunctives.',
      'A future more vivid condition uses future or future perfect indicative verbs, never subjunctive moods.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In «Nescio quid amicus meus heri scripserit», why is «scripserit» in the perfect subjunctive?',
    answer: 'Primary sequence indirect question expressing action prior to «nescio»',
    distractors: [
      'Secondary sequence purpose clause showing action after a past verb',
      'Future perfect indicative showing an event planned for tomorrow',
      'Hortatory subjunctive urging a friend to compose a letter quickly',
    ],
    rationale: 'Under primary sequence (main verb present «nescio»), an indirect question introduced by interrogative «quid» uses the perfect subjunctive («scripserit») to indicate an action completed prior to the main verb ("what my friend wrote yesterday").',
    wrongReasons: [
      'Main verb «nescio» is present tense (primary sequence), and «quid» introduces an indirect question rather than a purpose clause.',
      'Although «scripserit» looks identical to future perfect indicative, the adverb «heri» ("yesterday") and «nescio quid» confirm perfect subjunctive.',
      'An independent hortatory subjunctive stands in the first-person plural present ("let us write"), never in a subordinate «quid» clause.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Tanta erat vis ventorum ut arbores caderent», what syntactic clue immediately identifies «ut ... caderent» as a result clause?',
    answer: 'The signpost correlative «tanta» paired with «ut» + subjunctive',
    distractors: [
      'The presence of the negative particle «ne» before the verb «caderent»',
      'The use of an indicative verb inside the subordinate «ut» clause',
      'The absence of any degree word in the introductory main clause',
    ],
    rationale: 'Correlative degree words such as «tantus, tam, ita, sic, adeo» alert the reader that the following «ut» + subjunctive clause expresses result ("so great was the force of the winds that trees fell").',
    wrongReasons: [
      'Negative result clauses use «ut non», never «ne», and no negative particle appears in this sentence at all.',
      'The verb «caderent» is imperfect subjunctive rather than indicative, which confirms a subordinate subjunctive clause.',
      'The sentence begins emphatically with the degree adjective «Tanta» ("so great"), providing the classic signpost for result.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When reading an unseen periodic sentence in Latin prose, which strategy best prevents misreading suspended clauses before the final verb?',
    answer: 'Bracket subordinate conjunctions and track case endings chunk by chunk',
    distractors: [
      'Rearrange every Latin word into English order before checking case endings',
      'Ignore all introductory ablative phrases until after writing a final translation',
      'Assume the first noun in every Latin sentence must always be the subject',
    ],
    rationale: 'Latin periodic sentences frequently suspend the main verb until the end; bracketing subordinate clauses («cum», «ut», relative pronouns) and reading left-to-right by case endings preserves syntactic clarity.',
    wrongReasons: [
      'Guessing English word order without analyzing inflectional endings causes severe confusion between subjects, objects, and modifiers.',
      'Introductory ablative absolutes and prepositional phrases establish essential time, cause, or concession for the main clause.',
      'Latin often fronts an accusative direct object or dative noun for emphasis, so position alone never guarantees nominative subject status.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In the sight-prose line «Consilium non timidum sed prudens senatus probavit», how does word order shape rhetorical emphasis?',
    answer: 'Fronting the object phrase spotlights the nature of the plan first',
    distractors: [
      'Placing «senatus» near the end removes it from serving as subject',
      'Separating «non timidum sed prudens» turns both adjectives into verbs',
      'Putting «probavit» last indicates the senate rejected the proposal',
    ],
    rationale: 'Latin prose commonly places an emphasized direct object («Consilium non timidum sed prudens») at the opening of the sentence before revealing the subject («senatus») and final verb («probavit»).',
    wrongReasons: [
      'Nominative «senatus» remains the unmistakable grammatical subject regardless of sitting late in the clause before «probavit».',
      'Adjectives remain adjectival modifiers of «consilium» whether placed before or after the noun they describe.',
      'Final position is the unmarked classical slot for finite Latin verbs and does not negate the affirmative meaning of «probavit».',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In the clause «Cives, quibus patria cara est, libertatem defendunt», how does «quibus» connect grammatically to its antecedent «cives»?',
    answer: 'Matches «cives» in plural number and gender, taking dative with «cara»',
    distractors: [
      'Copies the nominative case of «cives» as subject of «est»',
      'Takes accusative singular neuter to agree with «libertatem»',
      'Functions as an interrogative adverb asking where the citizens live',
    ],
    rationale: 'A Latin relative pronoun agrees with its antecedent («cives») in gender and number (masc. pl.), while its case (dative «quibus») is determined by its own clause ("to whom the homeland is dear").',
    wrongReasons: [
      'The nominative subject of «est» inside the relative clause is «patria», while a relative pronoun takes its case from its own clause.',
      '«Quibus» is plural dative/ablative rather than accusative singular, and its antecedent is «cives», not «libertatem».',
      'Here «quibus» introduces a descriptive relative clause modifying «cives», not a direct or indirect question of place.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'In sight prose, when a sentence opens with «Quo facto, legati domum redierunt», how does the connecting relative «Quo» function?',
    answer: 'Acts like a demonstrative («With this done») linking smoothly to prior text',
    distractors: [
      'Starts a direct question asking which envoy returned home first',
      'Introduces a purpose clause requiring a subjunctive verb in the clause',
      'Marks a vocative exclamation addressed directly to the Roman senate',
    ],
    rationale: 'Latin prose frequently uses a connecting relative («Quo facto», «Quae cum ita sint») after strong punctuation with the force of a demonstrative ("this / that") to bind consecutive sentences tightly together.',
    wrongReasons: [
      'A connecting relative followed by a participle in an ablative absolute links narrative steps rather than asking a direct question.',
      'Here «quo» is an ablative neuter pronoun agreeing with «facto», not the comparative purpose conjunction «quo» with a subjunctive.',
      'There is no vocative address here; «quo facto» summarizes the previously completed action as an ablative absolute.',
    ],
  },

  // ===================== UNIT 2 (+17 items) =====================
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why did Pliny the Younger arrange his nine books of «Epistulae» by thematic variety rather than strict chronological order?',
    answer: 'To craft a polished literary portrait showcasing diverse Roman virtues',
    distractors: [
      'Because Roman postal carriers lost every date header from his letters',
      'To hide his identity as a senator and public advocate under Trajan',
      'Because Latin grammar forbade arranging published prose chronologically',
    ],
    rationale: 'In «Epistulae» 1.1 Pliny announces that he collected his more carefully written letters ("paulo curatius") for artistic variety («varietas»), deliberately fashioning his literary persona for posterity.',
    wrongReasons: [
      'Pliny explicitly explains in his opening letter that non-chronological variety was an intentional artistic choice, not a postal accident.',
      'Rather than hiding his career, Pliny proudly highlights his senatorial service, courtroom speeches, and civic generosity.',
      'Roman historians and annalists routinely wrote chronologically; Pliny chose thematic variety specifically for epistolary artistry.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'How does Pliny\'s self-presentation in his published letters differ from Cicero\'s private letters to Atticus?',
    answer: 'Pliny writes with publication in mind, curating a calm ethical image',
    distractors: [
      'Pliny includes raw political panic never intended for outside readers',
      'Cicero addressed every letter exclusively to imperial governors in Asia',
      'Pliny wrote exclusively in dactylic hexameter rather than Latin prose',
    ],
    rationale: 'Unlike Cicero\'s candid, unedited letters to Atticus written amid Republican crises, Pliny polished his «Epistulae» for public readership, modeling refined «humanitas», loyalty, and literary taste.',
    wrongReasons: [
      'Unfiltered political anxiety characterizes Cicero\'s private correspondence to Atticus, whereas Pliny carefully curated his public persona.',
      'Cicero wrote to a wide circle of friends, family, and politicians during the late Republic, not solely imperial governors.',
      'Pliny\'s «Epistulae» are celebrated masterpieces of Silver Latin prose, not dactylic hexameter epic verse.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'When Pliny begins a letter with a modest disclaimer about his own literary talent before praising a friend\'s work, what rhetorical effect does he achieve?',
    answer: 'Cultivates «modestia» and «urbanitas» while implicitly displaying his own skill',
    distractors: [
      'Signals that he intends to break off «amicitia» with the recipient',
      'Proves that Roman aristocrats discouraged friends from publishing books',
      'Demonstrates unfamiliarity with standard Latin epistolary conventions',
    ],
    rationale: 'Self-deprecation paired with generous praise of friends is a hallmark of Pliny\'s epistolary «urbanitas», allowing him to appear gracious and modest while subtly showcasing his own polished style.',
    wrongReasons: [
      'Praising a correspondent\'s writing strengthens elite literary friendship («amicitia») rather than signaling a rupture.',
      'Pliny regularly encouraged friends to polish and publish their speeches, histories, and poetry.',
      'Gracious modesty was itself one of the most polished rhetorical conventions of classical epistolography.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Pliny\'s descriptions of his Laurentine and Tuscan villas, how does he reconcile aristocratic «otium» with Roman expectations of «negotium»?',
    answer: 'Frames villa leisure as disciplined study, writing, and restoration for duty',
    distractors: [
      'Celebrates idle luxury detached from all reading, writing, or civic service',
      'Argues that senators should abandon Rome permanently to become farmers',
      'Condemns coastal villas as incompatible with honorable Roman citizenship',
    ],
    rationale: 'Pliny defends «otium litteratum» (literary leisure): his quiet villa retreats supply space for reading, dictating speeches, and physical renewal that sharpen his return to public «negotium» in Rome.',
    wrongReasons: [
      'Pliny explicitly distinguishes productive scholarly leisure from decadent idleness, emphasizing daily study and dictation.',
      'He remained an active courtroom advocate and imperial magistrate rather than urging senators to abandon civic life.',
      'His affectionate architectural letters showcase his villas as orderly sanctuaries of taste and study, not moral failures.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In Roman social culture as reflected in Pliny\'s «Epistulae», what obligations were central to «amicitia»?',
    answer: 'Reciprocal loyalty, political support, financial generosity, and literary aid',
    distractors: [
      'Strictly private affection that avoided public favors or recommendations',
      'A formal military treaty signed exclusively between foreign kings and Rome',
      'An economic law prohibiting senators from recommending younger peers',
    ],
    rationale: 'Roman «amicitia» blended personal warmth with structured social reciprocity—writing recommendation letters, attending friends\' recitations, supporting careers, and aiding dependents.',
    wrongReasons: [
      'Public advocacy, recommendations for office, and mutual favors lay at the very center of Roman «amicitia».',
      'While «amicitia» could also describe diplomacy, in Pliny\'s social letters it primarily governs elite personal and patronage networks.',
      'Senators routinely wrote recommendation letters («commendationes») to advance younger «amici» in public offices.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why does Pliny record his own financial gifts to his hometown of Comum (such as a library and school support) inside his published letters?',
    answer: 'Models elite civic benefaction («liberalitas») and preserves enduring fame',
    distractors: [
      'Compels the emperor Trajan to reimburse him from provincial taxes',
      'Explains why municipal towns should reject private cultural endowments',
      'Shows that Roman elites sought complete anonymity for public donations',
    ],
    rationale: 'In Roman civic culture, «liberalitas» (generous public patronage) both strengthened local communities like Comum and secured honorable «gloria» for the benefactor—a value Pliny openly celebrates.',
    wrongReasons: [
      'Pliny funded local projects out of personal estate wealth rather than demanding reimbursement from imperial tax treasuries.',
      'He actively championed private-public partnerships in education so parents and towns shared vested responsibility.',
      'Inscriptions and published letters deliberately publicized elite generosity to inspire imitation and lasting remembrance.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What tension do modern historians notice when reading Pliny\'s letters praising his own mild treatment of enslaved household staff?',
    answer: 'His humane tone coexists with full acceptance of slavery as a legal institution',
    distractors: [
      'Pliny campaigned in the Roman senate to abolish slavery across the empire',
      'Roman law forbade enslavers from educating or freeing household workers',
      'Pliny never owned agricultural estates or enslaved domestic attendants',
    ],
    rationale: 'Pliny displays «humanitas» by mourning sick enslaved staff and allowing informal wills within his household, yet he never questions the underlying institution of Roman slavery or his own reliance on enslaved labor.',
    wrongReasons: [
      'Pliny sought benevolent management rather than abolition; no letter advocates ending slavery as an institution.',
      'Roman masters regularly trained enslaved clerks («notarii») and readers («lectores») and could grant formal manumission.',
      'Pliny\'s letters explicitly refer to his household staff, readers, and estate laborers across his properties.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Pliny\'s letters to and about his young wife Calpurnia, which qualities does he praise most warmly?',
    answer: 'Devotion, frugality, keen intellect, and eager interest in his writings',
    distractors: [
      'Her command of legions along the northern Danube frontier',
      'Her refusal to attend his speeches or read his literary compositions',
      'Her decision to divorce him and relocate permanently to Athens',
    ],
    rationale: 'Pliny celebrates Calpurnia for traditional Roman domestic virtues (modesty, thrift) paired with genuine intellectual affection—memorizing his books, setting his verses to the lyre, and eagerly following his courtroom speeches.',
    wrongReasons: [
      'Roman women could not command legions; Pliny praises Calpurnia\'s household devotion and literary engagement.',
      'Pliny explicitly delights in how eagerly Calpurnia reads his works and sends messengers to hear courtroom verdicts.',
      'His letters to Calpurnia express deep longing during temporary separations for her health, never divorce.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do Pliny\'s portraits of noblewomen such as Arria the Elder and Fannia illustrate Roman ideals of «constantia» and «pietas»?',
    answer: 'Show women displaying fearless Stoic resolve and family loyalty under tyranny',
    distractors: [
      'Depict elite Roman women as uninterested in political or moral courage',
      'Argue that only military generals could embody traditional Roman virtue',
      'Mock Stoic opposition to autocratic emperors as foolish theatricality',
    ],
    rationale: 'By recording Arria\'s famous courage ("Paete, non dolet") and Fannia\'s steadfastness during exile, Pliny honors Roman women as exemplars of moral heroism, loyalty, and dignified resistance to imperial tyranny.',
    wrongReasons: [
      'Pliny elevates Arria and Fannia precisely because their moral courage equaled or surpassed that of famous men.',
      'His portraits explicitly widen Roman «virtus» and «constantia» beyond battlefield generals to civic and domestic heroism.',
      'Pliny expresses deep reverence and grief for the Stoic opposition circle rather than mocking their principles.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What role did public literary «recitationes» play in Rome during Pliny\'s lifetime?',
    answer: 'Allowed authors to test drafts, receive peer feedback, and build reputation',
    distractors: [
      'Replaced all written books because papyrus scrolls were outlawed',
      'Served exclusively as secret religious rituals inside private temples',
      'Were restricted to foreign ambassadors delivering legal treaties',
    ],
    rationale: 'In Silver Age Rome, «recitationes» were major cultural gatherings where poets and orators read works-in-progress aloud to invited friends, gathering stylistic criticism and cultivating literary prestige.',
    wrongReasons: [
      'Authors revised manuscripts after recitations specifically to publish polished papyrus book rolls for wider circulation.',
      'Literary recitations were secular intellectual gatherings held in auditoriums or private homes rather than secret temple rites.',
      'Roman citizens, senators, poets, and historians routinely hosted and attended recitations as part of elite cultural life.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which stylistic combination most distinctly characterizes Pliny\'s Silver Latin prose?',
    answer: 'Crisp antitheses, tricola, pointed epigrams, and varied sentence lengths',
    distractors: [
      'Unbroken hundred-word archaic clauses devoid of rhetorical balance',
      'Pure poetic dactylic meter punctuated by Greek choral refrains',
      'Telegraphic military inventories lacking all subordinate clauses',
    ],
    rationale: 'Trained by Quintilian yet shaped by Silver Age taste, Pliny balances Ciceronian clarity with brisk antitheses, elegant tricola, concise «sententiae» (epigrams), and lively rhythm.',
    wrongReasons: [
      'Pliny deliberately varies shorter pointed clauses with periodic elegance rather than writing monotonous archaic blocks.',
      'Although he cites occasional Greek phrases, his «Epistulae» are crafted in prose rather than dactylic choral verse.',
      'His letters weave sophisticated subordinate syntax, metaphors, and rhetorical figures rather than bare supply lists.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an epistolary sentence reading «Legit diligenter, emendat severe, laudat benigne», which pair of rhetorical devices appears?',
    answer: 'Asyndeton and ascending tricolon with parallel verb-adverb word order',
    distractors: [
      'Polysyndeton and chiasmus reversing every consecutive grammatical slot',
      'Hyperbaton and oxymoron pairing logically contradictory nouns',
      'Apostrophe and onomatopoeia imitating the sound of a crowd',
    ],
    rationale: 'Three parallel two-word cola («verb + adverb») joined without conjunctions produce asyndeton + tricolon, a signature Silver Latin device Pliny uses for crisp, memorable characterization.',
    wrongReasons: [
      'Polysyndeton repeats conjunctions («et ... et ... et»), whereas this line omits conjunctions completely and keeps strict parallel (not chiastic) order.',
      'No words are violently separated (hyperbaton) and no contradictory noun pair (oxymoron) appears in the three balanced clauses.',
      'The sentence describes a critic\'s habits in the third person rather than directly addressing an absent entity or mimicking sounds.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why does Pliny complain in «Epistulae» about guests who arrive late to recitations or slip out before the speaker finishes?',
    answer: 'He views attentive listening as a duty of literary culture and «amicitia»',
    distractors: [
      'He charged high admission tickets and lost money when guests left early',
      'Roman law fined any senator who left an auditorium before sunset',
      'He believed audiences should never listen to friends\' poetry readings',
    ],
    rationale: 'Pliny treats mutual attendance at recitations as both a moral duty of «amicitia» and a barometer of Rome\'s intellectual vitality, contrasting lazy listeners with his own loyal support.',
    wrongReasons: [
      'Literary recitations were free invitation-only cultural events among peers rather than commercial ticketed shows.',
      'Attendance was governed by elite social etiquette and friendship, not by statutory sunset fines.',
      'Pliny passionately championed recitations and boasted of staying through friends\' readings even when busy.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In the Plinian-style sentence «Gratum est quod litteras meas tam diligenter legisti», what is the best literal translation?',
    answer: '«It is pleasing that you read my letter so carefully»',
    distractors: [
      '«It is grateful because you will read my alphabet quickly»',
      '«I am pleased that you sent my books back without reading them»',
      '«It was pleasant while you were writing your own long letters»',
    ],
    rationale: 'Neuter predicate «gratum est» takes substantive «quod» ("the fact that"), plural «litteras» idiomatically means "a letter," and perfect «legisti» translates "you read / have read."',
    wrongReasons: [
      '«Gratum» means "pleasing / welcome" here, plural «litterae» denotes a letter rather than an alphabet, and «legisti» is past tense.',
      'The verb «legisti» means "you read" (from «lego») and «diligenter» means "carefully," the opposite of leaving it unread.',
      'Main verb «est» is present ("is") and «litteras meas» specifies "my letter," not the recipient\'s own writing.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Quanto magis studia colimus, tanto beatiores vivimus», how do «quanto ... tanto» function grammatically?',
    answer: 'Ablatives of degree of difference correlating two comparative ideas',
    distractors: [
      'Datives of reference attached to two superlative nouns of place',
      'Locative adverbs specifying the exact Italian town where Pliny lived',
      'Accusatives of extent of time measuring years spent at court',
    ],
    rationale: 'Correlative «quanto ... tanto» ("by how much ... by so much," idiomatically "the more ... the more") are neuter ablatives of degree of difference linking paired comparatives («magis», «beatiores»).',
    wrongReasons: [
      'These correlatives express proportional comparison in the ablative case rather than datives of reference with superlatives.',
      'Locative forms indicate place where (like «Romae»), whereas «quanto ... tanto» quantify proportional degree.',
      'Extent of time takes the accusative case (e.g., «multos annos»), not the ablative endings «-o».',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In «Non minus amicis quam sibi consulere debet vir bonus», what is the grammatical case and meaning of «amicis» and «sibi»?',
    answer: 'Datives governed by «consulere» («take thought for / look out for»)',
    distractors: [
      'Ablatives of accompaniment meaning «to consult together with friends»',
      'Accusatives of direct object meaning «to ask advice from friends»',
      'Nominatives serving as compound subjects of the modal verb «debet»',
    ],
    rationale: 'The verb «consulo» changes meaning by case: with accusative it means "consult / ask advice of," whereas with dative («amicis», «sibi») it means "look out for the interests of."',
    wrongReasons: [
      'Ablative of accompaniment requires the preposition «cum» («cum amicis»), and «sibi» is strictly dative, never ablative.',
      'With an accusative direct object «consulo» means "ask advice of," but «amicis» and «sibi» are unmistakably dative forms.',
      'The sole nominative subject matching singular «debet» is «vir bonus» ("a good man").',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'When translating Pliny\'s «Vale» at the close of a letter, what exact grammatical form is «Vale»?',
    answer: 'Present active imperative singular of «valeo» («Be well / Farewell»)',
    distractors: [
      'Perfect active infinitive meaning «to have been strong previously»',
      'Third-person singular present subjunctive expressing polite doubt',
      'Vocative singular noun addressing the city valley of Comum',
    ],
    rationale: 'Second-conjugation «valeo, valere» ("be strong, be well") drops «-re» from its infinitive to form the singular imperative «Vale»—the standard warm closing of classical Latin letters.',
    wrongReasons: [
      'The perfect active infinitive ends in «-isse» («valuisse»), not the short imperative ending «-e».',
      'The third-person present subjunctive of «valeo» is «valeat», whereas «Vale» is a direct second-person command/wish.',
      '«Vale» is a verb form from «valeo», distinct from the 3rd-declension noun «vallis, vallis» ("valley").',
    ],
  },

  // ===================== UNIT 3 (+16 items) =====================
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why did Pliny the Younger originally compose «Epistulae» 6.16 about the 79 CE eruption of Mount Vesuvius?',
    answer: 'To supply his friend Tacitus with eyewitness material for his «Histories»',
    distractors: [
      'To defend himself against criminal charges before the Roman senate',
      'To advertise beachfront villas for sale near Misenum and Stabiae',
      'To petition Emperor Nero for emergency funds to rebuild Pompeii',
    ],
    rationale: 'The historian Tacitus requested an accurate account of Pliny the Elder\'s death so he could hand it down to posterity in his «Histories», giving Pliny the Younger a chance to immortalize his uncle.',
    wrongReasons: [
      'Pliny was not on trial; he wrote willingly in response to Tacitus\'s scholarly request for historical testimony.',
      'The letter commemorates his uncle\'s scientific curiosity and rescue mission rather than promoting real estate.',
      'The eruption occurred in 79 CE under Emperor Titus (and the letter was written under Trajan), long after Nero\'s death in 68 CE.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In «Epistulae» 6.16, what urgent message transforms Pliny the Elder\'s planned scientific observation boat into a full-fleet naval rescue?',
    answer: 'A terrified note from Rectina pleading for rescue from her coastal villa',
    distractors: [
      'A sealed imperial summons ordering him to sail straight to Ostia',
      'A merchant report announcing pirates had seized the port of Puteoli',
      'A philosophical treatise sent by Seneca debating volcanic earthquakes',
    ],
    rationale: 'Although Pliny the Elder first ordered a light «liburnica» vessel out of pure scholarly curiosity, receiving Rectina\'s plea from beneath the volcano prompted him to launch large «quadriremes» to rescue coastal residents.',
    wrongReasons: [
      'No imperial decree redirected him to Ostia; he acted spontaneously out of compassion for trapped Campanian neighbors.',
      'The emergency on the Bay of Naples came from volcanic pumice and falling ash rather than maritime pirates.',
      'Seneca had died fourteen years earlier in 65 CE, and Rectina\'s note was a desperate plea for immediate evacuation.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'How do «Epistulae» 6.16 and 6.20 complement one another in Pliny\'s portrayal of the Vesuvius disaster?',
    answer: '6.16 honors Pliny the Elder\'s heroism; 6.20 recounts young Pliny\'s own ordeal at Misenum',
    distractors: [
      '6.16 describes events in Britain, while 6.20 focuses on Bithynia-Pontus',
      '6.16 denies any eruption occurred, while 6.20 retracts that earlier claim',
      '6.16 is written by Trajan, while 6.20 is written by Vergil\'s executor',
    ],
    rationale: 'After sending Tacitus the account of his uncle\'s final voyage and death (6.16), Pliny followed up in 6.20 with his own terrifying escape alongside his mother amid ash, tremors, and darkness at Misenum.',
    wrongReasons: [
      'Both letters stay centered on the Bay of Naples during the August/autumn 79 CE eruption of Mount Vesuvius.',
      'Both letters vividly document the real catastrophe from two complementary eyewitness vantage points.',
      'Both 6.16 and 6.20 were authored by Pliny the Younger to the historian Cornelius Tacitus.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Pliny the Elder declares «Fortes fortuna iuvat» before sailing toward Stabiae, how does his nephew frame his uncle\'s character?',
    answer: 'Merges scientific curiosity with calm Stoic courage and rescue duty',
    distractors: [
      'Condemns his uncle as reckless for ignoring imperial fleet orders',
      'Portrays him as fleeing in panic to save his private library scrolls',
      'Suggests his uncle cared nothing for frightened friends along the coast',
    ],
    rationale: 'Pliny transforms his uncle\'s voyage from scholarly observation ("ut eruditissimo viro") into heroic rescue ("quod studioso animo incohaverat, obit maximo"), highlighting calm leadership amid terror.',
    wrongReasons: [
      'Pliny the Elder was himself commander of the imperial fleet at Misenum and is praised, never condemned, for launching warships to rescue citizens.',
      'Rather than fleeing danger, he sailed directly into the ash fall to rescue Rectina and comfort his friend Pomponianus.',
      'He deliberately diverted warships toward the stricken coast specifically to save endangered residents and friends.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'In «Epistulae» 6.20, why does the teenage Pliny remain behind at Misenum reading and excerpting Livy even as earthquakes begin?',
    answer: 'Highlights youthful composure and scholarly habit later tested by real panic',
    distractors: [
      'Shows that he was physically locked inside a cellar by Roman soldiers',
      'Indicates he had never heard of the historian Livy before that morning',
      'Proves that Misenum felt no tremors or ash clouds during the eruption',
    ],
    rationale: 'Pliny candidly notes that his calm study of Livy at eighteen reflected a mix of steadfastness and youthful inexperience ("nescio constantiam vocem an imprudentiam"), humanizing his later flight through pitch darkness.',
    wrongReasons: [
      'He stayed voluntarily to finish assigned excerpts for his uncle rather than being imprisoned by soldiers.',
      'Excerpting Livy shows active, disciplined familiarity with Rome\'s great Augustan historian.',
      'Tremors grew so violent at Misenum that buildings shook and carts rolled backward even on level ground.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In «Epistulae» 6.20, Pliny quotes Vergil\'s Aeneas («Quamquam animus meminisse horret ... incipiam») at the outset of his narrative. What literary effect does this allusion create?',
    answer: 'Elevates his escape from Vesuvius to an epic trial of «pietas» like Aeneas fleeing Troy',
    distractors: [
      'Mocks Vergil\'s poetry as poorly suited to serious historical catastrophes',
      'Proves that Vergil survived long enough to witness Vesuvius alongside Pliny',
      'Signals that the rest of letter 6.20 will be written in hexameter verse',
    ],
    rationale: 'By echoing «Aeneid» 2.12-13, Pliny aligns his own reluctant narrative and devoted refusal to abandon his mother during the volcanic darkness with Aeneas rescuing his family from burning Troy.',
    wrongReasons: [
      'Quoting Vergil at a solemn opening honors the epic poet rather than mocking him.',
      'Vergil died in 19 BCE, nearly a century before the 79 CE eruption of Vesuvius.',
      'After the brief poetic quotation, Pliny narrates the entire disaster in dramatic Silver Latin prose.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Why did Emperor Trajan dispatch Pliny as special imperial legate to the province of Bithynia-Pontus around 110 CE?',
    answer: 'To audit municipal finances, curb waste, and restore orderly governance',
    distractors: [
      'To lead an invasion of Britain across the northern English Channel',
      'To punish Pliny with exile after a failed treason trial in Rome',
      'To close every Greek-speaking city council permanently by decree',
    ],
    rationale: 'Bithynia-Pontus suffered from mismanaged civic budgets, stalled building projects, and factionalism; Trajan appointed Pliny—an experienced treasury official—to restore fiscal discipline and administrative order.',
    wrongReasons: [
      'Bithynia-Pontus lay in northwestern Asia Minor (modern Turkey), far from Roman military campaigns in Britain.',
      'The special legateship («legatus Augusti pro praetore») was a prestigious mark of imperial trust, not punitive exile.',
      'Pliny worked with local Greek cities («boule» and magistrates) to fix finances rather than abolishing municipal self-government.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does the literary style of Pliny\'s Book 10 correspondence with Trajan differ from Books 1-9?',
    answer: 'Uses brisk, formal administrative prose seeking concise imperial rulings',
    distractors: [
      'Consists solely of lighthearted villa descriptions and love poetry',
      'Adopts casual slang addressing the emperor with the informal pronoun «tu»',
      'Eliminates all specific provincial details in favor of mythological myths',
    ],
    rationale: 'Book 10 preserves authentic official dispatches («Domine») and Trajan\'s terse, practical replies—stripping away leisure ornament to focus on budgets, aqueducts, fires, prisons, and legal precedents.',
    wrongReasons: [
      'Villa essays and romantic letters to Calpurnia appear in Books 1-9, whereas Book 10 focuses on imperial administration.',
      'Pliny consistently addresses Trajan with formal deference («Domine» / "Sire"), never casual street slang.',
      'Book 10 is prized by historians precisely for its concrete legal, civic, and financial details from Bithynian towns.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'When Trajan rejects Pliny\'s proposal to form a local firemen\'s guild («collegium fabrorum») in Nicomedia, what imperial concern motivates the refusal?',
    answer: 'Fear that organized associations could quickly turn into political factions',
    distractors: [
      'Belief that fires never threatened wooden buildings in Bithynian cities',
      'Lack of any water pumps or buckets anywhere in the Roman Empire',
      'Opposition to spending imperial money on any civic buildings whatsoever',
    ],
    rationale: 'Trajan instructs Pliny to supply firefighting equipment and mobilize property owners directly, warning that guilds («hetaeriae») in politically turbulent provinces routinely evolved into disruptive factions.',
    wrongReasons: [
      'Trajan acknowledges the devastating fire at Nicomedia and mandates firefighting equipment rather than denying fire danger.',
      'The emperor specifically orders Pliny to provide fire apparatus («quae ad coercendos ignes auxilio esse possint»).',
      'Trajan approved well-planned public works like aqueducts when properly budgeted; his objection here was political security.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Epistulae» 10.96, why does Pliny write to Trajan regarding Christians brought before his tribunal in Bithynia-Pontus?',
    answer: 'He had never attended Christian trials and sought clear legal guidance',
    distractors: [
      'He wanted permission to construct a new imperial palace in Nicomedia',
      'He planned to grant immediate Roman citizenship to every accused prisoner',
      'He had already received a detailed written constitution covering the case',
    ],
    rationale: 'Pliny candidly admits he had never participated in «cognitiones de Christianis», asking Trajan whether age matters, whether recantation earns pardon, and whether the name itself or associated crimes are punishable.',
    wrongReasons: [
      'Letter 10.96 deals strictly with judicial procedure regarding accused Christians, not palace construction.',
      'Pliny actually executed persistent confessors while sending Roman citizens to Rome, rather than granting blanket citizenship.',
      'The entire purpose of his inquiry is that no clear imperial statute existed to guide provincial governors.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Epistulae» 10.97, what legal policy does Emperor Trajan establish in response to Pliny\'s inquiry about Christians?',
    answer: 'Refuse anonymous lists and hunts; punish only proven refusal to recant',
    distractors: [
      'Launch house-to-house police raids using anonymous denunciations immediately',
      'Declare Christianity the official state religion of Bithynia-Pontus at once',
      'Deport every provincial resident to Rome without holding any local hearing',
    ],
    rationale: 'Trajan\'s rescript («Conquirendi non sunt») forbids active hunting and rejects anonymous pamphlets ("nam et pessimi exempli nec nostri saeculi est"), pardoning those who offer supplication to Roman gods.',
    wrongReasons: [
      'Trajan explicitly bans proactive searches («conquirendi non sunt») and condemns anonymous accusations as unworthy of his age.',
      'Offering incense and wine to Roman gods and the emperor\'s statue remained the test of civic loyalty for pardon.',
      'Only Roman citizens were sent to Rome for trial; provincial non-citizens were adjudicated directly by the governor.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'What does Pliny\'s report of what Christians actually did at dawn meetings («Epistulae» 10.96) reveal to historians?',
    answer: 'Early worship involved hymns, moral oaths against crime, and a shared ordinary meal',
    distractors: [
      'Pliny uncovered armed rebel arsenals stored beneath provincial bathhouses',
      'Witnesses confessed to treasonous conspiracies against Trajan\'s legions',
      'Pliny found no evidence that any Christians lived outside Italy in 112 CE',
    ],
    rationale: 'Even after questioning former believers and two enslaved deaconesses under torture, Pliny reports finding only harmless dawn hymns, oaths against theft and fraud, and an ordinary meal—calling it "superstitio prava."',
    wrongReasons: [
      'Pliny explicitly notes that his investigation found no criminal conspiracy or weapons, only peaceful religious practices.',
      'Even interrogated witnesses described ethical vows forbidding robbery, adultery, and breach of trust rather than treason.',
      'Pliny remarks that the movement had spread widely across towns, villages, and countryside in Asia Minor.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Comparing Pliny\'s Books 1-9 with Book 10, what overarching picture of Roman imperial governance under Trajan emerges?',
    answer: 'A balance of personal elite ethics, civic pride, and pragmatic imperial oversight',
    distractors: [
      'Complete administrative anarchy in which emperors never answered governors',
      'A purely democratic republic where provincial governors ignored emperors',
      'A society uninterested in public architecture, law, or written records',
    ],
    rationale: 'Together, Pliny\'s private and official letters reveal a highly literate administrative world where senatorial ideals of «humanitas» and civic benefaction operated within cautious, practical imperial supervision.',
    wrongReasons: [
      'Trajan\'s prompt, focused rescripts across Book 10 demonstrate attentive imperial communication rather than administrative anarchy.',
      'Pliny operated under the Principate as Trajan\'s appointed imperial legate, deferring constantly to the emperor\'s authority.',
      'Aqueducts, baths, theaters, legal rescripts, and published epistles prove Rome\'s intense investment in law and civic infrastructure.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'When synthesizing a paired-passage essay linking Pliny\'s Vesuvius letters with his Bithynia dispatches, which recurring theme connects both texts most persuasively?',
    answer: 'Dutiful Roman leadership («officium») maintaining order and reason under pressure',
    distractors: [
      'A shared rejection of all Roman public service in favor of monastic solitude',
      'Identical descriptions of volcanic ash burying the cities of Bithynia-Pontus',
      'Hostility toward written documentation and empirical investigation of facts',
    ],
    rationale: 'Whether honoring his uncle\'s calm rescue at Stabiae or carefully investigating facts before ruling in Bithynia, Pliny repeatedly champions rational inquiry, composure, and conscientious «officium».',
    wrongReasons: [
      'Pliny consistently celebrates active civic duty and imperial service rather than rejecting public life.',
      'Mount Vesuvius erupted in Campania (Italy), whereas Bithynia-Pontus was a distinct province in northern Asia Minor.',
      'Both sets of letters highlight meticulous fact-gathering—observing natural phenomena at Misenum and checking evidence in court.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Why must historians evaluate Pliny\'s letters critically as primary sources rather than reading them as wholly unbiased journalism?',
    answer: 'Pliny curated Books 1-9 to highlight his own virtues and elite class viewpoint',
    distractors: [
      'All ten books were forged in the nineteenth century with no Roman manuscripts',
      'Pliny never lived in Italy or held any magistracy during Trajan\'s reign',
      'Roman letters could not mention real people, places, or historical dates',
    ],
    rationale: 'Although Pliny provides invaluable eyewitness evidence, his letters reflect a wealthy senator\'s self-fashioning and elite assumptions—meaning historians read both what he foregrounds and what he leaves unsaid.',
    wrongReasons: [
      'Pliny\'s correspondence is authenticated across medieval manuscripts and corroborated by inscriptions from Comum and Asia Minor.',
      'Inscriptions and Tacitus\'s testimony independently confirm Pliny\'s consulship (100 CE) and Bithynian governorship under Trajan.',
      'Pliny names scores of historical figures (Tacitus, Trajan, Suetonius, Martial) and documented events like the 79 CE eruption.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In an AP Latin paired-passage argument comparing Pliny\'s «Epistulae» 6.16 and Vergil\'s «Aeneid» Book 2, what counts as the strongest textual evidence?',
    answer: 'Targeted Latin citations from both texts tied directly to how each author portrays duty in crisis',
    distractors: [
      'Long English plot summaries without quoting or analyzing a single Latin phrase',
      'Analyzing only Pliny in depth while mentioning Vergil in one closing sentence',
      'Listing ten rhetorical terms without connecting any term to meaning or context',
    ],
    rationale: 'High-scoring AP Latin essays anchor claims in specific Latin words or short phrases from BOTH passages, explaining explicitly how grammar, diction, and context illuminate the shared theme.',
    wrongReasons: [
      'Plot summary without textual analysis of the Latin fails to demonstrate close reading of either author\'s craft.',
      'A paired-passage essay requires balanced engagement with both texts rather than treating one as an afterthought.',
      'Naming rhetorical figures without interpreting their thematic effect earns minimal analytical credit on AP Latin rubrics.',
    ],
  },
];

module.exports = { LATIN_ITEMS_WAVE11_A };

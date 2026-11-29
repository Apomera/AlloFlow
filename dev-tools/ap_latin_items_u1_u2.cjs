#!/usr/bin/env node
'use strict';

// 66 Original Text-Accessible AP Latin (Revised 2025/2026 CED) Items:
// Unit 1: Teacher's Choice — Prose & Sight Foundations (33 items: 1.1=7, 1.2=7, 1.3=7, 1.4=6, 1.5=6)
// Unit 2: Pliny's Letters — Roman Society, Rhetoric & Daily Life (33 items: 2.1=7, 2.2=7, 2.3=7, 2.4=6, 2.5=6)

const LATIN_ITEMS_U1_U2 = [
  // ===================== UNIT 1: PROSE & SIGHT FOUNDATIONS (33 items) =====================
  // Topic 1.1 (7 items): Noun & Adjective Morphology (Declensions 1-5, Core Case Syntax & Agreement)
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In the clause «Legatus consilia civium audivit», what case, number, and syntactic function does «civium» have?',
    answer: 'Genitive plural (3rd-declension i-stem), possessive',
    distractors: [
      'Accusative singular masculine acting as direct object of «audivit»',
      'Ablative plural showing means by which the envoy heard plans',
      'Nominative plural serving as the grammatical subject of the clause',
    ],
    rationale: '«Civis, civis» is a 3rd-declension i-stem noun whose genitive plural ends in «-ium» («civium»), specifying possession ("the plans OF the citizens").',
    wrongReasons: [
      'The accusative direct object of «audivit» is neuter plural «consilia», not the genitive plural «civium».',
      'Third-declension ablative plural ends in «-ibus» («civibus») rather than the genitive plural ending «-ium».',
      'The singular nominative subject is «Legatus», which matches the singular verb «audivit» in number.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Which adjective form agrees correctly in case, number, and gender with the ablative singular noun «duce» («dux, ducis», m.)?',
    answer: 'forti («fortis, forte», 3rd-declension adjective)',
    distractors: [
      'fortem (accusative singular masculine or feminine form)',
      'fortium (genitive plural modifying plural third-declension nouns)',
      'fortia (nominative or accusative neuter plural adjective form)',
    ],
    rationale: 'Standard 3rd-declension adjectives («fortis, forte») are i-stems taking «-i» in the ablative singular across all genders, so «duce forti» means "with a brave leader."',
    wrongReasons: [
      '«Fortem» is accusative singular and cannot agree in case with the ablative singular noun «duce».',
      '«Fortium» is genitive plural and disagrees in both case and number with singular ablative «duce».',
      '«Fortia» is neuter plural nominative/accusative, whereas «duce» is masculine ablative singular.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Magna flumina per campos fluunt», why do «magna» and «flumina» both end in «-a» despite being plural?',
    answer: 'Neuter nominative and accusative plurals always end in «-a»',
    distractors: [
      'Both words belong to the first declension feminine singular paradigm',
      'Latin verbs ending in «-unt» force every subject to take a singular form',
      '«Flumina» is an indeclinable Greek adverb modifying the preposition «per»',
    ],
    rationale: 'Across every Latin declension (2nd, 3rd, 4th), neuter nominative and accusative plural nouns and adjectives end in «-a» («magna flumina» = "great rivers"), matching plural «fluunt».',
    wrongReasons: [
      '«Flumen, fluminis» is a 3rd-declension neuter noun rather than a 1st-declension feminine singular noun.',
      'The 3rd-plural ending «-unt» requires a plural nominative subject rather than forcing singular noun forms.',
      '«Flumina» is a fully declined plural noun serving as subject rather than an indeclinable adverb.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In the prose sentence «Impetu hostium fracto, milites in castris manserunt», which declension and case is «impetu»?',
    answer: '4th-declension ablative singular in an ablative absolute',
    distractors: [
      '2nd-declension dative singular serving as indirect object of «manserunt»',
      '5th-declension nominative plural acting as subject of the main verb',
      '1st-declension accusative singular governed by the preposition «in»',
    ],
    rationale: '«Impetus, impetus» (m.) is a 4th-declension noun whose ablative singular ends in long «-u» («impetu»), paired with «fracto» to form an ablative absolute ("with the enemy\'s attack broken").',
    wrongReasons: [
      'Second-declension dative singular ends in «-o», whereas «-u» is the signature 4th-declension ablative singular.',
      'Fifth-declension nouns end in «-es» and «-ei», not «-u», and «milites» is the nominative plural subject.',
      'First-declension accusative singular ends in «-am», whereas «in castris» is a separate prepositional phrase.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Omnibus rebus paratis, naves portum reliquerunt», which declension does «rebus» belong to, and what case is it?',
    answer: '5th declension («res, rei»), ablative plural',
    distractors: [
      '3rd declension («rex, regis»), nominative plural masculine',
      '4th declension («manus, manus»), accusative plural feminine',
      '2nd declension («vir, viri»), genitive singular masculine',
    ],
    rationale: '«Res, rei» (f.) is the most frequent 5th-declension noun; its dative and ablative plural «rebus» combines here with «omnibus» and «paratis» in an ablative absolute ("with all things prepared").',
    wrongReasons: [
      'The 3rd-declension noun «rex, regis» forms its nominative plural as «reges», not «rebus».',
      'Fourth-declension accusative plural ends in «-us» («manus»), whereas «-ebus» is uniquely 5th-declension.',
      'Second-declension genitive singular ends in «-i» («viri») rather than the plural ending «-ebus».',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Senator epistulam amico fideli misit», what case and syntactic use is «amico fideli»?',
    answer: 'Dative singular, indirect object of «misit»',
    distractors: [
      'Ablative singular expressing the instrument used to write the letter',
      'Genitive singular indicating who owned the senator\'s private house',
      'Vocative singular addressing the friend directly inside spoken dialogue',
    ],
    rationale: 'Verbs of sending, giving, and telling («mitto») govern a dative indirect object: «amico fideli» ("to a loyal friend"), showing 2nd-declension «-o» agreeing with 3rd-declension adjective «-i».',
    wrongReasons: [
      'Although «-o» and «-i» can also be ablative, «mitto» with a person requires the dative indirect object ("to a friend").',
      'Genitive singular of «amicus» is «amici» and of «fidelis» is «fidelis», neither matching «amico fideli».',
      'Direct-address vocative singular of «amicus» would be «amice», not «amico».',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'lat-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «Nauta bonus periculorum memor non timuit», why does the nominative masculine noun «nauta» take the «-us» adjective «bonus»?',
    answer: '«Nauta» is masculine despite its 1st-declension «-a» form',
    distractors: [
      'First-declension nouns may arbitrarily choose any gender ending in prose',
      '«Bonus» actually modifies the neuter genitive plural noun «periculorum»',
      'Latin prohibits 1st-declension nouns from ever being modified by adjectives',
    ],
    rationale: 'Occupation nouns in the 1st declension («nauta», «agricola», «poeta», «scriba») are grammatically masculine; adjectives agree in gender, number, and case rather than rhyming in spelling.',
    wrongReasons: [
      'Latin grammatical gender is fixed per noun rather than chosen arbitrarily by prose writers.',
      '«Bonus» is nominative masculine singular and cannot agree with genitive neuter plural «periculorum».',
      'First-declension nouns routinely take adjectives matching their true case, number, and gender.',
    ],
  },

  // Topic 1.2 (7 items): Verb Morphology (Conjugations 1-4, Six Indicative Tenses, Voice & Deponents)
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Compare «ducet» («duco, ducere», 3rd conj.) and «docebit» («doceo, docere», 2nd conj.). What do BOTH verbs share?',
    answer: 'Both are 3rd-person singular future active indicative',
    distractors: [
      'Both are 3rd-person singular present active indicative verbs',
      'Both are imperfect passive verbs describing ongoing past action',
      'Both are perfect active subjunctive forms used in indirect questions',
    ],
    rationale: 'First and second conjugations form the future with «-bo/-bi-/-bu-» («docebit»), whereas third and fourth conjugations form the future with «-a-/-e-» («ducet» = "he/she will lead").',
    wrongReasons: [
      'Third-conjugation present indicative is «ducit» ("leads") and second-conjugation present is «docet» ("teaches").',
      'Imperfect passive forms carry «-ba-» plus passive endings («ducebatur», «docebatur»), absent here.',
      'Perfect active subjunctives build on the 3rd principal part with «-eri-» («duxerit», «docuerit»).',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'How should the deponent verb «proficiscuntur» («proficiscor, proficisci, profectus sum») be translated accurately?',
    answer: 'They set out / they are setting out (active meaning)',
    distractors: [
      'They are being set out passively by another commanding officer',
      'They had set out long before the narrative action began',
      'They will have been sent away in the future perfect passive',
    ],
    rationale: 'Deponent verbs exhibit passive endings («-ntur») with strictly active meaning; present indicative «proficiscuntur» means "they set out / depart."',
    wrongReasons: [
      'Translating a deponent verb passively ignores the defining rule of Latin deponency.',
      'Pluperfect active meaning requires the perfect participle plus «erant» («profecti erant»).',
      'Future perfect forms of deponents use the participle plus «erunt» («profecti erunt»).',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Epistulae a legato cotidie scribebantur», which tense and voice are marked by «scribebantur»?',
    answer: 'Imperfect passive indicative ("were being written")',
    distractors: [
      'Pluperfect active indicative ("had written daily to the province")',
      'Future active indicative ("will write daily letters to Trajan")',
      'Perfect passive indicative ("were written once and completed")',
    ],
    rationale: 'The infix «-ba-» marks imperfect tense (repeated/ongoing past action, reinforced by «cotidie») and «-ntur» marks 3rd-plural passive ("letters were being written daily by the legate").',
    wrongReasons: [
      'Pluperfect active builds on the 3rd principal part with «-era-» («scripserant»), not «-ba-».',
      'Third-conjugation future active 3pl is «scribent» without «-ba-» or passive «-ntur».',
      'Perfect passive is compound («scriptae sunt»), conveying single completed action rather than repeated «cotidie».',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Si hoc feceris, laudem accipies», what tense is «feceris» and why does Latin use it inside this future more vivid condition?',
    answer: 'Future perfect indicative, marking action completed prior to «accipies»',
    distractors: [
      'Imperfect passive subjunctive describing an impossible present wish',
      'Present imperative ordering the listener to refuse all public praise',
      'Pluperfect indicative showing action finished centuries before speaking',
    ],
    rationale: 'Latin is far stricter about temporal precision than English: in future conditions, «feceris» (future perfect) marks an action completed before the future main verb «accipies» ("if you [will have] done this, you will receive praise").',
    wrongReasons: [
      'Imperfect passive subjunctive ends in «-reris» and expresses present contrary-to-fact conditions, not future vivid ones.',
      'Present imperatives use «fac» without personal endings like «-eris».',
      'Pluperfect indicative uses «-era-» («feceratis/feceras») rather than future-perfect «-eri-».',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Urbs ab hostibus oppugnata erat», what tense, voice, and literal translation fit «oppugnata erat»?',
    answer: 'Pluperfect passive indicative — "had been attacked"',
    distractors: [
      'Present active indicative — "is attacking the hostile army now"',
      'Perfect passive indicative — "was attacked or has been attacked"',
      'Future passive indicative — "will be attacked tomorrow at dawn"',
    ],
    rationale: 'The perfect passive participle «oppugnata» (agreeing feminine singular with «urbs») plus imperfect «erat» forms the pluperfect passive indicative ("the city had been attacked by the enemies").',
    wrongReasons: [
      'Present active indicative is «oppugnat», with no participle or passive «erat» auxiliary.',
      'Perfect passive uses present «est» («oppugnata est») rather than imperfect «erat».',
      'Future passive indicative of a 1st-conjugation verb is synthetic «oppugnabitur».',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Which irregular Latin verb produces the forms «fero, ferre, tuli, latus» ("to bear, carry, endure")?',
    answer: '«fero» — frequently compounded as «affero», «confero», «refero»',
    distractors: [
      '«fio» — used as the passive voice of «facio» ("to become")',
      '«eo» — irregular motion verb meaning "to go" («ire, ii, itum»)',
      '«volo» — irregular verb meaning "to wish" («velle, volui»)',
    ],
    rationale: '«Fero, ferre, tuli, latus» is one of the highest-frequency irregular verbs in both Pliny and Vergil, generating essential compounds like «affero» (bring to) and «refero» (report/bring back).',
    wrongReasons: [
      '«Fio, fieri, factus sum» supplies the passive of «facio» rather than using «tuli/latus».',
      '«Eo, ire, ii, itum» means "to go" and has completely different principal parts.',
      '«Volo, velle, volui» lacks a fourth principal part and means "to want/wish."',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'lat-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «Audiebamus cives clamoribus turbari», why is «turbari» a present PASSIVE infinitive rather than an active one?',
    answer: '1st-conjugation present passive infinitives replace final «-e» with «-i»',
    distractors: [
      'All Latin verbs ending in «-i» are 2nd-declension nominative plural nouns',
      '«Turbari» is a 1st-person singular perfect active indicative verb',
      'Latin infinitives never change endings between active and passive voice',
    ],
    rationale: 'In conjugations 1, 2, and 4, present passive infinitives change final «-e» to «-i» («turbare» -> «turbari», "to be disturbed"), while 3rd-conjugation verbs replace «-ere» entirely with «-i» («duci»).',
    wrongReasons: [
      'Context with head verb «audiebamus» and accusative subject «cives» confirms an indirect-statement infinitive, not a noun.',
      'First-person singular perfect active of «turbo» is «turbavi», not «turbari».',
      'Latin distinguishes active and passive infinitives clearly across present, perfect, and future forms.',
    ],
  },

  // Topic 1.3 (7 items): Participles, Ablative Absolutes, Gerunds, Gerundives & Indirect Statement
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In «Nuntius dixit exercitum ad urbem appropinquare», how should the present infinitive «appropinquare» be translated?',
    answer: '"was approaching" (contemporaneous with past «dixit»)',
    distractors: [
      '"had approached" (prior to the messenger\'s spoken report)',
      '"would approach" (subsequent to the messenger\'s arrival)',
      '"is approaching right now" (ignoring the past main verb)',
    ],
    rationale: 'Inside Latin indirect statement, infinitive tense is relative to the main verb: after past «dixit», a present infinitive («appropinquare») expresses simultaneous past action ("was approaching").',
    wrongReasons: [
      'Prior action before past «dixit» requires a perfect infinitive («appropinquavisse»).',
      'Subsequent action after past «dixit» requires a future infinitive («appropinquaturum esse»).',
      'Keeping English present tense after a past main verb violates standard sequence of tenses in translation.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Civibus timentibus, dux verba constantiae dixit», what grammatical construction is «Civibus timentibus»?',
    answer: 'Ablative absolute with a present active participle ("while citizens feared")',
    distractors: [
      'Dative indirect object showing to whom the leader handed weapons',
      'Accusative of duration of time telling how many hours they waited',
      'Passive periphrastic expressing what citizens were obligated to build',
    ],
    rationale: 'Noun («civibus») plus present active participle («timentibus») in the ablative, syntactically detached from the main clause subject «dux», forms an ablative absolute framing concurrent circumstance.',
    wrongReasons: [
      'Although «-ibus» can be dative, the independent participial frame sets circumstance ("while/although the citizens were fearing").',
      'Accusative of duration of time uses accusative time nouns (e.g., «tres horas»), never ablative participles.',
      'Passive periphrastic requires a gerundive in «-ndus» plus a form of «esse».',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Haec epistula mihi statim legenda est», what construction appears and how does «mihi» function?',
    answer: 'Passive periphrastic ("must be read") with «mihi» as dative of agent',
    distractors: [
      'Active future tense with «mihi» as ablative of personal agency',
      'Indirect statement with «mihi» serving as accusative subject',
      'Partitive genitive showing which portion of the letter was read',
    ],
    rationale: 'Gerundive («legenda», agreeing with «epistula») + «est» forms the passive periphrastic expressing obligation, and the person obligated («mihi») stands in the dative of agent ("by me").',
    wrongReasons: [
      'With a passive periphrastic, Latin uses the dative of agent («mihi»), not «a/ab» + ablative.',
      '«Mihi» is dative singular, not accusative, and «legenda est» is a finite indicative predicate, not an infinitive.',
      'Partitive genitive requires a genitive noun/pronoun rather than dative «mihi».',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does the phrase «ad pacem petendam» (gerundive) differ structurally from «ad petendum pacem» (gerund)?',
    answer: 'In «ad pacem petendam», the gerundive agrees with «pacem» in gender, number, and case',
    distractors: [
      '«Ad pacem petendam» means "against peace" whereas the gerund means "for war"',
      'Gerundives can only appear in poetry and are banned from Roman prose',
      '«Petendam» is a 1st-person plural subjunctive verb rather than a verbal adjective',
    ],
    rationale: 'Latin prose strongly prefers the gerundive construction («ad» + accusative noun + agreeing gerundive «petendam») to express purpose ("for seeking peace / in order to seek peace").',
    wrongReasons: [
      'Both phrases express identical purpose ("for seeking peace"); only the grammatical agreement mechanism differs.',
      'Prose authors like Pliny and Cicero use the «ad» + gerundive purpose phrase constantly.',
      '«Petendam» is an accusative feminine singular verbal adjective (gerundive), not a finite verb.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Plinius scripsit avunculum suum naves paravisse», how should the perfect infinitive «paravisse» be rendered?',
    answer: '"had prepared" (action completed prior to past «scripsit»)',
    distractors: [
      '"is preparing" (ongoing present action while readers read today)',
      '"will prepare" (future intention not yet carried out by his uncle)',
      '"was being prepared" (present passive infinitive with no direct object)',
    ],
    rationale: 'A perfect active infinitive («paravisse») inside indirect statement after a past main verb («scripsit») marks action prior to the writing ("Pliny wrote that his uncle HAD prepared ships").',
    wrongReasons: [
      'Present simultaneous action after past «scripsit» would use the present infinitive «parare».',
      'Future subsequent action would require the future active infinitive «paraturum esse».',
      '«Paravisse» is active with direct object «naves», whereas perfect passive would be «paratas esse».',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In «Nautae mare transituri deos precati sunt», what tense and voice is the participle «transituri»?',
    answer: 'Future active participle ("about to cross / intending to cross")',
    distractors: [
      'Perfect passive participle ("having already been crossed")',
      'Present active participle ("while crossing the harbor")',
      'Gerundive of passive necessity ("needing to be crossed")',
    ],
    rationale: 'The «-ur-» infix («transituri», agreeing masculine nominative plural with «nautae») signals the future active participle expressing imminent action or intention ("about to cross the sea").',
    wrongReasons: [
      'Perfect passive participles lack the «-ur-» infix («transitus», not «transiturus»).',
      'Present active participles end in «-ns / -nt-» («transeuntes»), not «-uri».',
      'Gerundives carry the «-nd-» infix («transeundus») rather than future-active «-ur-».',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'lat-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «Caesare duce, milites vicerunt», why is there NO visible participle inside this valid ablative absolute?',
    answer: 'Latin lacks a present participle of «esse», so two nouns imply "being"',
    distractors: [
      'The copyist accidentally deleted the main verb from the sentence',
      '«Duce» is actually an imperative verb ordering soldiers forward',
      'Ablative absolutes never contain participles in classical prose',
    ],
    rationale: 'Because classical Latin has no present participle of «esse», pairing two ablative nouns or a noun + adjective («Caesare duce», "with Caesar [being] leader") forms a standard nominal ablative absolute.',
    wrongReasons: [
      'The finite main verb «vicerunt» is intact; the ablative phrase is complete standard idiom without «esse».',
      'The singular imperative of «duco» is «duc», whereas «duce» is ablative singular of the noun «dux».',
      'Most ablative absolutes do use participles; nominal absolutes are a specific idiom substituting for missing «esse».',
    ],
  },

  // Topic 1.4 (6 items): Independent & Subordinate Subjunctive Clauses
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Classify the clause in «Legatus ad provinciam venit ut rem publicam adiuvaret» (with no correlative like «tam» or «tantus»).',
    answer: 'Purpose clause ("in order that he might help the state")',
    distractors: [
      'Result clause triggered by a hidden comparative adverb of degree',
      'Temporal indicative clause meaning "when he helped the state"',
      'Past contrary-to-fact condition expressing an unreal history',
    ],
    rationale: '«Ut» + imperfect subjunctive («adiuvaret») without a signpost correlative expresses Purpose in secondary sequence ("so that he might help / in order to help").',
    wrongReasons: [
      'Result clauses require a degree signpost («tam, ita, sic, tantus») absent from the main clause.',
      '«Adiuvaret» is imperfect subjunctive rather than indicative, ruling out temporal «ut» ("when/as").',
      'Contrary-to-fact conditions are introduced by «si / nisi», not by «ut».',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Plinius rogavit quid in oppido accidisset», why is «accidisset» in the pluperfect subjunctive?',
    answer: 'Indirect question in secondary sequence showing action prior to «rogavit»',
    distractors: [
      'Direct spoken question always demanding pluperfect subjunctive in Latin',
      'Purpose clause explaining why the town was originally constructed',
      'Hortatory independent subjunctive urging readers to leave the town',
    ],
    rationale: 'A verb of asking («rogavit») + interrogative word («quid») + subjunctive («accidisset») forms an indirect question; in secondary sequence, pluperfect subjunctive shows prior action ("what HAD happened").',
    wrongReasons: [
      'Direct questions take the indicative mood («Quid accidit?»), whereas indirect questions require the subjunctive.',
      'Purpose clauses are introduced by «ut» or «ne», never by the interrogative pronoun «quid».',
      'Hortatory subjunctives are 1st-person plural independent clauses ("let us..."), not subordinate «quid» clauses.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Si periculum vidisset, naves non solvisset», which type of conditional sentence is formed by the pluperfect subjunctive pair?',
    answer: 'Past contrary-to-fact condition ("if he had seen..., he would not have sailed")',
    distractors: [
      'Future more vivid condition predicting an upcoming summer voyage',
      'Present contrary-to-fact condition ("if he were seeing right now...")',
      'Simple past fact condition stating that he definitely saw the danger',
    ],
    rationale: 'Pluperfect subjunctive in both protasis («si vidisset») and apodosis («non solvisset») defines a past contrary-to-fact condition describing an unrealized past scenario.',
    wrongReasons: [
      'Future more vivid conditions use future / future perfect indicative, never pluperfect subjunctive.',
      'Present contrary-to-fact conditions use IMPERFECT subjunctive («si videret... non solveret»).',
      'Simple factual conditions use the indicative mood rather than the unreal subjunctive.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Cum nox atra venisset, tamen mater filium deserere noluit», which exact English conjunction best translates «Cum» given the cue «tamen»?',
    answer: '«Although» (concessive «cum» clause with subjunctive)',
    distractors: [
      '«With» (preposition governing an ablative plural noun)',
      '«In order that» (purpose clause introducing a future goal)',
      '«Because of» (preposition governing an accusative direct object)',
    ],
    rationale: 'When «cum» + subjunctive is paired with «tamen» ("nevertheless") in the main clause, «cum» carries a unmistakable concessive meaning ("Although black night had come, nevertheless...").',
    wrongReasons: [
      'The preposition «cum» ("with") governs an ablative noun, whereas here «cum» introduces a full subjunctive clause.',
      'Purpose clauses use «ut» or «ne», never the conjunction «cum».',
      '«Because of» is expressed by «propter» or «ob» + accusative rather than «cum» + «tamen».',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'How does Latin negate a Purpose clause versus a Result clause?',
    answer: 'Purpose uses «ne»; Result uses «ut non» (or «ut nemo / ut nihil»)',
    distractors: [
      'Both Purpose and Result clauses always use «ne» for negation',
      'Purpose uses «ut non»; Result uses «ne» exclusively in prose',
      'Latin forbids negative verbs inside all «ut» subjunctive clauses',
    ],
    rationale: 'A vital AP Latin diagnostic: negative Purpose takes «ne» ("lest / so that... not"), whereas negative Result retains «ut» followed by «non», «nemo», or «nihil» ("so... that not").',
    wrongReasons: [
      '«Ne» never introduces a negative Result clause in classical Latin syntax.',
      'This reverses the actual Latin rule: «ne» belongs to Purpose/Jussive, while «ut non» belongs to Result.',
      'Negative Purpose and negative Result clauses occur constantly in both Pliny and Vergil.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'lat-1', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «Utinam pax diu maneat!», what independent use of the subjunctive is signaled by «Utinam» + present subjunctive?',
    answer: 'Optative subjunctive expressing an attainable wish ("May peace endure!")',
    distractors: [
      'Deliberative question asking what the speaker ought to decide now',
      'Past contrary-to-fact wish lamenting something impossible yesterday',
      'Indirect command governed by a main verb of ordering or begging',
    ],
    rationale: '«Utinam» + present subjunctive marks an optative wish regarded as still possible ("Would that / May peace long remain!"), whereas imperfect/pluperfect optatives express unattainable wishes.',
    wrongReasons: [
      'Deliberative subjunctives appear in 1st-person questions («Quid faciam?»), not «utinam» exclamations.',
      'Unattainable past wishes take «utinam» + PLUPERFECT subjunctive («mansisset»), not present «maneat».',
      'No main verb of ordering appears here; «Utinam ... maneat!» is a standalone independent clause.',
    ],
  },

  // Topic 1.5 (6 items): Sight-Prose Reading Strategies, Periodic Sentence Architecture & Word-Order Tracking
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'A new prose sentence begins: «Quibus rebus cognitis, senatus legatos misit.» How should «Quibus rebus cognitis» be translated smoothly?',
    answer: '"And when these things had been learned" (connecting relative)',
    distractors: [
      '"Which things having been learned?" (direct question to the Senate)',
      '"Because the Senate knew nothing about the envoys" (negative clause)',
      '"After the envoys were sent to learn the news" (reversed sequence)',
    ],
    rationale: 'Sentence-initial «Quibus» is a connecting relative linking directly to the prior sentence ("and these things") inside a prior-tense ablative absolute ("when these matters had been learned").',
    wrongReasons: [
      'There is no question mark; a connecting relative acts like a demonstrative («his») rather than an interrogative.',
      'The ablative absolute states that the facts WERE learned («cognitis»), not ignored.',
      'Learning the facts («cognitis») happened BEFORE sending envoys («misit»), not afterward.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In a periodic prose sentence, why does an author like Pliny or Cicero frequently place the finite main verb at the very end after nested subordinate clauses?',
    answer: 'To hold logical tension until all conditions and causes resolve together',
    distractors: [
      'Because Latin grammar strictly bans placing a verb anywhere before the final word',
      'To confuse readers deliberately so they cannot identify the grammatical subject',
      'Because Roman scribes lacked spaces between words in formal manuscripts',
    ],
    rationale: 'Periodic architecture suspends the governing action while layering timing, motives, and concessions first, producing cohesive intellectual climax when the main verb clicks all clauses into place.',
    wrongReasons: [
      'Latin allows verbs in front or middle positions for emphasis; final placement is a deliberate rhetorical preference.',
      'Inflectional endings keep subjects and objects clear throughout periodic suspension rather than confusing readers.',
      'Periodic syntax is an oral and rhetorical craft dating back to spoken speeches, unrelated to manuscript spacing.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In sight prose, you encounter the unfamiliar verb «pervenire» inside «Milites ad oppidum nocte pervenerunt.» Using root and prefix analysis («per-» + «venio»), what does «pervenerunt» mean?',
    answer: 'They arrived / reached all the way to (the town)',
    distractors: [
      'They fled far away from the besieged fortress',
      'They completely forgot the name of the town at night',
      'They built new stone walls around the marketplace',
    ],
    rationale: 'Combining the intensive/through prefix «per-» with «venio» ("come") yields «pervenio» ("come all the way through -> arrive at / reach"), a high-yield sight-reading root deduction.',
    wrongReasons: [
      'Fleeing away would use «fugio» or «ab- / e-» prefixes rather than «per-» + «venio» + «ad».',
      'Nothing in the root «venio» (come) relates to forgetting («obliviscor»).',
      'Building walls uses «aedifico» or «munio», completely unrelated to the motion root «ven-».',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In «Nihil enim tam difficile est quod non studio vinci possit», where should «enim» be placed in English translation?',
    answer: 'At the opening of the sentence ("For nothing is so difficult...")',
    distractors: [
      'At the very end after «possit» as an untranslated exclamation',
      'Omitted completely because «enim» has no logical force in prose',
      'Translated as "nevertheless" contrasting with the previous sentence',
    ],
    rationale: '«Enim» ("for / indeed") is postpositive—sitting second in Latin yet logically explaining the preceding claim at the start of the English sentence.',
    wrongReasons: [
      '«Enim» is an explanatory conjunction placed first in English, never a trailing exclamation.',
      'Skipping logical connectors like «enim» forfeits exact literal-translation credit on AP Latin.',
      '«Tamen» means "nevertheless," whereas «enim» gives a supporting reason ("for").',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In sight prose, a writer begins a sentence with the direct object: «Hunc virum omnes cives admirabantur.» What rhetorical reason explains fronting accusative «Hunc virum»?',
    answer: 'Emphatic focus linking smoothly back to the man just mentioned',
    distractors: [
      'Making «Hunc virum» the grammatical subject who admired the citizens',
      'Turning the sentence into an indirect command governed by «omnes»',
      'Violating standard Latin case endings to imitate Greek epic poetry',
    ],
    rationale: 'Fronting the accusative «Hunc virum» ("THIS man all citizens admired") preserves clear case morphology while spotlighting continuity and emphasis on the previously introduced figure.',
    wrongReasons: [
      'Accusative singular «Hunc virum» cannot be the subject; nominative plural «omnes cives» matches plural «admirabantur».',
      'There is no «ut/ne» subjunctive command here—«admirabantur» is imperfect deponent indicative.',
      'Fronting an accusative object for rhetorical focus is completely standard classical Latin prose.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'lat-1', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In an unseen prose passage, you read «non modo ... sed etiam» framing two parallel clauses. What logical relationship does this correlative pair establish?',
    answer: 'Cumulative emphasis ("not only X, but also Y")',
    distractors: [
      'Mutual exclusion ("neither X nor Y could possibly happen")',
      'Strict temporal sequence ("before X occurred, Y ended")',
      'Contrary-to-fact negation ("if only X had never happened")',
    ],
    rationale: 'The high-frequency correlative pair «non modo ... sed etiam» ("not only ... but also") escalates from an initial fact to an even weightier second point in prose argumentation.',
    wrongReasons: [
      'Mutual exclusion uses «neque ... neque» ("neither ... nor"), not «non modo ... sed etiam».',
      'Temporal precedence uses «antequam / priusquam», not additive «sed etiam».',
      'Contrary-to-fact wishes use «utinam» + subjunctive rather than indicative correlatives.',
    ],
  },

  // ===================== UNIT 2: PLINY'S LETTERS — ROMAN SOCIETY, RHETORIC & DAILY LIFE (33 items) =====================
  // Topic 2.1 (7 items): Epistolary Genre, Pliny's Literary Persona (Epistulae) & Self-Fashioning
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In his opening letter (Epistulae 1.1), Pliny tells Septicius Clarus he collected letters composed «paulo curatius» ("with a bit more care"). What does this reveal about Books 1–9?',
    answer: 'They are artfully curated literary essays crafted for publication',
    distractors: [
      'They are accidental unedited grocery lists discovered after Pliny\'s death',
      'They are secret military dispatches written in coded shorthand for Trajan',
      'They are literal transcripts of Senate speeches delivered word for word',
    ],
    rationale: 'Pliny\'s modest understatement («paulo curatius») signals that Books 1–9 are carefully selected, polished single-theme literary letters arranged for artistic variety and lasting fame.',
    wrongReasons: [
      'Book 10 was published posthumously from archives, whereas Books 1–9 were deliberately edited and released by Pliny himself.',
      'Imperial administrative dispatches belong to Book 10, not the curated literary essays of Books 1–9.',
      'Although Pliny discusses his legal speeches, the Epistulae belong specifically to the polished epistolary genre.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Pliny\'s arrangement of Books 1–9 differ from a strict chronological diary or historical chronicle?',
    answer: 'He orders letters for thematic variety («varietas») rather than strict dates',
    distractors: [
      'He writes every single letter inside a book to the exact same recipient',
      'He dates every paragraph to the exact hour and minute like a ship\'s log',
      'He forbids mentioning personal reading, villas, or friendships in Books 1–9',
    ],
    rationale: 'In 1.1 Pliny notes he did not preserve strict historical order («non servato temporis ordine»), instead alternating courtroom drama, villa descriptions, ghost stories, and character sketches for artistic «varietas».',
    wrongReasons: [
      'Pliny deliberately addresses dozens of different friends, senators, and family members across each book.',
      'He explicitly disclaims chronological history-writing in favor of varied literary art.',
      'Reading, villas, and friendships sit at the very heart of Books 1–9.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Scholars describe Pliny\'s Books 1–9 as an exercise in "epistolary self-fashioning." Which composite portrait of himself does Pliny consistently project?',
    answer: 'The ideal humane, cultured, dutiful, and modest Roman senator',
    distractors: [
      'A rebellious outsider seeking to overthrow the Roman imperial principate',
      'An anti-intellectual soldier who despises books, poetry, and rhetoric',
      'A reclusive ascetic who gave away all property and fled civic office',
    ],
    rationale: 'Through carefully chosen anecdotes—defending provincials, endowing Comum\'s library, praising his wife, studying at villas—Pliny constructs an enduring literary monument as a model Roman statesman.',
    wrongReasons: [
      'Pliny thrived within the Trajanic principate and praised imperial stability rather than rebelling.',
      'Pliny cherished literature, composed light verse, and revered oratorical craft throughout his letters.',
      'He balanced private villas with an active senatorial career climbing the full cursus honorum.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Why did Roman authors such as Pliny frequently compare their own epistolary model to Cicero while consciously charting a different path?',
    answer: 'Cicero\'s letters were candid politics; Pliny polished his for publication',
    distractors: [
      'Cicero never wrote any surviving letters to friends or family members',
      'Pliny lived two centuries before Cicero and invented Latin prose',
      'Pliny rejected Cicero\'s reputation completely as a poor orator',
    ],
    rationale: 'Pliny openly admired Cicero as orator and letter-writer yet recognized his own era lacked Republican partisan warfare, turning the letter into a refined one-topic literary gem under the principate.',
    wrongReasons: [
      'Hundreds of Cicero\'s real letters (Ad Atticum, Ad Familiares) survived and were studied closely by Pliny.',
      'Cicero lived in the late Republic (106–43 BCE), more than a century before Pliny (c. 61–113 CE).',
      'Pliny repeatedly praised Cicero as his chief stylistic and civic inspiration rather than dismissing him.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'What conventional greeting formula opens almost every letter in Pliny\'s Epistulae (e.g., «C. Plinius Tacito suo s.»)?',
    answer: 'Sender (nominative) + Recipient (dative) + «s.» («salutem [dicit]»)',
    distractors: [
      'Recipient (nominative) + Sender (ablative) + «vale» at the top',
      'Date of the Roman consular year followed by a poetic hexameter invocation',
      'Anonymous greeting omitting both sender and addressee names',
    ],
    rationale: 'Standard Roman epistolary protocol opens with sender in the nominative («C. Plinius»), addressee in the dative («Tacito suo», affectionate "to his dear Tacitus"), and abbreviated «s.» («salutem dicit» = "sends greetings"), closing with «Vale».',
    wrongReasons: [
      '«Vale» ("farewell") closes the letter at the bottom, and the sender always stands in the nominative.',
      'Pliny\'s Books 1–9 omit consular dates and use prose epistolary greetings rather than hexameter invocations.',
      'Naming prominent addressees like Tacitus directly reinforces Pliny\'s literary prestige and social network.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Pliny praises a friend\'s generosity or literary talent in a published letter, what subtle secondary purpose often operates alongside genuine affection?',
    answer: 'Showcasing Pliny\'s own refined judgment, loyalty, and literary immortality',
    distractors: [
      'Insulting the friend indirectly to ruin their senatorial reputation',
      'Hiding Pliny\'s own name so future historians forget who wrote the book',
      'Avoiding all mention of books, speeches, or Roman moral virtues',
    ],
    rationale: 'In Roman «amicitia», praising admirable peers reflects honor back on the writer\'s taste and character—and Pliny frankly admits hoping his letters will win lasting literary «gloria».',
    wrongReasons: [
      'Pliny\'s published letters to friends generally cultivate mutual prestige rather than ruining allies.',
      'Pliny eagerly sought literary fame and immortality for both himself and his celebrated friends.',
      'Books, speeches, and civic virtues form the core recurring fabric of Pliny\'s correspondence.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'lat-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Pliny sometimes ends a letter by asking a friend to critique or correct his draft speech («emendes»). How should an AP Latin reader interpret this recurring gesture?',
    answer: 'It blends real literary collaboration with the cultured Roman pose of «modestia»',
    distractors: [
      'It proves Pliny could not write grammatical Latin sentences on his own',
      'It shows Roman writers strictly forbade friends from reading drafts before publication',
      'It signals that Pliny copied his entire Book 1 from another author',
    ],
    rationale: 'Inviting peers to critique drafts enacted Rome\'s collaborative literary culture while gracefully displaying aristocratic «modestia» (modesty) and dedication to polish.',
    wrongReasons: [
      'Pliny was a celebrated advocate trained by Quintilian whose Latin style was famously refined.',
      'Pre-publication critique through friends and «recitationes» was standard practice across elite Rome.',
      'Seeking peer feedback refined Pliny\'s own speeches rather than implying plagiarism.',
    ],
  },

  // Topic 2.2 (7 items): Otium vs. Negotium, Amicitia (Patronage), Villas & Aristocratic Leisure
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Pliny\'s social world, how do «negotium» and «otium» complement each other for an exemplary Roman senator?',
    answer: '«Negotium» is public civic duty; «otium» is earned, productive scholarly leisure',
    distractors: [
      '«Negotium» means seaside vacation; «otium» means courtroom prosecution',
      '«Otium» was considered shameful laziness forbidden to all educated Romans',
      'Senators practiced exclusively «otium» and never held public magistracies',
    ],
    rationale: 'Literally «nec-otium» ("not-leisure"), «negotium» encompassed law courts, Senate business, and administration, while worthy «otium» turned rural villa retreats into disciplined reading and writing.',
    wrongReasons: [
      'The meanings are reversed: «negotium» is public business and «otium» is cultivated leisure.',
      'While idle luxury was criticized, productive literary «otium» at villas was deeply admired by elite Romans.',
      'Pliny held numerous public offices (consul, augur, governor) balancing duty with study.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Epistulae 1.6, Pliny tells Tacitus that while seated by boar-hunting nets he carried writing tablets («stilum et pugillares»), joking that «Minerva» roams the mountains just as much as «Diana». What do those two goddesses symbolize?',
    answer: 'Minerva = intellectual study/wisdom; Diana = woodland hunting',
    distractors: [
      'Minerva = sea storms; Diana = Roman courtroom taxation laws',
      'Minerva = military defeat; Diana = urban apartment construction',
      'Minerva = agricultural famine; Diana = maritime trade tariffs',
    ],
    rationale: 'Pairing Minerva (goddess of wisdom and arts) with Diana (goddess of the hunt) playfully illustrates how quiet forest stillness stimulates Pliny\'s literary thought even on a hunt.',
    wrongReasons: [
      'Neptune governs sea storms, and neither goddess represents urban courtroom tax statutes.',
      'Minerva embodies wisdom and craft rather than military defeat or apartment building.',
      'Famine and maritime tariffs have no connection to Pliny\'s lighthearted woodland hunting letter.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why does Pliny devote lengthy letters (such as 2.17 on his Laurentine villa) to describing light-filled dining rooms, quiet study alcoves, and sea breezes?',
    answer: 'Villa architecture serves as a physical mirror of refined taste and serene literary «otium»',
    distractors: [
      'He is trying to sell his seaside property urgently to pay off criminal fines',
      'He complains that coastal villas are noisy, dark, and unfit for reading',
      'Roman law required senators to submit architectural blueprints to Tacitus',
    ],
    rationale: 'Pliny\'s villa ekphrases celebrate thoughtful architectural harmony—especially his secluded garden suite («diaeta») insulated from household noise—as the ideal sanctuary for intellectual work.',
    wrongReasons: [
      'Pliny delighted in his Laurentine estate and had no criminal fines forcing a distress sale.',
      'He praises the bright sunlight, sea views, and tranquil quiet of his study rooms warmly.',
      'Writing architectural letters was an artistic literary showcase, not a legal filing with Tacitus.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Pliny\'s letters of recommendation (e.g., requesting a military tribunate or senatorial backing for a protégé), what core Roman institution is operating?',
    answer: '«Amicitia» and patronage—reciprocal networks of loyalty, mentorship, and advancement',
    distractors: [
      'Blind competitive anonymous civil-service exams eliminating personal ties',
      'Paid commercial employment agencies advertising jobs in public forums',
      'Random lottery selection of Roman provincial officers by dice',
    ],
    rationale: 'Roman public advancement ran on «amicitia» and patronage: senior senators staked their own credibility («fides») to vouch for younger allies\' character, expecting loyalty and honorable conduct in return.',
    wrongReasons: [
      'Imperial Rome lacked anonymous merit exams; personal elite endorsements were central to promotion.',
      'Recommendations flowed through aristocratic epistolary networks rather than commercial hiring firms.',
      'While some provincial lots existed, personal recommendations for tribunates relied on elite patronage, not dice.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Epistulae 1.9, Pliny contrasts frantic days in Rome—filled with weddings, wills, and court favors that feel trivial in hindsight—with calm days at Laurentum. What famous exclamation captures his relief at the villa?',
    answer: '«O mare, o litus, verum secretumque mouseion!» (a true retreat for the Muses)',
    distractors: [
      '«Carthago delenda est!» (demanding immediate military war overseas)',
      '«Veni, vidi, vici!» (celebrating a lightning military campaign)',
      '«Panem et circenses!» (demanding free chariot races for urban crowds)',
    ],
    rationale: 'Calling his coastal retreat a true «mouseion» (shrine of the Muses), Pliny celebrates escaping empty urban obligations to converse solely with books and his own thoughts.',
    wrongReasons: [
      '«Carthago delenda est» is associated with Cato the Elder during the Punic Wars, not Pliny\'s villa.',
      '«Veni, vidi, vici» is Julius Caesar\'s famous boast after Zela, unrelated to villa study.',
      '«Panem et circenses» is Juvenal\'s satirical jab at Roman crowds, not Pliny\'s praise of quiet leisure.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Pliny criticizes a wealthy host who serves fine wine to elite guests and cheap sour wine to freedmen at the SAME dinner table (Epistulae 2.6), what Roman social ideal does he champion?',
    answer: 'Gracious, unified hospitality—treating all invited dinner guests equally at table',
    distractors: [
      'Eliminating all class distinctions across Roman citizenship law immediately',
      'Serving lavish luxury banquets every night regardless of personal debt',
      'Refusing ever to invite freedmen into a senator\'s home for dinner',
    ],
    rationale: 'Pliny proudly states he serves the exact same wine to everyone at his table («eadem omnibus pono»), condemning ostentatious snobbery as vulgar while preserving quiet aristocratic dignity.',
    wrongReasons: [
      'Pliny defends gracious dining etiquette at his own table rather than proposing legal abolition of social ranks.',
      'He explicitly praises restrained thrift («frugalitas») over extravagant wasteful banqueting.',
      'He explicitly welcomes freedmen to dine with him and treats them as equals at table («ad cenam enim, non ad notam invito»).',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Epistulae 9.6, Pliny expresses bemusement at Romans obsessed with chariot-race team colors («pannum») at the Circus Maximus while he happily studies at home. What tone does Pliny adopt?',
    answer: 'Detached intellectual superiority valuing enduring literature over mass spectacle',
    distractors: [
      'Passionate fan excitement cheering loudly for the Green chariot faction',
      'Furious anger calling for the immediate demolition of the Circus Maximus',
      'Regret that he could not afford a seat ticket to watch the horse races',
    ],
    rationale: 'Pliny marvels mildly that spectators cheer a colored tunic («pannum») rather than horses\' speed or drivers\' skill, gladly spending festival days in peaceful scholarly «otium».',
    wrongReasons: [
      'Pliny explicitly remarks that he feels zero attraction («ne minimum quidem») toward chariot racing.',
      'His tone is wry, contented detachment rather than furious calls to demolish Rome\'s circus.',
      'As a wealthy senator, Pliny had elite seating access whenever he wished—he simply preferred studying.',
    ],
  },

  // Topic 2.3 (7 items): Roman Family Life, Marriage, Women, Slavery & Household Ethics in Pliny
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Epistulae 4.19, writing to his wife\'s aunt Calpurnia Hispulla, why does Pliny praise his young wife Calpurnia so warmly?',
    answer: 'For her intelligence, thrift, devotion to him, and eager love of his literary work',
    distractors: [
      'For commanding a Roman legion during frontier campaigns along the Danube',
      'For publicly criticizing Pliny\'s courtroom speeches inside the Senate house',
      'For refusing to read any books or attend his literary recitations',
    ],
    rationale: 'Pliny celebrates Calpurnia\'s sharp mind («acumen»), frugality («frugalitas»), tenderness, and enthusiasm for memorizing his writings and setting his verses to the lyre.',
    wrongReasons: [
      'Roman women were barred from military command and senatorial office.',
      'Calpurnia listened eagerly behind a curtain at his recitations and celebrated his courtroom triumphs.',
      'Far from avoiding books, she read and memorized Pliny\'s writings devotedly.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Epistulae 7.5 (addressed directly to Calpurnia while she is away), Pliny writes that he wanders to her empty room at times he used to visit her and finds relief only in legal work. What aspect of Roman marriage does this letter illuminate?',
    answer: 'Elite arranged marriages could still cultivate genuine personal tenderness and longing',
    distractors: [
      'Roman senators were legally banned from writing affectionate letters to wives',
      'Pliny abandoned his law practice completely whenever Calpurnia traveled',
      'Calpurnia had permanently divorced Pliny and moved out of Italy',
    ],
    rationale: 'Using poetic love-elegy motifs («desiderium», wandering to an empty chamber), Pliny reveals that companionate affection («concordia») was deeply prized in elite Roman marriage.',
    wrongReasons: [
      'Pliny published his tender letters to Calpurnia proudly as models of harmonious Roman marriage.',
      'He explicitly notes that courtroom work («in foro et amicorum litibus») provides his lone solace while she is away.',
      'Calpurnia was simply convalescing in Campania for her health; the letters express warm devotion.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Epistulae 3.16, Pliny preserves the story of Arria the Elder stabbing herself before handing the dagger to her condemned husband with the words «Paete, non dolet» ("Paetus, it does not hurt"). Why does Pliny highlight lesser-known acts of Arria alongside that famous line?',
    answer: 'To show her quiet private endurance rivaled her celebrated public death',
    distractors: [
      'To argue that famous historical quotes are always more noble than private endurance',
      'To mock Arria for displaying excessive emotion in front of imperial officials',
      'To prove that Roman women played zero moral role in senatorial politics',
    ],
    rationale: 'Pliny opens 3.16 observing that some deeds are more famous while others are greater («alia clariora esse, alia maiora»), praising Arria\'s silent strength nursing her ill husband without revealing their son had died.',
    wrongReasons: [
      'Pliny explicitly argues the reverse: Arria\'s quiet private fortitude was even GREATER than her famous final line.',
      'Arria is celebrated for extraordinary Stoic self-command, not mocked for emotion.',
      'Elevating Arria alongside Stoic heroes underscores women\'s admired moral stature in elite family memory.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Epistulae 8.16, Pliny reflects sorrowfully on illnesses and deaths among his enslaved household staff («confecerunt me infirmitates meorum»), noting he lets them make informal wills («quasi testamenta») within his estate. What legal reality underlies «quasi testamenta»?',
    answer: 'Roman law denied enslaved people formal wills, so Pliny honored theirs privately',
    distractors: [
      'Roman courts automatically enforced formal wills written by enslaved workers statewide',
      'Pliny legally freed every enslaved worker in Italy through an imperial decree',
      'Enslaved staff were prohibited from speaking to Pliny about family matters',
    ],
    rationale: 'Because Roman civil law denied enslaved persons legal testamentary capacity, calling their bequests «quasi testamenta» (informal wills honored within his household as a "little state") shows humane stewardship inside rigid legal constraints.',
    wrongReasons: [
      'Roman statutory law did not recognize wills by enslaved people; only Pliny\'s private household policy honored them.',
      'Pliny freed some individuals («liberti») while remaining a large estate enslaver without seeking empire-wide emancipation.',
      'Honoring their wishes shows Pliny listened to household ties while retaining legal ownership.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Epistulae 3.14, Pliny reports the shocking murder of the cruel senator Larcius Macedo by his own enslaved attendants in his bathhouse. What deeper Roman elite anxiety surfaces in Pliny\'s reaction?',
    answer: 'Even humane masters felt vulnerable to violence within a society built on slavery',
    distractors: [
      'Pliny concluded that Roman slavery would end peacefully within five years',
      'Pliny believed kindly masters faced zero danger because enslaved people never resisted',
      'Pliny blamed bathhouse architects rather than Macedo\'s cruelty or slavery\'s tensions',
    ],
    rationale: 'Although Pliny condemns Macedo\'s notorious cruelty, he concludes uneasily that no master is safe merely by being gentle («nec est quod quisquam possit esse securus, quia sit remissus et mitis»), exposing pervasive Roman fear of slave resistance.',
    wrongReasons: [
      'Pliny treats slavery as a permanent social reality rather than predicting peaceful abolition.',
      'His closing warning explicitly states that gentleness alone does NOT guarantee a master\'s safety.',
      'The letter focuses on the brutal master-slave dynamic rather than bathhouse engineering defects.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Epistulae 5.16, Pliny mourns the sudden death of Minicia Marcella, a senator\'s young daughter who died just before her wedding. Which traits does Pliny admire in her?',
    answer: 'Youthful sweetness paired with mature wisdom, modesty, and bravery during illness',
    distractors: [
      'Reckless extravagance spending her father\'s fortune on public gladiators',
      'Skillful command of imperial warships along the Mediterranean coast',
      'Bitter refusal to listen to her doctors, nurses, or grieving father',
    ],
    rationale: 'Pliny paints a poignant Roman portrait of an exemplary elite girl combining childlike charm with «anilis prudentia» (an elder\'s wisdom) and calm endurance through fatal illness.',
    wrongReasons: [
      'Pliny praises her quiet modesty and devotion to study rather than lavish spending on spectacles.',
      'Young Roman daughters were educated privately at home rather than commanding naval fleets.',
      'He explicitly praises her gentle obedience to doctors and efforts to comfort her father and sister.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'lat-4', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'In Epistulae 5.19, Pliny asks his friend Valerius Paulinus to host his talented freedman reader Zosimus—who coughed up blood—at Paulinus\'s healthy coastal estate in Gaul. What does this letter reveal about «liberti» (freedpersons) in elite households?',
    answer: 'Educated freedmen often served as vital literary assistants enjoying close patron protection',
    distractors: [
      'Once freed, former enslaved staff severed every economic and personal tie immediately',
      'Freedpersons were legally barred from reading Latin comedy, poetry, or rhetoric',
      'Roman patrons had no social expectation to assist sick freedmen',
    ],
    rationale: 'Zosimus—trained in comedy, lyre, and reading aloud—illustrates how cultured «liberti» remained integral to aristocratic intellectual life under ongoing patron-client reciprocity.',
    wrongReasons: [
      'Under Roman «obsequium» and patronage, freedpersons commonly remained closely linked to their former master\'s household.',
      'Zosimus was prized specifically for his refined recitation of comedy, history, and poetry.',
      'Pliny proudly displays his «humanitas» by arranging extended coastal recovery for Zosimus.',
    ],
  },

  // Topic 2.4 (6 items): Education, Literary Recitations, Oratory & Silver Latin Rhetorical Devices
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In Epistulae 4.13 (to Tacitus), Pliny describes helping parents in his hometown Comum hire a local teacher of rhetoric by pledging one-third of the cost himself. Why did he refuse to fund 100% alone?',
    answer: 'So parents would have a financial stake ensuring careful, uncorrupted teacher selection',
    distractors: [
      'Because Pliny lacked enough wealth to afford even a modest school donation',
      'Because Roman law prohibited private citizens from funding more than ten percent',
      'Because Pliny believed rhetoric should never be taught outside Rome',
    ],
    rationale: 'Pliny shrewdly observed that fully free municipal posts often fell to political favoritism («ambitu»), whereas parents contributing two-thirds would vet teachers diligently.',
    wrongReasons: [
      'Pliny was extraordinarily wealthy and funded an entire library and child endowment in Comum.',
      'His one-third matching design was his own practical governance insight, not a 10% statutory cap.',
      'The entire purpose of the letter is bringing quality rhetoric instruction home to Comum so boys need not leave family.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What role did the «recitatio» (public authorial reading) play in Pliny\'s Silver Age literary culture (e.g., Epistulae 1.13)?',
    answer: 'A live literary forum for testing drafts, gathering critiques, and building reputation',
    distractors: [
      'A silent written exam graded anonymously by provincial tax collectors',
      'An athletic race held annually around the Palatine Hill in April',
      'A secret ritual restricted exclusively to Vestal Virgins inside temples',
    ],
    rationale: 'Before printing presses, elite Roman authors premiered poetry, histories, and speeches aloud at «recitationes»—though Pliny playfully scolds lazy guests who arrive late and sneak out early!',
    wrongReasons: [
      '«Recitationes» were lively oral literary performances hosted for educated peers, not tax-collector exams.',
      'They celebrated literature and oratory rather than footraces around the Palatine.',
      'Senators, poets, and historians hosted recitations openly in dining halls and auditoria.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Identify the primary rhetorical figure in the crisp Silver Latin balance: «non aetatem meam aut corpus, quae paulatim occidunt ac senescunt, sed gloriam diligit» (Pliny, Ep. 4.19).',
    answer: 'Antithesis (contrasting perishable youth/body against enduring glory)',
    distractors: [
      'Dactylic hexameter scansion with five consecutive dactyls',
      'Polysyndeton stringing together six identical coordinating conjunctions',
      'Apostrophe addressing an absent deceased Trojan hero directly',
    ],
    rationale: 'Pitting «non aetatem... aut corpus» (mortal, fading) sharply against «sed gloriam» (lasting literary fame) exemplifies Pliny\'s signature Silver Latin antithesis.',
    wrongReasons: [
      'Pliny\'s Epistulae are written in prose rather than quantitative dactylic hexameter verse.',
      'Only a single «aut» and «ac» appear inside the paired relative clause, not heavy polysyndeton.',
      'Pliny writes in third person to Calpurnia\'s aunt rather than addressing an absent mythic hero.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Which famous first-century rhetorician trained Pliny the Younger in Rome and wrote the monumental educational treatise «Institutio Oratoria»?',
    answer: 'Quintilian (Marcus Fabius Quintilianus)',
    distractors: [
      'Vergil (Publius Vergilius Maro, author of the Aeneid)',
      'Homer (archaic Greek epic poet of the Iliad and Odyssey)',
      'Julius Caesar (late Republican general and author of De Bello Gallico)',
    ],
    rationale: 'Pliny proudly names Quintilian («praeceptor meus», Ep. 2.14 & 6.6) as his teacher, reflecting Quintilian\'s ideal of the orator as a «vir bonus dicendi peritus» (a good man skilled in speaking).',
    wrongReasons: [
      'Vergil died in 19 BCE—eighty years before Pliny was born—and wrote epic poetry rather than «Institutio Oratoria».',
      'Homer composed archaic Greek epic centuries before Roman rhetoric schools existed.',
      'Julius Caesar died in 44 BCE and authored war commentaries rather than a rhetorical handbook.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Silver Latin prose, what is a «sententia»—such as «Fortes fortuna iuvat» ("Fortune aids the brave")?',
    answer: 'A concise, memorable epigrammatic maxim distilling a moral or dramatic point',
    distractors: [
      'A rambling forty-line subordinate paragraph lacking any main verb',
      'A list of provincial census tax figures appended to a governor\'s ledger',
      'A metrical pause occurring exclusively after the third foot of epic verse',
    ],
    rationale: 'Silver Age stylists like Seneca, Tacitus, and Pliny prized punchy, quotable «sententiae» to crystallize character or close an episode with rhetorical brilliance.',
    wrongReasons: [
      'A sententia is prized specifically for brevity and verbal punch, not sprawling verb-less length.',
      'Census tax figures belong to administrative ledgers rather than epigrammatic literary prose.',
      'A third-foot metrical pause in hexameter verse is a caesura, not a prose sententia.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'lat-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «Veni, vidi, vici» or Pliny\'s rapid descriptive triads («clamores, gemitus, ululatus»), which TWO devices combine to heighten emotional intensity?',
    answer: 'Tricolon and asyndeton (three parallel units with omitted conjunctions)',
    distractors: [
      'Litotes and hyperbaton (double negation splitting noun and adjective)',
      'Polysyndeton and enjambment (repeated conjunctions crossing verse lines)',
      'Chiasmus and elision (mirrored ABBA order with slurred vowels)',
    ],
    rationale: 'Stacking three escalating parallel words or clauses (tricolon) without «et» or «-que» (asyndeton) creates brisk, breath-catching dramatic urgency.',
    wrongReasons: [
      'There is neither double-negative understatement (litotes) nor separated adjective-noun hyperbaton here.',
      'Omitting «et» is asyndeton, the exact opposite of polysyndeton, and prose lacks verse line breaks.',
      'Parallel identical grammatical units follow AAA progression rather than mirrored ABBA chiasmus.',
    ],
  },

  // Topic 2.5 (6 items): Literal Prose Translation, Syntactic Identification & Stylistic Tone in Pliny
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-1', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Choose the most accurate LITERAL AP Latin translation of «Epistulae a Plinio ad amicos scriptae sunt ut virtus laudaretur.»',
    answer: 'Letters were written by Pliny to friends so that virtue might be praised.',
    distractors: [
      'Pliny wrote letters to his friends because they praised his virtues.',
      'Letters will be sent by Pliny to friends praising every Roman virtue.',
      'Friends wrote letters to Pliny when virtue was being praised in Rome.',
    ],
    rationale: 'Preserving both passive voices («scriptae sunt» = were written; «laudaretur» = might be praised), personal agent («a Plinio»), and secondary purpose («ut... laudaretur») fulfills AP literal precision.',
    wrongReasons: [
      'Converting both passives to active verbs and turning purpose («ut») into cause («because») loses literal credit.',
      '«Scriptae sunt» is perfect passive (past), not future, and «laudaretur» is a purpose clause rather than a participle.',
      'Making «friends» the subject reverses agent «a Plinio» and recipient «ad amicos» completely.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Plinius tanta diligentia studuit ut multos libros conficeret», identify the case of «tanta diligentia» and the clause type of «ut ... conficeret».',
    answer: 'Ablative of manner; Result clause (signaled by «tanta»)',
    distractors: [
      'Nominative subject; Purpose clause explaining why he bought scrolls',
      'Accusative direct object; Indirect question governed by «studuit»',
      'Dative of possession; Temporal clause showing when he studied',
    ],
    rationale: '«Tanta diligentia» (modified ablative without «cum») expresses manner ("with such great diligence"), and correlative «tanta» triggers a Result clause («ut ... conficeret», "that he completed many books").',
    wrongReasons: [
      '«Plinius» is the nominative subject, and «tanta» explicitly marks Result rather than Purpose.',
      'Neither «tanta diligentia» is accusative nor is «ut» an interrogative word introducing an indirect question.',
      'First-declension dative singular ends in «-ae», not ablative «-a», and «conficeret» is subjunctive rather than indicative.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Translate literally: «Nihil mihi gratius est quam tuae litterae.»',
    answer: 'Nothing is more pleasing to me than your letter (letters).',
    distractors: [
      'I am never grateful whenever you send me long letters.',
      'Nothing was pleasing to you except my recent speeches.',
      'Your letter is less pleasing to everyone than silence.',
    ],
    rationale: '«Gratius» is the neuter singular comparative adjective agreeing with «nihil», governing dative «mihi» ("to me") and «quam» + nominative «tuae litterae» (plural «litterae» commonly means "a letter").',
    wrongReasons: [
      '«Nihil gratius est» praises the letter warmly rather than denying gratitude.',
      '«Mihi» means "to me" (not "to you") and «est» is present tense, not past.',
      '«Gratius» means "more pleasing," the exact opposite of "less pleasing."',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Pliny\'s prose sentence «Quid agis? Ego quidem in Tusco meo studeo», what subtle force does the enclitic particle «quidem» add to «Ego»?',
    answer: 'Gentle emphatic contrast ("I, at least / for my part, am studying...")',
    distractors: [
      'Complete negation meaning Pliny refuses to study at his Tuscan villa',
      'Past pluperfect tense shifting «studeo» into completed past action',
      'Plural number turning «Ego» into "we the Roman Senate"',
    ],
    rationale: 'Postpositive «quidem» places mild, polite emphasis on the preceding word («Ego quidem» = "I, for my part"), sharpening the contrast between the addressee\'s activities and Pliny\'s own villa study.',
    wrongReasons: [
      'Only «ne ... quidem» ("not even") carries negation; standalone «quidem» affirms and emphasizes.',
      '«Quidem» is an emphatic particle with no effect on verb tense («studeo» remains present).',
      '«Ego» remains strictly 1st-person singular ("I") regardless of «quidem».',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Translate literally: «Amicus meus, vir magnae sapientiae, librum recitavit.» What grammatical use of the genitive is «magnae sapientiae»?',
    answer: 'Genitive of description (quality) — "a man of great wisdom"',
    distractors: [
      'Objective genitive showing that the man feared wisdom deeply',
      'Partitive genitive meaning "the wisest portion of the library"',
      'Dative of reference translating as "for the sake of wisdom"',
    ],
    rationale: 'A genitive noun modified by an adjective («magnae sapientiae») characterizing «vir» is a textbook Genitive of Description / Quality ("a man of great wisdom").',
    wrongReasons: [
      'Objective genitives depend on verbal nouns of action/emotion (e.g., «amor patriae»), not «vir».',
      'Partitive genitive denotes a whole from which a part is taken (e.g., «pars urbis»).',
      'Although «-ae» can be dative, pairing an adjective + abstract noun with «vir» is standard genitive of quality.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'lat-2', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'In «Non dubito quin Plinius veritatem scribat», why does «quin» govern the subjunctive «scribat»?',
    answer: 'Negated verbs of doubting («non dubito») take «quin» + subjunctive',
    distractors: [
      '«Quin» introduces a direct question asking why Pliny stopped writing',
      '«Quin» always introduces a past contrary-to-fact condition in Latin',
      '«Non dubito» normally requires a supine in «-u» instead of a clause',
    ],
    rationale: 'Negative expressions of doubt («non dubito», «nemo dubitat») idiomatically govern «quin» + subjunctive, translated cleanly as "I do not doubt THAT Pliny writes the truth."',
    wrongReasons: [
      'While «quin» can occasionally ask "why not?", after negated «non dubito» it functions strictly as the subordinating conjunction "that."',
      'Contrary-to-fact conditions use «si / nisi», never «quin» + present subjunctive.',
      'The supine in «-u» modifies adjectives (like «mirabile dictu»), never «non dubito».',
    ],
  },
];

module.exports = { LATIN_ITEMS_U1_U2 };

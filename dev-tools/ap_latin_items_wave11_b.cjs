#!/usr/bin/env node
'use strict';

// Wave 11 deepening: 50 original text-accessible AP Latin (Revised 2025/2026 CED) items
// Unit 4 (Poetry, Meter & Devices):     +17 items [4.1:+3, 4.2:+3, 4.3:+3, 4.4:+4, 4.5:+4] -> 50 total (10/topic)
// Unit 5 (Aeneid Books 1-2: Troy):      +17 items [5.1:+3, 5.2:+3, 5.3:+3, 5.4:+4, 5.5:+4] -> 50 total (10/topic)
// Unit 6 (Aeneid Books 4, 6 & 12):      +16 items [6.1:+3, 6.2:+3, 6.3:+3, 6.4:+3, 6.5:+4] -> 50 total (10/topic)

const LATIN_ITEMS_WAVE11_B = [
  // ===================== UNIT 4 (+17 items) =====================
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In dactylic hexameter, what is the metrical pattern of the first four feet in «Aeneid» 2.1: «Conticuere omnes intentique ora tenebant»?',
    answer: 'Dactyl-Spondee-Spondee-Spondee (DSSS), creating hushed solemnity',
    distractors: [
      'Dactyl-Dactyl-Dactyl-Dactyl (DDDD), producing rapid galloping speed',
      'Spondee-Dactyl-Dactyl-Dactyl (SDDD), accelerating across the first four feet',
      'Spondee-Spondee-Dactyl-Dactyl (SSDD), balancing two spondees and two dactyls',
    ],
    rationale: 'With elision at «Conticuere omnes» and «intentique ora», the opening scans «Con-ti-cu- | er(e) om- | nes in- | ten-ti-qu(e) | o-ra te- | ne-bant» -> D S S S D S: three weighty spondees hush the banquet hall.',
    wrongReasons: [
      'Four consecutive dactyls would require rapid short syllables, whereas feet 2-4 («er-om | nes in | ten-ti») are heavy long syllables.',
      'The first foot «Con-ti-cu-» is a dactyl (- u u) rather than a spondee, and feet 2-4 are spondees rather than dactyls.',
      'Only foot 1 («Con-ti-cu-») and foot 5 («o-ra te-») are dactyls in this famous opening line of Book 2.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why is the syllable «-ri-» in «patria» allowed to scan as EITHER short or long in classical Latin hexameter?',
    answer: 'A mute consonant plus liquid («t» + «r») makes position length optional',
    distractors: [
      'Every vowel preceding the letter «r» is automatically short in all words',
      'The letter «t» counts as a double consonant equivalent to «x» and «z»',
      'Final syllables in first-declension nouns may change quantity freely',
    ],
    rationale: 'In classical prosody, a short vowel followed by a mute («p, b, t, d, c, g») + liquid («l, r») cluster inside the same word (like «pa-tris» / «pat-ris») may scan light OR heavy by position at the poet\'s discretion.',
    wrongReasons: [
      'Vowels before «r» plus another consonant (e.g., «arma») are regularly heavy by position, not automatically short.',
      'Only «x» (ks) and «z» (dz) are single letters representing double consonants; «t» alone is a single stop consonant.',
      'The prosodic flexibility applies to the syllable BEFORE «tr» («pa-»), not to the declensional ending «-a».',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'What is the total count of morae (metrical beats) in EVERY regular line of Latin dactylic hexameter, regardless of how many dactyls or spondees appear?',
    answer: '24 morae (six feet of 4 morae each, counting final anceps as long)',
    distractors: [
      '12 morae (two beats per foot across six identical iambic pairs)',
      '17 morae (matching the maximum possible syllable count in a line)',
      '30 morae (five beats per foot when spondees replace all dactyls)',
    ],
    rationale: 'Each dactyl (- u u = 2+1+1) and each spondee (- - = 2+2) equals exactly 4 morae, so six feet always total 24 morae while syllable count varies between 12 and 17.',
    wrongReasons: [
      'Twelve is the minimum syllable count of a holospondaic line, not the mora total of six 4-mora feet.',
      'Seventeen is the maximum syllable count (DDDDDS), whereas every dactyl and spondee equals 4 morae (6 × 4 = 24).',
      'Neither a dactyl nor a spondee ever contains 5 morae in classical dactylic hexameter.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'How many elisions occur in Vergil\'s famous line describing the blinded Cyclops: «Monstrum horrendum, informe, ingens, cui lumen ademptum»?',
    answer: 'Three elisions («Monstrum h-», «horrendum i-», «informe i-»)',
    distractors: [
      'Zero elisions because initial «h-» and final «-m» block blending',
      'One elision occurring strictly between «cui» and «lumen»',
      'Five elisions eliminating every word boundary across the verse',
    ],
    rationale: 'Final «-um» elides before transparent «h-» («Monstrum horrendum»), final «-um» elides before «i-» («horrendum informe»), and final «-e» elides before «i-» («informe ingens»): three heavy elisions mimic the monster\'s grotesque bulk.',
    wrongReasons: [
      'In classical Latin prosody, initial «h-» is metrically transparent and final «-m» after a vowel regularly undergoes ecthlipsis (elision).',
      '«Cui» ends in a diphthong before consonant «l-» in «lumen», so no elision occurs between those two words.',
      'No elision occurs before «cui», «lumen», or «ademptum» because the preceding words end in consonants other than «-m» or precede consonants.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What distinguishes a «caesura» from a «diaeresis» in Latin dactylic hexameter?',
    answer: 'A caesura is a word break INSIDE a foot; a diaeresis falls BETWEEN feet',
    distractors: [
      'A caesura deletes a final vowel; a diaeresis lengthens a short syllable',
      'A caesura occurs only in prose; a diaeresis occurs only in lyric odes',
      'A caesura always ends a sentence; a diaeresis always begins a new book',
    ],
    rationale: 'A caesura ("cutting") splits a metrical foot with a word break (most often the strong penthemimeral caesura after the first long of foot 3), whereas a diaeresis coincides with a foot boundary (like the bucolic diaeresis after foot 4).',
    wrongReasons: [
      'Deleting a final vowel before an initial vowel is elision, not caesura, and diaeresis marks a foot-boundary pause.',
      'Both caesura and diaeresis are fundamental metrical pauses inside Greek and Latin verse, especially hexameter.',
      'Neither pause requires full grammatical sentence completion or a book division; both operate within single lines.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why does Vergil occasionally allow a rare «hiatus» (refusing to elide two adjacent vowels across a word boundary)?',
    answer: 'To create a dramatic pause, emphasize a proper name, or echo Greek epic',
    distractors: [
      'Because he forgot standard Latin rules of vowel elision in late books',
      'Because elision was strictly forbidden before any Greek geographic name',
      'To reduce the number of metrical feet in the line from six to five',
    ],
    rationale: 'Hiatus stands out sharply to a Roman ear accustomed to smooth elision; Vergil deploys it deliberately at strong pauses, emotional cries, or Greek proper nouns to evoke Homeric grandeur.',
    wrongReasons: [
      'Vergil mastered prosodic craft thoroughly; deliberate hiatus is a calculated expressive ornament, not an oversight.',
      'Elision routinely occurs before Greek names unless the poet purposefully preserves hiatus for rhetorical or Homeric effect.',
      'Hiatus preserves an extra syllable that would otherwise vanish, never reducing a hexameter to five feet.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'identify',
    prompt: 'Which poetic word-order pattern appears in the line «Aurea purpuream subnectit fibula vestem» (Adj1 - Adj2 - Verb - Noun1 - Noun2)?',
    answer: 'Golden line (strict «abVAB» synchesis with central verb)',
    distractors: [
      'Chiasmus («ABBA») mirroring nouns directly beside their modifiers',
      'Anaphora repeating the same opening word across successive lines',
      'Hysteron proteron reversing chronological order of two actions',
    ],
    rationale: 'A "golden line" («versus aureus») places two adjectives («Aurea purpuream»), a central verb («subnectit»), and their two matching nouns in parallel order («fibula vestem»: abVAB), visually mirroring Dido\'s gilded clasp.',
    wrongReasons: [
      'Chiasmus reverses order («abBA»), whereas «Aurea ... fibula» and «purpuream ... vestem» follow interlocking parallel order («abVAB»).',
      'Anaphora repeats an identical word at the beginning of consecutive clauses, which does not happen in this single line.',
      'Only one verb («subnectit») appears in this line, so no chronological reversal of two actions occurs.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In the verse phrase «saevas Iunonis ob iras», how does separating «saevas» from «iras» around «Iunonis ob» (hyperbaton + anastrophe) affect meaning?',
    answer: 'Frames Juno visually inside her own «savage wrath», heightening emotional force',
    distractors: [
      'Changes «saevas» into a genitive modifier agreeing with «Iunonis»',
      'Forces «ob» to govern the genitive «Iunonis» instead of «iras»',
      'Signals that «iras» must serve as the nominative subject of the sentence',
    ],
    rationale: 'Latin inflection lets poets place «Iunonis» inside the framing accusative pair «saevas ... iras» (hyperbaton) with postponed preposition «ob» (anastrophe), visually enclosing the goddess in her fury.',
    wrongReasons: [
      'Accusative plural «saevas» agrees unambiguously in case and number with «iras», never with genitive singular «Iunonis».',
      'The preposition «ob» always governs the accusative case («saevas ... iras»), even when postponed after a genitive noun.',
      'First-declension «-as» is strictly accusative plural and can never serve as a nominative subject.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'What distinguishes «chiasmus» (ABBA) from «synchesis» (ABAB) in Latin poetic word order?',
    answer: 'Chiasmus mirrors outer-and-inner pairs (ABBA); synchesis interlocks them (ABAB)',
    distractors: [
      'Chiasmus uses only verbs; synchesis uses only prepositions and adverbs',
      'Chiasmus repeats identical syllables; synchesis omits every connecting verb',
      'Chiasmus occurs exclusively in prose; synchesis occurs exclusively in inscriptions',
    ],
    rationale: 'Chiasmus arranges matching elements in criss-cross mirror order (a b B A) to highlight contrast or enclosure, whereas synchesis interlocks them alternately (a b A B) to weave imagery tightly together.',
    wrongReasons: [
      'Both chiasmus and synchesis commonly arrange noun-adjective pairs, subjects-objects, or parallel grammatical elements.',
      'Omitting verbs is ellipsis, and repeating initial consonants is alliteration—distinct from ABBA vs. ABAB ordering.',
      'Both word-order figures are central artistic tools across Vergil, Ovid, Horace, and Silver Latin prose.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'identify',
    prompt: 'In Vergil\'s phrase «nec non» ("and also / indeed") or «haud ignara mali» ("not ignorant of misfortune"), which figure of speech is used?',
    answer: 'Litotes (affirming a strong idea by negating its opposite)',
    distractors: [
      'Zeugma (yoking two nouns to one verb in two different senses)',
      'Onomatopoeia (words physically imitating an external natural noise)',
      'Pleonasm (piling up redundant synonyms without any negation)',
    ],
    rationale: 'Litotes expresses strong positive emphasis through deliberate understatement via double negation («haud ignara» = deeply experienced in suffering), giving Dido\'s sympathy poignant weight.',
    wrongReasons: [
      'Zeugma links one verb simultaneously to literal and metaphorical objects, whereas «haud ignara» pairs a negative adverb with a negative adjective.',
      'Neither «nec non» nor «haud ignara» mimics a physical sound from nature.',
      'Litotes relies specifically on negating an opposite rather than stacking affirmative synonyms.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Vergil carries a single key word across the end of one hexameter line onto the opening foot of the next line before a sudden pause (enjambment), what effect is created?',
    answer: 'Creates suspense across the line break and spotlights the isolated word',
    distractors: [
      'Violates dactylic meter and forces the reader to skip the entire next line',
      'Softens dramatic tension by making every verse end at a full stop',
      'Proves the poet accidentally split one sentence across two papyrus columns',
    ],
    rationale: 'Enjambment pulls the reader forward over the metrical line boundary and lands heavily on the run-over word before a strong caesura, dramatizing sudden blows, cries, or realizations.',
    wrongReasons: [
      'Enjambment works seamlessly within regular six-foot hexameter rather than breaking metrical rules.',
      'Ending every clause at the line end (end-stopping) lowers momentum; enjambment does the exact opposite by heightening urgency.',
      'Classical epic poets deliberately engineered enjambment for psychological suspense and acoustic punch.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In an epic simile («veluti cum ... / haud aliter ...»), how does Vergil expand the comparison beyond a brief metaphor?',
    answer: 'Develops an extended multi-line scene linking heroic action to nature or civic life',
    distractors: [
      'Replaces every Latin noun with an untranslated Greek vocabulary gloss',
      'Uses only a single one-word adjective without any comparative conjunction',
      'Interrupts the narrative to cite contemporary Roman tax records verbatim',
    ],
    rationale: 'Inherited from Homer and adapted to Roman realities (such as the statesman calming a mob in «Aeneid» 1.148-153), the Vergilian epic simile unfolds an atmospheric vignette that illuminates character and ideology.',
    wrongReasons: [
      'Epic similes are composed in elevated Latin imagery rather than strings of untranslated Greek glosses.',
      'A one-word implied comparison is a simple metaphor; epic similes use explicit markers like «veluti», «qualis», and «sic».',
      'Epic similes draw vivid parallels from storms, bees, deer, and civic life rather than quoting tax registers.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In the Vergilian expression «pateris libamus et auro» ("we pour libations from bowls and gold" = golden bowls), which rhetorical figure appears?',
    answer: 'Hendiadys (two coordinated nouns expressing one modified concept)',
    distractors: [
      'Polysyndeton (five or more conjunctions linking unrelated actions)',
      'Apostrophe (breaking off narration to address an absent deity directly)',
      'Irony (saying the literal opposite of what the speaker intends)',
    ],
    rationale: 'Hendiadys ("one through two") uses two coordinate nouns («pateris ... et auro») in place of a noun plus adjective ("golden bowls"), elevating diction and lingering on precious visual detail.',
    wrongReasons: [
      'A single conjunction «et» joins two nouns representing one compound object, rather than stacking repeated conjunctions.',
      'The narrator describes a ritual action directly without turning aside to address an absent figure.',
      'The phrase literally depicts golden libation bowls rather than conveying sarcastic or tragic irony.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-2', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'In Latin sight poetry, what prose verb form corresponds to the syncopated poetic form «norunt» or «complerunt»?',
    answer: '«noverunt» ("they know") and «compleverunt» ("they filled")',
    distractors: [
      'Present active participles dropped from third-declension nouns',
      'Future passive imperatives formed by dropping the stem vowel',
      'Imperfect subjunctives shortened to fit only the sixth foot',
    ],
    rationale: 'Latin poets regularly contract perfect-system forms containing «-vi-» or «-ve-» (syncopation: «noverunt» -> «norunt», «compleverunt» -> «complerunt») to adapt long verb forms smoothly into dactylic meter.',
    wrongReasons: [
      'Both «norunt» and «complerunt» are finite 3rd-plural perfect active indicative verbs, not participial modifiers.',
      'Latin future passive imperatives end in «-tor/-ntor», wholly distinct from the syncopated perfect ending «-runt».',
      'Imperfect subjunctives preserve the infinitive stem (e.g., «nossent» is syncopated pluperfect subjunctive, while «-runt» is perfect indicative).',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In sight poetry, when a verb like «dixere» or «stetere» appears with a long penultimate «e», how must it be identified?',
    answer: '3rd-person plural perfect active indicative (alternative to «-erunt»)',
    distractors: [
      'Present active infinitive requiring a complementary modal verb',
      '2nd-person singular passive imperative commanding one listener',
      'Ablative singular feminine noun belonging to the fifth declension',
    ],
    rationale: 'Epic and lyric poets frequently use the archaic/poetic 3rd-plural perfect active ending «-ere» («dixere» = «dixerunt», «stetere» = «steterunt»), easily distinguished from present infinitives by the perfect stem («dix-», «stet-»).',
    wrongReasons: [
      'Present infinitives use the present stem («dicere», «stare») with a short vowel in 3rd conjugation, not the perfect stem «dix-» / «stet-».',
      'Second-person singular passive imperatives use the present stem («dicere» = be told), never the perfect stem «dix-».',
      'Fifth-declension ablative singular nouns end in «-e» on a nominal stem (like «re, die»), not a verbal perfect stem.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In the poetic phrase «lacrimis oculos suffusa nitentis» ("with her shining eyes filled with tears"), what syntactic case usage is «oculos»?',
    answer: 'Greek accusative of respect («with respect to her eyes»)',
    distractors: [
      'Accusative of duration of time measuring how long Venus wept',
      'Accusative subject of an omitted indirect statement verb',
      'Accusative of place to which showing physical motion toward Troy',
    ],
    rationale: 'Roman poets imitate Greek middle/passive usage by pairing a perfect passive participle («suffusa») with an accusative of respect/part affected («oculos ... nitentis» = "suffused as to her shining eyes").',
    wrongReasons: [
      '«Oculos» names a body part affected by tears rather than a unit of elapsed time.',
      'No verb of speaking, thinking, or perceiving introduces an indirect statement in this participial phrase.',
      'There is no verb of motion toward a destination; «oculos» specifies the exact part of Venus\'s face affected.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In Vergil and Ovid, why do plural nouns such as «litora» ("shores"), «pectora» ("breasts/hearts"), or «ora» ("faces") often refer to a single shore, heart, or face?',
    answer: 'Poetic plural (using neuter plurals for metrical ease and elevated tone)',
    distractors: [
      'Every heroic character in Roman epic literally possessed multiple hearts',
      'Latin lacked singular nominative forms for «litus», «pectus», and «os»',
      'Plural neuter endings were legally mandatory in every odd-numbered foot',
    ],
    rationale: 'Poets routinely use the "poetic plural" especially with 3rd-declension neuter nouns («litora», «pectora», «ora») because their short final «-a» supplies convenient dactyls and adds epic grandeur.',
    wrongReasons: [
      'Poetic plural is a stylistic and metrical convention, not a literal anatomical claim about epic heroes.',
      'Classical Latin has standard singular forms («litus», «pectus», «os») used routinely throughout prose and verse.',
      'No metrical rule forces neuter plurals into odd feet; poets choose them flexibly wherever dactylic rhythm benefits.',
    ],
  },

  // ===================== UNIT 5 (+17 items) =====================
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-3', difficulty: 'foundation', cognitiveProcess: 'analyze',
    prompt: 'How do the opening three words of Vergil\'s «Aeneid» («Arma virumque cano») immediately announce a dual Homeric ambition?',
    answer: '«Arma» echoes the martial «Iliad» while «virum» echoes the wandering «Odyssey»',
    distractors: [
      '«Arma» rejects warfare completely while «virum» names Julius Caesar directly',
      '«Cano» signals a prose legal speech delivered inside the Roman forum',
      'Both nouns refer strictly to Pliny\'s naval fleet sailing from Misenum',
    ],
    rationale: 'By opening with «Arma» (warfare = Iliad, Books 7-12) and «virum» (the wandering man = Odyssey, Books 1-6) plus first-person «cano», Vergil signals his synthesis and Roman transformation of both Homeric epics.',
    wrongReasons: [
      'The second half of the «Aeneid» depicts fierce warfare in Latium, and «virum» refers immediately to Aeneas, not Caesar.',
      '«Cano» ("I sing") invokes the traditional poetic voice of epic song rather than forensic prose oratory.',
      'The «Aeneid» was composed a century before Pliny\'s lifetime and narrates Troy\'s fall and Rome\'s origins.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Vergil asks the Muse «Tantaene animis caelestibus irae?» («Aeneid» 1.11), what theological and thematic question does he introduce?',
    answer: 'Questions how divine wrath can persist so bitterly against a dutiful («pius») hero',
    distractors: [
      'Denies that Juno has any personal grievances against Troy or Carthage',
      'Celebrates anger as the highest virtue of both gods and Roman statesmen',
      'Claims that fate plays no role in the sufferings of the Trojan exiles',
    ],
    rationale: 'Vergil\'s poignant rhetorical question highlights the moral tension running through the entire epic: Aeneas suffers relentlessly despite his «pietas» because Juno\'s «ira» resists Jupiter\'s decree of fate.',
    wrongReasons: [
      'The surrounding lines explicitly catalog Juno\'s grudges—her beloved Carthage, the Judgment of Paris, and Ganymede.',
      'Throughout the epic, unchecked «ira» and «furor» are dangerous forces pitted against reason and «pietas».',
      'Aeneas is introduced immediately as «fato profugus» ("exiled by fate"), placing destiny at the heart of the poem.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What motivates Juno\'s bribe to Aeolus (promising the nymph Deiopea) to unleash the storm against Aeneas\'s ships in «Aeneid» Book 1?',
    answer: 'Her love for Carthage, wounded pride, and fear of Rome\'s prophesied rise',
    distractors: [
      'A direct command from Jupiter instructing her to sink the Trojan fleet',
      'Her desire to reward Aeneas with a faster crossing to the Tiber River',
      'Her anger that Aeolus had already allied with the Trojans at Troy',
    ],
    rationale: 'Juno knows fate decrees that Trojan descendants will someday overthrow her favorite city Carthage, and her resentment over past slights drives her to manipulate Aeolus into unleashing chaos.',
    wrongReasons: [
      'Jupiter has promised Rome\'s future empire; Juno acts behind his back and triggers Neptune\'s anger for trespassing on the sea.',
      'The storm scatters and nearly drowns the fleet off Africa rather than speeding Aeneas safely to Italy.',
      'Aeolus owes his kingship of the winds to Juno and obeys her bribe rather than siding with the Trojans.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Aeneid» 1.148-156, why is Vergil\'s comparison of Neptune calming the storm to a respected Roman statesman calming a riotous mob structurally remarkable?',
    answer: 'Reverses normal epic practice by explaining a natural storm via Roman civic politics',
    distractors: [
      'Compares a peaceful Roman senate debate to a shipwreck in Greece',
      'Shows Neptune praising Aeolus for stirring up beneficial winter waves',
      'Suggests that mobs can only be calmed by armed gladiators in the forum',
    ],
    rationale: 'While Homeric similes typically compare human events to nature, the first simile of the «Aeneid» compares a cosmic storm to Roman civic disorder quelled by a man heavy with «pietas» and moral authority—foreshadowing Augustus.',
    wrongReasons: [
      'The simile actually compares Neptune calming the raging sea (nature) to a statesman calming a stone-throwing crowd (politics).',
      'Neptune sternly rebukes the winds («Quos ego—!») and asserts sole authority over the sea rather than praising Aeolus.',
      'The statesman quiets the crowd strictly through moral dignity («pietate gravem ac meritis») and persuasive words, not armed force.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Jupiter consoles Venus in «Aeneid» Book 1 with the promise «Imperium sine fine dedi», what political vision does his prophecy outline?',
    answer: 'Unbroken destiny from Aeneas to Rome, Julius Caesar, and Augustan peace',
    distractors: [
      'A brief Trojan settlement in Sicily lasting no more than thirty years',
      'The eventual destruction of Rome by Juno\'s Carthaginian allies',
      'A permanent ban on Roman laws, treaties, and civic governance',
    ],
    rationale: 'Jupiter\'s sweeping prophecy traces the unbroken lineage from Lavinium (3 years) and Alba Longa (300 years) to Romulus, Rome\'s boundless «imperium», the chaining of «Furor impius», and peace under Caesar Augustus.',
    wrongReasons: [
      'Thirty years marks Ascanius\'s rule at Alba Longa before three hundred years and endless Roman rule, not a brief Sicilian end.',
      'Jupiter assures Venus that even fierce Juno will ultimately join him in cherishing the toga-clad Romans.',
      'Jupiter explicitly prophesies lawgiving, closing the Gates of War, and civilized peace rather than abolishing law.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'After the shipwreck in «Aeneid» 1.208-209, Vergil notes that Aeneas feigns hope on his face while suppressing deep anguish in his heart («spem vultu simulat, premit altum corde dolorem»). What does this reveal about Aeneas\'s leadership?',
    answer: 'He shoulders private grief silently to sustain his exhausted followers\' morale',
    distractors: [
      'He feels indifferent toward the companions lost beneath the waves',
      'He delights in deceiving his crew so he can abandon them on the beach',
      'He boasts arrogantly that the storm posed no danger to his vessels',
    ],
    rationale: 'Aeneas\'s inward sorrow paired with outward encouragement ("forsan et haec olim meminisse iuvabit") defines the burden of Roman leadership: self-restraint in service of communal survival.',
    wrongReasons: [
      'The phrase «premit altum corde dolorem» proves he feels intense grief rather than cold indifference.',
      'He shares food and encouraging words to keep his companions alive and united, never plotting to desert them.',
      'Earlier in the storm he wished he had died at Troy; his brave demeanor afterward is disciplined care for his men, not boasting.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'When Venus introduces Dido\'s story to Aeneas with the concise phrase «Dux femina facti» («Aeneid» 1.364), what qualities of Carthage\'s founder are emphasized?',
    answer: 'Courageous leadership, resourcefulness, and civic statecraft matching Aeneas\'s own',
    distractors: [
      'Timid reliance on her tyrannical brother Pygmalion to govern Tyre',
      'Hostility toward foreign refugees arriving on the shores of Africa',
      'Disinterest in building temples, laws, or harbor defenses for Carthage',
    ],
    rationale: 'After Pygmalion murdered her husband Sychaeus, Dido led an organized exile, secured land, and built a thriving city with laws, Senate, and harbor—establishing her as Aeneas\'s true heroic equal before Venus\'s scheme intervenes.',
    wrongReasons: [
      'Dido escaped Pygmalion\'s treachery and led the Tyrian exiles herself rather than relying on her murderous brother.',
      'When Ilioneus appeals to her, Dido famously offers the Trojans generous sanctuary and equal citizenship.',
      'Aeneas first marvels at Carthage precisely because Dido\'s people are energetically constructing walls, theaters, and law courts.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'What ironic misunderstanding occurs when Aeneas weeps before the Trojan War scenes carved on Juno\'s temple at Carthage («Sunt lacrimae rerum»)?',
    answer: 'He assumes Carthaginian sympathy for Troy, though the temple honors Juno, Troy\'s foe',
    distractors: [
      'He believes the murals depict Roman victories over Hannibal in the Punic Wars',
      'He fails to recognize his own portrait or the figure of King Priam in the art',
      'He laughs aloud because the Carthaginians painted comical battlefield caricatures',
    ],
    rationale: 'Aeneas draws deep comfort from seeing Troy\'s fame remembered abroad ("sunt lacrimae rerum et mentem mortalia tangunt"), overlooking the dark irony that these reliefs adorn a temple to Juno celebrating Troy\'s defeat.',
    wrongReasons: [
      'The murals depict scenes from the Trojan War (Achilles, Hector, Priam, Penthesilea), long before the Punic Wars.',
      'Aeneas immediately recognizes himself in battle («se quoque principibus permixtum agnovit Achivis») and weeps at Priam\'s image.',
      'He weeps with profound grief and longing rather than laughing at caricatures.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why does Venus disguise Cupid as young Ascanius during Dido\'s banquet at the end of «Aeneid» Book 1?',
    answer: 'To infect Dido with consuming passion so Juno cannot turn Carthage against Aeneas',
    distractors: [
      'To warn Dido to expel the Trojans before sunrise for her own safety',
      'To teach the Carthaginian court how to recite Latin hexameter verse',
      'To arrange a peaceful permanent marriage keeping Aeneas in Africa forever',
    ],
    rationale: 'Fearing Juno\'s notorious treachery at Carthage, Venus uses Cupid to erase Dido\'s devotion to dead Sychaeus and kindle obsessive love—securing Aeneas\'s short-term safety at the tragic cost of Dido\'s ruin.',
    wrongReasons: [
      'Cupid breathes hidden fire into Dido\'s heart to bind her to Aeneas rather than warning her to send him away.',
      'Venus acts out of maternal anxiety over Juno\'s hostility, not to sponsor literary instruction.',
      'Venus knows Jupiter\'s fate demands Italy; she manipulates Dido solely for temporary protection without intending a lasting African kingdom.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Sinon persuade the Trojans to drag the Wooden Horse inside their walls despite Laocoön\'s urgent warning («Timeo Danaos et dona ferentis»)?',
    answer: 'Combines feigned victimhood, religious oaths, and a false tale of Minerva\'s favor',
    distractors: [
      'Threatens to burn the Trojan ships unless Priam surrenders the crown',
      'Presents a signed peace treaty sealed personally by Agamemnon and Achilles',
      'Admits Greek soldiers hide inside while promising they have no weapons',
    ],
    rationale: 'Sinon exploits Trojan «pietas» and compassion: pretending to be a persecuted Greek fugitive, he swears solemn oaths and claims the giant horse is an offering to Minerva that will make Troy invincible if brought inside.',
    wrongReasons: [
      'Sinon arrives bound as a seemingly helpless captive appealing for mercy rather than threatening military violence.',
      'Achilles was already dead before the Wooden Horse stratagem, and Sinon brings no signed Greek treaty.',
      'He hides the armed ambush completely, falsely insisting the horse was built huge only to keep Trojans from dragging it through the gates.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why do the Trojans fatally misinterpret the twin sea serpents killing Laocoön and his sons in «Aeneid» Book 2?',
    answer: 'They read his death as divine punishment for hurling his spear at the horse',
    distractors: [
      'They conclude the serpents came to guard Laocoön from Greek assassins',
      'They realize at once that Minerva is warning them to burn the horse',
      'They think the serpents are harmless illusions painted on the harbor wall',
    ],
    rationale: 'Because Laocoön had struck the Wooden Horse\'s flank with his spear, the horrified Trojans misread the serpents\' attack as Minerva\'s vengeance for sacrilege—sealing Troy\'s doom by breaching their own walls.',
    wrongReasons: [
      'The serpents strangle Laocoön and his two sons before slithering beneath Minerva\'s shield, proving deadly attack rather than protection.',
      'Rather than heeding Laocoön\'s warning, the crowd turns against him and immediately drags the horse into the citadel.',
      'The terrifying physical death of priest and sons convinces every spectator that a real divine omen has occurred.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'When Aeneas calls Sinon\'s story «insidiis periurique arte Sinonis» and remarks that Troy fell to craft rather than ten years of siege, what Roman cultural contrast does Vergil highlight?',
    answer: 'Honest Trojan «pietas» and compassion exploited by ruthless Greek «dolus» (guile)',
    distractors: [
      'Trojan military cowardice fleeing before a single Greek soldier landed',
      'Greek generosity sparing every Trojan citizen out of mutual friendship',
      'Complete moral equivalence showing Aeneas admired Sinon\'s false oaths',
    ],
    rationale: 'Vergil frames Troy\'s fall to preserve Roman ancestral honor: warriors unbeaten by Diomedes, Achilles, and a thousand ships succumbed only to treacherous tears and sacrilegious Greek deceit («dolus»).',
    wrongReasons: [
      'Aeneas emphasizes Troy\'s ten-year battlefield resilience rather than cowardice in open combat.',
      'The sack of Troy erupts in pitiless slaughter, fire, and desecration of altars rather than Greek mercy.',
      'Calling Sinon «periurus» ("perjured") expresses bitter moral condemnation, never admiration.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'identify',
    prompt: 'In Laocoön\'s warning «Equo ne credite, Teucri!» («Aeneid» 2.48), what poetic grammatical construction expresses the negative command?',
    answer: 'Poetic prohibition using «ne» + present imperative («credite»)',
    distractors: [
      'Standard prose prohibition using «nolite» + present active infinitive',
      'Indirect question asking why the Trojans distrusted Greek gifts',
      'Ablative absolute describing horses already brought inside the gates',
    ],
    rationale: 'While classical prose prefers «noli/nolite» + infinitive (or «ne» + perfect subjunctive) for negative commands, Latin poets freely use vivid «ne» + imperative («ne credite» = "do not trust the horse!").',
    wrongReasons: [
      'Although «nolite credere» would be the prose equivalent, Vergil actually writes poetic «ne credite».',
      'There is no interrogative word or subjunctive verb; «ne credite» is a direct urgent command addressed to vocative «Teucri».',
      '«Equo» is dative singular governed by «credo» ("trust"), not an ablative absolute with a participle.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Aeneid» Book 2, what vital mission does the bloodied ghost of Hector entrust to Aeneas in his dream?',
    answer: 'Flee burning Troy, safeguard the Penates, and found a great new city overseas',
    distractors: [
      'Die beside King Priam on the palace steps to prove warrior stubbornness',
      'Surrender Troy\'s household gods to Ulysses in exchange for safe passage',
      'Remain hidden inside the ruins of Troy until the Greeks sail home',
    ],
    rationale: 'Hector\'s shade explicitly tells Aeneas that if Troy could have been saved by any right hand, his own would have saved it; Aeneas\'s true duty is survival—carrying Troy\'s sacred Penates to a new homeland.',
    wrongReasons: [
      'Hector expressly commands flight («Heu fuge, nate dea») rather than a futile suicidal stand.',
      'Troy entrusts its sacred Penates specifically to Aeneas\'s care, never to Greek enemies.',
      'Hector prophesies a long sea voyage («pererrato ... ponto») leading to mighty new walls abroad.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Pyrrhus\'s murder of aged King Priam at the household altar («Aeneid» 2.550-558) contrast sharply with Aeneas\'s emerging heroic ethos?',
    answer: 'Pyrrhus profanes sacred altars, waking Aeneas to save his own father',
    distractors: [
      'Pyrrhus spares Priam generously to honor his father Achilles\'s memory',
      'Priam\'s death convinces Aeneas to abandon Anchises and Creusa immediately',
      'Vergil celebrates Pyrrhus as the ideal model of Augustan clemency',
    ],
    rationale: 'Dragging the trembling king through his son Polites\'s blood to slay him at the altar marks total sacrilege («impietas»); the sight shocks Aeneas out of battle rage and reminds him of his own aging father Anchises.',
    wrongReasons: [
      'Priam rebukes Pyrrhus as a degenerate son of Achilles, and Pyrrhus answers by slaughtering him mercilessly at the altar.',
      'Seeing Priam dead instantly awakens Aeneas\'s concern for Anchises, Creusa, and Iulus, sending him rushing home.',
      'Pyrrhus embodies brutal, impious fury—the stark antithesis of Roman «pietas» and clemency.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In the closing scene of «Aeneid» Book 2, what iconic visual image encapsulates Aeneas\'s «pietas» toward past, present, and future?',
    answer: 'Bearing Anchises and the Penates on his back while leading young Iulus',
    distractors: [
      'Sailing off alone at midnight while leaving his entire family behind',
      'Returning to fight Pyrrhus in single combat after abandoning his son',
      'Handing the sacred Trojan statues to Helen outside the palace doors',
    ],
    rationale: 'With father Anchises (holding the sacred household gods) on his back, son Iulus beside his hand, and wife Creusa following behind, Aeneas embodies filial, religious, and generational «pietas»—even amid the heartbreaking loss of Creusa.',
    wrongReasons: [
      'Aeneas refuses to flee without Anchises and even risks his life re-entering burning Troy to search for lost Creusa.',
      'Venus and two divine omens (the harmless flame on Iulus\'s head and the shooting star) turn Aeneas from battle to family rescue.',
      'Aeneas keeps the Penates strictly in his father\'s clean hands rather than surrendering them to Helen.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'What narrative purpose does the heartbreaking appearance of Creusa\'s ghost at the close of «Aeneid» Book 2 serve?',
    answer: 'Reveals the personal cost of fate while first naming Hesperia and the Tiber',
    distractors: [
      'Curses Aeneas for fleeing Troy and forbids him from ever sailing westward',
      'Explains that Creusa actually escaped safely to Greece with Helen',
      'Reassures Aeneas that his journey to Italy will involve zero future losses',
    ],
    rationale: 'As Aeneas tries three times in vain to embrace her shade (echoing Odysseus and anticipating Anchises in Book 6), Creusa accepts divine will and prophesies his western homeland by the Lydian Tiber—blending personal grief with imperial destiny.',
    wrongReasons: [
      'Creusa comforts Aeneas gently and tells him not to yield to mad grief, urging him toward his fated western home.',
      'She explains that the Great Mother of the gods (Cybele) retains her on Trojan shores rather than Greece.',
      'Her own death and the foretold «longa exsilia» ("long exiles") underscore the steep human price of founding Rome.',
    ],
  },

  // ===================== UNIT 6 (+16 items) =====================
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In «Aeneid» Book 4, what core conflict drives the tragedy between Dido and Aeneas after Mercury delivers Jupiter\'s rebuke?',
    answer: 'Personal passion and private promises clash against fated Roman duty («pietas»)',
    distractors: [
      'Carthaginian sailors steal Aeneas\'s ships and force him to leave Africa',
      'Dido refuses to let Aeneas participate in any civic building at Carthage',
      'Aeneas leaves strictly because he prefers life in Troy over any new city',
    ],
    rationale: 'When Mercury finds Aeneas building Carthage in Tyrian purple and reminds him of Ascanius\'s Italian destiny, Aeneas chooses obedience to fate ("Italiam non sponte sequor"), shattering Dido\'s honor and life.',
    wrongReasons: [
      'Aeneas secretly prepares his own Trojan fleet to depart in obedience to Jupiter\'s divine messenger Mercury.',
      'Before Mercury\'s arrival, Dido had welcomed Aeneas as co-builder of Carthage\'s towers and foundations.',
      'Aeneas tells Dido that if fate allowed him to choose freely, he would rebuild Troy—proving he sails to Italy out of duty, not whim.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Vergil\'s personification of «Fama» (Rumor) in «Aeneid» 4.173-197 accelerate the crisis at Carthage?',
    answer: 'Broadcasts scandal to Iarbas, whose angry prayer prompts Jupiter to act',
    distractors: [
      'Silences all gossip in Libya so Dido and Aeneas rule in peaceful secrecy',
      'Persuades King Iarbas to sign an enduring friendship treaty with Troy',
      'Guides the Trojan ships safely out of harbor before Dido notices them',
    ],
    rationale: 'Portrayed as a swift, winged, many-eyed monster ("malum qua non aliud velocius ullum"), «Fama» broadcasts scandal to spurned King Iarbas, whose angry prayer to Jupiter triggers Mercury\'s mission.',
    wrongReasons: [
      '«Fama» broadcasts truth and falsehood alike across every city rather than keeping the affair secret.',
      'Hearing Rumor\'s report enrages Iarbas into appealing angrily to Jupiter against Aeneas.',
      'Rumor exposes the lovers\' winter neglect of duty, precipitating the crisis rather than aiding a quiet departure.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In Dido\'s final curse before her suicide («Exoriare aliquis nostris ex ossibus ultor», «Aeneid» 4.625), what historical event does Vergil foreshadow for Roman readers?',
    answer: 'The Punic Wars and the rise of Hannibal as Carthage\'s avenger against Rome',
    distractors: [
      'A peaceful trade alliance uniting Carthage and Rome for five centuries',
      'The Greek siege of Troy led by Agamemnon and Menelaus',
      'The eruption of Mount Vesuvius recorded later by Pliny the Younger',
    ],
    rationale: 'Dido\'s fierce prayer for an avenger rising from her bones and eternal enmity between shore and shore provides a haunting mythological origin for Hannibal and the devastating Punic Wars.',
    wrongReasons: [
      'Her curse calls for eternal hostility («litora litoribus contraria») rather than peaceful commercial alliance.',
      'The Trojan War had already occurred before Aeneas ever reached Carthage.',
      'Dido curses Roman-Carthaginian relations across the sea, foreshadowing the Punic Wars rather than Vesuvius.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In «Aeneid» Book 6, why must Aeneas obtain the Golden Bough («ramus aureus») before descending with the Cumaean Sibyl into the Underworld?',
    answer: 'It serves as the required sacred gift to Proserpina and proves fate approves his descent',
    distractors: [
      'It functions as an enchanted sword meant to slay Charon at the river Styx',
      'It is a medical herb used to restore Dido to physical life on earth',
      'It pays a gold commercial toll demanded by Cerberus at the outer gate',
    ],
    rationale: 'The Sibyl explains that the Golden Bough yields easily only to one summoned by fate; presenting it to Charon grants safe passage across the Styx, and Aeneas deposits it on Proserpina\'s threshold.',
    wrongReasons: [
      'The Sibyl shows the branch peacefully to calm Charon rather than using it as a weapon.',
      'Neither the bough nor Aeneas can restore the dead to earthly life; Dido remains silently among the shades.',
      'Cerberus is pacified by a drugged honey cake thrown by the Sibyl, not by a gold toll.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Dido\'s shade react when Aeneas meets her in the Mourning Fields («Lugentes Campi») in «Aeneid» Book 6 and pleads that he left unwillingly?',
    answer: 'Turns away in stony silence and rejoins her first husband Sychaeus',
    distractors: [
      'Forgives Aeneas warmly and urges him to marry Lavinia without regret',
      'Draws a sword to duel Aeneas across the banks of the river Lethe',
      'Begs the Sibyl to carry a final letter of reconciliation back to Italy',
    ],
    rationale: 'Echoing Ajax\'s silent snub of Odysseus in «Odyssey» 11, Dido keeps her eyes fixed on the ground—unmoved as Marpesian marble—and flees into the shadowy grove to Sychaeus, leaving Aeneas weeping in pity.',
    wrongReasons: [
      'She refuses to utter a single word of forgiveness, confronting Aeneas with the irreparable human cost of his mission.',
      'Rather than dueling by Lethe, she withdraws in silent dignity into the shady woods.',
      'She speaks not a syllable to either Aeneas or the Sibyl during the entire encounter.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'What transformation does Aeneas undergo across his journey through the Underworld in «Aeneid» Book 6?',
    answer: 'Moves from looking backward at Trojan losses to embracing Rome\'s future mission',
    distractors: [
      'Abandons his Italian destiny to settle permanently in the Elysian Fields',
      'Loses all memory of Troy after drinking deeply from the river Lethe',
      'Renounces filial devotion to Anchises in favor of Greek philosophy alone',
    ],
    rationale: 'Confronting Palinurus, Dido, and mutilated Deiphobus lets Aeneas face his past griefs before crossing to Elysium, where Anchises\'s pageant of future Roman heroes kindles his resolve for the wars in Italy.',
    wrongReasons: [
      'Aeneas returns to the upper world and immediately sails on to Latium rather than remaining in Elysium.',
      'Only souls awaiting reincarnation drink from Lethe; living Aeneas remembers Anchises\'s prophecy vividly.',
      'Meeting his beloved father Anchises in Elysium is the emotional climax of his filial «pietas».',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In Anchises\'s famous charge to the Roman («Aeneid» 6.851-853), what distinct vocation does he contrast against Greek achievements in sculpture, oratory, and astronomy?',
    answer: 'To govern peoples justly, establish peace, spare the humbled, and crush the proud',
    distractors: [
      'To surpass Athens strictly in bronze portraiture and astronomical tables',
      'To abolish all laws and leave Mediterranean nations completely ungoverned',
      'To avoid military conflict altogether regardless of foreign aggression',
    ],
    rationale: 'Anchises concedes fine arts and science to "others" (Greeks), defining Rome\'s «artes» as imperial statecraft: «tu regere imperio populos, Romane, memento ... pacique imponere morem, parcere subiectis et debellare superbos».',
    wrongReasons: [
      'Anchises explicitly concedes bronze statues, rhetoric, and sky-mapping to others ("excudent alii spirantia mollius aera").',
      'Imposing lawful order upon peace («pacique imponere morem») directly affirms governance and rule of law.',
      '«Debellare superbos» ("war down the proud") explicitly includes military resolve alongside clemency toward the defeated.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why has Aeneas\'s exit from the Underworld through the Ivory Gate of false dreams («Aeneid» 6.893-898) fascinated scholars for centuries?',
    answer: 'Introduces haunting ambiguity into the glowing imperial vision just revealed by Anchises',
    distractors: [
      'Proves that Vergil forgot which gate carried true shades two lines earlier',
      'Indicates that Aeneas remained trapped permanently inside Tartarus',
      'Confirms that every future Roman hero Anchises named was a Greek myth',
    ],
    rationale: 'Because the Gate of Horn sends out true shades while the Ivory Gate sends false dreams («falsa ad caelum mittunt insomnia Manes»), sending Aeneas out via Ivory invites reflection on illusion, mortality, and the shadow side of empire.',
    wrongReasons: [
      'Vergil had just defined the two gates explicitly lines earlier; his choice of Ivory is deliberate poetic craftsmanship.',
      'Aeneas immediately rejoins his companions at the ships and sails to Caieta in the very next line.',
      'The parade highlights real Roman historical figures—Romulus, Camillus, Scipios, Augustus, and young Marcellus.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Why does Anchises\'s triumphant parade of Roman heroes in Book 6 end with a sorrowful lament for the young Marcellus?',
    answer: 'Tempers Augustan triumph with grief over premature death and human fragility',
    distractors: [
      'Celebrates Marcellus as an elderly emperor who ruled peacefully for sixty years',
      'Condemns Augustus\'s nephew as a traitor who betrayed Rome to Carthage',
      'Marks the moment Aeneas decides never to found a city in Italy',
    ],
    rationale: 'Marcellus—Augustus\'s promising nephew and son-in-law who died at nineteen in 23 BCE—closes the pageant with scattered lilies and tears, reminding readers that even Rome\'s greatest glory cannot escape mortality.',
    wrongReasons: [
      'Marcellus died tragically young before ever ruling; Anchises mourns what he might have become ("Heu, miserande puer").',
      'Anchises praises young Marcellus\'s peerless «pietas» and ancient honor rather than accusing him of betrayal.',
      'Aeneas emerges from the Underworld strengthened in purpose and immediately resumes his voyage toward Latium.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'In the final scene of «Aeneid» Book 12, what single detail turns Aeneas from hesitating in mercy to killing the wounded, suppliant Turnus?',
    answer: 'Catching sight of the baldric («balteus») Turnus stripped from young Pallas',
    distractors: [
      'Hearing Juno command him from heaven to destroy the Latin capital',
      'Learning that Turnus had just burned Aeneas\'s remaining Trojan fleet',
      'Discovering that King Latinus had broken the truce a second time',
    ],
    rationale: 'Aeneas pauses when Turnus begs mercy for his aged father Daunus, until the gleaming belt of slain Pallas—engraved with the Danaids\' crime—ignites Aeneas\'s «furiis accensus et ira terribilis», leading to the abrupt final blow.',
    wrongReasons: [
      'Earlier in Book 12 Juno had already reconciled with Jupiter and withdrawn from opposing Aeneas.',
      'The decisive trigger at Turnus\'s feet is Pallas\'s sword-belt on Turnus\'s shoulder, not a fresh ship-burning.',
      'King Latinus was not present at the final moment; Aeneas invokes Pallas directly ("Pallas te hoc vulnere ... immolat").',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why do critics debate the moral ambiguity of Aeneas killing Turnus in «Aeneid» 12.945-952?',
    answer: 'Avenging Pallas fulfills loyalty yet clashes in «furor» with «parcere subiectis»',
    distractors: [
      'Turnus never fought in the Latin war and was completely unknown to Aeneas',
      'Vergil forgot to include any mention of Pallas\'s death earlier in the poem',
      'The poem actually ends with a joyful wedding banquet uniting Trojans and Rutulians',
    ],
    rationale: 'Killing Turnus fulfills Aeneas\'s solemn obligation to Evander to avenge Pallas, yet Vergil describes Aeneas with the ominous words «furiis accensus et ira»—creating a profound ethical clash with Anchises\'s call to spare the humbled.',
    wrongReasons: [
      'Turnus was Aeneas\'s chief Italian rival throughout Books 7-12 and had personally killed Pallas in Book 10.',
      'Pallas\'s tragic death and Turnus\'s arrogant seizure of his baldric were pivotal events in Book 10.',
      'The «Aeneid» ends abruptly on Turnus\'s indignant shade fleeing beneath the shadows, with no wedding celebration shown.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'What compromise does Jupiter grant Juno in Book 12 to reconcile her at last to the Trojans\' victory in Italy?',
    answer: 'Latins keep their name, speech, and dress while Troy\'s name fades away',
    distractors: [
      'The Latins will adopt the Trojan language and rename Italy "New Troy"',
      'Aeneas will surrender Lavinia to Turnus and return to Carthage',
      'Jupiter will destroy the city of Rome one century after its founding',
    ],
    rationale: 'Jupiter secures Juno\'s consent by promising that Trojans will blend peacefully into the Italian stock—preserving Latin speech, customs, and name («sit Romana potens Itala virtute propago») while Troy stays fallen.',
    wrongReasons: [
      'Juno specifically asks that Latins never change their name, speech, or dress—and Jupiter grants that request completely.',
      'Turnus falls in the final duel and Aeneas\'s union with Lavinia seals the Trojan-Latin alliance.',
      'Jupiter reaffirms Rome\'s enduring greatness rooted in Italian valor rather than predicting Rome\'s early fall.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-4', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'How does the «Aeneid» reflect both celebration and sober reflection regarding the Augustan Age?',
    answer: 'Praises Rome\'s fated peace while unflinchingly mourning the human losses empire demands',
    distractors: [
      'Serves as shallow propaganda claiming Rome\'s founding caused zero suffering',
      'Openly urges Romans to overthrow Augustus and restore Carthaginian rule',
      'Ignores Roman history completely to retell Greek myths without Roman links',
    ],
    rationale: 'Modern scholarship distinguishes the epic\'s "public voice" of Augustan peace and destiny from its "private voice" of empathy for Dido, Creusa, Pallas, Marcellus, and Turnus—giving the poem enduring moral depth.',
    wrongReasons: [
      'Vergil lingers painfully on the casualties of destiny (Creusa, Dido, Pallas, Turnus) rather than denying suffering.',
      'Vergil honors Augustus\'s peace in Jupiter\'s prophecy and the Shield of Aeneas rather than advocating rebellion.',
      'Prophecies, the Underworld parade, and Aeneas\'s shield explicitly bind Trojan myth to Roman history.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'How does Vergil adapt Homeric intertextuality across the two halves of the «Aeneid»?',
    answer: 'Books 1-6 recast Odyssean travels and Books 7-12 recast Iliadic war for Rome',
    distractors: [
      'Vergil translates Homer word-for-word without changing characters or themes',
      'Books 1-6 imitate Greek comedy while Books 7-12 imitate Pliny\'s letters',
      'Vergil avoids every Homeric motif including storms, katabasis, and epic similes',
    ],
    rationale: 'Vergil reworks Odyssean voyages (Books 1-6) and Iliadic combat (Books 7-12) with a crucial Roman twist: unlike Odysseus returning home or Achilles seeking personal «kleos», Aeneas journeys toward an unknown future city for his people.',
    wrongReasons: [
      'Vergil creatively transforms Homeric models—reversing Achilles\'s personal wrath into Aeneas\'s reluctant civic «pietas».',
      'Both halves remain high heroic epic in dactylic hexameter, written a century before Pliny\'s prose letters.',
      'Storms, Underworld descent, funeral games, divine armor, and epic similes are all deliberate Homeric allusions.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'In an AP Latin comparative essay pairing Pliny\'s letters with Vergil\'s «Aeneid», how do the two authors\' treatments of «pietas» compare most insightfully?',
    answer: 'Vergil tests «pietas» in tragic epic destiny; Pliny models it in civic and family life',
    distractors: [
      'Vergil defines «pietas» strictly as wealth, while Pliny rejects family loyalty completely',
      'Neither author ever addresses duty to parents, gods, or Roman civic institutions',
      'Both writers depict «pietas» exclusively through gladiatorial combat scenes',
    ],
    rationale: 'Both authors place «pietas» at the moral core of Roman identity, yet adapt it to their genres: Vergil tests it through epic exile, gods, and war, while Pliny models it through filial devotion at Misenum, loyal «amicitia», and municipal duty.',
    wrongReasons: [
      'Neither equates «pietas» with mere wealth, and Pliny deeply cherishes devotion to his mother, uncle, wife, and friends.',
      'Duty to family, gods, and Rome stands at the very center of both the «Aeneid» and Pliny\'s «Epistulae».',
      'Gladiatorial games are peripheral to both texts, whereas filial care, religious reverence, and civic duty dominate.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'lat-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'When writing an AP Latin analytical essay comparing how Pliny and Vergil portray leadership in crisis, which thesis is most defensible and nuanced?',
    answer: 'Both show leaders curbing fear to steady others, while Vergil stresses darker moral costs',
    distractors: [
      'Pliny and Vergil both argue that Roman leaders should panic openly during emergencies',
      'Only Vergil cares about leadership, while Pliny writes strictly about Roman agriculture',
      'Both authors prove that Roman leaders never faced difficult moral choices',
    ],
    rationale: 'A strong AP Latin thesis captures both shared Roman ideals (Pliny the Elder\'s calm at Stabiae; Aeneas concealing anguish after the storm) and nuanced genre/thematic differences (Vergil\'s tragic tension between «pietas» and «furor»).',
    wrongReasons: [
      'Both writers praise calm self-mastery under pressure rather than endorsing open panic.',
      'Pliny\'s Vesuvius letters (6.16, 6.20) and Bithynia dispatches (Book 10) focus directly on leadership and governance in crisis.',
      'Both the Vesuvius rescue, Trajan\'s legal rescripts, Dido\'s ruin, and Turnus\'s death showcase agonizing moral decisions.',
    ],
  },
];

module.exports = { LATIN_ITEMS_WAVE11_B };

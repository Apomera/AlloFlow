#!/usr/bin/env node
'use strict';

// Native Learning Library Chapters (6 Revised 2025/2026 CED Units x 3 Sections = 18 rich sections),
// 18 balanced zero-leakage inline knowledge checks (all keyLen < maxDistLen, 0% tied, 0 lexical leakage),
// and 6 text-accessible conceptual diagrams + placements for AP Latin.

const { LATIN_UNITS, unitReferences } = require('./ap_latin_blueprint.cjs');

const LATIN_CHAPTER_SPECS = [
  // ===================== UNIT 1: TEACHER'S CHOICE — LATIN PROSE & SIGHT FOUNDATIONS =====================
  {
    unit: 1,
    summary: 'Master Latin noun/adjective declensions, verb conjugations and deponents, participles, ablative absolutes, subjunctive clauses, and sight-prose periodic architecture.',
    objective: 'Decode unseen and syllabus Latin prose accurately by tracking inflectional endings, clause markers, and periodic subordination.',
    sections: [
      {
        heading: '1.1-1.2 Core Morphology: Declensions 1-5 & Verb Systems',
        keyTerms: ['Five Declensions', 'I-Stem Nouns', 'Six Indicative Tenses', 'Deponent Verbs', 'Case Agreement'],
        content: 'Latin conveys syntactic roles primarily through inflectional endings rather than fixed English word order. Mastery of all five noun declensions—including neuter nominative/accusative identity (bella, flumina), third-declension i-stem genitive plurals (-ium: urbium, civium), and third-declension adjective ablative singulars (-i: forti)—unlocks precise clause parsing. In the verb system, recognize the crucial future-tense split (1st/2nd conjugations use -bo/-bi-/-bu- [amabit], whereas 3rd/4th conjugations use -a-/-e- [ducet, audiet]) and identify deponent verbs (proficiscor, sequor, loquor), which carry passive endings with active meaning.',
        examples: [
          'Distinguishing 3rd-declension ablative singular consonant stems (duce, rege) from 3rd-declension adjectives (forti, ingenti).',
          'Parsing deponent perfect participle «secutus» actively ("having followed") rather than passively ("having been followed").',
          'Spotting 3rd-conjugation future «ducet» ("he will lead") versus 3rd-conjugation present «ducit» ("he leads").',
        ],
        nonExamples: [
          'Translating 4th-declension genitive singular «exercitus» as a nominative plural solely from its -us ending without checking macron/context.',
          'Translating deponent «proficiscitur» passively as "he is being set out."',
          'Assuming nouns and modifying adjectives always share identical spelling endings (e.g., «nauta bonus», «urbis magnae»).',
        ],
        misconception: 'Assuming adjectives must visually rhyme with the nouns they modify; agreement matches Case, Number, and Gender—NOT declension spelling («agricola fortis», «manus dextra»).',
        dataRows: [
          ['Future Tense Split', '1st/2nd conj: -bo/-bi-/-bu- | 3rd/4th conj: -a-/-e-', 'Confusing 3rd-conj present subjunctive (-a-) with future (-e-)'],
          ['Deponent Verbs', 'Passive forms, active meaning; PAP & PPP both active', 'Rendering «locutus» passively ("having been spoken")'],
          ['Case-Number-Gender', 'Adjectives agree in CNG across different declensions', 'Matching words only when endings look identical'],
        ],
        retrieval: [
          'Explain why «urbium» ends in -ium while «regum» ends in -um in the 3rd declension.',
          'Distinguish «ducet» (3rd conj) from «docet» (2nd conj) in tense and conjugation.',
        ],
        transfer: 'On every sight-prose sentence, scan endings for nominative subject and finite main verb BEFORE translating individual modifiers.',
        check: {
          prompt: 'In the clause «Milites ducem secuti ad flumen pervenerunt», how should the participle «secuti» be rendered accurately?',
          choices: [
            'Having followed actively (deponent perfect form)',
            'Having been followed passively by the Roman general',
            'About to follow in the distant future tense',
            'While continuously following in the present tense',
          ],
          answerIndex: 0,
          rationale: '«Sequor, sequi, secutus sum» is a deponent verb, so its perfect participle «secutus» is passive in form yet strictly active in meaning ("having followed").',
        },
      },
      {
        heading: '1.3-1.4 Participles, Indirect Statement & Subjunctive Clauses',
        keyTerms: ['Ablative Absolute', 'Accusative + Infinitive', 'Gerundive (ndus)', 'Ut Purpose vs. Result', 'Cum Clauses'],
        content: 'Complex Latin prose compresses whole English clauses into participial phrases, indirect statements, and subjunctive subordination. An Ablative Absolute («urbe capta», «Caesare duce») stands grammatically independent of the main clause to frame time, cause, or concession; remember participle tense is RELATIVE to the main verb (present = contemporaneous, perfect = prior, future = subsequent). Indirect statement after head verbs (dico, scio, video, puto) pairs an Accusative subject with an Infinitive whose tense is likewise relative. Finally, decode «ut» systematically: «ut» + indicative means "as/when"; «ut» + subjunctive WITH a signpost (tam, ita, sic, tantus) signals Result ("so... that"); «ut/ne» + subjunctive WITHOUT a signpost signals Purpose ("in order that") or an indirect command.',
        examples: [
          'Relative infinitive tense: «Dixit se epistulam scribere» = "He said that he WAS writing a letter" (present infinitive contemporaneous with past main verb).',
          'Result clause signpost: «Tanta erat vis cineris ut dies in noctem verteretur» ("So great was the force of ash that day turned into night").',
          'Passive periphrastic: «Epistula mihi scribenda est» ("The letter must be written by me" — gerundive + sum + dative of agent).',
        ],
        nonExamples: [
          'Translating a present infinitive after a past head verb («dixit eum venire») as English present ("he said he comes") instead of past ("he said he was coming").',
          'Translating «ut» + indicative as a purpose clause ("in order that").',
          'Missing the dative of agent with a passive periphrastic and rendering «mihi» as "to me" instead of "by me."',
        ],
        misconception: 'Translating Latin infinitive and participle tenses as absolute clock times rather than RELATIVE to the tense of the governing main verb.',
        dataRows: [
          ['Indirect Statement', 'Head verb + Accusative subject + relative-tense Infinitive', 'Translating present infinitive in English present after past verb'],
          ['Ut Diagnostic', 'Ind = as/when | Subj + tam/tantus = Result | Subj alone = Purpose', 'Guessing purpose whenever «ut» appears'],
          ['Cum Clauses', 'Ind = pure time ("when") | Subj = circumstantial/causal/concessive', 'Ignoring mood when translating «cum»'],
        ],
        retrieval: [
          'State the exact diagnostic signal separating a Latin Result clause from a Purpose clause.',
          'Translate «urbe incensa» both literally and smoothly as a temporal or causal English clause.',
        ],
        transfer: 'Check the mood (indicative vs. subjunctive) and scan backward for «tam / ita / tantus» before translating any «ut» or «cum» clause.',
        check: {
          prompt: 'Which feature definitively identifies «tam fortiter pugnavit ut hostes fugerent» as a Result clause rather than a Purpose clause?',
          choices: [
            'The correlative «tam» paired with «ut» plus subjunctive',
            'The presence of a past-tense active verb in the main clause',
            'The use of a plural third-declension noun meaning enemies',
            'The omission of a negative conjunction anywhere in the line',
          ],
          answerIndex: 0,
          rationale: 'Signpost correlatives like «tam», «ita», «sic», «adeo», or «tantus» paired with «ut» + subjunctive unambiguously signal a Result clause ("so bravely that...").',
        },
      },
      {
        heading: '1.5 Sight-Prose Reading & Periodic Sentence Architecture',
        keyTerms: ['Periodic Sentence', 'Subordination Layering', 'Connecting Relative', 'Antecedent Tracking', 'Chunking Strategy'],
        content: 'Roman prose masters such as Pliny, Cicero, and Livy craft periodic sentences that suspend the main finite verb until the end while nesting ablative absolutes, relative clauses, and subjunctive clauses inside. Effective AP Latin sight reading proceeds left-to-right in syntactic chunks rather than hunting randomly word by word: mark clause boundaries (relative pronouns, cum, ut, si, quod, postquam), bracket nested participial phrases, identify the main nominative subject and verb, and watch for the Latin "connecting relative" («Quo facto», «Quibus rebus cognitis»), where sentence-initial «qui/quae/quod» translates cleanly as a demonstrative ("and this / when these things...").',
        examples: [
          'Connecting relative: «Quod cum audivisset, statim profectus est» = "And when he had heard this, he set out at once."',
          'Chunking a period: [Main Subject] -> [Ablative Absolute] -> [Cum-Clause] -> [Direct Object] -> [Main Verb].',
          'Using word-family roots (scribo/scriptor/scriptum; fero/affero/confero/refero) to unlock unfamiliar sight vocabulary in context.',
        ],
        nonExamples: [
          'Scanning wildly to the last word of a 40-word sentence and guessing noun roles without marking subordinate clause boundaries.',
          'Translating a sentence-initial connecting relative «Quibus auditis» as an awkward English question ("Which having been heard?").',
          'Ignoring tiny conjunctions («nam», «enim», «tamen», «autem») that govern logical flow between sentences.',
        ],
        misconception: 'Believing Latin word order is "completely random"; Latin uses emphatic front and final positions deliberately to spotlight contrast, suspense, and rhetorical focus.',
        dataRows: [
          ['Left-to-Right Chunking', 'Bracket subordinate clauses and ablative absolutes cleanly as you read', 'Jumping randomly around the sentence hunting for English order'],
          ['Connecting Relative', 'Sentence-initial «qui/quod» = "and this / therefore"', 'Forcing an English "who/which" fragment at sentence start'],
          ['Postpositive Particles', 'enim, autem, vero sit 2nd word yet translate 1st ("for, however")', 'Missing logical pivots tucked in word position 2'],
        ],
        retrieval: [
          'Explain how to recognize and smoothly translate a Latin connecting relative at the start of a prose sentence.',
          'Why do postpositive particles like «enim» and «autem» deserve immediate attention in sight prose?',
        ],
        transfer: 'On AP Latin sight-prose MCQs, read the surrounding two sentences for discourse markers («tamen», «igitur», «enim») to verify logical tone before selecting.',
        check: {
          prompt: 'How should a Latin translator best handle the postpositive conjunction «autem» placed as the second word of a new prose sentence?',
          choices: [
            'Render it at the clause start as a transition like «however»',
            'Delete it completely because second-position words carry zero meaning',
            'Treat it as a neuter accusative direct object of the final verb',
            'Translate it strictly as a future-tense imperative command',
          ],
          answerIndex: 0,
          rationale: 'Postpositive particles like «autem» ("however/moreover") and «enim» ("for") appear in second position in Latin yet introduce the logical transition at the start of the English clause.',
        },
      },
    ],
  },

  // ===================== UNIT 2: PLINY'S LETTERS — ROMAN SOCIETY, RHETORIC & DAILY LIFE =====================
  {
    unit: 2,
    summary: 'Analyze Pliny the Younger\'s epistolary self-fashioning, otium vs. negotium, patronage (amicitia), Roman family and household ethics, and Silver Latin prose style.',
    objective: 'Read and interpret Pliny\'s literary Letters in their Roman social context while demonstrating literal translation precision and rhetorical awareness.',
    sections: [
      {
        heading: '2.1-2.2 Epistolary Genre, Self-Fashioning & Otium vs. Negotium',
        keyTerms: ['Epistulae (Books 1-9)', 'Self-Fashioning', 'Otium vs. Negotium', 'Amicitia (Patronage)', 'Villa Culture'],
        content: 'Pliny the Younger (Gaius Plinius Caecilius Secundus, c. 61–113 CE) crafted Books 1–9 of his Epistulae not as hasty private notes, but as polished literary essays curated for publication—typically centering each letter on one unified theme (humanitas, literary fame, villa design, or moral character). Through epistolary self-fashioning, Pliny models the ideal elite Roman senator: dutiful in public business (negotium—law courts, Senate, public offices) yet cultivating learned leisure (otium—studying, writing, hunting with notebooks at his Laurentine and Tuscan villas) and sustaining reciprocal aristocratic friendships (amicitia) through letters of recommendation and shared intellectual taste.',
        examples: [
          'In Epistulae 1.6 (to Tacitus), Pliny humorously carries writing tablets alongside boar-hunting nets, fusing aristocratic leisure with literary study («Minerva non minus quam Diana»).',
          'Pliny opens Book 1 (1.1) claiming he collected his letters «paulo curatius» (composed with a bit more care), signaling deliberate artistic polish.',
          'Villa letters depict architectural harmony, light, sea views, and quiet study suites designed for productive otium away from urban noise.',
        ],
        nonExamples: [
          'Treating Pliny\'s Books 1–9 as raw unedited private diaries never intended for public readership.',
          'Equating Roman «otium» in Pliny with lazy idleness rather than cultivated intellectual and literary productivity.',
          'Confusing Roman «amicitia» solely with casual modern teenage friendship without reciprocal social and political duties.',
        ],
        misconception: 'Assuming «otium» meant mere laziness; for Pliny and Roman elites, worthy otium meant disciplined reading, writing, philosophy, and villa stewardship earned through public negotium.',
        dataRows: [
          ['Epistulae Books 1-9', 'Curated one-topic literary letters published for wide elite acclaim', 'Treating them as accidental unpolished personal notes'],
          ['Otium vs. Negotium', 'Productive scholarly leisure balanced against civic senatorial duty', 'Equating otium with idle laziness'],
          ['Amicitia', 'Reciprocal Roman alliance combining affection, mentorship, and favors', 'Ignoring patronage obligations in recommendation letters'],
        ],
        retrieval: [
          'How does Pliny\'s famous boar-hunting letter to Tacitus (1.6) playfully redefine elite Roman otium?',
          'Contrast the intended audience and style of Pliny\'s Books 1–9 versus his official Book 10 correspondence.',
        ],
        transfer: 'In AP Latin contextual questions on Pliny, always ask: "What virtue (humanitas, industria, modestia, pietas) is Pliny carefully displaying to his Roman readership here?"',
        check: {
          prompt: 'When Pliny describes bringing writing tablets on a boar hunt in his famous letter to Tacitus (Epistulae 1.6), which aristocratic ideal is he humorously showcasing?',
          choices: [
            'Productive intellectual leisure even outdoors',
            'Total rejection of Roman public careers and legal courts',
            'Inability to afford hunting servants at his countryside estate',
            'Criticism of Tacitus for spending too much time writing history',
          ],
          answerIndex: 0,
          rationale: 'Blending hunting with literary note-taking illustrates Pliny\'s curated persona of «otium cum dignitate»—turning rural leisure into cultivated scholarly productivity.',
        },
      },
      {
        heading: '2.3 Roman Family, Marriage, Women & Household Ethics in Pliny',
        keyTerms: ['Humanitas', 'Calpurnia', 'Paterfamilias', 'Enslaved & Freedpersons (Liberti)', 'Stoic Exempla'],
        content: 'Pliny\'s letters offer an invaluable window into Roman domestic ideals and social hierarchies. His affectionate letters to and about his young third wife Calpurnia (e.g., 4.19, 6.4, 7.5) celebrate mutual devotion, intellectual companionship, and her eagerness to memorize his speeches—while still operating within traditional patriarchal expectations of female modesty and devotion to her husband\'s fame. Similarly, Pliny presents himself as a humane, clement enslaver (humanitas)—grieving ill enslaved staff and sending his freedman Zosimus to recover in Egypt—yet never questions the underlying Roman institution of slavery itself.',
        examples: [
          'In 4.19 (to Calpurnia Hispulla), Pliny praises Calpurnia for loving him not for youth or looks—which fade—but for his enduring literary glory («gloria»).',
          'Pliny praises courageous Roman women such as Arria the Elder (3.16: «Paete, non dolet»), elevating female constancy alongside male Stoic exemplars.',
          'In 8.16, Pliny allows enslaved household members to write informal wills honored within his estate, portraying humane stewardship within Roman law.',
        ],
        nonExamples: [
          'Claiming Pliny advocated the legal abolition of slavery across the Roman Empire.',
          'Assuming Roman arranged elite marriages lacked all personal affection or emotional rhetoric.',
          'Viewing Calpurnia\'s literary praise as independent of Pliny\'s own literary self-promotion.',
        ],
        misconception: 'Reading Pliny\'s humane treatment of enslaved household members as abolitionism; Pliny promoted mild paternalistic «humanitas» while remaining a wealthy Roman enslaver fully embedded in the slave economy.',
        dataRows: [
          ['Calpurnia Letters', 'Blend genuine conjugal affection with traditional elite gender roles', 'Ignoring how her praise also boosts Pliny\'s own fame'],
          ['Humanitas & Slavery', 'Mild, compassionate estate stewardship within an unchallenged slave system', 'Mistaking paternalistic kindness for abolitionism'],
          ['Female Exempla (Arria)', 'Celebrate Stoic courage and family devotion in imperial politics', 'Assuming Roman prose only praises male generals'],
        ],
        retrieval: [
          'How do Pliny\'s letters about Calpurnia reflect BOTH personal affection and Roman patriarchal expectations?',
          'Explain the historical boundary between Pliny\'s «humanitas» toward enslaved people and modern abolitionist ethics.',
        ],
        transfer: 'On AP Latin analytical essays, nuance wins: show BOTH Pliny\'s admirable humane ideals AND the Roman aristocratic hierarchies his letters take for granted.',
        check: {
          prompt: 'How do Pliny\'s letters concerning sick enslaved members of his household (such as Zosimus) reflect elite Roman social attitudes?',
          choices: [
            'Humane paternalism within an unchallenged slave system',
            'A radical political campaign to outlaw slavery across Italy',
            'Complete indifference to the health of anyone working in his villas',
            'Transfer of full senatorial voting rights to household laborers',
          ],
          answerIndex: 0,
          rationale: 'Pliny models clement «humanitas» toward valued household members and freedmen, yet consistently operates inside and accepts Rome\'s stratified slaveholding society.',
        },
      },
      {
        heading: '2.4-2.5 Education, Silver Latin Rhetoric & Literal Prose Precision',
        keyTerms: ['Silver Latin Prose', 'Antithesis & Tricolon', 'Asyndeton / Polysyndeton', 'Chiasmus in Prose', 'Recitatio'],
        content: 'Trained by the renowned rhetorician Quintilian, Pliny writes polished "Silver Latin" prose—crisper, more epigrammatic, and more fond of sharp balance than Cicero\'s sweeping periods. Pliny frequently deploys antithesis (pitting contrasting pairs against each other), tricolon crescens (three escalating phrases), anaphora, asyndeton (omitting conjunctions for brisk energy), and punchy concluding sententiae (memorable maxims). Across Books 1–9 he passionately champions public literary recitations (recitationes), endowing a school and library in his hometown Comum, and mentoring younger orators. Translating Pliny literally on AP Latin requires preserving exact tenses, voices, participles, and rhetorical parallels without paraphrasing away his balanced craft.',
        examples: [
          'Silver Latin sententia: «Fortes fortuna iuvat» (quoted by Pliny the Elder in 6.16) — terse, memorable alliterative maxim.',
          'Antithesis & balance: «Non enim aetatem meam aut corpus, quae paulatim occidunt ac senescunt, sed gloriam diligit» (4.19).',
          'Asyndeton & tricolon speed up narrative action during moments of drama or emotional urgency.',
        ],
        nonExamples: [
          'Loosely paraphrasing a balanced passive clause into active English and losing AP literal-translation points.',
          'Confusing asyndeton (omitting "and") with polysyndeton (multiplying "and ... and ... and").',
          'Overlooking Quintilian\'s educational influence on Pliny\'s disciplined rhetorical style.',
        ],
        misconception: 'Thinking AP Latin "literal translation" means clunky nonsense English; it means faithful, grammatically exact English preserving tense, mood, voice, number, and case relationships.',
        dataRows: [
          ['Tricolon & Antithesis', 'Three-part escalation and sharp contrast structuring Silver Latin elegance', 'Labeling any three random nouns as a climax'],
          ['Asyndeton vs. Polysyndeton', 'No conjunctions (speed/punch) vs. repeated conjunctions (weight/abundance)', 'Swapping the two rhetorical terms on MCQs'],
          ['Literal Translation Rule', 'Match exact tense, voice, number, participle relation, and case role', 'Substituting loose free summary for exact grammar'],
        ],
        retrieval: [
          'Distinguish asyndeton from polysyndeton and state the typical rhetorical effect of each.',
          'List four grammatical features graders audit closely in an AP Latin literal translation.',
        ],
        transfer: 'When translating Pliny literally, double-check every verb\'s tense/voice, every noun\'s singular/plural, and every pronoun\'s exact antecedent.',
        check: {
          prompt: 'Which stylistic device omits expected coordinating conjunctions between successive words or clauses to create crisp speed and emphasis?',
          choices: [
            'Asyndeton',
            'Polysyndeton with repeated connecting words',
            'Dactylic hexameter elision across vowels',
            'Indirect question sequence of tenses',
          ],
          answerIndex: 0,
          rationale: 'Asyndeton deliberately omits conjunctions (like «et» or «-que») between parallel elements, lending Silver Latin prose brisk momentum and punch.',
        },
      },
    ],
  },

  // ===================== UNIT 3: PLINY'S LETTERS — VESUVIUS, GOVERNANCE & IMPERIAL CONTEXT =====================
  {
    unit: 3,
    summary: 'Examine Pliny\'s eyewitness Mount Vesuvius letters (6.16, 6.20), natural inquiry and courage, provincial administration in Bithynia-Pontus, and Trajan\'s imperial rescripts (Book 10).',
    objective: 'Interpret Pliny\'s historical narrative and imperial correspondence while synthesizing leadership, civic duty, and Roman administrative law.',
    sections: [
      {
        heading: '3.1-3.2 Mount Vesuvius (79 CE — Epistulae 6.16 & 6.20)',
        keyTerms: ['Epistulae 6.16 & 6.20', 'Tacitus (Addressee)', 'Pliny the Elder', 'Umbrella Pine Cloud', 'Stabiae & Misenum'],
        content: 'Written at the request of the historian Tacitus so the heroism of Pliny the Elder might live in history, Epistulae 6.16 and 6.20 provide antiquity\'s sole surviving eyewitness account of the August 79 CE eruption of Mount Vesuvius (giving volcanology the term "Plinian eruption"). In 6.16, Pliny vividly describes the towering cloud shaped like a Mediterranean umbrella pine («pinus»), narrating how his uncle—commander of the imperial fleet at Misenum and encyclopedic naturalist—launched warships first out of scientific curiosity («ut eruditissimo») and then out of selfless rescue duty («maximo animo»), calming panicked friends at Stabiae before suffocating on toxic fumes. In 6.20, young Pliny recounts his own harrowing escape from Misenum alongside his mother amid earthquakes, receding sea, and pitch-black ash—coolly quoting Aeneid Book 2 to frame his experience in Vergilian epic terms.',
        examples: [
          'Scientific observation: Pliny likens the rising eruption column to an umbrella pine («pinus») with a tall trunk branching into high boughs, white or dark depending on ash load.',
          'Heroic pivot in 6.16: «Quod studioso animo inchoaverat, obit maximo» — what his uncle began as a scholar, he carried through with supreme courage as a rescuer.',
          'Vergilian echo in 6.20: Pliny opens by quoting Aeneas\'s reluctance to recall Troy\'s fall («quamquam animus meminisse horret», Aen. 2.12), casting himself as a dutiful Roman son rescuing his mother.',
        ],
        nonExamples: [
          'Claiming Pliny the Elder sailed toward Vesuvius purely to loot abandoned villas.',
          'Confusing Misenum (across the Bay of Naples, where Pliny the Younger stayed) with Pompeii or Stabiae.',
          'Forgetting that Tacitus—not Trajan—was the addressee of the two Vesuvius letters.',
        ],
        misconception: 'Thinking Pliny the Elder died instantly from molten lava; Pliny explicitly records that dense sulfurous fumes and falling ash/pumice overcame his uncle\'s weakened breathing at Stabiae, leaving his body intact as if asleep.',
        dataRows: [
          ['Epistulae 6.16', 'Focuses on Pliny the Elder\'s scientific curiosity, rescue mission, and calm death', 'Confusing uncle\'s rescue at Stabiae with nephew\'s stay at Misenum'],
          ['Epistulae 6.20', 'Focuses on young Pliny\'s filial pietas and poise amid ash and panic', 'Missing the opening Aeneid Book 2 intertextual allusion'],
          ['Addressee (Tacitus)', 'Provides primary eyewitness material for Tacitus\'s Histories', 'Mixing up Tacitus (Book 6) with Trajan (Book 10)'],
        ],
        retrieval: [
          'How does Pliny\'s quote from Aeneid Book 2 at the start of 6.20 link his escape from Misenum to Aeneas\'s escape from Troy?',
          'Explain how Pliny portrays his uncle\'s transition from natural scientist to courageous fleet commander in 6.16.',
        ],
        transfer: 'The Vergilian quotation in Epistulae 6.20 is the single clearest bridge for paired Pliny–Vergil analytical essays on pietas and crisis leadership!',
        check: {
          prompt: 'By quoting Aeneas\'s famous line «quamquam animus meminisse horret» at the opening of his second Vesuvius letter (6.20), what literary effect does Pliny achieve?',
          choices: [
            'Framing his escape with his mother as Vergilian pietas',
            'Proving that Mount Vesuvius erupted during the Trojan War',
            'Mocking Vergil\'s epic poetry as overly dramatic and outdated',
            'Admitting that he abandoned his mother at Misenum to save himself',
          ],
          answerIndex: 0,
          rationale: 'Alluding directly to Aeneid 2.12 casts Pliny\'s harrowing flight from burning ash while refusing to leave his mother behind as an epic act of Roman filial pietas.',
        },
      },
      {
        heading: '3.3-3.4 Bithynia-Pontus Governance & Trajan Correspondence (Book 10)',
        keyTerms: ['Book 10 (Trajan)', 'Legatus Augusti', 'Bithynia-Pontus', 'Rescript (Rescriptum)', 'Epistulae 10.96-97'],
        content: 'Unlike the curated literary essays of Books 1–9, Book 10 preserves authentic administrative dispatches exchanged between Pliny—appointed imperial governor (legatus Augusti pro praetore) of the financially troubled province of Bithynia-Pontus around 110–112 CE—and Emperor Trajan, published posthumously. Pliny seeks imperial guidance on aqueducts, theaters, fire brigades (collegia, which Trajan rejects fearing political factions), municipal debt audits, and legal edge cases. Most famously, in 10.96–97 Pliny consults Trajan on prosecuting early Christians; Trajan\'s concise rescript sets a landmark pragmatic precedent: Christians are NOT to be hunted down («conquirendi non sunt»), anonymous pamphlets are strictly rejected as unworthy of the age, and recanting defendants earn pardon.',
        examples: [
          'Contrasting prose styles: Pliny writes deferential, detail-rich reports («Domine...»), whereas Trajan replies in crisp, authoritative imperial rescripts.',
          'Fire-brigade debate (10.33–34): Pliny proposes a Nicomedia fire guild after a blaze; Trajan refuses because civic associations in Bithynia easily turn into political factions (hetaeriae).',
          'Religious policy (10.96–97): Trajan rejects anonymous accusations («nam et pessimi exempli nec nostri saeculi est»), modeling Roman legal restraint alongside firm imperial order.',
        ],
        nonExamples: [
          'Assuming Book 10 was polished by Pliny himself for aesthetic literary display like Books 1–9.',
          'Claiming Trajan ordered empire-wide proactive police hunts to seek out Christians in 10.97.',
          'Ignoring Roman imperial anxiety over local civic clubs (collegia/hetaeriae) becoming political factions.',
        ],
        misconception: 'Assuming Pliny\'s frequent questions to Trajan prove sheer incompetence; as a special imperial legate sent to audit corrupt civic finances, checking imperial policy on precedents and public spending showed dutiful loyalty.',
        dataRows: [
          ['Book 10 Register', 'Concise practical administration vs. Books 1-9 literary self-fashioning', 'Treating Book 10 as fictional literary exercises'],
          ['Nicomedia Fire Guild', 'Trajan prioritizes political stability over forming a local collegium', 'Assuming Trajan ignored fire safety out of apathy'],
          ['Epistulae 10.96-97', 'No hunting down; no anonymous charges; pardon upon sacrifice', 'Claiming Trajan mandated anonymous informant sweeps'],
        ],
        retrieval: [
          'Why did Trajan reject Pliny\'s seemingly practical proposal to form a fire brigade in Nicomedia?',
          'Summarize the three key legal rules established in Trajan\'s rescript on Christians (10.97).',
        ],
        transfer: 'Notice the sharp tonal contrast between Pliny\'s expansive, deferential prose and Trajan\'s terse, decisive executive Latin—an ideal stylistic point for Book 10 questions.',
        check: {
          prompt: 'In his famous rescript to Pliny regarding early Christians (Epistulae 10.97), what directive did Emperor Trajan establish regarding anonymous accusations?',
          choices: [
            'Reject unsigned denunciations as unworthy of his reign',
            'Reward anonymous informants with double provincial tax rebates',
            'Use anonymous lists to conduct proactive door-to-door searches',
            'Send every unsigned accusation directly to the Roman Senate',
          ],
          answerIndex: 0,
          rationale: 'Trajan explicitly barred unsigned pamphlets («sine auctore propositi libelli») as setting a terrible precedent unworthy of his era («nec nostri saeculi est»).',
        },
      },
      {
        heading: '3.5 Historical Inference & Paired-Passage Synthesis in Prose',
        keyTerms: ['Contextual Inference', 'Primary-Source Bias', 'Public Benefaction (Euergetism)', 'Cursus Honorum', 'Paired-Passage Synthesis'],
        content: 'Reading Pliny historically requires balancing admiration for his vivid detail with critical awareness of his senatorial vantage point. As a wealthy landowner who climbed the Roman cursus honorum (quaestor, tribune, praetor, consul, augur, governor) and practiced elite euergetism—endowing Comum\'s library, alimenta child-support fund, and public baths—Pliny consistently frames civic virtue, law, and imperial loyalty from the top of Roman society. When AP Latin pairs a Pliny letter with another prose passage or a Vergilian epic episode, high-scoring analysis anchors every comparison in specific Latin words, contrasts genre/purpose (epistolary self-presentation vs. administrative dispatch vs. mythic epic), and connects textual craft to shared Roman values (pietas, officium, humanitas, imperium).',
        examples: [
          'Comparing leadership in crisis: Pliny the Elder\'s rational duty at Stabiae (6.16) paired with Aeneas rallying shipwrecked Trojans in Book 1 (1.198–207).',
          'Comparing imperial order: Trajan\'s measured legal restraint in Book 10 paired with Anchises\'s mandate «parcere subiectis et debellare superbos» (Aen. 6.853).',
          'Supporting every comparative claim with short, accurately translated Latin citations embedded directly in English prose.',
        ],
        nonExamples: [
          'Writing a paired-passage essay that discusses Passage A in full and barely mentions Passage B in the final two lines.',
          'Quoting long untranslated Latin sentences without analyzing how specific words prove the thesis.',
          'Ignoring differences between Pliny\'s public-facing rhetorical persona and unvarnished provincial reality.',
        ],
        misconception: 'Thinking citing long chunks of untranslated Latin earns extra credit; AP Latin analytical essays reward brief, targeted Latin words/phrases translated accurately and analyzed directly.',
        dataRows: [
          ['Euergetism', 'Elite civic benefaction (schools, baths, libraries) building legacy', 'Viewing Pliny\'s gifts as purely anonymous charity'],
          ['Paired-Passage Balance', 'Weave both passages together point-by-point around a unified thesis', 'Writing two disconnected mini-essays'],
          ['Targeted Latin Proof', 'Cite short key Latin words + exact translation + analytical link', 'Dumping untranslated multi-line blocks'],
        ],
        retrieval: [
          'Give two concrete thematic parallels linking Pliny\'s Vesuvius or Book 10 letters with Vergil\'s Aeneid.',
          'Explain what Roman «euergetism» means and cite one civic gift Pliny gave his hometown Comum.',
        ],
        transfer: 'In every paired-passage essay, open with a nuanced thesis naming BOTH authors, and cite specific translated Latin words from BOTH texts in every body paragraph.',
        check: {
          prompt: 'Which evidence strategy scores highest in an AP Latin analytical essay comparing a letter of Pliny with an episode from Vergil\'s Aeneid?',
          choices: [
            'Weaving brief translated Latin citations from both texts into shared claims',
            'Summarizing Pliny in full first and adding one sentence about Vergil at the end',
            'Copying five full untranslated lines of hexameter without explaining them',
            'Discussing modern historical films instead of referencing the provided Latin',
          ],
          answerIndex: 0,
          rationale: 'Integrating concise, accurately translated Latin words from BOTH passages inside thematic analytical paragraphs demonstrates close reading, grammatical command, and true comparative synthesis.',
        },
      },
    ],
  },

  // ===================== UNIT 4: TEACHER'S CHOICE — LATIN POETRY, METER & POETIC DEVICES =====================
  {
    unit: 4,
    summary: 'Master dactylic hexameter scansion, vowel/position length, elision and caesura, poetic word order (hyperbaton, chiasmus, golden line), figurative craft, and sight-poetry morphology.',
    objective: 'Scan Latin dactylic hexameter accurately and analyze how meter, poetic word order, and sound devices reinforce meaning.',
    sections: [
      {
        heading: '4.1-4.2 Dactylic Hexameter Scansion, Elision & Caesura',
        keyTerms: ['Dactylic Hexameter (6 Feet)', 'Dactyl (- u u) & Spondee (- -)', 'Length by Nature & Position', 'Elision & Ecthlipsis', 'Caesura'],
        content: 'Latin epic poetry (Vergil\'s Aeneid, Ovid\'s Metamorphoses) is composed in quantitative dactylic hexameter—six metrical feet per line, each foot equal to 4 morae (24 morae total). Feet 1–4 may be either a dactyl (D: long-short-short, - u u) or a spondee (S: long-long, - -); Foot 5 is almost always a dactyl (- u u); and Foot 6 is a two-syllable spondee or trochee (- x, with final anceps). A syllable is heavy (long, -) either by nature (long vowel or diphthong: ae, au, ei, eu, oe, ui) OR by position (vowel followed by two consonants—even across word boundaries—or double consonant x/z; a mute + liquid like tr/pr/cr may optionally stay light). When a word ends in a vowel or vowel+-m (ecthlipsis) before a word starting with a vowel or h+vowel, the final syllable elides completely in scansion. Expressive poets speed lines up with dactyls (action, flight, rumor) and weigh lines down with spondees (grief, effort, solemnity), pausing naturally at a word break inside a foot (caesura, most commonly in the 3rd foot).',
        examples: [
          'Aeneid 1.1 (DDSSDS, 15 syllables, 0 elisions): Ar-ma vi- | rum-que ca- | no, Tro- | iae qui | pri-mus ab | o-ris.',
          'Aeneid 1.118 (SSSSDS, 13 syllables, 0 elisions): «Apparent rari nantes in gurgite vasto» — four heavy spondees mirror sparse shipwrecked swimmers battling vast waves (while 1.3 uses DSSSDS with 2 elisions «mult(um) ill(e) et»).',
          'Aeneid 8.596 (DDDDDS, 17 syllables max): «Quadrupedante putrem sonitu quatit ungula campum» — five rapid dactyls mimic galloping horses\' hooves.',
        ],
        nonExamples: [
          'Scanning English stressed accents instead of Latin quantitative syllable length.',
          'Forgetting that initial «h» is metrically transparent and does NOT prevent elision («atqu(e) hic»).',
          'Counting «qu» as two consonants making position (qu counts as ONE single labiovelar consonant).',
        ],
        misconception: 'Thinking «qu» makes a preceding short vowel long by position; «qu» is a single consonant sound (never making position), whereas «x» (= ks) and «z» (= dz) ALWAYS make position.',
        dataRows: [
          ['6-Foot Formula', 'Feet 1-4: D or S | Foot 5: D (- u u) | Foot 6: - x (12-17 syl)', 'Allowing 5 or 7 feet in a hexameter line'],
          ['Elision Triggers', 'Final vowel or -Vm + initial vowel or h+vowel (h is silent)', 'Forgetting -m ecthlipsis («multum ille»)'],
          ['Expressive Meter', 'Dactyls = speed/agitation | Spondees = grief/weight/solemnity', 'Treating meter as decorative with zero link to meaning'],
        ],
        retrieval: [
          'State the syllable count range (minimum and maximum) of a standard Latin dactylic hexameter line and explain why.',
          'Identify both elisions in «litora, multum ille et terris iactatus et alto» (Aen. 1.3) and name the meter\'s expressive effect.',
        ],
        transfer: 'Scan backward from Foot 6 (- x) and Foot 5 (- u u) first, mark every elision before counting syllables, and check double consonants («x», «z», across-word CC)!',
        check: {
          prompt: 'Which combination of letters counts as ONE single consonant in Latin scansion and therefore NEVER makes a preceding short vowel long by position?',
          choices: [
            'The labiovelar digraph «qu»',
            'The double consonant «x» representing ks',
            'Two adjacent stops across a word boundary',
            'The double consonant «z» in Greek names',
          ],
          answerIndex: 0,
          rationale: 'In Latin prosody, «qu» represents a single consonantal sound and never creates length by position, whereas «x», «z», and two-consonant clusters close the preceding syllable as heavy.',
        },
      },
      {
        heading: '4.3-4.4 Poetic Word Order, Epic Similes & Sound Craft',
        keyTerms: ['Hyperbaton', 'Chiasmus (ABBA)', 'Synchesis (ABAB)', 'Golden Line (abVAB)', 'Epic Simile & Enjambment'],
        content: 'Latin poets exploit inflectional freedom to paint pictures directly through word arrangement. Hyperbaton separates an adjective from its noun across a line to enact physical distance or enclose another image («magno... dolore»). Chiasmus arranges paired grammatical elements symmetrically in mirror order (ABBA: adj1-noun1-noun2-adj2), while synchesis interlocks them alternately (ABAB: adj1-adj2-noun1-noun2)—reaching peak symmetry in the Golden Line (adj1-adj2-Verb-noun1-noun2). Beyond syntax, Vergil layers extended Homeric epic similes (comparing heroic or political action to nature or Roman civic life), anaphora (repeated line/clause openings), litotes (emphatic understatement via negation: «haud ignara»), alliteration/assonance, and enjambment (carrying a syntactic unit dramatically over a line break).',
        examples: [
          'Synchesis (ABAB) / Golden Line feel: «aurea purpuream subnectit fibula vestem» (adj1-adj2-V-noun1-noun2: a gold clasp fastens her purple cloak).',
          'Chiasmus (ABBA): «litora litoribus contraria, fluctibus undas» (Aen. 4.628) — mirrored collision enacting eternal Rome–Carthage war.',
          'Litotes: «non ignara mali» (Aen. 1.630: "not ignorant of misfortune" = deeply acquainted with suffering).',
        ],
        nonExamples: [
          'Confusing chiasmus (ABBA mirror) with synchesis (ABAB interlocking).',
          'Calling every poetic figure "metaphor" when the text uses an explicit «veluti / qualis ... sic» extended epic simile.',
          'Naming a rhetorical device in an essay without explaining HOW it reinforces tone or meaning.',
        ],
        misconception: 'Thinking naming five Greek rhetorical terms automatically wins high FRQ scores; AP Latin awards credit only when you link a device directly to concrete emotional, visual, or thematic effect.',
        dataRows: [
          ['Chiasmus vs. Synchesis', 'ABBA mirror symmetry vs. ABAB interlocking weave', 'Swapping ABBA and ABAB labels'],
          ['Hyperbaton', 'Wide separation of adjective & noun enacting span or enclosure', 'Treating separation as accidental confusion'],
          ['Litotes & Enjambment', 'Double-negative emphasis («haud ignara») / line-break spillover', 'Reading «non ignara» weakly instead of emphatically'],
        ],
        retrieval: [
          'Contrast the exact grammatical patterns of Chiasmus, Synchesis, and a Golden Line.',
          'Explain how enjambment creates suspense or dramatic surprise at the start of the following hexameter line.',
        ],
        transfer: 'In AP Latin style essays, pair every named device with an active analytical verb: "Vergil\'s chiasmus MIRRORS...", "Enjambment SUSPENDS...", "Spondees WEIGH DOWN...".',
        check: {
          prompt: 'Which poetic word-order pattern arranges two adjectives, a central verb, and their two matching nouns in the strict sequence abVAB?',
          choices: [
            'A Golden Line (symmetric interlocking synchesis)',
            'Polysyndeton linking five nouns with repeated «et»',
            'Litotes expressing emphasis through double negation',
            'Anaphora repeating the same opening preposition',
          ],
          answerIndex: 0,
          rationale: 'A Golden Line places two modifiers (a, b), a central verb (V), and their two corresponding nouns (A, B) in balanced interlocking symmetry (abVAB), creating high pictorial polish.',
        },
      },
      {
        heading: '4.5 Sight-Poetry Translation & Poetic Morphology',
        keyTerms: ['Syncopated Perfect (-ere)', 'Greek Accusative (-an/-en/-a)', 'Accusative of Respect', 'Poetic Plural', 'Omission of Esse'],
        content: 'Reading unseen Latin verse smoothly requires spotting five high-frequency poetic shortcuts that rarely appear in standard prose. First, poets shorten 3rd-person plural perfects from -erunt to -ere («conticuere» = conticuerunt, «tenuere» = tenuerunt) and syncopate -vi- syllables («noras» = noveras). Second, Greek heroic names keep Greek endings (acc. sg. «Aenean», «Didon», «Hectora»; acc. pl. «heroas»). Third, poets use the Greek Accusative of Respect («os umerosque deo similis» — "like a god in face and shoulders") and poetic plurals («litora», «pectora», «ora») for metrical fit or grandeur. Fourth, forms of «esse» are frequently omitted in compound passive verbs («fatus» = fatus est) and predicate clauses. Fifth, archaic genitives like «divum» (= divorum) and «aulai» (= aulae) lend solemn epic dignity.',
        examples: [
          'Syncopated perfect: «Conticuere omnes intentique ora tenebant» (Aen. 2.1: «conticuere» = conticuerunt, "all fell silent").',
          'Accusative of respect: «lacrimis oculos suffusa nitentis» (Aen. 1.228: "her shining eyes filled with tears" — literally "suffused as to her eyes").',
          'Archaic genitive plural: «divum pater atque hominum rex» («divum» = divorum, "father of the gods").',
        ],
        nonExamples: [
          'Misreading 3rd-plural perfect «conticuere» as a present active infinitive simply because it ends in -ere.',
          'Translating a poetic plural like «litora» ("shores/coast") rigidly as if dozens of separate beaches were meant when context shows one landing site.',
          'Panicking when a line contains a perfect passive participle («fatus», «locuta») with «est» understood.',
        ],
        misconception: 'Mistaking the poetic 3rd-person plural perfect ending «-ere» (with long penult, = «-erunt») for a 2nd/3rd-conjugation present infinitive!',
        dataRows: [
          ['-ere = -erunt', '3rd-plural perfect active («conticuere», «venere»)', 'Misreading as present infinitive'],
          ['Greek Accusative', 'Names (-an/-a: Aenean, Hectora) & Accusative of Respect', 'Confusing -a ending with 1st-decl nominative'],
          ['Ellipsis of Esse', 'Supply «est/sunt» with standalone participles («fatus»)', 'Searching endlessly for a missing finite verb'],
        ],
        retrieval: [
          'How do you distinguish poetic 3rd-plural perfect «tenuere» from an infinitive in context and meter?',
          'Translate the Accusative of Respect idiom «nuda genu» smoothly into natural English.',
        ],
        transfer: 'Whenever a verse sentence seems to lack a finite verb, check immediately for a standalone participle with understood «est/sunt» or a syncopated «-ere» perfect!',
        check: {
          prompt: 'In the opening line of Aeneid Book 2 («Conticuere omnes intentique ora tenebant»), what grammatical form is «conticuere»?',
          choices: [
            'Third-person plural perfect active indicative',
            'Present active infinitive completing «tenebant»',
            'Second-person singular passive imperative command',
            'Ablative singular of a third-declension noun',
          ],
          answerIndex: 0,
          rationale: 'In Latin poetry, «-ere» is a frequent alternate ending for «-erunt» (3rd-person plural perfect indicative), so «conticuere omnes» means "all fell silent."',
        },
      },
    ],
  },

  // ===================== UNIT 5: VERGIL'S AENEID (BOOKS 1 & 2) — PIETAS, FATE & THE FALL OF TROY =====================
  {
    unit: 5,
    summary: 'Examine the Aeneid\'s proem, Juno\'s ira, the storm and statesman simile, Jupiter\'s imperial prophecy, Dido at Carthage, the Wooden Horse, Laocoön, Sinon\'s rhetoric, and Troy\'s fall.',
    objective: 'Analyze Vergil\'s narrative, characterization, and themes of pietas, furor, and fate across Aeneid Books 1 and 2.',
    sections: [
      {
        heading: '5.1-5.2 Book 1 Proem, Juno\'s Ira, Storm & Jupiter\'s Prophecy',
        keyTerms: ['Arma virumque cano', 'Pietas vs. Ira / Furor', 'Neptune Statesman Simile', 'Imperium sine fine', 'Fatum (Fate)'],
        content: 'Vergil opens the Aeneid with a concise Homeric program: «Arma virumque cano»—combining the warlike Iliad («arma») and wandering Odyssey («virum») into Rome\'s founding epic. Instantly he introduces the epic\'s driving moral tension: dutiful, fate-exiled Aeneas («insignem pietate virum») pitted against Juno\'s unforgiving wrath («saevae memorem Iunonis ob iram»), fueled by wounded pride (Judgment of Paris, Ganymede) and love for her favorite city Carthage, fated to fall to Rome. When Juno bribes Aeolus to unleash a raging sea storm, Neptune calms the waves—compared in the Aeneid\'s very first epic simile to a respected Roman statesman («pietate gravem ac meritis») quelling a furious mob with calm words, visually casting Roman political order over cosmic chaos. Reassuring Venus, Jupiter unveils fate\'s decree: Aeneas\'s descendants will build Rome and wield «imperium sine fine» (empire without end in space or time), culminating in Augustan peace locking Furor Impius in chains.',
        examples: [
          'Proem fusion: «Arma» (Books 7–12, Iliadic war in Italy) + «virum» (Books 1–6, Odyssean wanderings) in the first two words.',
          'First epic simile (1.148–153): reverses Homer by comparing a force of NATURE (Neptune calming the storm) to a ROMAN POLITICAL scene (a grave statesman calming rioting citizens).',
          'Aeneas\'s Stoic leadership (1.198–209): masking deep private grief («premit altum corde dolorem») to rally shipwrecked Trojans («forsan et haec olim meminisse iuvabit»).',
        ],
        nonExamples: [
          'Assuming Aeneas feels zero fear or grief during the Book 1 storm (his very first speech wishes he had died at Troy!).',
          'Viewing Juno as stronger than Fate (Fatum); Juno can delay and inflict suffering, but never overturn destiny.',
          'Claiming the Neptune simile compares a human riot to a sea storm (Vergil famously INVERTS that direction!).',
        ],
        misconception: 'Assuming Aeneas starts Book 1 as a fearless superhero; Vergil deliberately introduces him shuddering in terror («extemplo Aeneae solvuntur frigore membra») so readers watch his heroic growth in pietas across the epic.',
        dataRows: [
          ['Arma virumque', 'Unites Iliadic war and Odyssean voyage into Roman destiny', 'Reading only as a simple biographical boast'],
          ['Neptune Simile (1.148)', 'Compares sea storm to Roman civic mob quelled by pietas', 'Reversing tenor and vehicle of the comparison'],
          ['Jupiter\'s Prophecy', 'Promises «imperium sine fine» and bound Furor under Augustus', 'Claiming Juno can permanently cancel Fate'],
        ],
        retrieval: [
          'Explain why Vergil\'s first epic simile (Neptune and the statesman) is celebrated as a distinctively Roman inversion of Homer.',
          'How does Aeneas\'s external demeanor differ from his inner emotion when rallying his men after landing in Libya?',
        ],
        transfer: 'Track the recurring polarity of «pietas» (devotion to gods, family, and state) versus «ira/furor» (destructive rage/passion) across every single Aeneid book!',
        check: {
          prompt: 'How does Vergil\'s first epic simile (Aeneid 1.148–153, Neptune calming the storm) strikingly invert standard Homeric simile direction?',
          choices: [
            'Illustrating cosmic nature through a Roman civic scene',
            'Comparing Roman senators to wild lions hunting sheep',
            'Describing Troy\'s burning walls as a peaceful harvest field',
            'Eliminating all gods from the storm episode entirely',
          ],
          answerIndex: 0,
          rationale: 'Whereas Homer typically compares human battles to natural forces, Vergil compares Neptune\'s calming of a natural storm to a revered Roman statesman calming an unruly political mob.',
        },
      },
      {
        heading: '5.3 Arrival at Carthage, Dido as Leader & Temple Murals (Book 1)',
        keyTerms: ['Dux femina facti', 'Carthage Bee Simile', 'Sunt lacrimae rerum', 'Juno\'s Temple Murals', 'Cupid / Ascanius'],
        content: 'Reaching North Africa, Aeneas encounters Dido—a Tyrian exile who fled her murderous brother Pygmalion to found Carthage («dux femina facti», "a woman was leader of the deed"). Vergil mirrors Dido\'s admirable civic leadership with Aeneas\'s own mission: comparing bustling Carthaginian builders to industrious summer bees (1.430–436) and Dido herself to Diana leading choruses. Inside Juno\'s temple, Aeneas weeps before murals depicting Troy\'s downfall, uttering the haunting line «sunt lacrimae rerum et mentem mortalia tangunt» ("there are tears for things, and mortal fates touch the mind")—hoping Carthaginian sympathy guarantees safety, even though the murals ironically decorate JUNO\'s temple celebrating Troy\'s defeat. Tragedy\'s seeds are planted at the banquet when Venus disguises Cupid as Aeneas\'s son Ascanius to poison Dido with fatal love («infelix Dido»).',
        examples: [
          'Structural parallel: Dido is introduced as a capable, law-giving founder («iura dabat legesque viris») who mirrors Aeneas before divine meddling unleashes furor.',
          'Dramatic irony in Juno\'s temple: Aeneas reads the Trojan War panels as compassionate sympathy, overlooking that they commemorate Juno\'s triumph over Troy.',
          'Venus\'s divine intervention: substituting Cupid for Ascanius strips Dido of free emotional safety to protect Aeneas from Carthaginian treachery.',
        ],
        nonExamples: [
          'Portraying Book 1 Dido as weak or incompetent prior to Cupid\'s arrow.',
          'Missing the dramatic irony that the Trojan murals stand inside the temple of Troy\'s fiercest divine enemy, Juno.',
          'Forgetting that Dido welcomes the shipwrecked Trojans generously BEFORE Cupid even acts («Tros Tyriusque mihi nullo discrimine agetur»).',
        ],
        misconception: 'Thinking Dido falls in love solely out of personal weakness; Vergil highlights her noble leadership in Book 1 and shows Venus and Juno directly conspiring to ignite her tragic passion.',
        dataRows: [
          ['Dux femina facti', 'Establishes Dido as Aeneas\'s equal—exile, founder, and lawgiver', 'Reducing Dido solely to a lovesick foil'],
          ['Temple of Juno Murals', 'Aeneas sees empathy («lacrimae rerum») amid ironic divine warning', 'Overlooking whose temple displays Troy\'s defeat'],
          ['Cupid Disguised', 'Divine manipulation ignites tragic passion alongside human sympathy', 'Ignoring Venus\'s and Juno\'s shared culpability'],
        ],
        retrieval: [
          'Identify two ways Book 1 deliberately portrays Dido as a parallel mirror image of Aeneas.',
          'Explain the dramatic irony embedded in Aeneas\'s reaction to the murals inside Juno\'s temple.',
        ],
        transfer: 'Always trace how Vergil balances divine intervention (Venus/Cupid/Juno) with human psychology when analyzing Dido\'s tragedy in Books 1 and 4.',
        check: {
          prompt: 'What striking dramatic irony underlies Aeneas\'s hopeful weeping before the Trojan War murals in Carthage (Aeneid 1.456–493)?',
          choices: [
            'They adorn the temple of Juno, Troy\'s relentless enemy',
            'They actually depict the future victory of Augustus at Actium',
            'Dido personally painted them to mock shipwrecked Trojan sailors',
            'Aeneas fails to recognize his own face or Hector in the art',
          ],
          answerIndex: 0,
          rationale: 'Aeneas interprets the panels as evidence of Carthaginian empathy («sunt lacrimae rerum»), yet they decorate a temple dedicated to Juno, who gloried in Troy\'s destruction.',
        },
      },
      {
        heading: '5.4-5.5 Book 2: Wooden Horse, Laocoön, Sinon & Fall of Troy',
        keyTerms: ['Timeo Danaos et dona ferentis', 'Laocoön & Twin Serpents', 'Sinon\'s Deception', 'Hector\'s Ghost', 'Anchises & Penates'],
        content: 'In Book 2, Aeneas narrates Troy\'s final night as an eyewitness flashback at Dido\'s banquet («Infandum, regina, iubes renovare dolorem»). When the Greeks leave a towering wooden horse, Trojan priest Laocoön rushes down crying «quidquid id est, timeo Danaos et dona ferentis» ("whatever it is, I fear Greeks even bearing gifts") and hurls a spear into its hollow ribs. Yet Sinon—a master Greek manipulator using tears, half-truths, and feigned piety—deceives the compassionate Trojans into pitying him, and twin sea serpents sent by Minerva crush Laocoön and his sons, convincing Troy that breaching its own sacred walls will appease the goddess. Amid blazing ruin, Hector\'s bloodied ghost warns Aeneas to flee with Troy\'s household gods (Penates), Priam is brutally slaughtered by Pyrrhus at his household altar, and Aeneas transitions from vengeful Homeric warrior into the dutiful Roman founder—lifting crippled father Anchises on his shoulders, leading young Ascanius by hand, and losing his wife Creusa, whose shade prophesies his western Italian destiny.',
        examples: [
          'Sinon\'s rhetorical mastery: exploits Trojan compassion («miserescimus ultro») by framing himself as Ulysses\'s innocent victim.',
          'Iconic visual emblem of pietas: Aeneas bearing aged father Anchises (past) and sacred Penates while holding Ascanius\'s hand (future).',
          'Creusa\'s ghost (2.771–794): gently releases Aeneas from paralyzing grief and names Hesperia and the Tiber river for the first time.',
        ],
        nonExamples: [
          'Assuming the Trojans breached their walls simply out of stupidity rather than Sinon\'s cunning rhetoric plus the horrifying omen of Laocoön\'s death.',
          'Thinking Aeneas immediately obeys Hector\'s ghost calmly (he initially plunges back into suicidal battle furor before Venus intervenes).',
          'Forgetting that Book 2 is narrated in first person by Aeneas to Dido (explaining its intense pathos and self-reflection).',
        ],
        misconception: 'Assuming Aeneas leaves Troy effortlessly at the first warning; Book 2 traces a painful psychological struggle as Aeneas learns to surrender impulsive battle-rage (furor) for protective responsibility (pietas).',
        dataRows: [
          ['Laocoön & Serpents', 'True warning overturned by horrifying divine omen', 'Ignoring how serpents misdirected Trojan piety'],
          ['Sinon\'s Speech', 'Weaponized tears, false oaths, and Trojan compassion', 'Calling Trojans mere fools without analyzing Sinon\'s craft'],
          ['Anchises + Ascanius + Penates', 'Visual synthesis of Roman past, future, and sacred duty', 'Overlooking the personal cost (loss of Creusa)'],
        ],
        retrieval: [
          'Explain how both human rhetoric (Sinon) and divine signs (the serpents) combined to doom Troy in Book 2.',
          'Trace Aeneas\'s transformation from furious Homeric fighter to dutiful Roman leader across the night of Troy\'s fall.',
        ],
        transfer: 'Keep Book 2\'s visual triad (Anchises on shoulders, Penates carried, Ascanius by hand) ready as your prime example of Roman «pietas» in AP Latin essays.',
        check: {
          prompt: 'In Aeneid Book 2, what decisive event convinces the wavering Trojans that Laocoön was guilty of sacrilege and that the Wooden Horse must enter the city?',
          choices: [
            'Twin sea serpents crushing the priest and his two sons',
            'King Priam discovering a signed peace treaty inside the horse',
            'Hector\'s ghost appearing publicly in daylight on the beach',
            'Greek ships visibly burning their own camp and surrendering arms',
          ],
          answerIndex: 0,
          rationale: 'When twin serpents emerge from Tenedos to kill Laocoön and his sons and glide beneath Minerva\'s shield, the Trojans misread the omen as divine punishment for striking the horse.',
        },
      },
    ],
  },

  // ===================== UNIT 6: VERGIL'S AENEID (BOOKS 4, 6 & 12) — DUTY, UNDERWORLD & ROMAN DESTINY =====================
  {
    unit: 6,
    summary: 'Examine Dido\'s tragedy (Book 4), Aeneas\'s Underworld katabasis and Roman mission (Book 6), the final duel with Turnus (Book 12), Augustan ideology, and paired-passage synthesis.',
    objective: 'Evaluate Vergil\'s complex portrayal of duty, passion, empire, and moral cost across the culminating books of the Aeneid.',
    sections: [
      {
        heading: '6.1 Book 4: Dido & Aeneas, Fama, Mercury & Tragedy',
        keyTerms: ['Vulnus / Ignis (Love Imagery)', 'Cave Storm "Marriage"', 'Fama (Personified Rumor)', 'Italiam non sponte sequor', 'Carthaginian Curse'],
        content: 'Book 4 dramatizes the devastating collision between personal passion (furor) and imperial destiny (pietas). Vergil describes Dido\'s love through chilling images of a hidden wound («vulnus»), consuming fire («ignis»), and a wounded deer struck unawares by a heedless shepherd—foreshadowing Aeneas\'s unwitting harm. During a Juno-engineered storm, Dido and Aeneas shelter in a cave; Dido calls it marriage («coniugium vocat»), while Vergil sharply notes she covers her guilt with that name («hoc praetexit nomine culpam»). Swift, monstrous Fama (Rumor) spreads word across Libya until Jupiter dispatches Mercury to rebuke Aeneas for building Carthage instead of Italy. Obedient to fate yet painfully restrained, Aeneas prepares to sail («Italiam non sponte sequor» — "I pursue Italy not of my own free will"). Betrayed and undone in civic dignity, Dido curses Aeneas\'s descendants—summoning a future avenger (Hannibal) to ignite the Punic Wars—before dying on a pyre built of Trojan relics.',
        examples: [
          'Wounded-deer simile (4.68–73): casts Dido as an innocent struck creature and Aeneas as a «nescius» (unknowing) hunter, deepening tragic sympathy without pure villainy.',
          'Competing moral frames: Dido appeals to personal pledges, hospitality, and abandoned dignity; Aeneas appeals to divine command, fate, and Ascanius\'s future.',
          'Historical etiology: Dido\'s dying curse («Exoriare aliquis nostris ex ossibus ultor», 4.625) explains the bitter Punic Wars between Rome and Carthage.',
        ],
        nonExamples: [
          'Claiming Aeneas leaves Carthage happily and heartlessly without internal anguish (Vergil calls him «pius Aeneas» struggling with grief, compared to a wind-lashed oak).',
          'Forgetting that Book 4\'s tragedy carries historical weight explaining Rome\'s existential rivalry with Carthage.',
          'Claiming Dido and Aeneas agreed on the legal status of their cave union.',
        ],
        misconception: 'Reducing Book 4 to a simplistic villain-versus-victim melodrama; Vergil crafts genuine tragedy by giving BOTH Dido\'s wounded humanity and Aeneas\'s reluctant obedience to fate compelling moral weight.',
        dataRows: [
          ['Wounded Deer Simile', 'Paints Dido\'s fatal passion and Aeneas\'s unwitting («nescius») blow', 'Reading Aeneas as maliciously plotting betrayal'],
          ['Oak Tree Simile (4.441)', 'Aeneas feels deep inner pain yet stays rooted in divine duty', 'Assuming stoic resolve equals cold indifference'],
          ['Dido\'s Curse (4.625)', 'Prophesies Hannibal and eternal Rome–Carthage enmity', 'Treating Book 4 solely as private romance'],
        ],
        retrieval: [
          'Explain how the wounded-deer simile (4.68–73) and the oak-tree simile (4.441–449) each complicate readers\' judgment of Aeneas.',
          'How does Dido\'s final curse bridge personal tragedy to Roman historical memory?',
        ],
        transfer: 'In essays on Book 4, cite «Italiam non sponte sequor» (4.361) alongside Dido\'s «coniugium vocat» (4.172) to show the clash of incompatible frameworks.',
        check: {
          prompt: 'In Aeneid Book 4, what historical conflict does Dido\'s dying curse («Exoriare aliquis nostris ex ossibus ultor») prophetically foreshadow for Vergil\'s Roman readers?',
          choices: [
            'Hannibal and the devastating Punic Wars against Rome',
            'The eruption of Mount Vesuvius during Emperor Titus\'s reign',
            'The founding of Athens by Greek epic heroes after Troy',
            'A peaceful commercial alliance uniting Carthage and Latium',
          ],
          answerIndex: 0,
          rationale: 'Dido\'s prayer for an avenger rising from her bones explicitly prefigures the Carthaginian general Hannibal and the centuries-long Punic Wars between Carthage and Rome.',
        },
      },
      {
        heading: '6.2-6.3 Book 6: Katabasis, Dido\'s Shade & Anchises\'s Roman Mission',
        keyTerms: ['Cumaean Sibyl', 'Golden Bough', 'Dido in Lugentes Campi', 'Parcere subiectis et debellare superbos', 'Gates of Horn & Ivory'],
        content: 'Book 6 marks the Aeneid\'s hinge between Troy\'s past and Rome\'s future. Guided by the Cumaean Sibyl and holding the Golden Bough, Aeneas descends to the Underworld (katabasis) to meet his father Anchises. In the Fields of Mourning, Aeneas begs forgiveness from Dido\'s shade, weeping that he left unwillingly—yet Dido turns silently away back to her first husband Sychaeus, hard as Marpesian marble, refusing easy closure. In Elysium, Anchises displays the Parade of Future Roman Heroes—Romulus, Camillus, Brutus, Caesar, Pompey, Augustus, and the tragic young Marcellus—before proclaiming Rome\'s defining imperial mandate (6.851–853): others may excel at sculpture, rhetoric, or astronomy, «tu regere imperio populos, Romane, memento... parcere subiectis et debellare superbos» ("spare the conquered and battle down the proud"). Yet Vergil closes Book 6 with an enigmatic twist: Anchises escorts Aeneas out through the Ivory Gate of FALSE dreams, inviting enduring scholarly debate.',
        examples: [
          'Dido\'s silence in Book 6 (6.469–474): echoes Ajax\'s silent turn from Odysseus in Odyssey 11, proving personal wounds outlast imperial destiny.',
          'Roman arts vs. Greek arts (6.847–853): grants Greeks bronze, marble, and astronomy while defining Rome\'s art as governance, law, peace, and clemency («parcere subiectis»).',
          'Mourning Marcellus (6.860–886): casts a shadow of private mortality right over Augustus\'s golden-age promise.',
        ],
        nonExamples: [
          'Claiming Dido forgives Aeneas warmly and reconciles with him in the Underworld.',
          'Ignoring the troubling ambiguity of Aeneas exiting via the Ivory Gate of false dreams (6.893–898).',
          'Assuming Anchises claims Romans are superior to Greeks in painting and sculpture.',
        ],
        misconception: 'Thinking Book 6 is purely triumphalist Augustan propaganda; Dido\'s stony silence, civil-war warnings (Caesar vs. Pompey), young Marcellus\'s early death, and the Ivory Gate weave deep melancholy right inside Rome\'s glory.',
        dataRows: [
          ['Dido\'s Shade (6.469)', 'Stony silence refuses closure, honoring Book 4\'s human cost', 'Claiming Dido gladly forgives Aeneas'],
          ['Parcere subiectis (6.853)', 'Defines Roman imperial ethos: clemency to yielded, force to proud', 'Forgetting this mandate when judging Book 12\'s ending'],
          ['Gates of Horn vs. Ivory', 'Horn = true shades; Ivory = false dreams (Aeneas exits Ivory)', 'Missing the deliberate ambiguity closing Book 6'],
        ],
        retrieval: [
          'Contrast how Anchises defines Greek cultural excellence versus Rome\'s distinctive imperial art in 6.847–853.',
          'Why do scholars debate the meaning of Aeneas departing the Underworld through the Ivory Gate of false dreams?',
        ],
        transfer: 'Connect Anchises\'s rule «parcere subiectis» (Book 6) directly to Aeneas\'s final decision over a kneeling Turnus (Book 12) for top-band synthesis!',
        check: {
          prompt: 'In Anchises\'s celebrated speech in the Underworld (Aeneid 6.847–853), what distinctive mission does he assign to Rome in contrast to Greek sculpture and astronomy?',
          choices: [
            'Governing nations, imposing peace, and sparing the defeated',
            'Outperforming Athens in marble carving and lyric poetry',
            'Abandoning Italy to rebuild ancient Troy in Asia Minor',
            'Establishing direct Athenian-style democracy across Carthage',
          ],
          answerIndex: 0,
          rationale: 'Anchises concedes sculpture, oratory, and astronomy to others while defining Rome\'s calling as governing peoples, establishing peace, sparing the submissive («parcere subiectis»), and subduing the proud.',
        },
      },
      {
        heading: '6.4-6.5 Book 12 Final Duel, Augustan Ideology & Paired Essays',
        keyTerms: ['Turnus & Pallas\'s Baldric', 'Furiis accensus et ira', 'Optimistic vs. Pessimistic Readings', 'Homeric Intertextuality', 'Pliny–Vergil Dialogue'],
        content: 'The epic culminates in Book 12\'s decisive single combat between Aeneas and the Rutulian champion Turnus. Wounded and defeated, Turnus humbly yields, invoking Aeneas\'s love for father Anchises to beg mercy for his own aged father Daunus. Aeneas hesitates—on the brink of fulfilling Anchises\'s «parcere subiectis»—until his eyes catch the gleaming sword-belt (balteus) Turnus had stripped from Aeneas\'s slain young ward Pallas. «Furiis accensus et ira terribilis» ("inflamed by madness and terrible in wrath"), Aeneas plunges his sword into Turnus, ending the entire Aeneid abruptly with Turnus\'s indignant soul fleeing to the shadows. This haunting finale powers classic AP Latin debates between "Augustan/optimistic" readers (Aeneas fulfills pious vengeance owed to Pallas and Evander to secure peace) and "Harvard/pessimistic" readers (empire\'s founding act succumbs to the very furor it vowed to chain)—and pairs richly with Pliny\'s letters on clemency, leadership, and Roman duty.',
        examples: [
          'Echo of Book 1: the exact words «furiis accensus et ira» (12.946) recall Juno\'s wrath and chained Furor from Book 1, closing the epic on deliberate moral tension.',
          'Pietas vs. Pietas clash: mercy toward Turnus honors Anchises\'s «parcere subiectis», yet avenging Pallas honors Aeneas\'s sacred guest-bond (hospitium) with Evander.',
          'Pliny–Vergil paired synthesis: comparing Trajan\'s legal clemency toward repentant defendants (Ep. 10.97) with Aeneas\'s hesitation over suppliant Turnus (Aen. 12.938–952).',
        ],
        nonExamples: [
          'Claiming the Aeneid ends with a cheerful wedding banquet celebrating Lavinia and Aeneas.',
          'Ignoring the exact Latin words «furiis accensus et ira» when evaluating Aeneas\'s final strike.',
          'Treating Vergil as offering only a single simplistic propagandistic answer to the cost of empire.',
        ],
        misconception: 'Thinking the Aeneid ends happily with Rome\'s founding; Vergil deliberately cuts the poem off right at Turnus\'s death («vitaque cum gemitu fugit indignata sub umbras»), leaving readers to wrestle with the price of imperial victory.',
        dataRows: [
          ['Pallas\'s Baldric (12.942)', 'Triggers Aeneas\'s shift from clemency hesitation to furious vengeance', 'Forgetting why the sword-belt carries sacred emotional weight'],
          ['Furiis accensus et ira', 'Echoes Book 1 Furor, complicating triumphalist Augustan victory', 'Reading the finale as simple uncomplicated celebration'],
          ['Paired-Passage Bridge', 'Compare Vergilian pietas/clemency with Pliny\'s humanitas/law', 'Treating Pliny and Vergil as disconnected silos'],
        ],
        retrieval: [
          'Articulate BOTH the pro-pietas justification AND the moral critique of Aeneas\'s killing of Turnus in Book 12.',
          'Explain how Vergil\'s abrupt closing line shapes readers\' final impression of the cost of founding Rome.',
        ],
        transfer: 'On any AP Latin essay touching Book 12, cite BOTH Anchises\'s «parcere subiectis» (6.853) and «furiis accensus et ira» (12.946) to demonstrate deep cross-book mastery.',
        check: {
          prompt: 'In the closing lines of Aeneid Book 12, what sight halts Aeneas\'s hesitation to spare a kneeling Turnus and drives him to strike the fatal blow?',
          choices: [
            'The gleaming sword-belt stripped from slain young Pallas',
            'Juno descending onto the battlefield in her golden chariot',
            'Lavinia cheering loudly from the walls of King Latinus\'s city',
            'Anchises\'s ghost ordering Aeneas never to show mercy in Italy',
          ],
          answerIndex: 0,
          rationale: 'Seeing the «balteus» (baldric) of his slain young ally Pallas worn as a trophy by Turnus ignites Aeneas\'s grief and «ira», overriding his momentary impulse to spare Turnus.',
        },
      },
    ],
  },
];

function buildLatinDiagrams(chapters) {
  const diagramSpecs = [
    {
      unit: 1,
      title: 'Unit 1 Concept Flow: Decoding Latin Prose Left-to-Right',
      caption: 'Four-step grammatical workflow turning complex inflected Latin prose into accurate literal English.',
      altText: 'Four-node flow diagram: Inflectional Endings (Declensions/Conjugations) -> Participles & Indirect Statement -> Subjunctive Clause Diagnostic (ut/cum) -> Periodic Chunking.',
      nodes: [
        { id: 'n1', label: '1. Core Morphology', detail: 'Track 5 declensions, CNG agreement, future split, and deponents.' },
        { id: 'n2', label: '2. Verbal Phrases', detail: 'Parse ablative absolutes, gerundives, and Acc+Inf relative tense.' },
        { id: 'n3', label: '3. Subjunctive Markers', detail: 'Classify ut (purpose vs. result), cum, indirect questions, conditions.' },
        { id: 'n4', label: '4. Periodic Chunking', detail: 'Bracket nested clauses, connecting relatives, and postpositives.' },
      ],
    },
    {
      unit: 2,
      title: 'Unit 2 Concept Flow: Pliny\'s Epistolary World & Silver Latin Craft',
      caption: 'Social and stylistic map linking Pliny\'s curated persona, otium/negotium, household humanitas, and Silver Latin figures.',
      altText: 'Four-node flow diagram: Epistolary Self-Fashioning -> Otium & Amicitia -> Calpurnia & Household Humanitas -> Silver Latin Rhetoric & Literal Translation.',
      nodes: [
        { id: 'n1', label: '1. Epistolary Persona', detail: 'Curated one-theme Books 1-9 letters crafted for elite publication.' },
        { id: 'n2', label: '2. Otium & Amicitia', detail: 'Productive villa leisure paired with civic duty and patronage.' },
        { id: 'n3', label: '3. Domestic Ethics', detail: 'Calpurnia devotion, Stoic exempla, and paternalistic humanitas.' },
        { id: 'n4', label: '4. Silver Latin Style', detail: 'Antithesis, tricolon, asyndeton, sententiae, and exact grammar.' },
      ],
    },
    {
      unit: 3,
      title: 'Unit 3 Concept Flow: Vesuvius, Bithynia-Pontus & Imperial Administration',
      caption: 'Historical progression from Pliny\'s 79 CE Vesuvius eyewitness accounts to Trajan\'s Book 10 legal rescripts and paired essays.',
      altText: 'Four-node flow diagram: Vesuvius 6.16 (Pliny the Elder) -> Misenum 6.20 (Vergilian Pietas) -> Book 10 Bithynia & Trajan -> Historical & Paired Synthesis.',
      nodes: [
        { id: 'n1', label: '1. Vesuvius 6.16', detail: 'Umbrella-pine cloud, natural inquiry, and courageous fleet rescue.' },
        { id: 'n2', label: '2. Misenum 6.20', detail: 'Aeneid Book 2 allusion framing filial pietas amid ash and panic.' },
        { id: 'n3', label: '3. Book 10 & Trajan', detail: 'Provincial audits, collegia fears, and 10.96-97 legal restraint.' },
        { id: 'n4', label: '4. Paired Synthesis', detail: 'Compare imperial prose and epic using concise translated Latin.' },
      ],
    },
    {
      unit: 4,
      title: 'Unit 4 Concept Flow: Quantitative Hexameter Scansion & Poetic Craft',
      caption: 'Step-by-step scansion and stylistic toolkit unlocking dactylic hexameter, word-order patterns, and poetic morphology.',
      altText: 'Four-node flow diagram: Mark Elisions & Feet 5-6 -> Quantity by Nature & Position -> Hyperbaton/Chiasmus/Golden Line -> Poetic Shortcuts (-ere, Greek Acc).',
      nodes: [
        { id: 'n1', label: '1. Elision & Anchors', detail: 'Mark vowel/-m/h elisions, then lock Foot 6 (- x) and Foot 5 (- u u).' },
        { id: 'n2', label: '2. Quantity & Caesura', detail: 'Apply nature/position rules (x/z heavy, qu single) and meter tone.' },
        { id: 'n3', label: '3. Word Order & Figures', detail: 'Spot hyperbaton, ABBA chiasmus, ABAB synchesis, litotes, similes.' },
        { id: 'n4', label: '4. Poetic Morphology', detail: 'Decode -ere perfects, Greek accusatives, and understood esse.' },
      ],
    },
    {
      unit: 5,
      title: 'Unit 5 Concept Flow: Aeneid Books 1-2 — From Storm & Ruin to Pietas',
      caption: 'Narrative arc tracing Juno\'s ira, Neptune\'s calm, Dido\'s Carthage, Sinon\'s wooden-horse deception, and Aeneas leaving Troy.',
      altText: 'Four-node flow diagram: Proem & Juno\'s Ira -> Neptune Simile & Jupiter\'s Prophecy -> Carthage & Dido -> Wooden Horse, Sinon & Anchises Rescue.',
      nodes: [
        { id: 'n1', label: '1. Proem & Storm', detail: 'Arma virumque, Juno\'s ira, and Neptune\'s statesman simile.' },
        { id: 'n2', label: '2. Fate & Carthage', detail: 'Imperium sine fine, Dido as equal founder, Juno\'s temple murals.' },
        { id: 'n3', label: '3. Sinon & Laocoön', detail: 'Manipulative rhetoric plus twin serpents breaching Troy\'s walls.' },
        { id: 'n4', label: '4. Pietas Reborn', detail: 'Hector\'s warning, Anchises on shoulders, Ascanius, Creusa\'s shade.' },
      ],
    },
    {
      unit: 6,
      title: 'Unit 6 Concept Flow: Aeneid Books 4, 6 & 12 — Cost of Empire',
      caption: 'Thematic arc linking Dido\'s tragedy, Anchises\'s clemency mandate, Turnus\'s death, and Pliny–Vergil comparative essays.',
      altText: 'Four-node flow diagram: Book 4 Furor vs. Pietas -> Book 6 Katabasis & Parcere Subiectis -> Book 12 Baldric & Ira -> Augustan Ambiguity & Paired Essays.',
      nodes: [
        { id: 'n1', label: '1. Book 4 Tragedy', detail: 'Wounded deer, Fama, Mercury\'s rebuke, and Dido\'s Punic curse.' },
        { id: 'n2', label: '2. Book 6 Underworld', detail: 'Silent Dido, Parade of Heroes, «parcere subiectis», Ivory Gate.' },
        { id: 'n3', label: '3. Book 12 Climax', detail: 'Turnus suppliant, Pallas\'s baldric, «furiis accensus et ira».' },
        { id: 'n4', label: '4. Critical Synthesis', detail: 'Weigh Augustan duty vs. human cost across Vergil and Pliny.' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const spec of diagramSpecs) {
    const ch = chapters[spec.unit - 1];
    const u = LATIN_UNITS[spec.unit - 1];
    const diagramId = `ap-lat-diag-${String(spec.unit).padStart(2, '0')}`;
    const edges = [
      { from: 'n1', to: 'n2', label: 'builds into' },
      { from: 'n2', to: 'n3', label: 'shapes' },
      { from: 'n3', to: 'n4', label: 'culminates in' },
    ];
    diagrams.push({
      id: diagramId,
      domainId: u.id,
      chapterId: ch.id,
      title: spec.title,
      caption: spec.caption,
      altText: spec.altText,
      textSummary: `${spec.title}: ${spec.nodes.map((n) => `${n.label} (${n.detail})`).join(' -> ')}`,
      nodes: spec.nodes,
      edges,
      references: unitReferences(spec.unit),
    });
    diagramPlacements.push({
      id: `ap-lat-diag-place-${String(spec.unit).padStart(2, '0')}`,
      diagramId,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      placement: 'after-section-intro',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { LATIN_CHAPTER_SPECS, buildLatinDiagrams };

#!/usr/bin/env node
'use strict';

// Study layers for the AP French Language & Culture Native Learning Library (6 Units, 36 topics 1.1-6.6):
// 6 quickReference cards, 30 glossary terms, 6 misconceptionRemediationPlaybooks,
// 4 unscored AP French FRQ workshops (Email Reply, Argumentative Essay, Conversation, Cultural Comparison),
// 24 unique flashcards (all back >= 80c), 6 memoryAids, 24 topicDiagnosticRoutes,
// 10 studySessionPlans, 6 spacedReviewPlans, 6 unitReviewRoutes, 3 reviewLadders, 3 45-MCQ practiceForms.

const { FRENCH_UNITS, unitReferences } = require('./ap_french_language_blueprint.cjs');

function chId(unitNum) {
  return `ap-fr-ch-${String(unitNum).padStart(2, '0')}`;
}

function unitId(unitNum) {
  return FRENCH_UNITS[unitNum - 1].id;
}

function buildFrenchStudyLayers(chapters, items) {
  // 1. Quick Reference Cards (6 — 1 per unit)
  const quickReference = [
    {
      id: 'ap-fr-qr-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Unit 1 Quick Reference: Families, Register & Formal Email Formulas',
      formulas: [
        'Formal Greeting (Courriel): « Madame, Monsieur, » / « Chère Madame Martin, » (NEVER « Salut » in formal AP emails).',
        'Formal Closing: « Je vous prie d\'agréer, Madame, l\'expression de mes salutations distinguées. » or « Cordialement, ».',
        'Key Vocabulary: la famille recomposée (blended family), la famille monoparentale, le bénévolat (volunteering), l\'entraide (mutual aid).',
        'Register Rule: Match vouvoiement (vous) in professional/community emails and tutoiement (tu) ONLY in peer/friend dialogues.',
      ],
      decisionRules: [
        'Always verify who is writing to whom before choosing « vous » vs. « tu » and selecting greetings or closings.',
        'In interpretive passages on family policy, distinguish cultural PRACTICES (what people do) from PERSPECTIVES (underlying values).',
        'Watch false cognates (faux amis): « actuellement » = currently (NOT actually); « assister à » = attend (NOT assist).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-fr-qr-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Unit 2 Quick Reference: La Francophonie, Language Policy & Identity',
      formulas: [
        'Pluricentric Francophonie: France, Québec (Loi 101 / Charte de la langue française), Belgique (Wallonie), Suisse romande, Sénégal, Maroc, Tunisie, Haïti, Côte d\'Ivoire.',
        'Québécois vs. Hexagonal Pairs: un courriel (email), un stationnement (parking), la fin de semaine (weekend), magasiner (to shop).',
        'Identity Concepts: le plurilinguisme, l\'enracinement (rootedness), le déracinement, la laïcité (French civic secularism).',
        'Discourse Markers: « en revanche » (on the other hand), « néanmoins » (nevertheless), « quant à » (as for), « d\'ailleurs » (moreover).',
      ],
      decisionRules: [
        'Never treat France as the sole Francophone reference; compare Québec, Maghreb, West African, Caribbean, and European contexts.',
        'Track subtle shifts in tone via modal verbs (« sembler », « prétendre », conditional « serait » = alleged/unconfirmed claim).',
        'Distinguish « tandis que » (contrast/simultaneity) from « puisque » (known cause) when decoding authorial logic.',
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-fr-qr-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Unit 3 Quick Reference: Beauty, Arts, Patrimoine & Evaluative Tone',
      formulas: [
        'Heritage & Arts Vocabulary: le patrimoine (cultural heritage), la mise en valeur (enhancement), le mécénat (patronage), le savoir-faire (craftsmanship).',
        'Cultural Institutions: le ministère de la Culture, les Journées européennes du patrimoine, la bande dessinée (le neuvième art), le cinéma d\'auteur.',
        'Tone Adjectives: élogieux (praising), nuancé (balanced), sceptique (skeptical), nostalgique (nostalgic), ironique (ironic), engagé (socially committed).',
        'Subjunctive of Evaluation: « Il est essentiel que l\'art reste accessible » / « Bien que ce monument soit ancien... ».',
      ],
      decisionRules: [
        'Look beyond literal description to ask HOW an artwork, festival, or architectural project reflects community identity or public values.',
        'Notice ironic or critical markers (« soi-disant », quotation marks around « progrès », « prétendument ») in arts reviews.',
        'Remember « bien que » and « quoique » ALWAYS take the subjunctive and signal a concession before the author\'s main stance.',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-fr-qr-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Unit 4 Quick Reference: Science, Digital Life & Quantitative Graphs',
      formulas: [
        'Tech Vocabulary: la fracture numérique (digital divide), les données personnelles (personal data), la désinformation, l\'obsolescence programmée.',
        'Graph/Table Verbs: augmenter / grimper (rise), diminuer / chuter (drop), stagner (stay flat), dépasser (exceed), représenter un tiers (account for 1/3).',
        'Logical Connectors: « grâce à » (positive cause), « à cause de » (negative cause), « afin que + subj. » (purpose), « malgré » (despite + noun).',
        'Bioethics & Innovation: les enjeux éthiques (ethical stakes), le principe de précaution, la télémédecine, les énergies renouvelables.',
      ],
      decisionRules: [
        'Cross-check EVERY number in a described table against its exact unit (% vs. raw count, year range, age cohort) before choosing.',
        'Distinguish « malgré + noun » from « bien que + conjugated subjunctive clause » in formal essay writing.',
        'Watch « la plupart de » (most) vs. « un quart / la moitié / deux tiers » when reading French survey summaries.',
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-fr-qr-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Unit 5 Quick Reference: Quality of Life, Education & Gastronomy',
      formulas: [
        'Education & Work: le baccalauréat (le bac), la formation professionnelle, le télétravail (remote work), le pouvoir d\'achat (purchasing power).',
        'Gastronomy & Well-Being: le repas gastronomique des Français (UNESCO intangible heritage), les circuits courts (local farm-to-table), le bien-être.',
        'Urban Quality: les transports en commun, la mobilité douce (walking/cycling), le logement abordable, la mixité sociale.',
        'Essay Connectors: « d\'une part... d\'autre part... » (on one hand... on the other), « toutefois » (however), « en somme » (in short).',
      ],
      decisionRules: [
        'In AP Argumentative Essays, synthesize ALL THREE sources (Source 1 article, Source 2 table/graph, Source 3 audio) explicitly as « Selon la source 1... ».',
        'Avoid false cognates: « la formation » = training/education (NOT shape); « sensible » = sensitive (NOT sensible = raisonnable).',
        'Use conditional politeness (« Je souhaiterais », « Pourriez-vous ») in formal requests and emails.',
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-fr-qr-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Unit 6 Quick Reference: Global Challenges, Climate & Civic Debate',
      formulas: [
        'Environment: le réchauffement climatique, la transition écologique, l\'économie circulaire, le gaspillage alimentaire, la sécheresse.',
        'Society & Rights: les inégalités sociales, le commerce équitable (fair trade), la liberté de la presse, l\'accueil des migrants, la citoyenneté.',
        'Hypothesis & Policy (Si Clauses): Si + présent -> futur; Si + imparfait -> conditionnel présent; Si + plus-que-parfait -> conditionnel passé.',
        'Cultural Comparison Anchor: 2-minute spoken comparison contrasting ONE Francophone community with your own community with concrete examples.',
      ],
      decisionRules: [
        'In editorial texts on global challenges, distinguish what the author ADVOCATES from opposing viewpoints cited via « Certains estiment que... ».',
        'Verify conditional tense (« il faudrait », « les États devraient ») signaling policy recommendations rather than completed facts.',
        'In the Cultural Comparison FRQ, compare BOTH similarities AND differences with balanced time for each community.',
      ],
      references: unitReferences(6),
    },
  ];

  // 2. Glossary (30 terms — 5 per unit)
  const glossarySpecs = [
    [1, 'La famille recomposée', 'A blended family formed when one or both partners bring children from prior relationships into a new shared household.'],
    [1, 'Le bénévolat', 'Unpaid civic volunteering for associations, charities, or neighborhood mutual-aid initiatives across Francophone communities.'],
    [1, 'Le vouvoiement vs. le tutoiement', 'French pragmatic distinction between formal/respectful address (vous) with strangers or elders and informal address (tu) with peers and close family.'],
    [1, 'Faux amis (False Cognates)', 'French-English lookalikes with divergent meanings, such as « actuellement » (currently), « assister à » (to attend), and « prévenir » (to warn/notify).'],
    [1, 'L\'entraide intergénérationnelle', 'Mutual solidarity between age cohorts — for example, cohabitation schemes pairing university students with older residents in France and Québec.'],
    [2, 'La Francophonie', 'The global community of French-speaking nations, regions, and peoples spanning Europe, North America, Africa, the Caribbean, and the Pacific.'],
    [2, 'La Charte de la langue française (Loi 101)', 'Québec\'s landmark 1977 language statute affirming French as the common public language of workplaces, commerce, and education in Québec.'],
    [2, 'La laïcité', 'The French constitutional principle of state secularism (1905 law) guaranteeing freedom of conscience while maintaining public institutional neutrality.'],
    [2, 'Le registre soutenu / courant / familier', 'The three stylistic levels of French — formal/literary (soutenu), standard everyday (courant), and colloquial/slang (familier) — matched to social context.'],
    [2, 'Le verlan', 'A widespread French youth-slang wordplay inverting syllables (e.g., « métro » -> « tromé », « fou » -> « ouf ») signaling informal peer identity.'],
    [3, 'Le patrimoine', 'Tangible monuments, artworks, archives, and intangible cultural practices preserved collectively as shared historical heritage.'],
    [3, 'La bande dessinée (BD)', 'Celebrated across France and Belgium as « le neuvième art » (the ninth art), combining visual craft and literary storytelling for all ages.'],
    [3, 'Le mécénat culturel', 'Financial or in-kind patronage by public funds, foundations, or private firms supporting museums, restorations, festivals, and artists.'],
    [3, 'Le griot', 'A West African oral historian, poet, and musician (prominent in Sénégal and Mali) who preserves genealogy, proverbs, and social memory through song.'],
    [3, 'Le savoir-faire', 'Specialized artisanal mastery passed across generations — from haute couture and luthiery to regional ceramics and gastronomy.'],
    [4, 'La fracture numérique', 'The socioeconomic and geographic divide separating households with reliable digital access and literacy from those excluded from online services.'],
    [4, 'L\'obsolescence programmée', 'Designing electronics or appliances with artificially shortened lifespans — targeted in France by mandatory repairability indices (indice de réparabilité).'],
    [4, 'La désinformation', 'Deliberately fabricated or manipulated information spread online to mislead readers, countered by media-literacy education (éducation aux médias).'],
    [4, 'Le principe de précaution', 'An ethical and legal policy principle requiring proactive safeguards when emerging technologies or scientific activities pose plausible serious risks.'],
    [4, 'Le conditionnel journalistique', 'Use of the conditional tense in French reporting (e.g., « Le projet coûterait deux milliards ») to signal an unverified or alleged claim.'],
    [5, 'Le repas gastronomique des Français', 'Recognized by UNESCO as intangible cultural heritage, emphasizing convivial multi-course dining, seasonal ingredients, and unhurried conversation.'],
    [5, 'Les circuits courts', 'Short agricultural supply chains connecting local farmers directly with consumers, markets, and school cafeterias with at most one intermediary.'],
    [5, 'La mobilité douce', 'Low-carbon active urban transport — walking, cycling, and shared micro-mobility — integrated with public trams and commuter rail.'],
    [5, 'Le pouvoir d\'achat', 'Household purchasing power — how much goods, housing, and services a family\'s disposable income can actually buy amid inflation.'],
    [5, 'La formation professionnelle', 'Vocational, apprenticeship, and lifelong continuing-education tracks preparing students and workers for skilled trades and career transitions.'],
    [6, 'La transition écologique', 'Structural economic and social transformation shifting energy, transport, agriculture, and industry toward carbon neutrality and biodiversity protection.'],
    [6, 'L\'économie circulaire', 'Production and consumption model prioritizing repair, reuse, sharing, and recycling to minimize raw-material extraction and landfill waste.'],
    [6, 'Le commerce équitable', 'Fair-trade partnerships guaranteeing transparent minimum prices, safe working conditions, and environmental stewardship for producers in the Global South.'],
    [6, 'Le gaspillage alimentaire', 'Avoidable food waste across farms, supermarkets, and kitchens — addressed in France by laws requiring large grocers to donate unsold edible food.'],
    [6, 'La nuance concessive (Bien que / Quoique)', 'Subjunctive concessive clauses acknowledging a counter-argument fairly before advancing a stronger overarching claim in formal French essays.'],
  ];

  const glossary = glossarySpecs.map(([unit, term, definition], idx) => ({
    id: `ap-fr-gloss-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    term,
    definition,
    references: unitReferences(unit),
  }));

  // 3. Misconception Remediation Playbooks (6)
  const misconceptionRemediationPlaybooks = [
    {
      id: 'ap-fr-pb-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Preventing Register Mismatches (Vous vs. Tu) & False Cognate Traps',
      targetMisconception: 'Using casual « Salut » or « tu » in a formal AP Email Reply, or misreading false cognates like « actuellement », « assister à », and « sensible ».',
      stages: [
        { stage: 1, title: 'Audit Relationship & Register First', instruction: 'Identify the sender\'s title (Directrice, Organisateur, Mairie) — if formal, lock in « vous », « Madame/Monsieur », and « Cordialement / salutations distinguées ».' },
        { stage: 2, title: 'Check High-Frequency Faux Amis', instruction: 'Verify context whenever seeing lookalikes: actuellement (currently), assister à (attend), prévenir (warn), réussir (succeed), sensible (sensitive).' },
        { stage: 3, title: 'Answer Every Sub-Question + Ask Relevant Follow-Up', instruction: 'Check off ALL prompt questions plus one culturally natural follow-up question in the AP Email Reply.' },
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-fr-pb-02',
      domainId: unitId(2),
      chapterId: chId(2),
      title: 'Avoiding France-Only Narrow Focus in Francophone Cultural Analysis',
      targetMisconception: 'Treating Paris/metropolitan France as synonymous with all of La Francophonie and ignoring Québec, West Africa, the Maghreb, Belgium, Switzerland, and Haiti.',
      stages: [
        { stage: 1, title: 'Identify Geographic & Lexical Cues', instruction: 'Scan dates, currencies (euro, dollar canadien, franc CFA, dirham), and regional terms (« courriel », « septante », « fin de semaine ») immediately.' },
        { stage: 2, title: 'Connect Practice to Underlying Perspective', instruction: 'Ask WHY a community values a practice (e.g., Loi 101 protecting linguistic survival in North America; teranga hospitality in Sénégal).' },
        { stage: 3, title: 'Prepare Multi-Region Comparison Anchors', instruction: 'Keep 2-3 specific non-Parisian Francophone cultural examples ready for the 2-minute Cultural Comparison FRQ.' },
      ],
      references: unitReferences(2),
    },
    {
      id: 'ap-fr-pb-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Decoding Tone, Irony & Journalistic Conditional in Authentic French Texts',
      targetMisconception: 'Reading every French opinion column literally and missing subtle skepticism signaled by conditional mood (« serait »), quotation marks, or « prétendre ».',
      stages: [
        { stage: 1, title: 'Spot Modal & Conditional Hedges', instruction: 'Recognize that « selon certains », « prétendument », and conditional « améliorerait » distance the author from an unverified claim.' },
        { stage: 2, title: 'Track Concessive Pivots', instruction: 'Look right AFTER « Certes... mais... » or « Bien que... » — the author\'s true stance always sits in the main clause AFTER the pivot.' },
        { stage: 3, title: 'Distinguish Author Voice from Quoted Opponents', instruction: 'Label who holds each claim in the margin so you never attribute a criticized view to the author.' },
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-fr-pb-04',
      domainId: unitId(4),
      chapterId: chId(4),
      title: 'Reading French Quantitative Tables & Synthesizing All 3 Sources in the Essay',
      targetMisconception: 'Misreading French decimal commas (14,5 %) or summarizing only 1-2 sources instead of integrating all 3 sources in the Argumentative Essay.',
      stages: [
        { stage: 1, title: 'Verify Units, Decimals & Denominators', instruction: 'Read French comma decimals (32,4 % = 32.4%), spaces in thousands (12 500), and exact survey base (« parmi les 18-24 ans »).' },
        { stage: 2, title: 'Plan 3-Source Integration Before Writing', instruction: 'Map every body paragraph to at least TWO sources (« Selon la source 1..., ce que confirment les données de la source 2... »).' },
        { stage: 3, title: 'Address Counter-Evidence Explicitly', instruction: 'Include one nuanced concession (« Bien que la source 3 souligne... ») before reinforcing your thesis.' },
      ],
      references: unitReferences(4),
    },
    {
      id: 'ap-fr-pb-05',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Sustaining Natural Flow in the 5-Turn AP French Simulated Conversation',
      targetMisconception: 'Giving 3-second yes/no answers or freezing when an unfamiliar word appears during the 20-second response windows.',
      stages: [
        { stage: 1, title: 'Map All 5 Turns on the Outline First', instruction: 'Use the 1-minute preview to jot register (tu/vous) and quick verb cues for each required turn (accept, decline, suggest, react).' },
        { stage: 2, title: 'Use the React-Answer-Elaborate Formula', instruction: 'Fill 15-18 seconds cleanly: natural reaction (« Quelle excellente idée ! ») + direct response + brief reason or follow-up question.' },
        { stage: 3, title: 'Recover Smoothly via Circumlocution', instruction: 'Never switch to English; paraphrase around any missing noun (« l\'endroit où l\'on emprunte des livres ») and keep talking.' },
      ],
      references: unitReferences(5),
    },
    {
      id: 'ap-fr-pb-06',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Structuring Balanced 2-Minute Cultural Comparisons with Concrete Examples',
      targetMisconception: 'Talking for 1:45 about one\'s own community and leaving only 15 seconds for a vague stereotype about France.',
      stages: [
        { stage: 1, title: 'Use the 4-Minute Prep for a Two-Column T-Chart', instruction: 'List 2 concrete practices/products for ONE named Francophone community on the left and 2 for your own community on the right.' },
        { stage: 2, title: 'Allocate Equal Time (~50s / ~50s + ~20s Synthesis)', instruction: 'Explicitly weave comparison connectors (« Tout comme... », « En revanche... », « Tandis que... ») throughout rather than splitting two unrelated monologues.' },
        { stage: 3, title: 'Explain Cultural Perspectives (the WHY)', instruction: 'Close by linking each concrete example to deeper community values (solidarity, heritage preservation, civic balance).' },
      ],
      references: unitReferences(6),
    },
  ];

  // 4. Four Unscored Official-Format AP French FRQ Workshops (Email Reply, Argumentative Essay, Conversation, Cultural Comparison)
  const constructedResponseWorkshops = [
    {
      id: 'ap-fr-ws-01',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'FRQ Workshop 1 (Interpersonal Writing — Courriel): Formal Email Reply to a Francophone Community Organizer',
      frqType: 'Email Reply / Courriel (15 Minutes — Unscored AP French FRQ 1 Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Contexte (original) : Vous avez reçu un courriel formel de Madame Claire Lefèvre, coordonnatrice d\'un programme de bénévolat intergénérationnel à Lyon (« Liens de Quartier »), qui associe des lycéens à des personnes âgées pour des ateliers numériques et culinaires. Dans son message, elle vous demande : (1) quelles compétences numériques ou culinaires vous aimeriez partager avec les aînés, et (2) quels créneaux horaires (mercredi après-midi ou samedi matin) conviendraient le mieux à votre emploi du temps, puis elle vous invite à poser des questions sur le déroulement du programme. Rédigez une réponse formelle complète en français (15 minutes conseillées) comprenant une formule d\'appel appropriée, des réponses précises aux deux questions, une demande de précisions pertinente et une formule de politesse adaptée.',
      taskParts: [
        'Use formal register (vouvoiement) with appropriate opening greeting and closing formula',
        'Answer BOTH prompt questions thoroughly with concrete details (skills to share + preferred schedule)',
        'Pose at least one culturally appropriate, relevant follow-up request for details about the program',
      ],
      planningFrame: [
        'Opening & Gratitude: « Madame Lefèvre, Je vous remercie vivement de votre courriel concernant le programme "Liens de Quartier". C\'est avec un grand enthousiasme que je souhaite m\'engager dans cette initiative intergénérationnelle. »',
        'Answer Q1 (Skills) + Q2 (Schedule): Detail helping elders navigate online medical appointments/video calls AND learning traditional Lyonnaise recipes; specify availability on Saturday mornings with clear reason (school commitments on Wednesday).',
        'Follow-Up Question & Formal Closing: Ask whether volunteers receive a brief orientation session or need to bring their own tablets (« Pourriez-vous me préciser si une séance de formation initiale est prévue... ? »); close with « Je vous prie d\'agréer, Madame, l\'expression de mes salutations distinguées. ».',
      ],
      successCriteria: [
        'Maintains strict formal register (« vous ») consistently from greeting through sign-off with zero accidental switches to « tu ».',
        'Addresses both required prompt tasks with idiomatic French vocabulary and varied grammatical structures (conditional politeness, connectors).',
        'Includes a clear, logically connected request for additional information not already answered in the prompt.',
      ],
      sampleOutline: [
        'Salutation : « Madame Lefèvre, » + polite acknowledgment of her invitation.',
        'Paragraphe 1 (Compétences) : Explain offering patient workshops on tablet video calls and cybersecurity while eagerly learning regional family recipes from seniors.',
        'Paragraphe 2 (Disponibilités & Question) : Confirm Saturday mornings fit best alongside academic coursework; politely ask whether a brief orientation meeting precedes the first workshop.',
        'Formule finale : « Dans l\'attente de votre réponse, je vous prie d\'agréer, Madame, l\'expression de mes salutations distinguées. » + signature.',
      ],
      commonPitfalls: [
        'Switching accidentally between « vous » and « tu » mid-email or opening with casual « Bonjour Claire ! ».',
        'Answering only one of the two questions or forgetting to ask a relevant follow-up question.',
        'Translating English idioms literally (e.g., writing « J\'attends en avant » instead of « J\'ai hâte de » or « Dans l\'attente de »).',
      ],
      references: unitReferences(1),
    },
    {
      id: 'ap-fr-ws-02',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'FRQ Workshop 2 (Presentational Writing — Essai argumentatif): 3-Source Synthesis Essay on Urban Mobility',
      frqType: 'Argumentative Essay / Essai argumentatif (55 Minutes — Unscored AP French FRQ 2 Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Question d\'essai (originale) : « Les grandes villes francophones devraient-elles rendre leurs centres historiques entièrement piétons afin d\'améliorer la qualité de vie ? » Synthétisez trois sources originales dans un essai argumentatif structuré en français : [Source 1 — Article d\'urbanisme] À Bordeaux et à Strasbourg, la piétonnisation du centre-ville a fait baisser la pollution aux particules fines de 27 % tout en augmentant la fréquentation des librairies et cafés locaux. [Source 2 — Tableau statistique] Enquête municipale (n = 2 400) : 71 % des habitants du centre soutiennent la piétonnisation, mais 54 % des banlieusards et 62 % des artisans-livreurs signalent des difficultés d\'accès sans parkings-relais ni navettes électriques. [Source 3 — Entretien audio résumé] Une gérante de pharmacie et un représentant des personnes à mobilité réduite soulignent que la piétonnisation réussit uniquement si des créneaux de livraison matinaux et des minibus accessibles gratuits sont garantis. Rédigez un plan et un essai nuancé intégrant explicitement les trois sources.',
      taskParts: [
        'State a clear, nuanced French thesis in the introduction taking a defensible stance',
        'Integrate ALL THREE sources explicitly (Source 1, Source 2, Source 3) in idea-driven paragraphs — never summarizing sequentially',
        'Acknowledge opposing stakeholder constraints (commuters, deliveries, accessibility) using concessive structures (Bien que + subj.)',
      ],
      planningFrame: [
        'Introduction & Thèse : Contextualize urban ecological transition; argue that pedestrianizing historic centers improves quality of life ONLY when paired with park-and-ride transit, morning delivery windows, and accessible electric shuttles.',
        'Développement 1 (Qualité de vie & Commerce) : Synthesize Source 1 (27% fine-particle reduction + higher local bookshop/café foot traffic) with Source 2 (71% downtown resident approval).',
        'Développement 2 (Défis & Conditions d\'inclusion) : Put Source 2 (54% suburban commuters & 62% delivery artisans facing access hurdles) in dialogue with Source 3 (morning delivery windows + free accessible minibuses for reduced-mobility residents).',
        'Conclusion : Reaffirm qualified thesis using formal connectors (« En somme », « Il est donc indispensable que les municipalités prévoient... »).',
      ],
      successCriteria: [
        'Cites Sources 1, 2, and 3 explicitly and accurately without misquoting statistics or copying whole sentences verbatim.',
        'Maintains formal essay register with varied syntax (subjunctive after « bien que / il faut que », si-clauses, discourse connectors « en revanche », « toutefois »).',
        'Advances a cohesive argument balancing ecological gains against realistic mobility and equity safeguards.',
      ],
      sampleOutline: [
        'Introduction : Accroche sur les enjeux climatiques urbains -> problématique -> thèse nuancée.',
        'Paragraphe 1 (Bénéfices sanitaires et économiques) : Selon la source 1, Bordeaux et Strasbourg ont réduit les particules fines de 27 %, ce qui explique l\'adhésion de 71 % des résidents du centre (source 2).',
        'Paragraphe 2 (Concession et aménagement inclusif) : Bien que la source 2 révèle les obstacles rencontrés par 54 % des banlieusards et 62 % des livreurs, la source 3 démontre que des parkings-relais, des créneaux matinaux et des navettes accessibles résolvent ces limites.',
        'Conclusion : Synthèse et ouverture sur une transition écologique équitable.',
      ],
      commonPitfalls: [
        'Omitting one of the three sources (especially forgetting to cite the statistical table or audio summary).',
        'Writing three disconnected summary paragraphs (« La source 1 parle de... La source 2 parle de... ») without a thesis.',
        'Copying long verbatim strings from Source 1 instead of paraphrasing in your own French syntax.',
      ],
      references: unitReferences(6),
    },
    {
      id: 'ap-fr-ws-03',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'FRQ Workshop 3 (Interpersonal Speaking — Conversation dirigée): 5-Turn Simulated Conversation on a Cultural Festival',
      frqType: 'Simulated Conversation / Conversation dirigée (5 x 20s Turns — Unscored AP French FRQ 3 Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Contexte (original) : Vous participez à une conversation téléphonique informelle (tutoiement) avec votre ami québécois, Olivier, qui organise un festival étudiant de cinéma et de musique francophones à Montréal. Planifiez vos 5 répliques de 20 secondes selon le schéma suivant : Tour 1 — Saluez Olivier avec enthousiasme et réagissez à son invitation ; Tour 2 — Proposez un thème culturel ou un genre artistique francophone précis et justifiez votre choix ; Tour 3 — Réagissez à son inquiétude concernant le budget limité et suggérez une solution pratique ; Tour 4 — Répondez à sa question sur le rôle que vous souhaitez assumer le jour du festival ; Tour 5 — Remerciez Olivier, confirmez la prochaine réunion et prenez congé naturellement.',
      taskParts: [
        'Maintain natural informal peer register (tutoiement: « tu », « Salut Olivier ! ») across all 5 turns',
        'Fulfill every communicative cue in the outline completely within each 20-second speaking window',
        'Use conversational fillers, idiomatic reactions, and smooth elaboration rather than terse one-sentence replies',
      ],
      planningFrame: [
        'Tour 1 (Greeting & Enthusiasm): « Salut Olivier ! Ça fait super plaisir de t\'entendre ! Ton festival de cinéma et de musique francophones a l\'air génial, et je serais ravi(e) d\'y participer ! »',
        'Tour 2 (Propose Theme): Suggest celebrating Francophone diversity — pairing Québécois indie short films with Senegalese and Belgian musicians to highlight shared language across continents.',
        'Tour 3 (Budget Problem-Solving): Reassure him calmly (« Ne t\'en fais pas, on va trouver une solution ! ») and suggest partnering with local cafés, university cultural grants, or student volunteers.',
        'Tour 4 (Role) & Tour 5 (Closing): Volunteer to manage social-media promotion and bilingual welcoming; confirm next Tuesday\'s video call and close warmly (« À mardi prochain, bonne fin de semaine ! »).',
      ],
      successCriteria: [
        'Consistent informal peer register (« tu ») with authentic Québécois-friendly expressions (« la fin de semaine », « génial »).',
        'Every 20-second turn follows React -> Direct Answer -> Concrete Elaboration without long silent pauses.',
        'Maintains fluid pronunciation, verb-tense accuracy (futur proche, conditionnel), and clear communicative intent.',
      ],
      sampleOutline: [
        'Tour 1 : Warm greeting + clear enthusiasm for the Montreal festival.',
        'Tour 2 : Concrete artistic proposal (Francophone cinema + music showcase) + clear reason why students will love it.',
        'Tour 3 : Empathetic reaction to budget worry + two realistic low-cost fundraising or partnership ideas.',
        'Tour 4 : Specific volunteer role (communications/stage welcome) + relevant past experience.',
        'Tour 5 : Express thanks, confirm next meeting day/time, warm natural farewell.',
      ],
      commonPitfalls: [
        'Switching accidentally to formal « vous » with a peer friend.',
        'Stopping after 4 seconds (« Oui, j\'aime la musique. ») instead of elaborating naturally for 15-18 seconds.',
        'Ignoring the specific prompt task (e.g., forgetting to suggest a budget solution in Tour 3).',
      ],
      references: unitReferences(3),
    },
    {
      id: 'ap-fr-ws-04',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'FRQ Workshop 4 (Presentational Speaking — Comparaison culturelle): 2-Minute Spoken Cultural Comparison on Food & Community',
      frqType: 'Cultural Comparison / Comparaison culturelle (4m Prep + 2m Speaking — Unscored AP French FRQ 4 Practice)',
      scored: false,
      automatedGrading: false,
      officialPrompt: false,
      prompt: 'Sujet (original) : « Quel rôle les marchés alimentaires locaux et les repas partagés jouent-ils dans la vie sociale d\'une communauté francophone que vous connaissez ? Comparez vos observations sur cette communauté francophone avec celles de votre propre communauté. » Préparez un exposé oral structuré de 2 minutes (après 4 minutes de préparation) présentant une thèse comparative claire, des exemples précis des deux communautés (produits et pratiques), les valeurs culturelles sous-jacentes (perspectives) et des connecteurs de comparaison variés.',
      taskParts: [
        'Open clearly naming ONE specific Francophone community (e.g., Provence/France, Montréal/Québec, or Dakar/Sénégal) and your own community',
        'Balance speaking time evenly (~50s each + synthesis) comparing BOTH similarities AND differences with concrete cultural products/practices',
        'Explain underlying cultural perspectives (conviviality, seasonality, solidarity) using varied comparative connectors',
      ],
      planningFrame: [
        'Introduction (15s) : Frame the question and announce comparing Dakar (Sénégal) — specifically the shared « thiéboudienne » platter and bustling neighborhood markets — or Lyon\'s weekly « marchés de plein air » with your own community\'s farmers\' markets and busy weeknight dining.',
        'Similarities & Francophone Focus (50s) : Highlight unhurried multi-course conviviality (« le repas gastronomique », UNESCO heritage) or Senegalese « teranga » (hospitality around one shared dish) and direct chats with local vendors (« les circuits courts »).',
        'Contrasts & Own Community (40s) : Contrast faster weekday supermarket convenience and grab-and-go dining in your own community while noting growing weekend farmers\' markets and holiday potlucks.',
        'Conclusion / Perspective Synthesis (15s) : Conclude that despite differing daily rhythms, shared meals in both communities strengthen intergenerational bonds and local identity.',
      ],
      successCriteria: [
        'Avoids vague stereotypes (« tous les Français mangent des baguettes ») by citing specific cultural practices, products, and regional context.',
        'Uses explicit comparative connectors (« Tout comme... », « En revanche... », « Tandis que... », « Par contre... ») cleanly.',
        'Completes the comparison smoothly within the 2-minute window with a clear concluding synthesis.',
      ],
      sampleOutline: [
        'Accroche (0:00-0:15) : « Aujourd\'hui, je vais comparer le rôle des marchés et des repas partagés en France, notamment à Lyon, avec ma propre communauté aux États-Unis. »',
        'Communauté francophone (0:15-1:00) : Describe open-air produce markets, seasonal circuits courts, and the unhurried conviviality of the French shared meal as a moment of social cohesion.',
        'Comparaison avec ma communauté (1:00-1:45) : Contrast faster weekday schedules and big-box grocery shopping with reviving Saturday farmers\' markets and family holiday feasts.',
        'Conclusion (1:45-2:00) : Synthesize shared human value of food as hospitality and cultural transmission.',
      ],
      commonPitfalls: [
        'Spending 90 seconds on one\'s own community and rushing through a superficial 20-second remark on the Francophone world.',
        'Describing each community in two disconnected halves without ever stating explicit similarities and differences.',
        'Forgetting to link observable food practices to underlying cultural perspectives (why the community values them).',
      ],
      references: unitReferences(5),
    },
  ];

  // 5. Flashcards (24 — 4 per unit, all unique fronts/backs, every back >= 80 chars)
  const flashcardSpecs = [
    [1, 'What formal salutation and closing formula are standard in an AP French formal Email Reply (Courriel)?', 'Open with « Madame, Monsieur, » or « Madame [Nom], » using vouvoiement (vous) throughout, and close with « Cordialement, » or « Je vous prie d\'agréer, Madame, l\'expression de mes salutations distinguées. »'],
    [1, 'What do the four high-frequency French faux amis « actuellement », « assister à », « prévenir », and « sensible » actually mean?', '« Actuellement » means currently (not actually), « assister à » means to attend (not assist), « prévenir » means to warn or notify (not prevent), and « sensible » means sensitive (not sensible).'],
    [1, 'How do cultural PRACTICES, PRODUCTS, and PERSPECTIVES differ in AP French cultural analysis?', 'Products are tangible or intangible creations (laws, cuisine, songs), practices are social behaviors (shared Sunday meals, volunteering), and perspectives are the underlying values and beliefs driving them.'],
    [1, 'What is « la cohabitation intergénérationnelle » in contemporary France and Québec?', 'A community-solidarity housing arrangement pairing university students with older residents who offer affordable rooms in exchange for friendly daily presence and mutual assistance.'],
    [2, 'What is the purpose of Québec\'s « Charte de la langue française » (Loi 101)?', 'Enacted in 1977, Loi 101 affirms French as Québec\'s official public language in workplaces, commercial signage, public services, and schooling to preserve Francophone vitality in North America.'],
    [2, 'Give four authentic Québécois vocabulary equivalents for metropolitan French « e-mail », « parking », « weekend », and « shopping ».', 'In Québec French, standard everyday equivalents are « un courriel » (email), « un stationnement » (parking), « la fin de semaine » (weekend), and « magasiner » (to go shopping).'],
    [2, 'What does « la laïcité » mean in French civic and constitutional culture?', 'Rooted in the 1905 law separating church and state, laïcité guarantees individual freedom of conscience while keeping public schools and state institutions strictly neutral regarding religion.'],
    [2, 'How do the French discourse connectors « en revanche », « néanmoins », and « d\'ailleurs » guide reading comprehension?', '« En revanche » introduces a contrasting counterbalance (on the other hand), « néanmoins » signals a concession/exception (nevertheless), and « d\'ailleurs » adds a reinforcing point (moreover/besides).'],
    [3, 'Why is Belgian and French « bande dessinée » (BD) referred to as « le neuvième art »?', 'Across France and Belgium, graphic novels and comic albums enjoy major literary prestige, national festivals (Angoulême), and museum exhibitions as an independent visual-narrative art form for all ages.'],
    [3, 'What role does the West African « griot » play in Francophone societies such as Sénégal and Mali?', 'A griot is a revered oral historian, genealogist, poet, and musician who preserves collective history, royal lineages, proverbs, and social commentary through live vocal and kora performance.'],
    [3, 'How does « bien que + subjonctif » signal an author\'s argumentative structure in an arts review?', '« Bien que » introduces a conceded opposing point in the subordinate clause so the reader knows the author\'s true overarching judgment follows directly in the main clause.'],
    [3, 'What is the difference between « le patrimoine matériel » and « le patrimoine immatériel »?', 'Tangible heritage (matériel) includes monuments, cathedrals, and paintings, whereas intangible heritage (immatériel) encompasses living practices such as oral storytelling, music, craftsmanship, and gastronomy.'],
    [4, 'What does the French « conditionnel journalistique » (e.g., « cette mesure réduirait les coûts ») signal in news texts?', 'Using the conditional mood in French journalism flags an unconfirmed, projected, or reported claim attributed to an external source rather than a verified fact endorsed by the journalist.'],
    [4, 'How do « grâce à » and « à cause de » differ in expressing cause in French?', 'Both introduce noun phrases of cause, but « grâce à » expresses a positive or beneficial cause (thanks to), whereas « à cause de » expresses a negative or undesirable cause (because of).'],
    [4, 'What is France\'s « indice de réparabilité » designed to combat?', 'Introduced under France\'s anti-waste circular-economy law, the mandatory 10-point repairability score on electronics combats planned obsolescence (« l\'obsolescence programmée ») by guiding consumers toward durable devices.'],
    [4, 'How are decimals and large numbers formatted in French quantitative tables compared with English?', 'French uses a comma as the decimal separator (e.g., « 24,5 % » means 24.5%) and a space rather than a comma to separate thousands (e.g., « 15 000 habitants » means 15,000 residents).'],
    [5, 'Why did UNESCO inscribe « le repas gastronomique des Français » on its Intangible Cultural Heritage list?', 'UNESCO recognized not specific luxury dishes, but the social ritual of gathering around seasonal multi-course meals emphasizing conviviality, unhurried conversation, and intergenerational transmission.'],
    [5, 'What are « les circuits courts » in Francophone food and rural-economy discussions?', 'Short agricultural supply chains linking local farmers directly to consumers, open-air markets, or school cafeterias with at most one intermediary, boosting farm income and cutting transport emissions.'],
    [5, 'What is the « baccalauréat » (le bac) in the French education system?', 'The national end-of-lycée diploma combining continuous coursework, philosophy and French exams, specialty subjects, and the « Grand Oral » that grants direct eligibility for French public universities.'],
    [5, 'How do you structure an AP French Argumentative Essay so all three sources work in dialogue?', 'Present a nuanced French thesis upfront, organize body paragraphs by ideas rather than individual sources, cite Sources 1, 2, and 3 explicitly, and include a clear subjunctive concession before concluding.'],
    [6, 'What is the exact tense sequence for all three French « si » hypothesis clauses used in policy essays?', 'Real present/future: Si + présent -> futur; hypothetical present: Si + imparfait -> conditionnel présent; unrealized past: Si + plus-que-parfait -> conditionnel passé (never put future/conditional directly after « si »).'],
    [6, 'What does « l\'économie circulaire » aim to replace in environmental policy debates?', 'It replaces the linear extract-use-discard economy with systematic eco-design, repair, sharing, reuse, and recycling to lower resource depletion and municipal waste across Francophone regions.'],
    [6, 'How does France\'s 2016 Garot Law address « le gaspillage alimentaire »?', 'It prohibits large supermarkets from destroying or bleaching unsold edible food, requiring formal donation partnerships with food charities and composting or animal-feed recovery for remaining surplus.'],
    [6, 'What distinguishes a top-band 2-minute AP French Cultural Comparison from a mid-band presentation?', 'A top-band comparison devotes balanced time to ONE concrete Francophone community and one\'s own community, weaves explicit similarities and differences throughout, and explains underlying cultural perspectives.'],
  ];

  const flashcards = flashcardSpecs.map(([unit, front, back], idx) => ({
    id: `ap-fr-fc-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    front,
    back,
    references: unitReferences(unit),
  }));

  // 6. Memory Aids (6 — 1 per unit)
  const memoryAidSpecs = [
    [1, 'VOUS FOR FORMAL / TU FOR PEERS + 3 Ps (PRODUCTS-PRACTICES-PERSPECTIVES)', 'Lock register from the sender\'s title first; link every observable family product or practice back to its underlying cultural perspective.'],
    [2, 'PLURICENTRIC FRANCOPHONIE: HEXAGONE + QUÉBEC + AFRIQUE + MAGHREB + CARAÏBES', 'Look beyond Paris: check regional vocabulary, currencies, and language-protection policies like Québec\'s Loi 101 across the global Francophone world.'],
    [3, 'BIEN QUE + SUBJONCTIF = CONCESSION BEFORE TRUE STANCE', 'Spot evaluative tone after concessive pivots (« certes... mais... », « bien que... ») and watch ironic quotation marks in arts reviews.'],
    [4, 'VIRGULE = DECIMAL (14,5 %) + GRÂCE À (+) / À CAUSE DE (-)', 'Read French comma decimals and thousand spaces accurately in tables; separate journalistic conditional (« serait ») from verified facts.'],
    [5, '3 SOURCES IN DIALOGUE + REACT-ANSWER-ELABORATE (CONVERSATION)', 'Weave Sources 1, 2, and 3 into idea-driven essay paragraphs; fill every 20-second conversation turn naturally with reaction, answer, and reason.'],
    [6, 'SI + IMPARFAIT -> CONDITIONNEL + BALANCED 50/50 CULTURAL COMPARISON', 'Never place futur or conditionnel right after « si »; balance both communities equally in the 2-minute Cultural Comparison with concrete examples.'],
  ];

  const memoryAids = memoryAidSpecs.map(([unit, title, mnemonic], idx) => ({
    id: `ap-fr-aid-${String(idx + 1).padStart(2, '0')}`,
    domainId: unitId(unit),
    chapterId: chId(unit),
    title,
    mnemonic,
    applicationTip: `Apply this Francophone anchor during ${FRENCH_UNITS[unit - 1].shortLabel} reading, writing, and speaking tasks.`,
    references: unitReferences(unit),
  }));

  // 7. Topic Diagnostic Routes (24 — 1 per section across all 6 chapters)
  const topicDiagnosticRoutes = [];
  let routeIdx = 0;
  for (const ch of chapters) {
    for (const sec of ch.sections) {
      routeIdx += 1;
      const matchingItems = items.filter((it) => it.learningSectionId === sec.id);
      topicDiagnosticRoutes.push({
        id: `ap-fr-route-${String(routeIdx).padStart(2, '0')}`,
        domainId: ch.domainId,
        chapterId: ch.id,
        sectionId: sec.id,
        title: sec.heading,
        targetItemIds: matchingItems.map((it) => it.id),
        recommendedAction: `Study ${sec.heading}, review the authentic French cultural examples, and complete ${matchingItems.length} aligned AP French items.`,
      });
    }
  }

  // 8. Study Session Plans (10 — 6 unit sprints + 4 FRQ mastery sprints)
  const studySessionPlans = [
    ...FRENCH_UNITS.map((u, idx) => ({
      id: `ap-fr-session-${String(idx + 1).padStart(2, '0')}`,
      domainId: u.id,
      chapterId: chId(u.unitNumber),
      title: `Session ${idx + 1}: Unit ${u.unitNumber} (${u.shortLabel}) Thematic Sprint`,
      durationMinutes: 50,
      focus: `Master ${u.label} across all 4 chapter sections, inline KCs, and authentic French text MCQs.`,
      steps: [
        `Read all 4 sections of ${chapters[idx].title} and review the 4-node thematic concept diagram.`,
        'Complete all 4 inline AP French knowledge checks without peeking at rationales.',
        `Drill ${u.targetItems} unit-aligned French interpretive items verifying register, tone, and cultural perspective.`,
        'Close with the unit quick-reference card and memory aid.',
      ],
      sectionIds: chapters[idx].sections.map((s) => s.id),
    })),
    {
      id: 'ap-fr-session-07',
      domainId: unitId(1),
      chapterId: chId(1),
      title: 'Session 7: Interpersonal Writing — Formal Courriel Workshop & Faux Amis Audit (FRQ 1)',
      durationMinutes: 45,
      focus: 'Master 15-minute formal French Email Replies with vouvoiement, exact prompt coverage, and follow-up requests.',
      steps: [
        'Complete FRQ Workshop 1 (Courriel) under a timed 15-minute pacing clock.',
        'Audit register and faux amis using Playbook 1 and Unit 1-2 flashcards.',
        'Practice 20 mixed register and communicative-function MCQs.',
      ],
      sectionIds: [chapters[0].sections[3].id, chapters[1].sections[3].id],
    },
    {
      id: 'ap-fr-session-08',
      domainId: unitId(6),
      chapterId: chId(6),
      title: 'Session 8: Presentational Writing — 3-Source Essai Argumentatif Synthesis (FRQ 2)',
      durationMinutes: 60,
      focus: 'Plan and outline 55-minute 3-source synthesis essays integrating French data tables, subjunctive concessions, and si-clauses.',
      steps: [
        'Complete FRQ Workshop 2 (Essai argumentatif) mapping all 3 sources into idea-driven paragraphs.',
        'Review Playbook 4 and Unit 4/6 quick-reference connectors.',
        'Drill 25 mixed interpretive-table and discourse-marker MCQs.',
      ],
      sectionIds: [chapters[3].sections[3].id, chapters[4].sections[3].id, chapters[5].sections[3].id],
    },
    {
      id: 'ap-fr-session-09',
      domainId: unitId(3),
      chapterId: chId(3),
      title: 'Session 9: Interpersonal Speaking — 5-Turn Conversation & Cultural Tone (FRQ 3)',
      durationMinutes: 45,
      focus: 'Rehearse React-Answer-Elaborate pacing across 5 x 20s turns plus tone and irony decoding.',
      steps: [
        'Complete FRQ Workshop 3 (Conversation dirigée) timing five 20-second responses aloud.',
        'Review Playbooks 3 and 5 plus Unit 3 flashcards.',
        'Drill 20 tone, irony, and pragmatic-nuance MCQs.',
      ],
      sectionIds: [chapters[2].sections[1].id, chapters[2].sections[3].id],
    },
    {
      id: 'ap-fr-session-10',
      domainId: unitId(5),
      chapterId: chId(5),
      title: 'Session 10: Cultural Comparison Mastery & Timed 45-MCQ Simulation (FRQ 4)',
      durationMinutes: 60,
      focus: 'Deliver balanced 2-minute Francophone comparisons and complete Practice Form A across all 6 cultural themes.',
      steps: [
        'Complete FRQ Workshop 4 (Comparaison culturelle) using a 4-minute T-chart and timed 2-minute spoken run.',
        'Complete 45-question Practice Form A across Units 1-6.',
        'Review Playbooks 2 and 6 plus all 24 flashcards.',
      ],
      sectionIds: [chapters[4].sections[1].id, chapters[5].sections[0].id],
    },
  ];

  // 9. Spaced Review Plans (6 — 1 per unit)
  const spacedReviewPlans = FRENCH_UNITS.map((u, idx) => ({
    id: `ap-fr-spaced-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Spaced Retention Cadence: Unit ${u.unitNumber} (${u.shortLabel})`,
    intervalsDays: [1, 3, 7, 14, 30],
    flashcardIds: flashcards.filter((fc) => fc.domainId === u.id).map((fc) => fc.id),
    checkpointNote: `Revisit key Francophone vocabulary, connectors, and cultural perspectives for ${u.shortLabel} at expanding intervals.`,
  }));

  // 10. Unit Review Routes (6 — 1 per unit)
  const unitReviewRoutes = FRENCH_UNITS.map((u, idx) => ({
    id: `ap-fr-unit-route-${String(idx + 1).padStart(2, '0')}`,
    domainId: u.id,
    chapterId: chId(u.unitNumber),
    title: `Unit ${u.unitNumber} Complete Review: ${u.shortLabel}`,
    sectionIds: chapters[idx].sections.map((s) => s.id),
    itemIds: items.filter((it) => it.domainId === u.id).map((it) => it.id),
    officialWeightRange: `${u.officialWeightMin}%-${u.officialWeightMax}%`,
  }));

  // 11. Review Ladders (3 progressive tiers)
  const reviewLadders = [
    {
      id: 'ap-fr-ladder-01',
      title: 'Tier 1: Communities, Families & Francophone Identity (Units 1-2)',
      description: 'Lock in formal/informal register, faux amis, pluricentric Francophonie, Québec Loi 101, and laïcité.',
      chapterIds: [chId(1), chId(2)],
      workshopIds: [constructedResponseWorkshops[0].id],
    },
    {
      id: 'ap-fr-ladder-02',
      title: 'Tier 2: Arts, Patrimoine, Science & Quantitative Reading (Units 3-4)',
      description: 'Master evaluative tone, artistic heritage, digital divide, bioethics, French decimal tables, and journalistic conditional.',
      chapterIds: [chId(3), chId(4)],
      workshopIds: [constructedResponseWorkshops[2].id],
    },
    {
      id: 'ap-fr-ladder-03',
      title: 'Tier 3: Contemporary Life, Global Challenges & Full FRQ Synthesis (Units 5-6)',
      description: 'Synthesize education, gastronomy, ecological transition, migration, 3-source essays, and 2-minute cultural comparisons.',
      chapterIds: [chId(5), chId(6)],
      workshopIds: [constructedResponseWorkshops[1].id, constructedResponseWorkshops[3].id],
    },
  ];

  // 12. Practice Forms (3 full-length 45-MCQ simulations)
  const pickBalancedForm = (offset) => {
    const picked = [];
    const seen = new Set();
    for (let i = 0; picked.length < 45 && i < items.length * 2; i += 1) {
      const id = items[(offset + i * 5) % items.length].id;
      if (!seen.has(id)) {
        seen.add(id);
        picked.push(id);
      }
    }
    return picked;
  };

  const practiceForms = [
    {
      id: 'ap-fr-form-a',
      title: 'Practice Form A: Balanced 6-Theme AP French Language & Culture 45-MCQ Simulation',
      description: '45 original French-language interpretive items sampling all 6 official AP French cultural themes and 36 topics.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(0),
    },
    {
      id: 'ap-fr-form-b',
      title: 'Practice Form B: Cultural Perspectives, Register, Tone & Quantitative Tables 45-MCQ',
      description: '45 original items focusing on Francophone regional perspectives, pragmatic register, idiomatic nuance, and data reading.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(1),
    },
    {
      id: 'ap-fr-form-c',
      title: 'Practice Form C: Multi-Theme Interpretive Synthesis & Global Challenges 45-MCQ',
      description: '45 original items integrating arts, science, contemporary life, ecological transition, and persuasive French texts.',
      estimatedMinutes: 55,
      itemIds: pickBalancedForm(2),
    },
  ];

  return {
    quickReference,
    glossary,
    misconceptionRemediationPlaybooks,
    constructedResponseWorkshops,
    flashcards,
    memoryAids,
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = { buildFrenchStudyLayers };

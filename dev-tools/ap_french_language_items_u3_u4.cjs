#!/usr/bin/env node
'use strict';

// 74 Original Text-Accessible AP French Language & Culture Items:
// Unit 3 (37 items: 3.1=6, 3.2=6, 3.3=6, 3.4=6, 3.5=6, 3.6=7) & Unit 4 (37 items: 4.1=6, 4.2=6, 4.3=6, 4.4=6, 4.5=6, 4.6=7).
// Clean UTF-8 French diacritics, concise balanced choices, 0 mojibake.

const FRENCH_ITEMS_U3_U4 = [
  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART (37 items) =====================
  // Topic 3.1 (6 items): Visual Arts, Architecture, and Cultural Heritage Preservation (Patrimoine)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Chaque troisième week-end de septembre, les Journées européennes du patrimoine ouvrent gratuitement des milliers de monuments historiques, d\'ateliers d\'artisans et de jardins classés au grand public. » Quel objectif principal poursuit cet événement ?',
    answer: 'Rendre le patrimoine culturel accessible gratuitement à tous',
    distractors: [
      'Vendre aux enchères les monuments historiques à des investisseurs étrangers',
      'Fermer définitivement les musées nationaux pendant tout le mois de septembre',
      'Réserver l\'entrée des bâtiments anciens uniquement aux architectes diplômés',
    ],
    rationale: 'Opening historic sites, artisan workshops, and landmark gardens free of charge (« gratuitement ... au grand public ») democratizes access to shared cultural heritage.',
    wrongReasons: [
      'The event celebrates public access to heritage rather than auctioning off historic monuments to buyers.',
      'Museums and historic landmarks expand public hours during Heritage Days instead of closing down completely.',
      'The excerpt explicitly specifies that sites open to the general public rather than only licensed architects.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Maroc) : « À Fès, des maîtres-artisans restaurent les médersas historiques en taillant le zellige à la main selon des motifs géométriques transmis depuis le quatorzième siècle. » Que reflète ce choix de restauration ?',
    answer: 'La fidélité aux techniques artisanales traditionnelles',
    distractors: [
      'Le remplacement rapide des mosaïques anciennes par des panneaux en plastique',
      'L\'abandon volontaire de l\'architecture historique au profit de gratte-ciel',
      'L\'interdiction d\'enseigner la céramique aux jeunes apprentis marocains',
    ],
    rationale: 'Hand-cutting « zellige » tilework using fourteenth-century geometric methods reflects a cultural commitment to preserving authentic traditional craftsmanship in heritage restoration.',
    wrongReasons: [
      'Using hand-cut traditional ceramic tiles is the exact opposite of installing mass-produced plastic panels.',
      'Restoring historic madrasas in Fez actively safeguards historic architecture rather than demolishing it for skyscrapers.',
      'Relying on master artisans keeps traditional ceramic apprenticeship knowledge alive for younger generations.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Lors de son inauguration en 1989, la pyramide de verre du Louvre a suscité de vifs débats avant de devenir un emblème photographié du dialogue entre classicisme et modernité. » Quelle leçon culturelle ce parcours illustre-t-il ?',
    answer: 'Une architecture audacieuse peut finir par s\'intégrer au patrimoine',
    distractors: [
      'Tout édifice contemporain installé près d\'un palais ancien est vite démoli',
      'Le public français accueille toujours sans réserve chaque innovation esthétique',
      'Le musée du Louvre a entièrement supprimé ses ailes construites à la Renaissance',
    ],
    rationale: 'Although controversial at first, the glass pyramid became a beloved emblem, showing that bold modern additions can evolve into accepted cultural landmarks over time.',
    wrongReasons: [
      'Far from being demolished, the glass pyramid became one of the most recognized symbols of the museum.',
      'The excerpt notes heated debate (« de vifs débats ») at inauguration, proving reception was not unanimously enthusiastic.',
      'The pyramid creates a dialogue with the historic palace wings rather than replacing Renaissance architecture.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un article sur la reconstruction de Notre-Dame de Paris, on lit : « Plus de mille charpentiers, tailleurs de pierre et maîtres verriers ont uni leurs gestes séculaires pour relever la flèche et la voûte. » Que désigne l\'expression « gestes séculaires » ?',
    answer: 'Des savoir-faire transmis sur plusieurs siècles',
    distractors: [
      'Des réglementations interdisant les visites touristiques après le coucher du soleil',
      'Des logiciels automatisés remplaçant totalement la présence humaine sur le chantier',
      'Des décisions municipales prises exclusivement pour les bâtiments commerciaux',
    ],
    rationale: '« Séculaire » means centuries-old; « gestes séculaires » refers to traditional carpentry, stonemasonry, and stained-glass craft techniques passed down over centuries.',
    wrongReasons: [
      'The phrase describes historic artisan craftsmanship rather than municipal curfew rules for visiting tourists.',
      'The passage highlights over a thousand human artisans working by hand rather than automated construction software.',
      'Notre-Dame is a historic cathedral monument, not a commercial office building governed by retail bylaws.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « Classé au patrimoine mondial de l\'UNESCO, le Vieux-Québec impose des règles strictes sur les façades et les enseignes afin de préserver l\'harmonie visuelle de ses rues fortifiées. » Quel équilibre la ville cherche-t-elle à maintenir ?',
    answer: 'Concilier vie urbaine active et conservation architecturale',
    distractors: [
      'Empêcher tout commerce local ou restaurant de s\'installer dans le centre historique',
      'Détruire les remparts coloniaux pour élargir les autoroutes urbaines',
      'Interdire l\'usage de la langue française sur les panneaux commerciaux du quartier',
    ],
    rationale: 'Regulating facades and signage allows businesses and residents to animate Old Québec while safeguarding the historic visual character of its fortified streets.',
    wrongReasons: [
      'Signage guidelines regulate visual design for active shops rather than banning local businesses from operating.',
      'UNESCO heritage status specifically protects the historic ramparts rather than clearing them for urban highways.',
      'Québec heritage regulations promote historic French character rather than restricting the French language on signs.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Sénégal) : « Sur l\'île de Gorée, la restauration des maisons ocres aux balcons de bois accompagne un travail de mémoire sur la traite atlantique et la résilience africaine. » Quelle double fonction remplit ce site patrimonial ?',
    answer: 'Conservation architecturale et transmission de la mémoire historique',
    distractors: [
      'Extension portuaire industrielle et accueil de grands paquebots commerciaux',
      'Promotion d\'un complexe immobilier neuf sans référence au passé local',
      'Déplacement des édifices historiques vers des musées situés hors du continent',
    ],
    rationale: 'Gorée Island pairs physical preservation of its historic ochre houses with active historical remembrance (« travail de mémoire ») of the transatlantic slave trade.',
    wrongReasons: [
      'The excerpt emphasizes heritage conservation and memory rather than industrial port expansion for cruise ships.',
      'Restoring historic structures directly honors the island past instead of replacing it with modern real estate.',
      'The preservation effort keeps the houses standing in situ on Gorée Island rather than exporting them abroad.',
    ],
  },

  // Topic 3.2 (6 items): Francophone Literature, Storytelling, and Poetic Voice
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait sur la Négritude : « Dans les années 1930 à Paris, Aimé Césaire, Léopold Sédar Senghor et Léon-Gontran Damas ont forgé une poésie qui transforme la langue française en instrument de dignité et d\'émancipation. » Quel rôle joue la langue dans ce mouvement ?',
    answer: 'Un outil réapproprié pour affirmer la fierté culturelle',
    distractors: [
      'Un code administratif réservé aux rapports officiels des colonies européennes',
      'Une barrière infranchissable empêchant toute publication poétique en français',
      'Un dialecte purement oral qui rejette l\'imprimerie et les revues littéraires',
    ],
    rationale: 'The Négritude founders creatively reshaped French poetry into a vehicle for Black cultural dignity, solidarity, and anticolonial emancipation rather than passive imitation.',
    wrongReasons: [
      'The poets actively subverted colonial administrative norms by crafting lyrical, emancipatory literary works.',
      'Césaire, Senghor, and Damas published landmark poems and journals in French rather than being silenced.',
      'Although drawing on oral rhythms, the movement flourished through printed journals, anthologies, and poetry collections.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Haïti) : « Le soir, quand le conteur lance "Krik ?", toute la cour répond "Krak !" avant que le récit ne mêle humour, critique sociale et mémoire ancestrale. » Quelle fonction remplit cet échange initial ?',
    answer: 'Impliquer activement l\'auditoire dans la narration collective',
    distractors: [
      'Imposer un silence absolu qui interdit toute réaction du public pendant la soirée',
      'Annoncer la fin immédiate du conte avant même le début de l\'histoire',
      'Tester la maîtrise de la grammaire écrite chez les jeunes spectateurs',
    ],
    rationale: 'The traditional Haitian call-and-response (« Krik ? / Krak ! ») invites the assembled community to participate actively, establishing storytelling as a shared communal event.',
    wrongReasons: [
      'Call-and-response explicitly welcomes vocal audience participation rather than enforcing rigid silence.',
      'The exchange serves as an opening ritual that launches the story instead of signaling its immediate conclusion.',
      'Oral courtyard storytelling celebrates collective listening and wit rather than grading written grammar rules.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'une romancière franco-algérienne : « Écrire entre deux rives de la Méditerranée, ce n\'est pas être coupée en deux, c\'est disposer d\'une double fenêtre sur le monde. » Quelle métaphore traduit sa vision du biculturalisme ?',
    answer: 'Un enrichissement qui élargit la perspective créative',
    distractors: [
      'Une rupture douloureuse qui prive l\'écrivaine de toute inspiration littéraire',
      'Une obligation juridique de publier chaque roman en deux langues identiques',
      'Une préférence exclusive pour les paysages européens au détriment du Maghreb',
    ],
    rationale: 'Rejecting the image of being split in half (« coupée en deux »), the novelist compares bicultural identity to a « double fenêtre » offering an expanded creative vantage point.',
    wrongReasons: [
      'She explicitly denies feeling painfully divided or deprived of creative inspiration between the two shores.',
      'The metaphor expresses artistic perspective rather than a legal mandate requiring bilingual parallel editions.',
      'A double window embraces both sides of the Mediterranean rather than favoring Europe over the Maghreb.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Belgique) : « De Hergé à Franquin, la bande dessinée franco-belge est célébrée comme le "neuvième art", combinant exigence graphique, humour subtil et critique sociale. » Pourquoi parle-t-on de « neuvième art » ?',
    answer: 'Pour reconnaître sa pleine légitimité artistique et littéraire',
    distractors: [
      'Pour signaler qu\'elle ne s\'adresse qu\'aux élèves de moins de neuf ans',
      'Pour indiquer qu\'un album doit obligatoirement comporter neuf chapitres',
      'Pour l\'exclure des bibliothèques publiques et des festivals culturels',
    ],
    rationale: 'Calling comics the « neuvième art » places Franco-Belgian « bande dessinée » alongside painting, music, and cinema as a serious, fully recognized artistic medium.',
    wrongReasons: [
      'The phrase refers to the traditional classification of fine arts rather than a target age limit of nine years.',
      'French and Belgian comic albums follow varied page lengths and are never restricted to exactly nine chapters.',
      'Recognizing comics as an art form supports their inclusion in museums, libraries, and major festivals like Angoulême.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait critique : « À chaque rentrée littéraire d\'automne, près de cinq cents romans paraissent en quelques semaines, exposant les auteurs émergents au risque d\'être éclipsés par les prix médiatisés. » Quelle préoccupation l\'auteur exprime-t-il ?',
    answer: 'La visibilité réduite des nouveaux écrivains dans un marché saturé',
    distractors: [
      'La pénurie totale de romans francophones publiés pendant l\'automne',
      'La disparition des librairies indépendantes dans les grandes métropoles',
      'L\'absence complète de couverture médiatique pour les grands prix littéraires',
    ],
    rationale: 'With roughly five hundred novels released during France\'s « rentrée littéraire », emerging authors struggle to gain visibility against heavily publicized literary prize favorites.',
    wrongReasons: [
      'Five hundred autumn releases represent an abundance of titles rather than a shortage of new Francophone novels.',
      'The excerpt focuses on publishing volume and prize publicity rather than claiming urban bookstores have vanished.',
      'Major literary prizes actually attract intense media coverage, which is precisely what overshadows debut authors.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans un poème québécois sur l\'hiver, le narrateur écrit : « Le fleuve s\'endort sous sa cuirasse blanche, mais le courant poursuit sa chanson secrète. » Que suggère l\'opposition entre « cuirasse blanche » et « chanson secrète » ?',
    answer: 'Une vie intérieure qui persiste sous une surface figée',
    distractors: [
      'L\'assèchement complet du fleuve Saint-Laurent pendant la saison froide',
      'Le bruit assourdissant des navires brise-glace traversant la rivière',
      'Le refus des habitants de sortir de chez eux avant le mois de juin',
    ],
    rationale: 'Contrasting frozen surface armor (« cuirasse blanche ») with the hidden song of the current (« chanson secrète ») evokes quiet vitality enduring beneath winter stillness.',
    wrongReasons: [
      'The flowing current beneath the ice demonstrates that the river remains full of movement rather than dried up.',
      'The poetic image emphasizes a quiet, hidden natural current rather than loud mechanical icebreaker ships.',
      'The line describes the river\'s enduring life beneath ice without mentioning residents staying indoors until June.',
    ],
  },

  // Topic 3.3 (6 items): Cinema, Performing Arts, and Public Cultural Funding
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « En France, le principe de l\'exception culturelle permet de financer le cinéma indépendant grâce à une contribution prélevée sur les billets de salle et les plateformes de diffusion. » Quel effet ce mécanisme vise-t-il ?',
    answer: 'Soutenir la diversité des films face aux superproductions',
    distractors: [
      'Interdire la projection de tout film tourné en dehors de l\'Union européenne',
      'Supprimer les cinémas de quartier au profit exclusif du visionnage à domicile',
      'Obliger tous les réalisateurs à tourner uniquement des documentaires historiques',
    ],
    rationale: 'France\'s « exception culturelle » treats cinema as a cultural good rather than a mere commodity, redistributing ticket and streaming levies to sustain diverse independent films.',
    wrongReasons: [
      'International films are screened widely across France; the levy funds local diversity without banning foreign cinema.',
      'Reinvesting box-office contributions strengthens neighborhood theaters rather than eliminating theatrical moviegoing.',
      'Public film funding supports comedies, dramas, animation, and documentaries rather than restricting directors to one genre.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Burkina Faso) : « Créé en 1969 à Ouagadougou, le FESPACO rassemble tous les deux ans des cinéastes africains afin de diffuser des récits filmés par et pour le continent. » Quelle importance culturelle revêt ce festival ?',
    answer: 'Affirmer une voix cinématographique africaine autonome',
    distractors: [
      'Limiter la production de films africains aux courts métrages publicitaires',
      'Réserver la sélection officielle exclusivement aux studios nord-américains',
      'Remplacer les salles de cinéma locales par des expositions de peinture',
    ],
    rationale: 'FESPACO in Ouagadougou champions Pan-African cinema created by African directors for African and global audiences, countering external stereotypes with authentic self-representation.',
    wrongReasons: [
      'FESPACO celebrates feature films, documentaries, and series rather than limiting creators to commercial ads.',
      'The festival specifically centers African and diaspora filmmakers rather than prioritizing North American studios.',
      'As the continent\'s flagship film biennial, FESPACO expands screen culture rather than replacing cinemas with painting.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Annonce culturelle (Avignon) : « Pendant le Festival d\'Avignon, la section "In" programme des créations dans la Cour d\'honneur tandis que le "Off" accueille plus de mille troupes indépendantes dans toute la ville. » Que révèle cette organisation ?',
    answer: 'La coexistence d\'une scène institutionnelle et d\'un théâtre foisonnant',
    distractors: [
      'L\'interdiction faite aux compagnies amateurs de jouer dans les rues d\'Avignon',
      'La fermeture de tous les théâtres privés pendant le mois de juillet',
      'La réduction du festival à une seule représentation théâtrale par été',
    ],
    rationale: 'Pairing the curated official « In » program with over a thousand independent « Off » troupes shows how Avignon blends prestigious public theater with vibrant grassroots creation.',
    wrongReasons: [
      'The « Off » festival explicitly welcomes over a thousand independent troupes across town rather than banning them.',
      'Private venues actively host hundreds of « Off » performances throughout July rather than closing their doors.',
      'With both curated shows and over a thousand independent productions, the festival offers massive daily variety.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « Né dans les années 1980 avec le Cirque du Soleil, le nouveau cirque québécois a remplacé les numéros d\'animaux par une mise en scène mêlant acrobatie, théâtre et musique vivante. » En quoi ce courant innove-t-il ?',
    answer: 'Il transforme le cirque en spectacle narratif centré sur l\'humain',
    distractors: [
      'Il supprime toute musique et tout costume au profit de conférences scientifiques',
      'Il oblige chaque artiste à travailler sans aucune formation acrobatique',
      'Il interdit les tournées internationales hors de la province de Québec',
    ],
    rationale: 'Québec\'s « nouveau cirque » modernized circus arts by eliminating animal acts and weaving human acrobatics, live music, and theatrical storytelling into cohesive productions.',
    wrongReasons: [
      'Live music, dramatic staging, and elaborate costumes sit at the very heart of contemporary Québec circus.',
      'Performers undergo rigorous athletic and acrobatic training rather than entering the stage without preparation.',
      'Cirque du Soleil and peer Québec troupes are famous worldwide for their extensive international touring.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un entretien, une metteuse en scène explique : « Grâce au statut d\'intermittent du spectacle, les comédiens et techniciens peuvent répéter sereinement entre deux contrats courts. » Quel problème ce dispositif atténue-t-il ?',
    answer: 'La précarité financière liée aux emplois artistiques discontinus',
    distractors: [
      'Le manque de spectateurs intéressés par les comédies musicales en été',
      'La difficulté d\'apprendre par cœur des dialogues écrits en vers classiques',
      'L\'absence d\'écoles de théâtre publiques dans les régions francophones',
    ],
    rationale: 'France\'s « intermittent du spectacle » unemployment-insurance system provides income stability between short-term performance and technical contracts, reducing artistic precarity.',
    wrongReasons: [
      'The program addresses performer income continuity between gigs rather than seasonal summer audience turnout.',
      'Unemployment coverage cushions financial gaps between contracts rather than helping actors memorize classical verse.',
      'The status supports working artists and technicians across the country rather than addressing school shortages.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Le Pass Culture accorde aux jeunes de dix-huit ans en France un crédit dédié aux livres, concerts, spectacles et places de cinéma pour encourager l\'autonomie culturelle. » Quel comportement cette politique cherche-t-elle à stimuler ?',
    answer: 'La découverte libre d\'offres culturelles variées dès l\'âge adulte',
    distractors: [
      'L\'achat exclusif de manuels scolaires obligatoires choisis par le lycée',
      'Le remplacement des sorties au théâtre par des achats de matériel sportif',
      'La suppression complète des tarifs réduits étudiants dans les musées publics',
    ],
    rationale: 'Giving 18-year-olds a dedicated cultural voucher for books, concerts, shows, and cinema fosters independent cultural exploration as young people enter adulthood.',
    wrongReasons: [
      'The Pass Culture emphasizes personal choice across books, concerts, and film rather than mandatory school textbooks.',
      'Funds are earmarked specifically for cultural goods and performances rather than athletic gear or sports equipment.',
      'Public museums maintain free or discounted youth entry alongside rather than replacing it with the Pass Culture.',
    ],
  },

  // Topic 3.4 (6 items): Francophone Music Traditions (Chanson, Griot, Raï, Afropop, Québécois)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Mali et Sénégal) : « Accompagné de la kora, le griot ne se contente pas de divertir : il conserve les généalogies, conseille les chefs et rappelle l\'histoire collective par le chant. » Quelle place occupe le griot dans sa communauté ?',
    answer: 'Gardien vivant de la mémoire orale et de la cohésion sociale',
    distractors: [
      'Compositeur anonyme qui refuse de chanter devant un public rassemblé',
      'Simple musicien de fond chargé uniquement de faire danser les touristes',
      'Archiviste administratif travaillant exclusivement sur des registres écrits',
    ],
    rationale: 'Across West Africa, the griot (« jeli ») serves as an honored oral historian, genealogist, and moral mediator whose kora-accompanied songs sustain collective memory.',
    wrongReasons: [
      'Griots perform publicly at key family and civic ceremonies rather than remaining anonymous away from audiences.',
      'The excerpt explicitly notes that griots go far beyond entertainment to preserve history and advise leaders.',
      'Griot heritage is rooted in living oral transmission and musical performance rather than purely written bureaucracy.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Né à Oran en Algérie avant de rayonner dans la diaspora en France, le raï mêle percussions traditionnelles, synthétiseurs et paroles directes sur les espoirs de la jeunesse. » Que démontre l\'évolution du raï ?',
    answer: 'Le métissage fécond entre héritage maghrébin et sonorités modernes',
    distractors: [
      'Le rejet catégorique de tout instrument électronique dans la musique algérienne',
      'L\'isolement d\'un genre local demeuré totalement inconnu hors d\'Oran',
      'L\'interdiction d\'aborder la vie quotidienne dans les chansons populaires',
    ],
    rationale: 'Blending traditional Maghrebi percussion with modern synthesizers and candid youth lyrics from Oran to France, raï exemplifies dynamic musical hybridity (« métissage »).',
    wrongReasons: [
      'The passage specifically highlights synthesizers working alongside traditional percussion rather than rejecting electronics.',
      'Raï gained wide international reach through the Francophone diaspora in France instead of staying isolated in Oran.',
      'Direct lyrics about youth hopes and daily realities are a hallmark of raï rather than forbidden themes.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Dans la tradition de la chanson française à texte, de Jacques Brel à Stromae, la mélodie sert d\'écrin à des paroles ciselées qui explorent les failles humaines. » Qu\'est-ce qui caractérise ce courant musical ?',
    answer: 'L\'importance centrale accordée à la qualité poétique des paroles',
    distractors: [
      'L\'absence totale d\'accompagnement instrumental pendant toute la chanson',
      'L\'obligation de chanter uniquement des thèmes légers sans aucune gravité',
      'Le refus de tout rythme dansant afin de ressembler à un discours politique',
    ],
    rationale: 'In « chanson à texte », melody frames carefully crafted lyrics (« paroles ciselées ») that examine complex human vulnerabilities, linking classic icons like Brel to modern artists like Stromae.',
    wrongReasons: [
      'The excerpt notes that melody serves as a rich setting (« écrin »), confirming instrumental music plays an active role.',
      'Exploring human vulnerabilities (« failles humaines ») embraces emotional depth rather than restricting songs to light topics.',
      'Artists like Stromae famously pair incisive, serious lyrics with danceable electronic rhythms.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Québec) : « Lors des veillées d\'hiver, le violon, l\'accordéon et la podorythmie — le battement rythmé des pieds sur le plancher — entraînent toute la salle dans la danse. » Que révèle la pratique de la podorythmie ?',
    answer: 'L\'ingéniosité populaire créant des percussions avec le corps',
    distractors: [
      'L\'usage obligatoire de tambours électroniques importés d\'Asie au dix-neuvième siècle',
      'La préférence des musiciens québécois pour les concerts silencieux assis',
      'L\'interdiction d\'utiliser des instruments à cordes lors des fêtes familiales',
    ],
    rationale: '« Podorythmie »—tapping intricate rhythmic patterns with the feet while seated playing fiddle or accordion—shows rural Québec folk ingenuity turning the body into lively percussion.',
    wrongReasons: [
      'Podorythmie uses acoustic foot tapping on wooden floors rather than imported electronic drum equipment.',
      'The passage explicitly describes energetic winter gatherings that draw the entire room into dancing.',
      'The fiddle (« le violon »), a stringed instrument, plays right alongside the accordion and rhythmic footwork.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Aujourd\'hui, les artistes francophones d\'Abidjan, de Kinshasa, de Bruxelles et de Montréal multiplient les collaborations en ligne, faisant circuler l\'afropop et le rap bien au-delà des frontières nationales. » Quel phénomène cet extrait illustre-t-il ?',
    answer: 'La création d\'un espace musical francophone polycentrique',
    distractors: [
      'La domination exclusive d\'un seul studio parisien sur toute la création mondiale',
      'La disparition rapide des chansons enregistrées en langue française',
      'L\'impossibilité pour les jeunes musiciens africains d\'accéder au public canadien',
    ],
    rationale: 'Online collaborations linking Abidjan, Kinshasa, Brussels, and Montréal show Francophone music thriving across multiple creative hubs rather than radiating from a single center.',
    wrongReasons: [
      'Four diverse international cities drive these collaborations, disproving any single-studio Parisian monopoly.',
      'Cross-border Francophone afropop and rap collaborations demonstrate vigorous growth in French-language music.',
      'Digital partnerships directly connect African and Canadian audiences and artists across borders.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Antilles) : « Classé au patrimoine culturel immatériel de l\'UNESCO, le gwoka de Guadeloupe unit tambours ka, chants responsoriaux et danse improvisée pour exprimer la mémoire créole. » Pourquoi parle-t-on de patrimoine « immatériel » ?',
    answer: 'Parce qu\'il s\'agit d\'expressions vivantes plutôt que d\'objets figés',
    distractors: [
      'Parce que les tambours ka ne peuvent jamais être touchés ni fabriqués en bois',
      'Parce que cette musique n\'existe que sous forme de fichiers numériques gratuits',
      'Parce que l\'UNESCO réserve ce titre aux châteaux construits en pierre',
    ],
    rationale: 'Intangible cultural heritage (« patrimoine immatériel ») safeguards living practices—songs, rhythms, dances, and oral traditions—transmitted through community performance rather than stone monuments.',
    wrongReasons: [
      'Ka drums are real handcrafted instruments, yet the heritage category protects the living musical tradition around them.',
      'Gwoka predates digital technology by centuries and thrives primarily through live communal drumming and dance.',
      'Stone castles and monuments belong to tangible built heritage rather than UNESCO\'s intangible heritage list.',
    ],
  },

  // Topic 3.5 (6 items): Changing Ideals of Beauty, Fashion, and Craftsmanship (Savoir-Faire)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Pour porter l\'appellation protégée "haute couture" à Paris, une maison doit réaliser ses vêtements sur mesure à la main dans ses propres ateliers selon des critères stricts. » Que distingue la haute couture du prêt-à-porter industriel ?',
    answer: 'Un travail artisanal sur mesure exécuté à la main',
    distractors: [
      'Une fabrication en grande série destinée uniquement aux supermarchés locaux',
      'L\'interdiction légale d\'employer des brodeurs ou des couturières qualifiés',
      'La vente obligatoire de tous les modèles au même prix uniforme très bas',
    ],
    rationale: 'Parisian « haute couture » is legally defined by bespoke, hand-sewn garments crafted in specialized in-house workshops, contrasting sharply with mass-produced ready-to-wear.',
    wrongReasons: [
      'Mass production for supermarket chains characterizes fast fashion rather than bespoke Parisian haute couture.',
      'Haute couture ateliers specifically rely on highly trained seamstresses, embroiderers, and feather artisans.',
      'Bespoke handcraftsmanship involves hundreds of labor hours per garment rather than uniform discount pricing.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'éditorial : « Face aux filtres numériques qui uniformisent les visages sur les réseaux sociaux, plusieurs magazines francophones choisissent désormais de publier des portraits sans retouche. » Quelle intention motive ce virage éditorial ?',
    answer: 'Valoriser la diversité naturelle des apparences réelles',
    distractors: [
      'Encourager les lecteurs à utiliser davantage d\'applications de retouche photo',
      'Supprimer entièrement la photographie de mode dans la presse imprimée',
      'Imposer un canon esthétique unique inspiré de la sculpture antique',
    ],
    rationale: 'Publishing unretouched portraits directly pushes back against homogenizing social-media filters, affirming authentic, diverse human appearances over artificial perfection.',
    wrongReasons: [
      'The editorial shift explicitly opposes heavy digital filtering rather than promoting retouching apps.',
      'Magazines continue publishing fashion portraits while changing how truthfully those photographs are presented.',
      'Rejecting uniform filters broadens beauty ideals rather than enforcing a single classical aesthetic mold.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Côte d\'Ivoire et Sénégal) : « Des créateurs de mode d\'Abidjan et de Dakar réinventent le pagne tissé traditionnel en coupes contemporaines, faisant du tissu local un symbole de modernité durable. » Quelle tendance culturelle observe-t-on ?',
    answer: 'La valorisation contemporaine des textiles artisanaux locaux',
    distractors: [
      'L\'abandon complet des étoffes africaines au profit de fibres synthétiques importées',
      'La réservation exclusive du pagne tissé aux musées ethnographiques fermés',
      'L\'interdiction faite aux jeunes stylistes de modifier les coupes anciennes',
    ],
    rationale: 'Reimagining handwoven local cloth (« pagne tissé ») in modern silhouettes transforms heritage textiles into prized contemporary sustainable fashion across West Africa.',
    wrongReasons: [
      'Designers are celebrating local woven fabrics rather than replacing them with imported synthetic materials.',
      'Wearing contemporary woven garments brings living textile traditions onto everyday streets and runways, not locked cases.',
      'Creative reinterpretation of traditional cloth into contemporary cuts is the exact core of this fashion movement.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « L\'essor de la mode circulaire et des friperies en France montre qu\'une partie croissante des jeunes associe désormais l\'élégance à la sobriété et à la durabilité des vêtements. » Comment l\'idéal esthétique évolue-t-il ici ?',
    answer: 'Le style intègre de plus en plus des critères éthiques et écologiques',
    distractors: [
      'La beauté vestimentaire dépend désormais uniquement de l\'achat d\'articles neufs',
      'Les jeunes consommateurs rejettent totalement la recherche d\'un style personnel',
      'Les friperies vendent uniquement des uniformes scolaires identiques',
    ],
    rationale: 'Linking elegance with thrift shopping (« friperies ») and durability shows that contemporary Francophone style increasingly fuses aesthetic taste with ecological responsibility.',
    wrongReasons: [
      'Choosing secondhand and circular fashion challenges the notion that elegance requires buying brand-new items.',
      'Youth shoppers curate distinctive personal elegance through vintage finds rather than abandoning personal style.',
      'Thrift stores offer eclectic, one-of-a-kind garments rather than uniform identical school outfits.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un reportage sur les métiers d\'art en Suisse romande, on lit : « L\'horlogerie mécanique de précision demande des années d\'apprentissage où patience et minutie priment sur la vitesse. » Quelle valeur centrale guide cet artisanat ?',
    answer: 'L\'excellence patiente fondée sur la précision manuelle',
    distractors: [
      'La production accélérée d\'objets jetables conçus pour durer un mois',
      'Le remplacement immédiat de tous les apprentis par des robots simples',
      'La négligence délibérée des finitions invisibles à l\'œil nu',
    ],
    rationale: 'Swiss mechanical watchmaking exemplifies « savoir-faire » where years of apprenticeship, patience, and painstaking manual precision (« minutie ») take precedence over sheer speed.',
    wrongReasons: [
      'Fine mechanical timepieces are crafted to last for generations rather than as short-lived disposable goods.',
      'The report stresses lengthy human apprenticeship rather than replacing skilled watchmakers with simple robots.',
      'Precision horology famously finishes even microscopic internal components rather than neglecting hidden details.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « La loi française obligeant la mention "photographie retouchée" sur les publicités modifiant la silhouette d\'un mannequin vise à protéger l\'estime de soi des adolescents. » Quelle hypothèse sous-tend cette mesure ?',
    answer: 'Des images irréalistes non signalées peuvent nuire à la perception du corps',
    distractors: [
      'Les adolescents préfèrent acheter des vêtements lorsqu\'une photo est floue',
      'Les photographes professionnels refusent désormais d\'utiliser des appareils numériques',
      'La mention légale supprime entièrement toute publicité dans les transports publics',
    ],
    rationale: 'Requiring a « photographie retouchée » disclaimer assumes that unlabeled digital body alteration fosters unrealistic comparisons that can harm adolescent body image.',
    wrongReasons: [
      'The health regulation addresses distorted body standards rather than consumer preferences for blurry images.',
      'Photographers still use digital cameras freely; the law simply mandates transparency when body shapes are altered.',
      'Public transit advertisements continue running legally as long as retouched models carry the required label.',
    ],
  },

  // Topic 3.6 (7 items): Artistic Critique, Figurative Language, and Evaluative Tone
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Critique de film : « Malgré une photographie lumineuse qui rend hommage aux ruelles de Marseille, le scénario s\'essouffle à mi-parcours et laisse ses personnages en suspens. » Quel est le ton global de cette critique ?',
    answer: 'Nuancé, mêlant éloge visuel et réserve narrative',
    distractors: [
      'Enthousiaste sans réserve du début jusqu\'à la dernière scène du film',
      'Hostile et méprisant envers tous les aspects techniques du tournage',
      'Pure description factuelle ne contenant aucun jugement d\'évaluation',
    ],
    rationale: 'Introducing visual praise with « Malgré » before critiquing the flagging plot (« le scénario s\'essouffle ») creates a balanced, nuanced evaluative tone.',
    wrongReasons: [
      'The reviewer points out clear storytelling weaknesses halfway through rather than offering unqualified enthusiasm.',
      'Praising the luminous cinematography (« photographie lumineuse ») rules out wholesale hostility toward the film\'s craft.',
      'Words like « lumineuse » and « s\'essouffle » clearly express aesthetic evaluation rather than neutral summary.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans une critique d\'exposition, le journaliste écrit : « Cette rétrospective vaut assurément le détour, même pour les visiteurs peu familiers avec la sculpture moderne. » Que signifie l\'expression « vaut le détour » ?',
    answer: 'Mérite vraiment d\'être visitée et découverte',
    distractors: [
      'Oblige les visiteurs à contourner le musée à cause de travaux routiers',
      'Coûte beaucoup trop cher par rapport à la qualité des œuvres exposées',
      'Répète exactement les mêmes tableaux qu\'une exposition précédente',
    ],
    rationale: 'The French idiom « valoir le détour » means something is genuinely worthwhile—well worth going out of one\'s way to visit or experience.',
    wrongReasons: [
      'Here « détour » is figurative praise rather than a literal traffic detour caused by road construction.',
      'The idiom expresses strong positive recommendation rather than complaining about excessive ticket prices.',
      'Recommending the retrospective even to newcomers signals fresh value rather than dull repetition.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait critique d\'un concert : « Dès la première mesure, la violoncelliste a tenu le public en haleine jusqu\'au silence suspendu de la note finale. » Que traduit l\'expression « tenir en haleine » ?',
    answer: 'Captiver intensément l\'attention des auditeurs',
    distractors: [
      'Demander aux spectateurs de chanter le refrain à voix haute',
      'Provoquer un ennui profond poussant la salle à quitter le concert',
      'Interrompre la représentation plusieurs fois pour accorder l\'instrument',
    ],
    rationale: '« Tenir le public en haleine » means holding an audience spellbound in rapt anticipation, reinforced here by the hushed silence (« silence suspendu ») at the end.',
    wrongReasons: [
      'The audience listened in rapt silence rather than being invited to sing along loudly during the piece.',
      'Captivated attention is the exact opposite of boredom driving listeners out of the concert hall.',
      'Sustained tension from first measure to final note indicates seamless flow rather than repeated interruptions.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Critique littéraire : « Loin d\'être un simple roman policier, ce livre tend un miroir sans complaisance aux tensions urbaines de notre époque. » Que suggère « tendre un miroir sans complaisance » ?',
    answer: 'Refléter la réalité sociale avec lucidité et franchise',
    distractors: [
      'Éviter soigneusement tout sujet sérieux pour distraire le lecteur',
      'Flatter les autorités municipales en dissimulant les conflits urbains',
      'Décrire un monde imaginaire dépourvu de lien avec la société actuelle',
    ],
    rationale: 'Holding up an unflinching mirror (« sans complaisance ») means portraying contemporary social tensions candidly and lucidly without sugarcoating uncomfortable truths.',
    wrongReasons: [
      'The critic emphasizes serious social insight beyond mere escapist entertainment.',
      '« Sans complaisance » literally means without flattery or indulgence, contradicting any attempt to flatter officials.',
      'Reflecting contemporary urban tensions roots the novel directly in present-day society rather than pure fantasy.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans un compte rendu de pièce de théâtre : « Bien que les décors soient minimalistes, la force du jeu d\'acteur emporte l\'adhésion de la salle. » Quelle relation logique introduit « Bien que » ?',
    answer: 'Une concession suivie d\'un jugement positif',
    distractors: [
      'Une cause directe expliquant pourquoi les spectateurs ont hué la troupe',
      'Une condition hypothétique qui empêche la pièce d\'être jouée',
      'Une chronologie stricte séparant le premier acte du dernier',
    ],
    rationale: '« Bien que » (+ subjunctive « soient ») introduces a concession—acknowledging sparse sets—before highlighting the overriding triumph of the acting performance.',
    wrongReasons: [
      '« Bien que » signals concession rather than causation, and the audience enthusiastically embraced the play.',
      'The sets are factually minimalist during the run rather than a hypothetical barrier preventing performance.',
      'Concessive connectors contrast two evaluative aspects rather than sequencing dramatic acts chronologically.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'essai sur l\'art urbain : « Qualifier le street art de simple vandalisme, c\'est oublier que les fresques de quartier transforment souvent des murs gris en galeries ouvertes à ceux qui n\'entrent jamais au musée. » Quelle stratégie rhétorique l\'auteur emploie-t-il ?',
    answer: 'Il réfute un préjugé en soulignant une fonction sociale positive',
    distractors: [
      'Il cite des statistiques policières pour demander l\'interdiction des fresques',
      'Il compare défavorablement les artistes urbains aux peintres classiques',
      'Il adopte un ton purement neutre sans prendre position sur le débat',
    ],
    rationale: 'By naming the dismissive label (« simple vandalisme ») and immediately countering it with street art\'s democratic role as open-air neighborhood galleries, the author refutes a stereotype.',
    wrongReasons: [
      'The passage defends neighborhood murals instead of citing police data to ban urban painting.',
      'The author elevates murals as accessible galleries rather than ranking street artists below classical painters.',
      'Directly rejecting the vandalism label reveals a clear argumentative stance rather than detached neutrality.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Dans un article sur une exposition de photographie, on lit : « L\'artiste joue habilement sur le clair-obscur pour donner à des scènes banales une intensité presque cinématographique. » Que met en valeur ce commentaire ?',
    answer: 'La maîtrise des contrastes entre ombre et lumière',
    distractors: [
      'L\'utilisation exclusive de couleurs fluo saturées sans aucune ombre',
      'Le choix de photographier uniquement des plateaux de cinéma célèbres',
      'L\'absence totale de cadrage réfléchi dans la composition des images',
    ],
    rationale: '« Le clair-obscur » refers to dramatic contrasts of light and shadow, which the photographer uses skillfully to infuse everyday scenes with cinematic intensity.',
    wrongReasons: [
      'Chiaroscuro depends on deep light-and-shadow interplay rather than flat neon colors without shadows.',
      'The excerpt specifies ordinary everyday scenes (« scènes banales ») rendered cinematically, not literal film sets.',
      'Describing the artist\'s technique as skillful (« habilement ») affirms deliberate artistic composition.',
    ],
  },

  // ===================== UNIT 4: HOW SCIENCE AND TECHNOLOGY AFFECT OUR LIVES (37 items) =====================
  // Topic 4.1 (6 items): Digital Communication, Social Media, and Information Literacy
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Dans les lycées français, la Semaine de la presse et des médias apprend aux élèves à vérifier la source d\'une infox avant de la relayer sur leurs réseaux sociaux. » Que désigne le terme officiel « infox » ?',
    answer: 'Une fausse nouvelle diffusée volontairement pour tromper',
    distractors: [
      'Un logiciel officiel permettant de corriger l\'orthographe des devoirs',
      'Un abonnement gratuit aux quotidiens nationaux offert aux lycéens',
      'Une rubrique scientifique vérifiée par plusieurs chercheurs indépendants',
    ],
    rationale: 'Coined from « information » and « intoxication », « infox » is the official French term for fake news or deliberate disinformation spread to mislead readers.',
    wrongReasons: [
      'Spell-checking software has nothing to do with verifying deceptive news claims on social networks.',
      'Press Week promotes media literacy rather than defining « infox » as a free newspaper subscription.',
      'Peer-reviewed science columns exemplify verified journalism, the exact opposite of deceptive « infox ».',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'éditorial : « Les algorithmes de recommandation nous enferment volontiers dans des bulles de filtres où chaque clic confirme nos certitudes au lieu d\'éveiller notre esprit critique. » Quel danger l\'éditorialiste dénonce-t-il ?',
    answer: 'L\'appauvrissement du débat par l\'exposition à des avis identiques',
    distractors: [
      'La lenteur excessive des connexions mobiles dans les centres-villes',
      'L\'impossibilité technique de commenter un article en langue française',
      'La disparition complète des moteurs de recherche sur les ordinateurs',
    ],
    rationale: 'Filter bubbles (« bulles de filtres ») repeatedly feed users viewpoints matching their existing biases, eroding critical thinking and exposure to diverse perspectives.',
    wrongReasons: [
      'The editorial critiques algorithmic echo chambers rather than mobile network bandwidth speeds in cities.',
      'Commenting features remain widespread; the concern is how recommendation engines curate homogeneous feeds.',
      'Search engines still operate normally; the problem is personalized algorithmic reinforcement of existing beliefs.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « En France, le "droit à la déconnexion" inscrit dans le Code du travail autorise les salariés à ne pas répondre aux courriels professionnels en dehors de leurs horaires de travail. » Quel objectif poursuit cette loi ?',
    answer: 'Protéger le temps de repos face à l\'hyperconnexion numérique',
    distractors: [
      'Interdire l\'utilisation des courriels internes pendant la journée au bureau',
      'Supprimer tous les postes de télétravail dans les entreprises françaises',
      'Obliger les employés à acheter deux téléphones distincts à leurs frais',
    ],
    rationale: 'France\'s statutory « droit à la déconnexion » safeguards workers\' personal rest and mental health by curbing expectations of round-the-clock email availability after hours.',
    wrongReasons: [
      'Work emails remain standard during business hours; the law specifically protects off-duty evening and weekend time.',
      'Remote work continues legally alongside right-to-disconnect boundaries rather than being abolished.',
      'The law governs employer communication expectations rather than forcing staff to buy extra personal phones.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Belgique) : « Si le smartphone rapproche instantanément des amis séparés par un océan, il fragilise parfois la conversation en face-à-face lorsque l\'écran capte toute l\'attention à table. » Quelle nuance l\'auteur met-il en lumière ?',
    answer: 'Un même outil peut relier à distance tout en isolant de près',
    distractors: [
      'Les téléphones portables empêchent toute communication internationale rapide',
      'Les familles belges ont banni Internet de l\'ensemble des logements privés',
      'Les conversations numériques remplacent avantageusement toute rencontre réelle',
    ],
    rationale: 'Introduced by the contrastive « Si ... », the sentence highlights the paradox of smartphones: bridging long distances effortlessly while distracting from immediate in-person presence.',
    wrongReasons: [
      'The opening clause explicitly acknowledges that smartphones connect distant friends across oceans instantaneously.',
      'The excerpt reflects on table etiquette rather than claiming Belgian households have outlawed home Internet.',
      'Warning that screens weaken face-to-face talk contradicts any claim that digital chat fully improves on presence.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « Avant de partager un graphique alarmant sur les réseaux, trois réflexes s\'imposent : identifier l\'auteur, recouper l\'information avec deux médias fiables et vérifier la date de publication. » Que signifie « recouper l\'information » ?',
    answer: 'Comparer plusieurs sources indépendantes pour confirmer un fait',
    distractors: [
      'Supprimer les légendes d\'un graphique afin de le rendre plus court',
      'Copier un message viral dans le plus grand nombre de groupes possible',
      'Traduire automatiquement un titre sans lire le contenu de l\'article',
    ],
    rationale: 'In journalism and media literacy, « recouper l\'information » means cross-checking a claim against multiple independent, reliable sources before trusting or sharing it.',
    wrongReasons: [
      'Removing chart labels would distort context rather than verifying factual accuracy across sources.',
      'Spreading viral posts unverified is the exact irresponsible habit the three-step guide warns against.',
      'Translating headlines blindly without reading or checking sources undermines rather than supports verification.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « L\'adoption de la loi sur la protection des renseignements personnels oblige les plateformes à obtenir un consentement clair avant de collecter les données de navigation des citoyens. » Quel principe démocratique cette législation renforce-t-elle ?',
    answer: 'La maîtrise par les usagers de leur vie privée numérique',
    distractors: [
      'La vente libre et anonyme des historiques de recherche sans autorisation',
      'L\'obligation pour chaque internaute de publier son adresse réelle en ligne',
      'La censure préalable de tous les blogs universitaires indépendants',
    ],
    rationale: 'Requiring explicit informed consent before gathering browsing data empowers citizens to control their personal digital privacy rather than surrendering it silently.',
    wrongReasons: [
      'The law restricts unauthorized data harvesting instead of enabling unrestricted sale of browsing histories.',
      'Privacy legislation protects personal identifying details rather than forcing users to expose home addresses.',
      'Consent rules regulate commercial data collection rather than censoring academic blogs or public speech.',
    ],
  },

  // Topic 4.2 (6 items): Access to Technology and Bridging the Digital Divide (Fracture numérique)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « La dématérialisation rapide des démarches administratives accentue la fracture numérique pour les personnes âgées et les habitants des zones rurales mal desservies en fibre optique. » Quel double obstacle le texte décrit-il ?',
    answer: 'L\'accès inégal au réseau et la maîtrise variable des outils numériques',
    distractors: [
      'Le refus généralisé des municipalités d\'utiliser des ordinateurs modernes',
      'Le coût nul des abonnements Internet dans toutes les campagnes isolées',
      'La disparition complète des services publics dans les grandes métropoles',
    ],
    rationale: 'Moving government paperwork online (« dématérialisation ») creates a dual divide: limited broadband infrastructure in rural areas and digital-literacy barriers for many seniors.',
    wrongReasons: [
      'Government offices are digitizing rapidly, which is precisely what strains under-connected citizens.',
      'Rural residents face inadequate fiber infrastructure rather than universal free high-speed broadband.',
      'The excerpt focuses on rural and senior access barriers rather than claiming urban public services vanished.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France) : « Dans les villages isolés, les maisons France Services mettent à disposition des ordinateurs et des conseillers humains pour accompagner les citoyens dans leurs démarches en ligne. » Quelle philosophie d\'inclusion ce dispositif incarne-t-il ?',
    answer: 'Associer équipements connectés et accompagnement humain de proximité',
    distractors: [
      'Remplacer tous les agents locaux par des bornes entièrement automatisées',
      'Exiger que chaque habitant paie un prestataire privé pour déclarer ses impôts',
      'Réserver l\'accès aux ordinateurs publics aux seuls étudiants en informatique',
    ],
    rationale: 'Pairing connected computers with in-person human advisors (« conseillers humains ») shows that bridging the digital divide requires empathetic human mediation, not hardware alone.',
    wrongReasons: [
      'The defining strength of France Services centers is keeping trained human advisors available on site.',
      'These public centers assist citizens free of charge rather than outsourcing paperwork to paid private brokers.',
      'Centers welcome all residents needing administrative help rather than restricting computers to tech students.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Sénégal et Côte d\'Ivoire) : « Grâce au paiement mobile par téléphone simple, des millions de commerçants et d\'agriculteurs sans compte bancaire traditionnel transfèrent de l\'argent de façon sûre et immédiate. » Quel impact économique cette innovation entraîne-t-elle ?',
    answer: 'L\'inclusion financière rapide de populations auparavant non bancarisées',
    distractors: [
      'L\'obligation d\'acheter un ordinateur portable coûteux pour vendre au marché',
      'La fermeture immédiate de tous les marchés agricoles de proximité',
      'L\'interdiction d\'utiliser la monnaie locale dans les transactions quotidiennes',
    ],
    rationale: 'Mobile money on basic handsets allows previously unbanked merchants and farmers to send and receive secure payments instantaneously, accelerating grassroots financial inclusion.',
    wrongReasons: [
      'The excerpt highlights simple mobile phones (« téléphone simple ») rather than expensive laptop computers.',
      'Mobile payments make local market transactions safer and faster rather than shutting down local markets.',
      'Mobile transfers operate directly in local currency rather than banning everyday local currency transactions.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Pour réduire les inégalités scolaires, la région prête un ordinateur reconditionné aux lycéens boursiers et équipe les médiathèques de points Wi-Fi gratuits. » Que signifie un « ordinateur reconditionné » ?',
    answer: 'Un appareil d\'occasion vérifié et remis à neuf',
    distractors: [
      'Un modèle jetable impossible à réparer après la première année',
      'Une tablette dépourvue de clavier ne pouvant jamais se connecter au réseau',
      'Un équipement neuf importé spécialement pour les laboratoires privés',
    ],
    rationale: '« Reconditionné » means refurbished: a previously used computer professionally inspected, repaired, and restored so it serves scholarship students reliably and sustainably.',
    wrongReasons: [
      'Refurbishing extends device lifespan sustainably, the exact opposite of a single-year disposable machine.',
      'The program lends full refurbished computers paired with Wi-Fi access rather than offline keyboardless tablets.',
      'Refurbished equipment reuses existing hardware for public students rather than buying brand-new private lab gear.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Haïti et Afrique francophone) : « Des bibliothèques numériques solaires hors ligne permettent aux écoles rurales sans électricité stable de consulter des milliers de manuels et d\'encyclopédies en français. » En quoi cette solution est-elle adaptée au terrain ?',
    answer: 'Elle contourne les limites d\'électricité et de réseau tout en élargissant l\'accès au savoir',
    distractors: [
      'Elle dépend d\'une ligne fibre optique permanente à très haut débit dans chaque classe',
      'Elle remplace entièrement les enseignants locaux par des vidéos diffusées en direct',
      'Elle exige que chaque famille finance un abonnement mensuel en devises étrangères',
    ],
    rationale: 'Solar-powered offline digital libraries overcome unreliable electrical grids and missing broadband while giving rural Francophone classrooms rich access to textbooks and encyclopedias.',
    wrongReasons: [
      'Working offline on solar power is specifically designed to function without permanent high-speed fiber lines.',
      'Digital libraries provide reference materials that support teachers rather than replacing local educators with livestreams.',
      'Shared school libraries eliminate expensive individual family subscriptions rather than charging foreign-currency fees.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Canada francophone) : « L\'accès à des contenus éducatifs et à des interfaces logicielles en français est essentiel pour que les minorités francophones profitent pleinement de l\'économie numérique sans s\'assimiler. » Quelle dimension de la fracture numérique est soulignée ?',
    answer: 'La disponibilité linguistique des ressources numériques',
    distractors: [
      'Le prix élevé des claviers fabriqués en Amérique du Nord',
      'L\'interdiction d\'installer des logiciels éducatifs dans les collèges bilingues',
      'Le manque d\'intérêt des jeunes francophones pour les métiers technologiques',
    ],
    rationale: 'Beyond hardware and broadband, ensuring software interfaces and educational resources exist in French addresses the linguistic dimension of digital equity for minority communities.',
    wrongReasons: [
      'The passage discusses French-language software and content availability rather than keyboard manufacturing prices.',
      'Bilingual schools actively deploy educational software; the issue is ensuring high-quality French versions exist.',
      'Demanding French tech resources reflects strong youth engagement in digital fields rather than disinterest.',
    ],
  },

  // Topic 4.3 (6 items): Medical Innovations, Telemedicine, and Public Health Research
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Dans les déserts médicaux de province, les cabines de téléconsultation installées en pharmacie permettent d\'obtenir un avis médical rapide sans parcourir cinquante kilomètres. » Quel problème concret ce service soulage-t-il ?',
    answer: 'L\'éloignement géographique des médecins dans les zones sous-dotées',
    distractors: [
      'La surabondance de spécialistes hospitaliers dans les petits villages ruraux',
      'L\'impossibilité pour les pharmacies de délivrer des médicaments sur ordonnance',
      'Le refus des patients citadins d\'utiliser une carte d\'assurance maladie',
    ],
    rationale: 'Teleconsultation booths in local pharmacies help residents in under-served « déserts médicaux » reach a physician quickly without traveling long distances.',
    wrongReasons: [
      '« Déserts médicaux » specifically refers to a shortage of doctors in rural areas rather than an oversupply.',
      'Pharmacies continue dispensing prescriptions normally and expand care by hosting remote consultation booths.',
      'The initiative addresses rural geographic distance rather than urban patients rejecting health insurance cards.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « L\'Institut Pasteur, fondé à Paris en 1887, coordonne aujourd\'hui un réseau international de laboratoires présents de Dakar à Phnom Penh pour surveiller les maladies infectieuses émergentes. » Quelle valeur scientifique ce réseau illustre-t-il ?',
    answer: 'La coopération internationale au service de la santé publique',
    distractors: [
      'La privatisation secrète de toutes les découvertes sur les vaccins humains',
      'La limitation des recherches médicales aux seules maladies climatiques froides',
      'La concurrence fermée empêchant le partage de données entre chercheurs',
    ],
    rationale: 'Operating collaborative laboratories from Paris to Dakar and Phnom Penh exemplifies international scientific cooperation to detect and counter emerging infectious diseases.',
    wrongReasons: [
      'Institut Pasteur is a nonprofit public-health foundation rather than a secretive private commercial monopoly.',
      'Working in Dakar and Phnom Penh specifically encompasses tropical and global infectious diseases beyond cold climates.',
      'Coordinating an international surveillance network prioritizes scientific data sharing over closed isolation.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Suisse) : « Les capteurs portables connectés aident les patients diabétiques à suivre leur glycémie en continu, mais les médecins rappellent que l\'appareil ne remplace jamais l\'écoute clinique. » Quelle limite les praticiens soulignent-ils ?',
    answer: 'La technologie soutient le suivi sans se substituer à la relation humaine',
    distractors: [
      'Les capteurs portables fournissent des mesures systématiquement fausses',
      'Les patients diabétiques ne doivent jamais consulter leurs propres données',
      'Les hôpitaux suisses interdisent tout dispositif médical connecté à domicile',
    ],
    rationale: 'Continuous glucose sensors improve daily monitoring, yet physicians stress that technology complements rather than replaces attentive human clinical care (« l\'écoute clinique »).',
    wrongReasons: [
      'The passage affirms that wearable sensors genuinely help patients track blood sugar rather than calling them inaccurate.',
      'Enabling patients to monitor their own glucose continuously is presented as a positive medical advance.',
      'Swiss clinicians integrate connected monitoring devices while emphasizing ongoing personal medical consultations.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France) : « L\'espace numérique "Mon espace santé" regroupe les ordonnances, vaccins et comptes rendus d\'examens afin d\'éviter les doublons coûteux entre spécialistes. » Quel bénéfice principal ce carnet médical numérique apporte-t-il ?',
    answer: 'Une meilleure coordination des soins entre professionnels de santé',
    distractors: [
      'La publication ouverte du dossier médical de chaque citoyen sur Internet',
      'La suppression obligatoire des consultations en personne chez le généraliste',
      'L\'augmentation délibérée du nombre de radiographies répétées chaque mois',
    ],
    rationale: 'Centralizing prescriptions, vaccines, and test reports enables specialists to coordinate treatment seamlessly and avoid unnecessary duplicate diagnostic tests.',
    wrongReasons: [
      'Health records are strictly confidential and patient-controlled rather than published publicly on the open web.',
      'Digital health records support in-person physician visits instead of abolishing general-practitioner appointments.',
      'The system explicitly aims to eliminate costly duplicate tests (« éviter les doublons ») rather than multiply them.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un article scientifique, on lit : « Avant toute mise sur le marché, un nouveau traitement traverse plusieurs phases d\'essais cliniques destinées à évaluer son efficacité et ses effets secondaires. » Pourquoi ces essais sont-ils indispensables ?',
    answer: 'Pour garantir la sécurité des patients et prouver le bénéfice réel',
    distractors: [
      'Pour retarder volontairement la vente des médicaments déjà anciens',
      'Pour permettre aux laboratoires de fixer un prix sans contrôle sanitaire',
      'Pour éviter d\'informer les médecins sur la posologie recommandée',
    ],
    rationale: 'Multi-phase clinical trials rigorously test both therapeutic efficacy (« efficacité ») and adverse side effects (« effets secondaires ») to protect patients before approval.',
    wrongReasons: [
      'Clinical trials apply to new treatments seeking approval rather than stalling established existing medications.',
      'Regulatory review enforces public-health safety standards rather than deregulating pharmaceutical pricing.',
      'Trial data directly establishes safe dosage guidelines for physicians instead of withholding prescribing details.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Rwanda et francophonie africaine) : « Des drones médicaux acheminent en quelques minutes des poches de sang vers des cliniques de montagne isolées lorsque les routes deviennent impraticables en saison des pluies. » Quel atout majeur cette innovation offre-t-elle ?',
    answer: 'Sauver des vies en surmontant les obstacles d\'infrastructure',
    distractors: [
      'Remplacer la construction d\'hôpitaux locaux par des livraisons postales ordinaires',
      'Limiter l\'accès aux transfusions aux seules grandes capitales côtières',
      'Supprimer le besoin de donneurs de sang volontaires dans le pays',
    ],
    rationale: 'Medical delivery drones bypass flooded mountain roads in minutes, bringing emergency blood supplies to remote clinics where delays could prove fatal.',
    wrongReasons: [
      'Drones supply existing rural clinics with urgent medical cargo rather than replacing local hospitals with regular mail.',
      'The technology specifically expands rapid transfusion access to remote mountain areas beyond coastal capitals.',
      'Drones solve emergency transport logistics while still relying completely on voluntary human blood donors.',
    ],
  },

  // Topic 4.4 (6 items): Artificial Intelligence, Automation, and Bioethical Boundaries
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « En France, le Comité consultatif national d\'éthique réunit médecins, juristes, philosophes et citoyens afin d\'encadrer les avancées biomédicales avant qu\'elles ne devancent la réflexion morale. » Quelle conviction guide cette institution ?',
    answer: 'Tout progrès technique mérite un débat éthique pluridisciplinaire',
    distractors: [
      'Toute découverte scientifique doit être appliquée sans aucun cadre légal',
      'Seuls les ingénieurs informatiques ont le droit d\'évaluer la médecine',
      'Les philosophes doivent interdire toute recherche sur les maladies rares',
    ],
    rationale: 'Bringing together doctors, legal experts, philosophers, and citizens reflects the Francophone bioethical principle that technical capability must be guided by broad moral deliberation.',
    wrongReasons: [
      'The ethics committee exists specifically to establish thoughtful legal and moral guardrails rather than unregulated use.',
      'Its multidisciplinary membership deliberately includes jurists, ethicists, and citizens beyond engineers alone.',
      'Ethical oversight guides responsible medical progress rather than banning research into rare diseases.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Si l\'intelligence artificielle accélère le dépistage de certaines tumeurs sur les radiographies, les hôpitaux rappellent que la décision diagnostique finale appartient toujours au médecin. » Pourquoi cette répartition des rôles est-elle jugée cruciale ?',
    answer: 'Elle préserve la responsabilité humaine et le jugement clinique',
    distractors: [
      'Elle empêche les logiciels d\'analyser des images médicales numériques',
      'Elle supprime toute formation spécialisée pour les futurs radiologues',
      'Elle transfère la responsabilité juridique entièrement aux patients',
    ],
    rationale: 'Keeping physicians responsible for the final diagnosis ensures clinical judgment, accountability, and ethical oversight remain human even when AI accelerates image screening.',
    wrongReasons: [
      'Hospitals actively use AI tools to assist scan screening rather than barring software from analyzing images.',
      'Human diagnostic oversight requires well-trained radiologists rather than eliminating medical specialization.',
      'Retaining physician authority keeps professional clinical responsibility with doctors rather than shifting it to patients.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Montréal) : « La Déclaration de Montréal pour un développement responsable de l\'IA insiste sur la transparence des algorithmes afin d\'éviter qu\'ils ne reproduisent des discriminations cachées. » Quel risque ce texte cherche-t-il à prévenir ?',
    answer: 'L\'amplification invisible de biais sociaux par des systèmes opaques',
    distractors: [
      'La traduction gratuite d\'articles scientifiques en langue française',
      'L\'utilisation des ordinateurs pour prévoir la météo régionale',
      'La réduction de la consommation électrique des centres de données',
    ],
    rationale: 'Demanding algorithmic transparency guards against opaque AI models trained on skewed historical data quietly perpetuating or amplifying social discrimination.',
    wrongReasons: [
      'Open scientific translation is a constructive tool rather than a hidden discriminatory hazard.',
      'Regional weather forecasting models do not pose the social-bias concerns addressed by the Montréal Declaration.',
      'Lowering data-center energy consumption is an environmental benefit rather than a discrimination risk.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un débat universitaire sur l\'IA générative, une professeure affirme : « Utiliser un outil numérique pour vérifier sa bibliographie est utile, mais lui déléguer sa pensée prive l\'étudiant de son autonomie intellectuelle. » Quelle distinction établit-elle ?',
    answer: 'Entre l\'assistance technique raisonnée et le remplacement de la réflexion',
    distractors: [
      'Entre les bibliothèques papier et les salles de sport universitaires',
      'Entre l\'interdiction totale des ordinateurs et l\'abandon des examens',
      'Entre la recherche historique et l\'apprentissage des langues étrangères',
    ],
    rationale: 'She contrasts constructive tool assistance (checking references) with outsourcing critical reasoning, warning that passive delegation erodes genuine intellectual autonomy.',
    wrongReasons: [
      'Her comparison focuses strictly on academic uses of generative AI rather than campus athletic facilities.',
      'She explicitly approves reasoned bibliography support rather than calling for a total computer ban.',
      'Her principle applies across all academic writing and critical thinking rather than opposing two subjects.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'article économique : « L\'automatisation transforme moins les métiers en les faisant disparaître qu\'en exigeant une formation continue pour accompagner la reconversion des salariés. » Quelle approche politique cette analyse favorise-t-elle ?',
    answer: 'Investir dans l\'apprentissage tout au long de la vie professionnelle',
    distractors: [
      'Supprimer tous les programmes publics de formation professionnelle adulte',
      'Interdire l\'installation de toute machine moderne dans les ateliers industriels',
      'Considérer qu\'un diplôme obtenu à vingt ans suffit pour toute une carrière',
    ],
    rationale: 'Framing automation as task transformation rather than pure job erasure points directly toward lifelong learning (« formation continue ») and worker reskilling policies.',
    wrongReasons: [
      'Cutting adult training programs would leave workers unprepared, contradicting the article\'s core recommendation.',
      'The analysis emphasizes worker adaptation through training rather than outlawing industrial modernization.',
      'Ongoing workplace transformation disproves the assumption that one early diploma remains sufficient forever.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « L\'Union européenne a adopté un règlement sur l\'intelligence artificielle qui classe les usages selon leur niveau de risque et interdit notamment la notation sociale des citoyens. » Quel principe ce cadre juridique illustre-t-il ?',
    answer: 'La primauté des droits fondamentaux sur la surveillance automatisée',
    distractors: [
      'La suppression complète de toute recherche européenne en informatique',
      'L\'obligation pour chaque mairie d\'installer des caméras biométriques',
      'L\'absence totale de règles applicables aux plateformes numériques',
    ],
    rationale: 'By tiering AI oversight by risk and prohibiting citizen social scoring (« notation sociale »), the EU AI Act prioritizes fundamental human rights over intrusive surveillance.',
    wrongReasons: [
      'Risk-based regulation permits low-risk innovation and research while strictly prohibiting harmful applications.',
      'Restricting biometric surveillance and banning social scoring works against mandatory municipal tracking cameras.',
      'Adopting binding risk categories creates clear legal guardrails rather than leaving platforms unregulated.',
    ],
  },

  // Topic 4.5 (6 items): Scientific Innovation, Renewable Engineering, and Everyday Mobility
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « En reliant Paris à Lyon en deux heures grâce à la traction électrique, le TGV a profondément réduit l\'usage de l\'avion sur les trajets intérieurs courts en France. » Quel avantage écologique ce mode de transport présente-t-il ?',
    answer: 'Des émissions de carbone nettement inférieures à l\'avion',
    distractors: [
      'Une durée de voyage trois fois plus longue que celle d\'un vol intérieur',
      'L\'abandon complet des gares ferroviaires situées en centre-ville',
      'La consommation exclusive de kérosène importé pour alimenter les rames',
    ],
    rationale: 'Electric high-speed rail (« TGV ») delivers competitive city-center travel times while producing dramatically lower carbon emissions than short-haul domestic flights.',
    wrongReasons: [
      'A two-hour rail link rivals or beats total airport travel time rather than tripling journey duration.',
      'TGV lines connect directly into downtown railway stations, preserving central urban accessibility.',
      'The excerpt explicitly specifies electric traction (« traction électrique ») rather than aviation kerosene.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « Alimenté à plus de 94 % par l\'hydroélectricité, le Québec accélère l\'électrification des autobus urbains et des traversiers afin de décarboner les déplacements quotidiens. » Pourquoi l\'électrification y est-elle particulièrement efficace ?',
    answer: 'Parce que l\'électricité produite provient déjà d\'une source renouvelable',
    distractors: [
      'Parce que la province interdit totalement la circulation hivernale des bus',
      'Parce que les barrages hydroélectriques fonctionnent grâce au charbon',
      'Parce que les habitants n\'utilisent jamais les transports en commun',
    ],
    rationale: 'Because over 94% of Québec\'s grid is clean hydroelectricity, switching buses and ferries to electric power achieves steep, immediate real-world carbon reductions.',
    wrongReasons: [
      'Québec operates extensive winter public transit fleets specifically engineered for cold northern climates.',
      'Hydroelectricity harnesses flowing water rather than burning coal to generate electrical power.',
      'Electrifying city buses and ferries directly reflects strong public reliance on shared transit services.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Maroc) : « Dans la région de Ouarzazate, la centrale solaire Noor stocke la chaleur dans des sels fondus afin de continuer à produire de l\'électricité plusieurs heures après le coucher du soleil. » Quel défi technique ce procédé surmonte-t-il ?',
    answer: 'L\'intermittence naturelle de l\'énergie solaire la nuit',
    distractors: [
      'Le manque chronique d\'ensoleillement dans le sud désertique du Maroc',
      'L\'impossibilité de raccorder une centrale solaire au réseau national',
      'L\'obligation de démonter les miroirs chaque soir avant la tombée de la nuit',
    ],
    rationale: 'Storing thermal heat in molten salts allows the Noor concentrated solar plant to keep generating power after sunset, directly solving solar energy\'s nighttime intermittency.',
    wrongReasons: [
      'Ouarzazate sits at the gateway to the Sahara, offering abundant sunshine rather than scarce solar radiation.',
      'The Noor complex feeds directly into Morocco\'s national electrical grid rather than remaining disconnected.',
      'Solar mirrors stay permanently mounted and track the sun automatically rather than being dismantled nightly.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « À Strasbourg, Nantes et Montréal, le déploiement combiné de tramways, de pistes cyclables protégées et de vélos en libre-service réduit la congestion automobile au centre-ville. » Quelle approche de mobilité urbaine ce modèle illustre-t-il ?',
    answer: 'L\'intermodalité douce offrant des alternatives fiables à la voiture',
    distractors: [
      'La construction d\'autoroutes urbaines à huit voies dans les quartiers piétons',
      'L\'interdiction légale d\'utiliser un vélo personnel sur les voies publiques',
      'La suppression des transports collectifs au profit exclusif des taxis',
    ],
    rationale: 'Integrating trams, protected bike lanes, and bike-sharing networks builds seamless multimodal urban mobility (« intermodalité ») that makes leaving the private car practical.',
    wrongReasons: [
      'Expanding transit and bike lanes intentionally reclaims street space from multi-lane downtown highways.',
      'Protected bike lanes encourage both personal bicycles and shared bikes rather than outlawing private cycling.',
      'Modern tramway investment expands collective public transit rather than replacing it with individual taxis.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Guyane française) : « Depuis le Centre spatial guyanais de Kourou, proche de l\'équateur, les fusées européennes bénéficient de la vitesse de rotation terrestre pour lancer des satellites d\'observation climatique. » Quel avantage géographique offre Kourou ?',
    answer: 'Une position équatoriale qui optimise l\'énergie nécessaire au lancement',
    distractors: [
      'Un climat polaire qui refroidit naturellement les moteurs des fusées',
      'Une altitude de cinq mille mètres au sommet d\'une chaîne montagneuse',
      'Une distance très courte permettant de relier Paris par train direct',
    ],
    rationale: 'Launching near the equator in French Guiana harnesses Earth\'s maximum rotational boost, improving fuel efficiency and payload capacity for European climate satellites.',
    wrongReasons: [
      'French Guiana has an equatorial tropical climate rather than polar cold temperatures.',
      'Kourou is a coastal launch base on the Atlantic shore rather than a five-thousand-meter mountain peak.',
      'French Guiana lies in South America across the Atlantic, with no direct railway link to Paris.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « En France, l\'indice de réparabilité affiché sur les smartphones et appareils électroménagers informe l\'acheteur sur la facilité de démonter l\'objet et d\'obtenir des pièces détachées. » Quel comportement cet outil encourage-t-il ?',
    answer: 'Lutter contre l\'obsolescence programmée par des choix durables',
    distractors: [
      'Remplacer systématiquement son téléphone tous les six mois sans le réparer',
      'Cacher aux consommateurs la provenance des pièces de rechange disponibles',
      'Interdire la vente d\'appareils électroniques dans les magasins de proximité',
    ],
    rationale: 'Displaying a mandatory repairability score (« indice de réparabilité ») empowers shoppers to favor durable, repairable electronics and pushes manufacturers away from planned obsolescence.',
    wrongReasons: [
      'The score aims to lengthen device lifespans through repair rather than accelerating twice-yearly replacement.',
      'The label explicitly increases transparency about spare parts availability instead of hiding information.',
      'Neighborhood stores continue selling electronics freely as long as products display their repairability rating.',
    ],
  },

  // Topic 4.6 (7 items): Interpreting Quantitative Tables, Discourse Markers, and Technical Vocabulary
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Tableau décrit (Enquête numérique, 2025) — Usage quotidien d\'Internet pour s\'informer par tranche d\'âge : 18–29 ans : 88 % ; 30–49 ans : 81 % ; 50–69 ans : 66 % ; 70 ans et plus : 42 %. Quelle affirmation reflète fidèlement ces données ?',
    answer: 'L\'usage quotidien diminue nettement avec l\'âge tout en restant notable chez les aînés',
    distractors: [
      'Plus de la moitié des personnes de 70 ans et plus lisent la presse en ligne chaque jour',
      'Les 30–49 ans consultent Internet plus fréquemment que les 18–29 ans',
      'Les personnes de 50–69 ans n\'utilisent pratiquement jamais Internet pour s\'informer',
    ],
    rationale: 'Daily online news use declines steadily from 88% (18–29) down to 42% (70+), yet 42% still represents a substantial share—over two-fifths—of older adults.',
    wrongReasons: [
      'At 42%, seniors aged 70+ remain below the 50% halfway mark rather than exceeding half.',
      'The 30–49 group stands at 81%, which is seven percentage points below the 88% rate for 18–29.',
      'Two-thirds (66%) of adults aged 50–69 use the Internet daily for news, far from practically never.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un rapport scientifique : « Les batteries lithium-ion améliorent l\'autonomie des véhicules ; en revanche, leur recyclage exige encore des filières industrielles spécialisées. » Quelle fonction remplit « en revanche » ?',
    answer: 'Introduire un contraste ou une contrepartie importante',
    distractors: [
      'Ajouter un deuxième exemple confirmant exactement le même avantage',
      'Exprimer un souhait personnel de vengeance contre les fabricants',
      'Indiquer que la seconde phrase résume brièvement la première',
    ],
    rationale: 'The discourse marker « en revanche » (by contrast / on the other hand) pivots from a clear benefit—longer vehicle range—to an important counterweight regarding recycling.',
    wrongReasons: [
      '« En revanche » introduces a contrasting limitation rather than stacking another identical positive example.',
      'Unlike the noun « revanche » (revenge), the connector « en revanche » carries zero tone of personal vengeance.',
      'The second clause introduces a new industrial challenge rather than summarizing the battery-range advantage.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans un article sur l\'énergie éolienne : « Faute d\'un stockage suffisant, une partie de l\'électricité produite lors des pics de vent reste parfois sous-utilisée. » Que signifie l\'expression « Faute de » ?',
    answer: 'À cause du manque de',
    distractors: [
      'Grâce à l\'abondance exceptionnelle de',
      'Malgré la présence constante de',
      'Dans le but précis de créer',
    ],
    rationale: '« Faute de » means "for lack of" or "due to insufficient", directly explaining the causal link between missing storage capacity and wasted wind-power surpluses.',
    wrongReasons: [
      '« Faute de » signals a deficit or absence rather than an exceptional abundance of storage.',
      'The phrase expresses a causal shortage rather than a concessive contrast like « malgré ».',
      'The clause identifies the current technical bottleneck rather than expressing a future goal.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Tableau décrit (Transports urbains, Lyon) — Part des déplacements domicile-travail : Voiture individuelle : 44 % (2015) → 35 % (2025) ; Transports en commun : 36 % → 42 % ; Vélo et marche : 20 % → 23 %. Quelle tendance majeure ressort du tableau ?',
    answer: 'Un recul de la voiture au profit des transports collectifs et actifs',
    distractors: [
      'Une hausse continue de l\'usage de la voiture individuelle sur dix ans',
      'Une chute brutale de la marche et du vélo entre 2015 et 2025',
      'La disparition complète des trajets effectués en voiture individuelle',
    ],
    rationale: 'Solo car commuting dropped 9 points (44% to 35%) while public transit rose 6 points (36% to 42%) and walking/cycling grew 3 points (20% to 23%).',
    wrongReasons: [
      'Individual car commuting decreased from 44% to 35% rather than climbing over the decade.',
      'Walking and cycling actually rose from 20% to 23% rather than experiencing a sharp decline.',
      'At 35% in 2025, private cars still account for more than one-third of commutes rather than disappearing.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait d\'un guide informatique officiel (OQLF, Québec) : « Pour protéger votre compte, activez la double authentification et évitez d\'ouvrir tout courriel d\'hameçonnage. » Que désigne le terme français « hameçonnage » ?',
    answer: 'Une fraude en ligne visant à soutirer des identifiants personnels',
    distractors: [
      'Une méthode légale pour sauvegarder ses photos dans le nuage',
      'Une mise à jour automatique destinée à accélérer le navigateur web',
      'Un forum sportif consacré aux techniques modernes de pêche en rivière',
    ],
    rationale: '« Hameçonnage » (from « hameçon », fishhook) is the official French equivalent of "phishing"—deceptive emails or messages attempting to steal passwords or personal data.',
    wrongReasons: [
      'Cloud photo backup is a legitimate storage feature rather than a deceptive account-theft attack.',
      'Browser speed updates improve performance rather than posing a security threat requiring caution.',
      'Although derived metaphorically from a fishhook, the cybersecurity term refers to online fraud rather than fishing.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Extrait scientifique : « Or, les mesures satellitaires montrent que la fonte des glaciers alpins s\'est accélérée deux fois plus vite que prévu au cours de la dernière décennie. » Quel rôle joue le connecteur « Or » en début de phrase ?',
    answer: 'Introduire un fait décisif qui nuance ou contredit une attente antérieure',
    distractors: [
      'Énumérer une simple liste chronologique d\'événements sans lien logique',
      'Conclure définitivement un paragraphe par un synonyme de « donc »',
      'Formuler une hypothèse imaginaire que les données ne confirment pas',
    ],
    rationale: 'In formal French argumentation, « Or » introduces a crucial factual premise—often unexpected or contrasting with prior assumptions—that advances the logical deduction.',
    wrongReasons: [
      '« Or » signals an analytical logical turn rather than a neutral chronological list of unrelated events.',
      'Unlike « donc » (therefore), « or » presents a pivotal premise rather than drawing the final conclusion.',
      'Satellite measurements represent observed empirical evidence rather than an unverified imaginary hypothesis.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Tableau décrit (Télémédecine, 2024) — Satisfaction des patients : Gain de temps : 84 % ; Facilité de prise de rendez-vous : 79 % ; Préférence pour la consultation en personne lors d\'un examen complexe : 88 %. Quelle synthèse fidèle un rédacteur doit-il tirer ?',
    answer: 'La télémédecine est appréciée pour sa praticité mais jugée complémentaire au suivi réel',
    distractors: [
      'Les patients rejettent massivement la télémédecine à cause de la lenteur des rendez-vous',
      'Près de neuf patients sur dix souhaitent remplacer tous les examens complexes par la vidéo',
      'Aucun patient ne reconnaît le moindre avantage pratique aux consultations à distance',
    ],
    rationale: 'High marks for time savings (84%) and scheduling ease (79%) alongside 88% preference for in-person complex exams show patients view telemedicine as a practical complement, not a full replacement.',
    wrongReasons: [
      'Seventy-nine percent praised scheduling ease, directly contradicting claims that patients reject slow booking.',
      'The 88% figure actually prefers in-person visits for complex exams rather than wanting video to replace them.',
      'Over four-fifths of respondents specifically cited time savings and easy booking as clear practical benefits.',
    ],
  },
];

module.exports = { FRENCH_ITEMS_U3_U4 };

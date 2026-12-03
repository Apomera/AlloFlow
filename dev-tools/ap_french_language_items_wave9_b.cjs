#!/usr/bin/env node
'use strict';

// AP French Language and Culture Wave 9 Deepening Items Part B (60 original UTF-8 French items):
// Unit 4 (Science & Technology):            20 items (4.1:4, 4.2:3, 4.3:3, 4.4:4, 4.5:3, 4.6:3)
// Unit 5 (Quality of Life & Society):       20 items (5.1:4, 5.2:3, 5.3:4, 5.4:3, 5.5:3, 5.6:3)
// Unit 6 (Global & Environmental Challenges): 20 items (6.1:4, 6.2:3, 6.3:4, 6.4:3, 6.5:3, 6.6:3)

const FRENCH_ITEMS_WAVE9_B = [
  // ==================== UNIT 4: SCIENCE & TECHNOLOGY (20) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Atelier d’éducation aux médias (France) : « Pendant la Semaine de la presse à l’école, les lycéens comparent trois articles sur le même fait pour distinguer l’information vérifiée de la rumeur virale. » Quelle compétence développent-ils ?',
    answer: 'L’esprit critique et la vérification rigoureuse des sources d’information',
    distractors: [
      'L’habitude de partager instantanément tout titre sensationnaliste sans le lire',
      'La mémorisation passive d’un seul fil d’actualité sans jamais le questionner',
      'La création de fausses nouvelles destinées à tromper les camarades de classe',
    ],
    rationale: 'Croiser plusieurs sources journalistiques apprend aux élèves à repérer les faits sourcés, les biais éditoriaux et les rumeurs non vérifiées circulant en ligne.',
    wrongReasons: [
      'l’atelier enseigne justement à freiner le partage impulsif pour vérifier les faits.',
      'comparer trois articles développe l’analyse plurielle plutôt que la lecture passive unique.',
      'l’objectif pédagogique consiste à déjouer la désinformation, jamais à la produire.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Billet numérique (Québec) : « Nos téléphones nous relient à l’autre bout de la planète en une seconde, mais il arrive qu’à table nous oubliions la personne assise en face de nous. » Quelle ironie souligne le billet ?',
    answer: 'L’hyperconnexion lointaine peut paradoxalement affaiblir la présence relationnelle proche',
    distractors: [
      'Les téléphones portables sont incapables d’envoyer des messages à l’étranger',
      'Les repas en famille sont devenus beaucoup plus longs grâce aux notifications',
      'Les appareils numériques rapprochent automatiquement les convives silencieux',
    ],
    rationale: 'L’auteur met en évidence le paradoxe contemporain d’outils conçus pour communiquer à grande distance mais capables de distraire de l’écoute attentive en face à face.',
    wrongReasons: [
      'le billet reconnaît d’emblée la prouesse instantanée de la connexion planétaire.',
      'il critique la distraction à table plutôt que de célébrer l’effet des notifications.',
      'le texte déplore au contraire l’oubli de la personne assise juste en face.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Notice RGPD (Union européenne / France) : « Le Règlement général sur la protection des données donne à chaque citoyen le droit d’accéder aux données collectées sur lui et d’en demander l’effacement. » Que protège ce cadre ?',
    answer: 'La souveraineté personnelle et la transparence sur l’usage des données numériques',
    distractors: [
      'La vente libre et secrète des historiques privés sans consentement des usagers',
      'L’obligation de publier son adresse personnelle sur tous les réseaux sociaux',
      'La suppression complète du droit de corriger des informations inexactes',
    ],
    rationale: 'Le RGPD encadre la collecte numérique en imposant le consentement éclairé, l’accès transparent et le « droit à l’oubli » pour chaque résident européen.',
    wrongReasons: [
      'le règlement vise précisément à interdire l’exploitation opaque sans consentement.',
      'il protège la vie privée loin d’obliger à exposer ses coordonnées publiques.',
      'le droit de rectification et d’effacement est au cœur même de ce cadre juridique.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Enquête jeunesse (Belgique) : 71 % des lycéens s’informent d’abord via de courtes vidéos verticales, mais seulement 24 % vérifient qui finance ou produit la chaîne. Quel risque principal ressort ?',
    answer: 'Une vulnérabilité accrue face aux contenus biaisés ou sponsorisés déguisés en actualité',
    distractors: [
      'Les jeunes Belges ne regardent jamais de vidéos sur leurs téléphones mobiles',
      'La grande majorité des élèves réalise des audits financiers sur chaque créateur',
      'Les vidéos courtes garantissent automatiquement une objectivité journalistique totale',
    ],
    rationale: 'Consommer massivement l’actualité sur des formats rapides (71 %) tout en vérifiant rarement la source ou son financement (24 %) expose directement à la manipulation informationnelle.',
    wrongReasons: [
      'plus de sept élèves sur dix s’informent prioritairement par ce format vidéo.',
      'seul un quart vérifie l’origine et le financement des chaînes suivies.',
      'la brièveté visuelle privilégie souvent l’émotion plutôt que la nuance vérifiée.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage local (France rurale) : « Avec la dématérialisation des démarches fiscales et médicales, les conseillers numériques des maisons France Services accompagnent les seniors qui n’ont ni fibre ni ordinateur. » Quel problème social combat ce dispositif ?',
    answer: 'L’illectronisme et l’exclusion administrative liés à la fracture numérique',
    distractors: [
      'L’excès de temps passé par les retraités sur les jeux vidéo compétitifs',
      'Le refus de l’administration d’utiliser le moindre service numérique moderne',
      'La disparition des démarches en ligne dans les grandes métropoles françaises',
    ],
    rationale: 'Lorsque les services publics passent au tout-numérique, un accompagnement humain de proximité reste indispensable pour éviter que les personnes isolées ou non équipées perdent accès à leurs droits.',
    wrongReasons: [
      'le reportage décrit le manque d’équipement et de maîtrise numérique, non l’excès de jeu.',
      'au contraire, c’est la généralisation de la dématérialisation qui crée ce besoin d’aide.',
      'les démarches en ligne se développent partout, exigeant des médiateurs inclusifs.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Initiative éducative (Afrique francophone) : « Des bibliothèques solaires hors ligne ("box éducatives") diffusent manuels, encyclopédies et cours de sciences par Wi-Fi local dans des écoles sans connexion internet permanente. » Quelle qualité distingue cette solution ?',
    answer: 'Une innovation frugale et adaptée qui surmonte l’absence de réseau haut débit',
    distractors: [
      'Une technologie coûteuse exigeant une ligne de fibre optique dans chaque salle',
      'Un projet excluant les matières scientifiques des écoles rurales africaines',
      'Un système fonctionnant uniquement durant la nuit dans les capitales',
    ],
    rationale: 'Combiner énergie solaire et serveur Wi-Fi local hors ligne illustre l’ingéniosité frugale permettant d’élargir l’accès au savoir malgré des contraintes d’infrastructure.',
    wrongReasons: [
      'tout l’intérêt du dispositif est de fonctionner hors ligne sans dépendre de la fibre.',
      'les cours de sciences et encyclopédies font explicitement partie des contenus embarqués.',
      'l’alimentation solaire autonome cible précisément les écoles rurales de jour.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Enquête associative (Montréal) : « Le don d’ordinateurs reconditionnés par des ateliers d’insertion réduit à la fois les déchets électroniques et les inégalités scolaires entre foyers. » Quel double bénéfice est mis en avant ?',
    answer: 'Écologie circulaire et équité numérique éducative',
    distractors: [
      'Accélération de l’obsolescence programmée et hausse des déchets toxiques',
      'Remplacement des enseignants par des machines reconditionnées sans suivi',
      'Vente de matériel neuf à prix majoré aux familles étudiantes modestes',
    ],
    rationale: 'Reconditionner des ordinateurs prolonge la durée de vie des appareils tout en équipant des familles modestes et en créant des parcours d’insertion technique.',
    wrongReasons: [
      'le reconditionnement combat l’obsolescence et réduit les déchets électroniques.',
      'l’ordinateur soutient le travail scolaire des élèves sans remplacer le corps enseignant.',
      'l’initiative repose sur le don solidaire plutôt que sur des ventes majorées.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article scientifique (Institut Pasteur / Paris) : « Le partage rapide des séquences génomiques entre laboratoires internationaux a accéléré la mise au point de diagnostics fiables face aux maladies émergentes. » Quel moteur de progrès est souligné ?',
    answer: 'La coopération scientifique ouverte par-delà les frontières nationales',
    distractors: [
      'Le secret absolu empêchant les chercheurs d’échanger leurs résultats génétiques',
      'L’abandon des essais cliniques rigoureux au profit de simples suppositions',
      'La réduction des budgets dédiés à la recherche biomédicale publique',
    ],
    rationale: 'L’article montre que la mise en commun rapide des données génomiques entre équipes mondiales permet de réagir plus vite et plus sûrement aux menaces sanitaires.',
    wrongReasons: [
      'le progrès vient justement du partage international ouvert, opposé au secret.',
      'des diagnostics fiables reposent sur la validation scientifique, jamais sur des suppositions.',
      'la recherche publique internationale apparaît ici comme une ressource vitale à soutenir.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage médical (Dakar / Québec) : « Les cabines de téléconsultation équipées d’un stéthoscope connecté permettent un premier bilan rapide en zone isolée, sans toutefois remplacer l’examen physique en cas d’urgence grave. » Quelle vision adopte le reportage ?',
    answer: 'Une évaluation équilibrée reconnaissant l’utilité et les limites cliniques de la télémédecine',
    distractors: [
      'L’idée que les cabines connectées rendent tous les hôpitaux complètement inutiles',
      'Le rejet total des outils médicaux numériques dans les régions rurales',
      'La promesse que la télémédecine opère les urgences chirurgicales à distance',
    ],
    rationale: 'Le connecteur « sans toutefois » nuance l’innovation : la téléconsultation améliore l’accès au premier bilan en désert médical, mais la prise en charge physique reste irremplaçable dans les urgences.',
    wrongReasons: [
      'le texte précise clairement que les urgences graves nécessitent toujours un examen physique.',
      'il souligne au contraire l’intérêt concret du premier bilan rapide en zone isolée.',
      'aucune promesse chirurgicale à distance n’est formulée dans ce bilan mesuré.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Note de recherche (Genève) : « Les vaccins thermostables capables de résister plusieurs jours sans chaîne du froid lourde facilitent grandement la vaccination dans les régions chaudes éloignées. » Quel obstacle logistique surmontent-ils ?',
    answer: 'La dépendance stricte aux congélateurs continus dans les zones rurales isolées',
    distractors: [
      'Le manque d’intérêt des populations rurales pour la prévention des épidémies',
      'L’impossibilité pour les infirmiers de se déplacer en climat chaud',
      'L’absence totale d’aiguilles stériles dans les centres médicaux modernes',
    ],
    rationale: 'Maintenir une chaîne du froid ininterrompue en zone chaude et peu électrifiée constitue un défi majeur ; la thermostabilité rend les campagnes vaccinales beaucoup plus équitables.',
    wrongReasons: [
      'l’obstacle décrit est purement logistique (chaîne du froid), non un refus des populations.',
      'les équipes soignantes se déplacent déjà sur le terrain, freinées surtout par la réfrigération.',
      'l’innovation porte sur la conservation thermique du vaccin et non sur les seringues.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Tribune éthique (Montréal) : « La Déclaration de Montréal pour un développement responsable de l’IA insiste sur la transparence, la protection de la vie privée et le contrôle humain final des décisions sensibles. » Quel garde-fou est jugé essentiel ?',
    answer: 'Maintenir la responsabilité morale et la décision ultime entre des mains humaines',
    distractors: [
      'Confier sans appel les jugements judiciaires et médicaux à des boîtes noires',
      'Supprimer toute transparence sur le fonctionnement des systèmes automatisés',
      'Interdire l’enseignement de l’éthique dans les facultés d’informatique',
    ],
    rationale: 'Le principe du « contrôle humain final » garantit que l’intelligence artificielle demeure un outil d’aide transparent au service du bien-être et jamais une autorité incontestable.',
    wrongReasons: [
      'la Déclaration exige transparence et supervision humaine plutôt que des boîtes noires autonomes.',
      'la transparence figure explicitement parmi les valeurs fondatrices citées.',
      'une telle charte encourage au contraire l’intégration de l’éthique en informatique.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Débat en classe de philosophie (Paris) : « Comme le rappelait Rabelais dès le XVIe siècle, "Science sans conscience n’est que ruine de l’âme" — une maxime plus actuelle que jamais à l’ère du génie génétique. » Pourquoi citer Rabelais ici ?',
    answer: 'Ancrer le débat bioéthique moderne dans une longue tradition humaniste francophone',
    distractors: [
      'Prouver que Rabelais a personnellement inventé les microscopes électroniques',
      'Affirmer que la recherche scientifique détruit systématiquement toute morale humaine',
      'Montrer que la bioéthique ne concerne que la littérature de la Renaissance',
    ],
    rationale: 'Mobiliser la formule célèbre de Rabelais relie les dilemmes actuels (IA, génétique) à l’humanisme francophone selon lequel le savoir technique doit être guidé par la conscience éthique.',
    wrongReasons: [
      'Rabelais était un écrivain humaniste du XVIe siècle et non l’inventeur d’instruments modernes.',
      'la maxime ne condamne pas la science elle-même, mais uniquement la science privée de conscience.',
      'l’extrait souligne précisément son actualité brûlante pour la génétique contemporaine.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article économique (Bruxelles) : « L’automatisation transforme certains métiers répétitifs tout en créant de nouveaux postes en maintenance et accompagnement humain, rendant cruciale la formation continue. » Quelle réponse sociétale recommande l’article ?',
    answer: 'Investir dans la reconversion et la formation tout au long de la vie professionnelle',
    distractors: [
      'Détruire l’ensemble des machines industrielles pour revenir au travail manuel pur',
      'Licencier les travailleurs sans proposer aucune mise à niveau de compétences',
      'Supprimer les métiers d’accompagnement humain jugés facilement automatisables',
    ],
    rationale: 'Face aux mutations technologiques du travail, la formation continue permet aux salariés de s’adapter aux compétences émergentes et aux métiers relationnels irremplaçables.',
    wrongReasons: [
      'l’article adopte une approche d’adaptation réaliste plutôt que de rejet luddiste.',
      'mettre en avant la formation continue vise justement à sécuriser les transitions professionnelles.',
      'le texte note au contraire la création de postes dans l’accompagnement humain.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Consultation citoyenne (France) : Sur la reconnaissance faciale dans l’espace public, 69 % des répondants s’opposent à une surveillance généralisée par crainte pour les libertés civiles, tout en acceptant un usage encadré pour sécuriser leur téléphone. Que traduit cette nuance ?',
    answer: 'Les citoyens distinguent l’usage individuel consenti de la surveillance publique intrusive',
    distractors: [
      'Le public rejette absolument toute biométrie, même sur les appareils personnels',
      'Une large majorité réclame la reconnaissance faciale permanente dans chaque rue',
      'Les libertés civiles n’influencent jamais l’opinion publique sur les technologies',
    ],
    rationale: 'Accepter un déverrouillage personnel volontaire tout en refusant à 69 % la surveillance généralisée de rue montre un jugement proportionné centré sur le consentement et les libertés publiques.',
    wrongReasons: [
      'les répondants distinguent précisément l’usage personnel consenti, qu’ils acceptent.',
      'près de sept citoyens sur dix s’opposent à la surveillance généralisée dans la rue.',
      'la crainte pour les libertés civiles constitue le motif explicite de cette opposition.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage mobilité (France / Suisse) : « Le réseau ferroviaire électrifié à grande vitesse (TGV) émet jusqu’à trente fois moins de CO2 par passager que l’avion court-courrier entre Paris et Lyon. » Quel choix écologique soutient ce constat ?',
    answer: 'Privilégier le train électrifié sur les liaisons intérieures courtes et moyennes',
    distractors: [
      'Multiplier les vols aériens intérieurs de moins d’une heure entre villes voisines',
      'Fermer les lignes ferroviaires régionales pour élargir les autoroutes urbaines',
      'Remplacer les trains électriques par des autobus fonctionnant au charbon',
    ],
    rationale: 'L’écart massif d’émissions de carbone explique pourquoi la politique climatique française encourage le report modal de l’avion court-courrier vers le rail électrifié.',
    wrongReasons: [
      'les vols courts sont justement beaucoup plus émetteurs que le TGV sur cet axe.',
      'le reportage démontre l’avantage climatique du rail face à la route et à l’avion.',
      'les trains électriques décarbonés offrent déjà une efficacité nettement supérieure.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Note d’ingénierie (Québec / Maroc) : « L’hydroélectricité québécoise et les grands parcs solaires de Ouarzazate illustrent comment chaque territoire francophone mobilise ses atouts géographiques pour produire une énergie propre. » Quel principe ressort ?',
    answer: 'La transition énergétique réussie s’adapte aux ressources naturelles locales de chaque région',
    distractors: [
      'Une seule technologie énergétique identique convient de la même façon à tous les climats',
      'Le Maroc et le Québec importent l’intégralité de leur électricité propre d’autres continents',
      'Les conditions géographiques n’ont aucun rapport avec le choix des énergies renouvelables',
    ],
    rationale: 'Fleuves abondants au Québec et fort ensoleillement au Maroc démontrent qu’une transition bas-carbone efficace valorise les potentiels climatiques propres à chaque territoire.',
    wrongReasons: [
      'l’exemple oppose deux filières différentes (eau vs soleil) adaptées à chaque géographie.',
      'tous deux exploitent directement leurs propres ressources renouvelables locales.',
      'la géographie détermine précisément la pertinence de l’hydraulique ou du solaire.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Innovation urbaine (Strasbourg / Montréal) : « Les pistes cyclables sécurisées et déneigées même en hiver, combinées aux vélos à assistance électrique, ont élargi la pratique du vélo aux trajets quotidiens des familles et des seniors. » Que prouve cet exemple ?',
    answer: 'Des infrastructures adaptées et l’assistance électrique démocratisent la mobilité douce toute l’année',
    distractors: [
      'Le vélo quotidien reste réservé exclusivement aux cyclistes sportifs par temps ensoleillé',
      'Les hivers froids rendent techniquement impossible tout aménagement cyclable urbain',
      'Les vélos électriques empêchent les personnes âgées de circuler en ville',
    ],
    rationale: 'Sécuriser et déneiger les pistes tout en allégeant l’effort grâce à l’assistance électrique rend le vélo accessible à tous les âges et par toutes les saisons.',
    wrongReasons: [
      'l’article montre que familles et seniors adoptent désormais le vélo au quotidien.',
      'le déneigement des pistes montréalaises prouve la faisabilité du vélo hivernal.',
      'l’assistance électrique facilite justement la mobilité des seniors en réduisant l’effort.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Extrait d’article technique (France) : « L’indice de réparabilité affiché sur chaque smartphone informe l’acheteur sur la disponibilité des pièces détachées ; par conséquent, les fabricants conçoivent des batteries plus faciles à remplacer. » Que marque « par conséquent » ?',
    answer: 'Un lien logique de cause à effet entre transparence consommateur et écoconception',
    distractors: [
      'Une opposition brutale contredisant la première partie de la phrase',
      'Une simple coïncidence chronologique sans aucun lien entre les deux faits',
      'Un exemple anecdotique portant uniquement sur la couleur des coques',
    ],
    rationale: 'Le connecteur logique « par conséquent » introduit la conséquence directe : obliger l’affichage de l’indice de réparabilité incite concrètement l’industrie à faciliter les réparations.',
    wrongReasons: [
      '« par conséquent » marque la conséquence logique, non la concession ou l’opposition.',
      'le connecteur « par conséquent » établit précisément une relation explicite de cause à effet entre l’affichage et l’écoconception.',
      'le propos porte sur l’écoconception des batteries et pièces détachées, non sur la couleur.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Tableau d’énergie domestique (France) : Part de la consommation électrique d’un foyer : chauffage (42 %), eau chaude (18 %), électroménager (24 %), éclairage/veilles (16 %). Note : « Remplacer les ampoules suffit-il ? » Quelle conclusion rigoureuse tirer ?',
    answer: 'L’isolation et le chauffage pèsent bien plus lourd que le seul éclairage dans la sobriété',
    distractors: [
      'L’éclairage représente plus de la moitié de la facture électrique annuelle d’un foyer',
      'Améliorer le chauffage n’aurait presque aucun impact sur la consommation totale',
      'L’électroménager consomme davantage que le chauffage et l’eau chaude réunis',
    ],
    rationale: 'Avec 42 % pour le chauffage (plus 18 % pour l’eau chaude = 60 %) contre 16 % pour l’éclairage et les veilles, la rénovation thermique demeure le levier prioritaire d’économie d’énergie.',
    wrongReasons: [
      'l’éclairage et les veilles réunis ne représentent que 16 %, loin de la moitié.',
      'le chauffage constitue de loin le premier poste à 42 % de la consommation.',
      'l’électroménager (24 %) reste nettement inférieur au duo chauffage + eau chaude (60 %).',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Bulletin scientifique (Suisse) : « Bien que l’ordinateur quantique promette des avancées majeures en chimie des matériaux, son déploiement industriel à grande échelle demeure encore à l’horizon d’une décennie. » Quelle nuance apporte « Bien que » ?',
    answer: 'Il tempère l’enthousiasme face au potentiel par un réalisme sur les délais techniques',
    distractors: [
      'Il affirme que l’informatique quantique est déjà installée dans chaque foyer suisse',
      'Il nie totalement tout potentiel futur de cette technologie en chimie',
      'Il indique que la recherche quantique a été abandonnée faute de résultats',
    ],
    rationale: 'La locution concessive « Bien que » suivie du subjonctif (« promette ») équilibre l’ambition scientifique avec la prudence sur le calendrier industriel réel.',
    wrongReasons: [
      'le texte situe le déploiement industriel à environ dix ans, loin d’un usage domestique actuel.',
      'il reconnaît explicitement des avancées prometteuses en chimie des matériaux.',
      'aucun abandon de recherche n’est mentionné ; il s’agit d’une échéance réaliste.',
    ],
  },

  // ==================== UNIT 5: QUALITY OF LIFE & CONTEMPORARY SOCIETY (20) ====================
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Guide étudiant (France) : « L’enseignement supérieur français associe des universités publiques à frais d’inscription modestes, des IUT professionnalisants et des Grandes Écoles sélectives accessibles sur concours. » Quel aspect ressort de ce système ?',
    answer: 'La diversité des filières publiques combinant accessibilité universitaire et voies spécialisées',
    distractors: [
      'L’absence complète d’universités publiques abordables pour les bacheliers',
      'Un parcours unique identique sans aucune option technique ou professionnalisante',
      'La suppression des examens et concours dans l’ensemble des établissements français',
    ],
    rationale: 'Le paysage supérieur français propose plusieurs parcours complémentaires (universités ouvertes, IUT appliqués, Grandes Écoles) permettant d’adapter les études aux projets professionnels.',
    wrongReasons: [
      'le guide mentionne explicitement les universités publiques à frais modestes.',
      'les IUT offrent précisément des formations courtes professionnalisantes reconnues.',
      'le guide précise au contraire que les Grandes Écoles recrutent leurs étudiants à l’issue de concours nationaux sélectifs.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Témoignage scolaire (Québec) : « Entre le secondaire et l’université, le CÉGEP m’a offert deux ans gratuits pour explorer les sciences humaines avant de confirmer mon choix en droit. » Quelle fonction originale joue le CÉGEP ?',
    answer: 'Un palier collégial public préparant en douceur à l’université ou à un métier technique',
    distractors: [
      'Un internat privé très coûteux réservé aux élèves de l’école primaire',
      'Une école obligatoire remplaçant définitivement toutes les facultés universitaires',
      'Un stage estival de deux semaines sans aucun cours théorique',
    ],
    rationale: 'Spécificité québécoise, le CÉGEP assure gratuitement la transition postsecondaire vers des programmes préuniversitaires (2 ans) ou techniques professionnels (3 ans).',
    wrongReasons: [
      'le CÉGEP est un établissement public gratuit situé après le secondaire, non en primaire.',
      'il prépare à l’entrée à l’université plutôt que de supprimer les facultés universitaires.',
      'il s’agit d’un cycle complet de deux ou trois années d’études collégiales.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage mobilité (Europe) : « Le programme Erasmus+ a permis à des millions d’étudiants et d’apprentis francophones de valider un semestre à l’étranger, renforçant employabilité et ouverture interculturelle. » Quel impact majeur souligne le reportage ?',
    answer: 'La mobilité éducative internationale développe à la fois compétences professionnelles et citoyenneté ouverte',
    distractors: [
      'Les séjours d’études à l’étranger retardent l’insertion professionnelle des diplômés',
      'Le programme Erasmus+ exclut totalement les apprentis des filières professionnelles',
      'Les semestres validés à l’étranger ne sont jamais reconnus par les universités d’origine',
    ],
    rationale: 'En reconnaissant les crédits académiques et en incluant étudiants comme apprentis, Erasmus+ favorise l’autonomie, le plurilinguisme et l’ouverture européenne.',
    wrongReasons: [
      'le texte souligne au contraire un renforcement direct de l’employabilité.',
      'les apprentis figurent expressément parmi les bénéficiaires du programme.',
      'le principe même consiste à valider les semestres effectués dans l’établissement partenaire.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Statistiques de formation (France) : Le nombre de contrats d’apprentissage (alternance école-entreprise) a plus que doublé entre 2018 et 2024, avec un taux d’insertion professionnelle de 73 % six mois après le diplôme. Que confirment ces données ?',
    answer: 'L’alternance s’impose comme une voie très efficace et valorisée vers l’emploi qualifié',
    distractors: [
      'Les entreprises refusent de recruter des jeunes formés par l’apprentissage',
      'La popularité des formations en alternance chute rapidement depuis 2018',
      'Moins d’un quart des apprentis trouvent un emploi dans l’année suivant le diplôme',
    ],
    rationale: 'Le doublement des effectifs associé à 73 % d’emploi rapide à six mois prouve que combiner théorie et expérience rémunérée répond aux attentes des jeunes comme des employeurs.',
    wrongReasons: [
      'un taux d’insertion de 73 % à six mois montre une très forte attractivité pour les recruteurs.',
      'le nombre de contrats a plus que doublé au lieu de diminuer.',
      'près des trois quarts accèdent à l’emploi dès six mois, loin d’être moins d’un quart.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique urbaine (Paris / Nantes) : « Le concept de "ville du quart d’heure" repense les quartiers pour que chaque habitant accède en quinze minutes à pied ou à vélo aux écoles, commerces, soins et parcs. » Quel objectif de qualité de vie poursuit-il ?',
    answer: 'Réduire les longs trajets quotidiens en privilégiant la proximité et la vie de quartier',
    distractors: [
      'Concentrer tous les services essentiels dans une zone périphérique accessible seulement en voiture',
      'Interdire l’ouverture d’écoles et de cliniques à proximité des immeubles d’habitation',
      'Allonger les trajets domicile-travail pour stimuler la vente de carburant',
    ],
    rationale: 'La ville du quart d’heure associe urbanisme de proximité, décarbonation des déplacements et renforcement du lien social de voisinage.',
    wrongReasons: [
      'le modèle s’oppose justement à l’étalement dépendant de l’automobile.',
      'il rapproche activement écoles, soins et parcs des logements.',
      'il cherche à réduire les temps de trajet contraints afin d’améliorer le bien-être.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage transports (Montpellier / Dunkerque) : « En rendant les bus et tramways gratuits pour les résidents, plusieurs villes françaises ont augmenté la fréquentation des transports en commun et allégé le budget des ménages. » Quels bénéfices se cumulent ?',
    answer: 'Pouvoir d’achat renforcé, inclusion sociale et baisse de la congestion automobile',
    distractors: [
      'Disparition des lignes de tramway faute de passagers intéressés',
      'Hausse immédiate des dépenses de transport pour les familles modestes',
      'Impossibilité pour les résidents de se déplacer sans voiture individuelle',
    ],
    rationale: 'La gratuité locale des transports publics combine justice sociale pour les ménages modestes et incitation concrète au report modal hors de la voiture solo.',
    wrongReasons: [
      'le reportage indique au contraire une hausse de fréquentation des bus et tramways.',
      'la gratuité allège directement le budget transport au lieu de l’alourdir.',
      'elle facilite l’accès quotidien aux transports collectifs sans véhicule personnel.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Bilan d’écoquartier (Lyon Confluence) : Des immeubles à énergie positive, des toits végétalisés et des logements sociaux mixtes ont réduit de 55 % la facture de chauffage et diminué les îlots de chaleur estivaux. Que démontre ce bilan ?',
    answer: 'L’urbanisme durable peut unir performance écologique, confort thermique et mixité sociale',
    distractors: [
      'Les écoquartiers réservent leurs logements exclusivement aux revenus très élevés',
      'La végétalisation des toits aggrave les canicules dans les quartiers denses',
      'Construire des bâtiments performants augmente fortement les coûts de chauffage',
    ],
    rationale: 'Associer mixité sociale (logements sociaux intégrés), baisse de 55 % des charges de chauffage et fraîcheur végétalisée prouve que l’écologie urbaine améliore concrètement la vie quotidienne.',
    wrongReasons: [
      'le bilan précise l’intégration de logements sociaux mixtes au cœur du quartier.',
      'les toits végétalisés rafraîchissent l’air et réduisent les îlots de chaleur.',
      'la facture de chauffage a chuté de 55 % grâce à la performance énergétique.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Note UNESCO (France) : « Inscrit au patrimoine culturel immatériel, le "repas gastronomique des Français" célèbre moins un menu figé que l’art du "bien-manger", de la convivialité et de la transmission du goût. » Que met en valeur cette inscription ?',
    answer: 'La dimension sociale, sensorielle et conviviale du repas partagé',
    distractors: [
      'L’obligation de consommer les mêmes trois plats industriels chaque semaine',
      'La supériorité de la restauration rapide solitaire sur les repas de famille',
      'L’interdiction d’adapter la gastronomie aux produits frais de chaque saison',
    ],
    rationale: 'L’UNESCO reconnaît le repas gastronomique comme pratique sociale festive reliant choix de bons produits locaux, harmonie des mets et plaisir d’être ensemble.',
    wrongReasons: [
      'la note précise explicitement qu’il ne s’agit pas d’un menu figé ni industriel.',
      'le concept de convivialité s’oppose directement aux repas rapides solitaires.',
      'le choix de produits frais et de saison est au contraire un pilier du « bien-manger ».',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage agricole (France) : « Grâce aux AMAP (Associations pour le maintien d’une agriculture paysanne), des citadins achètent chaque semaine un panier direct de légumes de saison, garantissant un revenu stable aux maraîchers locaux. » Quel modèle défendent-elles ?',
    answer: 'Les circuits courts solidaires reliant consommateurs urbains et producteurs locaux',
    distractors: [
      'L’importation par avion de fruits hors saison venus de l’autre hémisphère',
      'La dépendance totale des agriculteurs envers de grands intermédiaires opaques',
      'La suppression des marchés fermiers au profit de plats déshydratés',
    ],
    rationale: 'Les AMAP créent un partenariat direct sans intermédiaires qui soutient la viabilité de l’agriculture paysanne locale tout en offrant des produits frais et de saison.',
    wrongReasons: [
      'les paniers privilégient exclusivement les récoltes locales et saisonnières.',
      'le principe consiste précisément à supprimer les intermédiaires grâce au lien direct.',
      'ce réseau valorise les légumes frais paysans plutôt que l’alimentation industrielle.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Loi anti-gaspillage (France) : « Les grandes surfaces alimentaires ont l’interdiction de jeter ou de rendre impropres les invendus consommables et doivent les proposer en don à des associations solidaires. » Quelle valeur éthique inspire cette loi ?',
    answer: 'Concilier sobriété écologique et solidarité sociale face au gaspillage alimentaire',
    distractors: [
      'Encourager les supermarchés à détruire les surplus pour maintenir des prix élevés',
      'Interdire aux associations caritatives de distribuer des aliments frais',
      'Augmenter le volume de déchets organiques enfouis dans les décharges municipales',
    ],
    rationale: 'Transformer les invendus encore consommables en dons associatifs combat simultanément le scandale social de la précarité alimentaire et l’impact écologique du gaspillage.',
    wrongReasons: [
      'la loi interdit explicitement de jeter ou de javelliser les invendus consommables.',
      'elle renforce au contraire l’approvisionnement des associations solidaires en produits frais.',
      'donner les surplus réduit fortement le volume des déchets alimentaires.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article nutritionnel (France / Belgique) : « Le logo coloré Nutri-Score (de A vert à E rouge) sur les emballages facilite une comparaison rapide de la qualité nutritionnelle en rayon. » Quelle utilité quotidienne offre-t-il ?',
    answer: 'Éclairer rapidement les choix alimentaires des consommateurs au moment de l’achat',
    distractors: [
      'Indiquer le pays d’origine géographique exact de chaque ingrédient agricole',
      'Remplacer entièrement les conseils personnalisés d’un médecin nutritionniste',
      'Imposer une amende aux clients choisissant occasionnellement un dessert sucré',
    ],
    rationale: 'En synthétisant fibres, protéines, sucres, sel et graisses saturées par un repère visuel simple A-E, le Nutri-Score rend la lecture nutritionnelle immédiatement accessible.',
    wrongReasons: [
      'le Nutri-Score évalue le profil nutritionnel et non la provenance géographique (rôle de l’AOP/IGP).',
      'c’est un outil d’aide en rayon qui complète, sans jamais remplacer, le suivi médical.',
      'le repère est informatif et ne comporte aucune sanction envers les acheteurs.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique sociale (France) : « Depuis les congés payés de 1936, le droit aux vacances s’est ancré dans la culture française comme un moment essentiel de repos, de découverte et de vie familiale. » Que souligne cette chronique ?',
    answer: 'Le temps libre et les congés sont perçus comme un droit social lié à la qualité de vie',
    distractors: [
      'Les salariés français renoncent volontairement à toute semaine de repos annuelle',
      'Les vacances sont réservées uniquement aux cadres dirigeants depuis 1936',
      'Le droit aux congés payés a été supprimé à la fin du vingtième siècle',
    ],
    rationale: 'Conquis en 1936 puis élargis à cinq semaines, les congés payés occupent une place culturelle forte dans la conception francophone de l’équilibre entre travail et épanouissement.',
    wrongReasons: [
      'la chronique montre au contraire un profond attachement au temps de repos et de voyage.',
      'les congés payés ont précisément démocratisé les vacances pour tous les salariés.',
      'ce droit demeure un acquis social fondamental et durable en France.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article sur l’écotourisme (Corse / Gaspésie) : « Face au surtourisme estival qui fragilise les sentiers côtiers, les parcs encouragent désormais le "tourisme lent" hors saison en train et chez l’habitant. » Quelle attitude défend l’article ?',
    answer: 'Un voyage plus respectueux des écosystèmes locaux et des communautés d’accueil',
    distractors: [
      'La concentration maximale de millions de visiteurs sur deux semaines en août',
      'La fermeture définitive de toutes les régions côtières aux voyageurs curieux',
      'L’utilisation prioritaire d’avions privés pour visiter plusieurs îles en une journée',
    ],
    rationale: 'Étalement hors saison, mobilité en train et hébergement local préservent les paysages fragiles tout en répartissant mieux les retombées économiques pour les habitants.',
    wrongReasons: [
      'l’article cherche précisément à réduire les pics estivaux destructeurs du surtourisme.',
      'il encourage une autre manière de voyager (hors saison, lente) plutôt qu’une fermeture totale.',
      'le « tourisme lent » valorise le train et l’immersion locale à l’opposé des trajets rapides polluants.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Note municipale (Toulouse / Montréal) : « Grâce au "Pass’Sport" et aux équipements municipaux accessibles, des milliers d’enfants de milieux modestes rejoignent des clubs de judo, natation ou athlétisme. » Quel effet social est recherché ?',
    answer: 'L’inclusion sociale et la santé des jeunes en réduisant le coût des licences sportives',
    distractors: [
      'La sélection financière réservant le sport associatif aux familles aisées',
      'La fermeture des piscines municipales au profit de clubs exclusivement privés',
      'L’abandon de toute activité physique collective chez les collégiens',
    ],
    rationale: 'Aider financièrement l’inscription en club sportif favorise simultanément la santé physique, la mixité sociale et l’apprentissage du respect collectif dès l’enfance.',
    wrongReasons: [
      'le dispositif lève justement la barrière financière pour les familles modestes.',
      'il s’appuie sur des équipements publics accessibles pour élargir la pratique.',
      'son but est d’accroître la participation des jeunes aux sports collectifs et individuels.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Présentation institutionnelle (France) : « Fondée en 1945 sur le principe "chacun cotise selon ses moyens et reçoit selon ses besoins", la Sécurité sociale mutualise le risque maladie pour toute la population. » Quel principe guide ce système ?',
    answer: 'La solidarité nationale garantissant l’accès aux soins indépendamment du revenu',
    distractors: [
      'Le paiement intégral des hospitalisations uniquement selon la fortune personnelle',
      'L’exclusion des malades chroniques hors de toute couverture d’assurance',
      'Une aide temporaire limitée aux seuls employés travaillant dans la capitale',
    ],
    rationale: 'La formule fondatrice résume l’assurance maladie universelle solidaire, où la contribution proportionnelle aux revenus finance l’accès égal aux soins médicaux.',
    wrongReasons: [
      'la mutualisation évite précisément que le revenu personnel empêche de se faire soigner.',
      'au contraire, les affections de longue durée bénéficient d’une prise en charge renforcée.',
      'le dispositif couvre l’ensemble des résidents sur tout le territoire national.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Initiative étudiante (France / Québec) : « Des dispositifs de consultations psychologiques gratuites sur les campus brisent le tabou de la santé mentale et aident les étudiants à gérer stress et isolement. » Quel progrès culturel accompagne cette aide ?',
    answer: 'La déstigmatisation du soin psychologique reconnue comme pilier de la réussite étudiante',
    distractors: [
      'La croyance que demander un soutien psychologique révèle une faiblesse honteuse',
      'L’augmentation des tarifs des consultations afin d’en limiter l’accès aux campus',
      'L’idée que l’anxiété étudiante ne mérite aucune attention universitaire',
    ],
    rationale: 'Rendre les consultations psychologiques gratuites et visibles sur les campus normalise la demande d’aide et intègre le bien-être mental dans la santé globale.',
    wrongReasons: [
      'l’initiative vise précisément à briser le tabou et la honte liés à la santé mentale.',
      'les séances évoquées sont gratuites afin d’éliminer tout frein financier.',
      'installer ces dispositifs prouve que les universités prennent le stress étudiant au sérieux.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Rapport de santé publique (France) : L’ouverture de maisons de santé pluridisciplinaires (médecins, infirmiers, kinésithérapeutes regroupés) dans des bourgs ruraux a attiré 38 % de jeunes praticiens supplémentaires en cinq ans. Quelle piste de solution cela valide-t-il ?',
    answer: 'Le travail d’équipe coordonné aide à revitaliser l’offre de soins dans les déserts médicaux',
    distractors: [
      'Les jeunes médecins souhaitent exclusivement exercer seuls sans aucun collègue',
      'Regrouper plusieurs professions de santé a fait fuir les praticiens des campagnes',
      'Les déserts médicaux ruraux ne répondent à aucune organisation innovante',
    ],
    rationale: 'Le bond de 38 % d’installations montre que mutualiser secrétariat, gardes et compétences au sein de maisons de santé répond aux attentes des nouvelles générations de soignants.',
    wrongReasons: [
      'l’attractivité des maisons pluridisciplinaires montre justement le goût du travail en équipe.',
      'l’effet observé est une hausse de 38 % des installations et non un départ.',
      'le rapport présente un levier concret et mesuré contre la désertification médicale.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Dans un essai argumentatif AP, un élève écrit : « Il est essentiel que les municipalités investissent dans les parcs publics afin que chacun puisse respirer un air sain. » Pourquoi le subjonctif (« investissent », « puisse ») est-il employé ?',
    answer: 'Pour exprimer la nécessité (« il est essentiel que ») et le but (« afin que »)',
    distractors: [
      'Pour raconter un fait passé déjà achevé et historiquement certain',
      'Pour poser une question directe familière à un ami proche',
      'Parce que tous les verbes au pluriel prennent obligatoirement le subjonctif',
    ],
    rationale: 'En français standard, les tournures impersonnelles de nécessité (« il est essentiel que ») et les locutions finales (« afin que », « pour que ») gouvernent obligatoirement le mode subjonctif.',
    wrongReasons: [
      'un fait passé achevé s’exprime à l’indicatif (passé composé ou passé simple), non au subjonctif.',
      'la phrase est déclarative et soutenue, sans interrogation familière.',
      'le choix du subjonctif dépend du déclencheur syntaxique/sémantique, jamais du simple pluriel.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Extrait d’éditorial (Le Devoir / Montréal) : « Certains jugent le télétravail néfaste à l’esprit d’équipe ; pourtant, des rencontres hebdomadaires bien préparées suffisent souvent à préserver la cohésion. » Quelle stratégie argumentative apparaît ici ?',
    answer: 'Présenter un contre-argument courant avant de le nuancer par une solution pragmatique',
    distractors: [
      'Ignorer totalement l’existence d’opinions divergentes sur le travail à distance',
      'Insulter personnellement les dirigeants qui préfèrent le travail au bureau',
      'Abandonner sa propre thèse dès la première phrase de l’éditorial',
    ],
    rationale: 'Citer brièvement l’objection (« Certains jugent… ») puis la réfuter avec mesure via « pourtant » renforce la crédibilité et la profondeur de l’argumentation.',
    wrongReasons: [
      'l’auteur intègre explicitement le point de vue opposé afin d’y répondre.',
      'le ton reste posé, rationnel et dépourvu de toute attaque personnelle.',
      'le contre-argument sert de tremplin pour mieux défendre une organisation hybride équilibrée.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'challenging', cognitiveProcess: 'apply',
    prompt: 'Quel connecteur convient le mieux pour relier ces deux idées dans un essai AP : « Le coût de la vie urbaine augmente ; _________, de nombreuses jeunes familles choisissent des villes moyennes bien reliées par le train. »',
    answer: 'par conséquent',
    distractors: [
      'malgré cela, qui introduirait une opposition contradictoire avec la logique',
      'au lieu de, qui exige un groupe nominal et non une proposition complète',
      'avant que, qui marquerait une simple antériorité temporelle au subjonctif',
    ],
    rationale: 'L’installation dans des villes moyennes découle directement de la hausse du coût de la vie métropolitaine ; le connecteur consécutif « par conséquent » (ou « c’est pourquoi ») rend la causalité limpide.',
    wrongReasons: [
      '« malgré cela » contredirait la relation logique naturelle entre coût élevé et départ.',
      '« au lieu de » est une préposition suivie d’un nom ou d’un infinitif, incompatible ici.',
      '« avant que » indique une chronologie temporelle et réclame le mode subjonctif.',
    ],
  },

  // ==================== UNIT 6: GLOBAL & ENVIRONMENTAL CHALLENGES (20) ====================
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage climatique (Alpes françaises / Suisses) : « Le recul rapide de la Mer de Glace oblige les stations alpines à diversifier leur tourisme vers la randonnée, la culture et l’observation écologique en toutes saisons. » Quelle réponse décrit le reportage ?',
    answer: 'L’adaptation économique territoriale face aux effets déjà visibles du réchauffement',
    distractors: [
      'Le déni complet de la fonte des glaciers dans les massifs alpins',
      'La fermeture totale des villages de montagne durant les mois d’été',
      'L’augmentation naturelle de l’épaisseur des glaciers depuis trente ans',
    ],
    rationale: 'Confrontées à la diminution de l’enneigement et au retrait glaciaire, les communes de montagne réinventent leur modèle économique vers un tourisme quatre saisons plus résilient.',
    wrongReasons: [
      'l’adaptation concrète des stations montre une prise de conscience lucide du recul glaciaire.',
      'la diversification vers la randonnée vise justement à dynamiser le printemps et l’été.',
      'le reportage décrit au contraire le recul rapide de la Mer de Glace.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Projet écologique (Sahel francophone) : « La Grande Muraille Verte associe reboisement d’espèces locales, retenue des eaux de pluie et agroforesterie pour freiner la désertification tout en créant des revenus ruraux. » Quelle force caractérise ce projet ?',
    answer: 'Lier restauration écologique des sols et amélioration concrète de la vie des villageois',
    distractors: [
      'Construire un mur de béton massif sans aucun arbre à travers le désert',
      'Planter uniquement des espèces exotiques exigeant un arrosage intensif coûteux',
      'Déplacer les populations rurales loin de leurs terres agricoles historiques',
    ],
    rationale: 'En combinant espèces locales résistantes, rétention d’eau et agroforesterie rémunératrice, la Grande Muraille Verte allie lutte climatique et développement humain durable.',
    wrongReasons: [
      'il s’agit d’une mosaïque végétale et agricole vivante, non d’une muraille de béton.',
      'le projet s’appuie précisément sur des espèces locales adaptées à la sécheresse.',
      'l’objectif consiste à stabiliser les sols pour permettre aux familles de vivre sur leurs terres.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Initiative municipale (Paris / Bruxelles) : « La création de "cours d’école oasis" — remplaçant le bitume sombre par des arbres, sols perméables et points d’eau — abaisse la température locale de plusieurs degrés lors des canicules. » Quel bénéfice immédiat apportent-elles ?',
    answer: 'Rafraîchir l’environnement scolaire tout en favorisant l’infiltration naturelle des pluies',
    distractors: [
      'Augmenter l’imperméabilité des sols pour accélérer le ruissellement urbain',
      'Supprimer les zones d’ombre afin d’exposer davantage les élèves au soleil',
      'Remplacer tous les parcs urbains par de vastes parkings asphaltés',
    ],
    rationale: 'Débitumer et végétaliser les cours d’école lutte contre les îlots de chaleur urbains, protège la santé des enfants et réduit les inondations par ruissellement.',
    wrongReasons: [
      'les sols perméables absorbent l’eau de pluie au lieu d’aggraver le ruissellement.',
      'planter des arbres crée justement de l’ombre rafraîchissante durant les canicules.',
      'le projet retire le bitume sombre au lieu d’étendre l’asphalte.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Bilan de biodiversité (Outre-mer français : Nouvelle-Calédonie, Réunion, Guyane) : Ces territoires abritent près de 80 % de la biodiversité française, dont des récifs coralliens et forêts tropicales uniques, très exposés au réchauffement océanique. Quelle responsabilité en découle ?',
    answer: 'La protection des écosystèmes ultramarins est décisive pour la biodiversité mondiale',
    distractors: [
      'La quasi-totalité de la biodiversité française se concentre uniquement autour de Paris',
      'Les récifs coralliens tropicaux sont totalement insensibles à la hausse thermique des océans',
      'Les forêts de Guyane ne jouent aucun rôle dans l’équilibre écologique global',
    ],
    rationale: 'Abriter 80 % de la richesse biologique nationale confère aux collectivités ultramarines et à l’État une responsabilité majeure en matière d’aires marines protégées et de lutte climatique.',
    wrongReasons: [
      'les chiffres prouvent que l’essentiel de la biodiversité se situe outre-mer.',
      'le bilan souligne au contraire la grande vulnérabilité des coraux au réchauffement.',
      'la forêt amazonienne de Guyane représente un réservoir vital de biodiversité et de carbone.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article d’économie circulaire (France / Belgique) : « Les "Repair Cafés" réunissent bénévoles bricoleurs et voisins autour d’un café pour réparer grille-pain, vélos ou vêtements au lieu de les jeter. » Quel double effet produisent ces ateliers ?',
    answer: 'Prolonger la durée de vie des objets et renforcer la convivialité d’entraide locale',
    distractors: [
      'Inciter les habitants à racheter chaque année des appareils électroménagers neufs',
      'Facturer des tarifs commerciaux prohibitifs pour de petites réparations domestiques',
      'Accumuler davantage de déchets électroniques dans les décharges municipales',
    ],
    rationale: 'Les Repair Cafés incarnent l’économie circulaire citoyenne : partager des compétences pratiques gratuites, réduire les déchets et tisser des liens amicaux de quartier.',
    wrongReasons: [
      'réparer des objets fonctionnels freine justement la surconsommation neuve.',
      'ces ateliers reposent sur le bénévolat citoyen accessible et non sur des tarifs prohibitifs.',
      'prolonger la vie des appareils évite qu’ils ne finissent prématurément en décharge.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Enquête hydrique (Maghreb / Sud de la France) : « Face à des sécheresses récurrentes, la réutilisation des eaux usées traitées pour arroser les parcs et certaines cultures préserve les nappes phréatiques potables. » Quel avantage écologique ressort ?',
    answer: 'Économiser l’eau potable souterraine grâce au recyclage sécurisé de la ressource',
    distractors: [
      'Gaspiller davantage d’eau potable pour laver les trottoirs en pleine canicule',
      'Polluer volontairement les rivières en rejetant des eaux non traitées',
      'Interdire toute irrigation agricole même lorsqu’elle utilise des techniques durables',
    ],
    rationale: 'Réutiliser des eaux épurées selon des normes sanitaires strictes soulage la pression sur les nappes d’eau potable durant les épisodes de stress hydrique.',
    wrongReasons: [
      'le recyclage vise précisément à cesser d’utiliser l’eau potable pour l’arrosage urbain.',
      'le texte parle d’eaux usées traitées et contrôlées, jamais de rejets polluants.',
      'cette technique permet au contraire de sécuriser durablement certains usages agricoles.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage agricole (Québec / France) : « En associant cultures variées, haies bocagères et engrais verts, l’agroécologie protège les pollinisateurs et restaure la fertilité naturelle des sols sans pesticides excessifs. » Quel principe guide l’agroécologie ?',
    answer: 'S’appuyer sur les équilibres biologiques naturels pour produire durablement',
    distractors: [
      'Remplacer toutes les haies et insectes par des monocultures chimiques intensives',
      'Appauvrir volontairement la terre pour réduire les récoltes alimentaires',
      'Supprimer les abeilles et pollinisateurs autour des vergers fruitiers',
    ],
    rationale: 'L’agroécologie travaille avec les processus vivants — diversité végétale, haies refuges, vie microbienne du sol — pour conjuguer rendement durable et santé des écosystèmes.',
    wrongReasons: [
      'elle rejette précisément la monoculture chimique en réintroduisant haies et diversité.',
      'elle cherche à restaurer durablement la fertilité et non à appauvrir les sols.',
      'la protection des pollinisateurs constitue un pilier central de cette approche.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Portrait coopératif (Côte d’Ivoire / Cameroun) : « Les coopératives de productrices de cacao et de beurre de karité certifiées commerce équitable négocient un prix minimal garanti et financent des écoles de village. » Quel progrès assure ce label ?',
    answer: 'Une rémunération plus juste qui soutient l’autonomie économique et les infrastructures locales',
    distractors: [
      'La baisse arbitraire du prix payé aux agricultrices lors des bonnes récoltes',
      'L’exclusion des femmes rurales hors de la gestion des coopératives agricoles',
      'Le transfert de tous les bénéfices loin des villages producteurs',
    ],
    rationale: 'Le commerce équitable sécurise le revenu des petits producteurs face à la volatilité des marchés mondiaux et verse une prime dédiée aux projets éducatifs et sanitaires locaux.',
    wrongReasons: [
      'le prix minimal garanti protège justement contre les chutes de revenus arbitraires.',
      'le portrait met en lumière le leadership direct de coopératives de productrices.',
      'les revenus servent notamment à financer des écoles directement au village.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article social (France) : « L’économie sociale et solidaire (coopératives, mutuelles, associations) représente plus de 10 % de l’emploi salarié et place l’utilité collective avant la maximisation du profit à court terme. » Quelle priorité distingue ce secteur ?',
    answer: 'Subordonner la rentabilité économique à un impact social et territorial durable',
    distractors: [
      'Chercher exclusivement des rendements boursiers rapides au détriment des salariés',
      'Occuper une place négligeable inférieure à un pour cent de l’économie nationale',
      'Refuser toute forme de gouvernance démocratique entre membres coopérateurs',
    ],
    rationale: 'L’ESS démontre qu’un modèle économique viable à grande échelle (>10 % des emplois) peut privilégier l’utilité sociale, l’ancrage local et le partage équitable de la valeur.',
    wrongReasons: [
      'le texte oppose explicitement l’utilité collective à la recherche de profit court-termiste.',
      'plus de 10 % de l’emploi salarié représente un pan majeur et structurant de l’économie.',
      'les coopératives et mutuelles reposent traditionnellement sur la gouvernance démocratique.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Données sur l’emploi des jeunes (Francophonie) : Les incubateurs d’entrepreneuriat vert à Dakar, Tunis et Montréal accompagnent des jeunes diplômés dans le solaire et le recyclage, avec 68 % d’entreprises encore actives après trois ans. Que démontre ce résultat ?',
    answer: 'Soutenir l’innovation écologique des jeunes associe création d’emplois et réponse climatique',
    distractors: [
      'L’entrepreneuriat écologique échoue systématiquement dès la première année',
      'Les jeunes diplômés francophones manquent d’idées dans les secteurs durables',
      'L’accompagnement en incubateur empêche la survie des jeunes entreprises locales',
    ],
    rationale: 'Un taux de pérennité de 68 % à trois ans dans des filières vertes prouve que le mentorat entrepreneurial transforme la transition écologique en véritable levier d’emploi qualifié.',
    wrongReasons: [
      'plus des deux tiers des jeunes entreprises accompagnées restent actives après trois ans.',
      'les projets solaires et de recyclage témoignent d’une créativité dynamique sur trois continents.',
      'le mentorat en incubateur contribue positivement à la solidité de ces initiatives.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Éditorial économique (Bruxelles) : « Réduire les inégalités dès l’enfance — cantines accessibles, soutien scolaire et accès aux livres — coûte bien moins cher à la société que de réparer l’échec plus tard. » Quel argument structure cet éditorial ?',
    answer: 'La prévention sociale précoce constitue un investissement collectif rentable et juste',
    distractors: [
      'L’aide scolaire précoce représente une dépense superflue sans effet futur',
      'Les inégalités enfantines se résorbent toujours d’elles-mêmes sans politique publique',
      'Supprimer les cantines scolaires améliore la réussite des familles modestes',
    ],
    rationale: 'L’éditorial défend l’investissement social préventif en démontrant qu’assurer nutrition et lecture dès l’enfance sert à la fois la justice sociale et l’efficacité budgétaire à long terme.',
    wrongReasons: [
      'l’auteur affirme au contraire qu’agir tôt coûte moins cher que corriger des ruptures tardives.',
      'il plaide pour des mesures publiques ciblées (cantines, livres, soutien) plutôt que l’inaction.',
      'des cantines accessibles soutiennent directement la santé et la concentration des élèves.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage d’accueil (Québec) : « Les cours gratuits de francisation offerts aux nouveaux arrivants combinent apprentissage du français, codes professionnels locaux et découverte de la vie citoyenne. » Quel rôle joue cette francisation ?',
    answer: 'Faciliter l’autonomie linguistique, l’insertion professionnelle et l’inclusion civique',
    distractors: [
      'Isoler les nouveaux résidents dans des cours payants coupés du marché du travail',
      'Remplacer la langue française par une autre langue dans les entreprises québécoises',
      'Empêcher les immigrants qualifiés de comprendre les codes professionnels locaux',
    ],
    rationale: 'Allier langue pratique, culture professionnelle et repères civiques gratuits accélère une intégration digne et réciproque dans la société d’accueil.',
    wrongReasons: [
      'les cours sont gratuits et conçus précisément pour préparer l’insertion professionnelle.',
      'la francisation renforce la maîtrise et le rayonnement du français au Québec.',
      'la découverte des codes locaux fait explicitement partie du programme offert.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Témoignage citoyen (Marseille) : « Dans notre association de parrainage, chaque famille locale accompagne une famille réfugiée pour les démarches scolaires et les fêtes de quartier ; nous apprenons autant que nous aidons. » Quelle conception de l’accueil s’en dégage ?',
    answer: 'Une hospitalité réciproque qui enrichit mutuellement accueillants et nouveaux venus',
    distractors: [
      'Une relation à sens unique où les nouveaux arrivants n’ont rien à partager',
      'Une démarche purement bureaucratique dénuée de tout contact humain',
      'Une séparation stricte évitant toute participation aux fêtes de quartier',
    ],
    rationale: 'La formule « nous apprenons autant que nous aidons » exprime une vision horizontale et fraternelle de l’intégration fondée sur l’échange interculturel mutuel.',
    wrongReasons: [
      'les parrains soulignent explicitement tout ce qu’ils apprennent au contact des familles accueillies.',
      'l’accompagnement décrit associe l’aide aux démarches scolaires quotidiennes et le partage chaleureux de moments conviviaux dans le quartier.',
      'les fêtes de quartier constituent justement un lieu de rencontre partagé.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Colloque international (Genève) : « La fuite des cerveaux — le départ de nombreux médecins et ingénieurs formés dans les pays du Sud — invite à bâtir des coopérations universitaires bénéfiques aux deux rives. » Quel défi géopolitique est analysé ?',
    answer: 'Équilibrer la mobilité internationale des talents avec le renforcement des pays d’origine',
    distractors: [
      'L’absence totale de médecins ou d’ingénieurs formés dans les pays francophones du Sud',
      'L’interdiction complète des échanges scientifiques entre universités partenaires',
      'La conviction que le départ des spécialistes renforce automatiquement les hôpitaux ruraux d’origine',
    ],
    rationale: 'Le colloque aborde la complexité de la migration qualifiée et plaide pour des partenariats co-développés (formation partagée, retour de compétences, réseaux scientifiques) profitant aux deux régions.',
    wrongReasons: [
      'la « fuite des cerveaux » présuppose justement la haute qualification des diplômés du Sud.',
      'la solution proposée consiste à bâtir des coopérations universitaires mutuellement utiles.',
      'le départ massif de soignants fragilise souvent les services locaux d’origine, d’où le besoin d’équilibre.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Rapport sur la presse (Reporters sans frontières / Paris) : « Une presse indépendante et pluraliste permet aux citoyens de contrôler l’action publique et de débattre sur la base de faits vérifiés. » Pourquoi la liberté de la presse est-elle jugée vitale ?',
    answer: 'Elle garantit la transparence démocratique et l’accès à une information fiable',
    distractors: [
      'Elle autorise la publication de calomnies anonymes sans aucune enquête préalable',
      'Elle vise à concentrer tous les journaux entre les mains d’une seule autorité',
      'Elle rend inutile toute participation électorale des citoyens informés',
    ],
    rationale: 'Le pluralisme journalistique indépendant joue un rôle de contre-pouvoir essentiel en éclairant le débat public par des enquêtes rigoureuses et contradictoires.',
    wrongReasons: [
      'le rapport insiste sur des « faits vérifiés », à l’opposé des rumeurs ou calomnies.',
      'une presse pluraliste et indépendante s’oppose directement à toute concentration des médias entre les mains d’une seule autorité.',
      'une information fiable éclaire et renforce le vote citoyen au lieu de le remplacer.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Discours de collégiens (Conseil municipal des jeunes, Lyon) : « Nous ne sommes pas seulement les citoyens de demain : dès aujourd’hui, nos propositions sur les pistes cyclables et les arbres comptent. » Quel message central portent-ils ?',
    answer: 'Les adolescents réclament une participation civique reconnue dès le présent',
    distractors: [
      'Les jeunes préfèrent attendre l’âge de la retraite avant de s’intéresser à leur ville',
      'Les conseils municipaux de jeunes interdisent d’aborder les questions d’écologie',
      'Les collégiens refusent toute collaboration avec les élus locaux de leur commune',
    ],
    rationale: 'Refuser d’être renvoyés à un futur lointain affirme la légitimité de la parole adolescente dans les décisions concrètes qui façonnent leur cadre de vie actuel.',
    wrongReasons: [
      'ils revendiquent explicitement d’agir et de proposer « dès aujourd’hui ».',
      'leurs thèmes cités — pistes cyclables et arbres — sont directement écologiques.',
      'siéger au conseil municipal des jeunes manifeste une volonté active de dialogue institutionnel.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Note juridique (France / ONU) : « Les lois sur la parité en politique imposent un nombre égal de candidates et de candidats sur de nombreuses listes électorales afin d’assurer une représentation fidèle de la société. » Quel principe fondamental sert la parité ?',
    answer: 'L’égale représentation des femmes et des hommes dans les instances de décision publique',
    distractors: [
      'La réduction du nombre total d’électeurs autorisés à voter aux élections locales',
      'L’interdiction faite aux femmes de présider des commissions budgétaires',
      'La suppression des scrutins de liste dans toutes les communes francophones',
    ],
    rationale: 'La parité électorale corrige la sous-représentation historique des femmes en politique pour que les assemblées reflètent plus justement l’ensemble du corps citoyen.',
    wrongReasons: [
      'la parité concerne l’équilibre des candidatures sans jamais restreindre le droit de vote.',
      'elle favorise au contraire l’accès des femmes aux responsabilités publiques.',
      'elle s’appuie justement sur l’alternance équilibrée au sein des scrutins de liste.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Synthèse de deux sources (Sommet de la Francophonie) : Source A (rapport) montre que la population francophone pourrait dépasser 700 millions d’ici 2050 grâce à l’Afrique ; Source B (éditorial) avertit que ce dynamisme exige d’investir massivement dans les écoles. Comment s’articulent ces sources ?',
    answer: 'La source B pose la condition éducative nécessaire pour concrétiser la projection de la source A',
    distractors: [
      'La source B nie totalement la croissance démographique africaine présentée dans la source A',
      'Les deux sources concluent que la langue française va disparaître avant 2050',
      'La source A affirme que les écoles ne jouent aucun rôle dans l’avenir du français',
    ],
    rationale: 'Relier une projection démographique (Source A) à un impératif d’investissement scolaire (Source B) illustre exactement la compétence AP de synthèse critique multi-sources.',
    wrongReasons: [
      'l’éditorial ne conteste pas la croissance démographique mais précise la condition de sa réussite.',
      'les deux textes envisagent un rayonnement majeur à condition de soutenir l’éducation.',
      'la source A présente un chiffre démographique sans jamais nier l’importance de l’école.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Extrait diplomatique (ONU en français) : « À la lumière des conclusions du GIEC, les États signataires s’engagent à accélérer le financement de l’adaptation climatique dans les pays vulnérables. » Quel registre caractérise cet extrait ?',
    answer: 'Un registre institutionnel soutenu propre aux communiqués multilatéraux',
    distractors: [
      'Un registre argotique familier typique d’une discussion sportive entre amis',
      'Un ton humoristique parodiant les conférences scientifiques internationales',
      'Une narration personnelle intime extraite d’un journal de vacances',
    ],
    rationale: 'La locution formelle « À la lumière de », la désignation « États signataires » et le verbe engagé « s’engagent à » illustrent précisément le style diplomatique et éditorial soutenu.',
    wrongReasons: [
      'le vocabulaire juridique et multilatéral est aux antipodes de l’argot amical.',
      'le texte est sérieux et solennel, sans aucune intention parodique ou comique.',
      'la formulation collective impersonnelle ne relève pas d’un récit autobiographique intime.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Conclusion d’un essai AP modèle : « En somme, si les défis climatiques et numériques semblent redoutables, l’alliance entre politiques publiques ambitieuses et initiatives citoyennes trace déjà des solutions durables. » Pourquoi cette conclusion est-elle réussie ?',
    answer: 'Elle synthétise les tensions du sujet et ouvre sur une perspective constructive nuancée',
    distractors: [
      'Elle introduit soudainement un sujet sans rapport portant sur une recette de cuisine',
      'Elle contredit l’ensemble de l’essai en affirmant qu’aucune solution n’existe',
      'Elle se limite à répéter mot pour mot le titre sans formuler aucune synthèse',
    ],
    rationale: 'Introduire la clôture par « En somme », équilibrer l’ampleur des défis (« si… semblent redoutables ») avec l’action conjointe publique/citoyenne démontre une maîtrise exemplaire de l’essai argumentatif AP.',
    wrongReasons: [
      'la conclusion demeure parfaitement fidèle aux enjeux climatiques et numériques étudiés.',
      'elle met justement en lumière des pistes concrètes déjà engagées plutôt que le fatalisme.',
      'elle condense une véritable synthèse logique au-delà d’une simple répétition du titre.',
    ],
  },
];

module.exports = { FRENCH_ITEMS_WAVE9_B };

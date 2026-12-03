#!/usr/bin/env node
'use strict';

// AP French Language and Culture Wave 9 Deepening Items Part A (60 original UTF-8 French items):
// Unit 1 (Families in Different Societies): 20 items (1.1:4, 1.2:3, 1.3:3, 1.4:4, 1.5:3, 1.6:3)
// Unit 2 (Language & Cultural Identity):    20 items (2.1:4, 2.2:3, 2.3:3, 2.4:4, 2.5:3, 2.6:3)
// Unit 3 (Influences of Beauty & Art):      20 items (3.1:4, 3.2:3, 3.3:3, 3.4:4, 3.5:3, 3.6:3)

const FRENCH_ITEMS_WAVE9_A = [
  // ==================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES (20) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique sociale (Lyon) : « Entre le PACS, les familles recomposées et les foyers monoparentaux, le modèle familial français s’est diversifié sans diminuer l’importance affective du foyer. » Quelle idée centrale ce texte présente-t-il ?',
    answer: 'La diversité des formes familiales n’affaiblit pas la valeur du lien affectif',
    distractors: [
      'Les nouvelles unions civiles ont supprimé tout attachement envers la famille',
      'Le mariage traditionnel demeure la seule structure reconnue légalement en France',
      'Les familles recomposées refusent toute entraide entre parents et enfants',
    ],
    rationale: 'La chronique souligne que l’évolution juridique et sociale des foyers en France diversifie les formes familiales tout en préservant pleinement la centralité affective du foyer.',
    wrongReasons: [
      'le texte affirme au contraire que l’importance affective du foyer reste intacte malgré la diversification.',
      'le PACS et les foyers monoparentaux sont cités précisément comme réalités reconnues aujourd’hui.',
      'rien dans la chronique n’indique un refus d’entraide dans les familles recomposées.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage communautaire (Dakar) : « Dans notre concession familiale, cousins, oncles et grands-parents partagent la cour quotidienne ; chaque adulte veille sur les devoirs et la sécurité des plus jeunes. » Quelle perspective culturelle ressort ?',
    answer: 'L’éducation et la protection des enfants relèvent d’une responsabilité collective élargie',
    distractors: [
      'Seul le parent biologique a le droit d’adresser la parole aux enfants du foyer',
      'La famille élargie empêche les jeunes d’étudier régulièrement après l’école',
      'La vie en cour partagée isole chaque génération dans une pièce séparée',
    ],
    rationale: 'Dans la concession sénégalaise, la cohabitation de la famille élargie incarne une éthique communautaire où plusieurs générations veillent ensemble sur le bien-être scolaire et moral des enfants.',
    wrongReasons: [
      'le texte précise explicitement que cousins, oncles et grands-parents accompagnent tous les jeunes.',
      'les adultes de la concession soutiennent activement les devoirs scolaires au quotidien.',
      'la cour commune favorise la convivialité intergénérationnelle plutôt que l’isolement.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Données démographiques (Québec) : En 2024, 42 % des couples vivent en union libre (conjoints de fait), contre 15 % en 1986, tout en bénéficiant d’une protection fiscale et parentale comparable. Que révèlent ces chiffres ?',
    answer: 'L’union libre est devenue une norme familiale durable reconnue par les institutions québécoises',
    distractors: [
      'L’union de fait est en voie de disparition rapide dans la société québécoise contemporaine',
      'Les couples non mariés au Québec sont privés de toute reconnaissance parentale ou fiscale',
      'Le taux de couples vivant en union libre a diminué de moitié depuis les années quatre-vingt',
    ],
    rationale: 'Le passage de 15 % à 42 % accompagné d’une reconnaissance institutionnelle fiscale et parentale confirme que l’union libre constitue un pilier ordinaire de la famille québécoise moderne.',
    wrongReasons: [
      'une hausse de 15 % à 42 % illustre une forte progression plutôt qu’une disparition.',
      'les données mentionnent explicitement une protection fiscale et parentale comparable.',
      'le pourcentage a presque triplé depuis 1986 au lieu de diminuer de moitié.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Témoignage familial (Bruxelles) : « Quand mes parents ont divorcé puis fondé de nouveaux foyers, j’ai d’abord craint de perdre ma place ; aujourd’hui, j’ai deux bibliothèques et quatre adultes qui m’écoutent. » Quel ton domine ?',
    answer: 'Un ton rassurant montrant une adaptation positive et l’élargissement du soutien familial',
    distractors: [
      'Une amertume profonde face à l’impossibilité de s’entendre avec les beaux-parents',
      'Une indifférence totale envers la lecture et le dialogue familial quotidien',
      'Un reproche sévère accusant les adultes de négliger son parcours scolaire',
    ],
    rationale: 'Le passage de la crainte initiale à l’image chaleureuse de « quatre adultes qui m’écoutent » exprime une évolution sereine et constructive au sein d’une famille recomposée.',
    wrongReasons: [
      'l’auteur conclut avec gratitude envers ses quatre figures parentales plutôt qu’avec amertume.',
      'la mention de deux bibliothèques et d’écoute attentive montre un lien affectif vivant.',
      'aucun reproche de négligence n’apparaît dans ce témoignage apaisé.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article sociologique (Montréal) : « Les programmes de cohabitation intergénérationnelle permettent à un étudiant d’occuper une chambre à loyer modéré chez un aîné en échange de quelques courses et d’une présence bienveillante. » Quel double besoin satisfait ce dispositif ?',
    answer: 'L’accès au logement étudiant abordable et la lutte contre l’isolement des aînés',
    distractors: [
      'Le remplacement des médecins gériatres par des étudiants sans formation sanitaire',
      'La hausse des loyers universitaires afin de financer des résidences de luxe',
      'La séparation stricte entre les quartiers étudiants et les quartiers des retraités',
    ],
    rationale: 'La cohabitation solidaire répond simultanément à la cherté du logement pour les jeunes adultes et au besoin de compagnie quotidienne et d’entraide pour les personnes âgées.',
    wrongReasons: [
      'l’étudiant apporte une présence amicale et fait des courses, sans jamais exercer d’actes médicaux.',
      'le principe repose précisément sur un loyer modéré et non sur des tarifs luxueux.',
      'ce programme rapproche les générations sous un même toit au lieu de les séparer.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Dialogue familial (Marseille) : « — Mamie, tu m’apprends ta recette de ratatouille ce week-end ? — Avec joie, ma puce, mais tu noteras tout à ta façon pour la faire vivre à ton tour. » Que valorise la grand-mère ?',
    answer: 'La transmission vivante du patrimoine culinaire adaptée par la nouvelle génération',
    distractors: [
      'Le secret absolu interdisant de partager les recettes familiales écrites',
      'La répétition rigide de gestes anciens sans aucune créativité personnelle',
      'Le refus de passer du temps en cuisine avec ses petits-enfants le week-end',
    ],
    rationale: 'En invitant sa petite-fille à noter la recette « à ta façon », la grand-mère encourage une transmission active qui honore les racines tout en accueillant la créativité des jeunes.',
    wrongReasons: [
      'la grand-mère accepte avec joie de transmettre son savoir-faire sans rien cacher.',
      'l’expression « à ta façon » invite justement à s’approprier et adapter la tradition.',
      'sa réponse enthousiaste montre son plaisir de cuisiner ensemble en famille.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Enquête (France / Belgique) : 64 % des grands-parents gardent régulièrement leurs petits-enfants pendant les vacances scolaires, économisant en moyenne 180 heures de garde payante par an aux familles. Quelle conclusion soutient cette enquête ?',
    answer: 'La solidarité intergénérationnelle constitue un soutien économique et pratique majeur pour les parents',
    distractors: [
      'Les grands-parents francophones évitent de s’impliquer dans la garde pendant les vacances',
      'L’aide des aînés augmente fortement les dépenses annuelles de garde des jeunes parents',
      'Les parents refusent de confier leurs enfants aux grands-parents en dehors des fêtes',
    ],
    rationale: 'Les 64 % d’implication régulière et les 180 heures économisées illustrent le rôle concret des grands-parents comme pilier silencieux de la conciliation vie professionnelle-vie familiale.',
    wrongReasons: [
      'près des deux tiers des grands-parents s’impliquent activement durant les congés scolaires.',
      'cette entraide familiale réduit les dépenses de garde au lieu de les accroître.',
      'l’enquête montre une confiance régulière et soutenue tout au long des vacances.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Annonce associative (Lille) : « Les Restos du Cœur et les épiceries solidaires recherchent des bénévoles chaque mardi soir pour distribuer des paniers frais et orienter les familles vers les aides municipales. » Quelle double mission est assurée ?',
    answer: 'L’aide alimentaire immédiate et l’accompagnement vers les droits sociaux',
    distractors: [
      'La vente commerciale de produits de luxe réservée aux membres cotisants',
      'L’organisation de concours gastronomiques télévisés pour restaurateurs privés',
      'La fermeture des guichets municipaux d’aide sociale dans le quartier',
    ],
    rationale: 'Les épiceries solidaires conjuguent dignité alimentaire (paniers frais) et médiation sociale afin d’aider durablement les foyers à mobiliser les dispositifs municipaux.',
    wrongReasons: [
      'les épiceries solidaires soutiennent des familles modestes et non une clientèle de luxe.',
      'l’annonce mobilise des bénévoles pour l’entraide sociale et non pour un concours télévisé.',
      'elles orientent les usagers vers les services municipaux au lieu de les remplacer.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Message de lycée (Québec) : « En donnant deux heures par mois à la banque alimentaire, vous mettez la main à la pâte pour rendre notre quartier plus chaleureux. » Dans ce contexte, que signifie « mettre la main à la pâte » ?',
    answer: 'Participer activement et concrètement à un effort collectif utile',
    distractors: [
      'Apprendre uniquement le métier de boulanger avant de s’inscrire au lycée',
      'Verser une somme d’argent anonyme sans jamais rencontrer les voisins',
      'Critiquer de loin l’organisation logistique des bénévoles du quartier',
    ],
    rationale: 'L’expression idiomatique « mettre la main à la pâte » désigne l’engagement pratique et direct dans une tâche commune afin de contribuer activement au bien collectif.',
    wrongReasons: [
      'il s’agit d’une expression figurée d’entraide et non d’un cours littéral de boulangerie.',
      'mettre la main à la pâte implique une action personnelle de terrain plutôt qu’un don passif.',
      'l’expression valorise la participation constructive à l’opposé de la critique distante.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article citoyen (France) : « Grâce au Service Civique, des jeunes de 16 à 25 ans s’engagent pendant six à douze mois dans des missions d’intérêt général — culture, écologie ou aide aux devoirs — tout en recevant une indemnité. » Quel objectif poursuit ce programme ?',
    answer: 'Encourager l’engagement citoyen rémunéré des jeunes au service de la collectivité',
    distractors: [
      'Remplacer définitivement tous les emplois publics qualifiés par des stagiaires gratuits',
      'Obliger les jeunes diplômés à quitter le pays pendant une année complète',
      'Limiter l’accès au volontariat uniquement aux retraités de plus de soixante ans',
    ],
    rationale: 'Le Service Civique ouvre aux jeunes de 16 à 25 ans une expérience structurée d’utilité sociale indemnisée dans des domaines variés comme l’éducation populaire et l’écologie.',
    wrongReasons: [
      'les missions sont encadrées, indemnisées et d’intérêt général sans supprimer les métiers qualifiés.',
      'le dispositif est volontaire et majoritairement exercé dans des structures locales nationales.',
      'l’article précise explicitement la tranche d’âge des 16 à 25 ans.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Récit de fête (Montréal) : « En mars, toute la famille se retrouve à la cabane à sucre pour déguster la tire d’érable sur la neige et écouter du violon traditionnel. » Quel lien culturel illustre cette sortie ?',
    answer: 'Une célébration printanière ancrée dans le terroir et la convivialité québécoise',
    distractors: [
      'Une cérémonie strictement silencieuse réservée aux chercheurs en sylviculture',
      'Une coutume estivale importée récemment des plages méditerranéennes',
      'Un repas individuel rapide consommé devant un écran d’ordinateur',
    ],
    rationale: 'Le « temps des sucres » réunit familles et amis au début du printemps autour de la récolte de l’érable, de la musique folklorique et de la convivialité populaire québécoise.',
    wrongReasons: [
      'la musique de violon et la réunion familiale créent une ambiance joyeuse, non silencieuse.',
      'la récolte de la sève d’érable au dégel de mars est emblématique du patrimoine québécois.',
      'le texte met l’accent sur un grand repas familial partagé loin des écrans.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique culturelle (Toulouse) : « Lors de l’Épiphanie en janvier, le plus jeune enfant passe sous la table pour attribuer chaque part de galette des Rois sans favoritisme avant de découvrir qui trouve la fève. » Que révèle ce rituel ludique ?',
    answer: 'L’importance de l’équité symbolique et du jeu partagé dans les traditions familiales',
    distractors: [
      'L’exclusion des enfants hors des repas festifs d’hiver en France',
      'Une compétition sérieuse déterminant l’héritage juridique de la famille',
      'L’interdiction de partager les pâtisseries traditionnelles entre convives',
    ],
    rationale: 'Faire distribuer les parts à l’aveugle par le benjamin garantit un tirage impartial tout en donnant aux enfants une place centrale et joyeuse dans la fête.',
    wrongReasons: [
      'au contraire, le plus jeune enfant occupe le rôle vedette de la distribution.',
      'trouver la fève et porter la couronne en papier relève purement du jeu festif.',
      'la galette des Rois est conçue spécialement pour être découpée et partagée ensemble.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Note personnelle (Abidjan / Paris) : « Même à cinq mille kilomètres de nos parents, cuisiner ensemble le thiéboudienne ou la blanquette le dimanche recrée instantanément la chaleur de la maison. » Que traduit cette observation ?',
    answer: 'La cuisine partagée fonctionne comme un vecteur puissant de mémoire affective et d’appartenance',
    distractors: [
      'La distance géographique rend impossible la préparation de plats familiaux traditionnels',
      'Les traditions culinaires africaines et françaises ne peuvent jamais coexister',
      'Manger seul des plats surgelés procure le même sentiment de lien familial',
    ],
    rationale: 'Préparer ensemble des plats emblématiques de deux patrimoines culinaires montre comment la gastronomie domestique entretient le sentiment de foyer malgré l’éloignement.',
    wrongReasons: [
      'l’auteur montre précisément que cuisiner ces plats recrée la chaleur familiale à distance.',
      'citer ensemble le thiéboudienne et la blanquette illustre une belle rencontre culturelle.',
      'l’effet chaleureux provient de la cuisine collective dominicale et non de plats isolés.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article de presse (Rabat / Lyon) : « Pendant le mois du Ramadan, l’iftar réunit proches et voisins autour de la harira et des dattes au coucher du soleil, soulignant le sens de la générosité. » Quel trait commun relie ce repas aux autres fêtes familiales ?',
    answer: 'La table partagée comme espace privilégié d’hospitalité et de lien communautaire',
    distractors: [
      'L’obligation de prendre chaque repas du soir en totale solitude',
      'L’absence de tout lien entre nourriture traditionnelle et valeurs sociales',
      'La limitation stricte des invitations aux seuls collègues de bureau',
    ],
    rationale: 'Réunir famille et voisins au moment de rompre le jeûne illustre une valeur universelle dans le monde francophone : la table conviviale comme symbole d’hospitalité et de partage.',
    wrongReasons: [
      'l’article souligne explicitement le rassemblement des proches et des voisins.',
      'les plats traditionnels servent précisément de support matériel à la générosité partagée.',
      'les invitations englobent les proches et le voisinage bien au-delà du cadre professionnel.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Dossier social (France) : « L’allongement du congé de paternité à 28 jours, dont une période obligatoire dès la naissance, vise à renforcer le lien père-enfant et l’égalité professionnelle des mères. » Quel double objectif vise cette réforme ?',
    answer: 'Impliquer davantage les pères dès la naissance et favoriser l’équité professionnelle',
    distractors: [
      'Supprimer le congé de maternité pour les femmes travaillant dans le secteur privé',
      'Réduire les allocations familiales accordées aux foyers ayant un nouveau-né',
      'Interdire aux pères de prendre un congé pendant le premier mois suivant la naissance',
    ],
    rationale: 'En rendant une part du congé de paternité obligatoire dès la naissance, la politique publique encourage la coparentalité précoce et réduit les biais d’embauche visant les femmes.',
    wrongReasons: [
      'le congé de paternité complète le congé de maternité sans jamais le remplacer.',
      'la réforme élargit le temps indemnisé au lieu de diminuer le soutien aux familles.',
      'au contraire, une période initiale devient obligatoire dès l’arrivée du nouveau-né.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Tableau comparatif (Québec) : Depuis l’instauration des garderies subventionnées à tarif réduit (CPE), le taux d’emploi des mères d’enfants de moins de 5 ans a bondi de 63 % à 81 %. Quelle conclusion s’appuie directement sur ces données ?',
    answer: 'Des services de garde publics abordables lèvent un obstacle majeur à l’emploi parental',
    distractors: [
      'Les garderies subventionnées ont réduit la participation des mères au marché du travail',
      'Le coût de la garde d’enfants n’exerce aucune influence sur la carrière des parents',
      'Les familles québécoises préfèrent renoncer totalement aux centres de la petite enfance',
    ],
    rationale: 'La progression de 18 points du taux d’emploi maternel démontre l’efficacité concrète d’une politique publique de petite enfance accessible pour soutenir l’autonomie économique des familles.',
    wrongReasons: [
      'le taux d’emploi a fortement progressé de 63 % à 81 % au lieu de reculer.',
      'ce bond significatif prouve précisément l’impact déterminant du coût de garde.',
      'l’effet massif sur l’emploi témoigne d’une très large adoption des CPE par les familles.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Enquête sur le quotidien (Suisse romande) : « Malgré le télétravail deux jours par semaine, les parents notent que la charge mentale — penser aux rendez-vous médicaux et aux fournitures — reste inégalement répartie. » Que met en lumière cette enquête ?',
    answer: 'La flexibilité horaire seule ne résout pas automatiquement l’inégale gestion domestique',
    distractors: [
      'Le télétravail élimine définitivement toute organisation médicale ou scolaire',
      'La charge mentale désigne uniquement le temps passé dans les transports publics',
      'Tous les parents suisses refusent catégoriquement de travailler à domicile',
    ],
    rationale: 'L’enquête distingue le travail visible de la « charge mentale » invisible (planification familiale), montrant qu’une répartition consciente demeure nécessaire même avec le travail hybride.',
    wrongReasons: [
      'travailler depuis chez soi ne fait pas disparaître les rendez-vous médicaux ni les tâches scolaires.',
      'le texte définit la charge mentale par la planification invisible du foyer, non les trajets.',
      'les répondants pratiquent déjà le télétravail deux jours par semaine.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'foundational', cognitiveProcess: 'apply',
    prompt: 'Courriel à une directrice d’école (Genève) : « Madame la Directrice, Je vous prie de bien vouloir m’indiquer les horaires d’inscription au club de théâtre. Veuillez agréer mes salutations distinguées. » Pourquoi cette clôture est-elle appropriée ?',
    answer: 'Elle respecte les conventions épistolaires formelles attendues avec une autorité scolaire',
    distractors: [
      'Elle exprime une familiarité amicale identique à un texto entre camarades',
      'Elle convient uniquement lorsqu’on écrit une plainte anonyme très colérique',
      'Elle mélange de façon fautive le tutoiement et le vouvoiement dans la même phrase',
    ],
    rationale: 'Le vouvoiement cohérent, l’appel « Madame la Directrice » et la formule « Veuillez agréer mes salutations distinguées » respectent exactement le registre formel requis pour la tâche Email Reply de l’AP.',
    wrongReasons: [
      'la formule finale est soutenue et protocolaire, très éloignée d’un message amical.',
      'le ton est courtois et respectueux, sans aucune colère ni anonymat.',
      'l’ensemble du courriel maintient strictement le vouvoiement sans glissement vers tu.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Dans un échange avec la mère d’un ami rencontrée pour la première fois en France, quelle phrase respecte le mieux la politesse culturelle usuelle ?',
    answer: '« Bonjour Madame, je suis ravi de faire votre connaissance. »',
    distractors: [
      '« Salut toi, ça roule ? Tu fais quoi de beau ce soir ? »',
      '« Donne-moi vite le code Wi-Fi avant qu’on passe à table. »',
      '« Hé ! Tu ressembles vachement à ton fils, dis donc ! »',
    ],
    rationale: 'Lors d’une première rencontre avec un adulte inconnu en contexte francophone européen, le vouvoiement accompagné de « Bonjour Madame » constitue la marque essentielle de politesse et de respect.',
    wrongReasons: [
      'tutoyer d’emblée un parent inconnu avec un registre argotique paraît brusque et familier.',
      'donner un ordre à l’impératif tutoyé manque gravement de courtoisie lors d’un accueil.',
      'le tutoiement accompagné de « vachement » appartient à un registre familier réservé aux pairs.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Conversation (Toulouse) : « — Pourriez-vous baisser légèrement la musique après vingt-deux heures ? — Bien sûr, pardonnez-nous, nous n’avions pas vu l’heure. » Quelle nuance exprime le conditionnel « Pourriez-vous » ?',
    answer: 'Une demande polie qui atténue l’ordre pour préserver l’harmonie entre voisins',
    distractors: [
      'Une hypothèse irréelle portant sur un événement passé lointain',
      'Un refus catégorique d’entrer en dialogue avec les habitants de l’immeuble',
      'Une menace juridique annonçant une expulsion immédiate',
    ],
    rationale: 'Le conditionnel de politesse (« Pourriez-vous ») adoucit une requête de voisinage et facilite une réaction coopérative, comme le confirme la réponse courtoise immédiate.',
    wrongReasons: [
      'ici le conditionnel présent sert à la politesse actuelle et non à une fiction passée.',
      'la formulation ouverte invite au contraire à un échange constructif entre voisins.',
      'le ton mesuré et respectueux ne comporte aucune menace juridique.',
    ],
  },

  // ==================== UNIT 2: LANGUAGE & CULTURAL IDENTITY (20) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique radiophonique (TV5MONDE) : « De Montréal à Abidjan, de Bruxelles à Dakar, le français s’enrichit d’expressions locales comme "magasiner", "septante" ou "enjailler" qui reflètent la vitalité plurielle de la Francophonie. » Quel principe décrit cette chronique ?',
    answer: 'Le français est une langue pluricentrique façonnée par toutes les sociétés francophones',
    distractors: [
      'Seul le vocabulaire parisien mérite de figurer dans la presse internationale',
      'Les régionalismes rendent impossible toute compréhension entre pays francophones',
      'Le français n’est plus parlé en dehors de l’Europe occidentale aujourd’hui',
    ],
    rationale: 'Valoriser des lexiques québécois, belges et ouest-africains montre que la langue française appartient à l’ensemble des communautés qui la parlent et la renouvellent.',
    wrongReasons: [
      'la chronique célèbre justement la richesse hors de Paris plutôt qu’une norme unique.',
      'les variations ponctuelles enrichissent la langue sans empêcher l’intercompréhension générale.',
      'citer Montréal, Abidjan et Dakar illustre le rayonnement mondial et africain du français.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Dialogue à Genève : « — Le billet coûte combien ? — Septante-cinq francs, ou nonante avec l’audioguide. » Quels nombres correspondent à « septante-cinq » et « nonante » en français suisse et belge ?',
    answer: '75 et 90',
    distractors: [
      '65 et 80 dans le système numérique standard européen',
      '17 et 19 utilisés uniquement dans les horloges suisses',
      '705 et 900 réservés aux transactions bancaires anciennes',
    ],
    rationale: 'En Suisse romande et en Belgique, « septante » (70) et « nonante » (90) remplacent les formes vigésimales « soixante-dix » et « quatre-vingt-dix », donc septante-cinq = 75 et nonante = 90.',
    wrongReasons: [
      'soixante-cinq correspond à 65 et quatre-vingts (ou huitante) à 80, non septante-cinq et nonante.',
      'dix-sept et dix-neuf désignent 17 et 19 dans toutes les variétés du français.',
      'septante-cinq et nonante sont des dizaines courantes et non des centaines.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Portrait culturel (Nouveau-Brunswick) : « Le chiac acadien, qui marie des structures françaises anciennes à des emprunts anglais, incarne pour de nombreux jeunes artistes une fierté régionale singulière. » Que traduit cette attitude ?',
    answer: 'La réappropriation positive d’un parler hybride comme marqueur d’identité communautaire',
    distractors: [
      'La honte générale des artistes acadiens devant leurs racines linguistiques',
      'La disparition complète de la musique et du théâtre en Acadie moderne',
      'Une règle officielle interdisant le français standard dans les universités canadiennes',
    ],
    rationale: 'Les créateurs acadiens revendiquent le chiac dans la chanson et la littérature comme témoignage vivant de leur histoire bilingue et de leur résilience culturelle.',
    wrongReasons: [
      'le texte parle explicitement de « fierté régionale » et non de honte linguistique.',
      'la référence aux jeunes artistes confirme une création musicale et culturelle dynamique.',
      'valoriser un parler identitaire n’interdit nullement le français standard à l’université.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'apply',
    prompt: 'Dans un guide universitaire (Québec), on lit : « Pour préparer votre dissertation, évitez les faux amis : "actuellement" veut dire "en ce moment" et "assister à" signifie "être présent à". » Quel piège ce conseil prévient-il ?',
    answer: 'La traduction littérale erronée à partir de mots anglais d’apparence voisine',
    distractors: [
      'L’oubli de la cédille sous la lettre c devant la voyelle e',
      'L’accord du participe passé avec l’auxiliaire avoir en fin de phrase',
      'La confusion entre les pronoms relatifs dont et lequel',
    ],
    rationale: 'Les faux amis comme actuellement/actually et assister à/assist piègent les apprenants anglophones qui transfèrent le sens anglais sans vérifier la valeur sémantique réelle en français.',
    wrongReasons: [
      'la cédille ne se place jamais devant e et ne concerne pas le sens des mots cités.',
      'le conseil porte sur le vocabulaire lexical et non sur l’accord grammatical du participe passé.',
      'il ne traite pas de syntaxe relative mais de confusion sémantique interlinguale.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Synthèse historique (Québec) : « Adoptée en 1977, la Charte de la langue française (Loi 101) a fait du français la langue usuelle de l’affichage public, du travail et de l’école publique au Québec. » Quel objectif fondamental poursuivait cette loi ?',
    answer: 'Assurer la vitalité publique et la transmission du français dans un continent anglophone',
    distractors: [
      'Interdire l’enseignement de toute langue étrangère dans les universités québécoises',
      'Supprimer les médias francophones au profit de chaînes uniquement anglophones',
      'Obliger toutes les provinces canadiennes à renoncer au bilinguisme fédéral',
    ],
    rationale: 'Face à la pression démographique anglophone en Amérique du Nord, la Loi 101 a renforcé la place du français dans l’espace économique, civique et scolaire québécois.',
    wrongReasons: [
      'la loi encadre la langue commune publique sans proscrire les langues étrangères à l’université.',
      'elle a au contraire consolidé l’écosystème culturel et médiatique francophone.',
      'c’est une législation provinciale québécoise qui ne régit pas le statut des autres provinces.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Débat linguistique (Paris / Montréal) : « Au lieu d’emprunter tel quel "podcast" ou "email", l’Office québécois et l’Académie française proposent "balado" et "courriel", adoptés largement dans l’administration. » Que reflète cette démarche ?',
    answer: 'Une volonté active de créer des néologismes français adaptés aux innovations technologiques',
    distractors: [
      'Le refus de recourir aux technologies numériques dans les services publics',
      'La conviction que la langue française est incapable de nommer des outils modernes',
      'L’abandon complet de toute terminologie scientifique par les institutions publiques',
    ],
    rationale: 'Proposer des équivalents clairs comme « courriel » ou « balado » illustre une politique d’enrichissement linguistique qui accompagne l’innovation numérique en français.',
    wrongReasons: [
      'créer des mots pour le numérique montre qu’on adopte ces outils tout en les nommant en français.',
      'le succès de « courriel » prouve précisément la créativité lexicale du français contemporain.',
      'les commissions terminologiques élaborent activement le lexique scientifique et technique.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Note culturelle (Bretagne / Corse / Alsace) : « Les écoles immersives associatives permettent aujourd’hui aux enfants d’apprendre le breton, le corse ou l’occitan aux côtés du français national. » Quelle évolution traduit ce modèle ?',
    answer: 'La revitalisation éducative des langues régionales en complément du français commun',
    distractors: [
      'L’abandon du français comme langue d’enseignement dans les régions côtières',
      'La fermeture obligatoire de toutes les écoles bilingues régionales en France',
      'La disparition de tout intérêt parental pour les patrimoines linguistiques locaux',
    ],
    rationale: 'L’enseignement bilingue ou immersif associe la maîtrise du français national à la sauvegarde vivante des langues régionales historiques.',
    wrongReasons: [
      'le texte précise explicitement que ces langues s’apprennent « aux côtés du français national ».',
      'le développement de ces écoles montre au contraire leur maintien et leur dynamisme.',
      'l’existence d’écoles associatives témoigne d’une forte demande familiale pour cet héritage.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Témoignage littéraire (Lyon / Alger) : « Enfant de la diaspora maghrébine en France, j’écris en français avec les rythmes de l’arabe dialectal de ma mère ; je ne suis ni divisée ni incomplète, je suis double. » Que revendique l’autrice ?',
    answer: 'Une identité biculturelle riche où deux héritages se fécondent mutuellement',
    distractors: [
      'La nécessité de choisir définitivement une seule culture et d’effacer l’autre',
      'L’impossibilité d’exprimer des souvenirs familiaux maghrébins en langue française',
      'Le rejet complet de la langue française au profit du silence littéraire',
    ],
    rationale: 'En rejetant les mots « divisée » et « incomplète » pour affirmer « je suis double », l’autrice transforme son héritage franco-maghrébin en force créative et identitaire.',
    wrongReasons: [
      'elle refuse précisément de sacrifier l’un de ses deux ancrages culturels.',
      'son écriture en français nourrie des rythmes maternels prouve la fécondité de cette rencontre.',
      'elle utilise activement le français comme langue de création littéraire personnelle.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entretien (Fort-de-France, Martinique) : « Le créole et le français cohabitent dans notre vie quotidienne : l’un porte la spontanéité des proverbes et du conte, l’autre ouvre le dialogue international francophone. » Quelle vision ressort ?',
    answer: 'Une complémentarité culturelle vivante entre langue créole locale et français international',
    distractors: [
      'Une rivalité destructive rendant impossible de maîtriser les deux langues',
      'L’absence de toute tradition orale ou proverbiale aux Antilles françaises',
      'L’inutilité du français pour communiquer hors de l’île de la Martinique',
    ],
    rationale: 'L’entretien met en valeur la richesse diglossique antillaise où créole et français assurent des fonctions complémentaires, à la fois intimes et ouvertes sur le monde.',
    wrongReasons: [
      'le locuteur décrit une cohabitation harmonieuse et non une incompatibilité destructive.',
      'le texte mentionne explicitement les proverbes et le conte comme trésors du créole.',
      'il souligne justement que le français ouvre le dialogue international francophone.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Portrait (Sénégal / Québec) : Un jeune ingénieur sénégalais installé à Québec déclare : « Parler français a facilité mon intégration professionnelle, tandis que la cuisine wolof et nos associations étudiantes gardent vivant mon lien avec Saint-Louis. » Quel phénomène illustre-t-il ?',
    answer: 'La mobilité intrafancophone combinant insertion locale et préservation des racines',
    distractors: [
      'L’assimilation totale obligeant les migrants à oublier leur culture d’origine',
      'L’absence d’échanges universitaires ou professionnels entre l’Afrique et le Québec',
      'L’impossibilité de trouver un emploi qualifié en maîtrisant le français',
    ],
    rationale: 'La langue française partagée facilite la mobilité qualifiée au sein de l’espace francophone sans exiger l’effacement des traditions culinaires et associatives d’origine.',
    wrongReasons: [
      'l’ingénieur maintient activement sa cuisine et ses liens associatifs avec Saint-Louis.',
      'son parcours illustre justement la vitalité des échanges entre le Sénégal et le Québec.',
      'le texte précise que parler français a directement favorisé son intégration professionnelle.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique jeunesse (Paris) : « En verlan, les adolescents inversent les syllabes pour créer des mots complices comme "ouf" (fou) ou "relou" (lourd), mais savent passer au français soutenu en entretien d’embauche. » Que démontre cette observation ?',
    answer: 'Les jeunes maîtrisent les registres sociaux et adaptent leur langue au contexte',
    distractors: [
      'L’usage du verlan empêche définitivement les jeunes de parler français correctement',
      'Le verlan est exigé dans les lettres de motivation adressées aux entreprises',
      'L’argot adolescent consiste uniquement à emprunter des mots latins anciens',
    ],
    rationale: 'Alterner consciemment entre verlan entre pairs (marqueur d’appartenance) et registre soutenu en entretien révèle une véritable compétence sociolinguistique pragmatique.',
    wrongReasons: [
      'la chronique souligne qu’ils passent sans difficulté au registre soutenu en entretien.',
      'au contraire, l’entretien d’embauche exige d’abandonner le verlan pour un français soigné.',
      'le verlan repose sur l’inversion ludique de syllabes françaises, non sur des emprunts latins.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Lettre d’une étudiante (Ottawa) : « Longtemps j’ai évité de parler français en public par peur de mon accent ; aujourd’hui, j’assume ma voix car l’accent raconte d’où je viens. » Quelle transformation personnelle exprime la lettre ?',
    answer: 'Le dépassement de l’insécurité linguistique vers la fierté identitaire',
    distractors: [
      'La décision d’arrêter complètement de parler français dans sa vie adulte',
      'La conviction qu’un accent régional constitue une faute grammaticale grave',
      'Le désir d’imiter mécaniquement une voix synthétique dépourvue d’accent',
    ],
    rationale: 'Passer de la gêne silencieuse à l’affirmation sereine de sa voix illustre le dépassement de l’insécurité linguistique et la valorisation de son histoire personnelle.',
    wrongReasons: [
      'l’étudiante choisit désormais de parler ouvertement en assumant sa voix.',
      'elle rejette la stigmatisation des accents en les considérant comme une richesse biographique.',
      'elle revendique son accent naturel plutôt que de chercher à l’effacer artificiellement.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Extrait d’essai (Montréal) : « Transmettre une langue d’héritage à la troisième génération ne se fait pas par la contrainte, mais par le plaisir des chansons, des films et des voyages chez les cousins. » Quelle approche privilégie l’auteur ?',
    answer: 'La motivation culturelle et affective plutôt que l’obligation scolaire stricte',
    distractors: [
      'Des punitions sévères chaque fois qu’un enfant prononce un mot étranger',
      'L’abandon volontaire de la langue patrimoniale dès la deuxième génération',
      'L’isolement des enfants loin des films et de la musique contemporaine',
    ],
    rationale: 'Associer la langue d’héritage au plaisir esthétique et aux liens familiaux chaleureux favorise une transmission durable bien plus efficacement que la contrainte.',
    wrongReasons: [
      'l’essai écarte expressément la contrainte et les méthodes punitives.',
      'l’objectif est précisément de maintenir vivante la langue jusqu’à la troisième génération.',
      'chansons et films sont recommandés comme supports vivants d’attachement à la langue.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Enquête linguistique (France / Canada) : 78 % des jeunes francophones déclarent utiliser des anglicismes techniques sur les réseaux (« liker », « streamer »), mais 84 % souhaitent que leurs enfants parlent un français riche. Quel contraste apparaît ?',
    answer: 'La créativité informelle numérique coexiste avec un fort attachement durable au français',
    distractors: [
      'L’utilisation d’anglicismes en ligne prouve que les jeunes veulent abandonner le français',
      'La grande majorité des jeunes rejette totalement la transmission du français aux enfants',
      'Aucun jeune francophone n’emploie jamais de vocabulaire anglais sur internet',
    ],
    rationale: 'Mettre côte à côte les 78 % d’emprunts numériques informels et les 84 % d’attachement à un français riche montre que le parler connecté n’efface pas la loyauté linguistique profonde.',
    wrongReasons: [
      'le chiffre de 84 % confirme au contraire un profond attachement à la transmission du français.',
      'seule une petite minorité ne souhaite pas transmettre un français riche.',
      '78 % reconnaissent employer des anglicismes techniques sur les réseaux sociaux.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Guide civique (France) : « La laïcité garantit à la fois la neutralité des services publics et la liberté de conscience de chaque citoyen, croyant ou non croyant. » Quel principe résume cette définition ?',
    answer: 'L’égalité civique fondée sur la liberté de conscience et la neutralité de l’État',
    distractors: [
      'L’interdiction faite aux citoyens de pratiquer une religion dans leur vie privée',
      'L’obligation d’adhérer à une seule confession officielle pour accéder à l’école',
      'La suppression de toute liberté d’opinion dans les débats philosophiques',
    ],
    rationale: 'Dans la tradition républicaine française (loi de 1905), la laïcité sépare les institutions publiques des cultes afin de protéger également la liberté de croire ou de ne pas croire.',
    wrongReasons: [
      'la laïcité protège la liberté de culte et de conscience privée plutôt que de l’interdire.',
      'la neutralité de l’État empêche justement d’imposer une religion officielle à l’école.',
      'la liberté de conscience garantit le pluralisme des convictions et opinions.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Observation culturelle (Paris / Abidjan) : « En entrant dans une petite boulangerie ou un bus de quartier, dire "Bonjour" avant toute demande est indispensable ; l’omettre est vite perçu comme impoli. » Quelle norme sociale cela illustre-t-il ?',
    answer: 'La salutation initiale reconnaît l’humanité de l’interlocuteur avant l’échange pratique',
    distractors: [
      'Les commerçants francophones préfèrent que les clients restent totalement silencieux',
      'La politesse verbale n’existe que lors des cérémonies diplomatiques officielles',
      'Passer directement à la commande sans saluer témoigne d’un grand respect culturel',
    ],
    rationale: 'Dans la culture francophone, le « Bonjour » préalable ouvre l’échange social en saluant la personne avant sa fonction commerciale, condition essentielle de courtoisie quotidienne.',
    wrongReasons: [
      'l’observation indique que le silence initial est perçu comme un manque de politesse.',
      'les rituels de politesse s’appliquent d’abord aux commerces et rencontres de tous les jours.',
      'omettre la salutation est au contraire ressenti comme brusque et impoli.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique civique (Suisse) : « Les votations populaires régulières invitent les citoyens à se prononcer directement sur des projets de transport, d’écologie ou de budget communal. » Quelle valeur politique cette pratique reflète-t-elle ?',
    answer: 'La démocratie participative directe et la coresponsabilité citoyenne locale',
    distractors: [
      'La concentration absolue de toutes les décisions locales sans consultation publique',
      'Le désintérêt général des habitants suisses pour les transports et l’écologie',
      'L’impossibilité de voter sur des questions environnementales en Europe',
    ],
    rationale: 'Les votations suisses traduisent une culture politique de démocratie semi-directe où les citoyens exercent régulièrement un arbitrage concret sur la vie collective.',
    wrongReasons: [
      'les consultations populaires décentralisent justement le pouvoir vers les citoyens.',
      'les thèmes cités (transport, écologie, budget) montrent une forte implication civique.',
      'les votations suisses prouvent la possibilité concrète de voter sur l’écologie.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Extrait d’interview (Bordeaux) : « Face aux stéréotypes sur ma région, j’ai décidé de ne pas me laisser marcher sur les pieds et de raconter notre histoire avec nuance. » Que signifie l’idiome « ne pas se laisser marcher sur les pieds » ?',
    answer: 'Refuser de subir passivement un manque de respect et affirmer sa dignité',
    distractors: [
      'Éviter les transports en commun bondés pendant les heures de pointe',
      'Accepter en silence toutes les caricatures régionales sans jamais répondre',
      'Porter systématiquement des chaussures de randonnée lors des interviews',
    ],
    rationale: 'L’expression figurée « ne pas se laisser marcher sur les pieds » signifie se faire respecter fermement sans accepter d’être humilié ou réduit à des clichés.',
    wrongReasons: [
      'il s’agit d’une locution figurée sur le respect personnel, non d’un conseil de métro.',
      'la négation indique justement qu’elle répond activement au lieu de se taire.',
      'le sens n’est pas littéral et ne concerne aucunement les chaussures portées.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Billet d’humeur (Montréal) : « Certes, la mondialisation facilite les voyages, mais encore faut-il qu’elle n’efface pas les voix singulières qui rendent chaque ville mémorable. » Quelle fonction remplit « Certes… mais encore faut-il » ?',
    answer: 'Concéder un avantage reconnu avant d’introduire une exigence critique essentielle',
    distractors: [
      'Rejeter intégralement toute forme de voyage ou d’échange international',
      'Énumérer chronologiquement les étapes d’un itinéraire touristique',
      'Exprimer une approbation enthousiaste sans aucune réserve ni nuance',
    ],
    rationale: 'La structure concessive « Certes… mais encore faut-il » construit une argumentation nuancée — très valorisée dans l’essai argumentatif AP — qui reconnaît un bénéfice tout en posant une condition culturelle.',
    wrongReasons: [
      'le mot « Certes » reconnaît explicitement l’avantage des voyages facilités.',
      'le billet développe un raisonnement argumentatif plutôt qu’un récit chronologique.',
      'la deuxième proposition introduit une mise en garde précise contre l’uniformisation.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Portrait d’artiste (Bruxelles) : « Quand on lui demande de choisir entre son identité flamande, wallonne ou congolaise, elle sourit : "On ne demande pas à un fleuve quel affluent il préfère." » Que suggère sa métaphore ?',
    answer: 'Ses multiples appartenances forment un tout indivisible qui nourrit sa personne',
    distractors: [
      'Elle refuse catégoriquement de reconnaître son lien avec la Belgique ou le Congo',
      'Elle estime que la géographie fluviale est plus importante que la culture',
      'Elle conseille de séparer strictement ses origines selon les saisons',
    ],
    rationale: 'Comme un fleuve naît de la confluence inséparable de ses affluents, l’artiste explique avec poésie que toutes ses racines culturelles constituent ensemble son identité unique.',
    wrongReasons: [
      'elle assume pleinement l’ensemble de ses origines sans en renier aucune.',
      'le fleuve et ses affluents servent d’image poétique pour l’identité plurielle, non de cours de géographie.',
      'la confluence fluviale symbolise l’union permanente plutôt que la séparation.',
    ],
  },

  // ==================== UNIT 3: INFLUENCES OF BEAUTY & ART (20) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Notice patrimoniale (Paris / BnF) : « Les Journées européennes du patrimoine ouvrent gratuitement chaque septembre des milliers de monuments, ateliers d’artisans et archives habituellement fermés au public. » Quel but poursuivent-elles ?',
    answer: 'Sensibiliser tous les citoyens à la richesse et à la préservation du patrimoine commun',
    distractors: [
      'Réserver la visite des monuments historiques aux seuls acheteurs privés',
      'Vendre les archives nationales aux enchères à la fin de l’été',
      'Fermer les musées publics pendant le mois de septembre pour travaux',
    ],
    rationale: 'L’ouverture gratuite de lieux historiques et d’ateliers rend le patrimoine tangible, accessible et vivant pour tous les publics, encourageant son respect collectif.',
    wrongReasons: [
      'la gratuité vise précisément l’ouverture démocratique à tous les citoyens.',
      'les archives nationales sont ouvertes à la découverte citoyenne et non mises en vente.',
      'au contraire, l’événement ouvre exceptionnellement des sites habituellement inaccessibles.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article d’architecture (Fès / Marrakech) : « Les riads traditionnels s’ouvrent sur un jardin intérieur orné de zelliges et d’une fontaine, offrant intimité familiale et fraîcheur naturelle face à la chaleur extérieure. » Que combine cette architecture ?',
    answer: 'Raffinement décoratif géométrique, intimité domestique et ingéniosité climatique',
    distractors: [
      'Façades vitrées ouvertes sur les autoroutes bruyantes sans aucune ombre',
      'Mépris complet du confort thermique au profit de matériaux industriels lourds',
      'Absence totale de végétation et d’eau dans l’habitat traditionnel marocain',
    ],
    rationale: 'Le riad illustre le lien étroit entre esthétique (mosaïques de zelliges), valeurs culturelles (intimité du foyer) et adaptation bioclimatique grâce à l’eau et l’ombre.',
    wrongReasons: [
      'le riad privilégie des murs extérieurs sobres et un patio intérieur paisible à l’abri du bruit.',
      'la fraîcheur naturelle du jardin et de la fontaine démontre une grande intelligence climatique.',
      'le texte mentionne expressément le jardin intérieur et la fontaine au cœur du riad.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage artistique (Paris) : « La réhabilitation de la gare d’Orsay en musée d’art du XIXe siècle a sauvé un chef-d’œuvre métallique tout en offrant une lumière zénithale idéale aux sculptures. » Que démontre cette transformation ?',
    answer: 'La reconversion culturelle créative peut préserver le patrimoine industriel utilement',
    distractors: [
      'Les bâtiments ferroviaires anciens doivent tous être démolis pour bâtir des musées',
      'L’architecture métallique empêche toute exposition de peintures ou de sculptures',
      'Le musée d’Orsay conserve exclusivement des locomotives modernes en fonctionnement',
    ],
    rationale: 'Transformer une gare menacée en grand musée impressionniste prouve qu’un édifice historique peut trouver une seconde vie culturelle exemplaire sans renier son architecture originelle.',
    wrongReasons: [
      'l’exemple du musée d’Orsay célèbre la sauvegarde créative face à la démolition.',
      'la verrière métallique fournit justement une lumière naturelle remarquable aux sculptures.',
      'le bâtiment abrite des collections d’art du XIXe siècle et non des trains en service.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Données muséales (France) : L’entrée gratuite dans les musées nationaux pour les résidents de l’UE de moins de 26 ans a fait bondir leur fréquentation de 48 % en cinq ans, notamment lors d’expositions temporaires. Que montre cette politique ?',
    answer: 'La gratuité ciblée lève un frein financier et démocratise la pratique culturelle des jeunes',
    distractors: [
      'Les jeunes adultes européens se désintéressent totalement des expositions muséales',
      'Supprimer le prix du billet a réduit l’affluence dans les musées nationaux',
      'Seuls les tarifs élevés encouragent les étudiants à fréquenter les galeries d’art',
    ],
    rationale: 'Une hausse de 48 % chez les moins de 26 ans confirme que le coût du billet constituait un obstacle réel et que l’accès gratuit stimule durablement la curiosité artistique.',
    wrongReasons: [
      'le bond de 48 % prouve un fort engouement des jeunes lorsque l’accès devient abordable.',
      'les données montrent au contraire une hausse de 48 % de la fréquentation des jeunes visiteurs dans les musées nationaux.',
      'la politique de gratuité produit l’effet exactement inverse d’une sélection par le prix.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Extrait critique (Gallica / Littérature francophone) : « Dans les poèmes de la Négritude portés par Aimé Césaire et Léopold Sédar Senghor, la langue française devient un instrument de dignité et d’émancipation culturelle. » Quel rôle joue la poésie ?',
    answer: 'Réaffirmer la fierté africaine et antillaise tout en renouvelant la poétique française',
    distractors: [
      'Imiter servilement les thèmes coloniaux sans remettre en cause les préjugés',
      'Éviter toute évocation de l’histoire, de la mémoire ou de l’identité collective',
      'Réduire la poésie à de simples manuels scolaires de grammaire technique',
    ],
    rationale: 'Le mouvement de la Négritude a sublimé le français en une voix lyrique puissante célébrant la dignité noire, la mémoire ancestrale et l’humanisme universel.',
    wrongReasons: [
      'Césaire et Senghor ont précisément contesté les préjugés coloniaux par une voix autonome.',
      'leur œuvre place la mémoire, la dignité et l’identité au cœur même du poème.',
      'la poésie de la Négritude est un manifeste artistique et politique, non un manuel technique.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Extrait poétique original : « Les vieux murs de la ruelle chuchotent encore / les rires des étés que le vent n’a pas effacés. » Quelle figure de style anime les murs ?',
    answer: 'La personnification qui prête une voix humaine aux pierres chargées de mémoire',
    distractors: [
      'Une comparaison technique utilisant le mot « comme » pour mesurer la rue',
      'Une statistique démographique décrivant la météo estivale de la ville',
      'Un néologisme informatique emprunté au vocabulaire des réseaux sociaux',
    ],
    rationale: 'Attribuer le verbe humain « chuchotent » aux « vieux murs » crée une personnification poétique évoquant la persistance de la mémoire communautaire dans le paysage urbain.',
    wrongReasons: [
      'aucun outil comparatif comme « comme » ou « tel » n’apparaît dans ces deux vers.',
      'le texte est lyrique et mémoriel, sans aucune donnée démographique ou météorologique.',
      'le lexique utilisé appartient entièrement au français poétique classique.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Chronique du livre (Belgique / France) : « La bande dessinée franco-belge — surnommée le "neuvième art" — aborde aujourd’hui aussi bien le reportage historique que l’autobiographie intimiste. » Quelle évolution reflète ce surnom ?',
    answer: 'La reconnaissance culturelle pleine de la bande dessinée comme art narratif majeur',
    distractors: [
      'La réduction de la bande dessinée à de simples blagues réservées aux très jeunes enfants',
      'L’interdiction d’exposer des planches dessinées dans les musées francophones',
      'Le déclin total de l’édition de bandes dessinées en Belgique et en France',
    ],
    rationale: 'L’appellation « neuvième art » et la diversité des genres (reportage, autobiographie) consacrent la bande dessinée franco-belge comme forme littéraire et graphique majeure.',
    wrongReasons: [
      'le reportage historique et l’autobiographie montrent sa grande maturité thématique.',
      'les musées et festivals comme Angoulême ou Bruxelles exposent largement les planches originales.',
      'la chronique souligne sa vitalité éditoriale et artistique actuelle.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article de cinéma (Paris / Cannes) : « Grâce au principe de l’"exception culturelle", les aides publiques du CNC soutiennent les cinéastes indépendants et préservent un réseau dense de salles d’art et d’essai. » Quel effet produit cette politique ?',
    answer: 'Maintenir la diversité créative face à l’uniformisation purement commerciale',
    distractors: [
      'Interdire la projection de tout film étranger dans les cinémas français',
      'Réserver le financement public uniquement aux superproductions publicitaires',
      'Fermer les petits cinémas indépendants de quartier au profit du streaming seul',
    ],
    rationale: 'Considérer la culture au-delà d’une simple marchandise permet de financer des premiers films, des coproductions francophones et des salles indépendantes diversifiées.',
    wrongReasons: [
      'la France projette au contraire une grande variété de films internationaux sous-titrés.',
      'les aides visent justement à soutenir les auteurs indépendants et le cinéma pluraliste.',
      'le dispositif aide à maintenir actif un vaste maillage de salles d’art et d’essai.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage culturel (Avignon / Ouagadougou) : « Qu’il s’agisse du Festival d’Avignon pour le théâtre ou du FESPACO pour le cinéma africain, les grands festivals transforment des villes entières en forums d’idées. » Quel rôle civique jouent-ils ?',
    answer: 'Favoriser la rencontre directe entre artistes, publics variés et débats de société',
    distractors: [
      'Réserver les spectacles vivants à une poignée de critiques isolés derrière des portes closes',
      'Dissocier totalement la création cinématographique des enjeux sociaux contemporains',
      'Empêcher les jeunes réalisateurs francophones de présenter leurs premières œuvres',
    ],
    rationale: 'Les grands festivals francophones font dialoguer créateurs et spectateurs dans l’espace public, stimulant la vitalité artistique et la réflexion collective.',
    wrongReasons: [
      'transformer toute une ville en forum d’idées marque l’ouverture au grand public.',
      'les débats de société sont au cœur des programmations d’Avignon et du FESPACO.',
      'ces festivals servent justement de tremplins essentiels aux talents émergents.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Note culturelle (Québec) : « Les arts du cirque contemporain nés à Montréal mêlent acrobatie, théâtre poétique et musique originale, renouvelant une tradition populaire sans recourir aux animaux sauvages. » Quelle innovation caractérise ce cirque ?',
    answer: 'La fusion de la prouesse humaine et de la mise en scène théâtrale contemporaine',
    distractors: [
      'La suppression de toute musique et narration au profit de concours sportifs secs',
      'Le retour exclusif aux ménageries itinérantes du dix-neuvième siècle',
      'L’interdiction pour les artistes québécois de partir en tournée mondiale',
    ],
    rationale: 'Le nouveau cirque québécois a réinventé l’esthétique circassienne mondiale en plaçant l’expressivité humaine, la dramaturgie et la musique au centre du spectacle.',
    wrongReasons: [
      'la note souligne expressément le rôle central du théâtre poétique et de la musique originale.',
      'il se distingue précisément par l’absence d’animaux sauvages en piste.',
      'les troupes montréalaises sont reconnues pour leur rayonnement artistique international.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Portrait musical (Bamako / Dakar) : « Accompagné de la kora à vingt-et-une cordes, le griot — ou djéli — perpétue la généalogie, les récits historiques et les conseils moraux de sa communauté. » Quelle fonction sociale exerce le griot ?',
    answer: 'Gardien vivant de la mémoire orale, médiateur social et artiste musicien',
    distractors: [
      'Simple technicien chargé d’entretenir les microphones dans les studios modernes',
      'Compositeur isolé qui refuse de chanter devant les membres de sa communauté',
      'Spécialiste étranger ignorant tout des traditions musicales d’Afrique de l’Ouest',
    ],
    rationale: 'En Afrique de l’Ouest francophone, le griot unit maîtrise musicale (kora, balafon) et transmission orale de l’histoire, des valeurs et de la cohésion communautaire.',
    wrongReasons: [
      'son rôle ancestral unit art musical, histoire orale et sagesse sociale, bien au-delà de la technique.',
      'l’art du griot s’adresse directement aux assemblées familiales et communautaires.',
      'cette tradition est profondément enracinée dans les sociétés ouest-africaines.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundational', cognitiveProcess: 'identify',
    prompt: 'Affiche estivale (France / Francophonie) : « Chaque 21 juin, la Fête de la Musique invite musiciens amateurs et professionnels à jouer gratuitement dans les rues, parcs et places publiques. » Quelle philosophie culturelle incarne cet événement ?',
    answer: 'La démocratisation joyeuse de la pratique musicale dans l’espace public pour tous',
    distractors: [
      'Une compétition payante réservée uniquement aux orchestres symphoniques d’État',
      'Une journée de silence municipal interdisant tout instrument en plein air',
      'Un salon commercial privé destiné à vendre des disques rares de collection',
    ],
    rationale: 'Créée en France en 1982 et reprise dans plus de cent pays, la Fête de la Musique célèbre la pratique amateur et professionnelle gratuite et ouverte à tous les genres musicaux.',
    wrongReasons: [
      'l’affiche invite explicitement les amateurs autant que les professionnels, sans billet payant.',
      'au contraire, les rues et places s’animent de concerts ouverts toute la soirée.',
      'son esprit repose sur le jeu vivant et gratuit, non sur la vente commerciale fermée.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Critique de disque (Oran / Marseille) : « Né en Algérie et enrichi des deux côtés de la Méditerranée, le raï mêle instruments traditionnels, synthétiseurs et textes francs sur les espoirs de la jeunesse. » Que révèle son évolution ?',
    answer: 'La musique comme passerelle transculturelle exprimant les réalités contemporaines',
    distractors: [
      'L’impossibilité de combiner instruments acoustiques anciens et sons électroniques',
      'Un répertoire figé refusant d’aborder les rêves ou difficultés des jeunes',
      'Une musique coupée de tout échange entre l’Afrique du Nord et l’Europe',
    ],
    rationale: 'Le rayonnement méditerranéen du raï illustre comment un genre populaire dialogue entre tradition, modernité sonore et vécu social de la jeunesse diasporique.',
    wrongReasons: [
      'le texte mentionne justement le mélange fécond d’instruments traditionnels et de synthétiseurs.',
      'ses paroles franches portent directement les espoirs et préoccupations de la jeunesse.',
      'son histoire relie intimement les deux rives de la Méditerranée.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Statistiques de diffusion (Canada / France) : Les quotas radiophoniques de chansons francophones (35 % à 40 %) ont permis à de nombreux auteurs-compositeurs émergents d’atteindre le grand public et de financer leurs tournées. Quel est l’effet majeur ?',
    answer: 'Protéger la visibilité économique et artistique de la création musicale en français',
    distractors: [
      'Bannir totalement les chansons anglophones des ondes radio publiques',
      'Décourager les jeunes artistes francophones d’écrire dans leur propre langue',
      'Réduire les revenus de tournée des musiciens locaux indépendants',
    ],
    rationale: 'Garantir une part minimale d’antenne aux chansons francophones soutient la découverte de nouveaux talents et la viabilité économique d’une industrie musicale plurilingue.',
    wrongReasons: [
      'des quotas de 35 % à 40 % laissent une large place aux répertoires internationaux.',
      'offrir de la visibilité sur les ondes encourage précisément l’écriture en français.',
      'la diffusion radio aide au contraire les artistes émergents à remplir leurs salles de concert.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Article d’artisanat (Lyon / Limoges) : « Les métiers d’art — soierie, porcelaine, ébénisterie — allient gestes transmis depuis des siècles et recherche contemporaine en matériaux durables. » Que désigne le « savoir-faire » ici ?',
    answer: 'L’alliance exigeante entre maîtrise artisanale héritée et innovation responsable',
    distractors: [
      'La production automatisée jetable à très bas prix sans apprentissage',
      'Le refus absolu d’intégrer des critères écologiques dans l’artisanat',
      'L’abandon des ateliers d’apprentissage au profit de logiciels seuls',
    ],
    rationale: 'Le concept francophone de « savoir-faire » valorise la précision du geste humain transmis par apprentissage tout en s’ouvrant à l’éco-conception contemporaine.',
    wrongReasons: [
      'les métiers d’art se définissent par la durabilité et la haute qualité, non le jetable.',
      'l’article évoque explicitement la recherche contemporaine en matériaux durables.',
      'la transmission manuelle dans les ateliers demeure le cœur même du savoir-faire.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Interview d’une styliste (Dakar / Paris) : « En revisitant le bogolan malien et le tissu wax dans des coupes minimalistes durables, je refuse la mode jetable qui gaspille eau et talents. » Quelle position adopte-t-elle ?',
    answer: 'Une création engagée unissant patrimoine textile africain et mode durable',
    distractors: [
      'Une défense de la surproduction vestimentaire renouvelée chaque semaine',
      'Le rejet des textiles traditionnels ouest-africains jugés dépassés',
      'L’indifférence face au gaspillage d’eau de l’industrie textile mondiale',
    ],
    rationale: 'La styliste unit création contemporaine, valorisation de savoir-faire textiles africains et critique écologique explicite de la « fast fashion » gaspilleuse.',
    wrongReasons: [
      'elle critique directement la mode jetable et privilégie des créations durables.',
      'elle met à l’honneur le bogolan et les textiles africains au centre de ses collections.',
      'elle dénonce explicitement le gaspillage d’eau et de talents humains.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Loi sur l’image publicitaire (France) : « Toute photographie commerciale dont la silhouette d’un mannequin a été affinée numériquement doit porter la mention visible "Photographie retouchée". » Quel objectif de santé publique vise cette mention ?',
    answer: 'Aider le public, surtout les jeunes, à relativiser des idéaux corporels artificiels',
    distractors: [
      'Encourager les magazines à modifier davantage le corps des mannequins',
      'Interdire l’utilisation d’appareils photographiques numériques dans la mode',
      'Prouver que les images publicitaires représentent toujours la réalité brute',
    ],
    rationale: 'Rendre transparente la retouche corporelle développe l’esprit critique face aux normes de beauté irréalistes et contribue à prévenir les troubles de l’image corporelle.',
    wrongReasons: [
      'la loi vise à décourager l’illusion de perfection irréaliste, non à multiplier les retouches.',
      'elle encadre la transparence des retouches sans proscrire la photographie numérique.',
      'la mention rappelle précisément que certaines images publicitaires ont été modifiées.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Critique d’exposition (Montréal) : « Certes, la mise en scène lumineuse éblouit au premier regard, mais le cartel trop technique laisse le visiteur néophyte sur sa faim. » Quel est le jugement global du critique ?',
    answer: 'Nuancé : il loue l’esthétique visuelle tout en regrettant une médiation peu accessible',
    distractors: [
      'Entièrement négatif, jugeant la lumière et les œuvres sans aucune valeur',
      'Purement élogieux, affirmant que les textes explicatifs sont limpides pour tous',
      'Indifférent, évitant toute appréciation positive ou négative sur l’exposition',
    ],
    rationale: 'Le critique salue la qualité visuelle (« éblouit ») puis introduit une réserve précise sur les textes explicatifs (« laisse sur sa faim » = déçoit en partie le visiteur).',
    wrongReasons: [
      'l’adverbe « Certes » et le verbe « éblouit » expriment un véritable éloge visuel.',
      'il reproche justement aux cartels d’être trop jargonneux pour le grand public.',
      'le texte formule un avis évaluatif clair sur deux aspects précis de l’exposition.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Compte rendu théâtral (Lyon) : « Loin d’être un simple divertissement, cette pièce tend un miroir sans complaisance aux absurdités de notre époque. » Que signifie l’image « tendre un miroir sans complaisance » ?',
    answer: 'Refléter lucidement les travers sociaux sans chercher à les enjoliver',
    distractors: [
      'Installer de grands miroirs décoratifs dans le hall d’entrée du théâtre',
      'Flatter le public en présentant la société comme parfaitement exemplaire',
      'Raconter exclusivement des contes merveilleux détachés de toute réalité',
    ],
    rationale: 'L’expression figurée désigne la portée critique de l’art dramatique, qui expose les contradictions de la société avec franchise et lucidité.',
    wrongReasons: [
      'le miroir est une métaphore critique classique du théâtre et non un accessoire de hall.',
      'l’expression « sans complaisance » exclut toute flatterie embellissante.',
      'la pièce s’ancre directement dans les réalités contemporaines qu’elle interroge.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Débat esthétique (Paris) : « Une fresque d’art urbain peinte sur un mur délabré perd-elle sa force critique dès qu’elle entre dans un musée ? » Quel enjeu conceptuel cette question soulève-t-elle ?',
    answer: 'La tension entre contestation populaire dans la rue et reconnaissance institutionnelle',
    distractors: [
      'La différence de prix entre la peinture acrylique et la peinture à l’huile',
      'L’impossibilité technique de photographier un mur peint en plein air',
      'Le refus des musées contemporains de s’intéresser aux artistes vivants',
    ],
    rationale: 'Cette question interroge la façon dont le contexte d’exposition transforme le sens d’une œuvre : née libre et contestataire dans la rue, son entrée au musée modifie sa réception sociale.',
    wrongReasons: [
      'le débat porte sur le sens social et politique de l’œuvre, non sur le coût des pigments.',
      'il ne s’agit pas d’un problème technique photographique mais d’un questionnement esthétique.',
      'au contraire, la question part du fait que les musées accueillent désormais le street art.',
    ],
  },
];

module.exports = { FRENCH_ITEMS_WAVE9_A };

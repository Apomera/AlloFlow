#!/usr/bin/env node
'use strict';

// 72 Original Text-Accessible AP French Language & Culture Items:
// Unit 5 (36 items: 5.1-5.6 x 6) & Unit 6 (36 items: 6.1-6.6 x 6).
// Clean UTF-8 French diacritics, concise balanced choices, 0 mojibake.

const FRENCH_ITEMS_U5_U6 = [
  // ===================== UNIT 5: FACTORS THAT IMPACT THE QUALITY OF LIFE (36 items) =====================
  // Topic 5.1 (6 items): Education Systems, Higher Learning, and Career Pathways
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (France) : « Le baccalauréat marque la fin du lycée et combine désormais contrôle continu et épreuves finales afin d\'évaluer la régularité du travail autant que la maîtrise des spécialités. » Que reflète cette réforme ?',
    answer: 'La volonté de valoriser l\'effort régulier en plus des examens finaux',
    distractors: [
      'La suppression complète de toutes les notes obtenues pendant l\'année scolaire',
      'L\'interdiction pour les lycéens de choisir des matières de spécialité',
      'La transformation du lycée en une formation uniquement réservée aux adultes',
    ],
    rationale: 'Combining continuous assessment (« contrôle continu ») with final exams rewards steady year-round academic effort alongside mastery of chosen specialized subjects.',
    wrongReasons: [
      'Continuous assessment directly counts coursework grades earned throughout the year rather than discarding them.',
      'The excerpt specifically mentions mastery of chosen specializations (« spécialités ») rather than banning choice.',
      'The baccalauréat remains the secondary-school capstone diploma for high-school students rather than an adult-only track.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « Entre l\'école secondaire et l\'université, le CÉGEP offre des programmes préuniversitaires de deux ans ainsi que des formations techniques de trois ans menant directement au marché du travail. » Quel avantage offre cette structure ?',
    answer: 'Une passerelle souple entre études supérieures et métiers qualifiés',
    distractors: [
      'L\'obligation pour chaque étudiant de suivre dix années d\'études avant de travailler',
      'La fermeture de toutes les filières techniques au profit de la seule philosophie',
      'La disparition des universités québécoises remplacées par des stages courts',
    ],
    rationale: 'Québec\'s public CÉGEP system provides both two-year university-prep paths and three-year technical diplomas, giving students flexible access to higher education or skilled careers.',
    wrongReasons: [
      'Technical CÉGEP diplomas prepare graduates for skilled employment in three years rather than requiring ten.',
      'The excerpt explicitly notes three-year technical career tracks operating right alongside pre-university programs.',
      'Pre-university CÉGEP programs directly feed into Québec universities rather than replacing them.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Suisse et France) : « La formation en alternance connaît un succès croissant : l\'étudiant partage son temps entre l\'école et l\'entreprise, perçoit un salaire et acquiert une expérience concrète. » Pourquoi cette voie attire-t-elle tant de jeunes ?',
    answer: 'Elle combine autonomie financière et insertion professionnelle rapide',
    distractors: [
      'Elle dispense totalement l\'apprenti d\'assister aux cours théoriques',
      'Elle impose des frais de scolarité beaucoup plus élevés qu\'à l\'étranger',
      'Elle interdit aux diplômés de travailler dans l\'entreprise d\'accueil',
    ],
    rationale: 'Apprenticeship-based « alternance » pays students a wage while pairing classroom study with hands-on company experience, strengthening financial independence and job placement.',
    wrongReasons: [
      'Students split their schedule between school and workplace rather than skipping theoretical classroom instruction.',
      'Paid apprenticeships lower financial burdens instead of charging steep international-style tuition fees.',
      'Host companies frequently hire their apprentices permanently upon graduation rather than barring them.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Dans les universités publiques françaises, des droits d\'inscription modestes et les bourses du CROUS visent à empêcher que le revenu familial ne ferme l\'accès aux études supérieures. » Quel principe social ce système défend-il ?',
    answer: 'L\'égalité des chances dans l\'accès à l\'enseignement supérieur',
    distractors: [
      'La sélection des étudiants universitaires uniquement selon leur fortune personnelle',
      'La privatisation intégrale de tous les logements étudiants publics',
      'La limitation des bourses d\'études aux seuls diplômes de médecine',
    ],
    rationale: 'Low public university tuition combined with means-tested CROUS grants and housing reflects the French egalitarian commitment to keeping higher education open regardless of family income.',
    wrongReasons: [
      'Modest tuition and need-based grants specifically prevent family wealth from determining university access.',
      'CROUS operates subsidized public student housing and dining halls rather than privatizing student services.',
      'CROUS scholarships support eligible students across all university fields rather than only medical degrees.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Europe francophone) : « Grâce au programme Erasmus+, des dizaines de milliers d\'étudiants français, belges et luxembourgeois passent un semestre dans une autre université européenne pour renforcer leurs compétences interculturelles. » Quel impact durable cette mobilité favorise-t-elle ?',
    answer: 'L\'ouverture linguistique et l\'employabilité dans un espace européen partagé',
    distractors: [
      'L\'annulation automatique des crédits obtenus dans le pays d\'accueil',
      'L\'obligation de renoncer définitivement à sa nationalité d\'origine',
      'La restriction des échanges universitaires aux seuls professeurs retraités',
    ],
    rationale: 'Studying abroad through Erasmus+ builds foreign-language fluency, cross-cultural adaptability, and stronger career mobility across the European labor market.',
    wrongReasons: [
      'Erasmus+ uses the ECTS transfer system so academic credits earned abroad count directly toward degrees.',
      'Student exchanges foster European citizenship alongside rather than replacing students\' home nationalities.',
      'The program primarily serves tens of thousands of university students and apprentices, not retired faculty.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Sénégal) : « À l\'université numérique Cheikh Hamidou Kane, des espaces numériques ouverts répartis dans chaque région permettent aux jeunes hors de Dakar de suivre une licence reconnue sans quitter leur famille. » Quel obstacle majeur ce modèle lève-t-il ?',
    answer: 'La concentration géographique des universités dans la capitale',
    distractors: [
      'L\'absence totale d\'enseignants francophones dans les universités sénégalaises',
      'L\'interdiction d\'accéder à des études scientifiques en Afrique de l\'Ouest',
      'Le refus des employeurs de recruter des diplômés parlant français',
    ],
    rationale: 'Regional Open Digital Spaces (« espaces numériques ouverts ») let students across Senegal earn recognized university degrees without the high cost of relocating to Dakar.',
    wrongReasons: [
      'Senegal has a rich Francophone academic tradition; the initiative solves geographic distance from Dakar.',
      'The virtual university offers broad accredited fields including STEM rather than facing bans on science.',
      'French-speaking graduates remain actively recruited; the bottleneck addressed here is regional campus access.',
    ],
  },

  // Topic 5.2 (6 items): Housing, Urban Planning, and Public Transit Quality
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Le concept de "ville du quart d\'heure", expérimenté à Paris et dans d\'autres métropoles, cherche à placer commerces, écoles, soins et espaces verts à quinze minutes à pied ou à vélo de chaque logement. » Quel objectif de qualité de vie guide cet urbanisme ?',
    answer: 'Réduire les trajets quotidiens et renforcer la vie de quartier',
    distractors: [
      'Interdire aux habitants de quitter leur arrondissement pendant toute l\'année',
      'Regrouper tous les magasins et parcs dans une seule zone industrielle périphérique',
      'Supprimer les trottoirs piétons pour accélérer la circulation des poids lourds',
    ],
    rationale: 'The "15-minute city" (« ville du quart d\'heure ») brings essential shops, schools, clinics, and parks within easy walking or biking reach to save commute time and revitalize neighborhoods.',
    wrongReasons: [
      'The concept expands convenient local access without imposing any restriction on residents traveling across town.',
      'Placing amenities close to homes reverses car-dependent peripheral zoning rather than concentrating shops outside town.',
      'Walking and cycling infrastructure widens safe pedestrian space rather than clearing sidewalks for heavy trucks.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France) : « La loi SRU impose aux grandes communes de compter au moins 20 à 25 % de logements sociaux afin de favoriser la mixité sociale et d\'éviter la relégation des familles modestes. » Quel principe républicain sous-tend cette règle ?',
    answer: 'La cohésion urbaine par la cohabitation de revenus variés',
    distractors: [
      'La séparation stricte des quartiers selon le niveau de salaire des habitants',
      'La vente obligatoire de tous les logements municipaux à des hôtels de luxe',
      'L\'interdiction de construire des immeubles collectifs près des écoles',
    ],
    rationale: 'Requiring municipalities to maintain 20–25% social housing promotes socio-economic mix (« mixité sociale ») so working-class families are not priced out into isolated outskirts.',
    wrongReasons: [
      'Social-housing quotas explicitly counter economic segregation rather than dividing neighborhoods by income.',
      'The law expands affordable public housing stock instead of converting municipal buildings into luxury hotels.',
      'Integrating family apartments near schools and transit is central to mixed-income urban planning.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Luxembourg et Dunkerque) : « En rendant les transports en commun gratuits pour tous les usagers, plusieurs collectivités constatent une hausse marquée de la fréquentation et un allègement du budget des ménages. » Quels deux effets positifs sont relevés ?',
    answer: 'Pouvoir d\'achat amélioré et report accru vers les transports collectifs',
    distractors: [
      'Fermeture progressive des lignes de bus et baisse du nombre de voyageurs',
      'Augmentation des embouteillages au centre-ville et hausse des tarifs de métro',
      'Réservation des autobus gratuits aux seuls touristes arrivant par avion',
    ],
    rationale: 'Fare-free public transit in Luxembourg and Dunkirk both lifts ridership (« hausse marquée de la fréquentation ») and lowers daily commuting expenses for households.',
    wrongReasons: [
      'Higher ridership encourages expanding bus frequency rather than shutting down public transit lines.',
      'Free transit eliminates ticket fares and encourages drivers to leave cars behind rather than increasing metro prices.',
      'The excerpt states public transit is free for all users (« tous les usagers »), benefiting residents every day.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Suisse et France) : « Dans les écoquartiers récents, les bâtiments à faible consommation énergétique entourent des cours végétalisées et des jardins partagés afin de limiter les îlots de chaleur urbains. » Comment cet aménagement améliore-t-il le cadre de vie ?',
    answer: 'Il associe sobriété énergétique, fraîcheur estivale et convivialité',
    distractors: [
      'Il recouvre l\'ensemble des espaces publics de parkings en asphalte noir',
      'Il double la facture de chauffage des habitants pendant les mois d\'hiver',
      'Il supprime tout espace collectif pour empêcher les voisins de se rencontrer',
    ],
    rationale: 'Eco-districts combine low-energy buildings with planted courtyards and community gardens, cutting utility bills, cooling urban heat islands, and fostering neighborly interaction.',
    wrongReasons: [
      'Vegetated courtyards replace heat-absorbing asphalt parking lots rather than paving over green spaces.',
      'High-efficiency insulation lowers winter heating demand rather than doubling household energy bills.',
      'Shared gardens (« jardins partagés ») intentionally create welcoming communal spaces where neighbors connect.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Montréal) : « Face à la hausse rapide des loyers, de nombreuses familles s\'organisent en coopératives d\'habitation où les résidents gèrent collectivement l\'immeuble sans but lucratif. » Quel avantage majeur offre une coopérative d\'habitation ?',
    answer: 'Des loyers stables et une gestion démocratique par les locataires',
    distractors: [
      'Des hausses de loyer mensuelles destinées à maximiser les profits privés',
      'L\'exclusion immédiate des locataires de toute décision sur l\'entretien',
      'L\'obligation de déménager dans un nouveau quartier tous les six mois',
    ],
    rationale: 'Nonprofit housing cooperatives (« coopératives d\'habitation ») keep rents affordable over time while giving residents a democratic voice in managing their shared building.',
    wrongReasons: [
      'Operating on a nonprofit basis (« sans but lucratif ») prevents speculative rent hikes aimed at private profit.',
      'Cooperative members actively participate in collective building management rather than being excluded.',
      'Affordable nonprofit co-ops are prized specifically for long-term residential stability rather than frequent moves.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « La revitalisation des centres-bourgs ruraux passe souvent par la réouverture de commerces de proximité, de maisons de santé et de gares régionales desservies par le TER. » Quel constat cet extrait met-il en évidence ?',
    answer: 'La vitalité rurale dépend de l\'accès concret aux services quotidiens',
    distractors: [
      'Les villages ruraux n\'ont besoin d\'aucune liaison ferroviaire régionale',
      'La fermeture des commerces locaux renforce automatiquement l\'attractivité des bourgs',
      'Seules les grandes capitales peuvent accueillir des médecins généralistes',
    ],
    rationale: 'Reviving small rural towns (« centres-bourgs ») relies on restoring everyday essentials—local shops, medical clinics, and regional TER trains—that sustain community life.',
    wrongReasons: [
      'Regional TER rail links are highlighted as a key pillar connecting small towns to jobs and schools.',
      'Reopening neighborhood shops—not closing them—is what brings foot traffic and vitality back to town centers.',
      'Rural health centers (« maisons de santé ») explicitly bring multidisciplinary care directly into small towns.',
    ],
  },

  // Topic 5.3 (6 items): Gastronomy, Nutrition, and Culinary Heritage (Repas gastronomique)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « En inscrivant en 2010 le "repas gastronomique des Français" au patrimoine culturel immatériel, l\'UNESCO a célébré moins le luxe des ingrédients que le rituel convivial du partage à table. » Qu\'est-ce qui fonde la valeur de cette tradition ?',
    answer: 'La convivialité, le temps pris ensemble et l\'art de la table',
    distractors: [
      'L\'obligation de dépenser une fortune dans un restaurant étoilé chaque soir',
      'L\'habitude de manger debout et seul le plus rapidement possible',
      'L\'interdiction de cuisiner des produits cultivés dans sa propre région',
    ],
    rationale: 'UNESCO recognized the French gastronomic meal primarily as a festive social custom celebrating togetherness, pleasure in taste, and shared conversation rather than expensive luxury.',
    wrongReasons: [
      'The excerpt explicitly states UNESCO honored shared conviviality rather than costly Michelin-starred luxury.',
      'Rushed solitary eating is the exact opposite of the leisurely communal table ritual recognized by UNESCO.',
      'Seasonal regional produce (« produits du terroir ») sits at the very foundation of French gastronomic heritage.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France) : « La loi ÉGalim impose aux cantines scolaires de proposer au moins 50 % de produits durables et de qualité, dont 20 % issus de l\'agriculture biologique, ainsi qu\'un menu végétarien hebdomadaire. » Quel double objectif vise cette politique ?',
    answer: 'Améliorer la nutrition des élèves et soutenir une agriculture plus durable',
    distractors: [
      'Supprimer entièrement les repas chauds servis dans les écoles publiques',
      'Remplacer tous les producteurs locaux par des plats surgelés importés',
      'Interdire aux élèves de manger des fruits et légumes frais à midi',
    ],
    rationale: 'France\'s ÉGalim school-cafeteria standards pair healthier, balanced student nutrition with public procurement that supports organic and sustainable local farming.',
    wrongReasons: [
      'French school canteens continue serving freshly prepared multi-course hot lunches rather than canceling meals.',
      'Prioritizing organic and sustainable certified products supports regional farmers rather than imported frozen meals.',
      'Weekly vegetarian menus and organic quotas actually expand fresh produce consumption at lunch.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Sénégal) : « Inscrit lui aussi au patrimoine immatériel de l\'UNESCO, le ceebu jën — riz au poisson et aux légumes mijotés — se déguste autour d\'un grand plat commun symbolisant l\'hospitalité (teranga). » Quelle valeur sociale ce plat incarne-t-il ?',
    answer: 'L\'accueil généreux et l\'unité communautaire autour d\'un même plat',
    distractors: [
      'La préférence culturelle pour des portions individuelles emballées séparément',
      'L\'abandon des recettes côtières traditionnelles au profit de la restauration rapide',
      'La séparation stricte entre les invités et les membres de la maison',
    ],
    rationale: 'Eating « ceebu jën » together from a single shared platter embodies Senegalese « teranga »—warm hospitality, generosity, and communal unity across hosts and guests.',
    wrongReasons: [
      'Sharing one central communal dish contrasts directly with isolated individually packaged servings.',
      'UNESCO recognition honors the enduring vibrancy of this coastal Senegalese dish rather than fast-food replacement.',
      '« Teranga » welcomes guests warmly into the shared circle rather than separating them from the household.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Le label AOC/AOP garantit qu\'un fromage comme le comté ou le roquefort est produit, transformé et affiné dans une aire géographique précise selon un savoir-faire codifié. » Que protège ce label ?',
    answer: 'L\'origine territoriale et la qualité traditionnelle d\'un produit',
    distractors: [
      'La fabrication industrielle anonyme du même fromage dans n\'importe quel pays',
      'L\'ajout obligatoire d\'arômes artificiels pour accélérer l\'affinage en usine',
      'La vente exclusive de ces produits dans les distributeurs automatiques',
    ],
    rationale: 'Protected designations of origin (« AOC/AOP ») tie agricultural products like Comté or Roquefort to a defined « terroir » and traditional craft standards, guarding against imitation.',
    wrongReasons: [
      'Geographic protection legally prevents outside factories from copying protected regional cheese names.',
      'AOP rules require traditional natural aging rather than industrial shortcuts with artificial flavorings.',
      'Artisanal AOP cheeses are prized in markets, cheese shops, and tables rather than restricted to vending machines.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Le Nutri-Score, système d\'étiquetage allant de A (vert) à E (rouge), aide les consommateurs pressés à comparer rapidement la qualité nutritionnelle de produits comparables en rayon. » Quelle limite les nutritionnistes rappellent-ils parfois ?',
    answer: 'Il éclaire un choix rapide mais ne remplace pas une alimentation variée',
    distractors: [
      'Il interdit légalement aux supermarchés de vendre les produits classés D ou E',
      'Il oblige chaque famille à calculer manuellement les calories de chaque repas',
      'Il s\'applique exclusivement aux fruits frais vendus sur les marchés de plein air',
    ],
    rationale: 'Nutri-Score simplifies quick in-aisle comparisons across similar packaged foods, yet nutritionists emphasize that balanced overall dietary habits matter more than any single letter grade.',
    wrongReasons: [
      'Products rated D or E remain completely legal to buy and sell; the label simply informs consumers transparently.',
      'Color-coded letters A–E are specifically designed to spare hurried shoppers from complex calorie math.',
      'Nutri-Score targets packaged processed foods in grocery aisles rather than loose fresh produce at open markets.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (France) : « L\'essor des AMAP — Associations pour le maintien d\'une agriculture paysanne — relie directement des citadins à un maraîcher local grâce à un panier hebdomadaire de légumes de saison. » Quel avantage réciproque offre ce circuit court ?',
    answer: 'Revenu stable pour l\'agriculteur et produits frais de saison pour les familles',
    distractors: [
      'Multiplication des intermédiaires commerciaux et transport aérien longue distance',
      'Livraison garantie de fraises tropicales identiques pendant tout le mois de janvier',
      'Fermeture des petites fermes familiales situées autour des villes',
    ],
    rationale: 'AMAP community-supported agriculture gives local farmers predictable pre-paid income while supplying urban households with fresh, seasonal regional produce via short supply chains.',
    wrongReasons: [
      'Short supply chains (« circuits courts ») eliminate middlemen and long-distance air freight rather than multiplying them.',
      'AMAP baskets follow local seasonal harvests rather than shipping out-of-season fruit in winter.',
      'Direct community partnerships specifically protect and sustain small peri-urban family farms.',
    ],
  },

  // Topic 5.4 (6 items): Leisure, Sports, Tourism, and Cultural Well-Being
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (France) : « Institués en 1936 par le Front populaire, les congés payés ont transformé les vacances en un droit social partagé, ouvrant l\'accès à la mer et à la montagne aux familles ouvrières. » Quelle portée historique a eue cette réforme ?',
    answer: 'La démocratisation du temps libre et des vacances familiales',
    distractors: [
      'La suppression des jours fériés afin d\'allonger la semaine de travail',
      'La réservation exclusive des plages françaises aux propriétaires privés',
      'L\'interdiction pour les salariés de quitter leur région pendant l\'été',
    ],
    rationale: 'Paid vacations (« congés payés ») introduced in 1936 democratized leisure and family travel across social classes, becoming a cornerstone of modern French quality of life.',
    wrongReasons: [
      'The 1936 reforms shortened working hours and established paid leave rather than eliminating public holidays.',
      'Paid vacations opened beaches and mountains to working-class families rather than privatizing coastlines.',
      'Workers gained the freedom and means to travel widely by train each summer instead of staying home.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Face au surtourisme qui fragilise les calanques de Marseille ou le Mont-Saint-Michel, les collectivités instaurent des réservations gratuites et promeuvent le tourisme hors saison. » Quel équilibre cherchent ces mesures ?',
    answer: 'Préserver les sites naturels tout en maintenant une économie locale vivante',
    distractors: [
      'Interdire définitivement l\'accès aux sites classés pendant toute l\'année',
      'Doubler le nombre de cars touristiques aux heures de pointe estivales',
      'Transformer les parcs nationaux en complexes commerciaux privés',
    ],
    rationale: 'Free timed reservations and off-season promotion spread visitor flows sustainably, protecting fragile ecosystems from overtourism without shutting down local hospitality livelihoods.',
    wrongReasons: [
      'Timed free reservations manage peak daily crowding rather than permanently closing sites to the public.',
      'Managing overtourism intentionally caps peak-hour crowding instead of doubling summer tour-bus traffic.',
      'Conservation policies safeguard natural parks rather than turning protected calanques into commercial malls.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Québec) : « Loin de subir l\'hiver passivement, les Montréalais investissent les parcs dès janvier pour le ski de fond, le patinage et les festivals nocturnes en plein air comme Igloofest. » Quelle attitude culturelle cet extrait illustre-t-il ?',
    answer: 'L\'appropriation joyeuse de la saison hivernale par les loisirs collectifs',
    distractors: [
      'La fermeture totale de la vie culturelle montréalaise entre novembre et avril',
      'Le refus des habitants de pratiquer toute activité physique par temps froid',
      'La dépendance exclusive aux séjours balnéaires à l\'étranger chaque week-end',
    ],
    rationale: 'Embracing cross-country skiing, skating, and outdoor winter music festivals reflects Québec\'s vibrant "nordicité"—turning harsh winter months into shared civic celebration.',
    wrongReasons: [
      'Outdoor winter festivals like Igloofest prove Montréal\'s cultural life flourishes vibrantly throughout winter.',
      'Skiing and skating in city parks demonstrate enthusiastic winter physical activity rather than avoidance.',
      'Investing in local snow parks celebrates accessible neighborhood winter leisure rather than weekly beach flights.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « En France, plus de seize millions de personnes pratiquent un sport dans un club associatif encadré en grande partie par des bénévoles, favorisant le lien social dès l\'enfance. » Quel rôle dépasse la simple performance physique ?',
    answer: 'L\'intégration sociale et l\'apprentissage de la vie collective',
    distractors: [
      'La sélection financière réservant le sport associatif aux élites fortunées',
      'L\'obligation pour chaque adhérent de devenir athlète professionnel rémunéré',
      'La suppression des compétitions locales au profit du sport solitaire chez soi',
    ],
    rationale: 'Volunteer-run community sports clubs (« clubs associatifs ») cultivate civic belonging, teamwork, and intergenerational ties across neighborhoods well beyond athletic scores alone.',
    wrongReasons: [
      'Nonprofit volunteer clubs keep membership affordable and inclusive rather than limiting access to wealthy elites.',
      'Sixteen million community members participate mainly for health and camaraderie rather than paid pro careers.',
      'Local club tournaments actively bring communities together rather than promoting isolated solo workouts.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Tourisme durable) : « Le "slow tourisme" invite les voyageurs à privilégier le train, la randonnée et les gîtes ruraux pour prendre le temps de rencontrer les habitants plutôt que d\'enchaîner cinq capitales en cinq jours. » Quelle philosophie guide cette pratique ?',
    answer: 'Privilégier la qualité des rencontres et une faible empreinte écologique',
    distractors: [
      'Accumuler un maximum de vols courts pour visiter le plus de villes possible',
      'Éviter tout contact avec les artisans et restaurateurs des régions traversées',
      'Séjourner uniquement dans de vastes complexes hôteliers fermés sur la côte',
    ],
    rationale: 'Slow tourism favors rail travel, hiking, and rural guesthouses (« gîtes »), trading rushed checklist sightseeing for deeper local encounters and lower carbon impact.',
    wrongReasons: [
      'The excerpt explicitly contrasts slow travel against rushing through five capitals in five days by air.',
      'Meeting residents and staying in local guesthouses puts human connection at the center of the trip.',
      'Rural « gîtes » immerse travelers in regional life rather than isolating them inside walled coastal resorts.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait sur les Jeux olympiques de Paris 2024 : « En utilisant 95 % d\'infrastructures existantes ou temporaires et en ouvrant des épreuves paralympiques au cœur de monuments historiques, l\'événement a cherché à conjuguer sobriété et visibilité inclusive. » Quelle intention double ressort de ce bilan ?',
    answer: 'Limiter l\'impact environnemental tout en valorisant le handisport',
    distractors: [
      'Construire des dizaines de stades neufs voués à rester vides après les Jeux',
      'Éloigner les compétitions paralympiques des lieux emblématiques de la ville',
      'Interdire l\'accès des transports publics aux spectateurs munis de billets',
    ],
    rationale: 'Relying on 95% existing or temporary venues reduces construction carbon (« sobriété »), while staging Paralympic events at iconic landmarks elevates inclusive visibility for adaptive sports.',
    wrongReasons: [
      'Reusing existing venues specifically aimed to avoid wasteful "white elephant" stadiums left empty afterward.',
      'Hosting Paralympic events right at historic monuments maximized their prestige rather than sidelining them.',
      'Paris 2024 prioritized public-transit access for spectators rather than banning transit to venues.',
    ],
  },

  // Topic 5.5 (6 items): Health Care Access, Mental Well-Being, and Social Safety Nets
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (France) : « Créée en 1945 sur le principe de solidarité nationale — chacun cotise selon ses moyens et reçoit selon ses besoins — la Sécurité sociale protège les assurés contre le coût élevé de la maladie. » Sur quelle logique repose ce modèle ?',
    answer: 'La mutualisation solidaire des risques de santé',
    distractors: [
      'Le paiement intégral de chaque hospitalisation sans aucune couverture collective',
      'La réservation des soins remboursés aux seuls citoyens ne tombant jamais malades',
      'L\'interdiction faite aux mutuelles complémentaires d\'exister en France',
    ],
    rationale: 'France\'s « Sécurité sociale » pools health risks through national solidarity—contributing according to means and receiving care according to medical need.',
    wrongReasons: [
      'Universal social insurance specifically prevents patients from bearing catastrophic hospital bills alone.',
      'Solidarity guarantees care precisely when people fall ill rather than restricting coverage to healthy citizens.',
      'Supplemental nonprofit « mutuelles » operate right alongside national health insurance to cover remaining copays.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Depuis quelques années, les universités francophones multiplient les séances gratuites de soutien psychologique afin de briser le tabou entourant l\'anxiété et l\'épuisement étudiant. » Quelle évolution culturelle ce dispositif traduit-il ?',
    answer: 'La reconnaissance croissante de la santé mentale comme enjeu public',
    distractors: [
      'L\'idée que le stress étudiant ne mérite aucune attention médicale sérieuse',
      'La suppression des examens universitaires pour tous les étudiants inscrits',
      'L\'obligation de payer des consultations privées coûteuses sur les campus',
    ],
    rationale: 'Expanding free campus counseling to break stigma (« briser le tabou ») reflects a broad cultural shift treating mental well-being as an essential pillar of public health.',
    wrongReasons: [
      'Providing dedicated university counseling treats student anxiety seriously rather than dismissing it.',
      'Psychological support helps students navigate academic pressures rather than abolishing university exams.',
      'The excerpt explicitly notes that campus psychological sessions are offered free of charge (« gratuites »).',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Québec et France) : « Les programmes de "sport sur ordonnance" permettent aux médecins de prescrire une activité physique encadrée aux patients souffrant de maladies chroniques afin de prévenir les rechutes. » Quelle approche médicale cette pratique illustre-t-elle ?',
    answer: 'La médecine préventive intégrant l\'hygiène de vie au traitement',
    distractors: [
      'L\'arrêt brutal de tout suivi médical dès qu\'un patient commence à marcher',
      'L\'imposition d\'un entraînement olympique intense aux personnes convalescentes',
      'Le remplacement complet des hôpitaux publics par des salles de musculation',
    ],
    rationale: 'Prescribing supervised physical activity (« sport sur ordonnance ») exemplifies preventive medicine that integrates healthy lifestyle habits directly alongside clinical chronic-disease care.',
    wrongReasons: [
      'Supervised activity programs operate under medical guidance rather than abruptly ending physician follow-up.',
      'Activities are gently adapted to patients\' chronic conditions rather than imposing grueling Olympic workouts.',
      'Preventive exercise reduces relapses and complements hospitals rather than replacing acute medical facilities.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Belgique et France) : « Avec le vieillissement démographique, les politiques publiques financent davantage le maintien à domicile et l\'adaptation des logements afin de préserver l\'autonomie des seniors. » Pourquoi cette orientation est-elle privilégiée ?',
    answer: 'Elle répond au souhait de nombreux aînés de vieillir chez eux dignement',
    distractors: [
      'Elle interdit aux familles de rendre visite aux personnes âgées chez elles',
      'Elle vise à fermer tous les services d\'aide-soignants dans les quartiers',
      'Elle oblige les retraités à déménager loin de leurs proches dès soixante-cinq ans',
    ],
    rationale: 'Funding home-care aides and accessible housing adaptations (« maintien à domicile ») honors most older adults\' preference to age safely and autonomously in familiar surroundings.',
    wrongReasons: [
      'Aging in place makes regular family visits easier and warmer rather than restricting contact with relatives.',
      'Home-support policies expand neighborhood nursing and care services rather than shutting them down.',
      'Adapting existing homes specifically avoids forcing seniors to relocate away from their communities.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un article sur le travail moderne, on lit : « L\'épuisement professionnel, ou burn-out, résulte souvent d\'une surcharge chronique combinée à un manque de reconnaissance au travail. » Quels deux facteurs sont identifiés ?',
    answer: 'Une charge excessive durable et une valorisation insuffisante',
    distractors: [
      'Des vacances trop longues et un nombre insuffisant de réunions quotidiennes',
      'La réduction des horaires hebdomadaires et l\'augmentation des congés payés',
      'Le choix volontaire d\'un emploi à temps partiel proche du domicile',
    ],
    rationale: 'The passage pinpoints chronic overwork (« surcharge chronique ») paired with insufficient workplace recognition (« manque de reconnaissance ») as key drivers of burnout.',
    wrongReasons: [
      'Burnout stems from chronic overwork rather than lengthy vacations or too few daily office meetings.',
      'Shorter workweeks and paid rest alleviate exhaustion rather than causing professional burnout.',
      'Choosing a convenient part-time schedule near home typically lowers work stress rather than provoking burnout.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Afrique francophone) : « Le déploiement de la couverture maladie universelle au Maroc et au Sénégal élargit l\'accès aux soins primaires pour les travailleurs du secteur informel auparavant exposés aux dépenses imprévues. » Quel progrès social cette réforme apporte-t-elle ?',
    answer: 'La sécurisation sanitaire des familles aux revenus irréguliers',
    distractors: [
      'L\'exclusion définitive des artisans et commerçants des cliniques publiques',
      'La suppression de tous les centres de santé ruraux existants',
      'L\'obligation pour chaque patient d\'être soigné uniquement à l\'étranger',
    ],
    rationale: 'Extending universal health coverage to informal-sector workers shields vulnerable families from sudden catastrophic medical bills and expands regular primary-care access.',
    wrongReasons: [
      'Universal coverage explicitly brings artisans and informal vendors into public protection rather than excluding them.',
      'Primary-care expansion strengthens local rural health clinics rather than closing existing facilities.',
      'Strengthening national health coverage enables quality care locally rather than requiring travel abroad.',
    ],
  },

  // Topic 5.6 (6 items): Persuasive Argumentation, Subjunctive Nuance, and Counter-Viewpoints
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un essai argumentatif : « Il est essentiel que les municipalités investissent dans les pistes cyclables avant que la pollution atmosphérique ne s\'aggrave davantage. » Pourquoi les verbes « investissent » et « s\'aggrave » sont-ils au subjonctif ?',
    answer: 'Parce qu\'ils expriment une nécessité et une antériorité envisagée',
    distractors: [
      'Parce qu\'ils décrivent deux événements historiques achevés au dix-neuvième siècle',
      'Parce que l\'auteur affirme une certitude scientifique déjà prouvée sans nuance',
      'Parce que le français interdit toujours l\'indicatif dans une phrase contenant « que »',
    ],
    rationale: '« Il est essentiel que » triggers the subjunctive to express imperative necessity, while « avant que ... ne » requires the subjunctive for an anticipated action not yet realized.',
    wrongReasons: [
      'Completed nineteenth-century events take past indicative tenses like the passé composé or passé simple.',
      'Expressions of objective certainty like « il est certain que » take the indicative, whereas necessity takes the subjunctive.',
      'Many « que » clauses expressing facts or certainty (e.g. « je sais que ») routinely use the indicative mood.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'essai persuasif : « Certes, la piétonnisation d\'un centre-ville suscite d\'abord l\'inquiétude de certains commerçants ; toutefois, les bilans montrent qu\'elle accroît ensuite la fréquentation des boutiques. » Quelle structure argumentative l\'auteur utilise-t-il ?',
    answer: 'La concession suivie d\'une réfutation appuyée par des faits',
    distractors: [
      'Le mépris total des préoccupations exprimées par les commerçants locaux',
      'Une contradiction involontaire qui empêche de comprendre sa thèse',
      'Un simple récit personnel dépourvu de tout argument économique',
    ],
    rationale: 'Using « Certes ... ; toutefois ... » acknowledges merchants\' initial concern (concession) before countering it with empirical evidence of higher foot traffic (rebuttal), strengthening persuasiveness.',
    wrongReasons: [
      'Acknowledging merchant worries via « Certes » shows respectful engagement rather than dismissive contempt.',
      'Concession-and-rebuttal is a classic deliberate rhetorical structure that clarifies rather than confuses a thesis.',
      'Citing commercial foot-traffic assessments (« bilans ») grounds the claim in concrete economic evidence.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Complétez la phrase argumentative dans le bon registre académique : « Je ne pense pas que le télétravail ______ à lui seul résoudre la crise du logement dans les grandes villes. »',
    answer: 'puisse',
    distractors: [
      'peut',
      'pourra',
      'pouvait',
    ],
    rationale: 'A negated opinion verb (« Je ne pense pas que ») expresses doubt rather than certainty, requiring the present subjunctive « puisse » from « pouvoir ».',
    wrongReasons: [
      '« Peut » is present indicative, used after affirmative « Je pense que » rather than negated doubt.',
      '« Pourra » is future indicative, which does not follow negated « Je ne pense pas que » in formal French.',
      '« Pouvait » is imperfect indicative, failing to match the subjunctive mood triggered by negated belief.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'une tribune : « Faut-il vraiment choisir entre dynamisme économique et qualité de vie, alors que des villes plus respirables attirent précisément les familles et les entreprises innovantes ? » Quelle fonction remplit cette question rhétorique ?',
    answer: 'Remettre en cause une fausse opposition pour défendre la complémentarité',
    distractors: [
      'Demander sincèrement au lecteur de choisir uniquement la pollution industrielle',
      'Exprimer l\'ignorance totale de l\'auteur sur les questions d\'urbanisme',
      'Clore le débat en affirmant que la qualité de vie nuit aux entreprises',
    ],
    rationale: 'The rhetorical question challenges a false dilemma, implying that cleaner, more livable cities actually strengthen economic dynamism by attracting families and innovative firms.',
    wrongReasons: [
      'The author argues for breathable, livable cities rather than advocating industrial pollution.',
      'Rhetorical questions paired with « alors que » assert a confident thesis rather than signaling ignorance.',
      'The clause explicitly states livable cities attract innovative businesses, the opposite of harming them.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Dans un essai AP French, quelle formulation nuance le mieux une thèse générale sans tomber dans l\'exagération absolue ?',
    answer: 'Si le télétravail offre davantage de souplesse, il nécessite un cadre clair pour préserver la cohésion',
    distractors: [
      'Le télétravail détruit absolument toutes les entreprises modernes sans aucune exception',
      'Tout le monde adore travailler depuis son salon et personne ne ressent jamais d\'isolement',
      'Il est totalement inutile de réfléchir aux conséquences sociales du travail à distance',
    ],
    rationale: 'Using « Si ... , il nécessite ... » balances a clear benefit with a concrete condition, demonstrating the nuanced, evidence-ready academic register valued in AP French essays.',
    wrongReasons: [
      'Sweeping absolutes like « absolument toutes ... sans aucune exception » weaken academic credibility.',
      'Claiming nobody ever feels isolated overgeneralizes and ignores well-documented social trade-offs.',
      'Dismissing social consequences outright shuts down analysis instead of engaging multiple perspectives.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Loin de constituer un luxe superflu, les espaces verts urbains jouent un rôle sanitaire mesurable en abaissant la température estivale et le stress quotidien. » Que met en relief la tournure « Loin de » ?',
    answer: 'Elle écarte une objection réductrice avant d\'affirmer une valeur essentielle',
    distractors: [
      'Elle indique que les parcs publics sont situés trop loin des habitations',
      'Elle reconnaît que les arbres en ville coûtent trop cher pour être plantés',
      'Elle propose de remplacer les jardins municipaux par des cliniques privées',
    ],
    rationale: '« Loin de » (far from) preemptively dismisses the shallow objection that parks are a mere luxury, pivoting sharply to their measurable cooling and mental-health benefits.',
    wrongReasons: [
      'Here « loin de » is an argumentative connector rejecting a misconception rather than a literal geographic distance.',
      'The sentence champions green spaces as vital health infrastructure rather than complaining about planting costs.',
      'Highlighting parks\' measurable health value supports preserving gardens rather than replacing them with clinics.',
    ],
  },

  // ===================== UNIT 6: ENVIRONMENTAL, POLITICAL, AND SOCIETAL CHALLENGES (36 items) =====================
  // Topic 6.1 (6 items): Climate Change, Biodiversity, and Ecological Transition
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Signé en 2015 lors de la COP21, l\'Accord de Paris engage la communauté internationale à contenir le réchauffement climatique nettement en dessous de 2 °C par rapport à l\'ère préindustrielle. » Quel est le cœur de cet accord ?',
    answer: 'Un engagement collectif mondial pour limiter la hausse des températures',
    distractors: [
      'Une loi municipale s\'appliquant uniquement aux arrondissements de Paris',
      'Un traité encourageant l\'augmentation rapide de la combustion du charbon',
      'Une convention réservée exclusivement aux pays situés en Europe occidentale',
    ],
    rationale: 'The 2015 Paris Agreement is a landmark global climate accord uniting nations worldwide to curb greenhouse emissions and keep warming well below 2°C.',
    wrongReasons: [
      'Named after its host city, the treaty binds the global international community rather than only Paris neighborhoods.',
      'Limiting global warming requires cutting fossil-fuel emissions rather than expanding coal combustion.',
      'Nearly every country on Earth signed the Paris Agreement, far beyond Western Europe alone.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Sahel francophone) : « Du Sénégal à Djibouti, l\'initiative africaine de la Grande Muraille Verte associe reboisement, restauration des sols et activités agricoles durables pour freiner la désertification. » En quoi ce projet dépasse-t-il la simple plantation d\'arbres ?',
    answer: 'Il lie protection écologique et création de moyens de subsistance locaux',
    distractors: [
      'Il construit un mur en béton armé empêchant toute circulation humaine',
      'Il interdit aux villages sahéliens de cultiver des terres restaurées',
      'Il remplace les espèces végétales locales par des pelouses artificielles',
    ],
    rationale: 'Africa\'s Great Green Wall (« Grande Muraille Verte ») integrates soil restoration, native planting, and sustainable farming so ecological recovery directly strengthens rural livelihoods.',
    wrongReasons: [
      'The name is metaphorical for a living belt of restored land rather than a concrete physical barrier.',
      'Sustainable local agriculture is a central pillar of the project rather than being barred from restored lands.',
      'Restoring dryland biodiversity relies on hardy native trees and crops rather than synthetic artificial turf.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Polynésie française et Antilles) : « Face à la montée du niveau de la mer et au blanchissement des récifs coralliens, les aires marines protégées visent à renforcer la résilience des écosystèmes insulaires. » Quelle double menace touche ces territoires ?',
    answer: 'L\'élévation océanique et la dégradation thermique des coraux',
    distractors: [
      'L\'avancée des glaciers continentaux et le gel hivernal prolongé des lagons',
      'La disparition complète des vents marins autour des îles tropicales',
      'L\'assèchement total de l\'océan Pacifique dans les zones côtières',
    ],
    rationale: 'Island Francophone territories face both sea-level rise (« montée du niveau de la mer ») and ocean-warming coral bleaching (« blanchissement des récifs »), prompting marine sanctuaries.',
    wrongReasons: [
      'Tropical islands in Polynesia and the Caribbean face warming seas rather than continental glaciers or frozen lagoons.',
      'Marine protected areas address warming and sea-level impacts rather than a disappearance of trade winds.',
      'Sea levels are rising rather than drying up across Pacific coastal island communities.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec et France) : « Les canicules estivales plus fréquentes et les feux de forêt boréale rappellent que la transition écologique exige à la fois de réduire nos émissions et d\'adapter nos infrastructures. » Quels deux volets d\'action sont jugés complémentaires ?',
    answer: 'L\'atténuation des causes climatiques et l\'adaptation aux effets déjà présents',
    distractors: [
      'L\'attente passive jusqu\'en 2100 et la suppression des alertes météorologiques',
      'L\'abandon des forêts boréales et la fermeture des réseaux électriques',
      'La négation des vagues de chaleur et l\'arrêt des recherches environnementales',
    ],
    rationale: 'Effective climate policy combines mitigation (« réduire nos émissions ») to curb future warming with adaptation (« adapter nos infrastructures ») to cope with heatwaves and wildfires already occurring.',
    wrongReasons: [
      'Rising heatwaves and boreal fires call for urgent action and strong warnings rather than waiting until 2100.',
      'Forest management and resilient power grids protect communities rather than abandoning forests or electricity.',
      'The excerpt explicitly recognizes intensifying heatwaves and urges science-backed ecological transition.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Madagascar) : « Abritant des milliers d\'espèces endémiques comme les lémuriens, Madagascar mobilise des gardes forestiers communautaires pour concilier protection de la biodiversité et besoins des villages voisins. » Que signifie le terme « endémiques » ?',
    answer: 'Propres à une région précise et introuvables naturellement ailleurs',
    distractors: [
      'Introduites récemment par les navires marchands venus d\'Europe',
      'Capables de survivre uniquement dans les zones urbaines industrielles',
      'Communes sur l\'ensemble des cinq continents de manière identique',
    ],
    rationale: 'In ecology, « espèces endémiques » denotes native species unique to a specific geographic area—like Madagascar\'s lemurs—making local habitat protection irreplaceable.',
    wrongReasons: [
      'Recently introduced non-native species are invasive or exotic, the exact opposite of native endemic wildlife.',
      'Endemic forest wildlife relies on intact natural habitats rather than industrial urban environments.',
      'Species found identically across all five continents are cosmopolitan rather than regionally endemic.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Pour rendre la transition écologique socialement juste, plusieurs économistes proposent de financer la rénovation thermique des logements mal isolés en priorité pour les ménages modestes. » Quel lien cette proposition établit-elle ?',
    answer: 'Réduire à la fois les émissions de carbone et la précarité énergétique',
    distractors: [
      'Augmenter les factures de chauffage des locataires à faibles revenus',
      'Réserver les subventions écologiques aux propriétaires de résidences secondaires',
      'Opposer systématiquement protection du climat et solidarité sociale',
    ],
    rationale: 'Targeting home insulation subsidies (« rénovation thermique ») to lower-income households cuts heating emissions while simultaneously slashing winter utility bills—a socially just transition.',
    wrongReasons: [
      'Better thermal insulation lowers winter heating bills rather than increasing costs for modest households.',
      'Prioritizing low-income families directs public aid where need is greatest instead of funding vacation homes.',
      'The proposal explicitly bridges climate action and social solidarity rather than pitting them against each other.',
    ],
  },

  // Topic 6.2 (6 items): Sustainable Agriculture, Water Security, and Circular Economy
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (France) : « Depuis la loi anti-gaspillage de 2016, les grandes surfaces n\'ont plus le droit de détruire leurs invendus alimentaires consommables et doivent les donner à des associations caritatives. » Quel double effet produit cette loi ?',
    answer: 'Elle limite le gaspillage alimentaire tout en soutenant l\'aide sociale',
    distractors: [
      'Elle oblige les supermarchés à jeter tous les produits trois jours avant la date',
      'Elle interdit aux banques alimentaires de distribuer des fruits et légumes frais',
      'Elle supprime tout contrôle sanitaire sur les aliments donnés aux associations',
    ],
    rationale: 'France\'s landmark anti-food-waste law bans supermarkets from destroying edible unsold groceries, redirecting safe surplus food to charities to fight both waste and hunger.',
    wrongReasons: [
      'The law explicitly prohibits discarding edible food rather than forcing stores to throw groceries away early.',
      'Food banks actively receive and distribute fresh produce under supermarket donation partnerships.',
      'Donations must remain fully consumable (« consommables ») under strict food-safety standards.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Contrairement au modèle linéaire "extraire, fabriquer, jeter", l\'économie circulaire conçoit des objets durables, réparables et recyclables afin de réduire la pression sur les ressources naturelles. » Quelle rupture ce modèle propose-t-il ?',
    answer: 'Allonger le cycle de vie des biens et réintégrer les matières en boucle',
    distractors: [
      'Accélérer l\'extraction minière pour produire davantage d\'emballages jetables',
      'Interdire le recyclage du verre et du métal dans les communes françaises',
      'Réduire la durée de garantie légale de tous les équipements ménagers',
    ],
    rationale: 'Circular economics replaces single-use take-make-waste consumption with durable design, repair, reuse, and material recycling to keep resources circulating productively.',
    wrongReasons: [
      'Circularity minimizes raw-material extraction and disposable packaging rather than accelerating mining.',
      'Recycling glass, metal, and fibers is a core pillar of the circular economy rather than being banned.',
      'Extending product durability and repair rights runs directly counter to shrinking legal warranties.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Tunisie et Maroc) : « Face aux sécheresses prolongées, des coopératives agricoles adoptent l\'irrigation au goutte-à-goutte et la réutilisation d\'eaux usées traitées pour préserver les nappes phréatiques. » Quelle ressource vitale ces techniques protègent-elles ?',
    answer: 'Les réserves d\'eau douce souterraines',
    distractors: [
      'Les gisements maritimes de pétrole brut en haute mer',
      'Les réseaux routiers asphaltés reliant les ports commerciaux',
      'Les réserves forestières de sapins dans les régions alpines',
    ],
    rationale: 'Drip irrigation (« goutte-à-goutte ») and treated wastewater reuse curb evaporation and over-pumping, safeguarding precious underground freshwater aquifers (« nappes phréatiques »).',
    wrongReasons: [
      '« Nappes phréatiques » refers to underground freshwater tables rather than offshore crude-oil deposits.',
      'Agricultural water-saving techniques protect soil and aquifers rather than maintaining commercial highways.',
      'The excerpt concerns drought-resilient farming in North Africa rather than alpine fir forests.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « L\'agroécologie combine rotation des cultures, haies bocagères et engrais organiques pour maintenir la fertilité naturelle des sols tout en réduisant le recours aux pesticides chimiques. » Quel principe guide cette pratique agricole ?',
    answer: 'Travailler avec les équilibres biologiques naturels des écosystèmes',
    distractors: [
      'Cultiver une seule plante identique sur la même parcelle pendant cinquante ans',
      'Raser toutes les haies rurales pour éliminer les insectes pollinisateurs',
      'Remplacer la terre agricole par des produits chimiques de synthèse purs',
    ],
    rationale: 'Agroecology harnesses natural ecological processes—crop rotation, hedgerows for beneficial wildlife, and organic compost—to nourish soil health with fewer chemical inputs.',
    wrongReasons: [
      'Crop rotation deliberately alternates plant families each season rather than practicing 50-year monoculture.',
      'Planting hedgerows (« haies bocagères ») shelters pollinators and prevents erosion rather than clearing habitats.',
      'Agroecology reduces synthetic chemical dependence by enriching living organic soil fertility.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (France et Belgique) : « L\'interdiction de la vaisselle jetable dans la restauration sur place pousse les enseignes à adopter des contenants réutilisables lavés après chaque service. » Quel bénéfice environnemental concret en résulte ?',
    answer: 'Une forte diminution des déchets d\'emballages à usage unique',
    distractors: [
      'Une augmentation massive des gobelets en plastique abandonnés dans les rues',
      'La fermeture obligatoire de tous les restaurants servant des repas chauds',
      'L\'interdiction d\'utiliser de la vaisselle en céramique ou en verre lavable',
    ],
    rationale: 'Requiring washable reusable tableware for dine-in service eliminates vast quantities of single-use paper and plastic packaging waste generated daily by fast-casual restaurants.',
    wrongReasons: [
      'Replacing disposable cups with reusable tableware sharply reduces street litter instead of increasing plastic waste.',
      'Restaurants remain open and continue serving meals while switching dine-in trays to washable containers.',
      'Washable glass, ceramic, or durable reusable dishes are precisely what the regulation encourages.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec et Suisse) : « Le système de consigne élargie sur les bouteilles en verre, en plastique et les canettes incite les citoyens à rapporter leurs contenants contre un remboursement modique, portant le taux de recyclage au-delà de 80 %. » Pourquoi la consigne est-elle si efficace ?',
    answer: 'Elle associe incitation financière simple et collecte triée de qualité',
    distractors: [
      'Elle impose une amende pénale sévère à chaque achat de boisson gazeuse',
      'Elle interdit aux commerces d\'alimentation de vendre des bouteilles en verre',
      'Elle mélange volontairement les canettes avec les déchets organiques ménagers',
    ],
    rationale: 'Bottle deposit-return schemes (« la consigne ») combine a small refundable financial incentive with clean source-separated returns, driving recycling rates above 80%.',
    wrongReasons: [
      'Deposits are refunded upon returning the empty container rather than functioning as a criminal fine.',
      'Deposit programs actively support refillable and recyclable glass bottles rather than banning their sale.',
      'Returning bottles separately keeps clean recyclables uncontaminated by household organic waste.',
    ],
  },

  // Topic 6.3 (6 items): Economic Inequality, Youth Employment, and Fair Trade
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Le commerce équitable garantit aux producteurs de cacao ivoiriens ou de café haïtiens un prix minimal rémunérateur ainsi qu\'une prime collective destinée aux écoles et cliniques locales. » Quel déséquilibre ce modèle corrige-t-il ?',
    answer: 'La vulnérabilité des petits producteurs face aux cours mondiaux instables',
    distractors: [
      'L\'impossibilité pour les consommateurs européens d\'acheter du chocolat ou du café',
      'Le coût trop élevé des salaires agricoles dans les régions tropicales',
      'L\'absence totale de coopératives agricoles en Afrique et dans les Caraïbes',
    ],
    rationale: 'Fair trade (« commerce équitable ») sets a fair floor price and community development premium, shielding smallholder cacao and coffee growers from volatile global commodity swings.',
    wrongReasons: [
      'Coffee and chocolate are widely available; fair trade ensures growers earn a dignified livelihood from them.',
      'The model raises underpaid smallholder earnings rather than claiming tropical farm wages are too high.',
      'Fair-trade certification specifically partners with organized farmer cooperatives across Africa and the Caribbean.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France et Belgique) : « L\'économie sociale et solidaire (ESS) regroupe coopératives, mutuelles et associations qui réinvestissent l\'essentiel de leurs excédents dans leur mission sociale plutôt que dans des dividendes privés. » Qu\'est-ce qui distingue l\'ESS d\'une entreprise classique ?',
    answer: 'La primauté de l\'utilité sociale sur la recherche du profit maximal',
    distractors: [
      'L\'interdiction absolue de rémunérer les salariés travaillant dans le secteur',
      'L\'absence totale de tout budget équilibré ou de gestion financière rigoureuse',
      'La réservation exclusive de ses emplois aux fonctionnaires d\'État',
    ],
    rationale: 'The Social and Solidarity Economy (« ESS ») prioritizes collective social utility and democratic governance, reinvesting surpluses into its mission instead of maximizing private shareholder dividends.',
    wrongReasons: [
      'ESS cooperatives and nonprofits employ millions of salaried workers while balancing social goals and sustainability.',
      'ESS organizations maintain sound financial management so they can reinvest surpluses durably in their mission.',
      'Cooperatives, mutuals, and associations are private-law collective enterprises rather than civil-service agencies.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Pour lutter contre le chômage des jeunes sans diplôme, les "Écoles de la deuxième chance" proposent un parcours individualisé mêlant remise à niveau, stages en entreprise et mentorat. » Quelle philosophie d\'insertion guide ce programme ?',
    answer: 'Offrir un accompagnement sur mesure valorisant les compétences pratiques',
    distractors: [
      'Écarter définitivement du marché du travail tout jeune ayant quitté le lycée tôt',
      'Remplacer tous les stages professionnels par des examens théoriques abstraits',
      'Exiger dix ans d\'expérience préalable avant d\'accepter un candidat',
    ],
    rationale: 'Second-Chance Schools combine tailored skill building, internships, and mentoring to help out-of-school youth rebuild confidence and transition smoothly into lasting employment.',
    wrongReasons: [
      'The program exists specifically to re-open career pathways for early school leavers rather than excluding them.',
      'Hands-on company internships sit at the heart of the curriculum alongside core skill refreshers.',
      'These schools welcome young people starting out without prior credentials rather than demanding ten years\' experience.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Afrique francophone) : « Des incubateurs technologiques à Dakar, Abidjan et Kigali accompagnent de jeunes entrepreneures dans la création de start-ups locales répondant aux besoins quotidiens en agriculture, logistique et éducation. » Quelle dynamique cet extrait révèle-t-il ?',
    answer: 'Une innovation endogène portée par la jeunesse pour des défis locaux',
    distractors: [
      'La dépendance passive envers des solutions étrangères inadaptées au terrain',
      'L\'exclusion systématique des femmes des métiers du numérique et de la gestion',
      'L\'abandon complet des secteurs agricoles et éducatifs par les entrepreneurs',
    ],
    rationale: 'Tech incubators supporting young women founders across Dakar, Abidjan, and Kigali highlight homegrown innovation crafting practical solutions for regional agriculture, logistics, and education.',
    wrongReasons: [
      'Local start-ups actively build tailored African solutions rather than passively relying on ill-fitting imports.',
      'The excerpt specifically highlights supporting young women entrepreneurs (« jeunes entrepreneures »).',
      'Agriculture and education are explicitly named as priority sectors for these emerging start-ups.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « En France, l\'index d\'égalité professionnelle oblige les entreprises de plus de cinquante salariés à publier chaque année un score mesurant les écarts de salaire et de promotion entre femmes et hommes. » Quel levier cet outil utilise-t-il ?',
    answer: 'La transparence publique pour inciter à corriger les inégalités salariales',
    distractors: [
      'Le secret absolu sur les rémunérations afin d\'éviter toute discussion interne',
      'La suppression obligatoire des congés maternité dans les grandes sociétés',
      'L\'interdiction pour les entreprises de recruter plus de cinquante employés',
    ],
    rationale: 'Requiring companies to publish an annual gender-equality score uses public transparency and corrective benchmarks to close persistent pay and promotion gaps.',
    wrongReasons: [
      'Publishing annual scores increases wage transparency directly instead of hiding pay disparities in secrecy.',
      'The index specifically penalizes firms that fail to give raises after maternity leave rather than cutting leave.',
      'Companies above fifty staff continue growing freely while taking accountability for equitable pay practices.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'analyse sociale : « L\'accès équitable aux transports, au logement et aux études conditionne la mobilité sociale bien davantage que le seul mérite individuel proclamé en théorie. » Quelle thèse défend l\'auteur ?',
    answer: 'Les conditions matérielles structurelles pèsent lourdement sur l\'égalité des chances',
    distractors: [
      'Le talent individuel suffit toujours à surmonter l\'absence d\'écoles et de transports',
      'Les politiques publiques de logement n\'ont aucun effet sur l\'avenir des jeunes',
      'La mobilité sociale dépend uniquement du hasard climatique des régions',
    ],
    rationale: 'The analyst argues that concrete structural access—transit, affordable housing, and quality schooling—shapes real social mobility far more than abstract rhetoric about pure individual merit.',
    wrongReasons: [
      'The excerpt directly challenges the notion that individual merit alone overcomes missing structural support.',
      'Housing, transit, and education access are identified as decisive levers shaping youth trajectories.',
      'Socio-economic infrastructure—not regional weather luck—is the structural factor emphasized by the author.',
    ],
  },

  // Topic 6.4 (6 items): Migration, Integration, and Global Citizenship
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Québec et France) : « Les cours gratuits de francisation offerts aux nouveaux arrivants facilitent la recherche d\'emploi, le suivi scolaire des enfants et la participation à la vie civique locale. » Quel rôle central joue l\'apprentissage de la langue d\'accueil ?',
    answer: 'Un levier concret d\'autonomie quotidienne et d\'intégration citoyenne',
    distractors: [
      'Un obstacle administratif conçu pour retarder l\'obtention d\'un emploi local',
      'Une obligation d\'effacer définitivement sa langue maternelle au sein du foyer',
      'Un programme payant réservé exclusivement aux touristes de passage',
    ],
    rationale: 'Free « francisation » language classes equip newcomers to find work, engage with their children\'s schools, and participate fully in community civic life.',
    wrongReasons: [
      'Language courses actively speed up workforce integration rather than acting as an employment barrier.',
      'Learning the host language adds civic autonomy without requiring families to erase their heritage language at home.',
      'The excerpt explicitly notes these courses are offered free of charge to newcomers rather than tourists.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « À Paris, le Musée national de l\'histoire de l\'immigration rappelle que les vagues migratoires successives ont façonné l\'économie, la gastronomie, le sport et les arts de la France contemporaine. » Quelle perspective historique ce musée propose-t-il ?',
    answer: 'L\'immigration comme composante durable de l\'histoire nationale partagée',
    distractors: [
      'L\'idée que la société française est restée fermée à tout apport extérieur',
      'La limitation de l\'apport des migrants au seul secteur de la construction',
      'L\'affirmation que les migrations n\'ont commencé qu\'au vingt-et-unième siècle',
    ],
    rationale: 'Highlighting migration\'s enduring imprint across economics, cuisine, sports, and arts frames immigration as an integral thread of France\'s shared national story.',
    wrongReasons: [
      'Documenting successive waves of newcomers disproves the myth of a culturally sealed society.',
      'The excerpt names cuisine, sports, and arts alongside the economy, far beyond construction alone.',
      'Referencing « vagues migratoires successives » highlights centuries of history rather than only the 21st century.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Afrique francophone et Europe) : « Les transferts financiers et les projets associatifs des diasporas financent souvent des écoles, des centres de santé et des micro-entreprises dans les villages d\'origine. » Quel phénomène positif cet extrait illustre-t-il ?',
    answer: 'Le codéveloppement reliant les diasporas à leurs communautés d\'origine',
    distractors: [
      'La rupture totale de tout lien affectif entre les migrants et leur pays natal',
      'La suppression des écoles locales remplacées par des bureaux bancaires',
      'L\'interdiction légale d\'envoyer une aide financière à sa famille à l\'étranger',
    ],
    rationale: 'Remittances and diaspora civic associations channeling resources into hometown schools, clinics, and micro-enterprises exemplify « codéveloppement » linking host and origin communities.',
    wrongReasons: [
      'Ongoing philanthropic and family investment demonstrates strong enduring ties rather than severed bonds.',
      'Diaspora projects actively build and fund village schools and clinics rather than closing them.',
      'The passage highlights active cross-border solidarity transfers rather than any ban on family support.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « La non-reconnaissance rapide des diplômes obtenus à l\'étranger contraint parfois des médecins ou ingénieurs immigrés à occuper des emplois sans rapport avec leur qualification. » Quel enjeu économique et humain ce texte soulève-t-il ?',
    answer: 'Le gaspillage de compétences qualifiées faute d\'équivalences fluides',
    distractors: [
      'Le manque de motivation des professionnels immigrés pour exercer leur métier',
      'L\'excédent massif de médecins dans toutes les régions francophones rurales',
      'La suppression complète des universités d\'ingénierie hors d\'Europe',
    ],
    rationale: 'Slow foreign-credential recognition forces trained doctors and engineers into mismatched jobs (« déqualification »), wasting valuable human talent needed by host societies.',
    wrongReasons: [
      'The barrier is administrative credential recognition rather than any lack of motivation among professionals.',
      'Many Francophone regions actually face doctor shortages, making wasted medical skills doubly costly.',
      'Skilled immigrants earned legitimate degrees abroad; the bottleneck lies in streamlined equivalency procedures.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « L\'Organisation internationale de la Francophonie (OIF) rassemble des États sur cinq continents autour de la promotion du français, de la diversité culturelle et de la coopération éducative. » Que représente la Francophonie institutionnelle ?',
    answer: 'Un espace multilatéral de dialogue linguistique et de solidarité',
    distractors: [
      'Une alliance militaire fermée réservée aux pays d\'Europe centrale',
      'Une entreprise privée commercialisant des dictionnaires électroniques',
      'Un organisme exigeant la disparition de toutes les langues nationales locales',
    ],
    rationale: 'Spanning five continents, the OIF fosters multilateral diplomatic, educational, and cultural cooperation rooted in French alongside respect for multilingual cultural diversity.',
    wrongReasons: [
      'The OIF is a peaceful cultural, linguistic, and diplomatic organization spanning five continents, not a military bloc.',
      'It is an intergovernmental international organization rather than a private commercial publishing firm.',
      'Promoting cultural diversity explicitly values partner nations\' local languages alongside French.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Droit international) : « La montée des océans et la désertification poussent aujourd\'hui des juristes à débattre d\'un statut protecteur pour les déplacés climatiques, absents des conventions de 1951 sur les réfugiés. » Quelle lacune juridique est pointée ?',
    answer: 'L\'inadaptation partielle des traités anciens aux migrations environnementales',
    distractors: [
      'L\'absence totale de tout traité international protégeant les réfugiés politiques',
      'L\'interdiction faite aux chercheurs d\'étudier les conséquences du climat',
      'La certitude que les changements climatiques ne déplaceront jamais aucune population',
    ],
    rationale: 'Because the 1951 Refugee Convention focused on persecution rather than environmental collapse, legal scholars debate new protections for people displaced by sea-level rise and desertification.',
    wrongReasons: [
      'The 1951 convention actively protects political refugees; the gap specifically involves climate-driven displacement.',
      'Legal and climate experts are openly debating this issue rather than being barred from studying it.',
      'Rising seas and desertification are already displacing vulnerable populations, motivating the legal debate.',
    ],
  },

  // Topic 6.5 (6 items): Human Rights, Civic Participation, and Press Freedom
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Proclamée en 1789, la Déclaration des droits de l\'homme et du citoyen affirme la liberté d\'expression et l\'égalité devant la loi, inspirant encore aujourd\'hui le bloc de constitutionnalité français. » Quel héritage durable ce texte laisse-t-il ?',
    answer: 'Un socle juridique fondamental garantissant les libertés publiques',
    distractors: [
      'Un règlement fiscal ancien sans aucune valeur dans le droit contemporain',
      'Une charte réservant les droits civiques uniquement aux propriétaires terriens',
      'Un décret interdisant la publication de journaux d\'opinion en France',
    ],
    rationale: 'Still embedded in France\'s constitutional framework (« bloc de constitutionnalité »), the 1789 Declaration anchors modern legal guarantees of free expression and equality under the law.',
    wrongReasons: [
      'The excerpt explicitly notes it remains active within France\'s constitutional block today, not an obsolete tax rule.',
      'It proclaimed universal equality before the law rather than restricting civic rights to landed elites.',
      'Article 11 of the 1789 Declaration famously protected free communication of thoughts and press opinion.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Basée à Paris, l\'organisation Reporters sans frontières publie chaque année un classement mondial de la liberté de la presse afin d\'alerter sur la censure et de soutenir les journalistes menacés. » Pourquoi une presse libre est-elle jugée indispensable en démocratie ?',
    answer: 'Elle permet aux citoyens de s\'informer librement et de contrôler les pouvoirs',
    distractors: [
      'Elle garantit que tous les quotidiens publient exactement la même opinion officielle',
      'Elle dispense les journalistes de vérifier la fiabilité de leurs sources',
      'Elle remplace les élections démocratiques par des sondages quotidiens',
    ],
    rationale: 'Independent journalism informs citizens transparently and holds public and economic powers accountable, which is why defending reporters against censorship sustains democracy.',
    wrongReasons: [
      'Press freedom protects diverse independent voices rather than enforcing uniform state-approved opinions.',
      'Responsible free journalism upholds rigorous fact-checking and source verification rather than abandoning standards.',
      'A free press informs voters so democratic elections are meaningful rather than replacing ballots with polls.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (France et Québec) : « Les budgets participatifs municipaux permettent aux habitants — y compris aux jeunes dès seize ans dans certaines villes — de proposer et de voter des projets concrets pour leur quartier. » Quel effet démocratique ce dispositif encourage-t-il ?',
    answer: 'L\'engagement civique direct des citoyens entre deux élections',
    distractors: [
      'La suppression complète des conseils municipaux élus par la population',
      'L\'interdiction faite aux jeunes de s\'exprimer sur les équipements publics',
      'L\'attribution secrète des fonds publics sans consulter les résidents',
    ],
    rationale: 'Participatory budgets empower residents—including teenagers—to propose and vote on neighborhood improvements directly, deepening everyday civic ownership between election cycles.',
    wrongReasons: [
      'Participatory budgets complement elected city councils rather than abolishing representative local government.',
      'Opening voting to sixteen-year-olds specifically welcomes youth participation rather than silencing young voices.',
      'Public proposals and resident ballots make local spending transparent rather than secretive.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Si l\'abstention progresse parfois lors des scrutins traditionnels, les enquêtes montrent que de nombreux jeunes s\'engagent autrement : pétitions, marches climatiques, bénévolat et consommation responsable. » Quelle lecture nuancée cet extrait invite-t-il à adopter ?',
    answer: 'La participation citoyenne des jeunes se transforme plutôt qu\'elle ne disparaît',
    distractors: [
      'Les jeunes générations se désintéressent complètement de tous les enjeux collectifs',
      'Les marches climatiques remplacent légalement le droit de vote aux élections',
      'Le bénévolat associatif est interdit aux citoyens de moins de vingt-cinq ans',
    ],
    rationale: 'Lower turnout at traditional polls does not equal civic apathy; youth channel strong public engagement through petitions, climate marches, volunteering, and ethical consumption.',
    wrongReasons: [
      'Active volunteering, marches, and petitions directly refute claims that youth are indifferent to society.',
      'Civic activism complements formal voting rights rather than legally replacing electoral ballots.',
      'Young people actively lead and join nonprofit volunteer initiatives well before turning twenty-five.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Suisse) : « En Suisse, la démocratie semi-directe autorise les citoyens à déclencher un référendum ou une initiative populaire s\'ils recueillent un nombre défini de signatures sur un sujet d\'intérêt général. » Quelle prérogative originale les citoyens suisses détiennent-ils ?',
    answer: 'La possibilité d\'inscrire directement une réforme au vote populaire',
    distractors: [
      'L\'interdiction de voter plus d\'une fois tous les dix ans',
      'La nomination directe de tous les juges par tirage au sort quotidien',
      'L\'obligation de payer une taxe spéciale pour signer une pétition citoyenne',
    ],
    rationale: 'Switzerland\'s semi-direct democracy empowers citizens who gather the required signatures to trigger referendums or place popular initiatives directly onto national ballots.',
    wrongReasons: [
      'Swiss voters go to the polls several times each year rather than being limited to once a decade.',
      'Referendums and popular initiatives concern legislative and constitutional votes rather than daily judicial lotteries.',
      'Signing civic initiatives is a free constitutional right rather than a taxed commercial transaction.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France) : « Le Défenseur des droits est une autorité constitutionnelle indépendante que tout résident peut saisir gratuitement lorsqu\'il estime ses droits bafoués par un service public ou une discrimination. » Quelle garantie démocratique cette institution incarne-t-elle ?',
    answer: 'Un recours accessible et impartial protégeant les individus face aux abus',
    distractors: [
      'Un tribunal payant réservé uniquement aux grandes entreprises multinationales',
      'Un ministère chargé de défendre systématiquement l\'administration contre les citoyens',
      'Une commission secrète qui refuse d\'examiner les plaintes liées à la discrimination',
    ],
    rationale: 'France\'s independent « Défenseur des droits » provides free, impartial recourse for any resident challenging discrimination or unfair administrative treatment.',
    wrongReasons: [
      'The office is free and open to any individual resident rather than restricted to paying corporations.',
      'Its constitutional independence ensures impartial review rather than automatically siding with state agencies.',
      'Fighting discrimination is explicitly named as one of the institution\'s core public mandates.',
    ],
  },

  // Topic 6.6 (6 items): Synthesizing Multi-Source Arguments and Diplomatic/Editorial Register
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Synthèse de deux sources — Source 1 (article) : « La taxe sur les billets d\'avion finance efficacement le réseau ferroviaire. » Source 2 (tableau) : « 68 % des habitants des régions enclavées jugent manquer d\'alternatives ferroviaires fiables. » Quelle synthèse équilibrée combine fidèlement les deux sources ?',
    answer: 'Taxer l\'aérien pour financer le rail paraît pertinent, à condition d\'équiper d\'abord les zones mal desservies',
    distractors: [
      'Les deux sources prouvent que tous les habitants souhaitent fermer immédiatement les gares régionales',
      'La source 2 démontre que l\'aviation ne produit aucune émission polluante en région rurale',
      'La source 1 affirme que 68 % des voyageurs refusent catégoriquement de prendre le train',
    ],
    rationale: 'A strong AP synthesis integrates Source 1\'s rail-funding rationale with Source 2\'s equity caveat—investing in reliable rail alternatives for isolated regions alongside aviation taxes.',
    wrongReasons: [
      'Residents in isolated areas want better rail service rather than calling to close regional stations.',
      'Source 2 measures perceived rail access rather than making any claim about aircraft emissions.',
      'The 68% statistic comes from Source 2 about missing rail options, not a Source 1 claim rejecting train travel.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un essai argumentatif AP French, quelle expression permet d\'attribuer proprement un point de vue à une source écrite dans un registre soutenu ?',
    answer: 'Selon l\'auteur de la première source, ...',
    distractors: [
      'Le gars du papier dit un truc genre ...',
      'Bah évidemment que le texte raconte n\'importe quoi ...',
      'Mon copain m\'a dit hier que cette source ...',
    ],
    rationale: '« Selon l\'auteur de la première source » exemplifies the clear, objective, formal academic register (« registre soutenu ») expected when citing sources in an AP French essay.',
    wrongReasons: [
      'Colloquial phrasing like « le gars » and « un truc genre » belongs to informal slang rather than formal essays.',
      'Dismissive colloquial expressions like « bah » and « n\'importe quoi » violate objective academic tone.',
      'Academic source synthesis cites provided documents directly rather than casual hearsay from friends.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Synthèse de deux sources — Source 1 (tribune) : « L\'IA accélère la traduction multilingue dans les conférences internationales. » Source 2 (interview d\'interprète) : « Les nuances diplomatiques et culturelles échappent encore aux machines. » Quelle conclusion synthétique est la plus juste ?',
    answer: 'La traduction automatique facilite l\'accès rapide mais ne remplace pas l\'interprétation humaine sensible',
    distractors: [
      'Les deux sources s\'accordent à demander le licenciement immédiat de tous les interprètes',
      'La source 1 affirme que la technologie échoue totalement à traduire des phrases simples',
      'La source 2 recommande d\'interdire toute conférence internationale multilingue',
    ],
    rationale: 'Reconciling both sources shows that automated tools broaden fast multilingual access while human interpreters remain indispensable for delicate cultural and diplomatic nuance.',
    wrongReasons: [
      'Source 2 specifically defends the irreplaceable value of skilled human interpreters rather than dismissing them.',
      'Source 1 explicitly highlights AI\'s speed advantage rather than claiming it fails on simple sentences.',
      'Source 2 advocates keeping human nuance in international conferences rather than banning multilingual summits.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans un courriel formel adressé à la directrice d\'un programme d\'échange francophone, quelle formule de salutation et de clôture respecte parfaitement le registre attendu ?',
    answer: '« Madame la Directrice, ... Veuillez agréer mes salutations distinguées. »',
    distractors: [
      '« Salut la cheffe ! J\'espère que ça roule ... Bisous et à très bientôt ! »',
      '« Coucou ! Tu peux me répondre super vite s\'il te plaît, merci bien ! »',
      '« Cher inconnu, écris-moi vite dès que tu vois ça ... Cordialement ton pote. »',
    ],
    rationale: 'In formal French correspondence, addressing a director by title (« Madame la Directrice ») with « vous » and a classic polite closing (« salutations distinguées ») demonstrates mastery of formal register.',
    wrongReasons: [
      '« Salut » and « Bisous » are strictly familiar expressions reserved for close friends or family members.',
      '« Coucou » and « tu » violate formal professional boundaries when writing to an unknown program director.',
      'Mixing « Cher inconnu » with slang « ton pote » is both awkward and inappropriately informal.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Dans un éditorial diplomatique : « Quand bien même les objectifs climatiques sembleraient ambitieux, l\'inaction coûterait infiniment plus cher aux générations futures. » Que marque la locution « Quand bien même » suivie du conditionnel ?',
    answer: 'Une concession hypothétique forte renforçant la nécessité d\'agir',
    distractors: [
      'Une certitude absolue que les objectifs ont déjà été atteints hier',
      'Une excuse pour reporter toute mesure environnementale au siècle prochain',
      'Une comparaison temporelle entre deux événements survenus au même instant',
    ],
    rationale: '« Quand bien même » (+ conditional « sembleraient ») means "even if", granting a strong hypothetical objection only to emphasize that inaction carries a far steeper cost.',
    wrongReasons: [
      'Using the conditional after « quand bien même » frames a hypothetical concession rather than a past accomplishment.',
      'Highlighting the steep cost of inaction argues urgently for action rather than excusing delay.',
      'The expression introduces a forceful concessive contrast rather than simultaneous chronological timing.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Lors d\'une comparaison culturelle orale de deux minutes (AP French), quelle démarche garantit la meilleure note de développement culturel ?',
    answer: 'Comparer de façon équilibrée deux communautés précises avec des exemples concrets',
    distractors: [
      'Décrire uniquement sa propre ville pendant deux minutes sans évoquer le monde francophone',
      'Réciter une liste de dates historiques sans aucun lien avec la question posée',
      'Énumérer des clichés généraux sans jamais situer de pays ni de pratique réelle',
    ],
    rationale: 'Top-scoring AP French Cultural Comparisons weave balanced similarities and differences between a specific Francophone community and the speaker\'s own community using concrete cultural examples.',
    wrongReasons: [
      'Omitting the Francophone community fails the core comparative requirement of the Cultural Comparison task.',
      'Reciting off-topic historical dates does not answer the prompt or demonstrate living cultural perspectives.',
      'Vague stereotypes lack the specific geographic grounding and real cultural practices rewarded by the rubric.',
    ],
  },
];

module.exports = { FRENCH_ITEMS_U5_U6 };

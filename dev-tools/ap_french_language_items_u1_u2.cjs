#!/usr/bin/env node
'use strict';

// 74 Original Text-Accessible AP French Language & Culture Items:
// Unit 1 (37 items: 1.1=6, 1.2=6, 1.3=6, 1.4=6, 1.5=6, 1.6=7) & Unit 2 (37 items: 2.1=6, 2.2=6, 2.3=6, 2.4=6, 2.5=6, 2.6=7).
// Clean UTF-8 French diacritics, concise balanced choices, 0 mojibake.

const FRENCH_ITEMS_U1_U2 = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES (37 items) =====================
  // Topic 1.1 (6 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Depuis vingt ans en France, le nombre de familles recomposées et de couples liés par un PACS a nettement progressé, reflétant une redéfinition souple du foyer moderne. » Que met principalement en évidence cet extrait ?',
    answer: 'La diversification des formes familiales contemporaines',
    distractors: [
      'L\'interdiction progressive des mariages civils à la mairie',
      'La disparition complète des foyers comptant des enfants',
      'Le retour obligatoire au modèle unique du dix-neuvième siècle',
    ],
    rationale: 'The passage notes steady growth in blended families (« familles recomposées ») and PACS civil unions, illustrating how French family structures have diversified flexibly.',
    wrongReasons: [
      'Civil marriage remains fully legal in France alongside the PACS option.',
      'Blended families specifically include children from prior relationships rather than excluding them.',
      'The excerpt highlights modern flexibility, the opposite of a nineteenth-century uniform model.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « Au Québec, plus de quatre couples sur dix vivent en union de fait sans mariage religieux ni civil, tout en bénéficiant de droits parentaux pleinement reconnus. » Quelle perspective culturelle ressort de ce constat ?',
    answer: 'L\'engagement familial ne dépend pas uniquement du mariage formel',
    distractors: [
      'Les parents québécois refusent toute protection juridique pour leurs enfants',
      'L\'État québécois interdit aux couples de célébrer un mariage civil',
      'Les couples en union de fait ne partagent jamais le même logement',
    ],
    rationale: 'High rates of common-law unions (« union de fait ») paired with full parental recognition reflect a Québec cultural perspective valuing lived family commitment over formal marital status.',
    wrongReasons: [
      'The excerpt explicitly confirms parental rights are fully recognized by law.',
      'Civil marriage remains freely available in Québec alongside common-law partnerships.',
      'An « union de fait » specifically denotes cohabiting partners sharing a household.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Dans un sondage sur la société belge, on lit : « Les familles monoparentales représentent désormais près d\'un quart des ménages avec enfants et réclament des horaires de garderie élargis. » Qui compose une « famille monoparentale » ?',
    answer: 'Un seul parent élevant un ou plusieurs enfants',
    distractors: [
      'Deux grands-parents vivant seuls après le départ de leurs fils',
      'Deux couples d\'amis partageant un immeuble collectif en ville',
      'Une famille nombreuse comptant au moins six enfants adultes',
    ],
    rationale: '« Une famille monoparentale » denotes a single-parent household raising one or more children, explaining their strong need for extended childcare hours (« garderie »).',
    wrongReasons: [
      'Retired grandparents living without dependent children do not form a single-parent household.',
      'Two separate couples sharing a building represent cohousing rather than a single parent.',
      'A large multi-child household is called « une famille nombreuse », not « monoparentale ».',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Sénégal) : « À Dakar, la concession familiale réunit souvent oncles, tantes, cousins et grands-parents autour d\'une même cour où chacun veille sur les plus jeunes. » Quel avantage social cette organisation favorise-t-elle ?',
    answer: 'Une prise en charge collective et solidaire des enfants',
    distractors: [
      'L\'isolement volontaire de chaque parent dans un quartier lointain',
      'L\'absence totale de liens quotidiens entre cousins et grands-parents',
      'Le recours exclusif à des agences privées payantes pour la garde',
    ],
    rationale: 'Sharing a multi-generational family courtyard (« la concession familiale ») enables relatives to watch over children collectively, strengthening mutual solidarity.',
    wrongReasons: [
      'Living around a shared family courtyard builds daily proximity rather than isolation.',
      'The text specifically notes uncles, aunts, cousins, and grandparents live together closely.',
      'Shared kinship care reduces dependence on paid outside commercial childcare agencies.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Tableau décrit (INSEE, France) : Part des couples mariés parmi les couples cohabitants — 1990 : 87,5 % ; 2010 : 73,2 % ; 2024 : 64,8 % (tandis que le PACS passe de 0 % à 11,4 %). Quelle conclusion exacte ce tableau appuie-t-il ?',
    answer: 'Le mariage reste majoritaire malgré la montée du PACS',
    distractors: [
      'Le PACS dépasse désormais le nombre total de couples mariés',
      'La part des couples mariés a progressé régulièrement depuis 1990',
      'Exactement 11,4 % des couples français vivent aujourd\'hui mariés',
    ],
    rationale: 'Although married couples declined from 87.5% to 64.8% as PACS grew to 11.4%, 64.8% still represents a clear majority of cohabiting couples.',
    wrongReasons: [
      'At 11.4%, PACS remains far below the 64.8% share of married couples.',
      'Married share fell steadily from 87.5% down to 64.8% rather than rising.',
      '11.4% represents PACS couples in 2024, whereas married couples stand at 64.8%.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait d\'essai : « Parler de "crise de la famille" parce que les formes d\'union évoluent revient à confondre changement juridique et affaiblissement de l\'affection. » Quelle est la position de l\'auteur ?',
    answer: 'L\'évolution des statuts légaux n\'efface pas les liens affectifs',
    distractors: [
      'Les nouvelles formes d\'union détruisent inévitablement l\'amour familial',
      'Les statistiques démographiques prouvent la fin imminente des foyers',
      'Seuls les juristes devraient décider qui peut fonder une famille',
    ],
    rationale: 'Putting « crise de la famille » in skeptical quotation marks, the author argues that shifting legal statuses does not weaken genuine family affection.',
    wrongReasons: [
      'The author directly rejects the alarmist claim that new union forms weaken affection.',
      'The author challenges "crisis" rhetoric rather than predicting the end of households.',
      'The excerpt criticizes reducing family love to legal labels rather than empowering jurists.',
    ],
  },

  // Topic 1.2 (6 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « À Bordeaux, l\'association "Deux Toits, Un Lien" met en relation des retraités disposant d\'une chambre libre et des étudiants prêts à partager trois dîners par semaine. » Quel bénéfice réciproque ce programme offre-t-il ?',
    answer: 'Compagnie chaleureuse pour les aînés et loyer abordable pour les jeunes',
    distractors: [
      'Exemption complète d\'examens universitaires pour les jeunes inscrits',
      'Vente immédiate des maisons des retraités à des promoteurs locaux',
      'Transformation des appartements privés en restaurants commerciaux',
    ],
    rationale: 'Intergenerational homesharing offers seniors regular companionship (« trois dîners par semaine ») while giving students affordable housing in expensive university cities.',
    wrongReasons: [
      'Housing associations have no authority to waive university academic examinations.',
      'Retirees keep their own homes and simply rent out a spare bedroom.',
      'Sharing home-cooked dinners is a friendly household ritual, not a commercial restaurant.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Dialogue (Maroc) : « — Grand-père, pourquoi gardes-tu toujours ce vieux cahier ? — Parce que nos souvenirs disparaissent si personne ne les transmet aux petits-enfants. » Quelle valeur culturelle la réponse du grand-père illustre-t-elle ?',
    answer: 'La transmission de la mémoire familiale entre générations',
    distractors: [
      'Le rejet complet des livres imprimés par les personnes âgées',
      'La préférence des jeunes Marocains pour l\'oubli du passé familial',
      'L\'interdiction de partager des récits personnels hors de l\'école',
    ],
    rationale: 'Preserving a family notebook specifically to pass memories down (« transmettre aux petits-enfants ») underscores intergenerational heritage transmission.',
    wrongReasons: [
      'The grandfather treasures his written notebook rather than rejecting written texts.',
      'The grandson asks curiously about the notebook, showing interest rather than indifference.',
      'Family storytelling happens warmly at home and is never restricted to school.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (France) : « En France, les "grands-parents actifs" consacrent en moyenne six heures par semaine à garder leurs petits-enfants le mercredi, soulageant le budget des jeunes parents. » Quel rôle concret les grands-parents assument-ils ici ?',
    answer: 'Un soutien hebdomadaire précieux pour la garde des enfants',
    distractors: [
      'La direction administrative des écoles primaires de leur commune',
      'Le financement intégral des loyers de tous les étudiants du quartier',
      'L\'organisation d\'examens nationaux chaque mercredi après-midi',
    ],
    rationale: 'Caring for grandchildren six hours weekly — especially on Wednesdays when French primary schools often close or shorten hours — directly relieves working parents\' childcare costs.',
    wrongReasons: [
      'Grandparents assist their own families rather than administering public primary schools.',
      'The excerpt focuses on weekly childcare rather than paying neighborhood student rents.',
      'Wednesdays are traditional non-school or half-day breaks for French children, not exam days.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « Face au vieillissement démographique, plusieurs municipalités québécoises créent des ateliers où des adolescents initient les aînés aux appels vidéo et à la sécurité en ligne. » Quel constat motive cette initiative ?',
    answer: 'Les compétences numériques des jeunes peuvent réduire l\'isolement des aînés',
    distractors: [
      'Les personnes âgées refusent catégoriquement de parler à leurs proches',
      'Les adolescents québécois ignorent comment utiliser une tablette tactile',
      'Les appels vidéo sont payants et réservés uniquement aux entreprises',
    ],
    rationale: 'Teaching older adults video calls and online safety bridges the generational digital gap while strengthening family contact amid demographic aging.',
    wrongReasons: [
      'Seniors attend the workshops precisely because they want to stay connected with loved ones.',
      'The teenagers serve as the digital mentors teaching tablet and video skills.',
      'The program promotes everyday family video calls rather than restricting them to businesses.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Côte d\'Ivoire) : « Lorsqu\'un différend éclate au sein de la famille, on consulte volontiers la doyenne avant toute décision précipitée, car son expérience apaise les tensions. » Que symbolise « la doyenne » dans ce passage ?',
    answer: 'La sagesse morale et la médiation respectée des aînés',
    distractors: [
      'Une juge nommée par un tribunal commercial étranger',
      'La plus jeune membre de la famille choisie par tirage au sort',
      'Une représentante bancaire chargée de bloquer les comptes familiaux',
    ],
    rationale: '« La doyenne » denotes the eldest respected woman of the family whose life experience guides peaceful conflict resolution and family harmony.',
    wrongReasons: [
      'She acts as an informal family elder mediator rather than an external commercial judge.',
      '« La doyenne » is the ELDEST member, the exact opposite of the youngest (« la benjamine »).',
      'Her role is moral mediation within kinship disputes, not commercial banking.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Enquête décrite (Suisse romande) : « 78 % des seniors interrogés préfèrent vieillir à domicile grâce aux aides de proximité, contre 14 % qui souhaitent rejoindre une résidence médicalisée. » Quelle priorité politique cette enquête suggère-t-elle ?',
    answer: 'Renforcer les services de maintien à domicile pour les aînés',
    distractors: [
      'Fermer toutes les associations d\'aide à domicile dès cette année',
      'Obliger 78 % des retraités suisses à quitter leur appartement',
      'Supprimer les soins infirmiers dans les quartiers résidentiels',
    ],
    rationale: 'With 78% preferring to age at home with neighborhood support (« aides de proximité »), expanding home-care services directly aligns with senior preferences.',
    wrongReasons: [
      'Closing home-aid groups directly contradicts the overwhelming 78% preference to age at home.',
      '78% want to STAY at home rather than move out of their apartments.',
      'Aging in place requires stronger community nursing rather than eliminating neighborhood care.',
    ],
  },

  // Topic 1.3 (6 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Annonce : « Le Service Civique propose aux jeunes de 16 à 25 ans des missions de huit mois dans l\'environnement, la culture ou la solidarité, indemnisées par l\'État sans condition de diplôme. » Qui peut postuler à cette mission ?',
    answer: 'Tout jeune de 16 à 25 ans motivé, quel que soit son diplôme',
    distractors: [
      'Uniquement les étudiants déjà titulaires d\'un doctorat universitaire',
      'Exclusivement les salariés retraités âgés de plus de soixante ans',
      'Uniquement les candidats ayant servi cinq ans dans l\'armée',
    ],
    rationale: 'The notice explicitly specifies ages 16 to 25 « sans condition de diplôme » (no degree prerequisite), welcoming diverse motivated youth into civic service.',
    wrongReasons: [
      '« Sans condition de diplôme » explicitly removes any advanced-degree requirement.',
      'The age bracket is strictly 16 to 25, not retirees over sixty.',
      'Service Civique is a civilian civic-engagement program unrelated to military service.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « Chaque samedi, les bénévoles du "Repair Café" de Liège aident gratuitement leurs voisins à réparer grille-pain et vélos, luttant ainsi contre le gaspillage tout en créant des liens. » Quel double impact cette initiative combine-t-elle ?',
    answer: 'Écologie pratique et convivialité de quartier',
    distractors: [
      'Profit commercial élevé et fermeture des ateliers municipaux',
      'Achat massif d\'appareils neufs et réduction du recyclage local',
      'Isolement individuel et abandon complet des vélos en ville',
    ],
    rationale: 'Repairing appliances and bikes free of charge simultaneously reduces waste (« luttant contre le gaspillage ») and builds neighborly community bonds (« créant des liens »).',
    wrongReasons: [
      'Volunteers work free of charge (« gratuitement »), not for commercial profit.',
      'Fixing broken items extends lifespan rather than pushing mass purchases of new goods.',
      'Neighbors gather socially to fix bikes together, opposing isolation and bike abandonment.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Montréal) : « Depuis dix ans, les habitants de Rosemont transforment leurs ruelles asphaltées en "ruelles vertes" fleuries où les enfants jouent en sécurité loin des voitures. » Quel est le but premier des ruelles vertes ?',
    answer: 'Créer des espaces verts sécuritaires et conviviaux entre voisins',
    distractors: [
      'Élargir les autoroutes urbaines pour accélérer le trafic routier',
      'Interdire aux familles d\'installer des bancs ou des plantes dehors',
      'Remplacer tous les parcs publics de Montréal par des stationnements',
    ],
    rationale: 'Montréal\'s green alleys reclaim paved back lanes as planted, car-free community spaces where neighbors socialize and children play safely.',
    wrongReasons: [
      'Green alleys intentionally exclude cars rather than widening commuter highways.',
      'Planting flowers and adding neighborhood seating are core features of green alleys.',
      'Green alleys expand vegetated community space rather than turning parks into parking lots.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans un courriel associatif : « Nous comptons vivement sur votre engagement afin que la collecte alimentaire d\'hiver puisse venir en aide à trois cents familles. » Que signifie l\'expression « venir en aide à » ?',
    answer: 'Soutenir et secourir concrètement',
    distractors: [
      'Critiquer publiquement dans la presse locale',
      'Empêcher d\'accéder aux magasins du quartier',
      'Facturer des frais bancaires supplémentaires',
    ],
    rationale: '« Venir en aide à quelqu\'un » is a standard formal French idiom meaning to come to someone\'s aid or assist them in need.',
    wrongReasons: [
      '« Venir en aide » expresses solidarity and assistance, never public criticism.',
      'A winter food drive expands household food access rather than blocking stores.',
      'Charitable food collections support families free of charge rather than charging bank fees.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Loin d\'être désintéressés de la vie publique, les jeunes francophones privilégient aujourd\'hui des actions ponctuelles et concrètes — maraudes solidaires, nettoyage de plages — plutôt que l\'adhésion classique à un parti. » Quelle nuance cet extrait apporte-t-il ?',
    answer: 'L\'engagement des jeunes change de forme sans disparaître',
    distractors: [
      'Les jeunes refusent désormais toute forme de bénévolat écologique',
      'L\'adhésion aux partis politiques classiques a triplé chez les lycéens',
      'Les nettoyages de plages remplacent l\'école publique obligatoire',
    ],
    rationale: 'Refuting the cliché of youth apathy (« Loin d\'être désintéressés »), the author shows young people favor hands-on project volunteering over traditional party membership.',
    wrongReasons: [
      'Beach cleanups are explicitly cited as an active example of youth ecological volunteering.',
      'The passage states youth prefer concrete projects OVER traditional party membership.',
      'Civic volunteering complements schooling rather than replacing compulsory education.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait (Haïti) : « Dans les campagnes haïtiennes, le "konbit" rassemble volontairement voisins et amis pour labourer un champ ou bâtir une maison en chantant, avant de partager un repas commun. » Quelle valeur communautaire le « konbit » incarne-t-il ?',
    answer: 'L\'entraide collective joyeuse au service d\'un projet commun',
    distractors: [
      'La compétition individuelle stricte entre propriétaires rivaux',
      'Le travail salarié anonyme dans de grandes usines portuaires',
      'L\'interdiction de chanter ou de manger ensemble lors des récoltes',
    ],
    rationale: 'Haiti\'s « konbit » is an iconic rural cooperative work-and-song tradition uniting neighbors voluntarily to accomplish heavy farming or building tasks together.',
    wrongReasons: [
      '« Konbit » thrives on collective mutual cooperation rather than rival competition.',
      'It is voluntary neighborly exchange in rural communities, not anonymous factory wage labor.',
      'Singing together and sharing a meal afterward are celebrated hallmarks of the « konbit ».',
    ],
  },

  // Topic 1.4 (6 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (France) : « Chaque janvier, on coupe la galette des Rois en autant de parts que de convives, et le plus jeune se glisse sous la table pour attribuer les parts sans voir qui trouvera la fève. » Quel esprit cette coutume reflète-t-elle ?',
    answer: 'L\'équité ludique et la convivialité autour des enfants',
    distractors: [
      'La sélection sérieuse d\'un maire municipal pour quatre ans',
      'Un concours culinaire réservé uniquement aux chefs professionnels',
      'Une punition infligée au plus jeune membre de la famille',
    ],
    rationale: 'Having the youngest child assign slices blindly from beneath the table ensures playful fairness while placing children at the heart of the Epiphany family gathering.',
    wrongReasons: [
      'The cardboard crown (« couronne ») is purely festive play, not a municipal election.',
      'La galette des Rois is shared casually in homes, schools, and offices nationwide.',
      'Hiding under the table to call out names is a cherished playful honor for the youngest child.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Québec) : « Dès la fonte des neiges en mars, familles et amis se retrouvent à la cabane à sucre pour déguster la tire d\'érable sur neige au son du violon traditionnel. » Que célèbre principalement cette tradition québécoise ?',
    answer: 'L\'arrivée du printemps et la récolte conviviale de l\'érable',
    distractors: [
      'La fin des récoltes de blé en plein mois d\'octobre',
      'L\'ouverture estivale des plages de la Méditerranée',
      'Une cérémonie silencieuse réservée aux chercheurs universitaires',
    ],
    rationale: '« Le temps des sucres » at the sugar shack marks the early-spring maple sap harvest with lively music, hearty traditional dishes, and maple taffy on snow.',
    wrongReasons: [
      'Maple sap runs during March-April snowmelt (« fonte des neiges »), not October wheat harvest.',
      'The cabane à sucre is a signature Québec winter-spring custom, not a Mediterranean beach event.',
      'Fiddle music and communal feasts make the sugar shack joyful and lively rather than silent.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Le repas du dimanche chez mes grands-parents dure rarement moins de trois heures : on n\'y vient pas seulement pour bien manger, mais pour prendre le temps d\'écouter chacun. » Que révèle ce témoignage sur la perception du temps à table ?',
    answer: 'Prendre son temps à table est un signe de respect et de lien',
    distractors: [
      'Manger le plus vite possible témoigne d\'une bonne éducation',
      'Les conversations longues sont mal vues durant les repas de famille',
      'La qualité du repas dépend uniquement du prix des ingrédients',
    ],
    rationale: 'Lingering three hours at Sunday lunch reflects the cultural perspective that unhurried conversation and attentive listening are essential to family nourishment.',
    wrongReasons: [
      'Rushing through a family meal contradicts the unhurried three-hour ritual described.',
      'Active conversation (« écouter chacun ») is explicitly celebrated as the meal\'s real purpose.',
      'The narrator stresses emotional listening rather than ingredient cost.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Sénégal) : « Lors de la fête de la Tabaski, chaque famille prépare un festin généreux et envoie aussitôt des assiettes aux voisins, qu\'ils soient musulmans ou chrétiens. » Quelle valeur sociale s\'exprime à travers ce partage ?',
    answer: 'L\'hospitalité intercommunautaire et le dialogue fraternel',
    distractors: [
      'La séparation stricte entre quartiers de confessions différentes',
      'L\'obligation de consommer le repas de fête seul à huis clos',
      'L\'abandon progressif des recettes traditionnelles sénégalaises',
    ],
    rationale: 'Sharing Tabaski feast plates across religious lines embodies Senegalese « teranga » and vibrant interfaith neighborhood solidarity.',
    wrongReasons: [
      'Exchanging dishes between Muslim and Christian neighbors actively bridges religious communities.',
      'Sending generous plates out to neighbors is the opposite of dining alone behind closed doors.',
      'Preparing the festive traditional meal actively preserves Senegalese culinary heritage.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « En dépit des écrans qui fragmentent nos soirées en semaine, le dîner partagé sans téléphone demeure pour 82 % des parents interrogés un rituel irremplaçable. » Que suggère l\'expression « En dépit des écrans » ?',
    answer: 'La tradition du dîner familial résiste malgré les distractions numériques',
    distractors: [
      'Les écrans ont réussi à supprimer totalement les dîners en famille',
      'Les parents encouragent les enfants à consulter leur téléphone à table',
      'Les écrans améliorent directement la qualité des conversations familiales',
    ],
    rationale: '« En dépit de » (despite) introduces an obstacle (weekday screen fragmentation) that 82% of parents actively resist by preserving phone-free family dinners.',
    wrongReasons: [
      '82% still treat phone-free dinners as irreplaceable rather than abandoned.',
      'The passage specifies dinners « sans téléphone » (without phones), not with phones.',
      'The text describes screens as fragmenting evenings rather than enriching conversation.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Belgique) : « Le 6 décembre, la Saint-Nicolas ravit les enfants belges, qui déposent leurs souliers près de la cheminée avec une carotte pour l\'âne du saint. » À quoi sert la carotte déposée près des souliers ?',
    answer: 'Remercier symboliquement l\'âne qui accompagne Saint-Nicolas',
    distractors: [
      'Préparer une soupe obligatoire pour le petit-déjeuner scolaire',
      'Remplacer totalement les cadeaux par des légumes d\'hiver',
      'Marquer la fin officielle des vacances d\'été en Belgique',
    ],
    rationale: 'In Belgian (and northern/eastern French) Saint-Nicolas tradition on December 6, children leave a carrot or sugar cube for Saint Nicholas\'s donkey alongside their shoes.',
    wrongReasons: [
      'The carrot is a playful folklore offering for the donkey, not a school breakfast recipe.',
      'Children receive sweets (« spéculoos », mandarins) and toys in return rather than vegetables.',
      'December 6 falls at the start of winter, far from the end of summer holidays.',
    ],
  },

  // Topic 1.5 (6 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Québec) : « L\'instauration des Centres de la petite enfance (CPE) à tarif réduit au Québec a permis à des dizaines de milliers de mères de poursuivre leur carrière tout en offrant un milieu éducatif stimulant aux tout-petits. » Quel effet majeur les CPE ont-ils produit ?',
    answer: 'Faciliter l\'accès des mères à l\'emploi grâce à une garde abordable',
    distractors: [
      'Obliger tous les parents québécois à quitter leur emploi pendant cinq ans',
      'Fermer les écoles primaires publiques dans les régions rurales',
      'Réserver la garde des jeunes enfants uniquement aux familles fortunées',
    ],
    rationale: 'Québec\'s low-fee CPE network simultaneously lowered household childcare barriers, boosted maternal workforce participation, and provided structured early education.',
    wrongReasons: [
      'Affordable CPE spots helped parents STAY in the workforce rather than leaving jobs.',
      'Early-childhood centers feed into primary schools rather than replacing them.',
      'Subsidized flat fees specifically broadened access beyond affluent households.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France) : « L\'allongement du congé paternité à vingt-huit jours en France encourage un partage plus équitable des soins dès les premières semaines suivant la naissance. » Quelle évolution sociale cette mesure soutient-elle ?',
    answer: 'Une implication accrue des pères dans la vie familiale quotidienne',
    distractors: [
      'La suppression complète du congé maternité dans le secteur public',
      'L\'interdiction pour les pères de prendre des vacances annuelles',
      'La baisse obligatoire des salaires des jeunes parents en entreprise',
    ],
    rationale: 'Extending French paternity leave to 28 days promotes equitable caregiving roles between both parents from a child\'s earliest weeks.',
    wrongReasons: [
      'Paternity leave complements maternity leave rather than replacing it.',
      'Parental leave is separate from and never cancels statutory paid annual vacation.',
      'Statutory paternity leave protects family income rather than imposing wage cuts.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Tableau décrit (Enquête télétravail, France) : Parents pratiquant 2 jours de télétravail par semaine — Gain moyen de temps en famille : +4 h 30 / semaine ; Sentiment de déconnexion difficile : 31 %. Quelle lecture nuancée correspond au tableau ?',
    answer: 'Le télétravail libère du temps familial mais complique parfois les limites',
    distractors: [
      'Le télétravail réduit le temps passé avec les enfants de quatre heures',
      'Aucun parent en télétravail ne peine à séparer bureau et maison',
      'Tous les parents interrogés refusent de travailler deux jours à distance',
    ],
    rationale: 'The data show a real benefit (+4.5 hours weekly with family) alongside a tangible challenge (31% struggling to disconnect from work at home).',
    wrongReasons: [
      'The table reports a GAIN (+4 h 30) in family time rather than a four-hour loss.',
      'Nearly one-third (31%) report difficulty disconnecting, refuting "no parent struggles."',
      'The sample specifically measures parents practicing two weekly remote days.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait : « En France, l\'instruction est obligatoire dès l\'âge de trois ans, ce qui intègre l\'école maternelle publique au cœur de l\'égalité des chances dès la petite enfance. » À quel âge l\'instruction obligatoire commence-t-elle en France ?',
    answer: 'Dès l\'âge de trois ans (à l\'école maternelle)',
    distractors: [
      'Uniquement à partir de sept ans en école primaire',
      'À douze ans lors de l\'entrée au collège public',
      'À seize ans juste avant la préparation du baccalauréat',
    ],
    rationale: 'Since 2019, France lowered compulsory education from age 6 to age 3, enshrining free public « école maternelle » as a pillar of early equal opportunity.',
    wrongReasons: [
      'Compulsory schooling starts four years earlier than age seven in France.',
      'Age twelve corresponds to middle school (« le collège »), nine years after compulsory entry.',
      'Age sixteen is the end of compulsory schooling in France, not its beginning.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Certes, la semaine de trente-cinq heures ne résout pas tous les défis économiques ; néanmoins, elle témoigne d\'un attachement profond à la vie hors travail. » Comment l\'auteur présente-t-il la semaine de 35 heures ?',
    answer: 'De manière équilibrée, reconnaissant limites économiques et valeur culturelle',
    distractors: [
      'Comme un remède miracle qui a supprimé tout chômage en Europe',
      'Comme une erreur absolue dépourvue de tout intérêt social',
      'Comme une règle imposée aux lycéens durant leurs vacances d\'été',
    ],
    rationale: 'Using « Certes... néanmoins... », the author balances economic caveats against the enduring cultural value placed on personal and family life outside work.',
    wrongReasons: [
      'The opening clause explicitly concedes it does NOT solve every economic challenge.',
      'The « néanmoins » clause affirms its real cultural significance rather than calling it worthless.',
      'The 35-hour workweek is a labor-law standard for employees, not summer school rules.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Suisse) : « Le temps partiel choisi progresse chez les jeunes pères suisses qui souhaitent concilier responsabilités professionnelles et présence éducative auprès de leurs enfants. » Que signifie le verbe « concilier » dans cette phrase ?',
    answer: 'Harmoniser deux exigences afin qu\'elles coexistent',
    distractors: [
      'Abandonner définitivement son métier pour rester à la maison',
      'Opposer violemment les employeurs aux associations de parents',
      'Reporter tous les congés familiaux après l\'âge de la retraite',
    ],
    rationale: '« Concilier » (to reconcile / balance) refers to harmonizing career duties with active daily parenting through chosen part-time schedules.',
    wrongReasons: [
      'Part-time work keeps career responsibilities active rather than abandoning employment.',
      '« Concilier » denotes peaceful balance and harmony, the opposite of violent opposition.',
      'Young fathers choose part-time hours now to be present while children are young.',
    ],
  },

  // Topic 1.6 (7 items)
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Vous répondez à un courriel officiel de Monsieur Bernard, directeur d\'un centre culturel à Lille. Quelle formule de clôture convient le mieux au registre formel ?',
    answer: 'Je vous prie d\'agréer, Monsieur, mes salutations distinguées.',
    distractors: [
      'Gros bisous et à très vite mon cher Bernard !',
      'Salut mec, écris-moi quand tu auras cinq minutes !',
      'Ciao, on se capte la semaine pro sans faute !',
    ],
    rationale: '« Je vous prie d\'agréer, Monsieur, mes salutations distinguées » is the classic formal French email closing matching vouvoiement toward an institutional director.',
    wrongReasons: [
      '« Gros bisous » and first-name address belong strictly to close family and friends.',
      '« Salut mec » and « tu » are highly informal slang unsuitable for a center director.',
      '« Ciao » and « on se capte » are casual peer expressions violating formal register.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Dans un courriel sur un séjour linguistique en famille d\'accueil, on lit : « Actuellement, nous accueillons deux lycéens canadiens. » Que signifie « Actuellement » ?',
    answer: 'En ce moment / présentement',
    distractors: [
      'En réalité / à vrai dire',
      'Autrefois / il y a dix ans',
      'Rarement / presque jamais',
    ],
    rationale: '« Actuellement » is a classic false cognate meaning "currently / at the present time" (whereas English "actually" translates as « en fait / en réalité »).',
    wrongReasons: [
      '« En réalité » translates English "actually," the exact false-cognate trap to avoid.',
      '« Autrefois » refers to the distant past rather than the current present moment.',
      '« Rarement » expresses low frequency rather than present time.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans un message à sa mère d\'accueil à Lyon, un étudiant veut demander poliment s\'il peut inviter un camarade à dîner. Quelle formulation emploie le conditionnel de politesse avec justesse ?',
    answer: 'Est-ce que je pourrais inviter mon camarade vendredi soir ?',
    distractors: [
      'Tu dois absolument préparer un dîner pour mon ami vendredi !',
      'J\'inviterai mon camarade vendredi sans te demander ton avis.',
      'Peux-tu te dépêcher de cuisiner pour deux personnes de plus ?',
    ],
    rationale: 'Using the polite conditional « pourrais » softens a request respectfully in both informal and formal French household interactions.',
    wrongReasons: [
      '« Tu dois absolument » sounds bossy and impolite toward a host mother.',
      'Announcing a guest without asking breaks basic household courtesy.',
      'Telling a host to hurry up (« te dépêcher ») is abrupt and disrespectful.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait d\'un avis de mairie : « Nous vous prions de bien vouloir nous prévenir au moins quarante-huit heures à l\'avance en cas d\'absence. » Que signifie « prévenir » ici ?',
    answer: 'Avertir ou informer à l\'avance',
    distractors: [
      'Empêcher physiquement quelqu\'un d\'entrer dans la salle',
      'Punir par une amende financière immédiate',
      'Oublier volontairement une date inscrite au calendrier',
    ],
    rationale: '« Prévenir quelqu\'un » is a frequent false cognate meaning to notify or inform someone ahead of time (whereas "prevent someone from" is « empêcher »).',
    wrongReasons: [
      'Blocking physical entry translates English "prevent" (« empêcher »), not « prévenir » here.',
      'The polite formula « nous vous prions » requests advance notice rather than imposing a fine.',
      'Advance notification helps organizers plan rather than ignoring calendar dates.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Dialogue : « — Excusez-moi, Madame, pourriez-vous m\'indiquer la maison des associations ? — Bien sûr, jeune homme, tournez à droite après la boulangerie ! » Quel indice confirme le lien social entre les interlocuteurs ?',
    answer: 'Le vouvoiement et « Madame » montrent qu\'ils ne se connaissent pas',
    distractors: [
      'L\'expression « jeune homme » prouve qu\'ils sont frère et sœur',
      'Le conditionnel « pourriez-vous » révèle une dispute très vive',
      'Le mot « boulangerie » indique une conversation entre collègues',
    ],
    rationale: 'Addressing an older stranger with « Excusez-moi, Madame » and « vous » reflects standard French politeness between unacquainted speakers of different generations.',
    wrongReasons: [
      'Siblings use « tu » and first names rather than « Madame » and « jeune homme ».',
      'Conditional « pourriez-vous » expresses courtesy rather than anger or argument.',
      'Mentioning a neighborhood bakery as a landmark gives directions rather than signaling workplace colleagues.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Un élève écrit dans une lettre de motivation pour un stage : « Je suis très sensible aux besoins des enfants. » Comment un lecteur francophone comprend-il l\'adjectif « sensible » ?',
    answer: 'Attentif, réceptif et empathique envers leurs besoins',
    distractors: [
      'Strictement logique et insensible aux émotions humaines',
      'Méfiant et hostile à toute activité éducative en groupe',
      'Épuisé physiquement après quelques minutes de travail',
    ],
    rationale: '« Sensible à » means sensitive, attentive, or responsive to something (whereas English "sensible/practical" translates as « raisonnable / sensé »).',
    wrongReasons: [
      'Being purely coldly logical contradicts the warm emotional receptivity of « sensible ».',
      '« Sensible aux besoins » conveys care and empathy rather than hostility.',
      'Physical fatigue translates as « épuisé / fatigué », unrelated to « sensible ».',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans un courriel d\'AP French, l\'expéditeur écrit : « N\'hésitez pas à me faire part de vos questions éventuelles. » Que signifie « éventuelles » ?',
    answer: 'Possibles / le cas échéant',
    distractors: [
      'Finales / arrivant tout à la fin du mois',
      'Interdites / jugées impolies par le comité',
      'Obligatoires / exigées avant de lire le message',
    ],
    rationale: '« Éventuel(le) » is another high-frequency false cognate meaning "possible / potential" (whereas English "eventually" translates as « finalement / finir par »).',
    wrongReasons: [
      '« Finalement » translates English "eventually," not the adjective « éventuelles ».',
      'The phrase « N\'hésitez pas » warmly welcomes questions rather than forbidding them.',
      'Potential questions are warmly welcomed if needed rather than being required before reading.',
    ],
  },

  // ===================== UNIT 2: LANGUAGE AND CULTURE ON IDENTITY (37 items) =====================
  // Topic 2.1 (6 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Genève) : « À Genève, on vous donnera volontiers rendez-vous à midi pour le dîner, et le billet de tram coûtera trois francs septante. » Que signifient « le dîner » et « septante » dans cet extrait suisse ?',
    answer: 'Le repas de midi et le nombre soixante-dix',
    distractors: [
      'Le repas du soir et le nombre soixante-dix-sept',
      'Le petit-déjeuner matinal et le nombre dix-sept',
      'Une réunion nocturne et le nombre cent soixante',
    ],
    rationale: 'In Swiss and Belgian French (as in Québec for meals), « le dîner » is the midday meal and « septante » is the standard regional number 70.',
    wrongReasons: [
      'Evening dinner in Switzerland is « le souper », and 77 is « septante-sept ».',
      'Breakfast is « le déjeuner » in Switzerland, and 17 is « dix-sept ».',
      'Noon (« midi ») clearly marks lunchtime, and « septante » equals 70, not 160.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « D\'ici 2050, plus des trois quarts des locuteurs francophones vivront sur le continent africain, faisant de l\'Afrique le principal moteur démographique et créatif du français mondial. » Quelle idée centrale ce passage met-il en valeur ?',
    answer: 'Le centre de gravité démographique du français se déplace vers l\'Afrique',
    distractors: [
      'L\'usage du français disparaît rapidement dans toute l\'Afrique de l\'Ouest',
      'La France métropolitaine regroupera 90 % des francophones en 2050',
      'Le français cessera d\'être parlé au Canada et en Europe d\'ici dix ans',
    ],
    rationale: 'Projected demographic growth means over 75% of French speakers by 2050 will live in Africa, transforming La Francophonie into a predominantly African creative community.',
    wrongReasons: [
      'The excerpt reports strong African demographic expansion, the exact opposite of disappearance.',
      'With over three-quarters in Africa, metropolitan France cannot hold 90% of speakers.',
      'Growth in Africa expands global French without erasing Canadian or European communities.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Sur une affiche universitaire à Québec : « Veuillez laisser votre voiture au stationnement nord et envoyer votre inscription par courriel avant la fin de semaine. » Quel terme hexagonal correspond à « courriel » ?',
    answer: 'E-mail / message électronique',
    distractors: [
      'Lettre recommandée envoyée par avion',
      'Appel téléphonique sur une ligne fixe',
      'Entretien oral en face à face au bureau',
    ],
    rationale: 'Coined in Québec by blending « courrier » and « électronique », « un courriel » is now an official French word adopted across the Francophone world for email.',
    wrongReasons: [
      'A paper airmail letter is « une lettre par avion », not electronic « courriel ».',
      'A landline phone call is « un coup de fil / appel téléphonique ».',
      'An in-person office interview is « un entretien en présentiel ».',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Acadie, Nouveau-Brunswick) : « Le chiac mêle structure française, tournures acadiennes anciennes et emprunts anglais, exprimant fièrement l\'identité unique du sud-est du Nouveau-Brunswick. » Comment le texte envisage-t-il le chiac ?',
    answer: 'Comme une expression vivante et fière d\'une identité régionale',
    distractors: [
      'Comme une langue secrète inventée au vingtième siècle à Marseille',
      'Comme un défaut grammatical que les artistes acadiens cachent avec honte',
      'Comme un dialecte officiel imposé dans tous les tribunaux parisiens',
    ],
    rationale: 'Using « exprimant fièrement l\'identité unique », the passage affirms Acadian chiac (celebrated by poets and musicians like Lisa LeBlanc) as a proud regional identity marker.',
    wrongReasons: [
      'Chiac belongs specifically to southeastern New Brunswick (Acadie), not Marseille.',
      'The text explicitly notes pride (« fièrement ») rather than shame.',
      'Chiac is a vernacular regional speech variety, not Parisian courtroom legalese.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'En Belgique francophone, un professeur demande à ses élèves : « Est-ce que vous savez résoudre cet exercice de mathématiques ? » Quelle particularité d\'usage le verbe « savoir » présente-t-il ici ?',
    answer: 'Il signifie « pouvoir / être capable de » en français de Belgique',
    distractors: [
      'Il signifie « oublier volontairement » un calcul déjà appris',
      'Il interdit aux élèves d\'utiliser une calculatrice autorisée',
      'Il indique un ordre militaire adressé à toute la classe',
    ],
    rationale: 'A famous classic belgicism uses « savoir » where Parisian French uses « pouvoir » (e.g., « Tu sais me passer le sel ? » = "Can you pass me the salt?").',
    wrongReasons: [
      'Belgian « savoir » expresses capability/possibility, never intentional forgetting.',
      'Nothing in the sentence mentions or prohibits calculator use.',
      'Asking « Est-ce que vous savez... ? » is a polite classroom question, not a military order.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Dakar) : « Le français parlé au Sénégal s\'enrichit de tournures imagées issues du wolof ; loin d\'appauvrir la langue, cette créativité prouve sa vitalité quotidienne. » Quelle perspective linguistique l\'auteur défend-il ?',
    answer: 'Les apports locaux enrichissent le français et témoignent de sa vitalité',
    distractors: [
      'Tout emprunt au wolof menace la survie du français en Europe',
      'Le français sénégalais devrait supprimer toutes ses expressions imagées',
      'Le wolof et le français ne coexistent jamais dans les villes sénégalaises',
    ],
    rationale: 'Rejecting purist alarm (« loin d\'appauvrir »), the author celebrates local Wolof-inflected creativity as proof that French thrives organically across Africa.',
    wrongReasons: [
      'The author argues local expressions ENRICH French rather than threatening it.',
      'The passage praises colorful Senegalese expressions rather than calling for their removal.',
      'The entire sentence describes active daily coexistence of Wolof and French in Sénégal.',
    ],
  },

  // Topic 2.2 (6 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait (Québec) : « L\'Office québécois de la langue française (OQLF) propose rapidement des équivalents français clairs comme "balado" pour podcast ou "infonuagique" pour cloud computing. » Quelle mission de l\'OQLF cet exemple illustre-t-il ?',
    answer: 'Créer et diffuser une terminologie française moderne face aux anglicismes',
    distractors: [
      'Interdire l\'utilisation d\'Internet et des balados au Canada',
      'Traduire les romans québécois uniquement vers l\'anglais américain',
      'Imposer des amendes aux citoyens qui écoutent de la musique étrangère',
    ],
    rationale: 'The OQLF actively coins accessible French neologisms (« balado », « infonuagique ») so speakers can discuss emerging technology naturally in French.',
    wrongReasons: [
      'Creating French terms for podcasts and cloud computing embraces modern tech in French.',
      'The OQLF strengthens French terminology rather than translating literature out of French.',
      'Terminology guidance promotes French usage without fining private music listeners.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (France) : « Si la loi Toubon garantit au consommateur français le droit d\'être informé dans sa langue, les slogans publicitaires recourent encore abondamment aux anglicismes pour paraître branchés. » Quel contraste l\'auteur souligne-t-il ?',
    answer: 'L\'écart entre la protection légale du français et les habitudes publicitaires',
    distractors: [
      'La disparition complète de tout mot anglais dans la publicité française',
      'L\'abrogation officielle de la loi Toubon par le Parlement européen',
      'Le rejet total des consommateurs français envers la langue française',
    ],
    rationale: 'Using contrastive « Si... » ("While/Although..."), the author highlights the real-world gap between Toubon Law consumer protections and advertisers\' fondness for trendy English slogans.',
    wrongReasons: [
      'The excerpt explicitly notes advertisers STILL use Anglicisms heavily (« abondamment »).',
      'Nothing in the passage suggests the Toubon Law has been repealed by European lawmakers.',
      'The law protects consumer rights to French information rather than showing consumer rejection.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Bretagne) : « Les écoles associatives "Diwan" offrent un enseignement par immersion en breton tout en garantissant une excellente maîtrise du français et des langues étrangères. » Quel argument clé les défenseurs de ces écoles avancent-ils ?',
    answer: 'Préserver une langue régionale renforce le plurilinguisme sans nuire au français',
    distractors: [
      'Les élèves des écoles Diwan n\'apprennent jamais à lire le français',
      'Le breton remplacera officiellement le français dans toute la France',
      'L\'immersion linguistique empêche d\'apprendre d\'autres langues étrangères',
    ],
    rationale: 'Diwan immersion schools demonstrate additive bilingualism: revitalizing heritage Breton while maintaining strong proficiency in both French and additional languages.',
    wrongReasons: [
      'The passage explicitly guarantees strong mastery of French (« excellente maîtrise du français »).',
      'Regional revitalization seeks coexistence in Brittany, never replacing national French.',
      'The text notes students also master foreign languages cleanly alongside Breton and French.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Canada) : « Contrairement au Québec dont la seule langue officielle provinciale est le français, le Nouveau-Brunswick est l\'unique province officiellement bilingue du Canada. » Que distingue le Nouveau-Brunswick dans cet extrait ?',
    answer: 'Son statut unique de province canadienne officiellement bilingue',
    distractors: [
      'Son interdiction légale d\'enseigner l\'anglais dans les écoles publiques',
      'Son adoption exclusive du français comme seule langue provinciale',
      'Son rattachement administratif direct à la région française de Normandie',
    ],
    rationale: 'The excerpt directly contrasts Québec (officially unilingual French at the provincial level) with New Brunswick, Canada\'s sole officially bilingual province.',
    wrongReasons: [
      'Official bilingualism guarantees both English and French public institutions, never banning English.',
      'Official unilingual French at the provincial level describes Québec rather than bilingual New Brunswick.',
      'New Brunswick is an Atlantic Canadian province with Acadian roots, not part of Normandy.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Belgique) : « En Belgique, la frontière linguistique sépare la Flandre néerlandophone de la Wallonie francophone, tandis que Bruxelles-Capitale demeure officiellement bilingue. » Quelle réalité institutionnelle belge ce texte décrit-il ?',
    answer: 'Un pays fédéral structuré autour de régions linguistiques distinctes',
    distractors: [
      'Une nation unilingue où seul le français est reconnu par la loi',
      'Une capitale bruxelloise où le néerlandais est totalement interdit',
      'Un territoire où aucune frontière linguistique n\'existe sur le plan légal',
    ],
    rationale: 'Belgium\'s federal architecture divides Flanders (Dutch), Wallonia (French, plus a small German-speaking community), and officially bilingual Brussels-Capital.',
    wrongReasons: [
      'Belgium recognizes Dutch, French, and German rather than being unilingual French.',
      'Brussels-Capital is officially bilingual (French and Dutch), never banning Dutch.',
      'The passage explicitly highlights Belgium\'s established constitutional language border.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « L\'Académie française veille depuis 1635 sur le dictionnaire et l\'usage, mais les linguistes rappellent que ce sont toujours les locuteurs vivants qui façonnent finalement la langue. » Quelle tension linguistique apparaît ici ?',
    answer: 'La norme institutionnelle face à l\'évolution spontanée de l\'usage',
    distractors: [
      'L\'accord absolu entre dictionnaires anciens et argot numérique',
      'La fermeture de l\'Académie française au dix-septième siècle',
      'L\'impossibilité totale pour une langue vivante d\'ajouter de nouveaux mots',
    ],
    rationale: 'Contrasting the Académie française\'s normative dictionary with linguists\' focus on living speakers captures the classic prescriptivism-versus-descriptivism tension.',
    wrongReasons: [
      'The connector « mais » introduces a clear tension rather than seamless agreement.',
      'Founded in 1635, the Académie française continues operating actively today.',
      'Living speakers continuously innovate and add words, proving languages evolve constantly.',
    ],
  },

  // Topic 2.3 (6 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait d\'entretien : « Grandir à Lyon avec des grands-parents algériens m\'a appris qu\'on peut appartenir pleinement à deux mémoires culturelles sans jamais trahir ni l\'une ni l\'autre. » Comment la locutrice décrit-elle son identité ?',
    answer: 'Comme une double appartenance harmonieuse et enrichissante',
    distractors: [
      'Comme une obligation douloureuse de renoncer à ses racines familiales',
      'Comme un refus catégorique d\'apprendre la langue de ses grands-parents',
      'Comme une identité unique excluant toute influence méditerranéenne',
    ],
    rationale: 'Stating one can belong fully to two cultural memories without betraying either affirms an additive, harmonious bicultural identity.',
    wrongReasons: [
      'She explicitly rejects the idea of betraying or abandoning either side of her heritage.',
      'She values her Algerian grandparents\' memory alongside her Lyon upbringing.',
      'She embraces BOTH French and Algerian cultural heritage rather than excluding either.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait littéraire : « Lorsque j\'écris en français depuis Port-au-Prince ou Montréal, je fais chanter dans cette langue le rythme du créole et la mémoire des îles. » Quelle fonction l\'écriture joue-t-elle pour cet auteur ?',
    answer: 'Approprier le français pour y inscrire sa voix culturelle propre',
    distractors: [
      'Effacer toute trace du créole afin d\'imiter le style du XVIIe siècle',
      'Refuser catégoriquement de publier des livres en dehors de Paris',
      'Prouver que le créole haïtien et le français sont strictement identiques',
    ],
    rationale: 'Infusing French prose with Haitian Creole cadence (« le rythme du créole ») exemplifies how Francophone Caribbean writers reshape French into a personal vehicle of cultural identity.',
    wrongReasons: [
      'The author actively weaves Creole rhythm INTO French rather than erasing it.',
      'Writing from Port-au-Prince and Montréal underscores a transnational Francophone space.',
      'Weaving Creole cadence into French acknowledges both as distinct, mutually enriching voices.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Louisiane) : « Les programmes d\'immersion française en Louisiane attirent aujourd\'hui de jeunes familles désireuses de renouer avec l\'héritage cadien et créole de leurs aïeux. » Quelle motivation principale anime ces familles ?',
    answer: 'Revitaliser un patrimoine linguistique familial longtemps menacé',
    distractors: [
      'Préparer un déménagement obligatoire vers la Suisse romande',
      'Remplacer complètement les mathématiques par des cours de cuisine',
      'Supprimer l\'usage de l\'anglais dans les écoles publiques américaines',
    ],
    rationale: '« Renouer avec l\'héritage cadien et créole de leurs aïeux » highlights heritage language reclamation linking Louisiana youth back to ancestral Cajun and Creole French.',
    wrongReasons: [
      'Families enroll to reconnect with local Louisiana roots, not to emigrate to Switzerland.',
      'Immersion schools teach core subjects like math IN French rather than replacing them.',
      'Louisiana immersion promotes bilingualism alongside English rather than eliminating English.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Pour beaucoup d\'étudiants africains installés à Paris, les associations de diaspora servent à la fois de réseau d\'entraide académique et de foyer culturel contre le mal du pays. » Quel double rôle ces associations remplissent-elles ?',
    answer: 'Soutien pratique aux études et ancrage affectif communautaire',
    distractors: [
      'Contrôle administratif des visas et vente de billets d\'avion',
      'Isolement volontaire des étudiants loin de la vie universitaire',
      'Remplacement officiel des diplômes délivrés par les universités',
    ],
    rationale: 'Diaspora student associations combine tangible academic mentoring (« entraide académique ») with emotional cultural belonging fighting homesickness (« le mal du pays »).',
    wrongReasons: [
      'Student associations provide peer solidarity, not government visa enforcement or travel sales.',
      'Academic networks help students thrive in university rather than isolating them.',
      'Universities — not student clubs — confer official academic degrees.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Liban) : « À Beyrouth, passer naturellement de l\'arabe au français puis à l\'anglais dans une même conversation témoigne d\'une identité cosmopolite forgée par l\'histoire. » Que reflète cette alternance de langues ?',
    answer: 'Un plurilinguisme quotidien ancré dans l\'histoire culturelle du pays',
    distractors: [
      'Une incapacité des locuteurs à maîtriser aucune des trois langues',
      'Une loi libanaise interdisant de terminer une phrase en arabe',
      'L\'abandon récent de l\'enseignement du français dans les écoles',
    ],
    rationale: 'Fluid trilingual code-switching (« alternance codique ») in Beirut reflects Lebanon\'s deep historical crossroads and cosmopolitan Francophone identity.',
    wrongReasons: [
      'Fluid code-switching signals high multilingual competence, not linguistic deficiency.',
      'Arabic remains Lebanon\'s national language spoken naturally alongside French and English.',
      'The passage underscores active everyday French usage rather than abandonment.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Un prénom porte souvent toute une géographie familiale ; apprendre à le prononcer correctement constitue le premier geste de reconnaissance de l\'autre. » Quelle idée l\'auteur défend-il ?',
    answer: 'Respecter la prononciation d\'un prénom honore l\'identité personnelle',
    distractors: [
      'Les élèves devraient raccourcir leur prénom pour simplifier l\'appel',
      'Les prénoms étrangers n\'ont aucune signification culturelle particulière',
      'Seuls les prénoms présents dans les calendriers anciens sont valides',
    ],
    rationale: 'Linking a given name to « toute une géographie familiale », the author frames accurate pronunciation as fundamental respect for human dignity and cultural identity.',
    wrongReasons: [
      'The author asks listeners to learn proper pronunciation rather than asking people to shorten names.',
      'The excerpt explicitly asserts that names carry rich family geography and meaning.',
      'The author advocates inclusive recognition of diverse names rather than restricting choices.',
    ],
  },

  // Topic 2.4 (6 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « Chez les adolescents français, l\'argot et le verlan créent un sentiment de connivence entre pairs, mais la majorité sait adapter son langage face à un professeur ou un employeur. » Quelle compétence sociolinguistique les jeunes montrent-ils ?',
    answer: 'La capacité d\'adapter son registre selon le contexte social',
    distractors: [
      'L\'incapacité totale d\'employer le français standard à l\'écrit',
      'L\'obligation d\'utiliser le verlan lors des entretiens d\'embauche',
      'Le refus de communiquer avec leurs camarades de classe',
    ],
    rationale: 'Switching fluidly between peer slang (« verlan ») and formal speech with teachers or employers demonstrates pragmatic register awareness (code-switching).',
    wrongReasons: [
      'The excerpt explicitly notes most youth DO adapt cleanly to formal settings.',
      'Adapting language for an employer means dropping slang rather than using verlan in interviews.',
      'Peer slang specifically fosters camaraderie (« connivence ») among classmates.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Dans une conversation informelle entre deux amis parisiens : « Franchement, ce prof est trop sympa, mais ses contrôles sont un peu galère ! » Que signifie l\'expression familière « être galère » ?',
    answer: 'Être difficile ou pénible',
    distractors: [
      'Être extrêmement facile et rapide',
      'Se dérouler à bord d\'un bateau ancien',
      'Offrir toujours une note maximale garantie',
    ],
    rationale: 'In everyday informal French (« registre familier »), « galère » means tough, stressful, or a real hassle (derived metaphorically from rowing a galley ship).',
    wrongReasons: [
      '« Galère » conveys difficulty and struggle, the opposite of easy and quick.',
      'While etymologically tied to ancient ships, modern youth « galère » is figurative for difficult.',
      'A tough exam (« un peu galère ») does not guarantee top grades automatically.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « L\'assimilation exige parfois d\'effacer ses spécificités culturelles pour se fondre dans la norme, tandis que l\'intégration cherche un équilibre entre valeurs civiques partagées et diversité culturelle. » Quelle distinction centrale l\'extrait établit-il ?',
    answer: 'L\'assimilation uniformise davantage tandis que l\'intégration admet la diversité',
    distractors: [
      'L\'assimilation et l\'intégration désignent exactement le même processus',
      'L\'intégration rejette toutes les valeurs civiques communes d\'un pays',
      'L\'assimilation encourage chaque groupe à conserver des lois séparées',
    ],
    rationale: 'Using contrastive « tandis que », the passage distinguishes assimilation (erasing cultural particularity) from integration (balancing shared civic norms with cultural diversity).',
    wrongReasons: [
      'The entire sentence explicitly contrasts the two sociological concepts.',
      'Integration specifically maintains « valeurs civiques partagées » alongside cultural diversity.',
      'Assimilation presses cultural uniformity on newcomers rather than encouraging separate community legal regimes.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Beaucoup d\'enfants d\'immigrés regrettent à l\'âge adulte de ne pas avoir entretenu la langue de leurs parents, qu\'ils redécouvrent alors par des cours du soir ou des voyages. » Quel sentiment s\'exprime ici ?',
    answer: 'La nostalgie linguistique suivie d\'un désir de reconquête culturelle',
    distractors: [
      'La satisfaction d\'avoir définitivement oublié sa langue d\'origine',
      'Le mépris envers les cours de langues proposés aux adultes',
      'L\'impossibilité absolue d\'apprendre une langue après dix-huit ans',
    ],
    rationale: 'Regretting lost heritage fluency and returning to evening classes or travel reflects linguistic nostalgia turning into active cultural reclamation.',
    wrongReasons: [
      'The verb « regrettent » clearly expresses sorrow over loss rather than satisfaction.',
      'Adults actively enroll in evening courses (« cours du soir ») rather than scorning them.',
      'Rediscovering the language in adulthood proves learning remains possible past eighteen.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Un lycéen écrit par SMS à sa sœur : « Je suis trop vénère, j\'ai raté mon bus ! » Quel mot standard correspond au verlan « vénère » ?',
    answer: 'Énervé(e) / contrarié(e)',
    distractors: [
      'Vénéré(e) / admiré(e) par la foule',
      'Ravi(e) / extrêmement chanceux',
      'Endormi(e) / profondément reposé',
    ],
    rationale: '« Vénère » is the verlan inversion of « énervé » (annoyed/frustrated), fitting the context of missing a bus (« raté mon bus »).',
    wrongReasons: [
      'Confusing verlan « vénère » with formal verb « vénérer » (to revere) is a classic false-reading trap.',
      'Missing a bus naturally causes annoyance and frustration rather than joyful good luck.',
      'The verlan adjective « vénère » expresses sharp irritation rather than feeling sleepy or rested.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Sur les réseaux sociaux francophones, de jeunes créateurs utilisent l\'humour pour célébrer les accents régionaux — toulousain, ch\'ti, québécois ou ivoirien — et combattre la "glottophobie". » Que désigne la « glottophobie » ?',
    answer: 'La discrimination fondée sur l\'accent ou la variété linguistique',
    distractors: [
      'La peur médicale d\'avaler des aliments trop chauds',
      'L\'apprentissage accéléré de trois langues étrangères en été',
      'L\'interdiction des podcasts humoristiques sur les plateformes',
    ],
    rationale: 'Coined by French sociolinguist Philippe Blanchet, « la glottophobie » denotes linguistic prejudice against regional, working-class, or non-Parisian accents.',
    wrongReasons: [
      'In sociolinguistics, « glotto- » refers to speech/language discrimination, not swallowing medicine.',
      'The creators celebrate linguistic diversity rather than describing summer language camps.',
      'Creators actively use humorous online content to challenge accent bias.',
    ],
  },

  // Topic 2.5 (6 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Extrait : « La loi française de 1905 de séparation des Églises et de l\'État garantit la liberté de conscience tout en assurant la neutralité religieuse des institutions publiques. » Quels sont les deux piliers de cette loi ?',
    answer: 'Liberté individuelle de conscience et neutralité de l\'État',
    distractors: [
      'Interdiction totale des lieux de culte privés sur tout le territoire',
      'Adoption d\'une seule religion officielle financée par les impôts',
      'Suppression des cours d\'histoire des religions dans les universités',
    ],
    rationale: 'France\'s foundational 1905 laïcité law rests on two balanced pillars: protecting citizens\' freedom of belief (or non-belief) while keeping state institutions strictly neutral.',
    wrongReasons: [
      'Laïcité protects private freedom of worship rather than banning houses of worship.',
      'Separating church and state explicitly ended state-funded official religion.',
      'Secular public schools and universities teach the history of religions objectively.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Dans la vie quotidienne française, dire systématiquement "Bonjour" en entrant dans une petite boutique ou une boulangerie n\'est pas une simple formalité : l\'oublier est perçu comme un manque de considération. » Quelle norme culturelle ce passage illustre-t-il ?',
    answer: 'La salutation initiale établit le respect mutuel avant toute demande',
    distractors: [
      'Les commerçants français refusent de parler aux clients le matin',
      'Il vaut mieux commander directement sans saluer pour gagner du temps',
      'Seuls les clients habitués depuis dix ans ont le droit de dire bonjour',
    ],
    rationale: 'In Francophone etiquette, opening any interaction with « Bonjour, Madame/Monsieur » affirms shared human recognition before moving to a commercial request.',
    wrongReasons: [
      'Shopkeepers expect and reciprocate warm morning greetings (« Bonjour »).',
      'Skipping « Bonjour » to order abruptly is considered noticeably impolite in France.',
      'Every visitor — tourist or regular — is expected to greet upon entering.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « En France, le débat d\'idées vif autour d\'un café ou d\'un dîner traduit souvent l\'intérêt intellectuel et la confiance mutuelle, plutôt qu\'une hostilité personnelle. » Comment un étranger pourrait-il mal interpréter cette pratique ?',
    answer: 'En prenant une discussion passionnée pour une querelle personnelle',
    distractors: [
      'En croyant que les Français évitent toujours d\'exprimer un avis',
      'En pensant que le café est interdit lors des repas conviviaux',
      'En supposant que tous les convives doivent être parfaitement d\'accord',
    ],
    rationale: 'Spirited debate (« le débat d\'idées ») signals intellectual engagement in French social culture, which newcomers from conflict-avoidant norms sometimes misread as personal anger.',
    wrongReasons: [
      'The passage highlights lively expression of opinions, not avoidance.',
      'Coffee and dinner tables are explicitly cited as classic settings for friendly debate.',
      'Intellectual disagreement is welcomed rather than requiring unanimous agreement.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Devise républicaine) : « La devise "Liberté, Égalité, Fraternité" figure au fronton des mairies et des écoles publiques françaises, rappelant que les droits individuels s\'accompagnent d\'une solidarité collective. » Quel lien l\'extrait établit-il entre liberté et fraternité ?',
    answer: 'La liberté personnelle s\'équilibre par la solidarité envers la communauté',
    distractors: [
      'La liberté individuelle supprime tout devoir d\'entraide sociale',
      'La devise s\'applique uniquement aux bâtiments privés commerciaux',
      'La fraternité remplace l\'égalité devant la loi dans les tribunaux',
    ],
    rationale: 'The French civic motto pairs individual rights (« Liberté, Égalité ») with collective social responsibility (« Fraternité »), visibly inscribed on public town halls and schools.',
    wrongReasons: [
      '« S\'accompagnent d\'une solidarité » directly links rights with mutual social duties.',
      'The motto appears specifically on public institutions (« mairies et écoles publiques »).',
      'All three republican pillars operate together rather than replacing one another.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait (Québec) : « L\'égalité entre les femmes et les hommes, l\'accueil dans la langue commune et l\'attachement aux services publics accessibles forment des repères majeurs du contrat social québécois. » Quels repères caractérisent cette société selon le texte ?',
    answer: 'Égalité des genres, français commun et services publics accessibles',
    distractors: [
      'Privatisation totale des écoles et abandon du français public',
      'Exclusion des femmes des professions juridiques et universitaires',
      'Suppression des programmes municipaux de santé et d\'éducation',
    ],
    rationale: 'The passage explicitly identifies gender equality, a shared public French language, and accessible public services as core pillars of Québec\'s social contract.',
    wrongReasons: [
      'The excerpt emphasizes accessible public services and shared French, the exact opposite.',
      'Gender equality is highlighted upfront as a foundational social value.',
      'Public health and education anchor Québec\'s social model rather than being abolished.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Extrait (Sénégal) : « La "teranga" sénégalaise dépasse la simple politesse : elle engage l\'hôte à offrir le meilleur siège et le meilleur plat à l\'invité, fût-il de passage pour une heure. » Que démontre ce comportement ?',
    answer: 'Une hospitalité profonde considérée comme une vertu sociale cardinale',
    distractors: [
      'Une méfiance systématique envers les voyageurs venus d\'autres villes',
      'Une règle commerciale imposant de facturer chaque repas d\'invité',
      'Une coutume réservée uniquement aux cérémonies officielles d\'État',
    ],
    rationale: 'Offering the finest seat and dish even to a brief visitor showcases « teranga » as a deeply rooted Senegalese civic and moral virtue of generous welcome.',
    wrongReasons: [
      'Generously welcoming even a one-hour visitor shows openness, the opposite of distrust.',
      'Teranga is a selfless cultural hospitality ethic, never a commercial transaction.',
      'Everyday households practice teranga warmly well beyond formal state ceremonies.',
    ],
  },

  // Topic 2.6 (7 items)
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Extrait : « Après deux ans d\'études à Montréal, Nadia avoue avoir parfois le mal du pays lorsque l\'hiver s\'éternise. » Que ressent Nadia ?',
    answer: 'La nostalgie de son pays et de ses proches',
    distractors: [
      'Une grippe saisonnière provoquée par le froid',
      'La colère envers les universités canadiennes',
      'L\'envie de ne jamais retourner voir sa famille',
    ],
    rationale: '« Avoir le mal du pays » is the idiomatic French expression for feeling homesick — longing for one\'s homeland and loved ones.',
    wrongReasons: [
      'Despite the literal word « mal », the idiom denotes emotional homesickness, not influenza.',
      'Longing for home during a long winter expresses nostalgia rather than anger at universities.',
      'Homesickness reflects strong affection for family rather than wanting to avoid returning.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « L\'auteur reconnaît les obstacles de la vie bilingue ; d\'ailleurs, il consacre tout un chapitre aux défis scolaires des nouveaux arrivants. » Quel rôle joue « d\'ailleurs » dans cette phrase ?',
    answer: 'Ajouter un fait qui confirme et renforce le propos précédent',
    distractors: [
      'Contredire totalement l\'affirmation de la première proposition',
      'Indiquer que l\'auteur vit actuellement dans un pays étranger',
      'Exprimer une condition hypothétique située dans le futur',
    ],
    rationale: '« D\'ailleurs » means "moreover / indeed / besides," introducing concrete supporting proof (a whole chapter) that backs up the preceding statement.',
    wrongReasons: [
      'The second clause reinforces rather than contradicts the recognition of bilingual hurdles.',
      '« Ailleurs » alone means "elsewhere," whereas « d\'ailleurs » is a reinforcing discourse marker.',
      'No hypothetical « si » condition appears in this declarative indicative sentence.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « La génération des parents privilégiait la discrétion ; quant aux jeunes artistes de la diaspora, ils revendiquent hautement leur double culture sur scène. » À quoi sert l\'expression « quant à » ?',
    answer: 'Introduire un nouveau sujet de comparaison (« en ce qui concerne »)',
    distractors: [
      'Indiquer le moment précis où le concert a commencé (« quand »)',
      'Exprimer une quantité numérique exacte d\'artistes (« combien »)',
      'Marquer une conséquence négative inévitable (« donc »)',
    ],
    rationale: '« Quant à » (as for / regarding) shifts focus cleanly from the parents\' generation to young diaspora artists for direct contrast (distinct from temporal « quand »!).',
    wrongReasons: [
      'Temporal "when" is spelled « quand », whereas « quant à » introduces a topic shift.',
      '« Quant à » is a thematic transition, not a numeric quantifier.',
      'The sentence contrasts two generational attitudes rather than asserting a negative consequence.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Hésitant longtemps à quitter son village natal pour étudier à Bruxelles, Malik a finalement franchi le pas en septembre dernier. » Que signifie « franchir le pas » ?',
    answer: 'Prendre une décision importante après avoir hésité',
    distractors: [
      'Renoncer définitivement à son projet universitaire',
      'Trébucher physiquement sur les marches de la gare',
      'Retourner vivre chez ses parents dès la première semaine',
    ],
    rationale: '« Franchir le pas » (to take the plunge / cross the threshold) idiomatically expresses overcoming hesitation to commit to a major life step.',
    wrongReasons: [
      'Taking the plunge means moving forward with the plan rather than abandoning it.',
      'The idiom is metaphorical for decisive action, not a physical trip on stairs.',
      'Malik committed to leaving for Brussels rather than immediately turning back.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « On affirme volontiers que la mondialisation efface toutes les langues locales ; néanmoins, l\'essor des podcasts en créole et en occitan prouve une résistance créative. » Quelle fonction remplit « néanmoins » ?',
    answer: 'Introduire une réserve qui nuance l\'affirmation générale',
    distractors: [
      'Confirmer sans aucune nuance que les langues locales disparaissent',
      'Énumérer trois synonymes du mot « mondialisation »',
      'Répéter la première idée avec des termes plus familiers',
    ],
    rationale: '« Néanmoins » (nevertheless / nonetheless) pivots from a sweeping pessimistic claim to concrete counter-evidence of local-language digital vitality.',
    wrongReasons: [
      'The second half directly challenges the claim of total erasure rather than confirming it.',
      'No synonyms for globalization are listed after « néanmoins ».',
      'Podcasts in Creole and Occitan present contrasting evidence rather than repeating the premise.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Extrait : « Puisque vous connaissez déjà l\'histoire de l\'Acadie, concentrons-nous aujourd\'hui sur sa littérature contemporaine. » Pourquoi le conférencier choisit-il « Puisque » plutôt que « Parce que » ?',
    answer: 'Pour rappeler une cause déjà connue et admise par le public',
    distractors: [
      'Pour exprimer un doute sérieux sur les connaissances de l\'auditoire',
      'Pour indiquer une opposition logique entre histoire et littérature',
      'Pour exiger l\'emploi obligatoire du subjonctif dans la phrase',
    ],
    rationale: 'In French pragmatics, « puisque » ("since / given that") introduces a shared, already-known premise justifying the speaker\'s next step, and takes the indicative.',
    wrongReasons: [
      '« Puisque » treats the audience\'s background knowledge as established fact, not doubt.',
      'The clause builds smoothly on history to focus on literature rather than opposing them.',
      '« Puisque » always takes the indicative mood (« connaissez »), never the subjunctive.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'advanced', cognitiveProcess: 'analyze',
    prompt: 'Extrait : « Prétendre qu\'un seul accent incarne le "vrai" français revient à ignorer trois cents millions de locuteurs sur cinq continents. » Quel est le ton de l\'auteur ?',
    answer: 'Critique et engagé en faveur de la diversité francophone',
    distractors: [
      'Élogieux envers l\'idée d\'un accent parisien unique et supérieur',
      'Indifférent et neutre face aux discriminations linguistiques',
      'Nostalgique d\'une époque où le français n\'était parlé qu\'en Europe',
    ],
    rationale: 'Skeptical verb « Prétendre » plus ironical quotation marks around « "vrai" » convey a firm critical stance defending pluricentric Francophone diversity.',
    wrongReasons: [
      'The author directly attacks the notion of a single superior accent.',
      'Strong phrasing (« Prétendre », « ignorer ») demonstrates clear engagement rather than indifference.',
      'Highlighting 300 million global speakers celebrates present diversity rather than European nostalgia.',
    ],
  },
];

module.exports = { FRENCH_ITEMS_U1_U2 };

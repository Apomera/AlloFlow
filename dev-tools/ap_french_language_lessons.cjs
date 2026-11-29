#!/usr/bin/env node
'use strict';

// Native AP French Language & Culture Chapters (6 Official Cultural Themes / Units, 36 Topics 1.1-6.6):
// 6 chapters x 4 rich contentBlocks sections = 24 sections,
// 24 zero-leakage inline knowledge checks (0.0% tied-or-longer, 0 warningCodes),
// and 6 accessible 4-node text-first diagrams + 6 placements.

const { FRENCH_UNITS, unitReferences } = require('./ap_french_language_blueprint.cjs');

const FRENCH_CHAPTER_SPECS = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES =====================
  {
    unit: 1,
    summary: 'Examine evolving family structures, intergenerational solidarity, volunteering, family celebrations, work-life policies, and formal versus informal register across Francophone communities.',
    objective: 'Interpret authentic French family and community texts while applying cultural perspectives and formal/informal register.',
    sections: [
      {
        heading: 'Evolving Family Structures and Intergenerational Solidarity Across La Francophonie',
        keyTerms: ['Famille recomposée', 'Famille monoparentale', 'Cohabitation intergénérationnelle', 'Solidarité familiale', 'PACS'],
        content: 'Family models across Francophone societies span far beyond a single nuclear stereotype. In metropolitan France and Québec, civil unions such as the PACS (Pacte civil de solidarité), blended families (familles recomposées), and single-parent households (familles monoparentales) sit alongside rising intergenerational cohabitation programs that match university students with older adults seeking companionship and modest daily help. Across West African and Maghrebi Francophone communities — from Dakar to Rabat — extended kinship networks (la famille élargie) often pool childcare, housing, and elder care as a core expression of collective solidarity rather than individual isolation.',
        examples: [
          'In Lyon and Montréal, non-profit associations coordinate « la cohabitation intergénérationnelle »: students pay reduced rent while sharing evening meals and tech help with seniors.',
          'In Sénégal, the cultural value of « teranga » (generous hospitality) extends family warmth immediately to neighbors, guests, and extended cousins.',
        ],
        nonExamples: [
          'Assuming all Francophone households follow identical Parisian urban norms without considering Québec, West African, or Maghrebi extended kinship.',
          'Confusing « la famille recomposée » (blended family) with « la famille élargie » (extended multi-generational family).',
        ],
        misconception: 'Equating fewer formal religious marriages in France or Québec with weaker family commitment overlooks high PACS adoption and strong legal parental protections.',
        dataRows: [
          ['France / Québec', 'PACS, familles recomposées, cohabitation intergénérationnelle', 'Do not equate lower marriage rates with weak ties'],
          ['Sénégal / Maghreb', 'Famille élargie, entraide collective, accueil (teranga)', 'Values collective elder respect over strict individualism'],
          ['AP Cultural 3Ps', 'Product (PACS) -> Practice (cohabitation) -> Perspective (solidarity)', 'Always connect visible practice to underlying value'],
        ],
        retrieval: [
          'Explain how « la cohabitation intergénérationnelle » addresses both student housing costs and senior isolation simultaneously.',
          'Compare one family practice in Québec with one in Sénégal using French comparative connectors.',
        ],
        transfer: 'In Unit 1 interpretive items, ask which underlying cultural PERSPECTIVE (solidarity, autonomy, respect for elders) motivates the described family practice.',
        check: {
          prompt: 'Dans un article sur le logement étudiant à Toulouse, on décrit « la cohabitation intergénérationnelle ». Quel est l\'objectif principal de cette pratique ?',
          choices: [
            'Lutter contre l\'isolement des aînés et les loyers élevés',
            'Remplacer totalement les résidences universitaires publiques par des hôtels privés',
            'Obliger les grands-parents à déménager sur les campus universitaires chaque automne',
            'Supprimer les aides familiales destinées aux jeunes ménages avec enfants en bas âge',
          ],
          answerIndex: 0,
          rationale: 'Intergenerational cohabitation pairs students with older homeowners to address two social needs at once: reducing senior loneliness while offering affordable rooms.',
        },
      },
      {
        heading: 'Civic Engagement, Volunteering (Le Bénévolat), and Neighborhood Associations',
        keyTerms: ['Le bénévolat', 'La vie associative', 'L\'entraide', 'Le service civique', 'L\'engagement citoyen'],
        content: 'Associative life (« la vie associative ») forms a cornerstone of civic belonging across the Francophone world. In France, the historic 1901 Associations Law enables citizens to launch cultural, sports, and solidarity nonprofits rapidly, while « le Service Civique » invites young adults aged 16 to 25 to serve six to twelve months in community literacy, ecological, or elder-care missions for a modest state allowance. In Québec and Belgium, community food cooperatives (« banques alimentaires »), youth homework-help clubs, and mutual-aid repair cafés similarly reinforce neighborhood cohesion and active citizenship beyond school walls.',
        examples: [
          'French volunteers in « les Restos du Cœur » or « le Secours populaire » organize winter food drives, tutoring, and holiday outings for low-income families.',
          'In Montréal, neighborhood « ruelles vertes » (green alleys) bring families together to plant gardens and create safe car-free play corridors.',
        ],
        nonExamples: [
          'Translating « le bénévolat » as "beneficiary" instead of unpaid volunteering.',
          'Confusing « une association à but non lucratif » (nonprofit) with a commercial corporation.',
        ],
        misconception: 'Assuming volunteering is strictly a North American habit overlooks France\'s massive network of over 1.3 million active citizen associations.',
        dataRows: [
          ['Le bénévolat', 'Unpaid civic volunteering for community causes', 'Do not confuse « bénévole » (volunteer) with « bénéficiaire »'],
          ['Le Service Civique', 'Paid-stipend civic mission for ages 16-25 in France', 'Voluntary engagement, NOT compulsory military service'],
          ['Les ruelles vertes', 'Community-built green alleys in Montréal', 'Blends neighborhood solidarity with urban ecology'],
        ],
        retrieval: [
          'Distinguish « un bénévole » from « un salarié » in a Francophone nonprofit announcement.',
          'Describe one civic initiative in a Francophone city and compare it with volunteering in your own community.',
        ],
        transfer: 'Spot vocabulary like « s\'engager », « solidaire », « sans but lucratif », and « entraide » to identify civic-service purpose immediately.',
        check: {
          prompt: 'Une annonce municipale à Nantes cherche « des bénévoles motivés pour l\'aide aux devoirs ». Que signifie le terme « bénévoles » dans ce contexte ?',
          choices: [
            'Des volontaires non rémunérés',
            'Des professeurs titulaires payés par le ministère de l\'Éducation',
            'Des élèves inscrits obligatoirement en rattrapage estival',
            'Des entreprises privées qui vendent des manuels scolaires numériques',
          ],
          answerIndex: 0,
          rationale: 'In French, « un(e) bénévole » specifically denotes an unpaid volunteer dedicating time to a civic, educational, or charitable association.',
        },
      },
      {
        heading: 'Family Traditions, Shared Meals, and Modern Work-Life Policy',
        keyTerms: ['Les fêtes familiales', 'Le congé parental', 'La crèche publique', 'L\'équilibre vie pro / vie perso', 'La transmission'],
        content: 'Shared family rituals — from « la galette des Rois » in January and Sunday midday lunches in France to « la cabane à sucre » spring maple feasts in Québec and Eid or Tabaski gatherings across North and West Africa — transmit language, recipes, and kinship identity across generations. At the policy level, Francophone governments actively shape household well-being: France funds public preschool (« l\'école maternelle ») starting at age three alongside subsidized municipal daycares (« crèches »), while Québec\'s universal low-fee childcare network (« Centres de la petite enfance ») markedly raised maternal workforce participation.',
        examples: [
          'At a Québec « cabane à sucre » (sugar shack) in March-April, extended families gather for maple-syrup taffy on snow (« la tire d\'érable ») celebrating spring\'s arrival.',
          'France\'s statutory « droit à la déconnexion » (right to disconnect) shields employees from after-hours work emails to protect family rest.',
        ],
        nonExamples: [
          'Thinking « le droit à la déconnexion » bans internet access at home (it protects employees from work emails outside contracted hours).',
          'Assuming « l\'école maternelle » is private optional babysitting rather than universal public early education.',
        ],
        misconception: 'Viewing family traditions as frozen museum relics misses how modern Francophone families blend heritage meals with remote work and shared parental leave.',
        dataRows: [
          ['Québec CPE / France Crèche', 'Subsidized childcare supporting working parents', 'Directly links social policy to household quality of life'],
          ['Droit à la déconnexion', 'Legal right to ignore work emails after hours', 'Protects family time, NOT an internet ban'],
          ['Fêtes francophones', 'Galette des Rois, cabane à sucre, Tabaski', 'Transmit culinary heritage and collective memory'],
        ],
        retrieval: [
          'Explain the cultural perspective reflected by France\'s legal « droit à la déconnexion ».',
          'Contrast two seasonal family traditions from two different Francophone regions.',
        ],
        transfer: 'Link policy texts (childcare, parental leave, work hours) directly to cultural perspectives on family time and social cohesion.',
        check: {
          prompt: 'Que garantit principalement « le droit à la déconnexion » inscrit dans le Code du travail français ?',
          choices: [
            'Ne pas répondre aux messages professionnels hors horaires',
            'Supprimer définitivement les ordinateurs portables dans les entreprises privées',
            'Limiter l\'usage personnel des réseaux sociaux le dimanche soir',
            'Interdire le télétravail aux parents d\'enfants scolarisés en maternelle',
          ],
          answerIndex: 0,
          rationale: 'France\'s right to disconnect protects employees from obligations to answer work emails or calls outside contracted hours, safeguarding personal and family rest.',
        },
      },
      {
        heading: 'Formal vs. Informal Register, Faux Amis, and Interpersonal Email Conventions',
        keyTerms: ['Vouvoiement (vous)', 'Tutoiement (tu)', 'Formules de politesse', 'Faux amis', 'Conditionnel de politesse'],
        content: 'Pragmatic register is one of the highest-leverage skills on both the AP French multiple-choice exam and the 15-minute Email Reply FRQ. Formal French (« le vouvoiement ») uses « vous », polite conditional requests (« Je souhaiterais », « Pourriez-vous m\'indiquer... ? »), and formal closings (« Veuillez agréer... » or « Cordialement ») whenever addressing employers, community organizers, elders, or strangers. Informal French (« le tutoiement ») uses « tu », warm greetings (« Salut », « Coucou »), and relaxed closings (« Bises », « À bientôt ») strictly with friends and close peers. Meanwhile, mastering false cognates (« actuellement » = currently, « assister à » = attend, « prévenir » = warn, « réussir » = succeed) eliminates costly misreadings.',
        examples: [
          'Formal request: « Pourriez-vous me préciser la date limite d\'inscription ? » vs. Informal peer question: « Tu peux me dire quand on doit s\'inscrire ? »',
          'False cognate trap: « J\'ai assisté à la réunion familiale » means "I ATTENDED the family meeting," NOT "I assisted the meeting."',
        ],
        nonExamples: [
          'Opening an email to a museum director with « Salut Monsieur » and signing off « Bisous ».',
          'Translating « actuellement » as "actually" instead of "currently / at present."',
        ],
        misconception: 'Assuming « Cordialement » is too casual for AP emails misses that « Cordialement » is widely accepted in modern French professional correspondence alongside longer « salutations distinguées ».',
        dataRows: [
          ['Formal Email (Courriel)', 'Madame/Monsieur + vous + conditionnel + Cordialement', 'Never mix tu and vous in one email'],
          ['Peer Dialogue', 'Salut + tu + expressions courantes + À plus', 'Keep natural warmth without offensive slang'],
          ['Faux Amis Watchlist', 'actuellement (currently), assister à (attend), prévenir (warn)', 'Check sentence context before guessing English lookalikes'],
        ],
        retrieval: [
          'Convert three informal peer requests (« tu ») into polished formal « vous » conditional sentences.',
          'Write one original French sentence using « actuellement » and one using « assister à » accurately.',
        ],
        transfer: 'Scan the greeting and pronouns (« tu » vs. « vous ») in the first two seconds of every dialogue or email prompt to lock in the social relationship.',
        check: {
          prompt: 'Un étudiant écrit dans un message : « J\'ai assisté hier à une conférence passionnante sur la famille moderne. » Qu\'a-t-il fait exactement ?',
          choices: [
            'Il a suivi l\'exposé comme auditeur',
            'Il a aidé techniquement l\'organisateur à réparer les microphones',
            'Il a financé personnellement la location de la salle municipale',
            'Il a annulé la conférence en raison d\'un imprévu familial',
          ],
          answerIndex: 0,
          rationale: '« Assister à » is a classic false cognate (faux ami) meaning to attend an event as an audience member, NOT to assist or help someone (« aider »).',
        },
      },
    ],
  },
  // ===================== UNIT 2: LANGUAGE AND CULTURE ON IDENTITY =====================
  {
    unit: 2,
    summary: 'Explore pluricentric La Francophonie, Québec and European language policies, diasporic identity, youth slang, civic secularism (laïcité), and pragmatic discourse markers.',
    objective: 'Analyze how language varieties, heritage policies, and cultural values shape personal and collective Francophone identities.',
    sections: [
      {
        heading: 'Pluricentric La Francophonie: Regional Varieties, Accents, and Lexical Richness',
        keyTerms: ['La Francophonie', 'Français pluricentrique', 'Québécismes', 'Belgicismes & Helvétismes', 'Français d\'Afrique'],
        content: 'French is a vibrant pluricentric global language spoken by over 300 million people across five continents, with its fastest demographic growth in sub-Saharan Africa (Sénégal, Côte d\'Ivoire, Democratic Republic of the Congo, Cameroun). Regional lexicon enriches rather than corrupts the language: Belgium and Switzerland count « septante » (70) and « nonante » (90); Québec favors French coinages like « courriel » (email), « stationnement » (parking), and « fin de semaine » (weekend); and West African French weaves local idioms and expressive metaphors from Wolof or Bambara into lively everyday discourse.',
        examples: [
          'In Belgium and Switzerland, « déjeuner » means breakfast, « dîner » means lunch, and « souper » means dinner — just as in Québec!',
          'In Dakar or Abidjan, French coexists dynamically with national languages such as Wolof, Dioula, and Baoulé in daily multilingual speech.',
        ],
        nonExamples: [
          'Treating Québec or African French vocabulary as "incorrect mistakes" instead of legitimate regional standard varieties.',
          'Assuming every Francophone country uses the euro currency (Québec uses CAD, Switzerland CHF, West Africa CFA franc, Morocco dirham).',
        ],
        misconception: 'Thinking metropolitan Parisian French is the only standard form overlooks official regional institutions such as the Office québécois de la langue française (OQLF).',
        dataRows: [
          ['Québec (OQLF)', 'courriel, fin de semaine, magasiner, stationnement', 'Actively coins French terms to resist Anglicisms'],
          ['Belgique / Suisse', 'septante (70), nonante (90), dîner = lunch', 'Standard regional French, NOT slang'],
          ['Afrique francophone', 'Fastest-growing global demographic hub of French', 'Coexists richly with Wolof, Arabic, and local tongues'],
        ],
        retrieval: [
          'Name three standard regional French vocabulary differences between Paris, Montréal, and Bruxelles.',
          'Explain why Africa is central to the twenty-first-century future of La Francophonie.',
        ],
        transfer: 'Use regional lexical clues (courriel, septante, dirham, franc CFA) to identify the geographic setting of an AP passage immediately.',
        check: {
          prompt: 'Un étudiant de Montréal propose à son amie : « On pourrait aller magasiner pendant la fin de semaine ? » Que suggère-t-il en français standard ?',
          choices: [
            'Faire des achats samedi ou dimanche',
            'Lire des revues illustrées à la bibliothèque municipale',
            'Ranger des boîtes dans un grand entrepôt industriel',
            'Réviser un examen de grammaire tard le vendredi soir',
          ],
          answerIndex: 0,
          rationale: 'In Québec French, « magasiner » means to go shopping (« faire du shopping / les magasins ») and « la fin de semaine » means the weekend.',
        },
      },
      {
        heading: 'Language Protection Policies, Bilingualism, and Revitalization Movements',
        keyTerms: ['Loi 101 (Québec)', 'Académie française', 'Anglicismes', 'Langues régionales', 'Bilinguisme officiel'],
        content: 'Across Francophone regions, language policy directly reflects collective identity and historical survival. In Québec, the 1977 Charte de la langue française (Loi 101) established French as the primary language of public administration, commerce, and schooling for newcomers, ensuring Francophone cultural vitality inside predominantly English-speaking North America. In France, the Académie française and the 1994 Toubon Law promote French equivalents for technical Anglicisms while debates continue over supporting regional languages such as Breton, Occitan, Basque, Corsican, and Alsatian alongside official French.',
        examples: [
          'Canada operates with official federal bilingualism, whereas Québec affirms French as its sole official provincial language under Loi 101.',
          'New Brunswick (Acadie) is Canada\'s only officially bilingual province, celebrating Acadian French heritage and schools.',
        ],
        nonExamples: [
          'Assuming Loi 101 bans private citizens in Québec from speaking English at home (it governs public signage, business, and public schooling).',
          'Assuming France has zero indigenous regional languages besides French.',
        ],
        misconception: 'Viewing language-protection laws solely as nostalgia misses their economic role in preserving jobs, media, and public services in the community\'s language.',
        dataRows: [
          ['Loi 101 (Québec)', 'French as common public & workplace language', 'Protects vitality in North America; does NOT ban home speech'],
          ['Loi Toubon (France)', 'Requires French in public contracts & consumer ads', 'Promotes clarity and French technical equivalents'],
          ['Langues régionales', 'Breton, Occitan, Basque, Corse, Créole', 'Spark ongoing debate over immersion schools'],
        ],
        retrieval: [
          'Compare the historical goal of Québec\'s Loi 101 with France\'s Toubon Law.',
          'Explain why bilingual immersion debates around Breton or Creole connect language directly to identity.',
        ],
        transfer: 'When a reading discusses Anglicisms or language statutes, ask what tension drives the debate: global competitiveness versus cultural preservation.',
        check: {
          prompt: 'Quel a été l\'objectif fondamental de la Charte de la langue française (Loi 101) adoptée au Québec en 1977 ?',
          choices: [
            'Affirmer le français comme idiome public commun',
            'Interdire l\'apprentissage des langues étrangères dans les universités canadiennes',
            'Remplacer le français par le bilinguisme obligatoire dans les commerces parisiens',
            'Supprimer l\'usage des dialectes régionaux en Bretagne et en Corse',
          ],
          answerIndex: 0,
          rationale: 'Québec\'s 1977 Loi 101 established French as the common language of public life, workplaces, signage, and public schooling to sustain Francophone identity in North America.',
        },
      },
      {
        heading: 'Diasporic Identity, Heritage Maintenance, Youth Slang, and Civic Secularism (Laïcité)',
        keyTerms: ['Identité plurielle', 'Diaspora francophone', 'Le verlan', 'La laïcité', 'Transmission linguistique'],
        content: 'Modern Francophone identity is frequently plural and hyphenated (« une identité plurielle »). Writers and artists of Maghrebi, West African, Caribbean, or Southeast Asian heritage in France, Belgium, and Québec explore balancing ancestral languages and family memories with contemporary civic belonging. Among young speakers, informal registers such as « le verlan » (syllable inversion: « bizarre » -> « zarbi », « énervé » -> « vénère ») forge peer solidarity, though speakers code-switch back to standard French in academic or workplace contexts. Meanwhile, understanding French « laïcité » (the 1905 separation of church and state ensuring state neutrality and freedom of conscience) is vital for interpreting civic-identity texts accurately.',
        examples: [
          'A Franco-Senegalese novelist writing in French may weave Wolof proverbs into dialogue to honor both Parisian literary craft and Dakar family roots.',
          'In civic debates, « la laïcité » guarantees citizens freedom to practice or not practice any faith while keeping public school classrooms and civil servants religiously neutral.',
        ],
        nonExamples: [
          'Using « verlan » slang like « c\'est ouf » or « vénère » inside a formal AP French Argumentative Essay.',
          'Misinterpreting « la laïcité » as banning personal religious faith rather than separating state institutions from religion.',
        ],
        misconception: 'Treating bilingualism or bicultural heritage as a conflict that forces abandoning one culture overlooks how Francophone youth actively synthesize plural identities.',
        dataRows: [
          ['Identité plurielle', 'Synthesizing ancestral roots with civic belonging', 'Common theme in contemporary Francophone literature'],
          ['Le verlan', 'Youth syllable-inversion slang (ouf, vénère, meuf)', 'Understand in dialogues; avoid in formal essays'],
          ['La laïcité (1905)', 'State institutional neutrality + freedom of conscience', 'Distinct from U.S. models of public religious expression'],
        ],
        retrieval: [
          'Define « le verlan » with two examples and explain why code-switching matters across registers.',
          'Explain the core civic principle behind France\'s 1905 law of « laïcité ».',
        ],
        transfer: 'In identity texts, track pronouns (« nous », « eux ») and emotional vocabulary (« fierté », « tiraillement », « appartenance ») to diagnose cultural perspective.',
        check: {
          prompt: 'Dans un dialogue entre lycéens à Marseille, un élève dit : « Ce concert était vraiment ouf ! » Quel registre et quel procédé linguistique emploie-t-il ?',
          choices: [
            'Le registre familier et le verlan',
            'Le registre soutenu et une citation littéraire classique',
            'Un terme juridique officiel issu de la Charte québécoise',
            'Un faux ami emprunté directement au vocabulaire scientifique',
          ],
          answerIndex: 0,
          rationale: '« Ouf » is the syllable-inverted verlan form of « fou » (amazing/crazy), characteristic of informal youth French (« le registre familier »).',
        },
      },
      {
        heading: 'Pragmatic Nuance, Discourse Connectors, and Idiomatic Expressions in Identity Texts',
        keyTerms: ['En revanche / Néanmoins', 'D\'ailleurs / Quant à', 'Tandis que / Puisque', 'Expressions idiomatiques', 'Ton implicite'],
        content: 'Advanced reading comprehension on AP French hinges on tracking discourse connectors that steer an author\'s logic and pragmatic intent. Contrast markers (« en revanche », « par contre », « tandis que ») pivot between competing cultural realities; concessive markers (« néanmoins », « pourtant », « toutefois ») introduce qualifications; causal markers (« puisque », « car », « étant donné que ») justify perspectives; and thematic shifts (« quant à » = as for) redirect attention cleanly. Similarly, common French idioms (« avoir le mal du pays » = be homesick, « franchir le pas » = take the plunge, « se sentir chez soi » = feel at home) convey emotional nuance far better than literal word-for-word translation.',
        examples: [
          '« Certes, l\'apprentissage d\'une seconde langue demande des efforts ; en revanche, il ouvre un horizon culturel irremplaçable. » — « en revanche » pivots directly to the author\'s positive thesis.',
          '« Avoir le mal du pays » expresses homesickness felt by migrants or exchange students, never physical illness of a nation.',
        ],
        nonExamples: [
          'Translating « avoir le mal du pays » literally as "having country disease."',
          'Confusing « d\'ailleurs » (moreover / besides) with « ailleurs » (elsewhere).',
        ],
        misconception: 'Assuming « puisque » and « parce que » are identical misses that « puisque » introduces a cause already known or obvious to the listener ("since / seeing as").',
        dataRows: [
          ['En revanche / Toutefois', 'Signals contrast or nuance right before key claim', 'Author\'s real stance sits AFTER this pivot'],
          ['D\'ailleurs vs. Ailleurs', 'd\'ailleurs = moreover; ailleurs = elsewhere', 'High-frequency interpretive distinction'],
          ['Avoir le mal du pays', 'Idiomatic expression for homesickness', 'Never translate idioms word for word'],
        ],
        retrieval: [
          'Use « en revanche », « quant à », and « néanmoins » accurately in three original French sentences about cultural identity.',
          'Explain the idiomatic meaning of « franchir le pas » and « avoir le mal du pays ».',
        ],
        transfer: 'Circle every discourse connector (« pourtant », « en revanche », « néanmoins », « d\'ailleurs ») while reading AP passages — they map the entire argument skeleton.',
        check: {
          prompt: 'Dans la phrase « Certains craignent le déracinement ; en revanche, de nombreux jeunes trouvent dans le bilinguisme une richesse », quel est le rôle de « en revanche » ?',
          choices: [
            'Introduire un contraste qui nuance l\'idée précédente',
            'Exprimer une cause négative expliquant un échec scolaire',
            'Indiquer une action simultanée achevée dans le passé',
            'Résumer brièvement une longue liste de données chiffrées',
          ],
          answerIndex: 0,
          rationale: '« En revanche » (on the other hand / by contrast) signals a balancing positive counterpoint directly opposing the initial fear of uprooting.',
        },
      },
    ],
  },
  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART =====================
  {
    unit: 3,
    summary: 'Investigate Francophone visual arts, patrimoine preservation, literature, cinema, global music traditions, craftsmanship, and evaluative tone in arts criticism.',
    objective: 'Interpret Francophone aesthetic traditions and analyze figurative language, evaluative tone, and cultural funding debates.',
    sections: [
      {
        heading: 'Visual Arts, Architecture, and Cultural Heritage Preservation (Le Patrimoine)',
        keyTerms: ['Le patrimoine', 'La restauration', 'Journées du patrimoine', 'Architecture contemporaine', 'Musées publics'],
        content: 'Across Francophone Europe, North Africa, and Québec, « le patrimoine » (built and artistic heritage) anchors collective memory and civic identity. From Haussmann boulevards and the post-fire restoration of Notre-Dame de Paris to Old Québec\'s fortifications, Fez\'s historic medina, and Brussels\'s Art Nouveau facades, communities continuously debate how to balance faithful historical preservation against bold contemporary architecture (such as I. M. Pei\'s glass Louvre Pyramid). Annual events like « les Journées européennes du patrimoine » open historic monuments free to the public every September, reflecting the perspective that art and heritage belong to all citizens rather than private elites.',
        examples: [
          'When the Louvre Pyramid opened in 1989, many critics initially attacked its modern glass geometry before it became one of Paris\'s most beloved architectural icons.',
          'In France, public museums offer free admission on the first Sunday of each month and free permanent-collection access for European residents under 26.',
        ],
        nonExamples: [
          'Translating « le patrimoine » narrowly as "father\'s bank account" in arts passages (it means shared cultural and architectural heritage).',
          'Assuming heritage preservation bans all modern architecture inside historic cities.',
        ],
        misconception: 'Thinking historic preservation is purely aesthetic ignores its major economic role in cultural tourism and local artisanal craftsmanship.',
        dataRows: [
          ['Patrimoine matériel', 'Cathedrals, medinas, Art Nouveau facades, museums', 'Balances restoration fidelity with modern utility'],
          ['Démocratisation culturelle', 'Free youth museum entry & Journées du patrimoine', 'Reflects perspective that culture is a public right'],
          ['Ancien vs. Moderne', 'Louvre Pyramid & Centre Pompidou debates', 'Recurring AP French synthesis essay tension'],
        ],
        retrieval: [
          'Explain how « les Journées du patrimoine » illustrate a Francophone perspective on cultural access.',
          'Contrast one argument favoring strict historical restoration with one favoring modern architectural additions.',
        ],
        transfer: 'In arts-heritage passages, look for the classic tension between preserving authenticity (« la fidélité historique ») and adapting spaces for living modern cities.',
        check: {
          prompt: 'Pourquoi la France organise-t-elle chaque septembre « les Journées européennes du patrimoine » avec accès gratuit à des centaines de monuments ?',
          choices: [
            'Rendre les lieux historiques accessibles à tous les citoyens',
            'Vendre des bâtiments historiques anciens à des investisseurs privés',
            'Remplacer les cours d\'histoire au lycée par des sorties obligatoires',
            'Fermer définitivement les musées d\'art contemporain pendant l\'automne',
          ],
          answerIndex: 0,
          rationale: 'Opening historic sites free during Heritage Days embodies the cultural perspective of democratizing heritage so every citizen can experience shared architectural history.',
        },
      },
      {
        heading: 'Francophone Literature, Bande Dessinée (Le Neuvième Art), Cinema, and Public Funding',
        keyTerms: ['La bande dessinée (BD)', 'Le cinéma d\'auteur', 'L\'exception culturelle', 'La francophonie littéraire', 'Le mécénat'],
        content: 'Literature, graphic novels, and cinema occupy an exceptionally prominent civic space in the Francophone world. Belgium and France treat « la bande dessinée » (BD) — celebrated annually at the Angoulême International Comics Festival — as « le neuvième art » spanning history, journalism, and memoir alongside classic novels. In cinema, France\'s policy of « l\'exception culturelle » (supported by the CNC — Centre national du cinéma) levies small ticket and streaming contributions to finance independent « cinéma d\'auteur » and African or Québécois co-productions, protecting linguistic and artistic diversity against purely commercial blockbuster monopolies.',
        examples: [
          'The concept of « l\'exception culturelle » treats films, books, and music as cultural expressions deserving public safeguards rather than ordinary industrial commodities.',
          'Major literary prizes such as the Prix Goncourt and the Prix des cinq continents de la Francophonie spotlight writers from Haiti, Sénégal, Lebanon, Québec, and France.',
        ],
        nonExamples: [
          'Dismissing « la bande dessinée » as strictly children\'s superhero cartoons.',
          'Assuming French public film funding means the government censors film scripts.',
        ],
        misconception: 'Believing « l\'exception culturelle » bans foreign films misses that France screens Hollywood blockbusters widely while reinvesting a small share of box-office receipts into local and independent cinema.',
        dataRows: [
          ['Bande dessinée (BD)', 'Elevated as « le neuvième art » in France & Belgium', 'Encompasses serious history, politics, and literary memoir'],
          ['Exception culturelle', 'Public funding & quotas protecting artistic diversity', 'Supports indie cinema without banning foreign films'],
          ['Prix littéraires', 'Prix Goncourt, Prix des cinq continents', 'Celebrate global Francophone literary voices'],
        ],
        retrieval: [
          'Explain how France\'s CNC model funds independent cinema without banning commercial blockbusters.',
          'Why is Belgian and French « bande dessinée » respected as a major adult literary art form?',
        ],
        transfer: 'Whenever an AP text mentions « subventions culturelles » or « exception culturelle », connect funding mechanics directly to preserving cultural and linguistic diversity.',
        check: {
          prompt: 'Dans les débats culturels français, que désigne le principe de « l\'exception culturelle » ?',
          choices: [
            'Protéger la création artistique comme bien culturel distinct',
            'Interdire totalement la diffusion de films étrangers dans les salles',
            'Supprimer les subventions publiques destinées aux petits théâtres locaux',
            'Réserver les prix littéraires uniquement aux auteurs nés à Paris',
          ],
          answerIndex: 0,
          rationale: '« L\'exception culturelle » asserts that cultural works (cinema, books, music) are not mere commercial commodities and merit public support to preserve artistic diversity.',
        },
      },
      {
        heading: 'Global Francophone Music Traditions, Beauty Ideals, and Artisanal Savoir-Faire',
        keyTerms: ['La chanson française', 'Le griot & la kora', 'Le raï & le zouk', 'Le savoir-faire artisanal', 'Les canons de beauté'],
        content: 'Music and craftsmanship illuminate the extraordinary breadth of Francophone aesthetics. French « chanson à texte » prizes poetic lyrics and social commentary; West African « griots » accompany historical narratives on the 21-string kora; Algerian « raï » blends North African percussion with modern melodies; Caribbean « zouk » and Haitian « kompa » energize dance traditions; and Québécois folk and contemporary hip-hop celebrate vibrant local voice. Meanwhile, debates over beauty ideals (« les canons de beauté ») increasingly challenge narrow digital-filter perfection in favor of inclusive representation and sustainable artisanal « savoir-faire » over disposable fast fashion.',
        examples: [
          'Every June 21, « la Fête de la Musique » — born in France in 1982 and now celebrated globally — fills streets and plazas with free live concerts by amateurs and professionals alike.',
          'Contemporary Francophone designers pair traditional West African woven textiles or Moroccan zellige tilework with modern sustainable fashion and architecture.',
        ],
        nonExamples: [
          'Reducing Francophone music solely to 1950s Parisian accordion stereotypes.',
          'Assuming « le savoir-faire » applies only to luxury couture rather than ceramics, woodworking, luthiery, and regional cuisine.',
        ],
        misconception: 'Thinking traditional craftsmanship and modern digital innovation are mutually exclusive misses how young Francophone artisans use social platforms to revive endangered regional crafts.',
        dataRows: [
          ['Fête de la Musique (21 juin)', 'Free open-street live concerts across cities', 'Celebrates music as participatory public joy'],
          ['Griots / Raï / Zouk / Chanson', 'Rich global Francophone musical heritage', 'Great concrete examples for Cultural Comparison FRQ'],
          ['Savoir-faire vs. Fast Fashion', 'Durable artisanal craft vs. disposable trends', 'Connects aesthetics directly to ecological ethics'],
        ],
        retrieval: [
          'Name two distinct non-European Francophone musical traditions and describe their cultural role.',
          'How does « la Fête de la Musique » reflect public perspectives on art and community space?',
        ],
        transfer: 'Keep one specific Francophone music or craft example (Fête de la Musique, griot kora, zellige, BD) ready for Cultural Comparison prompts on art and community.',
        check: {
          prompt: 'Quel rôle culturel traditionnel le « griot » joue-t-il particulièrement en Afrique de l\'Ouest francophone (comme au Sénégal ou au Mali) ?',
          choices: [
            'Gardien oral de l\'histoire, des récits et de la musique',
            'Architecte officiel chargé de restaurer les cathédrales gothiques',
            'Critique cinématographique votant au Festival de Cannes chaque mai',
            'Inspecteur municipal vérifiant les étiquettes des vêtements de luxe',
          ],
          answerIndex: 0,
          rationale: 'In West African Francophone cultures, the griot is a respected oral historian, storyteller, poet, and musician preserving collective memory and genealogy through song.',
        },
      },
      {
        heading: 'Analyzing Artistic Critique, Figurative Language, Subjunctive Concessions, and Tone',
        keyTerms: ['Ton nuancé / élogieux / sceptique', 'Bien que + subjonctif', 'Guillemets ironiques', 'Métaphore & comparaison', 'Point de vue critique'],
        content: 'Arts reviews and literary excerpts on the AP French exam frequently test inferred tone and subtle evaluative grammar rather than surface facts. Pay close attention to evaluative adjectives and tone descriptors: « élogieux » (praising), « enthousiaste » (enthusiastic), « nuancé » (balanced/qualified), « sceptique » (skeptical), « nostalgique » (nostalgic), and « ironique » (ironic). Notice grammatical cues of nuance: « Bien que cette exposition soit ambitieuse, elle néglige... » pairs a subjunctive concession with a sharp critique in the main clause, while ironical quotation marks (« un "chef-d\'œuvre" financé à coups de millions ») or verbs like « prétendre » (to claim dubiously) signal authorial skepticism immediately.',
        examples: [
          '« Bien que le réalisateur maîtrise brillamment l\'image, le scénario reste malheureusement prévisible. » -> Balanced/nuanced tone (« un ton nuancé »), praising visuals while critiquing plot.',
          '« L\'architecte prétend moderniser le quartier en détruisant sa dernière place ombragée. » -> Verb « prétendre » exposes crisp skepticism.',
        ],
        nonExamples: [
          'Labeling a review « entièrement élogieux » (entirely praising) when its final paragraph begins « Toutefois, on peut regretter que... ».',
          'Translating « prétendre » as "pretend" in academic French without recognizing its dominant meaning "to claim / assert dubiously."',
        ],
        misconception: 'Assuming an author agrees with every claim quoted inside an arts article misses how reviewers quote museum directors before critiquing their choices.',
        dataRows: [
          ['Bien que / Quoique + subj.', 'Concedes strength before stating main critique', 'Indicates « ton nuancé » rather than pure praise'],
          ['Prétendre / Soi-disant', 'Signals doubt or ironic distance from claim', 'False cognate: « prétendre » = to claim, NOT pretend'],
          ['Ton élogieux vs. sceptique', 'Check adjectives in opening AND closing lines', 'Closing paragraph often pivots tone cleanly'],
        ],
        retrieval: [
          'Identify the tone of a review that praises an exhibition\'s lighting while regretting its high ticket price.',
          'Explain why « prétendre » is a high-frequency tone cue in French opinion columns.',
        ],
        transfer: 'Always read the FINAL two sentences of an arts review before picking a tone option — French reviewers famously save their decisive judgment for the closing turn.',
        check: {
          prompt: 'Un critique d\'art écrit : « Bien que cette rétrospective présente des toiles rares, la scénographie surchargée empêche hélas le visiteur d\'en apprécier la finesse. » Quel est le ton de cet extrait ?',
          choices: [
            'Nuancé et réservé',
            'Entièrement enthousiaste et dépourvu de la moindre réserve',
            'Indifférent et purement biographique sans jugement esthétique',
            'Humoristique et parodique à l\'égard des visiteurs du musée',
          ],
          answerIndex: 0,
          rationale: 'Acknowledging rare canvases via « Bien que... » before lamenting (« hélas ») the overcrowded layout demonstrates a nuanced yet critical evaluative tone.',
        },
      },
    ],
  },
  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY =====================
  {
    unit: 4,
    summary: 'Analyze digital communication, bridging the digital divide, telemedicine, AI and bioethics, green engineering, and reading French quantitative tables and discourse markers.',
    objective: 'Interpret French scientific and technological texts, evaluate ethical stakes, and extract accurate conclusions from described data tables.',
    sections: [
      {
        heading: 'Digital Communication, Media Literacy, and Bridging the Digital Divide',
        keyTerms: ['La fracture numérique', 'L\'éducation aux médias', 'La désinformation', 'Les données personnelles', 'Le RGPD'],
        content: 'Across Francophone societies, rapid digitalization brings both expanded access and sharp equity concerns termed « la fracture numérique » (the digital divide) — separating urban fiber-connected professionals from rural residents, low-income families, or older citizens struggling as public paperwork moves exclusively online (« la dématérialisation »). In France, local « espaces France Services » and municipal libraries provide in-person digital mediators so citizens are not excluded from healthcare or tax portals. Simultaneously, European privacy protections under the RGPD (GDPR) and school programs in « éducation aux médias et à l\'information » (EMI) equip youth to protect personal data and verify online claims against « la désinformation ».',
        examples: [
          'In rural French departments, moving driver-license and pension filings strictly online prompted public defenders to call for preserving human counter assistance alongside web portals.',
          'In Sénégal and Côte d\'Ivoire, mobile-money apps (« paiement mobile ») expanded banking access rapidly to millions of unbanked small merchants.',
        ],
        nonExamples: [
          'Assuming « la fracture numérique » means a broken smartphone screen rather than unequal digital access and skills.',
          'Overlooking how African Francophone mobile-payment networks leapfrogged traditional brick-and-mortar banking.',
        ],
        misconception: 'Assuming universal smartphone ownership solves the digital divide ignores that drafting résumés, completing tax forms, or doing school research on a tiny phone screen without stable broadband remains severely limiting.',
        dataRows: [
          ['La fracture numérique', 'Unequal digital infrastructure & digital literacy', 'Affects seniors, rural zones, and low-income homes'],
          ['La dématérialisation', 'Shifting paper public services strictly online', 'Saves speed but risks excluding vulnerable citizens'],
          ['Le RGPD / EMI', 'Data-privacy law & school media-literacy training', 'Protects personal data and fights misinformation'],
        ],
        retrieval: [
          'Explain why « la dématérialisation » of public paperwork can unintentionally widen « la fracture numérique ».',
          'Compare one digital-access challenge in rural France with mobile-tech innovation in West Africa.',
        ],
        transfer: 'In tech-society passages, check BOTH efficiency gains and who risks exclusion — AP French loves balanced equity-versus-innovation framing.',
        check: {
          prompt: 'Que désigne l\'expression « la fracture numérique » dans un rapport sur la modernisation des services publics en France ?',
          choices: [
            'L\'inégalité d\'accès aux outils et compétences numériques',
            'Une panne temporaire des serveurs informatiques pendant un orage',
            'Le remplacement des manuels imprimés par des cahiers en papier recyclé',
            'La baisse rapide du prix des abonnements téléphoniques mobiles',
          ],
          answerIndex: 0,
          rationale: '« La fracture numérique » refers specifically to socioeconomic, geographic, and generational disparities in access to internet infrastructure and digital literacy.',
        },
      },
      {
        heading: 'Medical Innovation, Telemedicine, and Public Health Research',
        keyTerms: ['La télémédecine', 'Les déserts médicaux', 'La recherche biomédicale', 'La prévention', 'La santé publique'],
        content: 'Medical technology is reshaping healthcare across Francophone countries facing physician shortages in rural « déserts médicaux ». Teleconsultation booths installed in rural French pharmacies and community centers allow patients to consult specialists remotely with connected stethoscopes and otoscopes, cutting long travel times for routine follow-ups. In Québec and West Africa, digital vaccination registries, solar-powered cold-chain clinics, and research partnerships linked to the Institut Pasteur network accelerate infectious-disease tracking and preventive care — while clinicians insist digital tools must complement, never replace, human bedside care.',
        examples: [
          'A rural village pharmacy in Auvergne installing a « cabine de téléconsultation » lets elderly residents renew prescriptions without driving 50 kilometers.',
          'The Institut Pasteur de Dakar produces vital vaccines and conducts epidemiological surveillance across West Africa.',
        ],
        nonExamples: [
          'Assuming « les déserts médicaux » refers to arid sandy climates rather than rural/underserved areas lacking local physicians.',
          'Thinking telemedicine eliminates the need to train and recruit in-person doctors.',
        ],
        misconception: 'Viewing medical innovation solely through high-cost robotics overlooks accessible public-health innovations like pharmacy teleconsultation and preventive screening.',
        dataRows: [
          ['Déserts médicaux', 'Regions with severe shortages of local doctors', 'Metaphorical term, NOT literal arid climate'],
          ['Téléconsultation', 'Remote video doctor visits via connected clinics', 'Expands access but requires digital support for seniors'],
          ['Institut Pasteur', 'Global Francophone biomedical research network', 'Active in Paris, Dakar, Tunis, and Montréal'],
        ],
        retrieval: [
          'Define « un désert médical » and explain one technological solution plus one limitation.',
          'How do rural health challenges in France compare with healthcare access issues in your own community?',
        ],
        transfer: 'Whenever an AP passage mentions « télémédecine », expect two perspectives: expanded rural access versus preserving human clinical connection and data privacy.',
        check: {
          prompt: 'Dans un reportage sur la santé rurale, pourquoi de petites communes françaises installent-elles des cabines de téléconsultation dans les pharmacies ?',
          choices: [
            'Compenser le manque de médecins en zone sous-dotée',
            'Remplacer définitivement tous les hôpitaux chirurgicaux régionaux',
            'Vendre des médicaments sans aucune ordonnance médicale préalable',
            'Réduire le nombre d\'étudiants admis en faculté de médecine',
          ],
          answerIndex: 0,
          rationale: 'Pharmacy teleconsultation booths help residents in rural « déserts médicaux » access timely remote consultations without traveling long distances.',
        },
      },
      {
        heading: 'Artificial Intelligence, Bioethics, Green Engineering, and Planned Obsolescence',
        keyTerms: ['Les enjeux éthiques', 'Le principe de précaution', 'L\'obsolescence programmée', 'L\'indice de réparabilité', 'Les énergies renouvelables'],
        content: 'Francophone scientific discourse pairs enthusiasm for engineering breakthroughs with vigorous ethical debate grounded in « le principe de précaution ». As generative artificial intelligence transforms translation, journalism, and medical diagnostics, European and Canadian researchers debate algorithmic transparency, copyright for creators, and human oversight in clinical or judicial decisions. On the ecological engineering front, France pioneered the mandatory « indice de réparabilité » (repairability score out of 10 on electronics) to fight « l\'obsolescence programmée », while Morocco\'s Noor solar complex and Québec\'s hydroelectric grid showcase major renewable-engineering milestones.',
        examples: [
          'Since 2021, smartphones, laptops, and washing machines sold in France display an « indice de réparabilité » (1-10) grading spare-parts availability and ease of disassembly.',
          'Morocco\'s Noor Ouarzazate solar power station is one of the world\'s largest concentrated solar plants, advancing Maghreb energy independence.',
        ],
        nonExamples: [
          'Confusing « l\'indice de réparabilité » (ease of repair score) with a warranty guaranteeing free replacement.',
          'Assuming bioethics opposes all scientific progress (it seeks ethical guardrails and transparency).',
        ],
        misconception: 'Thinking technology and environmentalism always clash misses green-engineering innovations like repairability standards, smart grids, and solar desalination.',
        dataRows: [
          ['Indice de réparabilité', 'Mandatory French 1-10 score on electronics', 'Fights planned obsolescence & e-waste'],
          ['Principe de précaution', 'Act cautiously when serious tech risks remain uncertain', 'Anchors European bioethics and AI governance'],
          ['Noor / Hydro-Québec', 'Large-scale Francophone renewable engineering', 'Concrete non-Parisian STEM examples for FRQs'],
        ],
        retrieval: [
          'Explain how France\'s « indice de réparabilité » encourages both consumer transparency and ecological sustainability.',
          'Identify two ethical concerns Francophone scholars raise regarding artificial intelligence in schools or hospitals.',
        ],
        transfer: 'Watch for « enjeux éthiques » (ethical stakes) and « encadrer » (to regulate/frame) — they signal balanced governance rather than outright rejection of technology.',
        check: {
          prompt: 'Quel problème précis l\'« indice de réparabilité » obligatoire sur les appareils électroniques en France cherche-t-il à combattre ?',
          choices: [
            'L\'obsolescence programmée et le gaspillage matériel',
            'Le manque de réseaux Wi-Fi gratuits dans les gares ferroviaires',
            'L\'absence de sous-titres français dans les jeux vidéo étrangers',
            'La concurrence internationale entre constructeurs automobiles électriques',
          ],
          answerIndex: 0,
          rationale: 'France\'s mandatory 10-point repairability label helps consumers identify durable, repairable devices, directly countering planned obsolescence and electronic waste.',
        },
      },
      {
        heading: 'Decoding French Quantitative Tables, Cause Connectors, and Journalistic Conditional',
        keyTerms: ['Virgule décimale (14,5 %)', 'Grâce à vs. À cause de', 'Conditionnel journalistique', 'Augmenter / Chuter / Stagner', 'Malgré + nom'],
        content: 'Section I of the AP French exam and Source 2 of the Argumentative Essay routinely present quantitative surveys and graphs in French. Always read French numeric formatting cleanly: a comma marks the decimal (« 38,6 % » = 38.6%), and a space separates thousands (« 45 000 personnes » = 45,000). Master trend verbs (« augmenter / progresser / grimper » = rise; « baisser / reculer / chuter » = drop; « stagner / demeurer stable » = stay flat) and causal connectors: « grâce à » introduces a POSITIVE cause, whereas « à cause de » introduces a NEGATIVE cause. Finally, recognize the « conditionnel journalistique » (« cette innovation réduirait la consommation de 20 % »), signaling a projected or unverified external claim rather than a proven past fact.',
        examples: [
          '« Grâce à la fibre optique, le télétravail a progressé de 18,5 % ; en revanche, à cause du coût du matériel, certains foyers restent exclus. »',
          '« Selon un rapport préliminaire, ce vaccin offrirait une protection durable. » -> Conditional « offrirait » cautions that the finding is preliminary/reported.',
        ],
        nonExamples: [
          'Writing « grâce à la pollution » (using positive « grâce à » for a harmful cause instead of « à cause de »).',
          'Reading « 12,5 % » as twelve thousand five hundred instead of 12.5 percent.',
        ],
        misconception: 'Assuming the conditional verb in a French headline always means "would if..." ignores its extremely frequent journalistic role signaling alleged or unconfirmed reports.',
        dataRows: [
          ['Grâce à vs. À cause de', 'grâce à = positive cause; à cause de = negative cause', 'Check positive/negative connotation every time'],
          ['14,5 % / 25 000', 'Comma = decimal; space = thousands', 'Never misread French decimal commas in tables'],
          ['Conditionnel journalistique', '« Le projet coûterait... » = allegedly / reportedly', 'Distinguishes unconfirmed claim from verified fact'],
        ],
        retrieval: [
          'Convert « 64,2 % des 18 000 sondés » into exact English numbers and write one sentence using « grâce à » and one using « malgré ».',
          'Explain what a journalist communicates by writing « L\'algorithme permettrait de gagner deux heures par jour » instead of present « permet ».',
        ],
        transfer: 'In every table-reading question, verify BOTH the exact trend verb AND whether the statement claims a verified fact (indicative) or a reported estimate (conditional).',
        check: {
          prompt: 'Un journaliste scientifique écrit : « Selon cette étude préliminaire, la nouvelle batterie réduirait le temps de recharge de moitié. » Que marque l\'emploi du conditionnel « réduirait » ?',
          choices: [
            'Une prudence face à un résultat encore non confirmé',
            'Une habitude répétée régulièrement dans le passé récent',
            'Un ordre strict adressé aux fabricants européens de voitures',
            'Une certitude absolue vérifiée depuis plus de vingt ans',
          ],
          answerIndex: 0,
          rationale: 'The journalistic conditional (« réduirait ») explicitly signals caution and attribution to a preliminary external source rather than presenting the claim as a fully verified certainty.',
        },
      },
    ],
  },
  // ===================== UNIT 5: FACTORS IMPACTING QUALITY OF LIFE =====================
  {
    unit: 5,
    summary: 'Explore Francophone education systems, urban mobility and housing, UNESCO-recognized gastronomy and circuits courts, leisure and health safety nets, and persuasive essay syntax.',
    objective: 'Compare quality-of-life institutions across Francophone societies and write nuanced French argumentative prose.',
    sections: [
      {
        heading: 'Education Pathways, Career Formation, Housing, and Sustainable Urban Mobility',
        keyTerms: ['Le baccalauréat (le bac)', 'La formation professionnelle', 'La mobilité douce', 'Le logement abordable', 'Le télétravail'],
        content: 'Educational and urban infrastructure heavily shapes everyday quality of life across the Francophone world. In France, secondary students complete « le baccalauréat » (general, technological, or vocational « bac pro ») before entering low-tuition public universities, « grandes écoles », or dual-track apprenticeships (« l\'alternance ») combining classroom study with paid workplace training; in Québec, students transition through two- or three-year « CÉGEPs » bridging high school and university or technical careers. In cities such as Strasbourg, Lyon, Montréal, and Genève, heavy investment in trams, bike lanes (« la mobilité douce »), and mixed-income social housing aims to balance livability against rising urban housing costs.',
        examples: [
          'France\'s « alternance » apprenticeship programs allow students to earn a salary and tuition-free degree while gaining real industry experience.',
          'Strasbourg\'s extensive tramway and 600-kilometer bicycle network make it France\'s leading cycling city.',
        ],
        nonExamples: [
          'Confusing Québec\'s CÉGEP with a four-year American university bachelor\'s degree.',
          'Translating « la formation » as "physical shape" instead of vocational/academic training.',
        ],
        misconception: 'Assuming vocational « bac pro » or « alternance » tracks carry low employment value overlooks strong employer demand and high post-graduation hiring rates.',
        dataRows: [
          ['France: Bac & Alternance', 'General/tech/pro bac + paid work-study tracks', 'Public university tuition remains heavily subsidized'],
          ['Québec: CÉGEP', 'Unique post-secondary college bridging high school & uni', '2-year pre-university or 3-year technical diploma'],
          ['Mobilité douce', 'Trams, pedestrian zones, protected bike lanes', 'Improves air quality and daily urban well-being'],
        ],
        retrieval: [
          'Explain the role of Québec\'s CÉGEP system and compare it with post-secondary transitions in your community.',
          'How does « l\'alternance » help young adults enter skilled professions cleanly?',
        ],
        transfer: 'Remember false cognate « la formation » = training/education, « le lycée » = high school (NOT college), and « la faculté (la fac) » = university department.',
        check: {
          prompt: 'Au Québec, quel est le rôle particulier du CÉGEP dans le parcours scolaire des jeunes ?',
          choices: [
            'Relier le secondaire aux études supérieures ou à un métier',
            'Remplacer l\'école primaire pour les enfants âgés de six à dix ans',
            'Délivrer uniquement des doctorats de recherche en médecine clinique',
            'Gérer les transports ferroviaires interurbains de la province',
          ],
          answerIndex: 0,
          rationale: 'Québec\'s public CÉGEP (Collège d\'enseignement général et professionnel) sits between secondary school and university, offering either 2-year pre-university preparation or 3-year technical career diplomas.',
        },
      },
      {
        heading: 'Gastronomy, Les Circuits Courts, and Culinary Heritage as Social Cohesion',
        keyTerms: ['Repas gastronomique', 'Les circuits courts', 'Le terroir', 'L\'alimentation équilibrée', 'La convivialité'],
        content: 'In Francophone culture, food represents far more than biological fuel: in 2010, UNESCO inscribed « le repas gastronomique des Français » as Intangible Cultural Heritage specifically to honor the convivial social ritual of gathering around seasonal, regional produce (« le terroir ») and unhurried conversation. Similarly, communal dishes like Senegalese « thiéboudienne » (also UNESCO-recognized) and North African couscous embody hospitality and shared identity. Today, rising interest in « les circuits courts » (buying directly from local farmers at open-air markets or AMAP community-supported baskets) links culinary quality, farm livelihoods, and lower food-transport emissions.',
        examples: [
          'An AMAP (« Association pour le maintien d\'une agriculture paysanne ») pairs French urban households directly with a local organic farm via weekly seasonal produce baskets.',
          'French public-school cafeterias (« les cantines scolaires ») serve multi-course freshly cooked lunches governed by nutrition laws requiring organic and local sourcing shares.',
        ],
        nonExamples: [
          'Thinking UNESCO\'s gastronomy recognition applies exclusively to expensive Michelin-starred restaurants.',
          'Confusing « les circuits courts » with electrical short circuits (« un court-circuit »!).',
        ],
        misconception: 'Equating « le terroir » solely with soil forgets that terroir unites geography, climate, and generations of human agricultural savoir-faire.',
        dataRows: [
          ['Repas gastronomique', 'UNESCO intangible heritage celebrating conviviality', 'Applies to everyday festive sharing, NOT just luxury'],
          ['Les circuits courts', 'Direct farmer-to-consumer supply (AMAP, marchés)', 'Do NOT confuse with electrical « court-circuit »'],
          ['Cantines scolaires', 'Balanced multi-course public school lunches', 'Teaches taste education and seasonal nutrition'],
        ],
        retrieval: [
          'Distinguish « les circuits courts » from « un court-circuit » and explain why AMAP baskets appeal to families.',
          'Compare school lunch culture in France with school lunches in your own community.',
        ],
        transfer: 'In food-and-society readings, connect culinary practices (markets, cantines, shared meals) to perspectives on time, health, and community solidarity.',
        check: {
          prompt: 'Pourquoi de plus en plus de familles francophones adhèrent-elles aux « circuits courts » alimentaires (comme les marchés locaux ou les AMAP) ?',
          choices: [
            'Soutenir les fermes voisines et manger des récoltes de saison',
            'Importer plus rapidement des plats surgelés depuis d\'autres continents',
            'Éviter toute interaction sociale avec les agriculteurs de leur région',
            'Réduire les pannes d\'électricité dans les cuisines des restaurants',
          ],
          answerIndex: 0,
          rationale: '« Les circuits courts » minimize intermediaries between farm and table, supporting local farmers fairly while offering fresh seasonal produce with lower transport footprint.',
        },
      },
      {
        heading: 'Leisure, Sports, Cultural Tourism, Health Care Access, and Mental Well-Being',
        keyTerms: ['Les loisirs', 'Les congés payés', 'La Sécurité sociale', 'Le tourisme durable', 'La santé mentale'],
        content: 'Quality of life across Francophone societies integrates rest, accessible healthcare, and cultural leisure as recognized social rights. Since 1936, French « congés payés » (paid annual vacation — now five statutory weeks) anchored a strong cultural perspective that leisure, family travel, and community sports sustain long-term health and productivity. Universal health coverage systems (France\'s « Sécurité sociale / Assurance Maladie », Québec\'s RAMQ) shield families from catastrophic medical debt, while modern public-health campaigns increasingly address youth mental well-being (« la santé mentale ») and sustainable tourism (« le tourisme durable ») countering overcrowding in fragile coastal or alpine towns.',
        examples: [
          'France\'s « Pass Culture » grants teenagers an individual cultural allowance to buy books, concert tickets, museum passes, or music lessons.',
          'Alpine resorts and Mediterranean coastal parks in France and Switzerland promote off-season « écotourisme » and rail travel to ease summer overtourism.',
        ],
        nonExamples: [
          'Assuming five weeks of paid vacation means Francophone economies have low hourly productivity (France maintains high productivity per hour worked).',
          'Translating « la Sécurité sociale » narrowly as American retirement Social Security alone (in France it encompasses universal health insurance, family benefits, and pensions).',
        ],
        misconception: 'Viewing « le tourisme durable » as discouraging all travel misses that it redirects visitors toward local heritage, low-carbon rail, and year-round regional economies.',
        dataRows: [
          ['Congés payés (1936)', 'Five weeks statutory paid leave in France', 'Reflects cultural value of work-life balance'],
          ['Sécurité sociale / RAMQ', 'Universal public health protection networks', 'Broader than U.S. retirement Social Security'],
          ['Pass Culture / Écotourisme', 'Youth cultural access & low-impact travel', 'Connects leisure directly to civic well-being'],
        ],
        retrieval: [
          'Explain how France\'s « Pass Culture » reflects cultural perspectives on youth access to the arts.',
          'Contrast traditional mass tourism with « le tourisme durable » in two Francophone destinations.',
        ],
        transfer: 'Notice how Francophone policy debates treat healthcare, paid leave, and cultural access as collective social investments rather than purely private purchases.',
        check: {
          prompt: 'Que recouvre principalement « la Sécurité sociale » en France par rapport au terme anglais « Social Security » aux États-Unis ?',
          choices: [
            'Un système global incluant santé, famille et retraites',
            'Uniquement un fonds privé d\'épargne boursière pour cadres dirigeants',
            'Une police municipale chargée de surveiller les parcs publics',
            'Un programme temporaire d\'aide au tourisme estival des étudiants',
          ],
          answerIndex: 0,
          rationale: 'France\'s Sécurité sociale is a comprehensive national social-protection system covering universal health insurance (Assurance Maladie), family allowances, workplace injury, and pensions.',
        },
      },
      {
        heading: 'Persuasive Argumentation, Subjunctive Nuance, and Balanced Connectors',
        keyTerms: ['D\'une part... d\'autre part', 'Il faut que + subjonctif', 'Toutefois / Cependant', 'Nuancer son propos', 'En somme'],
        content: 'Excelling on the 55-minute AP French Argumentative Essay requires weaving formal discourse markers and precise mood selection into persuasive, balanced prose. Structure competing angles cleanly with paired frames (« D\'une part..., d\'autre part... »), pivot smoothly toward counter-arguments using « Toutefois », « Cependant », or « Or » (yet/now in logical arguments), and use the subjunctive accurately after expressions of necessity (« Il est indispensable que les villes investissent... »), doubt (« Je doute que cette mesure suffise... »), and concession (« Bien que le coût initial soit élevé... »). Remember that « penser / croire que » takes the INDICATIVE in affirmative statements and the SUBJUNCTIVE in negative or inverted questions.',
        examples: [
          'Affirmative indicative: « Je pense que le télétravail améliore la qualité de vie. » vs. Negative subjunctive: « Je ne pense pas que le télétravail convienne à tous les métiers. »',
          'Logical pivot « Or »: « Cette réforme promet des économies ; or, la source 2 révèle une hausse des coûts administratifs. »',
        ],
        nonExamples: [
          'Using the subjunctive after affirmative « Je pense que » or « Il est évident que » (both express certainty and take indicative!).',
          'Writing « Bien que + indicative » instead of « Bien que + subjunctive ».',
        ],
        misconception: 'Assuming every « que » clause automatically requires the subjunctive leads to errors after certainty verbs like « il est clair que » and « je constate que ».',
        dataRows: [
          ['Subjunctive Triggers', 'Il faut que, Bien que, Afin que, Je ne pense pas que', 'Express necessity, concession, purpose, or doubt'],
          ['Indicative Triggers', 'Il est clair que, Je pense que, Puisque, Parce que', 'Express certainty, fact, or affirmative opinion'],
          ['Logical Pivot « Or »', 'Introduces crucial contrasting fact in an argument', 'NOT English "or" (which is « ou » in French!)'],
        ],
        retrieval: [
          'Contrast « Je crois que c\'est utile » with its negative subjunctive counterpart.',
          'Write one two-sentence synthesis using « D\'une part... d\'autre part... » and « Bien que + subjonctif ».',
        ],
        transfer: 'Never confuse French « or » (argumentative "yet / however") with « ou » ("or") when decoding formal French essays!',
        check: {
          prompt: 'Dans un essai argumentatif, quelle phrase applique correctement les règles du subjonctif et de l\'indicatif ?',
          choices: [
            'Bien que ce projet soit coûteux, je pense qu\'il améliorera la vie locale',
            'Bien que ce projet est coûteux, il est évident qu\'il améliore la vie locale',
            'Parce que ce projet soit coûteux, je crois qu\'il puisse améliorer la vie locale',
            'Il est clair que ce projet soit coûteux, quoique les citoyens l\'approuvent',
          ],
          answerIndex: 0,
          rationale: '« Bien que » strictly requires the subjunctive (« soit »), whereas affirmative « je pense que » expresses belief/certainty and correctly takes the indicative (« améliorera »).',
        },
      },
    ],
  },
  // ===================== UNIT 6: GLOBAL CHALLENGES =====================
  {
    unit: 6,
    summary: 'Analyze climate transition, sustainable agriculture and circular economy, fair trade and youth employment, migration and citizenship, press freedom, and diplomatic/editorial synthesis.',
    objective: 'Synthesize multi-source French texts on global challenges using hypothetical si-clauses and balanced editorial analysis.',
    sections: [
      {
        heading: 'Climate Change, Ecological Transition, Water Security, and Circular Economy',
        keyTerms: ['Le réchauffement climatique', 'La transition écologique', 'L\'économie circulaire', 'Le gaspillage alimentaire', 'La sécheresse'],
        content: 'Environmental policy stands at the forefront of contemporary Francophone public life. From the 2015 Paris Climate Agreement (Accord de Paris) and France\'s Garot Anti-Food-Waste Law prohibiting supermarkets from destroying unsold edible food, to Sahel reforestation efforts along Africa\'s Great Green Wall (« la Grande Muraille Verte ») fighting desertification and drought (« la sécheresse »), Francophone nations confront shared ecological urgency. Transitioning toward « l\'économie circulaire » prioritizes durable design, public repair bonuses (« le bonus réparation »), water conservation, and agroecology to reduce carbon emissions while supporting resilient rural livelihoods.',
        examples: [
          'The Great Green Wall (« la Grande Muraille Verte ») spans eleven countries from Sénégal to Djibouti, restoring degraded Sahel soils and supporting local women\'s farming cooperatives.',
          'France\'s « bonus réparation » automatically discounts shoe, clothing, and appliance repairs at certified local artisans to discourage throwing away fixable goods.',
        ],
        nonExamples: [
          'Thinking « l\'économie circulaire » means only throwing plastic bottles into curbside recycling bins (it prioritizes reduction, repair, and reuse FIRST).',
          'Assuming climate adaptation affects only European nations rather than Sahel and island Francophone communities.',
        ],
        misconception: 'Equating ecological transition with economic stagnation overlooks job creation in renewable energy, building retrofits, and circular-economy repair trades.',
        dataRows: [
          ['Grande Muraille Verte', 'Sahel ecological restoration & rural livelihoods', 'Strong West African example for Global Challenges'],
          ['Loi Garot (2016)', 'Bans supermarket destruction of unsold edible food', 'Redirects surplus to food charities & composting'],
          ['Économie circulaire', 'Reduce -> Repair -> Reuse -> Recycle hierarchy', 'Supported by French repairability & repair bonuses'],
        ],
        retrieval: [
          'Explain how France\'s 2016 Garot Law addresses BOTH ecological waste and social food insecurity.',
          'Describe the dual ecological and economic purpose of « la Grande Muraille Verte » in West Africa.',
        ],
        transfer: 'Connect environmental passages directly to economic and social trade-offs (just transition — « la transition juste ») for top-band AP analysis.',
        check: {
          prompt: 'Quelle mesure principale la loi française contre le gaspillage alimentaire (loi Garot) impose-t-elle aux grandes surfaces ?',
          choices: [
            'Interdire de jeter les invendus comestibles et les donner',
            'Fermer les rayons de fruits frais pendant les mois d\'hiver',
            'Doubler le prix des produits biologiques cultivés en France',
            'Supprimer complètement les dates de péremption sur les produits laitiers',
          ],
          answerIndex: 0,
          rationale: 'France\'s 2016 Garot Law forbids large supermarkets from discarding or spoiling unsold edible food, requiring donation agreements with food charities or recovery.',
        },
      },
      {
        heading: 'Economic Inequality, Youth Employment, and Fair Trade (Le Commerce Équitable)',
        keyTerms: ['Les inégalités sociales', 'Le chômage des jeunes', 'Le commerce équitable', 'Le microcrédit', 'La solidarité économique'],
        content: 'Economic opportunity and distributive justice remain vital themes across Francophone Europe, Africa, and the Caribbean. Analysts examine youth unemployment (« le chômage des jeunes »), regional disparities between booming capitals and rural towns (« les zones rurales »), and ethical global supply chains. Fair-trade initiatives (« le commerce équitable ») — widely visible in Francophone supermarkets for Ivorian cocoa, Haitian coffee, and Moroccan argan cooperatives — guarantee minimum producer prices, community development premiums, and environmentally sustainable farming practices, helping bridge economic gaps between Northern consumers and Southern producers.',
        examples: [
          'Women-led argan oil cooperatives in southwestern Morocco combine fair-trade export earnings with rural literacy programs and argan-forest conservation.',
          'In Côte d\'Ivoire — the world\'s top cocoa producer — fair-trade cooperatives invest price premiums directly into village schools and clean water pumps.',
        ],
        nonExamples: [
          'Confusing « le commerce équitable » (fair trade ensuring producer equity) with « le libre-échange » (tariff-free trade liberalization).',
          'Assuming fair-trade certification completely eliminates global commodity-price volatility without broader cooperative support.',
        ],
        misconception: 'Thinking fair trade is charity misses that it is a structured commercial partnership rewarding quality, transparency, and ecological stewardship.',
        dataRows: [
          ['Commerce équitable', 'Fair minimum price + community premium + eco rules', 'Commercial equity model, NOT one-way charity'],
          ['Coopératives (Maroc / CI)', 'Local producer ownership in argan & cocoa sectors', 'Links economic empowerment to education & ecology'],
          ['Chômage des jeunes', 'Addressed via alternance, microcredit & digital hubs', 'Recurring Unit 6 policy comparison topic'],
        ],
        retrieval: [
          'Distinguish « le commerce équitable » from « le libre-échange » in French economic texts.',
          'Explain how producer cooperatives in Morocco or Côte d\'Ivoire combine economic and social goals.',
        ],
        transfer: 'In global-economy passages, trace BOTH consumer choices in the North and producer sovereignty in the Global South.',
        check: {
          prompt: 'Quel est le principe fondamental du « commerce équitable » pour les coopératives de cacao ou de café dans les pays francophones ?',
          choices: [
            'Garantir un prix juste et des conditions dignes aux producteurs',
            'Supprimer toutes les normes écologiques afin d\'abaisser les tarifs',
            'Réserver la vente des récoltes uniquement aux marchés locaux voisins',
            'Remplacer les agriculteurs indépendants par des usines entièrement robotisées',
          ],
          answerIndex: 0,
          rationale: 'Fair trade (« le commerce équitable ») ensures transparent minimum prices, safe working conditions, and community investment premiums for agricultural producers.',
        },
      },
      {
        heading: 'Migration, Integration, Human Rights, and Press Freedom',
        keyTerms: ['L\'accueil & l\'intégration', 'Les droits humains', 'La liberté de la presse', 'La citoyenneté mondiale', 'L\'engagement civique'],
        content: 'Human rights, migration, and democratic participation unite Francophone civic discourse globally. Inspired by the 1789 Declaration of the Rights of Man and of the Citizen and the 1948 Universal Declaration of Human Rights (co-drafted by French jurist René Cassin), Francophone NGOs such as Médecins Sans Frontières (MSF) and Reporters Sans Frontières (RSF) champion humanitarian medical aid and global press freedom (« la liberté de la presse »). Meanwhile, debates over migration and integration in France, Belgium, Switzerland, and Québec weigh humanitarian solidarity, language-learning access (« le français langue d\'intégration »), and equitable workforce recognition of foreign diplomas.',
        examples: [
          'Québec\'s public « francisation » classes offer free French language courses and integration allowances to newly arrived immigrants.',
          'Reporters Sans Frontières (headquartered in Paris) publishes the annual World Press Freedom Index documenting threats to independent journalism worldwide.',
        ],
        nonExamples: [
          'Confusing « un émigrant » (person leaving a home country) with « un immigrant » (person arriving in a destination country).',
          'Assuming humanitarian organizations like Médecins Sans Frontières operate under government military command (they maintain strict independent neutrality).',
        ],
        misconception: 'Reducing migration debates strictly to border security misses key socioeconomic themes in AP French texts such as diploma recognition (« reconnaissance des diplômes ») and language integration.',
        dataRows: [
          ['MSF / RSF', 'Francophone-founded global medical & press-freedom NGOs', 'Core institutions of international human rights'],
          ['Francisation (Québec)', 'Free state French classes for newcomers', 'Links linguistic integration to workforce inclusion'],
          ['Reconnaissance des diplômes', 'Validating foreign doctors\'/engineers\' credentials', 'Key policy hurdle in Francophone integration texts'],
        ],
        retrieval: [
          'Name two internationally renowned human-rights or humanitarian organizations founded in the Francophone world.',
          'Why is diploma recognition a frequent issue in Québec and French immigration essays?',
        ],
        transfer: 'Notice humanitarian and civic vocabulary (« les droits fondamentaux », « l\'accueil », « l\'insertion professionnelle », « indépendant ») to frame Unit 6 synthesis essays.',
        check: {
          prompt: 'Quel obstacle professionnel concret de nombreux immigrants diplômés rencontrent-ils souvent au Québec ou en France selon les études socio-économiques ?',
          choices: [
            'La lente validation officielle de leurs titres universitaires',
            'L\'interdiction légale d\'apprendre le français dans les cours publics',
            'L\'absence totale d\'universités francophones en Amérique du Nord',
            'La suppression des métiers de la santé dans les grandes métropoles',
          ],
          answerIndex: 0,
          rationale: 'Slow or costly recognition of foreign university and professional credentials (« la reconnaissance des diplômes ») is a widely documented barrier to immigrant workforce integration.',
        },
      },
      {
        heading: 'Synthesizing Multi-Source Arguments, Si-Clauses, and Editorial Register',
        keyTerms: ['Si + imparfait -> conditionnel', 'Si + présent -> futur', 'Attribution explicite (Selon la source...)', 'Ton éditorial', 'Synthèse nuancée'],
        content: 'Strong Unit 6 synthesis combines precise grammatical control of hypothetical policy clauses (« les phrases avec si ») with sharp editorial analysis. Follow the three invariant French si-clause rules: real present/future (`Si les villes investissent..., la pollution diminuera`), hypothetical present (`Si les gouvernements soutenaient davantage le rail, les émissions baisseraient`), and unrealized past (`Si nous avions agi plus tôt, la sécheresse aurait été moins grave`) — NEVER placing future or conditional verbs directly after « si ». In editorial texts, separate reported opposing views (« Certains affirment que... ») from the columnist\'s actual stance, and synthesize all three sources clearly in AP essays using explicit attribution (« D\'après la source 1 », « Comme le confirme le graphique de la source 2 »).',
        examples: [
          'Hypothetical policy recommendation: « Si les municipalités subventionnaient les vélos électriques, davantage de banlieusards laisseraient leur voiture au garage. »',
          'Editorial nuance: « Certes, la taxe carbone inquiète les ménages ruraux ; pourtant, redistribuée sous forme de chèque vert, elle réduit les inégalités. »',
        ],
        nonExamples: [
          'Writing « Si les États investiront » or « Si les États investiraient » (future and conditional are NEVER placed directly after hypothetical « si »!).',
          'Quoting an opposing viewpoint introduced by « Certains prétendent que... » as if it were the editorialist\'s own recommendation.',
        ],
        misconception: 'Assuming « si » can never be followed by conditional ignores indirect questions (« Je me demande s\'il viendrait » = whether), whereas HYPOTHETICAL « if » clauses strictly bar future and conditional.',
        dataRows: [
          ['Si + Présent -> Futur', 'Likely real-world policy outcome', 'NEVER put future directly after « si »'],
          ['Si + Imparfait -> Cond. Prés.', 'Hypothetical policy proposal', 'Gold-standard syntax for AP Argumentative Essay'],
          ['Si + PQP -> Cond. Passé', 'Counterfactual historical reflection', 'Useful for analyzing past environmental/civic lessons'],
        ],
        retrieval: [
          'Correct the grammatical error in « Si les entreprises réduiraient leurs emballages, les océans seraient plus propres. »',
          'Write one original French hypothetical si-clause recommending a solution to urban air pollution.',
        ],
        transfer: 'Run a 10-second « si-clause » audit on your AP French Essay before turning it in: check every « si » verb is strictly présent, imparfait, or plus-que-parfait.',
        check: {
          prompt: 'Quelle phrase exprime une hypothèse politique en respectant la concordance des temps avec « si » en français ?',
          choices: [
            'Si les villes élargissaient les pistes cyclables, le trafic diminuerait',
            'Si les villes élargiraient les pistes cyclables, le trafic diminuerait',
            'Si les villes élargiront les pistes cyclables, le trafic diminuera rapidement',
            'Si les villes avaient élargi les pistes cyclables, le trafic diminue',
          ],
          answerIndex: 0,
          rationale: 'Hypothetical « if » clauses in French strictly pair « si + imparfait » (« élargissaient ») with « conditionnel présent » (« diminuerait »), never placing conditional or future immediately after « si ».',
        },
      },
    ],
  },
];

function buildFrenchDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sec: 0,
      id: 'ap-fr-diag-u1-families',
      title: 'Unit 1 Map: Family Models -> Civic Solidarity -> Cultural 3Ps -> Formal Courriel',
      caption: 'Connects diverse Francophone family structures and volunteering to cultural perspectives and formal email register.',
      altText: 'Four-node Unit 1 diagram linking evolving Francophone family structures and civic bénévolat through the Products-Practices-Perspectives lens to formal vouvoiement email writing.',
      nodes: [
        { id: 'n1', label: '1. Familles plurielles', detail: 'PACS, familles recomposées, famille élargie, cohabitation intergénérationnelle.' },
        { id: 'n2', label: '2. Vie associative', detail: 'Bénévolat (unpaid), Service Civique, ruelles vertes, entraide de quartier.' },
        { id: 'n3', label: '3. Produits-Pratiques-Persp.', detail: 'Link shared meals, crèches, and droit à la déconnexion to solidarity & balance.' },
        { id: 'n4', label: '4. Registre & Courriel', detail: 'Vouvoiement + conditionnel de politesse + faux amis check (actuellement, assister à).' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'extend kinship into civic space' },
        { from: 'n2', to: 'n3', label: 'interpret underlying values' },
        { from: 'n3', to: 'n4', label: 'communicate in matched register' },
      ],
    },
    {
      unit: 2, sec: 0,
      id: 'ap-fr-diag-u2-identity',
      title: 'Unit 2 Map: Pluricentric Francophonie -> Language Policy -> Plural Identity -> Connectors',
      caption: 'Traces global French varieties, Québec Loi 101, laïcité, and pragmatic reading connectors.',
      altText: 'Four-node Unit 2 diagram connecting global Francophone linguistic diversity through Québec and French language policies to plural identity, laïcité, and discourse connectors.',
      nodes: [
        { id: 'n1', label: '1. Français pluricentrique', detail: 'Hexagone, Québec (courriel), Belgique/Suisse (septante), Afrique & Caraïbes.' },
        { id: 'n2', label: '2. Politiques linguistiques', detail: 'Loi 101 (Québec), Loi Toubon, langues régionales, bilinguisme officiel.' },
        { id: 'n3', label: '3. Identité & Laïcité', detail: 'Identité plurielle, code-switching (verlan vs. soutenu), laïcité (1905 neutrality).' },
        { id: 'n4', label: '4. Connecteurs & Idiomes', detail: 'En revanche, néanmoins, d\'ailleurs, quant à, avoir le mal du pays.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'protect living linguistic heritage' },
        { from: 'n2', to: 'n3', label: 'negotiate plural civic belonging' },
        { from: 'n3', to: 'n4', label: 'decode nuanced identity texts' },
      ],
    },
    {
      unit: 3, sec: 0,
      id: 'ap-fr-diag-u3-arts',
      title: 'Unit 3 Map: Patrimoine -> BD & Cinéma -> Global Music -> Evaluative Tone',
      caption: 'Links architectural heritage, l\'exception culturelle, global Francophone music, and arts-review tone analysis.',
      altText: 'Four-node Unit 3 diagram moving from cultural patrimoine and Journées du patrimoine through bande dessinée and cinéma d\'auteur to global music traditions and critical tone.',
      nodes: [
        { id: 'n1', label: '1. Patrimoine & Accès', detail: 'Restoration vs. modern architecture (Louvre Pyramid); Journées du patrimoine.' },
        { id: 'n2', label: '2. BD & Exception culturelle', detail: 'Le neuvième art (Angoulême), cinéma d\'auteur, CNC diversity funding.' },
        { id: 'n3', label: '3. Musique & Savoir-faire', detail: 'Chanson, griot/kora, raï, zouk, Fête de la Musique, sustainable craft.' },
        { id: 'n4', label: '4. Ton & Critique', detail: 'Bien que + subj., prétendre, ironic quotes -> élogieux vs. nuancé vs. sceptique.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'fund living artistic creation' },
        { from: 'n2', to: 'n3', label: 'celebrate global Francophone arts' },
        { from: 'n3', to: 'n4', label: 'evaluate aesthetics with nuance' },
      ],
    },
    {
      unit: 4, sec: 0,
      id: 'ap-fr-diag-u4-scitech',
      title: 'Unit 4 Map: Digital Divide -> Telemedicine -> Bioethics & Repair -> Table Reading',
      caption: 'Connects digital equity, rural health innovation, repairability ethics, and quantitative French table reading.',
      altText: 'Four-node Unit 4 diagram tracing la fracture numérique and dématérialisation through rural telemedicine and the French repairability index to reading decimal-comma tables.',
      nodes: [
        { id: 'n1', label: '1. Fracture numérique', detail: 'Dématérialisation barriers, RGPD privacy, éducation aux médias (EMI), mobile money.' },
        { id: 'n2', label: '2. Santé & Télémédecine', detail: 'Déserts médicaux, pharmacy teleconsultation booths, Institut Pasteur network.' },
        { id: 'n3', label: '3. Éthique & Réparabilité', detail: 'Principe de précaution, AI oversight, indice de réparabilité (1-10), Noor solar.' },
        { id: 'n4', label: '4. Données & Conditionnel', detail: 'Virgule décimale (14,5 %), grâce à (+) vs. à cause de (-), conditionnel journalistique.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'apply digital tools to health' },
        { from: 'n2', to: 'n3', label: 'set ethical & green guardrails' },
        { from: 'n3', to: 'n4', label: 'verify data & reported claims' },
      ],
    },
    {
      unit: 5, sec: 0,
      id: 'ap-fr-diag-u5-quality',
      title: 'Unit 5 Map: Education & Mobility -> Gastronomy -> Safety Nets -> Essay Syntax',
      caption: 'Unifies bac/CÉGEP education, UNESCO gastronomy, social protection, and subjunctive-nuanced essay writing.',
      altText: 'Four-node Unit 5 diagram connecting education pathways and mobilité douce through UNESCO gastronomy and Sécurité sociale to balanced French argumentative essay syntax.',
      nodes: [
        { id: 'n1', label: '1. Éducation & Mobilité', detail: 'Baccalauréat, alternance, Québec CÉGEP, trams & mobilité douce.' },
        { id: 'n2', label: '2. Gastronomie & Terroir', detail: 'Repas gastronomique (UNESCO), circuits courts, AMAP, cantines scolaires.' },
        { id: 'n3', label: '3. Bien-être & Protection', detail: 'Congés payés, Sécurité sociale / RAMQ, Pass Culture, tourisme durable.' },
        { id: 'n4', label: '4. Syntaxe argumentative', detail: 'D\'une part/d\'autre part, or (logical pivot), subjunctive after bien que / il faut que.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'connect daily work to table culture' },
        { from: 'n2', to: 'n3', label: 'support health & leisure equity' },
        { from: 'n3', to: 'n4', label: 'synthesize in formal French essays' },
      ],
    },
    {
      unit: 6, sec: 0,
      id: 'ap-fr-diag-u6-global',
      title: 'Unit 6 Map: Ecological Transition -> Fair Trade -> Rights & Integration -> Si-Clauses',
      caption: 'Synthesizes global climate, economic equity, human rights, si-clause grammar, and 2-minute cultural comparison.',
      altText: 'Four-node Unit 6 diagram linking ecological transition and circular economy through fair trade and human rights to hypothetical si-clause policy synthesis.',
      nodes: [
        { id: 'n1', label: '1. Transition écologique', detail: 'Accord de Paris, Loi Garot (anti-gaspillage), Grande Muraille Verte, économie circulaire.' },
        { id: 'n2', label: '2. Équité économique', detail: 'Commerce équitable (cocoa/argan cooperatives), microcrédit, youth employment.' },
        { id: 'n3', label: '3. Droits & Intégration', detail: 'MSF, RSF press freedom, Québec francisation, reconnaissance des diplômes.' },
        { id: 'n4', label: '4. Synthèse & Clauses Si', detail: 'Si + imp. -> cond.; cite Sources 1-3 explicitly; balanced 50/50 Cultural Comparison.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'pair green policy with fair trade' },
        { from: 'n2', to: 'n3', label: 'protect civic & migrant rights' },
        { from: 'n3', to: 'n4', label: 'formulate nuanced global proposals' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const s of specs) {
    const unitIdx = s.unit - 1;
    const ch = chapters[unitIdx];
    const sec = ch.sections[s.sec];
    diagrams.push({
      id: s.id,
      domainId: FRENCH_UNITS[unitIdx].id,
      chapterId: ch.id,
      sectionId: sec.id,
      type: 'concept-flow',
      title: s.title,
      caption: s.caption,
      altText: s.altText,
      textAlternative: `${s.title}: ${s.nodes.map((n) => `${n.label} -- ${n.detail}`).join(' ')}`,
      nodes: s.nodes,
      edges: s.edges,
      essentialForComprehension: false,
      references: unitReferences(s.unit),
    });
    diagramPlacements.push({
      id: `${s.id}-placement`,
      diagramId: s.id,
      chapterId: ch.id,
      sectionId: sec.id,
      position: 'after-content',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { FRENCH_CHAPTER_SPECS, buildFrenchDiagrams };

#!/usr/bin/env node
'use strict';

// Native Learning Library Chapters (6 Cultural Themes x 4 Sections = 24 rich sections),
// 24 balanced zero-leakage inline knowledge checks (all keyLen < maxDistLen, 0% tied, 0 lexical leakage),
// and 6 text-accessible conceptual diagrams + placements for AP German Language & Culture.

const { GERMAN_UNITS, unitReferences } = require('./ap_german_language_blueprint.cjs');

const GERMAN_CHAPTER_SPECS = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES =====================
  {
    unit: 1,
    summary: 'Examine evolving DACH households, Mehrgenerationenhäuser, Vereinskultur, regional family customs, Elternzeit policies, and formal/informal register.',
    objective: 'Interpret authentic German community and family texts while connecting cultural practices across Germany, Austria, and Switzerland.',
    sections: [
      {
        heading: '1.1-1.2 Modern DACH Households & Intergenerational Living',
        keyTerms: ['Patchworkfamilie', 'Mehrgenerationenhaus', 'Wohngemeinschaft (WG)', 'Demografischer Wandel', 'Generationenvertrag'],
        content: 'Family life across Germany, Austria, and Switzerland reflects growing diversity alongside demographic aging. Traditional nuclear families coexist with single-parent households (Alleinerziehende), blended families (Patchworkfamilien), unmarried cohabiting couples (Lebensgemeinschaften), and student shared flats (WGs). To counter elder loneliness and tight urban rents, hundreds of German municipalities fund Mehrgenerationenhäuser—community hubs where children, young families, and retirees share meals, homework help, and neighborhood repair cafés.',
        examples: [
          'Wohnen für Hilfe in Freiburg and München pairs university students with seniors who offer an affordable room in exchange for everyday household support.',
          'Federal Mehrgenerationenhäuser serve as open living rooms («offene Treffs») bridging childcare and senior social participation under one roof.',
          'Demographic reports track rising single-person households in Berlin and Wien alongside strong rural multi-generational family ties in Bayern and Tirol.',
        ],
        nonExamples: [
          'Assuming every German household follows a single traditional structure without blended or single-parent families.',
          'Confusing a student Wohngemeinschaft (WG) with a state-run nursing facility.',
          'Treating Mehrgenerationenhäuser as closed private gated communities rather than open neighborhood centers.',
        ],
        misconception: 'Thinking intergenerational programs only benefit seniors; DACH housing-exchange projects intentionally deliver mutual gains—companionship for elders and affordable housing for students.',
        dataRows: [
          ['Mehrgenerationenhaus', 'Open community hub uniting childcare, youth, and senior activities', 'Viewing it solely as a retirement home'],
          ['Wohnen für Hilfe', 'Reciprocal student-senior homesharing reducing rent and isolation', 'Assuming students work as unpaid medical nurses'],
          ['Patchworkfamilie', 'Blended family integrating parents and children from prior partnerships', 'Equating legal evolution with weakening affection'],
        ],
        retrieval: [
          'Explain how Wohnen für Hilfe addresses both urban student housing shortages and elder isolation simultaneously.',
          'Name three non-traditional household structures common in contemporary DACH demographic surveys.',
        ],
        transfer: 'In AP German reading items on family policy, look for reciprocal community solidarity (Solidarität) rather than purely private individual solutions.',
        check: {
          prompt: 'Welches Ziel verfolgen Projekte wie «Wohnen für Hilfe» in deutschen Universitätsstädten hauptsächlich?',
          choices: [
            'Günstiger Wohnraum gegen alltägliche Nachbarschaftshilfe',
            'Kostenlose Urlaubsreisen für Rentner in andere europäische Länder',
            'Verpflichtender Umzug aller Großeltern in städtische Studentenwohnheime',
            'Abschaffung privater Mietverträge durch ein bundesweites Bauverbot',
          ],
          answerIndex: 0,
          rationale: 'Intergenerational homesharing exchanges affordable living space for practical daily assistance (shopping, tutoring, companionship), alleviating both senior loneliness and high student rents.',
        },
      },
      {
        heading: '1.3 Vereinskultur & Civic Volunteering (Ehrenamt)',
        keyTerms: ['Vereinskultur', 'Ehrenamt', 'Freiwillige Feuerwehr', 'Bürgerinitiative', 'Freiwilliges Soziales Jahr (FSJ)'],
        content: 'Associational life—Vereinskultur—is a defining pillar of German, Austrian, and Swiss civil society, with over 600,000 registered clubs (eingetragene Vereine, e.V.) spanning sports, choirs, gardening, heritage, and youth work. Roughly one-third of residents volunteer regularly (Ehrenamt), powering essential public services such as volunteer fire brigades (Freiwillige Feuerwehr) in rural towns. Many school graduates also complete a Freiwilliges Soziales Jahr (FSJ) or Freiwilliges Ökologisches Jahr (FÖJ) in hospitals, schools, or nature parks before university.',
        examples: [
          'In rural Austria and Germany, the Freiwillige Feuerwehr functions both as emergency responder and as the central organizer of village festivals.',
          'Young adults completing a 12-month FSJ earn a modest stipend while gaining career orientation and social responsibility.',
          'Local Sportvereine keep membership fees low through volunteer coaches, fostering social integration for newcomers.',
        ],
        nonExamples: [
          'Translating Ehrenamt as a high-paying corporate executive position.',
          'Assuming German sports occur primarily through school varsity teams rather than community Sportvereine.',
          'Viewing a Bürgerinitiative as a violent protest rather than lawful local grassroots advocacy.',
        ],
        misconception: 'Assuming youth sports in the DACH region are run primarily by high schools like in the United States; most youth athletics take place in local neighborhood Sportvereine.',
        dataRows: [
          ['Sportverein (e.V.)', 'Community club open across ages with affordable annual dues', 'Confusing with U.S. high-school varsity teams'],
          ['Ehrenamt', 'Unpaid civic volunteering anchoring clubs and local emergency aid', 'Assuming volunteers receive full market salaries'],
          ['FSJ / FÖJ', 'Structured post-school social or ecological service gap year', 'Confusing with mandatory military conscription'],
        ],
        retrieval: [
          'Contrast how youth sports are organized in Germany (Sportverein) versus typical U.S. high schools for a Cultural Comparison.',
          'Explain the civic role of the Freiwilliges Soziales Jahr (FSJ) in young adults\' transition to adulthood.',
        ],
        transfer: 'Use Vereinskultur and Ehrenamt as rich concrete anchors whenever an AP German Cultural Comparison asks about community solidarity or youth citizenship.',
        check: {
          prompt: 'Worin unterscheidet sich der Jugendsport im deutschsprachigen Raum traditionell vom amerikanischen Schulsystem?',
          choices: [
            'Meistens in lokalen Vereinen außerhalb der Schule',
            'Ausschließlich in teuren privaten Fitnessstudios ohne Trainer',
            'Nur während der zweimonatigen Sommerferien am Meer',
            'Vollständig ohne ehrenamtliche Betreuer oder regionale Turniere',
          ],
          answerIndex: 0,
          rationale: 'Across Germany, Austria, and Switzerland, youth sports center on community clubs (Sportvereine) led largely by volunteers rather than school-sponsored varsity athletics.',
        },
      },
      {
        heading: '1.4-1.5 Family Traditions, Elternzeit & Work-Family Policy',
        keyTerms: ['Elternzeit', 'Elterngeld', 'Kindertagesstätte (Kita)', 'Schultüte', 'Kaffee und Kuchen'],
        content: 'DACH family rhythms blend cherished rituals with institutional family support. Milestone traditions include the cone-shaped Schultüte gifted to first graders on Einschulung, Sunday afternoon Kaffee und Kuchen across generations, Advent markets (Weihnachtsmärkte), and seasonal Karneval or Fasching parades. Institutionally, Germany\'s Elternzeit and income-linked Elterngeld encourage both mothers and fathers (Partnermonate) to share early childcare, complemented by subsidized Kitas and flexible part-time return options—though regional Kita staffing shortages remain a lively policy debate.',
        examples: [
          'Two bonus Partnermonate under German Elterngeld incentivize fathers to take dedicated parental leave rather than leaving care solely to mothers.',
          'On Einschulung, six-year-olds carry a decorated cardboard Schultüte filled with school supplies and sweets, marking entry into primary school.',
          'Austria\'s Kinderbetreuungsgeld offers flexible duration models allowing families to balance household budgets with early caregiving.',
        ],
        nonExamples: [
          'Thinking Elternzeit is unpaid emergency sick leave limited strictly to mothers.',
          'Assuming Schultüte is a high-school graduation cap worn at Abitur ceremonies.',
          'Claiming Kita spaces are universally effortless to find without acknowledging current urban caregiver shortages.',
        ],
        misconception: 'Assuming parental leave in Germany applies only to mothers; Partnermonate explicitly reward shared caregiving between both parents.',
        dataRows: [
          ['Elterngeld + Partnermonate', 'Income-linked parental benefit incentivizing both parents to share leave', 'Treating parental leave as exclusively maternal'],
          ['Kita & Tagesmutter', 'Subsidized early childcare supporting dual-earner work-life balance', 'Ignoring regional staffing shortage debates'],
          ['Einschulung / Schultüte', 'Celebratory first-grade milestone uniting extended family members', 'Confusing with university graduation rituals'],
        ],
        retrieval: [
          'Explain how German Partnermonate reshape gender expectations around early childcare.',
          'Describe the cultural significance of Kaffee und Kuchen or Einschulung for a two-minute Cultural Comparison.',
        ],
        transfer: 'Notice nuance in AP German policy articles: authors frequently praise institutional family support while simultaneously critiquing practical bottlenecks like Kita waitlists.',
        check: {
          prompt: 'Welchen gesellschaftlichen Wandel sollen die sogenannten «Partnermonate» beim deutschen Elterngeld gezielt fördern?',
          choices: [
            'Stärkere Beteiligung beider Elternteile an der Kinderbetreuung',
            'Verlängerung der täglichen Arbeitszeit in großen Fabriken auf zwölf Stunden',
            'Abschaffung öffentlicher Kindergärten in kleinen ländlichen Gemeinden',
            'Verbot für Großeltern, ihre Enkelkinder am Wochenende zu besuchen',
          ],
          answerIndex: 0,
          rationale: 'Partnermonate extend paid parental benefits only when both parents share leave, actively encouraging fathers to participate in early infant care alongside mothers.',
        },
      },
      {
        heading: '1.6 Formal (Sie) vs. Informal (du) Register & False Friends',
        keyTerms: ['Siezen vs. Duzen', 'Förmliche Anrede', 'Falsche Freunde', 'Höflichkeitsform', 'Konjunktiv II der Höflichkeit'],
        content: 'Register precision is heavily rewarded in AP German emails, conversations, and interpretive reading. Addressing strangers, teachers, program directors, or municipal officials requires capitalized Sie/Ihr/Ihnen with formal greetings («Sehr geehrte Frau Dr. Weber») and closings («Mit freundlichen Grüßen»), whereas friends, peers, and family use du/ihr («Liebe Lena, ... Viele Grüße»). Equally critical are high-frequency German-English false friends (Falsche Freunde): aktuell means "current" (not "actual"), bekommen means "to receive" (not "to become"), Gymnasium means academic college-prep high school (not "gym"), and eventuell means "possibly" (not "eventually").',
        examples: [
          'Email Reply to a museum director: «Sehr geehrter Herr Direktor, ... Könnten Sie mir bitte mitteilen, ob ...? Mit freundlichen Grüßen».',
          'False friend trap: «Wir bekommen nächste Woche aktuelle Informationen» = "We will receive current information next week."',
          'Polite Konjunktiv II softens requests in formal emails: «Ich wäre Ihnen sehr dankbar, wenn Sie mir weitere Details senden könnten.»',
        ],
        nonExamples: [
          'Writing «Hallo Chef! Kannst du mir schnell antworten? Bis dann!» to an unknown scholarship coordinator.',
          'Translating «Ich habe ein Stipendium bekommen» as "I became a scholarship."',
          'Mixing Sie in paragraph 1 with du in paragraph 2 of the same Email Reply.',
        ],
        misconception: 'Translating German «aktuell» as "actually" or «bekommen» as "become"—two of the most frequent comprehension traps in AP German reading items.',
        dataRows: [
          ['aktuell / eventuell', 'current / possibly (NOT actually / eventually)', 'Reading English cognates literally in articles'],
          ['bekommen / werden', 'to receive / to become (classic false-friend pair)', 'Confusing «bekommen» with English «become»'],
          ['Sie + Konjunktiv II', 'Professional courtesy for Email Reply («Hätten Sie Zeit...?»)', 'Slipping into casual «du» mid-email'],
        ],
        retrieval: [
          'Translate accurately: «Eventuell bekommen wir morgen die aktuellen Zahlen aus dem Gymnasium.»',
          'Write a formal opening, polite Konjunktiv II request, and formal closing for an AP German Email Reply.',
        ],
        transfer: 'In FRQ 1 (Email Reply), verify Sie/Ihr capitalization and polite closings on every single line before submitting.',
        check: {
          prompt: 'In einer Nachricht steht: «Wir bekommen morgen die aktuellen Ergebnisse aus dem Gymnasium.» Was bedeutet dieser Satz korrekt?',
          choices: [
            'Morgen treffen die neuesten Resultate der Oberschule ein',
            'Morgen werden alle Schüler tatsächlich zu einer großen Sporthalle',
            'Gestern wurden alte Prüfungen in der Turnhalle endgültig abgesagt',
            'Nächsten Monat eröffnen Studenten ein modernes Fitnessstudio im Park',
          ],
          answerIndex: 0,
          rationale: '«Bekommen» means to receive, «aktuell» means current/latest, and «Gymnasium» denotes an academic secondary school—avoiding all three classic German-English false-friend traps.',
        },
      },
    ],
  },

  // ===================== UNIT 2: LANGUAGE AND CULTURE ON IDENTITY =====================
  {
    unit: 2,
    summary: 'Explore pluricentric German (DACH dialects), multilingual debates (Anglizismen, Gendern), Erinnerungskultur, migration histories, Jugendsprache, and compound-word nuance.',
    objective: 'Analyze how regional language varieties, historical memory, and multicultural experiences shape personal and collective identity across German-speaking regions.',
    sections: [
      {
        heading: '2.1 Pluricentric German: Hochdeutsch, Austrian & Swiss Varieties',
        keyTerms: ['Pluricentrische Sprache', 'Hochdeutsch', 'Schweizerdeutsch (Mundart)', 'Austriazismen', 'Diglossie'],
        content: 'German is a pluricentric language with three recognized national standards—Bundesdeutsch (Germany), Österreichisches Deutsch (Austria), and Schweizer Hochdeutsch (Switzerland)—alongside vibrant regional dialects (Bairisch, Schwäbisch, Plattdeutsch, Kölsch, Wienerisch, Schweizerdeutsch). Everyday vocabulary varies proudly across borders: a German Brötchen is an Austrian Semmel and a Swiss Brötli; German Fahrrad becomes Velo in Switzerland; German Januar becomes Jänner in Austria. In German-speaking Switzerland, functional diglossia prevails: citizens speak Mundart in daily life across all social classes while reading and writing Standard German (without ß, using ss instead).',
        examples: [
          'Food lexicon across DACH: Tomate/Kartoffel (DE) vs. Paradeiser/Erdapfel (AT); Aprikose (DE) vs. Marille (AT).',
          'In Zürich or Bern, doctors, students, and executives all speak Schweizerdeutsch orally while broadcasting formal news in Schweizer Hochdeutsch.',
          'Swiss orthography replaces ß with ss (Strasse, gross), which is standard rather than a spelling mistake.',
        ],
        nonExamples: [
          'Labeling Austrian Jänner or Swiss Velo as "incorrect German" rather than standard regional varieties.',
          'Assuming only rural elders speak dialect in Switzerland.',
          'Expecting a single uniform accent from Hamburg to Wien to Basel.',
        ],
        misconception: 'Believing Swiss German (Mundart) is low-prestige slang; in Switzerland, spoken dialect carries high social prestige across every profession and generation.',
        dataRows: [
          ['Österreichisches Deutsch', 'Official national standard (Jänner, Matura, Sessel, Paradeiser)', 'Dismissing Austrian terms as non-standard errors'],
          ['Schweizer Diglossie', 'Universal spoken Mundart + written Schweizer Hochdeutsch (ss not ß)', 'Assuming only farmers speak Swiss German'],
          ['Regionaldialekte', 'Plattdeutsch, Bairisch, Sächsisch signal local heritage and warmth', 'Equating Standard Hochdeutsch with sole authenticity'],
        ],
        retrieval: [
          'Define Swiss diglossia and give two vocabulary pairs distinguishing Germany, Austria, and Switzerland.',
          'Why is German classified as a "pluricentric language"?',
        ],
        transfer: 'When an AP German passage mentions Matura, Velo, or Jänner, recognize the geographic marker (Austria/Switzerland) immediately as cultural context.',
        check: {
          prompt: 'Was kennzeichnet die sprachliche Situation («Diglossie») in der deutschsprachigen Schweiz?',
          choices: [
            'Alltag im Dialekt, Schriftverkehr auf Standarddeutsch',
            'Verbot des Schweizerdeutschen in privaten Gesprächen zu Hause',
            'Ausschließlicher Gebrauch des Französischen in Zürich und Bern',
            'Vollständige Abschaffung schriftlicher Zeitungen in allen Kantonen',
          ],
          answerIndex: 0,
          rationale: 'Swiss German diglossia pairs ubiquitous spoken Mundart across all social tiers with written Schweizer Hochdeutsch in newspapers, schools, and official texts.',
        },
      },
      {
        heading: '2.2 Multilingualism, Anglizismen & Inclusive Language Debates',
        keyTerms: ['Anglizismen', 'Denglisch', 'Gendersensible Sprache', 'Minderheitensprachen', 'Sprachwandel'],
        content: 'Contemporary German-speaking societies debate language evolution passionately. Loanwords from English—Anglizismen like Homeoffice, Streaming, or pseudo-anglicisms like Handy (mobile phone) and Beamer (projector)—spark debate between purists worried about clarity and linguists viewing borrowing as natural Sprachwandel. Simultaneously, institutions debate gender-inclusive German (Gendern: Bürgerinnen und Bürger, Studierende, or Genderstern Bürger*innen) to make all genders visible. Alongside German, official regional minority languages such as Sorbisch, Friesisch, Dänisch (in Germany), and Rätoromanisch (Switzerland\'s fourth national language) receive constitutional protection.',
        examples: [
          'German pseudo-anglicisms («Scheinanglizismen») look English yet carry unique German meanings: Handy = cell phone, Public Viewing = outdoor sports screening.',
          'Participial plural forms like «Studierende» and «Lehrende» offer widely accepted neutral alternatives in German universities.',
          'Switzerland recognizes four national languages: Deutsch, Französisch, Italienisch, and Rätoromanisch.',
        ],
        nonExamples: [
          'Assuming English speakers know what "Handy" or "Public Viewing" means in Germany.',
          'Claiming Germany has zero legally protected regional minority languages.',
          'Assuming all German speakers share one unanimous opinion on the Genderstern.',
        ],
        misconception: 'Assuming «Handy» and «Public Viewing» mean the same thing in English as in German; both are classic Scheinanglizismen with distinct German meanings.',
        dataRows: [
          ['Scheinanglizismen', 'Handy (cell phone), Beamer (projector), Oldtimer (vintage car)', 'Assuming literal English definitions match'],
          ['Gendern Debate', 'Balancing grammatical tradition with inclusive gender visibility', 'Portraying the debate as completely settled'],
          ['Vier Landessprachen (CH)', 'German, French, Italian, and Romansh coexist constitutionally', 'Assuming Switzerland is monolingual German'],
        ],
        retrieval: [
          'Give two examples of German Scheinanglizismen and explain what each actually means.',
          'Summarize both major viewpoints in the contemporary German debate over gendersensible Sprache.',
        ],
        transfer: 'On AP German argumentative essays about language change, present both linguistic-vitality and cultural-preservation perspectives before defending your nuanced stance.',
        check: {
          prompt: 'Welches Wort ist ein bekanntes deutsches Beispiel für einen «Scheinanglizismus», der im Englischen eine andere Bedeutung hat?',
          choices: [
            'Das Wort «Handy» für ein Mobiltelefon',
            'Das alte deutsche Lehnwort «Kindergarten» in amerikanischen Schulen',
            'Die Bezeichnung «Rucksack» im britischen Wanderwortschatz',
            'Das wissenschaftliche Wort «Zeitgeist» in englischen Geschichtsbüchern',
          ],
          answerIndex: 0,
          rationale: '«Handy» looks English yet uniquely denotes a mobile phone in German (a pseudo-anglicism), whereas Kindergarten, Rucksack, and Zeitgeist are German words borrowed into English.',
        },
      },
      {
        heading: '2.3-2.4 Erinnerungskultur, Reunification & Migration Diversity',
        keyTerms: ['Erinnerungskultur', 'Wiedervereinigung (1990)', 'Stolpersteine', 'Gastarbeiter', 'Einwanderungsland'],
        content: 'Collective identity in contemporary Germany is deeply shaped by Erinnerungskultur—active, critical remembrance of the Nazi era and the Holocaust through memorials, school curricula, and artist Gunter Demnig\'s brass Stolpersteine embedded in sidewalks before victims\' former homes. Equally formative is the 1989 Fall of the Berlin Wall (Mauerfall) and 1990 Reunification (Wiedervereinigung), whose east-west economic and biographical legacies remain active conversations. Meanwhile, decades of labor migration—beginning with Gastarbeiter treaties from the 1950s–1970s (Italy, Turkey, Greece, Yugoslavia) through modern skilled and humanitarian migration—have transformed Germany, Austria, and Switzerland into pluralistic Einwanderungsländer rich in bicultural authors, filmmakers, and entrepreneurs.',
        examples: [
          'Over 100,000 brass Stolpersteine across Europe personalize historical memory right in everyday neighborhood streets.',
          'Second- and third-generation Turkish-German and Italian-German authors enrich contemporary literature by exploring dual belonging («Heimat im Plural»).',
          'Tag der Deutschen Einheit (October 3) commemorates peaceful democratic reunification rather than military conquest.',
        ],
        nonExamples: [
          'Viewing Erinnerungskultur as passive forgetting of uncomfortable twentieth-century history.',
          'Assuming Gastarbeiter families stayed only temporarily and never shaped German society.',
          'Equating German citizenship solely with monolithic ancestral heritage rather than plural modern democracy.',
        ],
        misconception: 'Thinking «Gastarbeiter» workers all returned home after short contracts; millions built families, businesses, and civic institutions permanently across Germany and Austria.',
        dataRows: [
          ['Stolpersteine & Gedenkstätten', 'Everyday decentralized civic remembrance honoring victims of Nazism', 'Viewing historical memory as confined to textbooks'],
          ['Wiedervereinigung (3. Okt.)', 'Peaceful 1990 unification plus ongoing east-west convergence talks', 'Assuming east-west differences vanished overnight'],
          ['Einwanderungsland', 'Multi-generational migration reshaping food, arts, and identity', 'Treating migrants solely as temporary guests'],
        ],
        retrieval: [
          'Explain how Stolpersteine embody Germany\'s approach to Erinnerungskultur.',
          'How did postwar Gastarbeiter agreements transform long-term cultural identity in Germany and Austria?',
        ],
        transfer: 'Recognize the key concept «Heimat» in AP German texts: modern authors frequently redefine Heimat from a single birthplace into emotional belonging across multiple cultures.',
        check: {
          prompt: 'Welche zentrale Funktion erfüllen die Messing-«Stolpersteine» im Straßenbild vieler europäischer Städte?',
          choices: [
            'Sichtbare Alltags-Erinnerung an verfolgte Einzelpersonen',
            'Verkehrsberuhigung für schnelle Fahrräder in engen Fußgängerzonen',
            'Markierung historischer mittelalterlicher Handelsrouten durch Europa',
            'Werbung lokaler Handwerksbetriebe vor denkmalgeschützten Läden',
          ],
          answerIndex: 0,
          rationale: 'Installed outside victims\' last freely chosen residences, brass Stolpersteine weave personal remembrance of Nazi persecution directly into everyday urban sidewalks.',
        },
      },
      {
        heading: '2.5-2.6 Youth Culture, Compound Nouns & Pragmatic Nuance',
        keyTerms: ['Komposita (Zusammengesetzte Nomen)', 'Grundwort', 'Jugendsprache', 'Modalpartikeln (doch, mal, halt)', 'Redewendungen'],
        content: 'Understanding authentic German identity texts requires decoding two signature linguistic engines: compound nouns (Komposita) and modal particles (Modalpartikeln). In any German compound noun—like Geschwindigkeitsbegrenzung or Identitätskrise—the FINAL noun (Grundwort) ALWAYS determines grammatical gender and core meaning, while preceding elements specify it. Meanwhile, unstressed modal particles like doch, mal, ja, eben, and halt color tone subtly in speech and essays («Das ist halt so» = resignation; «Komm doch mal vorbei!» = warm invitation). Youth slang (Jugendsprache, tracked annually in the Jugendwort des Jahres) blends digital terms, heritage loanwords, and playful irony.',
        examples: [
          'Compound breakdown: «Umwelt» (environment) + «schutz» (protection) + «gesetz» (das Gesetz) -> das Umweltschutzgesetz (environmental protection law).',
          'Idiom: «über den Tellerrand schauen» (literally "look past the edge of one\'s plate") = think open-mindedly beyond narrow horizons.',
          'Modal particle nuance: «Schau mal!» softens a command into a friendly "Take a look!" rather than a harsh order.',
        ],
        nonExamples: [
          'Assigning a compound noun\'s gender from its FIRST component instead of its FINAL Grundwort.',
          'Translating modal particles like «mal» or «doch» literally as "times" or "however" inside casual speech.',
          'Reading «die Kirche im Dorf lassen» literally as an architectural zoning law.',
        ],
        misconception: 'Guessing the gender of a long German compound from the first word; the final base noun (Grundwort) strictly governs gender and pluralization 100% of the time.',
        dataRows: [
          ['Komposita Rule', 'Read right-to-left: final Grundwort sets article & core meaning', 'Taking gender from the first modifier word'],
          ['Modalpartikeln', 'mal (softener), doch (reassurance/contrast), halt (resignation)', 'Translating literally and missing speaker tone'],
          ['Redewendungen', '«über den Tellerrand schauen» = broaden one\'s perspective', 'Interpreting figurative idioms literally'],
        ],
        retrieval: [
          'Decode «die Meinungsfreiheitsdebatte» from right to left and identify why its article is «die».',
          'Explain how adding «mal» or «doch» changes the pragmatic tone of a German spoken request.',
        ],
        transfer: 'Never panic when encountering an unfamiliar 25-letter German noun on the AP exam—slice it at its roots from right to left to unlock meaning immediately.',
        check: {
          prompt: 'Was drückt die deutsche Redewendung «über den Tellerrand schauen» in einem kulturellen Essay aus?',
          choices: [
            'Offen über den eigenen Horizont hinausblicken',
            'Im Restaurant höflich das Geschirr des Nachbarn abräumen',
            'Ausschließlich traditionelle Speisen der eigenen Heimat kochen',
            'Kritische Meinungen aus anderen Ländern strikt ablehnen',
          ],
          answerIndex: 0,
          rationale: 'Figuratively «über den Tellerrand schauen» means looking beyond one\'s familiar perspective to engage openly with new viewpoints, disciplines, or cultures.',
        },
      },
    ],
  },

  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART =====================
  {
    unit: 3,
    summary: 'Study Bauhaus design, Denkmalschutz, German-language literature, public theater/cinema funding, musical traditions, sustainable design, and Konjunktiv critique.',
    objective: 'Interpret artistic, architectural, literary, and musical works across the DACH region while evaluating aesthetic register and indirect discourse.',
    sections: [
      {
        heading: '3.1 Architecture, Bauhaus & Historic Preservation (Denkmalschutz)',
        keyTerms: ['Bauhaus (Weimar/Dessau)', 'Form folgt Funktion', 'Denkmalschutz', 'Fachwerkhaus', 'Nachhaltiges Bauen'],
        content: 'German-speaking architecture embodies a creative dialogue between historic craft and modernist functionalism. Founded by Walter Gropius in Weimar (1919) and later Dessau, the Bauhaus school revolutionized global architecture, typography, and everyday product design by uniting fine art with industrial craft («Form folgt Funktion»). Simultaneously, strict Denkmalschutz laws safeguard medieval timber-framed towns (Fachwerkhäuser in Quedlinburg or Rothenburg), Baroque centers (Wien, Salzburg), and UNESCO sites while modern architects integrate timber high-rises and solar facades—such as Berlin\'s glass Reichstag dome designed by Norman Foster symbolizing democratic transparency.',
        examples: [
          'Bauhaus masters (Gropius, Klee, Kandinsky, Brandt) designed affordable, light-filled housing and tubular-steel furniture meant for everyday citizens.',
          'Berlin\'s walkable glass Reichstag dome invites citizens literally to stand above parliament, turning architecture into democratic symbolism.',
          'In Austria\'s Vorarlberg region, contemporary Holzbau blends centuries-old Alpine timber craft with ultra-low-energy passive standards.',
        ],
        nonExamples: [
          'Confusing Bauhaus modernism with ornate gilded Rococo palace decoration.',
          'Assuming Denkmalschutz forbids restoring or adaptively reusing historic structures.',
          'Thinking the Reichstag dome is closed to public visitors.',
        ],
        misconception: 'Equating Bauhaus with cold luxury minimalism; its original democratic mission aimed to craft bright, functional, affordable everyday design for ordinary households.',
        dataRows: [
          ['Bauhaus (1919–1933)', 'Uniting art, craft, and functional everyday industrial design', 'Confusing with ornate baroque palaces'],
          ['Denkmalschutz', 'Legal preservation balancing historic heritage with living cities', 'Assuming historic quarters become empty museums'],
          ['Reichstagskuppel', 'Transparent glass dome symbolizing open democratic oversight', 'Viewing it purely as decorative ornament'],
        ],
        retrieval: [
          'How did Bauhaus philosophy reshape everyday objects beyond grand museum buildings?',
          'Explain the civic symbolism of the Berlin Reichstag\'s glass dome.',
        ],
        transfer: 'In Unit 3 reading passages, notice how DACH writers connect architecture directly to social values—transparency, affordability, sustainability, and historical memory.',
        check: {
          prompt: 'Welcher Grundgedanke prägte die berühmte Design- und Architekturschule «Bauhaus» in Weimar und Dessau?',
          choices: [
            'Kunst, Handwerk und klare Alltagstauglichkeit verbinden',
            'Möglichst prunkvolle Schlösser ausschließlich für Fürsten errichten',
            'Alle modernen Baustoffe wie Glas und Stahl streng verbieten',
            'Architektur vollständig vom alltäglichen Nutzen der Bewohner trennen',
          ],
          answerIndex: 0,
          rationale: 'Bauhaus championed uniting fine art, skilled craft, and functional everyday utility ("form follows function") to produce clean, accessible buildings and household design.',
        },
      },
      {
        heading: '3.2 German-Language Literature & Contemporary Storytelling',
        keyTerms: ['Weimarer Klassik', 'Romantik', 'Buchpreis / Leipziger Buchmesse', 'Buchpreisbindung', 'Migrationsliteratur'],
        content: 'From Goethe and Schiller\'s Weimar Classicism and the Brothers Grimm\'s folk tales to Kafka\'s modernist parables and Nobel laureates like Thomas Mann, Hermann Hesse, Elfriede Jelinek, and Herta Müller, German-language literature has long examined conscience, alienation, and moral freedom. Today, book culture thrives through major literary festivals (Frankfurter Buchmesse, Leipziger Buchmesse) and statutory fixed book pricing (Buchpreisbindung), which protects independent neighborhood bookstores (Buchhandlungen) from predatory online discounting so diverse literary voices can flourish.',
        examples: [
          'Under Germany\'s and Austria\'s Buchpreisbindung, a new novel costs the exact same price online and at a small neighborhood bookshop.',
          'Contemporary authors like Saša Stanišić, Fatma Aydemir, and Jenny Erpenbeck win major prizes by weaving migration, family history, and German reunification into vivid narratives.',
          'The Brothers Grimm collected regional oral fairy tales (Kinder- und Hausmärchen) as part of nineteenth-century linguistic and cultural preservation.',
        ],
        nonExamples: [
          'Assuming Buchpreisbindung raises textbook taxes to ban independent bookstores.',
          'Treating modern German literature as ending in the nineteenth century with Goethe.',
          'Confusing Switzerland (which abolished fixed book prices) with Germany and Austria\'s statutory Buchpreisbindung.',
        ],
        misconception: 'Thinking fixed book pricing (Buchpreisbindung) hurts readers; DACH cultural policy uses it specifically to preserve dense networks of independent local bookstores and literary diversity.',
        dataRows: [
          ['Buchpreisbindung', 'Uniform retail book price protecting local shops and cultural diversity', 'Viewing it as an arbitrary censorship tax'],
          ['Buchmessen (Frankfurt/Leipzig)', 'Major public reading festivals celebrating international & German books', 'Assuming book fairs admit only printers'],
          ['Gegenwartsliteratur', 'Multilingual & post-reunification voices reshaping German letters', 'Limiting literary canon solely to dead classics'],
        ],
        retrieval: [
          'Explain the cultural rationale behind Germany\'s Buchpreisbindung.',
          'Name two themes prominent in twenty-first-century German-language literature.',
        ],
        transfer: 'Notice how German cultural policy treats books as Kulturgut (cultural goods) rather than pure commercial commodities—an ideal Cultural Comparison parallel.',
        check: {
          prompt: 'Welches kulturpolitische Ziel verfolgt die gesetzliche Buchpreisbindung in Deutschland und Österreich?',
          choices: [
            'Schutz kleiner Buchhandlungen und literarischer Vielfalt',
            'Verbot jeglicher Übersetzungen fremdsprachiger Romane im Handel',
            'Verkauf neuer Bücher ausschließlich über internationale Online-Konzerne',
            'Abschaffung öffentlicher Stadtbibliotheken in kleineren Gemeinden',
          ],
          answerIndex: 0,
          rationale: 'Fixed book pricing prevents deep online discounting wars, sustaining neighborhood independent bookstores and encouraging publishers to invest in diverse, less-commercial literature.',
        },
      },
      {
        heading: '3.3-3.4 Public Cultural Funding, Cinema & Musical Heritage',
        keyTerms: ['Kulturförderung', 'Stadttheater', 'Berlinale', 'Wiener Kaffeehauskultur', 'Musiklandschaft'],
        content: 'Public cultural funding (Kulturförderung) is deeply institutionalized across the DACH region: even mid-sized cities maintain municipally funded Stadttheater ensembles, symphony orchestras, and opera houses with affordable student tickets. German and Austrian cinema—celebrated annually at the Berlinale (Internationale Filmfestspiele Berlin) and rooted in traditions from Weimar Expressionism to Neuer Deutscher Film and modern social realism—receives public film-board support. Musically, the DACH space stretches from Bach, Mozart, Beethoven, and Clara Schumann to Vienna\'s UNESCO-listed Kaffeehauskultur (historic salons of conversation and music), Swiss folk traditions, and vibrant contemporary hip-hop, indie, and electronic scenes.',
        examples: [
          'Public Stadttheater employ permanent acting ensembles (Ensembletheater) staging rotating repertory seasons rather than single commercial runs.',
          'Vienna\'s Kaffeehauskultur—inscribed by UNESCO as intangible cultural heritage—treats the café as an extended living room where guests read newspapers over a single Melange for hours.',
          'The Berlinale is one of the world\'s largest public film festivals, opening premieres directly to ordinary Berlin residents rather than only industry VIPs.',
        ],
        nonExamples: [
          'Assuming German theaters rely purely on corporate box-office ticket sales with zero municipal funding.',
          'Treating Vienna\'s Kaffeehaus as a hurried grab-and-go drive-through coffee counter.',
          'Limiting German music solely to eighteenth-century classical composers while ignoring thriving modern genres.',
        ],
        misconception: 'Assuming public arts subsidies dictate political propaganda; DACH cultural funding operates under constitutional artistic freedom (Kunstfreiheit) guaranteeing creative independence.',
        dataRows: [
          ['Stadttheater & Kulturförderung', 'Municipal ensemble theaters keeping live arts broadly affordable', 'Assuming theater exists only in capital cities'],
          ['Berlinale', 'Public-accessible international cinema festival showcasing global art film', 'Confusing with a closed trade-only convention'],
          ['Wiener Kaffeehauskultur', 'UNESCO intangible heritage celebrating unhurried social exchange', 'Equating with rushed fast-service coffee chains'],
        ],
        retrieval: [
          'How does public Kulturförderung shape arts accessibility in mid-sized German and Austrian towns?',
          'Why did UNESCO recognize Wiener Kaffeehauskultur as intangible cultural heritage?',
        ],
        transfer: 'In AP German synthesis essays on arts funding, weigh public-access/artistic-freedom benefits against municipal budget pressures.',
        check: {
          prompt: 'Was macht die von der UNESCO anerkannte «Wiener Kaffeehauskultur» gesellschaftlich besonders?',
          choices: [
            'Entspanntes Verweilen bei Zeitung, Gespräch und Kaffee',
            'Möglichst schnelles Austrinken im Stehen innerhalb von drei Minuten',
            'Strenges Redeverbot für Gäste während der gesamten Öffnungszeit',
            'Verkauf von Kaffee ausschließlich an internationale Staatsbesucher',
          ],
          answerIndex: 0,
          rationale: 'Traditional Viennese coffeehouses function as egalitarian public living rooms where patrons linger unhurriedly over a single coffee, newspapers, and conversation.',
        },
      },
      {
        heading: '3.5-3.6 Design, Sustainable Fashion & Konjunktiv Critique',
        keyTerms: ['Nachhaltige Mode', 'Handwerk & Design', 'Konjunktiv I (Indirekte Rede)', 'Konjunktiv II', 'Rezension / Tonfall'],
        content: 'Contemporary DACH aesthetics link beauty with durability, authenticity, and ecological craft—seen in Berlin\'s sustainable-fashion labels, Swiss industrial design, and campaigns challenging heavily retouched social-media ideals. Reading German art, film, and design reviews (Rezensionen) demands mastery of two key grammatical tools: Konjunktiv I for journalistic indirect speech («Die Kuratorin betont, die Ausstellung zeige neue Perspektiven»—distancing the reporter objectively from a quoted claim) and concessive structures («Zwar überzeugt die Kameraarbeit, dennoch wirkt die Handlung oberflächlich») signaling nuanced evaluation.',
        examples: [
          'Journalistic Konjunktiv I: «Der Architekt erklärt, das Projekt sei klimaneutral» marks reported speech neutrally without endorsing or doubting it.',
          'Nuanced film review: «Zwar glänzen die Schauspieler, allerdings verliert der Film im letzten Drittel an Spannung.»',
          'Secondhand boutiques and repair ateliers («Repair-Cafés») reflect growing youth alignment of personal style with ecological sobriety.',
        ],
        nonExamples: [
          'Reading Konjunktiv I in a German newspaper article as an expression of disbelief or fantasy.',
          'Labeling a «Zwar..., aber...» review as purely enthusiastic or purely hostile.',
          'Assuming German design values only fleeting fast-fashion trends.',
        ],
        misconception: 'Thinking Konjunktiv I signals doubt; in standard German journalism and reviews, Konjunktiv I («sei», «habe», «zeige») marks neutral, objective attribution of someone else\'s statement.',
        dataRows: [
          ['Konjunktiv I (sei/habe/zeige)', 'Neutral journalistic indirect speech attributing another\'s claim', 'Misreading as sarcasm or impossible wish'],
          ['Zwar..., jedoch/dennoch...', 'Balanced evaluative concession preceding a critique', 'Treating as unqualified praise or rejection'],
          ['Nachhaltiges Design', 'Aesthetic value anchored in longevity, craft, and low waste', 'Equating beauty strictly with fast consumption'],
        ],
        retrieval: [
          'Distinguish the journalistic role of Konjunktiv I («sei») from hypothetical Konjunktiv II («wäre»).',
          'Identify the authorial tone signaled by «Zwar..., allerdings...» in an art review.',
        ],
        transfer: 'Use Konjunktiv I or clean attribution phrases («Laut der ersten Quelle...», «Der Autor argumentiert, dass...») to maintain crisp academic register in your AP German Argumentative Essay.',
        check: {
          prompt: 'Welche Funktion hat der Konjunktiv I («sei») im Zeitungsbericht: «Die Regisseurin erklärt, ihr neuer Film sei ein Plädoyer für mehr Empathie»?',
          choices: [
            'Sachliche Wiedergabe einer Aussage in indirekter Rede',
            'Ausdruck einer völlig unmöglichen Traumvorstellung des Reporters',
            'Strenger Befehl der Redaktion an alle Kinobesucher der Stadt',
            'Nachweis, dass die Aussage der Regisseurin nachweislich falsch ist',
          ],
          answerIndex: 0,
          rationale: 'In formal German journalism, Konjunktiv I («sei») objectively reports another speaker\'s claim in indirect speech without the journalist personally asserting or denying it.',
        },
      },
    ],
  },

  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY =====================
  {
    unit: 4,
    summary: 'Examine German privacy culture (Datenschutz), school digitalization, health innovation, AI and Industrie 4.0 ethics, Energiewende mobility, and quantitative data reading.',
    objective: 'Evaluate scientific, technological, and bioethical developments across the DACH region while interpreting technical compounds and statistical tables.',
    sections: [
      {
        heading: '4.1-4.2 Datenschutz, Digital Literacy & Digitalization Gaps',
        keyTerms: ['Datenschutz (DSGVO)', 'Informationelle Selbstbestimmung', 'Fake News / Desinformation', 'Digitalpakt Schule', 'Digitale Kluft'],
        content: 'A distinctive hallmark of German digital culture is Datenschutz (data privacy), rooted in twentieth-century historical experiences with authoritarian state surveillance (Gestapo and Stasi) and enshrined in the constitutional right to «informationelle Selbstbestimmung» plus the EU\'s DSGVO (GDPR). Citizens value cash options, strict consent banners, and skepticism toward intrusive tracking. At the same time, Germany actively debates closing its digital-infrastructure gap—expanding fiber broadband (Glasfaser), modernizing classroom technology via the Digitalpakt Schule, and digitizing slow paper-heavy municipal offices (Behörden) without excluding seniors.',
        examples: [
          'Because of historical surveillance trauma, German courts pioneered constitutional data-privacy rights decades before modern social media.',
          'Media-literacy workshops in DACH schools teach students to verify sources («Quellenkritik») and spot manipulated AI images.',
          'Public library digital-help hours («Digital-Sprechstunden») assist older citizens navigating online rail tickets and government portals.',
        ],
        nonExamples: [
          'Assuming German caution over digital tracking stems from ignorance of modern technology rather than principled privacy values.',
          'Claiming every German municipal office was 100% paperless twenty years ago.',
          'Treating DSGVO consent rules as bans on using the internet.',
        ],
        misconception: 'Viewing German attachment to cash and Datenschutz as mere nostalgia; it reflects deep constitutional and historical commitment to personal autonomy against surveillance.',
        dataRows: [
          ['Datenschutz & DSGVO', 'Strong personal-data protection shaped by historical surveillance memory', 'Dismissing as irrational fear of computers'],
          ['Digitalpakt Schule', 'Federal-state investment upgrading classroom Wi-Fi and devices', 'Assuming hardware alone replaces pedagogy'],
          ['Digitale Kluft', 'Rural fiber gaps and senior literacy barriers in online services', 'Forgetting offline support options for elders'],
        ],
        retrieval: [
          'Explain the historical roots behind strong Datenschutz values in Germany.',
          'Identify two concrete barriers highlighted in debates over Germany\'s digital modernization.',
        ],
        transfer: 'Connecting contemporary Datenschutz attitudes to twentieth-century German history is a gold-standard Cultural Perspective link in AP German FRQs.',
        check: {
          prompt: 'Welcher historische Hintergrund erklärt die besonders hohe Sensibilität für «Datenschutz» in Deutschland?',
          choices: [
            'Erfahrungen mit staatlicher Überwachung in Diktaturen',
            'Fehlendes Interesse deutscher Ingenieure an moderner Informatik',
            'Ein gesetzliches Verbot privater Computer bis ins Jahr 2010',
            'Die Abschaffung aller gedruckten Tageszeitungen in Europa',
          ],
          answerIndex: 0,
          rationale: 'Historical memory of pervasive surveillance under the Nazi regime and East Germany\'s Stasi forged Germany\'s deep constitutional commitment to informational self-determination and Datenschutz.',
        },
      },
      {
        heading: '4.3 Medical Research & Public Health Innovation',
        keyTerms: ['Gesundheitsforschung', 'Telemedizin', 'Elektronische Patientenakte (ePA)', 'Max-Planck-Gesellschaft', 'Prävention'],
        content: 'German-speaking research institutions—including the Max-Planck-Gesellschaft, Fraunhofer-Gesellschaft, ETH Zürich, and university clinics—drive breakthroughs in biotechnology, mRNA vaccines, medical imaging, and clinical diagnostics. In everyday healthcare, Germany and Austria are expanding digital health infrastructure such as electronic prescriptions (E-Rezept), electronic patient records (elektronische Patientenakte, ePA), and video consultations (Videosprechstunden) for rural regions (Landärztemangel). Public discussions carefully weigh faster specialist coordination against strict encryption of sensitive health data.',
        examples: [
          'Telemedicine consultations connect rural patients in Mecklenburg-Vorpommern or Alpine valleys with specialists without long travel.',
          'The elektronische Patientenakte (ePA) aims to prevent duplicate scans and dangerous medication interactions across clinics while letting patients opt out.',
          'Fraunhofer institutes bridge basic laboratory science directly into applied medical devices and prosthetic sensors.',
        ],
        nonExamples: [
          'Assuming electronic health records are posted publicly without privacy controls.',
          'Thinking telemedicine permanently replaces in-person emergency hospital care.',
          'Confusing basic research institutes with commercial advertising agencies.',
        ],
        misconception: 'Assuming patients in Germany are forced to share medical records openly; opt-out controls and strict encryption sit at the center of ePA debates.',
        dataRows: [
          ['ePA & E-Rezept', 'Digital health records improving care coordination with privacy controls', 'Assuming records are publicly visible online'],
          ['Videosprechstunde', 'Remote follow-up care alleviating rural physician shortages', 'Treating as total replacement for clinical exams'],
          ['Forschungsverbünde', 'Max-Planck, Fraunhofer, ETH Zürich linking basic & applied science', 'Ignoring public research funding infrastructure'],
        ],
        retrieval: [
          'What practical healthcare bottleneck do rural telemedicine programs help relieve?',
          'Summarize the central tension between efficiency and Datenschutz in digital patient records.',
        ],
        transfer: 'In health-technology texts, spot the classic AP German balance: acknowledging clear clinical convenience while noting human-care and privacy boundaries.',
        check: {
          prompt: 'Welchen konkreten Vorteil verspricht die «elektronische Patientenakte» (ePA) im medizinischen Alltag?',
          choices: [
            'Bessere Abstimmung zwischen Ärzten ohne doppelte Tests',
            'Öffentliche Freigabe privater Diagnosen in sozialen Netzwerken',
            'Vollständige Schließung aller Hausarztpraxen auf dem Land',
            'Erhöhung der Medikamentenpreise für gesetzlich Versicherte',
          ],
          answerIndex: 0,
          rationale: 'Centralizing prescriptions, allergies, and prior lab results helps specialists coordinate treatment safely and avoid redundant, costly diagnostic tests.',
        },
      },
      {
        heading: '4.4 Artificial Intelligence, Industrie 4.0 & Bioethics',
        keyTerms: ['Künstliche Intelligenz (KI)', 'Industrie 4.0', 'Deutscher Ethikrat', 'Weiterbildung', 'EU-KI-Verordnung'],
        content: 'Across Germany, Austria, and Switzerland—home to precision manufacturing and the «Industrie 4.0» smart-factory movement—debates over artificial intelligence (KI) and robotics emphasize human oversight, worker reskilling (Weiterbildung), and ethical guardrails. The independent Deutscher Ethikrat advises parliament and the public on bioethics and emerging technologies, while the EU AI Act (EU-KI-Verordnung) restricts high-risk biometric surveillance and social scoring. In universities and workplaces, educators argue that KI should act as a transparent assistant (Werkzeug) rather than replacing independent human judgment.',
        examples: [
          'Industrial works councils (Betriebsräte) negotiate co-determination agreements ensuring AI automation pairs with paid employee Weiterbildung.',
          'The Deutscher Ethikrat brings physicians, legal scholars, philosophers, and theologians together to debate gene editing and AI accountability.',
          'Schools redesign assignments to build critical verification skills rather than pretending generative AI does not exist.',
        ],
        nonExamples: [
          'Assuming Industrie 4.0 means banning all human workers from German engineering firms.',
          'Viewing the Deutscher Ethikrat as a tech lobby pushing unregulated deployment.',
          'Claiming AI algorithms are automatically free of human training-data biases.',
        ],
        misconception: 'Assuming automation eliminates the need for skilled training; German industry stresses continuous Weiterbildung so skilled technicians supervise and adapt smart systems.',
        dataRows: [
          ['Industrie 4.0', 'Networked smart manufacturing paired with skilled human oversight', 'Assuming factories run without trained technicians'],
          ['Deutscher Ethikrat', 'Independent multidisciplinary advisory body on scientific ethics', 'Confusing with a corporate patent office'],
          ['Weiterbildung', 'Lifelong reskilling helping workers adapt to workplace automation', 'Treating initial training as sufficient forever'],
        ],
        retrieval: [
          'How do German Betriebsräte and Weiterbildung policies respond to workplace automation?',
          'Explain the role of the Deutscher Ethikrat in public scientific debates.',
        ],
        transfer: 'Pair technical innovation examples with ethical responsibility («Verantwortung») to elevate Unit 4 essays beyond surface summaries.',
        check: {
          prompt: 'Welche Strategie empfehlen Arbeitsmarktexperten im deutschsprachigen Raum angesichts von KI und Automatisierung besonders?',
          choices: [
            'Gezielte Weiterbildung für sich wandelnde Berufsbilder',
            'Sofortiges gesetzliches Verbot aller Computer in Werkstätten',
            'Abschaffung beruflicher Ausbildungsprogramme für Jugendliche',
            'Vollständige Übergabe ethischer Entscheidungen an Algorithmen',
          ],
          answerIndex: 0,
          rationale: 'Economists and labor partners emphasize continuous reskilling (Weiterbildung) so employees adapt smoothly to evolving digital tasks rather than resisting technology blindly.',
        },
      },
      {
        heading: '4.5-4.6 Energiewende Mobility & Quantitative Data Reading',
        keyTerms: ['Energiewende', 'ÖPNV / Deutschlandticket', 'Verkehrswende', 'Hingegen / Infolgedessen', 'Statistikauswertung'],
        content: 'Engineering innovation directly fuels the DACH transition toward low-carbon energy (Energiewende) and sustainable mobility (Verkehrswende). Germany expands offshore wind and solar grids while debating battery storage and north-south transmission lines; Switzerland runs one of Europe\'s densest, most punctual electric rail networks (SBB); and Germany\'s flat-rate Deutschlandticket simplifies regional public transit (ÖPNV) nationwide. On AP German exams, quantitative tables and charts frequently pair with precision connectors: «hingegen» / «im Gegensatz dazu» (contrast), «infolgedessen» (consequently), «trotzdem» (nevertheless), and «aufgrund + Genitiv» (due to).',
        examples: [
          'Reading tables carefully: distinguish «um 10 Prozentpunkte gestiegen» (rose by 10 percentage points) from «auf 10 Prozent gesunken» (fell to 10%).',
          'Freiburg im Breisgau and Münster are internationally cited models of pedestrianized centers, tram networks, and dense cycling infrastructure.',
          'Connector check: «Die Windkraft wächst rasch; hingegen hinkt der Netzausbau noch hinterher.»',
        ],
        nonExamples: [
          'Confusing «um 20 %» (by 20%) with «auf 20 %» (to 20%) when interpreting an AP German chart.',
          'Assuming Germany\'s Autobahn speed zones mean public transit is neglected.',
          'Translating «infolgedessen» as a contrast rather than a causal consequence.',
        ],
        misconception: 'Misreading German prepositions in statistical charts: «auf» marks the ending level ("to 40%"), whereas «um» marks the amount of change ("by 12%").',
        dataRows: [
          ['steigen auf vs. um', 'auf = final value (to 60%); um = amount of change (by 15%)', 'Swapping final totals with incremental gains'],
          ['hingegen / jedoch', 'Explicit contrast pivoting to a counterpoint or caveat', 'Reading as causal result or pure addition'],
          ['Deutschlandticket / SBB', 'Integrated national rail & ÖPNV lowering car dependency', 'Assuming rural transit has zero remaining gaps'],
        ],
        retrieval: [
          'Explain the exact quantitative difference between «Der Anteil stieg auf 30 %» and «Der Anteil stieg um 30 %».',
          'Translate and classify the logical role of «hingegen», «infolgedessen», and «aufgrund».',
        ],
        transfer: 'Always verify exact numbers and «auf vs. um» wording on AP German chart questions before choosing an interpretive option.',
        check: {
          prompt: 'In einer Grafik steht: «Der Anteil erneuerbarer Energien stieg von 2015 bis 2025 um 20 Prozentpunkte auf 55 Prozent.» Wie hoch war der Anteil 2015?',
          choices: [
            'Bei genau fünfunddreißig Prozent',
            'Bei genau zwanzig Prozent im gesamten Bundesgebiet',
            'Bei genau fünfundsiebzig Prozent vor zehn Jahren',
            'Bei genau fünf Prozent ohne Wind- und Solarenergie',
          ],
          answerIndex: 0,
          rationale: 'Rising by («um») 20 percentage points to («auf») 55% means the 2015 starting share was 55% - 20% = 35%, illustrating the crucial «um vs. auf» distinction.',
        },
      },
    ],
  },

  // ===================== UNIT 5: FACTORS THAT IMPACT THE QUALITY OF LIFE =====================
  {
    unit: 5,
    summary: 'Explore the Duale Ausbildung, tuition-free universities, housing policies (Gemeindebau), culinary heritage (Brotkultur, Bio), leisure (Wandern, Feierabend), and persuasive syntax.',
    objective: 'Evaluate socioeconomic and cultural institutions supporting quality of life across Germany, Austria, and Switzerland while mastering persuasive German grammar.',
    sections: [
      {
        heading: '5.1 Education Systems & Duale Ausbildung',
        keyTerms: ['Duale Ausbildung', 'Abitur / Matura', 'Studiengebührenfreiheit', 'BAföG', 'Durchlässigkeit'],
        content: 'Education across the DACH region is renowned for two pillars: tuition-free public universities in Germany (backed by means-tested BAföG financial aid) and the internationally admired Duale Ausbildung (dual vocational apprenticeship system). Rather than routing every teenager into a four-year university, roughly half of young Germans and Swiss complete a 2–3.5-year paid apprenticeship combining hands-on company training (Betrieb) with theoretical vocational school (Berufsschule) across 300+ respected careers—from mechatronics and banking to culinary arts and carpentry—keeping youth unemployment comparatively low.',
        examples: [
          'In Switzerland, over two-thirds of adolescents enter a respected Lehre (apprenticeship) with clear pathways (Berufsmatura) later into universities of applied sciences.',
          'Public German universities charge modest semester administrative fees (Semesterbeitrag, often including regional transit) rather than steep tuition.',
          'Modern reforms strengthen «Durchlässigkeit» (permeability) so students can move upward between school tracks and vocational/academic degrees.',
        ],
        nonExamples: [
          'Viewing a Duale Ausbildung as a low-status dead end rather than a rigorous, respected career pathway.',
          'Assuming Germany charges the same tuition fees as private U.S. colleges.',
          'Confusing Austria/Switzerland\'s «Matura» with a middle-school report card.',
        ],
        misconception: 'Assuming vocational apprenticeships lock students out of high earnings or university forever; Meister credentials and Fachhochschule bridges offer high status and upward mobility.',
        dataRows: [
          ['Duale Ausbildung', 'Paid company training + Berufsschule theory -> skilled certification', 'Equating with unskilled dead-end jobs'],
          ['Öffentliche Universitäten', 'No regular tuition in Germany + BAföG aid for equity', 'Confusing Semesterbeitrag with high tuition'],
          ['Abitur (DE) / Matura (AT, CH)', 'Upper-secondary exam qualifying for university entry', 'Assuming identical grading across all cantons'],
        ],
        retrieval: [
          'Explain how the Duale Ausbildung pairs employers and schools to lower youth unemployment.',
          'Compare university affordability in Germany with higher-education costs in your own community.',
        ],
        transfer: 'The Duale Ausbildung is one of the highest-yield, most specific cultural comparisons available for Unit 5 FRQ 4.',
        check: {
          prompt: 'Worin liegt das zentrale Merkmal der «dualen Ausbildung» in Deutschland, Österreich und der Schweiz?',
          choices: [
            'Verbindung von bezahlter Betriebspraxis und Berufsschule',
            'Ausschließliches theoretisches Studium ohne jeden Praxiskontakt',
            'Verpflichtendes Auslandsjahr in zwei verschiedenen Kontinenten',
            'Kostenpflichtige Privatkurse ohne anerkannten Berufsabschluss',
          ],
          answerIndex: 0,
          rationale: '«Dual» refers to its two coordinated learning sites: paid practical apprenticeship inside a company (Betrieb) paired with structured theoretical coursework at a Berufsschule.',
        },
      },
      {
        heading: '5.2-5.3 Housing Policy, Urban Planning & Culinary Culture',
        keyTerms: ['Gemeindebau (Wien)', 'Mietrecht', 'Brotkultur', 'Bioprodukte / Regionalität', 'Mensa'],
        content: 'Quality of life in DACH cities depends heavily on livable housing and accessible everyday food traditions. Because over half of German and Austrian residents rent rather than own, strong tenant protections (Mietrecht) and Vienna\'s celebrated municipal social housing (Gemeindebau, housing roughly 60% of Viennese in subsidized or cooperative flats) anchor urban stability. On the culinary front, UNESCO recognizes Germany\'s Brotkultur—over 3,000 documented regional bread varieties baked in neighborhood Bäckereien—alongside growing consumer enthusiasm for seasonal regional produce, Bio (organic) labels, vegetarian options, and affordable university Mensa cafeterias.',
        examples: [
          'Vienna routinely tops global livability rankings thanks to affordable Gemeindebau housing, clean drinking water from Alpine springs, and dense tram/U-Bahn networks.',
          'Neighborhood Wochenmärkte (weekly open-air markets) and Hofläden (farm shops) connect urban families directly with seasonal regional growers.',
          'German bakeries serve diverse whole-grain rye, sourdough, and spelt breads daily as a staple of Frühstück and Abendbrot.',
        ],
        nonExamples: [
          'Assuming renting an apartment in Germany or Switzerland signals temporary instability or low income.',
          'Reducing German cuisine solely to bratwurst and pretzels while ignoring rich regional, organic, and multicultural foodways.',
          'Confusing Vienna\'s broad mixed-income Gemeindebau with neglected emergency shelters.',
        ],
        misconception: 'Assuming renting carries social stigma in the DACH region; long-term renting is completely normal across middle- and upper-income households in Germany, Austria, and Switzerland.',
        dataRows: [
          ['Wiener Gemeindebau', 'Broad mixed-income municipal housing keeping urban rents livable', 'Assuming social housing serves only extreme poverty'],
          ['Deutsche Brotkultur', 'UNESCO-recognized craft of 3,000+ regional grain & sourdough breads', 'Reducing food culture to fast-food stereotypes'],
          ['Bio & Wochenmarkt', 'Strong consumer preference for seasonal, regional, organic produce', 'Ignoring affordability trade-offs in food inflation'],
        ],
        retrieval: [
          'Why is Vienna\'s Gemeindebau frequently cited as an international model for urban housing quality?',
          'Explain how DACH renting norms differ culturally from homeownership norms in the United States.',
        ],
        transfer: 'In Unit 5 readings on housing or food, watch for quality-of-life trade-offs such as rising urban rents (Mietpreise) versus tenant-protection caps.',
        check: {
          prompt: 'Welcher Faktor trägt laut internationalen Städtestudien maßgeblich zur hohen Lebensqualität in Wien bei?',
          choices: [
            'Bezahlbarer sozialer Wohnbau und dichter Nahverkehr',
            'Vollständige Abschaffung aller öffentlichen Parks und Grünflächen',
            'Ausbau zehnspruriger Stadtautobahnen mitten durch die Altstadt',
            'Verbot von Mietwohnungen zugunsten reiner Luxushotels',
          ],
          answerIndex: 0,
          rationale: 'Vienna\'s internationally praised livability rests heavily on extensive affordable Gemeindebau social housing paired with reliable, affordable public transit and green space.',
        },
      },
      {
        heading: '5.4-5.5 Leisure, Outdoor Culture, Health Care & Feierabend',
        keyTerms: ['Feierabend', 'Sonntagsruhe', 'Wandern & Natur', 'Schrebergarten', 'Gesetzliche Krankenversicherung'],
        content: 'DACH societies safeguard personal rest and well-being through both cultural norms and social institutions. «Feierabend» marks the respected boundary separating workday duties from personal evening restoration, reinforced by statutory Sonntagsruhe (Sunday retail closure in Germany and Austria) and generous paid vacation (Urlaubsanspruch, typically 25–30 workdays). Outdoor recreation—hiking (Wandern), cycling tours, and tending small leased urban allotment gardens (Schrebergärten / Kleingärten)—provides affordable everyday nature access. Universal statutory health insurance (gesetzliche Krankenversicherung / Krankenkassen) shares medical risks collectively, emphasizing preventive care and rehabilitation (Kur/Reha).',
        examples: [
          'Germany\'s Ladenschlussgesetz keeps most supermarkets and retail shops closed on Sundays so employees and families share protected communal rest.',
          'Nearly one million German Schrebergärten give apartment dwellers green oasis plots inside dense cities for gardening and relaxation.',
          'Solidarity-funded Krankenkassen cover essential medical treatment, preventive checkups, and paid sick leave (Lohnfortzahlung im Krankheitsfall).',
        ],
        nonExamples: [
          'Assuming German supermarkets stay open 24/7 on Sundays like many U.S. retail chains.',
          'Thinking Feierabend is a loud annual holiday celebrated only once a year.',
          'Assuming paid sick leave counts against a worker\'s annual vacation days in Germany.',
        ],
        misconception: 'Thinking sick days reduce vacation days in Germany; if an employee falls officially ill during scheduled vacation with a doctor\'s note, those sick days are legally restored to vacation.',
        dataRows: [
          ['Feierabend & Sonntagsruhe', 'Protected evening/Sunday boundaries shielding rest and family time', 'Viewing Sunday closures purely as inconvenience'],
          ['Schrebergarten / Wandern', 'Accessible urban garden plots & trails promoting mental well-being', 'Assuming nature leisure requires expensive resorts'],
          ['Krankenkasse (Solidarprinzip)', 'Universal solidarity-based health insurance + paid sick leave', 'Confusing sick leave with personal vacation days'],
        ],
        retrieval: [
          'Explain the cultural values behind «Feierabend» and «Sonntagsruhe» in Germany and Austria.',
          'How do Schrebergärten improve urban quality of life for apartment residents?',
        ],
        transfer: 'Comparing Sunday retail closures (Sonntagsruhe) with 24/7 convenience culture makes an engaging, nuanced FRQ 4 Cultural Comparison.',
        check: {
          prompt: 'Welchen kulturellen Wert schützt die gesetzliche «Sonntagsruhe» mit geschlossenen Geschäften in Deutschland und Österreich?',
          choices: [
            'Gemeinsame Erholung und freie Familienzeit ohne Konsumdruck',
            'Möglichst hohe Umsätze großer Einkaufszentren am Wochenende',
            'Verpflichtende unbezahlte Überstunden in allen Supermärkten',
            'Strenges Ausgehverbot für Spaziergänger in öffentlichen Parks',
          ],
          answerIndex: 0,
          rationale: 'Protected Sunday retail closure prioritizes shared rest, family life, civic leisure, and employee recovery over seven-day commercial shopping convenience.',
        },
      },
      {
        heading: '5.6 Persuasive Argumentation, Passive Voice & Subordinating Syntax',
        keyTerms: ['Nebensatz-Verbendstellung', 'Obwohl / Während / Indem', 'Vorgangspassiv (werden + Partizip II)', 'Einerseits... andererseits', 'Gegenargument'],
        content: 'High-scoring AP German Argumentative Essays (FRQ 2) combine nuanced multi-source synthesis with clean German syntax. Subordinating conjunctions («weil», «obwohl», «damit», «während», «indem») send the conjugated verb strictly to the END of the subordinate clause—and when a subordinate clause opens a sentence, Verb-Second (V2) inversion places the main verb immediately after the comma («Obwohl das Ticket teuer ist, nutzen viele Pendler die Bahn»). Objective academic register also deploys the process passive («werden» + Partizip II: «Neue Radwege werden gebaut») and balanced framing («Einerseits..., andererseits...»; «Zwar..., dennoch...») to engage counterarguments respectfully.',
        examples: [
          'Concessive V2 inversion: «Obwohl viele Bürger anfangs skeptisch waren, hat sich die Fußgängerzone bewährt.»',
          'Instrumental «indem» (by doing X): «Städte senken Emissionen, indem sie den Nahverkehr ausbauen.»',
          'Objective passive: «In der ersten Quelle wird betont, dass mehr Investitionen nötig sind.»',
        ],
        nonExamples: [
          'Placing the conjugated verb second inside an «obwohl» or «weil» clause in formal academic writing.',
          'Forgetting V2 inversion after a fronted subordinate clause («Obwohl es regnet, wir gehen...» -> wrong!).',
          'Summarizing only sources that agree with your thesis while ignoring the opposing viewpoint.',
        ],
        misconception: 'Putting subject before verb after a fronted «weil/obwohl» clause; remember the iron German V2 rule ("Verb-Comma-Verb"): «Weil die Mieten steigen, ziehen viele Familien um.»',
        dataRows: [
          ['Verb-Komma-Verb', 'Subordinate clause first -> main verb immediately after comma', 'Copying English SVO order after fronted clauses'],
          ['indem (by -ing)', 'Links concrete means to outcome with verb at clause end', 'Confusing with temporal «während»'],
          ['Vorgangspassiv', '«Es wird argumentiert, dass...» creates objective essay tone', 'Overusing casual «ich finde halt...»'],
        ],
        retrieval: [
          'Rewrite with correct V2 inversion: «Obwohl die Kosten hoch sind + die Stadt investiert in Solardächer.»',
          'Explain how «Einerseits..., andererseits...» helps synthesize opposing sources in FRQ 2.',
        ],
        transfer: 'Proofread every fronted «weil/obwohl/wenn» sentence in your AP German essay for the "Verb-Comma-Verb" signature.',
        check: {
          prompt: 'Welcher argumentative Satz wendet die deutsche Nebensatz-Wortstellung und Verb-Zweit-Regel vollständig korrekt an?',
          choices: [
            'Obwohl das Projekt teuer ist, verbessert es die Luft',
            'Obwohl das Projekt ist teuer, es verbessert die Luftqualität',
            'Obwohl ist das Projekt teuer, die Luftqualität verbessert es',
            'Obwohl das Projekt teuer ist, die Luftqualität es verbessert',
          ],
          answerIndex: 0,
          rationale: '«Obwohl» sends «ist» to the end of the subordinate clause, and Verb-Second inversion places the main verb «verbessert» directly after the comma ("Verb-Komma-Verb").',
        },
      },
    ],
  },

  // ===================== UNIT 6: ENVIRONMENTAL, POLITICAL, AND SOCIETAL CHALLENGES =====================
  {
    unit: 6,
    summary: 'Analyze Klimaschutz, Mülltrennung and Pfandsystem, Soziale Marktwirtschaft, migration and Fachkräftemangel, democratic institutions, and multi-source editorial synthesis.',
    objective: 'Synthesize complex environmental, economic, and civic sources across the DACH region and Europe in formal academic German.',
    sections: [
      {
        heading: '6.1-6.2 Klimaschutz, Mülltrennung & Circular Economy',
        keyTerms: ['Klimaschutz', 'Mülltrennung', 'Pfandsystem', 'Kreislaufwirtschaft', 'Lebensmittelverschwendung'],
        content: 'Environmental stewardship is deeply woven into everyday DACH routines and national policy. Households sort waste meticulously (Mülltrennung: Biomüll, Papier, Gelber Sack/Verpackungen, Altglas by color, Restmüll), while Germany\'s refundable bottle-deposit scheme (Pfandsystem) achieves over 95% collection rates for beverage containers. Facing accelerating Alpine glacier melt in Austria and Switzerland, droughts in eastern German forests (Waldsterben), and extreme floods, governments pair renewable-energy targets with circular-economy initiatives (Kreislaufwirtschaft), container-reuse laws in dining, and food-sharing apps combating Lebensmittelverschwendung.',
        examples: [
          'Customers return plastic bottles and cans to supermarket Pfandautomaten to recover their €0.25 deposit, keeping streets dramatically cleaner.',
          'Alpine communities in Tirol and Graubünden monitor permafrost thaw threatening mountain trails and infrastructure.',
          'Foodsharing and «Too Good To Go» partnerships rescue unsold bakery loaves and café meals across German and Austrian cities.',
        ],
        nonExamples: [
          'Treating Pfand as a permanent non-refundable sales tax rather than a recoverable deposit.',
          'Assuming Alpine glacier retreat affects only ski resorts and not regional drinking-water rivers.',
          'Throwing glass bottles, paper, and organic food scraps into one unsorted bin in Germany.',
        ],
        misconception: 'Thinking Pfand makes drinks permanently more expensive; returning the empty bottle or can refunds 100% of the deposit immediately.',
        dataRows: [
          ['Pfandsystem', 'Refundable bottle deposit driving >95% container return & recycling', 'Confusing with a non-refundable consumption tax'],
          ['Mülltrennung', 'Color-coded household sorting turning waste into secondary raw materials', 'Assuming sorting happens only at factories'],
          ['Alpengletscher-Schmelze', 'Climate impact threatening hydropower, summer water, and slope stability', 'Limiting concern solely to winter ski tourism'],
        ],
        retrieval: [
          'Explain why Germany\'s Pfandsystem achieves much higher bottle recovery than voluntary curbside recycling alone.',
          'Describe two ecological consequences of Alpine glacier retreat for Austria and Switzerland.',
        ],
        transfer: 'Mülltrennung and Pfandsystem provide crisp, concrete daily-practice evidence for Unit 6 Cultural Comparisons.',
        check: {
          prompt: 'Warum erzielt das deutsche «Pfandsystem» bei Getränkeflaschen eine Rücklaufquote von weit über 90 Prozent?',
          choices: [
            'Rückzahlbarer Geldbetrag motiviert zur sauberen Rückgabe',
            'Strenge Gefängnisstrafen drohen für jede verlorene Plastikflasche',
            'Supermärkte verkaufen Getränke ausschließlich in großen Metallfässern',
            'Leere Flaschen werden automatisch per Post an Fabriken geschickt',
          ],
          answerIndex: 0,
          rationale: 'A modest refundable deposit recovered immediately at supermarket reverse-vending machines creates an effortless financial incentive for clean container return.',
        },
      },
      {
        heading: '6.3 Social Market Economy, Fachkräftemangel & Fair Trade',
        keyTerms: ['Soziale Marktwirtschaft', 'Fachkräftemangel', 'Mindestlohn', 'Fairer Handel', 'Lieferkettengesetz'],
        content: 'Postwar West Germany pioneered the Soziale Marktwirtschaft (Social Market Economy)—combining free-market competition and innovation with social safety nets, collective bargaining (Tarifverträge), worker co-determination (Mitbestimmung), and statutory minimum wages (Mindestlohn). Today, Germany, Austria, and Switzerland confront acute skilled-labor shortages (Fachkräftemangel) driven by demographic aging across healthcare, childcare, renewable installation, and IT. Globally, DACH consumers and lawmakers also debate ethical global supply chains through Fair-Trade labels (Fairer Handel) and Germany\'s Lieferkettengesetz (Supply Chain Due Diligence Act) holding large firms accountable for human rights and environmental standards.',
        examples: [
          'Under German Mitbestimmung, employee representatives sit on supervisory boards of large corporations, fostering long-term stability over short-term layoffs.',
          'The Lieferkettengesetz requires large German firms to audit suppliers against forced labor, child labor, and severe environmental harm.',
          'Hospitals and craft trades actively recruit international apprentices and accelerate diploma recognition to ease Fachkräftemangel.',
        ],
        nonExamples: [
          'Equating Soziale Marktwirtschaft with a state-controlled command economy banning private enterprise.',
          'Assuming Fachkräftemangel means high unemployment with too few jobs available.',
          'Thinking Fairer Handel applies only to luxury jewelry rather than everyday coffee, cocoa, and textiles.',
        ],
        misconception: 'Confusing «Soziale Marktwirtschaft» with socialism; it is explicitly a competitive private market economy balanced by social insurance, labor rights, and anti-monopoly safeguards.',
        dataRows: [
          ['Soziale Marktwirtschaft', 'Free enterprise balanced with social insurance and worker voice', 'Confusing with central state planning'],
          ['Fachkräftemangel', 'Shortage of trained workers due to demographic retirement wave', 'Confusing with mass unemployment'],
          ['Lieferkettengesetz', 'Corporate due-diligence accountability across global supply chains', 'Assuming firms have zero oversight outside Europe'],
        ],
        retrieval: [
          'Define Soziale Marktwirtschaft in one concise sentence highlighting its two balanced halves.',
          'Explain how demographic aging fuels Fachkräftemangel in Germany and Austria.',
        ],
        transfer: 'In Unit 6 economic passages, distinguish between labor shortage (Fachkräftemangel = unfilled jobs) and unemployment (Arbeitslosigkeit = people seeking jobs).',
        check: {
          prompt: 'Welche zwei Grundprinzipien verbindet das wirtschaftliche Leitbild der «Sozialen Marktwirtschaft»?',
          choices: [
            'Freien Wettbewerb und verlässliche soziale Absicherung',
            'Staatliche Planwirtschaft und Verbot privater Unternehmen',
            'Unbegrenzte Deregulierung ohne jedes Arbeits- oder Mietrecht',
            'Vollständige Abschottung vom europäischen und globalen Handel',
          ],
          answerIndex: 0,
          rationale: 'The Social Market Economy combines competitive private enterprise and innovation with robust social protection, collective bargaining, and market regulation.',
        },
      },
      {
        heading: '6.4-6.5 Migration, Democratic Institutions & Press Freedom',
        keyTerms: ['Integrationskurs', 'Föderalismus', 'Grundgesetz', 'Direkte Demokratie (Schweiz)', 'Pressefreiheit'],
        content: 'Civic life across Germany, Austria, and Switzerland rests on strong federal democratic institutions. Germany\'s Grundgesetz (Basic Law, 1949) opens with Article 1 («Die Würde des Menschen ist unantastbar») and distributes power across sixteen federal states (Bundesländer) and a proportional Bundestag requiring coalition governments. Switzerland practices direct democracy (Direkte Demokratie), letting citizens vote several times yearly on referendums and popular initiatives (Volksinitiativen). Across the DACH region, public broadcasters (ARD, ZDF, ORF, SRF) funded independently of commercial advertisers safeguard press plurality alongside private newspapers, while subsidized Integrationskurse teach newcomers German language and civic orientation.',
        examples: [
          'Because proportional representation rarely gives one party an absolute majority, German and Austrian parties negotiate written coalition agreements (Koalitionsverträge).',
          'Swiss citizens collect 100,000 signatures to place a constitutional Volksinitiative directly on a nationwide ballot.',
          'Federal Integrationskurse combine intensive B1 German instruction with an «Orientierungskurs» covering history, law, and democratic values.',
        ],
        nonExamples: [
          'Assuming Germany has a two-party winner-take-all parliamentary system.',
          'Confusing German public broadcasters (öffentlich-rechtlicher Rundfunk) with state-censored propaganda channels.',
          'Assuming Swiss voters go to the polls only once every four years.',
        ],
        misconception: 'Thinking coalition governments signal political collapse; in proportional DACH parliamentary democracies, multi-party coalitions are the normal, expected mechanism of consensus governance.',
        dataRows: [
          ['Grundgesetz & Föderalismus', 'Constitutional human-dignity guarantee + 16 Bundesländer autonomy', 'Assuming Berlin controls every local school directly'],
          ['Schweizer Volksinitiative', 'Citizens place binding proposals directly on national ballots', 'Confusing with purely representative voting'],
          ['Integrationskurs', 'Language (B1) + civic orientation supporting newcomer autonomy', 'Viewing language classes as punitive hurdles'],
        ],
        retrieval: [
          'Why are multi-party coalition governments standard in Germany and Austria?',
          'Contrast Switzerland\'s direct democracy with representative parliamentary systems.',
        ],
        transfer: 'Notice how «Föderalismus» explains why German school calendars, Abitur rules, and Kita policies vary across the sixteen Bundesländer.',
        check: {
          prompt: 'Welches politische Recht zeichnet die «direkte Demokratie» in der Schweiz besonders aus?',
          choices: [
            'Bürger stimmen per Volksinitiative direkt über Sachfragen ab',
            'Ein einzelner Präsident ernennt alle Bürgermeister ohne Wahlen',
            'Politische Parteien sind im eidgenössischen Parlament verboten',
            'Wahlen finden grundsätzlich nur einmal alle zwanzig Jahre statt',
          ],
          answerIndex: 0,
          rationale: 'Swiss direct democracy enables citizens to trigger binding referendums and constitutional Volksinitiativen multiple times each year alongside parliamentary elections.',
        },
      },
      {
        heading: '6.6 Multi-Source Synthesis & Diplomatic/Editorial Register',
        keyTerms: ['Quellensynthese', 'Stellungnahme', 'Differenzierte These', 'Konjunktiv I / Quellenangabe', 'Schlussfolgerung'],
        content: 'Top-band AP German Argumentative Essays (FRQ 2) synthesize all three provided sources (print article, quantitative chart/table, and audio report) into a unified, original thesis—never summarizing Source 1, Source 2, and Source 3 in three disconnected paragraphs. Strong writers embed smooth academic attributions («Laut der zweiten Quelle...», «Während Quelle 1 betont, dass..., zeigt die Grafik in Quelle 2...»), reconcile statistical caveats with qualitative perspectives, acknowledge a genuine counterargument fairly, and close with a forward-looking, nuanced conclusion in formal editorial German.',
        examples: [
          'Cross-source synthesis sentence: «Obwohl Quelle 1 die hohen Kosten der Verkehrswende kritisiert, belegt die Statistik in Quelle 2 einen klaren Rückgang der Emissionen durch den Ausbau des ÖPNV.»',
          'Balanced thesis: «Ein verpflichtendes Gesellschaftsjahr stärkt zwar den Zusammenhalt, sollte jedoch flexibel gestaltet und fair vergütet werden.»',
          'Formal conclusion: «Zusammenfassend lässt sich festhalten, dass nur ein Zusammenspiel aus staatlicher Förderung und bürgerschaftlichem Engagement langfristig überzeugt.»',
        ],
        nonExamples: [
          'Organizing the essay mechanically as "Paragraph 1 = Source 1, Paragraph 2 = Source 2, Paragraph 3 = Source 3" with no cross-source dialogue.',
          'Omitting one of the three official sources (which immediately caps the rubric score).',
          'Using casual spoken filler («Also ich finde das irgendwie voll krass...») inside a formal argumentative essay.',
        ],
        misconception: 'Thinking citing all three sources means writing three separate summaries; true synthesis places at least two sources into dialogue inside the same thematic paragraph to advance YOUR argument.',
        dataRows: [
          ['3-Quellen-Pflicht', 'Integrate ALL 3 sources (article + chart + audio) explicitly', 'Leaving out the chart or audio source'],
          ['Ideen-statt-Quellen-Aufbau', 'Organize body paragraphs by arguments, conversing across sources', 'Writing mechanical source-by-source summaries'],
          ['Gehobener Stil', 'Use «Laut Quelle 2», «Während...», «Demzufolge», formal register', 'Using slang or sweeping absolute claims'],
        ],
        retrieval: [
          'Write one synthesis sentence putting a pro-policy article (Source 1) and a cost-concern chart (Source 2) into explicit dialogue.',
          'List three formal German attribution phrases suitable for FRQ 2.',
        ],
        transfer: 'Before finishing FRQ 2, verify all three checkboxes: (1) Clear nuanced thesis, (2) All 3 sources explicitly cited in dialogue, and (3) One fair counterargument addressed.',
        check: {
          prompt: 'Welche Struktur führt beim AP-German-Argumentationsaufsatz (FRQ 2) zur überzeugendsten Quellensynthese?',
          choices: [
            'Thematische Absätze, die mehrere Quellen vergleichend verknüpfen',
            'Drei getrennte Zusammenfassungen ohne eigene Stellungnahme',
            'Vollständiger Verzicht auf die Grafik, um Zeit beim Schreiben zu sparen',
            'Umgangssprachliche persönliche Geschichten ohne Quellenangaben',
          ],
          answerIndex: 0,
          rationale: 'Organizing paragraphs around argumentative points that weave multiple sources into comparison and counterargument produces authentic synthesis rather than disconnected summaries.',
        },
      },
    ],
  },
];

function buildGermanDiagrams(chapters) {
  const diagramSpecs = [
    {
      unit: 1,
      title: 'Unit 1 Concept Flow: DACH Family Structures, Vereinskultur & Register',
      caption: 'Four-stage conceptual flow linking evolving households, community Vereine/Ehrenamt, family policy, and formal/informal register.',
      altText: 'Four-node flow diagram: Modern Households & Mehrgenerationenhäuser -> Vereinskultur & Ehrenamt -> Elternzeit & Traditions -> Sie vs. du Register Mastery.',
      nodes: [
        { id: 'n1', label: '1. Modern Households', detail: 'Patchworkfamilien, WGs, and Mehrgenerationenhäuser.' },
        { id: 'n2', label: '2. Vereinskultur & Ehrenamt', detail: 'Sportvereine, Freiwillige Feuerwehr, and FSJ civic service.' },
        { id: 'n3', label: '3. Policy & Customs', detail: 'Elterngeld/Partnermonate, Kita debates, Schultüte, Kaffee und Kuchen.' },
        { id: 'n4', label: '4. Register & Cognates', detail: 'Sie vs. du precision, Konjunktiv II courtesy, and Falsche Freunde.' },
      ],
    },
    {
      unit: 2,
      title: 'Unit 2 Concept Flow: Pluricentric German, Memory & Multicultural Identity',
      caption: 'Conceptual progression linking DACH linguistic diversity, historical Erinnerungskultur, migration heritage, and compound decoding.',
      altText: 'Four-node flow diagram: Pluricentric DACH Varieties -> Anglizismen & Gendern Debates -> Erinnerungskultur & Migration -> Komposita & Modalpartikeln.',
      nodes: [
        { id: 'n1', label: '1. Pluricentric DACH', detail: 'Hochdeutsch, Austrian standards, and Swiss Mundart diglossia.' },
        { id: 'n2', label: '2. Language Debates', detail: 'Scheinanglizismen (Handy), Gendern, and minority languages.' },
        { id: 'n3', label: '3. Memory & Diversity', detail: 'Stolpersteine, 1990 Reunification, and Gastarbeiter heritage.' },
        { id: 'n4', label: '4. Pragmatic Decoding', detail: 'Right-to-left Komposita, Modalpartikeln, and Redewendungen.' },
      ],
    },
    {
      unit: 3,
      title: 'Unit 3 Concept Flow: Bauhaus, Kulturförderung & Evaluative Critique',
      caption: 'Aesthetic framework connecting architecture, book/theater policy, musical traditions, and Konjunktiv I journalistic nuance.',
      altText: 'Four-node flow diagram: Bauhaus & Denkmalschutz -> Buchpreisbindung & Literature -> Stadttheater & Kaffeehauskultur -> Konjunktiv I & Nuanced Critique.',
      nodes: [
        { id: 'n1', label: '1. Architecture & Space', detail: 'Bauhaus functionalism, Denkmalschutz, and Reichstag dome.' },
        { id: 'n2', label: '2. Literary Ecosystem', detail: 'Buchpreisbindung, Leipzig/Frankfurt fairs, modern voices.' },
        { id: 'n3', label: '3. Stage, Film & Music', detail: 'Public Stadttheater, Berlinale, Wiener Kaffeehauskultur.' },
        { id: 'n4', label: '4. Evaluative Language', detail: 'Konjunktiv I indirect speech and «Zwar..., dennoch...» tone.' },
      ],
    },
    {
      unit: 4,
      title: 'Unit 4 Concept Flow: Datenschutz, Innovation, Ethics & Data Literacy',
      caption: 'Technological pipeline linking privacy values, digital health, Industrie 4.0 ethics, Energiewende mobility, and statistical connectors.',
      altText: 'Four-node flow diagram: Datenschutz & Media Literacy -> ePA & Medical Research -> KI & Ethikrat Guardrails -> Energiewende & Chart Connectors.',
      nodes: [
        { id: 'n1', label: '1. Privacy & Digital Access', detail: 'Historical Datenschutz/DSGVO roots and Digitalpakt Schule.' },
        { id: 'n2', label: '2. Health & Science', detail: 'ePA, Videosprechstunde, Max-Planck and Fraunhofer networks.' },
        { id: 'n3', label: '3. KI & Industrie 4.0', detail: 'Deutscher Ethikrat, EU-KI-Verordnung, and Weiterbildung.' },
        { id: 'n4', label: '4. Mobility & Charts', detail: 'Energiewende, Deutschlandticket/SBB, and «auf vs. um» stats.' },
      ],
    },
    {
      unit: 5,
      title: 'Unit 5 Concept Flow: Education, Livable Cities, Well-Being & Persuasive Syntax',
      caption: 'Quality-of-life framework linking Duale Ausbildung, Vienna housing, culinary craft, Feierabend rest, and Verb-Comma-Verb essays.',
      altText: 'Four-node flow diagram: Duale Ausbildung & Free Tuition -> Gemeindebau & Brotkultur -> Feierabend & Krankenkasse -> V2 Persuasive Syntax.',
      nodes: [
        { id: 'n1', label: '1. Education Pathways', detail: 'Duale Ausbildung apprenticeships and tuition-free universities.' },
        { id: 'n2', label: '2. Housing & Gastronomy', detail: 'Wiener Gemeindebau, Mietrecht, Brotkultur, and Bio markets.' },
        { id: 'n3', label: '3. Rest & Health Care', detail: 'Feierabend, Sonntagsruhe, Schrebergärten, and Krankenkassen.' },
        { id: 'n4', label: '4. Persuasive Grammar', detail: 'Verb-Komma-Verb inversion, passive voice, and concessions.' },
      ],
    },
    {
      unit: 6,
      title: 'Unit 6 Concept Flow: Klimaschutz, Social Market, Democracy & Synthesis',
      caption: 'Global-challenges arc connecting Pfand/circularity, Soziale Marktwirtschaft, federalism/direct democracy, and 3-source FRQ 2 synthesis.',
      altText: 'Four-node flow diagram: Klimaschutz & Pfandsystem -> Soziale Marktwirtschaft -> Föderalismus & Direct Democracy -> 3-Source Academic Synthesis.',
      nodes: [
        { id: 'n1', label: '1. Ecological Transition', detail: 'Mülltrennung, Pfandsystem (>95%), and Alpine glacier action.' },
        { id: 'n2', label: '2. Economic Balance', detail: 'Soziale Marktwirtschaft, Fachkräftemangel, and Lieferkettengesetz.' },
        { id: 'n3', label: '3. Democratic Institutions', detail: 'Grundgesetz, Bundesländer, Swiss Volksinitiative, Integrationskurse.' },
        { id: 'n4', label: '4. Multi-Source Synthesis', detail: 'Weaving article, chart, and audio into cohesive editorial prose.' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  for (const spec of diagramSpecs) {
    const ch = chapters[spec.unit - 1];
    const u = GERMAN_UNITS[spec.unit - 1];
    const diagramId = `ap-de-diag-${String(spec.unit).padStart(2, '0')}`;
    const edges = [
      { from: 'n1', to: 'n2', label: 'shapes' },
      { from: 'n2', to: 'n3', label: 'connects to' },
      { from: 'n3', to: 'n4', label: 'expressed via' },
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
      id: `ap-de-diag-place-${String(spec.unit).padStart(2, '0')}`,
      diagramId,
      chapterId: ch.id,
      sectionId: ch.sections[0].id,
      placement: 'after-section-intro',
    });
  }
  return { diagrams, diagramPlacements };
}

module.exports = { GERMAN_CHAPTER_SPECS, buildGermanDiagrams };

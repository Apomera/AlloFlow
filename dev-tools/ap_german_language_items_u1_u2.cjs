#!/usr/bin/env node
'use strict';

// 74 Original Text-Accessible UTF-8 AP German Language & Culture Items:
// Unit 1 (37 items: 1.1..1.5=6, 1.6=7) & Unit 2 (37 items: 2.1..2.5=6, 2.6=7).
// Clean UTF-8 German orthography (ä ö ü Ä Ö Ü ß), concise balanced choices, 0 mojibake.

const GERMAN_ITEMS_U1_U2 = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES (37 items) =====================
  // Topic 1.1 (6 items): Evolving Family Structures and Living Arrangements in the DACH Region
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «In deutschen Großstädten wie Berlin, Hamburg und München wachsen heute deutlich mehr Kinder in Patchworkfamilien oder bei Alleinerziehenden auf als noch vor vierzig Jahren.» Was zeigt dieser Befund vor allem?',
    answer: 'Die zunehmende Vielfalt moderner Familienformen',
    distractors: [
      'Das gesetzliche Verbot klassischer Eheschließungen im Standesamt',
      'Den vollständigen Rückgang aller Haushalte mit jungen Kindern',
      'Die Rückkehr zu einem einheitlichen Familienbild des neunzehnten Jahrhunderts',
    ],
    rationale: 'Highlighting growth in blended families («Patchworkfamilien») and single-parent households («Alleinerziehende») demonstrates that German family structures have diversified significantly over four decades.',
    wrongReasons: [
      'Civil marriage remains fully legal and widely practiced across Germany alongside newer family forms.',
      'Blended and single-parent households specifically include children rather than eliminating families with children.',
      'Rising household diversity represents modern evolution, the exact opposite of a uniform nineteenth-century model.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Studentenleben): «Viele deutsche Studierende ziehen nach dem Abitur nicht in ein einzelnes Wohnheimzimmer, sondern gründen eine Wohngemeinschaft (WG), um Miete zu sparen und soziale Kontakte zu pflegen.» Welchen kulturellen Wert spiegelt die WG wider?',
    answer: 'Selbstständigkeit verbunden mit gemeinschaftlichem Alltag',
    distractors: [
      'Die Verpflichtung, bis zum dreißigsten Lebensjahr bei den Eltern zu bleiben',
      'Den Wunsch nach vollständiger sozialer Isolation während des Studiums',
      'Das Verbot für junge Erwachsene, eigene Mietverträge zu unterschreiben',
    ],
    rationale: 'Shared student apartments («Wohngemeinschaften / WGs») blend young-adult independence after the Abitur with affordable rent and daily communal living.',
    wrongReasons: [
      'Moving into a WG right after secondary school fosters independence rather than requiring living at home until thirty.',
      'Sharing a kitchen and living space builds close friendships rather than promoting social isolation.',
      'University students routinely co-sign standard German apartment leases when forming shared flats.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Statistik (Statistisches Bundesamt, beschrieben): Anteil der Einpersonenhaushalte in Deutschland — 1991: 33,6 %; 2010: 40,2 %; 2024: 41,1 %. Welche Aussage stimmt exakt mit diesen Daten überein?',
    answer: 'Der Anteil von Single-Haushalten wuchs seit 1991 deutlich',
    distractors: [
      'Mehr als die Hälfte aller deutschen Haushalte besteht aus einer Einzelperson',
      'Die Zahl der Einpersonenhaushalte ist seit 1991 stetig gesunken',
      'Zwischen 2010 und 2024 stieg der Anteil um volle zwanzig Prozentpunkte',
    ],
    rationale: 'Single-person households climbed 7.5 percentage points from 33.6% in 1991 to 41.1% in 2024, confirming substantial growth while staying below 50%.',
    wrongReasons: [
      'At 41.1%, single-person households remain clearly below the 50% halfway mark rather than exceeding half.',
      'The share rose from 33.6% to 40.2% to 41.1% rather than declining since 1991.',
      'Between 2010 and 2024 the share edged up by 0.9 percentage points, not twenty full points.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Österreich): «Seit der Öffnung der Ehe für alle im Jahr 2019 genießen gleichgeschlechtliche Paare in Österreich dieselben rechtlichen Familien- und Adoptionsrechte wie andere Ehepaare.» Welche gesellschaftliche Entwicklung zeigt sich hier?',
    answer: 'Die rechtliche Gleichstellung vielfältiger Partnerschaften',
    distractors: [
      'Die Abschaffung der bürgerlichen Eheschließung in ganz Österreich',
      'Die Beschränkung des Adoptionsrechts auf kinderlose Großeltern',
      'Das Verbot unverheirateter Lebensgemeinschaften im österreichischen Recht',
    ],
    rationale: 'Extending equal marriage and adoption rights to same-sex couples illustrates Austria\'s legal recognition of diverse modern family constellations.',
    wrongReasons: [
      'Marriage equality broadened access to civil marriage rather than abolishing marriage in Austria.',
      'The reform expanded adoption rights equally to married couples rather than restricting adoption to grandparents.',
      'Unmarried partnerships remain completely legal in Austria alongside civil marriage.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In einem Zeitungsbericht über die Schweiz heißt es: «Immer mehr Familien entscheiden sich für gemeinschaftliche Wohnbaugenossenschaften mit geteilten Waschküchen, Gästezimmern und Spielhöfen.» Welchen Hauptvorteil bietet diese Wohnform?',
    answer: 'Bezahlbare Wohnfläche und lebendige Nachbarschaft',
    distractors: [
      'Verpflichtender Verkauf privater Möbel vor dem Einzug ins Haus',
      'Abschaffung aller Spielplätze zugunsten großer privater Garagen',
      'Verdoppelung der monatlichen Mietkosten für junge Familien mit Kindern',
    ],
    rationale: 'Swiss housing cooperatives («Wohnbaugenossenschaften») keep rents affordable and strengthen neighborly ties by sharing guest rooms, laundry spaces, and child-friendly courtyards.',
    wrongReasons: [
      'Cooperative residents furnish their private apartments freely while sharing common facilities with neighbors.',
      'The excerpt explicitly notes shared play courtyards («Spielhöfe») rather than replacing them with garages.',
      'Nonprofit cooperatives operate on cost-rent principles specifically to keep family housing affordable.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Kommentar einer Soziologin: «Wer den Wandel der Familienmodelle pauschal als Zerfall beklagt, übersieht, dass Vertrauen und gegenseitige Fürsorge heute in vielfältigen Formen weiterleben.» Welche Haltung vertritt die Autorin?',
    answer: 'Veränderte Formen schwächen familiären Zusammenhalt nicht automatisch',
    distractors: [
      'Moderne Lebensformen zerstören zwangsläufig jede emotionale Bindung',
      'Nur traditionelle Großfamilien können Kindern Vertrauen vermitteln',
      'Soziologische Studien belegen das vollständige Ende der Familie',
    ],
    rationale: 'Rejecting blanket decline narratives («pauschal als Zerfall»), the sociologist affirms that trust and mutual care endure vibrantly across diverse contemporary family forms.',
    wrongReasons: [
      'The author directly counters alarmist claims that changing structures destroy emotional family bonds.',
      'She stresses that care and trust flourish across multiple modern arrangements beyond one traditional mold.',
      'Rather than predicting family extinction, she highlights enduring emotional solidarity in evolving households.',
    ],
  },

  // Topic 1.2 (6 items): Intergenerational Living (Mehrgenerationenhäuser) and Eldercare
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «In über 530 bundesweit geförderten Mehrgenerationenhäusern treffen sich Kleinkinder, Berufstätige und Senioren zum gemeinsamen Mittagessen, zur Hausaufgabenhilfe oder im Reparaturcafé.» Welche Aufgabe erfüllen diese Häuser?',
    answer: 'Den täglichen Austausch zwischen Jung und Alt stärken',
    distractors: [
      'Senioren räumlich von Kindern und Jugendlichen streng zu trennen',
      'Nur bezahlte Nachhilfekurse für Gymnasiasten anzubieten',
      'Alte Wohnhäuser ohne soziale Programme in Büros umzuwandeln',
    ],
    rationale: 'Germany\'s federally supported «Mehrgenerationenhäuser» foster daily cross-generational encounters through shared lunches, homework mentoring, and community repair cafés.',
    wrongReasons: [
      'The core mission is intentionally uniting young and old under one roof rather than segregating age groups.',
      'These centers offer open meals, repair cafés, and social meetings far beyond paid tutoring alone.',
      'They operate as lively public neighborhood hubs rather than commercial office conversions.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Bericht aus München: «Im Programm "Wohnen für Hilfe" überlässt Frau Keller (78) einem Biologiestudenten ein günstiges Zimmer; dafür erledigt er Wocheneinkäufe und hilft ihr bei Handy-Fragen.» Welches Prinzip trägt diese Initiative?',
    answer: 'Gegenseitige Solidarität zum Nutzen beider Generationen',
    distractors: [
      'Einseitige finanzielle Ausbeutung älterer Wohnungseigentümerinnen',
      'Verpflichtung von Studierenden zu ausgebildeter medizinischer Pflege',
      'Ersatz aller staatlichen Renten durch private Nachbarschaftshilfe',
    ],
    rationale: '«Wohnen für Hilfe» rests on mutual reciprocity: seniors gain everyday assistance and companionship while students gain affordable housing in expensive university cities.',
    wrongReasons: [
      'Both participants enter voluntarily under transparent guidelines that safeguard seniors and students equally.',
      'Guidelines explicitly limit student help to everyday chores and companionship rather than licensed nursing care.',
      'The program supplements daily community life without replacing Germany\'s statutory pension system.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug: «Weil die geburtenstarken Jahrgänge bald in Rente gehen, diskutiert Deutschland intensiv über den Generationenvertrag und die langfristige Finanzierung der Pflegeversicherung.» Welcher Grund löst diese Debatte aus?',
    answer: 'Die Alterung der Bevölkerung belastet Renten- und Pflegekassen',
    distractors: [
      'Der plötzliche Wegfall aller älteren Bürger aus den deutschen Städten',
      'Ein rapider Geburtenboom, der die Pflegeheime sofort überflüssig macht',
      'Die vollständige Abschaffung der gesetzlichen Krankenversicherung',
    ],
    rationale: 'As the large baby-boom cohorts retire, fewer working-age contributors support more retirees—straining the pay-as-you-go «Generationenvertrag» and long-term care insurance.',
    wrongReasons: [
      'Demographic aging reflects growing numbers of older residents living longer, not their disappearance.',
      'Lower historical birth rates alongside retiring baby boomers—not a baby boom—drive the funding pressure.',
      'Public health and long-term care insurance remain intact while lawmakers debate sustainable financing.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Interview mit einem Rentner in Wien: «Meine Enkel bringen mir bei, wie man Online-Fahrkarten kauft, und ich zeige ihnen am Sonntag das alte Familienrezept für Apfelstrudel.» Welche Perspektive vermittelt der Sprecher?',
    answer: 'Jede Generation besitzt wertvolles Wissen zum Weitergeben',
    distractors: [
      'Großeltern können moderne digitale Werkzeuge grundsätzlich nicht erlernen',
      'Junge Menschen zeigen keinerlei Interesse an familiären Traditionen',
      'Beide Generationen finden im Alltag kaum noch gemeinsame Gesprächsthemen',
    ],
    rationale: 'Exchanging digital transit skills for traditional strudel baking portrays intergenerational learning as a warm two-way street honoring both modern fluency and culinary heritage.',
    wrongReasons: [
      'The grandfather actively learns online ticketing from his grandchildren rather than rejecting digital tools.',
      'Learning the family strudel recipe shows enthusiastic youth engagement with generational culinary heritage.',
      'Sunday cooking and tech coaching illustrate rich shared everyday connection between generations.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In einem Artikel über Altersvorsorge steht: «Viele Senioren wünschen sich den Grundsatz "ambulant vor stationär", um möglichst lange selbstständig in den eigenen vier Wänden zu bleiben.» Was bedeutet «ambulant vor stationär»?',
    answer: 'Unterstützung zu Hause statt frühem Umzug ins Pflegeheim',
    distractors: [
      'Verpflichtender Umzug in ein Krankenhaus ab dem siebzigsten Geburtstag',
      'Verbot mobiler Pflegedienste in ländlichen Gemeinden und Dörfern',
      'Ersetzung aller Ärzte durch ehrenamtliche Nachbarn ohne Ausbildung',
    ],
    rationale: '«Ambulant vor stationär» prioritizes home-based outpatient nursing and accessible apartment modifications so seniors can live autonomously in their own homes («in den eigenen vier Wänden») as long as possible.',
    wrongReasons: [
      'The principle avoids unnecessary residential institutionalization rather than mandating hospital moves at seventy.',
      'Mobile home-care nursing services («ambulante Pflegedienste») are the core engine enabling aging in place.',
      'Professional trained outpatient caregivers deliver home nursing rather than replacing doctors with untrained neighbors.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Auszug aus einer Studie (Schweiz): «Rund 60 Prozent der familiären Pflege älterer Angehöriger übernehmen weiterhin Frauen, was oft zu verkürzten Arbeitszeiten und geringeren späteren Renten führt.» Welche strukturelle Spannung wird sichtbar?',
    answer: 'Unbezahlte Familienpflege benachteiligt häufig weibliche Erwerbsbiografien',
    distractors: [
      'Männer übernehmen bereits die klare Mehrheit aller unbezahlten Pflegeaufgaben',
      'Familiäre Pflege erhöht automatisch die spätere Altersrente der Pflegenden',
      'Schweizer Familien nehmen niemals Unterstützung bei der Betreuung an',
    ],
    rationale: 'Because women disproportionately shoulder unpaid eldercare, cutting paid work hours creates a downstream pension penalty—exposing a gendered structural tension between family care and financial security.',
    wrongReasons: [
      'The study explicitly reports women still perform roughly 60% of family eldercare rather than men.',
      'Reduced paid work hours lower pension contributions rather than automatically boosting future retirement income.',
      'The excerpt highlights unpaid care burdens without claiming Swiss households refuse external support services.',
    ],
  },

  // Topic 1.3 (6 items): Civic Engagement, Vereinskultur (Club Culture), and Volunteering (Ehrenamt)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Über 600.000 eingetragene Vereine (e.V.) prägen den Alltag in Deutschland — vom Fußballklub über den Musikverein bis zum Naturschutzbund — und leben vor allem vom Ehrenamt.» Was bedeutet «Ehrenamt»?',
    answer: 'Freiwillige, unbezahlte Tätigkeit für das Gemeinwohl',
    distractors: [
      'Ein hochbezahltes Ministeramt in der Berliner Bundesregierung',
      'Eine verpflichtende Strafarbeit nach Verkehrsverstößen im Straßenverkehr',
      'Eine geschlossene Wirtschaftsvereinigung ausschließlich für Großkonzerne',
    ],
    rationale: '«Das Ehrenamt» denotes unpaid voluntary civic service that sustains Germany\'s dense network of over 600,000 sports, music, cultural, and environmental clubs.',
    wrongReasons: [
      'An honorary civic office is unpaid community volunteering rather than a salaried federal cabinet ministry.',
      'Volunteers participate freely out of civic commitment rather than serving court-ordered traffic penalties.',
      'Registered nonprofit clubs («e.V.») welcome ordinary local residents across sports, arts, and nature.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Reportage aus Tirol (Österreich): «In kleineren Dörfern übernimmt die Freiwillige Feuerwehr nicht nur Brandeinsätze und Hochwasserhilfe, sondern organisiert auch Dorffeste und Jugendgruppen.» Welche doppelte Bedeutung hat sie?',
    answer: 'Katastrophenschutz und sozialer Mittelpunkt der Dorfgemeinschaft',
    distractors: [
      'Reine Tourismuswerbung ohne praktische Sicherheitsaufgaben im Ort',
      'Verbot jeglicher Jugendarbeit in österreichischen Alpengemeinden',
      'Privatisierung aller Notdienste durch ausländische Sicherheitsfirmen',
    ],
    rationale: 'Volunteer fire brigades («Freiwillige Feuerwehr») in Austria and rural Germany combine vital emergency protection with organizing village festivals and youth mentoring, anchoring local social cohesion.',
    wrongReasons: [
      'Firefighting and flood rescue are core life-safety duties, far beyond mere tourist promotion.',
      'The report explicitly highlights active youth brigades («Jugendgruppen») nurturing the next generation of volunteers.',
      'Community volunteers operate locally in public service rather than outsourcing safety to foreign firms.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Nach dem Abitur entscheiden sich viele Jugendliche für ein Freiwilliges Soziales Jahr (FSJ) in einer Kita, einem Krankenhaus oder einer Kulturstätte, bevor sie ein Studium beginnen.» Welchen Nutzen bringt ein FSJ?',
    answer: 'Berufsorientierung und praktische Erfahrung im sozialen Dienst',
    distractors: [
      'Sofortiger Erwerb eines vollständigen medizinischen Doktortitels',
      'Befreiung von allen zukünftigen Prüfungen an deutschen Universitäten',
      'Einbezug in einen verpflichtenden zweijährigen Militärdienst',
    ],
    rationale: 'A 12-month «Freiwilliges Soziales Jahr» gives school graduates structured hands-on experience in schools, clinics, or arts venues, building career clarity and civic responsibility.',
    wrongReasons: [
      'An FSJ is an entry-level service gap year rather than an accredited medical doctorate program.',
      'University degree programs still require completing all standard coursework and examinations after an FSJ.',
      'The FSJ is explicitly voluntary («freiwillig») civic service rather than mandatory military conscription.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Im Artikel über Sportvereine heißt es: «Ohne ehrenamtliche Trainerinnen und Trainer wären die Jahresbeiträge für Familien kaum noch erschwinglich.» Was bedeutet das Adjektiv «erschwinglich» im Kontext?',
    answer: 'Finanziell bezahlbar für normale Haushalte',
    distractors: [
      'Körperlich extrem anstrengend für junge Sportlerinnen',
      'Rechtlich verboten durch kommunale Vereinsvorschriften',
      'Geografisch weit entfernt vom eigenen Wohnviertel',
    ],
    rationale: '«Erschwinglich» means affordable—volunteer coaching keeps annual Sportverein membership dues low enough for ordinary families to join.',
    wrongReasons: [
      'The word refers to monetary affordability of annual dues («Jahresbeiträge»), not physical workout intensity.',
      'Low-cost community club dues are encouraged by municipalities rather than prohibited by club bylaws.',
      '«Erschwinglich» describes price affordability rather than physical distance to neighborhood sports fields.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Integrationsbericht): «In vielen Städten erweisen sich lokale Sport- und Musikvereine als wirksame Brückenbauer, weil Neuzugewanderte dort im gemeinsamen Training rasch Sprache und Nachbarn kennenlernen.» Welche Funktion betonen Forscher hier?',
    answer: 'Alltagsnahe soziale Integration durch gemeinsame Freizeitaktivitäten',
    distractors: [
      'Strenge Ausgrenzung von Menschen ohne deutsche Staatsbürgerschaft',
      'Ersetzung aller staatlichen Sprachkurse durch reine Fußballspiele',
      'Beschränkung der Vereinsmitgliedschaft auf Personen über sechzig Jahre',
    ],
    rationale: 'Shared rehearsals and team practices act as organic «Brückenbauer» (bridge-builders), helping newcomers practice everyday German and form neighborhood friendships naturally.',
    wrongReasons: [
      'Calling clubs effective bridge-builders affirms welcoming inclusion rather than excluding non-citizens.',
      'Clubs complement formal language classes through informal everyday practice rather than replacing courses.',
      'Local sports and music clubs welcome children, youth, and adults across all age groups.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «Zwar engagieren sich heute genauso viele junge Menschen gesellschaftlich wie früher, jedoch bevorzugen sie flexible Projektarbeit statt fester jahrzehntelanger Vorstandsposten im klassischen Verein.» Welcher Wandel wird beschrieben?',
    answer: 'Bürgerschaftliches Engagement verlagert sich zu flexibleren Formen',
    distractors: [
      'Die junge Generation lehnt jede Form von Freiwilligenarbeit ab',
      'Klassische Vorstandsämter werden gesetzlich an Jugendliche vergeben',
      'Zeitlich begrenzte Projekte erreichen deutlich weniger Teilnehmer als früher',
    ],
    rationale: 'Using contrastive «Zwar..., jedoch...», the passage notes youth civic commitment remains strong while shifting from lifelong formal club-board duties toward flexible project-based volunteering.',
    wrongReasons: [
      'The opening clause explicitly confirms just as many young people engage civically today as before.',
      'Younger volunteers are choosing flexible projects rather than being legally forced onto traditional club boards.',
      'Project-based volunteering attracts strong youth turnout precisely because it fits modern flexible schedules.',
    ],
  },

  // Topic 1.4 (6 items): Family Customs, Regional Holidays, and Community Celebrations
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Am ersten Schultag tragen sechsjährige Kinder in Deutschland stolz eine bunt gefüllte Schultüte zur Einschulungsfeier, umgeben von Eltern und Großeltern.» Welchen Anlass feiert dieser Brauch?',
    answer: 'Den festlichen Übergang vom Kindergarten in die Grundschule',
    distractors: [
      'Den erfolgreichen Abschluss des Abiturs vor dem Universitätsbeginn',
      'Die erste bestandene Führerscheinprüfung im Alter von achtzehn Jahren',
      'Den Abschied einer ganzen Schulklasse am Ende der Sommerferien',
    ],
    rationale: 'The «Schultüte» (Zuckertüte) celebrates «Einschulung»—a child\'s joyful milestone entering first grade in elementary school surrounded by extended family.',
    wrongReasons: [
      'The Abitur occurs around age 18–19 at the end of Gymnasium rather than at age six.',
      'Driver\'s licenses are earned in late adolescence, unrelated to six-year-olds entering primary school.',
      'Einschulung specifically honors first graders starting school rather than older classes departing for vacation.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Kulturporträt: «Am Sonntagnachmittag versammeln sich viele Familien zu "Kaffee und Kuchen" — ein entschleunigtes Ritual, bei dem Gespräche wichtiger sind als Eile.» Welcher kulturelle Wert steht im Mittelpunkt?',
    answer: 'Bewusst gepflegte familiäre Gemütlichkeit ohne Zeitdruck',
    distractors: [
      'Möglichst rasche Nahrungsaufnahme vor dem sonntäglichen Bürotermin',
      'Strenge Trennung zwischen Kindern und älteren Familienmitgliedern',
      'Verzicht auf jede Unterhaltung während des gemeinsamen Essens',
    ],
    rationale: 'Sunday «Kaffee und Kuchen» embodies «Entschleunigung» (slowing down) and «Gemütlichkeit», prioritizing unhurried multi-generational conversation over haste.',
    wrongReasons: [
      'Sunday afternoon gatherings intentionally reject workweek rush and Sunday office schedules.',
      'Grandparents, parents, and children gather warmly around the same table for Sunday cake.',
      'The excerpt explicitly notes that conversation outweighs haste during this cherished weekend ritual.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Rheinland und Süddeutschland): «Ob Karneval in Köln, Fasching in München oder Fasnacht in Basel — vor Beginn der Fastenzeit verwandeln Umzüge, Musik und satirische Reden ganze Innenstädte.» Was verbindet diese regionalen Feste?',
    answer: 'Traditionelle närrische Bräuche mit Musik und Gesellschaftssatire',
    distractors: [
      'Stille Gedenkveranstaltungen ohne Musik, Masken oder Verkleidungen',
      'Ein einheitlicher Feiertag, der nur in einer einzigen Stadt gefeiert wird',
      'Eine rein sportliche Winterolympiade in den Schweizer Alpen',
    ],
    rationale: 'Across Cologne, Munich, and Basel, regional pre-Lenten carnival traditions unite parades, costumes, music, and pointed political satire («satirische Reden»).',
    wrongReasons: [
      'Parades, brass bands, and humorous costumes are vibrant celebrations, the opposite of silent vigils.',
      'The text explicitly illustrates regional diversity across Germany and Switzerland under distinct local names.',
      'Karneval, Fasching, and Fasnacht are cultural folklore festivals rather than athletic winter Olympics.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Alpenraum): «Im Herbst feiern Dörfer in Bayern, Tirol und Graubünden den festlichen Almabtrieb, wenn geschmückte Kühe nach dem Bergsommer gesund ins Tal zurückkehren.» Wofür drückt dieses Fest Dankbarkeit aus?',
    answer: 'Für eine unfallfreie Sommersaison von Mensch und Tier auf der Alm',
    distractors: [
      'Für die Schließung aller regionalen Käsereien und Bergbauernhöfe',
      'Für den Bau einer neuen Autobahn quer durch die Almwiesen',
      'Für die vollständige Abschaffung der traditionellen Milchwirtschaft',
    ],
    rationale: 'The Alpine «Almabtrieb» crowns cows with floral wreaths only when the summer pasture season passed without mishap, expressing community gratitude for safe return of herders and livestock.',
    wrongReasons: [
      'The festival celebrates living Alpine dairy farming and regional cheese making rather than closing farms.',
      'Alpine pasture heritage honors ecological mountain farming rather than highway construction across meadows.',
      'Healthy cattle returning from summer grazing directly sustain traditional Alpine dairy agriculture.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «Weihnachtsmärkte in Nürnberg, Dresden oder Wien ziehen Millionen Gäste an, doch lokale Initiativen achten zunehmend auf Mehrwegtassen und Kunsthandwerk aus der Region statt billiger Massenware.» Welche Spannung klingt hier an?',
    answer: 'Authentisches Handwerk und Nachhaltigkeit gegen Kommerzialisierung',
    distractors: [
      'Der Wunsch der Städte, Weihnachtsmärkte vollständig abzuschaffen',
      'Die Ablehnung von Mehrwegbechern durch umweltbewusste Besucher',
      'Das Fehlen jeglicher historischer Tradition bei deutschen Wintermärkten',
    ],
    rationale: 'Promoting reusable mugs («Mehrwegtassen») and regional artisans over cheap mass-produced trinkets reflects local efforts to defend authenticity and sustainability against commercial tourist sprawl.',
    wrongReasons: [
      'Initiatives aim to preserve and elevate historic markets sustainably rather than shutting them down.',
      'Reusable deposit mugs are actively championed by eco-conscious organizers and visitors alike.',
      'Markets in Nuremberg, Dresden, and Vienna trace their historic roots back centuries.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Brauch im November: «Beim Sankt-Martins-Umzug ziehen Kinder mit selbst gebastelten Laternen singend durch die Straßen und teilen danach traditionell ein süßes Gebäck wie den Weckmann.» Welche Botschaft vermittelt dieses Fest?',
    answer: 'Mitgefühl und das Teilen mit bedürftigen Mitmenschen',
    distractors: [
      'Wettbewerbsgeist um die teuerste gekaufte elektrische Lampe',
      'Verpflichtung aller Kinder, allein und ohne Eltern zu feiern',
      'Erinnerung an die Gründung der modernen Europäischen Union',
    ],
    rationale: 'St. Martin\'s lantern processions («Laternenumzüge») and sharing sweet «Weckmänner» teach children compassion and generosity, inspired by the legend of St. Martin sharing his cloak.',
    wrongReasons: [
      'Children proudly craft homemade paper lanterns rather than competing over expensive commercial gadgets.',
      'Families, schools, and neighbors walk together singing warmly through the streets.',
      'The medieval tradition commemorates St. Martin\'s charity rather than modern European Union treaties.',
    ],
  },

  // Topic 1.5 (6 items): Parental Leave (Elternzeit), Childcare (Kita), and Work-Family Balance
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «In Deutschland garantiert die gesetzliche Elternzeit beiden Elternteilen bis zu drei Jahre arbeitsplatzgesicherte Freistellung pro Kind, kombiniert mit bis zu vierzehn Monaten Elterngeld.» Was schützt diese Regelung?',
    answer: 'Berufliche Sicherheit während der frühen Kinderbetreuung',
    distractors: [
      'Das Recht von Arbeitgebern, junge Eltern sofort zu kündigen',
      'Die Beschränkung bezahlter Elternzeit auf kinderlose Angestellte',
      'Die Abschaffung flexibler Teilzeitarbeit nach der Geburt eines Kindes',
    ],
    rationale: 'Job-protected «Elternzeit» combined with income-linked «Elterngeld» safeguards parents\' employment security while enabling dedicated caregiving during a child\'s earliest years.',
    wrongReasons: [
      '«Arbeitsplatzgesichert» explicitly protects parents against dismissal rather than allowing termination.',
      'Parental leave applies specifically to mothers and fathers caring for newborn or newly adopted children.',
      'German parental-leave law explicitly facilitates part-time return options («ElterngeldPlus») alongside full leave.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «Seit 2013 haben Kinder in Deutschland ab dem vollendeten ersten Lebensjahr einen Rechtsanspruch auf einen Betreuungsplatz in einer Kita oder bei einer Tagesmutter — allerdings fehlen regional tausende Fachkräfte.» Welche Realität schildert der Text?',
    answer: 'Ein starker Rechtsanspruch stößt in der Praxis auf Personalengpässe',
    distractors: [
      'Deutschland besitzt keinerlei gesetzliches Recht auf Kinderbetreuung',
      'Alle Kitas im gesamten Bundesgebiet haben hunderte freie Plätze übrig',
      'Eltern müssen Kinder unter sechs Jahren ausschließlich allein betreuen',
    ],
    rationale: 'Contrasting the universal legal childcare entitlement («Rechtsanspruch») with real staffing shortages («tausende Fachkräfte fehlen») highlights the gap between progressive policy and operational capacity.',
    wrongReasons: [
      'The excerpt explicitly notes Germany established a statutory childcare entitlement starting at age one in 2013.',
      'Severe regional educator shortages create waitlists rather than hundreds of empty surplus spots.',
      'Public Kitas and licensed «Tagesmütter» actively support parents well before elementary school age six.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Arbeitswelt): «Immer mehr Unternehmen in Deutschland und Österreich bieten Gleitzeit, mobiles Arbeiten und Betriebskitas an, um qualifizierte Eltern im Team zu halten.» Welcher wirtschaftliche Beweggrund spielt mit?',
    answer: 'Im Wettbewerb um Fachkräfte wird Familienfreundlichkeit entscheidend',
    distractors: [
      'Firmen möchten möglichst viele berufstätige Eltern aus dem Betrieb drängen',
      'Mobiles Arbeiten ist gesetzlich nur für unverheiratete Beschäftigte erlaubt',
      'Gleitzeit zwingt alle Angestellten zu verpflichtender Nachtarbeit',
    ],
    rationale: 'Offering flextime («Gleitzeit»), remote options, and on-site childcare («Betriebskitas») helps employers retain skilled parents amid tight DACH labor markets.',
    wrongReasons: [
      'Family-friendly perks are designed specifically to attract and retain parents rather than push them out.',
      'Flexible remote work schedules are open to parents and non-parents alike under company agreements.',
      'Flextime lets employees adjust core start and end hours around family routines rather than mandating night shifts.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Vergleich (Schweiz): «Anders als in manchen Nachbarländern sind Kita-Plätze in vielen Schweizer Kantonen für Eltern vergleichsweise teuer, weshalb viele Familien Teilzeitarbeit stark nutzen.» Welcher Zusammenhang wird deutlich?',
    answer: 'Hohe Betreuungskosten prägen das Arbeitszeitmodell vieler Eltern',
    distractors: [
      'In der Schweiz sind alle Kinderkrippen landesweit vollständig kostenlos',
      'Teilzeitarbeit ist im Schweizer Arbeitsrecht grundsätzlich untersagt',
      'Schweizer Eltern arbeiten stets mehr Stunden als Familien im Ausland',
    ],
    rationale: 'High out-of-pocket childcare costs across many Swiss cantons incentivize parents—especially mothers—to adopt part-time work schedules to balance household budgets and caregiving.',
    wrongReasons: [
      'The passage explicitly notes Swiss daycare is comparatively expensive rather than universally free.',
      'Switzerland actually has one of Europe\'s highest rates of legal part-time employment.',
      'High daycare expenses push many households toward reduced part-time schedules rather than longer workweeks.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Im Familienratgeber steht: «Mit dem staatlichen Kindergeld unterstützt der Bund alle Familien monatlich pro Kind unabhängig vom Einkommen der Eltern.» Wie funktioniert das deutsche Kindergeld?',
    answer: 'Als regelmäßige monatliche Leistung für jedes Kind',
    distractors: [
      'Als einmaliger Kredit, den Kinder mit achtzehn zurückzahlen müssen',
      'Als exklusive Prämie nur für Familien mit sehr hohem Vermögen',
      'Als Gutschein, der ausschließlich für Urlaubsflüge gilt',
    ],
    rationale: 'German «Kindergeld» is a universal monthly federal child allowance paid per child to support household child-rearing costs regardless of parental income.',
    wrongReasons: [
      'Kindergeld is a non-repayable family benefit rather than a loan children must pay back at eighteen.',
      'It is paid universally across all income tiers rather than restricted to wealthy households.',
      'Families receive cash payments to cover everyday child expenses rather than vacation flight vouchers.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Leitartikel: «Solange Väter im Schnitt nur die zwei Bonusmonate Elternzeit nehmen, bleibt die langfristige Karriereunterbrechung meist bei den Müttern hängen.» Welche Kritik äußert der Autor?',
    answer: 'Die tatsächliche Aufteilung der Elternzeit bleibt noch unausgewogen',
    distractors: [
      'Väter sollten überhaupt keine Elternzeit mehr beantragen dürfen',
      'Zwei Monate Elternzeit reichen aus, um alle Karriereunterschiede zu beseitigen',
      'Mütter nehmen in Deutschland deutlich weniger Elternzeit als Väter',
    ],
    rationale: 'Pointing out that fathers largely stop at the two bonus Partnermonate while mothers absorb longer career pauses critiques persistent gender asymmetry in caregiving leave.',
    wrongReasons: [
      'The editorial advocates broader paternal leave sharing rather than barring fathers from taking leave.',
      'The author argues two months alone has NOT closed long-term maternal career interruptions.',
      'The passage states the exact opposite: mothers still carry the overwhelming share of extended leave.',
    ],
  },

  // Topic 1.6 (7 items): Formal (Sie) vs. Informal (du) Register and False Friends in Community Texts
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In einer Vereins-E-Mail steht: «Vielen Dank für Ihr Interesse! Eventuell können wir schon nächste Woche einen gemeinsamen Termin vereinbaren.» Was bedeutet «eventuell» hier exakt?',
    answer: 'Möglicherweise / vielleicht',
    distractors: [
      'Schließlich am allerletzten Tag des Jahres',
      'Auf gar keinen Fall unter irgendeiner Bedingung',
      'Verpflichtend und ohne jede Ausnahme sofort',
    ],
    rationale: '«Eventuell» is a classic German-English false friend meaning "possibly / perhaps" (whereas English "eventually" translates as «schließlich / letztendlich»).',
    wrongReasons: [
      '«Schließlich» translates English "eventually", whereas «eventuell» always signals possibility.',
      'The friendly tone welcoming a meeting next week rules out total refusal.',
      '«Eventuell» expresses polite flexibility rather than a rigid mandatory command.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Eine Praktikantin schreibt: «Mein neuer Chef ist sehr hilfsbereit und erklärt mir jeden Morgen die aktuellen Aufgaben im Bürgerbüro.» Was sind «Chef» und «aktuell» korrekt übersetzt?',
    answer: 'Vorgesetzter (boss) und gegenwärtig (current)',
    distractors: [
      'Restaurantkoch (cook) und tatsächlich (actually)',
      'Sporttrainer (coach) und veraltet (outdated)',
      'Nachbar (neighbor) und streng geheim (secret)',
    ],
    rationale: 'Both «Chef» (boss/supervisor, whereas a cook is «Koch») and «aktuell» (current/up-to-date, not "actually") are essential AP German false friends.',
    wrongReasons: [
      'Translating «Chef» as cook and «aktuell» as actually falls into two textbook German-English cognate traps.',
      'A municipal citizen-office supervisor («Bürgerbüro») is an office boss handling current tasks, not an outdated coach.',
      'Neither term means neighbor or top-secret in standard contemporary German workplace usage.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Sie antworten auf eine formelle E-Mail von Herrn Dr. Markus Bergmann, Leiter einer Stadtbibliothek in Leipzig. Welche Anrede und Schlussformel entsprechen dem korrekten Register?',
    answer: '«Sehr geehrter Herr Dr. Bergmann, ... Mit freundlichen Grüßen»',
    distractors: [
      '«Hi Markus! ... Mach es gut und bis bald!»',
      '«Hey Chef! ... Schreib mir mal schnell zurück, tschüss!»',
      '«Lieber Fremder, ... Dein bester Kumpel»',
    ],
    rationale: 'Formal German correspondence to an institutional director requires «Sehr geehrter Herr Dr. [Nachname]» with capitalized «Sie» and the standard closing «Mit freundlichen Grüßen».',
    wrongReasons: [
      'First-name «Hi Markus» and «bis bald» are informal «du» register unsuitable for an unknown library director.',
      '«Hey Chef» and «tschüss» violate professional tone and formal email conventions.',
      '«Lieber Fremder» and slang «Kumpel» are awkward and inappropriately casual for official correspondence.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Welche Satzformulierung stellt in einer formellen AP-German-E-Mail eine besonders höfliche Rückfrage?',
    answer: '«Könnten Sie mir bitte mitteilen, ob noch Plätze frei sind?»',
    distractors: [
      '«Sag mir sofort, ob noch Plätze frei sind!»',
      '«Ich will jetzt endlich wissen, wann du anfängst.»',
      '«Gib mir halt mal kurz Bescheid, okay?»',
    ],
    rationale: 'Combining polite Konjunktiv II («Könnten Sie...»), «bitte», and an indirect «ob»-clause («mitteilen, ob...») exemplifies polished formal register for FRQ 1.',
    wrongReasons: [
      'A blunt informal imperative («Sag mir sofort!») is both impolite and uses the wrong «du» register.',
      'Demanding «Ich will jetzt endlich wissen» with «du» sounds impatient and violates formal Sie courtesy.',
      'Colloquial «halt mal kurz» and «okay?» belong to casual peer texting rather than formal correspondence.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'In einer Einladung steht: «Das Gemeindefest findet fast jedes Jahr im Juni statt, und alle Helfer bekommen ein kostenloses Abendessen.» Was drücken «fast» und «bekommen» hier aus?',
    answer: 'Beinahe (almost) und erhalten (receive)',
    distractors: [
      'Sehr schnell (rapidly) und werden (become)',
      'Niemals (never) und bezahlen (pay for)',
      'Versteckt (secretly) und kochen (cook)',
    ],
    rationale: '«Fast» means "almost" (not English "fast/schnell"), and «bekommen» means "to receive" (not English "become/werden")—two classic reading-comprehension traps.',
    wrongReasons: [
      'Reading «fast» as rapidly and «bekommen» as become produces nonsensical false-friend misinterpretations.',
      'Volunteers almost every year receive a complimentary meal rather than paying for dinner.',
      'Neither adverb nor verb carries any meaning of hiding or cooking the meal oneself.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Kulturhinweis: «In vielen deutschen Büros bietet traditionell die ältere oder ranghöhere Person der jüngeren das "Du" an — nicht umgekehrt.» Welche soziale Norm wird hier erklärt?',
    answer: 'Der Übergang vom «Sie» zum «Du» folgt klaren Höflichkeitsregeln',
    distractors: [
      'Alle Kollegen duzen sich in Deutschland automatisch ab der ersten Sekunde',
      'Das förmliche «Sie» wird im Berufsleben überhaupt nicht mehr verwendet',
      'Jüngere Praktikanten müssen den Firmenchef sofort mit Vornamen ansprechen',
    ],
    rationale: 'In traditional German workplace etiquette, shifting from formal «Sie» to familiar «du» («das Du anbieten») is initiated respectfully by the senior or higher-ranking person.',
    wrongReasons: [
      'Although some startups use «du» quickly, traditional German offices still begin with formal «Sie».',
      'Formal «Sie» remains standard across public administration, banks, law, and unfamiliar professional settings.',
      'Traditional etiquette expects the senior colleague—not the young intern—to offer the shift to «du».',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In einer Broschüre über Austauschschüler steht: «Nach der Anmeldung schicken wir Ihnen rechtzeitig alle Unterlagen für den Besuch des örtlichen Gymnasiums.» Wofür meldet sich der Schüler an?',
    answer: 'Für den Besuch einer akademischen weiterführenden Schule',
    distractors: [
      'Für eine monatliche Mitgliedschaft in einer städtischen Turnhalle',
      'Für ein privates Schwimmtraining während der Sommerferien',
      'Für die Renovierung einer alten Sporthalle im Stadtzentrum',
    ],
    rationale: 'In the DACH education system, «das Gymnasium» is the academic secondary school preparing students for the Abitur/Matura university entrance qualification—never a fitness gym («Fitnessstudio / Turnhalle»).',
    wrongReasons: [
      'A fitness center or sports hall is «Turnhalle» or «Fitnessstudio», not «Gymnasium».',
      'Exchange paperwork for a Gymnasium enrolls the student in academic classes rather than summer swimming.',
      '«Besuch des Gymnasiums» means attending secondary school rather than renovating a sports facility.',
    ],
  },

  // ===================== UNIT 2: LANGUAGE AND CULTURE ON IDENTITY (37 items) =====================
  // Topic 2.1 (6 items): Pluricentric German: Hochdeutsch, Austrian, Swiss (Mundart), and Regional Dialects
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Sprachvergleich: In Deutschland kauft man im Januar «Brötchen» und fährt «Fahrrad»; in Österreich sagt man «Jänner» und «Semmel»; in der Schweiz «Brötli» und «Velo». Was zeigt dieser Vergleich?',
    answer: 'Deutsch besitzt gleichberechtigte regionale Standards im DACH-Raum',
    distractors: [
      'Österreicher und Schweizer sprechen eine völlig unverständliche Fremdsprache',
      'Nur die norddeutsche Wortwahl gilt im Wörterbuch als korrektes Deutsch',
      'In der Schweiz dürfen deutsche Wörter nicht gedruckt werden',
    ],
    rationale: 'Recognizing «Semmel/Jänner» (Austria) and «Brötli/Velo» (Switzerland) alongside «Brötchen/Fahrrad» (Germany) illustrates German\'s status as a pluricentric language with three official national standards.',
    wrongReasons: [
      'Austrian and Swiss varieties share core German grammar and vocabulary while enriching regional lexicon.',
      'Duden and official orthography explicitly recognize Austrian and Swiss standard variants as equally valid.',
      'Swiss Standard German is used daily across Swiss newspapers, literature, and federal administration.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Schweiz): «In Zürich spricht die Universitätsprofessorin mit ihren Studierenden außerhalb der Vorlesung selbstverständlich Schweizerdeutsch, verfasst ihre Fachartikel jedoch auf Schweizer Hochdeutsch.» Welche Haltung zur Mundart zeigt sich?',
    answer: 'Dialekt genießt in der Schweiz hohes Ansehen in allen Schichten',
    distractors: [
      'Schweizerdeutsch gilt an Universitäten als peinlicher Bildungsfehler',
      'Hochdeutsch wird in der Schweiz auch in der Wissenschaft nicht genutzt',
      'Nur ältere Bauern auf dem Land sprechen heute noch Mundart',
    ],
    rationale: 'In German-speaking Switzerland, spoken Mundart carries strong social prestige across every educational and professional tier, while Schweizer Hochdeutsch anchors written scholarship.',
    wrongReasons: [
      'A university professor speaking Mundart naturally proves dialect carries prestige rather than stigma.',
      'The excerpt explicitly notes she writes academic journal articles in Schweizer Hochdeutsch.',
      'Swiss dialect flourishes across urban universities, youth, and professions rather than only rural elders.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In einer Schweizer Zeitung liest man: «Auf der grossen Strasse vor dem Bahnhof fahren viele Velos.» Warum steht dort «grossen Strasse» mit «ss» statt «ß»?',
    answer: 'Die offizielle Schweizer Rechtschreibung verwendet konsequent «ss» statt «ß»',
    distractors: [
      'Dem Zeitungsdrucker fehlte zufällig eine einzelne Taste auf der Tastatur',
      'Alle Schweizer Zeitungen ignorieren verbindliche Rechtschreibregeln völlig',
      'Das Eszett («ß») wurde auch in Deutschland und Österreich 2010 abgeschafft',
    ],
    rationale: 'Official Swiss German orthography consistently replaces the Eszett («ß») with «ss» («Strasse», «gross»), whereas Germany and Austria retain «ß» after long vowels and diphthongs.',
    wrongReasons: [
      'Using «ss» is an intentional, official national orthographic norm rather than a random printing error.',
      'Swiss newspapers follow official Schweizer Hochdeutsch orthography rigorously and consistently.',
      'Germany and Austria still actively use «ß» in standard orthography (and even added capital «ẞ»).',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auf einer Wiener Speisekarte stehen «Erdäpfelsalat», «Paradeisersuppe» und «Marillenknödel». Welche Zutaten erwarten die Gäste auf Standarddeutsch (Deutschland)?',
    answer: 'Kartoffeln, Tomaten und Aprikosen',
    distractors: [
      'Äpfel, Bananen und dunkle Schokolade',
      'Karotten, Spinat und gesalzener Fisch',
      'Nudeln, Käse und geröstete Kastanien',
    ],
    rationale: 'Classic Austrian culinary standards («Austriazismen») translate directly as Erdäpfel = Kartoffeln (potatoes), Paradeiser = Tomaten (tomatoes), and Marillen = Aprikosen (apricots).',
    wrongReasons: [
      '«Erdäpfel» (earth apples) are potatoes rather than orchard apples, and «Paradeiser» are tomatoes.',
      'None of these three famous Austrian menu staples refer to carrots, spinach, or salted fish.',
      'Although «Knödel» are dumplings, the three named ingredients are specifically potato, tomato, and apricot.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Norddeutschland): «In Schleswig-Holstein bieten immer mehr Grundschulen Plattdeutsch-AGs an, damit Kinder die Regionalsprache ihrer Großeltern aktiv weiterleben lassen.» Welches Motiv treibt diese Schulen an?',
    answer: 'Bewahrung regionaler Sprachvielfalt und kultureller Wurzeln',
    distractors: [
      'Abschaffung des regulären Hochdeutschunterrichts in Norddeutschland',
      'Vorbereitung der Grundschüler auf internationale Börsengeschäfte',
      'Ausgrenzung von Kindern, die aus anderen Bundesländern zuziehen',
    ],
    rationale: 'Offering Low German («Plattdeutsch») school clubs helps revitalize an endangered regional language and connects children warmly with northern German heritage.',
    wrongReasons: [
      'Plattdeutsch clubs supplement standard Hochdeutsch instruction rather than replacing the core curriculum.',
      'Preserving a regional heritage language nurtures cultural identity rather than financial trading skills.',
      'Voluntary school clubs welcome all interested children, including newcomers curious about local heritage.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Auszug (Südtirol, Italien): «In Südtirol sind Deutsch und Italienisch gleichberechtigte Amtssprachen, sodass Straßenschilder, Schulen und Behörden zweisprachig organisiert sind.» Was verdeutlicht dieses Beispiel?',
    answer: 'Der deutschsprachige Raum reicht über Deutschland, Österreich und die Schweiz hinaus',
    distractors: [
      'Deutsch wird ausschließlich innerhalb der Grenzen Deutschlands gesprochen',
      'In Norditalien ist der Gebrauch der deutschen Sprache streng verboten',
      'Alle Einwohner Italiens sprechen im Alltag ausschließlich Deutsch',
    ],
    rationale: 'South Tyrol (Südtirol) in northern Italy—alongside Liechtenstein, eastern Belgium, and Luxembourg—illustrates that official German-speaking communities extend beyond DACH borders.',
    wrongReasons: [
      'German holds official status in Austria, Switzerland, Liechtenstein, Belgium, Luxembourg, and South Tyrol too.',
      'South Tyrol\'s autonomy statute explicitly protects German and Italian equally in schools and government.',
      'Bilingual autonomy applies specifically to South Tyrol rather than replacing Italian nationwide.',
    ],
  },

  // Topic 2.2 (6 items): Multilingualism, Minority Languages, and Language Debates (Anglizismen & Gendern)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Schweiz): «Mit Deutsch, Französisch, Italienisch und Rätoromanisch erkennt die Schweizer Bundesverfassung vier Landessprachen an und fördert den Austausch über Sprachgrenzen hinweg.» Was kennzeichnet die Schweiz sprachlich?',
    answer: 'Verfassungsrechtlich verankerte Viersprachigkeit',
    distractors: [
      'Strenge Einsprachigkeit mit Deutsch als einzig erlaubter Sprache',
      'Pflicht für jeden Bürger, alle vier Sprachen perfekt zu beherrschen',
      'Abschaffung des Rätoromanischen aus allen Schulen in Graubünden',
    ],
    rationale: 'Switzerland\'s federal constitution officially recognizes four national languages—German, French, Italian, and Romansh—as a cornerstone of Swiss civic identity.',
    wrongReasons: [
      'Official constitutional multilingualism across four languages—not German monolingualism—defines Switzerland\'s federal framework.',
      'Cantons are primarily territorial in language, so citizens typically learn one other national language rather than all four.',
      'Romansh receives dedicated constitutional and educational protection in Canton Graubünden.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Sprachkolumne: «Wer über Anglizismen wie "Homeoffice" oder "Streaming" klagt, vergisst, dass das Deutsche seit Jahrhunderten Lehnwörter wie "Fenster", "Büro" oder "Kaffee" kreativ integriert hat.» Welche Sichtweise vertritt der Kolumnist?',
    answer: 'Sprachliche Entlehnungen sind ein normaler Teil lebendigen Sprachwandels',
    distractors: [
      'Jedes englische Fremdwort zerstört die deutsche Grammatik sofort',
      'Wörter wie «Büro» und «Fenster» stammen ursprünglich aus dem Englischen',
      'Die deutsche Sprache hat sich seit fünfhundert Jahren niemals verändert',
    ],
    rationale: 'Recalling deeply assimilated historic loanwords from Latin, French, and Arabic («Fenster», «Büro», «Kaffee»), the columnist frames modern English loanwords as natural ongoing language evolution.',
    wrongReasons: [
      'The columnist directly pushes back against alarmist claims that loanwords ruin German.',
      '«Fenster» (Latin), «Büro» (French), and «Kaffee» (Arabic/Turkish) show centuries of diverse linguistic borrowing.',
      'Citing centuries of absorbed words proves German has always evolved dynamically rather than staying frozen.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Ein deutscher Schüler fragt seinen Austauschpartner: «Gehen wir heute Abend zum Public Viewing auf den Marktplatz, und vergiss dein Handy nicht!» Was meint er genau?',
    answer: 'Gemeinsame Live-Übertragung im Freien und ein Mobiltelefon',
    distractors: [
      'Eine Kunstausstellung im Museum und ein praktisches Taschenmesser',
      'Eine öffentliche Trauerfeier und einen kleinen Handwerker',
      'Einen privaten Kinobesuch ohne andere Zuschauer und ein Notizbuch',
    ],
    rationale: 'Both «Public Viewing» (communal outdoor big-screen broadcast, especially soccer matches) and «Handy» (cell phone) are classic German pseudo-anglicisms («Scheinanglizismen»).',
    wrongReasons: [
      'Neither «Public Viewing» nor «Handy» refers to a museum art show or a pocketknife in German.',
      'In English "public viewing" can suggest a funeral wake, which makes it a famous false-friend trap in German.',
      '«Public Viewing» happens outdoors in bustling squares with crowds, not in an empty private theater.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Debattenartikel: «Befürworter gendersensibler Sprache ("Studierende", "Bürger*innen") betonen Sichtbarkeit und Fairness; Kritiker sorgen sich um flüssige Lesbarkeit und Barrierefreiheit.» Wie stellt der Artikel die Debatte dar?',
    answer: 'Ausgewogen mit anerkannten Argumenten beider Seiten',
    distractors: [
      'Einseitig beleidigend gegenüber allen sprachwissenschaftlichen Studien',
      'Als bereits abgeschlossenes Thema ohne unterschiedliche Meinungen',
      'Als rein technisches Problem von Druckmaschinen in Zeitungsverlagen',
    ],
    rationale: 'Presenting visibility and fairness arguments alongside readability and accessibility concerns frames Germany\'s «Gendern» debate neutrally and fairly.',
    wrongReasons: [
      'Both perspectives are summarized neutrally and respectfully without insulting scholars or speakers.',
      'Contrasting proponents and critics clearly shows the debate remains active across DACH society.',
      'The discussion centers on social inclusion and language clarity rather than mechanical printing hardware.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Lausitz, Ostdeutschland): «In Brandenburg und Sachsen zeigen zweisprachige Ortsschilder Namen auf Deutsch und Sorbisch, um die anerkannte slawische Minderheitensprache sichtbar zu schützen.» Welches Prinzip spiegelt sich hier wider?',
    answer: 'Staatlicher Schutz historischer regionaler Minderheitensprachen',
    distractors: [
      'Verpflichtung zur Aufgabe aller slawischen Sprachwurzeln in Sachsen',
      'Einführung des Sorbischen als einzige Amtssprache in ganz Berlin',
      'Abbau zweisprachiger Schulen zugunsten einsprachiger Lehrmethoden',
    ],
    rationale: 'Bilingual German-Sorbian town signs in Lusatia («Lausitz») exemplify Germany\'s legal protection for recognized regional minority languages (alongside Frisian, Danish, and Romani).',
    wrongReasons: [
      'Visible bilingual signage actively protects and honors Sorbian heritage rather than erasing Slavic roots.',
      'Sorbian holds regional minority protection in Lusatia (Brandenburg/Saxony), not sole authority in Berlin.',
      'Regional language preservation supports bilingual kindergartens and schools rather than closing them.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «Mehrsprachigkeit mit Türkisch, Arabisch oder Polnisch wird in manchen Klassenzimmern noch als Defizit behandelt, obwohl Englisch-Französisch-Zweisprachigkeit hoch gelobt wird.» Welche Ungleichheit kritisiert die Autorin?',
    answer: 'Unterschiedliches gesellschaftliches Prestige verschiedener Herkunftssprachen',
    distractors: [
      'Den vollständigen Wegfall des Englischunterrichts an deutschen Gymnasien',
      'Die wissenschaftliche Unmöglichkeit, mehr als zwei Sprachen zu lernen',
      'Die angebliche Ablehnung mehrsprachiger Kinder gegenüber der Schule',
    ],
    rationale: 'Contrasting prestige accorded to Western European bilingualism against deficit attitudes toward Turkish, Arabic, or Polish exposes a status hierarchy among heritage languages.',
    wrongReasons: [
      'English instruction remains near-universal in Germany; the critique addresses unequal prestige across languages.',
      'Linguistics confirms children thrive multilingually when all heritage languages are valued.',
      'The critique targets institutional bias in schools rather than blaming multilingual students.',
    ],
  },

  // Topic 2.3 (6 items): Historical Memory (Erinnerungskultur), Reunification, and National Identity
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Über 100.000 kleine Messingtafeln — sogenannte Stolpersteine — erinnern vor ehemaligen Wohnhäusern an Menschen, die während der NS-Diktatur verfolgt und ermordet wurden.» Welches Ziel verfolgt dieses Kunstprojekt?',
    answer: 'Historische Erinnerung mitten im alltäglichen Straßenbild wachhalten',
    distractors: [
      'Historische Verbrechen aus dem öffentlichen Bewusstsein zu verdrängen',
      'Gedenken ausschließlich hinter geschlossenen Museumstüren zu erlauben',
      'Alte Wohnviertel vollständig abzureißen und neu zu bebauen',
    ],
    rationale: 'Gunter Demnig\'s decentralized «Stolpersteine» bring personal names and fates of Nazi victims directly onto neighborhood sidewalks, making «Erinnerungskultur» an active everyday civic duty.',
    wrongReasons: [
      'Stolpersteine deliberately confront and preserve historical memory rather than suppressing it.',
      'Embedding stones into public sidewalks moves remembrance out into daily neighborhood life beyond museum walls.',
      'The memorials honor former residents outside surviving or rebuilt addresses without demolishing neighborhoods.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (3. Oktober): «Anders als viele Nationalfeiertage weltweit erinnert der Tag der Deutschen Einheit nicht an eine gewonnene Schlacht, sondern an die friedliche Wiedervereinigung nach dem Mauerfall 1989.» Welche Identitätsbotschaft betont dieser Satz?',
    answer: 'Ein demokratisches Selbstverständnis gegründet auf friedlichem Wandel',
    distractors: [
      'Militärische Eroberung als zentrales Symbol der modernen Bundesrepublik',
      'Die dauerhafte Teilung Berlins in zwei getrennte Staaten bis heute',
      'Das Desinteresse der Bevölkerung an den Ereignissen des Jahres 1989',
    ],
    rationale: 'Celebrating peaceful civic reunification on October 3 (following East Germans\' 1989 Peaceful Revolution) anchors contemporary German national identity in democracy and peaceful solidarity.',
    wrongReasons: [
      'The sentence explicitly contrasts October 3 against military battle commemorations.',
      'The 1989 fall of the Berlin Wall and 1990 reunification ended four decades of national division.',
      'Making Unity Day the sole federal national holiday underscores enduring civic significance.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Ost-West-Debatte): «Mehr als dreißig Jahre nach der Einheit fühlen sich viele Ostdeutsche stolz auf ihre Umbruchserfahrungen, wünschen sich aber stärkere Anerkennung ihrer Lebensleistungen.» Welche Nuance vermittelt der Text?',
    answer: 'Fortschritte der Einheit bestehen neben berechtigten Fragen nach Wertschätzung',
    distractors: [
      'Alle historischen und wirtschaftlichen Unterschiede verschwanden im Jahr 1991',
      'Ostdeutsche Bürger lehnen demokratische Grundrechte geschlossen ab',
      'Über die Geschichte der Wiedervereinigung wird in Deutschland nie gesprochen',
    ],
    rationale: 'Recognizing both eastern Germans\' pride in navigating historic transformation and their desire for fuller public recognition captures the nuanced ongoing east-west identity dialogue.',
    wrongReasons: [
      'Over thirty years later, biographical and structural east-west conversations remain active rather than vanished in 1991.',
      'Seeking respect for life achievements expresses democratic civic voice rather than rejecting democracy.',
      'Reunification memory and regional representation remain prominent topics in German books, films, and media.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Österreich): «Seit der Unterzeichnung des Staatsvertrags 1955 prägt die immerwährende Neutralität das außenpolitische Selbstbild Österreichs als Ort internationaler Diplomatie in Wien.» Welche Rolle übernimmt Wien dadurch?',
    answer: 'Sitz wichtiger internationaler Organisationen und diplomatischer Gespräche',
    distractors: [
      'Abschottung von allen internationalen Institutionen wie den Vereinten Nationen',
      'Führung eines großen Militärbündnisses außerhalb Europas',
      'Verbot fremdsprachiger Botschaften in der österreichischen Hauptstadt',
    ],
    rationale: 'Austria\'s constitutional neutrality fostered Vienna\'s prominent identity as a hub for UN agencies (IAEA, UNIDO), OPEC, and international diplomatic mediation.',
    wrongReasons: [
      'Vienna is one of the world\'s four official United Nations headquarters cities rather than isolated from the UN.',
      'Permanent neutrality explicitly keeps Austria outside military alliances rather than leading one.',
      'Dozens of foreign embassies and international delegations operate actively across Vienna.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Rede einer Historikerin: «Wenn bald keine Zeitzeuginnen und Zeitzeugen des Zweiten Weltkriegs mehr persönlich in Schulen sprechen können, muss die Erinnerungskultur neue digitale und partizipative Wege finden.» Welches Problem benennt sie?',
    answer: 'Die Sicherung lebendiger Geschichtsvermittlung ohne direkte Augenzeugen',
    distractors: [
      'Die Abschaffung des Geschichtsunterrichts an allen deutschen Schulen',
      'Die Behauptung, dass historische Archive vollständig vernichtet wurden',
      'Die Ablehnung digitaler Medien durch moderne Gedenkstätten',
    ],
    rationale: 'As the last living witnesses («Zeitzeugen») pass away, educators and memorials turn to recorded testimonies, interactive archives, and youth projects to keep historical empathy alive.',
    wrongReasons: [
      'She argues for strengthening and innovating history education rather than eliminating it.',
      'Vast historical archives survive; the challenge is preserving personal immediacy once witnesses are gone.',
      'She explicitly calls for embracing new digital and participatory memorial formats.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Europäische Identität): «Für viele junge Deutsche, Österreicher und Schweizer ist das freie Reisen, Studieren und Arbeiten im Schengen-Raum ein selbstverständlicher Teil ihrer Identität geworden.» Was hebt dieser Satz hervor?',
    answer: 'Die enge Verbindung von nationaler Herkunft und europäischer Offenheit',
    distractors: [
      'Die Wiedereinführung fester Grenzmauern zwischen allen Nachbarländern',
      'Die Beschränkung von Auslandssemestern auf wenige Regierungsbeamte',
      'Das Verschwinden aller regionalen Dialekte durch das Reisen',
    ],
    rationale: 'Open Schengen mobility and Erasmus+ exchanges make cross-border European belonging feel natural alongside national and regional identities for younger generations.',
    wrongReasons: [
      'Schengen freedom of movement exemplifies open borders rather than building fixed border walls.',
      'Hundreds of thousands of ordinary students and apprentices cross borders freely for study and work.',
      'Cross-border mobility coexists with proud regional dialects rather than erasing them.',
    ],
  },

  // Topic 2.4 (6 items): Migration Histories (Gastarbeiter to Contemporary Diversity) and Hybrid Identities
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Historischer Überblick: «Ab 1955 warb die Bundesrepublik Millionen sogenannte "Gastarbeiter" aus Italien, Spanien, Griechenland, der Türkei und Jugoslawien an, die maßgeblich zum Wirtschaftswunder beitrugen.» Welcher Irrtum steckte im Wort «Gast»?',
    answer: 'Viele Familien blieben dauerhaft und prägten Deutschland mit',
    distractors: [
      'Kein einziger ausländischer Arbeiter reiste jemals in die Bundesrepublik ein',
      'Alle angeworbenen Arbeitskräfte arbeiteten ausschließlich im Tourismus',
      'Die Bundesrepublik verbot den Familien ab 1960 jede Arbeit in Fabriken',
    ],
    rationale: 'Although early officials assumed «Gastarbeiter» (guest workers) would rotate home temporarily, millions settled permanently, built communities, and transformed modern German society.',
    wrongReasons: [
      'Millions of recruited workers came to West Germany and powered postwar industrial growth.',
      'Recruited workers built steel mills, auto factories, mining, and construction well beyond tourism.',
      'Recruitment treaties actively ran throughout the 1960s until the 1973 Anwerbestopp.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Essay einer deutsch-türkischen Journalistin: «Auf die ständige Frage "Woher kommst du eigentlich wirklich?" antworte ich heute lächelnd: Aus Köln — mit Wurzeln, die bis nach Izmir reichen.» Was drückt ihre Antwort aus?',
    answer: 'Selbstbewusste Zugehörigkeit zu mehreren kulturellen Wurzeln zugleich',
    distractors: [
      'Die vollständige Ablehnung ihrer familiären Herkunft in der Türkei',
      'Die Überzeugung, dass Köln kein Teil ihrer persönlichen Heimat sei',
      'Den Wunsch, Deutschland sofort für immer zu verlassen',
    ],
    rationale: 'Claiming both Cologne and roots extending to Izmir calmly rejects exclusionary «either-or» identity boxes in favor of confident hyphenated belonging.',
    wrongReasons: [
      'Proudly naming roots reaching Izmir honors her family heritage rather than rejecting it.',
      'Answering «Aus Köln» directly affirms Cologne as her authentic home city.',
      'Her poised, smiling response claims full belonging in Germany rather than signaling departure.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Kultur und Alltag): «Vom Döner Kebab, der in den 1970er-Jahren in Berlin seine heutige Imbissform erhielt, bis zu deutsch-griechischen Filmfestivals spiegelt der Alltag ein vielfältiges Einwanderungsland wider.» Was illustriert das Beispiel Döner Kebab?',
    answer: 'Kulturelle Innovation entsteht durch das Zusammentreffen von Traditionen',
    distractors: [
      'Deutsche Großstädte haben alle internationalen Einflüsse strikt abgelehnt',
      'Einwanderung beeinflusst ausschließlich den industriellen Exportsektor',
      'In Berlin gibt es heute keinerlei traditionelle deutsche Bäckereien mehr',
    ],
    rationale: 'Turkish-German entrepreneurs adapting grilled meat into Berlin\'s iconic pocket flatbread sandwich illustrates creative everyday cultural fusion in an immigration society.',
    wrongReasons: [
      'Embracing Döner Kebab and bilingual festivals proves vibrant urban cultural openness.',
      'Food, cinema, music, and literature show migration enriches everyday culture far beyond industry.',
      'Traditional German bakeries flourish right alongside international street food across Berlin.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug: «Die Reform des deutschen Staatsangehörigkeitsrechts erlaubt seit 2024 generell die doppelte Staatsbürgerschaft, damit Eingebürgerte ihre Herkunftsidentität nicht rechtlich aufgeben müssen.» Welcher Grundgedanke stützt diese Reform?',
    answer: 'Integration erfordert keinen rechtlichen Bruch mit der Ursprungskultur',
    distractors: [
      'Einbürgerung wird für ausländische Fachkräfte vollständig abgeschafft',
      'Jeder Bürger muss ab sofort drei verschiedene Pässe beantragen',
      'Die deutsche Sprache spielt bei der Einbürgerung keine Rolle mehr',
    ],
    rationale: 'Permitting dual citizenship acknowledges that new citizens can participate loyally in German democracy while preserving emotional and legal ties to their family\'s country of origin.',
    wrongReasons: [
      'The 2024 reform streamlined naturalization for integrated residents rather than abolishing it.',
      'Dual citizenship is an optional right rather than an obligation to hold three passports.',
      'Verified German language proficiency and democratic commitment remain mandatory naturalization requirements.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Buchbesprechung: «In modernen Romanen deutschsprachiger Autorinnen mit Migrationsgeschichte wird der alte Begriff "Heimat" nicht mehr als einzelner Ort, sondern als Gefühl von Geborgenheit neu gedeutet.» Wie verändert sich «Heimat»?',
    answer: 'Von rein geografischer Herkunft hin zu emotionaler Verbundenheit',
    distractors: [
      'Das Wort «Heimat» wird in der Gegenwartsliteratur nicht mehr benutzt',
      'Heimat bezeichnet fortan ausschließlich ländliche Bergdörfer im neunzehnten Jahrhundert',
      'Autoren mit Migrationsgeschichte schreiben grundsätzlich nicht auf Deutsch',
    ],
    rationale: 'Contemporary authors actively reclaim «Heimat» as an inclusive emotional sense of safety and belonging («Geborgenheit») that can span multiple languages and places.',
    wrongReasons: [
      'Far from disappearing, «Heimat» is actively reimagined at the center of contemporary German literature.',
      'Modern authors explicitly widen Heimat beyond nostalgic nineteenth-century rural mountain tropes.',
      'Award-winning authors from diverse backgrounds craft acclaimed novels directly in German.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Schweiz): «Mit einem Ausländeranteil von über 25 Prozent gehört die Schweiz zu den kulturell vielfältigsten Ländern Europas, was besonders in Städten wie Genf, Basel und Zürich spürbar ist.» Was belegt dieser Fakt?',
    answer: 'Internationale Zuwanderung prägt Alltag und Arbeitswelt der Schweiz stark',
    distractors: [
      'Die Schweiz lässt seit Jahrzehnten keine ausländischen Arbeitskräfte ins Land',
      'Kulturelle Vielfalt beschränkt sich in der Schweiz auf kleine Alpendörfer',
      'Städte wie Zürich und Genf weisen kaum internationale Kontakte auf',
    ],
    rationale: 'With more than a quarter of residents holding foreign citizenship, Swiss cities like Geneva, Basel, and Zürich operate as deeply international, multilingual hubs.',
    wrongReasons: [
      'A 25%+ foreign-resident share directly reflects decades of active international labor and academic migration.',
      'The excerpt specifically highlights cosmopolitan cities—Geneva, Basel, and Zürich—not isolated villages.',
      'Geneva and Zürich host major UN agencies, global science hubs, and thriving international communities.',
    ],
  },

  // Topic 2.5 (6 items): Youth Culture, Jugendsprache, and Values Across DACH Generations
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Bei der jährlichen Wahl zum "Jugendwort des Jahres" stimmen Hunderttausende Jugendliche online ab — nicht selten mit humorvoller Ironie gegenüber den Erwachsenen, die ihre Sprache analysieren.» Welchen Ton zeigt diese Beobachtung?',
    answer: 'Spielerische Kreativität und augenzwinkernde Abgrenzung',
    distractors: [
      'Strenge staatliche Kontrolle über jedes neue Jugendwort',
      'Vollständiges Desinteresse der Jugend an sprachlichen Trends',
      'Wissenschaftliche Prüfung zur Aufnahme ins Grundgesetz',
    ],
    rationale: 'Youth voting with playful irony in Germany\'s «Jugendwort des Jahres» shows how slang creates fun in-group solidarity while cheekily teasing adult observers.',
    wrongReasons: [
      'The vote is a playful public poll run by a dictionary publisher rather than state language policing.',
      'Hundreds of thousands of votes show enthusiastic youth engagement with creative language trends.',
      'Youth slang polls celebrate fleeting cultural humor rather than amending Germany\'s constitution.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Shell-Jugendstudie (beschrieben): «Deutsche Jugendliche nennen Freundschaft, familiären Rückhalt, Klimaschutz und psychische Gesundheit als ihre wichtigsten Prioritäten — deutlich vor bloßem Statuskonsum.» Welches Werteprofil ergibt sich?',
    answer: 'Beziehungen, Nachhaltigkeit und Wohlbefinden überwiegen Statussymbole',
    distractors: [
      'Luxusmarken und teure Autos stehen einsam an erster Stelle der Wunschliste',
      'Jugendliche lehnen familiäre Unterstützung und enge Freundschaften ab',
      'Umweltfragen spielen für die junge Generation überhaupt keine Rolle',
    ],
    rationale: 'Prioritizing friendship, family support, climate action, and mental well-being ahead of material status shows pragmatic, socially grounded values among DACH youth.',
    wrongReasons: [
      'The study explicitly places social bonds and sustainability well above status consumption.',
      'Family backing («familiärer Rückhalt») and friendships rank right at the top of youth values.',
      'Climate protection («Klimaschutz») is named directly among adolescents\' highest priorities.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Im Gespräch unter Freunden in Berlin sagt Jonas: «Das Konzert gestern war echt der Hammer — komm doch nächstes Mal unbedingt mit!» Welches Register und welche Wirkung hat «doch» hier?',
    answer: 'Umgangssprache mit einer herzlichen, ermutigenden Einladung',
    distractors: [
      'Förmliche Amtssprache mit einem strengen gerichtlichen Verbot',
      'Verärgerte Ablehnung, weil Jonas allein zum Konzert gehen möchte',
      'Zweifel daran, ob das Konzert gestern überhaupt stattgefunden hat',
    ],
    rationale: '«Echt der Hammer» (awesome/amazing) is warm colloquial German, and the modal particle «doch» in «komm doch mit!» turns the imperative into an inviting, friendly encouragement.',
    wrongReasons: [
      'Casual «du» and «echt der Hammer» belong to friendly spoken German rather than official legal prose.',
      'Saying «komm doch unbedingt mit!» warmly urges the friend to join rather than pushing them away.',
      'Enthusiastic praise («war echt der Hammer») confirms Jonas attended and loved the concert.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Sprachwissenschaft): «Jugendsprache ist keine Verarmung des Deutschen, sondern ein kreatives Labor, aus dem sich Jugendliche bewusst je nach Gesprächspartner in der Schule oder im Freundeskreis bedienen.» Was belegt diese Einschätzung?',
    answer: 'Jugendliche wechseln situationsgerecht zwischen verschiedenen Sprachregistern',
    distractors: [
      'Jugendliche können im Abitur keinen einzigen Satz auf Standarddeutsch schreiben',
      'Slang ersetzt dauerhaft alle Fachbegriffe in deutschen Universitäten',
      'Sprachwissenschaftler fordern ein Verbot jugendlicher Kreativität',
    ],
    rationale: 'Linguists emphasize «Code-Switching» / register awareness: teenagers use creative slang with peers while smoothly shifting to Standard German in classrooms and formal settings.',
    wrongReasons: [
      'Choosing slang among friends does not prevent students from mastering formal academic Standard German.',
      'Most youth slang words fade quickly rather than replacing technical university terminology.',
      'Calling youth language a «kreatives Labor» reflects linguistic appreciation rather than seeking a ban.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Österreich und Deutschland): «In Jugendzentren und Schülervertretungen organisieren Jugendliche eigene Klima-AGs, Kleidertauschpartys und Debattierklubs.» Welches Bild der Jugend zeichnet der Artikel?',
    answer: 'Eigeninitiative und kreative gesellschaftliche Mitgestaltung',
    distractors: [
      'Passive Gleichgültigkeit gegenüber Schule, Umwelt und Gemeinschaft',
      'Verbot selbstorganisierter Gruppen durch alle Schulleitungen',
      'Ausschließliches Interesse an teuren Einkaufszentren am Wochenende',
    ],
    rationale: 'Running climate clubs, clothing swaps («Kleidertauschpartys»), and debate societies demonstrates proactive grassroots youth agency and sustainability values.',
    wrongReasons: [
      'Self-organized clubs and swap events directly contradict stereotypes of passive youth apathy.',
      'Student councils («Schülervertretungen») and youth centers actively empower student-led initiatives.',
      'Clothing swaps promote circular sharing rather than spending money at expensive malls.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In einer Jugendzeitschrift heißt es: «Viele Teenager legen Wert auf "Work-Life-Balance" — sie wollen einen sinnvollen Beruf, aber auch genug Freizeit für Freunde und Hobbys.» Was sucht diese Generation vor allem?',
    answer: 'Einklang zwischen sinnvoller Arbeit und persönlicher Lebenszeit',
    distractors: [
      'Vollständige Abschaffung aller Ausbildungs- und Arbeitsplätze',
      'Eine sechzigstündige Arbeitswoche ohne freie Wochenenden',
      'Verzicht auf jegliche berufliche Qualifikation nach der Schule',
    ],
    rationale: 'Seeking meaningful work («einen sinnvollen Beruf») alongside protected time for friends and hobbies reflects balanced life priorities rather than work avoidance.',
    wrongReasons: [
      'Wanting a fulfilling career shows strong motivation to work rather than abolishing employment.',
      'Valuing work-life balance explicitly pushes back against chronic sixty-hour overwork.',
      'Pursuing meaningful careers still depends on solid vocational or university qualifications.',
    ],
  },

  // Topic 2.6 (7 items): Compound Nouns, Idiomatic Expressions, and Pragmatic Nuance in Identity Texts
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Zerlegen Sie das deutsche Kompositum «die Sprachidentitätsdebatte» nach der Grundwort-Regel. Welcher Bestandteil bestimmt den Artikel «die» und die Kernbedeutung?',
    answer: 'Das letzte Grundwort «die Debatte»',
    distractors: [
      'Der erste Bestandteil «die Sprache» ganz am Wortanfang',
      'Der mittlere Teil «Identität» ohne Rücksicht auf das Ende',
      'Der verbindende Fugenlaut «-s-» in der Wortmitte',
    ],
    rationale: 'In every German compound noun, the final base noun («Grundwort»: here «die Debatte») strictly determines both grammatical gender and the core thing being named.',
    wrongReasons: [
      'The initial modifier («Sprach-») specifies what the debate is about rather than governing grammatical gender.',
      'Middle modifiers narrow meaning further but never determine the compound\'s article or plural.',
      'The linking consonant «-s-» («Fugen-s») eases pronunciation without determining gender or core meaning.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In einem Essay steht: «Wer Vorurteile abbauen will, sollte nicht alle Menschen über einen Kamm scheren.» Was bedeutet die Redewendung «alle über einen Kamm scheren»?',
    answer: 'Unterschiedliche Menschen pauschal gleich bewerten',
    distractors: [
      'Allen Gästen im Friseursalon denselben Haarschnitt empfehlen',
      'Jede einzelne Person äußerst differenziert und individuell betrachten',
      'Sich beim Kämmen am Morgen besonders viel Zeit lassen',
    ],
    rationale: '«Alle über einen Kamm scheren» (literally "shear everyone over one comb") idiomatically means lumping diverse people together under one unfair sweeping stereotype.',
    wrongReasons: [
      'Although rooted historically in wool/hair imagery, the essay uses the idiom figuratively about prejudice.',
      'Treating individuals distinctly is the exact opposite of stereotyping everyone identically.',
      'Morning hair care has nothing to do with dismantling social prejudice in an identity essay.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Dialog in einem Café in Hamburg: A: «Der Zug hat schon wieder Verspätung.» B: «Tja, das ist im Winter halt so.» Welche Haltung drückt die Modalpartikel «halt» in B\'s Antwort aus?',
    answer: 'Pragmatische Hinnahme einer unveränderlichen Lage',
    distractors: [
      'Heftige Wut mit dem Befehl, den Zug sofort anzuhalten',
      'Begeisterte Überraschung über einen unerwarteten Lottogewinn',
      'Zweifel daran, ob es im Dezember überhaupt Winter ist',
    ],
    rationale: 'The unstressed modal particle «halt» (synonymous with «eben») signals calm resignation or acceptance of a fact one cannot change ("that\'s just how it is").',
    wrongReasons: [
      'Unstressed modal «halt» is completely unrelated to the command «Halt!» (Stop!) and conveys mild acceptance.',
      'Winter train delays prompt resigned shrugging («Tja... halt») rather than thrilled celebration.',
      'Speaker B takes winter weather for granted rather than questioning the calendar season.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In einer Biografie liest man: «Nach dem Umzug nach Wien fasste die junge Musikerin rasch Fuß und gründete bald ein eigenes Quartett.» Was bedeutet «Fuß fassen»?',
    answer: 'Sich erfolgreich einleben und eine stabile Grundlage aufbauen',
    distractors: [
      'Sich beim Wandern in den Alpen am rechten Fuß verletzen',
      'Sofort wieder in das ursprüngliche Heimatland zurückkehren',
      'Barfuß durch die verschneite Wiener Innenstadt spazieren',
    ],
    rationale: '«Fuß fassen» (literally "get a footing") idiomatically means settling in successfully and establishing a firm personal or professional foothold in a new place.',
    wrongReasons: [
      'Founding a string quartet soon after arrival confirms thriving adaptation rather than a hiking injury.',
      'Establishing a musical career in Vienna shows lasting settlement rather than immediate departure.',
      'The idiom is purely figurative about social and career integration, not walking barefoot in snow.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Welchen Artikel und welche Bedeutung hat das zusammengesetzte Wort «das Gemeinschaftsgefühl» (die Gemeinschaft + das Gefühl)?',
    answer: '«das» — das Gefühl von Zusammenhalt in einer Gruppe',
    distractors: [
      '«die» — eine rechtliche Vorschrift für städtische Vereine',
      '«der» — ein einzelner Leiter einer großen Musikschule',
      '«die» — ein Gebäude, in dem Familien gemeinsam wohnen',
    ],
    rationale: 'Because the final base noun is «das Gefühl» (neuter), the compound takes «das» and means "sense of community / communal belonging."',
    wrongReasons: [
      'Taking «die» from the first noun «die Gemeinschaft» violates Germany\'s final-Grundwort gender rule.',
      'Neither component refers to a masculine school director or takes the article «der».',
      'A multi-generational building is a «Mehrgenerationenhaus», whereas «-gefühl» denotes a shared feeling.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Auszug aus einer Rede: «Man sollte bei dieser sprachlichen Debatte wirklich die Kirche im Dorf lassen.» Was rät die Rednerin ihrem Publikum?',
    answer: 'Nicht zu übertreiben und das rechte Maß zu bewahren',
    distractors: [
      'Alle historischen Dorfkirchen aus den Städten in die Berge zu versetzen',
      'Den Streit mit möglichst extremen Forderungen weiter anzuheizen',
      'Keine einzige Meinung zur Sprachentwicklung mehr zuzulassen',
    ],
    rationale: '«Die Kirche im Dorf lassen» (literally "leave the church in the village") urges speakers to stay proportionate and avoid exaggerating a minor controversy.',
    wrongReasons: [
      'The proverb is entirely figurative about keeping perspective rather than relocating literal church buildings.',
      'Urging moderation is the exact opposite of escalating a dispute with extreme demands.',
      'Calling for proportion welcomes calm debate rather than censoring all public opinions.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In einem Zeitungsinterview sagt ein Autor: «Meine beiden Muttersprachen stehen nicht im Wettbewerb, sondern ergänzen einander wie zwei Instrumente im Duett.» Welches Bild vermittelt dieser Vergleich?',
    answer: 'Harmonische gegenseitige Bereicherung durch Zweisprachigkeit',
    distractors: [
      'Einen unlösbaren Konflikt, bei dem eine Sprache verschwinden muss',
      'Die Behauptung, dass Musiker grundsätzlich zwei Sprachen lernen müssen',
      'Die Überlegenheit einer Sprache über alle anderen weltweit',
    ],
    rationale: 'Comparing two native languages to two instruments in a duet rejects zero-sum competition («nicht im Wettbewerb») in favor of harmonious creative enrichment.',
    wrongReasons: [
      'He explicitly denies that his two languages compete or force one to disappear.',
      'The musical duet is a metaphor for bilingual harmony rather than a rule imposed on musicians.',
      'A duet relies on balanced partnership rather than ranking one language superior to all others.',
    ],
  },
];

module.exports = { GERMAN_ITEMS_U1_U2 };

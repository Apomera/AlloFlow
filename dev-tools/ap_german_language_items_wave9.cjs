#!/usr/bin/env node
'use strict';

// 80 Original Text-Accessible UTF-8 AP German Language & Culture Deepening Items (Wave 9: 220 -> 300).
// Exact distribution bringing all 6 CED units to [50, 50, 50, 50, 50, 50] and all 36 topics to >= 8/topic:
//   Unit 1 (+13 -> 50): 1.1:2, 1.2:2, 1.3:2, 1.4:2, 1.5:3, 1.6:2
//   Unit 2 (+13 -> 50): 2.1:2, 2.2:2, 2.3:2, 2.4:2, 2.5:3, 2.6:2
//   Unit 3 (+13 -> 50): 3.1:2, 3.2:2, 3.3:2, 3.4:2, 3.5:3, 3.6:2
//   Unit 4 (+13 -> 50): 4.1:2, 4.2:2, 4.3:2, 4.4:2, 4.5:3, 4.6:2
//   Unit 5 (+14 -> 50): 5.1:2, 5.2:2, 5.3:2, 5.4:3, 5.5:3, 5.6:2
//   Unit 6 (+14 -> 50): 6.1:2, 6.2:2, 6.3:2, 6.4:3, 6.5:3, 6.6:2
// Clean UTF-8 German orthography (ä ö ü Ä Ö Ü ß), balanced choice lengths, 0 mojibake.

const GERMAN_ITEMS_WAVE9 = [
  // ===================== UNIT 1: FAMILIE UND GEMEINSCHAFT (+13 -> 50) =====================
  // Topic 1.1 (+2)
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Soziologiebericht): «Immer mehr junge Berufstätige in deutschen Großstädten gründen sogenannte Zweck-WGs oder Wahlfamilien, um hohe Mieten gemeinsam zu tragen und im Alltag füreinander da zu sein.» Was beschreibt dieser Trend?',
    answer: 'Neue solidarische Wohnformen jenseits klassischer Kernfamilien',
    distractors: [
      'Ein gesetzliches Verbot geteilter Wohnungen für Berufstätige',
      'Die Rückkehr aller jungen Erwachsenen auf ländliche Bauernhöfe',
      'Die Abschaffung von Mietverträgen in deutschen Großstädten',
    ],
    rationale: 'Shared apartments («Zweck-WGs») and chosen families («Wahlfamilien») show how urban young adults blend financial practicality with mutual daily care outside traditional nuclear households.',
    wrongReasons: [
      'German housing law permits shared flats rather than forbidding working adults from splitting rent.',
      'The excerpt explicitly discusses rising urban demand rather than a mass migration back to farms.',
      'Tenants still sign formal lease agreements when organizing shared living arrangements in cities.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Statistik Österreich): «Während die Zahl der Mehrpersonenhaushalte mit drei oder mehr Kindern seit 1990 gesunken ist, stellen Einpersonenhaushalte heute in Wien fast die Hälfte aller Wohnungen.» Welche demografische Entwicklung wird sichtbar?',
    answer: 'Zunehmende Individualisierung und kleinere Haushaltsgrößen in Städten',
    distractors: [
      'Starker Anstieg kinderreicher Großfamilien im Wiener Stadtzentrum',
      'Vollständiges Verschwinden alleinstehender Personen aus Österreich',
      'Pflicht für Studierende, bis zum dreißigsten Lebensjahr bei Eltern zu wohnen',
    ],
    rationale: 'Nearly half of Vienna households having a single occupant alongside fewer large families reflects urbanization, longer life expectancy, and growing individualization of living arrangements.',
    wrongReasons: [
      'The data explicitly states that households with three or more children have declined since 1990.',
      'Single-person households now represent nearly half of Vienna homes rather than disappearing.',
      'Austrian youth and students are free to move into independent flats without any age mandate.',
    ],
  },
  // Topic 1.2 (+2)
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Projekt «Wohnen für Hilfe»): «An vielen Universitätsstädten vermitteln Studentenwerke günstigen Wohnraum bei Seniorinnen und Senioren; im Gegenzug helfen die Studierenden beim Einkaufen oder im Garten.» Worauf beruht dieses Modell?',
    answer: 'Gegenseitiger Entlastung zwischen älterer und jüngerer Generation',
    distractors: [
      'Einseitiger finanzieller Ausbeutung ohne Unterstützung im Alltag',
      'Staatlicher Zwangseinweisung aller Rentner in Studentenwohnheime',
      'Ersatz professioneller Krankenpflege durch ungeschulte Nachbarn',
    ],
    rationale: '«Wohnen für Hilfe» pairs affordable housing for students with practical everyday assistance and companionship for seniors, creating structured intergenerational reciprocity.',
    wrongReasons: [
      'Both generations benefit fairly through reduced rent balanced against agreed household assistance hours.',
      'Participation is strictly voluntary and arranged through university housing offices rather than coercion.',
      'The program covers everyday errands and companionship, explicitly excluding licensed medical nursing care.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Pflegebericht): «Rund vier Fünftel der Pflegebedürftigen in Deutschland werden zu Hause versorgt, meist von Angehörigen, die dafür oft ihre Erwerbsarbeit reduzieren müssen.» Welches gesellschaftliche Spannungsfeld zeigt der Text?',
    answer: 'Die Vereinbarkeit von familiärer Pflege und beruflicher Absicherung',
    distractors: [
      'Den vollständigen Mangel an privaten Wohnungen für ältere Bürger',
      'Die Weigerung von Familien, ihre älteren Verwandten zu besuchen',
      'Ein Überangebot an kostenlosen Pflegeheimen in jeder kleinen Gemeinde',
    ],
    rationale: 'When four-fifths of people needing care stay at home supported by relatives who cut work hours, families face heavy strain balancing caregiving duties with career and pension security.',
    wrongReasons: [
      'The tension described involves caregiver employment and support rather than a lack of senior housing.',
      'Relatives are providing the bulk of daily care at home rather than refusing to visit older family members.',
      'Germany faces caregiver shortages and rising nursing-home fees rather than an excess of free facilities.',
    ],
  },
  // Topic 1.3 (+2)
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Gemeindeblatt): «In ländlichen Regionen Deutschlands sichern über eine Million Freiwillige in der Freiwilligen Feuerwehr den Brandschutz — rund um die Uhr und neben ihrem regulären Beruf.» Was verdeutlicht dieses Beispiel?',
    answer: 'Die zentrale Rolle des Ehrenamts für kommunale Daseinsvorsorge',
    distractors: [
      'Das Fehlen jeglicher Brandschutzregeln außerhalb großer Metropolen',
      'Die ausschließliche Finanzierung der Feuerwehr durch private Versicherer',
      'Eine geringe Bereitschaft ländlicher Bürger zu sozialem Engagement',
    ],
    rationale: 'Over a million volunteers staffing Germany\'s «Freiwillige Feuerwehr» alongside regular jobs illustrates how civic volunteering («Ehrenamt») sustains essential public safety in towns and villages.',
    wrongReasons: [
      'Rural municipalities enforce strict fire-safety standards met through trained volunteer brigades.',
      'Local municipal budgets fund fire equipment and stations rather than relying solely on private insurers.',
      'Million-strong volunteer fire membership demonstrates exceptionally high civic commitment in rural areas.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Vereinsrecht): «Ein eingetragener Verein (e. V.) besitzt eine demokratische Satzung, wählt regelmäßig einen Vorstand und verfolgt meist gemeinnützige Zwecke im Sport, in der Kultur oder im Naturschutz.» Was bedeutet «gemeinnützig»?',
    answer: 'Auf das Wohl der Allgemeinheit statt auf privaten Gewinn ausgerichtet',
    distractors: [
      'Ausschließlich für bezahlte Profisportler mit Jahresvertrag geöffnet',
      'Streng geheim und ohne schriftliche Regeln für die Mitglieder',
      'Nur für große Aktiengesellschaften mit Börsennotierung zugelassen',
    ],
    rationale: 'In German civic life, «gemeinnützig» designates nonprofit public-benefit organizations dedicated to community welfare in sports, culture, or conservation rather than private profit.',
    wrongReasons: [
      'Registered clubs welcome amateur community members rather than restricting membership to salaried pros.',
      'Registered clubs must publish formal democratic bylaws («Satzung») and elect officers transparently.',
      'Publicly traded corporations seek shareholder profit and cannot qualify as «gemeinnützige Vereine».',
    ],
  },
  // Topic 1.4 (+2)
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Brauchtum): «Zur Einschulung erhalten Erstklässler im deutschsprachigen Raum eine bunt gefüllte Schultüte mit Süßigkeiten, Stiften und kleinen Geschenken, um den neuen Lebensabschnitt freudig zu feiern.» Welche Funktion hat dieser Brauch?',
    answer: 'Den Übergang in die Schule positiv und rituell zu begleiten',
    distractors: [
      'Die Kinder bereits am ersten Tag durch schwere Prüfungen zu selektieren',
      'Den vollständigen Verzicht auf Schulmaterialien im ersten Halbjahr',
      'Eine rein steuerliche Meldepflicht der Eltern beim Finanzamt',
    ],
    rationale: 'Presenting first graders with a decorated «Schultüte» transforms a potentially anxious milestone into a celebratory family rite of passage welcoming children to school.',
    wrongReasons: [
      'First-day enrollment celebrates starting school rather than administering competitive screening exams.',
      'The cone typically includes useful pencils and small school supplies rather than replacing materials.',
      'Giving a Schultüte is an affectionate family custom completely unrelated to municipal tax filings.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Schweizer Kalender): «Am 1. August begeht die Schweiz ihren Bundesfeiertag mit Höhenfeuern auf Alpengipfeln, Lampionumzügen für Kinder und gemeinschaftlichem Brunch auf Bauernhöfen.» Welche kulturelle Bedeutung hat diese Feier?',
    answer: 'Sie verbindet nationale Geschichte mit regionaler Gemeinschaftspflege',
    distractors: [
      'Sie dient ausschließlich dem internationalen Finanzhandel in Zürich',
      'Sie verbietet öffentliche Versammlungen auf ländlichen Bauernhöfen',
      'Sie ersetzt alle kirchlichen Feiertage im gesamten Jahreskalender',
    ],
    rationale: 'Swiss National Day («Bundesfeiertag») unites memory of the 1291 confederation with local alpine bonfires, lantern parades, and farm brunches that strengthen neighborhood and cantonal ties.',
    wrongReasons: [
      'The festivities center on rural and civic traditions across cantons rather than financial trading.',
      'Farm brunches («1.-August-Brunch auf dem Bauernhof») specifically invite thousands of guests onto farms.',
      'Switzerland retains both cantonal religious holidays and the secular August 1st national celebration.',
    ],
  },
  // Topic 1.5 (+3)
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Familienpolitik): «Durch die sogenannten Partnermonate beim Elterngeld erhalten Paare zwei zusätzliche Fördermonate, wenn beide Elternteile mindestens zwei Monate beruflich pausieren.» Was soll dieser Anreiz fördern?',
    answer: 'Eine gleichberechtigtere Aufteilung der Kinderbetreuung zwischen Eltern',
    distractors: [
      'Die dauerhafte Aufgabe der Erwerbstätigkeit durch beide Elternteile',
      'Den Ausschluss von Vätern aus der frühen Erziehung ihrer Kinder',
      'Die Kürzung staatlicher Familienleistungen bei jeder Teilzeitarbeit',
    ],
    rationale: 'Bonus «Partnermonate» incentivize fathers as well as mothers to take paid parental leave («Elterngeld»), promoting shared caregiving and reducing career penalties on mothers.',
    wrongReasons: [
      'Parental leave is time-limited with job protection so both parents can return to employment.',
      'Partner months were created specifically to boost fathers\' active involvement in infant care.',
      'ElterngeldPlus actually supports parents who combine part-time work with extended childcare allowance.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Kommunalbericht): «Obwohl Kinder in Deutschland ab dem vollendeten ersten Lebensjahr einen Rechtsanspruch auf einen Betreuungsplatz haben, fehlen vielerorts Erzieherinnen und Erzieher.» Welches Problem bleibt bestehen?',
    answer: 'Die Lücke zwischen gesetzlichem Anspruch und praktischem Platzangebot',
    distractors: [
      'Ein fehlendes Interesse junger Familien an früher Kinderbetreuung',
      'Das Verbot kommunaler Kindertagesstätten in deutschen Großstädten',
      'Ein dauerhafter Rückgang der Erwerbsbeteiligung von Müttern',
    ],
    rationale: 'Even with a statutory right («Rechtsanspruch») to childcare from age one, staffing shortages among early childhood educators («Erzieherinnen und Erzieher») leave families struggling to find actual slots.',
    wrongReasons: [
      'Demand from working parents actually outstrips available childcare capacity in many municipalities.',
      'Municipalities actively operate and expand Kita networks rather than banning public daycare.',
      'Rising maternal labor-force participation has heightened demand for reliable early childcare.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Arbeitsmarktstudie): «Die Flexibilisierung durch Homeoffice erleichtert zwar das Abholen aus der Kita, verwischt aber oft die Grenze zwischen Erwerbsarbeit und familiärer Erholungszeit.» Welche Haltung nimmt die Studie ein?',
    answer: 'Differenziert, indem sie Chancen und neue Belastungen abwägt',
    distractors: [
      'Rein ablehnend, weil sie Homeoffice grundsätzlich verbieten möchte',
      'Uneingeschränkt euphorisch ohne Hinweis auf mögliche Nachteile',
      'Gleichgültig gegenüber den Bedürfnissen berufstätiger Eltern',
    ],
    rationale: 'The concessive structure «zwar ... aber» signals a balanced, nuanced evaluation that acknowledges logistical convenience for Kita pickup while warning about blurred work-family boundaries.',
    wrongReasons: [
      'The study explicitly credits remote work with easing childcare logistics rather than demanding a ban.',
      'Warning that boundaries between work and family rest blur clearly tempers any uncritical enthusiasm.',
      'Focusing closely on childcare pickup and family recovery demonstrates strong attention to working parents.',
    ],
  },
  // Topic 1.6 (+2)
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Büroalltag): «Nach fünf Jahren Zusammenarbeit sagte meine Abteilungsleiterin freundlich: ‹Wollen wir nicht endlich zum Du übergehen?›» Welche pragmatische Regel gilt im deutschsprachigen Berufsleben?',
    answer: 'Die ranghöhere oder ältere Person bietet üblicherweise das «Du» an',
    distractors: [
      'Neue Praktikanten duzen ihre Vorgesetzten automatisch am ersten Tag',
      'Kollegen wechseln täglich ohne Absprache zwischen «Sie» und «du»',
      'Das «Sie» wird im gesamten deutschsprachigen Raum nicht mehr benutzt',
    ],
    rationale: 'In formal DACH workplace etiquette, switching from «Sie» to «du» («das Du anbieten») is customarily initiated by the senior, higher-ranking, or older colleague.',
    wrongReasons: [
      'Junior interns normally begin with «Sie» until explicitly invited to use the informal «du» register.',
      'Switching back and forth arbitrarily without mutual agreement violates German social norms.',
      'Formal «Sie» remains standard across business, public offices, and interactions with unfamiliar adults.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'apply',
    prompt: 'Auszug (E-Mail an die Hausverwaltung): «Ich bin sehr zufrieden mit der schnellen Reparatur; die aktuellen Nebenkosten möchte ich aber noch kurz besprechen.» Was bedeutet der falsche Freund «aktuell» hier?',
    answer: 'Gegenwärtig oder derzeit gültig',
    distractors: [
      'Tatsächlich oder in Wirklichkeit wahr',
      'Ehemalig oder vor zehn Jahren abgelaufen',
      'Geheim oder vertraglich streng verboten',
    ],
    rationale: 'German «aktuell» is a classic false friend with English "actual": it means "current" or "up-to-date" (whereas English "actual" translates as «tatsächlich» or «eigentlich»).',
    wrongReasons: [
      'Confusing «aktuell» with English "actual" («tatsächlich») is the exact false-friend error learners must avoid.',
      '«Aktuell» refers to present-day charges rather than expired bills from a decade ago.',
      'Utility statements («Nebenkosten») are routine current documents rather than prohibited secrets.',
    ],
  },

  // ===================== UNIT 2: SPRACHE UND IDENTITÄT (+13 -> 50) =====================
  // Topic 2.1 (+2)
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Sprachatlas): «Wer in Wien ‹Paradeiser› und ‹Erdäpfel› bestellt, meint dasselbe Gemüse, das in Hamburg als ‹Tomaten› und ‹Kartoffeln› auf dem Wochenmarkt verkauft wird.» Was veranschaulicht dieses Beispiel?',
    answer: 'Die plurizentrische Vielfalt gleichberechtigter deutscher Standardvarietäten',
    distractors: [
      'Mangelhafte Grammatikkenntnisse im österreichischen Schulsystem',
      'Eine völlig unverständliche Fremdsprache außerhalb Europas',
      'Ein gesetzliches Verbot regionaler Lebensmittelnamen in Österreich',
    ],
    rationale: 'Austrian standard words like «Paradeiser» and «Erdäpfel» alongside northern German «Tomaten» and «Kartoffeln» demonstrate that German is a pluricentric language with multiple valid national standards.',
    wrongReasons: [
      'Austrian vocabulary is codified in the official «Österreichisches Wörterbuch» rather than being an error.',
      'Both sets of terms belong to standard German varieties spoken across mutually intelligible DACH nations.',
      'Austrian food terminology is explicitly protected, including in official European Union protocols.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Zürich): «In der Deutschschweiz spricht man im Alltag fast überall Schweizerdeutsch (Mundart), während Zeitungen, Gesetze und Nachrichtensendungen auf Schweizer Hochdeutsch erscheinen.» Wie nennt die Linguistik diese Situation?',
    answer: 'Mediale Diglossie mit klarer funktionaler Arbeitsteilung',
    distractors: [
      'Vollständigen Verlust gesprochener Dialekte in Schweizer Kantonen',
      'Ablehnung der deutschen Schriftsprache an Schweizer Universitäten',
      'Gleichsetzung aller Schweizer Dialekte mit Französisch und Italienisch',
    ],
    rationale: 'German-speaking Switzerland exhibits medial diglossia («mediale Diglossie»): spoken everyday life uses Swiss German dialects («Mundart»), while written and formal broadcast domains use Swiss Standard German.',
    wrongReasons: [
      'Swiss German dialects thrive across every social class and age group rather than disappearing.',
      'Universities, newspapers, and statutes actively employ Swiss Standard German in formal writing.',
      'Swiss German «Mundart» belongs to Alemannic German rather than being Romance languages.',
    ],
  },
  // Topic 2.2 (+2)
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Auszug (Minderheitenschutz): «In der Lausitz tragen Ortsschilder sowohl deutsche als auch sorbische Namen, und zweisprachige Kindergärten geben die westslawische Sprache an die nächste Generation weiter.» Welches Ziel verfolgt diese Politik?',
    answer: 'Den lebendigen Erhalt einer anerkannten regionalen Minderheitensprache',
    distractors: [
      'Die schrittweise Verdrängung des Deutschen aus Brandenburg und Sachsen',
      'Die Umwandlung aller Dorfschulen in englischsprachige Internate',
      'Die Abschaffung zweisprachiger Straßenschilder aus Kostengründen',
    ],
    rationale: 'Bilingual German-Sorbian signage and preschools in Lusatia («Lausitz») actively protect and revitalize Sorbian as an officially recognized indigenous minority language in Germany.',
    wrongReasons: [
      'Bilingual signage preserves both German and Sorbian side by side rather than displacing German.',
      'The initiative teaches Sorbian, a West Slavic language, rather than creating English boarding schools.',
      'Public policy expands and protects bilingual place signs instead of removing them for cost savings.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Sprachkolumne): «Sprachpfleger warnen vor unnötigen Anglizismen wie ‹Meeting› statt ‹Besprechung›, während Linguisten betonen, dass Entlehnungen das Deutsche schon seit Jahrhunderten bereichern.» Wie lässt sich die Debatte kennzeichnen?',
    answer: 'Als Spannungsfeld zwischen Sprachbewahrung und natürlichem Sprachwandel',
    distractors: [
      'Als einhellige Zustimmung aller Bürger zu einem Fremdwörterverbot',
      'Als Beweis dafür, dass Deutsch keine eigenen Fachwörter bilden kann',
      'Als rein historisches Thema ohne Bezug zur modernen Medienwelt',
    ],
    rationale: 'Contrasting purist concern over English loans («Anglizismen») with linguists\' historical view of lexical borrowing captures the ongoing cultural debate between preservation and organic language change.',
    wrongReasons: [
      'The passage explicitly presents opposing viewpoints rather than unanimous support for banning loanwords.',
      'German readily coins compound words, even while also absorbing international vocabulary.',
      'Debates over workplace terms like «Meeting» are actively playing out in contemporary media and business.',
    ],
  },
  // Topic 2.3 (+2)
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Stadtrundgang): «Die kleinen Messingtafeln der ‹Stolpersteine› vor Wohnhäusern nennen Namen und Schicksale von Menschen, die im Nationalsozialismus verfolgt und ermordet wurden.» Wozu dient dieses dezentrale Kunstprojekt?',
    answer: 'Das Gedenken unmittelbar in den alltäglichen Stadtraum zu holen',
    distractors: [
      'Historische Erinnerungen ausschließlich in abgelegene Archive zu verbannen',
      'Alte Wohngebäude aus dem neunzehnten Jahrhundert abzureißen',
      'Touristen den Zugang zu historischen Stadtvierteln zu erschweren',
    ],
    rationale: 'Gunter Demnig\'s brass «Stolpersteine» embedded in sidewalks bring concrete, individualized remembrance of Nazi victims directly into everyday neighborhoods rather than confining memory to distant monuments.',
    wrongReasons: [
      'Sidewalk memorials deliberately keep remembrance visible on daily streets rather than locking it in archives.',
      'The plaques honor former residents in front of preserved or rebuilt addresses without demolishing homes.',
      'Stolpersteine invite passersby and visitors to pause and reflect rather than restricting neighborhood access.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Zeitzeugeninterview): «Über drei Jahrzehnte nach dem Mauerfall erleben viele Ostdeutsche die Wiedervereinigung zwiespältig: dankbar für Freiheit und Reisemöglichkeit, aber nachdenklich über verlorene Betriebe.» Was drückt die Sprecherin aus?',
    answer: 'Eine differenzierte Bewertung von Freiheitsgewinn und Umbruchsfolgen',
    distractors: [
      'Den Wunsch nach sofortiger Wiedererrichtung der Berliner Mauer',
      'Die Behauptung, die Wiedervereinigung habe keinerlei Veränderungen gebracht',
      'Ablehnung von Reisefreiheit und demokratischen Grundrechten',
    ],
    rationale: 'Describing post-1989 reunification as ambivalent («zwiespältig»)—celebrating democratic freedom and travel while mourning closed workplaces—captures a nuanced lived perspective.',
    wrongReasons: [
      'The speaker explicitly expresses gratitude for freedom and mobility rather than wanting the Wall rebuilt.',
      'Acknowledging both major freedoms and economic disruption shows profound post-1989 transformation.',
      'Freedom and travel are highlighted as deeply valued gains rather than rejected principles.',
    ],
  },
  // Topic 2.4 (+2)
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Ausstellungstext): «In den 1960er-Jahren kamen Hunderttausende sogenannte Gastarbeiter aus Italien, der Türkei oder Griechenland, blieben jedoch dauerhaft und prägten Kultur, Küche und Wirtschaft der Bundesrepublik.» Welchen Irrtum korrigiert der Text?',
    answer: 'Die frühe Annahme, die Arbeitsmigration sei bloß vorübergehend gewesen',
    distractors: [
      'Die Vorstellung, Deutschland habe damals Arbeitskräfte im Ausland angeworben',
      'Die Tatsache, dass viele Eingewanderte Familien in Deutschland gründeten',
      'Die Bedeutung ausländischer Arbeitskräfte für das Wirtschaftswunder',
    ],
    rationale: 'The historical term «Gastarbeiter» ("guest workers") implied temporary rotation, whereas families settled permanently and reshaped modern German society, culture, and economic prosperity.',
    wrongReasons: [
      'West Germany genuinely signed bilateral labor recruitment treaties («Anwerbeabkommen») in the 1950s–1960s.',
      'Family settlement and cultural contributions are affirmed by the excerpt rather than contradicted.',
      'Migrant workers substantially strengthened West German industrial growth rather than being unimportant.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Essay einer Autorin): «Wer mich ständig fragt, woher ich ‹eigentlich› komme, unterstellt, dass jemand mit türkischem Nachnamen nicht selbstverständlich aus Köln stammen kann.» Was kritisiert die Autorin?',
    answer: 'Alltägliche Ausgrenzung durch enge Vorstellungen von Zugehörigkeit',
    distractors: [
      'Die Neugier von Historikern auf mittelalterliche Kölner Bauwerke',
      'Das Erlernen der türkischen Sprache an deutschen Volkshochschulen',
      'Die Existenz regionaler Dialekte im Rheinland und in Westfalen',
    ],
    rationale: 'Questioning someone\'s «eigentliche» origin because of a non-German surname exposes everyday othering («Alltagsrassismus») rooted in an overly narrow definition of who belongs as German.',
    wrongReasons: [
      'The critique targets exclusionary assumptions about citizenship and identity rather than architectural history.',
      'Adult language classes are unrelated to questioning a Cologne native\'s legitimate belonging.',
      'Regional accents and dialects are not the subject of this reflection on national identity.',
    ],
  },
  // Topic 2.5 (+3)
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Jugendstudie): «Für viele Jugendliche im DACH-Raum spielen Klimaschutz, psychische Gesundheit und eine sinnvolle Arbeit heute eine größere Rolle als klassische Statussymbole wie ein teures Auto.» Was zeigt die Umfrage?',
    answer: 'Einen Wertewandel hin zu Nachhaltigkeit und persönlichem Wohlbefinden',
    distractors: [
      'Gleichgültigkeit der jungen Generation gegenüber ökologischen Fragen',
      'Ein starkes Interesse Jugendlicher an Luxusautos als Hauptlebensziel',
      'Die völlige Ablehnung von Berufstätigkeit und gesellschaftlichem Beitrag',
    ],
    rationale: 'Prioritizing climate protection, mental health, and meaningful work over luxury cars illustrates a clear generational shift toward sustainability and personal well-being.',
    wrongReasons: [
      'Climate protection ranks among young people\'s highest priorities rather than drawing indifference.',
      'The survey explicitly notes that expensive cars hold less appeal than traditional status symbols once did.',
      'Youth still value work strongly, specifically seeking purposeful careers rather than rejecting employment.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Sprachblog): «Wörter aus der Jugendsprache wie ‹cringe› oder ‹Ehrenmann› wandeln sich rasch und dienen vor allem dazu, Gruppenzugehörigkeit auszudrücken und sich von Älteren abzugrenzen.» Welche soziale Funktion hat Jugendsprache?',
    answer: 'Identitätsstiftung innerhalb der eigenen Altersgruppe durch sprachliche Kreativität',
    distractors: [
      'Ersetzung der amtlichen Gesetzessprache in Bundesministerien',
      'Dauerhafte Konservierung mittelalterlicher Rechtschreibregeln',
      'Verhinderung jeder Kommunikation zwischen Gleichaltrigen in der Schule',
    ],
    rationale: 'Rapidly evolving «Jugendsprache» fosters in-group solidarity and playful generational identity among peers rather than threatening formal legal or standard written German.',
    wrongReasons: [
      'Youth slang operates in informal peer contexts rather than replacing official legislative language.',
      'Slang thrives on constant innovation rather than preserving archaic medieval spelling conventions.',
      'Shared slang strengthens communication and belonging among classmates rather than blocking peer dialogue.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Jugendparlament): «In zahlreichen deutschen Städten beraten Jugendgemeinderäte die Kommunalpolitik bei Themen wie Radwegen, Sportplätzen und digitalen Angeboten für Schulen.» Welchen Nutzen hat diese Beteiligung?',
    answer: 'Frühe demokratische Praxis und Berücksichtigung jugendlicher Perspektiven',
    distractors: [
      'Ersatz gewählter Bürgermeister durch unbezahlte Schülerkomitees',
      'Abschaffung kommunaler Verkehrspolitik zugunsten privater Firmen',
      'Ausschluss älterer Einwohner von städtischen Bürgerversammlungen',
    ],
    rationale: 'Youth municipal councils («Jugendgemeinderäte») give teenagers hands-on democratic experience while ensuring city infrastructure like bike lanes and schools reflects youth needs.',
    wrongReasons: [
      'Youth councils advise elected officials and committees rather than replacing mayors.',
      'Public bike lanes and schools remain municipal responsibilities rather than corporate takeovers.',
      'Adding youth advisory voices broadens civic inclusion without barring older citizens from town halls.',
    ],
  },
  // Topic 2.6 (+2)
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Kulturmagazin): «Das deutsche Kompositum ‹Fingerspitzengefühl› beschreibt die feine diplomatische Sensibilität, mit der jemand eine heikle soziale Lage meistert.» Welcher Wortteil bestimmt das grammatische Geschlecht?',
    answer: 'Das letzte Grundwort «das Gefühl» legt das Neutrum fest',
    distractors: [
      'Das erste Bestimmungswort «der Finger» macht das Wort maskulin',
      'Der mittlere Teil «die Spitze» verlangt stets den femininen Artikel',
      'Deutsche Komposita besitzen grundsätzlich keinen bestimmten Artikel',
    ],
    rationale: 'In German compound nouns («Komposita»), the final base noun («Grundwort», here «das Gefühl») always determines grammatical gender and plural formation.',
    wrongReasons: [
      'Modifier stems at the beginning of a compound («Finger-») never govern the overall noun\'s gender.',
      'Middle elements («-spitzen-») clarify meaning but do not assign grammatical gender to the compound.',
      'Every German compound noun takes a definite article governed strictly by its rightmost element.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Gesprächsprotokoll): «‹Das ist mir ehrlich gesagt ein bisschen zu riskant›, bemerkte die Projektleiterin ruhig, statt das Konzept offen zu zerreißen.» Was leisten die Modalpartikeln und Abschwächungen?',
    answer: 'Sie mildern Kritik höflich ab, ohne die sachliche Ablehnung aufzugeben',
    distractors: [
      'Sie zeigen begeisterte Zustimmung zur sofortigen Umsetzung des Plans',
      'Sie beweisen, dass die Sprecherin den Entwurf gar nicht gelesen hat',
      'Sie verwandeln eine geschäftliche Sitzung in einen persönlichen Streit',
    ],
    rationale: 'Pragmatic hedges like «ehrlich gesagt» and «ein bisschen» soften face-threatening criticism in German professional discourse while still clearly communicating substantive reservations.',
    wrongReasons: [
      'Calling a proposal "a bit too risky" is a polite refusal rather than enthusiastic approval.',
      'Evaluating risk level indicates careful review of the proposal rather than unfamiliarity with it.',
      'Calm hedging actively prevents personal conflict rather than escalating the meeting into a quarrel.',
    ],
  },

  // ===================== UNIT 3: SCHÖNHEIT UND ÄSTHETIK (+13 -> 50) =====================
  // Topic 3.1 (+2)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Architekturführer): «In Dessau verband das Bauhaus Handwerk, Kunst und moderne Technik unter dem Leitgedanken, dass klare Formen und lichtdurchflutete Räume dem menschlichen Alltag dienen sollen.» Was prägte die Bauhaus-Ästhetik?',
    answer: 'Funktionalität und schlichte Gestaltung statt überladenem Dekor',
    distractors: [
      'Rückkehr zu prunkvollen barocken Schlössern mit Goldverzierungen',
      'Verzicht auf Glas, Stahl und industrielle Serienproduktion',
      'Bau von fensterlosen Festungen ohne praktischen Wohnnutzen',
    ],
    rationale: 'Walter Gropius and the Dessau Bauhaus championed functional, unadorned design combining craft and industrial materials like glass and steel to improve everyday living.',
    wrongReasons: [
      'Bauhaus explicitly rejected ornate historicist and Baroque ornamentation in favor of clean geometry.',
      'Glass curtain walls, tubular steel, and standardized production were hallmark Bauhaus innovations.',
      'Sunlight, openness, and practical usability stood at the center of Bauhaus residential architecture.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Stadtplanung): «Bei der Sanierung denkmalgeschützter Fachwerkhäuser müssen Eigentümer historische Fassaden bewahren, zugleich aber moderne Wärmedämmung behutsam integrieren.» Welcher Konflikt wird beschrieben?',
    answer: 'Die Balance zwischen historischem Erhalt und zeitgemäßer Klimaeffizienz',
    distractors: [
      'Die Pflicht, alle Fachwerkhäuser durch gläserne Hochhäuser zu ersetzen',
      'Ein gesetzliches Verbot, denkmalgeschützte Gebäude im Winter zu heizen',
      'Das völlige Desinteresse deutscher Städte an ihrer Baugeschichte',
    ],
    rationale: 'Preservation rules («Denkmalschutz») require safeguarding historic half-timbered facades while modern climate targets call for thermal insulation, demanding sensitive architectural compromise.',
    wrongReasons: [
      'Heritage laws strictly protect historic timber-frame structures against demolition and glass replacement.',
      'Thermal retrofitting aims to heat historic residences efficiently rather than banning winter heating.',
      'Strict Denkmalschutz ordinances reflect deep municipal commitment to preserving architectural heritage.',
    ],
  },
  // Topic 3.2 (+2)
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Literaturkritik): «In der deutschsprachigen Gegenwartsliteratur verknüpfen Autorinnen wie Jenny Erpenbeck oder Saša Stanišić oft persönliche Familiengeschichten mit europäischen Umbrüchen des 20. Jahrhunderts.» Welche Wirkung erzielt diese Erzählweise?',
    answer: 'Sie macht abstrakte Zeitgeschichte durch individuelle Schicksale greifbar',
    distractors: [
      'Sie klammert historische Ereignisse vollständig aus der Handlung aus',
      'Sie beschränkt sich ausschließlich auf mittelalterliche Ritterepen',
      'Sie vermeidet jede Reflexion über Erinnerung, Herkunft oder Wandel',
    ],
    rationale: 'Interweaving intimate family stories with twentieth-century European upheavals lets contemporary German-language authors make large historical shifts emotionally concrete and resonant.',
    wrongReasons: [
      'Historical upheavals form an essential structural backdrop rather than being excluded from the plots.',
      'Both authors examine twentieth- and twenty-first-century European history rather than medieval epics.',
      'Memory, origin, and social transformation are central thematic pillars of these contemporary novels.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Buchmesse Leipzig): «Anders als reine Fachmessen lädt das Lesefestival ‹Leipzig liest› Hunderttausende Besucher zu Lesungen in Cafés, Kirchen und Straßenbahnen ein.» Was betont der Vergleichsausdruck «Anders als»?',
    answer: 'Den bewussten Kontrast zur geschlossenen Fachveranstaltung',
    distractors: [
      'Die völlige Übereinstimmung mit einer internen Buchhändlertagung',
      'Die zeitliche Abfolge zweier aufeinanderfolgender Lesungen',
      'Eine bedingte Einschränkung für internationale Buchverlage',
    ],
    rationale: 'The preposition/phrase «anders als» introduces an explicit contrast, highlighting Leipzig\'s open public reading festival in opposition to trade-only industry fairs.',
    wrongReasons: [
      '«Anders als» signals difference rather than equivalence with a closed trade-only conference.',
      'The expression marks a structural contrast rather than chronological sequence between two readings.',
      'It states an established contrast in festival format rather than imposing a condition on publishers.',
    ],
  },
  // Topic 3.3 (+2)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Kulturpolitik): «Deutschland verfügt über rund 140 öffentlich finanzierte Stadt- und Staatstheater mit festen Ensembles, damit anspruchsvolle Bühnenkunst nicht allein vom Ticketverkauf abhängt.» Welches Prinzip steckt dahinter?',
    answer: 'Kultur als öffentlich geförderter Bildungs- und Diskursraum',
    distractors: [
      'Die vollständige Privatisierung aller kommunalen Bühnenbetriebe',
      'Die Verlagerung aller Theateraufführungen in eine einzige Hauptstadt',
      'Die Beschränkung des Spielplans auf kommerzielle Blockbuster-Musicals',
    ],
    rationale: 'Publicly subsidized municipal and state theaters («Stadt- und Staatstheater») reflect Germany\'s «Kulturstaat» tradition of supporting artistic freedom and broad civic access across cities.',
    wrongReasons: [
      'The excerpt specifically highlights public funding rather than private-market ownership of stages.',
      'Decentralized ensembles across roughly 140 venues distribute theater nationwide rather than only in Berlin.',
      'Public subsidies shield experimental and classical repertory from relying strictly on commercial hits.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Filmfestival): «Die Internationale Filmfestspiele Berlin (Berlinale) gelten als besonders politisches Publikumsfestival, bei dem neben Weltpremieren auch Diskussionsrunden zu Menschenrechten stattfinden.» Was zeichnet die Berlinale aus?',
    answer: 'Die Verbindung von künstlerischem Kino, Öffentlichkeit und Gesellschaftsdebatte',
    distractors: [
      'Der Ausschluss regulärer Kinobesucher zugunsten geschlossener Jurys',
      'Die Beschränkung des Programms auf historische Stummfilme vor 1930',
      'Das Verbot politischer Dokumentarfilme im offiziellen Wettbewerb',
    ],
    rationale: 'Unlike purely trade-focused festivals, the Berlinale combines international premieres with open public screenings («Publikumsfestival») and active civic debate on human rights.',
    wrongReasons: [
      'Being a «Publikumsfestival» means everyday Berlin moviegoers buy tickets alongside critics and juries.',
      'World premieres feature contemporary global cinema rather than restricting programming to silent films.',
      'Politically engaged documentaries and dramas are signature staples of the Berlinale program.',
    ],
  },
  // Topic 3.4 (+2)
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (UNESCO-Kulturerbe): «In der Wiener Kaffeehauskultur darf man stundenlang bei einer einzigen Melange sitzen, internationale Zeitungen lesen, diskutieren oder an literarischen Texten schreiben.» Was verkörpert diese Tradition?',
    answer: 'Einen entschleunigten öffentlichen Raum für Austausch und Kreativität',
    distractors: [
      'Ein strenges Zeitlimit von fünfzehn Minuten für jeden Kaffeegast',
      'Das Verbot von Zeitungen, Büchern und Gesprächen am Nebentisch',
      'Eine rein industrielle Schnellgastronomie zum raschen Mitnehmen',
    ],
    rationale: 'Recognized by UNESCO as intangible cultural heritage, the Viennese coffeehouse («Wiener Kaffeehaus») functions as an extended living room welcoming unhurried reading, conversation, and writing.',
    wrongReasons: [
      'Guests are famously welcome to linger for hours over a single coffee without being rushed out.',
      'Wooden newspaper holders, quiet reading, and lively literary conversation define the coffeehouse atmosphere.',
      'Coffeehouse culture stands in deliberate contrast to hurried grab-and-go fast-food chains.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Musikszene): «Deutschsprachiger Hip-Hop, Indie-Pop und elektronische Clubkultur aus Berlin oder Wien verbinden heute lokale Dialekte und mehrsprachige Texte mit globalen Rhythmen.» Was zeigt diese Entwicklung?',
    answer: 'Wie moderne Musik kulturelle Vielfalt und sprachliche Kreativität vereint',
    distractors: [
      'Dass klassische Orchester im DACH-Raum gesetzlich aufgelöst wurden',
      'Dass zeitgenössische Musiker nur noch auf Latein oder Englisch singen',
      'Dass regionale Dialekte in der modernen Popkultur unerwünscht sind',
    ],
    rationale: 'Blending regional dialects and multilingual lyrics with global beats in Berlin and Vienna shows how contemporary DACH music dynamically expresses multicultural urban identity.',
    wrongReasons: [
      'Vibrant pop and club scenes coexist alongside Germany\'s and Austria\'s renowned classical orchestras.',
      'The passage explicitly notes German-language, dialect, and multilingual lyrics rather than abandoning German.',
      'Artists intentionally weave local dialects into hip-hop and indie songs to convey authenticity.',
    ],
  },
  // Topic 3.5 (+3)
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Modebericht): «Junge Labels in München und Zürich setzen verstärkt auf ‹Slow Fashion›: langlebige Naturstoffe, transparente Lieferketten in Europa und kostenlose Reparaturservices.» Welcher ästhetische Wert rückt in den Vordergrund?',
    answer: 'Nachhaltige Qualität und Beständigkeit statt kurzlebiger Wegwerfmode',
    distractors: [
      'Möglichst billige Massenware, die nach einer Saison entsorgt wird',
      'Geheimhaltung der Produktionsbedingungen in ausländischen Fabriken',
      'Verbot jeglicher Ausbesserung beschädigter Kleidungsstücke',
    ],
    rationale: '«Slow Fashion» designers redefine beauty and style around durable natural textiles, transparent European sourcing, and repairability rather than disposable seasonal trends.',
    wrongReasons: [
      'Slow fashion explicitly counters cheap single-season fast fashion through long-lasting craftsmanship.',
      'Transparent supply chains are highlighted as a core commitment rather than concealing production.',
      'Offering free repairs actively extends garment lifespans instead of forbidding mending.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Medienkritik): «Bearbeitete Filterbilder in sozialen Netzwerken erzeugen bei Jugendlichen häufig unrealistische Körperideale, weshalb Aufklärungskampagnen authentische Vielfalt sichtbar machen wollen.» Welche Ursache-Wirkungs-Beziehung nennt der Text?',
    answer: 'Digitale Bildbearbeitung verstärkt Druck, dem Gegenkampagnen entgegenwirken',
    distractors: [
      'Aufklärungskampagnen fördern noch stärkere digitale Fotoretusche',
      'Jugendliche nutzen soziale Netzwerke grundsätzlich ohne Fotofilter',
      'Körperideale bleiben über Jahrhunderte hinweg völlig unverändert',
    ],
    rationale: 'The connector «weshalb» ("which is why") links the causal chain: filtered social-media images foster unrealistic body ideals, prompting awareness campaigns that celebrate authentic diversity.',
    wrongReasons: [
      'Awareness campaigns work to showcase unretouched diversity rather than promoting heavier filtering.',
      'The excerpt states that edited filter images are prevalent enough to shape youth self-perception.',
      'Shifting beauty norms influenced by digital platforms prove that body ideals evolve with media.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Designmuseum): «Der Industriedesigner Dieter Rams formulierte das Motto ‹Weniger, aber besser› und prägte mit klaren, intuitiv bedienbaren Alltagsgeräten das moderne Produktdesign weltweit.» Was bedeutet dieses Leitprinzip?',
    answer: 'Reduktion auf das Wesentliche bei hoher Gebrauchsqualität',
    distractors: [
      'Möglichst viele dekorative Knöpfe ohne erkennbare Funktion',
      'Verzicht auf Langlebigkeit zugunsten bunter Verpackungen',
      'Beschränkung von Design auf unverkäufliche Museumsstücke',
    ],
    rationale: 'Dieter Rams\'s famous maxim «Weniger, aber besser» ("Less, but better") prioritizes uncluttered clarity, intuitive usability, and lasting craftsmanship in everyday objects.',
    wrongReasons: [
      'Adding unnecessary decorative buttons directly contradicts Rams\'s minimalist principle of restraint.',
      'Rams championed enduring product quality rather than superficial packaging over durability.',
      'His designs were created for mass-produced everyday radios, clocks, and appliances.',
    ],
  },
  // Topic 3.6 (+2)
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Auszug (Theaterrezension): «Die Regisseurin betonte im Gespräch, ihre Inszenierung wolle keine fertigen Antworten liefern, sondern das Publikum zum Nachdenken anregen.» Warum steht hier der Konjunktiv I («wolle»)?',
    answer: 'Um die Aussage der Regisseurin neutral als indirekte Rede wiederzugeben',
    distractors: [
      'Um einen unerfüllbaren Wunsch in der Vergangenheit auszudrücken',
      'Um einen direkten Befehl an die Schauspieler auf der Bühne zu erteilen',
      'Um die Zukunft des Theaters im Futur II grammatisch anzuzeigen',
    ],
    rationale: 'In German journalism and arts criticism, Konjunktiv I («wolle») marks objective indirect speech («indirekte Rede»), attributing the claim to the director without endorsing or mocking it.',
    wrongReasons: [
      'Unfulfilled past wishes take Konjunktiv II past («hätte gewollt»), not present Konjunktiv I.',
      'Direct stage commands use the imperative mood rather than third-person Konjunktiv I.',
      'Future perfect («Futur II») uses «werden» plus past participle and infinitive, unlike «wolle».',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Ausstellungskritik): «Zwar bestechen die großformatigen Fotografien durch ihre Lichtführung, doch bleibt die historische Einordnung in den knappen Wandtexten leider oberflächlich.» Wie urteilt der Rezensent?',
    answer: 'Lobend zur visuellen Gestaltung, aber kritisch zum fehlenden Kontext',
    distractors: [
      'Völlig vernichtend ohne ein einziges positives Wort zur Fotografie',
      'Unkritisch begeistert von der Ausführlichkeit aller Wandtexte',
      'Unentschlossen, weil er die Ausstellung nicht selbst besucht hat',
    ],
    rationale: 'The «Zwar ... doch» contrast paired with «bestechen» ("captivate") and «leider oberflächlich» ("unfortunately superficial") signals strong praise for lighting alongside critique of thin wall texts.',
    wrongReasons: [
      'Calling the lighting captivating explicitly praises the visual craft rather than condemning everything.',
      'Labeling the wall texts brief and superficial clearly faults rather than praises their depth.',
      'Detailed comments on large-format lighting and wall captions confirm firsthand exhibition viewing.',
    ],
  },

  // ===================== UNIT 4: NATURWISSENSCHAFT UND TECHNOLOGIE (+13 -> 50) =====================
  // Topic 4.1 (+2)
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Verbraucherzentrale): «Dank der europäischen Datenschutz-Grundverordnung (DSGVO) haben Bürgerinnen und Bürger das Recht zu erfahren, welche persönlichen Daten Unternehmen speichern, und deren Löschung zu verlangen.» Was stärkt die DSGVO?',
    answer: 'Die informationelle Selbstbestimmung der einzelnen Nutzerinnen und Nutzer',
    distractors: [
      'Den ungehinderten Verkauf privater Gesundheitsdaten an Werbefirmen',
      'Die Pflicht aller Bürger, ihre Passwörter öffentlich zu registrieren',
      'Die Abschaffung von Verschlüsselung bei privaten E-Mail-Konten',
    ],
    rationale: 'Rights to inspect and request erasure of stored personal data under the GDPR («DSGVO») reinforce Germany\'s strong constitutional tradition of informational self-determination.',
    wrongReasons: [
      'GDPR strictly restricts unauthorized commercial resale of sensitive personal and health records.',
      'Privacy regulations protect personal credentials rather than forcing citizens to register passwords publicly.',
      'Data-protection standards encourage robust encryption instead of weakening private communication security.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Medienbildung): «Da algorithmische Feeds besonders empörende Beiträge verstärken, trainieren Schulen Quellenkritik, damit Jugendliche Desinformation von seriösem Journalismus unterscheiden können.» Welche Kompetenz wird gefördert?',
    answer: 'Kritische Informations- und Medienkompetenz im digitalen Alltag',
    distractors: [
      'Blindes Vertrauen in jede virale Meldung mit vielen Kommentaren',
      'Vollständiger Verzicht auf digitale Nachrichten in der Oberstufe',
      'Programmierung werbefinanzierter Algorithmen für Fake News',
    ],
    rationale: 'Teaching source verification («Quellenkritik») in response to outrage-amplifying feeds builds critical media literacy so students can evaluate credibility and spot disinformation.',
    wrongReasons: [
      'High engagement often correlates with emotional outrage, so students learn skepticism rather than blind trust.',
      'Schools equip youth to navigate digital news responsibly rather than banning online journalism.',
      'Media education helps citizens counter disinformation rather than building deceptive algorithms.',
    ],
  },
  // Topic 4.2 (+2)
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Verwaltungsreform): «Viele deutsche Kommunen stellen Anträge für Wohnsitzanmeldung oder Geburtsurkunden auf Online-Portale um, doch bleiben persönliche Termine im Bürgeramt für weniger digitale Menschen erhalten.» Warum dieser Doppelweg?',
    answer: 'Um Effizienz zu steigern und zugleich digitale Ausgrenzung zu verhindern',
    distractors: [
      'Um Papierformulare für alle Altersgruppen verpflichtend zu machen',
      'Um ältere Menschen von kommunalen Dienstleistungen auszuschließen',
      'Weil Online-Portale rechtlich in keinem Bundesland zulässig sind',
    ],
    rationale: 'Offering online municipal portals alongside in-person «Bürgeramt» appointments streamlines bureaucracy while preserving equitable access for seniors or residents without digital tools.',
    wrongReasons: [
      'Digital portals deliberately reduce mandatory paper forms for residents who prefer online filing.',
      'Keeping in-person office hours explicitly protects older or offline citizens against exclusion.',
      'Germany\'s Online Access Act («Onlinezugangsgesetz») actively promotes legal e-government portals.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Schulbericht): «Der ‹DigitalPakt Schule› finanzierte zwar Glasfaseranschlüsse und Tablets, doch mahnen Lehrkräfte, dass ohne dauerhafte IT-Wartung und Fortbildung die Geräte im Unterricht wenig nützen.» Was ist die Kernforderung?',
    answer: 'Technikbeschaffung nachhaltig mit pädagogischer Schulung und Support zu verknüpfen',
    distractors: [
      'Alle Schulcomputer wieder einzusammeln und durch Kreidetafeln zu ersetzen',
      'Schülerinnen und Schüler selbst für die Bezahlung des Schul-WLANs heranzuziehen',
      'Ausschließlich neue Tablets zu kaufen, ohne Lehrkräfte einzubeziehen',
    ],
    rationale: 'Teachers stress that hardware funding under «DigitalPakt Schule» only improves learning when backed by ongoing technical maintenance («IT-Wartung») and teacher professional development.',
    wrongReasons: [
      'Educators ask for better maintenance and training rather than discarding classroom technology altogether.',
      'Public infrastructure funding remains a state and municipal duty rather than charging students for Wi-Fi.',
      'Buying more hardware without teacher training repeats the exact shortfall the report criticizes.',
    ],
  },
  // Topic 4.3 (+2)
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Auszug (Gesundheitswesen): «Mit dem elektronischen Rezept (E-Rezept) und der elektronischen Patientenakte sollen Doppeluntersuchungen vermieden und Wechselwirkungen von Medikamenten schneller erkannt werden.» Welchen Nutzen nennt der Auszug?',
    answer: 'Bessere medizinische Koordination und höhere Arzneimittelsicherheit',
    distractors: [
      'Ersatz ausgebildeter Ärztinnen und Ärzte durch automatische Verkaufsautomaten',
      'Abschaffung der ärztlichen Schweigepflicht gegenüber Arbeitgebern',
      'Höhere Zuzahlungen für Patienten bei jeder digitalen Verschreibung',
    ],
    rationale: 'Digital prescriptions («E-Rezept») and electronic patient records streamline clinical handoffs, avoid redundant diagnostic tests, and alert clinicians quickly to harmful drug interactions.',
    wrongReasons: [
      'Licensed physicians still prescribe medications and oversee care rather than being replaced by vending machines.',
      'Medical confidentiality remains strictly protected under German and European health-privacy law.',
      'E-prescriptions streamline pharmacy fulfillment without imposing extra surcharges on insured patients.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Landmedizin): «In dünn besiedelten Regionen Brandenburgs ergänzen Videosprechstunden und mobile Versorgungsbusse die wenigen Hausarztpraxen vor Ort.» Welches strukturelle Problem wird damit adressiert?',
    answer: 'Der Ärztemangel und lange Anfahrtswege im ländlichen Raum',
    distractors: [
      'Ein Überfluss an leer stehenden Fachkliniken in kleinen Dörfern',
      'Die Ablehnung moderner Diagnostik durch ländliche Krankenhäuser',
      'Das Fehlen gesetzlicher Krankenversicherungen in Ostdeutschland',
    ],
    rationale: 'Telemedicine («Videosprechstunden») and mobile clinic buses bridge healthcare gaps caused by rural general-practitioner shortages and long travel distances in sparsely populated areas.',
    wrongReasons: [
      'Rural regions face shortages of primary-care clinics rather than an excess of empty specialist hospitals.',
      'Adopting tele-consultations shows openness to innovative care models rather than rejecting diagnostics.',
      'Germany\'s statutory health insurance system covers residents uniformly across eastern and western states.',
    ],
  },
  // Topic 4.4 (+3)
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Industriebericht): «In mittelständischen Betrieben der ‹Industrie 4.0› übernehmen vernetzte Roboter belastende Routinearbeiten, während Fachkräfte die Anlagen überwachen und flexibel weiterentwickeln.» Wie verändert sich die Arbeit?',
    answer: 'Sie verschiebt sich von körperlicher Routine hin zu Steuerung und Qualifikation',
    distractors: [
      'Alle menschlichen Fachkräfte werden sofort vollständig entlassen',
      'Fabriken kehren zur unmechanisierten Handarbeit ohne Strom zurück',
      'Berufliche Weiterbildung verliert in vernetzten Betrieben jeden Wert',
    ],
    rationale: 'In Germany\'s «Mittelstand» adoption of «Industrie 4.0», networked automation absorbs strenuous repetitive tasks while shifting human roles toward monitoring, problem-solving, and continuous upskilling.',
    wrongReasons: [
      'The report explicitly highlights skilled workers supervising and improving systems rather than total layoffs.',
      'Smart networked robotics represent advanced automation rather than a retreat to unpowered handcraft.',
      'Operating complex digital systems increases rather than diminishes the value of ongoing vocational training.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Ethikrat): «Künstliche Intelligenz kann zwar Radiologen bei der Früherkennung von Tumoren unterstützen, darf jedoch die letztverantwortliche ärztliche Entscheidung und menschliche Aufklärung nicht ersetzen.» Welche Grenze zieht der Ethikrat?',
    answer: 'KI bleibt ein Hilfsmittel unter menschlicher Verantwortung und Kontrolle',
    distractors: [
      'Jeder Einsatz von Software in Krankenhäusern muss sofort verboten werden',
      'Algorithmen sollen künftig Diagnosen völlig autonom ohne Ärzte stellen',
      'Patienten verlieren bei KI-Einsatz ihr Recht auf persönliche Aufklärung',
    ],
    rationale: 'The German Ethics Council («Ethikrat») draws a clear human-in-the-loop boundary: AI may assist diagnostic accuracy, but legal, ethical, and communicative accountability must remain with physicians.',
    wrongReasons: [
      'The statement endorses assistive screening tools rather than demanding a blanket hospital software ban.',
      'Fully autonomous algorithm-only diagnosis directly violates the principle of final physician accountability.',
      'Preserving personal human explanation («menschliche Aufklärung») explicitly safeguards patient rights.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (EU-KI-Verordnung): «Hochrisiko-Anwendungen künstlicher Intelligenz — etwa bei Bewerbungsverfahren oder Kreditprüfungen — unterliegen strengen Transparenz- und Fairnessprüfungen gegen Diskriminierung.» Welches Risiko soll begrenzt werden?',
    answer: 'Verdeckte Benachteiligung durch verzerrte Trainingsdaten und Intransparenz',
    distractors: [
      'Die freiwillige Nutzung digitaler Rechtschreibprüfungen im Privatbereich',
      'Die Veröffentlichung wissenschaftlicher Grundlagenforschung an Hochschulen',
      'Die Herstellung energieeffizienter Haushaltsgeräte in der Industrie',
    ],
    rationale: 'Auditing high-risk AI in hiring and credit scoring directly targets algorithmic bias and opaque decision-making that could unfairly discriminate against applicants.',
    wrongReasons: [
      'Everyday personal spell-checkers are low-risk tools rather than regulated high-risk screening systems.',
      'Open academic research is distinct from commercial hiring or lending algorithms.',
      'Energy-efficient home appliances do not raise employment or credit discrimination risks.',
    ],
  },
  // Topic 4.5 (+2)
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Energiewende): «Weil Windkraft an der Nordsee und Solarenergie im Süden je nach Wetter schwanken, investiert Deutschland verstärkt in Stromtrassen, Batteriespeicher und grünen Wasserstoff.» Warum sind diese Investitionen nötig?',
    answer: 'Um erneuerbare Energie verlässlich zu speichern und landesweit zu verteilen',
    distractors: [
      'Um Wind- und Solaranlagen möglichst rasch wieder abzuschalten',
      'Weil Sonne und Wind täglich genau die gleiche Strommenge liefern',
      'Um den Stromverbrauch der Haushalte künstlich zu verdoppeln',
    ],
    rationale: 'Because wind and solar output fluctuates geographically and with weather, north-south transmission lines («Stromtrassen»), battery storage, and green hydrogen are vital to keep the grid stable.',
    wrongReasons: [
      'Grid and storage investments enable higher renewable shares rather than shutting down clean generators.',
      'The excerpt explicitly notes weather-driven variability rather than constant daily generation.',
      'Storage and transmission balance supply and demand rather than trying to double household consumption.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Verkehrswende): «Mit Radschnellwegen zwischen Vororten und Innenstädten sowie dicht getakteten S-Bahnen wollen Städte wie Münster und Wien den täglichen Autopendelverkehr spürbar reduzieren.» Was ist das Hauptziel?',
    answer: 'Attraktive klimafreundliche Alternativen für den täglichen Arbeitsweg schaffen',
    distractors: [
      'Den gesamten öffentlichen Nahverkehr zugunsten breiterer Autobahnen abbauen',
      'Radfahrer vollständig aus allen Innenstadtbereichen verbannen',
      'Pendler zwingen, ihre Arbeitsplätze in Nachbarländer zu verlegen',
    ],
    rationale: 'Express commuter cycling routes («Radschnellwege») paired with frequent suburban rail («S-Bahn») make low-emission commuting fast and appealing enough to replace car trips.',
    wrongReasons: [
      'Expanding frequent S-Bahn trains strengthens public transit rather than dismantling it for highways.',
      'Dedicated cycle highways actively prioritize safe biking into city centers instead of banning cyclists.',
      'Improving regional transit helps commuters reach existing workplaces cleanly rather than relocating jobs.',
    ],
  },
  // Topic 4.6 (+2)
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Datentabelle — Strommix 2024): «Anteil erneuerbarer Energien an der öffentlichen Nettostromerzeugung: Wind 33 %, Solar 14 %, Biomasse 9 %, Wasserkraft 5 %; fossile Energien 39 %.» Welche Aussage stimmt mit den Zahlen überein?',
    answer: 'Erneuerbare Energien deckten zusammen über sechzig Prozent des Strommixes',
    distractors: [
      'Fossile Energien lieferten mehr als die Hälfte der gesamten Strommenge',
      'Wasserkraft erzeugte deutlich mehr Strom als Wind- und Solarenergie',
      'Windkraft allein lag unter dem gemeinsamen Anteil von Biomasse und Wasser',
    ],
    rationale: 'Summing the renewable shares (33% wind + 14% solar + 9% biomass + 5% hydro = 61%) confirms that renewables supplied over 60% of public net electricity generation, exceeding fossil fuels (39%).',
    wrongReasons: [
      'Fossil fuels accounted for 39%, well below half of the public electricity supply.',
      'Hydroelectricity at 5% was far smaller than wind (33%) or solar (14%).',
      'Wind alone (33%) more than doubled the combined share of biomass and hydro (14%).',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Auszug (Forschungsbericht): «Die neue Wärmepumpe arbeitet selbst bei Minusgraden effizient, sofern das Gebäude über eine ausreichende Dämmung verfügt.» Welche logische Funktion erfüllt der Konnektor «sofern»?',
    answer: 'Er nennt eine notwendige Bedingung für das beschriebene Ergebnis',
    distractors: [
      'Er drückt einen unauflösbaren Widerspruch zwischen zwei Fakten aus',
      'Er gibt einen rein zeitlichen Rückblick auf abgeschlossene Versuche an',
      'Er leitet ein konkretes Gegenbeispiel ohne jede Einschränkung ein',
    ],
    rationale: 'The formal subordinating conjunction «sofern» ("provided that / as long as") introduces a conditional requirement—adequate building insulation—for the heat pump\'s sub-zero efficiency.',
    wrongReasons: [
      'Contradiction or concession is signaled by «obwohl» or «dennoch», whereas «sofern» states a condition.',
      'Past temporal sequence uses connectors like «nachdem», not the conditional conjunction «sofern».',
      '«Sofern» explicitly limits the claim to cases meeting the insulation condition rather than removing limits.',
    ],
  },

  // ===================== UNIT 5: ALLTAG UND LEBENSQUALITÄT (+14 -> 50) =====================
  // Topic 5.1 (+2)
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Hochschulkompass): «Im Unterschied zu klassischen Universitäten legen Fachhochschulen (Hochschulen für Angewandte Wissenschaften) besonderen Wert auf Praxissemester, kleine Seminargruppen und Projekte mit Unternehmen.» Was zeichnet eine Fachhochschule aus?',
    answer: 'Starke Anwendungsorientierung und enger Bezug zur Berufspraxis',
    distractors: [
      'Ausschließlicher Fokus auf rein theoretische Grundlagenforschung',
      'Fehlende staatliche Anerkennung der erworbenen Bachelorabschlüsse',
      'Pflicht zum Studium ohne jegliche Praktika oder Projektarbeit',
    ],
    rationale: 'Universities of Applied Sciences («Fachhochschulen» / HAW) combine accredited academic degrees with mandatory practical semesters, small classes, and hands-on industry projects.',
    wrongReasons: [
      'Pure theoretical research characterizes traditional research universities more than applied Fachhochschulen.',
      'Bachelor\'s and master\'s degrees from German Fachhochschulen are fully accredited across Europe.',
      'Applied practical semesters are a core requirement rather than being omitted from the curriculum.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Übergangsjahr): «Nach dem Abitur leisten viele junge Menschen ein Freiwilliges Soziales oder Ökologisches Jahr (FSJ/FÖJ), um praktische Erfahrungen zu sammeln und sich beruflich zu orientieren.» Welchen Wert hat dieses Jahr?',
    answer: 'Gemeinnütziges Engagement verbunden mit persönlicher Berufsorientierung',
    distractors: [
      'Unmittelbarer Einstieg in das höchste Gehaltsniveau ohne Ausbildung',
      'Verlust der Studienberechtigung für öffentliche Universitäten',
      'Gesetzlicher Zwang zur sofortigen Aufnahme eines Medizinstudiums',
    ],
    rationale: 'A voluntary social or ecological gap year («FSJ/FÖJ») lets high-school graduates contribute to clinics, schools, or conservation projects while clarifying future study or career goals.',
    wrongReasons: [
      'Volunteers receive a modest stipend («Taschengeld») rather than a senior professional salary.',
      'Completing an FSJ or FÖJ preserves—and can even strengthen—university admission prospects.',
      'Participation is voluntary and spans diverse social, cultural, and environmental fields beyond medicine.',
    ],
  },
  // Topic 5.2 (+2)
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Wohnungspolitik Wien): «Im Wiener Gemeindebau lebt fast jeder vierte Einwohner in qualitätsvollen, dauerhaft bezahlbaren städtischen Wohnungen, was soziale Durchmischung in den Bezirken stärkt.» Welches Ziel erreicht dieses Modell?',
    answer: 'Bezahlbares Wohnen ohne soziale Ausgrenzung in einzelnen Vierteln',
    distractors: [
      'Konzentration wohlhabender Haushalte hinter geschlossenen Mauern',
      'Kurzfristige Vermietung aller städtischen Wohnungen an Touristen',
      'Abschaffung langfristiger Mietverträge für arbeitende Familien',
    ],
    rationale: 'Vienna\'s famous municipal housing («Gemeindebau») keeps rents permanently affordable for broad income groups, fostering socially mixed neighborhoods across the city.',
    wrongReasons: [
      'Broad eligibility actively promotes socioeconomic mixing rather than creating gated wealthy enclaves.',
      'Municipal flats are reserved for long-term local residents rather than short-term tourist rentals.',
      'Austrian and Viennese municipal housing prioritizes stable, indefinite leases for residents.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Mobilitätsbericht): «Das deutschlandweit gültige Deutschlandticket für den öffentlichen Nahverkehr vereinfacht das Pendeln über Tarifgrenzen hinweg, stößt im ländlichen Raum aber bei seltenen Busverbindungen an Grenzen.» Was zeigt die Bilanz?',
    answer: 'Ein einfacher Tarif hilft vor allem dort, wo das Verkehrsnetz bereits dicht ist',
    distractors: [
      'Das Ticket gilt ausschließlich für Hochgeschwindigkeitszüge wie den ICE',
      'Ländliche Regionen besitzen überall ein dichteres Busnetz als Großstädte',
      'Niemand im städtischen Nahverkehr nutzt verbundübergreifende Abonnements',
    ],
    rationale: 'A unified nationwide local-transit pass removes complex regional fare zones, yet rural commuters still need more frequent bus and rail service to fully benefit.',
    wrongReasons: [
      'The Deutschlandticket covers regional and local transit («Nahverkehr») rather than long-distance ICE trains.',
      'The passage explicitly notes that sparse rural bus schedules limit the ticket\'s usefulness outside cities.',
      'Cross-zone simplification has made the pass especially popular among urban and suburban commuters.',
    ],
  },
  // Topic 5.3 (+2)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Kulinarik): «Mit über 3.000 registrierten Brotsorten gehört die deutsche Brotkultur zum immateriellen Kulturerbe; viele Handwerksbäckereien setzen wieder auf langen Sauerteig und regionales Getreide.» Was schätzen Kunden daran?',
    answer: 'Handwerkliche Vielfalt, Geschmackstiefe und regionale Herkunft',
    distractors: [
      'Einheitliches industrielles Weißbrot ohne regionale Unterschiede',
      'Möglichst kurze Backzeiten durch künstliche Zusatzstoffe',
      'Vollständige Einfuhr aller Backwaren aus Übersee',
    ],
    rationale: 'Germany\'s UNESCO-listed bread culture («Brotkultur») celebrates regional craft diversity, slow sourdough fermentation, and locally milled grains over uniform industrial loaves.',
    wrongReasons: [
      'Over 3,000 registered varieties highlight extraordinary regional diversity rather than uniform white bread.',
      'Long sourdough fermentation develops natural flavor and digestibility rather than relying on additives.',
      'Artisan bakeries emphasize regional grains rather than importing mass-baked goods from overseas.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Ernährungstrend): «In Kantinen von Universitäten und Großbetrieben wächst der Anteil vegetarischer und regionaler Bio-Gerichte stetig, weil Gesundheit, Tierwohl und Klimaschutz beim Essen zusammengedacht werden.» Was erklärt diesen Wandel?',
    answer: 'Veränderte Werte verbinden persönlichen Genuss mit ökologischer Verantwortung',
    distractors: [
      'Ein allgemeines Gesetz, das Fleisch in allen Restaurants verbietet',
      'Sinkendes Interesse von Studierenden an bezahlbarem Mensaessen',
      'Der vollständige Rückzug biologischer Landwirtschaft aus dem DACH-Raum',
    ],
    rationale: 'Expanding vegetarian and organic regional options in campus «Mensen» and workplace cafeterias reflects consumers linking personal health, animal welfare, and climate impact.',
    wrongReasons: [
      'Cafeterias are responding to shifting demand and sustainability goals rather than a nationwide meat ban.',
      'Students continue relying heavily on affordable campus dining halls while requesting greener menus.',
      'Organic agriculture («Bio-Landbau») has expanded notably in Austria, Germany, and Switzerland.',
    ],
  },
  // Topic 5.4 (+3)
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Stadtkultur): «In städtischen Kleingartenanlagen (Schrebergärten) bauen Familien ohne eigenen Hausgarten Gemüse an, pflegen Nachbarschaften und finden naturnahe Erholung mitten im Ballungsraum.» Welche Funktion erfüllen Schrebergärten?',
    answer: 'Sie verbinden kostengünstige Erholung, Naturkontakt und Gemeinschaftsleben',
    distractors: [
      'Sie dienen als industrielle Gewerbegebiete für große Logistikzentren',
      'Sie erlauben den Bau mehrstöckiger Bürogebäude im Grüngürtel',
      'Sie sind ausschließlich wohlhabenden Villenbesitzern vorbehalten',
    ],
    rationale: 'Allotment garden clubs («Schrebergärten») give apartment dwellers affordable green space for growing food, relaxing in nature, and cultivating neighborhood ties.',
    wrongReasons: [
      'Allotment colonies are protected recreational green spaces rather than commercial freight zones.',
      'Strict allotment rules («Bundeskleingartengesetz») limit garden sheds and prohibit commercial towers.',
      'Schrebergärten originated specifically to give urban working-class renters access to fresh air and gardens.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Alpentourismus): «Sanfter Tourismus in Österreich und der Schweiz fördert Bahnreisen, markierte Wanderwege und regionale Gasthöfe, um empfindliche Bergökosysteme vor Überlastung zu schützen.» Welcher Grundgedanke leitet dieses Konzept?',
    answer: 'Erholung in der Natur im Einklang mit lokalem Umwelt- und Kulturschutz',
    distractors: [
      'Unbegrenzter Ausbau mehrspuriger Bergautobahnen bis zu jedem Gipfel',
      'Vollständige Schließung der Alpen für alle Wanderer und Urlauber',
      'Bevorzugung kurzer Wochenendflüge gegenüber umweltfreundlichen Bahnreisen',
    ],
    rationale: 'Sustainable alpine tourism («sanfter Tourismus») balances regional hospitality with rail access and trail stewardship so sensitive mountain habitats are not overwhelmed.',
    wrongReasons: [
      'Gentle tourism deliberately curbs car congestion rather than carving highways up fragile peaks.',
      'The model welcomes respectful visitors via trains and marked trails instead of banning all travel.',
      'Encouraging rail travel directly replaces polluting short-haul flights rather than favoring them.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Freizeitstudie): «Die deutsche ‹Feierabend›-Kultur und strenge Ladenöffnungszeiten am Sonntag schützen eine kollektive Ruhezeit, stoßen bei Berufstätigen mit unregelmäßigen Schichten aber manchmal auf Kritik.» Welche Debatte spiegelt der Text?',
    answer: 'Die Abwägung zwischen gemeinsamem Ruheschutz und individueller Flexibilität',
    distractors: [
      'Einen vollständigen Konsens für durchgehende 24-Stunden-Sonntagsöffnung',
      'Das Fehlen gesetzlicher Arbeitszeitregeln im deutschsprachigen Raum',
      'Die Abschaffung von Freizeitvereinen und familiären Sonntagsausflügen',
    ],
    rationale: 'Protected Sunday rest («Sonntagsruhe») and «Feierabend» safeguard shared recovery time for retail workers and families, though shift workers sometimes want more flexible shopping hours.',
    wrongReasons: [
      'Sunday shop-closing rules remain fiercely defended by unions and churches rather than facing consensus repeal.',
      'Strict statutory limits on working hours and Sunday trade are precisely what spark the discussion.',
      'Sunday rest traditionally supports family outings and club sports rather than abolishing them.',
    ],
  },
  // Topic 5.5 (+3)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Sozialsystem): «In der gesetzlichen Krankenversicherung gilt das Solidaritätsprinzip: Beiträge richten sich nach dem Einkommen, während medizinische Leistungen nach dem tatsächlichen Bedarf gewährt werden.» Was bedeutet dieses Prinzip?',
    answer: 'Stärkere Schultern tragen gemeinsam die Gesundheitskosten für alle Versicherten',
    distractors: [
      'Chronisch Kranke müssen grundsätzlich die höchsten Grundbeiträge zahlen',
      'Nur Spitzenverdiener erhalten Zugang zu notwendigen Krankenhausbehandlungen',
      'Arbeitgeber leisten keinerlei Beitrag zur Krankenversicherung ihrer Beschäftigten',
    ],
    rationale: 'Under Germany\'s statutory health insurance «Solidaritätsprinzip», income-based contributions pool risk across healthy and ill members so everyone receives needed medical care.',
    wrongReasons: [
      'Statutory premiums depend on income rather than penalizing chronically ill members with higher rates.',
      'Medical care is provided according to clinical need regardless of whether someone earns high or low wages.',
      'German employers and employees split statutory health-insurance contributions nearly equally.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Arbeitsrecht): «Beschäftigte in Deutschland genießen bei ärztlich bescheinigter Krankheit bis zu sechs Wochen volle Entgeltfortzahlung durch den Arbeitgeber, damit sich niemand krank zur Arbeit schleppen muss.» Welchen gesellschaftlichen Nutzen verfolgt diese Regel?',
    answer: 'Gesundheitsschutz, rasche Genesung und geringere Ansteckungsgefahr im Betrieb',
    distractors: [
      'Finanzielle Bestrafung von Arbeitnehmenden bei jeder Erkältung',
      'Ersatz medizinischer Behandlung durch unbezahlten Jahresurlaub',
      'Pflicht für kranke Beschäftigte, Überstunden im Büro nachzuholen',
    ],
    rationale: 'Full employer-paid sick leave («Entgeltfortzahlung im Krankheitsfall») enables workers to recover properly without financial panic and keeps contagious illnesses out of workplaces.',
    wrongReasons: [
      'Continued full salary explicitly prevents income loss rather than punishing sick employees.',
      'Certified sick days are legally separate from paid vacation («Urlaub») and do not consume holiday days.',
      'Sick leave relieves ill employees from working rather than demanding overtime in the office.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Prävention): «Viele Krankenkassen bezuschussen zertifizierte Kurse für Rückengymnastik, Stressbewältigung oder Ernährungsberatung, weil Vorbeugung langfristig Leid und Behandlungskosten senkt.» Was kennzeichnet diesen Ansatz?',
    answer: 'Aktive Gesundheitsvorsorge statt bloßer Behandlung bestehender Krankheiten',
    distractors: [
      'Einstellung der Kostenübernahme für akute Operationen im Krankenhaus',
      'Zwang für alle Versicherten, an Leistungssportwettkämpfen teilzunehmen',
      'Verzicht auf ärztliche Vorsorgeuntersuchungen im Erwachsenenalter',
    ],
    rationale: 'Subsidizing certified back-health, stress-management, and nutrition classes exemplifies preventive healthcare («Prävention»), reducing chronic illness and long-term system costs.',
    wrongReasons: [
      'Preventive subsidies supplement—never replace—full coverage for acute surgeries and hospital stays.',
      'Participation in wellness courses is voluntary and accessible rather than requiring competitive athletics.',
      'Health funds also encourage routine medical checkups alongside lifestyle prevention classes.',
    ],
  },
  // Topic 5.6 (+2)
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Auszug (Erörterung): «Obwohl eine Vier-Tage-Woche die Zufriedenheit vieler Beschäftigter steigern könnte, warnen Handwerksbetriebe vor engeren Terminplänen bei anhaltendem Fachkräftemangel.» Wie baut der Satz eine überzeugende Argumentation auf?',
    answer: 'Er räumt ein Gegenargument ein und stellt ihm ein praktisches Bedenken gegenüber',
    distractors: [
      'Er wiederholt dieselbe These zweimal ohne jede Gegenperspektive',
      'Er lehnt sachliche Argumente ab und stützt sich allein auf Emotionen',
      'Er verzichtet auf jeden Nebensatz und jede konzessive Verknüpfung',
    ],
    rationale: 'Using the concessive clause «Obwohl ... könnte» before presenting craft businesses\' staffing concern models persuasive AP argumentative essays («Erörterung») that weigh counterarguments fairly.',
    wrongReasons: [
      'The sentence deliberately pairs a pro-wellbeing argument with a contrasting operational constraint.',
      'Referencing worker satisfaction and skilled-labor shortages grounds the debate in concrete facts.',
      '«Obwohl» is precisely a subordinating concessive conjunction linking dependent and main clauses.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Verwaltungsmitteilung): «Im kommenden Frühjahr werden entlang der Hauptstraße zwanzig neue Bäume gepflanzt und zwei zusätzliche Zebrastreifen angelegt.» Warum nutzt die Mitteilung das Vorgangspassiv («werden ... gepflanzt»)?',
    answer: 'Um die geplanten Maßnahmen statt einzelner ausführender Personen zu betonen',
    distractors: [
      'Um ein abgeschlossenes Ereignis aus dem vergangenen Jahrhundert zu schildern',
      'Um den Bürgern eine persönliche Einladung in informeller Sprache zu senden',
      'Um die Maßnahmen als völlig unwahrscheinlich und erfunden abzutun',
    ],
    rationale: 'German official notices frequently employ the process passive («Vorgangspassiv») to keep focus objectively on upcoming public actions rather than naming specific municipal crews.',
    wrongReasons: [
      'Present-tense «werden» with «im kommenden Frühjahr» indicates upcoming future work, not last-century history.',
      'Passive voice establishes formal institutional tone rather than casual personal invitations.',
      'Indicative passive announces confirmed municipal plans rather than treating them as fictional.',
    ],
  },

  // ===================== UNIT 6: GLOBALE HERAUSFORDERUNGEN (+14 -> 50) =====================
  // Topic 6.1 (+2)
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Alpenbericht): «Durch die Erderwärmung schmelzen die Gletscher in der Schweiz und in Österreich rapide ab, was nicht nur den sommerlichen Wasserhaushalt großer Flüsse verändert, sondern auch Steinschläge im Hochgebirge begünstigt.» Welche Folgen nennt der Text?',
    answer: 'Gefährdete Wasserversorgung im Sommer und instabilere Berghänge',
    distractors: [
      'Starkes Wachstum neuer Eisflächen in tiefen Alpentälern',
      'Völlige Unabhängigkeit großer Flüsse von alpiner Schneeschmelze',
      'Rückgang von Naturgefahren durch wärmeren Permafrost im Gebirge',
    ],
    rationale: 'Rapid alpine glacier retreat disrupts summer meltwater feeding rivers like the Rhine and Danube while thawing permafrost destabilizes high-mountain rockfaces and triggers rockfalls.',
    wrongReasons: [
      'The report explicitly describes rapid glacier shrinkage rather than expanding valley ice.',
      'Major European rivers depend significantly on summer alpine meltwater during dry periods.',
      'Warming weakens frozen alpine permafrost and increases rockfall risk rather than lowering hazards.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Stadtökologie): «Um sommerliche Hitzeinseln abzuschwächen, entsiegeln deutsche Städte asphaltierte Plätze, begrünen Fassaden und richten schattige ‹Schwammstadt›-Parks ein, die Starkregen aufnehmen.» Was verbindet diese Maßnahmen?',
    answer: 'Klimaanpassung an Hitze und Extremregen direkt im bebauten Stadtraum',
    distractors: [
      'Ausbau großflächiger Parkplätze aus dunklem Asphalt im Stadtzentrum',
      'Beseitigung städtischer Bäume zugunsten größerer Einkaufszentren',
      'Verzicht auf Regenwasserrückhaltung bei neuen Wohnquartieren',
    ],
    rationale: 'Unsealing concrete, greening facades, and creating "sponge city" («Schwammstadt») parks simultaneously cool urban heat islands and absorb sudden heavy cloudbursts.',
    wrongReasons: [
      'Dark asphalt traps heat and blocks drainage, so cities are removing pavement rather than expanding it.',
      'Urban cooling requires adding shade trees and greenery rather than clearing vegetation for malls.',
      'The sponge-city design explicitly prioritizes local rainwater retention instead of rapid runoff.',
    ],
  },
  // Topic 6.2 (+2)
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Verbrauchertipp): «Das Mindesthaltbarkeitsdatum (MHD) ist kein Wegwerfdatum: Viele Joghurts, Nudeln oder Konserven sind nach kurzem Riechen und Probieren noch lange genießbar.» Welchem Problem wirkt diese Aufklärung entgegen?',
    answer: 'Der unnötigen Lebensmittelverschwendung in privaten Haushalten',
    distractors: [
      'Dem Verbot, abgepackte Lebensmittel überhaupt mit einem Datum zu versehen',
      'Einem Mangel an Supermärkten in mittelgroßen deutschen Städten',
      'Der Verwechslung von Glascontainern mit der gelben Wertstofftonne',
    ],
    rationale: 'Clarifying that «Mindesthaltbarkeitsdatum» ("best before") guarantees peak quality rather than sudden spoilage helps households avoid discarding safe food unnecessarily.',
    wrongReasons: [
      'Food-labeling laws still require best-before dates while educating shoppers on what the date actually means.',
      'Food waste stems from overbuying and misreading labels rather than a shortage of supermarkets.',
      'The consumer advice concerns pantry food waste rather than sorting glass versus packaging bins.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Kreislaufwirtschaft): «In ehrenamtlichen Repair-Cafés reparieren Tüftler gemeinsam mit Nachbarn defekte Toaster, Fahrräder oder Radios, statt funktionstüchtige Geräte nach kleinen Schäden zu entsorgen.» Welches Ziel steht im Mittelpunkt?',
    answer: 'Ressourcenschonung durch längere Nutzungsdauer und geteiltes Wissen',
    distractors: [
      'Förderung möglichst schneller Neukäufe bei kleinsten Defekten',
      'Verkauf gebrauchter Elektronik zu überhöhten Luxuspreisen',
      'Abschaffung gesetzlicher Sicherheitsstandards für Elektrogeräte',
    ],
    rationale: 'Community «Repair-Cafés» embody the circular economy («Kreislaufwirtschaft») by extending product lifespans, reducing electronic waste, and passing on practical repair skills.',
    wrongReasons: [
      'Repairing broken items directly counters throwaway consumption rather than driving faster replacement purchases.',
      'Volunteer Repair-Cafés operate on community solidarity and donations rather than luxury reselling.',
      'Skilled volunteers test repairs responsibly rather than dismantling electrical safety norms.',
    ],
  },
  // Topic 6.3 (+2)
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Wirtschaftskunde): «Die Soziale Marktwirtschaft verbindet freien Wettbewerb mit sozialem Ausgleich — etwa durch Tarifautonomie, Kündigungsschutz und soziale Sicherungsnetze.» Worauf zielt dieses Ordnungsmodell ab?',
    answer: 'Wirtschaftliche Leistungsfähigkeit mit sozialer Teilhabe zu versöhnen',
    distractors: [
      'Alle privaten Betriebe vollständig unter zentrale Planwirtschaft zu stellen',
      'Jede staatliche Arbeits- und Sozialregulierung dauerhaft abzuschaffen',
      'Gewerkschaften und Arbeitgeberverbände gesetzlich zu verbieten',
    ],
    rationale: 'Germany\'s «Soziale Marktwirtschaft» (championed after 1945) pairs competitive private enterprise with collective bargaining, worker protections, and welfare safeguards to share prosperity.',
    wrongReasons: [
      'It maintains private initiative and market competition rather than central state command planning.',
      'Social protections and dismissal safeguards distinguish it sharply from unregulated laissez-faire.',
      'Collective bargaining autonomy («Tarifautonomie») explicitly relies on strong unions and employer associations.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Lieferkettengesetz): «Große Unternehmen in Deutschland müssen ihre globalen Lieferketten auf Kinderarbeit und schwere Umweltverstöße prüfen, was Kritiker als bürokratisch, Menschenrechtsgruppen aber als längst überfällig bewerten.» Was zeigt dieser Streit?',
    answer: 'Den Zielkonflikt zwischen globaler Verantwortung und betrieblichem Prüfaufwand',
    distractors: [
      'Einigkeit darüber, dass Lieferketten keinerlei Kontrolle benötigen',
      'Das Ende internationalen Handels zwischen Europa und anderen Kontinenten',
      'Die Behauptung, Umweltverstöße kämen in globalen Lieferketten nie vor',
    ],
    rationale: 'Debate over Germany\'s Supply Chain Due Diligence Act («Lieferkettengesetz») reflects the real policy tension between enforcing human-rights and environmental standards abroad and managing corporate compliance costs.',
    wrongReasons: [
      'Human-rights groups strongly advocate binding oversight rather than agreeing to leave supply chains unchecked.',
      'The statute sets ethical due-diligence rules for global trade rather than ending international commerce.',
      'The law was enacted precisely because labor and ecological abuses persist in global production networks.',
    ],
  },
  // Topic 6.4 (+3)
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Demografiebericht): «Da in den nächsten zehn Jahren die geburtenstarken Jahrgänge in Rente gehen, werben Krankenhäuser, Handwerk und IT-Branche gezielt um qualifizierte Zuwanderung und raschere Anerkennung ausländischer Abschlüsse.» Welche Ursache nennt der Text?',
    answer: 'Den altersbedingten Fachkräftemangel in zentralen Berufsfeldern',
    distractors: [
      'Einen plötzlichen Überschuss an arbeitslosen Pflegekräften und Ingenieuren',
      'Die Schließung aller deutschen Berufsschulen in den kommenden Jahren',
      'Ein gesetzliches Verbot, ausländische Hochschuldiplome zu prüfen',
    ],
    rationale: 'Retiring baby-boom cohorts («geburtenstarke Jahrgänge») create acute labor shortages across healthcare, trades, and IT, prompting faster credential recognition and skilled immigration.',
    wrongReasons: [
      'Hospitals and engineering firms face severe shortages rather than a surplus of unemployed specialists.',
      'Vocational schools remain vital alongside skilled immigration rather than shutting down.',
      'Reforms aim to speed up—not ban—the official recognition of foreign degrees and certifications.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Integrationskurs): «Staatlich geförderte Integrationskurse verbinden intensiven Deutschunterricht mit einem Orientierungskurs über Grundgesetz, Geschichte und Alltagskultur in Deutschland.» Welches Ziel hat diese Kombination?',
    answer: 'Sprachliche Selbstständigkeit und gesellschaftliche Teilhabe von Anfang an',
    distractors: [
      'Abschottung neu Zugewanderter von beruflichen Ausbildungswegen',
      'Verzicht auf jede Vermittlung demokratischer Grundrechte im Kurs',
      'Ersatz regulärer Schulpflicht für Kinder durch kurze Abendseminare',
    ],
    rationale: 'Combining German language instruction with civic orientation on the Basic Law («Grundgesetz») equips newcomers for employment, daily independence, and democratic participation.',
    wrongReasons: [
      'Language proficiency and civic orientation directly open pathways into apprenticeships and careers.',
      'Constitutional rights under the Grundgesetz are a central pillar of the orientation module.',
      'Integration courses serve adult newcomers and never replace full-time compulsory schooling for children.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Europabildung): «Über das Austauschprogramm Erasmus+ studieren oder absolvieren junge Europäerinnen und Europäer Praktika im Nachbarland und erleben so eine gemeinsame europäische Identität im Alltag.» Was fördert Erasmus+?',
    answer: 'Grenzüberschreitende Verständigung und gelebte europäische Bürgerschaft',
    distractors: [
      'Die Wiedereinführung dauerhafter Grenzzölle zwischen EU-Staaten',
      'Die Beschränkung akademischer Mobilität auf eine einzige Nationalsprache',
      'Den Abbau gemeinsamer Forschungsprojekte zwischen Universitäten',
    ],
    rationale: 'Living, studying, and interning across borders through Erasmus+ builds intercultural empathy, multilingual skills, and tangible European citizenship among young people.',
    wrongReasons: [
      'Erasmus+ celebrates open European mobility rather than reviving tariff barriers between member states.',
      'Exchange semesters expose participants to multiple European languages rather than enforcing monolingualism.',
      'Academic exchanges strengthen inter-university collaboration instead of dismantling joint research.',
    ],
  },
  // Topic 6.5 (+3)
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Politische Bildung — Schweiz): «In der Schweiz können Bürgerinnen und Bürger mittels Volksinitiative und Referendum unmittelbar über Verfassungsänderungen und neue Gesetze abstimmen.» Welche Staatsform wird hier beschrieben?',
    answer: 'Direkte Demokratie mit weitreichender unmittelbarer Bürgerbeteiligung',
    distractors: [
      'Eine absolute Monarchie ohne gewählte Volksvertretung',
      'Ein Zentralstaat, in dem Bürger niemals an Abstimmungen teilnehmen',
      'Die vollständige Abschaffung von Kantonen und Gemeinderechten',
    ],
    rationale: 'Popular initiatives («Volksinitiativen») and binding referendums («Referenden») are signature instruments of Switzerland\'s direct democracy («direkte Demokratie»).',
    wrongReasons: [
      'Switzerland is a federal republic with both parliament and direct citizen ballots, not a monarchy.',
      'Swiss voters go to the polls several times each year on federal, cantonal, and local referendums.',
      'Swiss federalism preserves strong cantonal and municipal autonomy rather than abolishing local rights.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Auszug (Medienordnung): «Der öffentlich-rechtliche Rundfunk in Deutschland, Österreich und der Schweiz wird durch Beiträge der Haushalte finanziert, um unabhängig von staatlicher Weisung und rein kommerziellem Quotendruck zu berichten.» Wozu dient diese Finanzierung?',
    answer: 'Der Sicherung unabhängiger, vielfältiger und faktenbasierter Information',
    distractors: [
      'Der direkten Kontrolle aller Nachrichtensendungen durch einzelne Ministerien',
      'Dem Verbot privater Zeitungen und unabhängiger Onlinemagazine',
      'Der ausschließlichen Ausstrahlung von Werbesendungen ohne Nachrichten',
    ],
    rationale: 'Public-service broadcasting («öffentlich-rechtlicher Rundfunk», e.g., ARD, ZDF, ORF, SRF) funded via household fees is designed to safeguard editorial independence from both state censorship and pure ad-driven sensationalism.',
    wrongReasons: [
      'Constitutional broadcasting freedom («Staatsferne») bars government ministries from directing newsrooms.',
      'Public broadcasters operate alongside a wide ecosystem of private newspapers, magazines, and TV networks.',
      'Public channels carry strict informational, cultural, and educational mandates rather than airing only ads.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Zivilgesellschaft): «Von friedlichen Klimademonstrationen bis zu lokalen Bürgerinitiativen gegen Flächenfraß nutzen Menschen im DACH-Raum ihr Versammlungsrecht, um politische Debatten anzustoßen.» Was zeigt diese Praxis?',
    answer: 'Eine lebendige demokratische Streitkultur innerhalb rechtsstaatlicher Grenzen',
    distractors: [
      'Die Abschaffung parlamentarischer Wahlen durch Straßenproteste',
      'Das Fehlen verfassungsmäßiger Meinungs- und Versammlungsfreiheit',
      'Die Ablehnung jeder politischen Beteiligung außerhalb von Wahltagen',
    ],
    rationale: 'Peaceful demonstrations and local civic petitions («Bürgerinitiativen») illustrate active democratic participation exercising constitutional freedom of assembly between elections.',
    wrongReasons: [
      'Civic activism informs and pressures elected parliaments rather than replacing democratic elections.',
      'Open peaceful rallies demonstrate robust constitutional protection of speech and assembly rights.',
      'Engaging year-round through initiatives shows citizens participate actively well beyond election day.',
    ],
  },
  // Topic 6.6 (+2)
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'evaluate',
    prompt: 'Auszug (Leitartikel-Synthese): «Während Quelle 1 die rasche Einführung höherer CO2-Preise fordert, mahnt Quelle 2 ein sozial gestaffeltes ‹Klimageld› an, damit einkommensschwache Haushalte nicht überfordert werden.» Wie verhalten sich beide Quellen zueinander?',
    answer: 'Quelle 2 ergänzt das Klimaziel aus Quelle 1 um eine soziale Ausgleichskomponente',
    distractors: [
      'Quelle 2 leugnet den Klimawandel und lehnt jede Umweltpolitik vollständig ab',
      'Beide Quellen fordern die vollständige Abschaffung aller Steuern und Abgaben',
      'Quelle 1 und Quelle 2 behandeln zwei völlig unzusammenhängende Themen',
    ],
    rationale: 'In AP multi-source synthesis, pairing Source 1\'s carbon pricing with Source 2\'s socially tiered rebate («Klimageld») shows complementary policy design reconciling ecological ambition with social fairness.',
    wrongReasons: [
      'Advocating a compensatory «Klimageld» accepts carbon pricing while protecting lower-income families.',
      'Carbon pricing relies on targeted environmental levies rather than abolishing taxation altogether.',
      'Both sources directly address how to design effective and equitable climate-pricing policy.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Diplomatische Erklärung): «Angesichts wachsender globaler Krisen bekräftigen die Partnerstaaten ihre Absicht, die Zusammenarbeit in Forschung und Katastrophenschutz nachhaltig auszubauen.» Welchen Stil prägt die Formulierung «Angesichts ... bekräftigen»?',
    answer: 'Gehobenen, sachlich-offiziellen Stil diplomatischer und redaktioneller Texte',
    distractors: [
      'Umgangssprachlichen Slang aus privaten Chatnachrichten unter Jugendlichen',
      'Stark emotionale Umgangssprache mit zahlreichen Ausrufezeichen',
      'Fehlerhafte Satzstellung ohne grammatischen Bezug zum Hauptsatz',
    ],
    rationale: 'The genitive preposition «angesichts» ("in view of") combined with formal verbs like «bekräftigen» ("reaffirm") exemplifies elevated diplomatic and editorial German register.',
    wrongReasons: [
      'Formal genitive prepositions and official verbs belong to diplomatic statements rather than teen chat slang.',
      'The statement maintains measured institutional composure without exclamation marks or emotional outbursts.',
      'Placing the prepositional phrase in Position 1 followed by the finite verb «bekräftigen» is textbook German V2 syntax.',
    ],
  },
];

module.exports = { GERMAN_ITEMS_WAVE9 };

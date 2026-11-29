#!/usr/bin/env node
'use strict';

// 72 Original Text-Accessible UTF-8 AP German Language & Culture Items:
// Unit 5 (36 items: 5.1-5.6 x 6) & Unit 6 (36 items: 6.1-6.6 x 6).
// Clean UTF-8 German orthography (ä ö ü Ä Ö Ü ß), concise balanced choices, 0 mojibake.

const GERMAN_ITEMS_U5_U6 = [
  // ===================== UNIT 5: FACTORS THAT IMPACT THE QUALITY OF LIFE (36 items) =====================
  // Topic 5.1 (6 items): Education Systems: Gymnasium, Duale Ausbildung, and Tuition-Free Universities
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «In der dualen Ausbildung erlernen Jugendliche über drei Jahre einen anerkannten Beruf — an drei bis vier Tagen im Betrieb gegen Ausbildungsvergütung und an ein bis zwei Tagen in der Berufsschule.» Welchen Vorteil bietet dieses System?',
    answer: 'Bezahlte Praxiserfahrung verbunden mit fundierter Fachtheorie',
    distractors: [
      'Hohe private Studiengebühren ohne bezahlte praktische Mitarbeit',
      'Verzicht auf jede theoretische Schulbildung nach der Grundschule',
      'Einschränkung auf wenige einfache Hilfstätigkeiten ohne Abschluss',
    ],
    rationale: 'Pairing paid company practice («Betrieb») with vocational theory («Berufsschule») equips apprentices with real workplace mastery, income, and a nationally respected credential.',
    wrongReasons: [
      'Apprentices receive a monthly training salary («Ausbildungsvergütung») rather than paying steep tuition.',
      'Classroom instruction at the Berufsschule one to two days weekly guarantees strong theoretical foundations.',
      'Over 300 skilled professions—from engineering tech to banking—conclude with recognized official exams.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «An öffentlichen deutschen Universitäten fallen in der Regel keine regulären Studiengebühren an; bedürftige Studierende erhalten zusätzlich staatliche BAföG-Förderung für Miete und Lebenshaltung.» Welches Bildungsideal zeigt sich?',
    answer: 'Hochschulbildung als öffentliches Gut für soziale Chancengleichheit',
    distractors: [
      'Beschränkung von Universitätsplätzen auf wohlhabende Familien',
      'Vollständige Abschaffung staatlicher Unterstützung für Studierende',
      'Pflicht, das Studium ausschließlich über private Bankkredite zu finanzieren',
    ],
    rationale: 'Tuition-free public universities backed by means-tested BAföG aid reflect Germany\'s view of higher education as a public good open regardless of parental income.',
    wrongReasons: [
      'Eliminating regular tuition and offering BAföG explicitly prevents family wealth from barring admission.',
      'BAföG provides structured state living-expense aid rather than abolishing student support.',
      'Half of BAföG is a non-repayable grant and the other half an interest-free capped loan, unlike commercial bank debt.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Schweiz): «In der Schweiz beginnen rund zwei Drittel der Jugendlichen eine berufliche Lehre, können aber über die Berufsmaturität jederzeit an eine Fachhochschule wechseln.» Was gewährleistet diese «Durchlässigkeit»?',
    answer: 'Aufstiegschancen ohne frühe Sackgasse im Bildungsweg',
    distractors: [
      'Dauerhafte Sperrung jedes akademischen Studiums nach einer Lehre',
      'Verbot handwerklicher Ausbildungen für leistungsstarke Jugendliche',
      'Pflicht für alle Jugendlichen, sofort mit fünfzehn ein Doktorat zu starten',
    ],
    rationale: 'Educational permeability («Durchlässigkeit») via the «Berufsmaturität» lets Swiss apprentices progress smoothly into universities of applied sciences, preventing early dead ends.',
    wrongReasons: [
      'The Berufsmaturität specifically opens doors to higher education rather than blocking academic study.',
      'Two-thirds of Swiss youth—including top students—proudly choose rigorous apprenticeships.',
      'Doctorates follow university master\'s degrees rather than starting at age fifteen.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Bildungsdebatte): «Kritiker des frühen gegliederten Schulsystems bemängeln, dass die Aufteilung nach der vierten Klasse den Bildungserfolg noch zu stark vom Elternhaus abhängig macht.» Was wünschen sich Reformbefürworter?',
    answer: 'Längeres gemeinsames Lernen für fairere Entwicklungschancen',
    distractors: [
      'Eine noch frühere Trennung der Kinder bereits im Kindergarten',
      'Die Abschaffung der Grundschule in allen deutschen Bundesländern',
      'Höhere Schulgebühren für staatliche Gymnasien und Gesamtschulen',
    ],
    rationale: 'Concern that separating 10-year-olds after grade four reinforces socioeconomic disparities drives calls for longer shared schooling («längeres gemeinsames Lernen») and comprehensive schools.',
    wrongReasons: [
      'Reformers seek to delay early tracking rather than sorting even younger kindergarteners.',
      'Elementary school remains universally valued; debate centers on when secondary tracking begins.',
      'Public German schools remain tuition-free rather than charging fees to widen equity.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Österreich): «Wer in Österreich die zentrale Matura erfolgreich besteht, erhält die allgemeine Hochschulreife für Universitäten im In- und Ausland.» Wofür steht «Matura»?',
    answer: 'Die österreichische (und schweizerische) Reifeprüfung am Ende der Oberschule',
    distractors: [
      'Eine ärztliche Untersuchung vor der Einschulung mit sechs Jahren',
      'Ein halbjähriges Praktikum in einer kleinen Handwerksbäckerei',
      'Die Abschlussprüfung nach dem vierten Jahr der Volksschule',
    ],
    rationale: '«Die Matura» is the Austrian and Swiss counterpart to Germany\'s «Abitur»—the secondary-school capstone examination conferring university-entrance eligibility («Hochschulreife»).',
    wrongReasons: [
      'School-entry checkups happen at age six, whereas the Matura qualifies graduates for universities.',
      'The Matura is an academic secondary diploma rather than a six-month bakery internship.',
      'Fourth-grade primary school completion does not grant university admission across Europe.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «Dank des Semesterbeitrags fahren Studierende an vielen deutschen Hochschulen mit dem integrierten Semesterticket landesweit im Nahverkehr und essen vergünstigt in der Mensa.» Welchen Alltagseffekt hat das?',
    answer: 'Niedrige Lebenshaltungskosten erleichtern das Studieren im Alltag',
    distractors: [
      'Studierende dürfen öffentliche Busse und Bahnen überhaupt nicht nutzen',
      'Die Hochschulmensa verkauft Speisen teurer als schicke Restaurants',
      'Der Semesterbeitrag entspricht amerikanischen Privatstudiengebühren',
    ],
    rationale: 'Bundling affordable nationwide transit («Semesterticket») and subsidized «Mensa» dining into modest semester fees keeps everyday student living costs manageable.',
    wrongReasons: [
      'The integrated Semesterticket actively encourages daily student travel on public transit.',
      'Student unions («Studierendenwerke») subsidize Mensa meals well below commercial restaurant prices.',
      'Modest administrative semester contributions cover transit and student services rather than high tuition.',
    ],
  },

  // Topic 5.2 (6 items): Housing (Mietrecht, Gemeindebau in Wien), Urban Planning, and Public Transit
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Wien): «Rund sechzig Prozent der Wiener Bevölkerung leben in kommunalen Gemeindebauten oder geförderten Genossenschaftswohnungen, was die Mieten im europäischen Vergleich bezahlbar hält.» Was erklärt Wiens Erfolg?',
    answer: 'Langfristiger sozialer Wohnbau für breite Bevölkerungsschichten',
    distractors: [
      'Der Verkauf aller städtischen Wohnungen an kurzfristige Ferienportale',
      'Ein vollständiger Baustopp für neue Wohnungen seit fünfzig Jahren',
      'Die Beschränkung städtischer Wohnungen auf wenige Luxusvillen',
    ],
    rationale: 'Vienna\'s century-long investment in mixed-income municipal «Gemeindebau» and subsidized cooperative housing anchors broad affordability and prevents stark urban segregation.',
    wrongReasons: [
      'Keeping housing in public and nonprofit cooperative hands prevents speculative short-term tourist buyouts.',
      'Vienna continually expands subsidized neighborhoods like Seestadt Aspern rather than freezing construction.',
      'Serving roughly 60% of residents demonstrates broad middle- and working-class reach, not luxury villas.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «Weil über die Hälfte der Haushalte in Deutschland und der Schweiz zur Miete wohnt, schützen unbefristete Mietverträge und starke Kündigungsregeln Familien vor willkürlichem Wohnungsverlust.» Welcher kulturelle Unterschied zeigt sich?',
    answer: 'Langfristiges Mieten gilt als stabile, gesellschaftlich normale Wohnform',
    distractors: [
      'Mieter müssen in Deutschland jedes Jahr automatisch die Wohnung wechseln',
      'Wohneigentum ist in Deutschland und der Schweiz gesetzlich verboten',
      'Vermieter dürfen Verträge ohne jeden sachlichen Grund über Nacht beenden',
    ],
    rationale: 'Indefinite leases («unbefristete Mietverträge») and strong tenant protections make long-term renting a secure, respected lifestyle across all income brackets in Germany and Switzerland.',
    wrongReasons: [
      'Indefinite leases specifically give tenants multi-decade residential stability rather than yearly moves.',
      'Homeownership is completely legal; strong tenant law simply makes renting equally viable and respected.',
      'German «Mietrecht» strictly shields tenants against arbitrary sudden lease terminations.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Freiburg-Vauban): «Im autofreien Öko-Quartier Vauban stehen Gemeinschaftsgärten, Solardächer, Straßenbahnhaltestellen und sichere Spielstraßen vor der Haustür im Mittelpunkt.» Welches Ziel verfolgt dieser Städtebau?',
    answer: 'Klimafreundliche, kinderfreundliche Nachbarschaft ohne Durchgangsverkehr',
    distractors: [
      'Maximale Beschleunigung des privaten Pkw-Verkehrs vor Spielplätzen',
      'Verbot von Sonnenkollektoren auf privaten und öffentlichen Dächern',
      'Isolierung jeder Familie hinter hohen geschlossenen Betonmauern',
    ],
    rationale: 'Freiburg\'s internationally famous Vauban eco-district unites solar architecture, tram links, community gardens, and car-free play streets to prioritize climate and family well-being.',
    wrongReasons: [
      'Parking cars at the district perimeter keeps residential lanes safe and car-free for playing children.',
      'Solar roofs («Solardächer») generate clean energy across the neighborhood rather than facing bans.',
      'Shared courtyards and gardens foster open neighborly life instead of walled-off isolation.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «In Großstädten wie München, Frankfurt und Zürich klagen junge Familien und Pflegekräfte über stark steigende Mieten, weshalb Kommunen wieder verstärkt bezahlbare Wohnungen selbst bauen.» Welches Risiko wollen die Städte verhindern?',
    answer: 'Verdrängung wichtiger Berufsgruppen aus den städtischen Vierteln',
    distractors: [
      'Einen plötzlichen Überschuss tausender leerstehender Sozialwohnungen',
      'Den Wunsch von Pflegekräften, keine Arbeitsplätze in Städten anzunehmen',
      'Die Abschaffung öffentlicher Verkehrsmittel in den Innenstädten',
    ],
    rationale: 'Building new municipal affordable apartments protects essential workers—nurses, teachers, families—from being priced out («Verdrängung») of urban neighborhoods.',
    wrongReasons: [
      'Soaring urban rents stem from tight housing supply rather than thousands of empty social flats.',
      'Nurses and teachers actively work in city hospitals and schools and need affordable nearby homes.',
      'Municipal housing construction pairs with transit access rather than cutting urban transit.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Stadtplanung): «Viele deutsche und österreichische Innenstädte setzen seit Jahrzehnten auf weitläufige Fußgängerzonen mit Straßencafés, Brunnen und kleinen Läden.» Welche Wirkung haben Fußgängerzonen?',
    answer: 'Mehr Aufenthaltsqualität, Sicherheit und lebendiges Stadtleben',
    distractors: [
      'Starke Zunahme von Abgasen und Verkehrslärm mitten auf dem Marktplatz',
      'Verbot für Fußgänger, historische Altstadtplätze zu betreten',
      'Schließung aller Außencafés und Wochenmärkte im Sommer',
    ],
    rationale: 'Expansive pedestrian zones («Fußgängerzonen») banish exhaust and traffic noise from historic centers, nurturing outdoor cafés, weekly markets, and lively public squares.',
    wrongReasons: [
      'Excluding private motor traffic dramatically lowers downtown noise and exhaust fumes.',
      'Pedestrian zones are dedicated specifically to walkers, strollers, and street life.',
      'Open car-free plazas actively expand summer outdoor cafés and thriving neighborhood markets.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Schwammstadt): «Um Starkregen und Sommerhitze besser auszugleichen, entsiegeln Städte wie Berlin und Wien Betonflächen, begrünen Dächer und schaffen schattige Wasserplätze nach dem Prinzip der "Schwammstadt".» Wie wirkt dieses Konzept?',
    answer: 'Es nimmt Regenwasser auf und kühlt dicht bebaute Viertel im Sommer',
    distractors: [
      'Es bedeckt sämtliche Stadtparks mit undurchlässigem schwarzem Asphalt',
      'Es leitet Regenwasser ungenutzt ab und verstärkt städtische Hitzeinseln',
      'Es verbietet das Pflanzen von Straßenbäumen in Wohngebieten',
    ],
    rationale: 'The "sponge city" («Schwammstadt») replaces sealed asphalt with permeable soil, green roofs, and shade trees that absorb cloudbursts and cool summer heat islands.',
    wrongReasons: [
      'Unsealing concrete («entsiegeln») removes impermeable asphalt rather than paving over parks.',
      'Retaining stormwater locally for evaporation cools streets and reduces urban flash flooding.',
      'Planting shade trees is a central cooling pillar of sponge-city urban planning.',
    ],
  },

  // Topic 5.3 (6 items): Food Culture, Brotkultur, Regional Cuisine, and Organic Consumption (Bio)
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Mit über 3.000 registrierten Brotsorten — von kräftigem Roggen-Sauerteig bis zu Dinkel- und Vollkornbroten — wurde die deutsche Brotkultur als immaterielles Kulturerbe anerkannt.» Was würdigt diese Anerkennung?',
    answer: 'Die regionale Vielfalt und handwerkliche Tradition des Bäckerhandwerks',
    distractors: [
      'Die ausschließliche Herstellung einer einzigen weißen Toastbrotsorte',
      'Die Schließung aller traditionellen Handwerksbäckereien im Land',
      'Ein gesetzliches Verbot, Getreide wie Roggen oder Dinkel anzubauen',
    ],
    rationale: 'Recognizing over 3,000 documented rye, sourdough, spelt, and whole-grain varieties honors Germany\'s living artisanal baking craft («Brotkultur») passed down across regions.',
    wrongReasons: [
      'Over 3,000 regional grain and sourdough varieties stand in direct contrast to uniform white toast.',
      'Heritage recognition actively celebrates and supports local craft bakeries rather than closing them.',
      'Rye («Roggen») and spelt («Dinkel») are cornerstone traditional grains of German baking.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Österreich und Deutschland): «Österreich weist den höchsten Anteil an Biolandwirtschaft in der Europäischen Union auf, und auch auf deutschen Wochenmärkten achten Käufer stark auf Saisonalität und kurze Transportwege.» Welche Werte leiten diesen Einkauf?',
    answer: 'Qualitätsbewusstsein, Tierwohl und geringere Umweltbelastung',
    distractors: [
      'Vorliebe für lange Lufttransporte tropischer Früchte mitten im Winter',
      'Gleichgültigkeit gegenüber Herkunft und Anbaubedingungen von Lebensmitteln',
      'Ablehnung regionaler Bauernhöfe zugunsten anonymer Fabrikware',
    ],
    rationale: 'High organic farming shares («Biolandwirtschaft») and seasonal farmers-market shopping reflect DACH consumers\' prioritization of food quality, animal welfare, and low transport emissions.',
    wrongReasons: [
      'Preferring seasonal produce and short transport chains avoids energy-intensive winter air freight.',
      'Checking organic seals and local growers demonstrates active attention to food provenance.',
      'Weekly open-air «Wochenmärkte» directly connect households with local family farms.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Ernährungstrend: «Immer mehr junge Erwachsene im deutschsprachigen Raum ernähren sich vegetarisch, vegan oder "flexitarisch", weshalb Universitätsmensen heute täglich mehrere pflanzliche Hauptgerichte anbieten.» Was drückt «flexitarisch» aus?',
    answer: 'Überwiegend pflanzliche Ernährung mit gelegentlichem bewusstem Fleischkonsum',
    distractors: [
      'Verzicht auf alle pflanzlichen Lebensmittel wie Gemüse und Obst',
      'Verpflichtung, dreimal täglich große Fleischgerichte zu essen',
      'Ablehnung jeder warmen Mahlzeit in der Universitätsmensa',
    ],
    rationale: '«Flexitarisch» describes flexible predominantly plant-based eating—cutting meat dramatically for health and climate while occasionally choosing high-welfare meat.',
    wrongReasons: [
      'Flexitarians center their diet on vegetables, legumes, and grains rather than avoiding plants.',
      'Flexitarian habits intentionally reduce meat frequency rather than mandating three meat meals daily.',
      'Universities expand delicious hot plant-based Mensa menus specifically to meet student demand.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Alltagskultur: «In vielen Familien bleibt das "Abendbrot" — frisches Vollkornbrot mit Käse, Aufstrichen, Gurken und Tomaten — eine beliebte, unkomplizierte gemeinsame Mahlzeit nach Feierabend.» Was charakterisiert das traditionelle Abendbrot?',
    answer: 'Eine einfache, gemeinsame kalte Brotmahlzeit am Abend',
    distractors: [
      'Ein fünfstündiges warmes Festbankett an jedem gewöhnlichen Werktag',
      'Das vollständige Auslassen jeder Mahlzeit nach zwölf Uhr mittags',
      'Ein schnelles Frühstück um sechs Uhr morgens vor der Schule',
    ],
    rationale: 'Traditional «Abendbrot» gathers the family effortlessly after work around crusty whole-grain bread, cheeses, spreads, and fresh sliced vegetables when the main hot meal was eaten at midday.',
    wrongReasons: [
      'Abendbrot is prized specifically for simplicity and shared conversation, not five-hour weeknight banquets.',
      'Families eat a nourishing evening meal together rather than fasting after noon.',
      'Morning breakfast is «Frühstück», whereas «Abendbrot» is the evening family bread meal.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Verbraucherzentrale): «Trotz starken Interesses an Bioprodukten greifen Haushalte mit knappem Budget bei steigenden Lebensmittelpreisen häufiger zu günstigen Eigenmarken.» Welche realistische Nuance zeigt der Bericht?',
    answer: 'Ökologische Wünsche stehen im Alltag oft im Spannungsfeld zum Geldbeutel',
    distractors: [
      'Alle Verbraucher kaufen unabhängig vom Preis ausschließlich Luxusware',
      'Niemand im deutschsprachigen Raum interessiert sich mehr für Nachhaltigkeit',
      'Lebensmittelpreise haben keinerlei Einfluss auf das Einkaufsverhalten',
    ],
    rationale: 'Recognizing that tight household budgets push shoppers toward store brands during inflation captures the realistic everyday tension between ecological ideals and affordability.',
    wrongReasons: [
      'The report explicitly shows price-sensitive households adjusting toward budget store brands.',
      'Strong consumer interest in organic food persists even when inflation constrains budgets.',
      'Shifting toward discount store brands directly proves food prices shape shopping choices.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Schulverpflegung): «Viele Ganztagsschulen kooperieren mit regionalen Bio-Höfen, damit Kinder schon früh frisches Gemüse der Saison kennenlernen und Lebensmittel wertschätzen.» Welcher pädagogische Nebeneffekt wird angestrebt?',
    answer: 'Praktische Ernährungsbildung und Bewusstsein für Herkunft von Speisen',
    distractors: [
      'Ersetzung aller regulären Schulfächer durch landwirtschaftliche Fabrikarbeit',
      'Verbot für Kinder, jemals wieder Obst oder Brot von zu Hause mitzubringen',
      'Erhöhung der täglichen Lebensmittelabfälle in der Schulkantine',
    ],
    rationale: 'Partnering all-day schools («Ganztagsschulen») with regional organic farms teaches children where seasonal food comes from and fosters appreciation rather than waste.',
    wrongReasons: [
      'Nutritious regional school lunches enrich student health without replacing core academic classes.',
      'School cafeterias offer healthy hot lunches without forbidding homemade snacks or fruit.',
      'Valuing fresh regional produce directly aims to reduce cafeteria food waste.',
    ],
  },

  // Topic 5.4 (6 items): Leisure, Outdoor Culture (Wandern, Schrebergärten), Sports, and Sustainable Tourism
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Über 900.000 Kleingärten — oft "Schrebergärten" genannt — bieten Stadtmenschen in Deutschland für geringe Pacht ein grünes Fleckchen Erde zum Gemüseanbau und Durchatmen.» Wer profitiert besonders davon?',
    answer: 'Wohnungsbewohner in Städten ohne eigenen privaten Hausgarten',
    distractors: [
      'Ausschließlich Großgrundbesitzer mit hunderten Hektar Ackerland',
      'Industriebetriebe, die dort große Lagerhallen errichten möchten',
      'Urlauber, die nur für eine Nacht ein luxuriöses Fünf-Sterne-Hotel suchen',
    ],
    rationale: 'Low-rent municipal allotment plots («Schrebergärten / Kleingärten») give urban apartment dwellers an affordable green retreat to grow vegetables, relax, and socialize.',
    wrongReasons: [
      'Small leased urban plots serve ordinary apartment residents rather than large estate owners.',
      'Strict Kleingarten laws protect green gardening space and prohibit industrial warehouses.',
      'Allotment huts are daytime garden retreats for local residents rather than luxury overnight hotels.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Alpentourismus): «In Regionen wie Hallstatt oder im Berner Oberland fördern Gemeinden heute "sanften Tourismus" mit Bahn-Anreise, Wanderwegen und längeren Aufenthalten statt kurzer Bustagestrips.» Welches Problem soll gelöst werden?',
    answer: 'Belastung sensibler Natur- und Dorfräume durch Übertourismus',
    distractors: [
      'Vollständiges Ausbleiben sämtlicher Gäste in den Alpenregionen',
      'Zu viele ruhige Wanderer, die mit der elektrischen Bahn anreisen',
      'Das Fehlen von Bergen und Seen in Österreich und der Schweiz',
    ],
    rationale: 'Promoting rail-linked "gentle tourism" («sanfter Tourismus») and longer stays directly relieves overtourism congestion caused by short day-trip coach crowds in fragile Alpine villages.',
    wrongReasons: [
      'Iconic destinations like Hallstatt struggle with visitor overcrowding rather than zero visitors.',
      'Rail-arriving hikers are the exact sustainable guests municipalities seek to welcome.',
      'Austria and Switzerland\'s famous Alpine peaks and lakes are precisely what gentle tourism protects.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Outdoor-Kultur): «Ein beliebtes deutsches Sprichwort lautet: "Es gibt kein schlechtes Wetter, nur falsche Kleidung." Deshalb sieht man Wanderer und Familien im Schwarzwald oder in Tirol bei fast jeder Jahreszeit draußen.» Welche Einstellung drückt das aus?',
    answer: 'Aktive Naturverbundenheit unabhängig von Regen oder Kälte',
    distractors: [
      'Abneigung gegen Spaziergänge sobald eine Wolke am Himmel erscheint',
      'Pflicht zum Einkauf luxuriöser Abendkleidung vor jeder Bergwanderung',
      'Schließung aller Wanderwege zwischen Oktober und Mai',
    ],
    rationale: 'The beloved saying reflects DACH outdoor pragmatism («Raus in die Natur»): proper weatherproof gear keeps hiking, cycling, and family walks joyful in every season.',
    wrongReasons: [
      'Going outside regardless of drizzle is the exact opposite of staying indoors at the first cloud.',
      '«Richtige Kleidung» means sturdy boots and rain jackets rather than formal evening wear.',
      'Well-marked trails across the Black Forest and Tyrol stay active year-round for hikers and skiers.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Schul- und Ferienkultur): «In Deutschland sind die sechswöchigen Sommerferien zwischen den sechzehn Bundesländern zeitlich gestaffelt, damit nicht alle Familien gleichzeitig im Stau stehen.» Welchen praktischen Vorteil bringt diese Staffelung?',
    answer: 'Entlastung von Autobahnen, Zügen und Ferienorten im Sommer',
    distractors: [
      'Kürzung der Sommerferien auf genau fünf einzelne Schultage',
      'Verbot von Familienreisen über die Grenzen des eigenen Bundeslands',
      'Erhöhung der Übernachtungspreise durch gleichzeitigen Massenansturm',
    ],
    rationale: 'Staggering six-week summer school holidays across Germany\'s sixteen federal states smooths peak highway traffic, train crowding, and resort demand nationwide.',
    wrongReasons: [
      'Every state still enjoys a full six weeks of summer break—simply shifted across June through September.',
      'Staggered calendars make inter-state and international family vacations smoother rather than restricting travel.',
      'Spreading peak weeks apart reduces extreme simultaneous crowding rather than inflating bottlenecks.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Radtourismus): «Ausgebaute Fernradwege entlang von Donau, Elbe und Rhein verbinden historische Altstädte mit preiswerten Pensionen und ermöglichen klimafreundliche Familienurlaube.» Welche Urlaubsform wird hier beschrieben?',
    answer: 'Aktiver, naturnaher Radurlaub mit geringer Klimabelastung',
    distractors: [
      'Schneller Städtetrip per Kurzstreckenflug durch fünf Hauptstädte',
      'Kreuzfahrt auf riesigen Hochseeschiffen weit abseits europäischer Flüsse',
      'Reiner Autourlaub auf mehrspurigen Autobahnen ohne Zwischenstopps',
    ],
    rationale: 'Long-distance riverside cycling routes («Fernradwege») along the Danube, Elbe, and Rhine offer popular, low-carbon active vacations linking historic towns and cozy guesthouses.',
    wrongReasons: [
      'Multi-day cycling along river valleys is the opposite of hopping five capitals by short-haul plane.',
      'Inland river bike paths take cyclists on two wheels rather than massive ocean cruise liners.',
      'Dedicated traffic-free riverside bike routes explicitly replace highway driving with active travel.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «In Österreich und der Schweiz genießen das "freie Wegerecht" im Wald und gut ausgeschilderte Wanderwege hohen kulturellen Rang, weil Naturzugang als Gemeingut für alle gilt.» Welche Perspektive spiegelt sich darin?',
    answer: 'Erholung in der Landschaft soll offen zugänglich und nicht privat versperrt sein',
    distractors: [
      'Wälder sollten vollständig eingezäunt und nur gegen hohe Gebühr betretbar sein',
      'Wandern gilt im Alpenraum als elitäres Hobby für wenige Grundstücksbesitzer',
      'Naturschutz verbietet das Betreten markierter Wanderpfade grundsätzlich',
    ],
    rationale: 'Statutory forest access rights («freies Wegerecht») and dense public trail networks embody the DACH conviction that restorative nature belongs to the shared public commons («Gemeingut»).',
    wrongReasons: [
      'Free trail access specifically keeps forests open without steep private admission barriers.',
      'Well-signed public trails make hiking an egalitarian everyday pastime across all social classes.',
      'Responsible trail rules protect sensitive habitats while welcoming hikers onto marked pathways.',
    ],
  },

  // Topic 5.5 (6 items): Health Insurance (Krankenkasse), Kur/Prevention, and Work-Life Balance (Feierabend)
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Die gesetzliche Krankenversicherung in Deutschland beruht seit 1883 auf dem Solidarprinzip: Beiträge richten sich nach dem Einkommen, Leistungen hingegen nach dem medizinischen Bedarf.» Was garantiert dieses Prinzip?',
    answer: 'Verlässliche medizinische Versorgung unabhängig vom eigenen Vermögen',
    distractors: [
      'Höhere Behandlungskosten für kranke Menschen mit kleinem Gehalt',
      'Ausschluss älterer oder chronisch kranker Bürger aus jeder Kasse',
      'Pflicht, jede Krankenhausrechnung vollständig privat vorzufinanzieren',
    ],
    rationale: 'Germany\'s statutory health system pools risk through solidarity («Solidarprinzip»): contributions scale with income while necessary medical care follows clinical need.',
    wrongReasons: [
      'Income-scaled premiums mean lower-earning members pay less—not more—while receiving full covered care.',
      'Statutory insurers («Krankenkassen») cannot reject citizens for age or preexisting chronic conditions.',
      'Direct insurer billing protects households from crushing out-of-pocket hospital bills.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Arbeitsrecht in Deutschland: «Erkrankt eine Arbeitnehmerin während ihres bezahlten Jahresurlaubs und legt ein ärztliches Attest vor, werden die Krankheitstage nicht vom Urlaub abgezogen.» Welchen Zweck verfolgt dieses Gesetz?',
    answer: 'Urlaub dient der echten Erholung und darf nicht durch Krankheit verfallen',
    distractors: [
      'Beschäftigte sollen auch bei hohem Fieber im Büro erscheinen',
      'Ärztliche Atteste sind in Deutschland rechtlich vollständig wirkungslos',
      'Bezahlter Jahresurlaub wird bei einer kurzen Grippe dauerhaft gestrichen',
    ],
    rationale: 'Under Germany\'s Federal Vacation Act («Bundesurlaubsgesetz»), medically certified sick days do not consume annual vacation—protecting vacation strictly for genuine recovery.',
    wrongReasons: [
      'Paid sick leave («Lohnfortzahlung») encourages sick workers to rest at home rather than infecting colleagues.',
      'A physician\'s certificate («Attest») carries clear legal authority to restore lost vacation days.',
      'The law specifically preserves and restores vacation days rather than canceling them during illness.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Alltagskultur: «Wenn Kolleginnen um 17 Uhr "Schönen Feierabend!" wünschen, markiert das Wort die klare Grenze zwischen Arbeitspflicht und geschützter persönlicher Freizeit.» Was verkörpert «Feierabend»?',
    answer: 'Die kulturelle Wertschätzung echter Erholung nach getaner Arbeit',
    distractors: [
      'Eine verpflichtende abendliche Überstundenschicht im Großraumbüro',
      'Ein großes nationales Feuerwerk an jedem einzelnen Werktagabend',
      'Das Verbot, am nächsten Morgen pünktlich zur Arbeit zu kommen',
    ],
    rationale: '«Feierabend» expresses deep cultural respect for switching off work cleanly at day\'s end to recharge with family, hobbies, and rest.',
    wrongReasons: [
      'Feierabend celebrates finishing work duties on time rather than grinding through mandatory overtime.',
      'Despite containing «Feier-», it refers to everyday evening rest rather than literal fireworks.',
      'Healthy evening restoration supports focused punctuality the next workday rather than undermining it.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Prävention): «Viele deutsche Krankenkassen bezuschussen Yoga-, Rückenschul- und Ernährungskurse sowie medizinische Rehabilitationsaufenthalte ("Kur"), um chronischen Krankheiten frühzeitig vorzubeugen.» Welche Logik steckt dahinter?',
    answer: 'Vorbeugung schützt die Gesundheit und senkt langfristige Behandlungskosten',
    distractors: [
      'Krankenkassen zahlen erst dann, wenn eine Notoperation unvermeidlich ist',
      'Sport- und Ernährungskurse haben keinen Einfluss auf das Wohlbefinden',
      'Rehabilitationskliniken stehen ausschließlich Spitzensportlern offen',
    ],
    rationale: 'Subsidizing preventive fitness/nutrition courses and spa-rehabilitation («Kur / Reha») reflects the public-health conviction that early prevention protects quality of life and lowers long-term hospital costs.',
    wrongReasons: [
      'Funding preventive classes invests proactively well before acute emergency surgery becomes necessary.',
      'Insurers subsidize certified prevention programs precisely because clinical evidence confirms health gains.',
      'Medical rehabilitation clinics serve everyday insured workers and families recovering from illness or burnout.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Psychische Gesundheit): «An deutschen und österreichischen Hochschulen wächst die Nachfrage nach kostenlosen psychologischen Beratungsstellen, da Studierende offener über Leistungsdruck und Prüfungsangst sprechen.» Welcher Wandel zeigt sich?',
    answer: 'Zunehmende Enttabuisierung psychischer Belastungen im Alltag',
    distractors: [
      'Psychische Gesundheit gilt bei jungen Menschen heute als unwichtig',
      'Hochschulen schließen sämtliche Beratungsangebote wegen fehlender Nachfrage',
      'Prüfungsangst tritt bei modernen Studierenden überhaupt nicht mehr auf',
    ],
    rationale: 'Rising demand for free campus counseling reflects growing openness («Enttabuisierung») around exam anxiety and mental well-being among DACH students.',
    wrongReasons: [
      'Seeking support openly shows students treat mental well-being as a top priority, not unimportant.',
      'Universities are expanding counseling capacity to meet growing demand rather than shutting centers down.',
      'The excerpt specifically notes exam pressure and anxiety as key drivers prompting students to seek help.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Arbeitszeit): «Pilotprojekte zur Vier-Tage-Woche bei vollem Lohnausgleich zeigen in manchen Dienstleistungsbetrieben geringere Krankenstände und höhere Zufriedenheit, stoßen in Pflege und Handwerk aber auf praktische Grenzen.» Was zeigt diese Bilanz?',
    answer: 'Neue Arbeitszeitmodelle wirken je nach Branche unterschiedlich gut',
    distractors: [
      'Die Vier-Tage-Woche funktioniert in jeder Branche sofort ohne Hürden',
      'Kürzere Arbeitswochen erhöhen überall sofort die Zahl der Krankheitstage',
      'Kein einziger Betrieb im deutschsprachigen Raum testet flexible Modelle',
    ],
    rationale: 'Contrasting positive service-sector pilot outcomes against staffing constraints in 24/7 nursing and hands-on crafts illustrates a balanced, sector-specific view of workweek reform.',
    wrongReasons: [
      'The excerpt explicitly flags real operational limits in round-the-clock care and craft trades.',
      'Pilot firms actually observed lower sick-leave rates («geringere Krankenstände»), not higher illness.',
      'Active DACH pilot trials across dozens of companies directly disprove any claim of zero experimentation.',
    ],
  },

  // Topic 5.6 (6 items): Persuasive Argumentation, Passive Voice, Subordinating Syntax, and Counter-Arguments
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Wählen Sie den grammatisch einwandfreien Hauptsatz nach vorangestelltem Nebensatz: «Weil die Mieten in vielen Großstädten stark steigen, ...»',
    answer: '... fordern viele Bürgerinnen und Bürger mehr sozialen Wohnbau.',
    distractors: [
      '... viele Bürgerinnen und Bürger fordern mehr sozialen Wohnbau.',
      '... mehr sozialen Wohnbau viele Bürgerinnen und Bürger fordern.',
      '... fordern mehr sozialen Wohnbau viele nicht Bürger.',
    ],
    rationale: 'Because the entire fronted «Weil»-clause occupies Position 1 of the sentence, Germany\'s Verb-Second (V2) rule places the conjugated verb «fordern» immediately after the comma ("Verb-Komma-Verb").',
    wrongReasons: [
      'Placing the subject before «fordern» copies English SVO word order and breaks German V2 inversion.',
      'Sending the main-clause verb to the final position applies to subordinate clauses, not main clauses.',
      'Scrambling negation and subject order violates standard German syntax and clarity.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Welcher Satz drückt in einem sachlichen AP-German-Aufsatz das Mittel zum Zweck korrekt mit «indem» aus?',
    answer: 'Städte senken die Luftbelastung, indem sie sichere Radwege ausbauen.',
    distractors: [
      'Städte senken die Luftbelastung, indem sie bauen sichere Radwege aus.',
      'Städte senken die Luftbelastung, indem ausbauen sie sichere Radwege.',
      'Städte senken die Luftbelastung, weil indem sichere Radwege ausbauen.',
    ],
    rationale: '«Indem» ("by doing X") is a subordinating conjunction sending the separable verb joined back together («ausbauen») to the very end of the clause.',
    wrongReasons: [
      'Splitting «bauen ... aus» in Position 2 ignores the subordinate verb-final rule required by «indem».',
      'Placing the verb right after «indem» before the subject violates German subordinate word order.',
      'Doubling «weil indem» without a subject creates an ungrammatical clause fragment.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Welche Passiv-Formulierung eignet sich am besten, um eine Quelle im Argumentationsaufsatz sachlich einzubinden?',
    answer: 'In der ersten Quelle wird hervorgehoben, dass mehr Kita-Plätze nötig sind.',
    distractors: [
      'In der ersten Quelle ist hervorgehoben werden, dass mehr Plätze sind.',
      'In der ersten Quelle werden hervorgehoben, dass mehr Plätze nötig sind.',
      'Die erste Quelle hat hervorgehoben worden über mehr Kita-Plätze.',
    ],
    rationale: 'Standard present-tense process passive («Vorgangspassiv») uses singular «wird» + Partizip II («hervorgehoben») paired with a verb-final «dass»-clause («nötig sind»).',
    wrongReasons: [
      'Combining «ist ... werden» mixes incompatible auxiliaries and breaks standard German passive formation.',
      'Plural «werden» disagrees with the singular impersonal subject of the «dass»-clause.',
      'Using «hat ... worden» chooses the wrong perfect auxiliary («sein», not «haben», forms the passive perfect).',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Aufsatzauszug: «Einerseits erleichtert ein bundesweites Nahverkehrsticket den Alltag vieler Familien erheblich; andererseits muss der Staat genug Geld in moderne Schienen investieren.» Welche argumentative Stärke zeigt dieser Satz?',
    answer: 'Ausgewogene Verknüpfung eines Vorteils mit einer wichtigen Voraussetzung',
    distractors: [
      'Einen logischen Widerspruch, der die eigene These unverständlich macht',
      'Die vollständige Ablehnung öffentlicher Busse und Regionalbahnen',
      'Ein rein emotionales Urteil ohne sachliche Begründung',
    ],
    rationale: '«Einerseits..., andererseits...» balances real household affordability benefits against essential rail-infrastructure funding, modeling nuanced academic argumentation.',
    wrongReasons: [
      'Weighing two complementary sides demonstrates sophisticated balance rather than self-contradiction.',
      'Praising daily relief for families explicitly supports public transit while urging rail maintenance.',
      'Linking ticket pricing to infrastructure investment reflects calm, policy-grounded reasoning.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Stellungnahme: «Manche Gegner wenden ein, dass autofreie Zentren den Lieferverkehr erschweren; jedoch zeigen Beispiele wie Freiburg, dass feste Lieferfenster am Morgen dieses Problem elegant lösen.» Welche rhetorische Strategie wird angewandt?',
    answer: 'Faire Berücksichtigung eines Gegenarguments gefolgt von konkreter Entkräftung',
    distractors: [
      'Ignorieren aller Einwände durch pauschale Behauptungen ohne Beispiel',
      'Zustimmung zur Abschaffung aller bestehenden Fußgängerzonen',
      'Persönlicher Angriff auf Kritiker ohne sachliche Begründung',
    ],
    rationale: 'Naming a genuine opposing concern («Manche Gegner wenden ein...») and rebutting it with Freiburg\'s concrete morning delivery-window solution exemplifies high-scoring counterargumentation.',
    wrongReasons: [
      'Explicitly naming delivery logistics and citing Freiburg directly refutes claims of ignoring critics.',
      'Solving delivery logistics supports keeping car-free centers rather than abolishing them.',
      'The sentence addresses practical delivery windows objectively without attacking opponents personally.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Welche These für einen AP-German-Aufsatz ist am differenziertesten und vermeidet überzogene Pauschalisierungen?',
    answer: 'Obwohl digitale Mittel helfen, bleiben persönliche Gespräche im Unterricht unersetzlich.',
    distractors: [
      'Digitale Geräte zerstören ausnahmslos jede Schule auf der ganzen Welt sofort.',
      'Alle Schüler lernen immer perfekt am Bildschirm und brauchen niemals Lehrkräfte.',
      'Es ist völlig egal, wie Schulen unterrichten, weil niemand etwas lernt.',
    ],
    rationale: 'Balancing digital enrichment with irreplaceable in-person dialogue via «Obwohl» establishes a clear, nuanced, evidence-ready academic thesis.',
    wrongReasons: [
      'Absolute exaggerations like «ausnahmslos jede Schule» undermine credibility in academic writing.',
      'Claiming learners never need teachers overgeneralizes and ignores complex classroom dynamics.',
      'Cynical dismissal («völlig egal») fails to take a defensible analytical stance on the prompt.',
    ],
  },

  // ===================== UNIT 6: ENVIRONMENTAL, POLITICAL, AND SOCIETAL CHALLENGES (36 items) =====================
  // Topic 6.1 (6 items): Climate Protection (Klimaschutz), Alpine Glacier Retreat, and Energy Transition
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Alpenraum): «Glaziologen in Österreich und der Schweiz warnen, dass viele Alpengletscher bis zur Mitte des Jahrhunderts stark schrumpfen, was Sommerwasserstände in Rhein und Donau beeinflusst.» Welche weitreichende Folge wird benannt?',
    answer: 'Gefährdung wichtiger sommerlicher Wasserreserven weit ins Tiefland hinein',
    distractors: [
      'Ein schnelles Wachstum neuer Eisflächen über die Schweizer Städte hinaus',
      'Auswirkungen ausschließlich auf einzelne Skihütten ohne Folge für Flüsse',
      'Vollständiges Ausbleiben von Niederschlägen im gesamten Atlantik',
    ],
    rationale: 'Alpine glaciers act as natural summer water towers feeding the Rhine and Danube; rapid glacier melt threatens downstream agriculture, hydropower, and river shipping across Europe.',
    wrongReasons: [
      'Glaciologists document steep glacier retreat («stark schrumpfen»), not ice expansion into cities.',
      'The excerpt explicitly notes impacts on major lowland rivers like the Rhine and Danube.',
      'Glacier melt reshapes Alpine meltwater seasonality rather than halting Atlantic ocean rainfall.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Waldschutz): «Nach mehreren trockenen Hitzesommern bauen Förster in Deutschland gefährdete Fichten-Monokulturen schrittweise zu widerstandsfähigen Mischwäldern aus Eichen, Buchen und Tannen um.» Warum gelten Mischwälder als robuster?',
    answer: 'Artenvielfalt schützt besser gegen Trockenheit, Stürme und Schädlinge',
    distractors: [
      'Eine einzelne Baumart widersteht Dürren besser als gemischte Wälder',
      'Förster möchten sämtliche deutschen Wälder dauerhaft abholzen',
      'Mischwälder benötigen überhaupt kein Regenwasser zum Wachsen',
    ],
    rationale: 'Converting drought- and beetle-vulnerable spruce monocultures into diverse mixed forests («Mischwälder») builds natural ecological resilience to warming summers and storms.',
    wrongReasons: [
      'Spruce monocultures proved highly vulnerable to heatwaves and bark beetles, motivating diversification.',
      'Foresters are actively reforesting and regenerating resilient forests rather than clearing them permanently.',
      'Mixed native trees still require rainfall, yet varied root depths and species traits buffer drought better.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Klimapolitik): «Um die Klimaziele sozial gerecht umzusetzen, diskutiert man über ein "Klimageld", das Einnahmen aus der CO2-Bepreisung pro Kopf an die Bürgerinnen und Bürger zurückzahlt.» Wen entlastet ein Pro-Kopf-Klimageld besonders?',
    answer: 'Haushalte mit geringerem Einkommen und sparsamem Energieverbrauch',
    distractors: [
      'Ausschließlich Großkonzerne mit sehr hohem Kohleverbrauch',
      'Reisende, die wöchentlich mehrere Privatflüge unternehmen',
      'Niemanden, da die gesamten Einnahmen ersatzlos vernichtet werden',
    ],
    rationale: 'Returning carbon-pricing revenues as an equal per-capita dividend («Klimageld») gives low-consumption, modest-income households a net benefit while maintaining incentives to cut emissions.',
    wrongReasons: [
      'High-emitting industrial polluters pay carbon charges rather than receiving net per-capita windfalls.',
      'Frequent private flyers emit far above average and pay more in carbon charges than a flat rebate.',
      'The entire mechanism recycles revenue directly back to citizens rather than discarding funds.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Bürgerenergie): «In hunderten deutschen Dörfern betreiben Bürgerenergiegenossenschaften eigene Windräder und Solarparks, sodass Gewinne vor Ort bleiben und die Akzeptanz wächst.» Warum stärkt dieses Modell die Energiewende?',
    answer: 'Lokale Mitbestimmung und direkte finanzielle Teilhabe schaffen Vertrauen',
    distractors: [
      'Anwohner werden von jeder Entscheidung über Windkraft ausgeschlossen',
      'Alle Gewinne fließen ausschließlich an anonyme ausländische Fonds',
      'Genossenschaften verhindern den Bau erneuerbarer Anlagen in Dörfern',
    ],
    rationale: 'Citizen energy cooperatives («Bürgerenergiegenossenschaften») let residents co-own local wind and solar projects, keeping profits in the village and boosting public acceptance.',
    wrongReasons: [
      'Cooperative membership gives local citizens direct voting voice rather than excluding them.',
      'Keeping revenues inside the community («vor Ort bleiben») counters outside extraction.',
      'Citizen cooperatives actively finance and accelerate local renewable installations.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Wärmewende): «Da Heizungen einen großen Teil der Haushaltsemissionen ausmachen, fördern Deutschland und Österreich den Umstieg von alten Ölheizungen auf Wärmepumpen und kommunale Fernwärme.» Welchen Bereich betrifft die «Wärmewende»?',
    answer: 'Klimafreundliches Heizen und gute Gebäudedämmung',
    distractors: [
      'Den internationalen Schiffsverkehr über den Pazifischen Ozean',
      'Die Produktion neuer Smartphones in asiatischen Fabriken',
      'Die Öffnungszeiten öffentlicher Freibäder im Juli',
    ],
    rationale: '«Die Wärmewende» (heating transition) decarbonizes building heat by replacing aging oil/gas boilers with electric heat pumps («Wärmepumpen»), district heating («Fernwärme»), and insulation.',
    wrongReasons: [
      'Trans-Pacific maritime shipping belongs to global freight transport rather than residential building heat.',
      'Smartphone manufacturing is unrelated to residential heating boilers and district heat grids.',
      'Summer swimming-pool hours have nothing to do with winter heating emissions in buildings.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Hochwasserschutz): «Nach schweren Überschwemmungen an Ahr und Donau setzen Wasserbauingenieure verstärkt auf natürliche Auen und Rückhalteflächen statt enger betonierter Flusskanäle.» Welchen Nutzen bieten natürliche Flussauen?',
    answer: 'Sie geben Hochwasser Raum und bremsen gefährliche Flutwellen ab',
    distractors: [
      'Sie beschleunigen das Hochwasser noch stärker direkt in die Innenstädte',
      'Sie ersetzen alle Brücken durch schmale Betonmauern mitten im Fluss',
      'Sie verhindern die Entstehung jeglicher Tier- und Pflanzenarten am Ufer',
    ],
    rationale: 'Restoring natural floodplains («Flussauen») and retention basins lets swollen rivers spread out safely, slowing dangerous flood surges while enriching riparian biodiversity.',
    wrongReasons: [
      'Narrow concrete channels accelerate flood peaks downstream, whereas wide floodplains absorb and slow surges.',
      'Natural flood-management restores open green riverbanks rather than building narrow concrete walls.',
      'Wetland floodplains are biodiversity hotspots teeming with birds, amphibians, and native flora.',
    ],
  },

  // Topic 6.2 (6 items): Recycling Culture (Mülltrennung, Pfandsystem), Circular Economy, and Food Waste
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Alltag in Deutschland: «In fast jedem Haushalt stehen getrennte Behälter für Biomüll, Altpapier, Verpackungen (Gelber Sack), Restmüll sowie nach Farben sortiertes Altglas.» Was ermöglicht diese «Mülltrennung»?',
    answer: 'Hochwertige Wiederverwertung sauber getrennter Rohstoffe',
    distractors: [
      'Das gemeinsame Verbrennen sämtlicher Abfälle ohne Sortierung',
      'Den vollständigen Export aller leeren Glasflaschen ins Weltall',
      'Eine Verpflichtung für Haushalte, keinen Kompost mehr anzulegen',
    ],
    rationale: 'Careful source separation («Mülltrennung») keeps organic compost, paper fibers, packaging, and color-sorted glass clean so municipalities recover high-grade secondary materials.',
    wrongReasons: [
      'Sorting specifically diverts recyclables away from mixed incineration or landfill disposal.',
      'Recovered glass bottles are melted down and recycled locally into fresh glass containers.',
      'The brown «Biomüll» bin explicitly supports organic composting and biogas production.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Pfandsystem): «Seit 2025 führt auch Österreich ein bundesweites Einwegpfand auf Plastikflaschen und Metalldosen ein — ähnlich dem erfolgreichen deutschen Pfandmodell.» Welches gemeinsame Umweltziel verfolgen beide Länder?',
    answer: 'Littering in der Natur senken und geschlossene Recyclingkreisläufe stärken',
    distractors: [
      'Den Verkauf von Mineralwasser in Supermärkten endgültig untersagen',
      'Leere Metalldosen künftig direkt im normalen Restmüll entsorgen',
      'Die Rückgabe von Flaschen durch komplizierte Anträge verhindern',
    ],
    rationale: 'Expanding refundable bottle/can deposits («Pfandsystem») across both Germany and Austria sharply cuts roadside litter and funnels clean PET and aluminum straight back into closed-loop recycling.',
    wrongReasons: [
      'Supermarkets continue selling bottled beverages freely while collecting clean returns via automated machines.',
      'Deposit systems specifically divert aluminum cans away from mixed residual waste («Restmüll»).',
      'Supermarket reverse-vending machines refund deposits automatically in seconds without paperwork.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Lebensmittelrettung): «Über Initiativen wie "Tafeln" und "Foodsharing" verteilen tausende Freiwillige einwandfreie, aber unverkäufliche Lebensmittel aus Supermärkten und Bäckereien an Bedürftige und Nachbarn.» Welcher doppelte Nutzen entsteht?',
    answer: 'Weniger Lebensmittelverschwendung und konkrete soziale Unterstützung',
    distractors: [
      'Verteilung verdorbener, gesundheitsschädlicher Speisen an Schulen',
      'Vernichtung frischer Backwaren am Ende jedes einzelnen Werktags',
      'Erhöhung der Preise für Grundnahrungsmittel in örtlichen Bäckereien',
    ],
    rationale: 'Rescuing perfectly edible unsold groceries («einwandfreie Lebensmittel») via «Tafeln» and «Foodsharing» fights both climate-damaging food waste and local food insecurity.',
    wrongReasons: [
      'The excerpt explicitly specifies safe, high-quality edible items («einwandfreie Lebensmittel»), never spoiled food.',
      'Food-rescue networks prevent bakeries from discarding fresh surplus bread at closing time.',
      'Redistributing unsold surplus helps lower-income neighbors rather than raising bakery prices.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Mehrwegpflicht): «Seit 2023 müssen größere Restaurants, Cafés und Lieferdienste in Deutschland für Speisen und Getränke zum Mitnehmen auch eine wiederverwendbare Mehrweg-Alternative anbieten.» Welcher Gewohnheit wirkt dieses Gesetz entgegen?',
    answer: 'Dem massenhaften Verbrauch kurzlebiger Einweg-Verpackungen',
    distractors: [
      'Dem gemeinsamen Essen im Speisesaal eines Restaurants',
      'Der Nutzung von Porzellantellern in traditionellen Gaststätten',
      'Dem Mitbringen eigener wiederverwendbarer Kaffeebecher',
    ],
    rationale: 'Requiring takeaway outlets to offer reusable «Mehrweg» containers curbs mountains of single-use cups and boxes left across city parks and sidewalks.',
    wrongReasons: [
      'The rule targets takeaway («zum Mitnehmen») packaging rather than discouraging dine-in meals.',
      'Washable porcelain tableware already exemplifies zero-waste reuse rather than disposable litter.',
      'Bringing one\'s own reusable mug is explicitly welcomed and encouraged under the same law.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Repair-Cafés): «In über tausend ehrenamtlichen "Repair-Cafés" im deutschsprachigen Raum reparieren Nachbarn gemeinsam defekte Toaster, Fahrräder oder Nähmaschinen statt sie wegzuwerfen.» Welches Prinzip der Kreislaufwirtschaft wird gelebt?',
    answer: 'Lebensdauer von Produkten verlängern und Ressourcen schonen',
    distractors: [
      'Jedes leicht beschädigte Gerät sofort durch ein Billigprodukt ersetzen',
      'Das Wissen über handwerkliche Reparaturen vor Jugendlichen verbergen',
      'Defekte Elektrogeräte einfach im Stadtpark zurückzulassen',
    ],
    rationale: 'Community «Repair-Cafés» embody circular-economy stewardship—extending appliance lifespans, sharing practical repair skills across generations, and cutting electronic waste.',
    wrongReasons: [
      'Repairing broken toasters and bikes directly resists throwaway replacement culture.',
      'Volunteers enthusiastically teach repair skills openly to curious visitors of all ages.',
      'Fixing devices keeps electronics useful rather than dumping e-waste in parks.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Verbraucherhinweis: «Das Mindesthaltbarkeitsdatum (MHD) ist kein Wegwerfdatum: Viele Joghurts, Nudeln oder Konserven sind oft noch lange danach genießbar, wenn Aussehen, Geruch und Geschmack stimmen.» Welche Kompetenz wird gefördert?',
    answer: 'Eigenes Prüfen mit den Sinnen statt automatischen Wegwerfens',
    distractors: [
      'Sofortiges Entsorgen aller trockenen Nudeln einen Tag nach dem Datum',
      'Ignorieren strenger Hygieneregeln bei rohem Fleisch oder Fisch',
      'Abschaffung sämtlicher Datumsangaben auf frischen Lebensmitteln',
    ],
    rationale: 'Distinguishing "best-before" («Mindesthaltbarkeitsdatum») from strict "use-by" («Verbrauchsdatum» for raw meat/fish) empowers consumers to check food with their senses and slash household waste.',
    wrongReasons: [
      'Dry pasta and yogurt often stay perfectly fine past the best-before date rather than needing immediate disposal.',
      'Raw meat and fish carry strict safety use-by dates («Verbrauchsdatum»), distinct from the MHD.',
      'Educating consumers clarifies what best-before dates actually mean rather than abolishing food labeling.',
    ],
  },

  // Topic 6.3 (6 items): Social Market Economy (Soziale Marktwirtschaft), Labor Shortages, and Fair Trade
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Die nach 1945 entwickelte "Soziale Marktwirtschaft" verbindet private Innovationskraft und Wettbewerb mit Arbeitnehmerschutz, Tarifverträgen und sozialer Absicherung.» Was kennzeichnet dieses Modell?',
    answer: 'Ausgleich zwischen wirtschaftlicher Freiheit und sozialer Verantwortung',
    distractors: [
      'Verbot privaten Eigentums und vollständige staatliche Preislenkung',
      'Abschaffung sämtlicher Gewerkschaften, Renten und Arbeitsgesetze',
      'Steuerbefreiung für alle großen Industrieunternehmen ohne Auflagen',
    ],
    rationale: 'Germany\'s «Soziale Marktwirtschaft» (shaped by Ludwig Erhard) balances competitive private markets with collective bargaining, social insurance, and anti-monopoly rules.',
    wrongReasons: [
      'Private ownership and market competition sit at the core of the model, unlike state command economies.',
      'Unions, pensions, and labor protections are integral pillars rather than abolished elements.',
      'Progressive taxation funds the social safety net and public infrastructure.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Wirtschaftsbericht: «In Deutschland fehlen hunderttausende Fachkräfte in Pflege, Handwerk, Informatik und Kitas; deshalb werben Unternehmen um ältere Beschäftigte, Frauen in Vollzeit und qualifizierte Zuwanderung.» Welches Problem löst diese Maßnahmen aus?',
    answer: 'Demografisch bedingter Mangel an qualifiziertem Personal',
    distractors: [
      'Ein plötzlicher Wegfall aller offenen Stellen in Handwerk und Pflege',
      'Ein Überschuss an Millionen arbeitslosen Erzieherinnen und Ingenieuren',
      'Die vollständige Automatisierung jeder Kinderbetreuung durch Roboter',
    ],
    rationale: 'Severe «Fachkräftemangel» (skilled-labor shortage) driven by retiring baby boomers compels employers to tap domestic potential and recruit trained international talent.',
    wrongReasons: [
      'Nursing, childcare, and skilled trades have massive numbers of unfilled vacancies rather than zero openings.',
      'There is an acute shortage—not a surplus—of qualified educators and engineers.',
      'Human educators and nurses remain irreplaceable, making skilled recruitment indispensable.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug: «Das deutsche Lieferkettengesetz verpflichtet große Unternehmen dazu, Menschenrechtsverletzungen und schwere Umweltschäden bei weltweiten Zulieferern systematisch zu prüfen und abzustellen.» Welches Ziel verfolgt dieses Gesetz?',
    answer: 'Globale Verantwortung deutscher Konzerne entlang ihrer Produktionsketten',
    distractors: [
      'Verbot jeglichen internationalen Handels außerhalb der Europäischen Union',
      'Erlaubnis für Firmen, Arbeitsstandards im Ausland völlig zu ignorieren',
      'Verdoppelung der Zollgebühren auf faire Produkte aus Lateinamerika',
    ],
    rationale: 'Germany\'s Supply Chain Act («Lieferkettengesetz») extends corporate accountability beyond domestic borders, requiring large firms to audit suppliers for fair labor and environmental safeguards.',
    wrongReasons: [
      'The law promotes ethical global trade rather than halting international commerce outside Europe.',
      'It explicitly mandates active human-rights due diligence rather than ignoring supplier abuses.',
      'Ethical Fair-Trade producers benefit from higher supply-chain accountability rather than facing punitive tariffs.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Mittelstand): «Das Rückgrat der deutschen und österreichischen Wirtschaft bilden weniger Börsenriesen als vielmehr tausende familiengeführte mittelständische Betriebe ("Hidden Champions"), die oft weltweit führende Spezialtechnik fertigen.» Was macht den «Mittelstand» stark?',
    answer: 'Langfristige Spezialisierung, Ausbildungsnähe und regionale Verwurzelung',
    distractors: [
      'Kurzfristige Spekulation ohne eigene Produktionsstandorte oder Lehrlinge',
      'Staatlicher Besitz sämtlicher kleiner Handwerks- und Technikfirmen',
      'Verzicht auf jede technologische Innovation oder Exportfähigkeit',
    ],
    rationale: 'Family-owned «Mittelstand» firms combine deep niche engineering excellence ("Hidden Champions") with long-term loyalty to regional communities and dual apprentices.',
    wrongReasons: [
      'Mittelstand enterprises prize multi-generational stability and in-house apprenticeships over short-term speculation.',
      'They are predominantly private family-owned firms rather than state-owned monopolies.',
      'Holding global niche market leadership proves extraordinary engineering innovation and export strength.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Fairer Handel): «Weltläden und Fair-Trade-Siegel in Supermärkten sichern Kaffeebauern und Textilarbeiterinnen im Globalen Süden stabilere Mindestpreise und Prämien für lokale Schulen.» Welches Anliegen fördern Käuferinnen dadurch?',
    answer: 'Gerechtere Einkommen und menschenwürdige Bedingungen weltweit',
    distractors: [
      'Möglichst niedrige Löhne für Produzenten durch extremen Preisdruck',
      'Ausschluss kleiner landwirtschaftlicher Genossenschaften vom Weltmarkt',
      'Verzicht auf jede Transparenz über die Herkunft importierter Waren',
    ],
    rationale: 'Supporting «Weltläden» (World Shops) and certified Fair-Trade products channels stable floor prices and community premiums to smallholder farmers and workers in the Global South.',
    wrongReasons: [
      'Fair Trade specifically guarantees living floor prices rather than squeezing producer wages downward.',
      'The movement partners directly with organized smallholder cooperatives to strengthen market access.',
      'Traceable supply chains and audited certification increase—rather than reduce—product transparency.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Wirtschaftskommentar: «Die rasche Anerkennung ausländischer Berufsabschlüsse scheitert häufig noch an langsamer Bürokratie, wodurch dringend benötigte Ärztinnen und Ingenieure jahrelang unter ihrer Qualifikation arbeiten.» Welche Reform legt die Kritik nahe?',
    answer: 'Schnellere, praxistaugliche Verfahren zur Anerkennung ausländischer Diplome',
    distractors: [
      'Völlige Abschaffung aller Qualitätsstandards in Krankenhäusern',
      'Stopp der Zuwanderung qualifizierter Fachkräfte aus dem Ausland',
      'Pflicht für zugewanderte Ärzte, wieder in der Grundschule zu beginnen',
    ],
    rationale: 'Streamlining bureaucratic credential-recognition bottlenecks allows trained immigrant physicians and engineers to contribute their skills promptly where shortages hurt most.',
    wrongReasons: [
      'Faster transparent evaluation preserves medical safety standards while cutting needless administrative delays.',
      'The critique highlights wasted skilled talent rather than calling to block qualified professionals.',
      'Targeted practical equivalency exams recognize prior university training rather than repeating primary school.',
    ],
  },

  // Topic 6.4 (6 items): Migration, Integration Courses, Demographic Aging, and European Citizenship
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Staatlich geförderte Integrationskurse in Deutschland kombinieren intensiven Deutschunterricht bis zum Niveau B1 mit einem Orientierungskurs über Rechtsstaat, Geschichte und Alltagskultur.» Was bezweckt diese Kombination?',
    answer: 'Sprachliche Selbstständigkeit und Teilhabe an der demokratischen Gesellschaft',
    distractors: [
      'Verbot für Neuzugewanderte, zu Hause ihre Muttersprache zu sprechen',
      'Ausschluss ausländischer Familien von allen öffentlichen Arbeitsmärkten',
      'Ausbildung ausschließlich für den diplomatischen Dienst im Ausland',
    ],
    rationale: 'Combining B1 German proficiency with civic orientation («Orientierungskurs») equips newcomers to navigate jobs, children\'s schools, and democratic rights independently.',
    wrongReasons: [
      'Learning German adds civic autonomy without ever banning heritage languages inside the family home.',
      'B1 German skills directly accelerate workforce entry rather than excluding newcomers from jobs.',
      'Integrationskurse serve everyday residents settling across Germany rather than training foreign diplomats.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Kommunale Integration): «Ehrenamtliche Sprachpatenschaften in Städten und Dörfern helfen Geflüchteten nicht nur bei Formularen, sondern verwandeln anonyme Nachbarschaft in echte menschliche Begegnung.» Was übertrifft hier die reine Bürokratie?',
    answer: 'Persönliche Solidarität schafft Vertrauen über amtliche Verfahren hinaus',
    distractors: [
      'Staatliche Behörden werden durch Sprachpaten vollständig überflüssig',
      'Ehrenamtliche Helfer lehnen jeden Kontakt zu neuen Nachbarn ab',
      'Sprachpatenschaften ersetzen den offiziellen Schulbesuch für Kinder',
    ],
    rationale: 'Volunteer language mentors («Sprachpaten») bridge formal paperwork and warm everyday friendship, turning abstract integration into lived neighborhood community.',
    wrongReasons: [
      'Civic volunteers complement municipal institutions rather than replacing public administration.',
      'Language mentoring thrives specifically on warm one-on-one neighborly relationships.',
      'Children attend regular public schools alongside supportive community mentoring.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Europa): «Im europäischen Austauschprogramm Erasmus+ studieren und absolvieren jedes Jahr tausende junge Menschen aus dem DACH-Raum Praktika in Partnerländern und knüpfen grenzüberschreitende Freundschaften.» Welche Wirkung hat Erasmus+?',
    answer: 'Es stärkt interkulturelle Kompetenz und europäischen Zusammenhalt',
    distractors: [
      'Es verhindert die Anerkennung im Ausland erbrachter Studienleistungen',
      'Es beschränkt europäische Mobilität auf wenige Großstädte im Norden',
      'Es zwingt Studierende zur dauerhaften Aufgabe ihrer Heimatuniversität',
    ],
    rationale: 'Funding semesters and vocational internships across Europe via Erasmus+ builds multilingual confidence, career readiness, and lived European civic solidarity.',
    wrongReasons: [
      'Standardized ECTS credits ensure coursework completed abroad transfers smoothly toward home degrees.',
      'Erasmus+ connects universities and vocational schools across all European partner regions.',
      'Students return seamlessly to graduate from their home institutions enriched by international experience.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Grenzgänger): «Täglich pendeln zehntausende "Grenzgänger" aus Deutschland, Frankreich und Österreich zur Arbeit in die Schweiz oder nach Luxemburg — ein Symbol eng verflochtener europäischer Regionen.» Was veranschaulicht dieses Phänomen?',
    answer: 'Wirtschaft und Alltag in Grenzregionen funktionieren grenzübergreifend',
    distractors: [
      'Nationale Grenzen unterbrechen heute jeden täglichen Berufsverkehr',
      'Schweizer und deutsche Nachbarstädte pflegen keinerlei Kontakte',
      'Pendeln über Landesgrenzen hinweg ist in Europa rechtlich untersagt',
    ],
    rationale: 'Tens of thousands of daily cross-border commuters («Grenzgänger») around Basel, Geneva, Lake Constance, and Luxembourg demonstrate tightly integrated European border economies.',
    wrongReasons: [
      'Open border transit enables seamless daily commuting rather than severing neighboring towns.',
      'Shared trams, hospitals, and jobs link border cities like Basel, Lörrach, and Saint-Louis closely.',
      'Bilateral and EU free-movement agreements specifically legalize and regulate cross-border commuting.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Demografie): «Ohne gezielte Zuwanderung aus dem Ausland würde die Zahl der Erwerbstätigen in Deutschland laut Arbeitsmarktforschern bis 2035 um mehrere Millionen schrumpfen.» Welche ökonomische Konsequenz betonen Forscher?',
    answer: 'Qualifizierte Zuwanderung hilft, Wohlstand und öffentliche Dienste zu sichern',
    distractors: [
      'Die deutsche Bevölkerung wächst auch ohne Zuwanderung rasant an',
      'Schrumpfende Erwerbszahlen stärken automatisch die Rentenkassen',
      'Arbeitsmarktforscher raten dringend von jeder internationalen Rekrutierung ab',
    ],
    rationale: 'With retiring generations outnumbering young entrants, labor economists stress that skilled immigration is vital to sustain public services, healthcare, and economic vitality.',
    wrongReasons: [
      'Projections show a steep multi-million workforce decline without immigration rather than rapid domestic growth.',
      'Fewer working contributors place heavier funding strain on pay-as-you-go pension systems.',
      'Economists highlight the need for welcoming, structured international recruitment alongside domestic training.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Essay: «Gelungene Integration ist keine Einbahnstraße: Sie verlangt Engagement und Sprachbereitschaft der Neuankömmlinge ebenso wie Offenheit und faire Chancen der Aufnahmegesellschaft.» Welches Leitbild wird formuliert?',
    answer: 'Integration als gegenseitiger Prozess gemeinsamer Verantwortung',
    distractors: [
      'Einseitige Verpflichtung allein der Neuankömmlinge ohne gesellschaftliche Öffnung',
      'Völliger Verzicht auf das Erlernen der gemeinsamen Landessprache',
      'Trennung von Stadtteilen nach nationaler Herkunft der Bewohner',
    ],
    rationale: 'Rejecting a «one-way street» («keine Einbahnstraße»), the essay defines successful integration as reciprocal effort pairing newcomer participation with an open, equitable host society.',
    wrongReasons: [
      'The author explicitly requires openness and fair opportunity from the host society too, not one-sided effort.',
      'Language readiness («Sprachbereitschaft») is affirmed as an essential pillar of mutual participation.',
      'Shared civic participation opposes residential segregation by national origin.',
    ],
  },

  // Topic 6.5 (6 items): Democratic Institutions, Swiss Direct Democracy, Press Freedom, and Civic Activism
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Artikel 1 des deutschen Grundgesetzes (1949) lautet: "Die Würde des Menschen ist unantastbar." Als bewusste Antwort auf die NS-Diktatur bildet dieser Satz den unveränderlichen Kern der Verfassung.» Was bedeutet «unveränderlich» hier?',
    answer: 'Menschenwürde und Demokratie stehen selbst über parlamentarischen Mehrheiten',
    distractors: [
      'Das Grundgesetz darf jedes Jahr nach Belieben komplett abgeschafft werden',
      'Artikel 1 gilt ausschließlich für deutsche Staatsbürger über dreißig Jahre',
      'Verfassungsgerichte dürfen Menschenrechte nicht vor politischen Eingriffen schützen',
    ],
    rationale: 'Protected by Germany\'s «Ewigkeitsklausel» (eternity clause), human dignity and democratic constitutional order cannot be abolished even by a parliamentary supermajority.',
    wrongReasons: [
      'Core constitutional guarantees are permanently entrenched rather than subject to arbitrary annual repeal.',
      'Article 1 protects the dignity of EVERY human being («des Menschen»), regardless of nationality or age.',
      'The Federal Constitutional Court («Bundesverfassungsgericht») actively enforces fundamental rights.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Parlamentarismus): «Weil das Verhältniswahlrecht in Deutschland und Österreich selten einer einzigen Partei die absolute Mehrheit verschafft, sind Koalitionsregierungen und Kompromissfähigkeit der demokratische Normalfall.» Welche politische Kultur fördert dies?',
    answer: 'Konsensorientierte Verhandlungen zwischen mehreren Parteien',
    distractors: [
      'Regierungskrisen bei jeder einzelnen Wahl ohne stabile Lösung',
      'Strenge Beschränkung des Parlaments auf genau zwei politische Parteien',
      'Alleinentscheidung eines einzelnen Parteivorsitzenden ohne Parlament',
    ],
    rationale: 'Proportional representation («Verhältniswahlrecht») makes negotiated coalition agreements («Koalitionsverträge») and compromise a normal, stabilizing feature of German and Austrian democracy.',
    wrongReasons: [
      'Multi-party coalitions are the routine, stable foundation of postwar governance rather than constant collapse.',
      'Proportional systems typically seat five or more parties in parliament rather than restricting to two.',
      'Coalition partners negotiate binding policy platforms accountable to elected parliamentary majorities.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Schweizer Demokratie): «Mehrmals im Jahr erhalten Schweizer Stimmberechtigte Abstimmungsunterlagen per Post, um direkt über Verkehrsprojekte, Klimaziele oder Verfassungsinitiativen zu entscheiden.» Welches demokratische Instrument zeigt sich?',
    answer: 'Regelmäßige direkte Volksabstimmungen auf allen politischen Ebenen',
    distractors: [
      'Abschaffung der Briefwahl zugunsten seltener Ernennungen durch Beamte',
      'Entscheidung über Sachthemen ausschließlich hinter verschlossenen Türen',
      'Ausschluss der Bürger von kommunalen und nationalen Finanzfragen',
    ],
    rationale: 'Frequent postal referendums and «Volksinitiativen» let Swiss citizens vote directly on concrete policy and constitutional questions several times each year.',
    wrongReasons: [
      'Convenient postal balloting («per Post») actively encourages broad citizen participation in every vote.',
      'Public informational booklets and open national debates precede every binding Swiss ballot.',
      'Swiss voters directly approve or reject major public spending and infrastructure projects.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Medienlandschaft): «Der öffentlich-rechtliche Rundfunk (ARD, ZDF, ORF, SRF) wird durch einen solidarischen Rundfunkbeitrag statt durch Regierungsanweisungen finanziert, um unabhängige Berichterstattung zu sichern.» Welches demokratische Prinzip steht im Zentrum?',
    answer: 'Staatsferne Presse- und Rundfunkfreiheit für informierte Bürger',
    distractors: [
      'Direkte Kontrolle aller Nachrichtensendungen durch das Kanzleramt',
      'Abschaffung privater Zeitungen und unabhängiger Radiostationen',
      'Finanzierung der Nachrichten ausschließlich durch politische Parteispenden',
    ],
    rationale: 'Funding public broadcasters through independent citizen fees rather than cabinet ministries or partisan sponsors safeguards editorial independence («Staatsferne») alongside private media.',
    wrongReasons: [
      'Constitutional independence explicitly bars government ministries from directing ARD, ZDF, ORF, or SRF newsrooms.',
      'Germany, Austria, and Switzerland operate a "dual system" combining public broadcasters with diverse private press.',
      'Broad public contribution fees prevent reliance on partisan political party donors.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Föderalismus): «Im deutschen Föderalismus gestalten die sechzehn Bundesländer wesentliche Bereiche wie Schulwesen, Kultur und Polizei eigenständig, was regionale Vielfalt stärkt.» Warum wurde Macht bewusst verteilt?',
    answer: 'Machtkontrolle durch Gewaltenteilung und Nähe zu regionalen Bedürfnissen',
    distractors: [
      'Konzentration aller Schul- und Kulturgesetze in einer einzigen Behörde',
      'Abschaffung lokaler Landtage in Bayern, Hessen und Nordrhein-Westfalen',
      'Verbot für Bundesländer, eigene Universitäten oder Museen zu fördern',
    ],
    rationale: 'Federalism («Föderalismus») distributes authority across sixteen state parliaments («Landtage») as a democratic safeguard against centralized abuse while respecting regional diversity.',
    wrongReasons: [
      'Assigning schools and culture to the states («Kulturhoheit der Länder») decentralizes power away from one ministry.',
      'Elected state parliaments across all sixteen Länder remain powerful pillars of German governance.',
      'Bundesländer actively fund regional universities, theaters, and public museums.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Jugendbeteiligung: «Immer mehr deutsche Bundesländer und Österreich erlauben Jugendlichen bereits ab sechzehn Jahren das Wählen bei Kommunal-, Landes- oder Europawahlen.» Welches Argument stützt das Wahlalter 16?',
    answer: 'Junge Menschen sollen langfristige Zukunftsentscheidungen früh mitprägen',
    distractors: [
      'Sechzehnjährige interessieren sich grundsätzlich für keine politischen Fragen',
      'Ältere Bürger verlieren dadurch ihr eigenes demokratisches Wahlrecht',
      'Schulische Politikbildung wird ab dem sechzehnten Lebensjahr abgeschafft',
    ],
    rationale: 'Lowering the voting age to 16 in Austria and multiple German states empowers youth to shape long-term climate, education, and housing choices while building lifelong civic habits.',
    wrongReasons: [
      'Advocates highlight strong youth engagement on climate, transit, and education rather than apathy.',
      'Extending voting rights to 16-year-olds widens democracy without removing any older citizen\'s vote.',
      'Early voting pairs with stronger civic education («Politikunterricht») in secondary schools.',
    ],
  },

  // Topic 6.6 (6 items): Synthesizing Multi-Source Arguments and Formal Diplomatic/Editorial German
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Quellensynthese — Quelle 1 (Artikel): «Ein verpflichtendes Gesellschaftsjahr stärkt den Zusammenhalt.» Quelle 2 (Umfrage): «64 % der Jugendlichen bevorzugen ein freiwilliges Jahr mit besserer Bezahlung.» Welche Synthese verknüpft beide Quellen fair?',
    answer: 'Ein attraktiveres, besser vergütetes Freiwilligenjahr könnte Zusammenhalt ohne Zwang fördern',
    distractors: [
      'Beide Quellen beweisen, dass Jugendliche jedes soziale Engagement ablehnen',
      'Quelle 2 bestätigt einstimmig die sofortige Einführung einer strikten Dienstpflicht',
      'Quelle 1 behauptet, dass 64 % der Jugendlichen keine Bezahlung wünschen',
    ],
    rationale: 'Integrating Source 1\'s social-cohesion goal with Source 2\'s 64% youth preference for well-paid voluntary service crafts a nuanced, evidence-grounded synthesis position.',
    wrongReasons: [
      'Preferring better-paid voluntary service signals willingness to serve rather than rejecting civic engagement.',
      'Source 2 shows 64% favoring voluntary participation, countering a mandatory requirement.',
      'Source 2—not Source 1—reports the 64% figure, and respondents specifically want fairer pay.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Welche Formulierung zitiert eine Datenquelle im AP-German-Argumentationsaufsatz im passenden gehobenen Stil?',
    answer: 'Wie die Statistik in Quelle 2 verdeutlicht, ...',
    distractors: [
      'Also der Typ aus dem zweiten Zettel labert irgendwie ...',
      'Na klar sieht man halt sofort bei Bild zwei ...',
      'Mein Kumpel hat mir gestern gesagt, dass Quelle 2 ...',
    ],
    rationale: '«Wie die Statistik in Quelle 2 verdeutlicht» models the crisp, objective, formal academic register expected throughout FRQ 2.',
    wrongReasons: [
      'Slang verbs like «labert» and «der Typ» belong to disrespectful informal speech, never academic essays.',
      'Spoken fillers like «na klar» and «halt» lower register below formal editorial German.',
      'Academic synthesis cites provided exam sources directly rather than casual hearsay from friends.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Quellensynthese — Quelle 1 (Artikel): «Tempolimits auf Autobahnen senken CO2-Ausstoß und Unfallzahlen.» Quelle 2 (Hörbeitrag): «Gegner sehen freie Fahrt als Symbol individueller Freiheit.» Welche These verbindet beide Perspektiven ausgewogen?',
    answer: 'Trotz Symbolkraft freier Fahrt sprechen Klima und Sicherheit für ein Tempolimit',
    distractors: [
      'Beide Quellen fordern die sofortige Sperrung sämtlicher deutscher Autobahnen',
      'Quelle 2 bestreitet, dass Autos überhaupt auf Autobahnen fahren dürfen',
      'Quelle 1 ignoriert Klima- und Sicherheitsaspekte vollständig',
    ],
    rationale: 'Acknowledging cultural attachment to open-speed Autobahns while weighing measurable climate and road-safety gains synthesizes both perspectives into a persuasive AP German thesis.',
    wrongReasons: [
      'Debating a speed limit («Tempolimit», e.g. 130 km/h) keeps highways open rather than shutting them down.',
      'Source 2 defends unrestricted driving freedom rather than questioning cars\' right to use highways.',
      'Source 1 explicitly anchors its argument in carbon reductions and lower crash rates.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Welcher Übergang leitet im letzten Absatz eines Argumentationsaufsatzes ein sachliches Fazit am überzeugendsten ein?',
    answer: 'Zusammenfassend lässt sich festhalten, dass ...',
    distractors: [
      'So, das war jetzt alles, tschüss und bis bald ...',
      'Übrigens fällt mir ganz zum Schluss noch was Lustiges ein ...',
      'Keine Ahnung, was man machen soll, aber egal ...',
    ],
    rationale: '«Zusammenfassend lässt sich festhalten, dass...» ("In summary, it can be concluded that...") uses formal impersonal passive-like phrasing ideal for an academic essay conclusion.',
    wrongReasons: [
      'Casual spoken sign-offs like «tschüss» belong in peer chats, never in formal argumentative essays.',
      'Introducing a random unrelated joke at the end disrupts synthesis and formal tone.',
      'Shrugging «Keine Ahnung ... egal» undermines the essay\'s thesis and academic authority.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Leitartikel: «Selbst wenn die Umstellung auf klimaneutrale Industrie anfangs hohe Investitionen erfordert, wären die Folgekosten des Nichtstuns ungleich höher.» Was bewirkt «Selbst wenn ... wären»?',
    answer: 'Eine starke hypothetische Einräumung zur Bekräftigung der Handlungsnotwendigkeit',
    distractors: [
      'Die Behauptung, dass Klimaschutz keinerlei anfängliche Kosten verursacht',
      'Ein Aufruf, notwendige Investitionen um fünfzig Jahre zu verschieben',
      'Ein rein beschreibender Rückblick auf die Wirtschaft des 19. Jahrhunderts',
    ],
    rationale: '«Selbst wenn» ("even if") paired with Konjunktiv II «wären» concedes steep upfront transition costs only to underscore that the downstream costs of inaction would be far steeper.',
    wrongReasons: [
      'The opening clause candidly acknowledges high initial transition investments rather than denying them.',
      'Warning of far steeper costs from inaction argues urgently for action rather than delay.',
      'Present/hypothetical framing addresses modern climate policy rather than nineteenth-century history.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Bei der mündlichen Aufgabe «Kultureller Vergleich» (FRQ 4, 2 Minuten) — welche Strategie führt zuverlässig zur höchsten Bewertungsstufe?',
    answer: 'Eine konkrete DACH-Gemeinschaft und die eigene ausgewogen mit Beispielen vergleichen',
    distractors: [
      'Zwei Minuten lang nur die eigene Heimatstadt beschreiben ohne DACH-Beispiel',
      'Allgemeine Klischees aufzählen ohne konkretes Land oder reale Praxis zu nennen',
      'Nach vierzig Sekunden abbrechen, um mögliche Grammatikfehler zu vermeiden',
    ],
    rationale: 'Top-scoring AP German Cultural Comparisons balance concrete practices and cultural perspectives from one named DACH community (e.g., Wien, Freiburg, Zürich) evenly against the speaker\'s own community for the full two minutes.',
    wrongReasons: [
      'Omitting the German-speaking community fails the fundamental comparative mandate of FRQ 4.',
      'Vague stereotypes lack the authentic cultural specificity and perspective links rewarded by the rubric.',
      'Stopping at forty seconds leaves comparison severely underdeveloped; fluent elaboration outweighs minor slips.',
    ],
  },
];

module.exports = { GERMAN_ITEMS_U5_U6 };

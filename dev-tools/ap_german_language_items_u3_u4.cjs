#!/usr/bin/env node
'use strict';

// 74 Original Text-Accessible UTF-8 AP German Language & Culture Items:
// Unit 3 (37 items: 3.1..3.5=6, 3.6=7) & Unit 4 (37 items: 4.1..4.5=6, 4.6=7).
// Clean UTF-8 German orthography (ä ö ü Ä Ö Ü ß), concise balanced choices, 0 mojibake.

const GERMAN_ITEMS_U3_U4 = [
  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART (37 items) =====================
  // Topic 3.1 (6 items): Architecture, Bauhaus Functionalism, and Historic Preservation (Denkmalschutz)
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Gegründet 1919 von Walter Gropius in Weimar, strebte das Bauhaus danach, Architektur, Handwerk und industrielles Design nach dem Leitmotiv "Form folgt Funktion" zu vereinen.» Was prägte Bauhaus-Entwürfe?',
    answer: 'Klare Formen, Licht und alltagstaugliche Nützlichkeit',
    distractors: [
      'Überladene goldene Verzierungen ohne praktischen Alltagsnutzen',
      'Der vollständige Verzicht auf Glas, Stahl und moderne Werkstoffe',
      'Die Beschränkung von Design auf kostspielige königliche Paläste',
    ],
    rationale: 'Bauhaus pioneers united art, craft, and industry around «Form folgt Funktion»—producing clean geometric lines, sunlit spaces, and accessible everyday objects.',
    wrongReasons: [
      'Bauhaus explicitly rejected ornate, non-functional historical ornamentation in favor of clean clarity.',
      'Glass curtain walls, tubular steel, and concrete were hallmark materials championed by Bauhaus architects.',
      'Bauhaus aimed to make bright, functional housing and furniture accessible to ordinary households, not palaces.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Berlin): «Die begehbare Glaskuppel des Reichstagsgebäudes erlaubt es Besucherinnen und Besuchern, direkt in den Plenarsaal des Bundestags hinabzublicken.» Welche politische Idee verkörpert diese Architektur?',
    answer: 'Demokratische Transparenz und Offenheit gegenüber den Bürgern',
    distractors: [
      'Geheimhaltung parlamentarischer Debatten hinter fensterlosen Mauern',
      'Abschaffung öffentlicher Besuche im deutschen Bundestag',
      'Nachbildung mittelalterlicher Festungen ohne modernes Baumaterial',
    ],
    rationale: 'Norman Foster\'s walkable glass Reichstag dome turns architecture into civic symbolism: citizens literally walk above parliament and look down transparently into democratic debate.',
    wrongReasons: [
      'Clear glass overlooking the legislative chamber celebrates openness rather than political secrecy.',
      'Millions of visitors climb the Reichstag dome free of charge each year.',
      'The glass-and-steel dome deliberately contrasts contemporary transparency against the historic stone facade.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Denkmalschutz): «In der UNESCO-Welterbestadt Quedlinburg schützen strenge Auflagen über 2.000 mittelalterliche Fachwerkhäuser, während behutsame Sanierungen modernes Wohnen darin ermöglichen.» Welchen Ausgleich sucht der Denkmalschutz?',
    answer: 'Historische Bausubstanz bewahren und lebendig nutzbar halten',
    distractors: [
      'Alle historischen Altstädte unbewohnt in abgeschlossene Museen verwandeln',
      'Alte Fachwerkhäuser abreißen, um mehrspurige Parkhäuser zu bauen',
      'Modernisierungen wie Heizung oder Wärmedämmung vollständig untersagen',
    ],
    rationale: 'Sensitive historic preservation («Denkmalschutz») protects Quedlinburg\'s half-timbered heritage while permitting careful upgrades so residents still live comfortably inside historic neighborhoods.',
    wrongReasons: [
      'Adaptive restoration keeps historic centers lively with residents and shops rather than empty museum shells.',
      'UNESCO heritage guidelines explicitly prevent demolishing historic half-timbered homes for parking structures.',
      'Careful restoration («behutsame Sanierung») integrates modern living standards respectfully into old buildings.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Vorarlberg, Österreich): «Architekten im österreichischen Vorarlberg kombinieren jahrhundertealtes Zimmererhandwerk mit modernen Niedrigenergie-Holzbauten, die CO2 langfristig speichern.» Was zeigt diese Baukultur?',
    answer: 'Traditionelles Handwerk inspiriert klimafreundliche Gegenwartskunst',
    distractors: [
      'Holz eignet sich in den Alpen nicht mehr für moderne Wohngebäude',
      'Österreichische Architekten lehnen energieeffizientes Bauen strikt ab',
      'Traditionelle Handwerksberufe wurden im Alpenraum längst aufgegeben',
    ],
    rationale: 'Vorarlberg\'s acclaimed timber architecture merges centuries-old regional carpentry with passive low-energy engineering, showing how heritage craft drives sustainable modern design.',
    wrongReasons: [
      'Engineered Alpine timber buildings actively store carbon and meet demanding contemporary structural standards.',
      'Low-energy construction («Niedrigenergie-Holzbauten») sits at the very center of Vorarlberg\'s architectural identity.',
      'Local master carpenters collaborate closely with modern architects rather than vanishing from the region.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Ruhrgebiet): «Die ehemalige Zeche Zollverein in Essen dient heute nicht mehr dem Kohleabbau, sondern als UNESCO-Kulturzentrum mit Designmuseum, Konzerten und Parkanlagen.» Was veranschaulicht dieser Wandel?',
    answer: 'Industriekultur kann als lebendiges öffentliches Kulturerbe weiterleben',
    distractors: [
      'Stillgelegte Industrieanlagen werden grundsätzlich sofort gesprengt',
      'Das Ruhrgebiet besitzt keinerlei kulturelle Einrichtungen oder Museen',
      'Im Designmuseum wird weiterhin täglich Steinkohle gefördert',
    ],
    rationale: 'Transforming the former Zollverein coal mine into a UNESCO design and cultural campus exemplifies Germany\'s «Industriekultur»—reimagining industrial history for public arts and green space.',
    wrongReasons: [
      'Preserving Zollverein as a landmark shows creative reuse rather than automatic demolition.',
      'The Ruhr region boasts dense networks of museums, theaters, and industrial heritage parks.',
      'The excerpt explicitly notes coal mining ceased and gave way to museums, concerts, and parks.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Artikel (Hamburg): «Trotz anfänglicher Kritik an den hohen Baukosten zieht die Elbphilharmonie mit ihrer geschwungenen Glasfassade auf einem alten Hafenspeicher heute Musikfans aus aller Welt an.» Welches Muster der Kulturgeschichte wiederholt sich hier?',
    answer: 'Umstrittene Neubauten entwickeln sich oft zu beliebten Wahrzeichen',
    distractors: [
      'Öffentliche Bauprojekte stoßen niemals auf finanzielle Debatten',
      'Die Elbphilharmonie wurde wegen der Kritik nie für Konzerte eröffnet',
      'Alte Hafengebäude lassen sich architektonisch nicht mit Glas verbinden',
    ],
    rationale: 'Despite fierce early cost debates, Hamburg\'s Elbphilharmonie—crowning a brick harbor warehouse with wave-like glass—became a globally celebrated civic landmark.',
    wrongReasons: [
      'The text specifically notes strong early criticism over construction costs rather than smooth consensus.',
      'World-class concerts and public plaza visits draw global audiences to the Elbphilharmonie every day.',
      'Setting the shimmering glass hall atop the historic Kaispeicher warehouse exemplifies bold architectural dialogue.',
    ],
  },

  // Topic 3.2 (6 items): German-Language Literature, Storytelling, and Contemporary Voices
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Als die Brüder Jacob und Wilhelm Grimm Anfang des 19. Jahrhunderts Märchen wie "Hänsel und Gretel" sammelten, wollten sie mündliche Volkstraditionen bewahren und die deutsche Sprachgeschichte erforschen.» Was motivierte ihre Arbeit?',
    answer: 'Sprach- und Kulturforschung zur Sicherung mündlicher Überlieferung',
    distractors: [
      'Das Ziel, moderne Zeichentrickfilme für internationale Studios zu drehen',
      'Die Absicht, alle regionalen Volkserzählungen gesetzlich zu verbieten',
      'Der Versuch, ausschließlich wissenschaftliche Physikbücher zu verfassen',
    ],
    rationale: 'As pioneering philologists, the Brothers Grimm collected oral fairy tales («Kinder- und Hausmärchen») and launched the monumental German Dictionary to preserve linguistic and folk heritage.',
    wrongReasons: [
      'Animated cinema did not exist in the early 1800s; later adaptations came a century afterward.',
      'Publishing oral tales actively preserved regional folklore rather than banning it.',
      'The Grimms were linguists, legal scholars, and folklorists rather than experimental physicists.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Literaturlexikon: «Das Adjektiv "kafkaesk" — abgeleitet vom Prager deutschsprachigen Autor Franz Kafka — bezeichnet heute weltweit undurchschaubare, beklemmend absurde bürokratische Situationen.» Was zeigt die globale Verbreitung dieses Begriffs?',
    answer: 'Die anhaltende weltweite Wirkung deutschsprachiger Literatur auf unser Denken',
    distractors: [
      'Dass Franz Kafkas Werke nur innerhalb der Stadt Prag bekannt geblieben sind',
      'Dass «kafkaesk» fröhliche und perfekt geordnete Behördengänge meint',
      'Dass deutschsprachige Literatur außerhalb Deutschlands kaum übersetzt wird',
    ],
    rationale: '«Kafkaesk» entering dozens of global languages proves how Franz Kafka\'s German-language parables of bureaucratic alienation continue shaping international cultural vocabulary.',
    wrongReasons: [
      'Worldwide adoption of the term proves Kafka\'s influence reached far beyond Prague.',
      'The definition explicitly describes opaque, oppressive absurdity—the opposite of cheerful efficiency.',
      'Global literary recognition demonstrates extensive translation and readership of German-language authors.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «In Deutschland und Österreich schreibt die Buchpreisbindung vor, dass ein neues Buch in jeder Buchhandlung und im Internet exakt gleich viel kostet.» Welchen Schutz bezweckt diese Regel?',
    answer: 'Erhalt unabhängiger Buchhandlungen und breiter Themenvielfalt',
    distractors: [
      'Abschaffung kleiner Stadtteilbuchläden zugunsten weniger Großkonzerne',
      'Staatliche Festlegung, welche Romane Bürger lesen dürfen',
      'Verdreifachung der Ausleihgebühren in öffentlichen Bibliotheken',
    ],
    rationale: 'Uniform retail pricing («Buchpreisbindung») shields independent neighborhood bookshops from deep online discounting and helps publishers cross-subsidize literary diversity.',
    wrongReasons: [
      'Fixed pricing explicitly protects small local bookshops rather than handing monopolies to online giants.',
      'Publishers—not state censors—set book prices freely; the law simply prevents predatory retail undercutting.',
      'Public libraries continue lending books affordably alongside retail fixed book prices.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Leipziger Buchmesse): «Unter dem Motto "Leipzig liest" finden jedes Frühjahr tausende Lesungen in Cafés, Straßenbahnen, Schulen und Bibliotheken der ganzen Stadt statt.» Welche literarische Kultur entsteht dadurch?',
    answer: 'Literatur als offenes, bürgernahes Erlebnis mitten im Alltag',
    distractors: [
      'Eine geschlossene Fachmesse ausschließlich für große Verlagschefs',
      'Ein strenges Verbot für Autoren, persönlich mit Lesern zu sprechen',
      'Die Verlagerung aller Buchvorstellungen in kostenpflichtige Privatclubs',
    ],
    rationale: 'Staging thousands of public readings in trams, cafés, schools, and libraries makes «Leipzig liest» a celebrated public festival bringing authors face to face with everyday readers.',
    wrongReasons: [
      'Opening readings across public trams and schools welcomes ordinary readers, not just publishing executives.',
      'Direct Q&A conversations between authors and audiences sit at the heart of the Leipzig fair.',
      'Free and accessible civic spaces like libraries and trams broaden participation well beyond private clubs.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Rezension eines Gegenwartsromans: «Mit feinem Humor verwebt die Autorin die Familiengeschichte dreier Generationen zwischen Wien, Zagreb und Berlin und zeigt, wie Sprache Erinnerungen lebendig hält.» Welches Thema steht im Zentrum?',
    answer: 'Europäische Familienerinnerung über Grenzen und Sprachen hinweg',
    distractors: [
      'Eine rein technische Gebrauchsanweisung für internationale Zugverbindungen',
      'Die Forderung nach strenger Abschottung aller europäischen Kulturen',
      'Eine düstere, humorlose Chronik ohne Bezug zu persönlichen Schicksalen',
    ],
    rationale: 'Weaving three generations across Vienna, Zagreb, and Berlin with subtle humor highlights contemporary German-language literature\'s rich engagement with transnational family memory.',
    wrongReasons: [
      'The review describes a multi-generational literary novel rather than a railway technical manual.',
      'Connecting three cities celebrates cross-border cultural memory rather than cultural isolation.',
      'The reviewer specifically notes «feinem Humor» (subtle humor) illuminating intimate family histories.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'In einem Gedicht der deutschen Romantik heißt es: «Und meine Seele spannte weit ihre Flügel aus, flog durch die stillen Lande, als flöge sie nach Haus.» (Eichendorff, gemeinfrei). Welche Sehnsucht drückt das Bild aus?',
    answer: 'Inneres Fernweh verbunden mit tiefem Wunsch nach geistiger Heimat',
    distractors: [
      'Begeisterung für den modernen kommerziellen Linienflugverkehr',
      'Angst vor stiller Natur und nächtlichen Landschaften',
      'Gleichgültigkeit gegenüber Gefühlen und persönlicher Fantasie',
    ],
    rationale: 'Eichendorff\'s classic Romantic image of the soul spreading wings over quiet moonlit lands captures «Sehnsucht»—the Romantic longing for transcendence and spiritual homecoming.',
    wrongReasons: [
      'Written in the early nineteenth century, the poem uses metaphorical wings rather than commercial aviation.',
      'The quiet night landscape inspires serene uplift rather than fear of nature.',
      'Deep emotional imagination is the defining hallmark of German Romantic lyric poetry.',
    ],
  },

  // Topic 3.3 (6 items): Theater, Cinema (Berlinale), and Public Cultural Funding (Kulturförderung)
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «In Deutschland unterhalten selbst mittelgroße Städte wie Freiburg, Ulm oder Augsburg eigene öffentlich finanzierte Stadttheater mit festen Schauspiel-, Musik- und Tanzensembles.» Was ermöglicht diese Struktur?',
    answer: 'Breiter, bezahlbarer Zugang zu darstellender Kunst auch außerhalb von Metropolen',
    distractors: [
      'Konzentration aller Theaterbühnen ausschließlich in der Hauptstadt Berlin',
      'Eintrittspreise, die sich nur wohlhabende internationale Gäste leisten können',
      'Verbot zeitgenössischer Stücke zugunsten reiner Stummfilme',
    ],
    rationale: 'Public «Kulturförderung» decentralizes live theater, opera, and dance across mid-sized German and Austrian cities, keeping repertory seasons affordable for students and residents.',
    wrongReasons: [
      'Naming Freiburg, Ulm, and Augsburg specifically illustrates decentralized cultural life beyond Berlin.',
      'Municipal public subsidies keep ticket prices—especially student concessions—broadly accessible across German cities.',
      'Public Stadttheater stage bold contemporary plays right alongside classic dramas.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Berlinale): «Im Unterschied zu manchen reinen Fachfestivals verkauft die Berlinale Hunderttausende Kinokarten direkt an die Berliner Bevölkerung und fördert politisch wie sozial engagierte Filme.» Was zeichnet die Berlinale aus?',
    answer: 'Publikumsnähe verbunden mit gesellschaftlich relevantem Programmkino',
    distractors: [
      'Ausschluss gewöhnlicher Kinobesucher von allen öffentlichen Filmvorführungen',
      'Auswahl ausschließlich teurer Werbefilme ohne gesellschaftliche Themen',
      'Verlegung des gesamten Festivals in geschlossene Privatwohnungen',
    ],
    rationale: 'Selling hundreds of thousands of tickets directly to ordinary Berliners while showcasing socially engaged cinema makes the Berlinale uniquely democratic among major global film festivals.',
    wrongReasons: [
      'Direct public ticket sales explicitly welcome everyday citizens rather than excluding them.',
      'The festival prizes socially and politically reflective cinema rather than commercial advertisements.',
      'Screenings take place in public cinemas across Berlin rather than private apartments.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug: «Der deutsche "KulturPass" stellt achtzehnjährigen Jugendlichen ein digitales Budget bereit, das sie frei für Bücher, Konzertkarten, Theaterbesuche, Musikinstrumente oder Museen einsetzen können.» Welches Ziel verfolgt dieses Angebot?',
    answer: 'Junge Erwachsene zur eigenen kulturellen Entdeckung anregen',
    distractors: [
      'Jugendliche zum Kauf staatlich vorgeschriebener Einheitskleidung zwingen',
      'Öffentliche Jugendbibliotheken durch kommerzielle Streamingdienste ersetzen',
      'Den Eintritt für Jugendliche in staatliche Museen dauerhaft verdoppeln',
    ],
    rationale: 'Granting 18-year-olds a self-directed cultural voucher for books, concerts, theater, instruments, and museums fosters autonomous cultural participation while supporting local venues.',
    wrongReasons: [
      'The KulturPass funds cultural experiences and local venues freely rather than mandating clothing purchases.',
      'It supports local bookstores, theaters, and museums rather than replacing public libraries.',
      'Subsidizing youth tickets lowers financial barriers instead of doubling museum admission costs.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Artikel (Salzburg): «Während der Salzburger Festspiele verwandelt sich die Stadt jeden Sommer in eine Weltbühne für Oper und Schauspiel; gleichzeitig bieten Open-Air-Übertragungen kostenlose Konzerte auf dem Kapitelplatz.» Welche Balance entsteht?',
    answer: 'Hochkarätige Festspielkunst ergänzt durch kostenlose Teilhabe für alle',
    distractors: [
      'Abschaffung aller freien Freiluftkonzerte in der Salzburger Altstadt',
      'Ausschluss ausländischer Musikerinnen und Musiker vom Sommerprogramm',
      'Umwandlung aller Konzertbühnen in geschlossene Einkaufspassagen',
    ],
    rationale: 'Pairing world-renowned festival performances with free open-air screenings on Kapitelplatz broadens cultural access so locals and budget travelers share the Salzburg Festival.',
    wrongReasons: [
      'Free open-air screenings expand public enjoyment rather than abolishing outdoor music.',
      'Salzburg\'s festival is famed worldwide for inviting top international orchestras and ensembles.',
      'Historic squares become open-air cultural venues rather than commercial shopping malls.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Kommentar zur kommunalen Haushaltsdebatte: «An Theatern und Musikschulen zuerst zu sparen, mag kurzfristig den Haushalt entlasten, beraubt eine Stadt aber langfristig ihrer kreativen Lebensader.» Welche Position bezieht die Kommentatorin?',
    answer: 'Kulturförderung ist eine unverzichtbare Investition, kein entbehrlicher Luxus',
    distractors: [
      'Musikschulen sollten bei knappen Kassen sofort vollständig geschlossen werden',
      'Kulturelle Einrichtungen tragen keinerlei Nutzen zur städtischen Lebensqualität bei',
      'Kommunen sollten niemals über ihre jährlichen Ausgaben diskutieren',
    ],
    rationale: 'Calling theaters and music schools a city\'s «kreative Lebensader» (creative lifeblood) argues forcefully against short-sighted austerity cuts to public cultural funding.',
    wrongReasons: [
      'The commentator directly warns against cutting music schools and theaters to plug short-term budgets.',
      'Describing arts as a lifeblood asserts vital civic value rather than calling them useless.',
      'She critiques cutting arts first rather than opposing transparent municipal budget debates.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Deutsches Kino): «Internationale Erfolge wie historische Dramen und gesellschaftskritische Gegenwartsfilme zeigen, dass das deutschsprachige Kino historische Aufarbeitung mit modernen Lebensfragen verknüpft.» Was hebt der Satz hervor?',
    answer: 'Thematische Tiefe zwischen historischer Reflexion und aktuellem Alltag',
    distractors: [
      'Dass deutsche Filme grundsätzlich nur leichte Komödien ohne Handlung drehen',
      'Dass deutschsprachige Regisseure international keinerlei Beachtung finden',
      'Dass Kinos in Deutschland seit zehn Jahren keine eigenen Filme mehr zeigen',
    ],
    rationale: 'Linking historical reckoning («historische Aufarbeitung») with contemporary social drama highlights the thematic depth earning German-language cinema international acclaim.',
    wrongReasons: [
      'Historical dramas and socially critical films go far beyond light plotless comedies.',
      'The sentence explicitly notes international successes rather than global obscurity.',
      'Domestic German, Austrian, and Swiss productions regularly headline cinemas and global festivals.',
    ],
  },

  // Topic 3.4 (6 items): Musical Heritage: Classical Traditions, Wiener Kaffeehauskultur, and Modern Genres
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Wien): «Als Heimat von Mozart, Beethoven, Schubert und Clara Schumanns Konzertreisen verbindet Wien jahrhundertealte Musiktradition heute mit günstigen Stehplätzen in der Staatsoper für Studierende.» Was zeigen die günstigen Stehplätze?',
    answer: 'Hohe Musiktradition bleibt auch für junge Menschen mit kleinem Budget offen',
    distractors: [
      'Klassische Oper richtet sich in Wien ausschließlich an reiche Sammler',
      'Studierende dürfen die Wiener Staatsoper grundsätzlich nicht betreten',
      'In Wien werden heute überhaupt keine Konzerte mehr veranstaltet',
    ],
    rationale: 'Offering very affordable standing-room tickets («Stehplätze») at the Vienna State Opera keeps Vienna\'s legendary classical heritage accessible to students and everyday music lovers.',
    wrongReasons: [
      'Low-cost standing tickets specifically counter any notion that opera is reserved solely for wealthy patrons.',
      'Students are warmly welcomed at discounted standing seats throughout the opera season.',
      'Vienna hosts hundreds of orchestral, chamber, opera, and contemporary concerts every year.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (UNESCO-Kulturerbe): «Im traditionellen Wiener Kaffeehaus bestellt man eine Melange, bekommt ein Glas Wasser dazu und kann stundenlang Zeitungen lesen, schreiben oder über Musik debattieren.» Was macht diesen Raum kulturell besonders?',
    answer: 'Ein entschleunigter öffentlicher Raum für Bildung und Gespräch',
    distractors: [
      'Die Pflicht, den Tisch nach spätestens zehn Minuten wieder zu räumen',
      'Das Verbot, Bücher, Zeitungen oder Notizhefte mit ins Lokal zu bringen',
      'Eine laute Schnellimbiss-Atmosphäre ohne Sitzgelegenheiten',
    ],
    rationale: 'UNESCO-listed Wiener Kaffeehauskultur treats the café as a welcoming cultural salon where patrons linger unhurriedly over coffee, newspapers, and creative conversation.',
    wrongReasons: [
      'Unhurried lingering for hours—not ten-minute table turnover—is the defining hallmark of Viennese cafés.',
      'Providing daily domestic and international newspapers on wooden holders is a classic coffeehouse tradition.',
      'Quiet marble tables and upholstered booths foster calm conversation rather than rushed fast-food counters.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Pop- und Jugendmusik): «Deutschsprachiger Hip-Hop, Indie-Pop und elektronische Musik aus Berlin, Hamburg und Wien greifen heute Themen wie Großstadtalltag, Identität, Liebe und soziale Gerechtigkeit direkt auf.» Was zeigt diese Szene?',
    answer: 'Lebendige zeitgenössische Musik als Spiegel moderner Lebenswelten',
    distractors: [
      'Dass Jugendliche im deutschsprachigen Raum nur noch englische Lieder hören',
      'Dass deutsche Musik seit dem Tod Beethovens stehen geblieben ist',
      'Dass moderne Songtexte gesellschaftliche Themen streng vermeiden',
    ],
    rationale: 'Contemporary German-language hip-hop, indie, and electronic music engage urban life, multicultural identity, and social justice, demonstrating vigorous living musical evolution.',
    wrongReasons: [
      'Thriving German-language hip-hop and indie charts prove strong youth demand for lyrics in German.',
      'Modern scenes in Berlin, Hamburg, and Vienna show musical creativity flourishing far beyond classical eras.',
      'Addressing identity and social justice proves contemporary lyrics engage society directly.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Schweiz): «Beim traditionellen Alphornblasen und Jodeln in den Schweizer Alpen treffen jahrhundertealte Hirtenrufe heute oft auf Jazz-Ensembles und moderne Klangexperimente.» Welche kulturelle Dynamik wird deutlich?',
    answer: 'Volksmusik bleibt lebendig durch kreative Verbindung mit neuen Stilen',
    distractors: [
      'Die vollständige Aufgabe aller traditionellen Schweizer Instrumente',
      'Ein strenges Verbot, Volksmusik mit modernen Genres zu mischen',
      'Die Beschränkung von Jazzkonzerten auf internationale Flughäfen',
    ],
    rationale: 'Blending traditional Alpine alphorn and yodeling with jazz and contemporary arrangements shows living Swiss «Neue Volksmusik» renewing heritage rather than freezing it.',
    wrongReasons: [
      'Alphorn and yodeling remain vibrantly played and celebrated across Switzerland.',
      'Creative collaborations between folk and jazz musicians are widely praised rather than banned.',
      'Alpine folk-jazz festivals take place across Swiss towns, valleys, and concert halls, not airports.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Leipzig): «Der über 800 Jahre alte Thomanerchor in Leipzig — einst geleitet von Johann Sebastian Bach — verbindet bis heute internatsmäßige Musikausbildung mit weltweiten Konzertreisen.» Welches Erbe pflegt dieser Chor?',
    answer: 'Eine jahrhundertealte Chortradition mit höchstem musikalischem Anspruch',
    distractors: [
      'Einen erst vor fünf Jahren gegründeten elektronischen Tanzclub',
      'Eine reine Sportakademie ohne Gesangs- oder Instrumentalunterricht',
      'Ein geschlossenes Archiv, das niemals vor Publikum singt',
    ],
    rationale: 'Leipzig\'s 800-year-old St. Thomas Boys Choir («Thomanerchor»), famously led by Bach, sustains centuries of choral excellence through intensive education and global concerts.',
    wrongReasons: [
      'The choir\'s eight-century lineage predates modern electronic clubs by hundreds of years.',
      'Choral singing and intensive musical schooling define the Thomanerchor\'s core mission.',
      'Regular motets in St. Thomas Church and international concert tours bring the choir to wide audiences.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Musikschulen): «Öffentliche Musikschulen und das bundesweite Programm "JeKits — Jedem Kind Instrumente, Tanzen, Singen" ermöglichen es Grundschulkindern unabhängig vom Einkommen der Eltern, ein Instrument zu erlernen.» Welche Überzeugung steckt dahinter?',
    answer: 'Musikalische Bildung stärkt Chancengleichheit und persönliche Entfaltung',
    distractors: [
      'Nur Kinder professioneller Orchestermusiker sollten Noten lesen lernen',
      'Musikunterricht lenkt Grundschüler schädlich vom Rechnen und Lesen ab',
      'Instrumente sollten ausschließlich zu Hause ohne Lehrer geübt werden',
    ],
    rationale: 'Programs like «JeKits» embed subsidized instrumental, dance, and choral learning in elementary schools so musical expression does not depend on family wealth.',
    wrongReasons: [
      'The slogan «Jedem Kind» ("every child") explicitly opens musical training regardless of family background.',
      'Public investment reflects conviction that music enriches overall cognitive and social development.',
      'Trained music-school instructors guide children directly in school ensembles rather than leaving them alone.',
    ],
  },

  // Topic 3.5 (6 items): Visual Arts, Industrial Design, Sustainable Fashion, and Changing Beauty Ideals
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Designgeschichte): «Vom minimalistischen Radio-Design Dieter Rams\' bis zur modernen Schweizer Typografie (Helvetica) schätzt das Design im DACH-Raum Langlebigkeit, Klarheit und Reduktion auf das Wesentliche.» Welches Ideal prägt diesen Stil?',
    answer: 'Zeitlose Schlichtheit und funktionale Qualität statt kurzlebiger Effekte',
    distractors: [
      'Möglichst komplizierte Bedienung mit hunderten dekorativen Knöpfen',
      'Schnell zerbrechende Einwegprodukte für eine einzige Saison',
      'Unleserliche Zierschriften ohne Rücksicht auf Verständlichkeit',
    ],
    rationale: 'Both Dieter Rams\' iconic «Weniger, aber besser» industrial design and crisp Swiss typography prioritize enduring utility, legibility, and calm simplicity over flashy clutter.',
    wrongReasons: [
      'Rams famously advocated intuitive simplicity («so wenig Design wie möglich») rather than confusing button clutter.',
      'Durability («Langlebigkeit») stands directly opposed to fragile single-season disposable products.',
      'Swiss typography like Helvetica became world-famous specifically for effortless visual legibility.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Mode in Berlin): «Auf der Berliner Fashion Week rücken junge Labels zunehmend Upcycling, pflanzliche Stoffe und faire Produktionsketten in den Mittelpunkt statt billiger Fast Fashion.» Wie wandelt sich der Modebegriff?',
    answer: 'Ästhetik verbindet sich stärker mit ökologischer und sozialer Verantwortung',
    distractors: [
      'Junge Designer lehnen jede ästhetische Gestaltung von Kleidung ab',
      'Fast Fashion gewinnt ohne jede Kritik an gesellschaftlicher Zustimmung',
      'Nachhaltige Mode darf grundsätzlich keine Farben oder Muster nutzen',
    ],
    rationale: 'Spotlighting upcycling, botanical textiles, and ethical supply chains at Berlin Fashion Week shows contemporary DACH style merging visual creativity with ecological responsibility.',
    wrongReasons: [
      'Sustainable designers craft expressive, creative garments while elevating ethical material standards.',
      'Highlighting eco-labels explicitly challenges the environmental and labor costs of fast fashion.',
      'Sustainable collections embrace vivid colors, textures, and bold tailoring alongside eco-materials.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Jugendmagazin (Kommentar): «Stark bearbeitete Schönheitsfilter in sozialen Netzwerken setzen Jugendliche unter unrealistischen Druck; deshalb feiern Kampagnen für "Body Positivity" echte, unbearbeitete Vielfalt.» Welches Ziel verfolgen diese Kampagnen?',
    answer: 'Ein gesundes, realistisches Körperbild jenseits digitaler Perfektion fördern',
    distractors: [
      'Noch stärkere digitale Fotobearbeitung für alle Profilbilder vorschreiben',
      'Ein einziges starres Schönheitsideal für alle Altersgruppen durchsetzen',
      'Fotografie in Jugendzeitschriften vollständig abschaffen',
    ],
    rationale: 'Countering heavily filtered social-media images with unretouched diversity eases unrealistic appearance pressure and promotes healthy adolescent self-esteem.',
    wrongReasons: [
      'These campaigns push back against heavy digital filters rather than mandating more retouching.',
      'Celebrating real diversity explicitly rejects rigid one-size-fits-all beauty standards.',
      'Magazines continue publishing authentic photography while shifting toward truthful representation.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Kunstausstellung): «Alle fünf Jahre macht die "documenta" in Kassel aktuelle globale Gegenwartskunst sichtbar und lädt Besucher zu kritischen Diskussionen über Gesellschaft und Politik ein.» Welche Rolle spielt Kunst hier?',
    answer: 'Impulsgeber für öffentlichen Dialog und kritische Weltbetrachtung',
    distractors: [
      'Reine Wanddekoration ohne Bezug zu gesellschaftlichen Fragen',
      'Verkaufsmesse ausschließlich für antike Möbel aus dem Mittelalter',
      'Ein geschlossener Wettbewerb ohne Zugang für internationales Publikum',
    ],
    rationale: 'Held every five years in Kassel, «documenta» is one of the world\'s foremost contemporary art exhibitions, treating visual art as a catalyst for global civic and political reflection.',
    wrongReasons: [
      'Engaging society and politics makes documenta a forum for critical reflection, not passive wall decor.',
      'The exhibition focuses specifically on contemporary global art rather than medieval antique auctions.',
      'Hundreds of thousands of international visitors attend Kassel throughout the 100-day exhibition.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Tracht heute): «In Bayern und Österreich erleben Dirndl und Lederhosen bei jungen Menschen eine moderne Renaissance — oft neu interpretiert aus nachhaltigen Naturstoffen statt als starres Museumskostüm.» Was zeigt dieser Trend?',
    answer: 'Regionale Kleidungstraditionen passen sich kreativ an heutige Generationen an',
    distractors: [
      'Trachten werden in Süddeutschland und Österreich gesetzlich verboten',
      'Nur Personen über siebzig Jahre tragen heute noch regionale Tracht',
      'Moderne Schneider weigern sich, Naturstoffe wie Leinen oder Baumwolle zu nutzen',
    ],
    rationale: 'Young people embracing contemporary, sustainably crafted «Tracht» at festivals shows regional heritage evolving dynamically rather than remaining locked in museum cases.',
    wrongReasons: [
      'Traditional attire is enthusiastically worn and celebrated at regional festivals rather than prohibited.',
      'The excerpt explicitly notes a vibrant renaissance among young people («bei jungen Menschen»).',
      'Natural breathable fabrics like linen and cotton are prized in modern sustainable Tracht design.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Auszug (Museumsinsel Berlin): «Die fünf historischen Museen auf der Berliner Museumsinsel vereinen Antike, islamische Kunst und europäische Malerei an einem UNESCO-geschützten Ort mitten in der Stadt.» Was betont dieser Überblick?',
    answer: 'Die Vielfalt weltweiter Kunstkulturen an einem zentralen öffentlichen Ort',
    distractors: [
      'Die ausschließliche Sammlung moderner Videospiele in Berlin',
      'Die Schließung aller historischen Sammlungen am Stadtrand',
      'Den Verkauf antiker Skulpturen an private Sammler im Ausland',
    ],
    rationale: 'Berlin\'s UNESCO-listed Museumsinsel brings ancient, Islamic, and European collections together in the heart of the capital, showcasing global artistic dialogue.',
    wrongReasons: [
      'The five historic museums house antiquity, Islamic art, and classical painting rather than only video games.',
      'Museumsinsel sits right in central Berlin and welcomes millions of visitors annually.',
      'Public national museums preserve shared cultural treasures in perpetuity rather than auctioning them off.',
    ],
  },

  // Topic 3.6 (7 items): Artistic Critique, Konjunktiv I/II Nuance, and Evaluative Tone
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Theaterkritik: «Zwar besticht das Bühnenbild durch mutige Lichteffekte, dennoch bleiben die Figuren emotional auf Distanz und lassen das Publikum am Ende ratlos zurück.» Wie lässt sich der Ton dieser Kritik treffend beschreiben?',
    answer: 'Differenziert mit deutlicher inhaltlicher Kritik',
    distractors: [
      'Uneingeschränkt begeistert ohne jeden einzelnen Kritikpunkt',
      'Vollständig ablehnend gegenüber jedem technischen Element der Bühne',
      'Rein sachliche Inhaltsangabe ohne persönliches Werturteil',
    ],
    rationale: 'Conceding bold lighting design with «Zwar» before criticizing emotionally distant characters via «dennoch» produces a nuanced yet clearly critical theatrical review.',
    wrongReasons: [
      'Calling the characters distant and the audience perplexed («ratlos») rules out unqualified enthusiasm.',
      'Praising the bold lighting design («besticht») shows the critic appreciates visual craft.',
      'Evaluative terms like «besticht» and «ratlos» clearly signal aesthetic judgment rather than neutral plot summary.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Im Feuilleton steht: «Der Museumsdirektor betonte gestern, die neue Ausstellung solle besonders junge Familien ansprechen.» Warum steht hier der Konjunktiv I «solle»?',
    answer: 'Neutrale Wiedergabe der Aussage in indirekter Rede',
    distractors: [
      'Ausdruck eines unrealistischen Wunschtraums aus der Vergangenheit',
      'Beweis, dass der Journalist den Direktor der Lüge überführt',
      'Direkter Befehl des Reporters an die Leser der Zeitung',
    ],
    rationale: 'German newspapers routinely use Konjunktiv I («solle», «sei», «habe») to report a spokesperson\'s words neutrally in indirect discourse without asserting personal agreement.',
    wrongReasons: [
      'Past unreal wishes use Konjunktiv II («hätte sollen»), whereas present «solle» marks journalistic attribution.',
      'Standard journalistic Konjunktiv I is objective and neutral—not an accusation of dishonesty.',
      'The reporter is quoting the museum director\'s stated intention rather than issuing orders to readers.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'In einer Filmkritik heißt es: «Dieser stille Dokumentarfilm über ein Alpendorf ist absolut sehenswert und regt noch Tage später zum Nachdenken an.» Was bedeutet «sehenswert»?',
    answer: 'Es lohnt sich wirklich, diesen Film anzuschauen',
    distractors: [
      'Der Film ist zu langweilig und sollte gemieden werden',
      'Der Film enthält keinerlei gesprochene Dialoge oder Musik',
      'Der Eintritt im Kino kostet deutlich mehr als üblich',
    ],
    rationale: 'The productive suffix «-wert» ("worth") in «sehenswert» (worth seeing) pairs with «regt zum Nachdenken an» (thought-provoking) to convey strong critical recommendation.',
    wrongReasons: [
      '«Absolut sehenswert» is warm praise, the exact opposite of advising viewers to avoid a boring film.',
      'Calling a documentary «still» describes calm, contemplative pacing rather than total silence without speech.',
      '«Sehenswert» evaluates artistic merit rather than commenting on movie theater ticket prices.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Kunstkritik: «Wäre die Ausstellung übersichtlicher gehängt worden, hätten die zarten Aquarelle deutlich mehr Wirkung entfaltet.» Was drückt dieser Konjunktiv-II-Satz aus?',
    answer: 'Einen konstruktiven Verbesserungsvorschlag für eine verpasste Chance',
    distractors: [
      'Die Tatsache, dass die Hängung bereits perfekt und luftig gestaltet war',
      'Eine bloße Zusammenfassung der Biografie der Malerin',
      'Die Ankündigung, dass die Ausstellung erst im nächsten Jahr beginnt',
    ],
    rationale: 'Past counterfactual Konjunktiv II («Wäre... worden, hätten... entfaltet») expresses an unfulfilled condition—constructively noting that cleaner wall spacing would have let the watercolors shine.',
    wrongReasons: [
      'Counterfactual Konjunktiv II explicitly signals the hanging was NOT uncluttered enough.',
      'The sentence critiques curatorial wall presentation rather than summarizing the painter\'s biography.',
      'Past-tense counterfactual forms reflect on an already-mounted exhibition rather than a future opening.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Buchrezension: «Der Roman trifft den Nerv der Zeit, indem er humorvoll zeigt, wie schwer echtes Zuhören im digitalen Lärm geworden ist.» Was bedeutet «den Nerv der Zeit treffen»?',
    answer: 'Ein hochaktuelles Thema genau auf den Punkt bringen',
    distractors: [
      'Die Leserinnen und Leser durch endlose Wiederholungen verärgern',
      'Eine Geschichte aus dem zwölften Jahrhundert ohne Gegenwartsbezug erzählen',
      'Ausschließlich medizinische Nervenkrankheiten fachlich erklären',
    ],
    rationale: '«Den Nerv der Zeit treffen» means capturing the exact pulse of contemporary concerns—here, how digital noise challenges genuine listening.',
    wrongReasons: [
      'Unlike «auf die Nerven gehen» (get on one\'s nerves), «den Nerv der Zeit treffen» is strong praise.',
      'Capturing modern digital distractions roots the novel directly in the present rather than the 1100s.',
      'Here «Nerv» is a figurative idiom about cultural timeliness rather than clinical neurology.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Feuilleton-Kommentar: «Kunst darf ruhig unbequem sein — wer von jeder Ausstellung bloß gefällige Harmonie erwartet, verwechselt das Museum mit einem Möbelkatalog.» Welches rhetorische Mittel verstärkt das Argument?',
    answer: 'Ein zugespitzter Vergleich gegen bloße Konsumästhetik',
    distractors: [
      'Eine nüchterne Tabelle mit Besucherzahlen aus zehn Städten',
      'Die Forderung, dass Kunstwerke ausschließlich harmonisch wirken müssen',
      'Die Gleichsetzung von Museumsdirektoren mit Möbelherstellern',
    ],
    rationale: 'Contrasting provocative art with a «Möbelkatalog» (furniture catalog) deploys a sharp satirical analogy defending art\'s right to challenge rather than merely decorate.',
    wrongReasons: [
      'The passage uses a vivid rhetorical metaphor rather than citing quantitative attendance tables.',
      'The author explicitly defends uncomfortable, thought-provoking art over cosy decorative harmony.',
      'The analogy warns viewers against confusing museums with catalogs rather than equating their staff.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Konzertkritik: «Kaum erklangen die ersten Töne des Cellos, zog die Solistin den gesamten Saal in ihren Bann.» Was bedeutet «jemanden in seinen Bann ziehen»?',
    answer: 'Das Publikum tief fesseln und vollständig faszinieren',
    distractors: [
      'Die Zuhörerinnen und Zuhörer bitten, den Konzertsaal sofort zu verlassen',
      'Das Musikstück wegen technischer Probleme abrupt abzubrechen',
      'Eine strenge Strafe für verspätete Gäste im Publikum aussprechen',
    ],
    rationale: '«In seinen Bann ziehen» means holding an audience completely spellbound—highlighting the cellist\'s captivating stage presence from the very first notes.',
    wrongReasons: [
      'Spellbinding fascination keeps audiences riveted rather than asking them to leave the hall.',
      'Seamless musical captivation contradicts any suggestion of an abrupt technical breakdown.',
      'Here «Bann» means enchanting spell rather than a legal ban or penalty on latecomers.',
    ],
  },

  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY (37 items) =====================
  // Topic 4.1 (6 items): Digital Media, Privacy Culture (Datenschutz), and Information Literacy
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «In Deutschland genießt das Grundrecht auf "informationelle Selbstbestimmung" hohen Schutz: Jeder Mensch soll grundsätzlich selbst entscheiden, wer wann welche persönlichen Daten erhält.» Was garantiert dieses Prinzip?',
    answer: 'Kontrolle der Bürger über Weitergabe eigener persönlicher Daten',
    distractors: [
      'Freien unkontrollierten Verkauf aller Nutzerdaten an Werbefirmen',
      'Verbot jeglicher Nutzung von Smartphones im öffentlichen Raum',
      'Pflicht, private Tagebücher und Kontodaten öffentlich im Netz zu teilen',
    ],
    rationale: 'Established by Germany\'s Federal Constitutional Court in 1983, «informationelle Selbstbestimmung» empowers individuals to decide who collects and uses their personal data.',
    wrongReasons: [
      'Data privacy protects individuals against unauthorized commercial harvesting rather than enabling free data sales.',
      'Smartphones are widely used; privacy law governs how apps handle personal data responsibly.',
      'Self-determination protects personal privacy rather than forcing citizens to expose private records.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Medienkommentar: «Künstlich erzeugte "Deepfake"-Videos und algorithmische Echokammern erschweren es Bürgern, verlässliche Nachrichten von gezielter Desinformation zu unterscheiden.» Welche Kompetenz wird dadurch besonders dringlich?',
    answer: 'Kritische Quellenprüfung und fundierte Medienkompetenz',
    distractors: [
      'Blindes Vertrauen in jedes virale Video mit hohen Klickzahlen',
      'Vollständiger Verzicht auf seriösen unabhängigen Journalismus',
      'Sofortiges Teilen jeder schockierenden Meldung ohne Prüfung',
    ],
    rationale: 'Facing realistic deepfakes and algorithmic echo chambers («Echokammern»), citizens need strong media literacy («Medienkompetenz») and source verification to separate facts from manipulation.',
    wrongReasons: [
      'High viral view counts frequently amplify deceptive posts rather than guaranteeing factual accuracy.',
      'Independent, fact-checked journalism becomes more essential—not obsolete—in an era of deepfakes.',
      'Sharing shocking claims unverified accelerates disinformation rather than countering it.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (EU-Datenschutz): «Seit Einführung der DSGVO (Datenschutz-Grundverordnung) müssen Websites klar über Cookies informieren und Nutzern erlauben, gespeicherte Daten löschen zu lassen.» Welches Recht stärkt die DSGVO?',
    answer: 'Transparenz und das Recht auf Löschung persönlicher Daten',
    distractors: [
      'Das Recht von Plattformen, Daten heimlich ohne Zustimmung zu sammeln',
      'Die Pflicht, auf jeder besuchten Website ein kostenpflichtiges Abo abzuschließen',
      'Die Sperrung aller europäischen Bildungsportale für Schüler',
    ],
    rationale: 'The EU\'s DSGVO (GDPR) enforces transparent cookie disclosures, explicit consent, and the "right to erasure" («Recht auf Löschung») for personal data.',
    wrongReasons: [
      'GDPR explicitly prohibits covert unauthorized tracking rather than granting secret collection rights.',
      'Privacy consent banners regulate data tracking without forcing users into paid subscriptions.',
      'Educational portals continue operating openly across Europe while safeguarding student privacy.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Kulturbeobachtung: «Auch wenn kontaktloses Bezahlen seit 2020 rasant wächst, schätzen viele Deutsche weiterhin Bargeld — nicht aus Technikfeindlichkeit, sondern wegen Kostenkontrolle und Anonymität.» Welche Erklärung korrigiert ein gängiges Klischee?',
    answer: 'Bargeldvorliebe beruht oft auf Datenschutz und Budgetbewusstsein',
    distractors: [
      'Kontaktlose Kartenzahlung ist in Deutschland gesetzlich verboten',
      'Deutsche Verbraucher nutzen Bargeld ausschließlich wegen fehlender Banken',
      'Seit 2020 nimmt niemand mehr eine EC- oder Kreditkarte an',
    ],
    rationale: 'Rejecting the stereotype of technophobia («nicht aus Technikfeindlichkeit»), the observer explains that cash preferences reflect conscious budget awareness and transactional privacy.',
    wrongReasons: [
      'The excerpt explicitly notes contactless card and phone payments have grown rapidly since 2020.',
      'Germany has a dense banking infrastructure; cash preference reflects privacy and budgeting habits.',
      'Card acceptance has expanded dramatically across bakeries, supermarkets, and cafés.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Leitfaden für Schüler: «Prüfen Sie vor dem Weiterleiten einer Meldung drei Punkte: Wer ist der Urheber, berichten mindestens zwei unabhängige Medien darüber, und stimmt das Datum des Fotos?» Welcher Zweck steht dahinter?',
    answer: 'Systematischer Faktencheck gegen versehentliche Verbreitung falscher Infos',
    distractors: [
      'Möglichst rasches Verbreiten von Gerüchten innerhalb von fünf Sekunden',
      'Automatisches Löschen aller Nachrichtenartikel älter als einen Tag',
      'Verbot für Schülerinnen und Schüler, überhaupt Nachrichten zu lesen',
    ],
    rationale: 'Checking author provenance, independent corroboration across two outlets, and original photo dates equips students to stop misinformation before forwarding it.',
    wrongReasons: [
      'Pausing to verify three checks deliberately slows down impulsive rumor sharing.',
      'Checking photo dates prevents old images from being recycled out of context rather than banning older articles.',
      'Media-literacy guides actively encourage informed news reading rather than forbidding it.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «Während ältere Generationen Nachrichten häufig über öffentlich-rechtliche Abendnachrichten wie die "Tagesschau" beziehen, informieren sich Jugendliche überwiegend über kurze Videos in sozialen Netzwerken.» Welche Herausforderung entsteht für Redaktionen?',
    answer: 'Verlässliche Information verständlich für junge digitale Plattformen aufzubereiten',
    distractors: [
      'Den seriösen Journalismus vollständig aufzugeben und nur noch Musik zu senden',
      'Jugendlichen den Zugang zu öffentlich-rechtlichen Websites zu sperren',
      'Abendnachrichten im Fernsehen sofort für alle älteren Zuschauer abzuschaffen',
    ],
    rationale: 'Shifting youth news habits challenge public broadcasters like Tagesschau to translate rigorous, fact-checked reporting into engaging short-form digital formats without sacrificing accuracy.',
    wrongReasons: [
      'Public broadcasters adapt journalism to modern formats rather than abandoning factual reporting for music.',
      'Redaktionen actively build youth channels like funk and TikTok/Instagram explainers to welcome young audiences.',
      'Traditional evening broadcasts continue serving millions of older viewers alongside digital channels.',
    ],
  },

  // Topic 4.2 (6 items): Digitalization in Schools, Administration, and Bridging the Digital Divide
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Mit dem "Digitalpakt Schule" finanzieren Bund und Länder schnelles WLAN, digitale Tafeln und Leihgeräte, doch Lehrkräfte betonen, dass Fortbildungen und pädagogische Konzepte ebenso wichtig sind.» Was fordern die Lehrkräfte?',
    answer: 'Technik muss mit didaktischer Schulung und klarem Lernkonzept verknüpft sein',
    distractors: [
      'Alle Computer und das WLAN sofort wieder aus den Klassenzimmern entfernen',
      'Lehrkräfte vollständig durch automatische Bildschirme ersetzen',
      'Tablets ausschließlich für unbetreute Videospiele im Unterricht nutzen',
    ],
    rationale: 'Educators emphasize that hardware alone («WLAN, Tafeln, Leihgeräte») cannot transform learning without ongoing teacher training («Fortbildungen») and sound pedagogical frameworks.',
    wrongReasons: [
      'Teachers welcome modern classroom infrastructure while requesting matched training to use it effectively.',
      'Emphasizing pedagogy underscores the irreplaceable human role of trained educators.',
      'Clear instructional concepts direct tablets toward active learning rather than unsupervised gaming.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Verwaltung): «Während Estland oder Österreich viele Behördengänge längst online abwickeln, kämpfen manche deutsche Kommunen noch mit papierlastigen Anträgen und unterschiedlichen Software-Systemen der sechzehn Bundesländer.» Welcher Faktor bremst die Vereinheitlichung?',
    answer: 'Föderale Vielfalt erschwert landesweit einheitliche digitale Schnittstellen',
    distractors: [
      'Das Fehlen jeglicher gesetzlicher Kommunalverwaltungen in Deutschland',
      'Ein europäisches Verbot digitaler Formulare in deutschen Rathäusern',
      'Die Tatsache, dass in Österreich keine Computer in Ämtern existieren',
    ],
    rationale: 'Germany\'s federal structure across sixteen Bundesländer creates fragmented IT systems that complicate nationwide digital government portals compared to more centralized neighbors.',
    wrongReasons: [
      'Germany has extensive municipal administrations («Kommunen»); the hurdle is coordinating software across states.',
      'EU initiatives like the Onlinezugangsgesetz actively push for digital public portals rather than banning them.',
      'The excerpt explicitly cites Austria as already handling many public procedures smoothly online.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Bericht aus Köln: «In der Stadtbibliothek helfen jugendliche "Digital-Lotsen" jeden Mittwochnachmittag Senioren kostenlos dabei, Bahn-Apps einzurichten und sichere Passwörter zu wählen.» Welches Problem mildert dieses Projekt?',
    answer: 'Die digitale Kluft zwischen verschiedenen Altersgruppen im Alltag',
    distractors: [
      'Den Mangel an gedruckten Romanen in öffentlichen Büchereien',
      'Zu hohe Geschwindigkeiten von Regionalzügen im Nahverkehr',
      'Fehlende Motivation von Jugendlichen für ehrenamtliche Hilfe',
    ],
    rationale: 'Youth «Digital-Lotsen» offering free hands-on smartphone and password coaching directly narrow the generational digital divide («digitale Kluft») as transit and services go online.',
    wrongReasons: [
      'Library digital help desks address practical online literacy rather than book-inventory shortages.',
      'Installing transit apps helps seniors buy tickets easily rather than modifying train operating speeds.',
      'Youth volunteering every Wednesday afternoon proves strong generational solidarity rather than apathy.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Ländlicher Raum): «Für kleine Handwerksbetriebe und Homeoffice-Familien auf dem Land ist der zügige Glasfaserausbau entscheidend, damit Dörfer wirtschaftlich attraktiv bleiben.» Wofür steht «Glasfaserausbau»?',
    answer: 'Verlegung leistungsfähiger Hochgeschwindigkeits-Internetleitungen',
    distractors: [
      'Herstellung farbiger Glasfenster für historische Kirchen',
      'Errichtung neuer Autobahnraststätten entlang ländlicher Landstraßen',
      'Abholzung lokaler Wälder zur Gewinnung von Bauholz',
    ],
    rationale: '«Glasfaserausbau» (fiber-optic broadband expansion) brings reliable high-speed Internet to rural businesses and remote-working families, sustaining village economic vitality.',
    wrongReasons: [
      'Fiber-optic cables transmit digital data at light speed rather than decorating church windows.',
      'The compound «Glasfaser-ausbau» addresses digital telecommunications infrastructure, not highway rest stops.',
      'Broadband trenching supports rural connectivity rather than timber harvesting.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Sozialbericht: «Wenn Sparkassenfilialen, Fahrkartenschalter und Bürgerämter ausschließlich digital funktionieren, droht Menschen ohne Smartphone oder stabilen Netzzugang gesellschaftliche Ausgrenzung.» Welche Lösung empfehlen Verbraucherschützer?',
    answer: 'Analoge Zugangswege parallel zu digitalen Angeboten offenhalten',
    distractors: [
      'Alle digitalen Online-Dienste bundesweit ersatzlos abzuschalten',
      'Bürger ohne Smartphone vom öffentlichen Nahverkehr auszuschließen',
      'Senioren gesetzlich zum Kauf der teuersten Smartphones zu zwingen',
    ],
    rationale: 'Consumer advocates champion inclusive dual-track access—expanding convenient digital services while preserving accessible in-person counters and paper alternatives so nobody is left behind.',
    wrongReasons: [
      'Advocates support modern digital convenience paired with offline backup rather than scrapping online tools.',
      'Preventing social exclusion requires keeping transit accessible to everyone rather than barring non-smartphone users.',
      'Forcing costly device purchases fails to address literacy or accessibility barriers equitably.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Chancengleichheit): «Um Bildungsungleichheiten abzubauen, verleihen mehrere Bundesländer kostenlose Tablets an bedürftige Schülerinnen und Schüler und bieten offene Lernplattformen ohne Werbung an.» Welches Prinzip leitet diese Politik?',
    answer: 'Digitale Teilhabe darf nicht vom Einkommen der Eltern abhängen',
    distractors: [
      'Nur wohlhabende Privatschulen dürfen moderne Lernsoftware einsetzen',
      'Werbefinanzierte Spiele ersetzen fortan reguläre Schulbücher',
      'Eltern müssen mindestens drei verschiedene Geräte pro Kind kaufen',
    ],
    rationale: 'Lending free devices to lower-income students alongside ad-free public learning portals ensures digital education widens equity rather than deepening socioeconomic gaps.',
    wrongReasons: [
      'Public state device-lending programs specifically empower public-school students across all income levels.',
      'The text explicitly notes ad-free educational platforms («ohne Werbung»), not commercial ad games.',
      'Free school loaner tablets remove heavy device costs from family budgets rather than multiplying them.',
    ],
  },

  // Topic 4.3 (6 items): Medical Research, Public Health Innovation, and E-Health Infrastructure
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Die Max-Planck-Gesellschaft und die Fraunhofer-Gesellschaft bilden tragende Säulen der deutschen Forschungslandschaft: Während Max-Planck Grundlagenforschung betreibt, überträgt Fraunhofer Ergebnisse in praktische Anwendungen.» Was unterscheidet beide?',
    answer: 'Theoretische Grundlagenforschung gegenüber anwendungsnaher Entwicklung',
    distractors: [
      'Beide Einrichtungen betreiben ausschließlich historische Kunstmuseen',
      'Nur private Großbanken finanzieren beide Forschungsverbünde',
      'Beide Institute lehnen internationale Kooperationen strikt ab',
    ],
    rationale: 'Germany\'s complementary research ecosystem pairs Max Planck\'s fundamental basic science («Grundlagenforschung») with Fraunhofer\'s applied technological transfer into medicine and industry.',
    wrongReasons: [
      'Both networks are world-renowned natural-science, medical, and engineering research organizations, not art museums.',
      'Both societies receive substantial public federal and state funding alongside project grants.',
      'International scientific partnerships sit at the very core of Max Planck and Fraunhofer institutes.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug: «In ländlichen Regionen mit Landärztemangel entlasten Videosprechstunden und elektronische Rezepte (E-Rezept) chronisch Kranke, die sonst für Routinekontrollen stundenlange Anfahrten in Kauf nehmen müssten.» Welchen Vorteil bietet dies?',
    answer: 'Zeitersparnis und verlässliche Betreuung trotz großer Entfernungen',
    distractors: [
      'Ersatz aller chirurgischen Krankenhausoperationen durch Videotelefonie',
      'Abschaffung lokaler Apotheken in allen deutschen Kleinstädten',
      'Verpflichtung für Patienten, jede Woche neue Fachärzte zu wechseln',
    ],
    rationale: 'Remote video check-ins and electronic prescriptions spare rural chronic-care patients exhausting long commutes for routine renewals while easing rural physician bottlenecks.',
    wrongReasons: [
      'Telemedicine handles routine follow-ups and prescriptions rather than replacing surgical hospital care.',
      'E-Rezepte integrate seamlessly with neighborhood pharmacies so patients collect prescriptions locally.',
      'Digital follow-ups strengthen continuity with a patient\'s trusted physician rather than forcing constant switches.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug: «In Mainz entwickelten Forscherinnen und Forscher maßgeblich die moderne mRNA-Impfstofftechnologie mit, deren Potenzial heute auch für personalisierte Krebstherapien intensiv erforscht wird.» Was verdeutlicht dieses Beispiel?',
    answer: 'Langjährige Grundlagenforschung kann unerwartete medizinische Durchbrüche ermöglichen',
    distractors: [
      'Medizinische Forschung entsteht meist über Nacht ohne Vorarbeiten',
      'Die mRNA-Technologie verlor nach 2022 sofort jeden wissenschaftlichen Wert',
      'In deutschen Universitätsstädten gibt es keine Biotechnologie-Forschung',
    ],
    rationale: 'Decades of foundational RNA research in Mainz enabled rapid vaccine breakthroughs and now propel promising personalized oncology trials.',
    wrongReasons: [
      'Rapid mRNA vaccine delivery rested on decades of patient prior immunology and molecular biology research.',
      'Ongoing research into personalized cancer therapies demonstrates expanding—not vanished—scientific value.',
      'Mainz, Munich, Heidelberg, and Basel form major European biotechnology hubs.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Debatte um die «elektronische Patientenakte» (ePA): «Mediziner begrüßen den schnellen Überblick über Allergien und Medikamente; Datenschützer fordern höchste Verschlüsselung und einfache Widerspruchsmöglichkeiten.» Welche Haltung zeigen beide Seiten?',
    answer: 'Abwägung zwischen medizinischer Sicherheit und strengem Schutz sensibler Daten',
    distractors: [
      'Vollständige Ablehnung jeder digitalen Unterstützung im Gesundheitswesen',
      'Forderung nach öffentlicher Einsicht in Krankenakten für Arbeitgeber',
      'Desinteresse der Ärzte an gefährlichen Wechselwirkungen von Medikamenten',
    ],
    rationale: 'Balancing rapid clinical access to vital allergy/medication lists against robust encryption and opt-out rights («Widerspruchsmöglichkeiten») reflects classic German health-tech pragmatism.',
    wrongReasons: [
      'Both clinicians and privacy experts aim to make digital health tools safe and trustworthy rather than banning them.',
      'Health records remain strictly confidential between patients and authorized clinicians, never open to employers.',
      'Preventing dangerous drug interactions is precisely why doctors welcome coordinated electronic records.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (ETH Zürich): «Schweizer Forscher entwickeln leichte bionische Prothesen mit feinen Drucksensoren, die Trägerinnen und Trägern wieder ein natürliches Tastgefühl beim Greifen vermitteln.» Welchen Fortschritt bringt diese Erfindung?',
    answer: 'Mehr Alltagsselbstständigkeit durch sensorisches Feedback bei Prothesen',
    distractors: [
      'Verzicht auf jede klinische Erprobung vor dem Einsatz bei Patienten',
      'Herstellung extrem schwerer Metallarme ohne bewegliche Finger',
      'Ersatz der menschlichen Rehabilitation durch bloße Schmerztabletten',
    ],
    rationale: 'Embedding delicate pressure sensors into lightweight bionic prosthetics restores tactile feedback («Tastgefühl»), greatly enhancing precision grip and everyday independence.',
    wrongReasons: [
      'Biomedical devices undergo rigorous clinical safety and usability testing before patient deployment.',
      'The excerpt explicitly describes lightweight prosthetics restoring delicate touch, not heavy immobile metal arms.',
      'Advanced assistive prosthetics empower active rehabilitation rather than relying solely on painkillers.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Gesundheitsbericht: «Gesundheits-Apps auf Rezept (DiGA) werden in Deutschland von gesetzlichen Krankenkassen erstattet, sobald ihre klinische Wirksamkeit und Datensicherheit offiziell geprüft wurden.» Welche Garantie schützt Patienten?',
    answer: 'Verbindliche Qualitäts- und Datenschutzprüfung vor Kassenfinanzierung',
    distractors: [
      'Jede ungeprüfte Fitness-App im Internet wird automatisch kostenlos bezahlt',
      'Patienten müssen alle geprüften Gesundheits-Apps privat aus eigener Tasche zahlen',
      'Ärzte dürfen keinerlei digitale Hilfsmittel bei chronischen Leiden verschreiben',
    ],
    rationale: 'Germany\'s «DiGA» framework requires federal validation of clinical efficacy and data security before statutory insurers reimburse prescription digital health apps.',
    wrongReasons: [
      'Unverified commercial wellness apps do not qualify; strict federal clinical and privacy approval is mandatory.',
      'Approved DiGAs are reimbursed directly by statutory health insurers («Krankenkassen»).',
      'Physicians and psychotherapists can formally prescribe vetted DiGA apps alongside therapy.',
    ],
  },

  // Topic 4.4 (6 items): Artificial Intelligence, Industrie 4.0 Automation, and Ethical Boundaries
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Der unabhängige "Deutsche Ethikrat" berät Politik und Gesellschaft zu sensiblen Fragen wie Gentechnik, künstlicher Intelligenz und Medizinethik, bevor neue Verfahren unkontrolliert eingesetzt werden.» Welche Rolle hat dieses Gremium?',
    answer: 'Interdisziplinäre ethische Orientierung für Wissenschaft und Gesetzgebung',
    distractors: [
      'Staatliche Zensurbehörde, die jede moderne Naturwissenschaft verbietet',
      'Wirtschaftslobby, die Sicherheitsstandards für Konzerne abschafft',
      'Reine Patentbehörde zur Vermarktung neuer Softwareprodukte',
    ],
    rationale: 'Germany\'s independent Ethics Council brings philosophers, physicians, scientists, and jurists together to guide moral reflection and responsible lawmaking on emerging technologies.',
    wrongReasons: [
      'The Ethikrat advises thoughtfully on ethical guardrails rather than outlawing scientific research.',
      'Its statutory independence keeps it separate from corporate lobbying interests.',
      'It evaluates moral and societal impacts rather than issuing commercial software patents.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Industrie 4.0): «In vernetzten deutschen Produktionshallen übernehmen kollaborative Roboter ("Cobots") schwere körperliche Handgriffe, während ausgebildete Fachkräfte Qualität, Wartung und Steuerung verantworten.» Welches Arbeitsmodell zeigt sich?',
    answer: 'Mensch-Maschine-Zusammenarbeit mit hoher menschlicher Verantwortung',
    distractors: [
      'Vollständige Entlassung aller technisch ausgebildeten Mitarbeiter',
      'Rückkehr zu reiner Handarbeit ohne jede elektrische Maschine',
      'Übergabe sämtlicher Sicherheitskontrollen an ungeprüfte Automaten',
    ],
    rationale: 'German «Industrie 4.0» pairs ergonomic collaborative robots («Cobots») with skilled human technicians who oversee quality, maintenance, and complex judgment.',
    wrongReasons: [
      'Trained skilled workers («Fachkräfte») remain central to supervising and maintaining smart factories.',
      'Networked Cobots represent cutting-edge industrial robotics rather than abandoning electric tools.',
      'Human technicians retain explicit accountability for quality and workplace safety.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (EU-KI-Verordnung): «Die europäische Verordnung über künstliche Intelligenz verbietet risikoreiche Anwendungen wie staatliches Social Scoring und verlangt Kennzeichnung für KI-generierte Inhalte.» Welcher Grundwert prägt diese Regulierung?',
    answer: 'Schutz der Menschenwürde und demokratischer Transparenz vor Missbrauch',
    distractors: [
      'Verbot jeglicher KI-Forschung an europäischen Universitäten',
      'Pflicht zur biometrischen Gesichtserkennung in allen Fußgängerzonen',
      'Abschaffung aller Urheber- und Datenschutzrechte im Internet',
    ],
    rationale: 'Outlawing citizen social scoring and mandating clear labeling of AI-generated media places human dignity and democratic transparency above unchecked automated surveillance.',
    wrongReasons: [
      'Risk-tiered EU rules explicitly permit low-risk innovation and university research.',
      'The AI Act sharply restricts untargeted real-time public facial surveillance rather than mandating it.',
      'Transparency and labeling rules strengthen rather than abolish copyright and privacy protections.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Hochschuldebatte: «Ein KI-Sprachmodell kann bei der Gliederung oder Literatursuche helfen, aber wer seine gesamte Hausarbeit generieren lässt, verliert die eigene Urteilskraft.» Welche Abgrenzung betont die Dozentin?',
    answer: 'Zwischen reflektierter Hilfestellung und dem Verlust eigenen Denkens',
    distractors: [
      'Zwischen gedruckten Büchern und sportlichen Hochschulvereinen',
      'Zwischen totalem Computerverbot und der Abschaffung aller Studiengänge',
      'Zwischen naturwissenschaftlichen Fächern und Fremdsprachenunterricht',
    ],
    rationale: 'The lecturer draws a pragmatic ethical line: using AI transparently as a brainstorming aid differs fundamentally from outsourcing critical analysis and personal authorship.',
    wrongReasons: [
      'Her distinction focuses strictly on intellectual autonomy with generative AI rather than campus athletics.',
      'She explicitly acknowledges constructive outlining support rather than demanding a total computer ban.',
      'Independent critical judgment applies across every university discipline alike.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Arbeitsmarkt): «Betriebsräte in Deutschland und Österreich verhandeln Betriebsvereinbarungen, damit neue KI-Software nicht zur geheimen Leistungsüberwachung von Beschäftigten missbraucht wird.» Welche Einrichtung schützt hier Arbeitnehmerrechte?',
    answer: 'Die betriebliche Mitbestimmung gewählter Arbeitnehmervertretungen',
    distractors: [
      'Internationale Softwarekonzerne ohne jede gesetzliche Kontrolle',
      'Verbot jeder modernen Software in europäischen Büros',
      'Einseitige Entscheidungen der Geschäftsleitung ohne Personalgespräch',
    ],
    rationale: 'Elected works councils («Betriebsräte») exercise statutory co-determination («Mitbestimmung») to prevent intrusive algorithmic surveillance of employees.',
    wrongReasons: [
      'Works councils are democratically elected internal employee bodies enforcing legal labor protections.',
      'Betriebsvereinbarungen govern fair, transparent software deployment rather than banning office tech.',
      'Co-determination legally requires management to negotiate workplace monitoring rules with staff reps.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'skill-3', difficulty: 'challenge', cognitiveProcess: 'analyze',
    prompt: 'Ethik-Essay: «Algorithmen erscheinen auf den ersten Blick neutral; doch wenn sie mit verzerrten historischen Bewerbungsdaten trainiert wurden, wiederholen sie alte Diskriminierungen unter dem Deckmantel der Objektivität.» Welche Gefahr wird entlarvt?',
    answer: 'Versteckte Übernahme menschlicher Vorurteile durch scheinbar objektive Technik',
    distractors: [
      'Die bewiesene Fehlerfreiheit automatischer Bewerbungsprogramme',
      'Das Fehlen jeglicher historischer Daten in modernen Unternehmen',
      'Die Unmöglichkeit, menschliche Vorurteile wissenschaftlich zu untersuchen',
    ],
    rationale: 'Exposing how skewed historical training data bake past biases into automated hiring tools under a veneer of objectivity («Deckmantel der Objektivität») argues for algorithmic audits.',
    wrongReasons: [
      'The essay explicitly refutes the myth that automated screening software is automatically error-free or neutral.',
      'Biased historical datasets exist abundantly, which is precisely what skews trained models.',
      'Auditing algorithmic bias demonstrates that human and technical prejudices can be analyzed rigorously.',
    ],
  },

  // Topic 4.5 (6 items): Engineering, Renewable Energy Tech (Energiewende), and Rail/Bike Mobility
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug (Energiewende): «Deutschland erzeugt inzwischen mehr als die Hälfte seines Stroms aus Wind-, Solar-, Wasser- und Bioenergie, baut jedoch zugleich neue Nord-Süd-Stromtrassen und Großbatterien aus.» Warum sind Trassen und Speicher nötig?',
    answer: 'Um schwankenden Wind- und Solarstrom zuverlässig zu verteilen',
    distractors: [
      'Weil Windkraftanlagen im Norden Deutschlands überhaupt keinen Strom liefern',
      'Um den Anteil erneuerbarer Energien wieder unter zehn Prozent zu senken',
      'Weil erneuerbarer Strom nicht über elektrische Leitungen fließen kann',
    ],
    rationale: 'Because abundant wind power is generated in northern Germany while major industry sits in the south, high-voltage transmission lines and grid batteries balance supply across space and weather.',
    wrongReasons: [
      'Northern offshore and onshore wind parks produce massive surpluses that need transmission southward.',
      'Grid expansion supports raising renewable shares further toward climate neutrality rather than cutting them.',
      'Renewable electricity travels over standard electrical grids once adequate transmission capacity is built.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Schweiz): «Mit einem der dichtesten und pünktlichsten elektrischen Schienennetze Europas — dem Taktfahrplan der SBB — verknüpft die Schweiz Züge, Postautos und Schiffe minutengenau bis in abgelegene Bergdörfer.» Welchen Effekt hat diese Verknüpfung?',
    answer: 'Hohe Attraktivität öffentlicher Verkehrsmittel auch außerhalb von Großstädten',
    distractors: [
      'Zwang für alle Dorfbewohner, mindestens zwei Privatwagen zu besitzen',
      'Stilllegung aller Bergbahnen und regionalen Buslinien in den Alpen',
      'Abschaffung fester Fahrpläne zugunsten unregelmäßiger Einzelfahrten',
    ],
    rationale: 'Switzerland\'s synchronized «Taktfahrplan» links electric trains, alpine Postbuses, and lake ferries down to the minute, making car-free mobility reliable even in remote mountain villages.',
    wrongReasons: [
      'Seamless rural rail-bus connections reduce rather than increase household need for multiple private cars.',
      'Postautos and mountain railways are actively integrated into the national network rather than closed.',
      'The «Taktfahrplan» is famous worldwide specifically for clockwork regular hourly or half-hourly schedules.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'Auszug: «Seit 2023 ermöglicht das bundesweite "Deutschlandticket" Pendlerinnen und Pendlern die Nutzung aller Busse, Straßenbahnen und Regionalzüge mit einem einzigen monatlichen Abonnement.» Welches Hindernis beseitigt dieses Ticket?',
    answer: 'Den unübersichtlichen Tarifdschungel dutzender regionaler Verkehrsverbünde',
    distractors: [
      'Den Betrieb von Fernzügen wie dem ICE zwischen großen Städten',
      'Das Recht von Fahrgästen, ein Fahrrad im eigenen Ort zu fahren',
      'Die Notwendigkeit, Schienen und Brücken regelmäßig instand zu halten',
    ],
    rationale: 'Replacing dozens of fragmented regional fare zones («Tarifdschungel») with one simple nationwide subscription dramatically lowers friction for everyday public transit («ÖPNV»).',
    wrongReasons: [
      'Long-distance ICE trains continue operating separately alongside the regional Deutschlandticket.',
      'Public transit passes complement urban cycling rather than restricting private bicycles.',
      'Rising ridership actually increases the urgency of ongoing rail and bridge modernization.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Stadtporträt (Münster und Freiburg): «Breite Fahrradstraßen, sichere Fahrradparkhäuser am Hauptbahnhof und autofreie Stadtkerne machen das Rad dort zum schnellsten Verkehrsmittel auf Kurzstrecken.» Was zeigt dieses Stadtmodell?',
    answer: 'Durchdachte Infrastruktur verändert alltägliche Mobilitätsgewohnheiten wirksam',
    distractors: [
      'Fahrradfahren funktioniert ausschließlich bei ganzjährig tropischem Wetter',
      'Geschäfte in autofreien Innenstädten verlieren sofort alle Kundschaft',
      'Radwege lassen sich nicht mit Hauptbahnhöfen und Zügen verbinden',
    ],
    rationale: 'Investing in dedicated bicycle boulevards, secure station garages («Radstationen»), and car-free centers demonstrates how safe physical infrastructure drives high everyday cycling rates.',
    wrongReasons: [
      'Münster and Freiburg enjoy thriving four-season cycling despite temperate German rain and winter cold.',
      'Pedestrianized, bike-friendly downtowns in Freiburg and Münster flourish with lively neighborhood commerce.',
      'Station bike garages explicitly link cycling directly to regional rail commutes («Bike+Ride»).',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-1', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Auszug (Österreich): «Über 60 Prozent des österreichischen Stroms stammen aus Wasserkraftwerken in den Alpen und an der Donau; Pumpspeicherkraftwerke gleichen dabei Lastspitzen flexibel aus.» Welchen Vorteil bieten Pumpspeicherkraftwerke?',
    answer: 'Sie speichern überschüssige Energie und liefern sie bei Bedarf sofort',
    distractors: [
      'Sie verbrennen große Mengen importierter Braunkohle im Hochgebirge',
      'Sie trocknen Flüsse wie die Donau während des Sommers vollständig aus',
      'Sie erzeugen Strom ausschließlich bei starkem Wüstenwind',
    ],
    rationale: 'Pumped-storage hydropower («Pumpspeicherkraftwerke») pumps water uphill during surplus electricity hours and releases it through turbines within minutes to balance peak demand.',
    wrongReasons: [
      'Hydropower harnesses gravitational water flow rather than burning imported lignite coal.',
      'Pumped-storage reservoirs cycle water cleanly between upper and lower basins without draining the Danube.',
      'Alpine pumped hydro relies on mountain elevation and water storage rather than desert winds.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Auszug (Automobilwandel): «Für die traditionell starke deutsche Autoindustrie bedeutet der Übergang zu Elektroautos und Batteriesoftware einen tiefgreifenden Strukturwandel mit neuen Chancen und Risiken für Zulieferbetriebe.» Was beschreibt der Text?',
    answer: 'Technologischer Umbruch erfordert Anpassung ganzer Industrieketten',
    distractors: [
      'Die deutsche Autoindustrie produziert seit Jahrzehnten keine Fahrzeuge mehr',
      'Elektroautos benötigen exakt dieselben Motorenteile wie Dieselwagen',
      'Zulieferbetriebe sind vom Wandel der Antriebstechnik völlig unberührt',
    ],
    rationale: 'Shifting from combustion engines to EV batteries and software reshapes Germany\'s huge supplier ecosystem («Zulieferbetriebe»), demanding strategic innovation and reskilling.',
    wrongReasons: [
      'Automotive engineering remains a major German industry actively undergoing technological transformation.',
      'Electric drivetrains contain far fewer mechanical engine parts and rely heavily on batteries and software.',
      'Small and mid-sized parts suppliers face the sharpest structural adjustment needs during electrification.',
    ],
  },

  // Topic 4.6 (7 items): Interpreting Quantitative Tables, Technical Compounds, and Scientific Connectors
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Tabelle (beschrieben — Mobilitätsumfrage, 2025): Hauptverkehrsmittel zur Arbeit in deutschen Großstädten — ÖPNV: 39 %; Auto: 34 %; Fahrrad: 18 %; Zu Fuß: 9 %. Welche Aussage gibt die Tabelle exakt wieder?',
    answer: 'ÖPNV liegt leicht vor dem Auto; zusammen nutzen 27 % Rad oder Fußweg',
    distractors: [
      'Mehr als die Hälfte aller Großstadtpendler fährt täglich mit dem eigenen Auto',
      'Weniger als zehn Prozent der Befragten nutzen Busse oder Bahnen',
      'Das Fahrrad liegt deutlich vor dem öffentlichen Nahverkehr an erster Stelle',
    ],
    rationale: 'Adding cycling (18%) and walking (9%) yields exactly 27% active commuting, while public transit (39%) edges out private cars (34%) in major cities.',
    wrongReasons: [
      'At 34%, solo car commuting represents just over one-third rather than more than half of urban commuters.',
      'Public transit stands at 39%—nearly four times higher than the 10% figure claimed here.',
      'Cycling (18%) trails both public transit (39%) and cars (34%) rather than ranking first.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'foundation', cognitiveProcess: 'understand',
    prompt: 'In einem Forschungsbericht steht: «Die Solarenergie wächst rasant; infolgedessen werden effiziente Stromspeicher immer wichtiger.» Welche logische Beziehung drückt «infolgedessen» aus?',
    answer: 'Eine direkte Folge beziehungsweise Konsequenz',
    distractors: [
      'Einen scharfen Widerspruch zwischen zwei Gegensätzen',
      'Eine rein zeitliche Rückblende ins letzte Jahrhundert',
      'Eine einschränkende Bedingung wie «falls nicht»',
    ],
    rationale: '«Infolgedessen» ("consequently / as a result") signals a clear cause-and-effect consequence linking rapid solar growth to heightened storage demand.',
    wrongReasons: [
      'Sharp contrast would use «hingegen» or «jedoch», whereas «infolgedessen» always marks consequence.',
      'The connector links logical cause and effect rather than flashing back chronologically to the past century.',
      'Negative conditions use «falls nicht» or «es sei denn», not causal «infolgedessen».',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Statistiksatz: «Zwischen 2018 und 2025 sank der Anteil der Haushalte ohne schnelles Internet um 14 Prozentpunkte auf 6 Prozent.» Wie hoch war dieser Anteil im Jahr 2018?',
    answer: 'Bei genau zwanzig Prozent',
    distractors: [
      'Bei genau acht Prozent im gesamten Bundesgebiet',
      'Bei genau sechs Prozent ohne jede Veränderung',
      'Bei genau vierzehn Prozent vor sieben Jahren',
    ],
    rationale: 'Dropping by («um») 14 percentage points to («auf») 6% means the 2018 starting figure was 6% + 14% = 20%, testing the critical «um vs. auf» chart distinction.',
    wrongReasons: [
      'Subtracting instead of adding (14 - 6 = 8%) reverses the direction of a drop ending at 6%.',
      'Six percent is the 2025 ending level («auf 6 Prozent»), not the higher 2018 starting rate.',
      'Fourteen percentage points is the magnitude of decline («um 14»), not the original 2018 level.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'understand',
    prompt: 'Fachartikel: «In Ballungsräumen ist das Mobilfunknetz hervorragend; hingegen klagen ländliche Gemeinden weiterhin über einzelne Funklöcher.» Welche Funktion hat der Konnektor «hingegen»?',
    answer: 'Er stellt einen klaren Gegensatz zwischen Stadt und Land heraus',
    distractors: [
      'Er fügt einen zusätzlichen Beweis für hervorragenden Empfang auf dem Land an',
      'Er fasst beide Satzhälften als identisches Ergebnis zusammen',
      'Er leitet eine zeitliche Reihenfolge zweier Ereignisse ein',
    ],
    rationale: '«Hingegen» ("by contrast / on the other hand") pivots sharply from strong urban mobile reception to persistent rural dead zones («Funklöcher»).',
    wrongReasons: [
      'Rural complaints about dead zones contrast directly with urban connectivity rather than confirming it.',
      'Contrastive «hingegen» separates opposing realities instead of equating city and countryside.',
      'It marks analytical comparison rather than chronological sequencing of two events.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'standard', cognitiveProcess: 'apply',
    prompt: 'Zerlegen Sie das technische Kompositum «die Datensicherheitsüberprüfung» (Daten + Sicherheit + Überprüfung). Worum geht es im Kern?',
    answer: 'Um eine Kontrolle beziehungsweise Prüfung der Datensicherheit',
    distractors: [
      'Um den freien Verkauf ungeschützter persönlicher Daten im Internet',
      'Um die Entwicklung einer neuen Computerspielkonsole für Kinder',
      'Um das Löschen aller Sicherheitsgesetze im europäischen Recht',
    ],
    rationale: 'Reading right-to-left from the Grundwort «die Überprüfung» (audit/inspection) modified by «Datensicherheit» (data security) yields "data-security audit."',
    wrongReasons: [
      'Auditing data security strengthens protection rather than selling unprotected personal records.',
      'None of the compound roots relate to video-game consoles or children\'s entertainment.',
      'An inspection verifies compliance with privacy laws rather than repealing security statutes.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-2', difficulty: 'standard', cognitiveProcess: 'analyze',
    prompt: 'Tabelle (beschrieben — KI im Studium, 2025): Nutzung für Literaturrecherche: 62 %; für Grammatikprüfung: 74 %; Zustimmung zu klaren Transparenzregeln an Hochschulen: 86 %. Welche Synthese trifft am besten zu?',
    answer: 'Studierende nutzen KI praktisch als Hilfsmittel und befürworten klare Regeln',
    distractors: [
      'Fast alle Studierenden lehnen jede Nutzung digitaler Schreibhilfen strikt ab',
      'Eine deutliche Mehrheit fordert die Abschaffung aller Transparenzregeln',
      'Weniger als die Hälfte nutzt KI jemals zur sprachlichen Überprüfung',
    ],
    rationale: 'High practical adoption for grammar checks (74%) and literature search (62%) alongside 86% backing for transparent university rules shows students want responsible, clearly governed AI tools.',
    wrongReasons: [
      'Three-quarters of respondents actively use grammar checks, disproving broad rejection of digital aids.',
      'Eighty-six percent explicitly support clear transparency rules rather than wanting to abolish them.',
      'At 74%, nearly three-quarters—far above half—use AI tools for language checking.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'skill-4', difficulty: 'challenge', cognitiveProcess: 'apply',
    prompt: 'Wissenschaftstext: «Aufgrund veralteter Leitungen gehen in manchen Netzen wertvolle Kilowattstunden verloren.» Welchen Fall verlangt die Präposition «aufgrund» und was bedeutet sie?',
    answer: 'Genitiv — «wegen / infolge von» (Ursache)',
    distractors: [
      'Akkusativ — «trotz» (Gegensatz)',
      'Nominativ — «während» (Gleichzeitigkeit)',
      'Dativ — «ohne» (Fehlen einer Bedingung)',
    ],
    rationale: 'Formal German causal preposition «aufgrund» ("due to / because of") governs the genitive case («veralteter Leitungen») to pinpoint the exact cause of grid energy loss.',
    wrongReasons: [
      '«Aufgrund» expresses direct cause with the genitive rather than accusative concession («trotz»).',
      'Prepositions in German never govern the nominative case, and «aufgrund» is causal, not temporal.',
      'It identifies the active cause (aging cables) rather than expressing absence («ohne»).',
    ],
  },
];

module.exports = { GERMAN_ITEMS_U3_U4 };

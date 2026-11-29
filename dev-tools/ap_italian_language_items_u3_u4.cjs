#!/usr/bin/env node
'use strict';

// 73 original, text-accessible UTF-8 Italian AP Italian Language & Culture items:
// Unit 3 (Influences of Beauty and Art, 3.1-3.6): 36 items [6, 6, 6, 6, 6, 6]
// Unit 4 (How Science and Technology Affect Our Lives, 4.1-4.6): 37 items [7, 6, 6, 6, 6, 6]

const APITL_ITEMS_U3_U4 = [
  // ===================== UNIT 3: INFLUENCES OF BEAUTY AND ART (36 items) =====================
  // Topic 3.1 (6 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa citazione esposta all’ingresso di una pinacoteca di Firenze: "Secondo l’Articolo 9 della Costituzione, la tutela del paesaggio, dell’ambiente e del patrimonio artistico appartiene a tutti i cittadini." Quale principio afferma il pannello?',
    answer: 'La cultura e il paesaggio sono beni pubblici comuni da proteggere',
    distractors: [
      'Soltanto i collezionisti privati possono possedere dipinti storici',
      'I parchi naturali non rientrano nella tutela prevista dalla Costituzione',
      'Le opere d’arte statali possono essere esposte solo all’estero',
    ],
    rationale: 'L’Articolo 9 della Costituzione italiana riconosce cultura, paesaggio e ambiente tra i principi fondamentali della Repubblica, rendendoli un patrimonio condiviso e inalienabile.',
    wrongReasons: [
      'the panel stresses public ownership and shared civic protection rather than exclusive private collecting.',
      'Article 9 explicitly links both landscape/environment and artistic heritage under constitutional protection.',
      'national artworks are safeguarded for public enjoyment across Italy rather than restricted abroad.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un saggio sull’estetica italiana, una storica dell’arte scrive: "In Italia la bellezza non sta chiusa soltanto nei musei: vive nelle fontane di piazza, nei portici, nelle ceramiche di uso quotidiano." Quale idea culturale esprime?',
    answer: 'L’estetica italiana integra l’arte nella vita civica di ogni giorno',
    distractors: [
      'I musei italiani non espongono opere significative del passato',
      'La bellezza architettonica riguarda soltanto palazzi inaccessibili al pubblico',
      'Gli oggetti domestici italiani privilegiano la bruttezza per risparmiare',
    ],
    rationale: 'L’autrice mette in luce la continuità italiana tra grande patrimonio monumentale e qualità estetica degli spazi urbani e degli oggetti quotidiani (portici, piazze, ceramica artigianale).',
    wrongReasons: [
      'saying beauty extends beyond museums adds everyday public spaces rather than dismissing museum collections.',
      'fountains and porticoes are open public spaces accessible to everyone, not closed private palaces.',
      'citing everyday ceramics as carriers of beauty contradicts any claim that Italian home goods neglect design.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Visitando i Sassi di Matera al tramonto, una giornalista scrive: "La luce dorata sulla pietra antica lascia davvero a bocca aperta." Che cosa esprime l’espressione "lasciare a bocca aperta"?',
    answer: 'Suscitare meraviglia intensa e stupore ammirato davanti alla bellezza',
    distractors: [
      'Provocare noia profonda spingendo i visitatori ad andarsene presto',
      'Obbligare le guide turistiche a parlare ad alta voce in piazza',
      'Indicare che il sito storico è chiuso al pubblico fino al mattino',
    ],
    rationale: '"Lasciare a bocca aperta" è una locuzione idiomatica molto comune in italiano che esprime stupore ammirato e meraviglia di fronte a uno spettacolo naturale o artistico straordinario.',
    wrongReasons: [
      'the idiom conveys awe and amazement, the exact opposite of boredom.',
      'it describes the silent wonder of visitors rather than loud speaking by guides.',
      'sunset appreciation of the illuminated stone dwellings shows the area is visible and open, not closed.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Fonte 1 (dati MiC): l’iniziativa "Domenica al Museo" (ingresso gratuito la prima domenica del mese) registra centinaia di migliaia di visitatori residenti. Fonte 2 (intervista): un curatore di Venezia suggerisce prenotazioni scaglionate per evitare code e proteggere le sale. Quale sintesi è più equilibrata?',
    answer: 'Unire gratuità inclusiva e prenotazione ordinata tutela sia accesso sia opere',
    distractors: [
      'Abolire ogni giornata gratuita impedisce ai residenti di danneggiare i musei',
      'Eliminare le prenotazioni garantisce sempre sale vuote e sicure',
      'Nessun cittadino italiano visita i musei durante le aperture gratuite',
    ],
    rationale: 'Integrando le due fonti emerge come democratizzare l’accesso (gratuità) e gestire i flussi (prenotazioni scaglionate) lavorino insieme per proteggere monumenti fragili senza escludere i residenti.',
    wrongReasons: [
      'Source 1 demonstrates huge resident engagement with free Sundays, which Source 2 seeks to manage rather than abolish.',
      'the curator specifically recommends timed reservations to prevent crowding and safeguard fragile rooms.',
      'hundreds of thousands of resident visitors directly refute the claim that locals skip free museum days.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché il Rinascimento italiano (con figure come Brunelleschi, Leonardo da Vinci e Michelangelo) rappresenta una svolta decisiva nel concetto europeo di bellezza?',
    answer: 'Unì osservazione scientifica, proporzione matematica e centralità umana',
    distractors: [
      'Vietò agli artisti di studiare l’anatomia umana e la geometria',
      'Rifiutò ogni dialogo con la cultura classica greca e romana',
      'Impose di realizzare soltanto opere astratte prive di prospettiva',
    ],
    rationale: 'Gli artisti rinascimentali fusero prospettiva lineare matematica, studio empirico dell’anatomia e umanesimo classico, trasformando l’artista in intellettuale completo.',
    wrongReasons: [
      'Leonardo and Michelangelo famously studied human anatomy and geometric perspective in depth.',
      'Renaissance humanism drew heavily on rediscovered Greek and Roman architectural and philosophical ideals.',
      'linear perspective and realistic proportion were hallmarks of Renaissance art rather than perspective-free abstraction.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo avviso della rete FAI (Fondo per l’Ambiente Italiano): "Durante le Giornate FAI di Primavera, migliaia di studenti ’Apprendisti Ciceroni’ aprono e raccontano al pubblico palazzi, giardini e borghi normalmente chiusi." Chi guida molte visite dell’evento?',
    answer: 'Studenti preparati che fanno da giovani guide al patrimonio locale',
    distractors: [
      'Soltanto architetti stranieri invitati per concorsi privati',
      'Agenti immobiliari incaricati di vendere i giardini storici',
      'Operai edili impegnati nella demolizione dei palazzi antichi',
    ],
    rationale: 'Il progetto educativo "Apprendisti Ciceroni" del FAI coinvolge studenti delle scuole italiane nello studio e nella narrazione diretta dei tesori artistici e paesaggistici del proprio territorio.',
    wrongReasons: [
      'the notice specifically highlights Italian students trained as "Apprendisti Ciceroni", not foreign architects.',
      'FAI opens heritage sites for civic appreciation and preservation rather than real-estate sales.',
      'the event celebrates and safeguards historic palaces and gardens rather than demolishing them.',
    ],
  },

  // Topic 3.2 (6 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la descrizione di un edificio contemporaneo firmato da Renzo Piano a Trento (il MUSE — Museo delle Scienze): "I profili spigolosi richiamano le vette dolomitiche circostanti, mentre pannelli fotovoltaici e luce naturale riducono i consumi energetici." Quali due principi combina il progetto?',
    answer: 'Dialogo con il paesaggio alpino e sostenibilità energetica moderna',
    distractors: [
      'Imitazione esatta di un anfiteatro romano privo di finestre',
      'Consumo massimo di elettricità fossile senza luce naturale',
      'Separazione totale dell’architettura dall’ambiente naturale trentino',
    ],
    rationale: 'Il MUSE di Trento dimostra come l’architettura italiana contemporanea unisca sensibilità estetica verso il territorio (profilo delle Dolomiti) e ingegneria ecologica avanzata.',
    wrongReasons: [
      'its jagged roofline echoes Dolomite peaks and incorporates natural daylight, unlike a windowless Roman arena.',
      'photovoltaic panels and daylighting are explicitly engineered to reduce energy use rather than maximize fossil consumption.',
      'mirroring the surrounding mountain silhouette integrates the building into Trentino’s landscape.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'I portici storici di Bologna — quasi 62 chilometri di passaggi coperti riconosciuti Patrimonio UNESCO — ospitano botteghe, studenti e passeggiate al riparo da pioggia e sole. Quale funzione urbana svolgono?',
    answer: 'Creano spazi pedonali protetti che favoriscono incontro e commercio',
    distractors: [
      'Servono unicamente come parcheggio riservato ai mezzi pesanti',
      'Separano le case private impedendo ai pedoni di attraversare il centro',
      'Sono stati demoliti nel Novecento per allargare le autostrade',
    ],
    rationale: 'I portici bolognesi rappresentano un capolavoro di architettura civica: estendono lo spazio pubblico protetto rendendo la città camminabile, conviviale e accessibile in ogni stagione.',
    wrongReasons: [
      'porticoes are shaded pedestrian arcades lined with shops rather than parking bays for heavy trucks.',
      'they connect neighborhoods and invite walking through the city center rather than blocking pedestrians.',
      'their UNESCO World Heritage inscription confirms they have been actively preserved rather than demolished.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una recensione del Bosco Verticale di Milano (due torri residenziali ricoperte da centinaia di alberi e arbusti), l’autrice osserva: "Questi edifici dimostrano che la città può fare pace con il verde." Che cosa indica l’espressione "fare pace con"?',
    answer: 'Riconciliare armoniosamente lo sviluppo urbano con la natura',
    distractors: [
      'Abbattere tutti gli alberi dei parchi cittadini per costruire cemento',
      'Firmare un trattato militare tra due comuni lombardi',
      'Vietare la costruzione di nuovi appartamenti a basso consumo',
    ],
    rationale: 'Usare la metafora "fare pace con il verde" esprime la riconciliazione tra architettura densa contemporanea e biodiversità vegetale, mitigando inquinamento e isole di calore.',
    wrongReasons: [
      'covering residential towers with trees integrates vegetation rather than cutting down urban parks.',
      'in an architectural review, "fare pace" is a metaphor for ecological harmony, not a military treaty.',
      'the Bosco Verticale exemplifies sustainable new housing rather than banning energy-efficient apartments.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un rapporto su Venezia segnala che mentre i visitatori giornalieri superano i 20 milioni l’anno, i residenti del centro storico lagunare sono scesi sotto i 50.000. Quale sfida urbana evidenziano questi dati?',
    answer: 'La pressione del turismo mordi-e-fuggi sulla vivibilità dei residenti',
    distractors: [
      'La scarsità assoluta di turisti internazionali interessati alla laguna',
      'La crescita impetuosa della popolazione residente nel centro storico',
      'L’assenza di beni architettonici da tutelare nella città veneta',
    ],
    rationale: 'Il contrasto fra oltre 20 milioni di arrivi e meno di 50.000 residenti illustra il sovraturismo: affitti turistici brevi e affollamento rischiano di trasformare una città viva in un museo senza abitanti.',
    wrongReasons: [
      'over twenty million annual visitors represent intense overtourism, not a shortage of tourists.',
      'a resident population dropping below 50,000 indicates historic-center depopulation rather than rapid growth.',
      'Venice’s fragile UNESCO architectural heritage is precisely why excessive crowding poses such an urgent challenge.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A Roma e a Milano molti spazi ex industriali (come il Mattatoio di Testaccio o la Fondazione Prada) sono stati riconvertiti in centri d’arte contemporanea. Quale vantaggio culturale e ambientale offre il riuso architettonico?',
    answer: 'Rigenera quartieri preservando la memoria storica senza consumare nuovo suolo',
    distractors: [
      'Richiede di abbattere monumenti antichi per costruire fabbriche pesanti',
      'Impedisce ai giovani artisti contemporanei di esporre le proprie opere',
      'Aumenta la cementificazione di aree agricole protette in periferia',
    ],
    rationale: 'La rigenerazione di architetture industriali dismesse conserva la storia lavorativa del quartiere, evita nuovo consumo di suolo e crea vivaci poli espositivi e comunitari.',
    wrongReasons: [
      'adaptive reuse transforms former industrial sites into arts spaces rather than tearing down ancient monuments for factories.',
      'centers like Testaccio and Fondazione Prada actively showcase contemporary art and young creators.',
      'reusing existing urban buildings avoids paving over protected farmland on the outskirts.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la scheda della Galleria degli Uffizi: "Oltre ai capolavori di Botticelli e Caravaggio, il programma ’Uffizi Diffusi’ porta decine di opere dai depositi in borghi e comuni minori della Toscana." Qual è l’obiettivo del programma?',
    answer: 'Condividere opere conservate nei depositi valorizzando i borghi toscani',
    distractors: [
      'Chiudere definitivamente la sede storica degli Uffizi a Firenze',
      'Vendere all’asta i quadri del Rinascimento a collezioni private',
      'Concentrare tutti i visitatori della Toscana in un’unica strada fiorentina',
    ],
    rationale: '"Uffizi Diffusi" rende visibili opere custodite nei depositi portandole nei piccoli centri storici legati alla loro origine, alleggerendo il sovraturismo fiorentino e arricchendo il territorio.',
    wrongReasons: [
      'the program expands exhibitions into smaller towns while keeping Florence’s historic Uffizi open.',
      'moving works to municipal exhibitions shares public art rather than auctioning paintings privately.',
      'spreading artworks across regional towns deliberately decentralizes tourism away from a single crowded street.',
    ],
  },

  // Topic 3.3 (6 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve annuncio del Salone Internazionale del Libro di Torino: "Cinque giorni di incontri con scrittori, editori indipendenti, gruppi di lettura scolastici e traduttori da tutta Europa." Che cosa promuove principalmente il Salone?',
    answer: 'Il dialogo vivo fra lettori, scuole, autori ed editoria indipendente',
    distractors: [
      'La chiusura delle librerie indipendenti a favore dei soli manuali tecnici',
      'Un concorso riservato unicamente a libri pubblicati prima del 1800',
      'Il divieto di tradurre romanzi stranieri in lingua italiana',
    ],
    rationale: 'Il Salone del Libro di Torino — insieme a rassegne come Festivaletteratura di Mantova — è una festa popolare della lettura che coinvolge scuole, piccoli editori e traduttori internazionali.',
    wrongReasons: [
      'independent publishers are explicitly celebrated at the fair alongside authors and school book clubs.',
      'meeting living authors and translators confirms the fair showcases contemporary as well as classic works.',
      'hosting translators from across Europe actively celebrates literary translation rather than banning it.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una pagina di "Se questo è un uomo", Primo Levi usa un italiano limpido, sobrio e privo di retorica enfatica per testimoniare la disumanizzazione di Auschwitz. Perché questo stile accresce la forza morale del testo?',
    answer: 'La lucidità misurata rende la testimonianza storica ancora più incisiva',
    distractors: [
      'Il tono sobrio indica che l’autore giudicava l’esperienza poco grave',
      'La chiarezza linguistica trasforma il libro in una fiaba fantastica',
      'Lo stile scarno impedisce agli studenti di comprendere gli eventi narrati',
    ],
    rationale: 'Da chimico e scrittore, Primo Levi scelse il linguaggio pacato del testimone oculare affinché i fatti parlassero con verità inconfutabile alla coscienza civile di ogni generazione.',
    wrongReasons: [
      'Levi’s sober restraint reflects deep ethical gravity and documentary precision, never minimization.',
      'his lucid testimonial prose is rooted in historical reality rather than fantasy fairy tales.',
      'plain, clear Italian makes his testimony widely accessible and deeply memorable for students worldwide.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Leggi questo breve passo originale ispirato allo spirito urbano di Italo Calvino: "In mezzo al cemento grigio spuntò un ciuffo di menta accanto alla fermata del tram, e l’impiegato sorrise come se avesse scoperto un’isola sconosciuta." Qual è il tono del passo?',
    answer: 'Poetico e leggermente ironico nel contrasto fra natura e città',
    distractors: [
      'Aggressivo e polemico contro gli autisti dei trasporti pubblici',
      'Freddo e statistico come un bilancio finanziario trimestrale',
      'Cinico e indifferente verso qualsiasi traccia di vita vegetale',
    ],
    rationale: 'La similitudine dell’"isola sconosciuta" per un piccolo ciuffo di menta tra il cemento evoca meraviglia lieve e malinconia ironica tipiche della narrativa urbana italiana del Novecento.',
    wrongReasons: [
      'the commuter smiles at a tuft of mint by the tram stop with zero hostility toward transit workers.',
      'poetic imagery ("isola sconosciuta") differs completely from a dry quarterly financial report.',
      'smiling with wonder at a tiny plant shows tenderness toward nature rather than cynical indifference.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché il "Dantedì" (celebrato ogni 25 marzo nelle scuole e nei teatri italiani) sottolinea il legame fra la Divina Commedia di Dante Alighieri e la lingua quotidiana di oggi?',
    answer: 'Molte parole e immagini di Dante sopravvivono ancora nell’italiano vivo',
    distractors: [
      'La Divina Commedia è stata scritta originariamente in inglese moderno',
      'Nessuna parola usata da Dante è più comprensibile ai lettori italiani',
      'Dante proibì ai cittadini fiorentini di scrivere poesie in volgare',
    ],
    rationale: 'Gran parte del lessico di base dell’italiano contemporaneo era già presente nella Commedia; il Dantedì celebra come un testo medievale continui a parlare ai temi universali dell’umanità.',
    wrongReasons: [
      'Dante composed the Divine Comedy in Florentine vernacular Italian, not modern English.',
      'a remarkably high share of Italy’s core everyday vocabulary dates directly back to Dante’s fourteenth-century Italian.',
      'Dante championed writing high literature in vernacular Italian rather than prohibiting it.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati dell’Associazione Italiana Editori mostrano che i giovani tra i 15 e i 17 anni sono la fascia d’età che legge di più in Italia (oltre il 70%), spesso grazie ai consigli di BookTok e ai gruppi di lettura in biblioteca. Che cosa dimostra questo dato?',
    answer: 'Le comunità digitali e le biblioteche insieme stimolano la lettura giovanile',
    distractors: [
      'Gli adolescenti italiani hanno smesso completamente di leggere libri',
      'Soltanto gli adulti sopra i sessant’anni frequentano le librerie',
      'I social media impediscono ogni interesse verso romanzi cartacei',
    ],
    rationale: 'I dati smentiscono il luogo comune secondo cui gli schermi avrebbero ucciso la lettura: il passaparola digitale (BookTok) e gli spazi bibliotecari alimentano una forte curiosità narrativa tra gli adolescenti.',
    wrongReasons: [
      'over 70% readership among 15-to-17-year-olds makes teens the most active reading age group in Italy.',
      'teens lead readership rates, disproving the claim that only adults over sixty buy or read books.',
      'BookTok recommendations actively spark interest in print and digital novels rather than blocking it.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la presentazione di un premio letterario per ragazzi: "La giuria è composta da 400 studenti di licei italiani e di scuole italiane all’estero che leggono cinque romanzi finalisti e votano il vincitore." Chi sceglie l’opera vincitrice?',
    answer: 'Una giuria ampia di studenti lettori in Italia e all’estero',
    distractors: [
      'Un solo critico anonimo senza consultare alcun lettore giovane',
      'Un algoritmo automatico basato unicamente sul prezzo di copertina',
      'Gli autori stessi che votano per il proprio romanzo pubblicato',
    ],
    rationale: 'Premi letterari con giurie scolastiche (come il Premio Strega Giovani) valorizzano il giudizio critico degli adolescenti, rendendoli protagonisti attivi del dibattito culturale.',
    wrongReasons: [
      'four hundred students form the voting jury rather than a single anonymous critic.',
      'students read all five finalist novels and vote directly instead of relying on a price algorithm.',
      'students in Italy and Italian schools abroad cast the votes, not the competing authors themselves.',
    ],
  },

  // Topic 3.4 (6 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo comunicato del Teatro alla Scala di Milano: "Con l’iniziativa ’Under 30’, i giovani possono assistere all’opera lirica e ai concerti sinfonici a tariffe ridotte e partecipare a incontri introduttivi gratuiti." Qual è la finalità del programma?',
    answer: 'Avvicinare le nuove generazioni all’opera lirica e alla musica sinfonica',
    distractors: [
      'Riservare i posti del teatro esclusivamente agli abbonati sopra i sessant’anni',
      'Aumentare il prezzo dei biglietti per ridurre il numero di spettatori',
      'Sostituire tutte le opere italiane con proiezioni mute senza orchestra',
    ],
    rationale: 'Le tariffe agevolate "Under 30" e gli incontri introduttivi abbattono le barriere economiche e culturali, trasmettendo il patrimonio UNESCO del canto lirico ai giovani ascoltatori.',
    wrongReasons: [
      'the program explicitly targets listeners under thirty rather than restricting seats to older subscribers.',
      'tickets are offered at reduced rates ("tariffe ridotte") to widen attendance, not raised to deter audiences.',
      'the initiative promotes live opera and symphonic concerts with introductory talks rather than silent films.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché in tutto il mondo musicisti di ogni lingua usano parole italiane come "piano", "forte", "allegro", "adagio" e "crescendo" sugli spartiti?',
    answer: 'L’Italia ebbe un ruolo storico decisivo nella nascita dell’opera e della notazione musicale',
    distractors: [
      'Un accordo moderno del 1995 ha imposto l’italiano ai soli cori scolastici',
      'Nessun’altra lingua europea possiede parole per indicare lento o veloce',
      'Tutti i compositori europei dell’Ottocento nacquero esclusivamente a Roma',
    ],
    rationale: 'Da Guido d’Arezzo (notazione sul pentagramma) alla nascita del melodramma e dei maestri barocchi italiani, la terminologia musicale italiana divenne lo standard internazionale condiviso.',
    wrongReasons: [
      'Italian musical notation terms spread across Europe centuries ago during the Renaissance and Baroque eras, not in 1995.',
      'other languages have words for fast and slow, yet Italian became the shared international standard for scores.',
      'composers across Europe adopted Italian markings regardless of their own birthplace.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una recensione del Festival di Sanremo, un critico nota: "Quest’anno molti brani mescolano orchestra dal vivo, sonorità elettroniche e testi sociali che toccano le corde giuste del pubblico." Che cosa significa "toccare le corde giuste"?',
    answer: 'Suscitare empatia profonda e rispondenza emotiva negli ascoltatori',
    distractors: [
      'Accordare materialmente le chitarre prima di iniziare le prove',
      'Suonare soltanto brani strumentali privi di parole o canto',
      'Provocare proteste generali per testi incomprensibili al pubblico',
    ],
    rationale: 'La metafora musicale "toccare le corde giuste" (o "le corde dell’animo") descrive un’opera capace di commuovere e rispecchiare fedelmente i sentimenti e i temi sentiti dal pubblico.',
    wrongReasons: [
      'in a review of social lyrics and audience response, the phrase is figurative rather than literal guitar tuning.',
      'the critic explicitly praises social lyrics ("testi sociali"), not wordless instrumental pieces.',
      'striking the right chord conveys emotional resonance rather than provoking audience outrage.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In "Ladri di biciclette" (1948) di Vittorio De Sica, un operaio disoccupato cerca con il figlioletto la bicicletta rubata necessaria per mantenere il lavoro. Perché questo film incarna il Neorealismo italiano?',
    answer: 'Racconta con umanità concreta le difficoltà sociali reali del dopoguerra',
    distractors: [
      'Ambienta la vicenda in un castello medievale con effetti speciali fantastici',
      'Evita qualsiasi riferimento alla disoccupazione e alla vita dei quartieri',
      'Impiega esclusivamente attori celebri di Hollywood in studio chiuso',
    ],
    rationale: 'Girato nelle strade reali di Roma con attori non professionisti, il film trasforma un dramma quotidiano in un ritratto universale di dignità, legame padre-figlio e crisi sociale.',
    wrongReasons: [
      'Neorealist cinema filmed authentic postwar urban neighborhoods rather than medieval fantasy castles.',
      'unemployment and economic survival are the very heart of the story rather than omitted topics.',
      'De Sica famously cast non-professional Italian actors on location instead of Hollywood stars on a soundstage.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Una ricerca culturale mostra che durante l’estate le arene cinematografiche all’aperto nei cortili e nelle piazze italiane registrano un +35% di spettatori giovani rispetto alle sale tradizionali invernali. Quale fattore spiega meglio questo successo?',
    answer: 'L’unione tra cinema, spazio pubblico conviviale e prezzi accessibili',
    distractors: [
      'La chiusura totale delle piattaforme di streaming durante i mesi estivi',
      'Il divieto di proiettare film italiani contemporanei nei cinema al chiuso',
      'La preferenza dei giovani per guardare film isolati senza compagni',
    ],
    rationale: 'Le arene estive in piazza trasformano la visione di un film in un’esperienza sociale condivisa sotto le stelle, spesso accompagnata da dibattiti con i registi e biglietti calmierati.',
    wrongReasons: [
      'streaming services remain active year-round; open-air cinemas attract crowds by offering social atmosphere.',
      'contemporary Italian films screen in indoor theaters too; outdoor piazzas add seasonal community appeal.',
      'a 35% surge in piazza screenings highlights young viewers’ desire for shared social experiences.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la scheda del Festival della Notte della Taranta in Puglia: "Ogni agosto migliaia di persone si riuniscono nel Salento per ascoltare la pizzica tradizionale reinterpretata in dialogo con musicisti di tutto il Mediterraneo." Come evolve qui la tradizione musicale?',
    answer: 'Rimane viva aprendosi all’incontro creativo con altre culture musicali',
    distractors: [
      'Viene vietata ai musicisti nati fuori dalla provincia di Lecce',
      'Scompare del tutto sostituita da conferenze silenziose senza danza',
      'Viene eseguita soltanto in piccoli archivi chiusi al pubblico',
    ],
    rationale: 'La Notte della Taranta dimostra come la musica folklorica regionale (la pizzica salentina) si rinnovi grazie al dialogo interculturale mediterraneo attirando migliaia di giovani.',
    wrongReasons: [
      'the festival explicitly invites musicians from across the Mediterranean to collaborate with Salento artists.',
      'live music and traditional dance are central to the August celebration rather than silent lectures.',
      'thousands gathering in open-air concerts contrasts directly with closed private archives.',
    ],
  },

  // Topic 3.5 (6 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve articolo sul design italiano: "Dalla macchina per scrivere Lettera 22 della Olivetti alla caffettiera Moka di Bialetti, il design industriale italiano ha reso belli e funzionali oggetti di uso quotidiano." Quale qualità unisce questi oggetti?',
    answer: 'Equilibrio tra eleganza estetica, praticità e accessibilità quotidiana',
    distractors: [
      'Destinazione esclusiva a musei chiusi senza alcun uso pratico in casa',
      'Produzione di un unico esemplare in oro destinato ai palazzi reali',
      'Rifiuto dell’ergonomia a favore di forme pesanti e scomode',
    ],
    rationale: 'Icone del design italiano come la Moka o la Olivetti Lettera 22 nacquero per entrare nelle case e negli uffici comuni, dimostrando che funzionalità industriale ed eleganza possono coincidere.',
    wrongReasons: [
      'the Moka pot and portable typewriter were built specifically for everyday home and office use.',
      'they were industrial designs produced for broad everyday households rather than single gold royal pieces.',
      'ergonomic usability and lightness were celebrated hallmarks of both objects rather than awkward bulk.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A Cremona, i maestri liutai costruiscono violini a mano secondo un sapere artigianale riconosciuto dall’UNESCO, affiancando oggi scuole internazionali che accolgono giovani apprendisti da decine di Paesi. Che cosa illustra questo esempio?',
    answer: 'La vitalità delle botteghe artigiane italiane capaci di formare il futuro',
    distractors: [
      'La sostituzione completa dei violini artigianali con strumenti in plastica',
      'La chiusura delle scuole di liuteria agli studenti provenienti dall’estero',
      'L’assenza di legame tra artigianato locale e riconoscimento internazionale',
    ],
    rationale: 'La liuteria cremonese esemplifica il cuore autentico del Made in Italy: maestria manuale tramandata di bottega in bottega ma aperta alla formazione internazionale delle nuove generazioni.',
    wrongReasons: [
      'Cremona’s luthiers handcraft wooden violins using UNESCO-recognized artisanal methods rather than plastic.',
      'the passage explicitly states international schools welcome apprentices from dozens of countries.',
      'UNESCO intangible heritage recognition proves global acclaim for local Cremonese craftsmanship.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una stilista emergente di Prato racconta in un’intervista: "Recuperiamo lana rigenerata dagli scarti tessili per creare cappotti durevoli: vogliamo una moda che non passi di moda dopo una sola stagione." Che cosa critica implicitamente?',
    answer: 'Lo spreco ambientale e la scarsa durata della moda veloce (fast fashion)',
    distractors: [
      'L’uso di fibre tessili riciclate nei distretti industriali toscani',
      'La qualità duratura dei cappotti prodotti nelle botteghe locali',
      'L’importanza di proteggere l’ambiente nella filiera dell’abbigliamento',
    ],
    rationale: 'Difendendo la lana rigenerata del distretto di Prato e capi longevi, la stilista critica il consumo usa-e-getta della fast fashion e valorizza la moda circolare sostenibile.',
    wrongReasons: [
      'she actively uses regenerated wool from Prato’s textile scrap rather than criticizing recycled fibers.',
      'she champions durable coats meant to last beyond a single season rather than opposing longevity.',
      'reducing textile waste places environmental stewardship at the core of her brand’s mission.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un rapporto del distretto della moda sostenibile rileva che l’etichetta digitale di tracciabilità (passaporto tessile) aumenta del 28% la fiducia dei consumatori giovani, i quali preferiscono sapere dove e con quali salari è stato cucito un capo. Quale tendenza emerge?',
    answer: 'I consumatori premiano trasparenza etica, origine verificata e qualità',
    distractors: [
      'Gli acquirenti giovani ignorano completamente le condizioni di lavoro',
      'La tracciabilità della filiera riduce la credibilità dei marchi artigianali',
      'Soltanto il prezzo più basso guida oggi tutte le scelte di abbigliamento',
    ],
    rationale: 'Il passaporto tessile trasparente risponde alla domanda crescente di moda etica: collegare stile italiano, salari equi e basso impatto ambientale rafforza fiducia e valore del prodotto.',
    wrongReasons: [
      'young shoppers explicitly seek information on production location and worker wages rather than ignoring ethics.',
      'a 28% gain in trust shows traceability enhances rather than weakens artisanal brand credibility.',
      'valuing fair wages and verified origin shows ethical quality weighs heavily alongside price.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Durante il Salone del Mobile e il Fuorisalone di Milano, cortili storici, università e fabbriche dismesse ospitano installazioni di design aperte gratuitamente al pubblico. Quale valore culturale esprime questa formula?',
    answer: 'La condivisione democratica dell’innovazione estetica con tutta la città',
    distractors: [
      'L’esclusione dei residenti milanesi dalle iniziative culturali primaverili',
      'Il rifiuto del design contemporaneo di dialogare con l’architettura storica',
      'La chiusura permanente dei cortili universitari durante il mese di aprile',
    ],
    rationale: 'Il Fuorisalone apre spazi storici e laboratori creativi a studenti, famiglie e designer internazionali, trasformando l’intera città di Milano in un laboratorio pubblico di cultura del progetto.',
    wrongReasons: [
      'free installations across courtyards and neighborhoods directly welcome Milanese residents rather than excluding them.',
      'placing contemporary design inside historic courtyards actively creates dialogue between old and new.',
      'university courtyards open widely for exhibitions during design week rather than closing down.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la presentazione di un laboratorio di ceramica a Caltagirone (Sicilia): "Ogni piastrella è dipinta a mano con colori ispirati al mare e agli agrumi, unendo motivi arabo-normanni a linee contemporanee." Quale eredità culturale fonde il laboratorio?',
    answer: 'Storia mediterranea multiculturale e sensibilità grafica moderna',
    distractors: [
      'Stampa industriale identica priva di qualsiasi intervento manuale',
      'Rifiuto totale delle influenze storiche mediterranee in Sicilia',
      'Produzione destinata esclusivamente a pavimentazioni autostradali',
    ],
    rationale: 'La ceramica siciliana di Caltagirone testimonia l’incontro secolare tra tradizioni arabe, normanne e locali, oggi reinterpretato dagli artigiani con forme contemporanee.',
    wrongReasons: [
      'each tile is explicitly hand-painted ("dipinta a mano") rather than mass-printed by machine.',
      'the workshop proudly incorporates Arab-Norman motifs, celebrating Mediterranean heritage.',
      'decorative hand-painted tiles are artistic and architectural crafts, not highway paving material.',
    ],
  },

  // Topic 3.6 (6 items)
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa guida del Museo Tattile Statale Omero di Ancona: "Qui è vietato non toccare: sculture antiche e moderne, plastici architettonici e descrizioni audio permettono a persone cieche, ipovedenti e vedenti di scoprire l’arte con le mani." Quale principio innovativo promuove il museo?',
    answer: 'L’accessibilità multisensoriale universale del patrimonio scultoreo',
    distractors: [
      'Il divieto assoluto di avvicinarsi a qualsiasi riproduzione o scultura',
      'La separazione delle sale museali tra visitatori vedenti e non vedenti',
      'La chiusura del museo alle scuole che desiderano laboratori inclusivi',
    ],
    rationale: 'Il motto "vietato non toccare" ribalta la regola museale tradizionale per affermare il diritto universale di tutte le persone — cieche, ipovedenti e vedenti — a fruire pienamente dell’arte.',
    wrongReasons: [
      'the museum explicitly encourages touching sculptures and architectural models rather than forbidding contact.',
      'it welcomes blind, low-vision, and sighted visitors together in shared multisensory discovery.',
      'its inclusive hands-on design makes it a national model for accessible school workshops.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nel quartiere romano di Tor Marancia, ventidue murales giganti realizzati da artisti internazionali in dialogo con gli abitanti delle case popolari hanno trasformato un complesso periferico in un museo a cielo aperto. Quale impatto sociale ha avuto il progetto?',
    answer: 'Ha rafforzato l’orgoglio di quartiere e l’attenzione civica verso la periferia',
    distractors: [
      'Ha obbligato i residenti a lasciare gli appartamenti per costruire uffici',
      'Ha coperto monumenti romani antichi del centro storico senza autorizzazione',
      'Ha eliminato il dialogo tra gli artisti e le famiglie residenti',
    ],
    rationale: 'Progetti partecipativi come Big City Life dimostrano che l’arte urbana autorizzata può combattere il degrado, coinvolgere gli inquilini e portare cultura e dignità nei quartieri periferici.',
    wrongReasons: [
      'the murals beautified existing public housing while residents remained active participants in the neighborhood.',
      'the project decorated suburban public-housing facades with full collaboration, not unauthorized vandalism of ancient ruins.',
      'artists collaborated directly with resident families to shape the themes of the murals.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una restauratrice dell’Opificio delle Pietre Dure di Firenze spiega: "Prima di toccare un affresco con il pennello, ascoltiamo la sua storia chimica con radiografie e luce ultravioletta." Perché usa il verbo "ascoltare"?',
    answer: 'Per esprimere il rispetto scientifico e paziente verso l’opera originale',
    distractors: [
      'Perché gli affreschi rinascimentali emettono musica registrata',
      'Perché i restauratori lavorano senza alcun laboratorio scientifico',
      'Perché il restauro consiste nel ridipingere l’opera secondo i gusti moderni',
    ],
    rationale: 'La metafora di "ascoltare" l’opera evidenzia la deontologia del restauro conservativo italiano: diagnosi non invasiva e rispetto rigoroso della materia storica prima di qualsiasi intervento.',
    wrongReasons: [
      'listening to an artwork’s chemical history is a poetic metaphor for careful diagnostic study, not literal sound.',
      'X-rays and ultraviolet imaging prove modern restoration relies heavily on scientific laboratories.',
      'scientific conservation preserves original layers rather than repainting works to match modern tastes.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un dibattito culturale contrappone chi esalta la street art come rivitalizzazione urbana e chi avverte che, senza tutele sugli affitti, i quartieri "artistici" rischiano la gentrificazione. Quale politica risponde a entrambe le osservazioni?',
    answer: 'Promuovere arte pubblica partecipativa insieme a misure per affitti accessibili',
    distractors: [
      'Vietare qualsiasi murales autorizzato in tutte le città italiane',
      'Aumentare deliberatamente gli affitti popolari vicino ai nuovi murales',
      'Ignorare completamente le esigenze abitative degli abitanti storici',
    ],
    rationale: 'L’analisi integrata riconosce sia il valore culturale dell’arte pubblica sia il rischio economico della gentrificazione, indicando che cultura e diritto all’abitare devono procedere insieme.',
    wrongReasons: [
      'banning all authorized murals discards the civic and aesthetic revitalization highlighted by supporters.',
      'raising affordable rents would accelerate displacement rather than solving gentrification concerns.',
      'a balanced urban policy protects long-term residents instead of ignoring their housing needs.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In diverse città del Sud Italia, artisti e studenti dipingono ritratti murali dedicati a giudici, giornalisti e vittime innocenti delle mafie vicino alle scuole. Quale ruolo svolge qui l’arte pubblica?',
    answer: 'Custodisce la memoria civile ed educa quotidianamente alla legalità',
    distractors: [
      'Sostituisce i tribunali pubblici con votazioni artistiche di quartiere',
      'Serve soltanto a pubblicizzare prodotti commerciali lungo le strade',
      'Invita i passanti a dimenticare la storia recente della propria regione',
    ],
    rationale: 'L’arte impegnata nello spazio urbano trasforma muri anonimi in segni permanenti di memoria democratica, stimolando domande e consapevolezza civica negli studenti che vi passano ogni giorno.',
    wrongReasons: [
      'civic murals complement justice and education rather than replacing public courts.',
      'tributes to anti-mafia judges and journalists serve civic remembrance, not commercial advertising.',
      'displaying portraits near schools actively preserves memory rather than encouraging forgetting.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa notizia del Comando Carabinieri Tutela Patrimonio Culturale: "Grazie a banche dati digitali e collaborazione internazionale, sono stati recuperati e restituiti ai musei locali decine di reperti archeologici trafugati." Quale missione svolge questo reparto?',
    answer: 'Contrastare il traffico illecito e restituire beni artistici alle comunità',
    distractors: [
      'Esportare illegalmente statue antiche verso mercati privati esteri',
      'Sostituire i musei archeologici con collezioni esclusivamente digitali',
      'Chiudere gli scavi archeologici pubblici in tutta la penisola',
    ],
    rationale: 'Il Nucleo Carabinieri Tutela Patrimonio Culturale — primo corpo di polizia al mondo specializzato nell’arte — combina tecnologia e cooperazione internazionale per proteggere e recuperare beni culturali.',
    wrongReasons: [
      'the unit recovers looted artifacts and fights illicit trafficking rather than exporting them illegally.',
      'digital databases help track stolen pieces so real artifacts can be returned to local museums.',
      'safeguarding sites protects public archaeology rather than shutting down legitimate excavations.',
    ],
  },

  // ===================== UNIT 4: SCIENCE AND TECHNOLOGY IN OUR LIVES (37 items) =====================
  // Topic 4.1 (7 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi l’avviso del Comune di Arezzo: "Ogni martedì e giovedì presso la biblioteca civica è attivo il Punto di Facilitazione Digitale gratuito per aiutare i cittadini a attivare SPID, prenotare visite sanitarie e scaricare certificati." A chi è particolarmente utile questo sportello?',
    answer: 'Ai cittadini meno esperti di strumenti digitali che necessitano supporto pratico',
    distractors: [
      'Soltanto agli ingegneri informatici che progettano nuovi server',
      'Agli utenti che desiderano acquistare biglietti aerei privati',
      'Ai residenti che intendono abolire completamente il servizio sanitario',
    ],
    rationale: 'I Punti di Facilitazione Digitale garantiscono accompagnamento umano gratuito affinché anziani e cittadini con minori competenze digitali possano accedere senza barriere ai servizi pubblici.',
    wrongReasons: [
      'computer engineers already navigate online portals; the desk assists citizens needing hands-on guidance.',
      'the listed services cover digital ID (SPID), medical bookings, and civic certificates rather than private flights.',
      'helping residents book medical appointments strengthens access to public healthcare rather than abolishing it.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una tabella ISTAT mostra che usa internet quotidianamente il 94% dei giovani tra 18 e 24 anni, ma soltanto il 51% dei cittadini tra 65 e 74 anni, con un ulteriore divario di 15 punti percentuali tra grandi città e comuni montani. Che cosa dimostrano i dati?',
    answer: 'Il divario digitale in Italia ha una doppia dimensione: generazionale e territoriale',
    distractors: [
      'Tutti gli anziani italiani utilizzano internet con la stessa frequenza dei ventenni',
      'I piccoli comuni montani dispongono di accesso digitale superiore alle metropoli',
      'I giovani italiani tra 18 e 24 anni accedono raramente ai servizi online',
    ],
    rationale: 'I numeri rivelano chiaramente due fratture sovrapposte: età (94% contro 51%) e geografia (-15 punti nei comuni montani), spiegando perché servano sia infrastrutture sia formazione.',
    wrongReasons: [
      'a 43-point gap between 18–24 (94%) and 65–74 (51%) proves usage is far from equal across ages.',
      'mountain municipalities lag 15 percentage points behind large cities rather than leading them.',
      '94% daily usage among 18-to-24-year-olds demonstrates very high youth online adoption.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un piccolo borgo della Basilicata, l’arrivo della fibra ottica ha permesso a tre giovani designer di lavorare da remoto per clienti europei restando vicini alle proprie famiglie. Quale effetto sociale produce la connettività nelle aree interne?',
    answer: 'Consente ai giovani di restare nei borghi contrastando lo spopolamento',
    distractors: [
      'Obbliga tutti i residenti del paese a trasferirsi nelle capitali estere',
      'Elimina completamente la necessità di scuole o negozi alimentari locali',
      'Impedisce ai professionisti locali di collaborare con aziende europee',
    ],
    rationale: 'La banda ultralarga nei borghi interni riduce la necessità di emigrare per trovare lavoro qualificato, sostenendo il ripopolamento e la vitalità economica delle comunità rurali.',
    wrongReasons: [
      'fiber connectivity enabled the young designers to stay home with family instead of emigrating.',
      'young residents staying in town actually helps keep local shops and schools open rather than making them obsolete.',
      'the designers actively serve European clients remotely thanks to high-speed internet.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un’assemblea cittadina, una pensionata osserva: "Se chiudete tutti gli sportelli in presenza e lasciate solo l’app, molti anziani resteranno tagliati fuori." Che cosa significa "restare tagliati fuori"?',
    answer: 'Essere esclusi involontariamente dall’accesso a diritti e servizi essenziali',
    distractors: [
      'Ottenere uno sconto speciale sulle bollette mensili del telefono',
      'Ricevere gratuitamente un nuovo computer portatile ogni anno',
      'Scegliere liberamente di prenotare tutte le visite dallo smartphone',
    ],
    rationale: 'L’espressione idiomatica "restare tagliati fuori" esprime l’esclusione sociale creata quando la digitalizzazione elimina i canali tradizionali senza garantire alternative accessibili.',
    wrongReasons: [
      'being "cut out" refers to civic exclusion rather than receiving a phone bill discount.',
      'the speaker warns of losing access to services, not receiving free annual laptops.',
      'her concern is precisely that seniors who cannot use an app lose the ability to book services freely.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un liceo scientifico di Napoli attiva il progetto "Nipoti Digitali", in cui studenti volontari affiancano anziani del quartiere per insegnare l’uso sicuro di email, videochiamate e riconoscimento di truffe online. Quale doppio valore ha l’iniziativa?',
    answer: 'Riduce il divario digitale creando al contempo solidarietà fra generazioni',
    distractors: [
      'Sostituisce il programma di matematica con lezioni obbligatorie di social media',
      'Scoraggia gli anziani dal comunicare con i parenti che vivono lontano',
      'Richiede agli anziani di pagare tariffe private elevate agli studenti',
    ],
    rationale: 'Il tutoraggio digitale fra adolescenti e anziani unisce educazione alla sicurezza informatica (difesa dalle truffe) e scambio umano intergenerazionale nel quartiere.',
    wrongReasons: [
      'it is a voluntary civic tutoring project rather than a replacement for required math classes.',
      'teaching video calls and email actively helps seniors stay connected with distant relatives.',
      'volunteer student tutoring is a free community service rather than a costly private fee program.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la nota tecnica di un portale pubblico italiano: "Il sito rispetta gli standard di accessibilità: contrasto cromatico elevato, navigazione completa da tastiera e testi alternativi per lettori di schermo." Chi beneficia direttamente di questi criteri?',
    answer: 'Persone con disabilità visive o motorie e tutti gli utenti del portale',
    distractors: [
      'Unicamente programmatori professionisti che utilizzano monitor speciali',
      'Soltanto gli utenti che stampano ogni pagina su carta senza schermo',
      'Esclusivamente i turisti stranieri che non comprendono l’italiano',
    ],
    rationale: 'L’accessibilità digitale (prevista in Italia dalla Legge Stanca fin dal 2004) assicura che i servizi pubblici online siano fruibili da persone cieche, ipovedenti, con disabilità motorie e da ogni cittadino.',
    wrongReasons: [
      'high contrast, keyboard navigation, and screen-reader alt text directly serve disabled and general citizens, not only programmers.',
      'screen-reader support and keyboard navigation apply to interactive digital use rather than printed pages.',
      'accessibility features address sensory and motor access rather than foreign-language translation alone.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Fonte 1: evidenzia il risparmio di tempo dei certificati anagrafici scaricabili online da casa. Fonte 2: rileva che il 24% delle famiglie a basso reddito dispone di un solo smartphone condiviso senza computer. Quale misura concilia efficienza e giustizia sociale?',
    answer: 'Mantenere servizi online veloci garantendo postazioni pubbliche e sportelli assistiti',
    distractors: [
      'Chiudere ogni sportello comunale e imporre l’acquisto obbligatorio di un PC',
      'Eliminare completamente i portali digitali tornando ai soli archivi cartacei',
      'Concedere i certificati anagrafici soltanto a chi possiede un computer fisso',
    ],
    rationale: 'La sintesi equilibrata valorizza la comodità digitale (Fonte 1) senza penalizzare chi ha risorse limitate (Fonte 2), assicurando sportelli assistiti e postazioni gratuite in biblioteca o in comune.',
    wrongReasons: [
      'forcing low-income families to buy computers and closing counters would deepen social inequality.',
      'scrapping online portals altogether would discard the time-saving convenience documented in Source 1.',
      'restricting civic certificates to desktop owners would violate equal public access to civil rights.',
    ],
  },

  // Topic 4.2 (6 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il resoconto dell’ASL di un’isola minore della Sicilia: "Grazie al teleconsulto cardiologico collegato all’ospedale di Palermo, gli elettrocardiogrammi dei pazienti vengono valutati in pochi minuti evitando trasferte in traghetto non necessarie." Quale beneficio offre il servizio?',
    answer: 'Diagnosi specialistica tempestiva senza lunghi spostamenti via mare',
    distractors: [
      'Sostituzione di tutti i cardiologi ospedalieri con volontari non medici',
      'Sospensione definitiva dei traghetti tra l’isola e Palermo',
      'Obbligo per ogni paziente di trasferirsi sulla terraferma tutto l’anno',
    ],
    rationale: 'La telemedicina integrata nel Servizio Sanitario Nazionale abbatte l’isolamento geografico delle isole minori e dei borghi montani garantendo consulti specialistici rapidi.',
    wrongReasons: [
      'hospital cardiologists in Palermo review the ECGs directly rather than being replaced by non-medical volunteers.',
      'avoiding unnecessary medical ferry trips saves patient strain without canceling regular ferry service.',
      'remote cardiac consultations allow residents to remain safely on their island instead of relocating.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Il Servizio Sanitario Nazionale (SSN) italiano, istituito nel 1978, si fonda sul principio costituzionale dell’Articolo 32 secondo cui la salute è un diritto fondamentale dell’individuo e interesse della collettività. Che cosa implica nella pratica?',
    answer: 'L’accesso universale alle cure essenziali indipendentemente dal reddito',
    distractors: [
      'L’obbligo di pagare interamente di tasca propria ogni ricovero d’urgenza',
      'L’esclusione degli anziani pensionati dall’assistenza ospedaliera pubblica',
      'La gestione della sanità affidata unicamente ad assicurazioni private',
    ],
    rationale: 'Il SSN universalistico garantisce a tutti i cittadini e residenti cure mediche ed emergenze finanziate dalla fiscalità generale, pur affrontando oggi sfide di liste d’attesa e carenza di personale.',
    wrongReasons: [
      'Italy’s universal public system covers emergency and essential hospital care without full out-of-pocket billing.',
      'seniors and retirees are fully covered under the national public healthcare service.',
      'while private clinics exist as an option, universal public healthcare remains the core backbone under Article 32.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un’intervista sulla sanità digitale, un medico di famiglia di Modena dichiara: "Il fascicolo sanitario elettronico è uno strumento prezioso, ma lo sguardo e l’ascolto diretto del paziente restano insostituibili." Quale tono e posizione esprime?',
    answer: 'Equilibrato: apprezza la tecnologia come supporto senza sostituire il rapporto umano',
    distractors: [
      'Ostile: rifiuta completamente di consultare referti digitali in ambulatorio',
      'Entusiasta senza riserve: propone di eliminare tutte le visite in persona',
      'Ironico: prende in giro i pazienti che si rivolgono ai medici di base',
    ],
    rationale: 'L’opposizione costruttiva ("strumento prezioso, ma...") esprime una visione umanistica della medicina: i dati digitali velocizzano la cura ma non rimpiazzano l’empatia clinica in presenza.',
    wrongReasons: [
      'calling the electronic health record a valuable tool contradicts total hostility toward digital records.',
      'insisting that direct human listening is irreplaceable opposes abolishing in-person medical visits.',
      'his tone is sincere and empathetic rather than mocking patients.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Uno studio clinico condotto in centri lombardi ed emiliani mostra che il telemonitoraggio domiciliare per pazienti con diabete o scompenso cardiaco riduce del 27% i ricoveri d’urgenza, a condizione che un infermiere di comunità segua regolarmente gli utenti. Che cosa indica questa condizione?',
    answer: 'L’efficacia sanitaria digitale dipende dall’integrazione con personale dedicato',
    distractors: [
      'I dispositivi domestici funzionano al meglio senza alcun contatto infermieristico',
      'Il telemonitoraggio aumenta del 27% gli accessi al pronto soccorso',
      'I pazienti cronici non traggono alcun beneficio dal monitoraggio a casa',
    ],
    rationale: 'Il calo del 27% dei ricoveri d’urgenza prova l’utilità del telemonitoraggio, ma la presenza dell’infermiere di comunità conferma che la tecnologia rende al massimo quando rafforza la rete umana.',
    wrongReasons: [
      'the study explicitly states results depend on regular follow-up by a community nurse.',
      'the clinical data show a 27% reduction—not increase—in emergency hospitalizations.',
      'reducing urgent hospitalizations by over a quarter demonstrates clear benefit for chronic patients.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Scienziate italiane come Elena Cattaneo (ricerca sulle cellule staminali e malattie neurodegenerative) e Fabiola Gianotti (direttrice generale del CERN) partecipano spesso a incontri nelle scuole superiori. Quale impatto culturale ha questo impegno?',
    answer: 'Ispira ragazze e ragazzi verso le carriere STEM promuovendo cultura scientifica',
    distractors: [
      'Scoraggia le studentesse dall’iscriversi a facoltà di fisica o biologia',
      'Dimostra che la ricerca italiana opera isolata dal resto d’Europa',
      'Sostituisce i laboratori scolastici con discorsi esclusivamente letterari',
    ],
    rationale: 'Portare modelli eccellenti della ricerca biomedica e fisica nelle aule italiane aiuta a superare gli stereotipi di genere nelle discipline STEM e avvicina i giovani al metodo scientifico.',
    wrongReasons: [
      'visible female scientific leaders actively encourage rather than discourage young women in STEM fields.',
      'leading CERN exemplifies deep European and international scientific collaboration, not isolation.',
      'their visits promote scientific inquiry and lab curiosity rather than replacing STEM with purely literary talks.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo comunicato dell’Agenzia Spaziale Italiana (ASI): "I satelliti della costellazione COSMO-SkyMed forniscono immagini radar ad alta precisione utili per monitorare frane, coste, agricoltura e soccorsi dopo terremoti." Quale applicazione civile svolge la tecnologia spaziale descritta?',
    answer: 'Osservazione della Terra per protezione civile e gestione ambientale',
    distractors: [
      'Trasporto commerciale quotidiano di pendolari fra Roma e Milano',
      'Produzione di videogiochi d’intrattenimento per telefoni cellulari',
      'Chiusura dei centri meteorologici regionali della penisola',
    ],
    rationale: 'L’Italia è tra i leader europei nell’osservazione satellitare della Terra: sistemi come COSMO-SkyMed traducono la ricerca aerospaziale in sicurezza concreta contro frane, terremoti e siccità.',
    wrongReasons: [
      'radar Earth-observation satellites monitor hazards and agriculture rather than transporting daily commuters.',
      'the ASI notice focuses on disaster response and environmental monitoring, not mobile video games.',
      'satellite data strengthen rather than shut down regional meteorological and civil-protection agencies.',
    ],
  },

  // Topic 4.3 (6 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa informativa pubblicata dal Garante per la Protezione dei Dati Personali: "Prima di raccogliere dati biometrici o sanitari tramite un’app, ogni azienda deve spiegare in linguaggio chiaro lo scopo, chiedere consenso esplicito e consentire la cancellazione." Quale diritto tutela il Garante?',
    answer: 'Il controllo informato e trasparente dei cittadini sui propri dati personali',
    distractors: [
      'La vendita libera dei dati clinici senza informare gli utenti dell’app',
      'Il divieto per i cittadini di eliminare un account digitale indesiderato',
      'L’uso di clausole segrete incomprensibili al posto del consenso chiaro',
    ],
    rationale: 'In applicazione del GDPR europeo, il Garante italiano assicura trasparenza, consenso esplicito, minimizzazione dei dati e diritto alla cancellazione, soprattutto per i dati sensibili sanitari.',
    wrongReasons: [
      'explicit consent and clear purpose rules prohibit undisclosed commercial resale of clinical data.',
      'the notice specifically guarantees users the right to delete ("cancellazione") their data.',
      'requiring plain language ("linguaggio chiaro") directly opposes hidden or unreadable clauses.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un’associazione di genitori di Firenze promuove il patto "Foto sicure": prima di pubblicare immagini di minori sui social network, scuole e famiglie riflettono sul diritto alla privacy dei bambini ("sharenting"). Quale preoccupazione motiva il patto?',
    answer: 'Proteggere l’identità digitale futura dei bambini che non possono ancora scegliere',
    distractors: [
      'Impedire alle famiglie di scattare ricordi fotografici privati in casa',
      'Obbligare ogni scuola materna ad aprire profili social pubblici',
      'Aumentare la pubblicità commerciale rivolta agli alunni delle elementari',
    ],
    rationale: 'Il dibattito italiano sullo "sharenting" sensibilizza gli adulti sul fatto che pubblicare foto di minori online crea un’impronta digitale permanente senza il loro consenso consapevole.',
    wrongReasons: [
      'the pact addresses public social-media posting, not private family photo albums kept at home.',
      'cautioning against posting minors’ photos contrasts with forcing preschools onto public social networks.',
      'protecting children’s privacy opposes exposing them to targeted commercial advertising.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una rubrica tecnologica, un esperto avverte i lettori: "Quando un servizio digitale è del tutto gratuito, spesso il prezzo nascosto sono i nostri dati: meglio non abboccare senza leggere le impostazioni." Che cosa significa "non abboccare"?',
    answer: 'Non cadere ingenuamente in una trappola o offerta ingannevole',
    distractors: [
      'Accettare subito tutti i cookie pubblicitari senza controllare',
      'Acquistare attrezzatura da pesca attraverso negozi online',
      'Disinstallare gli aggiornamenti di sicurezza del proprio telefono',
    ],
    rationale: '"Abboccare" (come un pesce all’amo) in senso figurato significa farsi ingannare facilmente; l’esperto esorta i lettori a verificare le impostazioni di privacy prima di cedere dati personali.',
    wrongReasons: [
      'warning readers not to take the bait urges caution rather than blindly accepting all ad cookies.',
      'although derived from fishing, the verb is used metaphorically here for digital privacy awareness.',
      'protecting one’s data involves keeping security updates rather than uninstalling them.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un sondaggio tra utenti italiani indica che l’82% dichiara di tenere molto alla propria privacy online, ma soltanto il 19% legge le informative prima di cliccare "Accetta tutto". Che cosa rivela questo divario ("paradosso della privacy")?',
    answer: 'Servono impostazioni predefinite più tutelanti e informative brevi e leggibili',
    distractors: [
      'Quasi tutti gli italiani leggono con cura ogni pagina legale dei siti web',
      'I cittadini italiani non attribuiscono alcun valore alla riservatezza',
      'Le aziende dovrebbero rendere i testi legali ancora più lunghi e complessi',
    ],
    rationale: 'La distanza fra preoccupazione dichiarata (82%) e lettura reale (19%) mostra che testi lunghi e oscuri scoraggiano l’utente, rendendo fondamentali privacy by default e sintesi chiare.',
    wrongReasons: [
      'only 19% actually read privacy notices, disproving the idea that almost everyone reads every legal page.',
      '82% explicitly state they care deeply about online privacy rather than valuing it lightly.',
      'longer, denser legalese would worsen the gap; clear summaries and protective defaults help users act on their values.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'La Polizia Postale italiana collabora con le scuole superiori per prevenire il phishing (finte email bancarie o postali) e il furto d’identità. Perché la prevenzione scolastica è ritenuta strategica?',
    answer: 'Allena i giovani a difendersi e a proteggere anche i familiari più anziani',
    distractors: [
      'Insegna agli studenti a creare messaggi bancari falsificati',
      'Dimostra che le truffe informatiche colpiscono soltanto le banche estere',
      'Elimina completamente il bisogno di password robuste sugli account',
    ],
    rationale: 'Educare gli adolescenti alla sicurezza informatica crea una competenza civica trasversale che si diffonde spesso anche in famiglia, aiutando genitori e nonni a riconoscere link fraudolenti.',
    wrongReasons: [
      'the Postal Police teach students to detect and block phishing scams, never to create fraudulent messages.',
      'running nationwide Italian school campaigns confirms phishing actively targets local Italian users too.',
      'cybersecurity education reinforces using strong unique passwords rather than eliminating them.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa regola di un regolamento scolastico di Verona: "Durante le lezioni i telefoni restano spenti nell’apposito contenitore d’aula, salvo uso didattico concordato con il docente per ricerche o dizionari." Qual è l’approccio della scuola?',
    answer: 'Limitare le distrazioni consentendo un uso guidato a scopo didattico',
    distractors: [
      'Consentire videochiamate personali continue durante le verifiche scritte',
      'Confiscare definitivamente i cellulari fino al diploma di maturità',
      'Vietare qualunque dizionario o ricerca digitale anche con il professore',
    ],
    rationale: 'Il regolamento applica un criterio equilibrato: ridurre le interruzioni in classe proteggendo la concentrazione, ma lasciando spazio all’uso educativo mirato quando guidato dall’insegnante.',
    wrongReasons: [
      'keeping phones powered off in a classroom box directly prevents personal calls during lessons and tests.',
      'phones are stored only during class hours rather than permanently confiscated until graduation.',
      'the rule explicitly makes an exception ("salvo uso didattico concordato") for teacher-guided study tools.',
    ],
  },

  // Topic 4.4 (6 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo parere sintetico del Comitato Nazionale per la Bioetica: "Qualunque sistema diagnostico automatizzato in ospedale deve restare un ausilio trasparente: la responsabilità finale della diagnosi e della cura spetta sempre al medico." Quale principio afferma il parere?',
    answer: 'La supervisione e la responsabilità clinica restano in capo al medico umano',
    distractors: [
      'I software ospedalieri possono prescrivere terapie senza controllo medico',
      'I medici devono abbandonare ogni strumento informatico di supporto',
      'I pazienti non hanno diritto di sapere quali strumenti sono usati nella cura',
    ],
    rationale: 'Il Comitato Nazionale per la Bioetica tutela la centralità della persona e la responsabilità professionale: gli strumenti tecnologici affiancano il clinico ma non sostituiscono il giudizio etico e medico.',
    wrongReasons: [
      'the opinion explicitly assigns final diagnostic and treatment responsibility to the human physician.',
      'calling automated tools a helpful aid ("ausilio") supports transparent use rather than total rejection.',
      'insisting on transparency affirms patients’ and clinicians’ right to understand how tools are used.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un distretto meccanico dell’Emilia-Romagna, un’azienda introduce robot collaborativi per sollevare pezzi pesanti e investe contemporaneamente in corsi retribuiti per formare gli operai alla programmazione e manutenzione. Che cosa dimostra questa strategia?',
    answer: 'L’automazione responsabile tutela la salute fisica e valorizza il lavoro umano',
    distractors: [
      'I robot collaborativi comportano necessariamente il licenziamento del personale',
      'La formazione tecnica continua è inutile nelle fabbriche moderne',
      'Gli operai preferiscono sollevare carichi pericolosi senza protezioni',
    ],
    rationale: 'Abbinare robotica collaborativa (riduzione degli infortuni muscolari) e riqualificazione retribuita mostra il modello italiano di innovazione industriale incentrato sulla persona.',
    wrongReasons: [
      'retraining existing workers to program and maintain cobots avoids layoffs and upgrades skills.',
      'investing in paid training directly proves technical upskilling is vital in modern factories.',
      'offloading heavy lifting to cobots improves worker ergonomics and physical safety.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Durante un convegno a Bologna sull’etica tecnologica, una giurista afferma: "La velocità dell’innovazione non può lasciare indietro i diritti: serve una bussola etica chiara." Che cosa simboleggia la "bussola etica"?',
    answer: 'Criteri morali e giuridici stabili che orientano scelte tecnologiche giuste',
    distractors: [
      'Un nuovo sensore magnetico installato sugli smartphone di ultima generazione',
      'La decisione di fermare ogni ricerca universitaria per cinquant’anni',
      'Un software automatico che sostituisce il Parlamento e i tribunali',
    ],
    rationale: 'La metafora della "bussola etica" indica principi condivisi — dignità, trasparenza, non discriminazione — indispensabili per guidare il progresso scientifico al servizio della società.',
    wrongReasons: [
      'in a legal conference on rights and innovation, "bussola etica" is figurative rather than a phone compass sensor.',
      'guiding innovation ethically seeks responsible direction rather than halting all university research.',
      'protecting rights requires democratic laws and courts, not replacing Parliament with automated software.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Uno studio europeo rileva che un algoritmo di selezione del personale addestrato solo su assunzioni storiche squilibrate finisce per penalizzare le candidate donne in settori tecnici. Quale lezione etica ne traggono gli esperti?',
    answer: 'I sistemi automatizzati ereditano i pregiudizi dei dati se mancano audit indipendenti',
    distractors: [
      'Gli algoritmi sono sempre oggettivi e immuni da qualsiasi distorsione sociale',
      'I dati storici del passato riflettono automaticamente la perfetta parità',
      'Le aziende devono nascondere i criteri di selezione per evitare controlli',
    ],
    rationale: 'Il caso dimostra che la tecnologia non è automaticamente neutrale: senza controllo dei dati di addestramento, trasparenza e revisione umana, i pregiudizi storici rischiano di riprodursi su larga scala.',
    wrongReasons: [
      'penalizing female applicants directly disproves the myth that algorithms are automatically bias-free.',
      'the study explicitly describes historical hiring data as imbalanced ("squilibrate"), not perfectly equal.',
      'preventing discrimination requires independent audits and transparency rather than hiding selection criteria.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Italia le università e gli enti di ricerca promuovono la "scienza aperta" (open science), rendendo accessibili pubblicamente studi e banche dati finanziati dai cittadini. Quale beneficio civico sostiene questa scelta?',
    answer: 'Accresce la trasparenza scientifica, la verifica tra pari e l’accesso equo',
    distractors: [
      'Impedisce ai ricercatori di pubblicare risultati verificati con rigore',
      'Riserva le scoperte finanziate pubblicamente a pochi abbonati costosi',
      'Elimina la necessità di condurre esperimenti controllati in laboratorio',
    ],
    rationale: 'La scienza aperta consente a studiosi, medici, insegnanti e cittadini di consultare e verificare le ricerche finanziate con fondi pubblici, accelerando innovazione e fiducia nella scienza.',
    wrongReasons: [
      'open access encourages peer verification and rigorous scrutiny rather than hindering it.',
      'making publicly funded studies openly accessible removes costly paywalls rather than restricting access.',
      'sharing published data transparently complements rigorous lab experiments rather than replacing them.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la sintesi di un laboratorio scolastico di cittadinanza scientifica: "Gli studenti discutono casi concreti su consenso informato, donazione del sangue e tutela degli ecosistemi prima di redigere una carta etica di classe." Quale competenza sviluppa l’attività?',
    answer: 'Riflessione critica e responsabilità etica di fronte alle scelte scientifiche',
    distractors: [
      'Memorizzazione meccanica di formule prive di legame con la società',
      'Rifiuto di collaborare con i compagni durante le discussioni in aula',
      'Indifferenza verso la salute pubblica e la protezione dell’ambiente',
    ],
    rationale: 'Discutere casi reali di bioetica e redigere una carta condivisa allena gli studenti a collegare sapere scientifico, diritti umani e responsabilità civica.',
    wrongReasons: [
      'debating real cases of informed consent and ecology goes far beyond mechanical formula memorization.',
      'drafting a shared class charter explicitly fosters collaborative dialogue rather than refusal to cooperate.',
      'examining blood donation and ecosystem protection cultivates civic care rather than indifference.',
    ],
  },

  // Topic 4.5 (6 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa scheda storica del Museo della Geotermia di Larderello (Toscana): "Nel 1904 a Larderello fu acceso per la prima volta al mondo un impianto capace di trasformare il calore naturale del sottosuolo in energia elettrica." Quale primato ricorda il museo?',
    answer: 'La nascita mondiale dell’energia elettrica geotermica proprio in Toscana',
    distractors: [
      'L’apertura della prima centrale nucleare commerciale d’Europa nel 1904',
      'La scoperta di un giacimento di petrolio sulle vette delle Dolomiti',
      'L’abbandono delle fonti rinnovabili in Italia all’inizio del Novecento',
    ],
    rationale: 'Larderello testimonia una tradizione centenaria dell’ingegneria rinnovabile italiana: ancora oggi la geotermia toscana copre una quota rilevante del fabbisogno elettrico regionale.',
    wrongReasons: [
      'the exhibit highlights natural subterranean heat (geothermal energy), not a commercial nuclear reactor.',
      'Larderello is located in Tuscany and uses geothermal steam rather than Dolomite oil reserves.',
      'pioneering geothermal electricity in 1904 marks an early renewable breakthrough, not abandonment.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un comune del Piemonte, una scuola media, una cooperativa agricola e trenta famiglie installano pannelli solari sui tetti pubblici formando una Comunità Energetica Rinnovabile (CER). Quale doppio vantaggio ottengono?',
    answer: 'Riducono le emissioni inquinanti e condividono risparmi sulle bollette locali',
    distractors: [
      'Aumentano la dipendenza del paese dalle importazioni di carbone estero',
      'Scollegano la scuola dalla rete elettrica lasciando le aule al buio',
      'Concentrano tutti i profitti energetici in una singola multinazionale estera',
    ],
    rationale: 'Le CER coniugano sostenibilità ambientale ed equità sociale: l’energia solare prodotta in loco viene condivisa tra gli aderenti generando incentivi che alleggeriscono le bollette delle famiglie.',
    wrongReasons: [
      'local solar generation lowers fossil-fuel and coal imports rather than increasing reliance on them.',
      'renewable energy communities stay connected to the grid while sharing clean daytime solar power.',
      'CERs are grassroots local partnerships whose savings benefit participating families, schools, and cooperatives.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un ingegnere ambientale intervistato in Puglia dice: "L’agrivoltaico rialzato ci permette di prendere due piccioni con una fava: produciamo elettricità solare e facciamo ombra benefica alle colture sottostanti." Che cosa significa l’espressione idiomatica usata?',
    answer: 'Raggiungere due obiettivi utili con un’unica soluzione ben progettata',
    distractors: [
      'Danneggiare i raccolti agricoli per installare pannelli rasoterra',
      'Allontanare gli uccelli migratori dalle campagne pugliesi',
      'Scegliere l’energia solare rinunciando completamente all’agricoltura',
    ],
    rationale: '"Prendere due piccioni con una fava" significa ottenere due risultati positivi con una sola azione; l’agrivoltaico rialzato integra produzione energetica pulita e protezione idrica dei campi.',
    wrongReasons: [
      'the engineer explains that elevated solar panels shade and benefit crops rather than damaging harvests.',
      'the phrase is a common idiom for achieving two goals at once, not literally catching or chasing birds.',
      'agrivoltaics keeps farming active beneath the panels instead of abandoning agriculture.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati sulla rete elettrica italiana indicano che le fonti rinnovabili (idroelettrico, solare, eolico, geotermico) coprono oltre il 40% della produzione elettrica nazionale, ma richiedono sistemi di accumulo (batterie e pompaggi) per gestire le ore serali senza sole. Quale priorità tecnica emerge?',
    answer: 'Affiancare nuovi impianti puliti a reti moderne e accumulo energetico',
    distractors: [
      'Rinunciare al solare perché la luce del sole non è presente di notte',
      'Smantellare le centrali idroelettriche ed eoliche già operative',
      'Ignorare la stabilità della rete durante i picchi serali di consumo',
    ],
    rationale: 'I dati mostrano progressi concreti (>40% rinnovabile) e indicano chiaramente il passo ingegneristico successivo: potenziare accumuli e reti intelligenti per garantire energia pulita anche di sera.',
    wrongReasons: [
      'storage batteries and pumped hydro are designed specifically to solve nighttime intermittency rather than abandoning solar.',
      'hydropower and wind complement solar generation and remain essential pillars of the >40% renewable mix.',
      'investing in storage directly addresses evening grid stability rather than ignoring consumption peaks.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Italia il tasso di riciclo complessivo dei rifiuti (urbani e speciali) supera l’80%, tra i più alti dell’Unione Europea, sostenuto da filiere di carta, vetro, legno e acciaio riciclati. Perché questo dato è strategico per l’industria italiana?',
    answer: 'Povera di materie prime minerarie, l’Italia recupera risorse dall’economia circolare',
    distractors: [
      'L’Italia possiede giacimenti inesauribili di ferro e petrolio nel proprio sottosuolo',
      'Il riciclo industriale impedisce alle fabbriche di produrre vetro o carta',
      'La raccolta differenziata è praticata soltanto nelle isole turistiche',
    ],
    rationale: 'Proprio la scarsità storica di materie prime ha spinto l’industria italiana a eccellere nel recupero circolare di vetro, carta, legno e metalli, unendo risparmio economico e tutela ambientale.',
    wrongReasons: [
      'Italy lacks abundant domestic mineral and fossil reserves, which is why circular material recovery is vital.',
      'recycled glass, paper, and steel directly supply Italian factories rather than halting production.',
      'recycling rates above 80% reflect nationwide municipal and industrial systems across the entire country.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la descrizione di una casa ristrutturata a Bolzano secondo lo standard "CasaClima": "Isolamento termico naturale in fibra di legno, tripli vetri e ventilazione controllata abbattono del 75% i consumi per il riscaldamento invernale." Qual è il risultato principale dell’intervento?',
    answer: 'Forte risparmio energetico e comfort abitativo con minori emissioni',
    distractors: [
      'Aumento del 75% delle spese familiari per il riscaldamento domestico',
      'Demolizione dell’edificio storico per costruire un parcheggio scoperto',
      'Eliminazione di tutte le finestre rendendo le stanze completamente buie',
    ],
    rationale: 'Lo standard altoatesino "CasaClima" dimostra come la riqualificazione energetica degli edifici migliori insieme il bilancio familiare, il comfort termico e la qualità dell’aria urbana.',
    wrongReasons: [
      'the standard cuts winter heating energy use by 75% rather than raising household heating bills.',
      'it renovates and insulates an existing home rather than demolishing it for a parking lot.',
      'triple-glazed windows ("tripli vetri") keep natural daylight while preventing heat loss.',
    ],
  },

  // Topic 4.6 (6 items)
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo avviso ferroviario sulla tratta Milano-Roma: "Con oltre novanta collegamenti giornalieri in tre ore da centro a centro, il treno elettrico ad Alta Velocità ha sostituito gran parte dei voli brevi sulla stessa rotta." Quale cambiamento nella mobilità descrive il testo?',
    answer: 'Lo spostamento dei viaggiatori dall’aereo al treno elettrico veloce',
    distractors: [
      'La soppressione di tutti i treni elettrici tra Lombardia e Lazio',
      'Un tempo di percorrenza ferroviario superiore alle dodici ore',
      'La chiusura delle stazioni centrali di Milano e Roma ai passeggeri',
    ],
    rationale: 'Collegando direttamente i centri cittadini in circa tre ore, l’Alta Velocità ferroviaria italiana ha conquistato la netta maggioranza dei viaggiatori sulla direttrice Milano-Roma riducendo le emissioni di CO2.',
    wrongReasons: [
      'over ninety daily high-speed electric trains operate on the corridor rather than being canceled.',
      'the notice explicitly states a three-hour center-to-center journey, not more than twelve hours.',
      'direct downtown station access is precisely what makes high-speed rail more convenient than short flights.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Molti studenti pendolari sottolineano che mentre i treni ad Alta Velocità tra grandi metropoli sono rapidissimi, alcune linee ferroviarie regionali del Mezzogiorno e delle aree interne necessitano ancora di elettrificazione e puntualità. Quale priorità infrastrutturale emerge?',
    answer: 'Potenziare il trasporto pubblico locale per colmare il divario territoriale',
    distractors: [
      'Chiudere le linee regionali costringendo tutti i pendolari a usare l’auto',
      'Eliminare i collegamenti veloci tra Nord e Centro Italia',
      'Costruire nuovi aeroporti privati in ogni piccolo borgo montano',
    ],
    rationale: 'Una mobilità davvero equa e sostenibile richiede di affiancare all’eccellenza dell’Alta Velocità investimenti costanti nei treni regionali e negli autobus elettrici usati ogni giorno da studenti e lavoratori.',
    wrongReasons: [
      'forcing commuters into cars would worsen emissions and isolation rather than solving transit gaps.',
      'students ask to upgrade regional lines to match national standards, not dismantle existing fast trains.',
      'regional rail electrification and punctual buses serve everyday commuters far better than private village airports.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un istituto tecnico di Bergamo, una docente di meccatronica spiega: "I simulatori digitali in aula aiutano a provare senza rischi, ma poi i ragazzi devono comunque sporcarsi le mani in officina." Che cosa significa "sporcarsi le mani"?',
    answer: 'Fare esperienza pratica concreta operando direttamente sugli strumenti reali',
    distractors: [
      'Trascurare le norme di sicurezza e di igiene nel laboratorio scolastico',
      'Evitare di usare i simulatori informatici prima delle prove pratiche',
      'Svolgere soltanto esercizi teorici sul quaderno senza toccare macchinari',
    ],
    rationale: 'L’espressione "sporcarsi le mani" valorizza l’apprendimento pratico diretto: gli strumenti digitali preparano in sicurezza, ma la maestria tecnica nasce dal lavoro concreto in laboratorio.',
    wrongReasons: [
      'the idiom celebrates hands-on practical training rather than neglecting lab hygiene or safety rules.',
      'the teacher praises digital simulators as a safe preparation step before workshop practice.',
      'getting one’s hands dirty in the workshop is the exact opposite of purely theoretical notebook study.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un’indagine comunale a Bologna dopo l’introduzione di piste ciclabili protette e del limite "Città 30" in molte vie residenziali registra una diminuzione del 21% degli incidenti gravi e un aumento del 16% degli spostamenti in bicicletta. Quale conclusione è più coerente con i dati?',
    answer: 'Strade più calme e ciclabili sicure proteggono la vita e incoraggiano la bici',
    distractors: [
      'Le piste ciclabili protette hanno causato un aumento degli incidenti gravi',
      'I cittadini bolognesi hanno smesso di usare la bicicletta dopo la riforma',
      'Ridurre la velocità nelle vie residenziali non produce alcun effetto sulla sicurezza',
    ],
    rationale: 'Il calo significativo degli incidenti gravi (-21%) accompagnato dalla crescita della mobilità ciclabile (+16%) conferma che moderare la velocità urbana rende le strade più sicure per pedoni, ciclisti e automobilisti.',
    wrongReasons: [
      'serious crashes fell by 21% after the measures rather than rising.',
      'cycling trips increased by 16%, disproving any claim that residents stopped biking.',
      'a 21% drop in serious collisions is strong evidence of improved road safety.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In numerose università italiane, i corsi ibridi e le registrazioni sottotitolate delle lezioni aiutano studenti lavoratori, pendolari di lunga distanza e studenti con disabilità uditiva. Quale principio educativo riflette questa scelta?',
    answer: 'Usare la tecnologia per ampliare l’inclusione e il diritto allo studio',
    distractors: [
      'Eliminare completamente la vita universitaria nei campus e nelle biblioteche',
      'Impedire agli studenti lavoratori di sostenere gli esami di laurea',
      'Ridurre l’accessibilità dei materiali didattici per gli studenti sordi',
    ],
    rationale: 'Affiancare sottotitoli accurati e accesso flessibile alle lezioni in presenza applica i principi della progettazione universale, rimuovendo ostacoli pratici per studenti con esigenze diverse.',
    wrongReasons: [
      'hybrid options complement on-campus life rather than shutting down libraries or in-person study.',
      'recorded and captioned classes specifically help working students stay on track to graduate.',
      'captioned recordings directly expand—rather than reduce—accessibility for deaf and hard-of-hearing learners.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il comunicato di una rete di scuole di montagna nelle Dolomiti: "Grazie alla lavagna condivisa e ai laboratori in videoconferenza, le piccole pluriclassi di tre valli diverse lavorano insieme su progetti di scienze e lingue straniere." Quale problema risolve la tecnologia qui?',
    answer: 'Supera l’isolamento geografico unendo studenti di piccoli paesi alpini',
    distractors: [
      'Chiude tutte le scuole dei villaggi alpini trasferendo i bambini in metropoli',
      'Elimina gli insegnanti di lingue straniere dalle valli dolomitiche',
      'Vieta agli alunni di svolgere esperimenti scientifici collaborativi',
    ],
    rationale: 'Le reti scolastiche digitali di montagna (Piccole Scuole INDIRE) consentono ai presidi educativi dei piccoli borghi di restare aperti offrendo ai ragazzi scambi ricchi con coetanei di altre valli.',
    wrongReasons: [
      'connecting small mountain schools keeps village classrooms open instead of closing them.',
      'videoconferenced projects specifically strengthen science and foreign-language learning across valleys.',
      'the notice highlights collaborative science projects rather than banning experiments.',
    ],
  },
];

module.exports = { APITL_ITEMS_U3_U4 };

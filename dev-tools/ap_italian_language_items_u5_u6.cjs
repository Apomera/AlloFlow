#!/usr/bin/env node
'use strict';

// 73 original, text-accessible UTF-8 Italian AP Italian Language & Culture items:
// Unit 5 (Factors That Impact the Quality of Life, 5.1-5.6): 36 items [6, 6, 6, 6, 6, 6]
// Unit 6 (Environmental, Political, and Societal Challenges, 6.1-6.6): 37 items [7, 6, 6, 6, 6, 6]

const APITL_ITEMS_U5_U6 = [
  // ===================== UNIT 5: FACTORS IMPACTING QUALITY OF LIFE (36 items) =====================
  // Topic 5.1 (6 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo estratto da un accordo aziendale di Milano: "I dipendenti in lavoro agile hanno pieno diritto alla disconnessione dalle 18:30 alle 8:30 e nei fine settimana, senza obbligo di rispondere a e-mail o messaggi." Quale tutela stabilisce l’accordo?',
    answer: 'Confini orari chiari che proteggono il riposo e la vita privata',
    distractors: [
      'Reperibilità obbligatoria ventiquattr’ore su ventiquattro da casa',
      'Divieto di utilizzare il lavoro agile per chi ha figli piccoli',
      'Riduzione dello stipendio per chi non legge le e-mail la domenica',
    ],
    rationale: 'Il diritto alla disconnessione tutela salute mentale, riposo notturno e tempo familiare, evitando che la flessibilità dello smart working si trasformi in lavoro continuo senza pause.',
    wrongReasons: [
      'the policy explicitly protects employees from answering messages after 6:30 p.m. and on weekends.',
      'the agreement safeguards work-life balance for remote workers rather than excluding parents.',
      'confirming zero obligation to answer on weekends rules out pay penalties for resting.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In quasi ogni città e paese italiano, verso le sei o le sette di sera, famiglie, anziani e ragazzi camminano senza fretta lungo il corso principale chiacchierando e fermandosi in piazza ("la passeggiata"). Quale valore culturale esprime questa abitudine?',
    answer: 'Il tempo condiviso e le relazioni sociali nello spazio pubblico gratuito',
    distractors: [
      'Una gara atletica cronometrata obbligatoria per tutti i residenti',
      'L’obbligo di acquistare beni costosi ogni volta che si esce di casa',
      'L’abitudine di evitare qualsiasi conversazione con vicini e conoscenti',
    ],
    rationale: 'La passeggiata serale riflette l’importanza attribuita nella cultura italiana al benessere relazionale quotidiano: incontrarsi, salutarsi e sentirsi parte viva della propria comunità senza spendere denaro.',
    wrongReasons: [
      'the passeggiata is a leisurely unhurried stroll ("senza fretta"), not a timed athletic race.',
      'walking and greeting neighbors in the piazza is a free social custom that requires no spending.',
      'stopping to chat with neighbors and friends is the very essence of the evening stroll.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un collega di Torino racconta dopo una settimana intensa: "Venerdì sera ho finalmente staccato la spina e sono andato a camminare in collina con gli amici." Che cosa significa l’espressione "staccare la spina"?',
    answer: 'Prendersi una pausa rigenerante dagli impegni e dallo stress lavorativo',
    distractors: [
      'Provocare volontariamente un blackout elettrico in tutto l’ufficio',
      'Lavorare tutta la notte sul computer portatile senza pausa',
      'Licenziarsi improvvisamente dal proprio lavoro senza preavviso',
    ],
    rationale: '"Staccare la spina" è una locuzione idiomatica molto diffusa che indica scollegarsi temporaneamente dal lavoro e dalle preoccupazioni quotidiane per recuperare energie fisiche e mentali.',
    wrongReasons: [
      'unplugging is a figurative idiom for resting and recharging, not literally cutting office power.',
      'hiking in the hills with friends contrasts directly with working all night on a laptop.',
      'taking a restorative weekend break does not mean quitting one’s job.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un rapporto sindacale rileva che il lavoro agile in Italia interessa quasi il 45% dei lavoratori di grandi imprese di servizi, ma meno del 6% degli addetti di sanità, ristorazione e manifattura. Quale considerazione di equità suggeriscono questi numeri?',
    answer: 'Occorrono misure diverse — come turni sostenibili e asili — per chi lavora in presenza',
    distractors: [
      'Quasi tutti i camerieri e gli infermieri italiani lavorano oggi da casa',
      'Il lavoro agile garantisce da solo identica flessibilità a ogni mestiere',
      'Le grandi imprese di servizi non permettono mai il lavoro da remoto',
    ],
    rationale: 'Il divario tra 45% e <6% dimostra che la conciliazione vita-lavoro non può affidarsi solo allo smart working: chi svolge mestieri essenziali in presenza ha bisogno di orari certi, trasporti e servizi familiari.',
    wrongReasons: [
      'under 6% remote work in healthcare, hospitality, and manufacturing shows those workers operate almost entirely on-site.',
      'the huge 45% versus <6% gap proves remote flexibility is unevenly distributed across occupations.',
      '45% adoption in large service firms confirms they widely permit remote work.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Italia il rito mattutino del caffè al bar dura spesso pochi minuti in piedi al banco, accompagnato da un saluto cordiale al barista e una breve battuta con i vicini. Che cosa rappresenta il bar di quartiere nella vita quotidiana?',
    answer: 'Un punto d’incontro accessibile che rafforza la familiarità nel quartiere',
    distractors: [
      'Un locale notturno riservato soltanto ai turisti stranieri di passaggio',
      'Un ristorante formale dove la colazione richiede sempre tre ore',
      'Un ufficio silenzioso in cui è vietato scambiare saluti con gli altri',
    ],
    rationale: 'Il bar italiano è una piccola piazza coperta aperta fin dall’alba: offre caffè a prezzi contenuti al banco, giornali e brevi scambi umani che creano tessuto sociale nel rione.',
    wrongReasons: [
      'neighborhood Italian bars open early in the morning for local regulars rather than only nighttime tourists.',
      'having a quick espresso standing at the counter takes just minutes, not a three-hour formal meal.',
      'friendly greetings with the barista and neighbors make the bar lively and social rather than silent.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il sondaggio di una rivista di lavoro: "Per il 71% dei giovani laureati italiani la qualità della vita — tempo libero, clima sereno in azienda e crescita formativa — conta quanto lo stipendio nella scelta di un impiego." Quale priorità emerge tra i giovani?',
    answer: 'La ricerca di un equilibrio sano tra retribuzione, benessere e formazione',
    distractors: [
      'Il disinteresse totale verso la crescita professionale sul lavoro',
      'La preferenza per orari massacranti senza ferie né tempo libero',
      'Il rifiuto di ricevere uno stipendio adeguato alle proprie competenze',
    ],
    rationale: 'I nuovi ingressi nel mercato del lavoro italiano attribuiscono grande valore sia a retribuzioni dignitose sia a ambienti rispettosi, apprendimento continuo ed equilibrio con la vita personale.',
    wrongReasons: [
      'professional training ("crescita formativa") is explicitly cited as a key factor alongside well-being.',
      'valuing free time and a healthy workplace directly opposes exhausting schedules with no rest.',
      'saying quality of life counts as much as pay ("quanto lo stipendio") confirms fair pay still matters.',
    ],
  },

  // Topic 5.2 (6 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la notizia del Comune di Padova: "La nuova piazza pedonale davanti alla scuola elementare elimina le auto in sosta, aggiunge panchine ombreggiate, alberi e una fontanella pubblica per bambini e anziani." Quale miglioramento urbano realizza l’intervento?',
    answer: 'Restituisce spazio sicuro, verde e conviviale ai pedoni del quartiere',
    distractors: [
      'Aumenta il traffico automobilistico davanti all’ingresso della scuola',
      'Elimina le panchine pubbliche per costruire un parcheggio multipiano',
      'Vieta l’accesso alla piazza ai bambini e agli anziani del quartiere',
    ],
    rationale: 'Le "piazze scolastiche" pedonalizzate migliorano la sicurezza stradale all’uscita da scuola, riducono le isole di calore con gli alberi e creano luoghi di incontro gratuiti per tutte le età.',
    wrongReasons: [
      'removing parked cars makes the plaza pedestrian-only rather than increasing vehicle traffic.',
      'the project adds shaded benches and trees instead of building a multi-story parking garage.',
      'the benches and public water fountain are designed specifically to welcome children and seniors.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Diversi borghi storici siciliani e sardi promuovono iniziative di "case a 1 euro", chiedendo però all’acquirente di presentare entro un anno un progetto di ristrutturazione rispettoso dell’architettura locale. Qual è il vero scopo del comune?',
    answer: 'Recuperare edifici abbandonati e riportare vita nei centri storici spopolati',
    distractors: [
      'Regalare ville moderne già arredate pronte da abitare senza lavori',
      'Consentire la demolizione dei borghi antichi per aprire grandi fabbriche',
      'Scorrere rapidamente i turisti impedendo loro di stabilirsi nel borgo',
    ],
    rationale: 'Il prezzo simbolico di un euro è legato a un impegno concreto di restauro: serve a salvare case antiche dal degrado, sostenere muratori e artigiani locali e rivitalizzare il borgo.',
    wrongReasons: [
      'buyers must invest in structural renovation rather than receiving turnkey modern luxury villas.',
      'municipalities require respecting historic architecture rather than demolishing villages for factories.',
      'the projects specifically aim to attract long-term residents and part-time inhabitants who revitalize the town.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un rapporto sugli alloggi studenteschi mostra che in cinque grandi città universitarie italiane il prezzo medio di una stanza singola è salito del 28% in quattro anni, mentre i posti letto in studentati pubblici coprono meno del 15% della domanda. Quale rischio evidenziano i dati?',
    answer: 'Il caro affitti rischia di limitare il diritto allo studio per gli studenti fuori sede',
    distractors: [
      'Gli studentati pubblici coprono ormai il 100% delle richieste abitative',
      'Gli affitti nelle città universitarie sono calati drasticamente negli ultimi anni',
      'Nessuno studente italiano si trasferisce fuori regione per frequentare l’università',
    ],
    rationale: 'L’aumento del 28% degli affitti privati combinato alla scarsa offerta di residenze pubbliche (<15%) rende difficile agli studenti di famiglie non abbienti studiare nei grandi atenei, motivando le richieste di più studentati pubblici.',
    wrongReasons: [
      'public dormitories cover under 15% of demand, far short of 100% coverage.',
      'single-room rents climbed 28% over four years rather than falling.',
      'strong unmet demand for out-of-town housing proves many students relocate across regions for university.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un reportage sui mercati rionali di Roma e Palermo, l’autrice scrive: "Il mercato di quartiere non è solo un luogo dove fare la spesa, è il cuore pulsante della comunità." Che cosa evoca l’espressione "il cuore pulsante"?',
    answer: 'Un centro vitale di energia sociale, dialogo e identità del rione',
    distractors: [
      'Un reparto ospedaliero situato all’interno del mercato rionale',
      'Una piazza silenziosa chiusa al commercio alimentare locale',
      'Un magazzino automatizzato privo di venditori o contatti umani',
    ],
    rationale: 'Definire il mercato rionale "il cuore pulsante" esprime la vitalità umana, le voci, i consigli sulle stagioni e la rete di relazioni quotidiane che tengono vivo il quartiere.',
    wrongReasons: [
      '"cuore pulsante" (beating heart) is a metaphor for lively civic vitality, not a hospital cardiology ward.',
      'neighborhood food markets are bustling centers of local trade rather than quiet closed squares.',
      'the phrase celebrates personal interaction with stallholders rather than an automated warehouse.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'L’albergo diffuso — modello di ospitalità ideato in Friuli dopo il terremoto del 1976 — ospita i viaggiatori in camere ricavate in case storiche esistenti sparse nel borgo anziché costruire un nuovo grande hotel. Quale vantaggio offre?',
    answer: 'Valorizza le case storiche esistenti distribuendo benefici alle botteghe del borgo',
    distractors: [
      'Richiede di cementificare terreni agricoli incontaminati fuori dal paese',
      'Isola i visitatori in un complesso chiuso lontano dagli abitanti locali',
      'Sostituisce le piazze storiche con grattacieli alberghieri uniformi',
    ],
    rationale: 'L’albergo diffuso nasce come modello tutto italiano di turismo sostenibile: recupera il patrimonio edilizio esistente e permette agli ospiti di vivere la quotidianità autentica del paese.',
    wrongReasons: [
      'it reuses existing historic village homes instead of paving over untouched farmland.',
      'placing guest rooms throughout the village encourages daily interaction with residents and local shops.',
      'preserving traditional stone buildings directly avoids erecting uniform high-rise hotels.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo avviso di un orto urbano condiviso a Bologna: "Sessanta parcelle coltivate da famiglie, scuole e anziani lungo il parco fluviale, con raccolta dell’acqua piovana e scambio libero di semi locali." Quali benefici combina il progetto?',
    answer: 'Educazione ambientale, cibo sano e socialità tra vicini di quartiere',
    distractors: [
      'Edificazione di un centro commerciale privato lungo il parco fluviale',
      'Uso intensivo di plastica monouso e spreco di acqua potabile',
      'Divieto per le scuole elementari di partecipare alle attività nel verde',
    ],
    rationale: 'Gli orti urbani italiani rigenerano aree verdi pubbliche unendo autoproduzione sostenibile (raccolta piovana, semi locali), didattica scolastica e amicizia tra vicini.',
    wrongReasons: [
      'community garden plots preserve green park space rather than building a private mall.',
      'rainwater harvesting and seed sharing promote conservation rather than waste.',
      'schools are explicitly listed among the active participants cultivating the garden plots.',
    ],
  },

  // Topic 5.3 (6 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa pagina informativa dell’Università di Bologna (fondata nel 1088): "Le tasse universitarie sono calcolate in modo progressivo sull’indicatore ISEE della famiglia, con esonero totale per le fasce di reddito più basse e borse regionali." Su quale principio si basa il sistema?',
    answer: 'Garantire l’accesso agli studi superiori anche a chi ha redditi modesti',
    distractors: [
      'Far pagare la stessa retta elevatissima a tutte le famiglie senza eccezioni',
      'Riservare l’iscrizione universitaria soltanto ai discendenti dei fondatori',
      'Eliminare completamente le borse di studio regionali per gli studenti meritevoli',
    ],
    rationale: 'Il sistema universitario pubblico italiano applica la progressività fiscale (ISEE) e la "no-tax area" in attuazione dell’Articolo 34 della Costituzione sul diritto allo studio dei capaci e meritevoli.',
    wrongReasons: [
      'tuition is scaled progressively to family income with full waivers for lower brackets, not a flat steep fee.',
      'public universities are open to all qualified students regardless of family lineage.',
      'regional scholarships are explicitly included to reinforce equitable university access.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Italia gli ITS Academy (Istituti Tecnologici Superiori, percorsi biennali post-diploma progettati insieme alle imprese) registrano tassi di occupazione superiori all’85% entro un anno dal diploma. Perché stanno guadagnando popolarità?',
    answer: 'Offrono formazione tecnica avanzata strettamente collegata al lavoro reale',
    distractors: [
      'Richiedono dieci anni di studi puramente teorici senza alcun tirocinio',
      'Sostituiscono per legge tutte le facoltà di medicina e giurisprudenza',
      'Garantiscono l’esenzione da ogni laboratorio pratico o stage aziendale',
    ],
    rationale: 'Gli ITS Academy rispondono alla forte domanda delle imprese italiane di tecnici specializzati in energie verdi, meccatronica, informatica e agroalimentare, affiancando una valida alternativa all’università tradizionale.',
    wrongReasons: [
      'ITS programs are focused two-year applied pathways co-designed with companies, not decade-long theoretical degrees.',
      'they complement university faculties like medicine and law rather than replacing them.',
      'hands-on labs and company internships are central pillars of ITS Academy training.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un’intervista a una ricercatrice biomedica rientrata a Padova dopo cinque anni all’estero titola: "Dal cervello in fuga al cervello in circolazione: tornare con nuove idee per i laboratori italiani." Che cosa suggerisce la parola "circolazione"?',
    answer: 'Uno scambio bidirezionale in cui chi fa esperienza all’estero può anche rientrare',
    distractors: [
      'L’obbligo di vietare ai ricercatori italiani ogni viaggio scientifico estero',
      'La partenza definitiva e senza ritorno di tutti gli studenti universitari',
      'La chiusura dei laboratori biomedici di Padova per mancanza di fondi',
    ],
    rationale: 'Passare da "fuga" (perdita a senso unico) a "circolazione dei cervelli" indica una mobilità sana in cui i ricercatori italiani si formano nel mondo ma trovano poi condizioni attrattive per rientrare e accogliere colleghi stranieri.',
    wrongReasons: [
      'circulation encourages international exchange rather than banning scientific travel abroad.',
      'unlike one-way brain drain, circulation highlights returning with new ideas to enrich Italian labs.',
      'the headline celebrates bringing fresh expertise back into Padua’s active laboratories.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un dossier sull’istruzione evidenzia che l’Italia forma eccellenti ingegneri e ricercatori ma investe in ricerca e sviluppo una quota di PIL inferiore alla media dei principali partner UE. Quale conseguenza economica diretta contribuisce a spiegare questo divario?',
    answer: 'La partenza di molti giovani laureati verso Paesi con più fondi e carriere rapide',
    distractors: [
      'La scarsa preparazione scientifica delle università pubbliche italiane',
      'L’eccesso di posti di lavoro stabili e ben pagati nella ricerca accademica',
      'Il rifiuto delle aziende estere di assumere ingegneri formati in Italia',
    ],
    rationale: 'Il paradosso italiano consiste in un’ottima formazione universitaria pubblica abbinata a minori investimenti in ricerca e salari d’ingresso più bassi, spingendo molti talenti verso l’estero.',
    wrongReasons: [
      'the dossier explicitly praises Italy for training excellent engineers and researchers.',
      'lower R&D spending limits rather than creates an excess of stable, well-paid academic positions.',
      'high demand abroad for Italian-trained engineers is precisely what fuels graduate emigration.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una caratteristica nota dell’università italiana è l’ampio ricorso agli esami orali individuali davanti al professore, spesso aperti all’ascolto degli altri studenti. Quale abilità allena in particolare questa tradizione?',
    answer: 'La capacità di argomentare a voce con chiarezza e prontezza critica',
    distractors: [
      'L’abitudine di evitare qualsiasi esposizione parlata davanti a un pubblico',
      'La compilazione esclusiva di moduli anonimi a risposta multipla',
      'L’impossibilità per gli studenti di dialogare con i propri docenti',
    ],
    rationale: 'Gli esami orali pubblici abituano gli studenti universitari italiani a strutturare un discorso coerente, rispondere a domande impreviste e sostenere le proprie tesi con precisione terminologica.',
    wrongReasons: [
      'public oral exams train spoken poise rather than avoiding public speaking.',
      'oral questioning contrasts directly with relying solely on anonymous multiple-choice forms.',
      'one-on-one academic dialogue with professors is the defining feature of the Italian oral exam.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi l’annuncio di un centro per l’impiego di Bari: "Nuovi bandi di apprendistato retribuito in energie rinnovabili, restauro e cucina regionale per giovani diplomati con tutor aziendale dedicato." Che cosa offre il programma?',
    answer: 'Inserimento lavorativo retribuito abbinato a formazione pratica guidata',
    distractors: [
      'Lavoro volontario non pagato privo di qualsiasi guida formativa',
      'Sostituzione dell’apprendistato con conferenze teoriche di un solo giorno',
      'Esclusione dei settori artigianali e verdi dalle opportunità locali',
    ],
    rationale: 'L’apprendistato professionalizzante retribuito con tutor aiuta i giovani diplomati a passare dalla scuola al lavoro dignitoso acquisendo competenze richieste dal territorio.',
    wrongReasons: [
      'the notice explicitly announces paid apprenticeships ("apprendistato retribuito") with a dedicated workplace tutor.',
      'guided workplace training with a mentor goes far beyond a single-day theoretical lecture.',
      'renewables, restoration, and regional cuisine explicitly center green and artisanal sectors.',
    ],
  },

  // Topic 5.4 (6 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa scheda museale di Pollica (Cilento), capitale della Dieta Mediterranea UNESCO: "Non è solo un elenco di alimenti — olio d’oliva, legumi, verdura di stagione, cereali — ma uno stile di vita fondato su stagionalità, moderazione e convivialità." Come definisce il testo la Dieta Mediterranea?',
    answer: 'Un modello nutrizionale equilibrato unito a ritmi sociali condivisi',
    distractors: [
      'Un regime restrittivo che vieta completamente l’olio d’oliva e i legumi',
      'Un consumo giornaliero di piatti rapidi confezionati davanti allo schermo',
      'Una dieta ideata esclusivamente per gli atleti olimpici professionisti',
    ],
    rationale: 'L’UNESCO ha riconosciuto la Dieta Mediterranea come patrimonio culturale immateriale proprio perché unisce biodiversità agricola stagionale, salute preventiva e il valore sociale del mangiare insieme.',
    wrongReasons: [
      'olive oil, legumes, and seasonal produce are core staples of the diet rather than prohibited foods.',
      'convivial shared meals and seasonality directly contrast with rushed packaged meals in front of screens.',
      'it is an everyday community lifestyle practiced across all ages, not exclusively for Olympic athletes.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Fondato a Bra (Piemonte) nel 1986 in risposta all’avanzata del fast food omologato, il movimento Slow Food promuove cibo "buono, pulito e giusto". Che cosa indica l’aggettivo "giusto" in questo motto?',
    answer: 'Compensi dignitosi e condizioni eque per gli agricoltori e i lavoratori',
    distractors: [
      'Un prezzo talmente basso da costringere i contadini a lavorare in perdita',
      'L’imposizione di un’unica ricetta industriale uguale in tutto il mondo',
      'La vendita dei prodotti agricoli soltanto nei grandi aeroporti',
    ],
    rationale: 'Nel triangolo etico di Slow Food, "buono" indica sapore e cultura, "pulito" rispetto per l’ambiente e la biodiversità, e "giusto" giustizia sociale e remunerazione equa per chi coltiva la terra.',
    wrongReasons: [
      'fair compensation directly opposes pushing prices so low that farmers cannot earn a decent livelihood.',
      'Slow Food champions local biodiversity ("Arca del Gusto") against standardized global recipes.',
      'it promotes local farmers’ markets ("Mercati della Terra") and direct community links, not airport-only sales.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una cucina di famiglia a Parma, la nonna assaggia il sugo e dice: "Con i pomodori di stagione e il basilico fresco non c’è paragone!" Che cosa esprime l’espressione "non c’è paragone"?',
    answer: 'La netta superiorità qualitativa degli ingredienti freschi di stagione',
    distractors: [
      'Il fatto che i pomodori freschi e quelli fuori stagione abbiano gusto identico',
      'Il rifiuto di usare il basilico nei piatti tradizionali italiani',
      'La decisione di non cucinare più sughi fatti in casa',
    ],
    rationale: '"Non c’è paragone" sottolinea una differenza qualitativa schiacciante: nella cultura gastronomica italiana la stagionalità degli ingredienti è il primo segreto del gusto e della sostenibilità.',
    wrongReasons: [
      'saying there is no comparison stresses a dramatic taste difference rather than identical flavor.',
      'the grandmother praises fresh basil and seasonal tomatoes together rather than rejecting basil.',
      'tasting her homemade sauce with delight celebrates home cooking rather than abandoning it.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un’indagine nutrizionale nazionale rileva che le mense scolastiche pubbliche in Emilia-Romagna e Toscana servono oltre l’80% di prodotti biologici e a km 0, ma il consumo domestico di cibi ultraprocessati tra i ragazzi è cresciuto per mancanza di tempo dei genitori. Che cosa mette in luce il confronto?',
    answer: 'Le mense pubbliche aiutano la salute, ma i ritmi lavorativi sfidano la cucina domestica',
    distractors: [
      'Le mense scolastiche italiane offrono soltanto merendine industriali confezionate',
      'I bambini italiani non mangiano più alcun prodotto biologico durante la scuola',
      'Le abitudini alimentari familiari sono completamente indipendenti dal tempo di lavoro',
    ],
    rationale: 'Il contrasto mostra un punto di forza (mense pubbliche educative e biologiche) e una fragilità contemporanea (pressione del tempo lavorativo sulle cene domestiche), superando visioni semplicistiche.',
    wrongReasons: [
      'serving over 80% organic and locally sourced meals directly disproves the idea of snack-only cafeterias.',
      'high organic percentages in school cafeterias prove children actively receive organic food at school.',
      'the survey explicitly connects rising processed-food use at home to parents’ time constraints.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'L’Italia detiene il primato europeo per numero di prodotti agroalimentari certificati DOP e IGP (oltre 850 tra cibi e vini). Perché i produttori combattono attivamente il fenomeno dell’"Italian sounding" all’estero?',
    answer: 'Le imitazioni ingannano i consumatori danneggiando i territori autentici',
    distractors: [
      'I produttori italiani vogliono impedire l’esportazione dei propri formaggi',
      'I marchi DOP non hanno alcun requisito di origine geografica',
      'I consumatori esteri non sono interessati alla qualità alimentare italiana',
    ],
    rationale: 'L’"Italian sounding" (etichette che evocano l’Italia per prodotti fabbricati altrove senza disciplinare) sottrae valore agli agricoltori autentici e confonde chi cerca la vera qualità DOP/IGP.',
    wrongReasons: [
      'Italian consortia eagerly export authentic DOP/IGP foods while fighting misleading knockoffs.',
      'strict verified geographic origin and production rules are the exact foundation of DOP certification.',
      'widespread imitation exists precisely because global consumers strongly value Italian culinary quality.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il cartello di un mercato contadino di Verona: "Frutta e verdura a km 0 raccolte stamattina entro 30 chilometri dalla città: meno trasporti, più freschezza e giusto reddito per le aziende agricole." Quale vantaggio NON compare sul cartello?',
    answer: 'Spedizione aerea intercontinentale con conservazione prolungata per mesi',
    distractors: [
      'Riduzione delle emissioni legate ai lunghi trasporti su gomma',
      'Maggiore freschezza stagionale dei prodotti appena raccolti',
      'Sostegno economico diretto alle aziende agricole della provincia',
    ],
    rationale: 'La filiera corta a chilometro zero elimina proprio i lunghi trasporti intercontinentali e la conservazione prolungata, puntando su raccolta di giornata, freschezza e reddito equo locale.',
    wrongReasons: [
      'fewer transport miles ("meno trasporti") is explicitly listed as a key benefit on the market sign.',
      'harvesting produce the very same morning ("più freschezza") is highlighted on the sign.',
      'fair income for local farms ("giusto reddito per le aziende agricole") is directly stated.',
    ],
  },

  // Topic 5.5 (6 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il volantino del Club Alpino Italiano (CAI) di Bergamo: "Domenica escursione gratuita su sentiero facile per famiglie con guida ambientale: impariamo a riconoscere flora alpina e a lasciare la montagna pulita." Quale spirito promuove il CAI?',
    answer: 'Escursionismo accessibile unito al rispetto educativo della natura',
    distractors: [
      'Gare motociclistiche ad alta velocità lungo i sentieri protetti',
      'Escursioni riservate unicamente ad alpinisti estremi professionisti',
      'Abbandono dei rifiuti lungo i rifugi montani durante l’estate',
    ],
    rationale: 'Fondato a Torino nel 1863, il Club Alpino Italiano mantiene migliaia di chilometri di sentieri e promuove una frequentazione sicura, inclusiva ed ecologicamente responsabile della montagna.',
    wrongReasons: [
      'walking on a family trail with a nature guide is the opposite of high-speed motorcycle racing.',
      'the flyer explicitly invites families onto an easy trail ("sentiero facile per famiglie"), not extreme mountaineers only.',
      'learning to leave the mountain clean directly opposes littering near alpine huts.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Negli ultimi anni le nazionali italiane femminili di pallavolo, nuoto, scherma e tennis hanno conquistato medaglie olimpiche e mondiali storiche, facendo crescere fortemente le iscrizioni giovanili. Quale effetto culturale producono questi successi?',
    answer: 'Allargano la cultura sportiva italiana oltre il calcio rafforzando la parità',
    distractors: [
      'Riducono l’interesse delle ragazze italiane verso le società sportive',
      'Dimostrano che in Italia si pratica soltanto uno sport agonistico',
      'Impediscono ai comuni di investire in piscine e palestre pubbliche',
    ],
    rationale: 'I trionfi multisportivi italiani — spesso guidati da campionesse ammirate — ampliano gli orizzonti sportivi di bambine e bambini e rafforzano il riconoscimento dello sport femminile.',
    wrongReasons: [
      'the prompt explicitly states youth club enrollments rose sharply following these victories.',
      'medals in volleyball, swimming, fencing, and tennis prove Italy excels across many sports beyond soccer.',
      'growing youth participation encourages municipalities to maintain and expand public gyms and pools.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Dopo la partita di pallavolo di quartiere, l’allenatrice dice alla squadra: "Avete perso il primo set ma non avete mai gettato la spugna: questo è il vero spirito di squadra!" Che cosa loda con "non gettare la spugna"?',
    answer: 'La tenacia nel continuare a impegnarsi senza arrendersi alle difficoltà',
    distractors: [
      'La scelta di abbandonare il campo dopo il primo errore tecnico',
      'La decisione di litigare con l’arbitro a fine partita',
      'L’abitudine di dimenticare l’attrezzatura sportiva negli spogliatoi',
    ],
    rationale: '"Gettare la spugna" (espressione nata dal pugilato) significa arrendersi; lodare chi non getta la spugna valorizza resilienza, impegno collettivo e sportività.',
    wrongReasons: [
      'refusing to throw in the towel means persisting rather than walking off the court after a setback.',
      'true team spirit praises perseverance and sportsmanship, not arguing with referees.',
      'the idiom is metaphorical for never giving up, unrelated to literally leaving gear behind.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati ISTAT mostrano che la pratica sportiva continuativa dei minori raggiunge il 62% nelle famiglie con reddito alto ma scende al 34% in quelle con difficoltà economiche. Quale politica comunale affronta direttamente questa disparità?',
    answer: 'Voucher sportivi comunali e accesso gratuito a campi e palestre di quartiere',
    distractors: [
      'Aumentare le rette mensili delle società sportive dilettantistiche',
      'Chiudere i parchi attrezzati gratuiti nei quartieri popolari',
      'Limitare i corsi di nuoto e pallavolo soltanto ai club privati esclusivi',
    ],
    rationale: 'Un divario di 28 punti legato al reddito dimostra che il costo delle quote e delle attrezzature esclude molti ragazzi; voucher comunali e impianti pubblici gratuiti tutelano il diritto allo sport.',
    wrongReasons: [
      'raising monthly club fees would widen rather than narrow the 28-point income gap.',
      'closing free neighborhood parks would remove low-cost exercise options for lower-income families.',
      'restricting sports to exclusive private clubs would deepen socioeconomic exclusion.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Dalla Via Francigena alle ciclovie lungo il Po e l’Adriatico, il "turismo lento" a piedi e in bicicletta attira sempre più viaggiatori italiani ed europei. Perché questo stile di svago valorizza la qualità della vita?',
    answer: 'Unisce salute fisica, scoperta dei piccoli borghi e basso impatto ecologico',
    distractors: [
      'Impone spostamenti frettolosi in aereo fra sole metropoli congestionate',
      'Esclude qualsiasi contatto con la gastronomia e i paesaggi rurali',
      'Aumenta l’inquinamento acustico nei parchi naturali protetti',
    ],
    rationale: 'Cammini storici e ciclovie promuovono benessere psicofisico, turismo sostenibile a basse emissioni e reddito diffuso per ostelli, trattorie e botteghe dei paesi lontani dalle rotte di massa.',
    wrongReasons: [
      'slow travel on foot and by bicycle explicitly moves away from rushed flights between congested hubs.',
      'routes like the Via Francigena celebrate rural landscapes and regional food traditions.',
      'walking and cycling produce zero exhaust and minimal noise in protected natural areas.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il programma estivo di un comune costiero della Sardegna: "Spiagge accessibili a tutti: passerelle fino al mare, sedie anfibie gratuite e personale formato per garantire bagni sicuri alle persone con disabilità motoria." Che cosa garantisce il servizio?',
    answer: 'Il pieno diritto allo svago balneare inclusivo senza barriere architettoniche',
    distractors: [
      'L’ingresso a pagamento elevato riservato ai soli residenti del comune',
      'La chiusura delle spiagge libere durante i mesi di luglio e agosto',
      'L’eliminazione delle passerelle in legno lungo tutto il litorale',
    ],
    rationale: 'Spiagge attrezzate con passerelle e sedie anfibie gratuite traducono il principio di inclusione in qualità della vita concreta per persone con disabilità, famiglie e anziani.',
    wrongReasons: [
      'amphibious beach chairs and accessible boardwalks are explicitly provided free ("gratuite") to ensure inclusion.',
      'the program expands safe public beach access during summer rather than closing free beaches.',
      'installing boardwalks all the way to the water is the core feature of the accessibility initiative.',
    ],
  },

  // Topic 5.6 (6 items)
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve profilo economico: "Oltre il 95% delle imprese italiane è costituito da micro, piccole e medie imprese (PMI), spesso a conduzione familiare, organizzate in distretti specializzati come la ceramica di Sassuolo o l’occhialeria del Bellunese." Come è strutturata l’economia italiana?',
    answer: 'Su una rete diffusa di PMI territoriali altamente specializzate',
    distractors: [
      'Esclusivamente su tre grandi multinazionali statali senza aziende familiari',
      'Sulla sola vendita di biglietti museali priva di attività manifatturiere',
      'Sull’assenza completa di esportazioni tecnologiche o artigianali',
    ],
    rationale: 'I distretti industriali di PMI rappresentano un tratto distintivo dell’economia italiana: filiere locali di imprese agili che combinano tradizione manifatturiera e innovazione da esportazione.',
    wrongReasons: [
      'over 95% micro, small, and medium family-rooted businesses directly refutes a three-multinational model.',
      'ceramics in Sassuolo and eyewear in Belluno highlight Italy’s powerhouse manufacturing base beyond tourism.',
      'specialized industrial districts are major drivers of Italian global exports.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Sicilia, Calabria e Campania, giovani agricoltori riuniti in cooperative coltivano pasta, olio e agrumi biologici su terreni confiscati alle mafie e assegnati per uso sociale. Che cosa rappresenta questa esperienza economica?',
    answer: 'Un modello che unisce impresa sostenibile, lavoro onesto e riscatto civile',
    distractors: [
      'L’abbandono definitivo delle campagne meridionali senza colture',
      'Un privilegio fiscale concesso alle grandi industrie inquinanti',
      'La chiusura dei mercati biologici nelle regioni del Sud Italia',
    ],
    rationale: 'Attraverso la Legge 109/1996 sul riutilizzo sociale dei beni confiscati, le cooperative trasformano simboli di illegalità in aziende trasparenti che generano lavoro giovanile e speranza nel Mezzogiorno.',
    wrongReasons: [
      'cultivating organic pasta wheat, olives, and citrus actively revitalizes southern farmland rather than abandoning it.',
      'these are ethical social-agriculture cooperatives, not polluting heavy-industry tax breaks.',
      'their organic harvests actively supply ethical markets across Italy and Europe.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una giovane ceramista umbra che ha aperto il proprio laboratorio spiega: "I primi due anni sono stati duri, ma con determinazione e vendita online siamo riusciti a far quadrare i conti." Che cosa significa "far quadrare i conti"?',
    answer: 'Raggiungere l’equilibrio economico coprendo spese e guadagni',
    distractors: [
      'Disegnare soltanto piatti di forma rigorosamente quadrata',
      'Chiudere il laboratorio artigianale per debiti insanabili',
      'Smettere di vendere le ceramiche attraverso internet',
    ],
    rationale: '"Far quadrare i conti" è un’espressione idiomatica di uso quotidiano che significa riuscire a coprire le spese con le entrate raggiungendo stabilità economica per la famiglia o l’impresa.',
    wrongReasons: [
      'balancing the books ("far quadrare i conti") is a financial idiom, not a geometric dish shape.',
      'achieving balanced finances after two tough years signifies business survival rather than bankruptcy.',
      'she credits online sales alongside determination for helping her workshop succeed.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati economici confermano che il tasso di occupazione femminile e giovanile nel Nord Italia è significativamente più alto rispetto al Sud, dove però cresce rapidamente il numero di startup innovative guidate da under 35. Quale lettura integrata è più accurata?',
    answer: 'Permane un divario Nord-Sud reale, ma esistono energie imprenditoriali vive nel Sud',
    distractors: [
      'Il divario economico tra Nord e Sud Italia è ormai del tutto scomparso',
      'Nel Mezzogiorno non nasce alcuna impresa tecnologica o giovanile',
      'I giovani del Nord rifiutano completamente qualsiasi forma di lavoro',
    ],
    rationale: 'Evitando sia il negazionismo sia il fatalismo, i dati mostrano insieme la persistenza storica della Questione Meridionale e il dinamismo di nuove imprese giovanili che meritano infrastrutture e credito.',
    wrongReasons: [
      'significantly higher employment rates in the North confirm regional disparities have not vanished.',
      'rapidly growing under-35 startups in the South directly disprove the claim that no youth innovation exists there.',
      'higher employment in the North contradicts any claim that northern youth reject work.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché molte associazioni economiche italiane chiedono di sostituire i tirocini prolungati non retribuiti con contratti di apprendistato e stipendi d’ingresso dignitosi?',
    answer: 'Per favorire l’autonomia abitativa dei giovani e frenare l’emigrazione qualificata',
    distractors: [
      'Per vietare agli studenti di imparare un mestiere dentro le aziende',
      'Per impedire alle imprese di assumere laureati sotto i quarant’anni',
      'Per ridurre la qualità della formazione tecnica nei distretti industriali',
    ],
    rationale: 'Compensi d’ingresso giusti permettono ai neolaureati di rendersi indipendenti, formare famiglia e costruire il proprio futuro professionale in Italia invece di cercare stabilità solo all’estero.',
    wrongReasons: [
      'paid apprenticeships actively preserve on-the-job learning while compensating young workers fairly.',
      'fair entry salaries aim to hire and retain under-40 graduates rather than barring them.',
      'structured apprenticeships pair strong technical mentorship with fair pay rather than lowering quality.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il comunicato di una cooperativa femminile di tessitura in Sardegna: "Abbiamo unito i telai tradizionali di famiglia a un negozio digitale multilingue, creando dodici nuovi posti di lavoro stabili nel nostro paese." Quale risultato ha prodotto l’iniziativa?',
    answer: 'Occupazione stabile locale valorizzando l’artigianato tramite il digitale',
    distractors: [
      'Delocalizzazione della produzione artigianale fuori dalla Sardegna',
      'Sostituzione dei telai tradizionali con tessuti sintetici importati',
      'Riduzione dei posti di lavoro femminili nel piccolo comune sardo',
    ],
    rationale: 'Coniugare sapere artigianale tradizionale (telai sardi) e strumenti digitali moderni permette alle piccole comunità di creare occupazione qualificata senza perdere identità.',
    wrongReasons: [
      'the cooperative created twelve stable jobs right in its own Sardinian village rather than offshoring.',
      'traditional family looms remain the core of production alongside digital international sales.',
      'the women’s cooperative expanded rather than reduced local female employment.',
    ],
  },

  // ===================== UNIT 6: ENVIRONMENTAL, POLITICAL, AND SOCIETAL CHALLENGES (37 items) =====================
  // Topic 6.1 (7 items)
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo bollettino di Legambiente sulle Alpi: "Negli ultimi cinquant’anni molti ghiacciai alpini italiani hanno perso oltre metà della loro superficie, accelerando la fusione estiva e alterando gli ecosistemi d’alta quota." Quale fenomeno documenta il bollettino?',
    answer: 'Il rapido ritiro dei ghiacciai alpini causato dal riscaldamento climatico',
    distractors: [
      'L’espansione costante dei ghiacciai fino alle pianure costiere',
      'La stabilità immutata delle temperature alpine negli ultimi cinquant’anni',
      'La trasformazione delle Alpi in un ecosistema tropicale marino',
    ],
    rationale: 'Il ritiro dei ghiacciai alpini (monitorato dalla Carovana dei Ghiacciai) è uno degli indicatori più visibili del cambiamento climatico nel Mediterraneo, con impatti diretti su biodiversità e risorse idriche.',
    wrongReasons: [
      'losing over half their surface area indicates rapid retreat rather than expansion toward the plains.',
      'accelerated summer melting contradicts any claim of unchanging alpine temperatures.',
      'alpine ecosystems are warming and shifting, not becoming tropical marine environments.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A Venezia, le barriere mobili del sistema MOSE vengono sollevate durante le alte maree eccezionali ("acqua alta") per proteggere Piazza San Marco e le case storiche, ma gli ecologisti studiano attentamente anche l’impatto sul ricambio d’acqua della laguna. Che cosa illustra questo dibattito?',
    answer: 'La complessità di bilanciare difesa dalle maree ed equilibrio ecologico lagunare',
    distractors: [
      'Il fatto che Venezia non sia mai stata esposta al fenomeno dell’acqua alta',
      'La decisione di abbandonare completamente la tutela di Piazza San Marco',
      'La certezza che le grandi opere non abbiano mai effetti sugli ecosistemi',
    ],
    rationale: 'La gestione della laguna veneta mostra come l’adattamento climatico richieda sia protezione ingegneristica del patrimonio abitato sia monitoraggio scientifico continuo degli ecosistemi costieri.',
    wrongReasons: [
      'raising mobile flood barriers exists precisely because Venice faces recurrent exceptional high tides.',
      'activating MOSE actively safeguards Piazza San Marco and historic homes rather than abandoning them.',
      'ecologists study lagoon water exchange specifically because major engineering affects delicate ecosystems.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un editoriale ambientale dopo un’alluvione in Emilia-Romagna, il giornalista scrive: "Continuare a cementificare le aree vicine ai fiumi significa giocare con il fuoco." Quale tono e avvertimento comunica "giocare con il fuoco"?',
    answer: 'Un monito critico contro comportamenti imprudenti ad altissimo rischio',
    distractors: [
      'Un resoconto neutro su un festival estivo di fuochi d’artificio',
      'Un elogio della costruzione di nuovi parcheggi sugli argini dei fiumi',
      'Una proposta per ridurre i controlli urbanistici nelle zone alluvionali',
    ],
    rationale: '"Giocare con il fuoco" esprime un forte allarme contro scelte irresponsabili: il consumo eccessivo di suolo impermeabilizzato aggrava il dissesto idrogeologico durante le piogge estreme.',
    wrongReasons: [
      'the phrase is an urgent warning idiom about flood risk, not a report on a fireworks festival.',
      'the editorial strongly criticizes paving river floodplains rather than praising it.',
      'warning of extreme danger implies strengthening—not loosening—urban planning rules near rivers.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'I dati ISPRA indicano che oltre il 90% dei comuni italiani presenta almeno una zona a rischio frane, alluvioni o erosione costiera, mentre il consumo di suolo continua a crescere in diverse province. Quale priorità politica emerge con forza?',
    answer: 'Fermare il consumo di suolo e investire nella manutenzione preventiva del territorio',
    distractors: [
      'Limitare gli interventi idrogeologici soltanto dopo il verificarsi dei disastri',
      'Costruire nuovi quartieri residenziali negli alvei secchi dei torrenti',
      'Considerare il dissesto idrogeologico un problema raro di poche isole',
    ],
    rationale: 'Quando più di nove comuni su dieci sono esposti a fragilità idrogeologica, la prevenzione strutturale (cura dei boschi, bacini di laminazione, stop al cemento selvaggio) è molto più efficace ed economica della sola emergenza.',
    wrongReasons: [
      'reacting only after disasters strikes ignores the urgent need for preventive land stewardship.',
      'building in dry streambeds drastically worsens flash-flood danger rather than solving it.',
      'affecting over 90% of Italy’s municipalities proves hydrogeological risk is nationwide, not rare.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Progetti come "Forestami" nell’area metropolitana di Milano piantano centinaia di migliaia di alberi in parchi, cortili scolastici e parcheggi. Quali benefici urbani diretti produce la forestazione cittadina?',
    answer: 'Attenua le isole di calore estive, filtra l’aria e trattiene l’acqua piovana',
    distractors: [
      'Aumenta la temperatura dell’asfalto durante le ondate di calore di luglio',
      'Impedisce al suolo urbano di assorbire le piogge intense',
      'Elimina tutti gli spazi ricreativi ombreggiati per bambini e anziani',
    ],
    rationale: 'Piantare alberi in città è una soluzione basata sulla natura (nature-based solution): raffresca le strade d’estate, cattura polveri sottili e riduce gli allagamenti grazie al suolo permeabile.',
    wrongReasons: [
      'tree canopy cools streets and mitigates urban heat islands rather than raising asphalt temperatures.',
      'permeable tree beds absorb rainwater runoff rather than blocking absorption.',
      'expanding urban woods creates more shaded green spaces for children and seniors.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la scheda del Parco Nazionale d’Abruzzo, Lazio e Molise (istituito nel 1923): "La protezione delle foreste appenniniche e la convivenza responsabile con gli allevatori locali aiutano a tutelare specie rare come l’orso bruno marsicano." Come opera la conservazione nel parco?',
    answer: 'Tutela gli habitat collaborando con le comunità e gli allevatori locali',
    distractors: [
      'Vieta agli abitanti storici dei paesi di vivere nei comuni del parco',
      'Elimina le foreste protette per ampliare le cave di cemento',
      'Ignora completamente le esigenze degli agricoltori e dei pastori',
    ],
    rationale: 'Uno dei parchi nazionali più antichi d’Europa dimostra che la biodiversità si salva meglio unendo tutela scientifica (orso marsicano, lupo appenninico) e sostegno concreto agli allevatori locali.',
    wrongReasons: [
      'Italian national parks encompass living historic villages working alongside conservationists.',
      'protecting Apennine forests is the foundation of the park rather than clearing them for quarries.',
      'the notice explicitly highlights responsible coexistence and partnership with local herders.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un monitoraggio marino rileva che il Mar Mediterraneo si sta riscaldando circa il 20% più velocemente della media oceanica globale, favorendo specie invasive e stress per la posidonia. Quale risposta è indispensabile?',
    answer: 'Aree marine protette e accordi comuni fra tutti i Paesi del Mediterraneo',
    distractors: [
      'Azione isolata di un solo porto senza coordinamento internazionale',
      'Aumento della pesca intensiva nelle praterie di posidonia protette',
      'Scarico incontrollato di plastica lungo le coste turistiche estive',
    ],
    rationale: 'Essendo un mare semichiuso condiviso da Europa, Nord Africa e Medio Oriente, la salute del Mediterraneo richiede aree protette coordinate, ricerca comune e riduzione coordinata di emissioni e plastica.',
    wrongReasons: [
      'a shared warming sea cannot be safeguarded by a single isolated port acting alone.',
      'intensive fishing over Posidonia seagrass meadows worsens ecological stress rather than relieving it.',
      'coastal plastic dumping further damages marine biodiversity instead of protecting it.',
    ],
  },

  // Topic 6.2 (6 items)
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il rapporto di un consorzio agricolo della Pianura Padana: "Con sensori di umidità nel terreno e irrigazione a goccia localizzata abbiamo ridotto del 35% il consumo d’acqua mantenendo intatta la qualità del raccolto." Quale risultato ha prodotto l’innovazione?',
    answer: 'Forte risparmio idrico senza compromettere la produttività agricola',
    distractors: [
      'Spreco maggiore del 35% di acqua rispetto all’irrigazione tradizionale',
      'Abbandono completo della coltivazione di cereali e ortaggi in pianura',
      'Riduzione drastica della qualità alimentare dei raccolti locali',
    ],
    rationale: 'L’agricoltura di precisione (sensori del suolo + irrigazione a goccia) aiuta le aziende agricole italiane ad affrontare la siccità estiva proteggendo insieme le falde idriche e il raccolto.',
    wrongReasons: [
      'the report documents a 35% reduction in water use rather than increased waste.',
      'farms kept full harvest quality active rather than abandoning cultivation.',
      'harvest quality remained intact ("mantenendo intatta la qualità") alongside major water savings.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Secondo i dati ISTAT sulle reti idriche comunali, in Italia si perde ancora in media oltre il 40% dell’acqua potabile lungo tubature vecchie prima che arrivi alle case. Quale investimento ha l’impatto più immediato sulla sicurezza idrica?',
    answer: 'Ammodernamento digitale delle tubature e riparazione rapida delle perdite',
    distractors: [
      'Ignorare le tubature danneggiate chiedendo soltanto ai cittadini di non lavarsi',
      'Chiudere definitivamente gli acquedotti pubblici nei mesi estivi',
      'Sostituire tutta l’acqua potabile di rubinetto con bottiglie di plastica',
    ],
    rationale: 'Recuperare gran parte del 40% di acqua dispersa tramite sensori acustici, mappatura digitale e sostituzione delle condotte vecchie rappresenta una priorità strategica accanto ai comportamenti responsabili dei cittadini.',
    wrongReasons: [
      'placing all burden on residents while ignoring 40%+ network leaks fails to fix the largest source of waste.',
      'shutting down public water networks in summer would cause an immediate public-health crisis.',
      'relying solely on bottled plastic water would worsen pollution without repairing municipal infrastructure.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In diverse regioni italiane, iniziative anti-spreco alimentare (sostenute dalla Legge Gadda del 2016) facilitano la donazione di pane, frutta e pasti invenduti da supermercati e mense alle associazioni solidali. Quali due sfide affronta questa legge?',
    answer: 'Riduce lo spreco ambientale di cibo e sostiene le famiglie in difficoltà',
    distractors: [
      'Obbliga i supermercati a gettare gli alimenti vicini alla scadenza',
      'Vieta alle mense scolastiche di collaborare con il Banco Alimentare',
      'Aumenta la quantità di rifiuti organici inviati ogni giorno in discarica',
    ],
    rationale: 'La Legge 166/2016 (Legge Gadda) semplifica la burocrazia e prevede incentivi fiscali per chi dona eccedenze commestibili, diventando un modello europeo di economia circolare e solidarietà.',
    wrongReasons: [
      'the Gadda Law facilitates donating safe surplus food rather than forcing stores to discard it.',
      'it actively encourages partnerships between cafeterias, retailers, and food banks.',
      'rescuing edible surplus directly reduces organic waste sent to landfills.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un viticoltore toscano racconta durante un’estate secca: "L’acqua oggi vale oro: ogni goccia recuperata nelle cisterne piovane fa la differenza per le vigne." Che cosa comunica l’espressione "valere oro"?',
    answer: 'Avere un valore inestimabile ed essenziale per la sopravvivenza agricola',
    distractors: [
      'Indicare che le cisterne piovane contengono metalli preziosi',
      'Affermare che la pioggia estiva sia dannosa per tutti i vigneti',
      'Suggerire di vendere l’acqua piovana in gioielleria',
    ],
    rationale: '"Valere oro" enfatizza la preziosità vitale di una risorsa scarsa: durante le siccità mediterranee, la raccolta e il riuso dell’acqua diventano decisivi per salvaguardare le colture.',
    wrongReasons: [
      '"valere oro" is a figurative expression of immense practical value, not literal gold metal in cisterns.',
      'the grower treasures every captured drop of rainwater rather than treating rain as harmful.',
      'the idiom highlights agricultural necessity rather than selling water in jewelry shops.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Molti agricoltori biologici siciliani e pugliesi stanno riscoprendo "grani antichi" locali e varietà tradizionali di ulivi più resistenti al caldo e alla siccità. Quale valore unisce questa scelta?',
    answer: 'Tutela della biodiversità agricola e adattamento al clima più caldo',
    distractors: [
      'Dipendenza da una sola varietà industriale bisognosa di molta acqua',
      'Abbandono definitivo delle tradizioni agricole del Mezzogiorno',
      'Aumento dell’uso di pesticidi chimici intensivi nei terreni secchi',
    ],
    rationale: 'Le varietà autoctone selezionate nei secoli nel clima mediterraneo offrono radici profonde, resistenza naturale alla siccità e sapori unici, rafforzando la resilienza agricola.',
    wrongReasons: [
      'reviving diverse heritage grains and drought-tolerant olives moves away from water-hungry monocultures.',
      'reclaiming ancient Sicilian and Apulian varieties actively honors southern agricultural heritage.',
      'organic farming with resilient native varieties reduces rather than increases chemical pesticide use.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il cartello di una "Casa dell’Acqua" in una piazza lombarda: "Acqua pubblica di rete microfiltrata, naturale o frizzante, a pochi centesimi al litro: porta la tua borraccia e risparmia migliaia di bottiglie di plastica." Qual è lo scopo principale del chiosco?',
    answer: 'Promuovere l’acqua pubblica sicura riducendo drasticamente la plastica usa-e-getta',
    distractors: [
      'Incoraggiare l’acquisto quotidiano di confezioni di bottiglie in plastica',
      'Vietare ai cittadini di bere acqua proveniente dall’acquedotto comunale',
      'Aumentare i rifiuti di imballaggio nei parchi cittadini',
    ],
    rationale: 'Le Case dell’Acqua diffuse nei comuni italiani valorizzano la qualità dell’acqua di rubinetto controllata, aiutando le famiglie a risparmiare denaro e tagliare tonnellate di plastica monouso.',
    wrongReasons: [
      'bringing reusable bottles directly replaces buying single-use plastic water bottles.',
      'the kiosk specifically dispenses microfiltered municipal tap water, building trust in public water.',
      'cutting thousands of plastic bottles lowers rather than raises municipal packaging waste.',
    ],
  },

  // Topic 6.3 (6 items)
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo estratto da una mostra del Museo Nazionale dell’Emigrazione Italiana (MEI) di Genova: "Tra il 1876 e il 1976 oltre venticinque milioni di italiani partirono verso Americhe, Australia ed Europa settentrionale in cerca di lavoro e futuro." Quale fatto storico documenta il museo?',
    answer: 'L’Italia è stata per un secolo uno dei maggiori Paesi di emigrazione',
    distractors: [
      'Nessun cittadino italiano lasciò mai la penisola prima dell’anno 2000',
      'Tutti gli emigranti italiani si trasferirono soltanto in un singolo Paese',
      'La migrazione è un fenomeno completamente estraneo alla storia italiana',
    ],
    rationale: 'Il MEI di Genova custodisce lettere, diari e valigie di oltre 25 milioni di emigrati italiani, offrendo una chiave storica indispensabile per comprendere le migrazioni contemporanee con empatia.',
    wrongReasons: [
      'over twenty-five million departures between 1876 and 1976 occurred long before the year 2000.',
      'emigrants traveled widely across the Americas, Australia, and northern Europe rather than one country.',
      'a century of massive emigration makes mobility central—not foreign—to Italian national history.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In diversi piccoli comuni calabresi ed emiliani aderenti alla rete pubblica SAI (Sistema di Accoglienza e Integrazione), i nuovi arrivati frequentano corsi di italiano, iscrivono i figli alla scuola locale e svolgono tirocini in panifici e aziende agricole. Che cosa favorisce questo modello?',
    answer: 'Inclusione reciproca che sostiene l’autonomia lavorativa e i servizi del paese',
    distractors: [
      'Isolamento totale dei migranti lontano dalle scuole e dal lavoro',
      'Chiusura delle classi elementari nei piccoli comuni montani',
      'Divieto per i nuovi residenti di apprendere la lingua italiana',
    ],
    rationale: 'L’accoglienza diffusa in piccoli nuclei trasforma la sfida migratoria in opportunità condivisa: garantisce dignità e autonomia linguistica ai nuovi arrivati e aiuta i piccoli paesi a mantenere aperte scuole e botteghe.',
    wrongReasons: [
      'local language courses, schools, and bakery/farm internships promote community inclusion rather than isolation.',
      'enrolling newcomers’ children often helps keep small-town elementary classes open instead of closing them.',
      'Italian language instruction is a core foundation of the SAI integration model.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un discorso commemorativo a Lampedusa, un pescatore locale afferma: "In mare esiste una legge più antica di ogni confine: chi è in pericolo va salvato senza esitare." Quale tono e principio morale trasmette?',
    answer: 'Solenne e umanitario: la salvezza della vita umana viene prima di tutto',
    distractors: [
      'Burocratico e freddo: subordina il soccorso in mare a permessi cartacei',
      'Sarcastico: ironizza sulle tradizioni marinare delle isole mediterranee',
      'Indifferente: consiglia di ignorare le imbarcazioni in difficoltà',
    ],
    rationale: 'La frase richiama la millenaria legge del mare — oggi codificata anche dal diritto internazionale — affermando con tono solenne la priorità morale assoluta del soccorso umano.',
    wrongReasons: [
      'saying rescue comes before every border rejects delaying life-saving aid for paperwork.',
      'the fisherman speaks with deep moral earnestness rather than sarcasm.',
      'insisting anyone in danger must be rescued immediately is the exact opposite of indifference.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati demografici ed economici mostrano che i lavoratori stranieri residenti regolarmente in Italia contribuiscono in modo essenziale a sanità, assistenza agli anziani, edilizia e agricoltura, pur affrontando spesso ostacoli nel riconoscimento dei titoli di studio esteri. Quale riforma logica suggeriscono i dati?',
    answer: 'Semplificare il riconoscimento dei diplomi esteri per valorizzare le competenze',
    distractors: [
      'Impedire ai lavoratori stranieri laureati di svolgere mestieri qualificati',
      'Affermare che la forza lavoro straniera non contribuisce all’economia',
      'Abolire tutti i servizi di assistenza domiciliare per gli anziani',
    ],
    rationale: 'Snellire il riconoscimento di lauree e qualifiche estere (infermieri, ingegneri, insegnanti) combatte lo spreco di talenti, migliora la mobilità sociale e aiuta i settori italiani in carenza di personale.',
    wrongReasons: [
      'blocking qualified graduates wastes needed talent rather than resolving credential barriers.',
      'the data explicitly confirm essential contributions across healthcare, elder care, construction, and farming.',
      'senior home care is a vital service supported by these workers rather than something to abolish.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'I "corridoi umanitari" avviati in Italia da associazioni civiche in accordo con lo Stato consentono a famiglie vulnerabili provenienti da zone di conflitto di arrivare in aereo in modo legale e sicuro, già accolte da comunità locali. Quale scopo centrale perseguono?',
    answer: 'Offrire vie legali e sicure contrastando i viaggi mortali in mare',
    distractors: [
      'Sostituire il diritto d’asilo con viaggi clandestini non protetti',
      'Lasciare le famiglie rifugiate senza alloggio né mediazione linguistica',
      'Limitare la solidarietà internazionale ai soli accordi commerciali',
    ],
    rationale: 'I corridoi umanitari — modello nato in Italia e replicato in altri Paesi europei — dimostrano che vie legali controllate salvano vite umane e facilitano un’integrazione ordinata fin dal primo giorno.',
    wrongReasons: [
      'safe legal air arrivals explicitly counter dangerous irregular sea crossings rather than promoting them.',
      'sponsoring local communities arrange housing, language support, and schooling before arrival.',
      'humanitarian corridors focus on protecting vulnerable refugees from conflict, not commercial trade deals.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il comunicato della rete scolastica CPIA (Centri Provinciali per l’Istruzione degli Adulti): "Corsi serali gratuiti di lingua italiana, educazione civica e informatica di base per adulti stranieri e italiani." Chi può beneficiare di questi centri pubblici?',
    answer: 'Adulti italiani e stranieri che desiderano imparare lingua, civismo o digitale',
    distractors: [
      'Esclusivamente bambini sotto i sei anni iscritti alla scuola dell’infanzia',
      'Soltanto laureati che pagano rette private molto elevate',
      'Unicamente residenti stranieri escludendo i cittadini italiani adulti',
    ],
    rationale: 'I CPIA sono scuole statali gratuite per l’apprendimento permanente degli adulti, fondamentali sia per l’alfabetizzazione in italiano L2 sia per il diploma e le competenze digitali.',
    wrongReasons: [
      'CPIA stands for adult education centers rather than preschools for children under six.',
      'the courses are explicitly announced as free public evening classes ("gratuiti"), not costly private tuition.',
      'the notice expressly welcomes both foreign and Italian adults ("per adulti stranieri e italiani").',
    ],
  },

  // Topic 6.4 (6 items)
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo estratto dall’Articolo 3 della Costituzione italiana: "Tutti i cittadini hanno pari dignità sociale e sono eguali davanti alla legge, senza distinzione di sesso, di razza, di lingua, di religione, di opinioni politiche, di condizioni personali e sociali." Quale impegno aggiunge il secondo comma dello stesso articolo?',
    answer: 'Rimuovere gli ostacoli economici e sociali che limitano l’uguaglianza reale',
    distractors: [
      'Limitare il diritto di voto ai cittadini con reddito superiore alla media',
      'Riservare la tutela giuridica a una sola lingua o religione nazionale',
      'Vietare allo Stato di finanziare scuole pubbliche o borse di studio',
    ],
    rationale: 'Il celebre secondo comma dell’Articolo 3 sancisce l’uguaglianza sostanziale: non basta dichiarare uguali i cittadini sulla carta, la Repubblica deve rimuovere attivamente le barriere sociali ed economiche.',
    wrongReasons: [
      'universal equal dignity directly opposes restricting voting rights by income.',
      'the first paragraph explicitly forbids discrimination by language or religion.',
      'public schools and scholarships are concrete tools used by the Republic to remove socioeconomic barriers.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nel 1977 la Legge 517 rese l’Italia uno dei primi Paesi al mondo a superare le classi separate per studenti con disabilità, inserendoli nelle classi comuni con insegnanti di sostegno. Quale valore educativo guida questa scelta?',
    answer: 'La convinzione che crescere e imparare insieme arricchisca tutta la classe',
    distractors: [
      'L’idea che gli studenti con disabilità non possano frequentare la scuola',
      'La soppressione degli insegnanti specializzati di sostegno nelle scuole',
      'La separazione degli alunni in edifici distinti fino alla maggiore età',
    ],
    rationale: 'Il modello italiano di scuola inclusiva riconosce la diversità come risorsa educativa: l’insegnante di sostegno lavora per l’inclusione dell’intera classe, formando cittadini empatici e solidali.',
    wrongReasons: [
      'Law 517 affirmed the full right of disabled students to attend mainstream public schools.',
      'specialized support teachers ("insegnanti di sostegno") were specifically created to make inclusion succeed.',
      'the 1977 reform abolished separate schools and classrooms rather than maintaining segregated buildings.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un’intervista sulla parità di genere nel lavoro, una dirigente osserva: "Le ragazze si laureano in Italia con voti medi più alti dei colleghi, ma faticano ancora a rompere il soffitto di cristallo nei vertici aziendali." Che cosa indica "il soffitto di cristallo"?',
    answer: 'Barriere invisibili ma reali che ostacolano l’accesso delle donne ai ruoli apicali',
    distractors: [
      'Una cupola trasparente costruita sugli edifici universitari moderni',
      'Una legge scritta che impedisce alle donne di iscriversi all’università',
      'La scarsa preparazione accademica delle laureate italiane',
    ],
    rationale: 'L’espressione "soffitto di cristallo" (glass ceiling) descrive gli ostacoli informali — stereotipi, carichi familiari sbilanciati, reti chiuse — che rallentano la carriera delle donne verso ruoli dirigenziali nonostante l’eccellenza accademica.',
    wrongReasons: [
      '"soffitto di cristallo" is a sociological metaphor for invisible career barriers, not a literal glass roof.',
      'the executive notes women graduate in high numbers with top grades, not that university entry is banned.',
      'she explicitly states female graduates achieve higher average grades than male peers.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un rapporto sulla partecipazione civica segnala che l’affluenza elettorale giovanile è calata, mentre cresce la partecipazione a bilanci partecipativi comunali, consulte studentesche e petizioni ambientali. Che cosa suggerisce l’insieme dei dati?',
    answer: 'I giovani cercano forme concrete e dirette di ascolto sui temi del territorio',
    distractors: [
      'I giovani italiani rifiutano ogni tipo di impegno civico o ambientale',
      'Le consulte studentesche e i bilanci partecipativi non registrano adesioni',
      'L’affluenza alle elezioni nazionali ha raggiunto il 100% tra i ventenni',
    ],
    rationale: 'Confrontare i due trend evita conclusioni affrettate: la sfiducia verso la politica percepita come distante convive con una forte voglia giovanile di incidere concretamente su ambiente, scuole e quartieri.',
    wrongReasons: [
      'growing involvement in participatory budgets, student councils, and environmental petitions disproves total apathy.',
      'the report explicitly notes rising participation in those civic avenues.',
      'the prompt states youth electoral turnout has declined rather than reaching 100%.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nelle scuole italiane l’educazione civica è materia trasversale obbligatoria con tre pilastri: Costituzione, sviluppo sostenibile e cittadinanza digitale. Perché viene insegnata in modo trasversale da più docenti?',
    answer: 'Perché diritti, ambiente e uso etico del digitale attraversano ogni disciplina',
    distractors: [
      'Perché nessun insegnante è autorizzato a parlare della Costituzione',
      'Perché i temi ambientali non hanno legami con le scienze o la geografia',
      'Perché la scuola italiana ha abolito lo studio della storia moderna',
    ],
    rationale: 'Integrare educazione civica tra storia, scienze, diritto, informatica e lettere mostra agli studenti che la cittadinanza responsabile non è un capitolo isolato ma una pratica quotidiana.',
    wrongReasons: [
      'teachers across multiple subjects actively collaborate to teach the Constitution and civic responsibility.',
      'environmental sustainability connects directly with sciences, geography, and economics.',
      'modern history remains a core school subject integrated with constitutional education.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi l’invito di un Consiglio Comunale dei Ragazzi a Modena: "Gli studenti eletti delle scuole medie propongono al sindaco idee concrete su piste ciclabili, biblioteche di quartiere e parchi inclusivi." Qual è il ruolo di questo consiglio?',
    answer: 'Educare alla democrazia dando voce reale ai ragazzi nelle scelte cittadine',
    distractors: [
      'Sostituire il Parlamento nazionale nella scrittura delle leggi penali',
      'Escludere gli studenti delle scuole medie dal dialogo con il municipio',
      'Impedire la realizzazione di parchi giochi accessibili nel comune',
    ],
    rationale: 'I Consigli Comunali dei Ragazzi avvicinano i giovanissimi al funzionamento delle istituzioni locali, trasformando le loro proposte pratiche in miglioramenti concreti per la comunità.',
    wrongReasons: [
      'youth municipal councils advise local mayors on community improvements rather than replacing Parliament.',
      'electing middle-school representatives directly includes youth voices in municipal dialogue.',
      'accessible inclusive parks are among the positive proposals advanced by the council.',
    ],
  },

  // Topic 6.5 (6 items)
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il vademecum di una redazione italiana di fact-checking: "Prima di inoltrare una notizia allarmante in chat, controlla sempre: chi l’ha scritta, in quale data, se cita fonti primarie verificabili e se altre testate affidabili confermano il fatto." Quale abitudine insegna il testo?',
    answer: 'Verificare criticamente le fonti prima di diffondere contenuti virali',
    distractors: [
      'Condividere immediatamente ogni titolo sensazionale senza leggere l’articolo',
      'Fidarsi soltanto di messaggi anonimi privi di data e di autore',
      'Evitare di confrontare la notizia con dati ufficiali o altre testate',
    ],
    rationale: 'L’alfabetizzazione mediatica riduce la disinformazione allenando i cittadini a controllare autore, data, evidenze primarie e conferme incrociate prima di premere "inoltra".',
    wrongReasons: [
      'the guide explicitly warns against impulsive forwarding without checking the underlying facts.',
      'checking who wrote a claim and when directly counters trusting anonymous undated forwards.',
      'cross-checking primary sources and reputable outlets is the final recommended verification step.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Confronta due incipit giornalistici: Testo A — "Ieri il Consiglio comunale ha approvato il piano ciclabile con 24 voti a favore e 9 contrari." Testo B — "È inaccettabile che il piano ciclabile trascuri ancora una volta le periferie: occorre correggerlo subito!" Come si classificano i due testi?',
    answer: 'Testo A è cronaca informativa; Testo B è un editoriale d’opinione',
    distractors: [
      'Entrambi i testi sono cronache neutrali prive di qualsiasi giudizio',
      'Testo A è una poesia lirica; Testo B è un verbale statistico oggettivo',
      'Testo A è un editoriale polemico; Testo B è un annuncio pubblicitario',
    ],
    rationale: 'Il Testo A riporta fatti e numeri verificabili con tono neutro (cronaca), mentre il Testo B utilizza giudizi espliciti ("è inaccettabile", "occorre") per sostenere una tesi critica (editoriale).',
    wrongReasons: [
      'Text B’s strong value judgment ("è inaccettabile") and call to action clearly mark an opinion piece, not neutral reporting.',
      'Text A is factual news reporting rather than lyric poetry, and Text B is persuasive rather than neutral statistics.',
      'the roles are reversed: Text A states vote counts neutrally while Text B argues a civic critique.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Italia il servizio radiotelevisivo pubblico (RAI) e le testate giornalistiche indipendenti sono tutelati dall’Articolo 21 della Costituzione sulla libertà di manifestazione del pensiero. Perché il pluralismo informativo è vitale per una democrazia?',
    answer: 'Permette ai cittadini di confrontare punti di vista diversi e decidere in modo informato',
    distractors: [
      'Impone a tutti i giornali di pubblicare un unico comunicato governativo identico',
      'Vieta ai giornalisti di condurre inchieste documentate su temi pubblici',
      'Elimina il dovere etico di verificare i fatti prima della pubblicazione',
    ],
    rationale: 'Il pluralismo garantisce voci diverse, giornalismo d’inchiesta e controllo democratico, consentendo agli elettori di formarsi opinioni autonome basate su informazioni trasparenti.',
    wrongReasons: [
      'pluralism ensures diverse independent voices rather than a single identical state bulletin.',
      'Article 21 protects investigative reporting in the public interest rather than forbidding it.',
      'press freedom goes hand in hand with journalistic ethics and factual verification.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Uno studio sui media digitali in Italia osserva che le "camere dell’eco" (echo chambers) algoritmiche mostrano agli utenti soprattutto opinioni già simili alle proprie, aumentando la polarizzazione del dibattito pubblico. Quale abitudine individuale aiuta a contrastarle?',
    answer: 'Consultare testate autorevoli diverse e leggere dati primari completi',
    distractors: [
      'Seguire soltanto un unico profilo polemico che ripete le proprie idee',
      'Leggere esclusivamente i titoli virali ignorando il corpo degli articoli',
      'Bloccare qualsiasi fonte scientifica che presenti dati inattesi',
    ],
    rationale: 'Uscire consapevolmente dalla bolla algoritmica richiede dieta informativa varia, lettura integrale oltre il titolo acchiappaclic e ascolto rispettoso di argomentazioni differenti.',
    wrongReasons: [
      'following only one partisan account that echoes existing beliefs deepens rather than breaks echo chambers.',
      'skimming viral clickbait headlines without reading full evidence fuels polarization and misunderstanding.',
      'blocking scientific data prevents evidence-based civic reasoning.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Molte biblioteche pubbliche italiane organizzano laboratori di "educazione ai media" dedicati agli anziani e alle scuole per riconoscere immagini manipolate e notizie false sulla salute. Quale beneficio sociale produce questa iniziativa?',
    answer: 'Protegge la salute pubblica e la fiducia informata in tutte le fasce d’età',
    distractors: [
      'Sostituisce i medici specialisti con consigli anonimi trovati sui forum',
      'Chiude l’accesso ai quotidiani e alle riviste nelle biblioteche civiche',
      'Insegna ai partecipanti a creare foto false per i social media',
    ],
    rationale: 'Contrastare la disinformazione sanitaria con corsi gratuiti in biblioteca tutela i cittadini più vulnerabili da cure infondate e rafforza il ricorso a fonti mediche autorevoli.',
    wrongReasons: [
      'media literacy directs citizens toward verified medical experts rather than anonymous forum rumors.',
      'public libraries remain open hubs for reputable newspapers, books, and digital-literacy workshops.',
      'workshops teach how to spot and debunk manipulated images, not how to fabricate fake ones.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la descrizione di un giornale studentesco di un liceo di Palermo: "Gli studenti conducono interviste nel quartiere, verificano i dati con il Comune e pubblicano ogni mese un inserto cartaceo e podcast aperto ai commenti." Che cosa imparano i redattori?',
    answer: 'Rigore giornalistico, verifica dei dati e dialogo rispettoso con la comunità',
    distractors: [
      'A diffondere voci non controllate senza mai intervistare testimoni reali',
      'A evitare ogni contatto con le istituzioni e gli abitanti del quartiere',
      'A copiare articoli altrui senza citare le fonti consultate',
    ],
    rationale: 'Il giornalismo scolastico pratico insegna sul campo che informare bene significa ascoltare testimoni, controllare i numeri presso fonti ufficiali e aprire un confronto costruttivo.',
    wrongReasons: [
      'conducting neighborhood interviews and verifying municipal figures directly opposes spreading unchecked rumors.',
      'engaging local residents and the municipality builds active civic ties rather than avoiding contact.',
      'original reporting with verified municipal data models ethical journalism rather than plagiarism.',
    ],
  },

  // Topic 6.6 (6 items)
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa targa nei Musei Capitolini di Roma: "Il 25 marzo 1957 in questa sala sei Paesi europei — tra cui l’Italia — firmarono i Trattati di Roma, ponendo le fondamenta dell’integrazione e della pace in Europa." Quale ruolo storico ricorda la targa?',
    answer: 'L’Italia è tra i Paesi fondatori del progetto di integrazione europea',
    distractors: [
      'L’Italia aderì alle istituzioni europee soltanto dopo il 2015',
      'I Trattati di Roma riguardavano esclusivamente la chiusura delle frontiere',
      'Nessun Paese europeo partecipò alla cerimonia del Campidoglio nel 1957',
    ],
    rationale: 'I Trattati di Roma del 1957 segnarono la nascita della Comunità Economica Europea (oggi Unione Europea), collocando l’Italia al cuore della cooperazione pacifica continentale.',
    wrongReasons: [
      'signing in 1957 proves Italy was an original founding member decades before 2015.',
      'the Treaties of Rome launched peaceful economic and institutional integration rather than closing borders.',
      'six founding European nations gathered on Rome’s Capitoline Hill to sign the historic treaties.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una studentessa di architettura di Napoli rientrata da un semestre Erasmus+ a Valencia racconta: "Ho perfezionato lo spagnolo, scoperto nuove tecniche di restauro urbano e costruito amicizie in tutta Europa." Quale valore incarna il programma Erasmus+?',
    answer: 'Scambio accademico, plurilinguismo e cittadinanza europea condivisa',
    distractors: [
      'Sospensione del riconoscimento universitario degli esami svolti all’estero',
      'Isolamento linguistico degli studenti dentro il proprio Paese d’origine',
      'Riduzione delle collaborazioni scientifiche tra atenei mediterranei',
    ],
    rationale: 'Erasmus+ è uno dei simboli più apprezzati dell’Unione Europea: permette a milioni di giovani di studiare, fare tirocini e collaborare oltre confine con pieno riconoscimento accademico.',
    wrongReasons: [
      'Erasmus+ specifically ensures mutual academic credit transfer across participating European universities.',
      'living and studying in Valencia deepens multilingualism and cross-border friendship rather than isolation.',
      'exchanges between Naples and Valencia actively expand Mediterranean academic collaboration.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Al termine di un vertice mediterraneo sul clima a Napoli, una scienziata conclude: "Di fronte alla crisi climatica siamo tutti sulla stessa barca: nessuna nazione può salvarsi da sola." Che cosa rafforza la metafora "essere sulla stessa barca"?',
    answer: 'L’interdipendenza condivisa che rende indispensabile la cooperazione internazionale',
    distractors: [
      'La convinzione che il cambiamento climatico colpisca una sola città',
      'La proposta di interrompere gli accordi scientifici tra Paesi vicini',
      'Il fatto che tutti i delegati viaggino letteralmente su una nave',
    ],
    rationale: '"Essere sulla stessa barca" sottolinea con forza retorica che sfide transfrontaliere come clima, mari e biodiversità coinvolgono il destino comune di tutti i popoli.',
    wrongReasons: [
      'the idiom stresses shared global vulnerability rather than claiming only one city is affected.',
      'saying no nation can save itself alone calls for stronger—not weaker—scientific cooperation.',
      'in a climate summit closing speech, the phrase is a classic metaphor for shared fate rather than literal travel.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un bilancio europeo mostra che i fondi comuni per la transizione verde (NextGenerationEU / PNRR) finanziano in Italia treni regionali elettrici, bonifiche idriche e laboratori scolastici, ma richiedono capacità tecnica nei piccoli comuni per rispettare le scadenze. Quale conclusione integrata emerge?',
    answer: 'Le risorse europee sono decisive ma vanno affiancate da supporto tecnico ai comuni',
    distractors: [
      'I fondi europei non finanziano alcun progetto ambientale o scolastico in Italia',
      'Tutti i piccoli borghi dispongono già di uffici tecnici giganteschi',
      'La transizione ecologica non ha bisogno di investimenti nelle infrastrutture pubbliche',
    ],
    rationale: 'La sintesi equilibrata collega opportunità e attuazione pratica: gli investimenti europei accelerano sostenibilità e istruzione, ma aiutare i piccoli comuni nella progettazione assicura che i fondi raggiungano ogni territorio.',
    wrongReasons: [
      'the report explicitly lists electric regional trains, water upgrades, and school labs funded by these programs.',
      'highlighting technical-capacity challenges shows small towns often need administrative support rather than having huge offices.',
      'modernizing transit, water networks, and schools proves public infrastructure investment is central to ecological transition.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In qualità di sede delle agenzie ONU per l’alimentazione e l’agricoltura a Roma (FAO, IFAD, WFP), l’Italia ospita ricercatori ed esperti di oltre centonovanta Paesi impegnati contro la fame nel mondo. Che cosa riflette questo ruolo internazionale?',
    answer: 'Il legame tra diplomazia italiana, sicurezza alimentare e cooperazione globale',
    distractors: [
      'L’assenza di istituzioni internazionali multilaterali nella capitale italiana',
      'Il rifiuto dell’Italia di collaborare con le Nazioni Unite sull’agricoltura',
      'Una funzione puramente turistica priva di ricerca agroalimentare',
    ],
    rationale: 'Il polo agroalimentare ONU di Roma collega la tradizione agronomica e nutrizionale italiana alla cooperazione multilaterale per l’agricoltura sostenibile e la sicurezza alimentare globale.',
    wrongReasons: [
      'hosting FAO, IFAD, and the World Food Programme makes Rome a premier UN multilateral hub.',
      'hosting three major UN food agencies demonstrates deep Italian commitment to global agricultural cooperation.',
      'these agencies coordinate global food security research and humanitarian logistics, far beyond tourism.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo resoconto di un gemellaggio scolastico europeo: "Studenti di un liceo di Bologna e di una scuola di Lione collaborano online per sei mesi sul riciclo della plastica prima di incontrarsi per una settimana di laboratori condivisi." Quale risultato promuove il gemellaggio?',
    answer: 'Cooperazione giovanile transfrontaliera su sostenibilità e dialogo culturale',
    distractors: [
      'Competizione ostile tra scuole europee per impedire gli scambi linguistici',
      'Chiusura dei progetti ambientali nelle scuole superiori italiane e francesi',
      'Eliminazione di ogni incontro diretto fra studenti di Paesi diversi',
    ],
    rationale: 'I gemellaggi scolastici (come eTwinning ed Erasmus+ scuola) uniscono apprendimento linguistico autentico, amicizia interculturale e azioni concrete condivise per la sostenibilità.',
    wrongReasons: [
      'six months of joint collaboration fosters friendship and language exchange rather than hostility.',
      'working together on plastic recycling actively advances environmental projects in both schools.',
      'the online partnership culminates in a shared in-person workshop week rather than eliminating direct contact.',
    ],
  },
];

module.exports = { APITL_ITEMS_U5_U6 };

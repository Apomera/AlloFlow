#!/usr/bin/env node
'use strict';

// 74 original, text-accessible UTF-8 Italian AP Italian Language & Culture items:
// Unit 1 (Families in Different Societies, 1.1-1.6): 37 items [7, 6, 6, 6, 6, 6]
// Unit 2 (The Influence of Language and Culture on Identity, 2.1-2.6): 37 items [7, 6, 6, 6, 6, 6]

const APITL_ITEMS_U1_U2 = [
  // ===================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES (37 items) =====================
  // Topic 1.1 (7 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve estratto da un bollettino comunale di Parma: "Ogni domenica pomeriggio la Casa del Quartiere apre il cortile a nonni, genitori e bambini per laboratori di cucina regionale e giochi da tavolo gratuiti." Qual è lo scopo principale dell’iniziativa descritta?',
    answer: 'Rafforzare la socialità tra generazioni diverse del quartiere',
    distractors: [
      'Vendere biglietti costosi per finanziare nuovi ristoranti privati',
      'Sostituire le lezioni scolastiche del lunedì con attività sportive',
      'Limitare l’ingresso del cortile soltanto agli anziani residenti',
    ],
    rationale: 'Il bollettino sottolinea l’apertura gratuita del cortile a nonni, genitori e bambini per cucinare e giocare insieme, promuovendo l’incontro intergenerazionale e la coesione nel quartiere.',
    wrongReasons: [
      'the notice explicitly states that the cooking workshops and board games are offered free of charge.',
      'the event takes place on Sunday afternoons as a community gathering rather than replacing Monday school classes.',
      'the bulletin welcomes grandparents, parents, and children together instead of restricting entry to seniors.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un’intervista radiofonica a Bari, una nonna afferma: "Quando i miei figli lavorano fino alle sei, accompagno i nipoti a nuoto e prepariamo insieme la merenda; così ci aiutiamo a vicenda." Quale prospettiva culturale italiana emerge con maggiore evidenza?',
    answer: 'La famiglia allargata funziona come rete di sostegno reciproco',
    distractors: [
      'I nonni preferiscono evitare qualsiasi contatto quotidiano con i nipoti',
      'Le attività pomeridiane dei bambini sono vietate nei giorni feriali',
      'I genitori affidano i figli ai nonni soltanto durante le vacanze estive',
    ],
    rationale: 'La testimonianza mostra il ruolo attivo e quotidiano dei nonni nell’organizzazione familiare italiana, basato su reciprocità affettiva e sostegno concreto ai genitori lavoratori.',
    wrongReasons: [
      'the grandmother describes daily hands-on involvement and mutual care rather than keeping a distance from grandchildren.',
      'taking the children to swimming lessons directly shows weekday afternoon activities are active and common.',
      'she refers to routine workdays until six o’clock, not only to occasional summer vacation visits.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In un messaggio a un’amica americana, Giulia scrive: "Domenica vengono a pranzo tutti i miei parenti: zii, cugini e nonni!" Che cosa significa correttamente la parola "parenti" in questo contesto?',
    answer: 'I familiari estesi come zii, cugini e nonni',
    distractors: [
      'Soltanto la madre e il padre di Giulia senza altri invitati',
      'I vicini di casa che abitano nello stesso palazzo residenziale',
      'Gli insegnanti della scuola superiore invitati a fine anno',
    ],
    rationale: 'In italiano "parenti" è un classico falso amico rispetto all’inglese "parents": designa l’intera cerchia dei familiari estesi (zii, cugini, nonni), mentre i genitori sono "i genitori".',
    wrongReasons: [
      'mother and father alone are called "genitori" in Italian, whereas "parenti" refers broadly to relatives.',
      'neighbors are called "vicini di casa" and Giulia specifically lists aunts, uncles, cousins, and grandparents.',
      'school teachers are "insegnanti" or "professori", not family relatives attending Sunday lunch.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una tabella ISTAT sintetica indica che il 64% delle famiglie con figli piccoli vicino ai nonni riceve aiuto settimanale per la cura dei bambini, contro il 22% delle famiglie trasferitesi in un’altra regione. Quale conclusione è meglio supportata dai dati?',
    answer: 'La vicinanza geografica facilita in modo decisivo il sostegno dei nonni',
    distractors: [
      'Le famiglie che cambiano regione non hanno mai bisogno di asili nido',
      'Quasi tutti i nonni italiani vivono all’estero lontano dai propri figli',
      'La distanza geografica non influisce minimamente sull’aiuto familiare',
    ],
    rationale: 'Il divario netto tra 64% e 22% dimostra come la prossimità abitativa renda molto più frequente il supporto settimanale dei nonni, evidenziando il maggiore bisogno di servizi pubblici per chi si trasferisce.',
    wrongReasons: [
      'receiving far less grandparent help (22%) actually increases reliance on daycare rather than eliminating the need.',
      'the table compares families living near grandparents versus those who moved regions, not seniors living abroad.',
      'a forty-two percentage point gap proves that geographic distance strongly shapes weekly family support.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un saggio breve sulla società italiana osserva: "Attorno al tavolo del pranzo domenicale si tramandano non solo ricette antiche, ma anche storie di famiglia, proverbi e ascolto reciproco." Quale funzione attribuisce l’autore a questa pratica?',
    answer: 'Trasmette memoria condivisa e coesione tra le generazioni',
    distractors: [
      'Serve unicamente a consumare il pasto nel minor tempo possibile',
      'Impedisce ai giovani di condividere opinioni davanti agli anziani',
      'Costituisce un obbligo legale regolato dai comuni italiani',
    ],
    rationale: 'Nel modello Prodotto-Pratica-Prospettiva, il pranzo della domenica va ben oltre l’aspetto alimentare: rafforza l’identità familiare, il dialogo tra generazioni e la trasmissione orale della memoria.',
    wrongReasons: [
      'Sunday family lunch is culturally characterized by unhurried conversation rather than rushing through a meal.',
      'the excerpt highlights mutual listening ("ascolto reciproco") rather than silencing younger family members.',
      'the gathering is an affectionate cultural custom, not a municipal legal requirement imposed on families.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una lettera formale al preside di un liceo di Verona, un padre scrive: "Gentile Dirigente, Le scrivo per ringraziarLa dell’attenzione dimostrata verso nostra figlia." Perché lo scrivente utilizza "Le" e "La" con la maiuscola?',
    answer: 'Per mantenere il registro formale di cortesia rivolto al preside',
    distractors: [
      'Perché sta scrivendo un messaggio confidenziale a un vecchio amico',
      'Perché si rivolge contemporaneamente a tutti gli studenti della classe',
      'Perché in italiano ogni pronome personale richiede sempre la maiuscola',
    ],
    rationale: 'Nel registro formale italiano ("Lei"), i pronomi indiretti e diretti ("Le", "La") si accordano alla terza persona singolare e nella corrispondenza formale si scrivono spesso con iniziale maiuscola in segno di rispetto.',
    wrongReasons: [
      'an informal message to an old friend would use "tu" forms ("ti scrivo", "ringraziarti") instead of formal "Lei".',
      'addressing an entire class would require plural pronouns ("vi scrivo") rather than singular courtesy forms.',
      'Italian does not capitalize every personal pronoun; capitalizing "Le" and "La" is a polite formal convention.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Fonte A (articolo): elogia la vicinanza affettiva nelle famiglie italiane. Fonte B (rapporto economico): segnala che la scarsità di asili nido in alcune province grava soprattutto sulle madri e sui nonni. Come si integrano le due fonti?',
    answer: 'Mostrano che la solidarietà familiare convive con carenze di servizi',
    distractors: [
      'Dimostrano che gli asili nido pubblici non sono apprezzati in Italia',
      'Smentiscono completamente il ruolo affettivo dei nonni nelle famiglie',
      'Provano che tutte le province italiane hanno identica offerta di nidi',
    ],
    rationale: 'Integrando le due fonti emerge un quadro equilibrato: i legami familiari sono una risorsa preziosa, ma in parte compensano lacune nei servizi pubblici per l’infanzia che meritano maggiori investimenti.',
    wrongReasons: [
      'Source B highlights a shortage of public nurseries rather than a lack of demand or appreciation for them.',
      'Source B complements Source A by adding structural context instead of denying grandparents’ emotional role.',
      'Source B specifically notes regional shortages in certain provinces, showing coverage is uneven across Italy.',
    ],
  },

  // Topic 1.2 (6 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo avviso di un’azienda di Torino: "Oltre ai dieci giorni obbligatori di congedo di paternità, offriamo due settimane aggiuntive retribuite ai neo-papà e orari flessibili al rientro." Quale misura propone l’azienda?',
    answer: 'Estendere il congedo retribuito per i padri con flessibilità oraria',
    distractors: [
      'Ridurre i giorni di permesso previsti dalla legge nazionale vigente',
      'Concedere la flessibilità oraria soltanto ai dirigenti senza figli',
      'Eliminare completamente il lavoro in presenza per tutti i dipendenti',
    ],
    rationale: 'L’annuncio descrive una politica di welfare aziendale che aggiunge due settimane retribuite al congedo di paternità legale e introduce orari flessibili per sostenere la condivisione dei ruoli familiari.',
    wrongReasons: [
      'the policy explicitly builds on top of ("oltre ai") the ten mandatory days rather than reducing legal leave.',
      'the flexible schedule is specifically offered to returning new fathers, not restricted to childless executives.',
      'offering flexible hours upon return does not abolish in-person work for the entire company workforce.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un sondaggio tra giovani coppie di Milano e Napoli, oltre il 78% dichiara di voler dividere equamente spese domestiche, cucina e cura dei figli. Quale cambiamento nei ruoli familiari riflette questo dato?',
    answer: 'Il passaggio verso una corresponsabilità più equilibrata nella coppia',
    distractors: [
      'Il ritorno rigido alla separazione tradizionale dei compiti di casa',
      'Il disinteresse crescente delle giovani coppie verso la vita familiare',
      'L’abbandono completo della cucina casalinga nelle città italiane',
    ],
    rationale: 'Un consenso del 78% tra giovani di Nord e Sud testimonia l’evoluzione culturale verso modelli paritari in cui entrambi i partner condividono lavoro retribuito e responsabilità domestiche.',
    wrongReasons: [
      'sharing cooking, bills, and childcare equally moves away from rigid traditional gender divisions.',
      'wanting to co-manage family responsibilities fairly reflects engagement with family life, not disinterest.',
      'dividing cooking duties equally confirms home cooking remains part of daily family life.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un dialogo familiare, Marco dice alla sorella: "Da quando papà è andato in pensione, ci dà una mano d’oro con la spesa e l’orto." Che cosa esprime l’espressione idiomatica "dare una mano d’oro"?',
    answer: 'Offrire un aiuto quotidiano davvero prezioso e generoso',
    distractors: [
      'Regalare gioielli costosi ai figli durante le festività invernali',
      'Rifiutare di collaborare ai lavori domestici dopo la pensione',
      'Chiedere un pagamento elevato per fare piccoli acquisti in paese',
    ],
    rationale: 'L’espressione idiomatica "dare una mano" significa aiutare; aggiungere "d’oro" intensifica la gratitudine indicando un sostegno pratico particolarmente generoso e prezioso per la famiglia.',
    wrongReasons: [
      'the idiom is figurative and refers to practical help with groceries and the garden, not giving gold jewelry.',
      'Marco expresses appreciation for his father’s active assistance rather than complaining about a refusal.',
      'there is no suggestion of payment; the father helps out of family solidarity after retiring.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Una scheda statistica mostra che le donne italiane dedicano ancora in media il doppio delle ore settimanali degli uomini al lavoro di cura non retribuito, sebbene il divario si riduca del 30% tra gli under 35. Che cosa indica la sintesi dei dati?',
    answer: 'La parità domestica avanza tra i giovani ma persiste un divario netto',
    distractors: [
      'Il lavoro domestico non retribuito è oggi diviso esattamente al 50% in ogni fascia',
      'Gli uomini sotto i 35 anni collaborano meno rispetto alle generazioni più anziane',
      'Le donne italiane non svolgono più lavoro retribuito fuori casa',
    ],
    rationale: 'I dati rivelano un trend in evoluzione ma incompleto: la generazione più giovane sta riducendo sensibilmente l’asimmetria (-30%), eppure la media nazionale mostra ancora un carico sproporzionato sulle donne.',
    wrongReasons: [
      'an overall two-to-one average gap proves unpaid caregiving is not yet split evenly across all age groups.',
      'a 30% reduction in the gap among under-35s shows younger men share more, not less, than older cohorts.',
      'the statistics measure unpaid domestic care hours and do not claim women have exited paid employment.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il post di un padre bolognese su un blog genitoriale: "Ho chiesto il part-time per sei mesi così posso accompagnare mio figlio all’asilo e seguire il suo inserimento con calma." Quale priorità guida la decisione del padre?',
    answer: 'Essere presente di persona nei primi mesi d’asilo del bambino',
    distractors: [
      'Cambiare definitivamente città trasferendosi all’estero per lavoro',
      'Evitare di iscrivere il figlio all’asilo fino alla scuola media',
      'Aumentare gli straordinari serali durante l’autunno scolastico',
    ],
    rationale: 'Il padre riduce temporaneamente l’orario lavorativo per accompagnare il figlio durante la fase delicata dell’inserimento all’asilo, confermando il coinvolgimento diretto dei padri nella cura.',
    wrongReasons: [
      'he requests six months of part-time work locally and never mentions moving abroad for a new job.',
      'his goal is to accompany his child into daycare smoothly, not to avoid preschool enrollment.',
      'switching to part-time reduces weekly work hours rather than adding evening overtime.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un articolo di sociologia nota che i ragazzi italiani spesso definiscono i propri genitori "un punto di riferimento" anche dopo i venticinque anni. Come va interpretato culturalmente questo legame?',
    answer: 'Come fiducia affettiva e dialogo continuo fra generazioni vicine',
    distractors: [
      'Come incapacità assoluta dei giovani di prendere decisioni lavorative',
      'Come assenza di amicizie coetanee nelle università italiane',
      'Come conseguenza di leggi che vietano ai ventenni di votare o viaggiare',
    ],
    rationale: 'Nella cultura familiare italiana mantenere uno stretto confronto affettivo con i genitori da adulti è percepito positivamente come legame di fiducia e consulenza, non necessariamente come mancanza di maturità.',
    wrongReasons: [
      'viewing parents as a trusted sounding board does not imply young adults cannot make career choices.',
      'close family ties coexist alongside active peer friendships in Italian high schools and universities.',
      'Italian citizens gain full voting and travel rights at eighteen, not after age twenty-five.',
    ],
  },

  // Topic 1.3 (6 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la locandina di un comune marchigiano: "Sagra dell’Olio Nuovo — Sabato e domenica in piazza: degustazioni dei frantoi locali, musica popolare e laboratori per bambini sulla raccolta delle olive." Che cosa celebra principalmente questa festa?',
    answer: 'Il raccolto stagionale locale e le tradizioni agricole del paese',
    distractors: [
      'L’apertura di un grande parco divertimenti internazionale permanente',
      'Una gara automobilistica notturna lungo le strade principali del centro',
      'Un convegno riservato esclusivamente a esportatori industriali esteri',
    ],
    rationale: 'La locandina valorizza i frantoi del territorio, la musica tradizionale e laboratori per i più piccoli, esemplificando la tipica sagra paesana italiana radicata nella stagionalità agricola.',
    wrongReasons: [
      'the poster announces a weekend harvest festival in the piazza, not a permanent theme park.',
      'activities consist of tastings, folk music, and children’s workshops rather than nighttime auto racing.',
      'holding family workshops in the town square shows it is a public community celebration, not a closed trade summit.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un volontario di una contrada senese spiega: "Molti visitatori conoscono soltanto la corsa del Palio, ma la nostra contrada organizza cene comunitarie, aiuta gli anziani e accoglie i bambini tutto l’anno." Quale malinteso vuole correggere?',
    answer: 'L’idea che la contrada esista solo come spettacolo turistico estivo',
    distractors: [
      'La convinzione che il Palio di Siena si svolga nei mesi invernali',
      'Il timore che le cene comunitarie siano vietate ai residenti locali',
      'La credenza che Siena si trovi nella regione del Piemonte',
    ],
    rationale: 'Il volontario chiarisce che le contrade sono prima di tutto comunità civiche permanenti di mutuo aiuto e appartenenza, superando lo sguardo superficiale che le riduce a un evento turistico.',
    wrongReasons: [
      'the volunteer does not debate the season of the race; he highlights year-round neighborhood mutual aid.',
      'community dinners are actively hosted by the contrada for residents rather than prohibited.',
      'the geographic location of Siena in Tuscany is not the cultural misconception addressed in his quote.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una cartolina scritta ad agosto, Chiara racconta: "A Ferragosto tutta la nostra famiglia si ritrova in montagna per la grigliata; qui in città non c’è anima viva!" Che cosa comunica l’espressione "non c’è anima viva"?',
    answer: 'Le strade cittadine sono completamente deserte per le vacanze',
    distractors: [
      'La città è affollata da migliaia di pendolari diretti agli uffici',
      'I negozi del centro restano aperti ventiquattr’ore su ventiquattro',
      'Gli abitanti hanno organizzato una grande sfilata musicale in centro',
    ],
    rationale: '"Non c’è anima viva" è un’espressione idiomatica che significa "non c’è nessuno", descrivendo vividamente le città italiane svuotate a metà agosto durante la tradizionale pausa di Ferragosto.',
    wrongReasons: [
      'the idiom means nobody is around, the exact opposite of crowded commuter streets.',
      'quiet August holidays typically mean many neighborhood shops close rather than staying open nonstop.',
      'an empty street without a soul contradicts the idea of a bustling central parade.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Il 6 gennaio in tutta Italia si celebra l’Epifania con la figura folklorica della Befana, che porta dolci ai bambini in una calza appesa. Perché molte associazioni di quartiere organizzano oggi "la Befana solidale"?',
    answer: 'Per unire una tradizione antica alla solidarietà verso famiglie bisognose',
    distractors: [
      'Per sostituire definitivamente il Natale con una sola festa scolastica',
      'Per vendere giocattoli di lusso esclusivamente ai turisti stranieri',
      'Per proibire la distribuzione di dolci tradizionali regionali',
    ],
    rationale: 'Le iniziative della "Befana solidale" rinnovano una ricorrenza popolare amatissima trasformandola in un momento di dono condiviso di giochi e libri per bambini di famiglie in difficoltà.',
    wrongReasons: [
      'Epiphany on January 6 closes the winter holiday season rather than replacing Christmas.',
      'solidarity drives collect and donate gifts to local children rather than selling luxury items to tourists.',
      'traditional sweets remain part of the custom alongside charitable donations of toys and books.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un rapporto regionale evidenzia che le sagre certificate "Sagra di Qualità" utilizzano almeno il 70% di ingredienti locali e stoviglie compostabili, aumentando del 25% gli incassi dei piccoli agricoltori. Quale valore combinano questi eventi?',
    answer: 'Custodia delle tradizioni culinarie, sostenibilità ed economia locale',
    distractors: [
      'Riduzione delle norme igieniche in cambio di plastica monouso gratuita',
      'Importazione di cibi industriali esteri per abbassare i costi',
      'Esclusione dei piccoli produttori agricoli dalle piazze comunali',
    ],
    rationale: 'La certificazione coniuga filiera corta (70% ingredienti del territorio), rispetto ambientale (stoviglie compostabili) e beneficio economico diretto (+25%) per gli agricoltori della zona.',
    wrongReasons: [
      'using compostable tableware reduces single-use plastic waste and maintains strict quality standards.',
      'sourcing at least 70% local ingredients directly opposes importing mass-produced foreign foods.',
      'a 25% revenue boost for small local farmers proves they are central beneficiaries, not excluded.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve ricordo di un ragazzo siciliano: "A Natale mio nonno ci insegna ancora a preparare i cannoli e i dolci di mandorla seguendo il quaderno scritto a mano da sua madre." Quale valore culturale è al centro del brano?',
    answer: 'La trasmissione familiare delle ricette come memoria affettiva',
    distractors: [
      'La preferenza per dolci confezionati comprati nei grandi supermercati',
      'Il desiderio di dimenticare le tradizioni culinarie della propria isola',
      'La competizione televisiva tra ristoranti stellati internazionali',
    ],
    rationale: 'Conservare un quaderno manoscritto e preparare insieme i dolci natalizi mostra come la gastronomia regionale italiana funzioni da ponte emotivo tra nonni, nipoti e antenati.',
    wrongReasons: [
      'making handmade cannoli and almond sweets from a family notebook contrasts with buying packaged desserts.',
      'passing down Sicilian holiday recipes actively preserves rather than erases island culinary heritage.',
      'the excerpt depicts an intimate home tradition with a grandfather, not a televised restaurant contest.',
    ],
  },

  // Topic 1.4 (6 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa circolare di un liceo linguistico di Genova: "Gli studenti del quarto anno svolgeranno 30 ore di PCTO presso il Museo del Mare, guidando visitatori stranieri e traducendo schede didattiche." Che cosa offre il progetto?',
    answer: 'Esperienza pratica sul campo collegata alle competenze linguistiche',
    distractors: [
      'Un viaggio ricreativo senza alcuna attività educativa o linguistica',
      'La sostituzione definitiva dell’Esame di Maturità con un tirocinio',
      'Un corso riservato esclusivamente agli studenti della scuola primaria',
    ],
    rationale: 'I PCTO (Percorsi per le Competenze Trasversali e l’Orientamento) integrano la formazione scolastica italiana con esperienze concrete sul territorio, qui applicando le lingue in un museo civico.',
    wrongReasons: [
      'guiding foreign visitors and translating educational sheets are substantive linguistic and civic tasks.',
      'PCTO hours complement upper-secondary study and prepare for, rather than abolish, the Esame di Stato.',
      'the circular explicitly addresses fourth-year upper-secondary ("liceo linguistico") students, not primary pupils.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Uno studente statunitense in scambio a Padova scrive nel diario: "Qui al liceo resto sempre nella stessa aula con i miei ventidue compagni e sono i professori a spostarsi tra una lezione e l’altra!" Quale effetto sociale produce spesso questo sistema?',
    answer: 'Favorisce legami stretti e senso di gruppo duraturo nella classe',
    distractors: [
      'Impedisce agli studenti di conoscere i compagni della propria sezione',
      'Elimina completamente la necessità di avere docenti specializzati',
      'Rende obbligatorio cambiare scuola superiore ogni anno scolastico',
    ],
    rationale: 'Condividere la stessa aula e quasi tutte le materie per cinque anni crea nella scuola superiore italiana una forte coesione tra compagni di classe, spesso fonte di amicizie che durano tutta la vita.',
    wrongReasons: [
      'spending every day together in one cohort strengthens peer familiarity rather than preventing it.',
      'subject-specialist teachers still teach each discipline by rotating from classroom to classroom.',
      'students stay together in the same school and section for five years instead of transferring annually.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Prima dell’Esame di Maturità, una studentessa di Firenze dice ai compagni: "In bocca al lupo a tutti per la prova orale di domani!" Come si risponde tradizionalmente a questo augurio in italiano?',
    answer: 'Con "Crepi il lupo!" oppure "Viva il lupo!" per ringraziare',
    distractors: [
      'Con "Buon appetito!" per augurare una pausa pranzo abbondante',
      'Con "Scusi tanto!" per chiedere perdono di un errore grave',
      'Con "ArrivederLa!" usato soltanto nei contratti commerciali',
    ],
    rationale: '"In bocca al lupo" è l’augurio idiomatico italiano più diffuso prima di un esame importante; per tradizione non si risponde "grazie" ma "Crepi!" (o, nella forma moderna animalista, "Viva il lupo!").',
    wrongReasons: [
      '"Buon appetito" is used before a meal rather than in reply to a good-luck wish before an exam.',
      '"Scusi tanto" is a formal apology and does not respond to a peer’s encouragement.',
      '"ArrivederLa" is a formal farewell and does not fit an informal peer idiom before an oral exam.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Una tabella del Ministero dell’Istruzione mostra che, tra gli iscritti alle scuole superiori italiane, il 55% sceglie un liceo, il 31% un istituto tecnico e il 14% un istituto professionale, con forte crescita degli istituti tecnici informatici e turistici. Che cosa rivela questo andamento?',
    answer: 'Prevale il percorso liceale ma cresce l’interesse per profili tecnici',
    distractors: [
      'Gli istituti tecnici e professionali sono stati chiusi in tutta Italia',
      'Oltre l’80% degli adolescenti sceglie un istituto professionale agricolo',
      'I licei attraggono oggi meno del 20% degli studenti italiani',
    ],
    rationale: 'I dati indicano che i licei restano la scelta maggioritaria (55%), ma quasi metà degli studenti (45%) opta per indirizzi tecnici e professionali sempre più richiesti dal mercato tecnologico e turistico.',
    wrongReasons: [
      'technical and vocational schools together account for 45% of enrollments and are expanding in key fields.',
      'vocational schools represent 14% overall, far below 80%, and technical growth is noted in IT and tourism.',
      'licei attract 55% of incoming upper-secondary students, well over half rather than under 20%.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Italia, un ragazzo appassionato di pallavolo o atletica si iscrive generalmente a una società sportiva di quartiere anziché a una squadra del proprio liceo. Quale aspetto della vita giovanile illustra questa abitudine?',
    answer: 'Lo sport pomeridiano si radica nelle associazioni del territorio',
    distractors: [
      'Gli studenti italiani non praticano sport fino all’età universitaria',
      'Le palestre di quartiere accettano soltanto atleti professionisti adulti',
      'L’educazione fisica è assente dai programmi delle scuole superiori',
    ],
    rationale: 'A differenza del modello scolastico statunitense, in Italia lo sport agonistico e amatoriale giovanile è organizzato principalmente da società sportive dilettantistiche comunali e di quartiere.',
    wrongReasons: [
      'Italian youth actively play volleyball, soccer, swimming, and track through local clubs starting in childhood.',
      'neighborhood sports clubs ("società sportive dilettantistiche") focus heavily on youth and amateur leagues.',
      'physical education ("scienze motorie") is a required class in Italian schools alongside after-school clubs.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la testimonianza di Elena dopo un anno di Servizio Civile Universale: "Ho aiutato nella biblioteca comunale e nei doposcuola per ragazzi: ho scoperto la mia vocazione per l’educazione." Che cosa ha guadagnato Elena dall’esperienza?',
    answer: 'Crescita personale e orientamento professionale tramite l’impegno civico',
    distractors: [
      'L’esenzione permanente dal pagamento delle tasse universitarie estere',
      'Un contratto a tempo indeterminato automatico in banca centrale',
      'La chiusura definitiva della biblioteca del proprio quartiere',
    ],
    rationale: 'Il Servizio Civile Universale combina utilità sociale per la comunità (biblioteca, doposcuola) e crescita orientativa per i giovani tra i 18 e i 28 anni.',
    wrongReasons: [
      'Elena highlights discovering her vocation in education rather than receiving foreign tuition waivers.',
      'civic service offers training and experience, not an automatic permanent contract at a central bank.',
      'her volunteering supported and enriched the municipal library rather than causing its closure.',
    ],
  },

  // Topic 1.5 (6 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi l’annuncio della Protezione Civile giovanile di Perugia: "Cerchiamo nuovi volontari tra 18 e 30 anni per corsi gratuiti di primo soccorso, prevenzione incendi boschivi e supporto alla popolazione." Qual è l’obiettivo del bando?',
    answer: 'Formare giovani cittadini pronti a tutelare territorio e comunità',
    distractors: [
      'Reclutare turisti stranieri per gite fotografiche a pagamento',
      'Sostituire i vigili del fuoco professionisti con studenti minorenni',
      'Raccogliere quote d’iscrizione elevate per corsi privati online',
    ],
    rationale: 'La Protezione Civile italiana si fonda anche su una capillare rete di volontariato formato gratuitamente in primo soccorso e prevenzione ambientale al servizio dei cittadini.',
    wrongReasons: [
      'the notice recruits local civic volunteers aged 18–30 rather than paying tourist photographers.',
      'volunteers must be at least 18 and support, rather than replace, professional emergency responders.',
      'the training courses in first aid and wildfire prevention are explicitly announced as free ("gratuiti").',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un quartiere periferico di Napoli, un’associazione di genitori e insegnanti apre ogni pomeriggio un’aula studio gratuita con libri donati e tutoraggio. Quale valore civico incarna questa iniziativa?',
    answer: 'La cittadinanza attiva che colma disuguaglianze educative locali',
    distractors: [
      'L’indifferenza delle famiglie verso il rendimento scolastico dei figli',
      'La privatizzazione completa dell’istruzione pubblica nel quartiere',
      'Il divieto per gli studenti di studiare insieme dopo l’orario di lezione',
    ],
    rationale: 'La collaborazione volontaria fra genitori, docenti e residenti dimostra come il terzo settore e l’associazionismo italiano promuovano inclusione educativa e pari opportunità.',
    wrongReasons: [
      'parents and teachers organizing free tutoring show deep dedication rather than indifference.',
      'a free volunteer study room complements public schools instead of privatizing education.',
      'opening a shared study space explicitly encourages collaborative afternoon learning.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Durante un’assemblea condominiale a Milano, una residente propone: "Dobbiamo remare tutti dalla stessa parte per trasformare il cortile in uno spazio verde sicuro." Che cosa significa "remare dalla stessa parte"?',
    answer: 'Collaborare uniti verso un obiettivo condiviso per il bene comune',
    distractors: [
      'Organizzare una gara di canottaggio nel fiume più vicino alla città',
      'Lasciare che una sola famiglia paghi tutte le spese del condominio',
      'Rinviare ogni decisione sul cortile evitando di parlare con i vicini',
    ],
    rationale: 'L’espressione figurata "remare dalla stessa parte" invita i vicini a superare i disaccordi e unire gli sforzi per realizzare un miglioramento utile all’intero condominio.',
    wrongReasons: [
      'the phrase is a cooperative metaphor for teamwork, not a literal proposal for a rowing competition.',
      'pulling together emphasizes shared responsibility rather than shifting all expenses onto one household.',
      'the resident urges collective action on the courtyard rather than postponing communication.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati ISTAT indicano oltre 360.000 istituzioni non profit attive in Italia, con un forte incremento di associazioni culturali e ambientali guidate da giovani sotto i 30 anni. Che cosa smentisce maggiormente questa statistica?',
    answer: 'Lo stereotipo secondo cui i giovani italiani sono apatici e disimpegnati',
    distractors: [
      'Il fatto che in Italia esistano associazioni dedicate alla tutela ambientale',
      'La possibilità per i cittadini di fondare gruppi culturali nel proprio comune',
      'L’importanza del terzo settore nella vita sociale dei quartieri',
    ],
    rationale: 'La crescita dell’associazionismo culturale e ambientale guidato dagli under 30 confuta il luogo comune dell’apatia giovanile, dimostrando una partecipazione civica concreta e diffusa.',
    wrongReasons: [
      'the statistic confirms rather than refutes the strong presence of environmental organizations in Italy.',
      'over 360,000 nonprofits prove citizens actively form and run local cultural associations.',
      'the high figure reinforces the civic significance of the third sector instead of refuting it.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In molte città italiane funzionano le "banche del tempo", dove i soci scambiano ore di competenze (ripetizioni di matematica, riparazioni domestiche, compagnia) senza usare denaro. Su quale principio si basano?',
    answer: 'La reciprocità paritaria in cui ogni ora di aiuto ha uguale valore',
    distractors: [
      'Il prestito bancario con tassi di interesse crescenti per i residenti',
      'La competizione commerciale tra aziende private di manutenzione',
      'La selezione dei soci esclusivamente in base al reddito annuo',
    ],
    rationale: 'Le banche del tempo rafforzano il senso di comunità valorizzando le competenze di ciascuno in modo paritario: un’ora di ripetizioni vale esattamente quanto un’ora di piccolo bricolage.',
    wrongReasons: [
      'time banks operate completely without money or financial interest rates.',
      'they foster non-commercial neighborly exchange rather than private business competition.',
      'membership depends on willingness to share time and skills rather than annual income.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve comunicato di un centro giovanile di Cagliari: "Abbiamo attivato uno sportello di ascolto e un gruppo di lettura aperto a studenti locali e internazionali per favorire nuove amicizie." Quale bisogno affronta il centro?',
    answer: 'Contrastare l’isolamento creando spazi accoglienti di incontro',
    distractors: [
      'Limitare l’iscrizione agli studenti nati esclusivamente in Sardegna',
      'Aumentare le ore obbligatorie di compiti scritti durante il fine settimana',
      'Vendere manuali universitari usati a prezzi maggiorati',
    ],
    rationale: 'Offrendo ascolto e gruppi di lettura misti tra studenti locali e internazionali, il centro promuove benessere relazionale, integrazione e senso di appartenenza nella comunità.',
    wrongReasons: [
      'the center specifically welcomes both local and international students to build friendships.',
      'a reading group and listening desk promote social well-being rather than adding mandatory homework.',
      'the announcement focuses on community connection and support, not reselling textbooks at a markup.',
    ],
  },

  // Topic 1.6 (6 items)
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il riassunto di un progetto comunale a Torino: "Con il programma ’Prendi in casa uno studente’, anziani autosufficienti offrono una camera a un universitario a canone simbolico in cambio di compagnia serale." Come funziona l’iniziativa?',
    answer: 'Uno scambio solidale tra ospitalità accessibile e compagnia quotidiana',
    distractors: [
      'Un ospedale geriatrico gestito interamente da studenti del primo anno',
      'Un’agenzia immobiliare che raddoppia gli affitti per gli studenti',
      'Un obbligo di trasferimento degli anziani in periferia',
    ],
    rationale: 'La coabitazione solidale allevia insieme il caro affitti per gli universitari fuori sede e la solitudine degli anziani autosufficienti, creando un ponte concreto fra generazioni.',
    wrongReasons: [
      'the program matches independent seniors ("autosufficienti") for companionship, not hospital medical care.',
      'rents are symbolic and affordable ("canone simbolico"), the opposite of doubling housing costs.',
      'seniors stay comfortably in their own homes rather than being relocated to the suburbs.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Secondo una serie storica ISTAT, la dimensione media della famiglia italiana è scesa da 3,3 componenti nel 1971 a circa 2,2 componenti oggi, mentre le famiglie unipersonali superano un terzo del totale. Quale tendenza emerge chiaramente?',
    answer: 'Nuclei familiari più piccoli e crescita delle persone che vivono sole',
    distractors: [
      'Aumento rapido delle famiglie con cinque o più figli in tutta Italia',
      'Scomparsa completa degli anziani che vivono autonomamente in casa',
      'Stabilità assoluta della struttura familiare italiana dal 1971 a oggi',
    ],
    rationale: 'Il calo da 3,3 a 2,2 membri e l’aumento dei nuclei unipersonali riflettono longevità elevata, denatalità e nuove scelte abitative, trasformando profondamente i bisogni urbani e sociali.',
    wrongReasons: [
      'a drop from 3.3 to 2.2 members reflects fewer children per household, not a surge in large families.',
      'one-person households exceeding a third of the total include many seniors living independently.',
      'a decrease of more than one full person per household shows major demographic change since 1971.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un piccolo comune montano dell’Abruzzo offre contributi per l’affitto e trasporto scolastico gratuito alle giovani coppie che si trasferiscono nel paese. Quale sfida demografica cerca di affrontare il sindaco?',
    answer: 'Lo spopolamento e il rischio di chiusura della scuola primaria locale',
    distractors: [
      'Il sovraffollamento estremo delle linee metropolitane sotterranee',
      'L’eccesso di grattacieli residenziali costruiti negli ultimi due anni',
      'La mancanza di interesse degli anziani nel restare nel proprio borgo',
    ],
    rationale: 'Molti borghi montani italiani soffrono denatalità ed emigrazione giovanile: attrarre nuove famiglie permette di tenere vive la scuola elementare, le botteghe e la vita comunitaria.',
    wrongReasons: [
      'small Abruzzo mountain villages do not suffer from overcrowded underground subway networks.',
      'depopulated hilltowns face vacant historic houses rather than an excess of newly built skyscrapers.',
      'the incentives specifically aim to attract young families with school-age children to sustain services.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un’intervista sul passaggio all’età adulta, un laureato di ventisei anni dice: "Attualmente vivo ancora con i miei, ma sto risparmiando per affittare un bilocale vicino al nuovo lavoro." Che cosa significa "attualmente"?',
    answer: 'In questo momento presente, oggi',
    distractors: [
      'In verità o sorprendentemente, contraddicendo un’idea precedente',
      'Molti anni fa durante l’infanzia trascorsa alle scuole elementari',
      'Sicuramente per sempre senza alcuna intenzione di cambiare casa',
    ],
    rationale: '"Attualmente" è un falso amico rispetto all’inglese "actually": in italiano significa "al momento attuale/oggi", mentre "actually" si traduce con "in realtà" o "effettivamente".',
    wrongReasons: [
      'translating "attualmente" as "actually/in truth" is a classic false-friend error for English speakers.',
      'the present tense "vivo ancora" refers to his current situation today, not his childhood years ago.',
      'he explicitly adds that he is saving to rent an apartment near his new job, so it is temporary.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Fonte 1 (articolo): attribuisce la denatalità italiana soprattutto all’incertezza lavorativa dei trentenni. Fonte 2 (sondaggio europeo): indica che nei Paesi con asili nido diffusi e congedi parentali ben retribuiti la natalità regge meglio. Quale politica congiunta sostengono entrambe le fonti?',
    answer: 'Lavoro più stabile per i giovani insieme a servizi accessibili per l’infanzia',
    distractors: [
      'Eliminazione dei congedi parentali retribuiti per ridurre le spese aziendali',
      'Chiusura degli asili nido comunali a favore della sola cura dei nonni',
      'Riduzione delle borse universitarie per anticipare l’uscita dagli studi',
    ],
    rationale: 'Le due fonti convergono nell’indicare che sostenere la scelta di formare famiglia richiede tanto contratti stabili per i giovani adulti quanto una rete accessibile di nidi e congedi retribuiti.',
    wrongReasons: [
      'Source 2 links well-paid parental leave to stronger birthrates, directly opposing eliminating paid leave.',
      'both sources point toward expanding accessible public childcare rather than closing municipal nurseries.',
      'neither source recommends cutting university grants as a remedy for youth job insecurity.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un documentario racconta una famiglia italo-senegalese a Brescia in cui i figli parlano italiano, wolof e dialetto locale, festeggiando insieme ricorrenze di entrambe le tradizioni. Che cosa evidenzia questo ritratto?',
    answer: 'La pluralità crescente delle famiglie nell’Italia contemporanea',
    distractors: [
      'L’impossibilità di mantenere vive due eredità culturali nella stessa casa',
      'La scomparsa totale della lingua italiana nelle scuole lombarde',
      'Il rifiuto delle tradizioni familiari da parte delle nuove generazioni',
    ],
    rationale: 'Le famiglie multiculturali e miste arricchiscono sempre più il tessuto sociale italiano, dimostrando come appartenenza locale, lingua nazionale e radici familiari possano convivere armoniosamente.',
    wrongReasons: [
      'the family celebrates both traditions harmoniously, disproving any claim of incompatibility.',
      'the children speak Italian alongside Wolof and local dialect, showing multilingualism rather than loss of Italian.',
      'combining family holidays and languages reflects active respect for heritage rather than rejection.',
    ],
  },

  // ===================== UNIT 2: LANGUAGE AND CULTURE ON IDENTITY (37 items) =====================
  // Topic 2.1 (7 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve estratto di un articolo dell’Accademia della Crusca: "Una lingua viva non è un museo chiuso: accoglie parole nuove per descrivere invenzioni moderne, ma merita cura e chiarezza." Qual è l’idea principale del passo?',
    answer: 'La lingua si evolve naturalmente nel tempo pur richiedendo cura espressiva',
    distractors: [
      'Bisogna proibire per legge ogni termine nato dopo il diciannovesimo secolo',
      'La grammatica italiana non serve più nella comunicazione scritta moderna',
      'Soltanto gli scienziati possono inventare parole nuove nei dizionari',
    ],
    rationale: 'La metafora della lingua viva contrapposta al museo chiuso mostra un approccio equilibrato: il cambiamento lessicale è fisiologico, ma chiarezza e consapevolezza linguistica restano essenziali.',
    wrongReasons: [
      'the excerpt rejects freezing language like a closed museum and accepts terms for modern inventions.',
      'calling for care and clarity ("cura e chiarezza") upholds thoughtful usage rather than abandoning grammar.',
      'the passage speaks broadly of a living language used by society, not exclusively by scientists.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un’intervista, una giovane scrittrice cresciuta a Palermo spiega: "Quando racconto l’affetto dei miei nonni mi viene spontaneo inserire espressioni siciliane; quando scrivo un saggio uso l’italiano formale." Che cosa dimostra questa scelta?',
    answer: 'La padronanza di più registri legati al contesto emotivo e comunicativo',
    distractors: [
      'La difficoltà della scrittrice nel ricordare la grammatica dell’italiano',
      'L’obbligo editoriale di evitare ogni riferimento alle regioni italiane',
      'La scomparsa dell’italiano formale nei saggi universitari contemporanei',
    ],
    rationale: 'Alternare italiano formale nei saggi ed espressioni siciliane nei ricordi familiari rivela competenza sociolinguistica matura e legame profondo tra lingua locale e affettività.',
    wrongReasons: [
      'choosing formal Italian for essays and Sicilian for family warmth shows skill across registers, not error.',
      'she freely includes Sicilian phrases in her storytelling rather than facing a ban on regional elements.',
      'she explicitly states she uses formal Italian when writing essays, confirming its active role.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Durante un colloquio di lavoro a Roma, la responsabile chiede al candidato: "Mi racconti un progetto di cui va particolarmente fiero." Quale registro impiega la responsabile e come dovrebbe rispondere il candidato?',
    answer: 'Registro formale ("Lei"), a cui il candidato risponde usando il "Lei"',
    distractors: [
      'Registro familiare ("tu"), a cui il candidato risponde con slang giovanile',
      'Registro plurale ("voi"), adatto soltanto a un discorso in stadio',
      'Registro informale, che richiede di chiamare la responsabile per soprannome',
    ],
    rationale: 'Le forme "racconti" (congiuntivo esortativo/imperativo di cortesia) e "va" (terza persona singolare) segnalano chiaramente il registro formale "Lei", che in un colloquio va ricambiato coerentemente.',
    wrongReasons: [
      'the third-person verb forms "racconti" and "va" indicate polite "Lei", not casual peer "tu" or slang.',
      '"mi racconti" and "va" are singular courtesy forms rather than plural "voi" addressed to a crowd.',
      'using nicknames in a formal job interview violates Italian professional register norms.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un’indagine ISTAT sull’uso della lingua in famiglia mostra che il 46% degli italiani parla prevalentemente italiano, il 32% alterna italiano e dialetto, e il 14% parla soprattutto dialetto (con percentuali più alte tra gli anziani). Quale quadro emerge?',
    answer: 'L’italiano prevale, ma la convivenza con i dialetti resta molto diffusa',
    distractors: [
      'Nessun cittadino italiano utilizza più il dialetto dentro le mura domestiche',
      'Quasi il 90% della popolazione parla esclusivamente dialetto in casa',
      'I giovani parlano più dialetto rispetto ai nonni in ogni fascia d’età',
    ],
    rationale: 'Sommando chi alterna le due lingue (32%) e chi usa soprattutto il dialetto (14%), quasi metà della popolazione mantiene un rapporto vivo con il dialetto accanto alla predominanza dell’italiano.',
    wrongReasons: [
      'nearly half of respondents (32% alternating + 14% primarily) actively use dialect at home.',
      'only 14% speak primarily dialect at home, far below 90%, while 46% speak mainly standard Italian.',
      'the survey explicitly notes dialect percentages are higher among older generations, not younger ones.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché molti nomi di luoghi, piatti tipici e cognomi italiani variano notevolmente da una regione all’altra (per esempio, "anguria" al Nord e "cocomero" al Centro)?',
    answer: 'La frammentazione storica preunitaria ha lasciato un lessico regionale ricco',
    distractors: [
      'Ogni regione inventa ogni anno nuovi nomi per confondere i turisti',
      'I dizionari italiani vietano l’uso di sinonimi regionali nei mercati',
      'Il clima della penisola impedisce di coltivare frutta nelle regioni centrali',
    ],
    rationale: 'I geosinonimi (parole diverse per lo stesso oggetto secondo la regione, come anguria/cocomero o gruccia/stampella) riflettono secoli di storia linguistica policentrica della penisola.',
    wrongReasons: [
      'regional synonyms ("geosinonimi") developed organically over centuries rather than as modern tricks for tourists.',
      'Italian dictionaries document regional terms respectfully instead of banning them in local markets.',
      'having different regional names for watermelon shows the fruit is familiar across regions, not uncultivable.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una recensione culturale, un giornalista scrive: "Con la sua ironia garbata, il comico non ha peli sulla lingua quando commenta la burocrazia." Che cosa significa "non avere peli sulla lingua"?',
    answer: 'Parlare con schiettezza dicendo apertamente ciò che si pensa',
    distractors: [
      'Pronunciare ogni parola sussurrando per timidezza sul palcoscenico',
      'Evitare qualsiasi argomento sociale durante gli spettacoli teatrali',
      'Recitare testi scritti esclusivamente in una lingua straniera',
    ],
    rationale: 'L’espressione idiomatica "non avere peli sulla lingua" descrive una persona franca e diretta che esprime le proprie critiche senza reticenze né ipocrisie.',
    wrongReasons: [
      'the idiom denotes bold candor rather than shy whispering onstage.',
      'commenting openly on bureaucracy directly contradicts avoiding social topics.',
      'it refers to outspoken honesty in Italian, not performing in a foreign language.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Fonte A: un linguista osserva che l’abuso di anglicismi inutili nei comunicati pubblici può escludere gli anziani. Fonte B: una ricercatrice nota che termini tecnici internazionali facilitano la collaborazione scientifica. Quale posizione sintetizza meglio entrambe?',
    answer: 'Usare termini chiari e accessibili nei testi civici, preservando precisione tecnica',
    distractors: [
      'Sostituire interamente l’italiano con l’inglese negli uffici anagrafici',
      'Rifiutare ogni scambio scientifico internazionale per evitare prestiti',
      'Ignorare la comprensibilità dei moduli pubblici destinati ai cittadini',
    ],
    rationale: 'La sintesi equilibrata riconosce che la scelta lessicale dipende dal pubblico: trasparenza in italiano chiaro per i servizi ai cittadini e lessico specialistico condiviso nella ricerca internazionale.',
    wrongReasons: [
      'replacing Italian in civic offices would worsen the exclusion of older citizens highlighted in Source A.',
      'rejecting international research contradicts Source B’s point on scientific collaboration.',
      'both sources value effective communication for their audiences rather than ignoring public clarity.',
    ],
  },

  // Topic 2.2 (6 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa scheda didattica di una mostra a Venezia: "Il dialetto veneziano fu per secoli lingua ufficiale della diplomazia e dei commerci marittimi della Serenissima, arricchendo anche l’italiano con parole come ’ciao’ e ’arsenale’." Quale fatto storico mette in luce?',
    answer: 'Il prestigio storico del veneziano e il suo contributo all’italiano',
    distractors: [
      'Il fatto che la parola "ciao" provenga dalla lingua inglese moderna',
      'L’assenza di documenti scritti in dialetto prima del ventesimo secolo',
      'Il divieto di usare il veneziano nei porti commerciali dell’Adriatico',
    ],
    rationale: 'La scheda illustra il rango storico del veneziano come lingua amministrativa e mercantile, ricordando come "ciao" (da "s’ciavo vostro", vostro servo) sia diventato uno dei saluti italiani più noti al mondo.',
    wrongReasons: [
      'the exhibit explicitly traces "ciao" to Venetian heritage rather than modern English.',
      'serving as the Republic’s diplomatic and trade language for centuries proves rich written documentation.',
      'Venetian was actively used in diplomacy and maritime commerce rather than banned in Adriatic ports.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché la diffusione della televisione pubblica RAI negli anni Cinquanta e Sessanta — con programmi educativi come "Non è mai troppo tardi" del maestro Alberto Manzi — segnò una svolta linguistica in Italia?',
    answer: 'Aiutò milioni di cittadini dialettofoni ad apprendere l’italiano comune',
    distractors: [
      'Obbligò tutte le regioni a chiudere i teatri popolari in dialetto',
      'Sostituì l’alfabeto latino con un nuovo sistema di scrittura televisivo',
      'Ridusse drasticamente il numero di persone capaci di leggere e scrivere',
    ],
    rationale: 'Il celebre programma alfabetizzatore di Alberto Manzi e la televisione nazionale resero l’italiano parlato familiare in ogni casa, contribuendo a ridurre l’analfabetismo e a unificare la lingua d’uso.',
    wrongReasons: [
      'regional dialect theater continued alongside national broadcasting rather than being shut down.',
      'Alberto Manzi taught standard Italian literacy using the normal Latin alphabet.',
      'the televised lessons helped hundreds of thousands earn literacy diplomas rather than reducing literacy.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una canzone contemporanea napoletana, il cantautore mescola strofe in napoletano e ritornello in italiano standard. Quale effetto stilistico ottiene principalmente questa scelta?',
    answer: 'Unisce intimità radicata nel territorio e respiro nazionale condiviso',
    distractors: [
      'Impedisce agli ascoltatori del resto d’Italia di capire il tema generale',
      'Dimostra che il cantautore non conosce né l’italiano né il napoletano',
      'Rende il brano identico a un’aria operistica del diciassettesimo secolo',
    ],
    rationale: 'Nella musica italiana contemporanea (dalla canzone d’autore al rap), l’alternanza fra dialetto e italiano valorizza l’autenticità emotiva locale rendendo al contempo il messaggio accessibile a un pubblico ampio.',
    wrongReasons: [
      'including a chorus in standard Italian helps nationwide audiences grasp the song’s theme.',
      'skilled alternation between two linguistic codes demonstrates expressive fluency, not ignorance.',
      'blending contemporary songwriting with dialect differs stylistically from seventeenth-century opera.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un liceo di Cagliari promuove un laboratorio teatrale bilingue italiano-sardo aperto anche agli studenti trasferitisi da altre regioni. Quale scopo culturale persegue la scuola?',
    answer: 'Trasmettere il patrimonio linguistico locale in modo inclusivo',
    distractors: [
      'Escludere gli studenti nati fuori dalla Sardegna dalle recite scolastiche',
      'Sostituire l’insegnamento dell’italiano con il solo sardo in ogni materia',
      'Eliminare il teatro classico dalle attività pomeridiane del liceo',
    ],
    rationale: 'Aprire il laboratorio bilingue anche ai nuovi residenti trasforma la lingua storica locale in uno strumento di accoglienza, dialogo interculturale e conoscenza condivisa del territorio.',
    wrongReasons: [
      'the prompt explicitly notes the workshop is open to students who moved from other regions.',
      'an extracurricular bilingual theater workshop enriches Italian instruction rather than replacing it.',
      'hosting a bilingual theater project does not eliminate classic drama from the school.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Uno studio sociolinguistico rileva che mentre l’uso esclusivo del dialetto tra i ventenni è diminuito, i post social e i podcast ironici che recuperano espressioni dialettali sono triplicati in cinque anni. Come si interpreta questo fenomeno?',
    answer: 'Il dialetto cambia funzione diventando risorsa creativa e identitaria',
    distractors: [
      'I dialetti regionali sono scomparsi definitivamente dal mondo digitale',
      'I giovani usano il dialetto soltanto per redigere atti legali formali',
      'I social media impediscono la diffusione delle espressioni locali',
    ],
    rationale: 'Anche se pochi giovani sono esclusivamente dialettofoni, il dialetto conosce una nuova vitalità simbolica e affettiva online come segno di ironia, radici familiari e originalità espressiva.',
    wrongReasons: [
      'tripling dialect use in podcasts and social posts shows digital vitality, not disappearance.',
      'legal deeds require formal standard Italian, whereas youth online use is playful and cultural.',
      'social platforms are acting as amplifiers of regional expressions rather than barriers.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve paragrafo di storia della lingua: "Nel Trecento le opere di Dante, Petrarca e Boccaccio diedero tale prestigio al volgare fiorentino da farne nei secoli il modello dell’italiano letterario." Quale fattore rese centrale il fiorentino?',
    answer: 'Il prestigio straordinario dei grandi scrittori toscani del Trecento',
    distractors: [
      'Una conquista militare di Firenze sull’intera penisola nel Trecento',
      'Un decreto dell’Unione Europea firmato nel ventesimo secolo',
      'L’assenza totale di poesie scritte in Sicilia o in Veneto nel Medioevo',
    ],
    rationale: 'A differenza di lingue unificate attorno a una capitale politica precoce, l’italiano nacque anzitutto come lingua culturale e letteraria modellata sulle "Tre Corone" toscane (Dante, Petrarca, Boccaccio).',
    wrongReasons: [
      'Florence did not militarily unify the Italian peninsula in the fourteenth century; unification occurred in 1861.',
      'literary Tuscan became the shared prestige model centuries before the modern European Union existed.',
      'Sicilian and Venetian poetic traditions flourished early too, even as Tuscan works won broad literary authority.',
    ],
  },

  // Topic 2.3 (6 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi l’avviso turistico della Provincia di Bolzano: "Tutti i cartelli dei sentieri alpini e le audioguide del museo sono disponibili in italiano, tedesco e ladino." Quale realtà linguistica riflette questo servizio?',
    answer: 'Il plurilinguismo ufficiale tutelato nel Trentino-Alto Adige',
    distractors: [
      'Il divieto di parlare italiano nei musei pubblici delle Alpi',
      'L’uso di lingue inventate soltanto per i visitatori estivi',
      'L’assenza di lingue storiche locali nel Nord Italia',
    ],
    rationale: 'In Alto Adige/Südtirol italiano e tedesco sono lingue co-ufficiali e il ladino è tutelato nelle valli dolomitiche storiche, garantendo diritti linguistici nei servizi e nella segnaletica.',
    wrongReasons: [
      'Italian is explicitly included first alongside German and Ladin on signs and audio guides.',
      'German and Ladin are historic living languages of the region, not invented tourist languages.',
      'the trilingual signage directly confirms the vitality of historic regional languages in northern Italy.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una conferenza scolastica a Milano, una studentessa nata in Italia da genitori egiziani racconta: "Parlo arabo a casa, italiano con gli amici e studio inglese a scuola: ogni lingua è una finestra in più sul mondo." Quale atteggiamento esprime verso il plurilinguismo?',
    answer: 'Lo vive come ricchezza culturale e apertura mentale positiva',
    distractors: [
      'Lo considera un ostacolo che impedisce di apprendere bene l’italiano',
      'Vorrebbe dimenticare la lingua familiare per integrarsi meglio',
      'Ritiene che a scuola sia inutile studiare lingue straniere',
    ],
    rationale: 'La metafora della "finestra in più sul mondo" esprime orgoglio per l’identità plurilingue dei "nuovi italiani", superando vecchi pregiudizi sul bilinguismo infantile e adolescenziale.',
    wrongReasons: [
      'calling each language an extra window on the world frames multilingualism as an asset, not a barrier.',
      'she speaks Arabic proudly at home rather than wishing to erase her family heritage language.',
      'she mentions studying English at school positively as part of her expanding linguistic repertoire.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un racconto contemporaneo, il narratore descrive la propria identità di seconda generazione come "un ponte tra due sponde del Mediterraneo". Che cosa comunica questa metafora?',
    answer: 'Un ruolo attivo di collegamento e dialogo tra due culture familiari',
    distractors: [
      'Un muro invalicabile che separa definitivamente due popoli vicini',
      'Il desiderio di interrompere ogni contatto con la terra dei genitori',
      'Un progetto ingegneristico stradale approvato dal ministero',
    ],
    rationale: 'La metafora del "ponte" valorizza l’identità ibrida come mediazione creativa capace di mettere in comunicazione storie, lingue e sensibilità delle due sponde del Mediterraneo.',
    wrongReasons: [
      'a bridge connects two shores rather than dividing them like an impassable wall.',
      'linking both shores expresses enduring connection rather than cutting ties with parental heritage.',
      'in a narrative about personal identity, "ponte" is figurative rather than a literal highway project.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un dossier educativo riporta che le scuole italiane con mediatori linguistici e laboratori di italiano L2 ottengono tassi di successo scolastico superiori del 18% per gli studenti appena arrivati, migliorando il clima dell’intera classe. Quale conclusione ne deriva?',
    answer: 'Il supporto linguistico mirato avvantaggia l’intera comunità scolastica',
    distractors: [
      'I laboratori di italiano L2 rallentano l’apprendimento dei compagni locali',
      'I mediatori linguistici sono superflui per gli studenti appena arrivati',
      'L’accoglienza linguistica produce risultati soltanto nelle università',
    ],
    rationale: 'I dati dimostrano che investire in mediazione culturale e italiano come seconda lingua (L2) non solo eleva il rendimento dei nuovi alunni (+18%), ma rafforza cooperazione e benessere per tutta la classe.',
    wrongReasons: [
      'the dossier states that the whole classroom climate improves rather than slowing down local peers.',
      'an 18% increase in academic success proves language mediators and L2 workshops are highly effective.',
      'the report examines school classrooms with newly arrived students, not solely university settings.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In alcuni comuni della Calabria e della Sicilia sopravvive da cinque secoli la lingua arbëreshë, portata da comunità albanesi storiche e oggi tutelata dalla Legge 482/1999. Che cosa testimonia questo esempio?',
    answer: 'La lunga storia multiculturale e plurilingue dell’Italia meridionale',
    distractors: [
      'Il fatto che le minoranze linguistiche esistano solo sulle Alpi',
      'L’arrivo della lingua arbëreshë in Italia soltanto nell’ultimo decennio',
      'L’assenza di tutela giuridica per le lingue minoritarie nel Sud',
    ],
    rationale: 'Le comunità arbëreshë del Mezzogiorno — insieme a quelle grecaniche e occitane — provano che la pluralità linguistica italiana abbraccia l’intera penisola da secoli.',
    wrongReasons: [
      'historic Arbëreshë communities in Calabria and Sicily show minorities exist in southern as well as Alpine Italy.',
      'the passage explicitly notes a five-century history rather than an arrival in the last decade.',
      'Law 482/1999 explicitly provides national legal protection for Arbëreshë and eleven other historic minorities.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi la descrizione di una biblioteca di quartiere a Torino: "Lo scaffale ’Mamma Lingua’ offre albi illustrati in italiano, romeno, arabo, cinese e francese affinché ogni famiglia possa leggere ai bambini fin da piccoli." Qual è lo scopo del progetto?',
    answer: 'Incoraggiare la lettura precoce valorizzando tutte le lingue familiari',
    distractors: [
      'Sostituire i libri in italiano con testi esclusivamente stranieri',
      'Riservare il prestito bibliotecario soltanto agli studenti universitari',
      'Scoraggiare i genitori dal leggere ad alta voce ai figli piccoli',
    ],
    rationale: 'Il progetto "Mamma Lingua" promuove l’amore per la lettura nella prima infanzia riconoscendo che la lingua materna e l’italiano si sostengono a vicenda nello sviluppo cognitivo.',
    wrongReasons: [
      'Italian books remain on the shelf alongside Romanian, Arabic, Chinese, and French picture books.',
      'picture books ("albi illustrati") are designed specifically for families with young children, not only university students.',
      'the shelf actively encourages shared reading aloud from early childhood onward.',
    ],
  },

  // Topic 2.4 (6 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo breve articolo di costume: "Dal tortellino conteso amichevolmente fra Bologna e Modena al caffè napoletano, il campanilismo italiano si manifesta spesso nell’orgoglio gastronomico per la propria città." Come viene descritto qui il campanilismo?',
    answer: 'Come affetto giocoso e fiero per le tradizioni del proprio territorio',
    distractors: [
      'Come un conflitto armato tra province moderne dell’Emilia-Romagna',
      'Come disinteresse totale dei cittadini verso la cucina regionale',
      'Come divieto di servire piatti tipici fuori dal comune di origine',
    ],
    rationale: 'L’articolo illustra il volto quotidiano e ironico del campanilismo: una rivalità amichevole tra città vicine che testimonia orgoglio per l’artigianato e la cucina locale.',
    wrongReasons: [
      'the excerpt describes friendly culinary pride ("conteso amichevolmente"), not modern armed conflict.',
      'debating the best tortellino or espresso demonstrates passionate pride rather than indifference.',
      'regional dishes are celebrated and shared nationwide rather than banned outside their hometown.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché uno studente straniero che viaggia da Venezia a Napoli nota architetture, tradizioni musicali e piatti profondamente diversi nonostante si trovi nello stesso Paese?',
    answer: 'Prima del 1861 la penisola comprendeva Stati con storie culturali autonome',
    distractors: [
      'Le venti regioni italiane non hanno ancora una Costituzione comune',
      'I collegamenti ferroviari tra Nord e Sud non esistono ancora oggi',
      'Ogni regione vieta l’importazione di libri provenienti da altre città',
    ],
    rationale: 'Secoli di repubbliche marinare, ducati rinascimentali e regni distinti prima dell’unificazione del 1861 hanno forgiato una straordinaria varietà regionale che ancora oggi caratterizza l’identità italiana.',
    wrongReasons: [
      'all twenty Italian regions share the single 1948 Republican Constitution.',
      'high-speed rail links Venice, Florence, Rome, and Naples daily in just a few hours.',
      'books, music, and cultural products circulate freely across all regions of Italy.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un dibattito televisivo sullo sport, un commentatore dice: "In campionato tifiamo divisi per il nostro campanile, ma quando gioca la Nazionale diventiamo una sola piazza azzurra." Che cosa simboleggia "il campanile"?',
    answer: 'L’appartenenza locale alla propria città o squadra cittadina',
    distractors: [
      'Un nuovo stadio coperto costruito vicino all’aeroporto internazionale',
      'La chiusura dei tornei calcistici regionali durante l’estate',
      'L’obbligo di suonare le campane prima di ogni partita di pallavolo',
    ],
    rationale: 'In italiano "il campanile" (da cui "campanilismo") simboleggia la propria comunità cittadina; il commentatore contrappone l’orgoglio locale al senso di unità nazionale attorno alla maglia azzurra.',
    wrongReasons: [
      'here "campanile" is a classic cultural symbol of hometown loyalty, not a literal stadium by an airport.',
      'the remark contrasts club rivalries with national-team unity rather than announcing tournament closures.',
      'it is a figurative reference to local identity, not a rule about ringing bells before games.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Il 2 giugno l’Italia celebra la Festa della Repubblica ricordando il referendum istituzionale del 1946, prima votazione nazionale a suffragio universale con la piena partecipazione delle donne. Perché questa data è centrale per l’identità civica?',
    answer: 'Segna la nascita della Repubblica democratica e del voto femminile nazionale',
    distractors: [
      'Commemora la fondazione dell’antica Roma nel primo secolo avanti Cristo',
      'Celebra soltanto l’inizio delle vacanze scolastiche estive',
      'Ricorda l’adozione della moneta unica europea nel 2002',
    ],
    rationale: 'Il 2 giugno 1946 i cittadini e, per la prima volta in un voto nazionale, le cittadine italiane scelsero la Repubblica ed elessero l’Assemblea Costituente, gettando le basi della democrazia contemporanea.',
    wrongReasons: [
      'the holiday commemorates the 1946 constitutional referendum, not the ancient founding of Rome.',
      'although it occurs in early June, its civic meaning is democratic and constitutional rather than seasonal.',
      'the euro entered circulation in 2002, unrelated to the 1946 birth of the Italian Republic.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un sondaggio Eurobarometro rivela che molti giovani italiani si sentono simultaneamente legati alla propria città, all’Italia e all’Europa ("identità a cerchi concentrici"). Quale interpretazione è più accurata?',
    answer: 'L’appartenenza locale, nazionale ed europea si rafforzano senza escludersi',
    distractors: [
      'Sentirsi europei costringe i giovani a rinunciare alle tradizioni regionali',
      'L’orgoglio cittadino impedisce di partecipare a programmi come Erasmus+',
      'Nessun giovane intervistato riconosce legami con la propria regione',
    ],
    rationale: 'Il modello dei "cerchi concentrici" mostra che l’identità contemporanea non è a somma zero: un giovane può amare il proprio borgo, sentirsi italiano e partecipare con convinzione alla cittadinanza europea.',
    wrongReasons: [
      'concentric identities coexist harmoniously rather than forcing youth to abandon regional traditions.',
      'local affection does not prevent students from embracing European exchanges like Erasmus+.',
      'the survey specifically highlights simultaneous attachment to hometown, country, and Europe.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa nota museale: "Le cinque regioni italiane a statuto speciale — Sicilia, Sardegna, Valle d’Aosta, Trentino-Alto Adige e Friuli-Venezia Giulia — godono di forme particolari di autonomia per ragioni storiche, geografiche o linguistiche." Quale motivo giustifica tale autonomia?',
    answer: 'Specificità geografiche, storiche e presenza di minoranze linguistiche',
    distractors: [
      'Il fatto che abbiano un numero maggiore di abitanti rispetto alla Lombardia',
      'La decisione di separarsi completamente dalla Repubblica italiana',
      'L’assenza di turismo culturale in queste cinque aree del Paese',
    ],
    rationale: 'La Costituzione italiana riconosce l’autonomia speciale alle due grandi isole e alle tre regioni alpine di confine per valorizzare specificità territoriali e tutelare comunità linguistiche storiche.',
    wrongReasons: [
      'Lombardy is Italy’s most populous region yet is an ordinary-statute region; size is not the criterion.',
      'special-statute regions remain integral parts of the Italian Republic under the Constitution.',
      'all five regions are major cultural and natural destinations rather than lacking tourism.',
    ],
  },

  // Topic 2.5 (6 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questo ritratto biografico esposto in una scuola di Ancona: "Maria Montessori (1870-1952), tra le prime donne medico in Italia, rivoluzionò la pedagogia mondiale progettando ambienti a misura di bambino basati sull’autonomia." Quale lascito viene celebrato?',
    answer: 'Un metodo educativo incentrato sull’autonomia e la curiosità del bambino',
    distractors: [
      'Un sistema scolastico rigido basato unicamente sulla memorizzazione forzata',
      'Un trattato di architettura dedicato esclusivamente agli stadi sportivi',
      'Una legge che vietava alle donne di iscriversi alle facoltà di medicina',
    ],
    rationale: 'Maria Montessori superò barriere di genere laureandosi in medicina e creò la "Casa dei Bambini", dando vita a un metodo pedagogico rispettoso dell’autonomia infantile oggi diffuso in tutto il mondo.',
    wrongReasons: [
      'Montessori pedagogy promotes hands-on autonomy and discovery rather than rigid rote memorization.',
      'she designed child-sized learning environments, not architectural manuals for sports stadiums.',
      'she broke gender barriers by becoming one of Italy’s first female physicians rather than barring women.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Ogni anno il 23 maggio migliaia di studenti italiani partecipano alle iniziative della "Giornata della Legalità" a Palermo e nelle scuole di tutta Italia in memoria di Giovanni Falcone, Paolo Borsellino e delle loro scorte. Quale messaggio trasmette questa commemorazione?',
    answer: 'L’impegno civile quotidiano dei cittadini e dei giovani contro le mafie',
    distractors: [
      'L’idea che la lotta alla criminalità riguardi soltanto il passato remoto',
      'La sospensione definitiva dell’educazione civica nei licei siciliani',
      'Una festa puramente sportiva priva di riflessione storica o etica',
    ],
    rationale: 'La memoria di Falcone e Borsellino educa le nuove generazioni alla responsabilità civica, dimostrando che legalità, giustizia e trasparenza si costruiscono ogni giorno nella scuola e nella società.',
    wrongReasons: [
      'engaging thousands of students every year emphasizes ongoing civic commitment, not a closed past.',
      'the commemoration actively strengthens civic education in Sicily and nationwide.',
      'it is an ethical and historical day of remembrance and citizenship rather than a sports festival.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Parlando della scienziata premio Nobel Rita Levi-Montalcini, che durante le leggi razziali del 1938 allestì un laboratorio clandestino nella propria camera da letto, un articolo la definisce "un faro di tenacia intellettuale". Che cosa evidenzia la metafora "un faro"?',
    answer: 'Una guida luminosa ed esemplare di coraggio e dedizione scientifica',
    distractors: [
      'Il fatto che la scienziata lavorasse come guardiana in un porto',
      'Il rifiuto della ricercatrice di condividere scoperte con i giovani',
      'La scelta di abbandonare la biologia dopo il 1938',
    ],
    rationale: 'Definire Rita Levi-Montalcini "un faro" sottolinea come la sua perseveranza contro le persecuzioni fasciste e la sua passione per la ricerca (fino ai cento anni) restino un esempio morale per gli studenti.',
    wrongReasons: [
      '"faro" (lighthouse) is a metaphor for moral and intellectual guidance, not a literal maritime job.',
      'Levi-Montalcini mentored young researchers and created scholarships, actively sharing science.',
      'setting up a secret bedroom laboratory proves she persisted in biology despite persecution.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Perché il 25 aprile (Festa della Liberazione) occupa un posto fondamentale nella memoria collettiva della Repubblica italiana?',
    answer: 'Ricorda la liberazione dal nazifascismo e il ritorno alla democrazia',
    distractors: [
      'Celebra l’inaugurazione della prima ferrovia ad alta velocità nel 2009',
      'Commemora l’unificazione del Regno d’Italia avvenuta nel marzo 1861',
      'Segna la firma dei Trattati di Roma sull’integrazione europea del 1957',
    ],
    rationale: 'Il 25 aprile 1945 ricorda la fine dell’occupazione nazifascista e il sacrificio della Resistenza, che rese possibile la nascita della Repubblica democratica e della Costituzione del 1948.',
    wrongReasons: [
      'high-speed rail milestones are modern infrastructure events unrelated to the 1945 Resistance.',
      'Italian unification occurred on March 17, 1861, distinct from Liberation Day on April 25.',
      'the Treaties of Rome were signed on March 25, 1957, twelve years after Liberation Day.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un progetto del Ministero della Cultura digitale intitola piazze e aule scolastiche a figure storiche femminili meno ricordate nella toponomastica tradizionale (come Elena Cornaro Piscopia, prima donna laureata al mondo a Padova nel 1678). Quale lacuna intende colmare?',
    answer: 'La sottorappresentazione storica delle donne nella memoria pubblica urbana',
    distractors: [
      'La mancanza di università fondate in Italia prima del Novecento',
      'L’assenza di donne interessate agli studi scientifici e umanistici',
      'Il divieto di intitolare strade a scienziati o scrittori italiani',
    ],
    rationale: 'Ricordare pioniere come Elena Cornaro Piscopia (laureata a Padova nel 1678) corregge lo squilibrio della toponomastica storica e offre modelli ispiratori più completi alle nuove generazioni.',
    wrongReasons: [
      'Padua (1222) and Bologna (1088) are among the oldest universities in the world, predating 1900 by centuries.',
      'Piscopia’s 1678 doctorate proves women pursued scholarship despite historical barriers.',
      'Italian cities have long named streets for writers and scientists; the initiative specifically broadens gender representation.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi questa targa commemorativa a Milano: "In questa via operava la tipografia clandestina che nel 1944 stampava giornali liberi a rischio della vita per informare la cittadinanza." Quale valore celebra la targa?',
    answer: 'Il coraggio civile nella difesa della libertà di stampa e democrazia',
    distractors: [
      'Il successo pubblicitario di una casa editrice commerciale moderna',
      'L’invenzione recente della stampa digitale a colori nel 2020',
      'La chiusura permanente di tutti i quotidiani cartacei della Lombardia',
    ],
    rationale: 'Le targhe e le pietre d’inciampo nelle città italiane mantengono viva nella vita quotidiana la memoria di chi rischiò la vita per conquistare libertà d’espressione e diritti civili.',
    wrongReasons: [
      'a clandestine Resistance print shop in 1944 fought censorship rather than running modern commercial ads.',
      'the plaque explicitly commemorates events in 1944, not digital printing technology from 2020.',
      'it honors historic print journalism under dictatorship rather than announcing newspaper closures.',
    ],
  },

  // Topic 2.6 (6 items)
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi l’opuscolo informativo di un liceo di Bologna sulla Legge 71/2017: "Ogni studente minorenne vittima di cyberbullismo può chiedere direttamente l’oscuramento rapido dei contenuti offensivi e rivolgersi al docente referente della scuola." Quale tutela garantisce questa legge?',
    answer: 'Rimozione tempestiva di contenuti offensivi e supporto scolastico dedicato',
    distractors: [
      'Divieto assoluto di possedere uno smartphone prima dei venticinque anni',
      'Chiusura permanente di tutti i portali didattici delle scuole statali',
      'Obbligo per gli studenti di risolvere da soli ogni episodio senza adulti',
    ],
    rationale: 'La Legge 71/2017 — prima normativa organica europea sul cyberbullismo — privilegia l’approccio educativo, istituisce un docente referente in ogni scuola e assicura procedure rapide di rimozione.',
    wrongReasons: [
      'the law regulates abusive online content and school prevention rather than banning smartphones until age 25.',
      'school educational portals remain active while dedicated teachers support safe digital citizenship.',
      'naming a school point-person specifically gives students trusted adult support instead of leaving them alone.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Uno studente italiano spiega a un ospite straniero: "Quando andiamo a cena da amici portiamo sempre un dolce o un fiore per fare bella figura." Quale valore culturale esprime questo gesto?',
    answer: 'Cortesia premurosa e rispetto verso l’ospitalità ricevuta',
    distractors: [
      'Desiderio di ostentare ricchezza per mettere in imbarazzo i padroni di casa',
      'Convinzione che i padroni di casa non abbiano preparato abbastanza cibo',
      'Obbligo fiscale previsto per tutte le cene private nei giorni festivi',
    ],
    rationale: 'Portare un piccolo pensiero (dolce, vino, fiori) quando si è invitati a cena incarna il senso più autentico della "bella figura": attenzione affettuosa e gratitudine verso chi ospita.',
    wrongReasons: [
      'bringing a modest pastry or flowers is a warm gesture of courtesy rather than awkward ostentation.',
      'guests bring a token out of politeness and gratitude, not because they doubt the host’s cooking.',
      'it is an informal social custom of hospitality, not a tax or legal requirement.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un podcast adolescenziale, Sofia confida: "Sui social tutti sembrano sempre perfetti, ma dietro lo schermo ognuno ha le proprie insicurezze; bisogna prendere tutto con le pinze." Che cosa consiglia con "prendere con le pinze"?',
    answer: 'Valutare con prudenza e spirito critico senza credere ingenuamente',
    distractors: [
      'Usare strumenti di cucina per riparare lo schermo del cellulare',
      'Condividere immediatamente ogni foto vista senza alcuna riflessione',
      'Eliminare tutti gli amici reali per seguire solo profili celebri',
    ],
    rationale: 'L’espressione idiomatica "prendere qualcosa con le pinze" significa accostarsi a un’informazione o a un’immagine con cautela critica, riconoscendo che i profili online sono spesso filtrati e parziali.',
    wrongReasons: [
      '"prendere con le pinze" is an idiom meaning to treat cautiously, not a literal kitchen-tongs repair.',
      'Sofia urges skeptical caution rather than impulsive sharing without reflection.',
      'she encourages realistic perspective on online perfection rather than abandoning real-life friends.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Un’indagine su 1.200 liceali italiani mostra che il 68% usa i social per scoprire libri, musica e gruppi di volontariato, mentre il 54% avverte stress dal confronto continuo con immagini ritoccate. Quale conclusione equilibrata sostengono i dati?',
    answer: 'Le reti digitali offrono stimoli creativi ma richiedono educazione critica',
    distractors: [
      'I social media provocano esclusivamente effetti negativi senza alcun beneficio',
      'Nessuno studente italiano subisce pressioni estetiche dalle piattaforme online',
      'Tutti i liceali leggono libri soltanto se obbligati dagli influencer',
    ],
    rationale: 'La compresenza di 68% (scoperta culturale e volontariato) e 54% (pressione estetica) dimostra che l’identità digitale è ambivalente e va accompagnata da spirito critico e limiti sani.',
    wrongReasons: [
      '68% using platforms to discover books, music, and volunteering disproves an exclusively negative view.',
      'more than half (54%) explicitly report stress from edited images, disproving the absence of pressure.',
      'discovering books through online communities reflects voluntary interest rather than coercion.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Molti giovani divulgatori italiani su podcast e video brevi raccontano storia dell’arte, scienza e libri classici con linguaggio accessibile ma rigoroso. Come trasforma questo fenomeno il rapporto tra giovani e cultura?',
    answer: 'Rende la cultura più partecipativa e vicina al linguaggio quotidiano',
    distractors: [
      'Sostituisce completamente l’esistenza delle biblioteche e dei musei',
      'Impedisce ai professori di consigliare romanzi durante l’anno scolastico',
      'Limita la divulgazione culturale soltanto a chi possiede un dottorato',
    ],
    rationale: 'I giovani divulgatori dimostrano che i media digitali possono amplificare la curiosità culturale, avvicinando coetanei a musei, scienza e letteratura senza banalizzarne i contenuti.',
    wrongReasons: [
      'cultural podcasts often inspire listeners to visit museums and read books rather than replacing them.',
      'online book discussions complement classroom reading rather than preventing teacher recommendations.',
      'young creators make scholarship accessible to wide audiences instead of restricting it to PhD holders.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Leggi il manifesto di una giornata "Senza Schermi in Piazza" organizzata da studenti di Trieste: "Domenica spegniamo le notifiche per quattro ore e torniamo a parlare guardandoci negli occhi tra musica dal vivo e scambio libri." Qual è l’invito degli studenti?',
    answer: 'Riscoprire il piacere della presenza reale e della conversazione diretta',
    distractors: [
      'Distruggere definitivamente i dispositivi digitali usati per lo studio',
      'Vietare la musica dal vivo nei parchi e nelle piazze cittadine',
      'Organizzare una gara di videogiochi online della durata di quattro ore',
    ],
    rationale: 'L’iniziativa non demonizza la tecnologia ma promuove un equilibrio consapevole ("disconnessione temporanea"), valorizzando l’incontro faccia a faccia, la lettura e la musica condivisa.',
    wrongReasons: [
      'pausing notifications for four hours promotes healthy balance rather than destroying study devices.',
      'live music is explicitly featured as part of the piazza gathering rather than prohibited.',
      'turning off screens for face-to-face conversation is the exact opposite of an online gaming contest.',
    ],
  },
];

module.exports = { APITL_ITEMS_U1_U2 };

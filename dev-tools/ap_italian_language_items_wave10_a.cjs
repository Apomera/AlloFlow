#!/usr/bin/env node
'use strict';

// Wave 10 deepening: 40 original text-accessible UTF-8 Italian AP Italian Language & Culture items
// Unit 1 (Families in Different Societies): +13 items [1.1:+1, 1.2:+2, 1.3:+2, 1.4:+3, 1.5:+2, 1.6:+3] -> 50 total
// Unit 2 (Language, Culture & Identity):    +13 items [2.1:+1, 2.2:+3, 2.3:+2, 2.4:+2, 2.5:+3, 2.6:+2] -> 50 total
// Unit 3 (Influences of Beauty & Art):      +14 items [3.1:+2, 3.2:+3, 3.3:+2, 3.4:+3, 3.5:+2, 3.6:+2] -> 50 total

const APITL_ITEMS_WAVE10_A = [
  // ===================== UNIT 1 (+13 items) =====================
  {
    unit: 1, topicId: '1.1', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Avviso del Comune di Reggio Emilia: «Il progetto "Cortili Aperti" mette in contatto famiglie con bambini piccoli e anziani del vicinato per condividere la lettura di fiabe e piccoli orti sul balcone.» Qual è l’obiettivo centrale del progetto?',
    answer: 'Coltivare legami quotidiani di fiducia tra generazioni nello stesso rione',
    distractors: [
      'Sostituire tutte le biblioteche pubbliche con negozi commerciali privati',
      'Obbligare gli anziani a trasferirsi fuori dal centro storico cittadino',
      'Limitare la lettura delle fiabe alle sole lezioni universitarie serali',
    ],
    rationale: 'Il programma avvicina famiglie giovani e residenti anziani attraverso attività semplici e condivise come la lettura di fiabe e la cura di piccoli orti domestici, rafforzando la coesione di quartiere.',
    wrongReasons: [
      'the notice describes a neighborhood civic initiative rather than replacing public libraries with private stores.',
      'the project invites older neighbors to participate locally instead of relocating them outside the city center.',
      'storytelling is shared with young children and families in residential courtyards rather than evening university classes.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Testimonianza di un giovane padre a Torino: «Quando ho chiesto il congedo di paternità per restare a casa il primo mese con nostra figlia, i colleghi mi hanno sostenuto e oggi dividiamo alla pari la cura quotidiana.» Che cambiamento riflette questo racconto?',
    answer: 'Una divisione più equa delle responsabilità genitoriali dentro la coppia',
    distractors: [
      'Il rifiuto dei padri italiani di occuparsi dei figli durante la prima infanzia',
      'La cancellazione per legge di ogni congedo familiare nelle aziende piemontesi',
      'L’obbligo di lasciare il lavoro in modo definitivo alla nascita di un figlio',
    ],
    rationale: 'La scelta del congedo paterno accolta positivamente in azienda testimonia l’evoluzione dei ruoli familiari contemporanei in Italia verso una maggiore corresponsabilità tra madre e padre.',
    wrongReasons: [
      'the father actively requested leave and shares daily childcare equally rather than rejecting caregiving duties.',
      'taking paternity leave directly demonstrates that family leave protections exist and are used in workplaces.',
      'he stayed home for the first month and returned to his colleagues instead of quitting his career permanently.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'ITL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In una lettera formale al dirigente scolastico di Verona, una madre scrive: «Gentile Preside, Le chiedo cortesemente un colloquio per discutere il percorso di mio figlio.» Quale funzione svolge il pronome «Le» nella frase?',
    answer: 'Esprime rispetto verso l’interlocutore usando il registro formale del Lei',
    distractors: [
      'Indica un tono confidenziale riservato agli amici d’infanzia e ai fratelli',
      'Si riferisce esclusivamente a un gruppo plurale di studentesse liceali',
      'Segnala rabbia aperta e disprezzo verso l’istituzione scolastica pubblica',
    ],
    rationale: 'In italiano «Le» (spesso con iniziale maiuscola nella corrispondenza formale) è il pronome indiretto di cortesia corrispondente al «Lei», appropriato quando ci si rivolge a un dirigente scolastico.',
    wrongReasons: [
      'informal intimacy with siblings or close friends uses "tu" and "ti" rather than the formal "Lei" pronoun.',
      'in this formal letter "Le" addresses a single principal politely, not a plural group of female students.',
      'pairing "Gentile Preside" with "cortesemente" conveys courteous respect rather than hostility or anger.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cronaca da Siena: «Durante tutto l’anno ogni contrada organizza cene comunitarie, battesimi simbolici e iniziative di solidarietà; la corsa in piazza rappresenta soltanto il momento più visibile di una vita associativa continua.» Che cosa chiarisce il brano?',
    answer: 'Le contrade funzionano come comunità civiche attive ben oltre il giorno del Palio',
    distractors: [
      'Le contrade si riuniscono soltanto per dieci minuti due volte all’anno',
      'L’appartenenza a una contrada è vietata alle famiglie nate a Siena',
      'Le tradizioni senesi escludono ogni forma di aiuto reciproco tra vicini',
    ],
    rationale: 'L’articolo sfata la lettura puramente turistica del Palio di Siena mostrando che le contrade sono vere reti sociali permanenti fondate su identità di quartiere, riti condivisi e solidarietà locale.',
    wrongReasons: [
      'the excerpt explicitly explains that neighborhood dinners and civic initiatives continue throughout the entire year.',
      'local Sienese families form the core membership of the contrade rather than being barred from joining.',
      'the passage directly cites solidarity initiatives as a central feature of contrada community life.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Racconto familiare in Calabria: «A fine estate zii, cugini e vicini si ritrovano in giardino all’alba per preparare insieme la passata di pomodoro in bottiglia per tutto l’inverno.» Quale valore comunitario emerge dalla scena?',
    answer: 'La conservazione del cibo diventa un rito collettivo di cooperazione familiare',
    distractors: [
      'Ogni famiglia preferisce cucinare in completo isolamento senza invitare nessuno',
      'La preparazione casalinga della conserva è proibita nei paesi calabresi',
      'Le scorte alimentari invernali vengono consumate interamente in un solo giorno',
    ],
    rationale: 'La preparazione collettiva della salsa di pomodoro a fine estate unisce economia domestica, trasmissione di saperi agricoli e convivialità tra parenti e vicini di casa.',
    wrongReasons: [
      'uncles, cousins, and neighbors gather together at dawn rather than working alone in strict isolation.',
      'preparing homemade tomato passata in the garden is a cherished regional tradition, not a prohibited act.',
      'the passage states that the bottled sauce is stored to last throughout the entire winter season.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Indagine scolastica a Bologna: il 78% degli studenti che partecipano a doposcuola gratuiti di peer-tutoring migliora i voti in matematica e riferisce un senso più forte di appartenenza alla classe. Quale deduzione è più coerente?',
    answer: 'Il sostegno scolastico tra pari favorisce insieme rendimento e inclusione sociale',
    distractors: [
      'L’aiuto tra compagni peggiora i risultati disciplinari e isola gli studenti',
      'Soltanto le lezioni private a pagamento migliorano il rendimento matematico',
      'Gli studenti che frequentano il doposcuola abbandonano prima gli studi liceali',
    ],
    rationale: 'I dati indicano un doppio beneficio del tutoraggio tra pari gratuito: rafforza la padronanza della matematica mentre costruisce relazioni collaborative che consolidano l’integrazione scolastica.',
    wrongReasons: [
      'a 78 percent improvement rate paired with stronger belonging contradicts claims of isolation or declining grades.',
      'the survey specifically highlights free after-school peer tutoring rather than costly private lessons.',
      'stronger academic performance and class belonging support persistence rather than causing early school dropout.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Intervista a una studentessa di un liceo classico di Palermo: «Oltre al greco antico e alla filosofia, quest’anno collaboriamo con l’archivio civico per digitalizzare lettere ottocentesche del nostro quartiere.» Che cosa dimostra questa esperienza?',
    answer: 'La scuola superiore collega gli studi umanistici alla memoria viva del territorio',
    distractors: [
      'Il liceo classico vieta agli studenti l’uso di qualsiasi strumento informatico',
      'Gli archivi storici italiani rifiutano ogni collaborazione con i giovani',
      'Le materie umanistiche sono state abolite dai programmi scolastici siciliani',
    ],
    rationale: 'Il percorso integra formazione classica e competenze digitali al servizio della comunità locale, dimostrando come la didattica attiva valorizzi il patrimonio documentario cittadino.',
    wrongReasons: [
      'students are actively digitizing nineteenth-century letters, showing clear use of modern digital tools.',
      'the civic archive partnered directly with the high school class rather than excluding young volunteers.',
      'the student explicitly mentions studying ancient Greek and philosophy alongside the archival project.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un dibattito giovanile a Padova, Marco dice: «Attualmente frequento il quinto anno di un istituto tecnico e preparo l’esame di maturità.» Qual è il significato esatto di «attualmente»?',
    answer: 'In questo momento, nel periodo presente',
    distractors: [
      'In realtà, contrariamente a quanto molti immaginano',
      'Di rado, soltanto in occasioni eccezionali',
      'In futuro, dopo aver concluso l’università',
    ],
    rationale: '«Attualmente» è un falso amico rispetto all’inglese «actually»: in italiano significa «al momento presente» (currently), mentre «in realtà» traduce «actually».',
    wrongReasons: [
      'the English sense of "actually" translates as "in realtà" or "effettivamente", not "attualmente".',
      'the adverb indicates current ongoing time rather than rarity or infrequency.',
      'Marco uses the present tense "frequent" to describe his current fifth year, not a post-university plan.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comunicato della Protezione Civile di Trento: «Oltre quattrocento giovani volontari hanno completato il corso di primo soccorso e monitoraggio ambientale per assistere i comuni montani durante le emergenze.» Che aspetto civico mette in luce il testo?',
    answer: 'La partecipazione attiva dei giovani nella tutela solidale del territorio locale',
    distractors: [
      'La completa assenza di associazioni di volontariato nelle regioni alpine',
      'La sostituzione dei soccorritori formati con turisti privi di preparazione',
      'Il divieto per i cittadini under trenta di partecipare alla vita comunitaria',
    ],
    rationale: 'Il volontariato di Protezione Civile rappresenta un pilastro storico della cittadinanza attiva in Italia, unendo formazione tecnica rigorosa e responsabilità collettiva verso i piccoli comuni.',
    wrongReasons: [
      'more than four hundred trained volunteers directly demonstrate a vigorous alpine volunteering network.',
      'the communiqué stresses completion of formal first-aid and environmental monitoring training.',
      'young adults are actively welcomed and trained rather than barred from civic service.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'ITL2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Articolo di sociologia urbana (Milano): «Le portinerie di quartiere nate negli ultimi anni offrono ritiro pacchi, orientamento per i servizi comunali e caffè sospeso per chi attraversa un momento difficile.» Quale bisogno contemporaneo affrontano?',
    answer: 'Ricostruire reti di prossimità e mutuo aiuto nelle grandi città moderne',
    distractors: [
      'Eliminare il trasporto pubblico sostituendolo con auto private di lusso',
      'Ridurre al minimo ogni scambio verbale tra gli abitanti dello stesso isolato',
      'Trasformare le piazze pubbliche in magazzini chiusi al passaggio pedonale',
    ],
    rationale: 'Le portinerie di comunità combinano servizi pratici quotidiani e solidarietà informale (come il caffè sospeso), contrastando la solitudine urbana e ricreando legami di vicinato.',
    wrongReasons: [
      'neighborhood concierges focus on local services and mutual aid rather than replacing transit with luxury cars.',
      'offering municipal guidance and community coffee encourages neighborly conversation instead of silence.',
      'these spaces stay open as welcoming local hubs rather than closing streets to pedestrians.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Rapporto demografico ISTAT: tra il 2004 e il 2024 la quota di famiglie composte da una sola persona in Italia è salita dal 25% al 36%, con un incremento marcato tra gli over 75. Quale implicazione sociale è più plausibile?',
    answer: 'Cresce la necessità di servizi domiciliari e reti contro l’isolamento degli anziani',
    distractors: [
      'La maggioranza delle abitazioni italiane ospita oggi più di dieci persone',
      'L’invecchiamento della popolazione non incide sulle politiche sanitarie locali',
      'Le famiglie unipersonali sono scomparse completamente dai centri urbani',
    ],
    rationale: 'L’aumento significativo dei nuclei unipersonali anziani evidenzia la transizione demografica italiana e rende prioritari l’assistenza domiciliare, l’accessibilità urbana e le reti di sostegno di prossimità.',
    wrongReasons: [
      'rising one-person households reaching 36 percent indicate smaller, not ten-person, living arrangements.',
      'a sharp increase among residents over seventy-five directly heightens demand for local healthcare planning.',
      'the ISTAT figures document an eleven-point rise in single-person households rather than their disappearance.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage da Cagliari: «Molti giovani laureati scelgono la coabitazione solidale con anziani autosufficienti: in cambio di un affitto simbolico offrono compagnia serale e aiuto per la spesa.» Che fenomeno descrive il brano?',
    answer: 'Una soluzione abitativa innovativa che unisce sostegno economico e compagnia reciproca',
    distractors: [
      'Una legge che proibisce agli studenti universitari di affittare stanze in Sardegna',
      'La fine definitiva di qualsiasi rapporto di solidarietà tra giovani e anziani',
      'Un programma alberghiero di lusso riservato ai visitatori internazionali',
    ],
    rationale: 'Il cohousing intergenerazionale risponde contemporaneamente al caro affitti per i giovani e alla solitudine degli anziani, rinnovando lo spirito della famiglia allargata in forme contemporanee.',
    wrongReasons: [
      'the report describes an encouraging housing arrangement for graduates rather than a ban on student rentals.',
      'sharing meals, errands, and company creates active intergenerational solidarity instead of ending it.',
      'symbolic rent in an older resident’s home is a social housing model, not a luxury tourist hotel.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un editoriale sulle nuove generazioni si legge: «I giovani italiani non restano in casa per pigrizia, bensì perché i contratti precari e gli affitti elevati ritardano l’autonomia.» Quale valore logico introduce «bensì»?',
    answer: 'Sostituisce un’affermazione negata con la spiegazione ritenuta corretta',
    distractors: [
      'Aggiunge un esempio secondario privo di legame con la frase precedente',
      'Introduce una concessione dubitativa sul costo delle abitazioni urbane',
      'Indica una sequenza temporale collocata esclusivamente nel passato remoto',
    ],
    rationale: 'In italiano formale la congiunzione avversativa «bensì» segue sempre una proposizione negativa («non... bensì...») per correggere un pregiudizio e introdurre la causa reale.',
    wrongReasons: [
      'the conjunction directly corrects the negated claim rather than adding an unrelated secondary example.',
      'it firmly affirms economic causes rather than expressing tentative doubt about housing prices.',
      'the sentence uses the present tense to explain a current structural trend, not a distant past sequence.',
    ],
  },

  // ===================== UNIT 2 (+13 items) =====================
  {
    unit: 2, topicId: '2.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Saggio di sociolinguistica (Firenze): «Molti italiani si riconoscono contemporaneamente nell’identità del proprio comune, della propria regione, della nazione e dell’Unione Europea, senza percepire queste appartenenze come incompatibili.» Quale concetto illustra il passo?',
    answer: 'L’identità pubblica italiana si articola su più livelli culturali complementari',
    distractors: [
      'L’orgoglio municipale costringe i cittadini a rifiutare la lingua italiana',
      'L’appartenenza europea ha cancellato tutte le tradizioni regionali italiane',
      'I residenti possono scegliere soltanto una singola appartenenza culturale',
    ],
    rationale: 'Il brano evidenzia la stratificazione identitaria tipica dell’Italia contemporanea, dove radici locali, cultura nazionale e cittadinanza europea convivono in modo fluido e complementare.',
    wrongReasons: [
      'the essay explains that municipal pride coexists harmoniously with national Italian identity rather than rejecting it.',
      'regional traditions remain active alongside European membership instead of being erased.',
      'citizens explicitly hold multiple layered belongings simultaneously without viewing them as mutually exclusive.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Intervista a una linguista dell’Accademia della Crusca: «I dialetti italiani non sono storpiature dell’italiano standard, ma lingue sorelle evolute autonomamente dal latino volgare nei vari territori.» Che cosa chiarisce la studiosa?',
    answer: 'I dialetti possiedono una propria storia linguistica autonoma derivata dal latino',
    distractors: [
      'I dialetti regionali sono nati soltanto dopo la diffusione della televisione',
      'L’italiano standard ha preceduto di secoli la nascita della lingua latina',
      'Parlare un dialetto in famiglia impedisce di imparare la grammatica italiana',
    ],
    rationale: 'Sul piano storico-linguistico i dialetti italoromanzi sono varietà autonome sviluppatesi direttamente dal latino parlato, parallele al fiorentino trecentesco da cui è nato l’italiano nazionale.',
    wrongReasons: [
      'regional dialects evolved centuries before modern television broadcast standard Italian nationwide.',
      'Vulgar Latin preceded both standard Italian and all regional Romance dialects across the peninsula.',
      'the linguist affirms the historical dignity of dialects rather than claiming they block learning standard Italian.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Recensione teatrale a Napoli: «Nelle commedie contemporanee l’alternanza tra italiano e napoletano non è semplice folklore, ma uno strumento espressivo per mostrare sfumature emotive e tensioni sociali.» Quale funzione svolge il cambio di codice?',
    answer: 'Arricchisce la caratterizzazione psicologica e sociale dei personaggi in scena',
    distractors: [
      'Rende il copione incomprensibile perfino agli stessi attori napoletani',
      'Serve unicamente a tradurre documenti legali provenienti dall’estero',
      'Dimostra che il teatro italiano evita ogni riferimento alla vita quotidiana',
    ],
    rationale: 'Il «code-switching» tra italiano standard e dialetto napoletano sul palcoscenico esprime intimità, ironia, conflitto generazionale e appartenenza di classe in modo autentico.',
    wrongReasons: [
      'the review praises the bilingual dialogue as an effective expressive device rather than an obstacle for performers.',
      'the stage plays explore everyday emotions and social tensions rather than foreign legal documents.',
      'blending Italian and Neapolitan roots the drama directly in lived daily reality.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'ITL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In una conversazione tra amici a Genova, Luca esclama: «Dai, non fare una tragedia, in bocca al lupo per il colloquio di domani!» Quale risposta idiomatica italiana è tradizionalmente attesa dopo «in bocca al lupo»?',
    answer: '«Crepi il lupo!» oppure «Viva il lupo!» per accogliere l’augurio',
    distractors: [
      '«ArrivederLa egregio signore!» per chiudere una pratica notarile',
      '«Scusi il disturbo» per rimproverare l’amico di aver parlato troppo',
      '«Buon appetito!» come formula riservata ai colloqui di lavoro formali',
    ],
    rationale: 'L’espressione idiomatica «in bocca al lupo» equivale a un caloroso augurio di buona fortuna; in italiano si risponde tradizionalmente «crepi!» (o nella variante moderna ecologista «viva il lupo!»).',
    wrongReasons: [
      'formal notary farewells using "Lei" clash with an informal friendly exchange between peers.',
      'the idiom expresses warm encouragement rather than an intrusion requiring an apology.',
      '"buon appetito" is used exclusively before eating meals, not in reply to good-luck wishes.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota istituzionale (Provincia Autonoma di Bolzano): «Nelle scuole e negli uffici pubblici dell’Alto Adige convivono italiano, tedesco e ladino, tutelati dallo Statuto di Autonomia come patrimonio condiviso.» Che cosa illustra questo modello?',
    answer: 'Il riconoscimento giuridico del plurilinguismo storico all’interno della Repubblica',
    distractors: [
      'L’imposizione di un’unica lingua ufficiale in ogni provincia alpina italiana',
      'La soppressione del ladino dai programmi scolastici delle valli dolomitiche',
      'L’obbligo per tutti i turisti stranieri di sostenere esami di tedesco',
    ],
    rationale: 'L’articolo 6 della Costituzione italiana e gli statuti speciali tutelano le minoranze linguistiche storiche come quelle tedesca e ladina in Alto Adige, promuovendo amministrazione e istruzione plurilingui.',
    wrongReasons: [
      'the note explicitly confirms three coexisting languages rather than a single enforced language.',
      'Ladin is protected alongside Italian and German under the autonomy statute instead of being suppressed.',
      'the policy governs public schools and civic offices for residents, not language exams for tourists.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'ITL2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Intervista a una scrittrice italo-somala di Roma: «Scrivere in italiano intrecciando proverbi e ritmi della lingua materna di mia nonna amplia le possibilità poetiche dell’italiano di oggi.» Quale prospettiva culturale emerge?',
    answer: 'Le voci plurilingui rinnovano la letteratura italiana arricchendone l’espressività',
    distractors: [
      'L’uso di riferimenti interculturali impoverisce il lessico letterario nazionale',
      'Solo gli autori nati nell’Ottocento possono contribuire alla lingua italiana',
      'La narrativa contemporanea rifiuta qualsiasi memoria familiare migratoria',
    ],
    rationale: 'La letteratura italofona contemporanea scritta da autrici e autori di origine migratoria trasforma l’ibridità culturale in creatività stilistica, allargando l’orizzonte dell’identità italiana.',
    wrongReasons: [
      'the writer explicitly emphasizes expanding poetic possibilities rather than impoverishing vocabulary.',
      'contemporary Italian literature evolves through living voices across backgrounds, not only nineteenth-century writers.',
      'weaving in her grandmother’s proverbs places family heritage at the very heart of her writing.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Articolo culturale (Trieste): «Città di confine tra mondo italiano, sloveno e mitteleuropeo, Trieste conserva nei caffè storici e nei nomi delle strade la memoria di un crocevia multiculturale unico.» Che cosa definisce l’identità triestina secondo l’autore?',
    answer: 'L’incontro storico di lingue, tradizioni e popoli lungo la frontiera adriatica',
    distractors: [
      'L’isolamento geografico assoluto da ogni influenza europea e mediterranea',
      'La distruzione dei caffè storici per costruire autostrade sopraelevate',
      'L’assenza di scambi culturali tra comunità italiane e slovene nel territorio',
    ],
    rationale: 'Trieste esemplifica come l’identità regionale italiana possa nascere dall’incrocio di culture di confine, visibile nell’architettura asburgica, nella letteratura di Svevo e Saba e nella vita dei caffè.',
    wrongReasons: [
      'the excerpt describes Trieste as a vibrant cultural crossroads rather than an isolated enclave.',
      'historic cafés are preserved as living witnesses to local memory rather than demolished.',
      'Italian, Slovenian, and Central European heritage coexist visibly in street names and cultural spaces.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Sondaggio nazionale sul «campanilismo»: il 71% degli intervistati dichiara forte orgoglio per i prodotti e il patrimonio del proprio comune, ma l’84% afferma che la collaborazione tra comuni vicini migliora il turismo culturale. Che bilancio emerge?',
    answer: 'L’attaccamento al campanile coesiste con la volontà di cooperare su scala territoriale',
    distractors: [
      'La rivalità tra paesi impedisce agli italiani di sostenere reti turistiche comuni',
      'Quasi nessuno prova più interesse per le tradizioni del proprio comune natale',
      'Gli intervistati chiedono di abolire ogni festa locale in favore di eventi unici',
    ],
    rationale: 'I dati superano lo stereotipo del campanilismo chiuso: il radicato orgoglio municipale (71%) si accompagna oggi alla consapevolezza (84%) che fare rete tra territori vicini crea valore condiviso.',
    wrongReasons: [
      'an 84 percent majority endorsing inter-municipal cooperation contradicts claims that rivalry blocks teamwork.',
      'the 71 percent local-pride result confirms deep ongoing attachment to hometown heritage.',
      'respondents favor connecting local sites collaboratively rather than abolishing local celebrations.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Pannello espositivo a Torino: «Nel 1907 Maria Montessori inaugurò a Roma la prima Casa dei Bambini, rivoluzionando la pedagogia mondiale grazie all’autonomia guidata e ad ambienti a misura d’infanzia.» Perché la sua figura è celebrata nella memoria collettiva?',
    answer: 'Per aver trasformato l’educazione moderna valorizzando l’autonomia del bambino',
    distractors: [
      'Per aver vietato l’accesso dei bambini piccoli alle scuole primarie romane',
      'Per aver progettato esclusivamente ponti ferroviari nell’Italia settentrionale',
      'Per aver imposto metodi mnemonici rigidi senza alcun materiale pratico',
    ],
    rationale: 'Medico e pedagogista, Maria Montessori rappresenta un’icona culturale italiana riconosciuta nel mondo per aver fondato un metodo educativo centrato sull’osservazione scientifica e sull’autonomia infantile.',
    wrongReasons: [
      'opening the Casa dei Bambini expanded early childhood education rather than barring young children.',
      'her historic contribution lay in medicine and pedagogy, not civil railroad engineering.',
      'the Montessori approach pioneered hands-on child-sized learning environments instead of rigid rote drills.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Commemorazione civica a Palermo (23 maggio): «Ogni anno migliaia di studenti arrivano in corteo sotto l’Albero Falcone per leggere pensieri sulla legalità e ricordare l’impegno dei magistrati Giovanni Falcone e Paolo Borsellino.» Quale valore trasmette questa ricorrenza?',
    answer: 'La memoria civile del coraggio etico come educazione attiva alla legalità',
    distractors: [
      'L’indifferenza delle nuove generazioni verso la giustizia e la costituzione',
      'Una semplice competizione sportiva priva di significato storico o civile',
      'Il tentativo di dimenticare la storia siciliana degli ultimi quarant’anni',
    ],
    rationale: 'La Giornata della Legalità del 23 maggio trasforma il ricordo di figure eroiche della magistratura in un rito educativo collettivo che coinvolge scuole di tutta Italia nella difesa democratica.',
    wrongReasons: [
      'thousands of participating students demonstrate active civic dedication rather than indifference toward justice.',
      'reading reflections under the Falcone Tree is a solemn civic commemoration, not an athletic contest.',
      'the annual gathering deliberately preserves public memory instead of erasing recent Sicilian history.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'ITL3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In un discorso pubblico sulla premio Nobel Rita Levi-Montalcini, una rettrice dichiara: «Nonostante le leggi razziali del 1938 le avessero precluso l’università, allestì un laboratorio nella propria camera da letto.» Quale rapporto esprime «nonostante»?',
    answer: 'Introduce un grave ostacolo che non riuscì a fermare la sua ricerca scientifica',
    distractors: [
      'Indica che le leggi razziali finanziarono con generosità il suo laboratorio',
      'Spiega una conseguenza automatica voluta dal regime fascista dell’epoca',
      'Suggerisce che la scienziata abbandonò definitivamente gli studi neurologici',
    ],
    rationale: 'La preposizione concessiva «nonostante» (seguita qui dal congiuntivo trapassato «avessero precluso») evidenzia la determinazione etica e intellettuale della scienziata di fronte a una persecuzione ingiusta.',
    wrongReasons: [
      'the racial laws barred her from university posts rather than funding her scientific work.',
      'setting up a bedroom laboratory defied regime restrictions instead of following an official policy.',
      'continuing research at home proves her unbroken dedication to neuroscience rather than abandoning it.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Ricerca universitaria (Bologna) sui social media giovanili: il 68% degli adolescenti dichiara di confrontare spesso la propria immagine con profili ritoccati, ma chi segue corsi di educazione ai media riduce del 40% l’ansia estetica. Quale conclusione è più solida?',
    answer: 'La lettura critica delle immagini digitali protegge l’autostima degli adolescenti',
    distractors: [
      'I filtri fotografici online non hanno alcun effetto sulla percezione di sé',
      'L’educazione ai media aumenta la pressione estetica tra gli studenti liceali',
      'Nessun adolescente italiano utilizza piattaforme digitali per esprimersi',
    ],
    rationale: 'L’indagine mostra che la pressione dei modelli ritoccati è diffusa (68%), ma l’alfabetizzazione visiva fornisce strumenti concreti per decostruire le immagini e proteggere il benessere personale.',
    wrongReasons: [
      'frequent self-comparison by 68 percent of teens directly shows edited images affect self-perception.',
      'media literacy courses achieved a 40 percent reduction in appearance anxiety rather than increasing pressure.',
      'widespread engagement with curated profiles clearly confirms active adolescent use of digital platforms.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Post di una creator culturale di Milano: «Ho scelto di mostrare anche gli errori dietro le quinte del mio lavoro, affinché chi mi segue sappia che la perfezione istantanea non esiste.» Quale funzione svolge «affinché»?',
    answer: 'Esprime lo scopo consapevole dietro la scelta comunicativa dell’autrice',
    distractors: [
      'Introduce la data precisa in cui è stato chiuso definitivamente il canale',
      'Nega qualsiasi utilità nel condividere esperienze oneste con il pubblico',
      'Indica una condizione impossibile collocata fuori dalla realtà lavorativa',
    ],
    rationale: '«Affinché» è una congiunzione finale (sempre seguita dal congiuntivo, qui «sappia») che chiarisce l’intenzione educativa della creator: promuovere un’immagine autentica e realistica sui social.',
    wrongReasons: [
      'the conjunction states a communicative purpose rather than a calendar date for shutting down a channel.',
      'showing behind-the-scenes mistakes actively affirms honesty instead of denying its value.',
      'the present subjunctive signals a realistic desired outcome for followers rather than an impossible condition.',
    ],
  },

  // ===================== UNIT 3 (+14 items) =====================
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Saggio di storia dell’arte (Urbino): «Nel Rinascimento italiano la bellezza non era considerata un lusso superfluo, ma l’espressione visibile dell’armonia matematica e della dignità civile della città.» Quale concezione estetica viene descritta?',
    answer: 'L’estetica rinascimentale unisce proporzione razionale e valore civico collettivo',
    distractors: [
      'Gli artisti rinascimentali rifiutavano ogni studio della geometria e prospettiva',
      'La bellezza architettonica era riservata soltanto a capanne isolate nei boschi',
      'Le città italiane evitavano di investire nelle piazze e nei palazzi pubblici',
    ],
    rationale: 'La cultura umanistica e rinascimentale, esemplificata dalla corte di Urbino, integrava scienza prospettica, misura armonica e funzione pubblica dell’arte per elevare la vita della comunità.',
    wrongReasons: [
      'Renaissance art deeply embraced mathematical harmony and perspective rather than rejecting geometry.',
      'the excerpt links aesthetic ideals directly to civic dignity in cities rather than isolated forest huts.',
      'Italian civic patronage invested heavily in public squares and palaces as shared expressions of order.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una recensione di una mostra a Ravenna si legge: «I mosaici bizantini colpiscono lo spettatore per la luminosità delle tessere dorate, benché siano stati realizzati oltre millecinquecento anni fa.» Che sfumatura introduce «benché»?',
    answer: 'Sottolinea il contrasto tra la grande antichità dell’opera e la sua vividezza attuale',
    distractors: [
      'Dimostra che i mosaici sono stati dipinti con vernici sintetiche moderne',
      'Afferma che il trascorrere dei secoli ha spento completamente i colori dorati',
      'Indica che i visitatori non possono entrare nelle basiliche di Ravenna',
    ],
    rationale: 'La congiunzione concessiva «benché» (seguita dal congiuntivo passato «siano stati realizzati») esalta lo stupore estetico di fronte alla straordinaria conservazione luminosa dei mosaici ravennati.',
    wrongReasons: [
      'the sentence explicitly dates the gold tesserae to more than fifteen hundred years ago, not modern paint.',
      'the reviewer praises their striking luminosity today rather than claiming the colors have faded.',
      'describing the impact on viewers directly confirms visitors experience the basilica mosaics firsthand.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Scheda del Ministero della Cultura (Matera): «I Sassi di Matera testimoniano un’architettura rupestre scavata nel tufo che raccoglieva l’acqua piovana attraverso cisterne collegate, adattandosi per secoli a un clima arido.» Che cosa mette in risalto la scheda?',
    answer: 'L’ingegno architettonico e idrico radicato nell’ambiente naturale della Basilicata',
    distractors: [
      'L’uso di grattacieli in acciaio costruiti nel ventesimo secolo sul mare',
      'L’abbandono di ogni sistema di raccolta dell’acqua piovana nel Mezzogiorno',
      'L’assenza di edifici storici tutelati dall’UNESCO nell’Italia meridionale',
    ],
    rationale: 'I Sassi di Matera, patrimonio UNESCO, coniugano estetica del paesaggio costruito e sostenibilità storica attraverso case scavate nella roccia calcarea e reti ingegnose di cisterne idriche.',
    wrongReasons: [
      'the passage describes rock-cut tuff architecture adapted to an inland arid landscape, not coastal steel skyscrapers.',
      'interconnected rainwater cisterns highlight sophisticated water collection rather than its abandonment.',
      'Matera is one of southern Italy’s most renowned UNESCO architectural heritage sites.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Guida architettonica (Vicenza): «Le ville progettate da Andrea Palladio nel Veneto univano la funzionalità di aziende agricole produttive alla simmetria classica di portici e timpani ispirati all’antichità romana.» Quale sintesi caratterizza l’opera palladiana?',
    answer: 'L’integrazione tra utilità agricola quotidiana ed eleganza architettonica classica',
    distractors: [
      'La separazione totale tra l’architettura rinascimentale e i modelli romani',
      'La costruzione di fortezze militari prive di qualsiasi finestra o portico',
      'L’eliminazione delle campagne venete intorno alle dimore signorili',
    ],
    rationale: 'Il modello palladiano ha influenzato l’architettura mondiale proprio perché fondeva esigenze economiche rurali (granai, barchesse) con proporzioni armoniche ispirate ai templi classici.',
    wrongReasons: [
      'Palladio drew directly on Roman porticos and pediments rather than breaking away from classical models.',
      'airy porticos and balanced facades distinguish Palladian villas from windowless military fortresses.',
      'the villas operated as working agricultural estates integrated into the Venetian countryside.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Rapporto sulla conservazione a Venezia: i sensori strutturali installati lungo i canali segnalano che le barriere mobili riducono i picchi di acqua alta sui basamenti marmorei, ma resta indispensabile il restauro continuo dell’umidità salina. Che cosa si deduce?',
    answer: 'La tutela del patrimonio veneziano richiede insieme grandi opere e manutenzione costante',
    distractors: [
      'Le barriere mobili rendono inutile qualsiasi intervento di restauro artistico',
      'L’acqua salmastra non provoca mai danni ai marmi storici delle chiese',
      'I tecnici hanno deciso di rimuovere tutti i sensori di monitoraggio strutturale',
    ],
    rationale: 'I dati di monitoraggio dimostrano che mitigare le maree eccezionali è necessario ma non sufficiente: la salvaguardia a lungo termine esige cure quotidiane contro la corrosione salina.',
    wrongReasons: [
      'the report explicitly states that continuous restoration against salt humidity remains indispensable.',
      'salt-driven moisture damage to marble foundations is the very hazard requiring ongoing conservation.',
      'structural sensors provide the monitoring data guiding conservation rather than being dismantled.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota critica su Italo Calvino: «Ne "Le città invisibili" il dialogo immaginario tra Marco Polo e Kublai Khan invita il lettore a osservare le città reali con sguardo nuovo, tra memoria, desiderio e responsabilità civile.» Qual è il tema centrale del libro?',
    answer: 'L’immaginazione letteraria aiuta a comprendere e ripensare la vita urbana reale',
    distractors: [
      'Un manuale stradale con gli orari ferroviari dell’Italia contemporanea',
      'Una cronaca sportiva dedicata esclusivamente alle regate veneziane',
      'Il rifiuto della letteratura di dialogare con la memoria e la società',
    ],
    rationale: 'Calvino utilizza cinquantacinque città fantastiche per interrogare il destino delle metropoli moderne, trasformando la narrativa filosofica in uno specchio critico della condizione umana.',
    wrongReasons: [
      'the poetic dialogue between Marco Polo and Kublai Khan is literary fiction, not a railway timetable.',
      'its themes center on memory, urban imagination, and civic responsibility rather than regatta sports.',
      'the book explicitly engages civic life and memory rather than turning away from society.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Introduzione a un festival di poesia (Mantova): «Fin dal Trecento la scelta di Dante Alighieri di scrivere la "Commedia" in volgare toscano invece che in latino aprì la grande letteratura a un pubblico più ampio.» Quale conseguenza storica sottolinea il testo?',
    answer: 'La legittimazione della lingua parlata come veicolo di alta espressione letteraria',
    distractors: [
      'L’abbandono della poesia italiana fino alla fine del ventesimo secolo',
      'Il divieto di pubblicare libri scritti in qualsiasi dialetto o lingua moderna',
      'La decisione di Dante di comporre il poema esclusivamente in lingua francese',
    ],
    rationale: 'Componendo la Divina Commedia in volgare, Dante dimostrò che la lingua viva della comunità poteva esprimere filosofia, scienza e poesia sublime, ponendo le basi dell’italiano letterario.',
    wrongReasons: [
      'Dante’s choice launched centuries of flourishing Italian literature rather than halting poetry.',
      'writing in Tuscan vernacular championed accessible living language instead of banning modern idioms.',
      'the excerpt specifically identifies Tuscan vernacular, not French, as the language of the Commedia.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Programma di sala (Teatro alla Scala di Milano): «Le prove aperte a biglietto ridotto e i laboratori per scuole superiori avvicinano i giovani all’opera lirica, sfatando l’idea che sia un genere chiuso ed elitario.» Quale strategia culturale adotta il teatro?',
    answer: 'Rendere il patrimonio operistico accessibile alle nuove generazioni di spettatori',
    distractors: [
      'Riservare tutti gli spettacoli lirici esclusivamente agli abbonati storici',
      'Sostituire l’orchestra dal vivo con proiezioni silenziose senza musica',
      'Chiudere il teatro agli studenti delle scuole superiori durante la stagione',
    ],
    rationale: 'L’opera lirica, nata in Italia come spettacolo popolare oltre che colto, viene oggi rilanciata dai grandi teatri attraverso prezzi accessibili e percorsi didattici dedicati agli studenti.',
    wrongReasons: [
      'reduced-price open rehearsals deliberately broaden access beyond longtime subscribers.',
      'inviting youth to live opera rehearsals celebrates live musical performance rather than silent projections.',
      'high school workshops actively welcome students inside the opera house during the season.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Saggio sul cinema italiano del dopoguerra: «Girando per le strade reali con attori non professionisti e dialoghi quotidiani, il Neorealismo trasformò la povertà e la dignità della gente comune in cinema universale.» Che rivoluzione estetica realizzò questo movimento?',
    answer: 'Portò la verità sociale quotidiana al centro del linguaggio cinematografico',
    distractors: [
      'Ambientò tutte le storie in castelli fantastici costruiti dentro studi chiusi',
      'Eliminò ogni riferimento alle difficoltà economiche del dopoguerra italiano',
      'Usò esclusivamente costumi aristocratici del Seicento e dialoghi in latino',
    ],
    rationale: 'Registi come Rossellini, De Sica e Visconti abbandonarono l’artificio dei teatri di posa per filmare l’Italia reale del dopoguerra, influenzando profondamente il cinema mondiale.',
    wrongReasons: [
      'Neorealist directors filmed on real streets rather than building fantasy castles on closed soundstages.',
      'depicting postwar hardship alongside human dignity was the central hallmark of Neorealism.',
      'everyday spoken dialogue and ordinary citizens replaced aristocratic period dramas and Latin.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'ITL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In una recensione musicale su un concerto a Cremona, il critico scrive: «La liutaia ha costruito un violino dal suono caldo e limpido, degno della migliore bottega artigiana.» Che cosa significa «bottega artigiana» in questo contesto?',
    answer: 'Un laboratorio specializzato dove si trasmettono saperi manuali di alta qualità',
    distractors: [
      'Un grande supermercato industriale privo di lavorazioni manuali',
      'Una stazione ferroviaria progettata per i treni ad alta velocità',
      'Un archivio digitale che non produce alcun oggetto musicale fisico',
    ],
    rationale: 'La tradizione liutaia di Cremona (patrimonio immateriale UNESCO) vive nelle botteghe artigiane, laboratori familiari e di maestri dove la maestria manuale si tramanda di generazione in generazione.',
    wrongReasons: [
      'an artisan workshop emphasizes handcrafted mastery rather than mass-market supermarket retail.',
      'a violinmaker’s studio crafts acoustic instruments and has no connection to high-speed train stations.',
      'the luthier built a physical wooden violin rather than maintaining a purely digital archive.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Articolo di design (Milano): «Nel disegno industriale italiano la sfida storica consiste nel coniugare bellezza delle forme, durata nel tempo e semplicità d’uso negli oggetti quotidiani, dalla caffettiera alla lampada.» Quale principio ispira il Made in Italy descritto?',
    answer: 'L’unione equilibrata tra estetica curata, praticità quotidiana e longevità',
    distractors: [
      'La produzione di oggetti fragili destinati a essere gettati dopo un giorno',
      'Il disinteresse completo per la comodità d’uso degli oggetti domestici',
      'La rinuncia a qualsiasi ricerca estetica nella progettazione industriale',
    ],
    rationale: 'Il design italiano celebre nel mondo nasce dal dialogo tra cultura progettuale e manifattura artigianale, rendendo funzionali e durevoli anche gli strumenti più comuni della vita domestica.',
    wrongReasons: [
      'the excerpt emphasizes lasting durability over time rather than disposable single-day products.',
      'simplicity of everyday use is explicitly paired with visual beauty as a core design goal.',
      'refined form remains essential to Italian industrial design alongside functionality.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dossier sulla moda etica a Prato: le aziende tessili che rigenerano lana riciclata riducono del 65% il consumo di acqua rispetto alla fibra vergine, mantenendo standard elevati per l’alta sartoria. Quale conclusione emerge dai dati?',
    answer: 'La tradizione tessile italiana può innovare in senso ecologico senza perdere qualità',
    distractors: [
      'La lana rigenerata consuma molta più acqua rispetto alle fibre nuove',
      'I tessuti riciclati non possono mai soddisfare gli standard sartoriali italiani',
      'Il distretto tessile di Prato ha cessato ogni attività produttiva sostenibile',
    ],
    rationale: 'L’esperienza storica della lana rigenerata di Prato dimostra come economia circolare e prestigio sartoriale siano pienamente compatibili, riducendo drasticamente l’impatto idrico della moda.',
    wrongReasons: [
      'the dossier reports a 65 percent reduction in water use rather than higher consumption.',
      'the text explicitly notes that regenerated wool meets high tailoring quality standards.',
      'Prato textile firms are actively leading circular wool production instead of halting sustainable work.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cronaca culturale da Napoli: «I murales realizzati da artisti locali insieme ai ragazzi del Rione Sanità hanno trasformato facciate degradate in un museo a cielo aperto che attira visitatori e orgoglio civico.» Che ruolo svolge l’arte urbana qui?',
    answer: 'Rigenera spazi trascurati rafforzando l’identità e la partecipazione del quartiere',
    distractors: [
      'Danneggia deliberatamente i monumenti antichi impedendo le visite culturali',
      'Allontana i giovani residenti da ogni progetto creativo del proprio rione',
      'Riduce l’interesse dei visitatori per la storia contemporanea di Napoli',
    ],
    rationale: 'L’arte pubblica partecipata nei quartieri popolari unisce espressione estetica, riscatto sociale e valorizzazione turistica sostenibile costruita insieme agli abitanti.',
    wrongReasons: [
      'the murals revitalize neglected walls into an open-air museum rather than damaging historic monuments.',
      'local youth collaborated directly with artists instead of being excluded from creative projects.',
      'the initiative attracts visitors and boosts civic pride rather than discouraging cultural interest.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comunicato dell’Istituto Centrale per il Restauro (Roma): «Ogni intervento di restauro deve essere riconoscibile e reversibile, così da proteggere l’opera originale senza cancellare le tracce autentiche della sua storia.» Qual è la regola etica fondamentale indicata?',
    answer: 'Rispettare l’integrità storica dell’opera evitando falsificazioni irreversibili',
    distractors: [
      'Ridipingere completamente i capolavori antichi con colori lucidi permanenti',
      'Nascondere agli studiosi ogni parte restaurata affinché sembri originale',
      'Sostituire tutte le tele storiche con stampe industriali non documentate',
    ],
    rationale: 'La scuola italiana del restauro, ispirata ai principi di Cesare Brandi, impone interventi documentati, riconoscibili e reversibili per tutelare l’autenticità materiale e storica del patrimonio.',
    wrongReasons: [
      'irreversible repainting with modern glossy colors directly violates the reversibility standard.',
      'restoration work must remain distinguishable to scholars rather than disguising additions as original.',
      'the institute protects original artworks carefully instead of swapping them for undocumented prints.',
    ],
  },
];

module.exports = { APITL_ITEMS_WAVE10_A };

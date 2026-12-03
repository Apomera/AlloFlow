#!/usr/bin/env node
'use strict';

// Wave 10 deepening: 40 original text-accessible UTF-8 Italian AP Italian Language & Culture items
// Unit 4 (Science & Technology):  +13 items [4.1:+1, 4.2:+3, 4.3:+2, 4.4:+3, 4.5:+2, 4.6:+2] -> 50 total
// Unit 5 (Quality of Life):       +14 items [5.1:+2, 5.2:+3, 5.3:+2, 5.4:+3, 5.5:+2, 5.6:+2] -> 50 total
// Unit 6 (Global Challenges):     +13 items [6.1:+1, 6.2:+3, 6.3:+2, 6.4:+2, 6.5:+3, 6.6:+2] -> 50 total

const APITL_ITEMS_WAVE10_B = [
  // ===================== UNIT 4 (+13 items) =====================
  {
    unit: 4, topicId: '4.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati ISTAT sulle competenze digitali: nei comuni montani dove la biblioteca civica ha aperto uno sportello gratuito di facilitazione digitale, l’uso dei servizi sanitari online da parte degli over 65 è raddoppiato in un anno. Che cosa dimostra il risultato?',
    answer: 'L’accompagnamento umano locale è decisivo per colmare il divario digitale',
    distractors: [
      'Gli anziani dei comuni montani rifiutano di utilizzare qualsiasi servizio sanitario',
      'La sola posa dei cavi internet risolve ogni difficoltà senza supporto formativo',
      'Le biblioteche pubbliche non svolgono più alcun ruolo nella vita dei piccoli paesi',
    ],
    rationale: 'Il raddoppio dell’accesso ai servizi digitali dimostra che l’inclusione tecnologica richiede non solo infrastrutture di rete, ma anche sportelli gratuiti e tutoraggio in presenza per i cittadini.',
    wrongReasons: [
      'doubling online healthcare usage among residents over 65 shows strong adoption once guidance is offered.',
      'the sharp improvement followed opening an in-person digital help desk, not installing cables alone.',
      'the civic library served as the essential hub driving digital inclusion in mountain municipalities.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comunicato di un ospedale universitario di Pisa: «Grazie al nuovo programma di telecardiologia, i pazienti delle isole minori trasmettono l’elettrocardiogramma in tempo reale agli specialisti senza affrontare lunghi viaggi in traghetto.» Qual è il vantaggio principale?',
    answer: 'Garantisce diagnosi rapide a distanza riducendo i disagi geografici dei pazienti',
    distractors: [
      'Chiude tutti gli ambulatori locali impedendo ai medici di visitare i malati',
      'Obbliga ogni paziente isolano a prendere il traghetto ogni settimana',
      'Sostituisce i cardiologi con apparecchi privi di controllo medico umano',
    ],
    rationale: 'La telemedicina applicata alle isole minori e alle aree interne italiane migliora l’equità del Servizio Sanitario Nazionale, portando consulenze specialistiche tempestive direttamente sul territorio.',
    wrongReasons: [
      'telecardiology connects local patients to specialists rather than shutting down community care.',
      'real-time remote monitoring specifically spares island residents long ferry trips for routine checks.',
      'electrocardiograms are transmitted directly to human hospital specialists for timely evaluation.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Intervista a una ricercatrice biomedica di Pavia: «La collaborazione tra laboratori pubblici italiani e centri europei permette di condividere banche dati genomiche e accelerare terapie per malattie rare.» Che valore scientifico sottolinea?',
    answer: 'La ricerca aperta e cooperativa accelera progressi impossibili per un solo centro',
    distractors: [
      'I laboratori pubblici preferiscono nascondere i propri dati per rallentare le cure',
      'Le malattie rare non possono trarre beneficio dalla ricerca genomica moderna',
      'La scienza medica italiana evita qualsiasi collaborazione con partner europei',
    ],
    rationale: 'Nel campo delle malattie rare i campioni clinici di un singolo paese sono limitati; la condivisione trasparente dei dati tra istituti pubblici europei accelera la scoperta di cure mirate.',
    wrongReasons: [
      'the researcher highlights open sharing of genomic databases rather than concealing results.',
      'shared genomic datasets are explicitly described as speeding up treatments for rare diseases.',
      'cross-border European collaboration is presented as a core strength of Italian biomedical research.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un opuscolo sanitario nazionale si legge: «Prima di assumere un farmaco nuovo, consulti sempre il Suo medico curante e legga il foglietto illustrativo.» Perché il testo adopera gli imperativi «consulti» e «legga»?',
    answer: 'Per rivolgere raccomandazioni chiare al cittadino con tono cortese e formale',
    distractors: [
      'Per esprimere incertezza dubbiosa sull’esistenza dei medici di base italiani',
      'Per rivolgersi in modo informale a un bambino di sei anni che gioca al parco',
      'Per narrare un evento medico avvenuto molti decenni fa nel passato remoto',
    ],
    rationale: 'Le forme del congiuntivo esortativo «consulti» e «legga» costituiscono l’imperativo di cortesia (Lei), standard nei testi istituzionali e sanitari italiani rivolti al pubblico adulto.',
    wrongReasons: [
      'the polite imperative conveys firm medical guidance rather than doubt about primary care physicians.',
      'addressing a young child informally would use "consulta" and "leggi" instead of formal "Lei" forms.',
      'these present subjunctive imperatives instruct current readers rather than narrating a distant past event.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota del Garante per la Privacy (Roma): «Ogni applicazione scolastica deve raccogliere soltanto i dati strettamente necessari alla didattica e spiegare in linguaggio chiaro come vengono protetti.» Quale principio giuridico viene ribadito?',
    answer: 'La minimizzazione dei dati e la trasparenza verso studenti e famiglie',
    distractors: [
      'La libertà per le piattaforme scolastiche di vendere profili pubblicitari dei minori',
      'L’obbligo di pubblicare online l’indirizzo domestico di tutti gli alunni',
      'Il divieto assoluto di adottare registri elettronici nelle scuole italiane',
    ],
    rationale: 'In linea con il regolamento europeo GDPR, la tutela dei minori in ambito scolastico impone raccolta minima dei dati personali, finalità educativa esclusiva e informativa chiara.',
    wrongReasons: [
      'limiting data strictly to educational needs forbids commercial advertising exploitation of student profiles.',
      'protecting personal data works against exposing private home addresses publicly online.',
      'the guideline regulates responsible school software design rather than banning digital gradebooks.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'ITL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'In un’e-mail a una compagnia telefonica, Chiara scrive: «In allegato trasmetto copia della fattura e resto in attesa di un Suo cortese riscontro.» Che cosa significa la formula «resto in attesa di un Suo cortese riscontro»?',
    answer: 'Aspetto gentilmente una Sua risposta o conferma scritta',
    distractors: [
      'Rinuncio definitivamente a ricevere notizie dalla vostra azienda',
      'Richiedo di incontrare personalmente tutti i dipendenti in strada',
      'Confermo che il problema tecnico è stato già risolto mesi fa',
    ],
    rationale: '«Restare in attesa di un cortese riscontro» è una formula idiomatica standard della corrispondenza formale italiana (e dell’Email Reply AP), usata per sollecitare educatamente una risposta.',
    wrongReasons: [
      'the phrase politely requests a reply rather than waiving any future communication.',
      'it refers to written email or letter feedback rather than an outdoor meeting with staff.',
      'attaching the bill and awaiting feedback shows the billing question is still open, not already resolved.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Manifesto di un comitato etico sull’intelligenza artificiale (Torino): «Gli algoritmi possono affiancare medici e giudici nell’analisi dei documenti, ma la decisione finale deve restare sempre attribuibile a una persona responsabile.» Quale limite etico stabilisce il documento?',
    answer: 'La supervisione umana resta irrinunciabile nelle decisioni che incidono sui diritti',
    distractors: [
      'I software automatici devono emettere sentenze penali senza controllo umano',
      'Nessun ospedale può usare computer per archiviare referti o esami clinici',
      'Gli errori algoritmici non richiedono mai alcuna verifica o responsabilità',
    ],
    rationale: 'Il principio dello «human-in-the-loop» nel dibattito etico italiano ed europeo distingue tra supporto analitico digitale e responsabilità morale e giuridica, che appartiene sempre all’essere umano.',
    wrongReasons: [
      'the manifesto explicitly rejects unreviewed automated verdicts by requiring human final accountability.',
      'it permits algorithms to assist with document analysis rather than banning hospital computers.',
      'insisting on attributable human responsibility directly demands oversight over algorithmic errors.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Conferenza al Politecnico di Milano: «L’automazione nelle fabbriche meccaniche elimina i movimenti ripetitivi più logoranti, a condizione che le imprese investano nella riqualificazione continua degli operai.» Che approccio al cambiamento tecnologico propone il relatore?',
    answer: 'Accompagnare l’innovazione robotica con la formazione permanente dei lavoratori',
    distractors: [
      'Licenziare tutti i tecnici esperti senza offrire corsi di aggiornamento',
      'Vietare qualsiasi macchinario moderno per aumentare la fatica fisica in officina',
      'Affidare la sicurezza industriale esclusivamente al caso senza manutenzione',
    ],
    rationale: 'La transizione industriale sostenibile combina robotica collaborativa (che riduce gli infortuni da sforzo ripetitivo) e aggiornamento professionale continuo per tutelare l’occupazione qualificata.',
    wrongReasons: [
      'the speaker explicitly conditions automation benefits on ongoing worker reskilling rather than layoffs.',
      'removing exhausting repetitive tasks is welcomed as a safety gain rather than banned.',
      'investing in skilled workers and smart factories strengthens safety instead of leaving it to chance.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Sondaggio tra cittadini italiani sulla ricerca scientifica: l’82% sostiene gli investimenti pubblici nella ricerca di base, ma il 69% chiede comitati trasparenti che spieghino rischi e benefici prima di introdurre nuove tecnologie. Che atteggiamento rivela?',
    answer: 'Fiducia nella scienza accompagnata dalla richiesta di trasparenza democratica',
    distractors: [
      'Opposizione totale dei cittadini a qualunque finanziamento alla ricerca pubblica',
      'Indifferenza completa rispetto alle implicazioni etiche delle nuove tecnologie',
      'Richiesta di tenere segreti tutti i risultati sperimentali fino al secolo prossimo',
    ],
    rationale: 'I risultati mostrano un pubblico maturo e partecipe: l’ampio consenso verso la scienza (82%) si unisce al desiderio di informazione chiara e controllo etico condiviso (69%).',
    wrongReasons: [
      'an 82 percent approval rate shows strong public backing for research funding rather than opposition.',
      'nearly seven in ten respondents ask for transparent risk-benefit review, showing active ethical concern.',
      'citizens call for clear public explanation before deployment rather than keeping findings secret.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Progetto energetico in Toscana: «Una comunità energetica rinnovabile permette a scuole, famiglie e piccole imprese di installare pannelli solari sui tetti esistenti e condividere l’elettricità pulita a livello locale.» Qual è un beneficio centrale del modello?',
    answer: 'Produce energia pulita condivisa senza consumare nuovo suolo agricolo',
    distractors: [
      'Aumenta la dipendenza dei paesi toscani dal carbone fossile importato',
      'Impedisce alle scuole pubbliche di ridurre la propria bolletta elettrica',
      'Richiede l’abbattimento di interi boschi per posare pannelli su tetti inesistenti',
    ],
    rationale: 'Le comunità energetiche rinnovabili (CER) valorizzano le superfici già costruite, riducono le emissioni climalteranti e distribuiscono risparmi concreti tra famiglie, enti pubblici e artigiani.',
    wrongReasons: [
      'local solar generation decreases reliance on imported fossil fuels rather than increasing coal dependence.',
      'schools are active participants sharing clean local electricity and lowering energy costs.',
      'mounting panels on existing rooftops explicitly avoids clearing forests or fertile farmland.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Scheda ingegneristica (Larderello, Toscana): «Da oltre un secolo gli impianti geotermici sfruttano il calore naturale del sottosuolo toscano per generare elettricità costante e riscaldare serre agricole locali.» Che cosa illustra questo esempio?',
    answer: 'L’Italia vanta una tradizione pionieristica nell’energia geotermica sostenibile',
    distractors: [
      'L’energia geotermica funziona soltanto nelle ore di pieno sole estivo',
      'La Toscana ha scoperto la geotermia soltanto negli ultimi dodici mesi',
      'Il calore del sottosuolo non può essere utilizzato per riscaldare le serre',
    ],
    rationale: 'Larderello fu il primo sito al mondo a produrre elettricità geotermica all’inizio del Novecento; oggi l’impianto dimostra come risorse rinnovabili continue possano sostenere anche l’agricoltura locale.',
    wrongReasons: [
      'underground geothermal heat generates steady power day and night, unlike intermittent midday sunlight.',
      'the excerpt specifies more than a century of geothermal operation, not a discovery from last year.',
      'heating local agricultural greenhouses is cited directly as a practical co-benefit of geothermal steam.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Bilancio della mobilità a Modena: dopo l’introduzione di autobus elettrici silenziosi e di una rete continua di piste ciclabili protette, gli spostamenti casa-scuola in auto privata sono diminuiti del 28% in tre anni. Quale interpretazione è corretta?',
    answer: 'Infrastrutture sicure e mezzi puliti spingono le famiglie verso la mobilità sostenibile',
    distractors: [
      'Le piste ciclabili protette hanno spinto più genitori a usare l’auto privata',
      'Gli studenti di Modena hanno smesso di frequentare le scuole cittadine',
      'Gli autobus elettrici hanno reso impossibile attraversare il centro urbano',
    ],
    rationale: 'Il calo del 28% nell’uso dell’auto privata conferma che l’integrazione tra trasporto pubblico non inquinante e ciclabilità sicura modifica concretamente le abitudini quotidiane delle famiglie.',
    wrongReasons: [
      'private car commutes fell by 28 percent rather than increasing after protected bike lanes opened.',
      'the data measure a shift in commuting modes to school, not a decline in school attendance.',
      'quiet electric buses expanded clean urban transit rather than blocking access to the city center.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Avviso di un ateneo di Catania: «Le registrazioni sottotitolate delle lezioni e i materiali digitali accessibili non sostituiscono il dialogo in aula, ma aiutano gli studenti lavoratori e chi ha disabilità sensoriali.» Quale principio educativo emerge?',
    answer: 'La tecnologia didattica ben progettata amplia l’inclusione universitaria',
    distractors: [
      'I video sottotitolati servono a vietare la presenza fisica degli studenti in aula',
      'Gli studenti lavoratori sono esclusi dai corsi di laurea dell’università',
      'I materiali accessibili riducono la chiarezza delle lezioni universitarie',
    ],
    rationale: 'Abbinando presenza relazionale e risorse digitali accessibili (sottotitoli, testi leggibili da screen reader), l’università applica principi di progettazione universale per sostenere tutti gli studenti.',
    wrongReasons: [
      'the notice states explicitly that recordings complement rather than replace in-person classroom dialogue.',
      'captioned recordings and accessible files specifically help working students keep up with coursework.',
      'providing subtitles and structured digital materials improves clarity and access for diverse learners.',
    ],
  },

  // ===================== UNIT 5 (+14 items) =====================
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Articolo di costume (Bologna): «In molte aziende emiliane lo smart working ibrido, con due giorni da casa e tre in ufficio, ha ridotto il pendolarismo e migliorato il tempo dedicato alla famiglia senza diminuire la collaborazione.» Che equilibrio descrive il brano?',
    answer: 'Un compromesso pratico tra flessibilità personale e lavoro di squadra in presenza',
    distractors: [
      'L’obbligo di lavorare sedici ore al giorno senza alcuna pausa settimanale',
      'La chiusura permanente di tutti gli uffici e delle relazioni tra colleghi',
      'Il divieto di usare il lavoro agile in tutte le regioni dell’Italia settentrionale',
    ],
    rationale: 'Il modello ibrido coniuga il risparmio di tempo sui tragitti quotidiani (fondamentale per la qualità della vita) con i momenti di confronto creativo in presenza.',
    wrongReasons: [
      'hybrid schedules improve family time and reduce commuting rather than imposing sixteen-hour workdays.',
      'spending three days in the office preserves regular in-person teamwork instead of closing workplaces.',
      'Emilian companies actively adopt two remote days weekly rather than banning flexible work.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In una rubrica sulla qualità della vita a Firenze si legge: «La passeggiata serale lungo l’Arno non è una semplice camminata sportiva, ma un rito di socialità lento e accessibile a tutti.» Che valore culturale trasmette la parola «passeggiata»?',
    answer: 'Un momento quotidiano di incontro, conversazione e cura dello spazio comune',
    distractors: [
      'Una gara agonistica a cronometro riservata agli atleti professionisti',
      'Un obbligo lavorativo retribuito svolto soltanto di mattina presto',
      'Una protesta silenziosa per chiudere i negozi e i caffè del centro storico',
    ],
    rationale: 'La «passeggiata» italiana incarna una visione relazionale del tempo libero: uscire insieme a fine giornata per salutare conoscenti, osservare la città e godere dello spazio pubblico senza fretta.',
    wrongReasons: [
      'the column explicitly contrasts the leisurely social ritual with competitive timed exercise.',
      'an evening stroll along the Arno is voluntary leisure time rather than a paid morning job shift.',
      'the traditional evening walk brings lively foot traffic to downtown streets rather than shutting shops.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Piano urbanistico di Parma: «Trasformare il parcheggio davanti alla scuola primaria in una piazza scolastica pedonale con panchine e alberi ha reso più sicuro l’ingresso dei bambini e favorito l’incontro tra genitori.» Quale effetto ha prodotto l’intervento?',
    answer: 'Ha restituito lo spazio stradale alla sicurezza infantile e alla socialità di quartiere',
    distractors: [
      'Ha aumentato il traffico automobilistico veloce davanti al portone della scuola',
      'Ha eliminato tutte le zone d’ombra e le panchine per i residenti anziani',
      'Ha vietato ai genitori di accompagnare a piedi i propri figli a lezione',
    ],
    rationale: 'Le «piazze scolastiche» riprendono la tradizione italiana della piazza pedonale come salotto urbano sicuro, riducendo lo smog davanti alle scuole e incoraggiando la vita di comunità.',
    wrongReasons: [
      'converting a parking lot into a pedestrian plaza reduces car traffic right outside the school entrance.',
      'the redesign explicitly added trees and benches rather than removing shade and seating.',
      'pedestrianizing the entrance actively encourages parents and children to walk safely together.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage dall’Abruzzo: «In diversi borghi appenninici l’albergo diffuso recupera case antiche sfitte come alloggi turistici integrati nel paese, sostenendo forni, botteghe e artigiani locali.» Quale modello di sviluppo rappresenta?',
    answer: 'Un turismo sostenibile che rivitalizza il patrimonio edilizio e l’economia dei borghi',
    distractors: [
      'La demolizione dei centri storici per costruire enormi resort recintati',
      'L’abbandono definitivo delle piccole botteghe alimentari di montagna',
      'La trasformazione dei borghi in aree industriali pesanti prive di abitanti',
    ],
    rationale: 'L’albergo diffuso, modello nato in Italia, contrasta lo spopolamento delle aree interne restaurando dimore storiche esistenti e integrando gli ospiti nella vita quotidiana della comunità.',
    wrongReasons: [
      'the scattered-hotel model restores existing historic houses rather than demolishing villages for walled resorts.',
      'guest stays directly support local bakeries, shops, and artisans instead of driving them out of business.',
      'the project promotes gentle heritage hospitality rather than heavy industrial zoning.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Indagine immobiliare a Firenze e Venezia: nei quartieri storici dove gli affitti brevi turistici superano il 25% degli alloggi, il numero di residenti stabili e di negozi di prossimità cala sensibilmente. Quale sfida urbana evidenziano i dati?',
    answer: 'Conciliare l’accoglienza turistica con il diritto alla casa dei residenti locali',
    distractors: [
      'La totale mancanza di visitatori interessati alle città d’arte italiane',
      'L’aumento eccessivo di negozi di ferramenta e scuole primarie nei centri storici',
      'L’assenza di qualsiasi legame tra mercato degli affitti e vita di quartiere',
    ],
    rationale: 'Il fenomeno dell’overtourism mostra come la conversione massiccia di case in affitti brevi riduca gli alloggi accessibili per famiglie e studenti, svuotando il tessuto sociale dei centri storici.',
    wrongReasons: [
      'high concentrations of tourist rentals reflect intense visitor demand rather than a lack of tourists.',
      'the survey notes a sharp decline, not an excess, of everyday neighborhood shops and permanent residents.',
      'the correlation between short-term rental density and resident loss proves a direct housing impact.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Guida all’orientamento post-diploma (Ministero dell’Istruzione): «Oltre ai corsi di laurea triennali e magistrali, gli ITS Academy offrono percorsi biennali altamente tecnologici con stage in azienda e tassi elevati di inserimento lavorativo.» Che cosa evidenzia la guida?',
    answer: 'La pluralità di percorsi formativi tra università teorica e alta formazione tecnica',
    distractors: [
      'L’impossibilità di trovare lavoro qualificato senza frequentare dieci anni di studi',
      'L’eliminazione di tutti i corsi di laurea triennali dalle università italiane',
      'Il divieto di svolgere tirocini pratici nelle imprese tecnologiche italiane',
    ],
    rationale: 'Gli Istituti Tecnologici Superiori (ITS Academy) affiancano il sistema universitario tradizionale offrendo formazione terziaria professionalizzante molto richiesta dalle filiere industriali italiane.',
    wrongReasons: [
      'two-year ITS programs demonstrate strong career placement without requiring a decade of study.',
      'the guide describes ITS pathways alongside bachelor’s and master’s degrees rather than abolishing universities.',
      'company internships ("stage in azienda") are highlighted as a central pillar of the ITS curriculum.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Testimonianza di una studentessa di Bologna: «Grazie alla borsa di studio regionale per il diritto allo studio ho coperto mensa e alloggio universitario, potendo laurearmi in ingegneria senza pesare sul bilancio familiare.» Quale principio costituzionale riflette questo racconto?',
    answer: 'Sostenere il merito e l’accesso equo all’università indipendentemente dal reddito',
    distractors: [
      'Riservare le facoltà scientifiche soltanto agli studenti provenienti da famiglie agiate',
      'Imporre tasse universitarie identiche e altissime a ogni studente iscritto',
      'Scoraggiare le ragazze italiane dall’iscriversi ai corsi di laurea in ingegneria',
    ],
    rationale: 'L’articolo 34 della Costituzione italiana sancisce il diritto dei capaci e meritevoli, anche se privi di mezzi, di raggiungere i gradi più alti degli studi mediante borse e servizi pubblici.',
    wrongReasons: [
      'regional scholarships covering housing and meals widen university access beyond wealthy households.',
      'Italian public universities rely on income-based tuition brackets and grants rather than uniform steep fees.',
      'the student’s graduation in engineering illustrates active female participation in STEM fields.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Mostra agroalimentare a Parma: «La Dieta Mediterranea, riconosciuta dall’UNESCO, non indica un semplice elenco di calorie, ma uno stile di vita basato su stagionalità, olio extravergine, legumi, sobrietà e convivialità a tavola.» Che cosa sottolinea la mostra?',
    answer: 'L’alimentazione mediterranea integra salute nutrizionale, sostenibilità e cultura sociale',
    distractors: [
      'La cucina italiana tradizionale si fonda esclusivamente su cibi industriali confezionati',
      'La Dieta Mediterranea vieta il consumo di legumi, verdure di stagione e olio d’oliva',
      'Mangiare in fretta da soli davanti allo schermo è il modello promosso dall’UNESCO',
    ],
    rationale: 'Il riconoscimento UNESCO considera la Dieta Mediterranea un patrimonio culturale immateriale che unisce biodiversità agricola, prevenzione sanitaria e piacere condiviso del pasto.',
    wrongReasons: [
      'the exhibit highlights seasonal fresh ingredients and legumes rather than packaged processed foods.',
      'extra-virgin olive oil, legumes, and seasonal produce are named as core pillars of the diet.',
      'conviviality around the table stands in direct contrast to rushing meals alone before a screen.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Etichetta di un consorzio alimentare (Modena): «Il marchio DOP certifica che ogni fase della produzione, dalla materia prima alla stagionatura finale, avviene nella zona geografica d’origine secondo un disciplinare rigoroso.» Che cosa garantisce il marchio DOP al consumatore?',
    answer: 'Autenticità territoriale e rispetto integrale del metodo produttivo tradizionale',
    distractors: [
      'Che il prodotto può essere fabbricato ovunque nel mondo senza alcun controllo',
      'Che l’alimento contiene soltanto aromi artificiali privi di ingredienti agricoli',
      'Che la stagionatura viene eliminata per ridurre i tempi di spedizione a poche ore',
    ],
    rationale: 'La Denominazione di Origine Protetta (DOP) tutela le eccellenze agroalimentari italiane ed europee garantendo tracciabilità completa, legame con il territorio e qualità verificata.',
    wrongReasons: [
      'DOP rules require every production stage to take place inside the designated geographic region.',
      'certified regional products follow strict agricultural specifications rather than relying on artificial flavorings.',
      'traditional aging ("stagionatura") is protected by the specification rather than skipped for speed.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'ITL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In un’intervista sull’educazione alimentare scolastica, una nutrizionista di Bergamo spiega: «Le mense scolastiche puntano su prodotti a chilometro zero per educare il palato dei bambini e ridurre l’impatto ambientale.» Che cosa significa «a chilometro zero»?',
    answer: 'Coltivato e distribuito localmente, accorciando la filiera tra produttore e tavola',
    distractors: [
      'Trasportato esclusivamente in aereo da continenti lontani durante l’inverno',
      'Venduto gratuitamente a zero euro in tutti i ristoranti turistici della regione',
      'Privo di qualsiasi valore nutritivo o ingrediente fresco di stagione',
    ],
    rationale: 'L’espressione idiomatica «a chilometro zero» (filiera corta) indica prodotti agricoli locali che riducono le emissioni legate al trasporto, valorizzano gli agricoltori del territorio e garantiscono freschezza.',
    wrongReasons: [
      'short-supply-chain food comes from nearby farms rather than long-haul intercontinental air freight.',
      '"zero kilometers" measures minimal transport distance, not a zero-euro free restaurant price.',
      'local seasonal ingredients are chosen specifically to maximize freshness and nutritional quality.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Bollettino del Club Alpino Italiano (Aosta): «Le escursioni guidate per famiglie sui sentieri segnalati insegnano a leggere la carta topografica, rispettare la flora alpina e valutare i cambiamenti del meteo in montagna.» Qual è lo scopo educativo di queste uscite?',
    answer: 'Promuovere un rapporto sicuro, consapevole e rispettoso con l’ambiente montano',
    distractors: [
      'Incoraggiare gli escursionisti a uscire dai sentieri raccogliendo fiori protetti',
      'Sostituire l’attività fisica all’aperto con competizioni motoristiche sui prati',
      'Scoraggiare le famiglie dal frequentare i parchi naturali alpini in estate',
    ],
    rationale: 'Il CAI promuove storicamente la cultura della montagna come benessere collettivo unito alla prudenza tecnica e alla tutela degli ecosistemi alpini.',
    wrongReasons: [
      'the hikes explicitly teach respect for alpine flora and staying on marked trails rather than picking wildflowers.',
      'guided walking excursions encourage low-impact outdoor recreation rather than motorized races.',
      'family-oriented outings actively welcome parents and children to enjoy alpine parks responsibly.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Articolo sportivo (Rimini): «Le polisportive di quartiere mantengono quote annuali accessibili e borse sportive per minori, perché lo sport dilettantistico è prima di tutto una palestra di salute e inclusione sociale.» Che ruolo civico svolgono queste associazioni?',
    answer: 'Garantiscono a tutti i ragazzi l’accesso allo sport come bene educativo condiviso',
    distractors: [
      'Accettano soltanto atleti olimpici già vincitori di medaglie internazionali',
      'Aumentano le tariffe ogni mese per escludere le famiglie a basso reddito',
      'Scoraggiano la collaborazione di squadra in favore dell’isolamento individuale',
    ],
    rationale: 'In Italia le società sportive dilettantistiche di base fungono da presidi educativi fondamentali, promuovendo salute fisica, spirito di squadra e pari opportunità nei quartieri.',
    wrongReasons: [
      'neighborhood amateur clubs welcome everyday youth rather than restricting entry to Olympic medalists.',
      'affordable fees and youth scholarships are explicitly designed to include lower-income families.',
      'community sports programs foster teamwork and social inclusion instead of isolation.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Rapporto economico sull’emigrazione giovanile: il 61% dei giovani ricercatori italiani trasferitisi all’estero dichiara che tornerebbe in Italia se trovasse bandi trasparenti, stipendi competitivi e laboratori ben finanziati. Che priorità politica indicano i dati?',
    answer: 'Rendere il sistema della ricerca più meritocratico e attraente per frenare la fuga dei cervelli',
    distractors: [
      'I ricercatori italiani all’estero rifiutano per principio di rientrare nel Paese',
      'Le condizioni salariali e i fondi di laboratorio non incidono sulle scelte di carriera',
      'L’Italia non forma alcun laureato qualificato nelle discipline scientifiche',
    ],
    rationale: 'Il sondaggio chiarisce che il fenomeno della «fuga dei cervelli» non nasce da disaffezione culturale, ma da divari strutturali in meritocrazia, retribuzioni e investimenti nella ricerca.',
    wrongReasons: [
      'a 61 percent willingness to return contradicts claims that expatriate researchers refuse to come back.',
      'competitive pay, transparent hiring, and lab funding are the exact decisive factors cited by respondents.',
      'high international demand for Italian graduates confirms the strong quality of Italian university training.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Profilo d’impresa (Lecce): «Tre giovani sorelle hanno rilevato il laboratorio ceramico del nonno, affiancando alla tornitura a mano un negozio digitale multilingue che spedisce in venti paesi.» Che strategia illustra la loro storia?',
    answer: 'Il ricambio generazionale rinnova l’artigianato tradizionale attraverso il digitale',
    distractors: [
      'L’artigianato tradizionale può sopravvivere soltanto rifiutando internet',
      'Le nuove generazioni chiudono tutte le imprese familiari del Mezzogiorno',
      'La vendita online impone di abbandonare completamente la lavorazione a mano',
    ],
    rationale: 'L’incontro tra maestria artigianale salentina ed e-commerce internazionale dimostra come le piccole imprese familiari italiane possano creare occupazione qualificata restando radicate sul territorio.',
    wrongReasons: [
      'launching a multilingual online store actively uses digital tools to expand traditional craft markets.',
      'the three sisters took over and modernized their grandfather’s workshop rather than shutting it down.',
      'they preserved traditional hand-throwing on the potter’s wheel alongside global online shipping.',
    ],
  },

  // ===================== UNIT 6 (+13 items) =====================
  {
    unit: 6, topicId: '6.1', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Rapporto climatico sulle Alpi italiane: negli ultimi trent’anni il volume dei ghiacciai alpini si è ridotto di oltre un terzo, diminuendo la riserva estiva d’acqua che alimenta il bacino del Po. Quale conseguenza a catena è meglio documentata?',
    answer: 'Lo scioglimento glaciale minaccia l’agricoltura e l’energia idroelettrica della pianura',
    distractors: [
      'I ghiacciai alpini stanno crescendo rapidamente ricoprendo la Pianura Padana',
      'Il calo delle riserve glaciali aumenta l’abbondanza idrica estiva del fiume Po',
      'I cambiamenti climatici in alta montagna non influiscono sui fiumi a valle',
    ],
    rationale: 'I ghiacciai fungono da serbatoi naturali stagionali; la loro contrazione accentua le siccità estive nel bacino padano, mettendo sotto pressione irrigazione agricola e centrali idroelettriche.',
    wrongReasons: [
      'the report documents a loss of more than one-third of glacier volume rather than rapid expansion.',
      'shrinking glaciers reduce summer meltwater reserves feeding the Po instead of increasing water abundance.',
      'alpine snowpack and glaciers directly regulate downstream river flow across northern Italy.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comunicato di un consorzio agricolo in Sicilia: «L’irrigazione a goccia guidata da sensori di umidità nel terreno riduce gli sprechi idrici del 45% e protegge gli agrumeti durante le estati più secche.» Quale soluzione applicano gli agricoltori?',
    answer: 'Agricoltura di precisione per risparmiare acqua preservando le colture locali',
    distractors: [
      'Allagamento continuo dei campi senza misurare l’umidità reale del suolo',
      'Abbandono immediato di tutti gli agrumeti storici della Sicilia orientale',
      'Sostituzione dell’acqua piovana con acqua marina non desalinizzata',
    ],
    rationale: 'Davanti alla crescente scarsità idrica mediterranea, l’agricoltura di precisione coniuga sensori ambientali e micro-irrigazione per tutelare insieme risorse idriche e produzioni tipiche.',
    wrongReasons: [
      'sensor-guided drip irrigation targets moisture precisely rather than flooding fields wastefully.',
      'the system is adopted specifically to safeguard historic citrus groves during dry summers.',
      'untreated seawater would destroy citrus crops and is never mentioned in the communiqué.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Rapporto ambientale (Emilia-Romagna): «La manutenzione dei boschi appenninici, il ripristino delle casse di espansione e lo stop al consumo eccessivo di suolo sono essenziali per ridurre il rischio di alluvioni.» Quale approccio alla prevenzione emerge?',
    answer: 'Integrare gestione naturale del territorio e pianificazione urbanistica prudente',
    distractors: [
      'Cementificare gli argini dei fiumi per accelerare lo scorrimento dell’acqua',
      'Tagliare tutti i boschi collinari eliminando le radici che trattengono il terreno',
      'Ignorare i fenomeni meteorologici estremi senza aggiornare i piani comunali',
    ],
    rationale: 'La prevenzione del dissesto idrogeologico in Italia combina soluzioni basate sulla natura (foreste, aree di laminazione) con una rigida limitazione dell’impermeabilizzazione del suolo.',
    wrongReasons: [
      'curbing excess land sealing argues against paving riverbanks with impervious concrete.',
      'maintaining Apennine woodlands stabilizes hillside soil rather than clearing tree cover.',
      'proactive flood-basin restoration and land-use planning directly address extreme weather risks.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dati ISTAT sulla rete idrica nazionale: in media il 42% dell’acqua potabile immessa negli acquedotti italiani si disperde lungo tubature datate, ma i comuni che hanno digitalizzato la rete hanno dimezzato le perdite. Quale priorità emerge?',
    answer: 'Ammodernare e monitorare gli acquedotti esistenti per recuperare enormi volumi d’acqua',
    distractors: [
      'Le condutture idriche italiane non presentano alcuna perdita misurabile',
      'Il monitoraggio digitale delle tubature non produce benefici concreti',
      'L’unica soluzione possibile consiste nel chiudere tutti gli acquedotti municipali',
    ],
    rationale: 'I dati indicano che prima ancora di cercare nuove fonti, riparare le reti obsolete tramite sensori di pressione e distrettualizzazione rappresenta l’intervento più rapido contro la crisi idrica.',
    wrongReasons: [
      'a 42 percent national leakage average documents severe infrastructure losses rather than zero loss.',
      'municipalities using digital monitoring cut leaks in half, proving substantial measurable benefits.',
      'upgrading existing public water networks preserves safe supply rather than shutting down aqueducts.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cronaca da un comune dell’Appennino calabrese: «L’inserimento di famiglie rifugiate nei corsi di lingua italiana e nelle cooperative agricole locali ha permesso di riaprire la scuola primaria del paese che rischiava la chiusura.» Quale dinamica descrive l’articolo?',
    answer: 'L’accoglienza diffusa può generare benefici reciproci per migranti e piccoli comuni',
    distractors: [
      'L’arrivo di nuove famiglie ha causato la chiusura immediata della scuola locale',
      'I piccoli paesi montani vietano i corsi di lingua italiana per i nuovi residenti',
      'L’integrazione lavorativa in agricoltura è incompatibile con la vita dei borghi',
    ],
    rationale: 'I progetti di accoglienza diffusa nei piccoli centri soggetti a spopolamento mostrano come integrazione linguistica e lavorativa possano rivitalizzare servizi pubblici essenziali come le scuole.',
    wrongReasons: [
      'enrolling newly arrived children enabled the village primary school to reopen rather than closing it.',
      'the municipality actively provided Italian language classes to support new residents.',
      'local agricultural cooperatives served as a practical bridge integrating newcomers into village life.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Documento di cooperazione mediterranea (Roma): «La gestione dei flussi migratori via mare richiede soccorso umanitario coordinato, canali legali di ingresso e responsabilità solidale tra tutti gli Stati membri dell’Unione Europea.» Quale posizione sostiene il testo?',
    answer: 'Una risposta europea condivisa che unisca tutela della vita umana e percorsi regolari',
    distractors: [
      'Lasciare la gestione del Mediterraneo a un solo comune costiero privo di risorse',
      'Eliminare contemporaneamente il soccorso in mare e ogni canale legale di ingresso',
      'Sospendere qualsiasi dialogo diplomatico tra i paesi europei sul Mediterraneo',
    ],
    rationale: 'Il documento richiama il principio di solidarietà europea previsto dai trattati UE: la complessità delle rotte mediterranee esige cooperazione multilaterale, salvaguardia delle vite e vie legali.',
    wrongReasons: [
      'the text calls for shared responsibility across all EU member states rather than burdening one coastal town.',
      'coordinated maritime rescue and legal entry pathways are advocated together, not eliminated.',
      'multilateral coordination directly depends on active European diplomatic cooperation.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Iniziativa civica (Genova): «Un gruppo di studenti universitari e cittadini con disabilità motoria mappa insieme marciapiedi, rampe e fermate dei bus per proporre al Comune un piano concreto di abbattimento delle barriere architettoniche.» Quale diritto viene promosso?',
    answer: 'L’accessibilità urbana e la piena partecipazione civica delle persone con disabilità',
    distractors: [
      'La chiusura dei mezzi pubblici cittadini a chi utilizza una sedia a rotelle',
      'La rimozione delle rampe pedonali nei quartieri residenziali di Genova',
      'L’esclusione dei cittadini con disabilità dalle decisioni sull’urbanistica',
    ],
    rationale: 'La mappatura partecipata applica il principio «nulla su di noi senza di noi», trasformando l’esperienza diretta dei cittadini in proposte urbanistiche concrete per città realmente inclusive.',
    wrongReasons: [
      'mapping bus stops and ramps aims to widen transit access rather than restricting wheelchair users.',
      'the initiative seeks to remove architectural barriers by adding ramps instead of taking them away.',
      'citizens with disabilities co-lead the audit directly rather than being excluded from civic planning.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'ITL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Rapporto sulla parità di genere in Italia: negli ultimi dieci anni le donne rappresentano oltre il 56% dei laureati universitari, ma occupano ancora una quota nettamente inferiore nei ruoli dirigenziali aziendali. Quale conclusione è più fondata?',
    answer: 'L’eccellenza formativa femminile non si traduce ancora in piena parità di carriera',
    distractors: [
      'Le donne italiane si iscrivono raramente ai corsi di laurea universitari',
      'La parità nei vertici aziendali italiani è stata raggiunta pienamente da decenni',
      'Il titolo universitario non ha alcun valore nel mercato del lavoro contemporaneo',
    ],
    rationale: 'Il contrasto tra il primato femminile nei titoli universitari (oltre 56%) e la sottorappresentazione ai vertici evidenzia la persistenza del «soffitto di cristallo» e la necessità di politiche di conciliazione.',
    wrongReasons: [
      'earning over 56 percent of university degrees shows strong female higher-education attainment, not rarity.',
      'the report explicitly highlights a continuing underrepresentation in executive leadership roles.',
      'the finding points to structural career barriers ("glass ceiling") rather than claiming degrees lack value.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Laboratorio di giornalismo liceale (Torino): «Prima di condividere una notizia virale, gli studenti verificano la fonte originaria, controllano la data della fotografia e confrontano almeno due testate affidabili.» Quale competenza sviluppano?',
    answer: 'La verifica critica delle fonti per contrastare la disinformazione online',
    distractors: [
      'La diffusione immediata di titoli sensazionalistici senza leggere l’articolo',
      'La creazione di immagini manipolate per confondere i compagni di classe',
      'Il rifiuto di consultare qualsiasi quotidiano o fonte istituzionale verificata',
    ],
    rationale: 'Il fact-checking scolastico (controllo della fonte primaria, ricerca inversa delle immagini e incrocio tra testate) rappresenta uno strumento essenziale di cittadinanza digitale consapevole.',
    wrongReasons: [
      'verifying original sources and photo dates directly prevents impulsive sharing of clickbait headlines.',
      'the workshop teaches verification accuracy rather than fabricating misleading manipulated photos.',
      'comparing at least two reliable news outlets actively values verified journalism.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'In un editoriale sulla libertà di stampa si legge: «Qualora un’informazione risulti imprecisa, una redazione seria pubblica subito una rettifica trasparente invece di nascondere l’errore.» Che sfumatura esprime la congiunzione «qualora»?',
    answer: 'Introduce un’ipotesi eventuale in un registro formale e rigoroso',
    distractors: [
      'Afferma che tutti gli articoli giornalistici sono sempre completamente falsi',
      'Indica una causa passata che impedisce di correggere gli errori editoriali',
      'Esprime un comando autoritario rivolto ai lettori per vietare ogni critica',
    ],
    rationale: '«Qualora» equivale a «nel caso in cui» in italiano formale (seguito dal congiuntivo «risulti»); sottolinea la deontologia giornalistica fondata sulla trasparenza e sulla correzione pubblica degli errori.',
    wrongReasons: [
      'the conditional conjunction frames a possible case rather than condemning all journalism as false.',
      'it addresses how a responsible newsroom corrects mistakes promptly rather than blaming a past block.',
      'publishing transparent corrections invites accountability instead of forbidding reader criticism.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Indagine sul dibattito pubblico online (Milano): «Le piattaforme che premiano soltanto le reazioni rabbiose polarizzano i cittadini, mentre gli spazi moderati di confronto favoriscono proposte concrete sui problemi del quartiere.» Che cosa mette in luce il testo?',
    answer: 'L’architettura degli spazi digitali influenza profondamente la qualità del dialogo civico',
    distractors: [
      'Gli algoritmi social non hanno alcun legame con il tono delle discussioni pubbliche',
      'La rabbia istantanea produce sempre soluzioni urbanistiche condivise e durature',
      'I cittadini rifiutano di partecipare a discussioni civili moderate sui loro quartieri',
    ],
    rationale: 'L’analisi distingue tra dinamiche virali basate sull’indignazione e ambienti digitali progettati per l’ascolto reciproco, mostrando l’importanza della moderazione per una sfera pubblica sana.',
    wrongReasons: [
      'the excerpt directly contrasts anger-rewarding algorithms with moderated civic forums.',
      'amplifying outrage polarizes citizens rather than generating constructive consensus solutions.',
      'moderated spaces are described as actively fostering concrete neighborhood proposals from residents.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportage universitario (Perugia): «Attraverso il programma europeo Erasmus+, studenti italiani e internazionali condividono aule, lingue e progetti di ricerca sulla sostenibilità, costruendo amicizie che superano i confini nazionali.» Quale impatto culturale emerge?',
    answer: 'La mobilità studentesca rafforza il dialogo interculturale e la cooperazione europea',
    distractors: [
      'Il programma vieta agli studenti italiani di studiare lingue straniere in Europa',
      'Gli scambi universitari isolano i partecipanti all’interno del proprio paese d’origine',
      'I progetti Erasmus+ escludono qualsiasi tema legato all’ambiente e al futuro',
    ],
    rationale: 'Nato nel 1987 anche grazie all’impulso della pedagogista italiana Sofia Corradi, Erasmus+ incarna la cooperazione culturale europea, formando cittadini plurilingui aperti alle sfide globali.',
    wrongReasons: [
      'Erasmus+ specifically encourages multilingual study across European partner universities.',
      'international student exchanges connect learners across borders rather than isolating them at home.',
      'the report explicitly highlights joint research projects focused on environmental sustainability.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'ITL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Progetto di economia circolare (Ragusa): «Una cooperativa siciliana trasforma gli scarti delle arance spremute in tessuti biodegradabili per la moda, collaborando con ricercatori universitari e stilisti europei.» Che cosa dimostra questa iniziativa?',
    answer: 'L’innovazione circolare trasforma i sottoprodotti agricoli in risorse sostenibili',
    distractors: [
      'Gli scarti agricoli degli agrumi devono essere bruciati come rifiuti inutilizzabili',
      'L’agricoltura meridionale non può dialogare con la ricerca chimica e il design',
      'I tessuti biodegradabili richiedono l’uso esclusivo di petrolio greggio importato',
    ],
    rationale: 'Valorizzare i sottoprodotti della filiera agrumicola siciliana per creare fibre tessili ecologiche unisce ricerca scientifica, tradizione agricola e leadership italiana nell’economia circolare europea.',
    wrongReasons: [
      'converting citrus byproducts into textiles avoids burning or dumping agricultural residues as waste.',
      'the cooperative partners directly with university scientists and European fashion designers.',
      'biodegradable orange-fiber fabric replaces petroleum-based synthetics rather than relying on crude oil.',
    ],
  },
];

module.exports = { APITL_ITEMS_WAVE10_B };

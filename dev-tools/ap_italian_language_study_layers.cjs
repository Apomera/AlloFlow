#!/usr/bin/env node
'use strict';

// Study layers for AP Italian Language and Culture:
// 6 quickReference cards, 30 glossary terms, 6 misconception playbooks + families,
// 4 unscored FRQ workshops (Email Reply, Argumentative Essay, Conversation, Cultural Comparison),
// 24 unique flashcards (back >= 110c), 6 memory aids, 24 diagnostic routes,
// 10 study sessions, 6 spaced plans, 6 unit routes, 3 ladders, 3 45-MCQ practice forms.

const { APITL_UNITS, unitReferences } = require('./ap_italian_language_blueprint.cjs');

function buildQuickReferenceCards(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'Unit 1 Quick Reference: Famiglia, Tradizioni e Falsi Amici',
      subtitle: 'Modello Prodotto-Pratica-Prospettiva, reti dei nonni, scuola e demografia.',
      cards: [
        { label: 'Modello culturale 3P', detail: 'Prodotto (ricetta, stendardo) + Pratica (pranzo domenicale, sagra) -> Prospettiva (affetto, appartenenza).' },
        { label: 'Reti familiari', detail: 'Nonni come sostegno quotidiano, classe liceale fissa, Servizio Civile e coabitazione solidale.' },
        { label: 'Falsi amici chiave', detail: 'Parenti (relatives, non parents), attualmente (currently), educazione (upbringing/politeness), liceo (high school).' },
        { label: 'Demografia odierna', detail: 'Longevità elevata, denatalità, famiglie più piccole e incentivi comunali nei piccoli borghi.' },
      ],
      checklist: [
        'Collega sempre ogni tradizione regionale alla sua prospettiva culturale profonda.',
        'Verifica i falsi amici (parenti, attualmente, educazione) nel contesto completo.',
        'Riconosci sia la forza dei legami affettivi sia i fattori economici (affitti, lavoro).',
      ],
    },
    {
      unit: 2,
      title: 'Unit 2 Quick Reference: Italiano, Dialetti, Registro e Identità',
      subtitle: 'Origine dei dialetti romanzi, registro Lei/tu, Legge 482/1999 e bella figura.',
      cards: [
        { label: 'Dialetti italo-romanzi', detail: 'Sistemi autonomi nati dal latino in parallelo al fiorentino (napoletano, veneto, siciliano, piemontese).' },
        { label: 'Coerenza di registro', detail: 'E-mail formale (FRQ 1): Lei costante (Gentile..., Le scrivo, suo, Cordiali saluti). Conversazione: adegua tu/Lei.' },
        { label: 'Plurilinguismo tutelato', detail: 'Articolo 6 e Legge 482/1999 (tedesco, francese, ladino, sardo, friulano) + nuovi italiani.' },
        { label: 'Campanilismo e storia', detail: 'Unificazione nel 1861 (Risorgimento) spiega la diversità locale; bella figura = garbo e rispetto.' },
      ],
      checklist: [
        'Mantieni il "Lei" dall’inizio alla firma in tutte le e-mail istituzionali.',
        'Non descrivere mai i dialetti come "italiano scorretto" bensì come patrimonio storico.',
        'Valuta benefici comunitari e rischi psicologici quando analizzi i social media.',
      ],
    },
    {
      unit: 3,
      title: 'Unit 3 Quick Reference: Arte, Letteratura, Cinema e Made in Italy',
      subtitle: 'Articolo 9, Dante e Calvino, opera UNESCO, Neorealismo, botteghe e restauro.',
      cards: [
        { label: 'Tutela costituzionale', detail: 'Articolo 9 della Costituzione protegge paesaggio, ambiente e patrimonio artistico UNESCO.' },
        { label: 'Letteratura e tono', detail: 'Dante (volgare comune), Calvino (leggerezza/ironia), Primo Levi (memoria civile).' },
        { label: 'Opera, cinema e design', detail: 'Canto lirico UNESCO, Neorealismo in strade reali, Made in Italy radicato nelle botteghe artigiane.' },
        { label: 'Restauro e accesso', detail: 'ICR (restauro scientifico), Museo Tattile Omero (Ancona) e arte urbana partecipativa.' },
      ],
      checklist: [
        'Distingui il tono ironico o malinconico di un racconto dal semplice resoconto letterale.',
        'Riconosci che il Made in Italy include design industriale, ceramica e moda circolare.',
        'Bilancia valorizzazione turistica e tutela sostenibile nei centri storici.',
      ],
    },
    {
      unit: 4,
      title: 'Unit 4 Quick Reference: Scienza, Divario Digitale, Privacy ed Energia',
      subtitle: 'Aree interne, telemedicina SSN, GDPR, bioetica, geotermia e Alta Velocità.',
      cards: [
        { label: 'Divario digitale', detail: 'Richiede fibra nelle aree interne + Punti di Facilitazione Digitale in presenza per gli anziani.' },
        { label: 'SSN e Privacy', detail: 'Telemedicina per isole e borghi montani; Garante della Privacy e GDPR tutelano i dati clinici.' },
        { label: 'Etica dell’automazione', detail: 'Comitato Nazionale per la Bioetica, supervisione umana e riqualificazione tecnica.' },
        { label: 'Energia e trasporti', detail: 'Geotermia di Larderello, Comunità Energetiche Rinnovabili (CER) e Alta Velocità ferroviaria.' },
      ],
      checklist: [
        'Confronta sempre fasce d’età e aree geografiche nelle tabelle statistiche ISTAT.',
        'Integra vantaggi medici o tecnici con limiti infrastrutturali e garanzie GDPR.',
        'Cita casi italiani concreti (CER, Larderello, Alta Velocità, ASI) nei confronti culturali.',
      ],
    },
    {
      unit: 5,
      title: 'Unit 5 Quick Reference: Qualità della Vita, Piazza e Dieta Mediterranea',
      subtitle: 'Lavoro agile, università pubblica, Slow Food, marchi DOP/IGP e PMI.',
      cards: [
        { label: 'Ritmi e lavoro', detail: 'Lavoro agile e diritto alla disconnessione; passeggiata serale come socialità gratuita.' },
        { label: 'Piazza e istruzione', detail: 'Università statali con tasse ISEE (Bologna 1088), ITS Academy e sfida della fuga dei cervelli.' },
        { label: 'Cibo e salute', detail: 'Dieta Mediterranea UNESCO (Cilento), Slow Food (Bra) e marchi geografici DOP/IGP.' },
        { label: 'Economia dei territori', detail: 'PMI manifatturiere, cooperative sociali su terreni confiscati e turismo lento nei borghi.' },
      ],
      checklist: [
        'Evita stereotipi sul lavoro italiano: l’Italia è una grande economia manifatturiera europea.',
        'Distingui la Dieta Mediterranea autentica (legumi, verdure, olio EVO) dai piatti turistici pesanti.',
        'Collega il caro affitti universitario alle proposte di residenze pubbliche e rilancio dei borghi.',
      ],
    },
    {
      unit: 6,
      title: 'Unit 6 Quick Reference: Clima, Migrazioni, Inclusione ed Europa',
      subtitle: 'Dissesto idrogeologico, accoglienza diffusa SAI, scuola inclusiva e Erasmus+.',
      cards: [
        { label: 'Clima e acque', detail: 'Ritiro dei ghiacciai alpini, siccità nel bacino del Po, dissesto idrogeologico e riciclo circolare.' },
        { label: 'Memoria e accoglienza', detail: 'Italia terra di emigrazione storica e oggi meta mediterranea; rete comunale SAI (lingua, scuola, lavoro).' },
        { label: 'Diritti e media', detail: 'Articolo 3, Legge 517/1977 (scuola inclusiva con sostegno) e distinzione tra cronaca ed editoriale.' },
        { label: 'Cooperazione UE', detail: 'Trattati di Roma (1957), scambi universitari Erasmus+ e tutela condivisa del Mediterraneo.' },
      ],
      checklist: [
        'Collega la memoria dell’emigrazione italiana storica ai dibattiti odierni sull’accoglienza.',
        'Distingui cronaca verificata da editoriale d’opinione osservando verbi valutativi e fonti.',
        'Unisci iniziative comunali locali e cooperazione europea nella conclusione dei saggi.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    return {
      id: `ap-itl-quickref-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      subtitle: spec.subtitle,
      cards: spec.cards,
      checklist: spec.checklist,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    { unit: 1, term: 'Famiglia allargata', definition: 'Rete affettiva e di sostegno che comprende genitori, figli, nonni, zii e cugini vicini nella vita quotidiana.' },
    { unit: 1, term: 'Sagra paesana', definition: 'Festa comunitaria stagionale dedicata a un prodotto agricolo o piatto locale che sostiene produttori e socialità.' },
    { unit: 1, term: 'Servizio Civile Universale', definition: 'Esperienza volontaria annuale retribuita per giovani 18–28 anni in progetti culturali, ambientali e sociali in Italia o all’estero.' },
    { unit: 1, term: 'Denatalità', definition: 'Diminuzione prolungata del numero di nascite che accelera l’invecchiamento demografico e riduce la dimensione delle famiglie.' },
    { unit: 1, term: 'Coabitazione solidale', definition: 'Modello abitativo intergenerazionale in cui studenti universitari vivono con anziani offrendo compagnia in cambio di affitto calmierato.' },
    { unit: 2, term: 'Dialetti italo-romanzi', definition: 'Sistemi linguistici regionali (napoletano, veneto, siciliano, ecc.) evoluti dal latino in parallelo al toscano letterario.' },
    { unit: 2, term: 'Registro formale (Lei)', definition: 'Forma di cortesia in terza persona singolare usata con sconosciuti, anziani, docenti e istituzioni in e-mail e colloqui.' },
    { unit: 2, term: 'Campanilismo', definition: 'Forte attaccamento affettivo e identitario al proprio paese o città d’origine, alle sue tradizioni e alla sua cucina.' },
    { unit: 2, term: 'Legge 482/1999', definition: 'Norma italiana che attua l’Articolo 6 della Costituzione tutelando dodici minoranze linguistiche storiche nella scuola e nei comuni.' },
    { unit: 2, term: 'La bella figura', definition: 'Valore culturale italiano che unisce decoro estetico, cortesia, ospitalità premurosa e rispetto verso gli altri.' },
    { unit: 3, term: 'Articolo 9 della Costituzione', definition: 'Principio fondamentale che impegna la Repubblica italiana a promuovere la cultura e tutelare paesaggio, ambiente e patrimonio artistico.' },
    { unit: 3, term: 'Neorealismo', definition: 'Movimento cinematografico italiano del secondo dopoguerra girato in strade reali con attenzione empatica alla vita popolare.' },
    { unit: 3, term: 'Made in Italy', definition: 'Eccellenza manifatturiera e creativa italiana fondata su botteghe artigiane, design funzionale, moda, arredo ed enogastronomia.' },
    { unit: 3, term: 'Restauro conservativo', definition: 'Intervento scientifico non invasivo mirato a preservare l’autenticità materiale e storica di opere d’arte e monumenti.' },
    { unit: 3, term: 'Arte urbana partecipativa', definition: 'Murales e installazioni concordati con i residenti per rigenerare quartieri periferici e valorizzare la memoria condivisa.' },
    { unit: 4, term: 'Divario digitale', definition: 'Disuguaglianza nell’accesso alla banda ultralarga, ai dispositivi e alle competenze digitali tra territori e generazioni.' },
    { unit: 4, term: 'Telemedicina', definition: 'Erogazione di visite specialistiche e monitoraggio clinico a distanza integrata nel Servizio Sanitario Nazionale.' },
    { unit: 4, term: 'Garante per la Privacy', definition: 'Autorità indipendente italiana che tutela i dati personali e vigila sul rispetto del regolamento europeo GDPR.' },
    { unit: 4, term: 'Comunità Energetica Rinnovabile (CER)', definition: 'Associazione di cittadini, scuole, comuni e PMI che producono e condividono localmente energia da fonti rinnovabili.' },
    { unit: 4, term: 'Alta Velocità ferroviaria', definition: 'Rete di treni elettrici veloci che collega i principali nodi urbani italiani riducendo traffico aereo ed emissioni.' },
    { unit: 5, term: 'Lavoro agile (smart working)', definition: 'Modalità lavorativa flessibile senza vincoli rigidi di sede che richiede tutela del diritto alla disconnessione.' },
    { unit: 5, term: 'La passeggiata', definition: 'Abitudine quotidiana di camminare senza fretta in piazza o lungo il corso per incontrare vicini, amici e familiari.' },
    { unit: 5, term: 'Fuga dei cervelli', definition: 'Emigrazione di giovani laureati e ricercatori italiani verso l’estero in cerca di migliori retribuzioni e fondi di ricerca.' },
    { unit: 5, term: 'Dieta Mediterranea', definition: 'Modello alimentare e conviviale UNESCO ricco di verdure stagionali, legumi, olio d’oliva, cereali integrali e pasti condivisi.' },
    { unit: 5, term: 'Certificazioni DOP e IGP', definition: 'Marchi europei che attestano origine geografica controllata e disciplinari tradizionali dei prodotti agroalimentari.' },
    { unit: 6, term: 'Dissesto idrogeologico', definition: 'Vulnerabilità del territorio italiano a frane e alluvioni aggravata da consumo di suolo ed eventi climatici estremi.' },
    { unit: 6, term: 'Accoglienza diffusa (SAI)', definition: 'Rete comunale di piccoli progetti di accoglienza che integrano corsi d’italiano, scuola e tirocini lavorativi.' },
    { unit: 6, term: 'Scuola inclusiva (Legge 517/1977)', definition: 'Riforma storica italiana che ha inserito gli studenti con disabilità nelle classi comuni con insegnanti di sostegno.' },
    { unit: 6, term: 'Alfabetizzazione mediatica', definition: 'Capacità critica di verificare fonti, autore e data di una notizia distinguendo cronaca oggettiva da editoriale.' },
    { unit: 6, term: 'Programma Erasmus+', definition: 'Iniziativa dell’Unione Europea che sostiene scambi universitari, tirocini e cooperazione educativa tra Paesi europei.' },
  ];

  return entries.map((entry, idx) => {
    const ch = chapters[entry.unit - 1];
    return {
      id: `ap-itl-glossary-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      term: entry.term,
      definition: entry.definition,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMisconceptions(chapters, items) {
  const specs = [
    {
      unit: 1,
      title: 'Confondere falsi amici ("parenti", "attualmente", "liceo") e stereotipi familiari',
      misconception: 'Tradurre letteralmente parole simili all’inglese ("parenti" = genitori, "liceo" = università) o spiegare la convivenza familiare dei giovani solo come dipendenza emotiva ignorando affitti e precarietà.',
      correction: 'In italiano "parenti" significa familiari estesi, "attualmente" significa oggi/al momento, e "liceo" è la scuola superiore; l’uscita tardiva di casa riflette tanto solidarietà familiare quanto costi abitativi reali.',
      diagnosticClue: 'Se scegli un’opzione che attribuisce a un testo scolastico un significato universitario o ignora i dati economici familiari, ricontrolla i falsi amici.',
      practiceSteps: [
        'Sottolinea subito falsi amici ricorrenti (parenti, educazione, attualmente, libreria) leggendo la frase intera.',
        'Distingui fattori culturali (affetto, nonni) e fattori strutturali (affitti, lavoro) nei testi sociologici.',
        'Riformula l’idea principale del brano in italiano prima di esaminare le quattro opzioni.',
      ],
    },
    {
      unit: 2,
      title: 'Considerare i dialetti "italiano scorretto" o mescolare "tu" e "Lei"',
      misconception: 'Pensare che i dialetti regionali siano versioni degradate dell’italiano standard oppure iniziare un’e-mail con "Gentile Direttrice" per poi passare al "tu".',
      correction: 'I dialetti italo-romanzi sono sistemi linguistici storici nati dal latino accanto al fiorentino; nel registro formale bisogna mantenere il "Lei" (verbi, pronomi Le/La, possessivi suo/sua) fino alla firma.',
      diagnosticClue: 'Quando un errore riguarda registro o tono, controlla subito chi scrive a chi e la coerenza dei pronomi personali.',
      practiceSteps: [
        'Verifica sempre il rapporto tra mittente e destinatario prima di leggere le opzioni sul tono.',
        'Nella revisione di FRQ 1, cerca e correggi ogni verbo o possessivo scivolato sul "tu".',
        'Ricorda che l’Articolo 6 della Costituzione tutela ufficialmente dodici minoranze linguistiche storiche.',
      ],
    },
    {
      unit: 3,
      title: 'Limitare la cultura artistica italiana al solo Rinascimento e leggere l’ironia alla lettera',
      misconception: 'Associare l’estetica italiana esclusivamente a musei antichi e alta moda di lusso, oppure non cogliere l’ironia sottile di autori come Italo Calvino.',
      correction: 'Il patrimonio italiano vive oggi attraverso architettura sostenibile, design industriale delle botteghe, arte urbana partecipativa e musei tattili; nei testi letterari il tono va dedotto da immagini e aggettivi.',
      diagnosticClue: 'Se un’opzione descrive un testo creativo come un manuale letterale o un elogio acritico, controlla se l’autore usa ironia.',
      practiceSteps: [
        'Individua tre parole connotative (aggettivi o metafore) per stabilire l’atteggiamento dell’autore.',
        'Collega il Made in Italy alle botteghe artigiane e alla moda circolare, non solo al lusso.',
        'Ricorda il legame costituzionale tra arte, paesaggio e fruizione pubblica (Articolo 9).',
      ],
    },
    {
      unit: 4,
      title: 'Credere che la tecnologia risolva da sola il divario digitale o sostituisca il controllo umano',
      misconception: 'Pensare che distribuire un’app pubblica basti a includere gli anziani o che telemedicina e automazione eliminino il ruolo di medici e comitati etici.',
      correction: 'L’inclusione digitale richiede rete nelle aree interne più Punti di Facilitazione in presenza; telemedicina e automazione in Italia restano guidate da GDPR, supervisione umana e riqualificazione.',
      diagnosticClue: 'Diffida delle opzioni assolute ("elimina del tutto", "sostituisce completamente") nei testi su tecnologia e medicina.',
      practiceSteps: [
        'Confronta sempre i sottogruppi (età, comuni montani vs città) quando leggi una tabella tecnologica.',
        'Cerca le parole chiave di equilibrio nel brano ("affianca", "integra", "pur garantendo").',
        'Riconosci le tutele etiche e di privacy (Garante, consenso informato, bioetica).',
      ],
    },
    {
      unit: 5,
      title: 'Confondere la Dieta Mediterranea e i ritmi italiani con stereotipi turistici',
      misconception: 'Ridurre la cucina italiana a piatti pesanti o immaginare che l’economia italiana viva quasi solo di turismo e lunghe pause lavorative.',
      correction: 'La Dieta Mediterranea UNESCO valorizza legumi, verdure di stagione, olio EVO e convivialità; l’economia italiana è trainata da PMI manifatturiere specializzate accanto ad agriturismi e turismo lento.',
      diagnosticClue: 'Se un distrattore ripete un luogo comune turistico non presente nel brano, scartalo a favore delle evidenze testuali.',
      practiceSteps: [
        'Riconosci le certificazioni DOP/IGP e Slow Food come strumenti di qualità e biodiversità.',
        'Distingui la realtà delle città universitarie care dallo spopolamento dei piccoli borghi.',
        'Cerca sempre i numeri o gli esempi espliciti forniti dalla fonte prima di generalizzare.',
      ],
    },
    {
      unit: 6,
      title: 'Confondere cronaca con editoriale e ignorare la doppia storia migratoria italiana',
      misconception: 'Leggere un editoriale d’opinione come semplice cronaca neutra oppure considerare l’Italia esclusivamente come Paese d’arrivo dimenticando la sua storia d’emigrazione.',
      correction: 'I verbi di giudizio ("occorre", "è urgente") segnalano un testo argomentativo; inoltre l’Italia combina oltre un secolo di emigrazione storica, accoglienza diffusa (SAI) e mobilità giovanile europea.',
      diagnosticClue: 'Negli esercizi sullo scopo comunicativo, verifica se l’autore espone dati verificati (informare) o sostiene una riforma (persuadere/criticare).',
      practiceSteps: [
        'Cerca indicatori di opinione (congiuntivo di valutazione, condizionale, domande retoriche).',
        'Verifica se una sfida ambientale (siccità del Po, Mediterraneo) richiede azioni locali ed europee.',
        'Usa la memoria storica migratoria per contestualizzare i testi sull’integrazione.',
      ],
    },
  ];

  const misconceptionFamilies = specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    const unitItemIds = items.filter((it) => it.domainId === ch.domainId).slice(0, 8).map((it) => it.id);
    return {
      id: `ap-itl-mf-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      label: spec.title,
      summary: spec.misconception,
      itemIds: unitItemIds,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const misconceptionRemediationPlaybooks = specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    const family = misconceptionFamilies[idx];
    return {
      id: `ap-itl-playbook-${String(idx + 1).padStart(2, '0')}`,
      familyId: family.id,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      misconception: spec.misconception,
      correction: spec.correction,
      diagnosticClue: spec.diagnosticClue,
      practiceSteps: spec.practiceSteps,
      itemIds: family.itemIds.slice(),
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildApitlWorkshops(chapters) {
  return [
    {
      id: 'ap-itl-workshop-01',
      chapterId: chapters[0].id,
      domainId: chapters[0].domainId,
      domain: chapters[0].domain,
      title: 'FRQ 1 Workshop: Interpersonal Writing — Email Reply (Risposta a una e-mail)',
      taskType: 'FRQ 1: Email Reply (Interpersonal Writing)',
      estimatedMinutes: 15,
      stimulus: 'Da: Dott.ssa Elena Conti, Coordinatrice della Biblioteca Civica di Bologna | Oggetto: Rassegna Intergenerazionale "Storie di Famiglia e Borghi". "Gentile studente/studentessa, il prossimo mese la nostra biblioteca organizzerà un fine settimana dedicato a mettere in dialogo studenti e anziani del quartiere attraverso racconti, fotografie storiche e ricette tradizionali. Saremmo lieti della Sua collaborazione come volontario/a. In quale fascia oraria sarebbe disponibile e quale attività culturale proporrebbe per coinvolgere entrambe le generazioni? Resto a Sua disposizione per qualsiasi informazione. Cordiali saluti, Dott.ssa Elena Conti."',
      prompt: 'Scrivi una risposta formale in italiano (usando il "Lei") indirizzata alla Dott.ssa Elena Conti in cui rispondi con dettagli concreti alle sue due domande, esprimi apprezzamento per l’iniziativa e poni almeno una domanda pertinente di approfondimento sull’organizzazione.',
      taskParts: [
        'Saluto formale appropriato ("Gentile Dott.ssa Conti,") e ringraziamento cortese per l’invito della biblioteca.',
        'Risposte sviluppate a entrambe le richieste: fascia oraria precisa e proposta concreta di laboratorio intergenerazionale.',
        'Almeno una domanda logica di chiarimento (numero di partecipanti o materiali forniti) e formula di chiusura formale coerente.',
      ],
      planningFrame: [
        { label: 'Passo 1: Bloccare il registro Lei', guidance: 'Usa "Gentile Dott.ssa Conti", "Le scrivo", "la Sua iniziativa", "sarei lieto/a" evitando ogni passaggio accidentale al "tu".' },
        { label: 'Passo 2: Rispondere alle 2 domande', guidance: 'Indica giorno e orario precisi (es. sabato pomeriggio 14:30-18:00) e proponi un’attività dettagliata (es. quaderno di ricette e modi di dire regionali).' },
        { label: 'Passo 3: Domanda di approfondimento', guidance: 'Chiedi un’informazione nuova e utile per prepararti bene (es. età media dei partecipanti o disponibilità di un proiettore).' },
        { label: 'Passo 4: Revisione accenti e accordi', guidance: 'Controlla accenti gravi/acuti (perché, disponibilità, attività, sarà), apostrofi (un’iniziativa) e congiuntivo di cortesia.' },
      ],
      successCriteria: [
        'Mantiene coerentemente il registro formale ("Lei") dal saluto iniziale fino ai "Cordiali saluti" finali.',
        'Risponde in modo completo e specifico a entrambe le domande presenti nell’e-mail della coordinatrice.',
        'Include almeno una domanda pertinente che arricchisce il dialogo richiedendo informazioni non ancora fornite.',
        'Impiega connettivi variati ("inoltre", "per quanto riguarda", "infine") e ortografia curata con accenti corretti.',
      ],
      commonPitfalls: [
        'Aprire con "Gentile Dott.ssa Conti" e scrivere poi "ti ringrazio" o "la tua biblioteca" nel corpo del testo.',
        'Rispondere a una sola domanda o limitarsi a una frase generica senza descrivere l’attività culturale.',
        'Dimenticare la domanda di approfondimento oppure chiedere qualcosa già indicato nel messaggio ricevuto.',
        'Confondere "parenti" con "genitori" o omettere gli accenti su parole tronche ("attività", "sarò", "città").',
      ],
      sampleOutline: [
        'Apertura formale: "Gentile Dott.ssa Conti, La ringrazio sinceramente per l’invito a collaborare alla rassegna della Biblioteca Civica di Bologna..."',
        'Corpo (2 risposte + domanda): Confermare disponibilità sabato dalle 14:30 alle 18:00; proporre un laboratorio di memoria culinaria e proverbi regionali; chiedere quanti partecipanti sono attesi e se occorra portare materiali grafici.',
        'Chiusura cortese: "In attesa di un Suo gentile riscontro, Le porgo i miei più cordiali saluti. [Nome Cognome]."',
      ],
      references: unitReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-itl-workshop-02',
      chapterId: chapters[3].id,
      domainId: chapters[3].domainId,
      domain: chapters[3].domain,
      title: 'FRQ 2 Workshop: Presentational Writing — Argumentative Essay (Saggio Argomentativo)',
      taskType: 'FRQ 2: Argumentative Essay (Presentational Writing)',
      estimatedMinutes: 55,
      stimulus: 'Fonte 1 (Articolo): Un’inchiesta nazionale spiega come la banda ultralarga e il lavoro agile stiano attirando giovani professionisti nei borghi appenninici, riaprendo botteghe e scuole elementari. Fonte 2 (Tabella ISTAT sintetica): Confronto tra grandi metropoli (fibra veloce 91%, affitto bilocale medio alto, 18% di residenti over 65) e piccoli comuni interni (fibra veloce 56%, affitto ridotto del 55%, 29% di residenti over 65). Fonte 3 (Intervista): La sindaca di un borgo umbro osserva che internet veloce da solo non basta senza ambulatori di telemedicina, trasporti regionali frequenti e punti di facilitazione digitale per gli anziani.',
      prompt: 'Domanda guida: Gli investimenti nella connettività digitale e nel lavoro agile sono sufficienti da soli a rilanciare i piccoli borghi storici italiani? Scrivi un saggio argomentativo chiaro integrando tutte e tre le fonti e rispondendo a una prospettiva contraria.',
      taskParts: [
        'Introduzione che inquadri lo spopolamento delle aree interne con una tesi chiara, sfumata e difendibile.',
        'Due paragrafi argomentativi che sintetizzino dati e testimonianze esplicite della Fonte 1, della Fonte 2 e della Fonte 3.',
        'Paragrafo di controargomentazione ("Sebbene...", "tuttavia...") seguito da una conclusione progettuale e revisione linguistica.',
      ],
      planningFrame: [
        { label: 'Passo 1: Scheda delle 3 fonti', guidance: 'Estrai un elemento concreto per fonte: Fonte 1 (ritorno giovani e riapertura scuole), Fonte 2 (56% fibra vs 91%, affitti -55%, 29% over 65), Fonte 3 (servizi sanitari e trasporti).' },
        { label: 'Passo 2: Tesi chiara e matura', guidance: 'Sostieni una posizione netta (es. la banda ultralarga è condizione indispensabile ma non sufficiente senza servizi territoriali e trasporti).' },
        { label: 'Passo 3: Sintesi attribuita', guidance: 'Integra e parafrasa tutte e tre le fonti all’interno del tuo ragionamento ("Secondo la Fonte 2...", "Come evidenzia la sindaca nella Fonte 3...").' },
        { label: 'Passo 4: Congiuntivo e coesione', guidance: 'Usa congiuntivi e connettivi concessivi ("Benchè la rete veloce attiri..., è essenziale che i comuni potenzino...") e controlla accordi e accenti.' },
      ],
      successCriteria: [
        'Enuncia una tesi inequivocabile nell’introduzione e la sviluppa con coerenza logica in ogni paragrafo.',
        'Integra e attribuisce correttamente prove specifiche provenienti da TUTTE E TRE le fonti senza copiarle meccanicamente.',
        'Affronta e confuta un punto di vista contrario con connettivi concessivi di livello avanzato ("sebbene", "nonostante", "tuttavia").',
        'Dimostra ricchezza lessicale, varietà sintattica e controllo affidabile di tempi, modi e preposizioni italiane.',
      ],
      commonPitfalls: [
        'Citare soltanto una o due fonti oppure riassumere ogni fonte in un elenco slegato senza argomentazione propria.',
        'Riportare i numeri della tabella (56%, 29%) senza spiegare che cosa dimostrano rispetto alla tesi.',
        'Evitare di prendere posizione scrivendo solo "ci sono vantaggi e svantaggi" senza una tesi chiara.',
        'Trascurare il congiuntivo dopo espressioni di necessità/opinione o confondere accenti gravi e acuti.',
      ],
      sampleOutline: [
        'Introduzione + Tesi: La connettività digitale e il lavoro agile offrono un’occasione storica ai borghi italiani, ma non bastano da soli: il rilancio duraturo richiede un piano integrato che includa sanità territoriale, trasporti e facilitazione digitale.',
        'Sviluppo (Fonti 1, 2 e 3): Mostrare con la Fonte 1 e il calo del 55% sugli affitti (Fonte 2) il potenziale attrattivo; poi usare il ritardo infrastrutturale (56% di fibra), l’alta quota di anziani (29%, Fonte 2) e la testimonianza della sindaca (Fonte 3) per provare la necessità di servizi essenziali.',
        'Controargomentazione + Conclusione: Riconoscere i vincoli di bilancio statali, proporre consorzi fra comuni vicini e fondi europei per telemedicina e treni regionali, e chiudere su un equilibrio sostenibile tra città e borghi.',
      ],
      references: unitReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-itl-workshop-03',
      chapterId: chapters[2].id,
      domainId: chapters[2].domainId,
      domain: chapters[2].domain,
      title: 'FRQ 3 Workshop: Interpersonal Speaking — Conversation (Conversazione)',
      taskType: 'FRQ 3: Conversation (Interpersonal Speaking)',
      estimatedMinutes: 10,
      stimulus: 'Interlocutore: Lorenzo, compagno di scambio liceale a Firenze che gestisce un club studentesco di cinema e arte urbana. Scopo: Organizzare insieme un pomeriggio culturale per gli studenti ospiti. Scaletta di 5 turni (20 secondi ciascuno): (1) Saluta Lorenzo ed esprimi entusiasmo per la visita; (2) Reagisci alla sua proposta di giovedì mattina e suggerisci un altro orario; (3) Proponi una tappa artistica o cinematografica concreta e motiva la scelta; (4) Rispondi alla sua domanda su come rendere la visita interattiva per tutti; (5) Conferma l’accordo, ringrazia e saluta con naturalezza.',
      prompt: 'Allenati ad alta voce in cinque interventi spontanei da 20 secondi ciascuno, svolgendo con precisione ogni funzione richiesta nella scaletta con registro amichevole ("tu") adatto a un coetaneo.',
      taskParts: [
        'Turni 1 e 2: Saluto vivace, entusiasmo autentico, risposta cortese sul giovedì mattina e proposta chiara di fascia alternativa.',
        'Turni 3 e 4: Idea culturale concreta (es. rassegna sul Neorealismo o visita a un laboratorio artigiano/museo tattile) e attività interattiva.',
        'Turno 5: Conferma entusiasta dell’appuntamento, promessa di scrivere un messaggio di riepilogo e saluto finale naturale.',
      ],
      planningFrame: [
        { label: 'Passo 1: Registro informale', guidance: 'Parlando con un coetaneo liceale, usa il "tu" con espressioni orali autentiche ("Ciao Lorenzo!", "Che bella idea!", "Magari...", "Volentieri!").' },
        { label: 'Passo 2: Segnare doppi compiti', guidance: 'Nei turni doppi (Turno 2: reagire a giovedì + proporre altro orario) assicurati di completare entrambe le parti.' },
        { label: 'Passo 3: Regola dei 20 secondi', guidance: 'Usa lo schema Risposta + Motivo + Dettaglio/Domanda breve per parlare con fluidità senza lunghe pause.' },
        { label: 'Passo 4: Riformulazione serena', guidance: 'Se cerchi una parola, parafrasa con naturalezza ("cioè...", "intendo dire...") mantenendo intonazione vivace.' },
      ],
      successCriteria: [
        'Risponde esattamente a TUTTE le richieste dei cinque turni seguendo logicamente le battute di Lorenzo.',
        'Mantiene registro informale naturale ("tu") con segnali discorsivi autentici e pronuncia scorrevole.',
        'Riempie quasi tutti i 20 secondi di ogni turno con dettagli culturali specifici invece di frasi telegrafiche.',
        'Dimostra intonazione espressiva, padronanza lessicale e capacità di chiudere lo scambio con garbo.',
      ],
      commonPitfalls: [
        'Rispondere solo "Sì, va bene" lasciando quindici secondi di silenzio prima del turno successivo.',
        'Dimenticare la seconda parte di un turno composto (es. rifiutare giovedì senza proporre un’alternativa).',
        'Usare un linguaggio troppo rigido da saggio scritto oppure passare all’improvviso al "Lei" con un amico.',
        'Ripetere identiche frasi in più turni senza adattarsi alle osservazioni dell’interlocutore.',
      ],
      sampleOutline: [
        'Turni 1-2: "Ciao Lorenzo! Che piacere sentirti, non vedo l’ora di partecipare al club! Giovedì mattina purtroppo ho un laboratorio di chimica, ma venerdì pomeriggio verso le quattro sarebbe perfetto per te?"',
        'Turni 3-4: "Mi piacerebbe molto proporre una breve rassegna sul Neorealismo oppure visitare una bottega artigiana locale... Per coinvolgere tutti potremmo creare un quiz fotografico a squadre durante la passeggiata."',
        'Turno 5: "Fantastico, allora ci vediamo venerdì alle quattro davanti alla biblioteca! Stasera ti mando gli appunti sul gruppo. Grazie mille, a presto!"',
      ],
      references: unitReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-itl-workshop-04',
      chapterId: chapters[4].id,
      domainId: chapters[4].domainId,
      domain: chapters[4].domain,
      title: 'FRQ 4 Workshop: Presentational Speaking — Cultural Comparison (Confronto Culturale)',
      taskType: 'FRQ 4: Cultural Comparison (Presentational Speaking)',
      estimatedMinutes: 10,
      stimulus: 'Traccia di confronto culturale (4 minuti di preparazione, 2 minuti di esposizione orale): Quale ruolo svolgono l’alimentazione tradizionale e i pasti condivisi nella salute e nella vita sociale di una comunità italiana che conosci rispetto alla tua comunità?',
      prompt: 'Prepara ed esponi ad alta voce un confronto culturale di 2 minuti mettendo a confronto una realtà italiana specifica (es. la Dieta Mediterranea nel Cilento, i mercati rionali e il pranzo domenicale o il movimento Slow Food in Piemonte) con la tua comunità, evidenziando somiglianze, differenze e prospettive culturali.',
      taskParts: [
        'Introduzione sintetica (15 s) che presenti il tema e identifichi chiaramente le due comunità messe a confronto.',
        'Sviluppo bilanciato (90 s) con esempi concreti di prodotti, pratiche e confronti espliciti ("mentre", "analogamente", "a differenza di").',
        'Conclusione riflessiva (15 s) su ciò che le abitudini a tavola rivelano sui valori sociali di entrambe le comunità.',
      ],
      planningFrame: [
        { label: 'Passo 1: Scegliere 2 comunità', guidance: 'Nomina esplicitamente una realtà italiana concreta (es. Piemonte/Slow Food o Campania/Dieta Mediterranea) e la tua comunità locale.' },
        { label: 'Passo 2: Schema a 2 colonne', guidance: 'In 4 minuti annota 2 prodotti/pratiche italiane (pranzo domenicale, mercati a km 0, marchi DOP) e 2 della tua comunità.' },
        { label: 'Passo 3: Connettivi comparativi', guidance: 'Intreccia confronti diretti ogni 20–30 secondi ("Mentre in Italia...", "Similmente nella mia città...", "Al contrario...").' },
        { label: 'Passo 4: Chiudere prima del segnale', guidance: 'Tieni d’occhio il timer intorno a 1:45 per pronunciare una breve sintesi sulle prospettive culturali senza tagli bruschi.' },
      ],
      successCriteria: [
        'Dedica spazio equilibrato a entrambe le comunità spiegando esplicitamente sia somiglianze sia differenze.',
        'Integra prodotti, pratiche e prospettive culturali italiani accurati e specifici invece di stereotipi generici.',
        'Struttura l’esposizione con introduzione, transizioni comparative chiare e conclusione entro i 2 minuti.',
        'Mantiene ritmo scorrevole, pronuncia comprensibile e vocabolario tematico preciso sulla gastronomia e la salute.',
      ],
      commonPitfalls: [
        'Parlare per 90 secondi della propria comunità lasciando soltanto due frasi generiche sull’Italia.',
        'Limitarsi a elencare piatti ("pizza e pasta") senza collegarli alla convivialità, alla stagionalità o ai marchi DOP/IGP.',
        'Descrivere prima una cultura e poi l’altra senza mai usare connettivi di confronto diretto.',
        'Farsi interrompere dal cronometro a metà esempio senza una breve frase conclusiva.',
      ],
      sampleOutline: [
        'Introduzione (15 s): Presentare il valore sociale e salutare dei pasti condivisi confrontando la cultura della Dieta Mediterranea e di Slow Food in Italia con le abitudini della propria comunità.',
        'Confronto centrale (90 s): Confrontare il pranzo della domenica e i mercati rionali stagionali (prodotti DOP e km 0) con i ritmi veloci settimanali e le cene familiari o i farmers’ markets della propria città, evidenziando la tensione comune tra tempo limitato e desiderio di cibo sano.',
        'Conclusione (15 s): Ribadire che in entrambe le società sedersi a tavola insieme trasforma il nutrimento fisico in memoria affettiva e legame comunitario.',
      ],
      references: unitReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const cards = [
    { unit: 1, front: 'Come funziona il modello culturale AP delle 3P (Prodotto, Pratica, Prospettiva) applicato al pranzo domenicale?', back: 'Il prodotto è il piatto regionale condiviso, la pratica è riunire più generazioni a tavola la domenica senza fretta, e la prospettiva è il valore culturale dell’affetto familiare, della memoria e della reciprocità tra età diverse.' },
    { unit: 1, front: 'Qual è il significato corretto in italiano dei falsi amici "parenti", "attualmente" e "liceo"?', back: '"Parenti" significa familiari estesi (relatives, non parents = genitori), "attualmente" indica il presente (currently, non actually) e "liceo" designa la scuola secondaria superiore quinquennale (high school, non università).' },
    { unit: 1, front: 'Quale ruolo svolge il Servizio Civile Universale nella partecipazione giovanile italiana?', back: 'Consente a giovani tra i 18 e i 28 anni di dedicare un anno volontario e sostenuto da un rimborso a progetti pubblici di tutela ambientale, cultura, assistenza sociale e protezione civile nei propri territori o all’estero.' },
    { unit: 1, front: 'Come risponde la "coabitazione solidale" ai cambiamenti demografici delle città universitarie italiane?', back: 'Mette in contatto anziani che dispongono di stanze libere con studenti fuori sede, offrendo alloggio accessibile ai giovani e riducendo la solitudine quotidiana degli anziani tramite compagnia e piccolo mutuo aiuto.' },
    { unit: 2, front: 'Perché i linguisti affermano che i dialetti italiani sono lingue sorelle e non corruzioni dell’italiano?', back: 'Perché dialetti come il napoletano, il veneto o il siciliano si sono evoluti autonomamente dal latino parlato esattamente in parallelo al volgare fiorentino, prima che quest’ultimo diventasse base della lingua nazionale.' },
    { unit: 2, front: 'Quali marcatori grammaticali garantiscono un registro formale coerente nell’E-mail AP (FRQ 1)?', back: 'Bisogna usare il pronome di cortesia "Lei" con verbi alla terza persona singolare, pronomi "Le/La", possessivi "Suo/Sua" e formule coerenti come "Gentile Dott.ssa" all’inizio e "Cordiali saluti" alla chiusura.' },
    { unit: 2, front: 'Che cosa tutela concretamente la Legge 482/1999 in attuazione dell’Articolo 6 della Costituzione?', back: 'Protegge dodici minoranze linguistiche storiche presenti sul territorio italiano — fra cui tedesco, francese, ladino, sloveno, sardo, friulano e arbëreshë — promuovendone l’uso a scuola, nei media e negli uffici comunali.' },
    { unit: 2, front: 'Che cosa racchiude l’espressione culturale "fare bella figura" oltre all’abbigliamento?', back: 'Esprime un ideale relazionale e civico che combina cura estetica, buone maniere, ospitalità premurosa, affidabilità nella parola data e attenzione rispettosa verso la dignità degli interlocutori.' },
    { unit: 3, front: 'Che cosa sancisce l’Articolo 9 della Costituzione italiana sul rapporto tra Stato, arte e natura?', back: 'Stabilisce fra i principi fondamentali che la Repubblica promuove lo sviluppo della cultura e della ricerca scientifica e tutela il paesaggio, l’ambiente, la biodiversità e il patrimonio storico e artistico della Nazione.' },
    { unit: 3, front: 'Perché l’opera di Italo Calvino (come Marcovaldo) richiede particolare attenzione al tono narrativo?', back: 'Perché Calvino unisce leggerezza fiabesca e ironia sottile per mostrare l’alienazione dell’uomo nella città industriale alla ricerca della natura; leggerlo alla lettera fa perdere la critica poetica alla modernità.' },
    { unit: 3, front: 'Quali caratteristiche hanno reso il cinema neorealista italiano un punto di svolta mondiale?', back: 'I registi del dopoguerra come De Sica e Rossellini portarono le cineprese nelle strade reali, impiegando spesso attori non professionisti e dialoghi quotidiani per raccontare con empatia le sfide sociali della gente comune.' },
    { unit: 3, front: 'Come il Museo Tattile Statale Omero di Ancona e la street art partecipativa trasformano il concetto di museo?', back: 'Il Museo Omero rende la scultura esplorabile tramite il tatto e il suono per persone cieche e vedenti, mentre i murales partecipativi trasformano i quartieri periferici in spazi culturali condivisi con i residenti.' },
    { unit: 4, front: 'Perché la fibra ottica da sola non basta a colmare il divario digitale nelle aree interne italiane?', back: 'Perché accanto alle infrastrutture di rete servono dispositivi accessibili e sportelli in presenza (Punti di Facilitazione Digitale) che guidino anziani e cittadini meno esperti nell’uso sicuro dei servizi pubblici.' },
    { unit: 4, front: 'Qual è la funzione della telemedicina integrata nel Servizio Sanitario Nazionale (SSN)?', back: 'Permette teleconsulti specialistici e monitoraggio regolare dei pazienti cronici in borghi montani e isole minori, riducendo viaggi faticosi pur restando un complemento alle visite mediche in presenza.' },
    { unit: 4, front: 'Quale compito svolge il Garante per la Protezione dei Dati Personali in Italia?', back: 'Vigila come autorità indipendente sull’applicazione del GDPR europeo, assicurando trasparenza, consenso informato, minimizzazione dei dati clinici o digitali e tutela dei cittadini contro abusi informatici.' },
    { unit: 4, front: 'In che modo le Comunità Energetiche Rinnovabili (CER) uniscono innovazione tecnica e coesione civica?', back: 'Permettono a famiglie, scuole, comuni e piccole imprese di installare impianti puliti condividendo localmente l’energia prodotta, abbattendo le emissioni inquinanti e riducendo i costi in bolletta per la comunità.' },
    { unit: 5, front: 'Perché il diritto alla disconnessione è diventato centrale nel dibattito italiano sul lavoro agile?', back: 'Perché lavorare da casa riduce il pendolarismo e aiuta la famiglia, ma senza confini orari chiari rischia di prolungare la reperibilità serale e compromettere riposo, salute mentale e vita privata.' },
    { unit: 5, front: 'Come sostiene il diritto allo studio il sistema universitario pubblico italiano rispetto al reddito familiare?', back: 'Gli atenei statali applicano contributi progressivi basati sull’indicatore economico ISEE insieme a borse di studio regionali, rendendo la laurea più accessibile sebbene il caro affitti resti un ostacolo per i fuori sede.' },
    { unit: 5, front: 'Quali principi definiscono la Dieta Mediterranea UNESCO e il movimento Slow Food?', back: 'La Dieta Mediterranea privilegia verdure di stagione, legumi, olio extravergine d’oliva, moderazione e pasti condivisi; Slow Food difende cibo "buono, pulito e giusto", biodiversità agricola e compensi equi per i produttori.' },
    { unit: 5, front: 'Quale ruolo economico e civile svolgono le PMI e le cooperative su beni confiscati in Italia?', back: 'Le piccole e medie imprese specializzate trainano l’export manifatturiero italiano, mentre le cooperative sociali che coltivano terreni confiscati alle mafie creano lavoro trasparente, prodotti biologici e cultura della legalità.' },
    { unit: 6, front: 'Qual è la relazione tra ritiro dei ghiacciai alpini, dissesto idrogeologico e agricoltura italiana?', back: 'Il ritiro dei ghiacciai riduce le riserve idriche estive per il bacino del Po aggravando la siccità, mentre suoli impermeabilizzati e piogge intense accrescono frane e alluvioni richiedendo prevenzione continua.' },
    { unit: 6, front: 'Perché la memoria dell’emigrazione storica italiana è rilevante nei dibattiti attuali sul Mediterraneo?', back: 'Perché oltre venticinque milioni di italiani emigrarono tra Ottocento e Novecento verso Americhe ed Europa; ricordare quell’esperienza favorisce una riflessione più consapevole sull’accoglienza diffusa (SAI) e sui diritti umani.' },
    { unit: 6, front: 'Che cosa distingue una cronaca giornalistica da un editoriale d’opinione nei testi AP Italian?', back: 'La cronaca riporta fatti, date e testimonianze verificabili con linguaggio sobrio per informare il lettore, mentre l’editoriale impiega aggettivi valutativi e verbi di necessità per sostenere una tesi o sollecitare riforme.' },
    { unit: 6, front: 'In che modo i Trattati di Roma (1957) ed Erasmus+ collegano l’identità italiana alla cooperazione europea?', back: 'I Trattati di Roma sancirono l’Italia fra i Paesi fondatori dell’integrazione europea, e oggi Erasmus+ traduce quella visione in mobilità universitaria, plurilinguismo e progetti scientifici e ambientali condivisi.' },
  ];

  return cards.map((c, idx) => {
    const ch = chapters[c.unit - 1];
    return {
      id: `ap-itl-fc-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      front: c.front,
      back: c.back,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMemoryAids(chapters) {
  const aids = [
    { unit: 1, title: 'Schema 3P per Famiglia e Tradizioni (Prodotto · Pratica · Prospettiva)', content: 'P-P-P: Oggetto visibile -> Azione condivisa -> Valore profondo. (1) Identifica il prodotto culturale (ricetta, stendardo, legge). (2) Descrivi la pratica sociale (pranzo domenicale, sagra, Servizio Civile). (3) Spiega la prospettiva (affetto, appartenenza, solidarietà generazionale).' },
    { unit: 2, title: 'Bussola R-I-P per Registro e Identità (Relazione · Interlocutore · Pronome)', content: 'R-I-P: Chi scrive? -> A chi? -> Lei o tu coerente. (1) Valuta se il destinatario è istituzionale o coetaneo. (2) Imposta subito "Lei" (Le, Suo, Cordiali saluti) o "tu". (3) Rileggi l’intera e-mail controllando zero oscillazioni di registro.' },
    { unit: 3, title: 'Filtro T-A-C per Arte e Letteratura (Tono · Articolo 9 · Contesto)', content: 'T-A-C: Atteggiamento dell’autore -> Tutela pubblica -> Valore civico. (1) Deduci il tono da aggettivi e ironia (es. Calvino). (2) Collega arte e paesaggio all’Articolo 9. (3) Integra botteghe Made in Italy, restauro scientifico e fruizione accessibile.' },
    { unit: 4, title: 'Triangolo I-P-S per Scienza e Tecnologia (Inclusione · Privacy · Sostenibilità)', content: 'I-P-S: Chi accede? -> Quali tutele? -> Quale impatto verde? (1) Verifica divario territoriale ed età (aree interne + facilitazione). (2) Controlla GDPR, bioetica e supervisione umana. (3) Cita soluzioni pulite (geotermia, CER, Alta Velocità).' },
    { unit: 5, title: 'Quadrante R-P-D-E per Qualità della Vita (Ritmi · Piazza · Dieta · Economia)', content: 'R-P-D-E: Lavoro agile + Spazio civico + Salute a tavola + Territori. (1) Equilibra lavoro agile e disconnessione. (2) Confronta piazza, ISEE universitario e borghi. (3) Collega Dieta Mediterranea, DOP/IGP e PMI/cooperative sostenibili.' },
    { unit: 6, title: 'Percorso C-A-V-E per Sfide Globali (Clima · Accoglienza · Verifica · Europa)', content: 'C-A-V-E: Territorio -> Umanità -> Fonti verificate -> Cooperazione. (1) Lega ghiacciai alpini e acqua a prevenzione idrogeologica. (2) Connetti memoria migratoria e rete SAI. (3) Distingui cronaca ed editoriale e collega l’azione locale a Erasmus+ e UE.' },
  ];

  return aids.map((a, idx) => {
    const ch = chapters[a.unit - 1];
    return {
      id: `ap-itl-mem-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: a.title,
      content: a.content,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks, workshops) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((ch) => {
    ch.sections.forEach((sec, sIdx) => {
      const matchingItems = items.filter((it) => it.domainId === ch.domainId && it.learningSectionId === sec.id).slice(0, 6);
      const fallbackItems = items.filter((it) => it.domainId === ch.domainId).slice(sIdx * 4, sIdx * 4 + 6);
      const chosen = (matchingItems.length >= 3 ? matchingItems : fallbackItems).map((it) => it.id);
      topicDiagnosticRoutes.push({
        id: `ap-itl-route-${String(topicDiagnosticRoutes.length + 1).padStart(2, '0')}`,
        chapterId: ch.id,
        sectionId: sec.id,
        domainId: ch.domainId,
        domain: ch.domain,
        title: `Percorso diagnostico: ${sec.heading}`,
        objective: `Consolidare comprensione interpretativa, registro e analisi culturale su ${sec.heading}.`,
        itemIds: chosen,
        recommendedNextStep: `Ripassa gli esempi chiave di "${sec.heading}" e completa gli esercizi mirati verificando falsi amici e prospettive culturali.`,
        references: ch.references.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const sessionSpecs = [
    { unit: 1, title: 'Sessione 1: Famiglia Allargata, Sagre e Falsi Amici (30 min)', minutes: 30, steps: ['Leggi le sezioni 1.1-1.2 applicando il modello Prodotto-Pratica-Prospettiva.', 'Completa 10 quesiti interpretativi di Unit 1 controllando falsi amici (parenti, attualmente).', 'Prepara apertura e risposte formali con il "Lei" nel Laboratorio FRQ 1 (E-mail).'] },
    { unit: 1, title: 'Sessione 2: Liceo, Servizio Civile e Coabitazione Solidale (30 min)', minutes: 30, steps: ['Ripassa le sezioni 1.3-1.4 su scuola secondaria, volontariato e demografia ISTAT.', 'Risolvi 10 quesiti di Unit 1 (Topics 1.4-1.6) integrando testo e dati.', 'Ripeti ad alta voce le 4 flashcard di Unit 1 curando accenti e pronuncia.'] },
    { unit: 2, title: 'Sessione 3: Italiano Standard, Dialetti e Plurilinguismo (35 min)', minutes: 35, steps: ['Studia le sezioni 2.1-2.2 su dialetti romanzi, Accademia della Crusca e Legge 482/1999.', 'Risolvi 12 quesiti di Unit 2 su registro tu/Lei e diversità linguistica.', 'Ripassa il glossario di Unit 2 su campanilismo e nuovi italiani.'] },
    { unit: 2, title: 'Sessione 4: Memoria Civica, Bella Figura e Social Media (30 min)', minutes: 30, steps: ['Leggi le sezioni 2.3-2.4 su Risorgimento, Costituzione e Legge 71/2017.', 'Completa 10 quesiti di Unit 2 valutando sfumature di tono e identità digitale.', 'Verifica la coerenza di registro nel manuale errori di Unit 2.'] },
    { unit: 3, title: 'Sessione 5: Articolo 9, Patrimonio UNESCO e Letteratura (35 min)', minutes: 35, steps: ['Studia le sezioni 3.1-3.2 su architettura, Dante, Calvino e Primo Levi.', 'Risolvi 12 quesiti di Unit 3 riconoscendo ironia, metafora e tono narrativo.', 'Ripassa le flashcard di Unit 3 sul legame tra patrimonio e vita quotidiana.'] },
    { unit: 3, title: 'Sessione 6: Opera, Neorealismo, Made in Italy e Conversazione (30 min)', minutes: 30, steps: ['Leggi le sezioni 3.3-3.4 su canto lirico UNESCO, botteghe artigiane e Museo Omero.', 'Allenati nei 5 turni da 20 secondi del Laboratorio FRQ 3 (Conversazione).', 'Autovaluta fluidità, uso del "tu" e pertinenza culturale in ogni turno.'] },
    { unit: 4, title: 'Sessione 7: Divario Digitale, Telemedicina e Saggio Argomentativo (35 min)', minutes: 35, steps: ['Studia le sezioni 4.1-4.2 su aree interne, SSN e Garante della Privacy.', 'Risolvi 12 quesiti di Unit 4 leggendo con cura tabelle territoriali e generazionali.', 'Imposta tesi e sintesi delle 3 fonti nel Laboratorio FRQ 2 (Saggio Argomentativo).'] },
    { unit: 4, title: 'Sessione 8: Bioetica, Geotermia, CER e Alta Velocità (30 min)', minutes: 30, steps: ['Ripassa le sezioni 4.3-4.4 su automazione etica, Larderello e mobilità ferroviaria.', 'Risolvi 10 quesiti di Unit 4 (Topics 4.4-4.6) su sostenibilità e supervisione umana.', 'Consulta il diagramma e la scheda rapida di Unit 4.'] },
    { unit: 5, title: 'Sessione 9: Qualità della Vita, Piazza, Dieta Mediterranea e FRQ 4 (35 min)', minutes: 35, steps: ['Studia le 4 sezioni di Unit 5 (lavoro agile, università ISEE, Slow Food, DOP/IGP, PMI).', 'Risolvi 15 quesiti di Unit 5 combinando dati economici e culturali.', 'Registra un’esposizione di 2 minuti con il Laboratorio FRQ 4 (Confronto Culturale).'] },
    { unit: 6, title: 'Sessione 10: Clima, Accoglienza, Media Literacy e Simulazione (40 min)', minutes: 40, steps: ['Ripassa le 4 sezioni di Unit 6 (dissesto idrogeologico, SAI, Legge 517/1977, Erasmus+).', 'Completa 15 quesiti di Unit 6 distinguendo cronaca ed editoriale.', 'Svolgi una prova completa da 45 quesiti (Forma A) in modalità cronometrata.'] },
  ];

  const studySessionPlans = sessionSpecs.map((s, idx) => {
    const ch = chapters[s.unit - 1];
    return {
      id: `ap-itl-session-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: s.title,
      estimatedMinutes: s.minutes,
      steps: s.steps,
      quickReferenceId: quickReference[s.unit - 1].id,
      memoryAidId: memoryAids[s.unit - 1].id,
      diagramId: diagrams[s.unit - 1].id,
      playbookId: playbooks[s.unit - 1].id,
      workshopId: workshops[idx % workshops.length].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const spacedReviewPlans = chapters.map((ch, idx) => ({
    id: `ap-itl-spaced-${String(idx + 1).padStart(2, '0')}`,
    chapterId: ch.id,
    domainId: ch.domainId,
    domain: ch.domain,
    title: `Piano dilazionato — ${ch.title}`,
    objective: `Consolidare lessico tematico, prospettiva culturale e comprensione in italiano per ${ch.title} in quattro ripassi progressivi.`,
    stages: [
      { dayOffset: 1, label: 'Giorno 1: Lettura attiva e verifiche', action: `Leggi le 4 sezioni di ${ch.title} e completa le 4 verifiche integrate.` },
      { dayOffset: 3, label: 'Giorno 3: Pratica mirata (12 quesiti)', action: `Svolgi 12 quesiti di ${ch.title} e salva quelli errati nella coda di ripasso.` },
      { dayOffset: 7, label: 'Giorno 7: Trasferimento produttivo (FRQ)', action: `Integra due esempi culturali di ${ch.title} in una scaletta di e-mail, saggio o confronto orale.` },
      { dayOffset: 14, label: 'Giorno 14: Recupero misto senza appunti', action: `Ripassa le flashcard segnate "Da rivedere" e controlla la padronanza sulla scheda rapida.` },
    ],
    flashcardIds: flashcards.filter((fc) => fc.chapterId === ch.id).map((fc) => fc.id),
    references: ch.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  const unitReviewRoutes = chapters.map((ch, idx) => {
    const unitItems = items.filter((it) => it.domainId === ch.domainId);
    return {
      id: `ap-itl-unit-route-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: ch.title,
      summary: `${ch.title} (${APITL_UNITS[idx].examWeightRange}) — ${unitItems.length} quesiti originali distribuiti sui 6 argomenti ufficiali del CED.`,
      itemCount: unitItems.length,
      recommendedOrder: ch.sections.map((s) => s.heading),
      itemIds: unitItems.slice(0, 15).map((it) => it.id),
      quickReferenceId: quickReference[idx].id,
      playbookId: playbooks[idx].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const byDiff = (d, count) => items.filter((it) => it.difficulty === d).slice(0, count).map((it) => it.id);
  const reviewLadders = [
    {
      id: 'ap-itl-ladder-01',
      title: 'Scala 1: Comprensione Letterale, Registro e Falsi Amici',
      level: 'foundational',
      description: 'Consolida vocabolario in contesto, distinzione tu/Lei e idee principali in brevi testi delle sei unità.',
      itemIds: byDiff('foundation', 24).length >= 18 ? byDiff('foundation', 24) : items.slice(0, 24).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-itl-ladder-02',
      title: 'Scala 2: Prospettive Culturali, Tono e Dati ISTAT',
      level: 'intermediate',
      description: 'Integra modello 3P, tono letterario e lettura di tabelle e interviste brevi in contesti italiani.',
      itemIds: byDiff('moderate', 24).length >= 18 ? byDiff('moderate', 24) : items.slice(24, 48).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-itl-ladder-03',
      title: 'Scala 3: Sintesi Interdisciplinare e Sfumatura Argomentativa',
      level: 'advanced',
      description: 'Valuta tesi contrapposte, inferenze culturali e sintesi fra articoli, dialoghi e dati di livello esame AP.',
      itemIds: byDiff('challenging', 24).length >= 18 ? byDiff('challenging', 24) : items.slice(48, 72).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];

  const byUnit = APITL_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const formSpecs = [
    { id: 'ap-itl-form-a', title: 'Pratica Completa — Forma A (45 quesiti)', offset: 0, note: 'Selezione bilanciata di 45 quesiti originali (7-8 per unità) su testi, dialoghi e tabelle.' },
    { id: 'ap-itl-form-b', title: 'Pratica Completa — Forma B (45 quesiti)', offset: 8, note: 'Seconda selezione indipendente di 45 quesiti originali distribuiti sulle sei unità tematiche.' },
    { id: 'ap-itl-form-c', title: 'Pratica Completa — Forma C (45 quesiti)', offset: 16, note: 'Terza selezione indipendente di 45 quesiti originali orientata a sintesi culturale e registro.' },
  ];
  const practiceForms = formSpecs.map((f) => {
    const selected = [];
    const quotas = [8, 8, 7, 8, 7, 7]; // sum = 45
    byUnit.forEach((list, uIdx) => {
      for (let i = 0; i < quotas[uIdx]; i += 1) {
        const item = list[(f.offset + i) % list.length];
        if (item) selected.push(item.id);
      }
    });
    return {
      id: f.id,
      title: f.title,
      questionCount: selected.length,
      estimatedMinutes: 65,
      note: f.note,
      itemIds: selected,
      unscored: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApitlWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

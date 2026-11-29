#!/usr/bin/env node
'use strict';

// Native AP Italian Language and Culture chapters (6 units x 4 sections = 24 sections),
// 24 warning-free inline knowledge checks (balanced [6,6,6,6], 0.0% tied-or-longer,
// zero lexical leakage, rationale >= 110 chars),
// and 6 accessible 4-node structured diagrams + placements (1 per unit).

const APITL_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Unit 1 examines Italian family life, intergenerational solidarity, regional traditions, civic associations, and demographic transitions shaping contemporary households across Italy.',
    objective: 'Interpret Italian texts and dialogues on family roles, regional customs, youth networks, and demographic change using the Product-Practice-Perspective framework.',
    sections: [
      {
        heading: 'Famiglia allargata, convivenza e ruoli generazionali (Topics 1.1-1.2)',
        content: 'Across Italy, family solidarity extends well beyond the nuclear household: grandparents (i nonni) often provide daily childcare, share Sunday meals (il pranzo della domenica), and transmit regional recipes and dialects, while young adults frequently remain at home longer due to university duration and housing costs. Reading Italian texts on family structure requires recognizing nuance beyond clichés: dual-earner households, shared parenting (congedo di paternità), and urban co-housing are reshaping traditional domestic roles.',
        keyTerms: ['famiglia allargata', 'solidarietà intergenerazionale', 'pranzo della domenica', 'congedo parentale', 'falso amico (parenti)'],
        examples: [
          'I nonni rappresentano una rete di sostegno quotidiano fondamentale per molte famiglie italiane con entrambi i genitori lavoratori.',
          'Il pranzo della domenica unisce generazioni diverse attorno a piatti regionali preparati insieme in casa.',
          'Le politiche recenti ampliano il congedo di paternità e gli asili nido comunali per sostenere la parità domestica.',
        ],
        nonExamples: [
          'Tradurre "parenti" come "genitori" (parenti = relatives; parents = genitori).',
          'Ridurre la permanenza dei giovani in famiglia a semplice pigrizia ignorando affitti urbani e contratti precari.',
          'Supporre che tutte le famiglie italiane seguano ancora un modello rigido monoreddito del dopoguerra.',
        ],
        misconception: 'English speakers routinely misread "parenti" as "parents" and "attualmente" as "actually"; in Italian, "parenti" means relatives and "attualmente" means currently.',
        dataRows: [
          ['Il pranzo della domenica', 'Pratica conviviale che rafforza l’affetto e la continuità generazionale.', 'Credere che sia solo un pasto abbondante senza valore relazionale.'],
          ['Rete dei nonni', 'Compensa carenze di servizi e trasmette memoria linguistica e affettiva.', 'Ignorare il ruolo economico e sociale svolto dagli anziani.'],
          ['Falsi amici familiari', 'Parenti = relatives; genitori = parents; educazione = upbringing/politeness.', 'Tradurre letteralmente dall’inglese falsando il senso del testo.'],
        ],
        retrieval: [
          'Spiega perché il pranzo della domenica illustra il legame tra prodotto, pratica e prospettiva culturale.',
          'Indica due fattori socioeconomici che spiegano perché molti giovani italiani escono di casa più tardi.',
          'Correggi i falsi amici "parenti", "educazione" e "attualmente" in contesto scolastico o familiare.',
        ],
        transfer: 'On FRQ 4 (Cultural Comparison), connect specific Italian family practices (pranzo della domenica, ruolo dei nonni) to cultural perspectives on mutual care and compare them with your own community.',
        check: {
          prompt: 'Nel contesto di un articolo sociologico italiano, quale spiegazione chiarisce meglio perché molti giovani adulti restano più a lungo nella casa dei genitori?',
          choices: [
            'L’intreccio tra solidarietà affettiva, affitti alti e lavoro precario',
            'Una legge statale che vieta agli studenti universitari di affittare appartamenti',
            'Il rifiuto generalizzato dei giovani italiani verso l’istruzione universitaria',
            'L’assenza totale di trasporti pubblici tra i quartieri residenziali cittadini',
          ],
          answerIndex: 0,
          rationale: 'Le indagini ISTAT mostrano che la permanenza prolungata in famiglia nasce sia dai legami affettivi stretti sia da fattori economici reali come affitti elevati e inserimento lavorativo graduale.',
        },
      },
      {
        heading: 'Tradizioni regionali, feste e valori comunitari (Topic 1.3)',
        content: 'Italy’s twenty regions preserve vibrant local customs—from historical civic contests like Siena’s Palio and Venetian regattas to seasonal sagre (local harvest and food festivals), Ferragosto gatherings in mid-August, and neighborhood patron-saint celebrations (feste patronali). Understanding these practices requires connecting tangible products (banner crafts, regional sweets, dialect songs) to underlying perspectives: local pride (attaccamento al territorio), hospitality, and seasonal gratitude.',
        keyTerms: ['sagra paesana', 'festa patronale', 'Ferragosto', 'tradizione locale', 'ospitalità comunitaria'],
        examples: [
          'Le sagre autunnali di castagne, olio nuovo o tartufi sostengono l’economia agricola locale e riuniscono residenti e visitatori.',
          'Le contrade di Siena funzionano tutto l’anno come comunità civiche di mutuo aiuto, non solo nei giorni del Palio.',
          'Il Ferragosto (15 agosto) segna storicamente la pausa estiva collettiva dedicata alla famiglia, al mare o alla montagna.',
        ],
        nonExamples: [
          'Considerare le feste patronali e le sagre come semplici spettacoli turistici privi di radici civiche.',
          'Pensare che tutta l’Italia celebri esattamente le stesse usanze gastronomiche senza differenze regionali.',
          'Confondere la parola "festa" (holiday/celebration) con un evento esclusivamente notturno per giovani.',
        ],
        misconception: 'Students sometimes view regional festivals like sagre or contrade as mere tourist pageants; for residents, they anchor year-round civic volunteering, local agriculture, and collective memory.',
        dataRows: [
          ['Sagre stagionali', 'Valorizzano prodotti locali a km 0 e rafforzano il tessuto sociale del borgo.', 'Ridurle a mercati commerciali scollegati dalla storia agricola.'],
          ['Contrade e feste civiche', 'Favoriscono appartenenza intergenerazionale e volontariato locale.', 'Credere che esistano soltanto il giorno della sfilata storica.'],
          ['Ferragosto e festività', 'Esprimono l’importanza culturale del tempo condiviso e del riposo.', 'Supporre che ogni regione abbia identiche ricette e rituali.'],
        ],
        retrieval: [
          'Spiega la differenza culturale tra una sagra paesana e un centro commerciale anonimo.',
          'Descrivi come una festa locale può sostenere sia la memoria storica sia l’economia artigianale.',
          'Confronta una ricorrenza italiana (come Ferragosto o la Befana) con una festività della tua comunità.',
        ],
        transfer: 'On interpretive MCQs, link festive practices directly to their underlying perspective (community cohesion, agricultural gratitude, local stewardship).',
        check: {
          prompt: 'Quale funzione sociale svolgono le sagre stagionali nei piccoli comuni italiani oltre alla degustazione di piatti tipici?',
          choices: [
            'Sostengono i produttori locali e rafforzano i legami fra vicini',
            'Sostituiscono completamente l’insegnamento scolastico obbligatorio nei borghi',
            'Impediscono ai visitatori di altre regioni di conoscere le ricette antiche',
            'Eliminano le differenze agricole fra le regioni del Nord e del Sud',
          ],
          answerIndex: 0,
          rationale: 'Le sagre paesane valorizzano la filiera agricola corta, mantengono vive ricette regionali tramandate oralmente e offrono uno spazio conviviale aperto a tutte le età del paese.',
        },
      },
      {
        heading: 'Scuola, giovani, volontariato e cittadinanza attiva (Topics 1.4-1.5)',
        content: 'Italian secondary education divides into distinct tracks—licei (classico, scientifico, linguistico, artistico), istituti tecnici, and istituti professionali—culminating in the Esame di Stato (Maturità) and integrating civic-learning pathways (PCTO — Percorsi per le Competenze Trasversali e l’Orientamento). Outside class, Italian youth engage in civic belonging through sports associations, scout groups, Protezione Civile youth chapters, and Servizio Civile Universale.',
        keyTerms: ['liceo e istituto tecnico', 'Esame di Maturità', 'Servizio Civile Universale', 'volontariato civico', 'associazionismo giovanile'],
        examples: [
          'Il Servizio Civile Universale permette ai giovani tra 18 e 28 anni di dedicare un anno a progetti culturali, ambientali o sociali.',
          'Nei licei e negli istituti tecnici italiani la stessa classe rimane spesso unita per cinque anni, creando legami profondi.',
          'Le associazioni di Protezione Civile e le cooperative culturali coinvolgono studenti nella tutela dei beni comuni.',
        ],
        nonExamples: [
          'Tradurre "liceo" come università invece di scuola secondaria superiore (high school).',
          'Credere che gli studenti italiani cambino compagni di classe a ogni singola materia come negli Stati Uniti.',
          'Pensare che il volontariato giovanile sia obbligatorio per legge invece di una scelta civica diffusa.',
        ],
        misconception: 'Learners frequently assume Italian high schools operate like U.S. high schools with rotating classes and varsity sports; in Italy, a cohort stays together in one room while teachers rotate, and youth sports occur in neighborhood clubs (società sportive).',
        dataRows: [
          ['Classe fissa quinquennale', 'Promuove senso di gruppo, amicizie durature e sostegno reciproco.', 'Pensare che ogni studente scelga orari individuali con compagni diversi.'],
          ['Servizio Civile Universale', 'Collega formazione giovanile a solidarietà sociale, cultura e ambiente.', 'Confonderlo con il servizio militare obbligatorio abolito da decenni.'],
          ['Società sportive di quartiere', 'Gestiscono sport giovanili nel territorio creando reti di amicizia.', 'Cercare squadre scolastiche universitarie dentro i licei italiani.'],
        ],
        retrieval: [
          'Confronta l’organizzazione del liceo italiano con quella della scuola superiore statunitense.',
          'Spiega che cos’è il Servizio Civile Universale e quali benefici offre ai giovani e ai comuni.',
          'Indica due modi in cui i giovani italiani partecipano alla vita civica locale.',
        ],
        transfer: 'Email Reply (FRQ 1) frequently invites you to collaborate on a youth volunteering or school exchange initiative—remember formal "Lei" when writing to a coordinator or director.',
        check: {
          prompt: 'Quale caratteristica organizzativa distingue tradizionalmente la scuola secondaria superiore italiana rispetto al modello statunitense?',
          choices: [
            'Il gruppo classe resta unito mentre i docenti cambiano aula',
            'Gli studenti scelgono liberamente compagni diversi per ogni ora di lezione',
            'Le squadre sportive agonistiche sono gestite solo dai licei statali',
            'Il percorso di studi superiori dura complessivamente soltanto due anni',
          ],
          answerIndex: 0,
          rationale: 'Nei licei e negli istituti tecnici italiani gli studenti appartengono alla stessa sezione per cinque anni nella propria aula e i professori si spostano tra le classi, favorendo forti legami di gruppo.',
        },
      },
      {
        heading: 'Trasformazioni demografiche e nuove forme familiari (Topic 1.6)',
        content: 'Italy exhibits one of Europe’s highest life expectancies alongside one of its lowest birth rates (denatalità), accelerating demographic aging and reshaping family structure. Households are smaller, single-person and blended families (famiglie ricomposte) are growing, and municipalities experiment with intergenerational co-housing (coabitazione solidale) where university students share apartments with older residents in exchange for company and light assistance.',
        keyTerms: ['denatalità', 'invecchiamento demografico', 'coabitazione solidale', 'famiglie ricomposte', 'equilibrio demografico'],
        examples: [
          'I programmi di coabitazione solidale a Milano, Torino e Bologna aiutano studenti fuori sede e combattono la solitudine degli anziani.',
          'Il calo delle nascite porta diversi piccoli comuni montani a offrire incentivi alle giovani famiglie per mantenere aperte le scuole.',
          'Le famiglie contemporanee combinano tradizione affettiva e nuove configurazioni lavorative, adottive o multiculturali.',
        ],
        nonExamples: [
          'Ignorare i dati ISTAT sull’invecchiamento demografico quando si analizzano i servizi sanitari e scolastici.',
          'Considerare la coabitazione solidale come una casa di riposo tradizionale anziché uno scambio reciproco.',
          'Supporre che i tassi di natalità italiani siano rimasti invariati dagli anni Sessanta.',
        ],
        misconception: 'Students often assume Italy’s strong family culture means large multi-child households are still the statistical norm; in reality, Italy has one of the lowest fertility rates in Europe and rapidly growing one- and two-person households.',
        dataRows: [
          ['Denatalità e longevità', 'Riducono la dimensione media familiare e aumentano il bisogno di servizi.', 'Immaginare famiglie numerose con cinque figli come norma odierna.'],
          ['Coabitazione solidale', 'Riduce l’affitto per studenti offrendo compagnia quotidiana agli anziani.', 'Confonderla con assistenza medica ospedaliera specialistica.'],
          ['Incentivi nei piccoli comuni', 'Cercano di attirare giovani famiglie per preservare scuole e servizi.', 'Pensare che lo spopolamento riguardi solo le grandi metropoli.'],
        ],
        retrieval: [
          'Spiega che cosa si intende per denatalità e quale effetto produce sulle scuole e sulle pensioni.',
          'Descrivi come funziona un progetto di coabitazione solidale tra studenti e anziani.',
          'Analizza come convivono continuità affettiva e cambiamento strutturale nella famiglia italiana di oggi.',
        ],
        transfer: 'On Argumentative Essays (FRQ 2) with ISTAT data tables, link numerical aging trends directly to proposed community solutions like childcare access and intergenerational housing.',
        check: {
          prompt: 'Quale duplice problema urbano affrontano i progetti di "coabitazione solidale" attivati in diverse città universitarie italiane?',
          choices: [
            'L’isolamento degli anziani e il costo elevato degli affitti studenteschi',
            'La carenza di parcheggi autostradali e l’inquinamento delle zone industriali',
            'L’aumento eccessivo delle nascite e il sovraffollamento degli asili nido',
            'La chiusura dei musei statali e la mancanza di biblioteche universitarie',
          ],
          answerIndex: 0,
          rationale: 'La coabitazione solidale mette in contatto persone anziane con stanze libere e studenti universitari fuori sede, offrendo alloggio accessibile e riducendo la solitudine attraverso la compagnia reciproca.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Unit 2 explores how standard Italian, regional dialects, historical linguistic minorities, national memory, and digital platforms shape personal and public identities.',
    objective: 'Analyze register shifts (tu vs. Lei), regional linguistic vitality, historical memory, and digital self-representation across Italian-speaking communities.',
    sections: [
      {
        heading: 'Identità linguistica, italiano standard e dialetti regionali (Topics 2.1-2.2)',
        content: 'Standard Italian evolved from fourteenth-century literary Florentine (Dante, Petrarca, Boccaccio) and spread nationwide especially through schooling, radio, and television after 1861, yet Italy’s regional dialects (dialetti — distinct Romance languages such as Napoletano, Siciliano, Veneto, Piemontese, and Milanese) remain vital markers of humor, intimacy, music, and local identity. Equally critical on AP Italian is communicative register: informal "tu" with peers and family versus formal "Lei" with elders, teachers, and institutional officials.',
        keyTerms: ['italiano standard', 'dialetti regionali', 'registro formale (Lei)', 'Accademia della Crusca', 'bilinguismo interno'],
        examples: [
          'Un parlante può usare l’italiano standard sul lavoro e il dialetto veneto o napoletano a cena con i nonni per esprimere affetto.',
          'L’Accademia della Crusca studia l’evoluzione storica della lingua, i prestiti linguistici e i dubbi grammaticali contemporanei.',
          'Nelle e-mail istituzionali si mantiene sempre il "Lei" ("Gentile Direttrice", "Le scrivo", "Cordiali saluti") senza passare al "tu".',
        ],
        nonExamples: [
          'Definire i dialetti italiani come "italiano parlato male" anziché sistemi linguistici autonomi nati dal latino.',
          'Mescolare "Gentile Professore" e "ti voglio chiedere" nella stessa e-mail formale.',
          'Supporre che nessuno parli più il dialetto tra i giovani cantautori o sui social media.',
        ],
        misconception: 'Many students mistakenly believe Italian dialects are broken slang derived from standard Italian; linguistically, most Italian dialects evolved independently from spoken Latin in parallel with Tuscan.',
        dataRows: [
          ['Origine dei dialetti', 'Lingue romanze sorelle del toscano nate indipendentemente dal latino.', 'Credere che i dialetti siano errori grammaticali dell’italiano moderno.'],
          ['Scelta del registro', 'Lei = distanza rispettosa/istituzionale; tu = confidenza tra pari o parenti.', 'Alternare casualmente "Lei" e "tu" nello stesso messaggio formale.'],
          ['Vitalità contemporanea', 'Dialetti presenti in teatro, cinema, rap italiano e comunicazione affettiva.', 'Pensare che il dialetto sia scomparso completamente con la televisione.'],
        ],
        retrieval: [
          'Spiega dal punto di vista storico perché i dialetti italiani sono lingue sorelle del fiorentino.',
          'Indica tre marcatori linguistici obbligatori nel registro formale italiano con il "Lei".',
          'Descrivi come i giovani artisti italiani usano oggi il dialetto nella musica o nel cinema.',
        ],
        transfer: 'Maintaining consistent "Lei" (verbs, possessives suo/sua, pronouns Le/La) from salutation to sign-off is one of the highest-impact habits for FRQ 1 (Email Reply).',
        check: {
          prompt: 'Dal punto di vista linguistico e storico, quale affermazione descrive con maggiore precisione i dialetti regionali italiani come il napoletano o il veneto?',
          choices: [
            'Sistemi autonomi sviluppati dal latino paralleli al fiorentino',
            'Forme gergali recenti inventate soltanto sui social network giovanili',
            'Versioni semplificate dell’italiano standard create dopo il 1950',
            'Lingue artificiali vietate per legge nel teatro e nella musica popolare',
          ],
          answerIndex: 0,
          rationale: 'I dialetti italo-romanzi si sono evoluti autonomamente dal latino volgare in parallelo al toscano letterario; non sono corruzioni dell’italiano standard, bensì patrimoni linguistici storici.',
        },
      },
      {
        heading: 'Plurilinguismo, minoranze storiche e nuove generazioni (Topic 2.3)',
        content: 'Beyond standard Italian and regional dialects, Law 482/1999 officially protects twelve historical linguistic minorities—including German and Ladin in Trentino-Alto Adige, French in Valle d’Aosta, Slovene in Friuli-Venezia Giulia, Sardinian, Friulian, and Arbëreshë—while contemporary Italian schools and literature are enriched by multilingual "nuovi italiani" (children of immigrant families growing up fluent in Italian alongside Arabic, Romanian, Chinese, Spanish, or Albanian).',
        keyTerms: ['minoranze linguistiche (Legge 482/1999)', 'plurilinguismo', 'nuovi italiani', 'bilinguismo istituzionale', 'identità ibrida'],
        examples: [
          'In Alto Adige/Südtirol i cartelli stradali, le scuole e gli uffici pubblici garantiscono il bilinguismo italiano-tedesco e la tutela del ladino.',
          'Scrittrici e scrittori afroitaliani o di seconda generazione raccontano l’esperienza di crescere tra lingua familiare e cultura italiana.',
          'Il plurilinguismo scolastico favorisce flessibilità cognitiva e dialogo interculturale nei quartieri urbani.',
        ],
        nonExamples: [
          'Immaginare l’Italia come uno Stato storicamente monolingue senza minoranze tutelate dalla Costituzione.',
          'Confondere la padronanza di più lingue con confusione mentale o rifiuto della cultura italiana.',
          'Ignorare il contributo letterario e civico dei giovani italiani di seconda generazione.',
        ],
        misconception: 'Learners sometimes assume Italy is strictly monolingual; Article 6 of the Italian Constitution explicitly protects linguistic minorities, and bilingual regions like Alto Adige and Valle d’Aosta have constitutionally recognized official languages alongside Italian.',
        dataRows: [
          ['Articolo 6 e Legge 482/1999', 'Tutelano dodici minoranze linguistiche storiche in scuole e comuni.', 'Credere che l’italiano sia l’unica lingua ufficiale in ogni regione.'],
          ['Nuove generazioni plurilingui', 'Integrano lingua d’origine e italiano arricchendo scuola e letteratura.', 'Considerare il bilinguismo un ostacolo all’identità nazionale.'],
          ['Mediazione culturale', 'Aiuta famiglie migranti e scuole a comunicare con chiarezza e rispetto.', 'Pensare che il dialogo interculturale riguardi soltanto i turisti.'],
        ],
        retrieval: [
          'Cita tre lingue minoritarie storiche tutelate ufficialmente in Italia e le loro regioni.',
          'Spiega come i "nuovi italiani" ampliano oggi la letteratura e l’identità culturale italiana.',
          'Descrivi un vantaggio educativo del plurilinguismo nelle scuole superiori.',
        ],
        transfer: 'On Cultural Comparisons (FRQ 4), compare Italy’s bilingual regions or second-generation youth with multilingual communities in your own region.',
        check: {
          prompt: 'Quale principio sancisce l’Articolo 6 della Costituzione italiana, attuato poi dalla Legge 482 del 1999, rispetto alle lingue presenti sul territorio?',
          choices: [
            'La tutela ufficiale delle minoranze linguistiche storiche locali',
            'L’abolizione obbligatoria del bilinguismo in Valle d’Aosta e Alto Adige',
            'Il divieto di pubblicare giornali in lingue diverse dal toscano antico',
            'La sostituzione completa dell’italiano con il latino negli uffici comunali',
          ],
          answerIndex: 0,
          rationale: 'L’Articolo 6 della Costituzione e la Legge 482/1999 riconoscono e proteggono le minoranze linguistiche storiche (come tedesco, francese, sloveno, ladino, sardo e friulano) nella scuola e nell’amministrazione.',
        },
      },
      {
        heading: 'Campanilismo, identità nazionale e memoria storica (Topics 2.4-2.5)',
        content: 'Italian identity balances deep local affection—campanilismo (attachment to one’s hometown bell tower, dialect, and cuisine)—with shared national heritage forged through the Risorgimento (1861 unification), the anti-fascist Resistance (25 aprile, Festa della Liberazione), and the 1948 Republican Constitution. Public figures from Dante Alighieri and Maria Montessori to Rita Levi-Montalcini, Giovanni Falcone, and Paolo Borsellino embody civic courage, scientific excellence, and collective memory.',
        keyTerms: ['campanilismo', 'Risorgimento', 'Costituzione Repubblicana', 'memoria civica', 'figure esemplari'],
        examples: [
          'Il termine campanilismo descrive l’orgoglio affettuoso (e talvolta la rivalità amichevole) verso il proprio comune e le sue tradizioni.',
          'Maria Montessori rivoluzionò la pedagogia mondiale promuovendo l’autonomia del bambino; Rita Levi-Montalcini vinse il Nobel per la medicina.',
          'Il 25 aprile e il 2 giugno (Festa della Repubblica) commemorano la nascita della democrazia costituzionale italiana.',
        ],
        nonExamples: [
          'Ridurre il campanilismo a ostilità violenta dimenticando il suo legame con cura del patrimonio locale.',
          'Pensare che l’Italia fosse uno Stato politicamente unificato già durante il Rinascimento.',
          'Confondere la Festa della Repubblica (2 giugno) con la data dell’unificazione del 1861.',
        ],
        misconception: 'Students often assume Italy has been one unified country for centuries like France or Spain; political unification (Risorgimento) happened in 1861, which explains why regional culinary, architectural, and linguistic identities remain so strong.',
        dataRows: [
          ['Unificazione recente (1861)', 'Spiega la straordinaria varietà regionale di cucine, dialetti e architetture.', 'Credere che l’Italia sia stata uno Stato unitario dal Medioevo.'],
          ['Campanilismo culturale', 'Esprime amore per il proprio borgo, talvolta in rivalità ironica con i vicini.', 'Confonderlo con indifferenza verso la storia locale.'],
          ['Eroi civili contemporanei', 'Montessori, Levi-Montalcini, Falcone e Borsellino ispirano legalità e scienza.', 'Limitare la memoria storica italiana solo agli imperatori romani.'],
        ],
        retrieval: [
          'Spiega che cosa significa "campanilismo" e perché è legato alla storia politica dell’Italia.',
          'Presenta due figure storiche o contemporanee italiane che incarnano valori civici o scientifici.',
          'Distingui il significato storico del 25 aprile e del 2 giugno nella memoria repubblicana.',
        ],
        transfer: 'In interpretive readings about Italian regions, connect local pride and historical fragmentation directly to contemporary cultural diversity.',
        check: {
          prompt: 'Perché la storia politica della penisola italiana prima del 1861 aiuta a spiegare la straordinaria ricchezza di tradizioni, dialetti e cucine regionali di oggi?',
          choices: [
            'Secoli di stati separati hanno nutrito culture locali distinte',
            'Un impero centralizzato vietò per secoli qualsiasi commercio tra città',
            'Tutte le regioni italiane adottarono identiche ricette già nel Cinquecento',
            'La Costituzione del 1948 obbligò ogni provincia a inventare un dialetto',
          ],
          answerIndex: 0,
          rationale: 'Fino al Risorgimento (1861), la penisola fu divisa in repubbliche marinare, ducati, regni e Stati diversi, ciascuno dei quali sviluppò architetture, lingue locali e tradizioni gastronomiche autonome.',
        },
      },
      {
        heading: 'Valori personali, immagine pubblica e reti digitali (Topic 2.6)',
        content: 'In contemporary Italy, concepts like "la bella figura"—presenting oneself with care, courtesy, aesthetic poise, and respect for others—now interact with curated social-media profiles, youth podcasts, and online activism. Italian educators and psychologists debate how teenagers balance authentic personal values against algorithmic comparison, cyberbullying prevention (Legge 71/2017 sul cyberbullismo), and the freedom to build supportive interest communities online.',
        keyTerms: ['la bella figura', 'identità digitale', 'prevenzione del cyberbullismo', 'confronto sociale', 'autenticità giovanile'],
        examples: [
          'Fare "bella figura" in Italia riguarda tanto il garbo nei modi e nell’ospitalità quanto la cura dell’aspetto esteriore.',
          'La Legge 71/2017 offre strumenti educativi nelle scuole italiane e permette ai minori di richiedere la rimozione rapida di contenuti offensivi.',
          'Molti giovani creatori usano podcast e video brevi per divulgare libri, scienza e dialect-pride in modo creativo.',
        ],
        nonExamples: [
          'Tradurre "fare bella figura" semplicemente come vanità superficiale ignorando cortesia ed empatia.',
          'Descrivere i social network solo come nocivi o solo come positivi senza valutare entrambi gli aspetti.',
          'Ignorare le tutele legali ed educative introdotte nelle scuole italiane contro il cyberbullismo.',
        ],
        misconception: 'Learners frequently reduce "la bella figura" to designer clothes; culturally, it encompasses gracious hospitality, tactful speech, reliability, and honoring social relationships.',
        dataRows: [
          ['La bella figura', 'Unisce cura estetica, rispetto verso gli altri e garbo nelle relazioni.', 'Ridurla soltanto all’acquisto di abiti costosi.'],
          ['Social media e autostima', 'Creano comunità creative ma possono amplificare pressione estetica.', 'Trattare le piattaforme digitali in modo assoluto senza sfumature.'],
          ['Educazione civica digitale', 'Le scuole promuovono consapevolezza, empatia e tutela contro il cyberbullismo.', 'Pensare che gli adolescenti non abbiano tutele legali online.'],
        ],
        retrieval: [
          'Spiega il significato culturale profondo dell’espressione "fare bella figura" in italiano.',
          'Confronta un beneficio comunitario e un rischio psicologico dei social media per gli adolescenti.',
          'Descrivi come la scuola italiana affronta il rispetto e la sicurezza nell’identità digitale.',
        ],
        transfer: 'On Argumentative Essays about social media and youth self-image, integrate nuanced pros and cons while citing concrete legal or educational safeguards.',
        check: {
          prompt: 'Quale interpretazione coglie meglio il significato culturale ampio dell’espressione italiana "fare bella figura" nelle relazioni sociali?',
          choices: [
            'Unire cura personale, cortesia e rispetto verso gli interlocutori',
            'Comprare esclusivamente capi di lusso evitando ogni conversazione sincera',
            'Criticare pubblicamente gli ospiti per dimostrare superiorità culturale',
            'Ignorare le buone maniere purché si ottenga visibilità sui social media',
          ],
          answerIndex: 0,
          rationale: 'Nella cultura italiana, fare bella figura non indica mera apparenza esteriore, bensì una combinazione di decoro, ospitalità generosa, tatto relazionale e attenzione verso gli altri.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Unit 3 examines Italian visual art and architecture, literary heritage, opera and cinema, Made in Italy craftsmanship and design, and art as civic stewardship and social commentary.',
    objective: 'Analyze how Italian artistic products, aesthetic ideals, craftsmanship, and cultural preservation express historical continuity and contemporary social critique.',
    sections: [
      {
        heading: 'Estetica, patrimonio architettonico e tutela artistica (Topics 3.1-3.2)',
        content: 'Italy holds the world’s highest number of UNESCO World Heritage sites—spanning Roman forums, Venetian canals, Renaissance piazzas, Baroque basilicas, and Sassi di Matera—protected directly by Article 9 of the Italian Constitution ("La Repubblica tutela il paesaggio e il patrimonio storico e artistico della Nazione"). Contemporary architects like Renzo Piano pair historic urban preservation with sustainable glass, light, and civic spaces, showing that Italian aesthetics unite beauty with daily public use.',
        keyTerms: ['patrimonio UNESCO', 'Articolo 9 della Costituzione', 'Rinascimento e prospettiva', 'architettura sostenibile', 'beni culturali'],
        examples: [
          'L’Articolo 9 della Costituzione italiana inserisce la tutela dell’arte, del paesaggio e dell’ambiente tra i principi fondamentali dello Stato.',
          'Il turismo di massa a Venezia o Firenze impone oggi politiche di gestione sostenibile per proteggere monumenti e residenti.',
          'Architetti italiani contemporanei come Renzo Piano progettano spazi pubblici luminosi e sostenibili in dialogo con la storia urbana.',
        ],
        nonExamples: [
          'Trattare l’architettura italiana come un museo congelato nel passato ignorando l’innovazione contemporanea.',
          'Pensare che il turismo illimitato produca solo benefici senza rischi per la conservazione o i residenti.',
          'Dimenticare il valore costituzionale della tutela del paesaggio oltre a quella dei singoli dipinti.',
        ],
        misconception: 'Students often associate Italian aesthetics exclusively with the Renaissance; contemporary Italian architecture, urban regeneration, and museum accessibility actively reinvent that heritage today.',
        dataRows: [
          ['Articolo 9 della Costituzione', 'Eleva paesaggio e patrimonio artistico a beni comuni da proteggere.', 'Credere che l’arte sia considerata un lusso privato senza tutela pubblica.'],
          ['Sovraturismo nei centri storici', 'Richiede ingressi programmati e itinerari diffusi per salvaguardare i siti.', 'Supporre che più visitatori migliorino sempre la conservazione dei monumenti.'],
          ['Architettura contemporanea', 'Integra luce naturale, sostenibilità e riuso di aree ex industriali.', 'Pensare che l’architettura italiana si sia fermata al Seicento.'],
        ],
        retrieval: [
          'Spiega perché l’Articolo 9 della Costituzione è centrale nel dibattito italiano su arte e paesaggio.',
          'Analizza una tensione concreta tra turismo internazionale e vivibilità nei centri storici italiani.',
          'Descrivi come l’architettura italiana contemporanea dialoga con il patrimonio storico.',
        ],
        transfer: 'On FRQ 2 essays about heritage funding or overtourism, anchor arguments in Article 9’s balance between public access and long-term preservation.',
        check: {
          prompt: 'Quale principio fondamentale stabilisce l’Articolo 9 della Costituzione italiana rispetto ai beni artistici e ambientali del Paese?',
          choices: [
            'La Repubblica protegge paesaggio, ambiente e patrimonio storico',
            'I monumenti antichi possono essere venduti liberamente a privati',
            'Soltanto le città capoluogo di regione hanno diritto a musei pubblici',
            'La conservazione architettonica dipende unicamente da donazioni estere',
          ],
          answerIndex: 0,
          rationale: 'L’Articolo 9 colloca la promozione della cultura e la tutela del paesaggio, dell’ambiente e del patrimonio storico-artistico tra i dodici principi fondamentali della Repubblica italiana.',
        },
      },
      {
        heading: 'Letteratura italiana, poesia e narrazione dal Trecento a oggi (Topic 3.3)',
        content: 'From Dante Alighieri’s Divina Commedia—which forged a shared literary Italian language—and Giacomo Leopardi’s lyrical reflection on nature and infinity to twentieth-century innovators like Italo Calvino (Le città invisibili, Marcovaldo), Primo Levi (Se questo è un uomo), Elsa Morante, and contemporary storytellers, Italian literature continually bridges vivid imagination and ethical inquiry. On AP interpretive passages, pay close attention to narrative tone (ironico, nostalgico, riflessivo, critico) and figurative imagery.',
        keyTerms: ['Dante Alighieri', 'Italo Calvino', 'Primo Levi', 'tono narrativo', 'linguaggio figurato'],
        examples: [
          'In Marcovaldo, Italo Calvino usa ironia leggera e poetica per osservare il contrasto tra natura e città industriale.',
          'Primo Levi trasforma la testimonianza sobria e lucida della Shoah in un dovere universale di memoria civile.',
          'I festival letterari italiani (come il Salone del Libro di Torino o Festivaletteratura di Mantova) portano gli autori in piazza tra i lettori.',
        ],
        nonExamples: [
          'Leggere una metafora letteraria in senso strettamente letterale senza cogliere l’intenzione dell’autore.',
          'Pensare che la letteratura italiana rilevante si esaurisca con Dante e Petrarca.',
          'Confondere un tono ironico o malinconico con un elogio entusiastico del progresso industriale.',
        ],
        misconception: 'Learners sometimes miss understated irony in Italian prose (such as Calvino’s Marcovaldo); always verify whether the narrator admires urban modernity or gently critiques its alienation.',
        dataRows: [
          ['Dante e lingua comune', 'Dimostra che il volgare italiano può esprimere filosofia, scienza e poesia.', 'Pensare che la Commedia sia stata scritta interamente in latino classico.'],
          ['Calvino e la fiaba urbana', 'Usa leggerezza e ironia per riflettere su città, natura e percezione.', 'Leggere Marcovaldo come manuale scientifico di botanica urbana.'],
          ['Festival letterari in piazza', 'Avvicinano lettori giovani e autori negli spazi storici cittadini.', 'Credere che la lettura in Italia avvenga solo in ambienti accademici chiusi.'],
        ],
        retrieval: [
          'Spiega perché l’opera di Dante Alighieri è considerata decisiva per la nascita della lingua italiana.',
          'Descrivi come Italo Calvino usa l’ironia e l’immaginazione per commentare la vita moderna.',
          'Indica tre indizi testuali che aiutano a riconoscere il tono di un brano letterario in italiano.',
        ],
        transfer: 'On AP Italian literary excerpts, identify the author’s attitude (nostalgia, irony, admiration, civic urgency) from adjectives and metaphors before choosing an answer.',
        check: {
          prompt: 'Quale atteggiamento narrativo caratterizza spesso racconti novecenteschi come Marcovaldo di Italo Calvino nell’osservare la metropoli industriale?',
          choices: [
            'Ironia poetica che rivela il divario tra natura e città moderna',
            'Entusiasmo acritico per l’eliminazione totale del verde urbano',
            'Fredda cronaca burocratica priva di immagini simboliche o empatia',
            'Esaltazione nostalgica delle guerre feudali medievali tra comuni',
          ],
          answerIndex: 0,
          rationale: 'Attraverso lo sguardo ingenuo di Marcovaldo alla ricerca di tracce naturali nella città industriale, Calvino unisce leggerezza fiabesca e ironia critica verso l’alienazione urbana.',
        },
      },
      {
        heading: 'Opera lirica, cinema, moda e design del Made in Italy (Topics 3.4-3.5)',
        content: 'Italy gave the world musical terminology (piano, allegro, adagio) and opera lirica—recognized by UNESCO as Intangible Cultural Heritage—alongside landmark Neorealist cinema (De Sica, Rossellini) that took cameras into real postwar streets, and "Made in Italy" industrial design and fashion combining artisanal botteghe with ergonomic beauty (Olivetti typewriters, Vespa, sustainable leather and textiles). Today, young designers prioritize traceability (filiera tracciabile) and circular fabrics.',
        keyTerms: ['opera lirica (UNESCO)', 'Neorealismo cinematografico', 'Made in Italy', 'bottega artigiana', 'design sostenibile'],
        examples: [
          'Il canto lirico italiano è stato iscritto nel patrimonio culturale immateriale UNESCO nel 2023 come arte viva in teatri di tutta la penisola.',
          'Il Neorealismo del dopoguerra (Ladri di biciclette, Roma città aperta) usò attori non professionisti e strade reali per raccontare la dignità popolare.',
          'Il Made in Italy unisce saper fare artigianale locale, innovazione estetica e crescente attenzione alla moda circolare.',
        ],
        nonExamples: [
          'Ridurre il Made in Italy soltanto all’alta moda di lusso ignorando design industriale, mobili, ceramica e liuteria.',
          'Pensare che il Neorealismo fosse girato interamente in studi hollywoodiani con effetti speciali.',
          'Credere che l’opera lirica sia ascoltata solo all’estero e non nei teatri comunali italiani.',
        ],
        misconception: 'Students often equate "Made in Italy" strictly with luxury runways; historically and economically, its core strength lies in small and medium artisanal workshops (distretti industriali e botteghe) producing everyday functional design.',
        dataRows: [
          ['Canto lirico italiano', 'Patrimonio UNESCO che fonde musica, teatro e lessico musicale globale.', 'Pensare che la terminologia musicale italiana sia ormai in disuso.'],
          ['Cinema neorealista', 'Riprese in strada e storie quotidiane per raccontare verità sociale.', 'Confonderlo con film storici in costume girati in studio.'],
          ['Botteghe e moda circolare', 'Abbinano qualità artigianale duratura a tessuti riciclati e filiere etiche.', 'Ridurre il design italiano a consumo rapido usa e getta.'],
        ],
        retrieval: [
          'Spiega perché il Neorealismo cinematografico italiano ha influenzato il cinema mondiale.',
          'Descrivi il ruolo delle botteghe artigiane nel valore culturale ed economico del Made in Italy.',
          'Indica come la moda italiana contemporanea risponde alle sfide della sostenibilità ambientale.',
        ],
        transfer: 'Pairing Italian artisanal craftsmanship with local design or fashion traditions in your community creates a rich, specific FRQ 4 Cultural Comparison.',
        check: {
          prompt: 'Quale innovazione estetica e sociale rese rivoluzionario il cinema neorealista italiano del secondo dopoguerra (come De Sica e Rossellini)?',
          choices: [
            'Girare in strade reali raccontando con empatia la vita quotidiana',
            'Usare soltanto scenografie fantastiche e grandi palazzi rinascimentali',
            'Eliminare qualsiasi riferimento alle difficoltà economiche del dopoguerra',
            'Sostituire i dialoghi parlati con didascalie in latino classico',
          ],
          answerIndex: 0,
          rationale: 'Il Neorealismo uscì dagli studi cinematografici per filmare quartieri reali e spesso volti non professionisti, mettendo al centro la dignità umana e le sfide sociali dell’Italia del dopoguerra.',
        },
      },
      {
        heading: 'L’arte come impegno civile, restauro e memoria pubblica (Topic 3.6)',
        content: 'Across Italian cities, visual art serves both historic conservation and civic activism. Specialized institutes such as the Istituto Centrale per il Restauro (ICR) and Florence’s Opificio delle Pietre Dure pioneer non-invasive scientific diagnostics to safeguard frescoes and sculptures, while contemporary street art (arte urbana) revitalizes suburban neighborhoods in Rome (Quadraro, Tor Marancia), Naples, and Milan—turning blank walls into open-air galleries of social memory and anti-mafia solidarity.',
        keyTerms: ['restauro conservativo', 'arte urbana (street art)', 'rigenerazione di quartiere', 'impegno civile', 'fruizione accessibile'],
        examples: [
          'Il progetto Big City Life a Tor Marancia (Roma) ha trasformato case popolari in un museo di quartiere condiviso con gli abitanti.',
          'Il restauro italiano abbina chimica, fisica e storia dell’arte per preservare affreschi senza alterarne l’originalità.',
          'I percorsi museali tattili (come il Museo Tattile Statale Omero di Ancona) rendono la scultura accessibile anche alle persone cieche e ipovedenti.',
        ],
        nonExamples: [
          'Confondere il restauro conservativo scientifico con la ridipintura arbitraria di un’opera antica.',
          'Liquidare tutta la street art autorizzata come vandalismo ignorando i progetti partecipativi di quartiere.',
          'Pensare che i musei italiani siano accessibili soltanto attraverso la vista senza percorsi tattili o audio.',
        ],
        misconception: 'Learners sometimes assume historic restoration and contemporary street art are opposites; in Italy, both express public stewardship of shared visual beauty and civic belonging.',
        dataRows: [
          ['Restauro scientifico (ICR)', 'Applica diagnosi chimico-fisiche per conservare l’opera autentica.', 'Credere che restaurare significhi ridipingere liberamente un affresco.'],
          ['Arte urbana partecipativa', 'Coinvolge i residenti delle periferie per valorizzare memoria e identità.', 'Confonderla sempre con scritte non autorizzate sui monumenti.'],
          ['Museo Tattile Omero (Ancona)', 'Promuove l’accesso inclusivo all’arte tramite esplorazione tattile e audio.', 'Supporre che l’esperienza estetica dipenda solo dalla vista.'],
        ],
        retrieval: [
          'Spiega che cosa distingue il restauro scientifico conservativo dal semplice rifacimento.',
          'Cita un esempio di come la street art può rigenerare un quartiere periferico in Italia.',
          'Descrivi come iniziative come il Museo Omero ampliano l’accessibilità culturale.',
        ],
        transfer: 'On FRQ 2 essays debating public art funding or restoration budgets, synthesize cultural accessibility, scientific expertise, and neighborhood pride.',
        check: {
          prompt: 'Quale obiettivo caratterizza iniziative inclusive come il Museo Tattile Statale Omero di Ancona e i progetti di arte urbana partecipativa?',
          choices: [
            'Ampliare la fruizione condivisa della bellezza in ogni quartiere',
            'Riservare le collezioni scultoree unicamente agli studiosi universitari',
            'Sostituire tutti i musei storici nazionali con gallerie private a pagamento',
            'Impedire ai residenti delle periferie di partecipare alle scelte culturali',
          ],
          answerIndex: 0,
          rationale: 'Sia il Museo Omero (attraverso l’esplorazione tattile e multisensoriale) sia i progetti partecipativi di arte urbana democratizzano il diritto alla bellezza oltre i centri turistici tradizionali.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Unit 4 investigates digital inclusion across Italian regions, biomedical and space research, data privacy, ethical automation, renewable energy, and sustainable mobility.',
    objective: 'Evaluate Italian informational texts, interviews, and statistical tables on technology access, scientific ethics, healthcare innovation, and ecological engineering.',
    sections: [
      {
        heading: 'Accesso digitale, banda ultralarga e divario territoriale (Topic 4.1)',
        content: 'Italy’s digital transformation balances rapid urban fiber-optic growth and public e-services (SPID, Carta d’Identità Elettronica, app IO) against a persistent territorial and generational digital divide (divario digitale) affecting rural mountain municipalities (aree interne) and older citizens. Closing this gap requires pairing broadband infrastructure with free community digital-literacy desks (punti di facilitazione digitale) so public services remain equitable for everyone.',
        keyTerms: ['divario digitale', 'aree interne', 'facilitazione digitale', 'servizi pubblici online', 'inclusione generazionale'],
        examples: [
          'I Punti di Facilitazione Digitale comunali aiutano anziani e cittadini a usare fascicolo sanitario elettronico e servizi anagrafici online.',
          'La banda ultralarga nei piccoli borghi appenninici favorisce il lavoro da remoto e l’accesso a corsi universitari a distanza.',
          'Un vero accesso digitale richiede rete affidabile, dispositivi accessibili e competenze pratiche di sicurezza informatica.',
        ],
        nonExamples: [
          'Supporre che eliminare gli sportelli fisici senza formazione digitale garantisca uguaglianza per gli anziani.',
          'Pensare che il divario digitale dipenda unicamente dal prezzo degli smartphone.',
          'Ignorare le differenze di connettività tra aree metropolitane e piccoli comuni montani.',
        ],
        misconception: 'Students often assume the digital divide affects only developing countries; in Italy, generational and rural-urban gaps in digital skills and broadband access remain major policy topics.',
        dataRows: [
          ['Aree interne e borghi', 'La fibra ottica consente telemedicina, lavoro agile e permanenza dei giovani.', 'Credere che l’infrastruttura di rete sia identica in montagna e a Milano.'],
          ['Facilitazione digitale', 'Affianca assistenza umana gratuita ai servizi pubblici digitalizzati.', 'Pensare che basti pubblicare un’app per includere tutti i cittadini.'],
          ['Competenze critiche', 'Includono protezione dati, accessibilità e verifica delle fonti online.', 'Limitare l’alfabetizzazione digitale all’uso passivo dei social network.'],
        ],
        retrieval: [
          'Indica due dimensioni del divario digitale presenti oggi in Italia (territoriale e generazionale).',
          'Spiega perché i punti di facilitazione digitale completano l’investimento nella banda ultralarga.',
          'Analizza come la digitalizzazione dei servizi comunali può aiutare o escludere certi cittadini.',
        ],
        transfer: 'When interpreting ISTAT connectivity tables in MCQ sets or FRQ 2, always compare age brackets and geographic areas rather than citing only the national average.',
        check: {
          prompt: 'Perché molti comuni italiani affiancano "Punti di Facilitazione Digitale" in presenza alla digitalizzazione dei servizi anagrafici e sanitari?',
          choices: [
            'Evitare che cittadini meno esperti restino esclusi dalle pratiche',
            'Per vietare l’uso di internet negli uffici pubblici e nelle biblioteche',
            'Per sostituire completamente la fibra ottica con moduli solo cartacei',
            'Per riservare il fascicolo sanitario elettronico ai soli residenti urbani',
          ],
          answerIndex: 0,
          rationale: 'Affiancare sportelli gratuiti di assistenza umana garantisce che anziani e persone con minori competenze digitali possano accedere pienamente ai diritti sanitari e civici senza nuove disuguaglianze.',
        },
      },
      {
        heading: 'Ricerca biomedica, telemedicina e tutela della privacy (Topics 4.2-4.3)',
        content: 'Italy’s Servizio Sanitario Nazionale (SSN) combines universal public healthcare with growing telemedicine (telemedicina) for chronic patients in islands and rural valleys, alongside world-class biomedical research centers and the Italian Space Agency (ASI) and CERN collaborations. At the same time, European GDPR standards and Italy’s Garante per la Protezione dei Dati Personali enforce informed consent, algorithmic transparency, and strict protection of sensitive health and personal data.',
        keyTerms: ['Servizio Sanitario Nazionale', 'telemedicina', 'Garante della Privacy', 'consenso informato', 'ricerca biomedica'],
        examples: [
          'Il telemonitoraggio cardiologico consente a pazienti di isole minori o paesi montani di consultare specialisti senza lunghi viaggi.',
          'Il Garante per la Protezione dei Dati Personali vigila sull’uso etico dei dati sanitari e sull’applicazione del GDPR in Italia.',
          'Ricercatrici e ricercatori italiani (come Elena Cattaneo o Fabiola Gianotti al CERN) guidano progetti scientifici internazionali.',
        ],
        nonExamples: [
          'Pensare che la telemedicina elimini completamente il bisogno di visite mediche in presenza.',
          'Credere che i dati clinici digitali possano essere condivisi con aziende pubblicitarie senza consenso.',
          'Ignorare il principio universalistico del Servizio Sanitario Nazionale italiano.',
        ],
        misconception: 'Learners sometimes conflate telemedicine convenience with replacing human doctors; Italian clinical guidelines treat telemedicine as a complement that extends specialist reach while preserving in-person care.',
        dataRows: [
          ['Telemedicina territoriale', 'Riduce spostamenti per pazienti cronici in aree insulari e montane.', 'Credere che sostituisca ogni esame clinico o urgenza in ospedale.'],
          ['Tutela dei dati (GDPR)', 'Impone consenso chiaro, minimizzazione dei dati e sicurezza clinica.', 'Supporre che i dati sanitari siano liberamente vendibili online.'],
          ['Ricerca scientifica italiana', 'Eccelle in fisica, aerospazio (ASI) e medicina rigenerativa in rete UE.', 'Pensare che l’Italia esporti soltanto prodotti agricoli e turismo.'],
        ],
        retrieval: [
          'Spiega un beneficio concreto e un limite della telemedicina nelle aree montane o insulari.',
          'Descrivi il compito del Garante per la Protezione dei Dati Personali nell’era digitale.',
          'Cita un ambito scientifico in cui ricercatori italiani collaborano a livello internazionale.',
        ],
        transfer: 'On FRQ 2 essays weighing medical or digital innovation against privacy, cite GDPR safeguards and equitable rural access as concrete evaluation criteria.',
        check: {
          prompt: 'Quale vantaggio sanitario offre in particolare la telemedicina integrata nel Servizio Sanitario Nazionale per i residenti di isole minori e comuni montani?',
          choices: [
            'Consente teleconsulti specialistici evitando lunghi spostamenti',
            'Elimina del tutto la necessità di ospedali pubblici e medici di base',
            'Permette alle aziende commerciali di vendere cartelle cliniche online',
            'Obbliga tutti i pazienti anziani a rinunciare alle visite in presenza',
          ],
          answerIndex: 0,
          rationale: 'La telemedicina affianca le cure in presenza consentendo teleconsulti e monitoraggio di parametri cronici a distanza, migliorando la continuità assistenziale per chi vive lontano dai grandi ospedali.',
        },
      },
      {
        heading: 'Etica della ricerca, automazione e responsabilità sociale (Topic 4.4)',
        content: 'Italian bioethics committees (Comitato Nazionale per la Bioetica), universities, and labor unions actively debate the social impact of robotics, algorithmic decision-making, and automation in factories and services. A central Italian cultural perspective stresses "centralità della persona": technological efficiency must uphold human dignity, transparent accountability, fair worker retraining (riqualificazione professionale), and ethical limits in medical and civic automation.',
        keyTerms: ['Comitato Nazionale per la Bioetica', 'automazione responsabile', 'riqualificazione professionale', 'trasparenza algoritmica', 'centralità della persona'],
        examples: [
          'Nelle fabbriche di precisione dell’Emilia-Romagna i robot collaborativi alleggeriscono carichi ripetitivi affiancando tecnici qualificati.',
          'Il Comitato Nazionale per la Bioetica pubblica pareri pubblici su genetica, fine vita, ricerca clinica e sistemi decisionali automatizzati.',
          'L’etica tecnologica europea richiede supervisione umana nelle decisioni che riguardano salute, istruzione o credito.',
        ],
        nonExamples: [
          'Affermare che il progresso tecnologico è automaticamente neutro e non richiede mai regole etiche.',
          'Pensare che la robotica collaborativa elimini ogni necessità di formazione tecnica umana.',
          'Ignorare i rischi di pregiudizi nei dati quando un sistema automatizzato valuta persone.',
        ],
        misconception: 'Students sometimes frame automation as an all-or-nothing choice between rejecting technology or replacing workers; Italian industry and policy emphasize human-in-the-loop oversight and vocational upskilling.',
        dataRows: [
          ['Supervisione umana', 'Mantiene responsabilità etica e diritto di spiegazione in ambito critico.', 'Affidare diagnosi o valutazioni scolastiche a scatole nere incontrollate.'],
          ['Riqualificazione tecnica', 'Prepara lavoratori a gestire e mantenere strumenti digitali avanzati.', 'Supporre che l’automazione renda inutile l’istruzione tecnica continua.'],
          ['Bioetica pubblica', 'Coinvolge scienziati, giuristi e cittadini nella definizione dei limiti etici.', 'Pensare che la ricerca avanzi senza revisione indipendente.'],
        ],
        retrieval: [
          'Spiega che cosa significa "centralità della persona" nel dibattito italiano sull’automazione.',
          'Indica perché la riqualificazione professionale accompagna l’introduzione della robotica.',
          'Descrivi il ruolo dei comitati di bioetica nella valutazione delle nuove scoperte.',
        ],
        transfer: 'Use structured Italian concessive expressions ("Sebbene l’automazione offra..., è fondamentale che...") to present balanced ethical analysis on FRQ 2.',
        check: {
          prompt: 'Quale principio guida i pareri europei e italiani sull’impiego di sistemi automatizzati in settori sensibili come sanità, lavoro e giustizia?',
          choices: [
            'Mantenere supervisione umana, trasparenza e tutela della persona',
            'Affidare tutte le decisioni vincolanti esclusivamente a software segreti',
            'Vietare qualsiasi ricerca scientifica o robotica nelle fabbriche italiane',
            'Escludere lavoratori e comitati etici dalla definizione delle regole',
          ],
          answerIndex: 0,
          rationale: 'Il quadro etico italiano ed europeo pone al centro la dignità umana: i sistemi automatizzati devono restare trasparenti, controllabili da esseri umani responsabili e rispettosi dei diritti fondamentali.',
        },
      },
      {
        heading: 'Energie rinnovabili, mobilità sostenibile e didattica digitale (Topics 4.5-4.6)',
        content: 'Because Italy imports much of its fossil energy, renewable engineering—historic geothermal plants in Tuscany (Larderello), alpine hydroelectric networks, Mediterranean solar parks, and local Renewable Energy Communities (Comunità Energetiche Rinnovabili, CER)—plays a strategic role in energy resilience. In parallel, high-speed rail (Alta Velocità connecting Milan, Bologna, Florence, Rome, and Naples), urban cycling networks, and blended STEM laboratories in istituti tecnici reshape daily commuting and education.',
        keyTerms: ['Comunità Energetiche Rinnovabili', 'geotermia (Larderello)', 'Alta Velocità ferroviaria', 'mobilità sostenibile', 'didattica laboratoriale'],
        examples: [
          'Le Comunità Energetiche Rinnovabili consentono a famiglie, scuole e comuni di produrre e condividere localmente energia solare pulita.',
          'La rete ferroviaria Alta Velocità ha ridotto drasticamente i voli interni a corto raggio tra Milano e Roma, abbassando le emissioni.',
          'In Toscana, Larderello ospita da oltre un secolo la prima centrale geotermica al mondo per la produzione elettrica.',
        ],
        nonExamples: [
          'Supporre che la transizione energetica riguardi solo grandi centrali nazionali ignorando le comunità locali.',
          'Pensare che i treni ad alta velocità in Italia servano soltanto al turismo estero e non ai pendolari.',
          'Confondere la didattica digitale equilibrata con la sostituzione dei laboratori pratici o dei libri.',
        ],
        misconception: 'Learners sometimes overlook Italy’s leadership in renewable engineering and high-speed rail; Larderello pioneered geothermal electricity in 1904, and Italian high-speed trains carry tens of millions of intercity commuters annually.',
        dataRows: [
          ['Comunità Energetiche (CER)', 'Condividono energia rinnovabile locale abbassando costi ed emissioni.', 'Credere che i cittadini non possano partecipare alla produzione pulita.'],
          ['Alta Velocità ferroviaria', 'Collega grandi città in poche ore riducendo traffico aereo e stradale.', 'Ignorare però la necessità di potenziare anche le linee regionali locali.'],
          ['Laboratori tecnici (ITS)', 'Integrano strumenti digitali e pratica reale per mestieri sostenibili.', 'Ridurre l’innovazione scolastica alla sola consegna di tablet.'],
        ],
        retrieval: [
          'Spiega come funziona una Comunità Energetica Rinnovabile e quali vantaggi offre a un comune.',
          'Analizza l’impatto ambientale e sociale dell’Alta Velocità ferroviaria in Italia.',
          'Indica un esempio storico italiano di innovazione nelle energie rinnovabili.',
        ],
        transfer: 'On Cultural Comparisons (FRQ 4), contrast Italian rail connectivity and local renewable communities with transit and energy habits in your own community.',
        check: {
          prompt: 'Quale innovazione sociale e ambientale introducono le Comunità Energetiche Rinnovabili (CER) in numerosi comuni italiani?',
          choices: [
            'Permettono a cittadini e scuole di produrre e condividere energia pulita',
            'Impongono la chiusura di tutte le linee ferroviarie regionali elettriche',
            'Obbligano ogni famiglia a costruire una centrale a carbone domestica',
            'Vietano l’installazione di pannelli solari sui tetti degli edifici pubblici',
          ],
          answerIndex: 0,
          rationale: 'Le Comunità Energetiche Rinnovabili associano residenti, piccole imprese ed enti locali per generare localmente elettricità da fonti pulite, riducendo le emissioni e contrastando la povertà energetica.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Unit 5 examines Italian quality of life: work-life balance, piazza urbanism and historic borghi, university pathways, the Mediterranean diet, sports and wellness, and youth economic mobility.',
    objective: 'Analyze how Italian contemporary rhythms, public spaces, food culture, educational tracks, and economic structures influence individual and community well-being.',
    sections: [
      {
        heading: 'Ritmi quotidiani, lavoro agile ed equilibrio vita-lavoro (Topic 5.1)',
        content: 'Daily rhythms in Italy blend structured work hours with deliberate pauses for social connection—from a quick espresso standing at the neighborhood bar to unhurried evening passeggiata walks and statutory paid summer holidays (ferie). At the same time, Italian workers and employers actively negotiate smart working (lavoro agile), right to disconnect (diritto alla disconnessione), and unequal flexibility between office professionals and essential service, healthcare, or agricultural staff.',
        keyTerms: ['lavoro agile (smart working)', 'diritto alla disconnessione', 'la passeggiata', 'ferie estive', 'conciliazione vita-lavoro'],
        examples: [
          'Il lavoro agile ha ridotto i tempi di pendolarismo per molti impiegati ma ha aperto il dibattito sul confine tra casa e ufficio.',
          'La passeggiata serale lungo il corso o in piazza resta un rito gratuito di socialità intergenerazionale in tutta Italia.',
          'I contratti collettivi nazionali tutelano ferie retribuite e limiti orari, sebbene la precarietà giovanile resti una sfida aperta.',
        ],
        nonExamples: [
          'Ridurre la vita lavorativa italiana allo stereotipo di negozi sempre chiusi ignorando ritmi industriali e terziari moderni.',
          'Supporre che tutti i lavoratori italiani possano svolgere lavoro agile da remoto.',
          'Confondere "pausa pranzo" condivisa con scarsa produttività anziché benessere relazionale.',
        ],
        misconception: 'English speakers often misinterpret Italian work-life customs through stereotypes of leisure; Italy is Europe’s second-largest manufacturing economy, and contemporary debates focus on balancing productivity, fair pay, and family time.',
        dataRows: [
          ['Lavoro agile e disconnessione', 'Migliora la conciliazione familiare se regolato da orari chiari.', 'Credere che il lavoro da remoto sia accessibile a ogni mestiere.'],
          ['Passeggiata e riti quotidiani', 'Favoriscono benessere psicologico e incontri spontanei nel quartiere.', 'Pensare che il tempo libero italiano richieda sempre spese elevate.'],
          ['Sfida dei contratti giovani', 'Stipendi d’ingresso e tirocini influenzano l’autonomia dei neolaureati.', 'Ignorare le difficoltà reali del mercato del lavoro contemporaneo.'],
        ],
        retrieval: [
          'Spiega che cos’è il diritto alla disconnessione nel contesto del lavoro agile in Italia.',
          'Descrivi il valore sociale della passeggiata serale per il benessere della comunità.',
          'Analizza perché il lavoro agile non beneficia in modo uguale tutti i settori economici.',
        ],
        transfer: 'On FRQ 3 (Simulated Conversation) or FRQ 4 (Cultural Comparison), contrast daily pace, meal pauses, and work-life norms specifically and respectfully.',
        check: {
          prompt: 'Quale questione pratica è al centro del dibattito italiano sul "lavoro agile" (smart working) introdotto su larga scala negli ultimi anni?',
          choices: [
            'Bilanciare flessibilità familiare, disconnessione ed equità fra settori',
            'Abolire per legge tutte le ferie retribuite nei contratti collettivi',
            'Vietare agli operai e ai medici di lavorare negli ospedali o in fabbrica',
            'Impedire agli uffici pubblici di offrire appuntamenti anche in presenza',
          ],
          answerIndex: 0,
          rationale: 'Il dibattito italiano valuta come salvaguardare i benefici del lavoro agile (meno pendolarismo, migliore conciliazione) garantendo il diritto alla disconnessione e riconoscendo che molti mestieri richiedono presenza fisica.',
        },
      },
      {
        heading: 'La piazza, i borghi storici, l’università e il lavoro (Topics 5.2-5.3)',
        content: 'The Italian piazza functions as an open-air living room where children play, elders converse, and weekly markets operate on foot. Yet housing affordability in university hubs (Milan, Bologna, Florence, Rome) contrasts starkly with depopulation in historic hilltowns (borghi), spurring rural revitalization grants and "case a 1 euro" renovation initiatives. In higher education, affordable public universities (among the oldest in the world, such as Bologna, 1088) and ITS Academy technical institutes prepare students for careers, though graduate emigration (fuga dei cervelli) spurs calls for stronger research funding.',
        keyTerms: ['la piazza come spazio civico', 'borghi storici e spopolamento', 'università pubblica (Bologna 1088)', 'ITS Academy', 'fuga dei cervelli'],
        examples: [
          'Le università statali italiane offrono tasse calibrate sul reddito familiare (ISEE) per promuovere il diritto allo studio.',
          'Gli ITS Academy (Istituti Tecnologici Superiori) registrano tassi di occupazione molto alti in meccatronica, moda e turismo sostenibile.',
          'Il caro affitti nelle città universitarie spinge studenti e comuni a chiedere più residenze universitarie pubbliche.',
        ],
        nonExamples: [
          'Credere che le iniziative "case a 1 euro" non richiedano investimenti sostanziali di ristrutturazione obbligatoria.',
          'Supporre che l’università pubblica italiana abbia rette private identiche a quelle statunitensi.',
          'Confondere la "fuga dei cervelli" con turismo vacanziero temporaneo.',
        ],
        misconception: 'Learners sometimes think Italy’s "1-euro homes" are free move-in houses; buyers commit legally to restoring historic structures within a set timeframe to revitalize depopulated rural borghi.',
        dataRows: [
          ['Università pubblica e ISEE', 'Riduce le barriere economiche d’accesso con tasse progressive e borse.', 'Pensare che solo famiglie ricche possano iscriversi all’ateneo statale.'],
          ['Caro affitti vs. borghi', 'Metropoli care da un lato e piccoli paesi in spopolamento dall’altro.', 'Credere che il mercato abitativo italiano sia uniforme in tutta la penisola.'],
          ['Fuga dei cervelli', 'Partenza di laureati e ricercatori verso l’estero in cerca di crescita.', 'Ignorare gli investimenti necessari in ricerca per favorire il rientro.'],
        ],
        retrieval: [
          'Spiega perché la piazza italiana viene definita il "salotto all’aperto" della comunità.',
          'Descrivi il contrasto abitativo tra le grandi città universitarie e i piccoli borghi interni.',
          'Spiega che cosa indica l’espressione "fuga dei cervelli" e quali soluzioni vengono proposte.',
        ],
        transfer: 'Compare public university tuition models, student housing, and town-square urbanism across Italy and your community on FRQ 4.',
        check: {
          prompt: 'Quale fenomeno socioeconomico descrive l’espressione italiana "fuga dei cervelli" spesso discussa nei giornali e nei dati ISTAT?',
          choices: [
            'L’emigrazione di giovani laureati in cerca di ricerca e salari migliori',
            'L’abbandono completo delle scuole elementari nei capoluoghi di regione',
            'Il rifiuto delle università italiane di accogliere studenti internazionali',
            'La chiusura obbligatoria di tutti gli istituti tecnici superiori nel Paese',
          ],
          answerIndex: 0,
          rationale: 'La "fuga dei cervelli" indica la partenza di giovani laureati, medici e ricercatori formati in Italia verso Paesi che offrono contratti più stabili, retribuzioni maggiori e più fondi per la ricerca.',
        },
      },
      {
        heading: 'Dieta mediterranea, enogastronomia e benessere collettivo (Topics 5.4-5.5)',
        content: 'Recognized by UNESCO as Intangible Cultural Heritage, the Mediterranean Diet (Dieta Mediterranea)—studied by Ancel Keys in Cilento, Campania—combines olive oil, legumes, seasonal produce, whole grains, moderation, and shared meals. Movements founded in Italy such as Slow Food (Bra, 1986) defend biodiversity, fair pay for farmers, and geographical protections (DOP, IGP), while public wellness also encompasses cycling clubs, hiking along Alpine and Apennine trails (CAI), and community sport (calcio, pallavolo, nuoto).',
        keyTerms: ['Dieta Mediterranea (UNESCO)', 'Slow Food', 'certificazioni DOP e IGP', 'stagionalità e km 0', 'sport di comunità'],
        examples: [
          'I marchi DOP (Denominazione di Origine Protetta) e IGP tutelano ricette territoriali autentiche come il Parmigiano Reggiano o l’olio toscano.',
          'Il movimento Slow Food nato in Piemonte promuove cibo "buono, pulito e giusto" difendendo piccole varietà agricole locali.',
          'Le associazioni sportive dilettantistiche e il Club Alpino Italiano (CAI) promuovono movimento all’aria aperta per tutte le età.',
        ],
        nonExamples: [
          'Ridurre la Dieta Mediterranea soltanto a pasta e pizza dimenticando legumi, verdure di stagione, olio d’oliva e convivialità.',
          'Confondere il marchio DOP con un’etichetta generica pubblicitaria priva di controlli geografici.',
          'Pensare che in Italia lo sport riguardi unicamente il calcio professionistico maschile.',
        ],
        misconception: 'Students frequently equate Italian food with heavy restaurant dishes; the authentic UNESCO Mediterranean Diet emphasizes seasonal vegetables, legumes, olive oil, modest portions, and unhurried shared meals.',
        dataRows: [
          ['Dieta Mediterranea', 'Modello nutrizionale e culturale basato su stagionalità, legumi e convivialità.', 'Ridurla a porzioni eccessive di carboidrati raffinati.'],
          ['Marchi DOP / IGP e Slow Food', 'Proteggono biodiversità agricola, territorio e trasparenza per chi compra.', 'Credere che indichino soltanto un prezzo alto senza legame geografico.'],
          ['Benessere e sport diffuso', 'Pallavolo, nuoto, ciclismo ed escursionismo rafforzano salute comunitaria.', 'Ridurre la cultura sportiva italiana al solo tifo televisivo.'],
        ],
        retrieval: [
          'Indica quattro pilastri nutrizionali e sociali della Dieta Mediterranea riconosciuta dall’UNESCO.',
          'Spiega che cosa garantiscono ai consumatori e agli agricoltori i marchi europei DOP e IGP.',
          'Descrivi la missione culturale e ambientale del movimento Slow Food nato in Italia.',
        ],
        transfer: 'On FRQ 4 (Cultural Comparison), connect food quality labels (DOP/IGP, Slow Food, mercati rionali) directly to health and agricultural sustainability.',
        check: {
          prompt: 'Che cosa garantiscono concretamente i marchi europei DOP e IGP sui prodotti agroalimentari italiani come formaggi, oli e agrumi?',
          choices: [
            'Origine territoriale certificata e metodi produttivi controllati',
            'Prezzi identici in tutti i supermercati indipendentemente dalla stagione',
            'Assenza totale di controlli sanitari per accelerare le esportazioni',
            'Produzione esclusivamente industriale senza legame con il territorio',
          ],
          answerIndex: 0,
          rationale: 'Le certificazioni DOP e IGP garantiscono un legame rigoroso e verificato tra le qualità del prodotto, l’area geografica d’origine e il disciplinare tradizionale di lavorazione.',
        },
      },
      {
        heading: 'Imprenditoria artigiana, mobilità sociale e futuro giovanile (Topic 5.6)',
        content: 'Italy’s economic backbone consists overwhelmingly of small and medium enterprises (PMI — piccole e medie imprese), family workshops, agricultural cooperatives, and innovative green startups. Expanding equitable social mobility for young adults and women requires tackling regional disparities between North and South (Questione Meridionale), strengthening credit access for youth cooperatives, and investing in regenerative tourism and digital artisan exports.',
        keyTerms: ['piccole e medie imprese (PMI)', 'cooperative agricole e sociali', 'divario Nord-Sud', 'imprenditoria giovanile', 'turismo sostenibile'],
        examples: [
          'Le cooperative sociali agricole su terreni confiscati alle mafie (come i progetti di Libera Terra) creano lavoro onesto e legalità nel Sud.',
          'Molti giovani artigiani italiani combinano competenze manuali tradizionali ed e-commerce per vendere direttamente senza intermediari.',
          'Il turismo lento (cammini, ciclovie, agriturismi) distribuisce reddito nei borghi interni riducendo la pressione sulle sole città d’arte.',
        ],
        nonExamples: [
          'Pensare che l’economia italiana sia dominata soltanto da pochissime multinazionali gigantesche.',
          'Ignorare i divari storici di infrastrutture e occupazione tra Nord e Mezzogiorno.',
          'Confondere l’agriturismo autentico con una catena alberghiera industriale.',
        ],
        misconception: 'Learners sometimes assume Italy’s economy relies primarily on tourism; in reality, specialized manufacturing PMI (machinery, pharmaceuticals, precision mechanics, food processing, design) drive the largest share of Italian exports.',
        dataRows: [
          ['PMI e distretti industriali', 'Imprese snelle specializzate per territorio che guidano l’export italiano.', 'Credere che l’economia italiana viva quasi solo di turismo.'],
          ['Cooperative e legalità', 'Riutilizzano beni confiscati creando occupazione etica e cibo sostenibile.', 'Ignorare le iniziative civiche positive nel Mezzogiorno.'],
          ['Turismo lento e agriturismi', 'Sostengono l’economia dei borghi interni valorizzando ambiente e cucina.', 'Pensare che il turismo sia concentrato solo su Roma, Firenze e Venezia.'],
        ],
        retrieval: [
          'Spiega il ruolo delle piccole e medie imprese (PMI) nel tessuto economico italiano.',
          'Descrivi come le cooperative sociali agricole uniscono opportunità economica e cultura della legalità.',
          'Indica come il turismo lento aiuta le economie locali dei borghi interni.',
        ],
        transfer: 'On interpretive readings with economic data, distinguish national averages from regional North-South trends and highlight concrete grassroots solutions.',
        check: {
          prompt: 'Quale valore economico e civile combinano le cooperative agricole sorte nel Sud Italia su terreni confiscati alla criminalità organizzata?',
          choices: [
            'Creano occupazione dignitosa, prodotti sostenibili e cultura legale',
            'Abbandonano le terre agricole per costruire grandi centri commerciali',
            'Riservano la vendita dei raccolti soltanto a collezionisti privati',
            'Eliminano la collaborazione tra agricoltori locali e scuole pubbliche',
          ],
          answerIndex: 0,
          rationale: 'Le cooperative sociali che gestiscono beni confiscati (secondo la Legge 109/1996) trasformano luoghi di illegalità in aziende agricole biologiche che offrono lavoro trasparente e formazione civica ai giovani.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Unit 6 examines Mediterranean climate stress, water and hydrogeological stewardship, migration and integration, civil rights and media literacy, and European cooperation.',
    objective: 'Synthesize complex Italian informational sources on environmental risks, migration, democratic participation, fact-checking, and international sustainability.',
    sections: [
      {
        heading: 'Crisi climatica nel Mediterraneo, acqua e tutela del territorio (Topics 6.1-6.2)',
        content: 'Located in the heart of a climate hotspot, Italy faces retreating Alpine glaciers, prolonged Po Valley droughts (siccità), intense coastal storm surges threatening Venice (addressed partially by the MOSE flood barriers), and hydrogeological instability (dissesto idrogeologico — landslides and flash floods). Solutions span precision drip irrigation in agriculture, municipal leak reduction, urban tree planting (forestazione urbana), and Italy’s high European ranking in industrial circular recycling.',
        keyTerms: ['dissesto idrogeologico', 'siccità nel bacino del Po', 'ghiacciai alpini', 'forestazione urbana', 'economia circolare'],
        examples: [
          'L’Italia è tra i Paesi europei con il più alto tasso di riciclo industriale dei rifiuti, ma deve ancora ridurre gli sprechi idrici nelle reti.',
          'Il ritiro rapido dei ghiacciai alpini come la Marmolada riduce le riserve estive d’acqua per l’agricoltura della Pianura Padana.',
          'Progetti di forestazione urbana (come Forestami a Milano) attenuano le isole di calore estive e migliorano la qualità dell’aria.',
        ],
        nonExamples: [
          'Pensare che i problemi idrici riguardino soltanto il Sud ignorando la siccità recente del fiume Po al Nord.',
          'Ridurre la prevenzione del dissesto idrogeologico alla sola emergenza dopo una frana anziché alla cura del suolo.',
          'Confondere la raccolta differenziata con l’intera economia circolare (che inizia riducendo gli sprechi a monte).',
        ],
        misconception: 'Students often assume water scarcity affects only arid deserts; in Italy, shrinking Alpine snowpack and aging municipal pipes make water conservation a critical national challenge from Piedmont to Sicily.',
        dataRows: [
          ['Dissesto idrogeologico', 'Consumo di suolo e piogge estreme richiedono prevenzione e cura dei fiumi.', 'Affrontare frane e alluvioni solo con interventi tardivi di emergenza.'],
          ['Siccità e irrigazione', 'L’agricoltura di precisione risparmia acqua proteggendo le colture.', 'Credere che il Nord Italia sia immune dalla carenza idrica estiva.'],
          ['Economia circolare italiana', 'Eccelle nel riciclo industriale e promuove riparazione e riuso.', 'Pensare che basti gettare plastica nella campana senza ridurre i rifiuti.'],
        ],
        retrieval: [
          'Spiega che cos’è il dissesto idrogeologico e perché la prevenzione del suolo è essenziale in Italia.',
          'Collega il ritiro dei ghiacciai alpini alla sicurezza idrica e agricola della Pianura Padana.',
          'Descrivi due misure concrete (agricole o urbane) per adattarsi al clima più caldo nel Mediterraneo.',
        ],
        transfer: 'On FRQ 2 essays about environmental policy, combine data on water/climate stress with concrete civic solutions (urban forests, precision irrigation, circular design).',
        check: {
          prompt: 'Perché il ritiro accelerato dei ghiacciai alpini rappresenta una sfida diretta anche per l’agricoltura della Pianura Padana?',
          choices: [
            'Riduce le riserve d’acqua estive che alimentano fiumi e campi',
            'Aumenta l’estensione dei terreni fertili sopra i quattromila metri',
            'Elimina definitivamente il rischio di ondate di calore nelle città',
            'Rende superflua qualsiasi rete moderna di irrigazione a goccia',
          ],
          answerIndex: 0,
          rationale: 'I ghiacciai alpini fungono da serbatoi naturali che rilasciano acqua nei mesi estivi al bacino del Po; il loro ritiro aggrava la siccità agricola e rende indispensabile un uso più efficiente delle risorse idriche.',
        },
      },
      {
        heading: 'Migrazioni, accoglienza e cooperazione nel Mediterraneo (Topic 6.3)',
        content: 'Historically a country of massive emigration—sending millions of Italians to the Americas, Australia, and Northern Europe in the nineteenth and twentieth centuries—Italy has become since the late twentieth century both a Mediterranean destination for migrants and refugees and a continued origin of young emigrants. Public discourse weighs maritime rescue obligations, municipal integration programs (SAI — Sistema di Accoglienza e Integrazione, language courses, vocational apprenticeships), and shared European solidarity.',
        keyTerms: ['emigrazione storica italiana', 'rotte mediterranee', 'accoglienza diffusa (SAI)', 'integrazione linguistica', 'solidarietà europea'],
        examples: [
          'Comuni piccoli e medi aderenti alla rete di accoglienza diffusa (SAI) combinano corsi di italiano, scuola per i minori e tirocini lavorativi.',
          'Ricordare la storia dell’emigrazione italiana verso New York, Buenos Aires o il Belgio offre empatia e prospettiva storica nel dibattito attuale.',
          'Le associazioni civiche e la Guardia Costiera collaborano spesso con gli enti locali per la mediazione linguistica e sanitaria.',
        ],
        nonExamples: [
          'Descrivere l’Italia soltanto come Paese d’arrivo dimenticando oltre un secolo di emigrazione italiana all’estero.',
          'Confondere l’accoglienza diffusa integrata nei comuni con l’isolamento senza corsi di lingua né lavoro.',
          'Ridurre la migrazione nel Mediterraneo a un’unica causa ignorando conflitti, crisi climatiche e ricerca di lavoro.',
        ],
        misconception: 'Learners often miss Italy’s dual migration identity: Italy simultaneously remembers 25+ million historic emigrants, welcomes Mediterranean newcomers, and sees young graduates moving abroad within Europe.',
        dataRows: [
          ['Doppia memoria migratoria', 'L’Italia è stata per decenni terra di emigrazione prima di diventare meta.', 'Pensare che la mobilità internazionale sia un fenomeno nuovo per l’Italia.'],
          ['Accoglienza diffusa (SAI)', 'Piccoli nuclei integrati in scuola, lingua italiana e lavoro sul territorio.', 'Confonderla con grandi centri isolati privi di formazione linguistica.'],
          ['Cooperazione europea', 'Condivide responsabilità umanitarie, corridoi legali e cooperazione allo sviluppo.', 'Credere che un solo Stato costiero possa gestire sfide continentali da solo.'],
        ],
        retrieval: [
          'Spiega perché la storia dell’emigrazione italiana arricchisce il dibattito contemporaneo sulle migrazioni.',
          'Descrivi due pilastri concreti dell’accoglienza diffusa (lingua, scuola, inserimento lavorativo).',
          'Indica perché l’Italia chiede una gestione condivisa delle sfide migratorie a livello europeo.',
        ],
        transfer: 'On interpretive passages about migration, distinguish factual descriptions of municipal programs from editorial opinions and tone.',
        check: {
          prompt: 'Quale elemento chiave distingue il modello italiano di "accoglienza diffusa" (SAI) rispetto a strutture grandi e isolate?',
          choices: [
            'Percorsi locali integrati con corsi di lingua, scuola e tirocini',
            'Separazione permanente dei nuovi arrivati dalle scuole comunali',
            'Divieto di apprendere la lingua italiana durante il primo anno',
            'Sostituzione dell’intervento comunale con il solo turismo stagionale',
          ],
          answerIndex: 0,
          rationale: 'Il Sistema di Accoglienza e Integrazione punta su piccoli gruppi accolti nei comuni, accompagnati da insegnamento dell’italiano, iscrizione scolastica e percorsi di inserimento lavorativo nella comunità.',
        },
      },
      {
        heading: 'Diritti civili, parità di genere e alfabetizzazione mediatica (Topics 6.4-6.5)',
        content: 'Grounded in Article 3 of the Italian Constitution (equality of all citizens without distinction), Italy’s civic landscape advances workplace gender equity, anti-discrimination initiatives, and disability inclusion—notably Law 517/1977, which made Italy a global pioneer in full inclusive classrooms (scuola inclusiva con insegnanti di sostegno). Simultaneously, Italian journalists, libraries, and civic-education courses teach media literacy (educazione ai media) to verify authorship, inspect data sources, and separate verified reporting from viral disinformation.',
        keyTerms: ['Articolo 3 (uguaglianza)', 'scuola inclusiva (Legge 517/1977)', 'parità di genere', 'alfabetizzazione mediatica', 'verifica delle fonti'],
        examples: [
          'Fin dal 1977 l’Italia ha superato le classi separate per gli alunni con disabilità, promuovendo l’inclusione con docenti di sostegno.',
          'La parità salariale e l’accesso agli asili nido sono temi centrali per aumentare l’occupazione femminile in Italia.',
          'L’educazione civica scolastica allena gli studenti a controllare data, fonte primaria e distinzione tra notizia e opinione.',
        ],
        nonExamples: [
          'Condividere un titolo sensazionalistico online senza verificarne l’autore, la data o i dati originali.',
          'Confondere un editoriale di opinione con un rapporto statistico imparziale dell’ISTAT.',
          'Ignorare il ruolo storico dell’Italia come pioniera europea dell’inclusione scolastica.',
        ],
        misconception: 'Students sometimes confuse an opinion column (editoriale/commento) with neutral news reporting (cronaca) on AP interpretive passages; look for modal verbs ("bisognerebbe", "è inaccettabile") to spot persuasive commentary.',
        dataRows: [
          ['Inclusione scolastica (1977)', 'Garantisce a tutti gli alunni la frequenza nelle classi comuni con sostegno.', 'Pensare che l’inclusione scolastica in Italia sia nata solo negli ultimi anni.'],
          ['Verifica delle fonti', 'Controllare autore, data, evidenze primarie e confronto tra testate.', 'Giudicare vera una notizia solo dal numero di condivisioni sui social.'],
          ['Cronaca vs. editoriale', 'La cronaca riporta fatti verificati; l’editoriale argomenta una tesi.', 'Trattare ogni testo di giornale come descrizione puramente oggettiva.'],
        ],
        retrieval: [
          'Spiega perché la Legge 517 del 1977 rende la scuola italiana un riferimento storico per l’inclusione.',
          'Indica tre passi pratici di verifica mediatica prima di condividere una notizia online.',
          'Spiega come distinguere una cronaca giornalistica da un editoriale d’opinione in italiano.',
        ],
        transfer: 'On AP Italian MCQs asking for author’s purpose, distinguishing informative reporting ("informare") from persuasive editorializing ("convincere/criticare") unlocks top accuracy.',
        check: {
          prompt: 'Quale riforma storica del 1977 ha reso il sistema scolastico italiano un pioniere internazionale sul piano dei diritti civili e dell’inclusione?',
          choices: [
            'L’inserimento degli alunni con disabilità nelle classi comuni',
            'L’abolizione della scuola pubblica gratuita fino ai sedici anni',
            'La separazione obbligatoria di tutti gli studenti per livello economico',
            'La sostituzione completa dei docenti con lezioni solo televisive',
          ],
          answerIndex: 0,
          rationale: 'La Legge 517/1977 abolì le classi differenziali e sancì il diritto degli studenti con disabilità a frequentare le classi comuni affiancati da insegnanti specializzati di sostegno.',
        },
      },
      {
        heading: 'Cooperazione europea, transizione ecologica e sostenibilità (Topic 6.6)',
        content: 'As a founding member of the European project (Treaties of Rome, 1957), Italy participates deeply in European scientific, educational, and ecological cooperation—from Erasmus+ university exchanges that connect tens of thousands of students across borders to joint Mediterranean marine conservation, NextGenerationEU green infrastructure investments (PNRR), and UNESCO heritage diplomacy. These initiatives show how local Italian civic energy scales up to global shared responsibility.',
        keyTerms: ['Trattati di Roma (1957)', 'programma Erasmus+', 'transizione ecologica (PNRR)', 'tutela del Mediterraneo', 'cooperazione internazionale'],
        examples: [
          'Il programma Erasmus+ permette a studenti universitari e docenti italiani di studiare e collaborare in tutta Europa rafforzando competenze linguistiche.',
          'L’Italia è tra i Paesi fondatori dell’integrazione europea fin dai Trattati di Roma firmati in Campidoglio nel 1957.',
          'La tutela dell’ecosistema marino mediterraneo richiede accordi condivisi tra tutti i Paesi rivieraschi contro plastica e pesca eccessiva.',
        ],
        nonExamples: [
          'Considerare i problemi ambientali marini risolvibili da un solo comune senza accordi internazionali.',
          'Ridurre Erasmus+ a una vacanza turistica ignorando il valore accademico e interculturale.',
          'Dimenticare il ruolo fondativo dell’Italia nella costruzione dell’Unione Europea.',
        ],
        misconception: 'Learners sometimes treat local traditions and European cooperation as opposites; in Italian public life, local heritage stewardship and European collaboration reinforce one another through Erasmus+, shared research, and heritage grants.',
        dataRows: [
          ['Trattati di Roma (1957)', 'Segnano la nascita storica dell’integrazione economica e pacifica europea.', 'Pensare che l’Italia sia entrata nell’Unione Europea solo di recente.'],
          ['Scambi Erasmus+', 'Promuovono plurilinguismo, dialogo interculturale e opportunità di studio.', 'Ridurre la mobilità universitaria europea a semplice viaggio ricreativo.'],
          ['Tutela del Mediterraneo', 'Unisce ricerca marina, riduzione plastica e pesca sostenibile fra Stati.', 'Credere che l’inquinamento marino si fermi ai confini nazionali.'],
        ],
        retrieval: [
          'Spiega il significato storico dei Trattati di Roma del 1957 per l’Italia e l’Europa.',
          'Descrivi due benefici culturali e formativi del programma europeo Erasmus+ per i giovani.',
          'Spiega perché la protezione del Mar Mediterraneo richiede cooperazione multilaterale.',
        ],
        transfer: 'Closing FRQ 2 essays or FRQ 4 comparisons by connecting local Italian community habits to broader European or global cooperation demonstrates sophisticated synthesis.',
        check: {
          prompt: 'Quale impatto educativo e culturale produce principalmente il programma europeo Erasmus+ per gli studenti universitari italiani e stranieri?',
          choices: [
            'Favorisce scambi accademici, plurilinguismo e dialogo fra Paesi',
            'Impedisce alle università italiane di riconoscere esami svolti all’estero',
            'Sostituisce tutte le lingue nazionali europee con un unico dialetto',
            'Riserva le borse di studio soltanto agli studenti delle scuole elementari',
          ],
          answerIndex: 0,
          rationale: 'Erasmus+ finanzia periodi di studio e tirocinio all’estero con riconoscimento dei crediti universitari, rafforzando la padronanza linguistica, la cittadinanza europea e le reti professionali dei giovani.',
        },
      },
    ],
  },
];

function buildApitlDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sectionIdx: 0,
      title: 'Famiglia Italiana, Tradizioni e Cambiamento Generazionale',
      caption: 'Dal pranzo domenicale e dalle sagre regionali al volontariato giovanile e alla coabitazione solidale.',
      nodes: [
        { id: 'n1', label: 'Solidarietà Familiare', detail: 'Nonni, genitori e pranzo domenicale sostengono cura e trasmissione affettiva.' },
        { id: 'n2', label: 'Tradizioni Regionali', detail: 'Sagre, contrade e feste patronali uniscono memoria agricola e coesione.' },
        { id: 'n3', label: 'Scuola e Civismo', detail: 'Classi quinquennali, PCTO e Servizio Civile coltivano cittadinanza attiva.' },
        { id: 'n4', label: 'Nuove Demografie', detail: 'Denatalità e coabitazione solidale rinnovano il sostegno tra generazioni.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'I valori domestici animano le feste del borgo' },
        { from: 'n2', to: 'n3', label: 'L’appartenenza locale ispira il volontariato' },
        { from: 'n3', to: 'n4', label: 'I giovani progettano nuove reti solidali' },
      ],
    },
    {
      unit: 2, sectionIdx: 0,
      title: 'Lingua, Dialetti, Registro e Identità Italiana',
      caption: 'Come italiano standard, dialetti regionali, minoranze tutelate e registro Lei/tu costruiscono appartenenza.',
      nodes: [
        { id: 'n1', label: 'Italiano e Dialetti', detail: 'Lingua nazionale letteraria e dialetti romanzi convivono con vitalità.' },
        { id: 'n2', label: 'Plurilinguismo Vivo', detail: 'Articolo 6, Legge 482/1999 e nuovi italiani arricchiscono scuola e cultura.' },
        { id: 'n3', label: 'Memoria e Campanilismo', detail: 'Orgoglio locale, Risorgimento (1861) e Costituzione fondano l’identità.' },
        { id: 'n4', label: 'Registro e Bella Figura', detail: 'Coerenza Lei/tu, garbo relazionale e tutela digitale guidano il dialogo.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'La pluralità linguistica si apre alle nuove generazioni' },
        { from: 'n2', to: 'n3', label: 'Storia locale e repubblicana legano le differenze' },
        { from: 'n3', to: 'n4', label: 'I valori culturali orientano il registro quotidiano' },
      ],
    },
    {
      unit: 3, sectionIdx: 0,
      title: 'Patrimonio Artistico, Made in Italy e Impegno Civile',
      caption: 'Connessione tra Articolo 9, letteratura, opera/cinema, botteghe artigiane e restauro accessibile.',
      nodes: [
        { id: 'n1', label: 'Tutela Costituzionale', detail: 'Articolo 9 e siti UNESCO proteggono paesaggio, piazze e architettura.' },
        { id: 'n2', label: 'Parola e Musica', detail: 'Dante, Calvino, opera lirica UNESCO e Neorealismo fondono estetica ed etica.' },
        { id: 'n3', label: 'Botteghe e Design', detail: 'Made in Italy abbina artigianato locale, funzionalità e moda circolare.' },
        { id: 'n4', label: 'Restauro e Accesso', detail: 'ICR, Museo Tattile Omero e street art rendono l’arte bene condiviso.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Il patrimonio ispira narrazione, musica e cinema' },
        { from: 'n2', to: 'n3', label: 'La sensibilità estetica guida il design quotidiano' },
        { from: 'n3', to: 'n4', label: 'Innovazione e tutela aprono l’arte a tutti' },
      ],
    },
    {
      unit: 4, sectionIdx: 0,
      title: 'Scienza, Inclusione Digitale, Bioetica ed Energia Pulita',
      caption: 'Come l’innovazione italiana bilancia accesso territoriale, privacy GDPR, supervisione umana e sostenibilità.',
      nodes: [
        { id: 'n1', label: 'Inclusione Digitale', detail: 'Fibra nelle aree interne + Punti di Facilitazione riducono il divario.' },
        { id: 'n2', label: 'Salute e Privacy', detail: 'Telemedicina nel SSN e Garante GDPR tutelano cure e dati clinici.' },
        { id: 'n3', label: 'Etica e Persona', detail: 'Bioetica e riqualificazione mantengono supervisione umana nell’automazione.' },
        { id: 'n4', label: 'Energia e Mobilità', detail: 'Geotermia, CER e Alta Velocità ferroviaria riducono le emissioni.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'La rete diffusa abilita servizi sanitari equi' },
        { from: 'n2', to: 'n3', label: 'Diritti e privacy guidano l’etica tecnica' },
        { from: 'n3', to: 'n4', label: 'Ricerca responsabile accelera la transizione verde' },
      ],
    },
    {
      unit: 5, sectionIdx: 0,
      title: 'Qualità della Vita, Spazi Pubblici e Cultura Alimentare',
      caption: 'Interazione tra equilibrio vita-lavoro, piazze e università pubbliche, Dieta Mediterranea e PMI sostenibili.',
      nodes: [
        { id: 'n1', label: 'Ritmi e Disconnessione', detail: 'Lavoro agile regolato e passeggiata tutelano tempo relazionale.' },
        { id: 'n2', label: 'Piazza, Borghi e Studio', detail: 'Università pubbliche (ISEE), ITS Academy e cura dei borghi aprono percorsi.' },
        { id: 'n3', label: 'Dieta Mediterranea', detail: 'Stagionalità, Slow Food, marchi DOP/IGP e sport diffuso nutrono salute.' },
        { id: 'n4', label: 'Economia dei Territori', detail: 'PMI artigiane, cooperative etiche e turismo lento sostengono i giovani.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Il tempo liberato valorizza spazi pubblici e studio' },
        { from: 'n2', to: 'n3', label: 'Comunità vitali curano alimentazione e benessere' },
        { from: 'n3', to: 'n4', label: 'Qualità locale rafforza lavoro e mobilità sociale' },
      ],
    },
    {
      unit: 6, sectionIdx: 0,
      title: 'Sfide Mediterranee, Inclusione Civica e Cooperazione Europea',
      caption: 'Sintesi tra tutela climatica, accoglienza diffusa, alfabetizzazione mediatica e progetti europei.',
      nodes: [
        { id: 'n1', label: 'Clima e Territorio', detail: 'Prevenzione idrogeologica, risparmio idrico e riciclo proteggono il suolo.' },
        { id: 'n2', label: 'Accoglienza Diffusa', detail: 'Memoria migratoria e rete SAI integrano lingua, scuola e lavoro.' },
        { id: 'n3', label: 'Diritti e Media', detail: 'Scuola inclusiva (1977) e verifica delle fonti rafforzano la democrazia.' },
        { id: 'n4', label: 'Cooperazione Europea', detail: 'Trattati di Roma, Erasmus+ e accordi mediterranei uniscono locale e globale.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Crisi climatiche e sociali richiedono solidarietà' },
        { from: 'n2', to: 'n3', label: 'Inclusione e informazione veritiera proteggono i diritti' },
        { from: 'n3', to: 'n4', label: 'Cittadinanza attiva sostiene l’impegno europeo' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach((spec, index) => {
    const chapter = chapters[spec.unit - 1];
    const diagramId = `ap-itl-diagram-${String(index + 1).padStart(2, '0')}`;
    const targetSection = chapter.sections[spec.sectionIdx] || chapter.sections[0];
    diagrams.push({
      id: diagramId,
      chapterId: chapter.id,
      domainId: chapter.domainId,
      title: spec.title,
      caption: spec.caption,
      diagramType: 'structured-concept-flow',
      spec: { nodes: spec.nodes, edges: spec.edges },
      accessibility: {
        fallbackMode: 'ordered-text-equivalent',
        textEquivalent: spec.nodes.map((node, i) => `${i + 1}. ${node.label}: ${node.detail}`),
      },
      references: chapter.references.slice(),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
    diagramPlacements.push({
      id: `ap-itl-placement-${String(index + 1).padStart(2, '0')}`,
      diagramId,
      chapterId: chapter.id,
      sectionId: targetSection.id,
      position: 'after-core-content',
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
    });
  });

  return { diagrams, diagramPlacements };
}

module.exports = { APITL_CHAPTER_SPECS, buildApitlDiagrams };

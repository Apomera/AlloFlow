#!/usr/bin/env node
'use strict';

// 80 Original Text-Accessible UTF-8 Deepening Items for AP Spanish Literature and Culture (220 -> 300).
// Appended after existing 220 items (IDs ap-slit-u1-221 .. ap-slit-u8-300; banks 45-60).
// Exact per-unit / per-topic additions:
//   U1 (+8): 1.1=2, 1.2=3, 1.3=3  -> U1=27
//   U2 (+10): 2.1=2, 2.2=3, 2.3=3, 2.4=2 -> U2=35
//   U3 (+11): 3.1=1, 3.2=3, 3.3=3, 3.4=2, 3.5=2 -> U3=42
//   U4 (+9): 4.1=2, 4.2=3, 4.3=2, 4.4=2 -> U4=34
//   U5 (+10): 5.1=2, 5.2=2, 5.3=2, 5.4=2, 5.5=2 -> U5=40
//   U6 (+11): 6.1=2, 6.2=2, 6.3=2, 6.4=2, 6.5=3 -> U6=41
//   U7 (+11): 7.1=2, 7.2=2, 7.3=2, 7.4=2, 7.5=3 -> U7=41
//   U8 (+10): 8.1=2, 8.2=2, 8.3=2, 8.4=2, 8.5=2 -> U8=40
// All 36 topics >= 8 items; all 4 skills (SLIT1-SLIT4); clean UTF-8 Spanish diacritics (á é í ó ú ñ ü ¿ ¡);
// 0 overlaps with AP Spanish Language, AP French, AP German, AP Italian, AP English Literature.

const APSLIT_ITEMS_WAVE9 = [
  // ==================== UNIT 1: LA ÉPOCA MEDIEVAL (+8: 1.1=2, 1.2=3, 1.3=3) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué transformación cultural decisiva impulsó la Escuela de Traductores de Toledo durante la Edad Media peninsular en relación con el tema "Las sociedades en contacto"?',
    answer: 'Transmitió ciencia, filosofía y relatos orientales del árabe y hebreo al castellano',
    distractors: [
      'Prohibió el uso escrito del romance castellano en favor exclusivo del griego antiguo',
      'Destruyó toda obra de sabiduría grecolatina para impedir su difusión europea',
      'Introdujo la novela realista decimonónica en las cortes feudales del siglo XII',
    ],
    rationale: 'La colaboración intelectual entre eruditos cristianos, judíos y musulmanes en Toledo enriqueció el castellano escrito y acercó la tradición del apólogo oriental que nutriría la prosa didáctica de don Juan Manuel.',
    wrongReasons: [
      'Alfonso X promovió precisamente el castellano como lengua de cultura y traducción erudita.',
      'Toledo preservó y tradujo obras de Aristóteles, Averroes y fuentes científicas clásicas.',
      'el realismo burgués decimonónico surgió siete siglos después del auge medieval toledano.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al comparar las fronteras político-religiosas de la Reconquista con la arquitectura mudéjar en la península ibérica, ¿qué tensión refleja el arte medieval hispánico?',
    answer: 'Combina conflicto bélico político con profundo mestizaje estético y artesanal cotidiano',
    distractors: [
      'Muestra aislamiento cultural absoluto sin préstamo artístico alguno entre reinos vecinos',
      'Demuestra que el arte medieval rechazaba toda geometría ornamental en templos y palacios',
      'Prueba que los reinos cristianos carecían por completo de lengua escrita antes de 1600',
    ],
    rationale: 'La convivencia peninsular no fue ni idilio armónico ni separación hermética: las guerras fronterizas coexistieron con intercambios arquitectónicos, léxicos y literarios visibles en el arte mudéjar y el romancero.',
    wrongReasons: [
      'el arte mudéjar es justamente testimonio material del intercambio estético entre tradiciones.',
      'la yesería, el ladrillo y los laceríos geométricos son rasgos distintivos del estilo mudéjar.',
      'el castellano literario contaba ya con cantares, crónicas y códigos legales desde el siglo XII.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el Exemplo XXXV de *El Conde Lucanor*, ¿qué función cumple el marco dialogado inicial entre el conde Lucanor y su consejero Patronio antes de empezar la historia del mancebo?',
    answer: 'Plantea un dilema práctico noble que justifica la lección moral del relato enmarcado',
    distractors: [
      'Introduce una pelea física directa entre ambos protagonistas dentro del castillo',
      'Reemplaza la moraleja versificada final por una carta epistolar anónima del siglo XVI',
      'Demuestra que Patronio rechaza aconsejar al conde sobre asuntos matrimoniales o de honra',
    ],
    rationale: 'El marco narrativo —consulta del noble, apólogo ilustrativo de Patronio, aplicación al caso y pareado final de don Juan Manuel— organiza la didáctica medieval del "enseñar deleitando".',
    wrongReasons: [
      'la relación entre el conde y Patronio es serena, respetuosa y estrictamente consultiva.',
      'la forma epistolar picaresca pertenece al Lazarillo del siglo XVI, no a don Juan Manuel.',
      'Patronio siempre responde con un relato ejemplar adaptado al problema que presenta el conde.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En *El Conde Lucanor*, ¿qué propósito retórico tiene el dístico final ("Si al comienzo no muestras quién eres, nunca podrás después cuando quisieres") atribuido a don Juan Manuel?',
    answer: 'Condensa la enseñanza moral en un verso breve fácil de memorizar y aplicar',
    distractors: [
      'Anula por completo el ejemplo narrado por Patronio mediante una ironía posmoderna',
      'Introduce un soneto petrarquista en endecasílabos italianos sobre el amor cortés',
      'Cierra el capítulo con una acotación escénica dirigida a actores de corral barroco',
    ],
    rationale: 'El pareado sentencioso final resume la doctrina del exemplo en forma mnemotécnica y refuerza la autoridad consciente del autor medieval, consciente también de la transmisión textual de su obra.',
    wrongReasons: [
      'don Juan Manuel respalda seriamente el consejo de Patronio en lugar de desmentirlo con ironía.',
      'el soneto endecasílabo italiano llegó a España dos siglos después durante el Renacimiento.',
      'El Conde Lucanor es prosa didáctica del siglo XIV, no dramaturgia para corrales barrocos.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Desde el tema "La construcción del género", ¿qué visión medieval del orden doméstico revela la conducta del mancebo casado con la mujer "muy fuerte e muy brava" en el Exemplo XXXV?',
    answer: 'Legitima la jerarquía patriarcal imponiendo autoridad masculina desde el primer día',
    distractors: [
      'Defiende la igualdad jurídica moderna y el reparto equitativo de tareas domésticas',
      'Promueve que la esposa dirija el patrimonio familiar mientras el marido guarda silencio',
      'Critica abiertamente toda autoridad nobiliaria proponiendo una república igualitaria',
    ],
    rationale: 'El relato refleja valores patriarcales y estamentales del siglo XIV: la violencia simbólica contra los animales sirve como advertencia performativa para establecer dominio marital inmediato.',
    wrongReasons: [
      'atribuir igualdad jurídica moderna al siglo XIV sería una lectura anacrónica del texto medieval.',
      'el relato presenta precisamente la sumisión de la esposa y el padre tras la exhibición de fuerza.',
      'don Juan Manuel escribe desde la alta nobleza feudal para preservar, no derrocar, el orden estamental.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el "Romance de la pérdida de Alhama", ¿qué efecto musical y emocional logra la repetición insistente del estribillo "¡Ay de mi Alhama!" tras las tiradas octosílabas?',
    answer: 'Refuerza el lamento colectivo elegíaco y la memoria oral del desastre fronterizo',
    distractors: [
      'Crea un tono cómico burlesco propio de la sátira picaresca contra el clero',
      'Interrumpe la medida octosílaba para convertir el romance en prosa cronística latina',
      'Celebra con euforia triunfalista la victoria militar del rey moro en Granada',
    ],
    rationale: 'El estribillo exclamativo con apóstrofe y anáfora potencia la oralidad juglaresca del romancero y cristaliza el dolor irremediable del monarca y del pueblo nazarí ante la caída de la plaza.',
    wrongReasons: [
      'el registro del romance es trágico y elegíaco, completamente ajeno a la burla picaresca.',
      'el estribillo se integra líricamente en la tradición oral del romance sin convertirlo en prosa latina.',
      'la exclamación expresa duelo por la derrota en Alhama, nunca celebración de victoria.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué el recurso del comienzo *in medias res* y el final truncado en el romancero tradicional intensifican la fuerza dramática de un romance fronterizo?',
    answer: 'Concentran la atención en el clímax emocional dejando eco abierto en la imaginación',
    distractors: [
      'Permiten incluir largas genealogías exhaustivas de cada personaje secundario medieval',
      'Eliminan todo diálogo directo para mantener un discurso científico impersonal',
      'Obligan a rimar todos los versos impares y pares con consonancia rígida',
    ],
    rationale: 'El fragmentarismo deliberado del romance viejo prescinde de antecedentes extensos y desenlaces explicativos, sumergiendo al oyente directamente en la tensión trágica y prolongando su resonancia poética.',
    wrongReasons: [
      'el comienzo in medias res omite precisamente antecedentes largos y genealogías detalladas.',
      'el romancero destaca por sus diálogos vivos y dramáticos entre rey, alfaquí y mensajeros.',
      'el romance lleva rima asonante únicamente en los versos pares, dejando sueltos los impares.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'identify',
    prompt: 'Al escandir un verso octosílabo de un romance medieval que termina en palabra aguda (como "per-di-do ha-bí-an a-llí"), ¿qué regla métrica española se aplica al cómputo silábico final?',
    answer: 'Se suma una sílaba métrica adicional por acabar el verso en palabra aguda',
    distractors: [
      'Se resta siempre una sílaba métrica cuando el acento recae en la última vocal',
      'Se anulan todas las sinalefas internas del verso para forzar once sílabas',
      'Se exige rima consonante perfecta entre todos los versos impares consecutivos',
    ],
    rationale: 'Según la ley del acento final en la métrica española, un verso acabado en palabra aguda suma +1 sílaba, uno llano mantiene su cómputo y uno esdrújulo resta -1 sílaba.',
    wrongReasons: [
      'restar una sílaba corresponde exclusivamente a los versos terminados en palabra esdrújula.',
      'la sinalefa sigue operando con naturalidad y los romances son octosílabos, no endecasílabos.',
      'la ley del acento final rige el cómputo de sílabas, no el tipo de rima de los versos impares.',
    ],
  },

  // ==================== UNIT 2: EL SIGLO XVI (+10: 2.1=2, 2.2=3, 2.3=3, 2.4=2) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el Soneto XXIII de Garcilaso de la Vega ("En tanto que de rosa y d\'azucena"), ¿cómo funciona el contraste cromático entre "rosa/azucena" y "nieve" en los tercetos?',
    answer: 'Contrapone la vitalidad juvenil efímera con la llegada inevitable de la vejez',
    distractors: [
      'Describe un tratado agrícola técnico sobre cultivos florales en los Pirineos',
      'Rechaza el tópico clásico del carpe diem para elogiar el ascetismo monástico',
      'Sustituye la métrica endecasílaba italiana por un romance octosílabo popular',
    ],
    rationale: 'Garcilaso encarna la belleza renacentista en la rosa (pasión/rubor) y la azucena (pureza) frente a la nieve (canas/vejez), articulando una exhortación luminosa al *carpe diem* antes de que el tiempo "todo lo mudará".',
    wrongReasons: [
      'las flores y la nieve funcionan como metáforas petrarquistas de juventud y senectud, no de agronomía.',
      'el poema exhorta precisamente a disfrutar la juventud ("coged de vuestra alegre primavera").',
      'el Soneto XXIII emplea catorce endecasílabos estrictos organizados en dos cuartetos y dos tercetos.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué diferencia esencial de tono separa el *carpe diem* renacentista del Soneto XXIII de Garcilaso frente al *carpe diem* barroco del Soneto CLXVI de Luis de Góngora?',
    answer: 'Garcilaso evoca cambio sereno hacia la vejez; Góngora culmina en desengaño y nada mortal',
    distractors: [
      'Garcilaso termina en ceniza y polvo fúnebre, mientras Góngora evita toda mención a la muerte',
      'Ambos poetas escriben en verso libre vanguardista sin rima ni estrofas fijas',
      'Góngora abandona toda metáfora clásica para redactar una crónica militar en prosa',
    ],
    rationale: 'Mientras el equilibrio renacentista de Garcilaso suaviza el paso del tiempo en "nieve" y mudanza natural, la gradación barroca de Góngora ("en tierra, en humo, en polvo, en sombra, en nada") radicaliza la angustia del desengaño.',
    wrongReasons: [
      'esa afirmación invierte exactamente el desenlace luminoso de Garcilaso y el final nihilista de Góngora.',
      'ambos textos son sonetos clásicos endecasílabos de rima consonante rigurosa.',
      'Góngora lleva la metáfora cultista a su máxima intensidad lírica dentro del soneto barroco.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el Prólogo de *Lazarillo de Tormes*, ¿por qué dirige Lázaro su relato autobiográfico a un misterioso destinatario llamado "Vuestra Merced"?',
    answer: 'Justifica su vida entera desde la infancia para explicar su situación presente de deshonra',
    distractors: [
      'Pide financiación real para organizar una expedición marítima hacia Tenochtitlán',
      'Solicita permiso inquisitorial para publicar un tratado teológico en latín clásico',
      'Escribe una elegía pastoril idealizada celebrando la nobleza de sus antepasados',
    ],
    rationale: 'La estructura epistolar pseudoautobiográfica convierte toda la novela en defensa irónica del "caso" final en Toledo, obligando al lector a juzgar la hipocresía social que formó al pícaro.',
    wrongReasons: [
      'el relato transcurre en Castilla y responde a un rumor doméstico, no a una expedición ultramarina.',
      'Lázaro es un pregonero humilde de origen marginado que escribe en castellano coloquial, no un teólogo.',
      'lejos de idealizar su linaje, Lázaro confiesa sin rodeos la pobreza y condena de su padre.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué crítica social del siglo XVI cristaliza en el Tratado III de *Lazarillo de Tormes* a través de la figura del escudero pobre de Toledo?',
    answer: 'Ridiculiza la obsesión hidalga por aparentar honra vacía despreciando el trabajo manual',
    distractors: [
      'Elogia la abundancia alimentaria de los hidalgos castellanos y su generosidad con criados',
      'Condena exclusivamente al campesinado rural por acumular riquezas comerciales excesivas',
      'Defiende que el linaje hereditario garantiza automáticamente sustento y virtud moral',
    ],
    rationale: 'El escudero pasa hambre en una casa lúgubre pero sale a la calle con capa impecable y palillo entre dientes; la sátira denuncia la brecha entre la "negra honra" aparente y la miseria real.',
    wrongReasons: [
      'Lázaro termina mendigando pan para alimentar al propio escudero, que carece de dinero y comida.',
      'el blanco satírico del Tratado III es la pequeña nobleza ociosa, no la riqueza campesina.',
      'el episodio demuestra justo lo contrario: el orgullo de linaje sin oficio condena al hambre y al engaño.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al declarar al final del Tratado VII que se halla "en la cumbre de toda buena fortuna" pese a los rumores sobre su esposa y el arcipreste, ¿qué recurso domina la voz de Lázaro?',
    answer: 'Ironía dramática que expone cómo la supervivencia material corrompe la honra tradicional',
    distractors: [
      'Hipérbole épica heroica equivalente a la gloria militar del Cid Campeador',
      'Alegoría pastoral renacentista que celebra la armonía pura del amor platónico',
      'Monólogo surrealista del siglo XX desconectado de los episodios previos del relato',
    ],
    rationale: 'El lector percibe la amarga ironía del supuesto "ascenso": Lázaro logra estabilidad económica solo al aceptar públicamente un matrimonio deshonroso, cerrando el círculo de cinismo aprendido de sus amos.',
    wrongReasons: [
      'el oficio de pregonero y el silencio comprado contrastan irónicamente con el heroísmo épico caballeresco.',
      'la relación triangular con el arcipreste subvierte por completo cualquier ideal platónico del amor.',
      'el cierre del Tratado VII ata con precisión realista el "caso" prometido desde el Prólogo.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la *Segunda carta de relación* de Hernán Cortés al emperador Carlos V, ¿con qué fin retórico compara Cortés el mercado de Tlatelolco y la arquitectura de Tenochtitlán con Salamanca y Sevilla?',
    answer: 'Magnifica la grandeza urbana mexica para realzar el valor político de su propia conquista',
    distractors: [
      'Sugiere al emperador abandonar América por carecer de comercio o ciudades organizadas',
      'Demuestra que la cultura española era inferior y debía someterse al imperio azteca',
      'Evita toda exageración admirativa para escribir un informe neutral sin interés político',
    ],
    rationale: 'Las comparaciones encomiásticas con grandes plazas españolas traducen lo desconocido al marco europeo y legitiman la campaña de Cortés —pese a su desobediencia a Diego Velázquez— como hazaña imperial invaluable.',
    wrongReasons: [
      'Cortés enfatiza justamente la opulencia y orden de Tenochtitlán para justificar la expansión imperial.',
      'la admiración urbana sirve a la ambición colonial de Cortés, nunca a renunciar a la soberanía castellana.',
      'las cartas de relación son textos altamente estratégicos y autopromocionales dirigidos al monarca.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Por qué es indispensable leer las crónicas de conquista del siglo XVI como textos híbridos entre historia y retórica persuasiva y no como registros objetivos transparentes?',
    answer: 'Sus autores buscaban mercedes reales, justificación jurídica y control del relato histórico',
    distractors: [
      'Porque los cronistas carecían de cualquier contacto presencial con tierras americanas',
      'Porque todas las crónicas fueron redactadas exclusivamente en verso endecasílabo italiano',
      'Porque la Corona española prohibía describir paisajes, templos o rutas geográficas',
    ],
    rationale: 'Tanto cartas de conquistadores como relaciones misioneras responden a intereses legales, políticos y teológicos precisos, por lo que el análisis crítico AP examina destinatario, sesgo y omisiones.',
    wrongReasons: [
      'soldados y frailes como Cortés o Bernal Díaz fueron testigos presenciales aunque escribieran con sesgo.',
      'las crónicas de Indias se redactaron principalmente en prosa epistolar, jurídica e historiográfica.',
      'la Corona exigía precisamente informes geográficos y etnográficos detallados de los territorios.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué contraste fundamental revela yuxtaponer la *Segunda carta de relación* de Cortés con los relatos nahuas recogidos en *Visión de los vencidos*?',
    answer: 'Frente a la épica providencial española, los testimonios nahuas narran presagios y duelo',
    distractors: [
      'Ambos corpus coinciden en celebrar la caída de Tenochtitlán como fiesta pacífica sin víctimas',
      'Los textos nahuas fueron escritos por soldados castellanos para defender a Cortés ante la corte',
      'Cortés describe los ocho presagios indígenas con lamento lírico mientras los mexicas los omiten',
    ],
    rationale: 'Cruzar la voz triunfalista del conquistador con la memoria traumática de los informantes indígenas de Sahagún expone el choque epistemológico y humano central en "Las sociedades en contacto".',
    wrongReasons: [
      'la perspectiva mexica registra devastación, matanzas y lamento elegíaco por la ciudad perdida.',
      'Visión de los vencidos recopila testimonios de informantes indígenas traducidos del náhuatl.',
      'son los textos nahuas —no las cartas de Cortés— los que articulan los ocho presagios funestos.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el poema elegíaco nahua "Se ha perdido el pueblo mexicatl" (recogido en *Visión de los vencidos*), ¿qué efecto producen imágenes como "en los caminos yacen dardos rotos" y "los cabellos están esparcidos"?',
    answer: 'Construyen una elegía sensorial concreta que humaniza la ruina física y espiritual mexica',
    distractors: [
      'Expresan optimismo festivo sobre la reconstrucción inmediata de los templos aztecas',
      'Aplican el humor conceptista barroco mediante juegos de palabras sobre monedas de oro',
      'Imitan la estructura métrica estricta de la décima espinela del Siglo de Oro español',
    ],
    rationale: 'El paralelismo y las imágenes concretas de armas quebradas, casas destechadas y agua salobre transmiten desolación colectiva profunda desde la estética poética indígena (*in xóchitl, in cuícatl*).',
    wrongReasons: [
      'cada imagen subraya quebranto, hambre y duelo irremediable sin rasgo alguno de optimismo festivo.',
      'el tono es gravemente elegíaco y procede de la tradición oral nahua, ajena a la burla conceptista.',
      'la poesía nahua se organiza mediante paralelismos, difrasismos y ritmo oral, no décimas barrocas.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'understand',
    prompt: 'En los testimonios indígenas de *Visión de los vencidos*, ¿qué papel cultural cumplen los ocho presagios funestos (la columna de fuego, el incendio del templo, la mujer llorosa) antes del arribo español?',
    answer: 'Enmarcan la conquista dentro de una cosmovisión cósmica donde el destino altera el orden',
    distractors: [
      'Prueban que la sociedad mexica desconocía toda observación astronómica o ritual religioso',
      'Sirven como anexo contable para calcular impuestos coloniales en moneda europea',
      'Demuestran que Moctezuma ignoró por completo cualquier aviso sobre los recién llegados',
    ],
    rationale: 'Interpretar el colapso político a través de signos celestes y augurios integra la catástrofe histórica en la visión cíclica y sagrada del tiempo mesoamericano, dialogando con "El tiempo y el espacio".',
    wrongReasons: [
      'los presagios reflejan justamente la intensa atención astronómica y augural de los sabios nahuas.',
      'los augurios poseen sentido mítico-religioso, no función fiscal o mercantil europea.',
      'el relato muestra a Moctezuma profundamente turbado consultando a sabios y mensajeros ante cada señal.',
    ],
  },

  // ==================== UNIT 3: EL SIGLO XVII (+11: 3.1=1, 3.2=3, 3.3=3, 3.4=2, 3.5=2) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En el Salmo XVII de Francisco de Quevedo ("Miré los muros de la patria mía"), ¿cómo enlaza el poeta la decadencia íntima del cuerpo con la crisis histórica imperial?',
    answer: 'Progresa de la muralla imperial arruinada a la casa, el báculo y la espada vencida',
    distractors: [
      'Celebra la invencibilidad militar perpetua de los tercios españoles en Europa',
      'Evita toda referencia a la muerte para cantar la primavera eterna de un bosque pastoril',
      'Emplea una prosa periodística sin metáforas ni estructura de soneto clásico',
    ],
    rationale: 'El conceptismo severo de Quevedo encadena planos descendentes —patria, campo, casa, báculo y espada— hasta rematar en la paradoja final: "y no hallé cosa en que poner los ojos / que no fuese recuerdo de la muerte".',
    wrongReasons: [
      'el primer verso denuncia explícitamente muros "un tiempo fuertes, ya desmoronados".',
      'todo el soneto encarna el *memento mori* barroco y la erosión inexorable del tiempo.',
      'es un soneto endecasílabo de condensación conceptista, nunca prosa periodística.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué logro metaficcional introduce Cervantes en la Segunda Parte de *Don Quijote* (1615) cuando los protagonistas descubren que ya circula impresa la Primera Parte de sus aventuras?',
    answer: 'Convierte a los personajes en lectores de su propia novela conscientes de su fama literaria',
    distractors: [
      'Anula la existencia de Sancho Panza sustituyéndolo por un narrador anónimo medieval',
      'Transforma la obra en un manual técnico de agricultura sin diálogos entre caballero y escudero',
      'Elimina toda mención a libros de caballerías para imitar una crónica militar de Indias',
    ],
    rationale: 'Al debatir su propia biografía impresa —y desmentir la secuela apócrifa de Avellaneda—, Cervantes inaugura la novela moderna autoconsciente y el tema "La creación literaria".',
    wrongReasons: [
      'Sancho Panza cobra aún mayor profundidad dialógica y sabiduría en la Segunda Parte de 1615.',
      'el diálogo vivo entre don Quijote y Sancho sigue siendo el motor narrativo de toda la obra.',
      'el contraste entre lectura caballeresca y realidad cotidiana articula tanto la Primera como la Segunda Parte.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: '¿Qué función desempeña el manuscrito árabe apócrifo de Cide Hamete Benengeli dentro del juego de narradores de *Don Quijote*?',
    answer: 'Multiplica perspectivas narrativas y cuestiona con ironía la verdad única de toda historia',
    distractors: [
      'Confirma que Cervantes encontró en Toledo un documento histórico auténtico sobre un caballero real',
      'Suprime toda distancia irónica para imponer un único narrador omnisciente dogmático',
      'Convierte la novela en una tragedia en verso sin intervención de traductores ficticios',
    ],
    rationale: 'El recurso del manuscrito hallado, un traductor morisco y un segundo autor crea cajas chinas narrativas que parodian las crónicas caballerescas y reflejan el perspectivismo barroco.',
    wrongReasons: [
      'Cide Hamete Benengeli es una invención ficcional cervantina, no un historiador literal de carne y hueso.',
      'los filtros de autor, traductor y compilador intensifican precisamente la ironía y la duda crítica.',
      'la novela está escrita en prosa polifónica donde el traductor ficticio incluso comenta el texto.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'evaluate',
    prompt: 'En los diálogos de *Don Quijote*, ¿cómo describe la crítica el proceso gradual de "quijotización de Sancho" y "sanchificación de don Quijote"?',
    answer: 'Intercambio recíproco donde Sancho adopta ideales nobles y el hidalgo asume realismo sobrio',
    distractors: [
      'Ruptura violenta que lleva a Sancho a abandonar al caballero desde el primer capítulo',
      'Inmovilidad psicológica total donde ninguno de los dos personajes evoluciona jamás',
      'Conversión de ambos protagonistas en poetas culteranos seguidores estrictos de Góngora',
    ],
    rationale: 'A través de la conversación sostenida —ejemplo cumbre de "Las relaciones interpersonales"—, Sancho defiende utopías justas al gobernar Barataria mientras don Quijote recobra lucidez desencantada antes de morir.',
    wrongReasons: [
      'Sancho acompaña fielmente a su señor hasta el lecho final pese a los tropiezos compartidos.',
      'su evolución psicológica mutua distingue precisamente a los personajes redondos de la novela moderna.',
      'la evolución de ambos gira en torno a idealismo, compasión y cordura, no a imitar a Góngora.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En *El burlador de Sevilla* de Tirso de Molina, ¿qué significado moral encierra la réplica repetida de don Juan Tenorio "¡Qué largo me lo fiáis!" ante las advertencias sobre el juicio divino?',
    answer: 'Soberbia imprudente que aplaza el arrepentimiento creyendo disponer de tiempo infinito',
    distractors: [
      'Humildad devota dispuesta a reparar de inmediato cada engaño cometido contra las damas',
      'Queja económica de un mercader preocupado por las deudas bancarias de Sevilla',
      'Adhesión filosófica al determinismo biológico naturalista del siglo XIX',
    ],
    rationale: 'El leitmotiv refleja la arrogancia juvenil frente a la justicia eterna; la llegada implacable del convidado de piedra —"no hay plazo que no se cumpla"— encarna la teología barroca de la Contrarreforma.',
    wrongReasons: [
      'don Juan rechaza sistemáticamente cualquier enmienda hasta que es demasiado tarde ante la muerte.',
      'la metáfora financiera del "fiar" alude al castigo espiritual diferido, no a préstamos bancarios literales.',
      'Tirso escribe teatro teológico barroco del siglo XVII, dos siglos antes del naturalismo científico.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Según el *Arte nuevo de hacer comedias* de Lope de Vega —modelo del teatro del Siglo de Oro visible en Tirso—, ¿qué función dramática cumple el personaje del "gracioso" (como Catalinón)?',
    answer: 'Ofrece contrapunto cómico, sentido común práctico y advertencia moral junto al galán noble',
    distractors: [
      'Sustituye siempre al rey en el desenlace ejecutando personalmente la sentencia trágica',
      'Declama exclusivamente en latín clásico sin interactuar nunca con su amo en escena',
      'Mantiene rígidamente la separación clásica entre lo trágico puro y lo cómico',
    ],
    rationale: 'La comedia nueva barroca mezcla lo trágico y lo cómico; Catalinón aporta humor verbal, miedo realista y conciencia ética que subrayan por contraste la temeridad sacrílega de don Juan.',
    wrongReasons: [
      'en El burlador la justicia sobrenatural llega mediante la estatua del Comendador, no por Catalinón.',
      'el gracioso habla en castellano ágil e ingenioso en diálogo constante con su señor.',
      'Lope rompió justamente la regla neoclásica que prohibía mezclar elementos trágicos y cómicos.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Por qué el engaño de don Juan Tenorio tanto a damas nobles (Isabela, Ana) como a campesinas (Tisbea, Aminta) agrava su transgresión dentro del código social del siglo XVII?',
    answer: 'Destruye el orden social jerárquico al profanar hospitalidad, juramento y honor en todo estamento',
    distractors: [
      'Demuestra que el teatro barroco aprobaba el engaño amoroso mientras afectara solo a aldeanas',
      'Prueba que las mujeres del siglo XVII poseían igualdad política plena frente a la nobleza',
      'Reduce el conflicto dramático a una simple comedia ligera sin consecuencias teológicas',
    ],
    rationale: 'Tirso muestra que la conducta depredadora de don Juan corrompe por igual la corte y la aldea, traicionando el juramento sagrado y la palabra de honor en todos los estratos hasta exigir castigo ejemplar.',
    wrongReasons: [
      'la obra condena explícitamente las burlas contra Tisbea y Aminta junto con las ofensas cortesanas.',
      'las víctimas dependen de la restitución real del honor precisamente por la desigualdad patriarcal.',
      'el desenlace condenatorio en el infierno confiere a la pieza grave peso moral y teológico.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En las redondillas "Hombres necios que acusáis" de Sor Juana Inés de la Cruz, ¿cómo utiliza el **quiasmo** y la **antítesis** (ej. "queréis con presunción necia / hallar a la que buscáis / para pretendida, Thais, / y en la posesión, Lucrecia")?',
    answer: 'Desnuda la contradicción lógica del doble rasero patriarcal con rigor silogístico barroco',
    distractors: [
      'Elogia la coherencia ética masculina al exigir conductas opuestas a la misma mujer',
      'Abandona el ingenio retórico barroco en favor de una descripción paisajística romántica',
      'Culpa exclusivamente a las mujeres novohispanas por toda tentación moral de la corte',
    ],
    rationale: 'Contraponiendo figuras clásicas opuestas (Thais, cortesana; Lucrecia, matrona casta) en redondillas octosílabas simétricas, Sor Juana desmonta racionalmente la hipocresía masculina que provoca aquello mismo que condena.',
    wrongReasons: [
      'la alusión antitética denuncia precisamente lo absurdo e imposible de exigir ambas conductas a la vez.',
      'la redondilla es un modelo cumbre de agudeza intelectual barroca, no de paisajismo romántico.',
      'Sor Juana invierte la acusación tradicional señalando la responsabilidad directa de quienes "ocasionan lo mismo que culpan".',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Por qué la figura histórica de Sor Juana Inés de la Cruz en la Nueva España virreinal ilustra con fuerza el tema "La construcción del género" y "La dualidad del ser"?',
    answer: 'Eligió el convento como único espacio viable para ejercer el estudio filosófico y la escritura',
    distractors: [
      'Pudo matricularse libremente como catedrática oficial en la Universidad Real de México',
      'Renunció desde niña a leer libros científicos para dedicarse solo a la política militar',
      'Escribió exclusivamente en inglés dentro de las colonias británicas del norte',
    ],
    rationale: 'Ante las restricciones coloniales que vedaban a las mujeres la universidad y la vida intelectual secular, el claustro jerónimo ofreció a Sor Juana celda, biblioteca y voz poética, aunque bajo constante escrutinio eclesiástico.',
    wrongReasons: [
      'las universidades virreinales del siglo XVII excluían a las mujeres de cátedras y grados académicos.',
      'Sor Juana reunió una de las bibliotecas científicas y humanísticas más ricas de América.',
      'escribió su obra maestra en español y latín —e incluso villancicos con náhuatl— en la Ciudad de México.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: '¿Qué distingue estilísticamente al **culteranismo** (Góngora) frente al **conceptismo** (Quevedo) dentro de la poesía barroca del siglo XVII?',
    answer: 'Culteranismo privilegia hipérbaton, cultismos y belleza sensorial; conceptismo condensa paradojas e ingenio',
    distractors: [
      'Culteranismo prohíbe toda alusión mitológica, mientras conceptismo usa solo mitos griegos',
      'Culteranismo escribe exclusivamente novelas picarescas; conceptismo solo compone teatro musical',
      'Ambas corrientes rechazan la dificultad intelectual buscando sencillez coloquial transparente',
    ],
    rationale: 'Aunque comparten el desengaño y la complejidad barrocos, el culteranismo embellece la forma mediante sintaxis latinizante y metáforas sensoriales, mientras el conceptismo agudiza el sentido mediante juegos de palabras, antítesis y paradojas.',
    wrongReasons: [
      'la mitología grecolatina es precisamente un pilar del léxico culto gongorino.',
      'tanto Góngora como Quevedo cultivaron intensamente el soneto y la poesía lírica barroca.',
      'las dos estéticas buscan admiración intelectual ("agudeza") alejándose de la llaneza renacentista.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al comparar el **claroscuro tenebrista** de la pintura barroca española con los sonetos de Góngora y Quevedo para el FRQ 2 (Texto y Arte), ¿qué rasgo estético profundo comparten?',
    answer: 'Contrastes violentos de luz y sombra que dramatizan el desengaño y la fugacidad vital',
    distractors: [
      'Simetría serena, colores pastel uniformes y optimismo racional propio de la Ilustración',
      'Abstracción geométrica cubista propia de las vanguardias parisinas de 1915',
      'Rechazo absoluto del dinamismo emocional y de los símbolos de vanitas mortuoria',
    ],
    rationale: 'Tanto el claroscuro pictórico (Velázquez, Ribera, Valdés Leal) como las antítesis verbales del Barroco (oro/polvo, luz/sombra) expresan la tensión dramática entre apariencia esplendorosa y caducidad mortal.',
    wrongReasons: [
      'la armonía luminosa contenida caracteriza al Renacimiento o al Neoclasicismo, no al tenebrismo barroco.',
      'el cubismo vanguardista pertenece al siglo XX, tres siglos después del Barroco español.',
      'los emblemas de *vanitas* (calaveras, relojes, flores marchitas) son centrales en el arte barroco.',
    ],
  },

  // ==================== UNIT 4: ROMANTICISMO, REALISMO Y NATURALISMO (+9: 4.1=2, 4.2=3, 4.3=2, 4.4=2) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "En una tempestad" de José María Heredia, ¿cómo funciona la tormenta tropical como símbolo típico de la estética romántica hispanoamericana?',
    answer: 'Proyecta la pasión sublime del yo lírico y el anhelo indómito de libertad política',
    distractors: [
      'Sirve como registro meteorológico desapasionado destinado a capitanes mercantes',
      'Defiende la obediencia tranquila al orden colonial español como refugio ideal',
      'Ridiculiza la naturaleza americana considerándola inferior a los jardines neoclásicos',
    ],
    rationale: 'La naturaleza desencadenada encarna la subjetividad exaltada del poeta desterrado cubano: frente a la pequeñez humana y la tiranía, el huracán despierta asombro sublime y comunión espiritual con la libertad.',
    wrongReasons: [
      'el poema emplea apóstrofes apasionados y exclamaciones líricas, nunca lenguaje meteorológico frío.',
      'Heredia escribe desde el exilio independentista oponiéndose al absolutismo colonial.',
      'lejos de despreciarla, el hablante exalta la grandiosidad temible del paisaje americano.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la Rima LIII de Gustavo Adolfo Bécquer ("Volverán las oscuras golondrinas"), ¿qué efecto produce el paralelismo anafórico que se quiebra en las estrofas finales ("pero aquéllas... ¡ésas no volverán!")?',
    answer: 'Contrasta los ciclos renovables de la naturaleza con la pérdida irreversible del amor vivido',
    distractors: [
      'Asegura que el amor perdido regresará idéntico cada primavera como las aves migratorias',
      'Introduce una denuncia naturalista sobre las condiciones laborales en fábricas urbanas',
      'Emplea una sátira burlesca contra las aves que anidan en los balcones españoles',
    ],
    rationale: 'La estructura simétrica de Bécquer —sencillez intimista posromántica, versos asonantes y gradación emocional— subraya que la naturaleza repite sus ciclos mientras la experiencia amorosa irrepetible muere para siempre.',
    wrongReasons: [
      'la ruptura adversativa ("pero aquéllas... ¡ésas no volverán!") niega rotundamente ese retorno.',
      'Bécquer cultiva el lirismo intimista romántico, ajeno a la denuncia obrera naturalista.',
      'las golondrinas y madreselvas son símbolos melancólicos tiernos, nunca objeto de sátira burlesca.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la narrativa realista del siglo XIX (como los relatos psicológicos de Emilia Pardo Bazán), ¿qué recurso narrativo permite exponer las contradicciones internas de un personaje sin abandonar la verosimilitud?',
    answer: 'Narrador en tercera persona con estilo indirecto libre que filtra pensamientos y prejuicios',
    distractors: [
      'Intervención de dioses mitológicos grecolatinos resolviendo el conflicto doméstico',
      'Fragmentación temporal laberíntica donde los personajes viajan en sueños mágicos',
      'Versificación medieval en cuaderna vía con moraleja explícita en latín',
    ],
    rationale: 'El Realismo privilegia la observación minuciosa de costumbres y psicología; el estilo indirecto libre deja entrever los autoengaños sociales y morales de los personajes con gran sutileza crítica.',
    wrongReasons: [
      'el Realismo rechaza intervenciones sobrenaturales o mitológicas en favor de la causalidad verosímil.',
      'los laberintos oníricos pertenecen al Boom latinoamericano del siglo XX, no al Realismo decimonónico.',
      'la cuaderna vía pertenece al mester de clerecía medieval del siglo XIII, no a la novela realista.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En "Las medias rojas" de Emilia Pardo Bazán, ¿qué simbolizan las medias rojas que compra Ildara dentro de la tensión rural gallega de finales del siglo XIX?',
    answer: 'El anhelo juvenil de emancipación femenina y migración frustrado por la violencia patriarcal',
    distractors: [
      'La aceptación sumisa del aislamiento campesino y del trabajo agrícola perpetuo',
      'Un uniforme militar europeo usado durante las guerras napoleónicas de 1808',
      'La riqueza aristocrática hereditaria de una familia noble de Madrid',
    ],
    rationale: 'El color rojo —belleza, deseo de una vida mejor en América— choca brutalmente con el control egoísta de tío Clodio, cuya agresión desfigura a Ildara y sella su destino determinista en la aldea.',
    wrongReasons: [
      'las medias encarnan precisamente el deseo de escapar de la pobreza y del dominio paterno.',
      'el relato transcurre en una aldea gallega humilde sin vinculación alguna con uniformes militares.',
      'Ildara y su padre viven en precariedad campesina, totalmente alejados de la aristocracia madrileña.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué detalle final en "Las medias rojas" confirma el peso del **determinismo socioeconómico** sobre el futuro de Ildara tras la paliza paterna?',
    answer: 'El golpe le daña un ojo y dientes, cerrándole el requisito físico para emigrar en barco',
    distractors: [
      'El padre se arrepiente de inmediato y le paga el billete en primera clase hacia América',
      'El médico del pueblo financia una beca universitaria para que Ildara estudie en París',
      'Ildara hereda inesperadamente un palacio urbano que resuelve toda su pobreza',
    ],
    rationale: 'Pardo Bazán evita cualquier consuelo sentimental: la mutilación física impide pasar la inspección sanitaria emigratoria, atrapando a Ildara en el hogar miserable donde el padre necesita su trabajo gratuito.',
    wrongReasons: [
      'tío Clodio actúa precisamente por egoísmo material para impedir que su hija se marche.',
      'no existe ninguna beca ni intervención salvadora que revierta la tragedia de la protagonista.',
      'el desenlace naturalista rechaza golpes de suerte melodramáticos y deja intacta la opresión.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "El hijo" y la tradición realista-naturalista, o en el cuento minero de denuncia social del siglo XIX, ¿qué distingue al **Naturalismo** respecto del Realismo tradicional?',
    answer: 'Enfatiza el determinismo del medio, la herencia y la miseria cruda con mirada cuasi científica',
    distractors: [
      'Idealiza la vida rural como paraíso armonioso libre de enfermedad o conflicto laboral',
      'Reemplaza toda observación material por fantasías caballerescas ambientadas en bosques encantados',
      'Evita describir la pobreza urbana porque considera indigno retratar clases trabajadoras',
    ],
    rationale: 'Inspirado en Émile Zola, el Naturalismo acentúa cómo la pobreza estructural, el entorno físico y los condicionamientos biológicos restringen implacablemente el libre albedrío de los personajes marginados.',
    wrongReasons: [
      'la idealización bucólica pertenece a la égloga renacentista, lo opuesto a la crudeza naturalista.',
      'el Naturalismo examina fuerzas materiales y sociales concretas, nunca magia caballeresca.',
      'justamente los obreros, mineros y campesinos pobres ocupan el centro de la denuncia naturalista.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Cuando un narrador naturalista emplea **animalización** (comparando a trabajadores explotados o a un agresor brutal con bestias de carga o fieras), ¿qué efecto ideológico busca provocar en el lector?',
    answer: 'Denuncia cómo la miseria y la violencia sistémica deshumanizan al individuo',
    distractors: [
      'Demuestra que la novela es una fábula infantil alegre protagonizada por animales parlantes',
      'Celebración humorística de la vida laboral en minas y talleres industriales sin peligros',
      'Elogio lírico de la delicadeza cortesana heredada del soneto petrarquista',
    ],
    rationale: 'La animalización naturalista no degrada caprichosamente al personaje: visibiliza la deshumanización provocada por condiciones laborales inhumanas, ignorancia impuesta y brutalidad doméstica.',
    wrongReasons: [
      'las metáforas zoomórficas del Naturalismo son sombrías y críticas, no fábulas infantiles alegres.',
      'el recurso acusa la explotación y el sufrimiento obrero en lugar de celebrarlos con humor.',
      'la crudeza sensorial naturalista rompe radicalmente con el refinamiento cortesano petrarquista.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el ensayo "Nuestra América" (1891) de José Martí, ¿contra qué doble peligro advierte el autor a las jóvenes repúblicas hispanoamericanas?',
    answer: 'La imitación servil de modelos extranjeros y la amenaza expansionista del "gigante de las siete leguas"',
    distractors: [
      'El exceso de escuelas rurales indígenas y el estudio de la historia propia continental',
      'La unión solidaria de los pueblos latinoamericanos frente a presiones comerciales externas',
      'El uso del ensayo periodístico para debatir identidad cívica y soberanía nacional',
    ],
    rationale: 'Martí exhorta a gobernar desde el conocimiento real del "hombre natural" americano ("injértese en nuestras repúblicas el mundo; pero el tronco ha de ser el de nuestras repúblicas") y a unirse ante el imperialismo.',
    wrongReasons: [
      'Martí defiende precisamente conocer la historia americana y dignificar a los pueblos indígenas y mestizos.',
      'la unidad solidaria continental es el remedio central que propone el ensayo, no un peligro.',
      'Martí utiliza magistralmente la prensa y el ensayo poético-político como herramientas de conciencia cívica.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En "Nuestra América", ¿qué significa la célebre metáfora botánica de Martí: "Injértese en nuestras repúblicas el mundo; pero el tronco ha de ser el de nuestras repúblicas"?',
    answer: 'Incorporar aportes universales valiosos sin perder la raíz cultural e histórica propia americana',
    distractors: [
      'Cerrar por completo las fronteras culturales prohibiendo traducir cualquier libro europeo',
      'Arrancar toda tradición indígena local para copiar constituciones extranjeras al pie de la letra',
      'Reducir la economía americana exclusivamente al cultivo de árboles frutales de exportación',
    ],
    rationale: 'La metáfora del injerto sintetiza una modernidad autónoma: abrirse al saber mundial sin renunciar a las realidades autóctonas mestizas e indígenas que sostienen la identidad continental.',
    wrongReasons: [
      'el verbo "injértese el mundo" promueve el diálogo selectivo con el exterior, no el aislamiento cerrado.',
      'copiar constituciones ajenas sin raíz local es justo el error del "aldeano vanidoso" criticado por Martí.',
      'la imagen del tronco y el injerto es una metáfora política y cultural, no una receta agrícola literal.',
    ],
  },

  // ==================== UNIT 5: GENERACIÓN DEL 98 Y MODERNISMO (+10: 5.1=2, 5.2=2, 5.3=2, 5.4=2, 5.5=2) ====================
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el poema "A Roosevelt" (1904) de Rubén Darío, ¿qué función cumple el uso de **verso alejandrino**, **apóstrofe directo** ("Eres los Estados Unidos") y **símbolos bíblicos/mitológicos**?',
    answer: 'Opone la dignidad espiritual y cultural de la América hispana al poderío material imperial',
    distractors: [
      'Rinde homenaje incondicional a la intervención militar estadounidense en el Caribe',
      'Rechaza la sonoridad musical modernista para redactar un balance comercial en prosa',
      'Demuestra que el Modernismo se limitaba siempre a cisnes decorativos sin conciencia política',
    ],
    rationale: 'Darío despliega la retórica sonora del Modernismo tardío —apóstrofe profético, alusión a Nemrod, Alejandro y Netzahualcóyotl— para defender la vitalidad espiritual hispanoamericana ("que aún reza a Jesucristo y aún habla en español").',
    wrongReasons: [
      'el poema es una denuncia frontal contra la política del "Gran Garrote" y el expansionismo.',
      'combina versos alejandrinos, ritmo enfático y profusión simbólica genuinamente lírica.',
      '"A Roosevelt" refuta justamente el estereotipo de un Modernismo puramente evasivo o apolítico.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué vínculo temático profundo une el ensayo "Nuestra América" de José Martí (1891) con el poema "A Roosevelt" de Rubén Darío (1904) para un ensayo comparativo (FRQ 4)?',
    answer: 'Ambos forjan conciencia continental hispanoamericana frente al avance geopolítico estadounidense',
    distractors: [
      'Ambos textos pertenecen al teatro barroco español del siglo XVII centrado en la corte madrileña',
      'Los dos autores proponen adoptar el inglés como único idioma oficial de las escuelas americanas',
      'Ninguno de los dos textos emplea metáforas, símbolos históricos ni tono exhortativo',
    ],
    rationale: 'Pese a diferir en género (ensayo lírico-político frente a oda modernista), Martí y Darío comparten defensa de la soberanía cultural, orgullo por las raíces indígenas e hispánicas y denuncia del expansionismo.',
    wrongReasons: [
      'ambos son textos hispanoamericanos de entresiglos (1891 y 1904), no dramaturgia barroca peninsular.',
      'los dos reivindican con orgullo la lengua española y las culturas propias de América Latina.',
      'tanto Martí como Darío despliegan metáforas monumentales y apóstrofes políticos intensos.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En *San Manuel Bueno, mártir* de Miguel de Unamuno, ¿qué paradoja trágica define la fe y el ministerio pastoral de don Manuel en Valverde de Lucerna?',
    answer: 'Pierde la certeza íntima de la inmortalidad pero consuela incansablemente la fe de su pueblo',
    distractors: [
      'Predica el ateísmo abierto desde el púlpito exigiendo cerrar la iglesia parroquial',
      'Abandona la aldea para buscar fortuna comercial en las colonias tras el desastre de 1898',
      'Mantiene una fe dogmática sin la menor duda filosófica ni angustia interior',
    ],
    rationale: 'Don Manuel encarna la agonía existencial unamuniana y "La dualidad del ser": su martirio consiste en callar su propia incredulidad dolorosa para proteger la paz comunitaria y la ilusión consoladora de los aldeanos.',
    wrongReasons: [
      'don Manuel evita escandalizar al pueblo; guarda su secreto únicamente con Ángela y Lázaro.',
      'rechaza cargos urbanos para consagrar toda su vida servicial a los vecinos humildes de la aldea.',
      'su conflicto esencial nace precisamente de la lucha desgarradora entre razón escéptica y sed de eternidad.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En *San Manuel Bueno, mártir*, ¿qué simbolismo paralelo articulan la **montaña** y el **lago** de Valverde de Lucerna (junto a la leyenda de la villa sumergida)?',
    answer: 'La montaña evoca firmeza pública visible; el lago encarna el abismo secreto de la duda',
    distractors: [
      'Representan únicamente datos geológicos sobre minería hidroeléctrica del norte de España',
      'Simbolizan la superioridad industrial de las capitales europeas sobre los pueblos rurales',
      'Sirven como escenario cómico picaresco donde los personajes esconden monedas robadas',
    ],
    rationale: 'El paisaje funciona como espejo espiritual de don Manuel: erguido como la montaña ante los feligreses, pero atraído interiormente por la sima silenciosa del lago y las campanas sumergidas de la fe perdida.',
    wrongReasons: [
      'Unamuno carga el paisaje de densidad simbólica y filosófica, nunca de tecnicismo hidroeléctrico.',
      'Valverde de Lucerna encarna la intrahistoria rural reflexiva, no el triunfo industrial urbano.',
      'el tono de la *nivola* es profundamente trágico y metafísico, ajeno a la comicidad picaresca.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "He andado muchos caminos" de Antonio Machado, ¿cómo utiliza el poeta la metáfora del **camino** y el contraste entre "mala gente que camina y va apestando la tierra" y las "buenas gentes" laboriosas?',
    answer: 'Explora la búsqueda ética y espiritual diferenciando solidaridad humilde de egoísmo soberbio',
    distractors: [
      'Describe una guía turística detallada de carreteras asfaltadas por Andalucía',
      'Rechaza el contacto humano para exaltar la conquista militar imperial del siglo XVI',
      'Emplea una sátira barroca culterana llena de latinismos incomprensibles',
    ],
    rationale: 'Con sobriedad lírica propia de la Generación del 98, Machado convierte el caminar en símbolo existencial del vivir, contrastando a los soberbios que "cuando llegan a una fiesta" desprecian a los demás con quienes trabajan y sueñan en paz.',
    wrongReasons: [
      'los caminos machadianos son símbolos filosóficos de experiencia vital, nunca mapas turísticos.',
      'la voz poética valora la humildad solidaria y la paz cotidiana, lejos de toda épica guerrera.',
      'Machado destaca por la depuración simbólica y la sencillez meditativa frente al recargamiento barroco.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'understand',
    prompt: '¿Qué acontecimiento histórico de 1898 catalizó la reflexión crítica sobre la identidad nacional, la "intrahistoria" y el paisaje castellano en la Generación del 98?',
    answer: 'La pérdida de Cuba, Puerto Rico y Filipinas que cerró definitivamente el imperio colonial español',
    distractors: [
      'La llegada de Cristóbal Colón al Caribe en 1492 iniciando el siglo XVI',
      'La promulgación de la Constitución democrática española de 1978 tras el franquismo',
      'La fundación de la Real Academia Española a comienzos del siglo XVIII',
    ],
    rationale: 'El "Desastre del 98" provocó una profunda crisis intelectual y moral en escritores como Unamuno, Machado, Azorín y Baroja, quienes buscaron en el paisaje sobrio y la vida anónima ("intrahistoria") el alma auténtica de España.',
    wrongReasons: [
      '1492 marca el inicio del imperio ultramarino, cuatro siglos antes de la crisis finisecular de 1898.',
      'la transición democrática de 1978 corresponde a la España contemporánea de la Unidad 8.',
      'la fundación ilustrada de la RAE (1713) ocurrió casi dos siglos antes de la Generación del 98.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el cuento "El hijo" de Horacio Quiroga, ¿cómo intensifica el **narrador omnisciente selectivo** (pegado a la conciencia del padre) la tensión psicológica del desenlace?',
    answer: 'Hace compartir al lector la ilusión alucinatoria del reencuentro antes de revelar la muerte real',
    distractors: [
      'Anuncia en la primera línea exacta cómo y cuándo morirá el niño para eliminar el suspenso',
      'Adopta un tono satírico risueño que resta gravedad al accidente en la selva misionera',
      'Explica mediante notas médicas forenses cada etapa del accidente desde el inicio del relato',
    ],
    rationale: 'Quiroga focaliza la percepción febril del padre —el calor solar al mediodía, el silbido, la sonrisa ilusoria del niño regresando— para que el giro final ("sonríe de felicidad... su hijo yace muerto") golpee con devastadora ironía trágica.',
    wrongReasons: [
      'el relato dosifica indicios inquietantes sin revelar el desenlace fatal hasta las líneas finales.',
      'el ambiente de "El hijo" es opresivo, tierno y profundamente trágico, nunca satírico.',
      'la fuerza del cuento reside en la subjetividad angustiada del padre, no en un informe forense frío.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En "El hijo" de Quiroga, ¿qué rol simbólico desempeña el **ambiente selvático de Misiones** (el calor sofocante, el monte espeso, el alambrado) respecto al tema "El tiempo y el espacio"?',
    answer: 'Actúa como fuerza natural indiferente y amenazante que desborda la fragilidad humana',
    distractors: [
      'Funciona como jardín bucólico protegido donde ningún peligro natural puede ocurrir',
      'Representa un salón urbano modernista adornado con cisnes de mármol y salones de baile',
      'Queda totalmente ausente del relato porque toda la acción ocurre dentro de un aula escolar',
    ],
    rationale: 'Fiel a su poética de la frontera vital, Quiroga convierte la naturaleza americana —luz cegadora, selva hostil, silencio roto por un disparo ambiguo— en protagonista implacable frente al amor paterno impotente.',
    wrongReasons: [
      'la naturaleza quiroguiana es severa e impredecible, en las antípodas del *locus amoenus* bucólico.',
      'el relato transcurre en la selva subtropical rural de Misiones, lejos de salones burgueses.',
      'el monte, el sol del mediodía y el alambrado vertebran física y simbólicamente todo el suspenso.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué contraste estético fundamental ayuda a distinguir al **Modernismo hispanoamericano** frente a la **Generación del 98** española pese a coincidir cronológicamente alrededor de 1900?',
    answer: 'El Modernismo exalta musicalidad sensorial y cosmopolitismo; el 98 prefiere sobriedad reflexiva e introspección nacional',
    distractors: [
      'El Modernismo prohíbe la poesía lírica mientras la Generación del 98 escribe solo comedias musicales',
      'El Modernismo surgió en la Edad Media peninsular y el 98 apareció tras la Segunda Guerra Mundial',
      'Ambos movimientos rechazaban toda preocupación filosófica, estética o identitaria',
    ],
    rationale: 'Aunque mantuvieron diálogo fecundo (como el Machado temprano), el Modernismo de Darío renovó la métrica y el lujo simbólico cosmopolita, mientras la Generación del 98 ahondó con estilo austero en la crisis existencial e histórica española.',
    wrongReasons: [
      'el Modernismo revolucionó precisamente la poesía en lengua española, y el 98 brilló en ensayo, poesía y nivola.',
      'ambos florecieron en el cambio del siglo XIX al XX (c. 1888–1915), no en la Edad Media ni en 1945.',
      'la búsqueda estética e identitaria define el núcleo vital de ambos movimientos.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la nota final ("epílogo") de *San Manuel Bueno, mártir*, ¿por qué aparece el propio Miguel de Unamuno comentando el manuscrito de Ángela Carballino?',
    answer: 'Difumina la frontera entre ficción y realidad en clave metaficcional heredera de Cervantes',
    distractors: [
      'Demuestra que Ángela Carballino fue una periodista histórica que entrevistó a Unamuno en radio',
      'Niega cualquier parecido entre el conflicto de don Manuel y las novelas de Cervantes',
      'Sustituye la narración íntima por una tabla estadística de demografía rural española',
    ],
    rationale: 'Al presentarse como editor de la memoria escrita por Ángela y evocar explícitamente el manuscrito cervantino, Unamuno convierte la lectura en experiencia metaficcional sobre fe, autoría e inmortalidad literaria.',
    wrongReasons: [
      'Ángela Carballino es un personaje de ficción creado por Unamuno, no una periodista radial real.',
      'el epílogo dialoga conscientemente con la tradición metaficcional de *Don Quijote*.',
      'el cierre mantiene tono filosófico y literario, nunca análisis demográfico estadístico.',
    ],
  },

  // ==================== UNIT 6: TEATRO Y POESÍA DEL SIGLO XX (+11: 6.1=2, 6.2=2, 6.3=2, 6.4=2, 6.5=3) ====================
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En *La casa de Bernarda Alba* (1936) de Federico García Lorca, ¿qué dualidad simbólica estructuran el **blanco encalado de las paredes** y el **luto negro riguroso** desde el Acto I?',
    answer: 'Enfrentan la obsesión por la pureza aparente con el encierro mortífero y el deseo reprimido',
    distractors: [
      'Reflejan la alegría festiva de una boda moderna celebrada con plena libertad juvenil',
      'Indican simplemente que la familia Alba carece de muebles o cortinas por pobreza extrema',
      'Reproducen la estética cubista abstracta sin relación con el honor rural andaluz',
    ],
    rationale: 'Lorca especifica en las acotaciones paredes blanquísimas que progresivamente se oscurecen ("habitación blanca... muros gruesos") frente a los vestidos negros de ocho años de luto, dramatizando opresión y vitalidad sofocada.',
    wrongReasons: [
      'el luto dictatorial de Bernarda prohíbe precisamente el contacto exterior y el amor libre.',
      'la familia posee tierras y posición acomodada; la austeridad visual obedece al rigor represivo de Bernarda.',
      'el blanco y negro condensan la moral rígida del honor rural andaluz, no abstracción cubista.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT1', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: '¿Qué papel simbólico cumple el **bastón de Bernarda Alba** y el momento en que Adela lo parte en dos en el Acto III?',
    answer: 'Encarna la autoridad tiránica patriarcal; quebrarlo marca la rebelión máxima antes de la tragedia',
    distractors: [
      'Sirve únicamente como apoyo ortopédico sin significado dramático para el conflicto familiar',
      'Representa el cariño materno indulgente que otorga plena autonomía a las cinco hijas',
      'Anticipa un desenlace cómico donde Bernarda renuncia voluntariamente al control de la casa',
    ],
    rationale: 'El bastón —símbolo fálico de mando impuesto por una matriarca que reproduce el patriarcado— se quiebra cuando Adela proclama "¡Aquí se acabaron las voces de presidio!", acelerando el clímax trágico.',
    wrongReasons: [
      'Lorca convierte el bastón golpeando el suelo en leitmotiv escénico de poder despótico, no mero utensilio médico.',
      'Bernarda gobierna mediante silencio forzado, encierro y jerarquía implacable, nunca indulgencia.',
      'tras la muerte de Adela, Bernarda reafirma su tiranía exigiendo de nuevo "¡Silencio!" y negando la realidad.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En *El hombre que se convirtió en perro* de Osvaldo Dragún, ¿por qué la transformación gradual del protagonista en perro guardián encarna la crítica del teatro hispanoamericano del absurdo?',
    answer: 'Exagera grotescamente la precariedad económica para denunciar cómo el sistema deshumaniza al obrero',
    distractors: [
      'Explica un fenómeno veterinario literal sin relación con el desempleo ni la pobreza urbana',
      'Celebra la obediencia absoluta al patrón como el camino ideal hacia la felicidad familiar',
      'Imita fielmente la comedia de capa y espada barroca ambientada en palacios del siglo XVII',
    ],
    rationale: 'Mediante humor negro, distanciamiento escénico y alegoría absurda, Dragún muestra que la necesidad extrema de sobrevivir obliga al trabajador a renunciar a su dignidad humana hasta perder incluso el lenguaje.',
    wrongReasons: [
      'la metamorfosis es una poderosa metáfora social sobre la alienación laboral, no un tratado veterinario.',
      'la obra condena con amarga ironía la humillación impuesta por la precariedad salarial.',
      'su estructura ágil con actores narradores pertenece al teatro experimental latinoamericano del siglo XX.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En *El hombre que se convirtió en perro*, ¿qué efecto dramático genera que los actores hablen directamente al público y alternen múltiples papeles sin escenografía realista pesada?',
    answer: 'Crea distanciamiento crítico invitando al espectador a juzgar las causas sociales de la tragedia',
    distractors: [
      'Sumergir al público en una ilusión escapista que le haga olvidar toda injusticia laboral',
      'Impedir que los espectadores entiendan quién sufre el desempleo en la historia',
      'Cumplir estrictamente las tres unidades clásicas de la tragedia griega antigua',
    ],
    rationale: 'El recurso metateatral de influencia brechtiana rompe la cuarta pared: al evidenciar el juego escénico y apelar al público ("¿qué habrían hecho ustedes?"), transforma la risa incómoda en conciencia cívica.',
    wrongReasons: [
      'el teatro épico-absurdo busca despertar reflexión social activa, lo contrario del escapismo pasivo.',
      'los cambios rápidos de rol clarifican las estructuras de poder entre patrón, esposa y trabajador.',
      'el relato abarca meses y múltiples espacios urbanos rompiendo libremente las unidades clásicas.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Walking Around" (1935) de Pablo Neruda, ¿qué logra la **enumeración caótica** surrealista ("peluquerías... establecimientos... pájaros de color de azufre... horribles intestinos")?',
    answer: 'Expresa alienación existencial y asfixia ante la rutina burocrática de la metrópoli moderna',
    distractors: [
      'Elogia el orden armónico y la alegría comercial de las oficinas y tiendas urbanas',
      'Sigue la métrica fija del soneto petrarquista para cantar un paisaje pastoril sereno',
      'Propone un programa político optimista basado en el crecimiento industrial ilimitado',
    ],
    rationale: 'Con imágenes oníricas disonantes y verso libre vanguardista, Neruda materializa el hastío radical ("Sucede que me canso de ser hombre") frente a un mundo moderno mecanizado y grotesco.',
    wrongReasons: [
      'las sastrerías, cines y oficinas aparecen como espacios opresivos que provocan náusea existencial.',
      '"Walking Around" rompe toda rima fija usando verso libre y estética surrealista del siglo XX.',
      'el hablante rechaza la deshumanización moderna en lugar de aplaudir la expansión industrial.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Balada de los dos abuelos" de Nicolás Guillén, ¿cómo utiliza el ritmo afrocubano (jitanjáfora, repetición rítmica y paralelismo) para redefinir la identidad caribeña?',
    answer: 'Reconoce el dolor esclavista colonial y abraza en igualdad las raíces africana y española',
    distractors: [
      'Borra por completo la herencia africana para exaltar únicamente al conquistador europeo',
      'Ignora la violencia histórica de la trata transatlántica presentando un pasado sin conflictos',
      'Adopta un tono elitista culterano desvinculado de la musicalidad popular del Caribe',
    ],
    rationale: 'Uniendo a Federico (el abuelo blanco) y a Facundo (el abuelo negro) en un abrazo final rítmico ("¡Sueñan, lloran, cantan!"), Guillén reivindica el mestizaje afrocubano sin ocultar el trauma colonial.',
    wrongReasons: [
      'el poema dignifica frontalmente al abuelo negro y su memoria ancestral junto al abuelo español.',
      'imágenes como "látigo", "galeón" y "lanza con punta de hueso" nombran sin velos el dolor colonial.',
      'Guillén incorpora deliberadamente el pulso sonoro del son cubano y la oralidad afroantillana.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Peso ancestral" de Alfonsina Storni, ¿qué significa la imagen final del "veneno" contenido en una sola lágrima masculina reprimida durante siglos?',
    answer: 'Critica el mandato machista que prohíbe al hombre llorar y envenena las relaciones afectivas',
    distractors: [
      'Celebra la frialdad emocional masculina como virtud heredada que debe preservarse intacta',
      'Relata un envenenamiento criminal policíaco ocurrido en un banquete colonial',
      'Niega que las normas culturales de género afecten el sufrimiento emocional humano',
    ],
    rationale: 'Al oír "tú me dijiste: no lloró mi padre", la voz poética subvierte el orgullo estoico patriarcal revelando que la represión afectiva heredada de generación en generación termina lastimando a hombres y mujeres por igual.',
    wrongReasons: [
      'Storni cuestiona frontalmente la dureza emocional impuesta por la tradición patriarcal.',
      'la "copa" y el "veneno" son metáforas afectivas de dolor reprimido, no un relato policíaco literal.',
      'todo el poema muestra cómo el mandato de género modela y hiere la vida íntima.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En "A Julia de Burgos", ¿cómo estructura Julia de Burgos el desdoblamiento entre la voz poética rebelde ("yo") y la figura social sumisa ("tú, Julia de Burgos")?',
    answer: 'Opone la mujer auténtica libre a la muñeca convencional moldeada por la hipocresía burguesa',
    distractors: [
      'Dialoga con una hermana gemela biológica que reside en otra isla del Caribe',
      'Elogia la obediencia social pasiva condenando a las mujeres que escriben poesía',
      'Evita la antítesis y el apóstrofe para componer una crónica objetiva en tercera persona',
    ],
    rationale: 'A través de antítesis cortantes ("Tú eres fría muñeca de mentira social / y yo, viril destello de la humana verdad"), Burgos desgarra la máscara impuesta por el patriarcado y reclama soberanía creativa.',
    wrongReasons: [
      'no se trata de dos hermanas biológicas sino del desdoblamiento interior de la propia poeta.',
      'el poema rechaza con vehemencia el conformismo doméstico para reivindicar la voz poética libre.',
      'el apóstrofe directo ("tú" frente a "yo") y la antítesis vertebran cada estrofa del poema.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: '¿Qué diferencia formal clave separa el **verso libre** vanguardista del siglo XX (como "Walking Around") de la versificación clásica española (como el soneto o el romance)?',
    answer: 'Prescinde de rima fija y medida silábica uniforme, creando ritmo por imágenes y anáforas',
    distractors: [
      'Exige estrictamente catorce versos endecasílabos con rima consonante ABBA ABBA',
      'Prohíbe cualquier metáfora, reiteración sintáctica o imagen sensorial evocadora',
      'Obliga a dividir siempre el poema en versos octosílabos con rima asonante en los pares',
    ],
    rationale: 'El verso libre rompe la camisa de fuerza métrica tradicional sin renunciar a la musicalidad: construye cadencia interna mediante paralelismos, anáforas, pausas versales y encabalgamientos expresivos.',
    wrongReasons: [
      'catorce endecasílabos con esquema ABBA ABBA definen el soneto clásico, no el verso libre.',
      'la poesía vanguardista en verso libre potencia al máximo la metáfora audaz y la sinestesia.',
      'octosílabos con rima asonante en versos pares caracterizan al romance tradicional.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Por qué las **acotaciones escénicas** detalladas en *La casa de Bernarda Alba* (luz, color de muros, sonidos de campanas, silencio) son indispensables al analizar el drama como texto literario?',
    answer: 'Codifican símbolos visuales y sonoros que intensifican la opresión más allá del diálogo hablado',
    distractors: [
      'Funcionan solo como notas privadas del impresor que carecen de valor interpretativo',
      'Reemplazan por completo las intervenciones orales de Bernarda, Poncia y las hijas',
      'Describen el vestuario festivo barroco requerido por el corral de comedias del siglo XVII',
    ],
    rationale: 'Lorca concibe el teatro como poesía escénica total: los sonidos fuera de escena (segadores, campanas fúnebres, golpe del caballo garañón) enfrentan el deseo vital exterior con la clausura sofocante interior.',
    wrongReasons: [
      'en Lorca las acotaciones encierran claves simbólicas esenciales para todo análisis dramático.',
      'las acotaciones dialogan con réplicas cortantes y silencios dramáticos, sin suprimir el diálogo.',
      'la obra pertenece a la tragedia rural andaluza de 1936, no al vestuario palaciego del siglo XVII.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el análisis poético de textos del siglo XX (como Lorca, Neruda o Morejón), ¿qué recurso estilístico opera cuando el poeta mezcla sensaciones de sentidos distintos (ej. "silencio amargo" o "luz chillona")?',
    answer: 'Sinestesia, fundiendo percepciones sensoriales diversas para intensificar el tono emotivo',
    distractors: [
      'Polisíndeton, repitiendo la conjunción "y" al comienzo de varios versos seguidos',
      'Hipérbaton, invirtiendo el orden sintáctico gramatical a imitación del latín clásico',
      'Anadiplosis, repitiendo la última palabra de un verso al inicio del verso inmediato',
    ],
    rationale: 'La sinestesia cruza campos sensoriales (oído + gusto en "silencio amargo", vista + oído en "luz chillona") para generar imágenes poéticas densas de fuerte carga afectiva.',
    wrongReasons: [
      'el polisíndeton multiplica conjunciones coordinantes, no percepciones sensoriales cruzadas.',
      'el hipérbaton altera el orden sintáctico de las palabras sin fusionar sentidos físicos.',
      'la anadiplosis es un recurso de repetición léxica encadenada entre final y comienzo de verso.',
    ],
  },

  // ==================== UNIT 7: EL BOOM LATINOAMERICANO (+11: 7.1=2, 7.2=2, 7.3=2, 7.4=2, 7.5=3) ====================
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "El Sur" de Jorge Luis Borges, ¿qué simbolizan los dos linajes opuestos de Juan Dahlmann —su abuelo pastor alemán Johannes Dahlmann y su abuelo criollo Francisco Flores muerto a lanza en la pampa?',
    answer: 'La dualidad cultural entre intelectualidad europea libresca y destino heroico criollo argentino',
    distractors: [
      'Una disputa comercial por tarifas aduaneras entre dos puertos europeos del siglo XVIII',
      'La indiferencia absoluta del protagonista hacia su propia genealogía e identidad argentina',
      'Un alegato naturalista demostrando que la lectura causa enfermedades hospitalarias',
    ],
    rationale: 'Dahlmann, bibliotecario urbano, elige románticamente su herencia criolla del Sur; esa escisión identitaria articula tanto "La dualidad del ser" como la tensión argentina entre civilización urbana y barbarie pampeana.',
    wrongReasons: [
      'los linajes simbolizan identidades culturales interiores, no disputas aduaneras comerciales.',
      'Dahlmann cultiva conscientemente el orgullo por su abuelo criollo y conserva una estancia en el Sur.',
      'la herida accidental en la escalera dispara el dilema entre realidad y sueño, no una tesis médica naturalista.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Al cruzar la avenida Rivadavia rumbo a la estación Constitución en "El Sur", ¿qué valor simbólico adquiere ese desplazamiento espacial dentro de la poética de Borges?',
    answer: 'Umbral mítico donde el espacio urbano moderno cede ante un pasado criollo atemporal',
    distractors: [
      'Indica únicamente el precio exacto del billete ferroviario en Buenos Aires hacia 1939',
      'Confirma sin ninguna ambigüedad que todo el viaje transcurre dentro de Europa',
      'Demuestra que Borges rechaza cualquier simbolismo espacial en sus narraciones breves',
    ],
    rationale: 'El narrador explicita que quien cruza Rivadavia "entra en un mundo más antiguo y más firme", fundiendo el espacio geográfico con el retroceso temporal y el umbral entre vigilia y sueño.',
    wrongReasons: [
      'la mención de Rivadavia marca un límite simbólico y temporal, no una tarifa de transporte.',
      'el trayecto ocurre íntegramente en la geografía simbólica de Buenos Aires y la pampa argentina.',
      'espacios umbrales, espejos y laberintos son pilares fundamentales de la narrativa borgiana.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "La noche boca arriba" de Julio Cortázar, ¿cómo trastoca el desenlace la jerarquía habitual entre el "mundo real" (el hospital moderno) y la "pesadilla" (la Guerra Florida azteca)?',
    answer: 'Invierte los planos revelando que el hospital moderno era el sueño del prisionero moteca',
    distractors: [
      'Confirma que el motociclista despierta sano en su casa y olvida la historia precolombina',
      'Explica científicamente que ambos mundos pertenecen a dos hermanos gemelos distintos',
      'Elimina lo fantástico resolviendo toda la trama mediante un juicio policial realista',
    ],
    rationale: 'Cortázar teje puentes sensoriales paralelos (el olor a pantano/hospital, la motocicleta/cacería, la lámpara/antorcha) hasta la revelación vertiginosa donde la realidad moderna se desvanece como sueño imposible.',
    wrongReasons: [
      'al final el protagonista no puede regresar al hospital: despierta definitivamente sobre la piedra sacrificial.',
      'no existen hermanos gemelos; es una sola conciencia escindida entre dos tiempos superpuestos.',
      'el giro final consolida justamente lo fantástico cortazariano y la ambigüedad ontológica.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En "Chac Mool" de Carlos Fuentes, ¿qué técnica narrativa utiliza la inserción del **diario íntimo de Filiberto** dentro del relato en primera persona de su amigo?',
    answer: 'Multiplica perspectivas y genera duda inquietante entre locura subjetiva y metamorfosis fantástica',
    distractors: [
      'Garantiza una explicación médica objetiva que descarta toda presencia sobrenatural',
      'Sustituye la ambientación del México contemporáneo por la España medieval del siglo XIV',
      'Convierte el relato en un poema lírico rimado sin personajes ni trama narrativa',
    ],
    rationale: 'El encuadre epistolar/diarístico enfrenta el escepticismo racional del amigo con la angustia creciente de Filiberto, culminando en el encuentro final con el "indio amarillo" en la puerta que ratifica lo insólito.',
    wrongReasons: [
      'la aparición del ser amarillo al cierre refuerza el misterio fantástico en lugar de dar explicación médica.',
      'el cuento opone el México urbano moderno con la persistencia mítica del pasado prehispánico.',
      '"Chac Mool" es un cuento fantástico en prosa que combina memoria del amigo y cuaderno de Filiberto.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "El ahogado más hermoso del mundo" de Gabriel García Márquez, ¿cómo opera el **realismo mágico** ante la aparición del cadáver descomunal de Esteban en la aldea costera?',
    answer: 'Presenta lo desmesurado con naturalidad cotidiana, transformando la ética y estética del pueblo',
    distractors: [
      'Provoca pánico científico inmediato que lleva a los aldeanos a encerrar el cuerpo en un laboratorio',
      'Trata la aparición de Esteban como una alucinación causada por fiebre hospitalaria',
      'Niega cualquier cambio comunitario manteniendo la aldea igual de árida y mezquina al final',
    ],
    rationale: 'Rasgo cardinal del realismo mágico: el narrador cuenta lo prodigioso (un ahogado más alto que cualquier hombre) con tono sereno y verosímil, desencadenando un renacimiento comunitario ("el pueblo de Esteban").',
    wrongReasons: [
      'en el realismo mágico lo maravilloso se acepta sin incredulidad científica ni intervención forense.',
      'no se trata de un sueño febril individual sino de un acontecimiento colectivo compartido.',
      'al despedir a Esteban, los habitantes deciden ensanchar puertas, pintar fachadas y plantar flores.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En "No oyes ladrar los perros" de Juan Rulfo, ¿cómo funciona la ausencia persistente del ladrido en la noche lunar mientras el padre carga a Ignacio herido hacia Tonaya?',
    answer: 'Encarna la incomunicación emocional, el desamparo rural y la muerte inminente del hijo',
    distractors: [
      'Celebra la prosperidad agrícola de Tonaya como ciudad iluminada y llena de médicos',
      'Introduce una digresión humorística sobre mascotas domésticas en el campo mexicano',
      'Confirma que Ignacio recupera fuerzas milagrosamente y corre solo hacia el pueblo',
    ],
    rationale: 'Con economía verbal austera, diálogo entrecortado y la luna roja como testigo implacable, Rulfo convierte el silencio final de Ignacio y el ladrido tardío en clímax desgarrador de deber paterno sin perdón.',
    wrongReasons: [
      'el paisaje rulfiano es árido, oscuro y desolado, reflejando abandono posrevolucionario.',
      'el tono de Rulfo es sombrío, tenso y trágico, desprovisto de humor ligero.',
      'al llegar finalmente al pueblo, Ignacio ya no responde ni oye los perros porque ha muerto sobre la espalda del padre.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Dos palabras" de Isabel Allende, ¿cómo subvierte Belisa Crepusculario las dinámicas tradicionales de poder frente al temido Coronel caudillo?',
    answer: 'Emplea el dominio autónomo de la palabra oral para transformar al caudillo desde el interior',
    distractors: [
      'Reúne un ejército armado más numeroso para derrotar al Coronel en combate directo',
      'Renuncia a su oficio de vendedora de palabras para someterse en silencio al caudillo',
      'Escapa hacia Europa abandonando definitivamente el lenguaje y la escritura',
    ],
    rationale: 'Belisa conquista independencia económica vendiendo palabras y, con dos vocablos secretos regalados, desarma la brutalidad militar del Coronel —ilustrando "La construcción del género" y el poder transformador del lenguaje.',
    wrongReasons: [
      'su fuerza no reside en armas bélicas sino en la potencia afectiva y simbólica del lenguaje.',
      'Belisa mantiene dignidad y agencia propia sin convertirse en subordinada pasiva.',
      'ella permanece arraigada en su territorio latinoamericano ejerciendo con orgullo su oficio verbal.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "La siesta del martes" de Gabriel García Márquez, ¿cómo defiende la madre pobre la dignidad moral de su hijo muerto frente al escrutinio del cura y del pueblo entero?',
    answer: 'Con sobriedad firme y silencio contenido rechaza la vergüenza social y exige llevarle flores',
    distractors: [
      'Pide disculpas llorando desconsoladamente y reniega públicamente de su propio hijo',
      'Amenaza violentamente al párroco para robar los fondos de la iglesia del pueblo',
      'Acepta esconderse hasta la medianoche para que ningún vecino note su visita',
    ],
    rationale: 'A través de la contención estoica ("Le dije que nunca robara nada que le hiciera falta a alguien para comer") y su decisión de caminar bajo el sol implacable, la madre encarna dignidad incorruptible frente a la desigualdad.',
    wrongReasons: [
      'la madre mantiene serenidad digna en todo momento sin derrumbarse ni renegar de su hijo.',
      'su actitud es respetuosa y firme, nunca violenta ni delictiva.',
      'pese al consejo del sacerdote de esperar la caída del sol, decide salir inmediatamente con la frente en alto.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'identify',
    prompt: '¿Qué técnica narrativa distintiva del Boom latinoamericano se manifiesta cuando un relato alterna dos líneas temporales sin marcas explícitas de transición hasta fundirlas en un mismo instante?',
    answer: 'Montaje paralelo y ruptura de la cronología lineal (tiempo circular o simultáneo)',
    distractors: [
      'Estructura didáctica medieval cerrada con consulta, ejemplo y pareado moralizante',
      'Narración estrictamente cronológica de principio a fin sin saltos ni ambigüedades',
      'Acotación teatral neoclásica respetando una única jornada de veinticuatro horas',
    ],
    rationale: 'Autores del Boom y precursores (Cortázar, Borges, Fuentes, Rulfo) quiebran el tiempo lineal decimonónico mediante saltos, planos paralelos y narradores ambiguos que exigen un lector activo co-creador.',
    wrongReasons: [
      'el marco didáctico con pareado moral define a *El Conde Lucanor* medieval, no al Boom.',
      'la cronología lineal transparente es justo la convención tradicional que el Boom subvierte.',
      'el montaje temporal simultáneo rompe por completo las unidades neoclásicas de tiempo y lugar.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué diferencia técnica y temática distingue el **realismo mágico** (García Márquez) de **lo fantástico rioplatense** (Borges y Cortázar)?',
    answer: 'El realismo mágico naturaliza lo prodigioso cotidiano; lo fantástico quiebra con inquietud el orden racional',
    distractors: [
      'El realismo mágico ocurre solo en Europa medieval; lo fantástico trata únicamente de viajes espaciales',
      'Lo fantástico evita toda ambigüedad narrativa, mientras el realismo mágico prohíbe la hipérbole',
      'Ambos términos son sinónimos exactos de la crónica histórica de conquista del siglo XVI',
    ],
    rationale: 'En García Márquez lo insólito convive con la realidad rural sin escándalo racional, mientras en Cortázar y Borges la irrupción de lo extraño ("La noche boca arriba", "El Sur") desestabiliza inquietantemente la lógica moderna.',
    wrongReasons: [
      'ambas corrientes brillan en la narrativa latinoamericana del siglo XX, no en la Europa medieval ni ciencia ficción espacial.',
      'lo fantástico se alimenta precisamente de la vacilación ambigua, y el realismo mágico emplea a menudo hipérbole.',
      'ambos pertenecen a la ficción moderna del siglo XX, distintos de las crónicas historiográficas del XVI.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Mi caballo mago" de Sabine Ulibarrí (en diálogo con la narrativa mítica hispana), ¿cómo transforma la memoria adulta retrospectiva el encuentro infantil con el caballo blanco salvaje?',
    answer: 'Eleva la captura fugaz a rito mítico de iniciación donde la libertad indómita sobrevive al encierro',
    distractors: [
      'Reduce el episodio a una transacción ganadera rutinaria centrada en el precio del animal',
      'Niega cualquier valor emocional a la naturaleza rural de Nuevo México',
      'Demuestra que el caballo permaneció domesticado para siempre dentro del corral familiar',
    ],
    rationale: 'La prosa poética de Ulibarrí funde paisaje nuevomexicano, leyenda oral y paso a la madurez: al huir el caballo blanco rompiendo el corral, deja intacto el asombro mítico en la memoria del narrador.',
    wrongReasons: [
      'el caballo mago trasciende cualquier valor comercial convirtiéndose en símbolo de belleza y libertad.',
      'la sierra, la nieve y el bosque nuevomexicano respiran vitalidad poética en cada párrafo.',
      'el desenlace resalta justamente la fuga imparable del caballo hacia la libertad de la montaña.',
    ],
  },

  // ==================== UNIT 8: ESCRITORES CONTEMPORÁNEOS EE. UU. Y ESPAÑA (+10: 8.1=2, 8.2=2, 8.3=2, 8.4=2, 8.5=2) ====================
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En *...y no se lo tragó la tierra* de Tomás Rivera, ¿qué representa la rebelión silenciosa del joven campesino migrante al maldecir a Dios sin que la tierra se abra bajo sus pies?',
    answer: 'Despertar de conciencia crítica y autonomía frente al fatalismo resignado ante la explotación',
    distractors: [
      'Abandono total de su solidaridad afectiva con los padres y hermanos enfermos por el calor',
      'Aceptación pasiva de que la injusticia laboral agrícola constituye un castigo divino inevitable',
      'Desaparición de toda preocupación socioeconómica al enriquecerse súbitamente en el campo',
    ],
    rationale: 'Tras ver insolarse a su padre y a su hermano menor bajo condiciones infrahumanas, el protagonista descubre que la tierra no lo castiga por cuestionar el sufrimiento injusto, ganando agencia interior y solidaridad.',
    wrongReasons: [
      'su protesta nace precisamente del amor indignado por el sufrimiento físico de su familia.',
      'romper la resignación fatalista es exactamente el núcleo emancipador del capítulo central.',
      'la precariedad material de los trabajadores migrantes persiste; la transformación es de conciencia.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'En *...y no se lo tragó la tierra*, ¿qué efecto produce la estructura fragmentaria de catorce viñetas y anécdotas breves tejidas alrededor de "El año perdido"?',
    answer: 'Reconstruye la memoria colectiva coral de la comunidad migrante más allá de un solo individuo',
    distractors: [
      'Demuestra que la obra es un borrador incompleto carente de unidad temática',
      'Imita la rigidez lineal de las crónicas imperiales del siglo XVI dirigidas al rey',
      'Excluye deliberadamente el español coloquial y las voces campesinas de la frontera',
    ],
    rationale: 'Al juntar retazos de voces anónimas, recuerdos escolares, explotación y solidaridad en "Debajo de la casa", el protagonista recupera el año perdido comprendiendo que su identidad vive entrelazada con toda su comunidad.',
    wrongReasons: [
      'la arquitectura coral fragmentaria es una decisión estética consciente que culmina en síntesis final.',
      'Rivera adopta técnicas modernas corales y oralidad chicana, ajenas a la crónica cortesana del XVI.',
      'la autenticidad lingüística de las voces campesinas biculturales es pilar central de la novela.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Dos palabras" o en "La noche buena" de Tomás Rivera, ¿cómo contrasta la ilusión comercial navideña estadounidense con la ansiedad de doña María al salir sola al centro comercial?',
    answer: 'Expone la vulnerabilidad lingüística y el miedo migrante ante espacios urbanos hostiles',
    distractors: [
      'Muestra una experiencia de compras relajada sin barrera de idioma ni presión económica',
      'Critica a los niños por rechazar tradiciones culturales hispanas en favor de regalos costosos',
      'Transcurre íntegramente dentro de una fiesta aristocrática europea del siglo XIX',
    ],
    rationale: 'En "La noche buena", doña María vence su agorafobia por amor a sus hijos pero sufre desorientación, barrera lingüística y arresto injusto en la tienda —reflejando con compasión "Las sociedades en contacto".',
    wrongReasons: [
      'la aglomeración, el inglés desconocido y la vigilancia desatan angustia extrema en doña María.',
      'el relato destaca el sacrificio materno y la calidez familiar, no una condena cruel a los niños.',
      'la escena retrata la realidad laboral chicana contemporánea en Estados Unidos.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué valor literario y político adquiere el **bilingüismo** (alternancia o resonancia entre español e inglés) dentro de la narrativa chicana contemporánea en Estados Unidos?',
    answer: 'Valida la identidad híbrida fronteriza como riqueza cultural y resistencia frente a la asimilación forzada',
    distractors: [
      'Señala falta de dominio gramatical que invalida la calidad estética de los textos fronterizos',
      'Propone prohibir el español en el ámbito doméstico para acelerar la pérdida de memoria familiar',
      'Aparece únicamente en poemas medievales del siglo XIII anteriores a la colonización',
    ],
    rationale: 'En la literatura chicana y latina en EE. UU., la convivencia lingüística encarna fielmente la experiencia bicultural, desafiando jerarquías monolingües y preservando memoria intergeneracional.',
    wrongReasons: [
      'el entrelazamiento bilingüe obedece a precisión expresiva y sociolingüística deliberada, nunca a descuido.',
      'la narrativa chicana reivindica precisamente la herencia lingüística familiar frente a la exclusión escolar.',
      'el bilingüismo español-inglés fronterizo pertenece a la literatura contemporánea de la Unidad 8.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Como la vida misma" de Rosa Montero, ¿qué función cumple el uso de la **segunda persona narrativa ("tú")** y el ritmo acelerado mientras el protagonista intenta aparcar en Madrid?',
    answer: 'Arrastra al lector dentro de la neurosis urbana cotidiana antes del golpe irónico final',
    distractors: [
      'Crea distancia académica fría propia de un ensayo historiográfico sobre el siglo XVI',
      'Relaja el ritmo narrativo para describir serenamente un bosque rural deshabitado',
      'Impide que el lector se identifique con la prisa y la frustración del conductor moderno',
    ],
    rationale: 'El "tú" inmersivo y las frases vertiginosas hacen cómplice al lector de la obsesión por un hueco de aparcamiento hasta que el giro irónico expone la absurdidad e incomunicación de la vida urbana posmoderna.',
    wrongReasons: [
      'la segunda persona coloquial busca cercanía urgente y vertiginosa, lo contrario de la frialdad académica.',
      'todo el cuento respira ruido de cláxones, tráfico tenso y agobio metropolitano madrileño.',
      'el pronombre "tú" justamente obliga al lector a ponerse en la piel del protagonista estresado.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué rasgos del **posmodernismo español** postransición se reflejan en microrrelatos y cuentos contemporáneos como "Como la vida misma" de Rosa Montero?',
    answer: 'Ironía desencantada, alienación urbana, consumismo cotidiano y crítica sutil al individualismo',
    distractors: [
      'Exaltación épica del imperio colonial mediante romances fronterizos medievales',
      'Fe ciega en la armonía perfecta de las grandes ciudades modernas sin estrés ni egoísmo',
      'Adhesión rígida a la censura moral patriarcal del drama rural tradicional',
    ],
    rationale: 'La narrativa española contemporánea examina con ironía mordaz la soledad en medio de la multitud, la competencia mezquina y la fragilidad afectiva dentro de la sociedad urbana de consumo.',
    wrongReasons: [
      'el posmodernismo se aleja por completo de la épica imperial medieval y de los romances fronterizos.',
      'Montero retrata precisamente el colapso del civismo y la ansiedad en la metrópoli moderna.',
      'la España democrática posfranquista abrió espacios críticos feministas y antiautoritarios.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "El Sur" o en narrativas españolas contemporáneas de memoria íntima (Unidad 8), ¿por qué el recurso de la **retrospección (analepsis)** resulta central al reconstruir la identidad personal?',
    answer: 'Permite contrastar la mirada ingenua pasada con la comprensión crítica del presente adulto',
    distractors: [
      'Prohíbe cualquier reflexión interior sobre recuerdos familiares o traumas históricos',
      'Mantiene la narración clavada exclusivamente en predicciones futuristas de ciencia ficción',
      'Elimina toda conexión causal entre experiencias infantiles y decisiones de la madurez',
    ],
    rationale: 'Volver sobre escenas de infancia o memoria familiar desde la conciencia adulta revela silencios, pérdidas y aprendizajes que antes pasaban inadvertidos, articulando "El tiempo y el espacio" y "La dualidad del ser".',
    wrongReasons: [
      'la analepsis sirve justamente para ahondar en la memoria familiar e histórica con densidad psicológica.',
      'la retrospección mira hacia el pasado vivido (no hacia el futuro de ciencia ficción).',
      'el diálogo entre pasado y presente ilumina precisamente cómo la memoria forja la identidad adulta.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la narrativa breve contemporánea española y chicana, ¿cómo potencia el **final abierto o epifánico** el impacto temático del cuento?',
    answer: 'Deja resonando una revelación íntima o dilema ético que el lector debe completar activamente',
    distractors: [
      'Explica mecánicamente cada símbolo en un apéndice didáctico con moraleja versificada',
      'Resuelve mágicamente todos los conflictos sociales mediante una herencia millonaria',
      'Corta la trama por error tipográfico antes de presentar el conflicto principal',
    ],
    rationale: 'El cierre epifánico contemporáneo condensa sentido en un gesto, silencio o giro irónico final, invitando al lector a proyectar las implicaciones sociales y psicológicas más allá de la última frase.',
    wrongReasons: [
      'la moraleja cerrada versificada corresponde al apólogo medieval, no al cuento contemporáneo abierto.',
      'los desenlaces contemporáneos evitan soluciones melodramáticas fáciles que borren el conflicto.',
      'la apertura final es una estrategia deliberada de sugestión estética, nunca un error tipográfico.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Para un ensayo comparativo transatlántico (FRQ 4), ¿qué hilo temático conecta sólidamente *Lazarillo de Tormes* (siglo XVI) con *...y no se lo tragó la tierra* (siglo XX)?',
    answer: 'Jóvenes marginados que aprenden a descifrar la hipocresía institucional y sobrevivir en sociedad hostil',
    distractors: [
      'Ambos textos celebran la riqueza cortesana de la nobleza madrileña durante el Barroco',
      'Los dos relatos están escritos íntegramente en sonetos endecasílabos sobre el carpe diem',
      'Ninguna de las dos obras muestra pobreza material ni crítica hacia estructuras de poder',
    ],
    rationale: 'Separados por cuatro siglos y un océano, Lázaro y el joven migrante chicano enfrentan hambre, abuso adulto e hipocresía religiosa —aunque mientras Lázaro cede al cinismo, el protagonista de Rivera conquista solidaridad crítica.',
    wrongReasons: [
      'ambas obras miran la sociedad desde abajo —el pícaro y el campesino migrante—, lejos de la corte.',
      'tanto el Lazarillo como la novela de Rivera son narrativas en prosa, no colecciones de sonetos.',
      'la denuncia de la desigualdad socioeconómica constituye el motor central de ambos textos.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En una comparación intertextual (FRQ 4) sobre "La construcción del género" entre las redondillas de Sor Juana Inés de la Cruz (siglo XVII) y "A Julia de Burgos" (siglo XX), ¿qué evolución histórica destaca?',
    answer: 'Sor Juana desmonta con lógica la hipocresía masculina; Burgos afirma autonomía íntima y corporal en primera persona',
    distractors: [
      'Sor Juana defiende el silencio femenino absoluto mientras Julia de Burgos abandona la poesía',
      'Ambas autoras escribieron bajo el mismo virreinato colonial del siglo XVII en Ciudad de México',
      'Ninguno de los dos poemas utiliza antítesis ni cuestiona normas patriarcales sobre la mujer',
    ],
    rationale: 'Las dos poetas emplean antítesis incisivas y apóstrofe directo para denunciar mandatos patriarcales, pero desde contextos distintos: Sor Juana desde la argumentación barroca novohispana y Burgos desde el yo lírico libre puertorriqueño del siglo XX.',
    wrongReasons: [
      'ambas reivindican vigorosamente la inteligencia, la dignidad y la voz poética de la mujer.',
      'Sor Juana vivió en el México virreinal del XVII y Julia de Burgos en el Puerto Rico del siglo XX.',
      'la antítesis y la crítica al doble rasero patriarcal son el núcleo retórico y temático de los dos poemas.',
    ],
  },
];

module.exports = { APSLIT_ITEMS_WAVE9 };

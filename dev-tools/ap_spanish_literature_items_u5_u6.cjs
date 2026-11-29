#!/usr/bin/env node
'use strict';

// 60 original AP Spanish Literature and Culture items:
// Unit 5: La Generación del 98 y el Modernismo (30 items: 5.1=6, 5.2=6, 5.3=6, 5.4=6, 5.5=6)
// Unit 6: Teatro y poesía del siglo XX (30 items: 6.1=6, 6.2=6, 6.3=6, 6.4=6, 6.5=6)

const APSLIT_ITEMS_U5_U6 = [
  // ==================== UNIT 5: GENERACIÓN DEL 98 Y MODERNISMO (30 items) ====================
  // Topic 5.1 El Modernismo hispanoamericano: estética, símbolo y crítica (6 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Por qué marcó el Modernismo encabezado por Rubén Darío un giro histórico sin precedentes en la literatura en lengua española?',
    answer: 'Fue el primer movimiento literario nacido en América que renovó a España',
    distractors: [
      'Fue una escuela medieval castellana trasplantada a América en el siglo XIV',
      'Prohibió toda influencia musical o simbólica en la poesía hispanoamericana',
      'Renunció a escribir en español adoptando exclusivamente el inglés comercial',
    ],
    rationale: 'Con obras como Azul... (1888) y Cantos de vida y esperanza (1905), Darío invirtió la dirección tradicional de influencia cultural, llevando la renovación poética desde Nicaragua hacia España.',
    wrongReasons: [
      'el Modernismo surgió en Hispanoamérica a fines del siglo XIX, cinco siglos tras el medievo.',
      'la musicalidad rítmica y el simbolismo constituyen precisamente el sello modernista.',
      'el movimiento exaltó con orgullo el esplendor y la música de la lengua española.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué verso de arte mayor —de catorce sílabas dividido en dos hemistiquios de 7+7— rescató y popularizó Rubén Darío en la estética modernista?',
    answer: 'El verso alejandrino de cadencia amplia y musicalidad solemne',
    distractors: [
      'El verso octosílabo breve característico de los romances fronterizos',
      'La copla de pie quebrado exclusiva de las elegías medievales',
      'El diálogo en prosa técnica sin división en versos ni hemistiquios',
    ],
    rationale: 'El alejandrino (14 sílabas con cesura central) otorgó al Modernismo una sonoridad majestuosa y expansiva ideal tanto para el lirismo exótico como para el himno cívico "A Roosevelt".',
    wrongReasons: [
      'el octosílabo mide ocho sílabas y define la lírica popular y el romancero.',
      'las coplas de pie quebrado alternan versos octosílabos y tetrasílabos (como Jorge Manrique).',
      'el Modernismo destacó por su extraordinaria maestría versificadora, no por prosa técnica.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el poema "A Roosevelt" (1904), ¿qué evoca Rubén Darío al abrir con "Es con voz de la Biblia, o verso de Walt Whitman, / que habría que llegar hasta ti, Cazador"?',
    answer: 'Combina tono profético bíblico y alusión a Whitman para interpelar al poder imperial',
    distractors: [
      'Elogia la caza deportiva recreativa sin ninguna crítica política',
      'Desconoce por completo la literatura y cultura de Estados Unidos',
      'Pide a los países latinoamericanos adoptar las leyes del norte sin protesta',
    ],
    rationale: 'El apóstrofe solemne a Theodore Roosevelt como "Cazador" emplea un registro épico-profético y cita al propio poeta democrático Whitman para confrontar la política del "Gran Garrote".',
    wrongReasons: [
      '"Cazador" es una metáfora crítica del expansionismo territorial sobre países vecinos.',
      'citar a Walt Whitman demuestra conocimiento directo y respetuoso de la cultura estadounidense.',
      'el poema cierra desafiando abiertamente el dominio imperial con orgullo hispanoamericano.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Al contrastar "los Estados Unidos son potentes y grandes" con "la América nuestra, que tenía poetas desde los viejos tiempos de Netzahualcóyotl", ¿qué recurso estructura la segunda mitad de "A Roosevelt"?',
    answer: 'Antítesis cultural que opone fuerza material a profundidad histórica y artística',
    distractors: [
      'Ironía picaresca centrada en la vida de un criado pobre en Toledo',
      'Sátira doméstica sobre el matrimonio en la sociedad medieval castellana',
      'Determinismo naturalista enfocado en accidentes dentro de minas de carbón',
    ],
    rationale: 'Darío articula todo el poema sobre un eje antitético: la potencia industrial y militar del norte ("hierro", "oro", "Hércules") frente a una América hispana de memoria indígena, fe y poesía.',
    wrongReasons: [
      'ese argumento corresponde a Lazarillo de Tormes del siglo XVI.',
      'la prosa didáctica sobre el matrimonio medieval pertenece a Don Juan Manuel.',
      'el determinismo minero corresponde al Naturalismo de Baldomero Lillo.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el cierre tajante de "A Roosevelt" ("Y, pues contáis con todo, falta una cosa: ¡Dios!"), ¿qué efecto retórico produce la brevedad súbita del último verso?',
    answer: 'Descarga un golpe moral definitivo que limita la omnipotencia del imperio',
    distractors: [
      'Reconoce que el poderío económico estadounidense carece de cualquier límite',
      'Suaviza el tono crítico convirtiendo el poema en una alabanza diplomática',
      'Indica que el poeta perdió el hilo temático antes de terminar su composición',
    ],
    rationale: 'Tras enumerar la inmensa fuerza material estadounidense, la irrupción tajante de "¡Dios!" introduce un límite ético y espiritual superior que niega la invencibilidad del poder terrenal.',
    wrongReasons: [
      'el verso final afirma precisamente que al poder material le falta el fundamento moral supremo.',
      'la exclamación culmina la denuncia profética con máxima fuerza retórica.',
      'el cierre epigramático es el remate deliberado y célebre de toda la argumentación del poema.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué transformación estilística evidencia pasar del Modernismo temprano de Darío (cisnes, princesas y palacios) al Modernismo tardío de "A Roosevelt"?',
    answer: 'Evoluciona del esteticismo escapista hacia la conciencia histórica panhispánica',
    distractors: [
      'Abandona por completo la musicalidad y las metáforas por prosa burocrática',
      'Rechaza la lengua española para escribir sonetos exclusivamente en francés',
      'Adopta el teatro del absurdo minimalista sin ritmo ni alusiones culturales',
    ],
    rationale: 'Tras la guerra hispano-estadounidense de 1898 y la intervención en Panamá (1903), Darío puso la riqueza simbólica y sonora del Modernismo al servicio de la identidad hispanoamericana.',
    wrongReasons: [
      '"A Roosevelt" conserva extraordinaria riqueza metafórica, ritmo y alusiones clásicas.',
      'el poema reivindica explícitamente la América que "reza a Jesucristo y habla en español".',
      'el teatro del absurdo surgió medio siglo después con dramaturgos como Osvaldo Dragún.',
    ],
  },

  // Topic 5.2 La Generación del 98 y la crisis existencial española (6 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué acontecimiento histórico detonó la profunda reflexión filosófica y nacional de la Generación del 98 en España?',
    answer: 'La pérdida de Cuba, Puerto Rico y Filipinas en la guerra de 1898',
    distractors: [
      'La publicación anónima de Lazarillo de Tormes en el año 1554',
      'La conquista de Granada y la llegada de Colón a América en 1492',
      'La transición democrática española tras la muerte de Franco en 1975',
    ],
    rationale: 'El llamado "Desastre del 98" liquidó los últimos restos del imperio colonial español, empujando a Unamuno, Machado, Baroja y Azorín a interrogar el sentido y futuro de España.',
    wrongReasons: [
      'Lazarillo corresponde al Renacimiento del siglo XVI, más de tres siglos antes.',
      '1492 marca el inicio del imperio español, justo el extremo opuesto a la crisis de 1898.',
      'la transición de 1975 corresponde a los autores contemporáneos de Unit 8 como Rosa Montero.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En San Manuel Bueno, mártir (1931) de Miguel de Unamuno, ¿quién narra la historia del párroco de Valverde de Lucerna y con qué propósito?',
    answer: 'Ángela Carballino escribe sus memorias testimoniales ante el proceso de beatificación',
    distractors: [
      'Un periodista moderno entrevista en televisión a un político de Madrid',
      'Don Manuel redacta un diario satírico burlándose de la fe de los aldeanos',
      'Un narrador anónimo del siglo XVI relata hazañas caballerescas en Toledo',
    ],
    rationale: 'Ángela actúa como narradora testigo y confidente espiritual de don Manuel y de su hermano Lázaro, aportando intimidad, compasión y profundidad psicológica a la "nivola".',
    wrongReasons: [
      'el relato es una confesión escrita íntima en una aldea rural, no una entrevista televisiva.',
      'don Manuel jamás se burla del pueblo; sufre dolorosamente por no poder compartir su fe.',
      'la novela pertenece a Unamuno en el siglo XX y explora la angustia existencial moderna.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué simbolizan en San Manuel Bueno, mártir el lago sereno donde yace una villa sumergida y la montaña nevada que domina Valverde de Lucerna?',
    answer: 'El lago evoca la duda y la nada; la montaña, la fe protectora y firmeza',
    distractors: [
      'Ambos representan únicamente el potencial turístico comercial de la provincia',
      'El lago simboliza riqueza bancaria y la montaña la industrialización moderna',
      'Carecen de valor simbólico porque Unamuno rechazaba todo paisaje literario',
    ],
    rationale: 'El paisaje refleja el conflicto interior de don Manuel: el lago encarna la tentación suicida de la disolución y las voces del pasado, mientras la montaña sostiene la fe comunitaria.',
    wrongReasons: [
      'la geografía de Valverde de Lucerna tiene valor estrictamente existencial y simbólico.',
      'la obra se centra en la angustia espiritual y la intrahistoria rural, no en banca.',
      'el paisaje simbólico castellano y rural es central en toda la Generación del 98.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué motivo decide Lázaro, el hermano racionalista y escéptico de Ángela, fingir conversión y colaborar estrechamente con don Manuel?',
    answer: 'Comprende la compasión trágica del sacerdote por preservar la paz del pueblo',
    distractors: [
      'Descubre que don Manuel esconde un tesoro de oro bajo el altar mayor',
      'Experimenta una visión sobrenatural mágica al cruzar el lago en barca',
      'Busca ganar votos para postularse como alcalde de una gran metrópoli',
    ],
    rationale: 'Al conocer el secreto doloroso de don Manuel, Lázaro supera su anticlericalismo superficial y asume la misma misión piadosa: consolar a los aldeanos humildes en la vida cotidiana.',
    wrongReasons: [
      'la novela carece por completo de intrigas materiales sobre tesoros ocultos.',
      'la conversión pública de Lázaro nace de la ética solidaria, no de un milagro sobrenatural.',
      'Lázaro renuncia a ambiciones políticas externas para servir humildemente a la aldea.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En el epílogo de San Manuel Bueno, mártir, Miguel de Unamuno irrumpe personalmente diciendo haber recibido el manuscrito de Ángela y lo compara con Don Quijote. ¿Qué efecto logra?',
    answer: 'Borra la frontera entre autor, ficción y realidad (metaficción e "intrahistoria")',
    distractors: [
      'Confirma que la obra es un documento notarial histórico sin invención alguna',
      'Desmiente el testimonio afectuoso de Ángela acusándola de mentir',
      'Concluye el relato con un pareado moralizante propio de la Edad Media',
    ],
    rationale: 'Al intervenir como editor-personaje evocando a Cervantes, Unamuno despliega su concepto de "nivola": los personajes de ficción pueden ser tan reales y perdurables como los seres históricos.',
    wrongReasons: [
      'Unamuno juega deliberadamente con la ilusión verosímil de la metaficción cervantina.',
      'por el contrario, el epílogo honra y medita con respeto sobre las dudas de Ángela.',
      'su reflexión filosófica abierta contrasta con las moralejas cerradas medievales.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué designa el concepto unamuniano de "intrahistoria" presente en la Generación del 98 y en la vida cotidiana de Valverde de Lucerna?',
    answer: 'La existencia silenciosa y perdurable del pueblo común bajo la historia oficial',
    distractors: [
      'Las fechas exclusivas de tratados diplomáticos y coronaciones imperiales',
      'La cronología futura de viajes espaciales imaginados en ciencia ficción',
      'El análisis estricto de presupuestos bancarios en capitales industriales',
    ],
    rationale: 'Frente al ruido efímero de batallas y titulares, Unamuno valora el fondo permanente de la "intrahistoria": el trabajo, el amor y la solidaridad diaria de las gentes sencillas.',
    wrongReasons: [
      'tratados y batallas oficiales son la superficie histórica que Unamuno contrapone a la intrahistoria.',
      'el concepto mira hacia la raíz profunda y cotidiana del pueblo, no a ciencia ficción.',
      'la intrahistoria es espiritual, humana y comunitaria, ajena a la contabilidad financiera.',
    ],
  },

  // Topic 5.3 Paisaje, memoria y reflexión filosófica (6 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el poema "He andado muchos caminos" de Antonio Machado, ¿qué contraste humano y moral establece el hablante lírico a lo largo de su recorrido?',
    answer: 'Admira a la gente humilde trabajadora y rechaza a los pedantes vanidosos',
    distractors: [
      'Desprecia a los campesinos sencillos y exalta la arrogancia cortesana',
      'Relata un viaje turístico lujoso celebrando hoteles europeos modernos',
      'Propone olvidar el pasado nacional para imitar modas parisinas',
    ],
    rationale: 'Machado contrapone a los "hombres de mala carne" soberbios y ociosos con las "buenas gentes" que trabajan, viven sencillamente y duermen en paz sobre la tierra.',
    wrongReasons: [
      'la escala ética del poema es exactamente la inversa: dignifica a los humildes trabajadores.',
      'el camino en Machado es símbolo existencial y sobrio, nunca turismo lujoso.',
      'fiel a la Generación del 98, busca autenticidad ética en la España sencilla y profunda.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué valor simbólico central adquiere el motivo recurrente del "camino" en la poesía de Antonio Machado?',
    answer: 'El transcurso vital, la búsqueda interior y la experiencia humana compartida',
    distractors: [
      'Una autopista asfaltada construida para automóviles veloces del siglo XXI',
      'Una trampa laberíntica fantástica que encierra a un personaje en el pasado',
      'Un mapa comercial colonial trazando rutas de oro hacia Sevilla',
    ],
    rationale: 'En Machado, caminar equivale a vivir con conciencia y humildad, enlazando el tema AP de "El tiempo y el espacio" con la introspección ética de la Generación del 98.',
    wrongReasons: [
      'sus caminos son senderos rurales y existenciales, ajenos al tráfico moderno.',
      'el laberinto fantástico y el tiempo circular corresponden a Borges y Cortázar en Unit 7.',
      'no se trata de cartografía mercantil imperial sino de meditación lírica vital.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué efecto rítmico y emocional producen la repetición anafórica ("He andado... he abierto... he navegado") y la sencillez léxica en el poema de Machado?',
    answer: 'Comunican sabiduría serena fruto de larga experiencia vital sin artificio',
    distractors: [
      'Crean oscuridad culterana incomprensible mediante latinismos barrocos',
      'Imitan el vértigo caótico y surrealista de las grandes metrópolis',
      'Introducen tono sarcástico burlesco dirigido contra la gente trabajadora',
    ],
    rationale: 'La anáfora en pretérito perfecto compuesto transmite un balance pausado, sincero y contemplativo de toda una vida recorrida observando con empatía al prójimo.',
    wrongReasons: [
      'Machado rechaza expresamente la oscuridad gongorina en favor de claridad sobria.',
      'el tono es sereno y meditativo, opuesto al surrealismo caótico de "Walking Around".',
      'el poema muestra profundo cariño y respeto hacia las buenas gentes trabajadoras.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué el paisaje sobrio de Castilla (encinas, campos secos, caminos polvorientos, atardeceres) fascinó a Antonio Machado y a otros autores del 98?',
    answer: 'Lo leyeron como espejo espiritual austero del alma y la crisis de España',
    distractors: [
      'Porque ofrecía playas tropicales exóticas propias de la estética modernista',
      'Porque deseaban ocultar las dificultades rurales tras palacios de mármol',
      'Porque el gobierno prohibió describir cualquier otra región europea',
    ],
    rationale: 'Para la Generación del 98, la austeridad castellana encarnaba la verdad desnuda de España frente al lujo vacío, integrando paisaje, historia y examen de conciencia.',
    wrongReasons: [
      'Castilla es una meseta interior austera, opuesta al exotismo tropical o palaciego.',
      'Machado retrató la pobreza y dureza rural con honestidad conmovida, nunca lujo falso.',
      'la elección estética de Castilla fue una afinidad filosófica y lírica voluntaria.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el cierre de "He andado muchos caminos", al observar a las buenas gentes que "cuando llegan las noches, / descansan", ¿qué cualidad destaca Machado?',
    answer: 'La paz interior sencilla que acompaña al trabajo honesto y sin soberbia',
    distractors: [
      'La angustia ambiciosa por acumular honores aristocráticos y títulos',
      'La pereza indiferente de quienes evitan cualquier esfuerzo cotidiano',
      'El deseo de conquistar territorios extranjeros mediante guerras',
    ],
    rationale: 'El descanso sereno de las gentes sencillas contrasta con la inquietud pedante de los soberbios, reafirmando el ideal ético machadiano de humildad y dignidad diaria.',
    wrongReasons: [
      'Machado desaprueba precisamente la vanidad y la pedantería orgullosa.',
      'el poema destaca expresamente que son gentes que trabajan antes de descansar.',
      'la sensibilidad del 98 rechaza el triunfalismo bélico imperial.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué diferencia estilística fundamental aparece al comparar "He andado muchos caminos" (Machado) con "A Roosevelt" (Rubén Darío), ambos contemporáneos del cambio de siglo?',
    answer: 'Machado privilegia sobriedad intimista; Darío despliega pompa sonora y alusión épica',
    distractors: [
      'Machado usa alejandrinos exóticos mientras Darío escribe coplas mínimas sobrias',
      'Ninguno de los dos reflexiona sobre valores morales ni identidad cultural',
      'Ambos pertenecen a la literatura medieval anterior a la invención de la imprenta',
    ],
    rationale: 'Esta pareja ejemplifica perfectamente las dos caras del cambio de siglo hispánico: la austeridad filosófica del 98 (Machado) frente a la musicalidad grandiosa modernista (Darío).',
    wrongReasons: [
      'los estilos están invertidos en esa opción: el alejandrino sonoro es sello de Darío.',
      'ambos poemas contienen profunda reflexión ética e identitaria sobre sus sociedades.',
      'los dos autores publicaron en los años inmediatos a la crisis histórica de 1898.',
    ],
  },

  // Topic 5.4 Narrativa modernista y psicología de lo insólito (6 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "El hijo" (1928) de Horacio Quiroga, ¿qué contraste inicial establece el narrador entre el cariño del padre y la autonomía de su hijo de trece años?',
    answer: 'El padre educa al niño en valentía rural pese a temer en secreto por su vida',
    distractors: [
      'El padre encierra al niño dentro de casa prohibiéndole caminar por el monte',
      'El padre siente resentimiento hostil y obliga al hijo a trabajar en una mina',
      'El niño desobedece con odio huyendo para siempre hacia la capital urbana',
    ],
    rationale: 'Viudo y profundamente devoto de su único hijo, el padre supera su angustia para criarlo libre y capaz en Misiones, lo que hace aún más desgarradora la tragedia al mediodía.',
    wrongReasons: [
      'el padre permite expresamente que su hijo salga solo al monte con la escopeta.',
      'su vínculo es tierno y protector, muy distinto del despotismo paterno de "Las medias rojas".',
      'el niño promete regresar puntual a las doce para almorzar con su padre.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "El hijo", ¿qué pistas tempranas (presagios) siembra Horacio Quiroga para preparar el devastador desenlace?',
    answer: 'La escopeta, las viejas alucinaciones del padre, la luz cegadora y un disparo lejano',
    distractors: [
      'Una carta oficial enviada desde Buenos Aires anunciando una fiesta escolar',
      'Un coro de vecinos advirtiendo a gritos sobre una tormenta de nieve invernal',
      'Un pacto fantástico con una estatua prehispánica escondida en un sótano',
    ],
    rationale: 'Siguiendo su propio "Decálogo del perfecto cuentista", Quiroga no desperdicia un solo detalle: cada dato inicial —especialmente la propensión del padre a alucinar— converge en el final.',
    wrongReasons: [
      'el relato transcurre íntegro en la selva solitaria de Misiones sin cartas capitalinas.',
      'el ambiente es de calor estival sofocante y soledad absoluta, sin nieve ni coro.',
      'la estatua prehispánica en un sótano corresponde a "Chac Mool" de Carlos Fuentes.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el clímax de "El hijo", el padre parece encontrar a su hijo sonriente y caminar con él de vuelta a casa. ¿Qué revela el último párrafo del cuento?',
    answer: 'El padre camina solo alucinando mientras el niño yace muerto en el alambrado',
    distractors: [
      'El hijo simplemente se había retrasado pescando junto al río Paraná',
      'Ambos llegan sanos y salvos a almorzar celebrando la cacería exitosa',
      'Un médico vecino salva milagrosamente al joven antes del mediodía',
    ],
    rationale: 'El giro final desgarrador rompe bruscamente la focalización ilusoria del padre: la "sonrisa de alucinada felicidad" contrasta brutalmente con el cuerpo del niño enganchado en el alambre.',
    wrongReasons: [
      'el último párrafo confirma explícitamente el accidente mortal al cruzar el alambrado.',
      'el aparente regreso juntos ocurre únicamente en la mente trastornada del padre.',
      'ningún médico interviene; la soledad de la selva agrava la fatalidad del accidente.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Cómo funciona la naturaleza de Misiones (selva, sol implacable, silencio del mediodía) dentro del universo literario de Horacio Quiroga?',
    answer: 'Como fuerza poderosa e indiferente ante la vulnerabilidad humana',
    distractors: [
      'Como jardín bucólico renacentista diseñado para paseos amorosos serenos',
      'Como metáfora humorística que garantiza siempre finales felices',
      'Como simple telón urbano equivalente a las calles de Madrid moderno',
    ],
    rationale: 'A diferencia del locus amoenus renacentista, en Quiroga la selva sudamericana es bella pero implacable: no odia al ser humano, simplemente sigue sus leyes fatales con indiferencia.',
    wrongReasons: [
      'el locus amoenus armónico pertenece al Renacimiento, no al rigor selvático de Quiroga.',
      'el tono de Quiroga es tenso y trágico, nunca humorístico.',
      'la acción se desarrolla en la selva rural de Misiones, lejos de la metrópoli.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué principio técnico de Horacio Quiroga (expresado en su famoso Decálogo) se aprecia en la brevedad tensa y el uso del tiempo relojero en "El hijo"?',
    answer: 'Economía narrativa estricta donde cada línea apunta hacia un desenlace contundente',
    distractors: [
      'Digresiones extensas de cientos de páginas sin relación con la trama',
      'Inserción de moralejas rimadas medievales al terminar cada escena',
      'Improvisación automática surrealista sin planificación estructural previa',
    ],
    rationale: 'Quiroga construye el cuento como una flecha tensa: las horas que pasan tras las doce y el calor creciente concentran toda la emoción hacia la revelación final.',
    wrongReasons: [
      'Quiroga defendió la concisión extrema eliminando todo adorno superfluo.',
      'el cuento moderno evita moralejas cerradas y apuesta por impacto psicológico directo.',
      'la precisión de los presagios demuestra arquitectura narrativa meticulosamente planeada.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando la figura paterna en "El hijo" (Quiroga) y "No oyes ladrar los perros" (Rulfo), ¿qué contraste y qué semejanza destacan?',
    answer: 'Ambos muestran entrega paterna extrema bajo entornos hostiles, pero con conflictos distintos',
    distractors: [
      'Ambos padres abandonan egoístamente a sus hijos negándose a buscarlos',
      'Los dos cuentos concluyen con celebraciones familiares alegres en el pueblo',
      'Ninguno de los dos relatos concede importancia simbólica al paisaje ni a la luz',
    ],
    rationale: 'En Quiroga la devoción es tierna y sin reproche bajo el sol cegador; en Rulfo el padre carga a su hijo delincuente entre reproches y piedad bajo la luna nocturna, uniendo sacrificio y dolor.',
    wrongReasons: [
      'ambos padres arriesgan su propia entereza física y emocional por sus hijos.',
      'los dos relatos culminan en tragedia desgarradora y pérdida del hijo.',
      'el sol de mediodía en Quiroga y la luna nocturna en Rulfo son símbolos esenciales.',
    ],
  },

  // Topic 5.5 Tensión entre esteticismo, identidad hispana y modernidad (6 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Alrededor de 1898-1910, ¿qué preocupación profunda compartían el Modernismo hispanoamericano y la Generación del 98 pese a sus claras diferencias de estilo?',
    answer: 'La búsqueda de identidad cultural y sentido espiritual frente a la crisis moderna',
    distractors: [
      'La celebración acrítica del materialismo industrial sin interrogantes éticos',
      'El deseo de volver a escribir exclusivamente en latín clásico medieval',
      'El desinterés total por la lengua española y su porvenir histórico',
    ],
    rationale: 'Mientras el Modernismo respondió con renovación estética y afirmación americana y el 98 con introspección austera, ambos reaccionaron ante la crisis espiritual del fin de siglo y el materialismo.',
    wrongReasons: [
      'tanto Darío como Unamuno y Machado cuestionaron el utilitarismo materialista sin alma.',
      'ambas generaciones renovaron brillantemente el español literario moderno.',
      'el destino cultural de la lengua y la comunidad hispánica fue su eje medular.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué figura retórica predilecta del Modernismo consiste en cruzar sensaciones de distintos sentidos (por ejemplo, "verso azul", "música luminosa" o "sol sonoro")?',
    answer: 'Sinestesia, empleada para enriquecer la musicalidad y densidad sensorial',
    distractors: [
      'Asíndeton, supresión de conjunciones para acelerar una enumeración',
      'Elipsis, omisión de palabras sobreentendidas en una oración conceptista',
      'Hipérbaton, inversión extrema del orden gramatical de las palabras',
    ],
    rationale: 'La sinestesia —heredada en parte del simbolismo francés y potenciada por Darío— funde vista, oído y tacto creando una experiencia poética total y sugerente.',
    wrongReasons: [
      'el asíndeton suprime conjunciones ("y") y no combina sentidos físicos.',
      'la elipsis omite términos sintácticos en vez de fusionar sensaciones.',
      'el hipérbaton altera el orden sintáctico sin cruzar planos sensoriales.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un ensayo de FRQ 2 que empareja el Modernismo con el arte de fines del siglo XIX (como el Art Nouveau / Modernisme catalán de Gaudí), ¿qué afinidad estética resulta más precisa?',
    answer: 'Exaltación de líneas sinuosas, color sensorial, simbolismo natural y belleza ornamental',
    distractors: [
      'Rechazo absoluto del color y de las formas curvas inspiradas en la naturaleza',
      'Austeridad monocromática industrial idéntica a una fábrica de carbón',
      'Uso exclusivo de retratos bélicos medievales sobre pergamino',
    ],
    rationale: 'Tanto la poesía modernista como el Modernisme arquitectónico y decorativo compartieron el culto por la belleza sensorial, el símbolo orgánico y la oposición a la fealdad industrial.',
    wrongReasons: [
      'las curvas orgánicas y el colorido vibrante son justamente rasgos compartidos.',
      'ambos movimientos reaccionaron contra la frialdad gris de la producción fabril.',
      'se trata de corrientes cosmopolitas del cambio de siglo XIX-XX, no miniaturas medievales.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué diferencia de tono separa la crítica política en "A Roosevelt" (Darío) del examen introspectivo de España en San Manuel Bueno, mártir (Unamuno)?',
    answer: 'Darío adopta un tono público profético; Unamuno elige una confesión íntima trágica',
    distractors: [
      'Darío escribe un susurro íntimo rural y Unamuno un himno público contra EE. UU.',
      'Ambos textos emplean humor satírico ligero para entretener a la corte',
      'Ninguna de las dos obras muestra preocupación por la fe o el espíritu humano',
    ],
    rationale: 'El tono elocuente y combativo de la oda cívica de Darío contrasta con el tono sereno, melancólico y confesional de las memorias de Ángela Carballino en Unamuno.',
    wrongReasons: [
      'los tonos están intercambiados: el himno público es de Darío y la confesión de Unamuno.',
      'ambos textos son profundamente serios y apasionados, lejos del humor ligero.',
      'la fe, el espíritu y el destino comunitario ocupan un lugar central en los dos autores.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué rechazaban muchos escritores del cambio de siglo XIX-XX el positivismo estricto que reducía la realidad humana únicamente a datos medibles?',
    answer: 'Creían que la ciencia sola no agotaba el misterio, la belleza ni la angustia vital',
    distractors: [
      'Porque deseaban prohibir los hospitales y las escuelas primarias públicas',
      'Porque defendían el determinismo naturalista puro sin espiritualidad',
      'Porque ignoraban la existencia de conflictos filosóficos en Europa y América',
    ],
    rationale: 'Ante el cientificismo positivista, tanto modernistas como noventayochistas reivindicaron el arte, la intuición, la memoria y la pregunta existencial como dimensiones irreductibles del ser humano.',
    wrongReasons: [
      'su crítica filosófica apuntaba al reduccionismo materialista, nunca contra la salud o la escuela.',
      'precisamente se distanciaron del determinismo positivista mecánico del Naturalismo.',
      'Unamuno, Darío y Machado dialogaban intensamente con la filosofía europea contemporánea.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En el tema "La dualidad del ser", ¿cómo dialogan San Manuel Bueno, mártir (Unamuno) y "El hijo" (Quiroga)?',
    answer: 'Ambos exploran la frágil frontera entre ilusión consoladora y verdad dolorosa',
    distractors: [
      'Ambos narran en verso alejandrino la historia de dos caballeros medievales',
      'En los dos textos los protagonistas alcanzan certeza científica feliz al final',
      'Ninguna de las dos obras presenta conflictos psicológicos interiores',
    ],
    rationale: 'Don Manuel sostiene deliberadamente el "sueño" piadoso de su pueblo frente al abismo de la nada, mientras el padre de Quiroga se refugia involuntariamente en una alucinación afectiva ante la muerte.',
    wrongReasons: [
      'ambas son obras narrativas en prosa moderna sin caballeros ni verso alejandrino.',
      'los dos relatos culminan en tensión trágica y no en certidumbre feliz.',
      'la vida interior y la percepción subjetiva constituyen el eje psicológico de ambos textos.',
    ],
  },

  // ==================== UNIT 6: TEATRO Y POESÍA DEL SIGLO XX (30 items) ====================
  // Topic 6.1 Tragedia rural, represión y simbolismo teatral (6 items)
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Al abrir el Acto I de La casa de Bernarda Alba (1936) de Federico García Lorca, ¿qué impone Bernarda a sus cinco hijas tras el funeral de su segundo esposo?',
    answer: 'Ocho años de luto riguroso encerradas sin que entre el viento de la calle',
    distractors: [
      'Un viaje inmediato a Madrid para estudiar carreras universitarias libres',
      'Libertad absoluta para elegir pretendientes y asistir a fiestas del pueblo',
      'La venta de la finca familiar para repartir la herencia entre los vecinos',
    ],
    rationale: 'La orden extrema de ocho años de encierro instaura de inmediato el conflicto dramático central entre la autoridad tiránica de Bernarda y el deseo vital de sus hijas.',
    wrongReasons: [
      'Bernarda prohíbe salir de la casa y rechaza cualquier horizonte de autonomía femenina.',
      'su obsesión por la honra y la clase social reprime todo contacto libre con el pueblo.',
      'la propiedad y el orgullo de clase sirven precisamente para aislar a la familia.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué simbolizan en La casa de Bernarda Alba la acotación "habitación blanquísima de muros gruesos", el calor asfixiante y la ausencia de agua fresca?',
    answer: 'Claustrofobia moral, deseo reprimido y esterilidad vital impuesta',
    distractors: [
      'Comodidad moderna y frescura arquitectónica de una villa costera',
      'Indiferencia escénica sin relación con las emociones de las hijas',
      'Prosperidad festiva de una casa abierta al tránsito de todo el pueblo',
    ],
    rationale: 'Lorca convierte el escenario en metáfora física: los muros blancos encalados evocan sepulcro y convento-cárcel, mientras el calor y la sed traducen la pasión sofocada.',
    wrongReasons: [
      'el calor y los muros gruesos generan sensación opresiva de encierro, no confort.',
      'cada elemento visual y térmico de las acotaciones refuerza directamente la tensión trágica.',
      'las ventanas permanecen cerradas para impedir cualquier mirada o entrada exterior.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué significa el gesto culminante de Adela al arrebatar y quebrar en dos el bastón de Bernarda en el Acto III?',
    answer: 'La ruptura abierta y definitiva contra el autoritarismo patriarcal materno',
    distractors: [
      'Un accidente doméstico sin carga simbólica ocurrido durante la cena',
      'La sumisión obediente de la hija menor al código del "qué dirán"',
      'Un gesto cómico pensado para reconciliar a las cinco hermanas en paz',
    ],
    rationale: 'El bastón es el cetro simbólico de la tiranía de Bernarda; partirlo en escena proclama la rebelión total de Adela ("Aquí se acabaron las voces de presidio"), precipitando el desenlace trágico.',
    wrongReasons: [
      'Adela rompe el bastón deliberadamente frente a todas como acto consciente de insumisión.',
      'el acto expresa exactamente lo contrario de la obediencia sumisa.',
      'el momento marca el clímax de mayor tensión dramática antes de la muerte de Adela.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En La casa de Bernarda Alba, ¿qué función dramática cumplen personajes ausentes o periféricos como Pepe el Romano y la abuela María Josefa?',
    answer: 'Pepe encarna el deseo inalcanzable; María Josefa vocaliza verdades reprimidas',
    distractors: [
      'Pepe pronuncia largos monólogos en escena mientras María Josefa dirige la finca',
      'Ambos respaldan la tiranía de Bernarda exigiendo silencio absoluto',
      'Son personajes secundarios cómicos que resuelven el conflicto felizmente',
    ],
    rationale: 'Pepe el Romano nunca pisa el escenario pero domina la tensión desde afuera, mientras la "locura" lúcida de María Josefa denuncia el encierro y clama libertad y alegría junto al mar.',
    wrongReasons: [
      'Pepe jamás aparece en escena y María Josefa permanece encerrada por orden de Bernarda.',
      'María Josefa desafía abiertamente a Bernarda gritando verdades que nadie se atreve a decir.',
      'el drama es una tragedia sin reconciliación feliz ni comicidad ligera.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Concluida en junio de 1936 justo antes del estallido de la Guerra Civil española, ¿qué resonancia histórica proyecta la frase final de Bernarda "¡Silencio, silencio he dicho!"?',
    answer: 'Prefigura la censura autoritaria y la represión intolerante que asolaría España',
    distractors: [
      'Celebra la llegada pacífica de la libertad de prensa y la igualdad de género',
      'Se limita a pedir calma durante una fiesta religiosa tradicional medieval',
      'Refleja exclusivamente la conquista de América en el siglo XVI',
    ],
    rationale: 'La obra abre y cierra con "¡Silencio!", imponiendo una mentira oficial sobre la muerte de Adela; su estreno refleja con fuerza alegórica la sofocación de libertades ante el autoritarismo.',
    wrongReasons: [
      'exigir silencio para ocultar la verdad encarna exactamente censura, no libertad.',
      'el grito final encubre un suicidio trágico bajo el peso despótico de la apariencia.',
      'el contexto histórico inmediato es la España polarizada de 1936.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué llama Poncia a la casa de Bernarda un "convento" y advierte que "a las cosas hay que darles salida"?',
    answer: 'Como criada observadora, presiente que la represión extrema estallará en tragedia',
    distractors: [
      'Porque admira sinceramente el encierro riguroso impuesto por su ama',
      'Porque planea comprar la finca para convertirla en monasterio religioso',
      'Porque desconoce las tensiones celosas entre Angustias, Martirio y Adela',
    ],
    rationale: 'Poncia actúa como conciencia realista y puente entre el pueblo y la casa: ve las pasiones acumuladas bajo llave y advierte en vano a una Bernarda ciega por su orgullo.',
    wrongReasons: [
      'Poncia critica con ironía y temor la rigidez sofocante de Bernarda.',
      'usa "convento" en sentido figurado para denunciar la falta de aire y libertad.',
      'Poncia conoce perfectamente las rivalidades entre las hermanas y trata de alertar a Bernarda.',
    ],
  },

  // Topic 6.2 Teatro del absurdo y crítica al poder en Hispanoamérica (6 items)
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En El hombre que se convirtió en perro (1956) del dramaturgo argentino Osvaldo Dragún, ¿por qué acepta inicialmente el protagonista el puesto de "perro guardián" en una fábrica?',
    answer: 'La desesperación del desempleo lo empuja a aceptar un trabajo humillante para sobrevivir',
    distractors: [
      'Por afición teatral voluntaria buscando fama en un circo urbano',
      'Porque la fábrica le ofrecía un salario de director ejecutivo con vacaciones',
      'Para vengarse de su esposa María abandonando su hogar sin necesidad',
    ],
    rationale: 'Tras meses de búsqueda infructuosa y puertas cerradas, aceptar ocupar el lugar de un perro muerto dramatiza cómo la miseria económica obliga a renunciar paso a paso a la propia humanidad.',
    wrongReasons: [
      'no busca entretenimiento ni fama; solo necesita desesperadamente comer y sostener su hogar.',
      'el empleo le paga apenas lo mínimo en condiciones degradantes dentro de una casilla.',
      'el protagonista ama a María y acepta la humillación precisamente por desesperación familiar.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué técnica escénica experimental —inspirada en el teatro épico y el teatro del absurdo— emplea Dragún en El hombre que se convirtió en perro?',
    answer: 'Escenografía mínima, actores polivalentes y narración directa al público',
    distractors: [
      'Decorados realistas lujosos con cambios de vestuario del siglo XVII',
      'Versos endecasílabos en tres jornadas siguiendo a Tirso de Molina',
      'Proyección silenciosa sin actores vivos ni intervención del coro',
    ],
    rationale: 'Con apenas cuatro actores que encarnan coro, patrones, obreros y esposa sobre un escenario casi vacío, Dragún rompe la ilusión realista para provocar reflexión crítica directa en el espectador.',
    wrongReasons: [
      'su "Historia para ser contada" prescinde deliberadamente de decorados costosos.',
      'está escrita en prosa ágil contemporánea y no en versos del Siglo de Oro.',
      'la interacción viva de los actores-narradores con el público es el motor de la obra.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué resulta tan conmovedor y aterrador el momento en que la esposa María confiesa que teme que su futuro hijo "nazca perro"?',
    answer: 'Simboliza el miedo a que la deshumanización y la pobreza se hereden sin salida',
    distractors: [
      'Indica que la obra es un manual biológico sobre genética canina real',
      'Confirma que la pareja celebra con alegría su nueva vida en la perrera',
      'Demuestra que el protagonista recuperó de inmediato su dignidad laboral',
    ],
    rationale: 'Al internalizar la humillación hasta caminar en cuatro patas y ladrar, el absurdo grotesco se vuelve tragedia existencial: la explotación amenaza con transmitirse a la siguiente generación.',
    wrongReasons: [
      'la metamorfosis es una alegoría social y psicológica, nunca un fenómeno genético literal.',
      'María expresa dolor y terror profundos, no alegría ante la degradación de su esposo.',
      'la escena ocurre cuando el protagonista ya ha perdido el habla humana bajo la opresión.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿En qué contexto histórico-social argentino surgió el teatro independiente comprometido de Osvaldo Dragún en la década de 1950?',
    answer: 'Crisis económica urbana, precariedad laboral y búsqueda de un teatro accesible',
    distractors: [
      'Auge imperial español del siglo XVI celebrando conquistas ultramarinas',
      'Prosperidad medieval cortesana en los palacios de Alfonso X',
      'Poesía bucólica renacentista desvinculada de problemas económicos urbanos',
    ],
    rationale: 'El movimiento de teatro independiente porteño creó obras breves, transportables y económicamente viables ("Historias para ser contadas") para llevar conciencia social a públicos amplios.',
    wrongReasons: [
      'Dragún escribió en la Argentina de 1956, cuatro siglos después del imperio del XVI.',
      'su contexto es la ciudad industrial moderna y no la corte medieval castellana.',
      'su dramaturgia aborda frontalmente el desempleo y la alienación urbana.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cuando los actores se presentan al inicio de El hombre que se convirtió en perro diciendo que van a contar una historia verdadera observada en la ciudad, ¿qué recurso utilizan?',
    answer: 'Metateatro que rompe la cuarta pared para implicar éticamente al espectador',
    distractors: [
      'Monólogo interior hermético cerrado al contacto con el público',
      'Soneto petrarquista recitado con acompañamiento de guitarra barroca',
      'Crónica epistolar oficial dirigida al rey de España',
    ],
    rationale: 'Reconocer abiertamente la convención teatral ante el público impide el consumo pasivo y convoca a la audiencia a juzgar la injusticia social representada.',
    wrongReasons: [
      'los actores interpelan directamente al público rompiendo todo aislamiento.',
      'no se trata de poesía renacentista sino de drama contemporáneo en prosa.',
      'la forma corresponde al teatro épico-absurdo del siglo XX, no a crónicas coloniales.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando La casa de Bernarda Alba (Lorca) y El hombre que se convirtió en perro (Dragún), ¿qué semejanza y qué diferencia formal destacan?',
    answer: 'Ambos denuncian deshumanización opresiva; Lorca usa realismo simbólico y Dragún absurdo',
    distractors: [
      'Ambos utilizan escenografía rural cerrada con muros blancos andaluces',
      'Lorca emplea humor grotesco minimalista mientras Dragún escribe tragedia rural',
      'Ninguna de las dos obras muestra conflicto entre individuo y poder social',
    ],
    rationale: 'Lorca ambienta la opresión patriarcal en una casa rural andaluza cargada de símbolos realistas, mientras Dragún expone la opresión laboral urbana mediante metateatro absurdo y grotesco.',
    wrongReasons: [
      'solo Lorca emplea la casa rural blanca; Dragún usa escena urbana desnuda y móvil.',
      'los estilos están invertidos: el absurdo minimalista es de Dragún y la tragedia rural de Lorca.',
      'el choque entre dignidad individual y poder opresivo es el núcleo de ambas piezas.',
    ],
  },

  // Topic 6.3 Poesía vanguardista, amor y denuncia social (6 items)
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "Walking Around" (Residencia en la tierra, 1935) de Pablo Neruda, ¿qué estado de ánimo expresa la apertura "Sucede que me canso de ser hombre"?',
    answer: 'Agotamiento existencial y alienación frente a la rutina deshumanizada urbana',
    distractors: [
      'Entusiasmo optimista por el ritmo acelerado de oficinas y tiendas modernas',
      'Nostalgia caballeresca por las guerras fronterizas de la Edad Media',
      'Alegría festiva celebrando el progreso industrial y el consumo masivo',
    ],
    rationale: 'El verso inicial marca un hastío profundo del cuerpo, las convenciones sociales y los objetos burocráticos de la ciudad moderna, eje de la etapa surrealista de Neruda.',
    wrongReasons: [
      'sastrerías, oficinas y cines aparecen como fuentes de fatiga y asfixia, no entusiasmo.',
      'el poema es vanguardista y urbano del siglo XX, sin referentes medievales.',
      'expresa rechazo melancólico y angustia frente a la vida mecanizada.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Walking Around", imágenes como "un olor de peluquería me hace llorar a gritos", "calzoncillos, toallas y camisas que lloran lentas lágrimas sucias" ejemplifican qué estética vanguardista?',
    answer: 'Surrealismo con personificación insólita e imágenes oníricas irracionales',
    distractors: [
      'Neoclasicismo racionalista sujeto a normas estrictas de claridad lógica',
      'Costumbrismo realista que describe objetivamente precios comerciales',
      'Culteranismo mitológico del siglo XVII en sonetos endecasílabos',
    ],
    rationale: 'Asociaciones irracionales y personificaciones perturbadoras ("camisas que lloran") traducen el inconsciente angustiado y la fealdad alienante, sello del surrealismo nerudiano.',
    wrongReasons: [
      'el surrealismo rompe deliberadamente la lógica racional neoclásica.',
      'no busca registro objetivo comercial sino proyección emocional angustiosa.',
      'utiliza verso libre contemporáneo e imágenes cotidianas grotescas, no mitología barroca.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "Balada de los dos abuelos" (1934) del poeta cubano Nicolás Guillén, ¿qué representan las figuras paralelas de Taita Facundo (abuelo negro) y don Federico (abuelo blanco)?',
    answer: 'La herencia africana y española inseparables que forman la identidad cubana',
    distractors: [
      'Dos enemigos irreconciliables que jamás logran convivir en la historia de Cuba',
      'La superioridad cultural de Europa sobre los pueblos africanos esclavizados',
      'Dos personajes ficticios de ciencia ficción ajenos a la historia caribeña',
    ],
    rationale: 'Guillén presenta el dolor histórico colonial ("látigo", "galeón", "sangre") y luego eleva a ambos abuelos al mismo tamaño y dignidad en un abrazo mestizo final ("Los dos del mismo tamaño").',
    wrongReasons: [
      'el clímax del poema reúne a ambos abuelos abrazados, cantando y soñando juntos.',
      'el poema proclama igualdad absoluta ("del mismo tamaño") refutando toda jerarquía racial.',
      'ambas figuras condensan siglos reales de historia caribeña y afrodescendiente.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué recursos sonoros característicos de la poesía afroantillana emplea Nicolás Guillén en "Balada de los dos abuelos"?',
    answer: 'Anáforas percusivas, aliteraciones, exclamaciones y ritmo inspirado en el son',
    distractors: [
      'Prosa filosófica extensa desprovista de ritmo, repetición y musicalidad',
      'Rima consonante rígida de catorce endecasílabos sin estribillos',
      'Acotaciones dramáticas sobre iluminación de teatros europeos',
    ],
    rationale: 'Versos breves, repeticiones cadenciosas ("¡Me muero!", "Piedra de llanto y de sangre") y musicalidad de tambor hacen del poema una celebración oral y rítmica del mestizaje caribeño.',
    wrongReasons: [
      'la musicalidad rítmica es precisamente la marca distintiva de la lírica de Guillén.',
      'el poema alterna versos cortos vibrantes y estribillos, no el molde del soneto.',
      'es poesía lírica de gran fuerza oral y musical, no un guion teatral.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué eligió Pablo Neruda un título en inglés ("Walking Around") para un poema escrito en español sobre la alienación urbana?',
    answer: 'Refuerza la sensación de extrañamiento e impersonalidad moderna anglosajona',
    distractors: [
      'Porque olvidó cómo expresar la idea de caminar en lengua española',
      'Para celebrar la expansión comercial estadounidense en América Latina',
      'Porque el poema fue traducido originalmente desde una novela medieval inglesa',
    ],
    rationale: 'El anglicismo del título subraya el desarraigo lingüístico y cultural del hablante errante en ciudades impersonales marcadas por la modernidad mercantil.',
    wrongReasons: [
      'Neruda, premio Nobel, eligió el título en inglés por efecto estilístico deliberado.',
      'el tono de asfixia y cansancio critica justamente la rutina mercantil moderna.',
      'el poema fue compuesto originalmente en español durante su estancia diplomática en Asia.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Si comparas el tratamiento de la identidad colectiva en "Balada de los dos abuelos" (Guillén) y "Mujer negra" (Morejón), ¿qué evolución histórica observas?',
    answer: 'Guillén celebra el mestizaje; Morejón centra la voz épica femenina negra',
    distractors: [
      'Ambos poemas silencian la experiencia histórica de la esclavitud atlántica',
      'Guillén escribe en prosa naturalista y Morejón en sonetos petrarquistas',
      'Ninguno de los dos poemas relaciona historia cubana con orgullo identitario',
    ],
    rationale: 'Ambos poetas cubanos denuncian la trata esclavista y afirman orgullo afrocaribeño: Guillén sintetiza la doble herencia masculina (Facundo/Federico), mientras Morejón reivindica el protagonismo histórico de la mujer negra.',
    wrongReasons: [
      'los dos poemas nombran explícitamente el barco esclavista, el látigo y la resistencia.',
      'ambos son poemas modernos de gran potencia rítmica en verso libre y anafórico.',
      'la reconstrucción digna de la historia cubana es el núcleo de ambos textos.',
    ],
  },

  // Topic 6.4 Voz poética femenina, autonomía e identidad (6 items)
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "Peso ancestral" (1919) de la poeta argentina Alfonsina Storni, ¿qué norma patriarcal heredada confronta la voz femenina?',
    answer: 'El mandato generacional que prohíbe al varón llorar y expresar vulnerabilidad',
    distractors: [
      'La libertad emocional plena que gozaban los hombres y mujeres del siglo XIX',
      'La prohibición legal de publicar poemas sobre paisajes marinos',
      'El elogio incondicional a la dureza insensible de los antepasados masculinos',
    ],
    rationale: 'Cuando el interlocutor repite orgulloso que ni su padre ni su abuelo lloraron, Storni muestra cómo esa coraza emocional envenena las relaciones afectivas ("toda la amargura de siglos").',
    wrongReasons: [
      'el poema denuncia precisamente la represión afectiva heredada por siglos.',
      'trata sobre normas emocionales de género y no sobre censura paisajística.',
      'Storni cuestiona con dolor e ironía esa dureza "de acero", jamás la elogia.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el cierre de "Peso ancestral" ("Así me dijo, y una lágrima / cayó de sus ojos y fue a mi boca: / más veneno yo no he bebido nunca / en otro vaso así pequeño"), ¿qué simboliza el "veneno" de esa única lágrima?',
    answer: 'El dolor acumulado durante siglos de represión masculina vertido sobre la mujer',
    distractors: [
      'Un veneno químico real empleado en una intriga policial contemporánea',
      'La alegría ligera de una reconciliación sin huellas del pasado',
      'El desprecio de la hablante hacia las personas sensibles que lloran',
    ],
    rationale: 'La hipérbole y metáfora del "veneno en vaso pequeño" condensan el peso histórico del machismo: siglos de emociones reprimidas hieren profundamente cuando recaen sobre la mujer.',
    wrongReasons: [
      'la imagen es estrictamente metafórica y emocional, no un crimen policial.',
      'el sabor a "veneno" expresa amargura honda y no ligereza alegre.',
      'el poema critica la prohibición ancestral de llorar, no la sensibilidad genuina.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "A Julia de Burgos" (1938) de Julia de Burgos, ¿cómo caracteriza la poeta al "yo" auténtico frente al "tú" sumiso?',
    answer: 'El "yo" es libre, indómito y veraz; el "tú" es una muñeca social obediente',
    distractors: [
      'El "yo" busca aprobación aristocrática mientras el "tú" escribe poesía rebelde',
      'Ambos pronombres elogian por igual el matrimonio convencional tradicional',
      'El poema narra una disputa comercial entre dos vecinas de San Juan',
    ],
    rationale: 'A través de una serie fulgurante de antítesis ("Tú eres flor de aristocracia; y yo, la flor del pueblo"), Burgos separa su vocación poética libre de las expectativas burguesas impuestas.',
    wrongReasons: [
      'los polos están invertidos: el "tú" encarna la máscara aristocrática y el "yo" la rebeldía.',
      'la voz poética rechaza frontalmente someterse al molde doméstico convencional.',
      'el conflicto es un desdoblamiento interno de la propia identidad de Julia de Burgos.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "A Julia de Burgos", ¿qué simbolizan las metáforas naturales con que se identifica el "yo" ("río", "llama", "rocinante", "vida")?',
    answer: 'Energía creativa libre, movimiento incontenible y ruptura con la pasividad',
    distractors: [
      'Sumisión silenciosa dentro de los muros cerrados del hogar tradicional',
      'Frialdad metálica e indiferencia hacia la justicia social y el pueblo',
      'Resignación melancólica ante el fin inevitable de la poesía moderna',
    ],
    rationale: 'Frente a imágenes estáticas y artificiales aplicadas al "tú" ("muñeca", "rizos", "mentira social"), la naturaleza viva y el eco quijotesco ("Rocinante") exaltan autonomía y compromiso.',
    wrongReasons: [
      'el encierro pasivo caracteriza al "tú" social rechazado por la poeta.',
      'el "yo" se identifica precisamente con fuego, vida y solidaridad con el pueblo.',
      'el tono del cierre es combativo, victorioso y lleno de fe en la voz libre.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Mujer negra" (1975) de la poeta cubana Nancy Morejón, ¿cómo evoluciona la voz lírica desde el inicio ("Todavía huelo la espuma del mar que me hicieron atravesar") hasta el final?',
    answer: 'Pasa de la memoria traumática de la esclavitud a la rebelión y plena agencia histórica',
    distractors: [
      'Permanece resignada en silencio sin mencionar resistencia ni liberación',
      'Relata únicamente un viaje turístico contemporáneo por playas caribeñas',
      'Niega cualquier vínculo entre las mujeres afrodescendientes y la historia cubana',
    ],
    rationale: 'Mediante verbos contundentes en primera persona ("Bordé", "Me rebelé", "Anduve", "Me sublevé", "Trabajé mucho más"), Morejón convierte el "yo" en sujeto colectivo protagonista de la nación cubana.',
    wrongReasons: [
      'la resistencia cimarrona y la agencia emancipadora son el eje ascendente del poema.',
      'el cruce del mar evoca explícitamente la trata transatlántica ("me hicieron atravesar").',
      'el poema reivindica a la mujer negra como constructora esencial de la patria.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando "A Julia de Burgos" (Burgos) y "Borges y yo" (Borges) bajo "La dualidad del ser", ¿qué contraste clave emerge?',
    answer: 'Burgos combate con pasión las normas patriarcales; Borges reflexiona con ironía serena',
    distractors: [
      'Ambos autores escriben sonetos barrocos idénticos sobre el carpe diem',
      'Borges denuncia el machismo colonial mientras Burgos analiza laberintos',
      'Ninguno de los dos distingue entre la persona íntima y la imagen pública',
    ],
    rationale: 'Ambos textos escinden la identidad entre el "yo" privado y la figura pública, pero Burgos usa tono apasionado de liberación feminista y Borges adopta una prosa breve irónica y metafísica.',
    wrongReasons: [
      'Burgos escribe poesía libre moderna y Borges prosa breve ensayístico-ficcional.',
      'los temas están intercambiados: la crítica de género es central en Burgos.',
      'el desdoblamiento entre ser íntimo e imagen externa es exactamente su puente temático.',
    ],
  },

  // Topic 6.5 Verso libre, imágenes sensoriales y escenografía dramática (6 items)
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Al abandonar la métrica regular y la rima fija en el siglo XX, ¿con qué recursos mantiene cohesión musical la poesía en verso libre (Neruda, Morejón)?',
    answer: 'Anáforas, paralelismos sintácticos, encabalgamientos y ritmo de imágenes',
    distractors: [
      'Uso obligatorio de cuartetos endecasílabos ABBA en todas las estrofas',
      'Eliminación total de metáforas, adjetivos sensoriales y repeticiones',
      'Imitación estricta de la cuaderna vía monorrima medieval',
    ],
    rationale: 'El verso libre no es prosa cortada al azar: crea musicalidad interna mediante repeticiones estructurales (anáfora, paralelismo), pausas expresivas (encabalgamiento) y densidad metafórica.',
    wrongReasons: [
      'los cuartetos ABBA endecasílabos pertenecen a la forma cerrada del soneto clásico.',
      'la poesía vanguardista intensifica precisamente las metáforas y repeticiones rítmicas.',
      'la cuaderna vía pertenece a la poesía clerical medieval del siglo XIII.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué efecto expresivo provoca el encabalgamiento (continuar una frase sintáctica de un verso al siguiente sin pausa) en poemas modernos y clásicos?',
    answer: 'Acelera el ritmo emocional y destaca la palabra que cae al inicio del verso siguiente',
    distractors: [
      'Obliga a detener la lectura completamente cerrando el tema en cada línea',
      'Transforma automáticamente cualquier verso libre en un romance octosílabo',
      'Indica un error de imprenta que debe corregirse borrando signos',
    ],
    rationale: 'Al romper la coincidencia entre pausa sintáctica y final de verso, el encabalgamiento genera tensión, fluidez apasionada y énfasis sonoro sobre el vocablo encabalgado.',
    wrongReasons: [
      'su función es justo la opuesta: enlaza versos con fluidez en vez de cortarlos.',
      'no cambia la medida de sílabas ni convierte un poema en romance tradicional.',
      'es un recurso poético deliberado y ampliamente estudiado en análisis métrico.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el análisis de una obra dramática del siglo XX (como Lorca o Dragún), ¿por qué resultan imprescindibles las acotaciones escénicas además del parlamento hablado?',
    answer: 'Codifican espacio, luz, silencio, vestuario y gestos que revelan subtexto',
    distractors: [
      'Solo indican el precio de las entradas vendidas en la taquilla del teatro',
      'Se leen siempre en voz alta como diálogos románticos entre protagonistas',
      'Están ausentes por completo en el teatro hispánico contemporáneo',
    ],
    rationale: 'En el drama moderno, las acotaciones (el golpe del bastón, el silencio opresivo, el actor caminando en cuatro patas) comunican tensiones emocionales e ideológicas que el diálogo calla.',
    wrongReasons: [
      'las acotaciones orientan la puesta en escena artística, no asuntos de taquilla.',
      'son indicaciones para dirección y actuación, no parlamentos románticos de personajes.',
      'Lorca y Dragún redactaron acotaciones sumamente ricas y cargadas de simbolismo.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué efecto sensorial logra la imagen sinestésica o táctil ("látigo", "sol de mediodía", "muros gruesos", "lágrima de veneno") en la literatura del siglo XX?',
    answer: 'Vuelve físicamente palpable el conflicto emocional, histórico o social',
    distractors: [
      'Vuelve abstracto e indiferente el sufrimiento de los personajes',
      'Sustituye toda dimensión humana por definiciones técnicas de diccionario',
      'Restringe la interpretación del texto a un único dato cronológico',
    ],
    rationale: 'Las imágenes concretas del cuerpo, la temperatura y el dolor despiertan empatía inmediata y anclan temas abstractos —opresión, memoria, alienación— en experiencia sensorial viva.',
    wrongReasons: [
      'las imágenes corporales concretan y acercan la emoción en vez de volverla abstracta.',
      'el lenguaje poético evoca sensaciones ricas, opuestas a entradas de diccionario.',
      'las imágenes simbólicas abren múltiples capas interpretativas más allá de una fecha.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué muchos poetas y dramaturgos hispanos de las décadas de 1920 a 1960 combinaron experimentación vanguardista con compromiso social?',
    answer: 'Consideraron que renovar el lenguaje artístico ayudaba a despertar conciencia crítica',
    distractors: [
      'Porque el compromiso social prohibía emplear metáforas o teatro innovador',
      'Para complacer a gobiernos autoritarios que censuraban el arte moderno',
      'Porque desconocían las crisis económicas y políticas de su propio siglo',
    ],
    rationale: 'Autores como Lorca, Neruda, Guillén y Dragún demostraron que la audacia formal —surrealismo, ritmo afroantillano, teatro del absurdo— potencia la denuncia de injusticias reales.',
    wrongReasons: [
      'sus obras prueban exactamente la alianza fecunda entre metáfora audaz y denuncia social.',
      'muchos sufrieron censura, exilio o persecución precisamente por su voz crítica.',
      'su escritura respondió directamente a dictaduras, desigualdad y guerras del siglo XX.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En un análisis de FRQ 2 comparando el Guernica de Picasso o el muralismo mexicano con la poesía vanguardista de Neruda o Guillén, ¿qué rasgo moderno comparten?',
    answer: 'La fragmentación expresiva y el símbolo audaz para testimoniar dolor y dignidad',
    distractors: [
      'El respeto estricto a las proporciones simétricas renacentistas del siglo XVI',
      'La evasión completa de cualquier sufrimiento histórico o conflicto humano',
      'El uso exclusivo de escenas pastoriles bucólicas sin tensión dramática',
    ],
    rationale: 'Tanto la pintura vanguardista/muralista como la poesía del siglo XX quiebran el realismo académico tradicional para dar forma intensa a la violencia histórica, la alienación y la esperanza.',
    wrongReasons: [
      'el arte vanguardista y expresionista rompe deliberadamente la simetría clásica renacentista.',
      'obras como el Guernica y la poesía social testimonian frontalmente el drama humano.',
      'su estética es intensa y comprometida, ajena al sosiego bucólico pastoril.',
    ],
  },
];

module.exports = { APSLIT_ITEMS_U5_U6 };

#!/usr/bin/env node
'use strict';

// 60 original AP Spanish Literature and Culture items:
// Unit 7: El Boom latinoamericano (30 items: 7.1=6, 7.2=6, 7.3=6, 7.4=6, 7.5=6)
// Unit 8: Escritores contemporáneos de Estados Unidos y España (30 items: 8.1=6, 8.2=6, 8.3=6, 8.4=6, 8.5=6)

const APSLIT_ITEMS_U7_U8 = [
  // ==================== UNIT 7: EL BOOM LATINOAMERICANO (30 items) ====================
  // Topic 7.1 Ficción metafísica, laberintos y tiempo circular (6 items)
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En la prosa breve "Borges y yo" (1960) de Jorge Luis Borges, ¿qué conflicto interior describe el narrador en primera persona?',
    answer: 'La tensión entre el hombre cotidiano íntimo y la celebridad literaria pública',
    distractors: [
      'Una disputa judicial por la herencia de una estancia ganadera en la pampa',
      'La competencia deportiva entre dos hermanos gemelos en Buenos Aires',
      'Un viaje cronístico detallando la conquista española del siglo XVI',
    ],
    rationale: 'El "yo" privado que camina por Buenos Aires y disfruta el café siente que "el otro, a Borges", la figura pública famosa, se apropia de sus gustos y los transforma en literatura.',
    wrongReasons: [
      'no existe pleito legal sobre tierras; el conflicto es estrictamente metaficcional e identitario.',
      'no hay dos hermanos biológicos sino el desdoblamiento de un mismo escritor.',
      'el texto es una meditación contemporánea del siglo XX sobre autoría y celebridad.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué paradoja metaficcional corona la oración final de "Borges y yo" ("No sé cuál de los dos escribe esta página")?',
    answer: 'Fundiendo autor privado y persona literaria, borra los límites de la identidad',
    distractors: [
      'Confirma que un editor anónimo robó el manuscrito sin permiso de Borges',
      'Resuelve el conflicto separando definitivamente al hombre de su escritura',
      'Introduce una moraleja moralizante en verso rimado de tradición medieval',
    ],
    rationale: 'Si quien escribe la página podría ser el "yo" íntimo o el famoso "Borges", la escritura misma se vuelve el espejo donde ambos se confunden, encarnando "La creación literaria" y "La dualidad del ser".',
    wrongReasons: [
      'no alude a robo editorial literal sino a la naturaleza paradójica de la autoría.',
      'la incertidumbre final entrelaza todavía más ambas identidades en lugar de separarlas.',
      'Borges concluye con ambigüedad filosófica abierta, nunca con moraleja cerrada.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el cuento "El Sur" de Jorge Luis Borges, ¿por qué deja el autor deliberadamente abierta la interpretación del viaje final de Juan Dahlmann hacia la pampa?',
    answer: 'Puede leerse como viaje real o como sueño heroico agonizante en el sanatorio',
    distractors: [
      'Porque el relato carece de cualquier pista sobre la herida en la cabeza',
      'Para confirmar sin duda alguna que Dahlmann nunca visitó un hospital',
      'Porque Borges pretendía escribir una guía turística realista del ferrocarril',
    ],
    rationale: 'Simetrías sutiles —el libro Las mil y una noches, el gato mágico, la semejanza entre el empleado del sanatorio y el almacenero— permiten leer el duelo criollo como muerte soñada elegida por Dahlmann.',
    wrongReasons: [
      'la septicemia en el sanatorio es justamente la clave que abre la doble lectura onírica.',
      'la primera mitad del cuento detalla la herida y la cirugía hospitalaria de Dahlmann.',
      'los símbolos borgianos apuntan al destino y la ficción, no al realismo ferroviario.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué dualidad cultural argentina encarna la genealogía de Juan Dahlmann en "El Sur" (nieto de un pastor evangélico alemán y de un militar criollo muerto en la frontera)?',
    answer: 'La tensión clásica entre cultura letrada europea y tradición gaucha romántica',
    distractors: [
      'La oposición entre la España medieval morisca y el Renacimiento italiano',
      'El contraste entre el habla chicana rural y la prensa española de 1980',
      'La rivalidad comercial entre pescadores andaluces y mineros chilenos',
    ],
    rationale: 'Bibliotecario urbano de herencia alemana que elige románticamente el coraje del abuelo criollo, Dahlmann refleja el dilema histórico argentino entre "civilización" europea y mito del Sur.',
    wrongReasons: [
      'la historia se sitúa en la Argentina del siglo XX y no en la Iberia medieval.',
      'el ámbito chicano y la España posfranquista corresponden a Unit 8.',
      'los oficios mencionados pertenecen a otros relatos del curso como Tirso o Lillo.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué simbolizan los motivos recurrentes de espejos, laberintos, bibliotecas y relojes de arena en la ficción de Jorge Luis Borges?',
    answer: 'La naturaleza infinita, ilusoria y autorreflexiva del tiempo y la ficción',
    distractors: [
      'El apego estricto al costumbrismo rural y al determinismo minero',
      'El rechazo borgiano hacia los libros, las citas y la intertextualidad',
      'La descripción documental de la vida obrera en fábricas argentinas',
    ],
    rationale: 'Los espejos multiplican identidades, el laberinto figura el enigma del universo y el reloj de arena encarna la fugacidad temporal, ejes filosóficos de toda la obra de Borges.',
    wrongReasons: [
      'Borges se apartó deliberadamente del costumbrismo y del determinismo naturalista.',
      'la intertextualidad erudita y la biblioteca son precisamente el corazón de su escritura.',
      'ese tema laboral pertenece a autores como Dragún o Lillo, no a la metafísica borgiana.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Cómo enlaza "El Sur" de Borges con "La noche boca arriba" de Cortázar bajo el tema de "El tiempo y el espacio"?',
    answer: 'Ambos desdibujan la frontera entre hospital moderno y sueño o pasado mítico',
    distractors: [
      'Ambos son dramas teatrales en verso con acotaciones de iluminación',
      'Ambos concluyen restaurando con certeza racional la vigilia cotidiana',
      'Ambos satirizan la avaricia del clero español en el siglo XVI',
    ],
    rationale: 'En ambos cuentos argentinos, la fiebre hospitalaria abre paso a un plano alterno (la pampa criolla o la Guerra Florida azteca) que desafía el tiempo lineal y la percepción racional.',
    wrongReasons: [
      'los dos textos son cuentos narrativos modernos en prosa, no piezas dramáticas.',
      'los dos desenlaces sostienen o invierten la ambigüedad onírica en vez de cerrarla.',
      'la sátira anticlerical del siglo XVI pertenece a Lazarillo de Tormes.',
    ],
  },

  // Topic 7.2 Lo fantástico urbano y la ambigüedad narrativa (6 items)
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "La noche boca arriba" (1956) de Julio Cortázar, ¿qué dos planos narrativos alternan hasta invertirse completamente en el desenlace?',
    answer: 'Un motociclista herido en un hospital y un moteca perseguido en la selva',
    distractors: [
      'Un noble medieval español y un campesino gallego emigrando a América',
      'Dos poetas románticos debatiendo sobre métrica en un café de Madrid',
      'Una cooperativa cafetalera colombiana y una escuela bilingüe moderna',
    ],
    rationale: 'Cortázar entrelaza magistralmente la ciudad contemporánea (moto, asfalto, anestesia) con la fuga nocturna de un guerrero moteca antes de la Guerra Florida, invirtiendo cuál es el sueño.',
    wrongReasons: [
      'los dos planos corresponden al siglo XX urbano y al México prehispánico, no a Galicia ni al medievo.',
      'no se trata de un debate literario en un café sino de persecución y hospitalización.',
      'ese escenario socioeconómico pertenece a la cultura contemporánea y no al cuento de Cortázar.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué detalle sensorial insólito —que el propio protagonista nota con extrañeza— anuncia en "La noche boca arriba" que el sueño no es realmente un sueño?',
    answer: 'Olores intensos de pantano, guerra e incienso que dominan el plano azteca',
    distractors: [
      'El sonido de un reloj digital moderno resonando en medio de la selva',
      'La lectura explícita de una carta explicativa firmada por el médico',
      'La ausencia completa de sensaciones físicas durante la persecución',
    ],
    rationale: 'El protagonista se sorprende al percibir olores intensos ("nunca había soñado olores"), pista magistral de Cortázar de que el plano prehispánico es su vigilia real y el hospital la pesadilla.',
    wrongReasons: [
      'en el mundo prehispánico no hay relojes digitales sino tambores, antorchas y olores selváticos.',
      'el relato jamás entrega una carta explicativa; construye el giro mediante pistas sensoriales.',
      'las sensaciones de olor, barro, humedad y dolor son intensísimas en la fuga nocturna.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el cuento "Chac Mool" (1954) de Carlos Fuentes, ¿cómo comienza el vínculo perturbador entre el burócrata Filiberto y la escultura precolombina?',
    answer: 'Compra una réplica del dios de la lluvia que cobra vida y lo domina en su sótano',
    distractors: [
      'Trabaja como arqueólogo en Yucatán y dona la estatua a un museo público',
      'Destruye la escultura el primer día resolviendo felizmente el misterio',
      'Viaja a España para comparar la estatua con los molinos de Don Quijote',
    ],
    rationale: 'Al instalar el Chac Mool en el sótano inundado de su casa en Ciudad de México, la piedra se ablanda en carne viva y somete a Filiberto, encarnando el retorno inquietante del pasado.',
    wrongReasons: [
      'Filiberto es un oficinista urbano que compra la pieza en el mercado de la Lagunilla.',
      'lejos de destruirla, Filiberto queda subyugado por la figura hasta huir hacia Acapulco.',
      'la acción transcurre entre Ciudad de México y Acapulco sin relación con España.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué efecto de ambigüedad y verosimilitud produce la estructura de doble narrador en "Chac Mool" (el amigo racional que lee el diario póstumo de Filiberto)?',
    answer: 'Contrasta la duda del amigo con la aparición final del ser vivo en la casa',
    distractors: [
      'Prueba desde la primera página que Filiberto mentía para hacer una broma',
      'Convierte la narración en un poema lírico en versos alejandrinos',
      'Elimina todo suspenso explicando racionalmente la muerte de Filiberto',
    ],
    rationale: 'El amigo cree al principio que Filiberto enloqueció, pero al abrirle la puerta un indio amarillo y húmedo con olor a loción al final, lo fantástico invade irrefutablemente la realidad.',
    wrongReasons: [
      'el desenlace inquietante confirma la presencia real de la figura en casa de Filiberto.',
      '"Chac Mool" es un cuento fantástico en prosa epistolar-diarística, no poesía.',
      'precisamente el cierre quiebra toda explicación racional y deja abierto lo fantástico.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Más allá del suspenso sobrenatural, ¿qué lectura histórico-cultural encierra "Chac Mool" de Carlos Fuentes sobre el México moderno del siglo XX?',
    answer: 'El pasado indígena reprimido persiste vivo bajo la superficie burocrática moderna',
    distractors: [
      'La cultura prehispánica desapareció sin dejar huella alguna en Ciudad de México',
      'La modernidad industrial borró toda tensión entre pasado y presente',
      'Los burócratas urbanos valoran únicamente la poesía romántica cubana',
    ],
    rationale: 'El sótano inundado bajo la casa burguesa funciona como metáfora del inconsciente histórico mexicano: las raíces indígenas negadas emergen con fuerza cuando se intenta cosificarlas como adorno.',
    wrongReasons: [
      'el retorno poderoso del Chac Mool demuestra exactamente la vigencia viva de ese pasado.',
      'el cuento expone la fricción intensa entre el México antiguo y la modernidad burocrática.',
      'el relato analiza identidad mexicana contemporánea sin vincularse al Romanticismo cubano.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué rasgo narrativo comparten "La noche boca arriba" (Cortázar) y "Chac Mool" (Fuentes) frente a la visión lineal del tiempo occidental?',
    answer: 'La irrupción del pasado prehispánico desborda el presente urbano moderno',
    distractors: [
      'Ambos ubican su acción exclusivamente en aldeas rurales españolas del XIX',
      'Los dos emplean narración en segunda persona en una cola de supermercado',
      'Ambos presentan un final optimista donde triunfa la tecnología moderna',
    ],
    rationale: 'Tanto la Guerra Florida azteca en Cortázar como el dios de la lluvia en Fuentes fracturan la seguridad racional de la ciudad del siglo XX, mostrando la superposición viva de tiempos.',
    wrongReasons: [
      'ambos textos son hispanoamericanos urbanos del siglo XX con presencia prehispánica.',
      'el supermercado en segunda persona corresponde a Rosa Montero en Unit 8.',
      'en ambos cuentos el protagonista sucumbe ante la fuerza inexorable del plano mítico.',
    ],
  },

  // Topic 7.3 Realismo mágico, mitología rural y denuncia (6 items)
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "El ahogado más hermoso del mundo" (1968) de Gabriel García Márquez, ¿cómo reaccionan las mujeres y hombres del pueblo costero ante el gigantesco cadáver traído por el mar?',
    answer: 'Lo imaginan noble, lo bautizan Esteban y deciden transformar la aridez de su aldea',
    distractors: [
      'Lo arrojan de inmediato al océano por temor supersticioso sin mirarlo',
      'Llaman a científicos extranjeros para redactar un informe forense frío',
      'Se pelean violentamente por robar sus joyas de oro y plata',
    ],
    rationale: 'Las mujeres lo limpian con devoción, le cosen ropa y proyectan en "Esteban" grandeza y ternura, inspirando a todo el pueblo a plantar flores y abrir puertas anchas para el futuro.',
    wrongReasons: [
      'la comunidad lo acoge con asombro poético y le celebra el funeral más espléndido posible.',
      'no interviene ningún forense; la reacción del pueblo es mítica, imaginativa y comunal.',
      'el cuerpo llega desnudo y cubierto de algas marinas, sin joyas ni codicia material.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué recurso estilístico emblemático del realismo mágico utiliza García Márquez al describir a Esteban tan pesado y alto que hacía temblar el piso y apenas cabía en las casas?',
    answer: 'Hipérbole poética narrada con naturalidad cotidiana sin explicación racional',
    distractors: [
      'Austeridad lacónica desprovista de adjetivos y exageraciones',
      'Sátira picaresca en primera persona dirigida a un funcionario real',
      'Escansión métrica en versos octosílabos con rima asonante fija',
    ],
    rationale: 'La hipérbole desmesurada —presentada con el tono calmo de un cronista aldeano— es la firma del realismo mágico garciamarquiano, convirtiendo al desconocido en mito renovador.',
    wrongReasons: [
      'la austeridad seca caracteriza a Juan Rulfo, no la exuberancia hiperbólica de este cuento.',
      'el narrador es omnisciente en tercera persona con tono mítico, no epistolar picaresco.',
      'se trata de prosa narrativa lírica del Boom, no de poesía octosílaba.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "La siesta del martes" (1962) de Gabriel García Márquez, ¿qué rasgo moral define a la mujer pobre vestida de luto que viaja con su hija hasta un pueblo abrasador?',
    answer: 'Dignidad serena e inquebrantable frente a la pobreza y la mirada hostil del pueblo',
    distractors: [
      'Vergüenza servil que la hace huir antes de visitar la tumba de su hijo',
      'Codicia material por reclamar una herencia millonaria al párroco local',
      'Poder mágico sobrenatural para hacer llover flores amarillas sobre la plaza',
    ],
    rationale: 'Pese al calor implacable, la sospecha del sacerdote y la multitud curiosa ante la tumba de su hijo ladrón, la madre mantiene la frente en alto con austera entereza humana.',
    wrongReasons: [
      'la mujer enfrenta la multitud con paso firme y visita el cementerio sin retroceder.',
      'solo pide la llave del cementerio para llevar un ramo humilde de flores marchitas.',
      '"La siesta del martes" es una obra maestra de sobrio realismo social, no realismo mágico.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "No oyes ladrar los perros" (El llano en llamas, 1953) de Juan Rulfo, ¿qué tensión emocional domina el diálogo nocturno entre el padre y su hijo herido Ignacio?',
    answer: 'El padre reprocha la vida delictiva de Ignacio pero sigue cargándolo por amor a su madre',
    distractors: [
      'El padre elogia con orgullo los robos y violencia cometidos por su hijo',
      'Ignacio camina sano adelante guiando al padre anciano hacia un hospital',
      'Ambos bromean alegremente mientras viajan en tren hacia Ciudad de México',
    ],
    rationale: 'El padre carga literalmente sobre los hombros el peso físico y moral de Ignacio hacia Tonaya: reniega de sus crímenes ("todo esto que hago no lo hago por usted") mientras su sacrificio prueba compasión profunda.',
    wrongReasons: [
      'el padre condena duramente los crímenes de Ignacio que quebraron el honor familiar.',
      'Ignacio va herido y moribundo a cuestas sobre la espalda de su padre anciano.',
      'caminan a pie de noche por un llano árido y desolado bajo la luna llena.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué simboliza en "No oyes ladrar los perros" la pregunta repetida del padre "¿No ves ya alguna señal? ¿No oyes ladrar los perros?" y la frase final al llegar a Tonaya?',
    answer: 'La búsqueda angustiosa de esperanza y la incomunicación física y moral con Ignacio',
    distractors: [
      'El interés del padre por comprar perros guardianes en la feria del pueblo',
      'La llegada inmediata de ayuda médica que devuelve la salud plena a Ignacio',
      'Un recurso cómico diseñado para aliviar el calor del mediodía selvático',
    ],
    rationale: 'Oír ladrar los perros significaría haber alcanzado el pueblo y la salvación; al final, cuando por fin ladran, Ignacio ya ha muerto o no responde, sellando la tragedia del silencio.',
    wrongReasons: [
      'los ladridos son señal acústica de vida comunitaria y cercanía al médico, no comercio.',
      'el desenlace sugiere la muerte o silencio definitivo de Ignacio al soltarlo el padre.',
      'el relato transcurre de noche en tono intensamente sombrío y trágico.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué trasfondo histórico mexicano ilumina la aridez, la violencia rural y el desamparo comunitario en los cuentos de Juan Rulfo?',
    answer: 'El desencanto posrevolucionario y el abandono persistente del campo rural mexicano',
    distractors: [
      'La opulencia cortesana del virreinato novohispano en el siglo XVII',
      'La prosperidad industrial plena de las grandes urbes europeas',
      'El entusiasmo optimista de las crónicas de conquista del siglo XVI',
    ],
    rationale: 'El llano en llamas retrata el México rural tras la Revolución y la Guerra Cristera: tierras secas, caciquismo, pobreza y promesas incumplidas narradas con voz campesina sobria.',
    wrongReasons: [
      'Rulfo retrata el México rural del siglo XX posterior a la Revolución de 1910.',
      'sus escenarios son pueblos áridos desamparados, no metrópolis europeas prósperas.',
      'su tono es desolado y sobrio, totalmente ajeno a las crónicas imperiales del XVI.',
    ],
  },

  // Topic 7.4 Memoria política, violencia y voces marginadas (6 items)
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "Dos palabras" (1989) de Isabel Allende, ¿cómo escapa la protagonista Belisa Crepusculario de la miseria extrema de su infancia?',
    answer: 'Descubre el poder de la lectura y convierte la venta de palabras en su oficio libre',
    distractors: [
      'Hereda una gran hacienda militar de un coronel adinerado de su región',
      'Emigra hacia Europa abandonando definitivamente el idioma español',
      'Se somete en silencio a las órdenes autoritarias de El Mulato sin hablar',
    ],
    rationale: 'Al leer por primera vez un periódico llevado por el viento, Belisa aprende a leer y escribir sola y funda un oficio ambulante que le da dignidad, voz propia e independencia económica.',
    wrongReasons: [
      'Belisa nace en pobreza extrema y conquista su autonomía mediante su propio ingenio lingüístico.',
      'ella recorre ferias y pueblos latinoamericanos vendiendo historias y cartas en español.',
      'enfrenta con serenidad y dignidad tanto a El Mulato como al temido Coronel.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué manda secuestrar el temido Coronel a Belisa Crepusculario en "Dos palabras"?',
    answer: 'Necesita un discurso persuasivo para ganar elecciones democráticas en vez de usar balas',
    distractors: [
      'Quiere impedir que los campesinos aprendan a leer periódicos en las ferias',
      'Busca que Belisa escriba una novela fantástica sobre laberintos porteños',
      'Desea regalarle la presidencia municipal para retirarse a un convento',
    ],
    rationale: 'Acostumbrado a imponerse por el miedo en la guerra civil, el Coronel comprende que para legitimarse políticamente como presidente necesita la fuerza persuasiva de la palabra.',
    wrongReasons: [
      'el Coronel contrata precisamente el talento verbal de Belisa para cautivar votantes.',
      'le encarga un discurso político presidencial, no una ficción metafísica borgiana.',
      'él ambiciona la presidencia y solo se transforma tras escuchar las dos palabras secretas.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué simboliza el contraste entre el nombre luminoso "Belisa Crepusculario" y el poder armado del Coronel y El Mulato en el cuento de Allende?',
    answer: 'La fuerza poética y creadora del lenguaje capaz de humanizar la violencia',
    distractors: [
      'La derrota absoluta de la imaginación frente al autoritarismo militar',
      'La superioridad de las armas sobre toda forma de comunicación escrita',
      'La indiferencia de la literatura post-Boom hacia las voces femeninas',
    ],
    rationale: 'Belisa inventa su propio nombre ("belleza" y "crepúsculo") y desarma el endurecimiento bélico del Coronel con dos palabras secretas, celebrando la agencia femenina y "La creación literaria".',
    wrongReasons: [
      'el desenlace muestra precisamente el triunfo íntimo y transformador de la palabra.',
      'las armas no logran gobernar ni conmover sin el lenguaje que domina Belisa.',
      'el post-Boom destaca justamente por el auge de autoras y protagonistas femeninas fuertes.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la literatura latinoamericana de la segunda mitad del siglo XX (como Elena Poniatowska o Isabel Allende), ¿qué función cívica cumple la narrativa testimonial y de memoria política?',
    answer: 'Preservar voces silenciadas frente a dictaduras, censura y violencia estatal',
    distractors: [
      'Ocultar los abusos de poder sustituyendo testimonios por elogios oficiales',
      'Evitar cualquier referencia a mujeres, estudiantes o comunidades indígenas',
      'Restringir la escritura literaria exclusivamente a sonetos amorosos clásicos',
    ],
    rationale: 'Frente a regímenes autoritarios y masacres (como Tlatelolco 1968 en México o las dictaduras del Cono Sur), la crónica testimonial y la novela de memoria defendieron la verdad histórica.',
    wrongReasons: [
      'la literatura testimonial denuncia abusos y rescata voces suprimidas por versiones oficiales.',
      'precisamente las mujeres, jóvenes y grupos marginados son el corazón de ese testimonio.',
      'emplea crónica coral, entrevistas, novela y cuento moderno para dar voz a la historia.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué rasgo del "post-Boom" latinoamericano refleja la prosa clara, emotiva y centrada en la agencia femenina de "Dos palabras"?',
    answer: 'Mayor accesibilidad narrativa, protagonismo femenino y crítica directa del autoritarismo',
    distractors: [
      'Rechazo de toda claridad sintáctica mediante acertijos impenetrables sin personajes',
      'Vuelta obligatoria a la estructura enmarcada medieval con moralejas cerradas',
      'Exclusión de temas políticos y amorosos del relato contemporáneo',
    ],
    rationale: 'Autores del post-Boom como Allende heredaron la imaginación del Boom pero la acercaron a un lenguaje fluido, cálido y comprometido con la emancipación femenina y la memoria política.',
    wrongReasons: [
      'el post-Boom privilegió precisamente mayor cercanía emotiva y claridad frente al hermetismo.',
      'Allende deja deliberadamente abiertas las dos palabras secretas sin moraleja cerrada.',
      'el relato entrelaza abiertamente poder político, discurso y transformación afectiva.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al comparar la autonomía a través del lenguaje en Sor Juana (siglo XVII) y Belisa Crepusculario en Allende (siglo XX), ¿qué puente temático une ambas figuras?',
    answer: 'El dominio intelectual de la palabra les permite desafiar estructuras masculinas de poder',
    distractors: [
      'Ambas renuncian a la lectura para someterse silenciosamente a autoridades armadas',
      'Ambas escriben en redondillas octosílabas sobre mitología griega clásica',
      'Ninguna de las dos enfrenta obstáculos socioeconómicos o de género',
    ],
    rationale: 'Separadas por tres siglos, tanto Sor Juana en su sátira filosófica como Belisa vendiendo discursos utilizan la palabra como instrumento soberano de dignidad frente al poder patriarcal.',
    wrongReasons: [
      'ambas hacen justamente del saber y la palabra su escudo de libertad.',
      'solo Sor Juana escribe en redondillas; "Dos palabras" es un cuento moderno en prosa.',
      'ambas superan fuertes barreras de género y desigualdad para afirmar su voz.',
    ],
  },

  // Topic 7.5 Técnicas del Boom: narrador no fiable, fragmentación e intertextualidad (6 items)
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué exige el concepto de "lector activo" promovido por los escritores del Boom latinoamericano (Cortázar, Borges, Fuentes, Rulfo)?',
    answer: 'Reconstruir saltos temporales, llenar silencios e interpretar ambigüedades por sí mismo',
    distractors: [
      'Aceptar pasivamente un resumen lineal con una moraleja explicada al final',
      'Ignorar las pistas sensoriales y leer cada símbolo de forma estrictamente literal',
      'Omitir la relectura porque toda obra del Boom posee un solo sentido simple',
    ],
    rationale: 'Cortázar llamó "lector cómplice" a quien participa activamente ensamblando fragmentos, analepsis, cambios de focalización y finales abiertos característicos de la nueva narrativa.',
    wrongReasons: [
      'el Boom rechaza precisamente la pasividad del lector ante tramas lineales cerradas.',
      'las pistas sensoriales y simbólicas son claves para descifrar giros como el de Cortázar.',
      'las obras de Borges, Rulfo y Cortázar invitan deliberadamente a múltiples lecturas.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué técnica temporal emplea un relato del Boom cuando interrumpe el presente narrativo para insertar un recuerdo decisivo del pasado?',
    answer: 'Analepsis (retrospección o flashback) que ilumina traumas o motivos presentes',
    distractors: [
      'Sinalefa, fusión métrica de vocales contiguas en un verso endecasílabo',
      'Polimetría, alternancia de metros poéticos en comedias del Siglo de Oro',
      'Apóstrofe, interpelación directa a una tormenta romántica',
    ],
    rationale: 'La analepsis (salto al pasado) y la prolepsis (anticipación futura) rompen la cronología lineal tradicional para reflejar cómo opera la memoria psicológica e histórica.',
    wrongReasons: [
      'la sinalefa pertenece a la escansión poética y no a la estructura temporal narrativa.',
      'la polimetría es un rasgo del teatro en verso del siglo XVII.',
      'el apóstrofe es una figura retórica de interpelación, no un salto cronológico.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Cómo se reconoce a un "narrador no fiable" o de percepción limitada en cuentos modernos como "El Sur" o "Chac Mool"?',
    answer: 'Sus contradicciones, fiebre o sesgos obligan al lector a dudar de su versión literal',
    distractors: [
      'Declara con autoridad divina infalible los pensamientos exactos de todos',
      'Incluye notas históricas verificadas por una academia oficial en cada página',
      'Narra siempre en verso rimado confirmando una única verdad indiscutible',
    ],
    rationale: 'Filtrar el relato por la fiebre hospitalaria (Dahlmann), el diario desesperado (Filiberto) o el escepticismo limitado del amigo siembra ambigüedad interpretativa en el lector.',
    wrongReasons: [
      'eso define al narrador omnisciente decimonónico, opuesto al narrador limitado o no fiable.',
      'los textos de ficción fantástica juegan con la duda y no con actas académicas infalibles.',
      'se trata de prosa moderna cargada de ambigüedad, no de verso dogmático.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué factor histórico-cultural impulsó la difusión internacional del Boom latinoamericano durante las décadas de 1960 y 1970?',
    answer: 'El auge editorial transatlántico (Barcelona/América) y la audacia formal latinoamericana',
    distractors: [
      'La prohibición europea de traducir novelas escritas en lengua española',
      'La desaparición total de revistas culturales y librerías en América Latina',
      'El regreso obligatorio a las crónicas de conquista del siglo XVI',
    ],
    rationale: 'Editoriales en Buenos Aires, México y Barcelona difundieron globalmente a García Márquez, Cortázar, Fuentes y Vargas Llosa, situando la narrativa hispanoamericana en el centro mundial.',
    wrongReasons: [
      'al contrario, las novelas del Boom fueron traducidas masivamente a decenas de idiomas.',
      'las revistas literarias y casas editoriales latinoamericanas vivieron una efervescencia notable.',
      'el Boom triunfó precisamente por su experimentación radical contemporánea.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Cómo opera la intertextualidad en el Boom cuando Borges cita Las mil y una noches en "El Sur" o cuando Cortázar y Fuentes evocan el México prehispánico?',
    answer: 'Teje resonancias simbólicas con mitos y libros previos que enriquecen el sentido',
    distractors: [
      'Demuestra falta de imaginación original para crear tramas propias',
      'Obliga al lector a olvidar el argumento principal del cuento moderno',
      'Elimina toda conexión entre la literatura latinoamericana y la historia',
    ],
    rationale: 'Los ecos literarios y míticos añaden capas profundas de significado —destino, magia, pasado vivo— sin necesidad de explicaciones explícitas.',
    wrongReasons: [
      'la intertextualidad consciente es un sello de maestría estética, nunca falta de originalidad.',
      'las referencias iluminan directamente el conflicto del protagonista moderno.',
      'precisamente vinculan la narrativa contemporánea con la memoria literaria e histórica.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Si comparas el realismo del siglo XIX (Pardo Bazán) con la narrativa del Boom (Cortázar, Borges), ¿cuál es el cambio estructural más radical?',
    answer: 'El paso de causalidad lineal y narrador omnisciente a tiempo fragmentado y ambigüedad',
    distractors: [
      'El abandono total de temas sociales o psicológicos en el siglo XX',
      'La sustitución de la prosa narrativa por romances octosílabos medievales',
      'La eliminación completa de escenarios urbanos modernos en el Boom',
    ],
    rationale: 'Mientras el Realismo clásico privilegiaba cronología clara, causa-efecto observable y tercera persona sólida, el Boom quebró el tiempo lineal y multiplicó planos de realidad y duda.',
    wrongReasons: [
      'el Boom profundizó enormemente tanto en la psicología interior como en conflictos históricos.',
      'tanto el Realismo como el Boom son movimientos eminentemente narrativos en prosa.',
      'Buenos Aires y Ciudad de México ocupan un lugar central en Borges, Cortázar y Fuentes.',
    ],
  },

  // ==================== UNIT 8: ESCRITORES CONTEMPORÁNEOS (EE. UU. Y ESPAÑA) (30 items) ====================
  // Topic 8.1 Narrativa chicana y migración laboral (6 items)
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En ...y no se lo tragó la tierra (1971) del escritor chicano Tomás Rivera, ¿qué comunidad protagoniza los relatos breves y viñetas?',
    answer: 'Familias jornaleras mexicano-estadounidenses que migran siguiendo las cosechas',
    distractors: [
      'Aristócratas españoles debatiendo en salones cortesanos del siglo XVII',
      'Estudiantes universitarios europeos viajando por playas del Mediterráneo',
      'Conquistadores coloniales escribiendo informes sobre Tenochtitlán',
    ],
    rationale: 'Escrita originalmente en español en Texas, la obra de Rivera dignifica la vida cotidiana, la solidaridad, el calor agotador y las luchas educativas de los trabajadores agrícolas migrantes.',
    wrongReasons: [
      'los protagonistas son trabajadores rurales migrantes del siglo XX en Estados Unidos.',
      'la obra retrata el esfuerzo agrícola duro en Texas y el Medio Oeste, no vacaciones.',
      'las crónicas de conquista pertenecen al siglo XVI de Unit 2.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el capítulo titular "...y no se lo tragó la tierra", cuando el joven protagonista maldice indignado ante la injusticia que golpea a su familia y descubre que la tierra no lo devora, ¿qué simboliza ese instante?',
    answer: 'Despertar de conciencia crítica y liberación frente al fatalismo resignado',
    distractors: [
      'Castigo sobrenatural inmediato que hunde al joven bajo el campo agrícola',
      'Aceptación pasiva de que la explotación laboral es voluntad inmutable',
      'Rechazo despectivo hacia el sacrificio de su padre y su hermano menor',
    ],
    rationale: 'Al desafiar el temor supersticioso que justificaba la sumisión ("si maldices te traga la tierra"), el muchacho siente paz y fortaleza propia para cuestionar la explotación injusta.',
    wrongReasons: [
      'el título mismo confirma que la tierra NO se lo tragó, rompiendo el miedo paralizante.',
      'el episodio marca justamente el paso de la resignación pasiva a la lucidez crítica.',
      'su indignación nace precisamente del amor profundo por su padre y su hermano insolados.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el episodio "La noche buena" de ...y no se lo tragó la tierra, ¿qué evidencia la experiencia angustiosa de doña María al intentar comprar regalos navideños en el centro?',
    answer: 'El choque cultural, la barrera lingüística y la vulnerabilidad ante el consumismo',
    distractors: [
      'La integración sencilla y abundante que disfrutaba la familia en las tiendas',
      'El desinterés de la madre por dar alegría a sus hijos en Navidad',
      'Un cuento fantástico donde los juguetes cobran vida mágicamente',
    ],
    rationale: 'Abrumada por la multitud, el inglés desconocido y la presión comercial, doña María sufre ansiedad y es detenida injustamente, ilustrando "Las sociedades en contacto" y marginación.',
    wrongReasons: [
      'el episodio dramatiza precisamente el miedo, la desorientación y la marginación urbana.',
      'doña María sale pese a su temor movida únicamente por el cariño hacia sus hijos.',
      'el relato es profundamente realista y humano, sin elementos mágicos.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué logra Tomás Rivera al abrir el libro con "El año perdido" y cerrarlo con "Debajo de la casa", donde el protagonista reconstruye mentalmente las voces de toda su comunidad?',
    answer: 'Une las viñetas dispersas en una estructura circular de memoria colectiva',
    distractors: [
      'Demuestra que los capítulos fueron publicados desordenados por error editorial',
      'Elimina toda voz comunitaria para enfocarse únicamente en paisajes vacíos',
      'Imita la estructura de tres jornadas en verso del teatro barroco español',
    ],
    rationale: 'Escondido debajo de la casa pensando en las historias del año, el joven descubre que recordar y narrar a su gente da unidad, sentido y permanencia a una comunidad desplazada.',
    wrongReasons: [
      'el marco circular entre apertura y cierre responde a un diseño narrativo sumamente cuidado.',
      'bajo la casa resuenan justamente todas las voces anónimas del pueblo migrante.',
      'es narrativa chicana contemporánea en prosa fragmentada, no drama barroco.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué importancia histórica tuvo que Tomás Rivera escribiera ...y no se lo tragó la tierra en español popular tejano en 1971 durante el Movimiento Chicano?',
    answer: 'Legitimó el español de EE. UU. y la voz obrera como literatura canónica',
    distractors: [
      'Demostró que el español había desaparecido del suroeste estadounidense',
      'Rechazó el habla cotidiana familiar usando solo cultismos latinos barrocos',
      'Apartó la literatura chicana de cualquier vínculo con la justicia social',
    ],
    rationale: 'En sintonía con la lucha campesina y cultural chicana, Rivera convirtió el español vivo de la frontera y las experiencias jornaleras en literatura universalmente reconocida.',
    wrongReasons: [
      'la propia obra prueba la vitalidad creativa y cotidiana del español en Estados Unidos.',
      'su gran logro estético es elevar la oralidad sencilla y auténtica de la comunidad.',
      'la obra dialoga directamente con la dignidad laboral y los derechos civiles chicanos.',
    ],
  },
  {
    unit: 8, topicId: '8.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando "...y no se lo tragó la tierra" (Rivera) con "El chiflón del diablo" (Lillo), ¿qué diferencia tonal destaca en sus desenlaces ante la injusticia laboral?',
    answer: 'Lillo cierra en fatalismo trágico; Rivera abre paso a la conciencia y memoria digna',
    distractors: [
      'Rivera celebra la explotación agrícola mientras Lillo la ignora por completo',
      'Ambos cuentos transcurren dentro de una misma mina de carbón en Chile',
      'Ninguno de los dos retrata el sufrimiento de familias trabajadoras',
    ],
    rationale: 'El determinismo naturalista de Lillo aplasta sin salida a la familia minera, mientras el joven de Rivera despierta a la autonomía interior y a la solidaridad comunitaria a través de la memoria.',
    wrongReasons: [
      'ambos escritores denuncian con profunda empatía la explotación de los trabajadores.',
      'Lillo retrata minas chilenas de carbón y Rivera campos agrícolas en Estados Unidos.',
      'el sacrificio y la dignidad de las familias obreras son el eje central de ambos autores.',
    ],
  },

  // Topic 8.2 Identidad fronteriza, memoria e infancia bicultural (6 items)
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En "Mi caballo mago" (1964) del autor nuevomexicano Sabine Ulibarrí, ¿qué encarna el legendario caballo blanco que corre libre por las montañas de Tierra Amarilla?',
    answer: 'La libertad indómita, la belleza mítica y el ideal de la juventud fronteriza',
    distractors: [
      'Un caballo doméstico obediente vendido en una subasta urbana',
      'Una máquina agrícola moderna que reemplaza las tradiciones rurales',
      'Un símbolo de opresión política impuesto por un gobierno lejano',
    ],
    rationale: 'Envuelto en leyenda por los rancheros hispanos de Nuevo México, el caballo blanco ("mago") simboliza la plenitud libre de la naturaleza y los sueños de la adolescencia.',
    wrongReasons: [
      'el caballo vive salvaje e indomable en las montañas hasta la breve captura del joven.',
      'evoca justamente la naturaleza mítica y la herencia ganadera hispana tradicional.',
      'representa libertad pura e inspiración vital, jamás opresión política.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué rasgos estilísticos dominan la prosa de Sabine Ulibarrí al describir al caballo blanco ("Era blanco. Blanco como el olvido... Era una fantasía, un sueño")?',
    answer: 'Prosa poética rica en símiles, anáforas, aliteración y tono nostálgico lírico',
    distractors: [
      'Informe estadístico árido carente de metáforas y emoción personal',
      'Sátira grotesca absurda propia del teatro experimental porteño',
      'Versos endecasílabos en dos cuartetos y dos tercetos con rima consonante',
    ],
    rationale: 'Ulibarrí combina la memoria autobiográfica con una prosa altamente musical y metafórica que transforma un recuerdo rural juvenil en leyenda poética.',
    wrongReasons: [
      'las comparaciones y el tono exaltado alejan el relato de cualquier informe árido.',
      'el tono es lírico, admirativo y nostálgico, no grotesco ni absurdo.',
      'la obra está escrita en prosa narrativa poética, no en forma de soneto.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "Mi caballo mago", cuando el muchacho logra lazar al caballo blanco y lo encierra en el corral, pero el animal salta la cerca de noche y escapa, ¿qué comprende el narrador?',
    answer: 'La verdadera grandeza no debe enjaularse; el suceso marca su paso a la madurez',
    distractors: [
      'Siente rencor eterno deseando cazar y destruir definitivamente al caballo',
      'Descubre que el caballo nunca existió fuera de una película proyectada',
      'Decide abandonar Nuevo México avergonzado de su familia ranchera',
    ],
    rationale: 'Ver al caballo recuperar su libertad enciende una tristeza luminosa y respetuosa: el narrador madura ("aquel día me hice hombre") al honrar la libertad por encima de la posesión.',
    wrongReasons: [
      'lejos de sentir odio, el joven se alegra en el fondo de que su mito siga libre.',
      'el encuentro en la nieve y el corral es vivido con intensidad real y simbólica.',
      'el orgullo afectuoso de su padre y de la cultura nuevomexicana impregna todo el final.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué legado histórico-cultural preserva la obra de Sabine Ulibarrí dentro del canon de AP Spanish Literature?',
    answer: 'La herencia centenaria hispana y la lengua española viva de Nuevo México',
    distractors: [
      'La historia naval del siglo XVI en los puertos del mar Mediterráneo',
      'La vida cortesana de la nobleza madrileña durante el reinado de Felipe IV',
      'La inmigración europea hacia la Patagonia argentina en el siglo XIX',
    ],
    rationale: 'Nacido en Tierra Amarilla, Ulibarrí defendió la continuidad secular de las comunidades hispanas del suroeste estadounidense, preservando su oralidad, paisajes y dignidad cultural.',
    wrongReasons: [
      'su mundo literario es el Nuevo México rural del siglo XX y no el Mediterráneo.',
      'retrata familias rancheras hispanas estadounidenses, no cortes barrocas madrileñas.',
      'su geografía específica es el suroeste norteamericano y no la Patagonia.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué emplea Ulibarrí el contraste de perspectivas temporales (el adulto que recuerda con nostalgia al adolescente de quince años que fue)?',
    answer: 'Permite unir la emoción intensa juvenil con la reflexión serena del tiempo pasado',
    distractors: [
      'Para burlarse con desprecio de la inocencia infantil de los rancheros',
      'Para confundir al lector ocultando quién narra la historia',
      'Para eliminar toda referencia al entorno natural de las montañas',
    ],
    rationale: 'La distancia retrospectiva entre el "yo" adulto narrador y el "yo" joven protagonista dota al cuento de doble profundidad: revivir la aventura y comprender su sentido iniciático.',
    wrongReasons: [
      'el adulto evoca su adolescencia con ternura respetuosa y jamás con burla.',
      'la voz en primera persona retrospectiva resulta clara, íntima y cálida.',
      'los bosques, la nieve y las montañas de Nuevo México brillan en toda la narración.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando "Mi caballo mago" (Ulibarrí) con ...y no se lo tragó la tierra (Rivera), ¿qué diversidad dentro de la literatura hispana de Estados Unidos ilustran?',
    answer: 'Arraigo lírico rural nuevomexicano frente a denuncia coral de migración jornalera',
    distractors: [
      'Ambos autores presentan una experiencia hispana idéntica sin diferencias regionales',
      'Ulibarrí escribe teatro del absurdo urbano mientras Rivera compone sonetos',
      'Ninguno de los dos aborda la formación de la identidad juvenil bicultural',
    ],
    rationale: 'Leer juntos a Ulibarrí y Rivera demuestra que la literatura en español de Estados Unidos abarca realidades plurales: la herencia rural arraigada de Nuevo México y la lucha migrante tejana.',
    wrongReasons: [
      'sus tonos, escenarios y conflictos sociales muestran precisamente riqueza y diversidad regional.',
      'ambos son narradores en prosa contemporánea (cuento lírico y novela en viñetas).',
      'el despertar hacia la madurez juvenil ocupa un lugar central en ambas obras.',
    ],
  },

  // Topic 8.3 Posmodernismo, género y crítica social en España (6 items)
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el relato "Como la vida misma" (1982) de la escritora española Rosa Montero, ¿qué escena cotidiana sirve de escenario para su crítica sobre la vida urbana contemporánea?',
    answer: 'La impaciencia creciente en la cola de un supermercado madrileño',
    distractors: [
      'Un torneo medieval caballeresco celebrado frente a un castillo',
      'Una expedición fluvial por la selva tropical de Misiones',
      'Una asamblea campesina medieval en los montes de Galicia',
    ],
    rationale: 'Montero convierte una espera trivial ante la caja del supermercado en microcosmos agudo del estrés consumista, el egoísmo cotidiano y la vulnerabilidad absurda del ser humano moderno.',
    wrongReasons: [
      'el relato transcurre en la España urbana contemporánea de finales del siglo XX.',
      'la selva de Misiones pertenece a Horacio Quiroga en Unit 5.',
      'el ámbito gallego rural del siglo XIX corresponde a Emilia Pardo Bazán.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué giro irónico y abrupto sacude el desenlace de "Como la vida misma" justo cuando el protagonista cree haber vencido al fin la fila del supermercado?',
    answer: 'Un atraco absurdo y letal expone lo trivial de su furia previa por unos minutos',
    distractors: [
      'La cajera le regala la compra completa celebrando su enorme paciencia',
      'El supermercado se transforma mágicamente en un palacio renacentista',
      'El protagonista decide mudarse al campo tras conversar con un anciano',
    ],
    rationale: 'La irrupción repentina de la violencia armada destruye en segundos la obsesión mezquina por adelantarse en la fila, haciendo resonar con ironía brutal el título "Como la vida misma".',
    wrongReasons: [
      'el protagonista se muestra exasperado e impaciente y el final resulta trágico e irónico.',
      'no ocurre ninguna transformación mágica; el tono es realista-posmoderno y cáustico.',
      'el cierre irrumpe abruptamente dentro del mismo supermercado sin huida pastoral.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué logra estilísticamente el ritmo acelerado de frases acumulativas y el uso constante del presente de indicativo en "Como la vida misma"?',
    answer: 'Reproduce la ansiedad frenética y la ilusión de urgencia del ritmo urbano',
    distractors: [
      'Genera un sosiego contemplativo similar a un poema pastoril del XVI',
      'Sitúa la acción en un pasado remoto legendario distante del lector',
      'Imita la calma solemne de una crónica jurídica imperial',
    ],
    rationale: 'El presente verbal y la sintaxis vertiginosa —unidos a la segunda persona ("tú")— sumergen al lector en la tensión nerviosa del reloj y del consumo inmediato.',
    wrongReasons: [
      'el ritmo del cuento produce justamente nerviosismo y prisa, nunca sosiego pastoril.',
      'el presente de indicativo vuelve la escena inmediata y contemporánea.',
      'el estilo es coloquial, veloz y periodístico-posmoderno, no solemne ni jurídico.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué contexto histórico español enmarca el auge de autoras como Rosa Montero y el retrato crítico de la sociedad de consumo en los años ochenta?',
    answer: 'La consolidación democrática posfranquista y la rápida modernización urbana',
    distractors: [
      'La censura inquisitorial del siglo XVI bajo el reinado de Felipe II',
      'La pérdida de las colonias ultramarinas en la crisis de 1898',
      'El inicio medieval de la Reconquista en el norte peninsular',
    ],
    rationale: 'Tras 1975, la libertad de expresión, la expansión del periodismo y la incorporación plena de España al consumo moderno impulsaron voces femeninas incisivas sobre la vida urbana.',
    wrongReasons: [
      'Montero publicó en la España democrática de 1982, cuatro siglos tras Felipe II.',
      'el Desastre de 1898 enmarca la Generación del 98 de Unit 5.',
      'el relato aborda la sociedad urbana posmoderna del siglo XX, no la Edad Media.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué el título "Como la vida misma" encierra una ironía doble en el cuento de Rosa Montero?',
    answer: 'La cola refleja cómo malgastamos tiempo en peleas triviales ignorando nuestra fragilidad',
    distractors: [
      'Afirma que hacer fila en el supermercado es la experiencia más feliz posible',
      'Indica que el cuento es una biografía histórica literal de una reina española',
      'Niega que la prisa urbana afecte las relaciones humanas cotidianas',
    ],
    rationale: 'Al igual que en la cola, en la vida entera nos obsesionamos por adelantar al vecino y quejarnos por minutos perdidos hasta que un azar imprevisto interrumpe el recorrido.',
    wrongReasons: [
      'el relato satiriza precisamente la irritación y mezquindad de esa espera.',
      'trata de un ciudadano urbano anónimo en segunda persona, no de biografía real.',
      'el cuento muestra cómo la prisa vuelve hostiles e insolidarios a los desconocidos.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando "Como la vida misma" (Rosa Montero) con "Walking Around" (Pablo Neruda), ¿qué tema moderno comparten pese a ser cuento posmoderno y poema vanguardista?',
    answer: 'La alienación individual y el desgaste espiritual dentro de la rutina urbana',
    distractors: [
      'La exaltación heroica de la guerra y del imperio colonial',
      'La defensa de la honra aristocrática estamental del Siglo de Oro',
      'El empleo del verso alejandrino modernista con mitología griega',
    ],
    rationale: 'Tanto la fatiga surrealista ante sastrerías y oficinas en Neruda como la irritación nerviosa ante cajas registradoras en Montero exponen cómo la ciudad consumista erosiona la humanidad.',
    wrongReasons: [
      'ambos autores critican la deshumanización moderna y rechazan el belicismo.',
      'la honra barroca corresponde a Tirso de Molina y al Lazarillo.',
      'Montero escribe prosa posmoderna y Neruda verso libre surrealista.',
    ],
  },

  // Topic 8.4 Memoria íntima y estética narrativa contemporánea (6 items)
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué rasgo posmoderno caracteriza gran parte de la narrativa contemporánea en español desde fines del siglo XX?',
    answer: 'Hibridez genérica, ironía, medios populares y crítica a verdades cerradas',
    distractors: [
      'Imposición rígida de moralejas cerradas en versos pareados medievales',
      'Rechazo absoluto a cualquier referencia a cultura popular o periodismo',
      'Retorno obligatorio al latín clásico excluyendo el habla cotidiana',
    ],
    rationale: 'La narrativa posmoderna (como la de Montero o relatos fronterizos contemporáneos) cruza periodismo, ironía, cultura urbana y perspectivas subjetivas cuestionando relatos monolíticos.',
    wrongReasons: [
      'el posmodernismo desconfía precisamente de verdades cerradas y moralejas dogmáticas.',
      'el diálogo cercano con prensa, cine y vida cotidiana es un sello posmoderno.',
      'el habla viva y los registros coloquiales nutren la literatura hispana actual.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué la perspectiva infantil o juvenil (como en Rivera y Ulibarrí) resulta tan eficaz en la narrativa contemporánea sobre identidad y memoria?',
    answer: 'Contrasta la mirada fresca y honesta del niño con contradicciones adultas o sociales',
    distractors: [
      'Porque los personajes jóvenes carecen de conflictos emocionales reales',
      'Porque impide que el lector reflexione sobre racismo, trabajo o libertad',
      'Porque obliga al autor a escribir únicamente cuentos infantiles sin crítica',
    ],
    rationale: 'Ver el mundo a través de un niño que descubre la injusticia (Rivera) o la libertad mítica (Ulibarrí) desnaturaliza convenciones adultas y agudiza la empatía del lector.',
    wrongReasons: [
      'ambos protagonistas atraviesan dilemas profundos de fe, dignidad y madurez.',
      'por el contrario, la mirada juvenil hace aún más visible la injusticia o la belleza.',
      'son obras literarias de enorme densidad estética y ética para todo público.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Cómo enriqueció el periodismo literario la prosa de narradoras contemporáneas españolas e hispanoamericanas como Rosa Montero y Elena Poniatowska?',
    answer: 'Aportó ritmo ágil, oído atento al habla real y sensibilidad ante la actualidad social',
    distractors: [
      'Hizo desaparecer la metáfora, la ironía y la construcción psicológica',
      'Restringió sus obras a listas de precios sin personajes ni conflicto',
      'Les impidió abordar la condición femenina y la memoria histórica',
    ],
    rationale: 'La experiencia periodística afinó la observación cotidiana, la economía expresiva y la escucha de voces diversas, tendiendo puentes entre crónica real y ficción contemporánea.',
    wrongReasons: [
      'ambas autoras combinan claridad ágil con fina ironía, lirismo y hondura humana.',
      'sus textos destacan por personajes memorables y tensiones éticas intensas.',
      'precisamente el periodismo potenció su enfoque en género, memoria y derechos.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En relatos contemporáneos que emplean monólogo interior (como Rivera) o segunda persona (como Montero), ¿qué relación se establece con el lector?',
    answer: 'Se suprime la distancia protectora invitando a sentir desde dentro el conflicto',
    distractors: [
      'Se levanta un muro formal distante propio de un tratado legal antiguo',
      'Se ofrece un narrador paternalista que dicta qué debe pensar el lector',
      'Se eliminan por completo las emociones subjetivas de los protagonistas',
    ],
    rationale: 'Tanto entrar sin filtros en el pensamiento del niño migrante como verse interpelado por el "tú" en la cola involucran afectiva y éticamente al lector dentro de la escena.',
    wrongReasons: [
      'estas técnicas acercan psicológicamente al lector en vez de alejarlo.',
      'prescinden del sermón moralizante para provocar experiencia directa y reflexión.',
      'la subjetividad y la tensión interior son el centro mismo de ambos recursos.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Cómo dialoga el tema de "La dualidad del ser" en la narrativa contemporánea de Estados Unidos y España?',
    answer: 'Explora identidades biculturales, memoria frente a presente y máscara urbana',
    distractors: [
      'Afirma que cada individuo posee una identidad fija e inmutable sin matices',
      'Se limita únicamente a duelos caballerescos entre gigantes y molinos',
      'Descarta cualquier vínculo entre lengua, territorio y autopercepción',
    ],
    rationale: 'Ya sea navegando dos culturas e idiomas en el suroeste estadounidense o el abismo entre rutina consumista y conciencia existencial en Madrid, la identidad contemporánea aparece plural y tensa.',
    wrongReasons: [
      'la literatura contemporánea subraya justamente identidades dinámicas y en negociación.',
      'los molinos y caballeros pertenecen a la parodia cervantina del siglo XVII.',
      'lengua y territorio (Texas, Nuevo México, Madrid) son ejes esenciales de estas obras.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al contrastar el tono de "Como la vida misma" (Montero) con el de "Mi caballo mago" (Ulibarrí), ¿qué dos registros de la narrativa hispana contemporánea se aprecian?',
    answer: 'Ironía urbana veloz y desencantada frente a lirismo rural nostálgico y mítico',
    distractors: [
      'Lirismo bucólico rural en Montero frente a humor negro urbano en Ulibarrí',
      'Ambos utilizan exactamente el mismo escenario de supermercado y el mismo tono',
      'Ninguno de los dos emplea recursos estilísticos deliberados en su prosa',
    ],
    rationale: 'La pareja demuestra la enorme amplitud estética de Unit 8: la sátira frenética de la gran ciudad española junto a la memoria poética y mítica de las montañas de Nuevo México.',
    wrongReasons: [
      'los tonos están invertidos: el lirismo rural es de Ulibarrí y la ironía urbana de Montero.',
      'sus escenarios y estilos son polos estéticos completamente distintos.',
      'ambos textos exhiben extraordinario control estilístico (segunda persona veloz vs. prosa poética).',
    ],
  },

  // Topic 8.5 Diálogo intertextual transatlántico contemporáneo (6 items)
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT4', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el ensayo FRQ 4 (Comparación de Textos) del examen AP Spanish Literature, ¿qué organización produce el análisis comparativo más sólido?',
    answer: 'Alternar ambos textos punto por punto según recursos literarios, tema y contexto',
    distractors: [
      'Resumir primero la trama completa del Texto 1 y al final mencionar el Texto 2',
      'Escribir únicamente sobre el poema que prefieres ignorando el segundo texto',
      'Copiar una lista de definiciones de diccionario sin aplicarlas a los fragmentos',
    ],
    rationale: 'Una estructura integrada por ejes analíticos (voz, figuras retóricas, tono, época) obliga a comparar explícitamente similitudes y diferencias en cada párrafo.',
    wrongReasons: [
      'dos resúmenes separados rara vez logran una comparación profunda y sostenida.',
      'la rúbrica exige analizar y contrastar equitativamente los dos textos asignados.',
      'las figuras retóricas solo suman valor analítico cuando explicas su efecto en los textos.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué pareja de obras de distintas épocas ofrece el contraste más fecundo para analizar el tópico del paso del tiempo (carpe diem / memento mori) en FRQ 4?',
    answer: 'Soneto XXIII de Garcilaso (siglo XVI) y Soneto CLXVI de Góngora (siglo XVII)',
    distractors: [
      'Segunda carta de relación de Cortés y "Como la vida misma" de Montero',
      'El Conde Lucanor de Don Juan Manuel y El hombre que se convirtió en perro',
      '"El chiflón del diablo" de Lillo y "Mi caballo mago" de Ulibarrí',
    ],
    rationale: 'Garcilaso y Góngora comparten la misma forma (soneto endecasílabo) y el mismo tópico (carpe diem), permitiendo contrastar con precisión quirúrgica la armonía renacentista y el desengaño barroco.',
    wrongReasons: [
      'ninguna de esas dos obras desarrolla los tópicos poéticos clásicos del carpe diem.',
      'tratan respectivamente autoridad conyugal medieval y deshumanización laboral urbana.',
      'se enfocan en determinismo minero e iniciación juvenil rural, no en carpe diem.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Si te piden comparar cómo dos textos abordan "La creación literaria" a través de los siglos, ¿qué pareja del canon AP Spanish Literature ilustra mejor la metaficción?',
    answer: 'Don Quijote (Cervantes, XVII) y "Borges y yo" (Borges, XX) o San Manuel Bueno',
    distractors: [
      '"Las medias rojas" (Pardo Bazán) y "El chiflón del diablo" (Baldomero Lillo)',
      '"Romance del rey moro" (siglo XV) y "En una tempestad" (Heredia)',
      '"No oyes ladrar los perros" (Rulfo) y "La siesta del martes" (García Márquez)',
    ],
    rationale: 'Cervantes, Borges y el epílogo de Unamuno reflexionan explícitamente sobre autores, manuscritos, fama literaria y el límite entre ficción y realidad.',
    wrongReasons: [
      'esos dos cuentos pertenecen al realismo y naturalismo social sin foco metaficcional.',
      'el romance fronterizo y la silva romántica tratan derrota histórica y naturaleza sublime.',
      'ambos son relatos sobrios sobre dignidad, pobreza y lazos familiares rurales.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el FRQ 2 (Comparación de Texto y Arte), ¿qué práctica garantiza un análisis auténtico de la obra visual presentada junto al fragmento literario?',
    answer: 'Analizar composición, color, luz y figuras visuales conectándolos con el tema y periodo',
    distractors: [
      'Mencionar el título del cuadro en una frase final sin examinar ningún rasgo visual',
      'Inventar una trama novelesca ajena a lo que realmente aparece pintado',
      'Afirmar que el arte visual nunca refleja las ideas históricas de su época',
    ],
    rationale: 'Un buen ensayo de Texto y Arte trata la pintura con el mismo rigor interpretativo que el poema o relato, leyendo luz, postura, símbolos y estilo artístico en su contexto histórico.',
    wrongReasons: [
      'una mención superficial incumple la exigencia central de comparar ambas obras.',
      'el análisis debe apoyarse siempre en evidencia visual observable en la obra.',
      'arte y literatura dialogan estrechamente dentro de cada movimiento (Barroco, Romanticismo, Vanguardia).',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué abarca el currículo de AP Spanish Literature obras de España, Hispanoamérica y Estados Unidos desde el siglo XIV hasta el presente?',
    answer: 'Muestra el español como tradición viva, plural y transatlántica en diálogo constante',
    distractors: [
      'Porque supone que todas las regiones comparten una historia idéntica sin matices',
      'Para restringir el canon literario exclusivamente a autores masculinos europeos',
      'Porque la literatura en español terminó su desarrollo creativo en el siglo XVII',
    ],
    rationale: 'Recorrer ocho siglos y múltiples geografías permite observar cómo seis grandes temas humanos se reinventan en cada época, género y comunidad hispanohablante.',
    wrongReasons: [
      'el recorrido cronológico y geográfico destaca precisamente la diversidad histórica regional.',
      'el canon integra voces femeninas, afrodescendientes, indígenas, chicanas y latinoamericanas.',
      'las Unidades 4 a 8 demuestran la extraordinaria vitalidad literaria moderna y contemporánea.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al cerrar un ensayo comparativo (FRQ 4) enlazando Lazarillo de Tormes (1554), "Las medias rojas" (1914) y ...y no se lo tragó la tierra (1971), ¿qué tesis transversal los articula con mayor rigor?',
    answer: 'Distintos géneros y siglos dan voz a grupos marginados desafiando estructuras desiguales',
    distractors: [
      'Los tres textos emplean exactamente el mismo verso endecasílabo y tono cómico',
      'Ninguna de las tres obras cuestiona la pobreza ni las jerarquías sociales',
      'Las tres narraciones idealizan el pasado rural como paraíso sin conflictos',
    ],
    rationale: 'Desde la epístola picaresca renacentista hasta el cuento realista gallego y las viñetas chicanas, la narrativa hispánica renueva sus formas para visibilizar dignidad frente a la desigualdad.',
    wrongReasons: [
      'las tres obras están escritas en prosa con tonos muy distintos (irónico, trágico, coral).',
      'la crítica a la pobreza y al abuso estructural constituye el núcleo común de las tres.',
      'las tres exponen crudeza socioeconómica real lejos de cualquier idealización bucólica.',
    ],
  },
];

module.exports = { APSLIT_ITEMS_U7_U8 };

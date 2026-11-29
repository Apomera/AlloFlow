#!/usr/bin/env node
'use strict';

// 74 original AP Spanish Language and Culture items:
// Unit 3 (37 items: 3.1=7, 3.2=6, 3.3=6, 3.4=6, 3.5=6, 3.6=6)
// Unit 4 (37 items: 4.1=7, 4.2=6, 4.3=6, 4.4=6, 4.5=6, 4.6=6)

const APSPL_ITEMS_U3_U4 = [
  // ==================== UNIT 3 (37 items) ====================
  // Topic 3.1 Defining Beauty and Aesthetics (7 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Texto curatorial de exposición en Ciudad de México: "En sus autorretratos, Frida Kahlo integró trenzas, huipiles tehuanos y cicatrices reales, alejándose de los retratos idealizados de salón." ¿Qué postura estética expresa esta obra?',
    answer: 'Valora la honestidad autobiográfica y las raíces indígenas sobre la idealización',
    distractors: [
      'Busca ocultar todo rasgo físico personal para imitar estatuas clásicas griegas',
      'Rechaza cualquier referencia a la vestimenta y flora tradicionales mexicanas',
      'Propone pintar únicamente paisajes europeos sin figuras humanas visibles',
    ],
    rationale: 'Al mostrar su dolor físico, sus rasgos propios y la indumentaria tradicional tehuana, Kahlo amplió el concepto de belleza hacia la verdad emocional y el orgullo cultural.',
    wrongReasons: [
      'la artista destacó precisamente rasgos reales y cicatrices en lugar de ocultarlos.',
      'el huipil tehuano y las trenzas celebran abiertamente la tradición indígena mexicana.',
      'su obra más célebre gira alrededor del autorretrato íntimo y no de paisajes europeos.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'Reseña sobre el escultor colombiano Fernando Botero: "Sus figuras voluminosas no satirizan el peso corporal, sino que exaltan la sensualidad de la forma, el volumen y el equilibrio monumental." ¿Cómo interpreta la reseña el estilo de Botero?',
    answer: 'Como una exploración formal del volumen y la armonía escultórica',
    distractors: [
      'Como una burla cruel dirigida contra los habitantes de Medellín',
      'Como un error técnico de perspectiva debido a falta de formación',
      'Como un rechazo total a exhibir esculturas en plazas públicas',
    ],
    rationale: 'La reseña explica que la exageración volumétrica de Botero responde a una búsqueda estética consciente de proporción, monumentalidad y presencia espacial, no a una caricatura hostil.',
    wrongReasons: [
      'el texto aclara explícitamente que sus volúmenes no buscan satirizar a las personas.',
      'Botero desarrolló ese lenguaje plástico de modo deliberado y reconocido mundialmente.',
      'el escultor donó numerosas obras monumentales precisamente para plazas abiertas.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comentario de un crítico de arte en Madrid: "La belleza de un patio andaluz no reside en el lujo ostentoso, sino en el murmullo del agua, la cal blanca y la sombra compartida." ¿Qué tono transmite esta descripción?',
    answer: 'Contemplativo y admirativo hacia la sencillez sensorial del espacio',
    distractors: [
      'Despectivo y sarcástico hacia la arquitectura popular del sur de España',
      'Urgente y alarmista sobre el precio de la cal blanca en el mercado',
      'Fríamente jurídico como un contrato de compraventa inmobiliaria',
    ],
    rationale: 'Las imágenes sensoriales ("murmullo del agua", "cal blanca", "sombra compartida") transmiten aprecio sereno por una estética cotidiana ligada al clima y al bienestar.',
    wrongReasons: [
      'el crítico elogia la belleza discreta del patio sin ningún rastro de desprecio.',
      'no existe tono de alarma económica ni debate sobre precios de materiales.',
      'el lenguaje poético y sensorial contrasta con la frialdad de un texto legal.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dos perspectivas sobre la belleza: Crítico A: "Cada época construye su propio canon según historia y cultura." Fotógrafa B: "La publicidad global tiende a uniformar rostros y borrar rasgos locales." ¿Qué conclusión sintetiza ambas ideas?',
    answer: 'Los ideales estéticos son culturales, aunque los medios masivos pueden homogeneizarlos',
    distractors: [
      'Existe un único canon biológico inmutable compartido por todas las épocas',
      'La publicidad contemporánea celebra siempre la diversidad estética local',
      'El arte y la fotografía carecen de relación alguna con el contexto histórico',
    ],
    rationale: 'Unir ambas voces muestra que la belleza varía históricamente y culturalmente, pero requiere conciencia crítica frente a campañas comerciales que imponen un molde único.',
    wrongReasons: [
      'el Crítico A afirma explícitamente que cada época construye cánones distintos.',
      'la Fotógrafa B advierte precisamente contra la uniformidad en la publicidad global.',
      'ambas posturas vinculan directamente la estética con la historia y los medios.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Entrevista a una ceramista de Talavera de la Reina: "Cada plato pintado a mano conserva pequeñas variaciones del pincel que prueban la presencia humana irrepetible del artesano." ¿Qué valor estético defiende?',
    answer: 'La singularidad auténtica del trabajo manual frente a la copia idéntica',
    distractors: [
      'La perfección mecánica idéntica lograda únicamente por máquinas industriales',
      'El descarte inmediato de cualquier pieza que muestre trazos de pincel',
      'La desaparición de la cerámica tradicional en España y México',
    ],
    rationale: 'La ceramista celebra las leves variaciones del pincel como señal de autenticidad artística y humanidad, rasgo apreciado en la tradición cerámica artesanal.',
    wrongReasons: [
      'su estética valora exactamente lo contrario de la uniformidad industrial mecánica.',
      'ella interpreta los trazos manuales como virtud estética y no como defecto.',
      'su taller activo demuestra la continuidad viva del oficio cerámico.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un ensayo sobre estética andina, el autor señala que "los textiles tejidos en telar de cintura codifican montañas, ríos y ciclos agrícolas como forma visual de memoria comunitaria." ¿Qué demuestra esto?',
    answer: 'Los objetos cotidianos pueden unir utilidad, belleza y saber ancestral',
    distractors: [
      'El arte textil indígena cumple una función puramente decorativa sin significado',
      'La geometría simbólica solo existe en pinturas al óleo sobre lienzo',
      'Las comunidades andinas prohíben usar colores inspirados en la naturaleza',
    ],
    rationale: 'En muchas culturas indígenas hispanoamericanas, el arte no se separa rígidamente de la vida diaria: un tejido combina función práctica, armonía estética y registro geográfico-cultural.',
    wrongReasons: [
      'el ensayo indica que cada patrón codifica paisajes y memoria comunitaria profunda.',
      'los telares de cintura demuestran riqueza simbólica más allá de la pintura sobre lienzo.',
      'los diseños representan precisamente montañas, ríos y ciclos agrícolas locales.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo de revista cultural: "Hoy numerosos museos latinoamericanos incorporan audioguías descriptivas y réplicas táctiles para que la experiencia estética sea accesible a visitantes con discapacidad visual." ¿Qué idea clave comunica?',
    answer: 'El disfrute del arte debe garantizar acceso inclusivo mediante varios sentidos',
    distractors: [
      'La apreciación artística depende exclusivamente de la vista sin alternativas',
      'Los museos prohíben tocar incluso las réplicas diseñadas para tacto',
      'Las audioguías descriptivas reemplazan las exposiciones presenciales',
    ],
    rationale: 'Las réplicas táctiles y audioguías descriptivas amplían la accesibilidad cultural, afirmando que el patrimonio estético pertenece a toda la ciudadanía.',
    wrongReasons: [
      'el proyecto demuestra que el oído y el tacto enriquecen plenamente la vivencia artística.',
      'las réplicas táctiles se elaboran específicamente para explorarse con las manos.',
      'estos recursos complementan la visita presencial en sala para hacerla inclusiva.',
    ],
  },

  // Topic 3.2 Visual Arts and Architecture (6 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Guía arquitectónica de Barcelona: "Antoni Gaudí evitó las líneas rectas rígidas en la Casa Batlló y la Sagrada Familia porque observaba que en la naturaleza predominan curvas, ramas y espirales." ¿Qué inspiró el diseño de Gaudí?',
    answer: 'Las formas orgánicas, estructurales y luminosas de la naturaleza',
    distractors: [
      'Los bloques industriales uniformes construidos sin ventanas ni luz',
      'La prohibición medieval de utilizar cerámica vidriada en fachadas',
      'El deseo de demoler el patrimonio arquitectónico gótico de Cataluña',
    ],
    rationale: 'El modernismo catalán de Gaudí tradujo geometrías naturales —columnas arbóreas, curvas marinas, luz filtrada— en ingeniería eficiente y expresiva.',
    wrongReasons: [
      'Gaudí rechazó precisamente la rigidez rectilínea y llenó sus edificios de luz natural.',
      'empleó célebremente mosaicos de cerámica rota (trencadís) en sus obras.',
      'su arquitectura dialogó creativamente con el gótico catalán en lugar de destruirlo.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Folleto del Palacio de Bellas Artes (México): "Tras la Revolución, el Estado patrocinó murales monumentales en escuelas y ministerios para narrar la historia indígena y obrera ante un público mayoritariamente no alfabetizado." ¿Qué propósito cumplía el muralismo?',
    answer: 'Educar visualmente y democratizar la historia en espacios públicos abiertos',
    distractors: [
      'Vender lienzos pequeños exclusivamente en subastas europeas privadas',
      'Celebrar únicamente a monarcas extranjeros ajenos a la historia mexicana',
      'Restringir la entrada artística a personas con títulos universitarios',
    ],
    rationale: 'Rivera, Orozco y Siqueiros concibieron el mural como libro visual público accesible a campesinos, obreros y escolares independientemente de su nivel de lectura.',
    wrongReasons: [
      'los murales se pintaron sobre muros públicos fijos y no para el mercado privado.',
      'sus temas exaltaron raíces indígenas, luchas campesinas y memoria nacional mexicana.',
      'el movimiento buscó incluir justamente al público popular sin requisitos académicos.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Panel informativo en Córdoba y Granada: "La arquitectura mudéjar combina ladrillo, yeserías geométricas, techos de madera artesonada y azulejos heredados de artesanos musulmanes en edificios cristianos." ¿Qué testimonia el estilo mudéjar?',
    answer: 'El intercambio artístico profundo entre culturas en la España medieval',
    distractors: [
      'El aislamiento absoluto de los arquitectos ibéricos frente a otras culturas',
      'La ausencia total de artesanos musulmanes en la península ibérica',
      'La adopción exclusiva de acero y vidrio moderno durante el siglo XIV',
    ],
    rationale: 'El arte mudéjar constituye un emblema arquitectónico hispano de convivencia e intercambio estético entre técnicas islámicas y estructuras cristianas.',
    wrongReasons: [
      'la fusión de técnicas demuestra diálogo cultural constante, no aislamiento.',
      'fueron precisamente alarifes y artesanos mudéjares quienes crearon estas obras.',
      'el ladrillo, el yeso, la madera y el azulejo caracterizan esa época medieval, no el acero.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Artículo de urbanismo patrimonial (Cusco y Cartagena): "Los arquitectos restauran fachadas coloniales y muros incas usando morteros tradicionales compatibles en vez de cemento moderno, que retiene humedad y daña la piedra." ¿Qué criterio guía la restauración?',
    answer: 'El respeto técnico a los materiales históricos para preservar su durabilidad',
    distractors: [
      'La sustitución apresurada de muros antiguos por hormigón armado barato',
      'La demolición de centros históricos para ampliar estacionamientos urbanos',
      'El rechazo de cualquier intervención científica en edificios patrimoniales',
    ],
    rationale: 'Emplear morteros tradicionales compatibles combina saber histórico con ciencia moderna de conservación para evitar daños estructurales causados por humedad atrapada.',
    wrongReasons: [
      'el texto explica precisamente por qué se evita el cemento moderno en piedra antigua.',
      'el objetivo es conservar cuidadosamente el patrimonio y no demolerlo.',
      'seleccionar materiales compatibles se basa en análisis técnico de conservación.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comentario sobre el Museo Guggenheim de Bilbao: "Al principio algunos vecinos dudaron de aquel barco de titanio junto a la ría, pero pronto revitalizó la antigua zona industrial y dio nuevo pulso cultural a la ciudad." ¿Qué logra la metáfora "barco de titanio"?',
    answer: 'Evoca las curvas metálicas del edificio y el pasado naval de Bilbao',
    distractors: [
      'Indica que el museo flota literalmente y navega cada semana por el mar',
      'Critica que el museo cerrara todos los museos tradicionales de España',
      'Sugiere que el titanio resultó demasiado frágil para el clima del norte',
    ],
    rationale: 'La metáfora "barco de titanio" captura a la vez la silueta curvilínea del diseño de Frank Gehry y su diálogo simbólico con la historia marítima e industrial bilbaína.',
    wrongReasons: [
      'el edificio se asienta en tierra junto a la ría y "barco" es una imagen figurada.',
      'el comentario destaca revitalización cultural y no cierre de otros museos.',
      'el texto subraya el éxito duradero de la obra en la transformación urbana.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el Museo del Prado de Madrid, la obra Las Meninas de Velázquez sitúa al propio pintor dentro del cuadro mirando hacia el espectador. ¿Qué innovación artística destacan los historiadores en esta composición?',
    answer: 'Incorpora al espectador en un juego ingenioso de miradas y perspectiva',
    distractors: [
      'Elimina toda profundidad espacial para imitar un mapa geográfico plano',
      'Retrata únicamente paisajes rurales sin presencia de la corte real',
      'Oculta el oficio del pintor por considerarlo indigno de representarse',
    ],
    rationale: 'Al pintarse trabajando frente al lienzo e incluir el espejo al fondo, Velázquez reflexionó sobre la dignidad intelectual de la pintura y convirtió al espectador en parte activa de la escena.',
    wrongReasons: [
      'Velázquez es célebre justamente por su magistral perspectiva aérea y profundidad.',
      'la escena transcurre dentro del taller palaciego junto a la infanta y sus damas.',
      'incluirse dignamente en la escena elevó el estatus artístico del pintor.',
    ],
  },

  // Topic 3.3 Literature, Poetry, and Storytelling (6 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota literaria sobre el Boom latinoamericano: "En el realismo mágico, que lluevan flores amarillas o que un abuelo converse con un fantasma se narra con la misma calma con que se prepara el café matutino." ¿Qué define este recurso?',
    answer: 'La narración serena de lo extraordinario dentro de lo cotidiano realista',
    distractors: [
      'La explicación científica detallada de cada fenómeno mágico en notas al pie',
      'La creación de galaxias futuristas gobernadas por robots espaciales',
      'El espanto constante de los personajes ante cualquier hecho insólito',
    ],
    rationale: 'El rasgo distintivo del realismo mágico es la ausencia de asombro narrativo: lo maravilloso coexiste con naturalidad dentro de la vida diaria para revelar verdades humanas e históricas.',
    wrongReasons: [
      'este estilo prescinde de explicaciones científicas para mantener la naturalidad mágica.',
      'eso corresponde a la ciencia ficción espacial y no al realismo mágico.',
      'la cita señala explícitamente la "misma calma" cotidiana en vez de terror.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Microcuento original: "Cada año el pueblo levantaba una estatua más alta al silencio, hasta que una niña preguntó en voz clara por qué nadie recordaba el nombre de las tejedoras." ¿Cuál es el tono predominante del microcuento?',
    answer: 'Irónico y crítico hacia el olvido institucional de voces humildes',
    distractors: [
      'Cómico y ligero sin ninguna reflexión sobre la memoria comunitaria',
      'Elogioso hacia quienes erigen monumentos para ocultar la historia',
      'Puramente informativo como una ficha técnica de escultura urbana',
    ],
    rationale: 'La ironía de levantar estatuas "al silencio" contrastada con la pregunta franca de la niña denuncia cómo la memoria oficial suele marginar el trabajo anónimo de las mujeres.',
    wrongReasons: [
      'el desenlace encierra una crítica social clara más allá del humor ligero.',
      'el texto cuestiona el silencio oficial en lugar de celebrarlo.',
      'el lenguaje alegórico pertenece a la ficción breve y no a una ficha técnica.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica de la Feria Internacional del Libro de Guadalajara (FIL): "Durante nueve días, adolescentes hacen fila para dialogar con novelistas, poetas indígenas y traductores de todo el continente." ¿Qué refleja este fenómeno?',
    answer: 'La vitalidad comunitaria y juvenil de la cultura lectora en español',
    distractors: [
      'El desinterés total de los jóvenes por los libros impresos y la poesía',
      'La exclusividad de la feria para académicos jubilados sin público joven',
      'La prohibición de traducir obras literarias entre lenguas americanas',
    ],
    rationale: 'Las grandes ferias del libro hispanoamericanas (Guadalajara, Buenos Aires, Bogotá) funcionan como festivales cívicos masivos que acercan la literatura viva a lectores jóvenes.',
    wrongReasons: [
      'las filas de adolescentes demuestran entusiasmo lector activo y presente.',
      'la crónica destaca justamente la participación numerosa del público juvenil.',
      'la presencia de traductores y poetas indígenas subraya el intercambio multilingüe.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Prólogo escolar de Don Quijote de la Mancha: "Al contrastar el idealismo caballeresco de don Quijote con el sentido práctico de Sancho Panza, Cervantes inauguró la novela moderna y enseñó a reír con ternura de nuestras contradicciones." ¿Qué aporta el dúo?',
    answer: 'Un diálogo humano profundo entre el idealismo soñador y el pragmatismo',
    distractors: [
      'Un manual histórico literal sobre técnicas militares del siglo XVII',
      'Una burla despiadada que niega toda nobleza a ambos personajes',
      'Un relato breve sin conversaciones entre los protagonistas principales',
    ],
    rationale: 'La evolución mutua entre don Quijote y Sancho Panza —quienes se influyen y enriquecen mediante el diálogo— convirtió la obra de Cervantes en piedra angular de la narrativa moderna.',
    wrongReasons: [
      'la novela parodia los libros de caballerías y no es un tratado militar literal.',
      'el prólogo subraya "ternura" y humanidad, no crueldad despiadada.',
      'el diálogo constante entre amo y escudero es el corazón estructural del libro.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Entrevista a una poeta afrocaribeña: "Cuando recito mis versos en voz alta, el ritmo del tambor vuelve a la página; la poesía nació para escucharse en comunidad, no solo para leerse en silencio." ¿Qué dimensión literaria reivindica?',
    answer: 'La musicalidad oral y comunitaria inherente a la tradición poética',
    distractors: [
      'La eliminación total de los libros impresos en escuelas y bibliotecas',
      'La separación estricta entre la música popular y la poesía culta',
      'La idea de que los poemas pierden significado cuando se leen en voz alta',
    ],
    rationale: 'Al enlazar el verso con el tambor y la escucha compartida, la autora reivindica la oralidad y el ritmo afrocaribeño como elementos esenciales de la creación poética.',
    wrongReasons: [
      'la poeta combina página y voz ("vuelve a la página") sin pedir destruir libros.',
      'su estética une precisamente música popular y escritura lírica en diálogo vivo.',
      'ella afirma exactamente lo opuesto: la lectura en voz alta revive el ritmo poético.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Estrofa original: "Guardaba en su maleta un puñado de tierra de su valle, / tres cartas dobladas y el acento intacto de las tardes de lluvia." ¿Qué emoción evoca principalmente esta estrofa?',
    answer: 'Nostalgia serena y apego afectivo hacia el lugar de origen',
    distractors: [
      'Rencor violento contra las lluvias de su pueblo natal',
      'Indiferencia absoluta hacia los recuerdos de familia y territorio',
      'Entusiasmo comercial por vender propiedades rurales heredadas',
    ],
    rationale: 'Conservar tierra del valle, cartas dobladas y el acento intacto construye imágenes íntimas de memoria cariñosa y nostalgia hacia la tierra natal.',
    wrongReasons: [
      'la lluvia se evoca con ternura ligada al acento, sin rastro de enojo.',
      'guardar recuerdos tan personales demuestra afecto profundo, no indiferencia.',
      'los objetos de la maleta tienen valor estrictamente simbólico y emocional.',
    ],
  },

  // Topic 3.4 Music, Dance, and Performing Arts (6 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Artículo musicológico (Colombia): "La cumbia tradicional combina tambores de herencia africana, gaitas o flautas indígenas y estrofas en español, convirtiéndose en símbolo sonoro del mestizaje caribeño." ¿Qué destaca el texto sobre la cumbia?',
    answer: 'Su origen sincrético a partir de tres raíces culturales históricas',
    distractors: [
      'Su creación reciente mediante sintetizadores electrónicos europeos',
      'Su ejecución exclusiva con instrumentos de cuerda sin percusión',
      'Su prohibición histórica en las fiestas populares de la costa caribeña',
    ],
    rationale: 'La cumbia ejemplifica el sincretismo musical latinoamericano al entrelazar percusión africana, vientos indígenas y lírica hispana en un género vivo y compartido.',
    wrongReasons: [
      'sus instrumentos tradicionales (tambores y gaitas) provienen de siglos de mestizaje.',
      'los tambores africanos constituyen el pulso rítmico central de la cumbia.',
      'el artículo la presenta como emblema querido de la música popular caribeña.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reseña sobre el flamenco (Andalucía): "Reconocido por la UNESCO como Patrimonio Inmaterial, el flamenco une cante, toque y baile en diálogo improvisado, reflejando siglos de convivencia gitana, morisca, sefardí y andaluza." ¿Por qué destaca su carácter improvisado?',
    answer: 'Muestra que es una expresión viva basada en escucha emocional inmediata',
    distractors: [
      'Significa que los intérpretes carecen de disciplina rítmica o técnica',
      'Indica que el flamenco está congelado sin admitir creatividad actual',
      'Prueba que el género proviene únicamente de danzas escocesas del norte',
    ],
    rationale: 'El diálogo espontáneo entre cantaor, guitarrista y bailaor exige altísima maestría del compás y sensibilidad compartida, rasgo esencial de este arte vivo andaluz.',
    wrongReasons: [
      'improvisar dentro de los complejos compases flamencos requiere años de rigor técnico.',
      'la improvisación demuestra vitalidad y renovación constante, no rigidez museística.',
      'la reseña detalla sus raíces gitanas, moriscas, sefardíes y andaluzas.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Diálogo tras un concierto de son jarocho en Veracruz: —¡Qué energía en la tarima! —Sí, el fandango no separa escenario y público: todos zapatean, cantan versos y celebran juntos. ¿Qué significa que "no separa escenario y público"?',
    answer: 'La comunidad participa activamente haciendo música y baile de forma colectiva',
    distractors: [
      'El teatro carecía de sillas debido a un error de los organizadores',
      'Los músicos cobran entradas más caras para sentarse sobre la tarima',
      'El público permanece en silencio rígido sin poder aplaudir ni cantar',
    ],
    rationale: 'El fandango jarocho es una fiesta comunitaria participativa donde bailar sobre la tarima, improvisar décimas y tocar jaranas borran la distancia entre artista y espectador.',
    wrongReasons: [
      'la cercanía es una característica cultural intencional del fandango, no un fallo logístico.',
      'el fandango tradicional es abierto y comunitario, ajeno a tarifas exclusivas.',
      'los asistentes cantan y zapatean activamente en lugar de guardar silencio pasivo.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Reportaje sobre orquestas juveniles comunitarias en América Latina: los alumnos que ensayan en conjunto tres tardes semanales mejoran la escucha grupal, la autoestima y la permanencia escolar. ¿Qué alcance tiene la educación musical descrita?',
    answer: 'Trasciende el virtuosismo técnico al cultivar cohesión social y hábitos escolares',
    distractors: [
      'Sirve únicamente para formar solistas profesionales en teatros europeos',
      'Perjudica el estudio académico al ocupar demasiadas tardes escolares',
      'Excluye a los estudiantes que no poseen instrumentos propios costosos',
    ],
    rationale: 'Al mostrar avances en escucha colectiva, autoestima y permanencia escolar, el reportaje demuestra que la práctica orquestal comunitaria actúa como motor de inclusión integral.',
    wrongReasons: [
      'el programa prioriza formación ciudadana y escolar accesible para toda la juventud.',
      'los datos indican mejora en la permanencia escolar y no perjuicio académico.',
      'las orquestas comunitarias prestan instrumentos para derribar barreras económicas.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Programa de festival en Buenos Aires: "El tango nació en los arrabales portuarios del Río de la Plata donde convivían afrodescendientes, criollos e inmigrantes europeos, expresando melancolía y abrazo urbano." ¿Dónde y cómo surgió el tango?',
    answer: 'En barrios populares portuarios a partir del encuentro de comunidades diversas',
    distractors: [
      'En palacios aristocráticos rurales aislados del puerto y la inmigración',
      'Como música electrónica diseñada para anuncios radiales del siglo XXI',
      'Exclusivamente en las montañas andinas sin influencia afrodescendiente',
    ],
    rationale: 'El tango rioplatense surgió en barrios obreros y portuarios de Buenos Aires y Montevideo como fruto del encuentro cultural entre poblaciones afroporteñas, criollas e inmigrantes.',
    wrongReasons: [
      'el género nació en los arrabales populares antes de llegar a los salones elegantes.',
      'su origen se remonta a fines del siglo XIX con bandoneón, violín y guitarra.',
      'el programa menciona explícitamente la huella afrodescendiente en el Río de la Plata.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un grupo de teatro comunitario en Lima monta obras bilingües (quechua y español) al aire libre en plazas barriales con entrada libre. ¿Qué visión de las artes escénicas promueve?',
    answer: 'El teatro como encuentro democrático, inclusivo y accesible al vecindario',
    distractors: [
      'El teatro como espectáculo elitista reservado para salas privadas caras',
      'La exclusión del español en las presentaciones urbanas contemporáneas',
      'La sustitución de actores vivos por grabaciones mudas sin público',
    ],
    rationale: 'Llevar obras gratuitas y bilingües a plazas abiertas elimina barreras económicas y lingüísticas, convirtiendo las artes escénicas en foro ciudadano compartido.',
    wrongReasons: [
      'la entrada libre en la plaza pública rompe precisamente con el elitismo económico.',
      'las obras son bilingües en quechua y español para tender puentes entre públicos.',
      'el teatro comunitario celebra el encuentro presencial vivo entre actores y vecinos.',
    ],
  },

  // Topic 3.5 Fashion, Design, and Cultural Expression (6 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Noticia de Oaxaca, México: "Tras denunciar copias no autorizadas de sus bordados mixtecos por marcas extranjeras, cooperativas de tejedoras crearon un sello de origen y acuerdos de colaboración con pago justo." ¿Qué defienden las tejedoras?',
    answer: 'La autoría colectiva, el consentimiento previo y la retribución justa',
    distractors: [
      'La prohibición total de usar ropa bordada fuera del estado de Oaxaca',
      'La venta de diseños ancestrales sin mencionar jamás a sus creadoras',
      'El reemplazo del bordado manual por impresiones sintéticas baratas',
    ],
    rationale: 'Las artesanas defienden su propiedad intelectual cultural: permiten compartir su arte mediante alianzas éticas que respeten el origen comunitario y paguen precios dignos.',
    wrongReasons: [
      'las cooperativas promueven acuerdos éticos de venta y no prohíben llevar sus prendas.',
      'el sello de origen busca exactamente visibilizar y proteger la autoría comunitaria.',
      'su objetivo es preservar el oficio artesanal frente a imitaciones industriales.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'Reportaje sobre moda sostenible en Madrid y Medellín: "Diseñadores jóvenes confeccionan prendas duraderas con tintes vegetales y fibras recicladas para enfrentar el desperdicio de la moda ultrarrápida." ¿Qué problema busca atender esta tendencia?',
    answer: 'El impacto ambiental y el consumo desechable de la industria textil rápida',
    distractors: [
      'La escasez de ropa barata que se desecha tras pocos usos',
      'El exceso de durabilidad en las prendas elaboradas con fibras naturales',
      'La desaparición completa de talleres de costura en Europa y América',
    ],
    rationale: 'La moda sostenible apuesta por materiales ecológicos y longevidad de las prendas como respuesta directa a la contaminación hídrica y textil del modelo de usar y tirar.',
    wrongReasons: [
      'la moda ultrarrápida genera justamente sobreproducción desechable y no escasez.',
      'la durabilidad es una cualidad buscada y deseable, nunca un problema.',
      'el reportaje muestra talleres activos de diseño joven tanto en España como en Colombia.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un documental sobre tejedoras guatemaltecas, una maestra explica: "Cada huipil cuenta en silencio el pueblo donde naciste y la historia de tus abuelas." ¿Qué comunica la personificación "cuenta en silencio"?',
    answer: 'Los motivos y colores textiles transmiten identidad sin palabras habladas',
    distractors: [
      'Las tejedoras tienen prohibido hablar mientras venden sus prendas',
      'Los huipiles incluyen textos largos impresos con tinta sobre el cuello',
      'El diseño textil carece de relación con la comunidad de la artesana',
    ],
    rationale: 'La imagen poética explica que la iconografía, los colores y las técnicas del huipil funcionan como un lenguaje visual que identifica linaje, municipio y memoria.',
    wrongReasons: [
      'la frase alude al poder comunicativo del diseño y no a prohibiciones de hablar.',
      'la historia se transmite mediante símbolos tejidos y no mediante texto impreso.',
      'el comentario afirma exactamente que cada prenda enlaza a la persona con su pueblo.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Tabla resumida de encuesta de consumo joven (2025): 74% declara preocuparse por la ética ambiental de la ropa; sin embargo, solo 28% afirma poder pagar prendas sostenibles con regularidad. ¿Qué brecha evidencian los datos?',
    answer: 'La distancia económica entre la conciencia ecológica y el precio accesible',
    distractors: [
      'La falta total de interés juvenil por el impacto ecológico del vestuario',
      'El hecho de que tres de cada cuatro jóvenes compran siempre moda ética',
      'La igualdad de precios entre la moda ultrarrápida y la confección artesanal',
    ],
    rationale: 'El contraste entre 74% de preocupación y 28% de capacidad de compra muestra que la barrera principal no es indiferencia juvenil, sino el costo relativo de la moda sostenible.',
    wrongReasons: [
      'un setenta y cuatro por ciento demuestra amplia conciencia ambiental juvenil.',
      'solo el veintiocho por ciento logra adquirir esas prendas con regularidad.',
      'la brecha existe precisamente porque las opciones sostenibles suelen resultar más caras.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Exhibición de diseño industrial en Ciudad de México: "Muebles modulares fabricados con madera certificada y palma tejida combinan ergonomía contemporánea con saberes artesanales locales." ¿Qué caracteriza este diseño?',
    answer: 'Fusiona funcionalidad moderna, sostenibilidad y tradición artesanal local',
    distractors: [
      'Descarta cualquier material natural en favor de plásticos descartables',
      'Prioriza adornos incómodos ignorando la utilidad cotidiana del mueble',
      'Copia catálogos extranjeros sin involucrar a carpinteros ni tejedores locales',
    ],
    rationale: 'El diseño industrial contemporáneo hispanoamericano destaca por dialogar con materiales certificados y oficios locales para producir objetos ergonómicos y responsables.',
    wrongReasons: [
      'los muebles emplean explícitamente madera certificada y palma tejida natural.',
      'la ergonomía contemporánea pone la comodidad y funcionalidad en primer plano.',
      'la propuesta integra abiertamente técnicas artesanales de la región.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un colectivo juvenil de intercambio de ropa en Santiago organiza mercados mensuales donde cada prenda llevada vale un cupón para elegir otra. ¿Qué valor promueve esta iniciativa?',
    answer: 'La creatividad estilística aliada a la economía circular y el ahorro',
    distractors: [
      'La compra compulsiva semanal de ropa nueva sin estrenar',
      'La destrucción de prendas usadas en buen estado al terminar cada estación',
      'La uniformidad obligatoria del vestuario en las universidades chilenas',
    ],
    rationale: 'El intercambio comunitario prolonga la vida útil del vestuario, fomenta la expresión personal creativa y reduce tanto el gasto estudiantil como los residuos textiles.',
    wrongReasons: [
      'el trueque de ropa sustituye precisamente las compras compulsivas por reutilización.',
      'la iniciativa rescata prendas en buen estado para darles un nuevo ciclo de uso.',
      'cada participante elige libremente prendas variadas según su gusto personal.',
    ],
  },

  // Topic 3.6 Art as Social Commentary and Preservation (6 items)
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Crónica de Valparaíso, Chile: "En los cerros portuarios, colectivos vecinales y muralistas pintan escaleras y fachadas narrando la vida de pescadores, músicos y poetas locales, atrayendo visitantes guiados por jóvenes del barrio." ¿Qué genera este proyecto?',
    answer: 'Preservación de la memoria vecinal junto con empleo cultural local',
    distractors: [
      'Borrado de la historia portuaria mediante publicidad corporativa genérica',
      'Exclusión de los jóvenes residentes de las visitas turísticas locales',
      'Destrucción de las escaleras públicas para impedir el paso peatonal',
    ],
    rationale: 'Los murales comunitarios de Valparaíso documentan oficios e historias propias del cerro mientras permiten a jóvenes del barrio trabajar como guías culturales.',
    wrongReasons: [
      'los murales celebran oficios locales en lugar de anuncios comerciales ajenos.',
      'la crónica destaca explícitamente que los propios jóvenes del barrio guían las visitas.',
      'las escaleras pintadas revitalizan y embellecen los recorridos peatonales.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo musical sobre la Nueva Canción latinoamericana: "Artistas como Mercedes Sosa y Víctor Jara unieron charangos, guitarras y poesía comprometida para dar voz a campesinos, obreros y defensores de los derechos humanos." ¿Cuál fue su sello distintivo?',
    answer: 'Enlazar raíces folclóricas con conciencia social y dignidad humana',
    distractors: [
      'Evitar cualquier tema social o histórico en las letras de sus canciones',
      'Rechazar los instrumentos tradicionales andinos por considerarlos anticuados',
      'Componer exclusivamente anuncios comerciales para emisoras privadas',
    ],
    rationale: 'La Nueva Canción transformó el folclore en instrumento de memoria, justicia social y solidaridad panlatinoamericana sin perder rigor poético ni musical.',
    wrongReasons: [
      'el compromiso con los derechos humanos y la justicia fue el núcleo del movimiento.',
      'el uso de charangos y guitarras reivindicó abiertamente los sonidos tradicionales.',
      'su vocación era ética y cultural, totalmente alejada de la publicidad comercial.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Debate sobre un barrio artístico en Ciudad de México: Galería A señala que los nuevos cafés y galerías redujeron la inseguridad; Vecina B advierte que los alquileres se duplicaron en cuatro años. ¿Qué fenómeno urbano describe el debate?',
    answer: 'La tensión entre revitalización cultural y gentrificación residencial',
    distractors: [
      'El abandono total del barrio por falta absoluta de actividades culturales',
      'La caída drástica de los precios de vivienda tras abrir galerías de arte',
      'La imposibilidad de que el arte influya en la economía de una ciudad',
    ],
    rationale: 'Ambos testimonios capturan la paradoja clásica de la gentrificación: el auge artístico revitaliza el espacio público pero puede desplazar a residentes originales si no hay vivienda protegida.',
    wrongReasons: [
      'el barrio experimenta fuerte atracción cultural y comercial, no abandono.',
      'la Vecina B reporta que los alquileres se duplicaron en vez de bajar.',
      'el aumento de cafés y alquileres prueba justamente el fuerte impacto económico del arte.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista a una cineasta indígena mexicana: "Durante décadas nos filmaron desde afuera como paisaje exótico; ahora tomamos la cámara para contar nuestras alegrías y conflictos con voz propia." ¿Qué cambio expresa la frase "tomamos la cámara"?',
    answer: 'La recuperación de la autoría narrativa por parte de comunidades retratadas',
    distractors: [
      'La confiscación física de cámaras fotográficas a los turistas visitantes',
      'La renuncia del cine comunitario a proyectar películas en festivales',
      'El deseo de filmar únicamente paisajes vacíos sin personajes humanos',
    ],
    rationale: '"Tomar la cámara" simboliza el paso de ser objeto pasivo de miradas ajenas a convertirse en creadores soberanos de su propia representación cinematográfica.',
    wrongReasons: [
      'la expresión tiene sentido metafórico de autoría artística y no de decomiso a turistas.',
      'el cine indígena contemporáneo participa activamente en festivales y salas nacionales.',
      'la cineasta busca narrar vidas humanas complejas y no paisajes exóticos vacíos.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Convocatoria cultural en Bogotá: "El festival de fotografía documental invita a jóvenes a retratar ecosistemas urbanos amenazados para sensibilizar al concejo municipal sobre la protección de humedales." ¿Qué función cumple la fotografía aquí?',
    answer: 'Herramienta visual de denuncia ecológica e incidencia ciudadana',
    distractors: [
      'Entretenimiento comercial para promocionar nuevas urbanizaciones sobre humedales',
      'Archivo secreto destinado a guardarse cerrado sin mostrarse al público',
      'Competencia enfocada únicamente en paisajes de estudio artificiales',
    ],
    rationale: 'La convocatoria emplea la fotografía documental para visibilizar problemas ambientales locales e influir constructivamente en decisiones municipales de conservación.',
    wrongReasons: [
      'el propósito es proteger los humedales, no promover construcciones sobre ellos.',
      'las imágenes buscan sensibilizar abiertamente al concejo y a la ciudadanía.',
      'se exige documentar ecosistemas urbanos reales en lugar de decorados artificiales.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En numerosos países hispanohablantes, las caricaturas editoriales de prensa emplean exageración visual y humor agudo para comentar decisiones políticas. ¿Qué papel democrático cumple este género gráfico?',
    answer: 'Fomenta el escrutinio público y el debate libre mediante sátira visual',
    distractors: [
      'Sustituye las leyes constitucionales y los tribunales de justicia',
      'Evita cualquier comentario sobre asuntos públicos o gobernantes',
      'Implica que la prensa libre carece de opinión crítica en democracia',
    ],
    rationale: 'La caricatura política es una tradición periodística clave en el mundo hispano que sintetiza críticas ciudadanas y defiende la libertad de expresión mediante el ingenio gráfico.',
    wrongReasons: [
      'la sátira periodística opina y fiscaliza simbólicamente sin suplantar tribunales.',
      'los asuntos públicos y gubernamentales constituyen su materia central.',
      'la existencia de sátira gráfica evidencia justamente pluralismo y crítica libre.',
    ],
  },

  // ==================== UNIT 4 (37 items) ====================
  // Topic 4.1 Access to Technology and the Digital Divide (7 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Informe educativo sobre Uruguay: "El Plan Ceibal entregó computadoras portátiles a estudiantes de escuelas públicas, instaló conectividad nacional y ofreció formación continua a los maestros rurales y urbanos." ¿Qué hizo eficaz al Plan Ceibal?',
    answer: 'Combinó equipos, infraestructura de red y capacitación pedagógica docente',
    distractors: [
      'Entregó tabletas sin internet dejando que cada familia pagara la conexión',
      'Limitó el programa exclusivamente a colegios privados de la capital',
      'Sustituyó por completo a los maestros humanos por pantallas automáticas',
    ],
    rationale: 'El Plan Ceibal se reconoce internacionalmente porque abordó la brecha digital de forma integral: dispositivos + conectividad gratuita + acompañamiento profesional a los docentes.',
    wrongReasons: [
      'el programa instaló precisamente conectividad escolar en todo el territorio nacional.',
      'la política benefició a todo el sistema de educación pública rural y urbana.',
      'capacitar continuamente a los maestros confirma su papel pedagógico insustituible.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Tabla resumida de acceso a banda ancha fija (país latinoamericano, 2025): Hogares urbanos 79%; hogares rurales 38%; adultos mayores de 65 años 42%. ¿Qué concluye un analista al leer esta tabla?',
    answer: 'La brecha digital combina desigualdades territoriales y generacionales',
    distractors: [
      'El acceso a banda ancha es idéntico en el campo y en las grandes ciudades',
      'Los adultos mayores superan en conectividad al promedio urbano nacional',
      'Más del ochenta por ciento de los hogares rurales cuenta con fibra óptica',
    ],
    rationale: 'La diferencia de 41 puntos entre zonas urbanas (79%) y rurales (38%), sumada al rezago de mayores (42%), demuestra que la brecha digital cruza geografía y edad.',
    wrongReasons: [
      'existe una brecha clara de cuarenta y un puntos porcentuales entre ciudad y campo.',
      'el cuarenta y dos por ciento en mayores queda muy por debajo del setenta y nueve urbano.',
      'solo el treinta y ocho por ciento de hogares rurales dispone de banda ancha fija.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje en la sierra de Oaxaca: "Ante el desinterés de grandes operadoras comerciales, pueblos indígenas crearon su propia red comunitaria de telefonía celular a bajo costo administrada por asambleas locales." ¿Qué demuestra esta experiencia?',
    answer: 'La autogestión comunitaria puede cerrar brechas de conectividad rural',
    distractors: [
      'Las comunidades indígenas rechazan por principio cualquier tecnología moderna',
      'La telefonía rural solo es viable mediante tarifas comerciales muy altas',
      'Las asambleas locales carecen de capacidad técnica para operar redes',
    ],
    rationale: 'Las redes comunitarias indígenas prueban que la innovación tecnológica puede gobernarse democráticamente desde lo local para atender regiones desatendidas por el mercado.',
    wrongReasons: [
      'los pueblos impulsaron activamente su propia red celular para comunicarse mejor.',
      'el proyecto redujo precisamente los costos mediante administración comunitaria.',
      'la red opera con éxito gracias a la capacitación técnica y organización vecinal.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Carta al director de un diario en Sevilla: "Soy jubilado y ya no puedo pedir cita bancaria sin aplicación móvil; modernizar no debería significar cerrar la puerta en las narices a los mayores." ¿Qué expresa la locución "cerrar la puerta en las narices"?',
    answer: 'Excluir abrupta e injustamente a un grupo de servicios cotidianos básicos',
    distractors: [
      'Instalar puertas automáticas más seguras en las sucursales bancarias',
      'Cerrar los bancos únicamente durante los días festivos nacionales',
      'Invitar con cortesía a los jubilados a probar nuevos cajeros rápidos',
    ],
    rationale: 'La expresión idiomática "cerrar la puerta en las narices" transmite indignación ante una exclusión brusca, exigiendo mantener atención presencial junto a las opciones digitales.',
    wrongReasons: [
      'la frase es figurada y denuncia exclusión, no puertas físicas de seguridad.',
      'el problema denunciado es permanente al pedir citas, no limitado a feriados.',
      'el tono de la carta expresa queja por falta de alternativas, no gratitud.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Noticia municipal (Medellín): "Más de doscientos parques y plazas cuentan con zonas Wi-Fi gratuitas para que estudiantes sin internet doméstico puedan descargar tareas y consultar bibliotecas digitales." ¿Cuál es el fin de esta política?',
    answer: 'Ampliar el acceso equitativo a recursos educativos en espacios públicos',
    distractors: [
      'Cobrar cuotas mensuales elevadas a quienes pasean por los parques',
      'Eliminar las bibliotecas públicas reemplazándolas por tiendas privadas',
      'Restringir internet exclusivamente a empresas tecnológicas extranjeras',
    ],
    rationale: 'Ofrecer conectividad gratuita en plazas y parques ayuda a mitigar desigualdades socioeconómicas permitiendo que estudiantes sin servicio en casa completen sus tareas.',
    wrongReasons: [
      'el servicio municipal se ofrece expresamente de forma gratuita a la comunidad.',
      'el acceso permite consultar bibliotecas digitales sin cerrar centros públicos.',
      'la medida se diseña específicamente para estudiantes y vecinos locales.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Panel sobre accesibilidad digital en Madrid: "Un sitio web municipal sin texto alternativo, subtítulos ni contraste adecuado perpetúa una brecha digital silenciosa para personas con discapacidad." ¿Qué concepto defiende el panel?',
    answer: 'La inclusión tecnológica exige diseño universal accesible desde el inicio',
    distractors: [
      'La accesibilidad web es un detalle opcional reservado para sitios de ocio',
      'Las personas con discapacidad no necesitan realizar trámites municipales',
      'Basta con publicar gráficos complejos sin ninguna descripción textual',
    ],
    rationale: 'El diseño universal garantiza que los portales públicos puedan ser leídos por lectores de pantalla, teclados y subtítulos, evitando excluir a ciudadanos con discapacidad.',
    wrongReasons: [
      'el panel plantea la accesibilidad como derecho ciudadano esencial en servicios públicos.',
      'todos los residentes requieren acceso igualitario a trámites municipales digitales.',
      'omitir texto alternativo crea precisamente la barrera denunciada por el panel.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Estudio escolar en Perú: en aulas donde los estudiantes compartían un celular familiar para clases virtuales, la comprensión lectora cayó más que en hogares con computadora y banda ancha. ¿Qué evidencia este hallazgo?',
    answer: 'La calidad del dispositivo y la conexión incide en la equidad educativa',
    distractors: [
      'Un teléfono compartido ofrece las mismas condiciones que una computadora',
      'Las clases virtuales produjeron resultados idénticos en todos los hogares',
      'La brecha digital desapareció por completo al popularizarse los teléfonos',
    ],
    rationale: 'El estudio demuestra que tener un teléfono compartido no equivale a disponer de computadora propia y conexión estable, revelando dimensiones profundas de la brecha digital.',
    wrongReasons: [
      'la caída mayor en comprensión lectora prueba que las condiciones no eran equivalentes.',
      'el estudio compara precisamente resultados desiguales según el equipamiento del hogar.',
      'los teléfonos compartidos no bastaron para eliminar la brecha de aprendizaje.',
    ],
  },

  // Topic 4.2 Innovations in Medicine and Health Care (6 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reportaje sanitario en la Amazonía peruana: "Mediante consultas de telemedicina desde la posta rural, una enfermera transmite lecturas cardíacas a especialistas en Lima y recibe diagnóstico en minutos en vez de un viaje fluvial de dos días." ¿Qué beneficio central destaca?',
    answer: 'Acorta distancias críticas acercando especialistas a zonas remotas',
    distractors: [
      'Elimina la necesidad de contar con enfermeras ni postas médicas locales',
      'Obliga a todos los pacientes rurales a viajar dos días hasta la capital',
      'Sustituye los medicamentos esenciales por mensajes breves de texto',
    ],
    rationale: 'La telemedicina salva tiempo valioso y gastos de traslado conectando al personal sanitario rural con especialistas hospitalarios mediante telecomunicaciones.',
    wrongReasons: [
      'la enfermera en la posta rural cumple un papel indispensable tomando las lecturas.',
      'la tecnología evita precisamente el largo desplazamiento fluvial de dos días.',
      'el diagnóstico rápido orienta tratamientos reales y no reemplaza medicinas.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota científica (Argentina): "Investigadores universitarios desarrollaron tiras reactivas portátiles y económicas para detectar dengue temprano en clínicas barriales sin necesidad de laboratorios costosos." ¿Qué prioridad refleja este avance?',
    answer: 'Ciencia aplicada orientada a problemas sanitarios regionales y bajo costo',
    distractors: [
      'Investigación centrada únicamente en enfermedades inexistentes en la región',
      'Comercialización de equipos tan caros que excluyen clínicas barriales',
      'Dependencia absoluta de importaciones médicas sin ciencia universitaria local',
    ],
    rationale: 'Diseñar pruebas accesibles para el dengue demuestra cómo las universidades latinoamericanas generan innovación biomédica adaptada a urgencias reales de salud pública.',
    wrongReasons: [
      'el dengue es una prioridad epidemiológica concreta en gran parte de América Latina.',
      'el logro consiste precisamente en producir tiras portátiles y económicas.',
      'el desarrollo provino directamente de investigadores universitarios locales.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dos opiniones sobre el historial médico digital: Doctora A: "Consultar alergias y recetas al instante evita errores graves en urgencias." Paciente B: "Exijo cifrado estricto para que ninguna aseguradora acceda sin permiso." ¿Qué requisito concilia ambas posturas?',
    answer: 'Implementar historiales clínicos digitales con ciberseguridad y control del paciente',
    distractors: [
      'Publicar libremente los expedientes médicos en internet para facilitar consultas',
      'Prohibir cualquier registro electrónico aunque retrase la atención de urgencias',
      'Compartir diagnósticos privados con empresas comerciales sin consentimiento',
    ],
    rationale: 'Proteger los expedientes electrónicos con cifrado robusto y autorización explícita permite salvar vidas en emergencias sin sacrificar la confidencialidad sanitaria.',
    wrongReasons: [
      'publicar expedientes violaría de plano la privacidad exigida por el Paciente B.',
      'prohibir el formato digital renunciaría a la seguridad clínica destacada por la Doctora A.',
      'ceder datos sin permiso contradice los principios éticos y legales de privacidad.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Noticia en España: "El modelo nacional de donación y trasplantes coordina hospitales públicos en red las veinticuatro horas, situando al país entre los líderes mundiales en salvar vidas mediante trasplantes." ¿Qué factor clave explica este éxito?',
    answer: 'La coordinación hospitalaria pública continua y la solidaridad ciudadana',
    distractors: [
      'La venta privada de órganos al mejor postor en subastas comerciales',
      'La atención restringida únicamente a horario matutino de lunes a viernes',
      'La falta de comunicación entre hospitales de distintas regiones',
    ],
    rationale: 'El sistema español de trasplantes (ONT) es reconocido globalmente por su coordinación logística pública ininterrumpida, transparencia y cultura solidaria de donación.',
    wrongReasons: [
      'el sistema se funda en donación altruista pública y prohíbe el comercio de órganos.',
      'la noticia especifica operación coordinada durante las veinticuatro horas.',
      'la red integra estrechamente hospitales de todo el país en tiempo real.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un pódcast de salud pública en Bogotá, una epidemióloga advierte: "Una vacuna brillante dentro de un congelador no protege a nadie; la verdadera innovación incluye logística y confianza comunitaria." ¿Cuál es el mensaje central de su frase?',
    answer: 'El impacto médico depende tanto del acceso y la confianza como del laboratorio',
    distractors: [
      'Las vacunas almacenadas correctamente carecen de eficacia biológica',
      'La investigación de laboratorio resulta innecesaria para prevenir enfermedades',
      'Los sistemas de salud deben abandonar el diálogo abierto con las familias',
    ],
    rationale: 'La metáfora del congelador subraya que el progreso científico solo mejora la salud pública cuando llega equitativamente a las comunidades con comunicación transparente.',
    wrongReasons: [
      'la especialista elogia la vacuna y señala que el reto es distribuirla con confianza.',
      'ella valora el logro científico pero recuerda que necesita entrega comunitaria.',
      'su frase destaca justamente la confianza ciudadana como componente esencial.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Hospital intercultural en Chile: "El centro integra médicos de atención primaria junto a facilitadores culturales mapuches para respetar la lengua y las prácticas de bienestar de los pacientes." ¿Qué principio médico promueve?',
    answer: 'Salud intercultural respetuosa que une ciencia clínica y diálogo cultural',
    distractors: [
      'Sustitución total de la medicina científica por remedios sin supervisión',
      'Obligación de atender a los pacientes indígenas únicamente sin traductores',
      'Rechazo de toda cooperación entre el sistema público y comunidades nativas',
    ],
    rationale: 'La medicina intercultural mejora la adherencia terapéutica y la dignidad del paciente al combinar atención clínica moderna con respeto lingüístico y cosmovisión local.',
    wrongReasons: [
      'el hospital trabaja con médicos de atención primaria junto a facilitadores culturales.',
      'el objetivo es justamente superar barreras lingüísticas y culturales en consulta.',
      'el modelo ejemplifica cooperación institucional activa con comunidades indígenas.',
    ],
  },

  // Topic 4.3 Communication, Social Media, and Privacy (6 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota jurídica (América Latina): "El recurso constitucional de habeas data faculta a cualquier ciudadano a solicitar qué datos personales conservan empresas o entidades y exigir corrección si son erróneos." ¿Qué derecho resguarda el habeas data?',
    answer: 'La transparencia y el control ciudadano sobre su información personal',
    distractors: [
      'El permiso libre de las empresas para vender datos privados sin aviso',
      'La prohibición estatal de utilizar correo electrónico en el trabajo',
      'La obligación de publicar historiales bancarios en portales abiertos',
    ],
    rationale: 'Presente en constituciones como las de Argentina, Colombia y Perú, el habeas data protege la privacidad y la autodeterminación informativa frente a bases de datos opacas.',
    wrongReasons: [
      'la norma limita precisamente los abusos comerciales sobre datos personales.',
      'el habeas data regula protección de datos y no prohíbe herramientas de correo.',
      'busca resguardar la confidencialidad en vez de exponer datos bancarios.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo laboral (España y Chile): "Las leyes de derecho a la desconexión digital protegen a los empleados para no responder mensajes ni correos laborales fuera de su horario pactado." ¿Por qué surgieron estas normas?',
    answer: 'La conectividad móvil constante difuminó la frontera entre trabajo y descanso',
    distractors: [
      'Los trabajadores se negaban a utilizar correo electrónico durante la jornada',
      'Las empresas pedían prohibir los teléfonos móviles dentro de las oficinas',
      'Las leyes buscan impedir la comunicación entre familiares por la noche',
    ],
    rationale: 'Al permitir recibir notificaciones laborales a cualquier hora, los teléfonos inteligentes elevaron el agotamiento mental, haciendo necesarias garantías legales de descanso.',
    wrongReasons: [
      'las leyes rigen específicamente fuera del horario laboral pactado, no durante él.',
      'la medida protege el descanso personal tras la jornada y no prohíbe equipos en oficina.',
      'la desconexión aplica a comunicaciones laborales y no restringe mensajes familiares.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Columna de opinión en Buenos Aires: "Cuando una aplicación gratuita parece regalarnos todo, conviene recordar el viejo aviso: si no pagas con dinero, a menudo pagas con tu atención y tus datos." ¿Cuál es el propósito del autor?',
    answer: 'Advertir con tono crítico sobre el modelo económico basado en datos personales',
    distractors: [
      'Celebrar que las empresas tecnológicas regalen servicios sin ningún interés',
      'Explicar paso a paso cómo programar una aplicación de mensajería móvil',
      'Proponer que los ciudadanos dejen de leer periódicos escritos en papel',
    ],
    rationale: 'El aforismo empleado por el columnista alerta a los usuarios para examinar los permisos de privacidad y los algoritmos diseñados para retener la atención.',
    wrongReasons: [
      'el autor cuestiona precisamente la apariencia gratuita de las plataformas digitales.',
      'la columna es una reflexión ética sobre privacidad y no un manual técnico.',
      'el texto analiza aplicaciones digitales gratuitas sin mencionar prensa en papel.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Encuesta universitaria en México: 81% valora los grupos de mensajería para coordinar tareas académicas, pero 64% señala que las notificaciones constantes fragmentan su concentración al estudiar. ¿Qué estrategia responde mejor a ambos datos?',
    answer: 'Silenciar notificaciones en bloques de estudio manteniendo el uso coordinado',
    distractors: [
      'Mantener alertas sonoras activas cada segundo mientras se lee un capítulo',
      'Abandonar todo trabajo grupal universitario para evitar usar mensajería',
      'Ignorar que las interrupciones frecuentes afectan la lectura profunda',
    ],
    rationale: 'Gestionar las notificaciones por franjas horarias aprovecha la coordinación ágil valorada por el 81% mientras protege la atención sostenida frente a la distracción reportada por el 64%.',
    wrongReasons: [
      'las alertas constantes agravan precisamente la fragmentación de la atención.',
      'eliminar el trabajo colaborativo sacrificaría el beneficio destacado por el 81%.',
      'casi dos tercios confirman que las interrupciones dañan su concentración.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Campaña de seguridad digital (Colombia): "Configura la verificación en dos pasos, evita contraseñas repetidas y desconfía de enlaces urgentes que pidan claves bancarias por mensaje." ¿Qué amenaza busca prevenir la campaña?',
    answer: 'El robo de identidad y las estafas digitales por suplantación (phishing)',
    distractors: [
      'La lentitud física de las antenas rurales de radio tradicional',
      'El alto costo de imprimir tarjetas de visita en papelerías locales',
      'La dificultad de aprender un segundo idioma en escuelas secundarias',
    ],
    rationale: 'La verificación en dos pasos, las contraseñas únicas y el cuidado ante enlaces engañosos son medidas básicas de ciberseguridad frente a suplantación y fraude electrónico.',
    wrongReasons: [
      'las recomendaciones protegen cuentas y claves digitales, no antenas de radio.',
      'el mensaje trata de seguridad en línea y no tiene vínculo con imprentas.',
      'se enfoca en prevenir estafas electrónicas bancarias y no en aprendizaje escolar.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un instituto de Madrid, profesores y familias acuerdan guardar los teléfonos en casilleros durante la jornada lectiva; tras un trimestre, aumentan las conversaciones en el recreo y bajan los conflictos por fotos no consentidas. ¿Qué refleja el resultado?',
    answer: 'Establecer límites compartidos puede fortalecer la convivencia presencial escolar',
    distractors: [
      'Guardar los teléfonos impidió que los estudiantes conversaran entre sí',
      'La medida multiplicó los casos de fotografías tomadas sin permiso',
      'Los acuerdos entre familias y docentes nunca producen cambios visibles',
    ],
    rationale: 'El pacto consensuado mejoró la interacción cara a cara y redujo la vulneración de privacidad entre pares durante el horario escolar.',
    wrongReasons: [
      'el texto reporta exactamente un aumento de conversaciones presenciales en el recreo.',
      'los conflictos por fotos sin consentimiento disminuyeron tras el acuerdo.',
      'los resultados del trimestre demuestran efectos concretos y observables.',
    ],
  },

  // Topic 4.4 Ethics of Scientific Discovery and Automation (6 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reglamento de investigación universitaria (Chile): "Todo estudio con participantes humanos debe ser aprobado por un comité de bioética y garantizar consentimiento informado, voluntario y comprensible." ¿Qué asegura este requisito?',
    answer: 'Que las personas comprendan riesgos y participen libremente con resguardo ético',
    distractors: [
      'Que los científicos puedan ocultar el objetivo del estudio para ahorrar tiempo',
      'Que las universidades eviten toda revisión externa de sus ensayos médicos',
      'Que los participantes pierdan el derecho a retirarse del estudio elegido',
    ],
    rationale: 'El consentimiento informado y la revisión de bioética son salvaguardas universales que protegen la autonomía, la seguridad y la dignidad de cada participante.',
    wrongReasons: [
      'la transparencia comprensible prohíbe ocultar riesgos u objetivos esenciales.',
      'el comité de bioética ejerce justamente una evaluación ética independiente previa.',
      'el carácter voluntario garantiza siempre la libertad de retirarse sin represalias.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo de tecnología inclusiva (España): "Lectores de pantalla precisos, teclados adaptados y subtítulos en vivo permiten a miles de universitarios con discapacidad auditiva o visual cursar carreras científicas en igualdad." ¿Qué dimensión ética destaca?',
    answer: 'La innovación tecnológica como promotora de equidad y autonomía humana',
    distractors: [
      'La idea de que la tecnología solo aumenta barreras en la educación superior',
      'La sustitución de universidades inclusivas por exámenes sin apoyos',
      'La exclusión de estudiantes con discapacidad de las carreras científicas',
    ],
    rationale: 'Las tecnologías de apoyo evidencian que el desarrollo técnico orientado a la accesibilidad amplía derechos educativos y oportunidades profesionales reales.',
    wrongReasons: [
      'los ejemplos muestran cómo las herramientas derriban barreras en vez de crearlas.',
      'el artículo celebra recursos de apoyo integrados en aulas universitarias inclusivas.',
      'los avances permiten precisamente cursar ciencias en igualdad de condiciones.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe laboral sobre automatización en fábricas de México y España: "Los robots asumen tareas repetitivas peligrosas, pero sin programas de reconversión profesional miles de operarios corren riesgo de desempleo prolongado." ¿Qué política responde a este diagnóstico?',
    answer: 'Acompañar la automatización industrial con formación técnica continua y transición justa',
    distractors: [
      'Automatizar sin capacitar a los trabajadores ni ofrecer rutas laborales nuevas',
      'Mantener deliberadamente tareas tóxicas peligrosas rechazando toda seguridad',
      'Suponer que la automatización nunca requiere adaptación de oficios existentes',
    ],
    rationale: 'Combinar mayor seguridad industrial con programas públicos y empresariales de reconversión laboral protege la dignidad de los trabajadores durante el cambio tecnológico.',
    wrongReasons: [
      'omitir la capacitación agravaría justamente el riesgo de desempleo señalado.',
      'el informe reconoce el beneficio de retirar a personas de tareas peligrosas.',
      'el diagnóstico advierte explícitamente la urgencia de actualizar cualificaciones.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Discurso de una bióloga costarricense: "No todo lo técnicamente posible es éticamente deseable; la ciencia necesita brújula moral además de microscopio." ¿Qué significa la metáfora "brújula moral"?',
    answer: 'Principios éticos claros que orienten el uso responsable del saber científico',
    distractors: [
      'Un instrumento magnético obligatorio dentro de los laboratorios de biología',
      'Una prohibición absoluta de emplear microscopios en escuelas secundarias',
      'La convicción de que los científicos no deben reflexionar sobre consecuencias',
    ],
    rationale: 'La "brújula moral" simboliza el marco de responsabilidad social, derechos humanos y precaución ambiental que debe guiar hacia dónde avanza la innovación científica.',
    wrongReasons: [
      'el adjetivo "moral" confirma que se trata de una metáfora ética y no de un imán físico.',
      'la científica pide sumar ética al microscopio, nunca prohibir la investigación.',
      'su discurso afirma exactamente la necesidad de evaluar consecuencias éticas.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota sobre ciencia abierta (Iberoamérica): "Los repositorios universitarios de acceso abierto permiten que médicos y docentes de regiones con menos recursos consulten investigaciones revisadas por pares sin muros de pago." ¿Qué ventaja ofrece la ciencia abierta?',
    answer: 'Democratiza el acceso al conocimiento científico verificado en toda la región',
    distractors: [
      'Elimina la revisión por pares publicando opiniones sin comprobación',
      'Cobra suscripciones elevadas que bloquean a bibliotecas escolares públicas',
      'Prohíbe que universidades latinoamericanas compartan sus hallazgos',
    ],
    rationale: 'El acceso abierto mantiene el rigor de la revisión científica por pares mientras elimina barreras económicas que limitan a docentes, clínicas y estudiantes.',
    wrongReasons: [
      'la nota especifica que las investigaciones están revisadas por pares.',
      'el modelo de acceso abierto suprime precisamente los muros de pago restrictivos.',
      'los repositorios impulsan el intercambio regional libre del conocimiento.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un debate sobre sistemas automatizados de selección laboral, juristas advierten que algoritmos entrenados con datos históricos sesgados pueden reproducir discriminación salarial. ¿Qué exigencia ética deriva de esta advertencia?',
    answer: 'Auditar los datos y mantener supervisión humana transparente en decisiones clave',
    distractors: [
      'Delegar contrataciones y despidos sin ninguna revisión ni explicación humana',
      'Asumir que todo programa informático es automáticamente objetivo e imparcial',
      'Ocultar los criterios de evaluación para impedir reclamos laborales',
    ],
    rationale: 'Los algoritmos reflejan los sesgos presentes en sus datos de entrenamiento, por lo que la gobernanza ética exige auditorías independientes, transparencia y responsabilidad humana.',
    wrongReasons: [
      'la ausencia de supervisión humana perpetuaría los sesgos advertidos por los juristas.',
      'el debate demuestra precisamente que los sistemas pueden heredar sesgos históricos.',
      'la transparencia es indispensable para detectar y corregir discriminaciones.',
    ],
  },

  // Topic 4.5 Renewable Energy and Sustainable Engineering (6 items)
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Informe energético centroamericano: "Durante varios años consecutivos, Costa Rica ha generado más del noventa y cinco por ciento de su electricidad a partir de fuentes hidroeléctricas, geotérmicas, eólicas y solares." ¿Qué evidencia este dato?',
    answer: 'La viabilidad de diversificar una matriz eléctrica altamente renovable',
    distractors: [
      'La imposibilidad de producir electricidad limpia en países tropicales',
      'La dependencia casi total de centrales de carbón importado en Costa Rica',
      'El rechazo del país a aprovechar el calor geotérmico de sus volcanes',
    ],
    rationale: 'Combinar cuatro fuentes renovables complementarias (agua, geotermia, viento y sol) ha convertido a Costa Rica en referente regional de descarbonización eléctrica.',
    wrongReasons: [
      'superar el noventa y cinco por ciento demuestra exactamente lo contrario.',
      'las fuentes citadas son renovables y reducen al mínimo los combustibles fósiles.',
      'la energía geotérmica figura expresamente entre los pilares de la matriz costarricense.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica en el desierto de Atacama, Chile: "Aprovechando la radiación solar más intensa del planeta, plantas termosolares almacenan calor en sales fundidas para suministrar electricidad limpia incluso después del anochecer." ¿Qué reto técnico resuelven?',
    answer: 'La intermitencia nocturna de la generación solar convencional',
    distractors: [
      'La falta total de luz solar en el norte desértico de Chile',
      'El exceso de lluvias torrenciales constantes en el desierto de Atacama',
      'La necesidad de quemar petróleo toda la noche para iluminar el desierto',
    ],
    rationale: 'El almacenamiento térmico en sales fundidas permite despachar energía solar limpia durante la noche, superando una limitación clave de los paneles sin baterías.',
    wrongReasons: [
      'Atacama cuenta precisamente con la mayor radiación solar del planeta.',
      'Atacama es el desierto no polar más árido de la Tierra, sin lluvias torrenciales.',
      'el sistema almacena calor solar precisamente para evitar combustibles fósiles nocturnos.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Caso de Uruguay (2008-2024): tras un acuerdo político de largo plazo, la energía eólica pasó de menos del 1% a cerca del 40% de la generación eléctrica, reduciendo drásticamente la factura petrolera en años secos. ¿Qué factor clave destaca el caso?',
    answer: 'La estabilidad de políticas públicas a largo plazo acelera la transición limpia',
    distractors: [
      'El viento es demasiado débil en el Cono Sur para impulsar turbinas',
      'Las energías renovables aumentan la dependencia de importar petróleo',
      'Los cambios energéticos exitosos ocurren sin planificación ni consenso estatal',
    ],
    rationale: 'El consenso estatal sostenido permitió inversiones estables en parques eólicos y solares que fortalecieron la soberanía energética uruguaya frente a sequías.',
    wrongReasons: [
      'alcanzar cerca del cuarenta por ciento prueba el gran potencial eólico uruguayo.',
      'el caso señala precisamente una reducción drástica en las compras de petróleo.',
      'el acuerdo político a largo plazo fue el motor explícito de la transformación.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista con una líder comunitaria cerca de un parque eólico en el Istmo de Tehuantepec: "Apoyamos la energía limpia, pero exigimos consulta previa real y beneficios compartidos para nuestros pueblos agrícolas." ¿Cuál es el tono y enfoque de su postura?',
    answer: 'Firme y constructivo: respalda la energía limpia con justicia comunitaria',
    distractors: [
      'Hostil hacia cualquier forma de energía renovable o protección del clima',
      'Sumiso y dispuesto a aceptar proyectos sin diálogo ni consulta previa',
      'Indiferente ante el futuro agrícola de las comunidades del Istmo',
    ],
    rationale: 'La líder distingue con claridad el apoyo a la transición energética de la exigencia legítima de derechos territoriales, diálogo previo y reparto justo de beneficios.',
    wrongReasons: [
      'ella inicia declarando explícitamente su apoyo a la energía limpia.',
      'exigir consulta previa real muestra firmeza cívica y no sumisión pasiva.',
      'defender los pueblos agrícolas está en el centro mismo de su reclamo.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota de arquitectura sostenible en Madrid: "Los edificios de consumo casi nulo incorporan aislamiento térmico eficiente, ventilación cruzada y paneles solares en azoteas para reducir el gasto de calefacción y aire acondicionado." ¿Qué objetivo persiguen?',
    answer: 'Ahorrar energía y mantener confort térmico reduciendo emisiones urbanas',
    distractors: [
      'Elevar el consumo eléctrico doméstico mediante muros sin aislamiento',
      'Eliminar ventanas y ventilación natural en todas las viviendas nuevas',
      'Prohibir la instalación de paneles solares en techos residenciales',
    ],
    rationale: 'El diseño bioclimático reduce la demanda energética desde la estructura misma del edificio y cubre el consumo restante con energía solar local.',
    wrongReasons: [
      'el aislamiento térmico y los paneles buscan precisamente recortar el consumo eléctrico.',
      'la ventilación cruzada aprovecha el flujo natural de aire en vez de cerrarlo.',
      'las azoteas con paneles solares forman parte esencial del modelo descrito.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Proyecto estudiantil de ingeniería en Ecuador: jóvenes universitarios diseñan biodigestores rurales que convierten residuos orgánicos ganaderos en biogás limpio para cocinar y fertilizante natural. ¿Qué principio ejemplifica el proyecto?',
    answer: 'Ingeniería apropiada que transforma desechos locales en energía y abono',
    distractors: [
      'Importación de maquinaria contaminante incompatible con granjas pequeñas',
      'Quema abierta de residuos agrícolas que empeora la calidad del aire rural',
      'Separación estricta entre la ingeniería universitaria y las necesidades rurales',
    ],
    rationale: 'Los biodigestores ilustran la economía circular rural: eliminan humo nocivo en cocinas, aprovechan residuos orgánicos y devuelven nutrientes al suelo agrícola.',
    wrongReasons: [
      'se trata de tecnología limpia adaptada a escala rural y diseñada localmente.',
      'el biogás sustituye precisamente la combustión abierta contaminante.',
      'el proyecto conecta directamente el laboratorio universitario con familias campesinas.',
    ],
  },

  // Topic 4.6 Technology in Work, Transit, and Education (6 items)
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reportaje urbano sobre Medellín: "El Metrocable eléctrico enlaza barrios construidos en laderas empinadas con la red de metro, reduciendo trayectos de noventa minutos a apenas quince." ¿Qué cambio cotidiano produjo el Metrocable?',
    answer: 'Integró barrios periféricos al centro urbano ahorrando horas semanales de viaje',
    distractors: [
      'Duplicó el tiempo de traslado diario de los vecinos hacia sus empleos',
      'Sustituyó el transporte eléctrico por congestión de automóviles privados',
      'Aisló aún más a las comunas altas respecto a escuelas y bibliotecas',
    ],
    rationale: 'Bajar un trayecto de 90 a 15 minutos mediante transporte eléctrico limpio transformó el acceso de miles de residentes a empleo, educación y vida cultural.',
    wrongReasons: [
      'el reportaje documenta una reducción radical de noventa a quince minutos.',
      'el Metrocable es un sistema público eléctrico que reduce dependencia vehicular.',
      'su propósito central fue justamente conectar las laderas con toda la ciudad.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo educativo (España y México): "Las plataformas educativas interactivas facilitan repasar ejercicios a ritmo propio, aunque docentes y familias coinciden en que el debate presencial y la mentoría humana siguen siendo insustituibles." ¿Qué visión pedagógica presenta?',
    answer: 'La tecnología educativa complementa, pero no reemplaza, la relación humana docente',
    distractors: [
      'Las aplicaciones interactivas hacen innecesaria la presencia de profesores en clase',
      'Las herramientas digitales carecen por completo de utilidad para el repaso individual',
      'Las familias prefieren eliminar el debate en aula en favor del estudio aislado',
    ],
    rationale: 'El consenso pedagógico destaca un equilibrio inteligente: usar herramientas digitales para práctica personalizada mientras se preserva el diálogo y acompañamiento humano en aula.',
    wrongReasons: [
      'el artículo subraya explícitamente que la mentoría humana sigue siendo insustituible.',
      'se reconoce el valor concreto de las plataformas para practicar al ritmo individual.',
      'docentes y familias defienden precisamente el valor del debate presencial.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos de transporte metropolitano en Santiago de Chile: la ciudad incorporó más de dos mil autobuses eléctricos silenciosos, reduciendo emisiones locales de partículas finas y ruido en corredores principales. ¿Qué doble beneficio urbano arroja esta inversión?',
    answer: 'Mejora la salud respiratoria ambiental y el confort acústico cotidiano',
    distractors: [
      'Incrementa la contaminación sonora y el humo diésel en las avenidas',
      'Reduce el número de pasajeros capaces de viajar en transporte público',
      'Obliga a cerrar las líneas de metro subterráneo durante los días hábiles',
    ],
    rationale: 'Electrificar la flota pública de autobuses ataca simultáneamente la polución del aire urbano y el ruido constante del tráfico, elevando la calidad de vida metropolitana.',
    wrongReasons: [
      'los autobuses eléctricos son silenciosos y eliminan emisiones locales de escape.',
      'renovar la flota mejora el servicio público sin restringir la capacidad de pasajeros.',
      'los autobuses eléctricos se integran con el metro en vez de cerrarlo.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En una entrevista laboral en Bogotá, una directora explica: "El trabajo híbrido nos dio oxígeno en los desplazamientos, siempre que fijemos metas claras y días presenciales para crear en equipo." ¿Qué expresa la expresión "nos dio oxígeno"?',
    answer: 'Aportó alivio y respiro frente al estrés diario del tráfico urbano',
    distractors: [
      'Instaló tanques médicos de oxígeno industrial en las oficinas centrales',
      'Eliminó por completo las reuniones presenciales del equipo creativo',
      'Aumentó las horas perdidas en embotellamientos de tránsito matutino',
    ],
    rationale: 'La expresión figurada "dar oxígeno" significa brindar alivio o respiro, reflejando cómo combinar teletrabajo y días presenciales reduce la fatiga del traslado sin perder cohesión.',
    wrongReasons: [
      '"Dar oxígeno" es una metáfora cotidiana de alivio, no equipo médico literal.',
      'la directora especifica que mantienen días presenciales para colaborar juntos.',
      'el trabajo híbrido redujo precisamente la carga diaria de desplazamientos.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota de innovación escolar (Costa Rica): "Estudiantes de secundaria participan en clubes de robótica y programación donde construyen sensores de humedad para cuidar los huertos escolares." ¿Cómo aplican la tecnología estos alumnos?',
    answer: 'Resuelven necesidades ecológicas concretas mediante programación práctica',
    distractors: [
      'Memorizan definiciones teóricas sin construir ningún prototipo funcional',
      'Sustituyen el riego natural por juegos competitivos desconectados del entorno',
      'Limitan los clubes científicos únicamente a estudiantes graduados universitarios',
    ],
    rationale: 'Construir sensores de humedad para el huerto escolar une habilidades técnicas STEM con aprendizaje práctico y cuidado responsable del agua en la comunidad.',
    wrongReasons: [
      'los alumnos diseñan y construyen sensores reales en lugar de solo memorizar teoría.',
      'el proyecto enlaza directamente la tecnología con el cuidado concreto del huerto.',
      'la nota especifica que los participantes son estudiantes de educación secundaria.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Programa nacional de becas STEM en España y Colombia: impulsa mentorías de ingenieras y científicas para alumnas de secundaria con el fin de reducir la brecha de género en carreras tecnológicas. ¿Qué barrera aborda?',
    answer: 'La falta de referentes visibles que desanima a jóvenes mujeres en ciencia',
    distractors: [
      'La supuesta incapacidad de las mujeres para estudiar matemáticas aplicadas',
      'El exceso de mujeres ingenieras en los puestos directivos tecnológicos',
      'La prohibición legal de cursar robótica en institutos públicos mixtos',
    ],
    rationale: 'Visibilizar mentoras reales en ingeniería y ciencia combate estereotipos culturales persistentes y alienta a más adolescentes a explorar vocaciones tecnológicas.',
    wrongReasons: [
      'el programa parte de la igualdad de capacidad y ataca barreras culturales.',
      'las becas responden precisamente a la subrepresentación femenina en STEM.',
      'los institutos permiten cursar estas materias y buscan ampliar la participación.',
    ],
  },
];

module.exports = { APSPL_ITEMS_U3_U4 };

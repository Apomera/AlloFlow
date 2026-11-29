#!/usr/bin/env node
'use strict';

// 56 original AP Spanish Literature and Culture items:
// Unit 3: El siglo XVII (31 items: 3.1=7, 3.2=6, 3.3=6, 3.4=6, 3.5=6)
// Unit 4: La literatura romántica, realista y naturalista (25 items: 4.1=7, 4.2=6, 4.3=6, 4.4=6)

const APSLIT_ITEMS_U3_U4 = [
  // ==================== UNIT 3: EL SIGLO XVII (31 items) ====================
  // Topic 3.1 El Barroco: culteranismo y conceptismo (7 items)
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué rasgos estilísticos distinguen principalmente al culteranismo de Luis de Góngora en el Soneto CLXVI ("Mientras por competir con tu cabello")?',
    answer: 'Metáforas sensoriales brillantes, cultismos e hipérbaton sintáctico complejo',
    distractors: [
      'Prosa llana periodística libre de figuras retóricas y alusiones clásicas',
      'Versos octosílabos populares con estribillo oral de tradición fronteriza',
      'Enumeraciones surrealistas urbanas centradas en oficinas y trenes modernos',
    ],
    rationale: 'El culteranismo gongorino busca la máxima belleza sensorial y aristocrática del lenguaje mediante sintaxis latinizante (hipérbaton), metáforas preciosas (oro, lilio, cristal) y musicalidad.',
    wrongReasons: [
      'el estilo de Góngora es sumamente elaborado y distante de la prosa periodística llana.',
      'el poema es un soneto culto en endecasílabos, no un romance octosílabo oral.',
      'las enumeraciones surrealistas urbanas corresponden a la vanguardia de Pablo Neruda.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿En qué se enfoca primordialmente el conceptismo practicado por Francisco de Quevedo en Salmo XVII ("Miré los muros de la patria mía")?',
    answer: 'Condensación intelectual, paradojas, antítesis y sobriedad intensa de ideas',
    distractors: [
      'Ornamento mitológico extenso sin reflexión moral ni filosófica alguna',
      'Optimismo ilustrado celebrando la invencibilidad eterna del imperio',
      'Narración fantástica de sueños prehispánicos en una metrópoli actual',
    ],
    rationale: 'El conceptismo quevedesco concentra máxima carga filosófica en pocas palabras mediante antítesis ("fuertes / desmoronados"), metáforas existenciales y precisión conceptual.',
    wrongReasons: [
      'la densidad filosófica sobre el tiempo y la muerte define el corazón de Salmo XVII.',
      'el poema expresa desengaño sombrío ante la decadencia imperial y vital.',
      'la alternancia onírica prehispánica corresponde a Julio Cortázar en el siglo XX.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En los cuartetos de Soneto CLXVI de Góngora, ¿cómo se representa la belleza femenina frente a los elementos naturales (oro bruñido, lilio bello, clavel, cristal)?',
    answer: 'Como superior a la naturaleza misma mediante hipérboles competitivas',
    distractors: [
      'Como inferior y opaca frente a las flores silvestres del campo',
      'Como una ilusión cómica ridiculizada por el narrador picaresco',
      'Como una fuerza eterna inmune por completo al paso de los años',
    ],
    rationale: 'Góngora eleva la hermosura juvenil por encima del oro, el lirio y el cristal ("en vano", "con menosprecio") para hacer aún más vertiginoso su desplome final hacia la nada.',
    wrongReasons: [
      'el poema afirma explícitamente que el sol relumbra "en vano" al competir con su cabello.',
      'el tono es sublime y trágico-barroco, no una parodia picaresca cómica.',
      'el terceto final demuestra exactamente lo opuesto: su disolución inevitable en polvo y nada.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En Salmo XVII de Quevedo, ¿qué progresión espacial siguen los cuatro bloques del soneto desde los cuartetos hasta los tercetos?',
    answer: 'Avanza desde la patria y el campo exterior hasta la casa y el cuerpo propio',
    distractors: [
      'Recorre exclusivamente paisajes selváticos de América del Sur sin interioridad',
      'Parte del futuro tecnológico hacia una aldea idílica de la Antigüedad',
      'Mantiene fija la mirada únicamente en un palacio real sin mencionar la vejez',
    ],
    rationale: 'Quevedo reduce gradualmente el foco espacial —muros de la patria -> campo y arroyos -> casa envejecida -> báculo y espada personales— mostrando que la caducidad abarca todo.',
    wrongReasons: [
      'el poema se enraíza en la España del XVII y culmina en la intimidad del propio cuerpo.',
      'no existen referencias tecnológicas futuras ni idilios antiguos serenos.',
      'la mirada se estrecha desde la patria hasta la casa, el báculo y la espada vencida.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué crisis histórica del siglo XVII alimentó el tono melancólico de "los muros de la patria mía, si un tiempo fuertes, ya desmoronados" en Quevedo?',
    answer: 'El declive militar, económico y demográfico de la monarquía hispánica',
    distractors: [
      'La expansión eufórica de la economía industrial española en 1990',
      'La fundación medieval de la Escuela de Traductores de Toledo',
      'La independencia política de las repúblicas sudamericanas en 1824',
    ],
    rationale: 'Guerras costosas, bancarrotas, pestes y despoblación rural en la España de los Austrias menores alimentaron la conciencia barroca de decadencia imperial y fragilidad humana.',
    wrongReasons: [
      'Quevedo escribió en el siglo XVII, más de tres siglos antes de 1990.',
      'la escuela toledana pertenece al siglo XIII medieval, cuatro siglos antes.',
      'las independencias americanas ocurrieron dos siglos después, en el XIX.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En el cierre de Salmo XVII ("y no hallé cosa en que poner los ojos / que no fuese recuerdo de la muerte"), ¿qué efecto retórico genera la doble negación ("no hallé... que no fuese")?',
    answer: 'Universaliza de modo absoluto la omnipresencia del memento mori',
    distractors: [
      'Sugiere que existen numerosos objetos exentos del paso del tiempo',
      'Suaviza la angustia mortal ofreciendo una promesa de juventud eterna',
      'Introduce una pregunta retórica jocosa sobre la arquitectura barroca',
    ],
    rationale: 'La doble negación enfática cierra cualquier vía de escape visual o existencial: todo cuanto rodea al hablante remite ineludiblemente a la mortalidad (memento mori).',
    wrongReasons: [
      'la doble negación elimina precisamente toda excepción posible ante la muerte.',
      'el verso culmina en lucidez sombría y no en promesas de juventud eterna.',
      'el tono es grave y meditativo, totalmente alejado del humor arquitectónico.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al comparar los versos finales de Góngora (Soneto CLXVI) y Quevedo (Salmo XVII), ¿qué rasgo esencial del Barroco comparten pese a sus escuelas distintas?',
    answer: 'El desengaño radical frente a la fugacidad de la vida y el esplendor',
    distractors: [
      'La fe optimista en la armonía estable del progreso científico moderno',
      'El rechazo del soneto endecasílabo en favor del romance fronterizo',
      'La indiferencia ante el tiempo histórico y la condición mortal humana',
    ],
    rationale: 'Aunque Góngora usa despliegue culterano y Quevedo rigor conceptista, ambos desembocan en el núcleo ideológico del Barroco español: el desengaño ante un mundo efímero.',
    wrongReasons: [
      'la fe en el progreso científico pertenece a la Ilustración y al positivismo posterior.',
      'ambos poemas son sonetos endecasílabos magistrales con rima consonante.',
      'la conciencia aguda del tiempo y la muerte es el eje común de los dos sonetos.',
    ],
  },

  // Topic 3.2 La novela moderna y la metaficción: Don Quijote (6 items)
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué propósito explícito declara Cervantes en el prólogo de Don Quijote de la Mancha (1605), aunque su obra termine trascendiéndolo ampliamente?',
    answer: 'Parodiar y desacreditar la moda inverosímil de los libros de caballerías',
    distractors: [
      'Escribir un tratado técnico sobre construcción de molinos manchegos',
      'Defender la superioridad de los romances medievales sobre toda prosa',
      'Elaborar una crónica oficial militar sobre la conquista de Tenochtitlán',
    ],
    rationale: 'Cervantes parte de la parodia de los libros de caballerías —cuya lectura excesiva trastorna a Alonso Quijano—, pero crea una exploración universal sobre realidad, libertad y empatía.',
    wrongReasons: [
      'los molinos son un episodio simbólico de ilusión frente a realidad, no ingeniería.',
      'Cervantes renueva la narrativa en prosa y no subordina su novela al romancero.',
      'la crónica de Tenochtitlán pertenece a Hernán Cortés en el siglo XVI.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Cómo funciona el recurso del "manuscrito encontrado" atribuido al historiador árabe Cide Hamete Benengeli dentro de Don Quijote?',
    answer: 'Multiplica planos narrativos y cuestiona irónicamente la verdad histórica',
    distractors: [
      'Garantiza que cada episodio sea un informe notarial literal sin ficción',
      'Oculta por completo la figura del narrador eliminando todo comentario',
      'Prueba que Cervantes ignoraba la herencia árabe en la historia española',
    ],
    rationale: 'Interponer un autor ficticio morisco, un traductor y un segundo autor crea un juego metaficcional sofisticado que reflexiona sobre la autoría, la credibilidad y la lectura.',
    wrongReasons: [
      'el recurso es justamente un guiño paródico que exhibe el artificio novelesco.',
      'el narrador y el traductor comentan constantemente la fiabilidad del texto.',
      'el hallazgo del cartapacio en Toledo evoca precisamente la pluralidad cultural hispana.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la célebre aventura de los molinos de viento (Parte I, cap. VIII), ¿qué oposición fundamental dramatiza el diálogo entre don Quijote y Sancho Panza?',
    answer: 'La percepción idealista filtrada por libros frente al empirismo cotidiano',
    distractors: [
      'El desprecio de Sancho hacia la vida rural frente al realismo del hidalgo',
      'La coincidencia inmediata de ambos en que los molinos son gigantes',
      'Un debate religioso escolástico sobre la métrica de los sonetos barrocos',
    ],
    rationale: 'Mientras don Quijote ve gigantes desaforados guiado por sus lecturas caballerescas, Sancho señala los hechos tangibles (aspas movidas por el viento), encarnando el perspectivismo.',
    wrongReasons: [
      'los papeles son inversos: Sancho representa el sentido práctico rural y Quijote el idealismo.',
      'Sancho advierte repetidamente a su amo que son molinos y no gigantes.',
      'el conflicto gira sobre percepción de la realidad, no sobre poética ni teología.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué gran innovación psicológica introducen los diálogos continuos entre don Quijote y Sancho a lo largo de la Primera y Segunda Parte?',
    answer: 'Ambos evolucionan influyéndose mutuamente ("quijotización" y "sanchificación")',
    distractors: [
      'Ambos permanecen idénticos y rígidos sin aprender nada de sus vivencias',
      'Sancho abandona al caballero en el segundo capítulo y nunca reaparece',
      'Don Quijote renuncia a hablar con Sancho por pertenecer a otro estamento',
    ],
    rationale: 'Frente a tipos planos anteriores, Cervantes crea personajes redondos y dinámicos: Sancho adquiere nobleza idealista y don Quijote gana lucidez humana ante la realidad.',
    wrongReasons: [
      'su transformación gradual mutua es uno de los mayores logros de la novela moderna.',
      'Sancho acompaña fielmente a don Quijote hasta su lecho de muerte en la Segunda Parte.',
      'la conversación afectuosa y constante entre ambos supera las rígidas barreras estamentales.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En la Segunda Parte (1615), cuando Sansón Carrasco cuenta a don Quijote y Sancho que sus aventuras ya circulan impresas y son célebres, ¿qué tema AP destaca especialmente?',
    answer: 'La creación literaria y la interacción entre ficción, fama y realidad',
    distractors: [
      'El determinismo naturalista que aplasta a obreros de minas de carbón',
      'La oralidad fronteriza medieval anterior a la invención de la imprenta',
      'El exilio político romántico en medio de huracanes del mar Caribe',
    ],
    rationale: 'Ver a los personajes debatir su propia biografía impresa —y defender su autenticidad frente a la secuela apócrifa de Avellaneda— constituye un hito supremo de la metaficción.',
    wrongReasons: [
      'el determinismo minero corresponde al Naturalismo del siglo XIX de Baldomero Lillo.',
      'la escena depende explícitamente del auge moderno del libro impreso en el siglo XVII.',
      'el exilio romántico caribeño pertenece a José María Heredia en el siglo XIX.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al final de la Segunda Parte (cap. LXXIV), Alonso Quijano recobra la cordura antes de morir mientras Sancho le ruega que salgan de nuevo como pastores. ¿Qué ironía emotiva cierra la novela?',
    answer: 'El pragmatismo de Sancho hereda el sueño idealista cuando Quijote despierta',
    distractors: [
      'Sancho celebra con frialdad el desengaño de su amo sin afecto alguno',
      'Alonso Quijano quema el testamento y vuelve a atacar molinos de viento',
      'Cervantes deja abierta una tercera parte invitando a otros a continuarla',
    ],
    rationale: 'El intercambio final confirma la "quijotización" de Sancho y conmueve al lector al mostrar que la amistad y el impulso utópico sobreviven incluso al desengaño barroco.',
    wrongReasons: [
      'Sancho llora con profundo cariño intentando mantener viva la esperanza de su señor.',
      'Alonso Quijano muere sereno, lúcido y reconciliado con su identidad real.',
      'Cervantes mata expresamente a su héroe para cerrar la puerta a imitadores apócrifos.',
    ],
  },

  // Topic 3.3 El teatro del Siglo de Oro y el código del honor (6 items)
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Siguiendo la fórmula de la comedia nueva impulsada por Lope de Vega y aplicada en El burlador de Sevilla de Tirso de Molina, ¿qué rasgo definía el teatro del Siglo de Oro?',
    answer: 'Tres jornadas, mezcla de lo trágico y cómico, polimetría y tema del honor',
    distractors: [
      'Cinco actos estrictos en prosa científica respetando las tres unidades clásicas',
      'Un solo actor silencioso proyectando cine mudo sobre muros blancos',
      'Verso libre surrealista sin cambio de estrofas ni figuras cómicas',
    ],
    rationale: 'La comedia nueva barroca triunfó en los corrales de comedias al adaptar el verso a cada situación (polimetría), unir seriedad y humor (el gracioso) y dramatizar el honor en tres actos.',
    wrongReasons: [
      'la comedia nueva rompió precisamente la rigidez neoclásica de cinco actos y tres unidades.',
      'el cine y la escenografía moderna surgieron siglos después en el siglo XX.',
      'el teatro áureo se escribía enteramente en verso rimado variado e incluía siempre humor.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En El burlador de Sevilla y convidado de piedra de Tirso de Molina, ¿qué caracteriza la conducta de Don Juan Tenorio hacia mujeres de distintos estamentos (Isabela, Tisbea, Ana, Aminta)?',
    answer: 'El placer egoísta de engañar mediante promesas falsas y destruir el honor',
    distractors: [
      'El respeto fiel hacia las leyes del matrimonio y la amistad nobiliaria',
      'La búsqueda sincera de amor espiritual eterno sin engaños ni disfraces',
      'El temor inmediato a las advertencias morales de su criado Catalinón',
    ],
    rationale: 'Don Juan se define como "burlador": su orgullo reside menos en el amor que en transgredir promesas, suplantar identidades y burlar impunemente tanto el honor social como la justicia.',
    wrongReasons: [
      'Don Juan viola deliberadamente los códigos de amistad, hospitalidad y matrimonio.',
      'recurre de forma reiterada a oscuridad, mentiras y juramentos falsos.',
      'desoye burlonamente cada advertencia de su criado repitiendo "¡Tan largo me lo fiáis!".',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué papel cumple el estribillo recurrente de Don Juan "¡Tan largo me lo fiáis!" dentro de la tensión moral y religiosa de El burlador de Sevilla?',
    answer: 'Expresa soberbia juvenil aplazando el arrepentimiento hasta que es tarde',
    distractors: [
      'Demuestra su devoción humilde y arrepentimiento inmediato en la primera escena',
      'Se refiere exclusivamente a préstamos bancarios comerciales en Nápoles',
      'Indica que Tirso de Molina rechaza la existencia de la justicia divina',
    ],
    rationale: 'Confiado en que la muerte y el juicio están lejos, Don Juan pospone su conversión moral, preparando la ironía trágica del desenlace ("no hay plazo que no se cumpla").',
    wrongReasons: [
      'la frase revela exactamente lo opuesto: arrogancia temeraria que pospone la enmienda.',
      'emplea metáfora financiera ("fiar") en sentido teológico sobre el plazo de la salvación.',
      'el castigo final de la estatua de piedra reafirma la justicia divina barroca.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué doble función dramática desempeña el criado Catalinón en El burlador de Sevilla?',
    answer: 'Aporta alivio cómico y funciona como voz de conciencia moral ante Don Juan',
    distractors: [
      'Conspira para usurpar el trono de Castilla con ayuda de la pescadora Tisbea',
      'Anima entusiastamente a Don Juan a multiplicar engaños contra las mujeres',
      'Permanece mudo en el escenario leyendo únicamente acotaciones escénicas',
    ],
    rationale: 'Como figura clásica del "gracioso" del Siglo de Oro, Catalinón combina ingenio humorístico y temor realista con advertencias éticas constantes sobre el castigo venidero.',
    wrongReasons: [
      'Catalinón es un criado leal y temeroso sin ninguna ambición política real.',
      'al contrario, reprocha y advierte repetidamente a su amo los peligros de sus burlas.',
      'es uno de los personajes más habladores e ingeniosos de toda la obra.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el desenlace sobrenatural de El burlador de Sevilla, ¿qué simboliza el "convidado de piedra" (la estatua de don Gonzalo de Ulloa)?',
    answer: 'La justicia divina inapelable que restaura el orden moral roto',
    distractors: [
      'El triunfo definitivo de la impunidad aristocrática sobre las leyes',
      'Una sátira moderna contra la escultura neoclásica de los museos',
      'La reconciliación festiva de Don Juan con todas sus víctimas engañadas',
    ],
    rationale: 'Cuando la justicia humana falla por los privilegios familiares de Don Juan, la estatua de piedra ejecuta la retribución teológica barroca ("quien tal hace, que tal pague").',
    wrongReasons: [
      'el castigo sobrenatural destruye precisamente la impunidad de la que abusaba Don Juan.',
      'el símbolo tiene carga moral y religiosa barroca, no crítica museística.',
      'Don Juan muere arrastrado al infierno sin tiempo para confesión ni reconciliación.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué crítica social subyacente al código de privilegios del siglo XVII emerge al observar cómo Don Juan escapa repetidamente gracias a su padre y su tío?',
    answer: 'Denuncia cómo el poder nobiliario encubre abusos cuando la justicia humana cede',
    distractors: [
      'Demuestra que los pescadores humildes gozaban de más poder que los nobles',
      'Elogia el favoritismo familiar en la corte real de Sevilla y Nápoles',
      'Sugiere que las mujeres burladas disponían de plena igualdad jurídica',
    ],
    rationale: 'Tirso muestra que la corrupción cortesana y el nepotismo protegen al agresor noble, haciendo necesaria la intervención ejemplarizante de la justicia trascendente al final.',
    wrongReasons: [
      'Tisbea y Aminta quedan vulnerables frente al prestigio y engaño del aristócrata.',
      'el drama expone críticamente cómo ese encubrimiento agrava el desorden moral.',
      'el código del honor dejaba a las mujeres desprotegidas tras perder su reputación.',
    ],
  },

  // Topic 3.4 El Barroco americano y la voz intelectual femenina (6 items)
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué estrofa y rima emplea Sor Juana Inés de la Cruz en su sátira filosófica "Hombres necios que acusáis"?',
    answer: 'Redondillas de cuatro versos octosílabos con rima consonante abba',
    distractors: [
      'Sonetos italianos de catorce endecasílabos con rima libre en tercetos',
      'Romances narrativos con rima asonante únicamente en versos pares',
      'Estrofas de verso libre vanguardista sin rima ni métrica regular',
    ],
    rationale: 'La redondilla (cuatro versos de arte menor, 8 sílabas, esquema abba consonante) confiere agilidad epigramática y golpe rítmico perfecto para la argumentación satírica de Sor Juana.',
    wrongReasons: [
      'el poema se organiza en cuartetas octosílabas (redondillas), no en sonetos de catorce versos.',
      'rima en consonante tanto los versos externos (a) como los internos (b), no en asonante.',
      'pertenece al rigor métrico del Barroco del siglo XVII, no al verso libre del XX.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Cuál es la contradicción central que denuncia Sor Juana en las redondillas de "Hombres necios que acusáis"?',
    answer: 'Los hombres provocan la conducta femenina y luego condenan tanto el sí como el no',
    distractors: [
      'Las mujeres de la Nueva España rechazaban el derecho a asistir a la universidad',
      'El amor cortés medieval garantizaba absoluta igualdad legal entre géneros',
      'Los poetas barrocos debían evitar toda figura retórica o juego de palabras',
    ],
    rationale: 'Con lógica implacable, Sor Juana señala la trampa imposible impuesta a la mujer: si rechaza al pretendiente la llaman ingrata, y si lo acepta la tachan de liviana.',
    wrongReasons: [
      'Sor Juana defendió precisamente el derecho femenino a la educación y el saber.',
      'el poema denuncia injusticia y doble moral vigentes, no una igualdad inexistente.',
      'Sor Juana domina el ingenio conceptista barroco lleno de antítesis y paradojas.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la célebre estrofa "¿O cuál es más de culpar, / aunque cualquiera mal haga: / la que peca por la paga / o el que paga por pecar?", ¿qué figura retórica crea la simetría cruzada?',
    answer: 'Quiasmo acompañado de antítesis, retruécano y pregunta retórica',
    distractors: [
      'Sinestesia sensorial que mezcla colores brillantes con sabores dulces',
      'Onomatopeya acústica imitando campanas y caballos en movimiento',
      'Narración en segunda persona propia del posmodernismo español',
    ],
    rationale: 'Invertir los términos "peca / paga" en "paga / pecar" forma un quiasmo (retruécano) perfecto que obliga al lector a reconocer la hipocresía moral masculina.',
    wrongReasons: [
      'no combina impresiones de distintos sentidos físicos sino conceptos éticos invertidos.',
      'el recurso es sintáctico-conceptual, no imitación de sonidos del entorno.',
      'el poema emplea apóstrofe plural barroco en redondillas, no narrativa posmoderna.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué ingresó Sor Juana Inés de la Cruz en un convento jerónimo en la Ciudad de México del siglo XVII?',
    answer: 'Le ofrecía un espacio protegido para estudiar, escribir y evitar el matrimonio',
    distractors: [
      'Porque el virreinato prohibía tener libros dentro de los claustros femeninos',
      'Para retirarse del estudio intelectual y abandonar definitivamente la poesía',
      'Porque las universidades coloniales admitían libremente a mujeres casadas',
    ],
    rationale: 'Excluida de la universidad por ser mujer, Sor Juana eligió la vida conventual —como explicó en su Respuesta a Sor Filotea— para disponer de tiempo, biblioteca y libertad intelectual.',
    wrongReasons: [
      'Sor Juana reunió en su celda una de las mayores bibliotecas de la Nueva España.',
      'ingresó precisamente para poder dedicarse al estudio científico, musical y literario.',
      'las mujeres tenían vedado el acceso a la universidad en el siglo XVII novohispano.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Al contrastar en una redondilla la exigencia masculina de que la mujer sea "Thais" (cortesana) al solicitarla y "Lucrecia" (matrona casta) al poseerla, ¿qué recurso utiliza Sor Juana?',
    answer: 'Alusión clásica y antítesis que evidencian erudición humanista e ironía',
    distractors: [
      'Descripción realista de dos vecinas contemporáneas de Madrid',
      'Verso libre vanguardista que rechaza cualquier referencia a la Antigüedad',
      'Elogio solemne de la coherencia ética de los galanes virreinales',
    ],
    rationale: 'Citar dos arquetipos opuestos de la Antigüedad clásica (Thais y Lucrecia) demuestra dominio culto del humanismo y ridiculiza la exigencia masculina contradictoria.',
    wrongReasons: [
      'Thais y Lucrecia son figuras históricas y literarias de la Antigüedad grecolatina.',
      'Sor Juana usa referencias clásicas dentro de la métrica estricta barroca.',
      'la antítesis exhibe justamente la incoherencia absurda de los pretendientes.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando "Hombres necios que acusáis" (Sor Juana) con El burlador de Sevilla (Tirso de Molina), ¿cómo dialogan ambos textos barrocos sobre "La construcción del género"?',
    answer: 'Tirso castiga al burlador; Sor Juana desmonta la doble moral que lo ampara',
    distractors: [
      'Ambos textos justifican los engaños masculinos como virtud caballeresca',
      'Sor Juana defiende a Don Juan mientras Tirso condena a las mujeres engañadas',
      'Ninguno de los dos autores aborda el honor ni las relaciones entre géneros',
    ],
    rationale: 'Tirso dramatiza el castigo religioso de Don Juan sin cuestionar el sistema patriarcal del honor, mientras Sor Juana ataca directamente la raíz ideológica de la doble moral masculina.',
    wrongReasons: [
      'ambos textos condenan el engaño, aunque desde planos distintos (teológico vs. filosófico-crítico).',
      'Sor Juana denuncia exactamente la hipocresía seductora que encarna Don Juan.',
      'el honor y las relaciones de poder entre géneros están en el centro de ambas obras.',
    ],
  },

  // Topic 3.5 Desengaño, fugacidad del tiempo y retórica barroca (6 items)
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué significa el concepto clave del "desengaño" que atraviesa la poesía, la narrativa y el teatro del Barroco hispánico?',
    answer: 'La lúcida conciencia de que las apariencias, poder y belleza son ilusorios',
    distractors: [
      'La creencia ingenua de que la riqueza terrenal garantiza dicha eterna',
      'El rechazo de la religión y el escepticismo ateo del siglo XX',
      'La exaltación romántica de la revolución industrial y las fábricas',
    ],
    rationale: 'Frente al optimismo vital del Renacimiento, el Barroco subraya que el mundo es teatro pasajero (vanitas), llamando a mirar más allá de las apariencias engañosas.',
    wrongReasons: [
      'el desengaño denuncia justamente la vanidad ilusoria de las riquezas y glorias mundanas.',
      'el Barroco español estaba profundamente impregnado de espiritualidad contrarreformista.',
      'la revolución industrial pertenece a los siglos XVIII y XIX, posterior al Barroco.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué figura retórica barroca consiste en alterar drásticamente el orden sintáctico habitual de la oración ("de esta, pues, formidable de la tierra / bostezo"), intensificando tensión y artificio?',
    answer: 'Hipérbaton, rasgo característico de la sintaxis latinizante gongorina',
    distractors: [
      'Sinalefa, licencia métrica para unir vocales entre palabras vecinas',
      'Onomatopeya, imitación fonética directa de sonidos de animales',
      'Analepsis, salto retrospectivo temporal dentro de un cuento moderno',
    ],
    rationale: 'El hipérbaton trastoca el orden normal sujeto-verbo-complemento emulando el latín clásico y reflejando la complejidad y retorcimiento propios de la estética barroca.',
    wrongReasons: [
      'la sinalefa afecta el conteo silábico de vocales, no el orden de palabras en la frase.',
      'no imita sonidos acústicos sino que reordena sintácticamente la oración.',
      'la analepsis es una técnica temporal narrativa, no una figura de orden sintáctico.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la pintura barroca del siglo XVII (como Velázquez o bodegones vanitas), ¿qué recurso visual equivale al contraste literario barroco (antítesis) entre esplendor y muerte?',
    answer: 'El claroscuro (tenebrismo) que opone luz intensa y sombras profundas',
    distractors: [
      'Los colores planos brillantes sin sombras propios del arte pop del siglo XX',
      'El puntillismo impresionista al aire libre del París decimonónico',
      'La arquitectura funcional minimalista de vidrio y acero del siglo XXI',
    ],
    rationale: 'El claroscuro traduce al lienzo la misma tensión dramática que la antítesis y el oxímoron producen en poesía barroca: belleza luminosa cercada por la sombra del tiempo.',
    wrongReasons: [
      'el arte pop del siglo XX rechaza el tenebrismo dramático del siglo XVII.',
      'el impresionismo al aire libre surgió en Francia a fines del siglo XIX.',
      'el minimalismo arquitectónico contemporáneo contrasta con la exuberancia barroca.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué diferencia conceptual distingue los tópicos latinos carpe diem y memento mori presentes en la poesía española de los siglos XVI y XVII?',
    answer: 'Carpe diem invita a gozar el presente; memento mori recuerda la muerte',
    distractors: [
      'Ambos términos designan exclusivamente la técnica teatral de la polimetría',
      'Carpe diem prohibía disfrutar la juventud mientras memento mori la celebraba',
      'Memento mori nació en la narrativa chicana del suroeste estadounidense',
    ],
    rationale: 'Ambos tópicos nacen de la conciencia del tiempo fugaz, pero con acento distinto: aprovechar la juventud hoy (Garcilaso/Góngora) frente a meditar sobre la mortalidad inevitable (Quevedo).',
    wrongReasons: [
      'son tópicos temáticos sobre el tiempo, no reglas de versificación teatral.',
      'el sentido es exactamente inverso: carpe diem exhorta a aprovechar la juventud.',
      'ambos provienen de la tradición clásica latina y medieval europea.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cuando un poeta barroco describe un reloj de arena o una rosa que "ayer nació y mañana habrá muerto", ¿qué efecto temático consigue?',
    answer: 'Comprime la vida humana en un instante fugaz para combatir la soberbia',
    distractors: [
      'Propone técnicas botánicas para prolongar el cultivo comercial de rosas',
      'Afirma que el tiempo transcurre de manera idéntica e infinita sin cambio',
      'Demuestra que la poesía barroca evitaba toda referencia a la naturaleza',
    ],
    rationale: 'La flor efímera y el reloj son emblemas barrocos de la brevedad vital (tempus fugit), utilizados para despertar humildad y desengaño ante el orgullo humano.',
    wrongReasons: [
      'la rosa funciona como símbolo moral y temporal, nunca como manual agrícola.',
      'el contraste "ayer / mañana" enfatiza justamente la velocidad implacable del cambio.',
      'la naturaleza efímera (flores, ríos, soles ponientes) abunda en la lírica barroca.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SLIT2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Cómo reflejaba la arquitectura y literatura del "Barroco de Indias" (como en la Nueva España de Sor Juana) una identidad cultural propia frente a España?',
    answer: 'Fusionó formas barrocas europeas con estética, voces y orgullos americanos',
    distractors: [
      'Copió mecánicamente modelos peninsulares prohibiendo toda referencia americana',
      'Renunció por completo a escribir en español durante todo el siglo XVII',
      'Rechazó cualquier complejidad retórica adoptando el naturalismo decimonónico',
    ],
    rationale: 'El Barroco americano —en poesía, villancicos con voces nahuas y afrohispánicas de Sor Juana y fachadas churriguerescas— afirmó creatividad e identidad criolla y mestiza propia.',
    wrongReasons: [
      'Sor Juana incorporó incluso lenguas indígenas y ritmos populares novohispanos.',
      'el siglo XVII fue una edad dorada de las letras en español en México y Perú.',
      'el naturalismo surgió dos siglos después y contrasta con la estética barroca.',
    ],
  },

  // ==================== UNIT 4: ROMANTICISMO, REALISMO Y NATURALISMO (25 items) ====================
  // Topic 4.1 Poesía romántica: naturaleza, libertad y exilio (7 items)
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el poema romántico "En una tempestad" del cubano José María Heredia, ¿cómo interactúa el yo poético con la llegada violenta del huracán?',
    answer: 'Lo recibe con exaltación sublime viendo en él libertad y fuerza espiritual',
    distractors: [
      'Huye con indiferencia pragmática sin sentir emoción alguna ante el viento',
      'Lo describe como un cálculo matemático frío exento de exclamaciones',
      'Celebra el dominio colonial español comparándolo con la calma marina',
    ],
    rationale: 'Fiel al espíritu romántico, Heredia apostrofa directamente al huracán ("¡Huracán, huracán, venir te siento!") y proyecta su alma apasionada y ansia de libertad en la tormenta sublime.',
    wrongReasons: [
      'el hablante se eleva extasiado ante la tormenta en lugar de mostrar indiferencia.',
      'el poema abunda en exclamaciones, apóstrofes e imágenes apasionadas.',
      'Heredia escribió desde el exilio político anhelando la independencia de Cuba.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué combinación métrica flexible —típica de la libertad formal romántica— emplea Heredia en "En una tempestad"?',
    answer: 'Silva que alterna libremente versos endecasílabos y heptasílabos',
    distractors: [
      'Redondillas octosílabas con rima consonante fija abba en cada cuarteta',
      'Cuaderna vía medieval de cuatro versos alejandrinos con una sola rima',
      'Prosa epistolar autobiográfica dirigida a una autoridad colonial',
    ],
    rationale: 'La silva permite combinar versos de 11 y 7 sílabas con rima variable según el impulso emocional, acompañando la aceleración y el estallido rítmico del huracán.',
    wrongReasons: [
      'las redondillas octosílabas definen el poema satírico barroco de Sor Juana.',
      'la cuaderna vía pertenece al mester de clerecía medieval de los siglos XIII y XIV.',
      '"En una tempestad" es poesía lírica en verso, no prosa epistolar.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En "En una tempestad", frases como "la nube se avanza", "el toro brama" y el llamado "¡Al fin mundo fatal nos separamos!" ilustran qué combinación de recursos?',
    answer: 'Personificación, metáfora sensorial y apóstrofe apasionado',
    distractors: [
      'Ironía picaresca, tono burocrático y prosa cronística objetiva',
      'Quiasmo conceptista, redondillas y sátira contra la moda urbana',
      'Enumeración caótica de oficinas modernas y metro subterráneo',
    ],
    rationale: 'Heredia anima los elementos naturales con rasgos vitales, los interpela directamente (apóstrofe) y recurre a imágenes auditivas y visuales intensas propias del Romanticismo.',
    wrongReasons: [
      'el tono es exaltado y lírico, opuesto al tono burocrático o picaresco.',
      'no emplea redondillas barrocas ni sátira sobre costumbres urbanas.',
      'el entorno del poema es la naturaleza caribeña desencadenada, no oficinas modernas.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En la Rima LIII de Gustavo Adolfo Bécquer ("Volverán las oscuras golondrinas"), ¿qué emoción predomina en el hablante lírico hacia la persona amada?',
    answer: 'Melancolía serena y certeza dolorosa de que su amor fue irrepetible',
    distractors: [
      'Euforia jubilosa celebrando el próximo reencuentro matrimonial',
      'Ira satírica burlándose de las costumbres comerciales de Madrid',
      'Desprecio absoluto hacia la naturaleza primaveral y las flores',
    ],
    rationale: 'Sin gritos melodramáticos, Bécquer transmite nostalgia honda y certeza amarga: la naturaleza se renueva cada primavera, pero nadie volverá a amar a esa persona "como yo te he querido".',
    wrongReasons: [
      'el estribillo negativo "esas... ¡no volverán!" descarta cualquier reencuentro alegre.',
      'el poema es íntimo y elegíaco, ajeno a la sátira costumbrista o comercial.',
      'golondrinas y madreselvas evocan belleza entrañable ligada a la memoria amorosa.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué rasgo estilístico sitúa las Rimas de Bécquer en el Posromanticismo como puente hacia la poesía moderna del siglo XX?',
    answer: 'Brevedad intimista, rima asonante sutil y lenguaje sugerente sin retórica grandilocuente',
    distractors: [
      'Extensión épica de miles de versos con batallas mitológicas complejas',
      'Oscuridad culterana repleta de latinismos barrocos e hipérbatos extremos',
      'Ausencia total de musicalidad, paralelismo o imágenes de la naturaleza',
    ],
    rationale: 'Bécquer depuró los excesos retóricos del primer Romanticismo en favor de una poesía desnuda, musical (rima asonante en pares, pies quebrados) y emotivamente profunda.',
    wrongReasons: [
      'las Rimas destacan precisamente por su concisión lírica breve y directa.',
      'su lenguaje es cristalino y emotivo, opuesto al hermetismo culterano barroco.',
      'su musicalidad y paralelismos influyeron directamente en Machado y Lorca.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué contexto biográfico y político ilumina el sentimiento de soledad, exilio y ansia de libertad en la obra de José María Heredia?',
    answer: 'Su destierro de Cuba por defender la independencia frente al dominio colonial',
    distractors: [
      'Su cargo como cronista oficial pagado por el emperador Carlos V en 1520',
      'Su exilio tras la Guerra Civil española de 1939 hacia Buenos Aires',
      'Su trabajo como campesino migrante en el suroeste de Estados Unidos',
    ],
    rationale: 'Perseguido por conspirar por la independencia cubana en la década de 1820, Heredia vivió desterrado en Estados Unidos y México, convirtiendo el exilio en motor de su lírica romántica.',
    wrongReasons: [
      'Carlos V gobernó en el siglo XVI, tres siglos antes de Heredia.',
      'la Guerra Civil española ocurrió un siglo después del Romanticismo de Heredia.',
      'la experiencia jornalera chicana del siglo XX corresponde a Tomás Rivera.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Si comparas "En una tempestad" (Heredia) con Rima LIII (Bécquer) bajo "El tiempo y el espacio", ¿qué contraste clave emerge?',
    answer: 'Heredia exalta el estallido cósmico presente; Bécquer opone ciclos naturales y pasado perdido',
    distractors: [
      'Ambos poemas rechazan la naturaleza para concentrarse en oficinas urbanas',
      'Heredia emplea tono intimista susurrado mientras Bécquer invoca huracanes',
      'Ambos poetas sostienen que el amor humano regresa cíclicamente cada primavera',
    ],
    rationale: 'Ambos pertenecen a la órbita romántica, pero Heredia dramatiza el vértigo sublime del instante tempestuoso y Bécquer contempla el paso melancólico entre estaciones cíclicas y memoria única.',
    wrongReasons: [
      'la naturaleza ocupa el centro simbólico en ambos poemas románticos.',
      'el contraste tonal es exactamente al revés: Heredia es tempestuoso y Bécquer intimista.',
      'Bécquer concluye precisamente que las aves vuelven pero aquel amor nunca regresará.',
    ],
  },

  // Topic 4.2 Realismo social y psicología narrativa (6 items)
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el cuento realista "Las medias rojas" de Emilia Pardo Bazán, ¿qué representan las medias rojas que compra la joven Ildara en la aldea gallega?',
    answer: 'Su anhelo de dignidad, belleza personal y emigración hacia una vida libre',
    distractors: [
      'Una herencia aristocrática que la convierte en dueña de la comarca',
      'El uniforme obligatorio exigido por las escuelas rurales del siglo XIX',
      'Un regalo afectuoso con el que su padre apoya su viaje a América',
    ],
    rationale: 'Frente a la ropa gris de miseria y trabajo incesante, las medias rojas condensan la ilusión juvenil de Ildara por embarcarse a América y escapar de la servidumbre doméstica.',
    wrongReasons: [
      'Ildara es una campesina pobre que apenas reúne dinero vendiendo huevos.',
      'las medias son una compra personal secreta y no un uniforme escolar.',
      'su padre Clodio reacciona con furia violenta precisamente para impedir su partida.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué motivación egoísta y socioeconómica impulsa al tío Clodio a golpear brutalmente a su hija Ildara en "Las medias rojas"?',
    answer: 'Asegurar que quede desfigurada y no pueda emigrar, reteniendo su trabajo gratuito',
    distractors: [
      'Protegerla de una enfermedad contagiosa que cerraba los puertos gallegos',
      'Cumplir un mandato judicial que prohibía usar prendas de color rojo',
      'Ayudarla a ganar una beca universitaria en Madrid mediante disciplina',
    ],
    rationale: 'El narrador revela que sin Ildara nadie atendería la casa ni la tierra del viudo; al dañarle el ojo y los dientes, el padre anula la exigencia médica del barco emigrante y perpetúa su dominio.',
    wrongReasons: [
      'la agresión busca deliberadamente desfigurarla para que el gancho emigrante la rechace.',
      'no existe ninguna ley contra el color rojo; la furia nace del control patriarcal.',
      'Clodio pretende mantenerla en la labranza rural sin ninguna aspiración educativa.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Cómo intensifica la técnica narrativa realista de Emilia Pardo Bazán el impacto ético de "Las medias rojas"?',
    answer: 'Con narrador sobrio en tercera persona, léxico regional y detalles visuales crudos',
    distractors: [
      'Mediante un coro teatral que interrumpe la escena cantando moralejas',
      'Con intervenciones mágicas que curan milagrosamente las heridas de Ildara',
      'A través de largas digresiones filosóficas sin describir el entorno rural',
    ],
    rationale: 'La aparente impasibilidad del narrador realista, junto a detalles concretos (el humo de la cocina, los zuecos, la sangre y el habla gallega), hace más estremecedora la injusticia.',
    wrongReasons: [
      'el cuento es prosa narrativa realista y no una pieza teatral con coro.',
      'no hay ningún elemento mágico; el final realista trunca brutalmente su esperanza.',
      'la descripción sobria y concreta del entorno campesino sustenta toda la fuerza del cuento.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué realidad histórica de la España rural de fines del siglo XIX y principios del XX contextualiza el sueño de Ildara de embarcarse hacia América?',
    answer: 'La emigración masiva desde Galicia y regiones pobres buscando futuro en América',
    distractors: [
      'La prohibición absoluta de viajar en barco desde puertos atlánticos españoles',
      'El auge industrial gallego que atraía millones de trabajadores desde América',
      'La expansión colonial medieval dirigida por el Cid hacia el Mediterráneo',
    ],
    rationale: 'Entre 1880 y 1930, cientos de miles de gallegos emigraron a América (Argentina, Cuba, Uruguay) huyendo del minifundio empobrecido, fenómeno que Pardo Bazán retrata con rigor.',
    wrongReasons: [
      'los puertos gallegos eran precisamente el punto principal de salida migratoria atlántica.',
      'el flujo histórico era de Galicia hacia América debido a la precariedad agraria local.',
      'la emigración descrita pertenece a fines del XIX y principios del XX, no al medievo.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el desenlace de "Las medias rojas", ¿qué efecto irónico encierra que el "gancho" (agente de viajes) exija emigrantes jóvenes "sanas y guapas"?',
    answer: 'Revela que tanto el padre como el mercado migratorio cosifican el cuerpo femenino',
    distractors: [
      'Confirma que la emigración ofrecía protección incondicional a las víctimas',
      'Demuestra que Ildara decidió quedarse en la aldea por cariño hacia su padre',
      'Muestra que la violencia doméstica no afectó en nada sus planes de viaje',
    ],
    rationale: 'La doble trampa patriarcal cierra toda salida: la violencia del padre la incapacita justo ante un sistema migratorio explotador que solo selecciona mujeres por apariencia física.',
    wrongReasons: [
      'el requisito del agente descarta a Ildara tras la agresión, exponiendo falta de amparo.',
      'ella queda atrapada contra su voluntad al perder la posibilidad de embarcar.',
      'el golpe en el ojo destruye directamente su oportunidad de salir de la aldea.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al comparar "Las medias rojas" (Pardo Bazán) con La casa de Bernarda Alba (Lorca) bajo "La construcción del género", ¿qué semejanza profunda los une?',
    answer: 'El uso de un color vivo simboliza deseo de libertad aplastado por autoridad familiar',
    distractors: [
      'Ambos textos terminan con las jóvenes triunfando en una gran ciudad moderna',
      'Ambos pertenecen a la literatura medieval didáctica en versos octosílabos',
      'En ambas obras las figuras de autoridad fomentan la independencia juvenil',
    ],
    rationale: 'Las medias rojas de Ildara y el vestido verde de Adela encarnan el mismo impulso vital femenino frente a hogares rurales cerrados gobernados por autoridad despótica.',
    wrongReasons: [
      'ambas obras concluyen de forma trágica frustrando la emancipación de las jóvenes.',
      'Pardo Bazán escribe prosa realista del XIX-XX y Lorca drama simbolista de 1936.',
      'tanto Clodio como Bernarda reprimen despiadadamente todo intento de libertad.',
    ],
  },

  // Topic 4.3 Naturalismo, determinismo y denuncia obrera (6 items)
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En la narrativa naturalista de Baldomero Lillo (como "El chiflón del diablo" o Sub terra, 1904), ¿qué sector social chileno ocupa el centro de la denuncia?',
    answer: 'Los mineros del carbón y sus familias atrapados en explotación extrema',
    distractors: [
      'Los aristócratas europeos veraneando en balnearios de lujo',
      'Los poetas modernistas debatiendo métrica francesa en salones literarios',
      'Los conquistadores del siglo XVI redactando cartas al rey de España',
    ],
    rationale: 'Baldomero Lillo documentó desde la experiencia directa en Lota las condiciones infrahumanas de las minas subterráneas de carbón chilenas y la indefensión de las familias obreras.',
    wrongReasons: [
      'sus relatos se centran en el proletariado minero pobre, no en la alta sociedad.',
      'el enfoque de Lillo es crudo y social-naturalista, ajeno a salones esteticistas.',
      'la obra pertenece a principios del siglo XX chileno y retrata la industrialización.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué idea filosófica del Naturalismo explica que en "El chiflón del diablo" el joven minero Cabeza de Cobre acepte trabajar en la galería más mortífera?',
    answer: 'El determinismo económico elimina la elección libre frente al hambre familiar',
    distractors: [
      'El afán romántico de aventura heroica despreciando la seguridad laboral',
      'La superstición mágica de que el túnel traía buena fortuna a los obreros',
      'La libertad absoluta de escoger entre decenas de empleos bien pagados',
    ],
    rationale: 'Despedido y sin otro sustento para su madre viuda, el minero se ve empujado al túnel peligroso: el medio económico determina implacablemente su destino mortal.',
    wrongReasons: [
      'el protagonista conoce el peligro mortal y acepta únicamente por necesidad extrema.',
      'el propio nombre "chiflón del diablo" refleja el terror real hacia los derrumbes.',
      'el cierre de la galería anterior lo deja sin alternativas dignas de subsistencia.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué efecto genera la personificación sombría de la mina y del capataz frío en la prosa naturalista de Baldomero Lillo?',
    answer: 'Presenta el sistema industrial como un monstruo insaciable que devora vidas',
    distractors: [
      'Idealiza el trabajo subterráneo como un espacio sano y armonioso',
      'Convierte el derrumbe minero en una anécdota cómica sin carga moral',
      'Demuestra que los dueños de la mina priorizan la salud de cada obrero',
    ],
    rationale: 'Describir la boca negra de la mina que traga trabajadores y la indiferencia mecánica del capataz subraya la deshumanización estructural del capitalismo extractivo decimonónico.',
    wrongReasons: [
      'las imágenes de oscuridad, humedad y peligro muestran lo contrario de armonía.',
      'el tono es trágico y denunciatorio, culminando en el dolor devastador de la madre.',
      'la empresa rechaza invertir en seguridad y reemplaza fácilmente a los obreros muertos.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el desenlace trágico de "El chiflón del diablo", cuando María de los Ángeles comprende la muerte de su hijo ante la boca del pozo, ¿qué simboliza su caída final?',
    answer: 'La destrucción total de la familia obrera por una maquinaria despiadada',
    distractors: [
      'La indemnización generosa que la compañía entrega a las viudas mineras',
      'El rescate milagroso de todos los trabajadores atrapados en el túnel',
      'El inicio de una nueva carrera política del capataz en Santiago',
    ],
    rationale: 'Al perder al último hijo tras haber enterrado ya al esposo y hermanos en la misma mina, la tragedia de la madre simboliza la aniquilación cíclica de generaciones obreras.',
    wrongReasons: [
      'la compañía se desentiende cruelmente sin ofrecer apoyo ni compensación justa.',
      'el relato concluye con la confirmación desgarradora de la muerte del joven.',
      'el desenlace se enfoca en el duelo desgarrador de la madre junto al pozo.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué los escritores naturalistas hispanoamericanos adaptaron las teorías científicas europeas de Émile Zola a minas, plantaciones y campos locales?',
    answer: 'Para exponer con evidencia concreta injusticias laborales y pobreza regional',
    distractors: [
      'Para evitar escribir sobre personas reales de América Latina',
      'Porque el Naturalismo exigía escribir únicamente poesía amorosa medieval',
      'Para demostrar que las reformas sociales y sindicales eran innecesarias',
    ],
    rationale: 'Autores como Lillo fusionaron la observación clínica de Zola con compasión ética hacia el obrero latinoamericano, impulsando conciencia pública sobre los derechos laborales.',
    wrongReasons: [
      'al contrario, retrataron con crudeza y respeto la realidad concreta de sus países.',
      'el Naturalismo es un movimiento eminentemente narrativo en prosa de fines del XIX.',
      'sus relatos denunciaron abusos justamente para despertar conciencia de reforma social.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparando "El chiflón del diablo" (Lillo, 1904) con El hombre que se convirtió en perro (Dragún, 1956), ¿cómo difiere la estética con que ambos denuncian la explotación laboral?',
    answer: 'Lillo usa determinismo crudo y trágico; Dragún emplea sátira teatral absurda',
    distractors: [
      'Lillo recurre a comedia musical alegre mientras Dragún escribe prosa realista',
      'Ninguno de los dos vincula la precariedad económica con la dignidad humana',
      'Ambos textos sitúan la acción en cortes nobiliarias del siglo XVII español',
    ],
    rationale: 'Aunque ambos denuncian cómo la falta de empleo y protección aplasta al trabajador, Lillo apela al patetismo realista-naturalista y Dragún a la ironía grotesca del absurdo.',
    wrongReasons: [
      'los géneros y tonos están invertidos en esa opción: Lillo es trágico-realista y Dragún absurdo.',
      'la pérdida de dignidad bajo necesidad económica extrema es el eje común de ambos.',
      'ambas obras pertenecen a la Hispanoamérica contemporánea del siglo XX.',
    ],
  },

  // Topic 4.4 Ensayo político e identidad continental en el siglo XIX (6 items)
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En su célebre ensayo "Nuestra América" (1891), ¿a quién critica José Martí bajo la figura inicial del "aldeano vanidoso"?',
    answer: 'Al localismo estrecho que ignora los peligros y solidaridades continentales',
    distractors: [
      'A los agricultores indígenas que cultivan alimentos nativos en los Andes',
      'A los poetas modernistas que defendían la lengua española en América',
      'A los maestros rurales que enseñaban historia americana en las escuelas',
    ],
    rationale: 'El "aldeano vanidoso" cree que el mundo entero es su aldea y no advierte la amenaza imperial externa ("gigantes que llevan siete leguas en las botas") ni la urgencia de unirse.',
    wrongReasons: [
      'Martí defiende precisamente el valor y la dignidad de los pueblos originarios americanos.',
      'Martí fue precursor del Modernismo y gran defensor de la cultura hispanoamericana.',
      'el ensayo reclama justamente que las escuelas enseñen la historia propia de América.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué significan respectivamente "el tigre de afuera" y "el tigre de adentro" en el lenguaje alegórico de "Nuestra América"?',
    answer: 'El intervencionismo extranjero y los vicios autoritarios coloniales internos',
    distractors: [
      'Dos especies reales estudiadas en zoológicos europeos del siglo XIX',
      'La competencia deportiva entre ciudades vecinas del Caribe colonial',
      'La poesía lírica romántica frente a la novela picaresca del siglo XVI',
    ],
    rationale: 'Con lucidez autocrítica, Martí advierte que América Latina debe defenderse tanto de potencias imperiales externas como de la tiranía, el racismo y el elitismo heredados en su interior.',
    wrongReasons: [
      'los tigres son alegorías políticas transparentes y no fauna literal de zoológico.',
      'el texto aborda soberanía y buen gobierno continental, no deportes.',
      'no se trata de géneros literarios sino de amenazas políticas externas e internas.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué insiste José Martí en que "la historia de América, de los incas acá, ha de enseñarse al dedillo, aunque no se enseñe la de los arcontes de Grecia"?',
    answer: 'Para fundar el buen gobierno en el conocimiento real de las raíces americanas',
    distractors: [
      'Porque despreciaba la filosofía griega y prohibía leer libros europeos',
      'Porque creía que América carecía de historia antes de la llegada española',
      'Para sustituir todas las universidades por academias militares extranjeras',
    ],
    rationale: 'Martí argumenta que los gobernantes fracasan cuando aplican modelos importados desconociendo los pueblos indígenas, mestizos y campesinos de sus propias repúblicas.',
    wrongReasons: [
      'Martí era un humanista erudito; solo exige priorizar primero la historia propia.',
      'citar expresamente "de los incas acá" afirma la profundidad histórica precolombina.',
      'el ensayo promueve educación cívica americana y soberana, no militarismo foráneo.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué cualidad estilística distingue la prosa ensayística de "Nuestra América" frente a un tratado jurídico convencional?',
    answer: 'Ritmo poético, metáforas vibrantes, aforismos concisos y tono exhortativo',
    distractors: [
      'Lenguaje burocrático árido desprovisto de imágenes y figuras retóricas',
      'Versos octosílabos con rima asonante y estribillo tradicional oral',
      'Diálogo teatral en tres actos con acotaciones detalladas de vestuario',
    ],
    rationale: 'Precursor del Modernismo, Martí transforma el ensayo político en pieza literaria intensa mediante sentencias memorables ("Trincheras de ideas valen más que trincheras de piedra").',
    wrongReasons: [
      'su prosa rebosa de imágenes poéticas, metáforas y cadencia oratoria vigorosa.',
      '"Nuestra América" es un ensayo en prosa literaria y no un romance en verso.',
      'es un ensayo periodístico publicado en 1891, no una obra dramática.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Al declarar "No hay odio de razas, porque no hay razas", ¿qué ideología dominante del siglo XIX refuta directamente José Martí?',
    answer: 'El racismo pseudocientífico que jerarquizaba a unos pueblos sobre otros',
    distractors: [
      'La defensa igualitaria de la diversidad mestiza, indígena y afrodescendiente',
      'La enseñanza de las ciencias naturales en las escuelas latinoamericanas',
      'El principio democrático de ciudadanía compartida en la república cubana',
    ],
    rationale: 'Adelantándose a la genética y la antropología modernas, Martí desmanteló las teorías raciales de "civilización vs. barbarie" usadas para justificar exclusión interna e imperialismo.',
    wrongReasons: [
      'Martí celebra precisamente la unidad digna de todos los grupos que conforman América.',
      'el autor elogia la ciencia útil y solo rechaza las falsas jerarquías raciales.',
      'esa frase sustenta directamente su proyecto de república inclusiva "con todos y para el bien de todos".',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué paralelismo ideológico une "Nuestra América" (Martí, 1891) con "Balada de los dos abuelos" (Guillén, 1934) bajo "Las sociedades en contacto"?',
    answer: 'Ambos rechazan jerarquías raciales reivindicando la identidad americana plural',
    distractors: [
      'Ambos promueven la superioridad europea borrando las raíces africanas e indígenas',
      'Ambos emplean la forma estricta de la redondilla satírica del siglo XVII',
      'Ambos defienden que los países americanos deben aislarse en aldeas cerradas',
    ],
    rationale: 'Tanto el ensayo martiano como la poesía afroantillana de Guillén confrontan el racismo heredado del colonialismo afirmando la dignidad igualitaria de la herencia mestiza americana.',
    wrongReasons: [
      'ambos textos exaltan abiertamente las raíces no europeas frente al prejuicio colonial.',
      'Martí escribe ensayo en prosa y Guillén poesía de ritmo afrocaribeño moderno.',
      'Martí critica explícitamente al "aldeano vanidoso" y propone apertura solidaria.',
    ],
  },
];

module.exports = { APSLIT_ITEMS_U3_U4 };

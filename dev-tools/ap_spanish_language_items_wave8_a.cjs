#!/usr/bin/env node
'use strict';

// AP Spanish Language and Culture Wave 8 Deepening Items Part A (60 original UTF-8 Spanish items):
// Unit 1 (Families in Different Societies): 20 items (1.1:3, 1.2:4, 1.3:4, 1.4:3, 1.5:3, 1.6:3)
// Unit 2 (Language, Culture & Identity):    20 items (2.1:3, 2.2:4, 2.3:4, 2.4:3, 2.5:3, 2.6:3)
// Unit 3 (Influences of Beauty & Art):      20 items (3.1:3, 3.2:4, 3.3:4, 3.4:3, 3.5:3, 3.6:3)

const APSPL_ITEMS_WAVE8_A = [
  // ==================== UNIT 1: FAMILIES IN DIFFERENT SOCIETIES (20) ====================
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo vecinal (Valparaíso): "En nuestro cerro, las vecinas organizaron una olla común cada sábado no por caridad distante, sino porque compartir la mesa mantiene viva la red de apoyo mutuo entre familias trabajadoras." ¿Cuál es el propósito principal de esta iniciativa?',
    answer: 'Fortalecer la solidaridad horizontal y el respaldo comunitario cotidiano',
    distractors: [
      'Sustituir permanentemente todos los restaurantes turísticos del puerto chileno',
      'Recaudar fondos privados para financiar viajes individuales al extranjero',
      'Evaluar qué familias del vecindario poseen mejores utensilios culinarios',
    ],
    rationale: 'El artículo distingue explícitamente la olla común de la caridad vertical y señala que su fin esencial es sostener la red de apoyo mutuo entre familias trabajadoras mediante la convivencia semanal.',
    wrongReasons: [
      'la iniciativa busca cohesión vecinal y no competir con el comercio turístico gastronómico local.',
      'el texto nunca menciona colectas destinadas a financiar vacaciones privadas fuera del país.',
      'compartir la comida promueve cooperación solidaria en lugar de competencias domésticas.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Carta a un programa municipal (Sevilla): "Estimado concejal: Le escribimos en nombre de la asociación de padres para solicitar mayor iluminación en el parque infantil antes del horario invernal." ¿Qué rasgo lingüístico confirma el registro formal de la carta?',
    answer: 'El uso de "Estimado", "Le" y la presentación institucional colectiva',
    distractors: [
      'El empleo de apodos coloquiales y diminutivos afectivos hacia el funcionario',
      'La omisión deliberada de fórmulas de saludo para expresar enojo inmediato',
      'El tuteo directo acompañado de exclamaciones humorísticas sobre el clima',
    ],
    rationale: 'El saludo cortés "Estimado concejal", el pronombre de cortesía "Le" correspondiente a usted y la voz institucional de la asociación evidencian un registro formal apropiado para dirigirse a una autoridad pública.',
    wrongReasons: [
      'el fragmento carece por completo de apodos informales o diminutivos familiares.',
      'la carta abre con una fórmula respetuosa estándar sin mostrar hostilidad abrupta.',
      'el mensaje utiliza tratamiento de usted y mantiene un tono cívico serio sin bromas.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Tabla resumida de encuesta comunitaria (Bogotá): Centros culturales barriales: 68% asistencia familiar los domingos; Bibliotecas públicas: 54%; Gimnasios privados: 22%. Texto adjunto: "Las familias priorizan espacios gratuitos donde abuelos y niños convivan juntos." ¿Cómo se relacionan ambos recursos?',
    answer: 'Los datos respaldan el texto al mostrar preferencia por espacios gratuitos intergeneracionales',
    distractors: [
      'La tabla contradice el texto porque los gimnasios privados lideran la participación familiar',
      'Ambos recursos prueban que las familias bogotanas evitan cualquier actividad cultural dominical',
      'Los porcentajes demuestran que los adultos mayores rechazan acudir a bibliotecas públicas',
    ],
    rationale: 'La alta asistencia familiar a centros culturales (68%) y bibliotecas públicas (54%) frente a gimnasios privados (22%) confirma directamente la afirmación textual sobre la preferencia por espacios accesibles e intergeneracionales.',
    wrongReasons: [
      'los gimnasios privados registran apenas 22%, la cifra más baja de toda la tabla descrita.',
      'más de dos tercios participan en centros culturales dominicales, refutando cualquier desinterés.',
      'la alta asistencia en bibliotecas públicas apoya la convivencia familiar en lugar de mostrar rechazo.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista familiar (San José, Costa Rica): "Antes mi papá apenas entraba a la cocina; hoy, como ambos trabajamos jornadas completas, turnamos la cena y las tareas escolares sin etiquetas rígidas." ¿Qué transformación refleja el testimonio?',
    answer: 'Una redistribución más equitativa de las responsabilidades domésticas y parentales',
    distractors: [
      'La desaparición total de las comidas compartidas dentro de los hogares urbanos',
      'El rechazo juvenil hacia cualquier forma de empleo remunerado fuera del hogar',
      'La transferencia exclusiva de la crianza escolar hacia vecinos desconocidos',
    ],
    rationale: 'El contraste entre el pasado y el presente ilustra la evolución de los roles de género hacia la corresponsabilidad doméstica y educativa cuando ambos progenitores trabajan fuera de casa.',
    wrongReasons: [
      'la pareja sigue preparando cenas en casa; lo que cambia es quién comparte esa tarea.',
      'el testimonio afirma que ambos padres trabajan jornadas completas, sin rechazar el empleo.',
      'los progenitores se turnan las tareas escolares entre sí y no las delegan a extraños.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Diálogo doméstico (Puebla): "—Tía Rosa, ¿me ayudas con el ensayo de historia? —Claro, mijo, termina primero de recoger la mesa con tu hermana y nos sentamos juntos." ¿Qué dinámica familiar ilustra la respuesta de la tía?',
    answer: 'La colaboración cotidiana combinada con el apoyo académico de la familia extensa',
    distractors: [
      'La negativa rotunda de los parientes mayores a involucrarse en estudios escolares',
      'La exclusión de los varones de las labores domésticas después de la comida',
      'La ausencia de comunicación afectuosa entre distintas generaciones del hogar',
    ],
    rationale: 'La tía Rosa integra afecto ("mijo"), responsabilidad doméstica compartida entre hermanos y acompañamiento escolar directo, reflejando el papel activo de la familia extensa.',
    wrongReasons: [
      'la tía acepta ayudar inmediatamente con el ensayo en cuanto ordenen la mesa.',
      'al pedirle que recoja la mesa con su hermana, incluye al joven equitativamente en la tarea.',
      'el trato cariñoso y el tiempo compartido reflejan cercanía afectiva y no distanciamiento.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comentario en un foro familiar (Montevideo): "Cuando nació Mateo, mis suegros nos dieron una mano enorme sin meterse en nuestras decisiones de crianza." En este contexto, ¿qué significa la expresión "dieron una mano"?',
    answer: 'Brindaron ayuda práctica y oportuna respetando la autonomía parental',
    distractors: [
      'Exigieron autoridad legal permanente sobre la educación del recién nacido',
      'Ofrecieron únicamente saludos formales a distancia durante el primer año',
      'Impusieron normas estrictas para reemplazar las costumbres de los padres',
    ],
    rationale: 'La locución idiomática "dar una mano" significa colaborar de forma práctica; combinada con "sin meterse en nuestras decisiones", destaca un apoyo respetuoso de los límites familiares.',
    wrongReasons: [
      'el mensaje aclara que los suegros evitaron interferir en las decisiones de crianza.',
      'dar una mano expresa apoyo concreto cotidiano y no un saludo protocolar lejano.',
      'el hablante valora precisamente que los abuelos no impusieran reglas sobre los padres.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe demográfico (España): Hogares monoparentales subieron de 1,4 millones en 2005 a 1,9 millones en 2024; simultáneamente, creció 40% la matrícula en escuelas infantiles públicas. ¿Qué inferencia respalda mejor esta síntesis?',
    answer: 'El aumento de familias monoparentales eleva la demanda de servicios públicos de cuidado infantil',
    distractors: [
      'Las escuelas infantiles públicas provocaron directamente la disminución de matrimonios',
      'Las familias monoparentales prefieren educar a sus hijos sin ningún apoyo institucional',
      'La población infantil española disminuyó tanto que cerraron la mayoría de guarderías',
    ],
    rationale: 'Correlacionar el crecimiento de hogares encabezados por un solo progenitor con el alza del 40% en guarderías públicas apunta a una mayor necesidad de redes institucionales de conciliación laboral y familiar.',
    wrongReasons: [
      'confundir correlación con causalidad inversa atribuye erróneamente cambios familiares a la apertura de guarderías.',
      'el fuerte incremento de matrículas públicas demuestra mayor uso, no rechazo, de apoyo institucional.',
      'un aumento del 40% en matrículas contradice la idea de cierres masivos por falta de niños.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica cultural (Oaxaca): "Al armar el altar de Día de Muertos, los niños preguntan qué fruta prefería su bisabuelo y así descubren historias familiares que nunca aparecen en los libros." ¿Qué perspectiva cultural encarna esta práctica?',
    answer: 'La muerte se integra con afecto en la memoria viva y la transmisión intergeneracional',
    distractors: [
      'El duelo debe ocultarse estrictamente a los niños para evitar cualquier conversación familiar',
      'Los altares cumplen exclusivamente una función comercial dirigida a turistas extranjeros',
      'Las tradiciones familiares pierden sentido cuando participan las generaciones más jóvenes',
    ],
    rationale: 'Preparar el altar en familia convierte el recuerdo de los difuntos en un puente afectivo y educativo que transmite identidad e historia oral a los niños.',
    wrongReasons: [
      'la crónica muestra que los niños participan activamente preguntando por sus antepasados.',
      'el énfasis recae en el recuerdo íntimo del bisabuelo y no en la venta turística.',
      'la participación infantil es precisamente lo que mantiene viva y significativa la costumbre.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Anuncio cultural (Asunción, Paraguay): "Invitamos a la peña de tereré y música folclórica este sábado en la plaza: traiga su guampa y bombilla para conversar entre vecinos." ¿Qué práctica social promueve la convocatoria?',
    answer: 'La hospitalidad comunitaria mediante el consumo compartido de una bebida tradicional',
    distractors: [
      'Una competencia silenciosa de lectura individual dentro de un archivo cerrado',
      'La prohibición de instrumentos musicales locales en los espacios públicos',
      'Una subasta exclusiva para coleccionistas de cerámica antigua europea',
    ],
    rationale: 'El tereré en Paraguay es un emblema de hospitalidad y diálogo cotidiano; llevar guampa y bombilla a la plaza combina tradición culinaria, música folclórica y sociabilidad vecinal.',
    wrongReasons: [
      'una peña musical con conversación vecinal es abierta y colectiva, no silenciosa ni individual.',
      'la invitación celebra expresamente la música folclórica en la plaza pública.',
      'el evento es gratuito y comunitario, sin relación con subastas privadas de antigüedades.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Conversación previa a una fiesta (San Juan, Puerto Rico): "—No hace falta que traigas nada formal; ven como estés, que en casa siempre hay un plato más. —¡Gracias, pero llevo unos pastelillos!" ¿Qué tono predomina en el intercambio?',
    answer: 'Calidez informal y reciprocidad cortés entre conocidos cercanos',
    distractors: [
      'Rigidez diplomática propia de una ceremonia estatal obligatoria',
      'Desconfianza mutua provocada por una invitación no solicitada',
      'Ironía sarcástica destinada a cancelar la reunión familiar',
    ],
    rationale: 'El tuteo, la hospitalidad generosa ("siempre hay un plato más") y el gesto agradecido de llevar pastelillos reflejan cercanía afectuosa y cortesía recíproca.',
    wrongReasons: [
      'la frase "ven como estés" descarta explícitamente cualquier protocolo diplomático rígido.',
      'ambos hablantes expresan entusiasmo cordial sin rastro de incomodidad o rechazo.',
      'el ofrecimiento de comida y la exclamación agradecida son genuinos, no sarcásticos.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Ensayo breve (Cusco): "La mink\'a —trabajo colectivo voluntario para reparar un canal o techar una escuela— persiste porque el bienestar individual se concibe inseparable del bien común." ¿Qué vínculo Producto-Práctica-Perspectiva sintetiza el ensayo?',
    answer: 'La práctica del trabajo comunitario expresa una perspectiva andina de reciprocidad colectiva',
    distractors: [
      'La construcción de canales demuestra que las comunidades andinas rechazan toda cooperación',
      'La mink\'a persiste únicamente porque las leyes prohíben contratar albañiles privados',
      'El trabajo voluntario busca aislar a cada familia dentro de su propia parcela agrícola',
    ],
    rationale: 'El ensayo conecta directamente una práctica tradicional concreta (la mink\'a) con la perspectiva cultural subyacente: la reciprocidad donde el bien personal depende del bienestar comunitario.',
    wrongReasons: [
      'la esencia de la mink\'a es precisamente la cooperación colectiva y no su rechazo.',
      'el texto atribuye su vigencia a valores culturales compartidos, no a prohibiciones legales.',
      'reparar canales y escuelas juntos refuerza la interdependencia comunal en vez del aislamiento.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Boletín escolar (Medellín): "Mediante el programa de tutorías pares, estudiantes de último grado acompañan dos tardes por semana a alumnos de primaria en lectura y matemáticas, reduciendo el ausentismo en 18%." ¿Qué logro destaca el boletín?',
    answer: 'El acompañamiento entre jóvenes mejora la asistencia y el aprendizaje temprano',
    distractors: [
      'Los docentes de primaria fueron reemplazados totalmente por voluntarios adolescentes',
      'El programa eliminó por completo las tareas escolares de matemáticas y lectura',
      'Los alumnos mayores abandonaron sus propias materias para impartir clases nocturnas',
    ],
    rationale: 'El texto cuantifica el beneficio concreto de la mentoría estudiantil vespertina: apoyo en competencias básicas acompañado de una caída del 18% en el ausentismo escolar.',
    wrongReasons: [
      'las tutorías pares complementan la enseñanza escolar dos tardes semanales sin sustituir al profesorado.',
      'los tutores apoyan específicamente lectura y matemáticas en lugar de suprimir esas asignaturas.',
      'el boletín señala actividades dos tardes por semana y nunca menciona deserción ni clases nocturnas.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje juvenil (Quito): "En los colegios rurales donde se incorporó un huerto escolar, los estudiantes aprenden biología mientras rescatan semillas nativas junto a sus abuelos agricultores." ¿Qué valor educativo resalta el reportaje?',
    answer: 'La integración del currículo científico con el saber agrícola intergeneracional',
    distractors: [
      'La sustitución de las ciencias naturales por actividades recreativas sin evaluación',
      'El desplazamiento de los adultos mayores fuera de los proyectos pedagógicos locales',
      'La importación exclusiva de cultivos industriales extranjeros en zonas rurales',
    ],
    rationale: 'El huerto escolar enlaza el aprendizaje académico de la biología con la preservación comunitaria de semillas nativas transmitidas por los abuelos.',
    wrongReasons: [
      'el proyecto enseña biología de manera aplicada, sin eliminar el rigor de las ciencias naturales.',
      'los abuelos agricultores participan activamente como aliados del aprendizaje comunitario.',
      'el foco consiste en rescatar variedades nativas locales en vez de importar monocultivos extranjeros.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos de centro juvenil (Valencia): Talleres más elegidos por adolescentes: Música urbana (41%), Robótica básica (34%), Teatro comunitario (25%). Nota: "El 72% asiste principalmente para hacer amistades fuera de las pantallas." ¿Qué conclusión integra ambos datos?',
    answer: 'Los talleres funcionan ante todo como espacios presenciales de socialización juvenil',
    distractors: [
      'Los jóvenes eligen robótica únicamente porque detestan el contacto social presencial',
      'La música urbana impide que los adolescentes desarrollen amistades duraderas',
      'Ningún participante muestra interés en actividades artísticas o tecnológicas locales',
    ],
    rationale: 'Unir las preferencias temáticas diversas con el 72% de motivación social demuestra que los talleres cumplen una doble función formativa y de pertenencia presencial frente al aislamiento digital.',
    wrongReasons: [
      'la amplia mayoría busca justamente vínculos cara a cara fuera de las pantallas.',
      'música urbana lidera la matrícula dentro de un centro donde prima la convivencia amistosa.',
      'los porcentajes reflejan alta participación repartida entre música, robótica y teatro.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Convocatoria cívica (Buenos Aires): "A través del presupuesto participativo juvenil, vecinos desde los 16 años proponen y votan mejoras concretas para sus plazas y bibliotecas barriales." ¿Qué fortalece este mecanismo municipal?',
    answer: 'La ciudadanía activa y el sentido de pertenencia juvenil en las decisiones locales',
    distractors: [
      'La prohibición de que menores de 30 años opinen sobre espacios públicos',
      'La privatización inmediata de todas las plazas y bibliotecas de la ciudad',
      'El cobro obligatorio de cuotas privadas para ingresar a parques barriales',
    ],
    rationale: 'Permitir que jóvenes desde los 16 años diseñen y voten obras barriales convierte la participación ciudadana en una experiencia tangible de corresponsabilidad democrática.',
    wrongReasons: [
      'el programa amplía el derecho a opinar desde los 16 años en lugar de restringirlo.',
      'el objetivo es mejorar bienes públicos comunitarios y no transferirlos a manos privadas.',
      'el presupuesto participativo asigna fondos municipales públicos sin crear tarifas de entrada.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Mensaje de voluntariado (Guadalajara): "Oye, si el domingo te sobra un par de horas, pásate por el refugio; hacen falta manos para clasificar ropa antes de la temporada de lluvias." ¿Cuál es la función comunicativa del mensaje?',
    answer: 'Invitar de manera cercana y solidaria a sumarse a una labor comunitaria concreta',
    distractors: [
      'Imponer una sanción disciplinaria formal a quienes falten al refugio',
      'Vender prendas impermeables nuevas a precios de descuento estacional',
      'Rechazar nuevas colaboraciones porque ya existen suficientes voluntarios',
    ],
    rationale: 'El tono cercano ("Oye", "pásate") y la necesidad práctica ("hacen falta manos para clasificar ropa") cumplen la función apelativa de convocar ayuda voluntaria de forma amigable.',
    wrongReasons: [
      'la invitación es voluntaria ("si te sobra un par de horas") y carece de carácter punitivo.',
      'el refugio clasifica donaciones solidarias en vez de anunciar ofertas comerciales.',
      'la frase "hacen falta manos" indica exactamente que se necesitan más colaboradores.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Crónica de diáspora (Nueva York / Santo Domingo): "Aunque emigraron hace veinte años, las asociaciones de oriundos dominicanos envían becas estudiantiles y equipos médicos a su pueblo natal cada diciembre." ¿Qué concepto ilustra esta red?',
    answer: 'La ciudadanía transnacional que mantiene lazos cívicos y afectivos con la comunidad de origen',
    distractors: [
      'La ruptura definitiva de toda identidad cultural tras cruzar una frontera internacional',
      'El desinterés de las asociaciones migrantes por la educación y salud pública',
      'La obligación legal impuesta a los residentes extranjeros de financiar hospitales',
    ],
    rationale: 'Las remesas sociales, becas y donaciones médicas organizadas por oriundos demuestran cómo las redes migratorias sostienen pertenencia activa y solidaridad a través de fronteras.',
    wrongReasons: [
      'veinte años después de emigrar, la comunidad conserva compromisos culturales y solidarios profundos.',
      'enviar becas y equipos médicos prueba un compromiso directo con la educación y la salud.',
      'las asociaciones actúan por solidaridad voluntaria y arraigo comunitario, no por mandato legal.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo sociológico (Madrid): "Al retrasarse la edad promedio de emancipación juvenil por el costo de la vivienda, crecen los acuerdos explícitos de convivencia entre padres e hijos adultos en el hogar." ¿Qué causa principal señala el artículo?',
    answer: 'El encarecimiento habitacional prolonga la convivencia y motiva nuevas reglas de respeto mutuo',
    distractors: [
      'Los jóvenes españoles rechazan trabajar profesionalmente antes de cumplir cuarenta años',
      'Los padres prohíben legalmente que sus hijos adultos alquilen apartamentos independientes',
      'La construcción masiva de viviendas gratuitas redujo la convivencia intergeneracional',
    ],
    rationale: 'El texto vincula directamente el alto costo de la vivienda con la permanencia más larga de jóvenes adultos en el hogar familiar y la consecuente negociación de normas de convivencia.',
    wrongReasons: [
      'el factor citado es el costo de la vivienda, no la falta de voluntad laboral juvenil.',
      'la convivencia extendida responde a condiciones económicas y no a prohibiciones paternas.',
      'el artículo describe escasez asequible y prolongación de la convivencia, justo lo contrario.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Diálogo entre nieta y abuelo (Lima): "—Abuelo, ¿no te molesta que ahora nos veamos por videollamada? —Para nada, hija; prefiero un abrazo real, pero así no me pierdo ni un cumpleaños." ¿Qué actitud expresa el abuelo?',
    answer: 'Apreciación afectuosa y adaptación pragmática a la tecnología para preservar el vínculo',
    distractors: [
      'Rechazo absoluto hacia cualquier pantalla digital durante celebraciones familiares',
      'Indiferencia emocional ante la distancia física respecto a sus nietos',
      'Preferencia por reemplazar permanentemente todos los encuentros presenciales',
    ],
    rationale: 'El abuelo reconoce con honestidad su preferencia por el abrazo presencial ("prefiero un abrazo real"), pero valora la videollamada como un medio útil para seguir presente en fechas importantes.',
    wrongReasons: [
      'el abuelo responde "Para nada" y celebra poder asistir virtualmente a cada cumpleaños.',
      'desear un abrazo real y seguir los cumpleaños revela profundo afecto, no indiferencia.',
      'aclara explícitamente que el contacto físico sigue siendo su opción preferida.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Estudio generacional (México): Promedio de hijos por mujer bajó de 6,5 en 1970 a 1,8 en 2024, mientras aumentó la esperanza de vida a 76 años. ¿Qué desafío familiar emerge directamente de esta tendencia?',
    answer: 'Menos hermanos adultos deben coordinar el cuidado prolongado de padres y abuelos longevos',
    distractors: [
      'Las familias numerosas de ocho hijos vuelven a predominar en todas las metrópolis',
      'El cuidado de adultos mayores desaparece al reducirse la esperanza de vida nacional',
      'Las escuelas primarias enfrentan una sobrepoblación sin precedentes desde 1970',
    ],
    rationale: 'Combinar una menor tasa de natalidad con mayor longevidad significa que familias más pequeñas asumen redes de cuidado durante más años para generaciones mayores.',
    wrongReasons: [
      'el promedio de 1,8 hijos indica hogares mucho más reducidos que en 1970.',
      'una esperanza de vida de 76 años incrementa, no elimina, los años de acompañamiento geriátrico.',
      'la caída sostenida de la fecundidad reduce la presión demográfica en primaria en vez de saturarla.',
    ],
  },

  // ==================== UNIT 2: LANGUAGE, CULTURE & IDENTITY (20) ====================
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Testimonio universitario (San Antonio, Texas): "Mis dos apellidos —Vargas Morales— cuentan la historia de mi padre y de mi madre; conservar ambos me recuerda que mi identidad nace de dos linajes." ¿Qué valor cultural refleja esta costumbre hispana?',
    answer: 'El reconocimiento explícito tanto de la línea materna como de la paterna en el nombre propio',
    distractors: [
      'La obligación administrativa de cambiar de apellido cada vez que se inicia la universidad',
      'La eliminación del apellido materno al cumplir la mayoría de edad en países hispanos',
      'La preferencia por apellidos breves para acelerar los trámites bancarios digitales',
    ],
    rationale: 'El sistema hispánico de doble apellido visibiliza ambos linajes familiares en la identidad pública y personal, preservando el vínculo histórico con ambas ramas.',
    wrongReasons: [
      'el doble apellido es permanente y no depende del ingreso a estudios universitarios.',
      'al contrario, la tradición hispánica conserva explícitamente el apellido materno toda la vida.',
      'el testimonio resalta el significado histórico y familiar, no la conveniencia administrativa.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota autobiográfica (La Paz): "Al mudarme a la capital descubrí que mi identidad no es una fotografía fija: sigo bailando morenada y también estudio ingeniería ambiental." ¿Cuál es la idea central del texto?',
    answer: 'La identidad personal es dinámica e integra raíces culturales con nuevas metas profesionales',
    distractors: [
      'Estudiar ingeniería obliga a abandonar por completo las danzas tradicionales regionales',
      'Mudarse a una gran ciudad borra automáticamente los recuerdos de la infancia',
      'La identidad cultural permanece idéntica e inmutable desde el nacimiento',
    ],
    rationale: 'La metáfora "no es una fotografía fija" sintetiza que la identidad evoluciona sumando vocaciones contemporáneas sin renunciar a las expresiones culturales originarias.',
    wrongReasons: [
      'la autora continúa practicando morenada mientras cursa su carrera universitaria.',
      'el texto demuestra continuidad de las raíces pese al traslado urbano.',
      'negar que sea una fotografía fija afirma justamente su carácter evolutivo y plural.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrada de diario (Barcelona): "A veces siento que en redes me piden simplificar quién soy en una sola etiqueta, cuando mi vida cotidiana mezcla tres lenguas y dos costas." ¿Qué tono expresa la autora?',
    answer: 'Reflexivo y crítico ante las clasificaciones identitarias reduccionistas',
    distractors: [
      'Entusiasta por adoptar etiquetas breves que resuman su personalidad entera',
      'Hostil hacia el aprendizaje de más de un idioma dentro de la misma familia',
      'Indiferente frente a la manera en que los entornos digitales moldean la autoimagen',
    ],
    rationale: 'La autora reflexiona con mirada crítica sobre cómo los perfiles digitales reducen identidades complejas y plurilingües a etiquetas estrechas.',
    wrongReasons: [
      'lejos de celebrarlas, cuestiona que las redes exijan simplificar su identidad en una sola etiqueta.',
      'valora sus tres lenguas como parte auténtica de su vida diaria sin rechazarlas.',
      'escribir sobre esta tensión revela una conciencia atenta y nada indiferente.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cápsula lingüística (RAE / panhispanismo): "Decir \'computadora\' en México, \'ordenador\' en España o \'computador\' en Colombia no representa un error, sino la riqueza léxica de una lengua policéntrica." ¿Qué principio lingüístico explica la cápsula?',
    answer: 'El español tiene múltiples normas regionales legítimas y ninguna invalida a las demás',
    distractors: [
      'Existe una sola variante geográfica correcta y las demás deben corregirse en la escuela',
      'Las diferencias de vocabulario tecnológico impiden la comunicación entre hispanohablantes',
      'El diccionario académico prohíbe usar sinónimos regionales en medios periodísticos',
    ],
    rationale: 'El enfoque panhispánico reconoce el español como lengua policéntrica donde distintas variantes nacionales y regionales gozan de plena legitimidad normativa.',
    wrongReasons: [
      'el texto afirma explícitamente que ninguna de esas formas regionales constituye un error.',
      'los hispanohablantes se comprenden ampliamente pese a variaciones léxicas puntuales.',
      'la RAE y las academias asociadas documentan y validan el léxico panhispánico.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Diálogo amistoso (Rosario, Argentina): "—Che, ¿venís al recital esta noche? —¡Obvio! Avisame a qué hora pasás así bajamos juntos." ¿Qué rasgo dialectal caracteriza este intercambio?',
    answer: 'El voseo verbal rioplatense ("venís", "avisame", "pasás") en registro coloquial',
    distractors: [
      'El uso del pronombre "vosotros" propio del español peninsular septentrional',
      'Un tratamiento ultracortés con "usted" reservado a documentos jurídicos',
      'Una mezcla errónea de tiempos futuros que altera el sentido temporal',
    ],
    rationale: 'Las formas conjugadas "venís", "pasás", el imperativo "avisame" y el vocativo "che" son rasgos característicos y plenamente normativos del voseo rioplatense en trato cercano.',
    wrongReasons: [
      'el diálogo se dirige a una sola persona en singular (vos), no a un plural peninsular (vosotros).',
      'el intercambio usa trato de confianza informal y no lenguaje jurídico con usted.',
      'todas las conjugaciones están en presente e imperativo correctos dentro del voseo.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reseña cultural (Yucatán): "En el español yucateco conviven palabras de origen maya como \'cenote\' y \'chamaco\', evidencia diaria de siglos de contacto lingüístico." ¿Qué demuestra este fenómeno léxico?',
    answer: 'La huella histórica y vigente de las lenguas indígenas en el español regional',
    distractors: [
      'La desaparición total del idioma maya antes del siglo diecinueve',
      'La imposibilidad de que el español incorpore vocablos de otras lenguas',
      'Un error ortográfico reciente difundido únicamente por redes sociales',
    ],
    rationale: 'Los indigenismos integrados en el habla cotidiana evidencian la convivencia histórica prolongada entre el español y las lenguas originarias como el maya yucateco.',
    wrongReasons: [
      'el maya yucateco sigue siendo una lengua viva con cientos de miles de hablantes actuales.',
      'el español se ha enriquecido históricamente con préstamos indígenas, árabes y africanos.',
      'vocablos como cenote son patrimonio lingüístico centenario, no modas digitales recientes.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Advertencia de taller de redacción (Madrid): "Al escribir tu ensayo de AP, recuerda que \'actualmente\' significa \'hoy en día\' y \'éxito\' significa \'triunfo\', no \'salida\'." ¿Qué dificultad lingüística previene esta recomendación?',
    answer: 'La confusión provocada por falsos cognados entre el inglés y el español',
    distractors: [
      'El uso incorrecto de acentos diacríticos en monosílabos interrogativos',
      'La concordancia de género entre sustantivos colectivos y adjetivos',
      'La diferencia entre el pretérito perfecto simple y el imperfecto',
    ],
    rationale: 'Parejas como actualmente/actually y éxito/exit son falsos cognados (falsos amigos) cuya similitud gráfica con el inglés conduce a errores de significado si no se verifica el sentido real en español.',
    wrongReasons: [
      'la advertencia trata significados léxicos y no reglas de tilde diacrítica.',
      'no se discuten normas morfológicas de concordancia entre sustantivos y adjetivos.',
      'el ejemplo se enfoca en vocabulario semántico y no en aspectos verbales del pasado.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo pedagógico (Miami / Los Ángeles): "En escuelas de inmersión dual, los niños que desarrollan lectoescritura sólida en español e inglés fortalecen su flexibilidad cognitiva y su autoestima patrimonial." ¿Qué postura defiende el artículo?',
    answer: 'El bilingüismo aditivo potencia simultáneamente habilidades cognitivas y orgullo identitario',
    distractors: [
      'Aprender dos idiomas en la infancia confunde permanentemente la lectura académica',
      'Mantener el español en casa retrasa la integración escolar en Estados Unidos',
      'Los programas duales sirven únicamente para turistas que planean viajes cortos',
    ],
    rationale: 'El artículo presenta evidencia a favor de la educación bilingüe aditiva, subrayando beneficios tanto cognitivos (flexibilidad mental) como afectivos (valoración del patrimonio lingüístico).',
    wrongReasons: [
      'el texto refuta el mito de la confusión al afirmar que se fortalece la lectoescritura y flexibilidad.',
      'lejos de retrasar el progreso, el bilingüismo académico respalda el desempeño y la autoestima.',
      'la inmersión dual atiende a comunidades escolares permanentes y no a viajeros temporales.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Podcast juvenil bilingüe (Chicago): "Cuando alterno entre español e inglés con mis primos no es porque olvide palabras; es un recurso expresivo que marca cercanía cultural." ¿Cómo caracteriza la hablante el cambio de código?',
    answer: 'Como una estrategia comunicativa intencional ligada a la identidad bicultural',
    distractors: [
      'Como un defecto gramatical grave que debe sancionarse en conversaciones familiares',
      'Como prueba de que los hablantes jóvenes desconocen ambos idiomas',
      'Como un requisito obligatorio en correspondencia académica formal',
    ],
    rationale: 'La sociolingüística y la hablante describen el cambio de código entre bilingües como un recurso pragmático deliberado de identidad y complicidad afectiva en contextos informales.',
    wrongReasons: [
      'la hablante rechaza explícitamente la idea de que alternar códigos sea deficiencia o falta de léxico.',
      'manejar el cambio de código con naturalidad exige competencia en las reglas de ambas lenguas.',
      'aunque legítimo en charla informal, en textos académicos formales de AP se mantiene el español estándar.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Tabla de preservación lingüística (Perú / Bolivia): Escuelas con educación intercultural bilingüe (EIB) en quechua y aimara aumentaron 35% en diez años; el abandono escolar rural bajó 14% en esos distritos. ¿Qué sugiere la evidencia combinada?',
    answer: 'Alfabetizar en la lengua materna indígena favorece la permanencia escolar y la identidad',
    distractors: [
      'Enseñar únicamente en español garantiza tasas más bajas de deserción rural',
      'Las familias andinas rechazan la incorporación de lenguas originarias en primaria',
      'El crecimiento de escuelas EIB elevó el abandono estudiantil en zonas andinas',
    ],
    rationale: 'La expansión de programas EIB acompañada de una caída del 14% en la deserción rural muestra que validar la lengua materna facilita la comprensión académica y el vínculo escolar.',
    wrongReasons: [
      'los datos muestran justamente que el abandono bajó al incluir el quechua y el aimara.',
      'el aumento del 35% en cobertura refleja acogida comunitaria y avance institucional.',
      'el abandono escolar disminuyó 14% en lugar de incrementarse.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Carta a un centro cultural (Albuquerque): "Como hablante de herencia, entiendo todo lo que dice mi abuela, pero busco un taller que me ayude a redactar ensayos formales y usar bien las tildes." ¿Qué necesidad describe el remitente?',
    answer: 'Fortalecer la escritura formal y ortografía sobre su base oral previa',
    distractors: [
      'Comenzar desde cero un curso básico de saludos y alfabeto español',
      'Aprender a traducir textos antiguos del latín clásico al inglés moderno',
      'Sustituir su acento familiar por una pronunciación teatral artificial',
    ],
    rationale: 'Es muy común que los hablantes de herencia dominen la comprensión oral cotidiana y busquen instrucción específica para fortalecer el registro académico escrito y la acentuación ortográfica.',
    wrongReasons: [
      'quien comprende plenamente a su abuela ya posee dominio oral avanzado y no es principiante absoluto.',
      'la solicitud se centra en redacción formal en español contemporáneo, no en latín.',
      'el remitente pide destrezas de redacción y tildes sin mencionar cambiar su acento.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Exposición museográfica (Cartagena de Indias): "El legado afrocaribeño palpita en el tambor, la gastronomía del coco y vocablos cotidianos como \'chévere\' y \'marimba\'." ¿Qué visión de la identidad colombiana promueve la muestra?',
    answer: 'Una identidad mestiza y plural conformada por aportes africanos, indígenas y europeos',
    distractors: [
      'Una cultura homogénea derivada únicamente de tradiciones europeas medievales',
      'La separación absoluta entre la música popular y el léxico cotidiano del Caribe',
      'La idea de que el patrimonio afrodescendiente pertenece solo al pasado remoto',
    ],
    rationale: 'Destacar música, cocina y léxico vivo ("palpita") reconoce la contribución estructural y contemporánea de la diáspora africana a la identidad plural hispanoamericana.',
    wrongReasons: [
      'la exposición subraya explícitamente la presencia afrocaribeña y descarta un origen europeo único.',
      'música, gastronomía y vocabulario aparecen entrelazados en la vida cultural cotidiana.',
      'el verbo en presente "palpita" confirma la vigencia actual de ese legado.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica regional (Bilbao / Galicia): "En España, la Constitución reconoce el castellano como lengua oficial común y cooficializa lenguas históricas como el euskera, el catalán y el gallego en sus comunidades." ¿Qué refleja este marco?',
    answer: 'El reconocimiento institucional de la diversidad lingüística y regional del Estado',
    distractors: [
      'La eliminación jurídica del castellano en las comunidades autónomas costeras',
      'La prohibición de publicar periódicos en gallego, catalán o euskera',
      'La existencia de un único idioma hablado en toda la península ibérica',
    ],
    rationale: 'La cooficialidad constitucional equilibra una lengua común compartida con la protección legal y cultural de las identidades lingüísticas históricas regionales.',
    wrongReasons: [
      'el castellano permanece como lengua oficial común junto con las lenguas cooficiales regionales.',
      'el marco constitucional ampara y fomenta el uso público y mediático de las lenguas cooficiales.',
      'la mención de cuatro lenguas confirma el carácter plurilingüe del Estado español.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Encuesta juvenil latinoamericana: 61% se identifica simultáneamente con su barrio/región y su país; 27% solo con su país; 12% prioritariamente como ciudadano global. Comentario: "Lo local y lo nacional se refuerzan." ¿Cómo apoya la encuesta esa idea?',
    answer: 'Más de seis de cada diez jóvenes combinan pertenencia regional y nacional sin conflicto',
    distractors: [
      'La mayoría de los encuestados renuncia a su identidad nacional en favor de lo global',
      'Casi nadie siente apego hacia su barrio o región de origen',
      'Las identidades locales impiden por completo el sentido de pertenencia nacional',
    ],
    rationale: 'El 61% de identidad dual local-nacional demuestra empíricamente que el arraigo regional y el nacional coexisten como capas complementarias en lugar de excluirse.',
    wrongReasons: [
      'solo un 12% prioriza la identidad global frente al 88% que incluye su pertenencia nacional.',
      'el 61% incluye explícitamente su barrio o región dentro de su autoidentificación.',
      'los datos muestran compatibilidad mayoritaria entre lo regional y lo nacional.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Placa conmemorativa escolar (Santiago de Chile): "Nombramos esta biblioteca Gabriela Mistral en homenaje a la maestra rural y primera persona latinoamericana galardonada con el Nobel de Literatura." ¿Qué función cumple este homenaje?',
    answer: 'Preservar la memoria colectiva destacando referentes educativos y literarios latinoamericanos',
    distractors: [
      'Reservar el acceso a los libros únicamente para especialistas en poesía europea',
      'Reducir el valor histórico de la docencia rural frente a la fama mediática',
      'Reemplazar las biografías históricas por leyendas ficticias sin base real',
    ],
    rationale: 'Dedicar espacios educativos a figuras históricas como Gabriela Mistral vincula el aprendizaje cotidiano con modelos cívicos de compromiso pedagógico y excelencia literaria.',
    wrongReasons: [
      'una biblioteca escolar homenajea a una maestra rural para inspirar a toda la comunidad estudiantil.',
      'la placa exalta precisamente la labor de maestra rural junto con el Premio Nobel.',
      'Gabriela Mistral es una figura histórica real cuya obra documentada obtuvo el Nobel en 1945.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo de archivo (Ciudad de México): "Además de próceres militares, los nuevos murales cívicos retratan a médicas rurales, obreras textiles y defensores de bosques que transformaron sus comunidades." ¿Qué cambio en la memoria colectiva describe el artículo?',
    answer: 'La ampliación del concepto de heroísmo hacia protagonistas cotidianos y civiles',
    distractors: [
      'La prohibición estatal de mencionar personajes históricos anteriores al siglo veinte',
      'La desaparición del muralismo como medio artístico en espacios públicos mexicanos',
      'El abandono de todo interés por los aportes sociales de las mujeres trabajadoras',
    ],
    rationale: 'Incorporar a trabajadoras de la salud, obreras y ambientalistas amplía la memoria histórica tradicional centrada en batallas para visibilizar el heroísmo cívico cotidiano.',
    wrongReasons: [
      'el texto dice "Además de próceres militares", indicando inclusión ampliada y no censura.',
      'crear nuevos murales cívicos confirma la vitalidad contemporánea del muralismo.',
      'retratar médicas y obreras textiles visibiliza activamente el aporte histórico femenino.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Discurso de graduación (San Salvador): "Recordar a quienes abrieron camino con sacrificio no significa vivir anclados en el ayer, sino caminar hacia mañana con brújula." ¿Qué sugiere la metáfora "con brújula"?',
    answer: 'La memoria histórica ofrece orientación ética para decidir el rumbo futuro',
    distractors: [
      'Los graduados deben repetir exactamente los oficios antiguos sin innovar',
      'Conocer el pasado histórico impide planificar proyectos modernos',
      'Solo quienes estudian geografía comprenden la historia de su comunidad',
    ],
    rationale: 'La imagen de la brújula expresa que la memoria colectiva no paraliza ni obliga a mirar atrás, sino que brinda valores guía para avanzar con propósito hacia el porvenir.',
    wrongReasons: [
      'el orador aclara explícitamente que recordar no equivale a quedar anclado en el pasado.',
      'tener una brújula facilita planificar el camino futuro en vez de obstaculizarlo.',
      'brújula funciona aquí como metáfora de orientación moral y no como referencia literal a geografía.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Columna juvenil (Buenos Aires): "Cuando editamos cada foto con filtros hasta volvernos irreconocibles, la red social deja de ser ventana creativa y se convierte en espejo distorsionado." ¿Cuál es la tesis principal de la columna?',
    answer: 'La edición excesiva de la imagen digital puede dañar la autenticidad y la autoestima',
    distractors: [
      'Las fotografías digitales deben eliminarse por completo de las plataformas juveniles',
      'Aplicar filtros extremos fortalece la confianza personal en todos los adolescentes',
      'Las redes sociales nunca influyen en la manera en que los jóvenes se perciben',
    ],
    rationale: 'El contraste entre "ventana creativa" y "espejo distorsionado" advierte que manipular constantemente la apariencia para agradar en línea erosiona la autoimagen auténtica.',
    wrongReasons: [
      'la autora critica el retoque extremo que desfigura, no toda creación fotográfica en sí.',
      'calificarlo de espejo distorsionado señala un efecto negativo, no benéfico, en la autoestima.',
      'la columna parte justamente de reconocer el fuerte impacto de las redes en la autopercepción.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Debate estudiantil (Bogotá): "—Pero si no publico mis logros diarios, nadie me tomará en serio. —Entiendo esa presión, aunque tu valor personal no depende del número de \'me gusta\'." ¿Qué estrategia emplea la segunda voz?',
    answer: 'Valida la presión social sentida antes de proponer una perspectiva más saludable',
    distractors: [
      'Se burla abiertamente de las inseguridades de su compañero frente al grupo',
      'Confirma que la popularidad digital determina el mérito académico real',
      'Cambia abruptamente de tema hacia las calificaciones de matemáticas',
    ],
    rationale: 'Comenzar con "Entiendo esa presión" muestra empatía dialógica y prepara el terreno para reencuadrar la autoestima más allá de las métricas superficiales de las redes.',
    wrongReasons: [
      'el tono es comprensivo y respetuoso, sin sarcasmo ni descalificación personal.',
      'afirma exactamente lo contrario: el valor personal es independiente de los "me gusta".',
      'la respuesta permanece centrada en la relación entre redes sociales y autoestima.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Estudio de bienestar digital (Chile): Adolescentes con >4 horas diarias en redes visuales reportan 48% insatisfacción corporal; quienes curan cuentas educativas/deportivas y limitan uso a <90 min reportan 19%. ¿Qué matiz crítico aportan los datos?',
    answer: 'Tanto el tiempo de exposición como el tipo de contenido consumido influyen en la autoimagen',
    distractors: [
      'El uso intensivo de redes visuales reduce significativamente la insatisfacción corporal',
      'El contenido que se sigue en línea resulta irrelevante frente al bienestar juvenil',
      'Todos los adolescentes que usan internet menos de una hora sufren ansiedad severa',
    ],
    rationale: 'La brecha del 48% al 19% demuestra que regular el tiempo de pantalla y seleccionar activamente cuentas educativas o deportivas mitiga el impacto negativo sobre la imagen corporal.',
    wrongReasons: [
      'más de cuatro horas diarias coinciden con más del doble de insatisfacción corporal (48% vs. 19%).',
      'el estudio contrasta explícitamente redes visuales intensivas con cuentas educativas y deportivas.',
      'quienes limitan el tiempo y seleccionan contenidos registran la tasa más baja de insatisfacción.',
    ],
  },

  // ==================== UNIT 3: INFLUENCES OF BEAUTY & ART (20) ====================
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Ensayo estético (Guadalajara): "En la alfarería de barro negro oaxaqueño, la belleza no reside solo en el brillo final, sino en la paciencia artesanal transmitida durante generaciones." ¿Qué concepto de belleza defiende el ensayo?',
    answer: 'La estética une la calidad material de la obra con el valor cultural del oficio humano',
    distractors: [
      'Una pieza artística solo es valiosa cuando se fabrica en serie con moldes industriales',
      'El brillo superficial importa mucho más que la historia comunitaria de los artesanos',
      'Las artesanías utilitarias quedan excluidas del concepto legítimo de belleza',
    ],
    rationale: 'El ensayo amplía la noción de belleza más allá del acabado visual para abarcar la destreza artesanal y la continuidad cultural del saber comunitario.',
    wrongReasons: [
      'el texto celebra el oficio manual generacional en lugar de la fabricación industrial masiva.',
      'afirma explícitamente que la belleza no reside únicamente en el brillo exterior.',
      'la alfarería tradicional aparece como ejemplo central de expresión estética plena.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reseña de campaña visual (Ciudad de México): "El colectivo fotográfico retrató rostros con arrugas, pecas y pieles diversas bajo luz natural para cuestionar los cánones únicos de la publicidad." ¿Qué busca la campaña?',
    answer: 'Ampliar los estándares de belleza visibilizando la diversidad humana real',
    distractors: [
      'Imponer un solo modelo juvenil uniforme en todas las revistas de moda',
      'Demostrar que la fotografía con luz natural carece de calidad profesional',
      'Promover cirugías estéticas para eliminar cualquier rasgo facial distintivo',
    ],
    rationale: 'Al mostrar edades y rasgos diversos sin retoque artificial, el colectivo desafía los estereotipos publicitarios excluyentes y promueve una estética inclusiva.',
    wrongReasons: [
      'el propósito declarado consiste precisamente en cuestionar los cánones únicos y uniformes.',
      'la luz natural se elige deliberadamente como recurso estético de autenticidad.',
      'celebrar arrugas y pecas se opone directamente a homogenizar los rostros mediante retoques.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comentario en una galería (Sevilla): "Esta obra no pretende \'decorar la sala\'; incomoda adrede para obligarnos a mirar lo que solemos ignorar." ¿Por qué aparecen entrecomilladas las palabras "decorar la sala"?',
    answer: 'Para distanciar el arte crítico de una función puramente ornamental o pasiva',
    distractors: [
      'Porque el museo prohíbe colgar cuadros en paredes de colores claros',
      'Para citar el título oficial de un manual técnico sobre muebles domésticos',
      'Porque el comentarista considera que la pintura carece de intención comunicativa',
    ],
    rationale: 'Las comillas irónicas o distanciadoras contraponen la idea superficial del arte como mero adorno frente a su capacidad estética de provocar reflexión y conciencia social.',
    wrongReasons: [
      'las comillas señalan un matiz conceptual sobre la función del arte, no normas de pintura mural.',
      'no se cita ningún manual de mobiliario, sino una visión convencional del arte decorativo.',
      'el comentario resalta que la obra posee una intención reflexiva muy deliberada.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Guía arquitectónica (Córdoba / Granada): "Los patios con fuentes, arcos de herradura y celosías de la arquitectura andalusí combinan frescura climática con geometría poética." ¿Qué relación destaca la guía?',
    answer: 'La armonía entre belleza geométrica, herencia intercultural y adaptación ambiental',
    distractors: [
      'El abandono completo de criterios funcionales para priorizar adornos pesados',
      'La imposibilidad de aprovechar el agua y la sombra en climas cálidos',
      'La ausencia de influencias islámicas en el patrimonio arquitectónico español',
    ],
    rationale: 'Los patios, celosías y fuentes andalusíes demuestran cómo la arquitectura histórica fusiona diseño estético geométrico con soluciones climáticas pasivas para el calor.',
    wrongReasons: [
      'la frescura climática y la sombra cumplen una función práctica vital junto con la estética.',
      'el uso ingenioso de agua y celosías resuelve precisamente las altas temperaturas estivales.',
      'la arquitectura andalusí constituye uno de los mayores testimonios del legado islámico en España.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota de museo (Barcelona): "Antoni Gaudí diseñó las columnas ramificadas de la Sagrada Familia inspirándose en troncos de árboles para distribuir el peso sin contrafuertes exteriores." ¿Qué principio guía este diseño?',
    answer: 'La observación estructural de la naturaleza aplicada a la innovación arquitectónica',
    distractors: [
      'La copia literal de rascacielos metálicos rectangulares del siglo veintiuno',
      'El rechazo a todo cálculo estructural en favor de muros completamente planos',
      'La exclusión de la luz natural dentro de los espacios arquitectónicos',
    ],
    rationale: 'El modernismo orgánico de Gaudí traduce formas naturales —como árboles ramificados— en soluciones ingeniosas de carga estructural y belleza visual.',
    wrongReasons: [
      'las formas orgánicas ramificadas se alejan radicalmente de cajas metálicas rectangulares.',
      'sustituir contrafuertes por columnas inclinadas exige cálculos estructurales de gran precisión.',
      'el diseño arbóreo permite grandes ventanales que inundan el interior de luz natural.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crítica de arte (Bogotá): "Las esculturas voluminosas de Fernando Botero transforman escenas cotidianas en imágenes monumentales que oscilan entre la ternura y la sátira política." ¿Qué rasgo estilístico identifica la crítica?',
    answer: 'La exageración volumétrica como sello visual cargado de humor y comentario social',
    distractors: [
      'El minimalismo monocromático carente de figuras humanas reconocibles',
      'La reproducción fotográfica estricta de proporciones anatómicas clásicas',
      'La ausencia total de temas colombianos o políticos en su trayectoria',
    ],
    rationale: 'El volumen hiperbólico característico de Botero estiliza figuras cotidianas y figuras de poder combinando afecto cultural con crítica satírica.',
    wrongReasons: [
      'el volumen expansivo y las figuras humanas protagónicas son opuestos al minimalismo abstracto.',
      'Botero altera deliberadamente las proporciones anatómicas convencionales con fines expresivos.',
      'la crítica señala explícitamente escenas cotidianas y sátira política en sus obras.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos municipales (Medellín): Tras rehabilitar 14 parques-biblioteca con arquitectura abierta en laderas periféricas, los préstamos de libros crecieron 110% y las actividades artísticas vecinales se triplicaron. ¿Qué ilustran estos datos?',
    answer: 'El diseño arquitectónico público de calidad puede democratizar el acceso cultural urbano',
    distractors: [
      'La arquitectura contemporánea funciona únicamente en distritos comerciales céntricos',
      'Los residentes periféricos muestran escaso interés por bibliotecas y talleres artísticos',
      'Construir parques-biblioteca redujo la participación comunitaria en actividades culturales',
    ],
    rationale: 'El urbanismo social que lleva arquitectura digna y abierta a barrios periféricos genera incrementos notables tanto en lectura (+110%) como en vida artística comunitaria.',
    wrongReasons: [
      'el éxito ocurrió específicamente en laderas periféricas fuera del centro comercial tradicional.',
      'duplicar préstamos y triplicar talleres prueba una alta acogida vecinal.',
      'ambos indicadores crecieron con fuerza en lugar de descender.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Prólogo de antología (Bogotá): "En el realismo mágico latinoamericano, un hecho prodigioso irrumpe en la rutina doméstica sin que los personajes se asombren, revelando verdades emocionales e históricas." ¿Qué caracteriza esta corriente?',
    answer: 'La integración natural de lo insólito dentro de una realidad cotidiana reconocible',
    distractors: [
      'La creación de universos espaciales futuristas ajenos a la historia latinoamericana',
      'La eliminación total de metáforas o sucesos extraordinarios en la narrativa',
      'El asombro científico constante que exige explicar racionalmente cada suceso',
    ],
    rationale: 'A diferencia de la fantasía pura o la ciencia ficción, el realismo mágico presenta lo extraordinario como parte normal del entorno cotidiano para iluminar realidades culturales e históricas.',
    wrongReasons: [
      'la corriente se arraiga en pueblos y rutinas latinoamericanas, no en escenarios galácticos.',
      'lejos de eliminar lo extraordinario, lo incorpora de manera orgánica en la trama.',
      'los personajes aceptan lo prodigioso sin buscar explicaciones científicas constantes.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reseña de feria del libro (Guadalajara): "Durante la FIL, lectores adolescentes conversan directamente con poetas indígenas y cronistas urbanos, descubriendo que la literatura respira en la calle y no solo en vitrinas." ¿Qué idea subraya la reseña?',
    answer: 'La literatura contemporánea es un diálogo vivo, plural y accesible para los jóvenes',
    distractors: [
      'Solo los textos impresos hace más de tres siglos merecen leerse en ferias literarias',
      'Los adolescentes asisten a la feria únicamente para comprar videojuegos digitales',
      'La poesía en lenguas indígenas carece de lectores en las ciudades modernas',
    ],
    rationale: 'La imagen de una literatura que "respira en la calle" resalta el encuentro directo entre jóvenes y voces diversas —incluidas lenguas originarias y crónicas urbanas— como experiencia cultural viva.',
    wrongReasons: [
      'la reseña destaca autores contemporáneos presentes en diálogo activo con el público.',
      'los jóvenes dialogan específicamente con poetas y cronistas sobre sus obras literarias.',
      'la presencia de poetas indígenas ante lectores urbanos demuestra su vitalidad actual.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Fragmento poético original: "Tu voz es puente de madera tibia / sobre el río de horas que nos separa." ¿Qué recurso literario estructura estos dos versos?',
    answer: 'Una metáfora que identifica la voz con un puente capaz de vencer la distancia',
    distractors: [
      'Una enumeración estadística de horarios de transporte fluvial regional',
      'Una onomatopeya que imita sonidos mecánicos de una obra vial',
      'Una definición técnica extraída de un tratado de ingeniería hidráulica',
    ],
    rationale: 'Al igualar directamente la voz con un "puente de madera tibia" y el tiempo con un "río de horas", el poema utiliza metáforas sensoriales para expresar cercanía afectiva frente a la separación.',
    wrongReasons: [
      'los versos emplean lenguaje figurado emotivo sin cifras ni horarios de transporte.',
      'no aparecen palabras imitativas de ruidos físicos (onomatopeyas).',
      'el puente y el río simbolizan afecto y tiempo, no infraestructura hidráulica literal.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'SPL2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Nota de biblioteca comunitaria (Lima): "Las editoriales cartoneras nacieron encuadernando cuentos y poemas en cartón reciclado pintado a mano para abaratar libros y acercar autores locales al barrio." ¿Qué objetivos combinan?',
    answer: 'Acceso democrático a la lectura, arte manual y sostenibilidad ecológica',
    distractors: [
      'Ediciones de lujo en cuero reservadas a coleccionistas de alto poder adquisitivo',
      'Distribución exclusiva de libros digitales sin ningún soporte físico',
      'Censura de escritores locales emergentes para imprimir solo clásicos extranjeros',
    ],
    rationale: 'El movimiento latinoamericano de editoriales cartoneras fusiona reciclaje ambiental, creación plástica artesanal y acceso económico a la literatura contemporánea local.',
    wrongReasons: [
      'utilizar cartón reciclado busca precisamente abaratar el libro frente a ediciones lujosas.',
      'su identidad radica en el libro físico encuadernado y pintado a mano.',
      'las cartoneras impulsan justamente a autores regionales y nuevas voces comunitarias.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Programa de concierto (Buenos Aires / Montevideo): "El tango surgió en los arrabales portuarios donde confluyeron inmigrantes europeos, afrodescendientes y payadores criollos, convirtiéndose en patrimonio cultural compartido." ¿Qué origen destaca el programa?',
    answer: 'Una síntesis mestiza nacida del encuentro urbano entre diversas comunidades populares',
    distractors: [
      'Un baile cortesano diseñado originalmente en palacios reales europeos',
      'Una expresión rural aislada que prohibía el contacto con puertos inmigrantes',
      'Un género inventado exclusivamente para películas comerciales recientes',
    ],
    rationale: 'El tango ejemplifica la fusión cultural rioplatense surgida en barrios obreros portuarios a partir de ritmos africanos, melodías inmigrantes y poesía criolla.',
    wrongReasons: [
      'el texto ubica su nacimiento en los arrabales populares portuarios y no en cortes reales.',
      'su rasgo central es justamente la convivencia portuaria de comunidades diversas.',
      'el género tiene raíces históricas profundas del siglo XIX anteriores al cine comercial.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reseña musical (Cádiz / Granada): "En una peña flamenca, el diálogo espontáneo entre el cante, la guitarra y las palmas requiere escucha atenta para sostener el compás compartido." ¿Qué exige esta expresión escénica?',
    answer: 'Sincronización artística e interacción viva entre intérpretes y público atento',
    distractors: [
      'Reproducción grabada idéntica donde cada músico actúa aislado de los demás',
      'Eliminación completa de la percusión manual para evitar variaciones rítmicas',
      'Silencio absoluto sin improvisación entre el guitarrista y quien canta',
    ],
    rationale: 'El flamenco tradicional se construye como diálogo en tiempo real donde cante, toque y palmas responden mutuamente manteniendo el compás común.',
    wrongReasons: [
      'la reseña enfatiza el diálogo espontáneo en vivo en vez de pistas grabadas aisladas.',
      'las palmas constituyen una pieza rítmica esencial dentro del conjunto flamenco.',
      'la improvisación coordinada y la escucha mutua son el corazón de la interpretación.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos de festivales escénicos (México / Colombia): El 64% del público menor de 25 años asiste a conciertos que fusionan música folclórica (son jarocho, cumbia) con electrónica o rock; solo 21% dice conocer instrumentos tradicionales por la escuela. ¿Qué sugiere esto?',
    answer: 'Las fusiones contemporáneas actúan como puerta de entrada juvenil al patrimonio musical tradicional',
    distractors: [
      'Los jóvenes rechazan cualquier ritmo que incluya instrumentos folclóricos regionales',
      'Las escuelas cubren completamente la enseñanza de todos los instrumentos tradicionales',
      'La fusión musical elimina el interés del público por asistir a presentaciones en vivo',
    ],
    rationale: 'Mientras el conocimiento escolar de instrumentos tradicionales es bajo (21%), la alta asistencia juvenil a fusiones (64%) muestra cómo la innovación musical renueva el vínculo con las raíces.',
    wrongReasons: [
      'casi dos tercios asisten activamente a fusiones que incorporan son jarocho o cumbia.',
      'un 21% de exposición escolar revela una brecha amplia en lugar de cobertura total.',
      'el 64% de asistencia juvenil a conciertos demuestra un fuerte atractivo en vivo.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista a diseñadora textil (Antigua Guatemala): "Cuando una marca internacional copia nuestros bordados sin crédito ni pago justo, nos despoja no solo de ingresos, sino de una historia tejida por nuestras madres." ¿Qué problema denuncia?',
    answer: 'La apropiación cultural comercial que vulnera derechos económicos y patrimoniales artesanales',
    distractors: [
      'La falta de interés internacional por los colores textiles centroamericanos',
      'La negativa de las tejedoras guatemaltecas a colaborar bajo acuerdos éticos justos',
      'El abandono voluntario del telar de cintura por parte de las comunidades mayas',
    ],
    rationale: 'Copiar diseños ancestrales sin reconocimiento ni retribución equitativa constituye apropiación cultural que afecta tanto el sustento comunitario como la autoría simbólica.',
    wrongReasons: [
      'el plagio por marcas internacionales prueba alto interés comercial, no desinterés.',
      'la crítica apunta a la copia sin crédito ni pago justo, no a colaboraciones éticas.',
      'las artesanas defienden activamente la continuidad y protección de sus tejidos.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota de moda sostenible (Lima): "Diseñadores peruanos colaboran directamente con cooperativas alpaqueras andinas usando tintes naturales de cochinilla y plantas locales para crear prendas duraderas." ¿Qué valor combina esta iniciativa?',
    answer: 'Comercio ético comunitario, saberes tintóreos ancestrales y diseño sostenible',
    distractors: [
      'Moda rápida desechable fabricada con plásticos sintéticos de un solo uso',
      'Sustitución de cooperativas rurales por fábricas automatizadas sin artesanos',
      'Importación exclusiva de colorantes químicos tóxicos de alto impacto ambiental',
    ],
    rationale: 'La alianza justa con cooperativas andinas, el empleo de tintes naturales y la durabilidad de las prendas integran ética social, herencia cultural y sostenibilidad ecológica.',
    wrongReasons: [
      'producir prendas duraderas con fibra natural de alpaca se opone a la moda rápida desechable.',
      'el proyecto trabaja directamente con cooperativas locales en lugar de desplazarlas.',
      'se utilizan pigmentos naturales locales como la cochinilla en vez de químicos tóxicos.',
    ],
  },
  {
    unit: 3, topicId: '3.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Catálogo de exposición (Madrid): "La moda nunca es meramente frívola: en cada década refleja transformaciones laborales, libertad de movimiento y reivindicaciones sociales." ¿Qué tono adopta el catálogo?',
    answer: 'Analítico y reivindicativo del diseño textil como documento cultural histórico',
    distractors: [
      'Despectivo hacia la vestimenta por considerarla superficial y pasajera',
      'Exclusivamente publicitario para vender prendas de temporada en rebaja',
      'Nostálgico porque exige regresar a corsés rígidos del siglo dieciocho',
    ],
    rationale: 'Al rebatir el prejuicio de la frivolidad y vincular la vestimenta con cambios laborales y sociales, el texto legitima la moda como objeto serio de análisis cultural.',
    wrongReasons: [
      'el catálogo defiende el valor histórico de la moda y rechaza tacharla de superficial.',
      'el fragmento interpreta procesos históricos sin promocionar rebajas ni marcas comerciales.',
      'destacar la libertad de movimiento celebra avances modernos en vez de añorar rigidez.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica urbana (Valparaíso / Ciudad de México): "Los murales pintados por brigadas juveniles sobre muros abandonados denuncian la escasez de agua y homenajean a lideresas barriales." ¿Qué función social cumple este arte público?',
    answer: 'Convertir el espacio cotidiano en foro visual de memoria comunitaria y conciencia cívica',
    distractors: [
      'Ocultar los problemas ambientales del vecindario para evitar debates públicos',
      'Limitar el disfrute artístico estrictamente a galerías privadas con boleto caro',
      'Reemplazar los informes técnicos hídricos por caricaturas sin mensaje social',
    ],
    rationale: 'El muralismo comunitario democratiza el acceso al arte en la vía pública y da visibilidad estética a reclamos ecológicos y figuras locales frecuentemente invisibilizadas.',
    wrongReasons: [
      'los murales denuncian abiertamente la escasez hídrica en lugar de esconderla.',
      'pintar muros callejeros lleva el arte gratuitamente a todos los transeúntes.',
      'homenajear lideresas y alertar sobre el agua conlleva un claro mensaje cívico.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo patrimonial (Quito / Cusco): "Restaurar un retablo colonial o digitalizar manuscritos antiguos exige equipos interdisciplinarios que unan químicos, historiadores y comunidades locales." ¿Por qué es necesario este enfoque?',
    answer: 'Proteger el patrimonio requiere ciencia de conservación, rigor histórico y vínculo comunitario',
    distractors: [
      'La preservación patrimonial consiste simplemente en repintar obras con pintura comercial',
      'Las comunidades locales deben quedar excluidas de las decisiones sobre su patrimonio',
      'La digitalización vuelve innecesario conservar físicamente cualquier obra antigua',
    ],
    rationale: 'Combinar química de materiales, contextualización histórica y participación local garantiza intervenciones respetuosas que preserven tanto la integridad física como el sentido vivo de la obra.',
    wrongReasons: [
      'aplicar pintura comercial sin criterios químicos ni históricos daña irreversiblemente las piezas.',
      'el artículo incluye expresamente a las comunidades locales dentro del equipo interdisciplinario.',
      'digitalizar complementa el acceso pero no sustituye la conservación material del patrimonio.',
    ],
  },
  {
    unit: 3, topicId: '3.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Reporte cultural (España / América Latina): Los museos que ofrecen audioguías en lenguas indígenas, recorridos táctiles y entrada gratuita un día a la semana incrementaron 46% sus visitas escolares y familiares. ¿Qué evidencia el reporte?',
    answer: 'La accesibilidad lingüística, sensorial y económica amplía el disfrute del patrimonio artístico',
    distractors: [
      'Los recorridos táctiles alejan al público familiar de las colecciones históricas',
      'Cobrar entradas más elevadas constituye el único medio para atraer escuelas',
      'El público infantil solo se interesa por museos sin recursos de accesibilidad',
    ],
    rationale: 'El alza del 46% en visitas escolares y familiares demuestra que eliminar barreras económicas, idiomáticas y sensoriales convierte el patrimonio en un bien verdaderamente inclusivo.',
    wrongReasons: [
      'las medidas de accesibilidad táctil y lingüística impulsaron un aumento sustancial de visitas.',
      'la gratuidad semanal ayudó a incrementar la asistencia escolar en vez de reducirla.',
      'el diseño universal enriqueció la experiencia de familias y escuelas por igual.',
    ],
  },
];

module.exports = { APSPL_ITEMS_WAVE8_A };

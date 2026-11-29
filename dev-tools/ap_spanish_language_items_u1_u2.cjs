#!/usr/bin/env node
'use strict';

// 74 original AP Spanish Language and Culture items:
// Unit 1 (37 items: 1.1=7, 1.2=6, 1.3=6, 1.4=6, 1.5=6, 1.6=6)
// Unit 2 (37 items: 2.1=7, 2.2=6, 2.3=6, 2.4=6, 2.5=6, 2.6=6)

const APSPL_ITEMS_U1_U2 = [
  // ==================== UNIT 1 (37 items) ====================
  // Topic 1.1 Families and Communities (7 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Fragmento de crónica familiar (Guadalajara): "Cada domingo, aunque los primos viven en barrios lejanos, llegan a casa de la abuela Elena antes de las dos. Nadie enciende el televisor porque la sobremesa suele durar hasta el atardecer." ¿Qué revela principalmente este fragmento sobre la reunión dominical?',
    answer: 'La conversación pausada entre generaciones es el eje central',
    distractors: [
      'Los familiares acuden únicamente para mirar partidos televisados juntos',
      'La abuela prohíbe que los primos adultos visiten la casa por la tarde',
      'Las comidas dominicales se despachan rápido para volver a trabajar',
    ],
    rationale: 'El texto destaca que los parientes cruzan la ciudad y mantienen el televisor apagado para conversar durante horas en la sobremesa, mostrando la prioridad del diálogo intergeneracional.',
    wrongReasons: [
      'la crónica afirma explícitamente que nadie enciende el televisor durante la visita familiar.',
      'la abuela recibe con entusiasmo a sus nietos aunque vivan en otros barrios de la ciudad.',
      'la sobremesa se prolonga hasta el atardecer en lugar de terminar apresuradamente.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un ensayo sociológico sobre barrios de Lima, la autora explica que "el compadrazgo convierte a vecinos y amigos cercanos en padrinos con deberes afectivos y educativos hacia los niños." ¿Qué perspectiva cultural ilustra esta práctica?',
    answer: 'La crianza se concibe como responsabilidad compartida por la red comunitaria',
    distractors: [
      'Solo los padres biológicos pueden orientar o aconsejar a un estudiante joven',
      'Los padrinos asumen un papel meramente simbólico sin contacto tras el bautizo',
      'Las familias urbanas evitan construir vínculos de confianza con sus vecinos',
    ],
    rationale: 'El compadrazgo institucionaliza la solidaridad comunitaria al integrar a padrinos de confianza en el acompañamiento moral, afectivo y escolar de la infancia.',
    wrongReasons: [
      'la práctica amplía precisamente el círculo de adultos responsables más allá de los padres biológicos.',
      'el ensayo subraya deberes continuos de afecto y educación en vez de un gesto momentáneo.',
      'el texto señala que amigos y vecinos cercanos se integran formalmente a la red familiar.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En una carta personal desde Bogotá, Sofía escribe: "Ayer reuní a todos mis parientes en el patio para celebrar el grado de mi hermana." ¿A quiénes invitó Sofía exactamente?',
    answer: 'A sus familiares cercanos y lejanos como tíos, primos y abuelos',
    distractors: [
      'Únicamente a su padre y a su madre sin invitar a nadie más',
      'Exclusivamente a los profesores universitarios de su facultad de derecho',
      'Solamente a los vecinos nuevos que acababan de mudarse al edificio',
    ],
    rationale: 'En español, "parientes" es un falso cognado del inglés "parents": designa a toda la familia extensa (tíos, primos, abuelos), mientras que "padres" refiere a papá y mamá.',
    wrongReasons: [
      'esa lectura confunde el falso cognado "parientes" con el sustantivo español "padres".',
      'el vocablo "parientes" señala lazos de familia y no relaciones docentes universitarias.',
      'el término alude a vínculos de parentesco más que a desconocidos recién llegados.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Tabla resumida de encuesta vecinal en Quito (2025): 68% de hogares recibe apoyo regular de abuelos para cuidar niños; 22% usa guarderías municipales; 10% contrata niñeras privadas. ¿Qué conclusión respalda directamente esta tabla?',
    answer: 'La red familiar extensa sigue siendo el principal sostén de cuidado infantil',
    distractors: [
      'La mayoría de las familias quiteñas depende de niñeras privadas remuneradas',
      'Ningún hogar recurre ya a guarderías públicas ofrecidas por el municipio',
      'Los abuelos participan menos en la crianza que los servicios privados pagados',
    ],
    rationale: 'Con un 68% de hogares apoyados por los abuelos frente al 22% en guarderías y 10% con niñeras, los datos confirman el papel predominante de la familia extensa en el cuidado cotidiano.',
    wrongReasons: [
      'las niñeras privadas representan solamente el diez por ciento, la categoría más baja.',
      'el veintidós por ciento de los hogares encuestados sí utiliza guarderías municipales.',
      'la participación de los abuelos supera casi siete veces a la contratación privada.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'Diálogo en una panadería de Sevilla: —Buenos días, doña Pilar, ¿lo de siempre para los nietos? —Sí, Antonio, media docena de magdalenas, que hoy vienen a merendar después del cole. ¿Qué relación reflejan los interlocutores?',
    answer: 'Trato respetuoso y cercanía cotidiana propia del comercio de barrio',
    distractors: [
      'Desconfianza formal entre dos desconocidos que hablan por primera vez',
      'Discusión comercial por un error en el precio de los dulces horneados',
      'Entrevista laboral oficial para contratar a un nuevo panadero nocturno',
    ],
    rationale: 'El uso de "doña Pilar" unido a "¿lo de siempre para los nietos?" combina respeto tradicional hacia una persona mayor con familiaridad comunitaria construida en el barrio.',
    wrongReasons: [
      'el panadero conoce los gustos habituales de doña Pilar y sabe de sus nietos.',
      'el intercambio es cordial y no menciona precios, quejas ni desacuerdos comerciales.',
      'ambos conversan sobre una compra habitual de merienda y no sobre un empleo.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En un artículo de prensa chilena sobre bibliotecas de barrio se lee: "Abrir una sala de lectura junto a la plaza transforma a los padres y abuelos en mediadores cotidianos del gusto por leer." ¿Qué vínculo destaca el autor?',
    answer: 'Los espacios públicos fortalecen el papel educativo compartido de la familia',
    distractors: [
      'Las bibliotecas municipales sustituyen por completo las escuelas primarias locales',
      'Los abuelos prefieren evitar espacios públicos ruidosos junto a las plazas',
      'La lectura infantil solo progresa cuando se practica en aislamiento silencioso',
    ],
    rationale: 'El artículo conecta la infraestructura comunitaria accesible (la biblioteca junto a la plaza) con la participación activa de distintas generaciones en la formación lectora de los niños.',
    wrongReasons: [
      'el texto plantea apoyo comunitario complementario y nunca propone cerrar escuelas.',
      'la cita incluye explícitamente a los abuelos como mediadores activos en ese espacio.',
      'el enfoque celebra la lectura compartida entre generaciones dentro del vecindario.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Correo electrónico de una directora escolar a familias de Montevideo: "Estimadas familias: Les agradecemos su valioso apoyo en la jornada de huertos escolares del próximo sábado." ¿Por qué elige el pronombre "les" y el tono de "Estimadas"?',
    answer: 'Adecúa el registro institucional cortés a una comunicación oficial grupal',
    distractors: [
      'Expresa enojo por la escasa participación de los padres en años anteriores',
      'Emplea una jerga juvenil pensada exclusivamente para estudiantes de primaria',
      'Indica que el mensaje va dirigido en secreto a una sola madre de familia',
    ],
    rationale: 'En el español hispanoamericano y formal, "Estimadas familias" y "les agradecemos" establecen un registro institucional respetuoso apropiado para dirigirse a toda la comunidad escolar.',
    wrongReasons: [
      'el tono es explícitamente agradecido y positivo, sin reproches ni quejas.',
      'las fórmulas empleadas corresponden a correspondencia formal adulta y no a jerga juvenil.',
      'los plurales "Estimadas familias" y "les" confirman un destinatario colectivo amplio.',
    ],
  },

  // Topic 1.2 Family Structure and Roles (6 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Artículo de revista en Madrid: "Desde la ampliación del permiso de paternidad igualitario e intransferible, cada vez más padres pasean carritos por el parque entre semana y asisten a consultas pediátricas." ¿Qué cambio social describe el artículo?',
    answer: 'Mayor implicación cotidiana de los padres en la crianza temprana',
    distractors: [
      'Disminución de consultas médicas pediátricas en los centros públicos urbanos',
      'Rechazo generalizado de los trabajadores varones a tomar licencias legales',
      'Cierre progresivo de parques vecinales durante los días laborables',
    ],
    rationale: 'La noticia vincula directamente el permiso de paternidad igualitario con la presencia activa y visible de los padres en cuidados diarios como paseos y citas médicas.',
    wrongReasons: [
      'el texto indica que los padres asisten más a consultas pediátricas en vez de reducirlas.',
      'la ampliación intransferible impulsó precisamente una mayor adopción entre padres varones.',
      'los parques aparecen llenos de familias entre semana y no cerrados al público.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Testimonio de Camila, ingeniera en Medellín: "En casa de mis abuelos la cocina era territorio exclusivo femenino; hoy mi esposo y yo turnamos las compras, las tareas escolares y las cenas sin pensarlo." ¿Qué concepto sintetiza esta evolución?',
    answer: 'El tránsito generacional hacia la corresponsabilidad doméstica equitativa',
    distractors: [
      'El abandono total de las comidas caseras en favor de restaurantes caros',
      'La prohibición legal de que las abuelas compartan recetas tradicionales',
      'La desaparición de la vida en pareja entre profesionales universitarios',
    ],
    rationale: 'El testimonio contrasta roles rígidos de género del pasado con una distribución compartida y cotidiana de las tareas del hogar y la educación de los hijos.',
    wrongReasons: [
      'la pareja prepara cenas y hace compras en casa en lugar de comer siempre fuera.',
      'Camila simplemente describe un cambio de hábitos y no menciona ninguna prohibición.',
      'ella habla precisamente de su colaboración diaria con su esposo dentro del hogar.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos de encuesta de uso del tiempo (país hispanohablante, 2024): Mujeres dedican 31 horas semanales a trabajo doméstico no remunerado; hombres dedican 16 horas, frente a 9 horas en 2005. ¿Qué interpretación matizada reflejan estas cifras?',
    answer: 'La participación masculina creció, pero persiste una brecha notable',
    distractors: [
      'Los hombres realizan ya más horas domésticas que las mujeres cada semana',
      'La distribución de tareas en el hogar no ha cambiado nada desde 2005',
      'Las mujeres dejaron por completo de asumir responsabilidades domésticas',
    ],
    rationale: 'El salto masculino de 9 a 16 horas muestra un avance real en dos décadas, pero el contraste frente a las 31 horas femeninas evidencia que la desigualdad en el trabajo no remunerado continúa.',
    wrongReasons: [
      'dieciséis horas semanales siguen siendo casi la mitad de las treinta y una horas femeninas.',
      'el aumento de nueve a dieciséis horas contradice la idea de inmovilidad total.',
      'las mujeres continúan asumiendo la mayor carga de horas domésticas registradas.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En una entrevista radial en San José, un padre comenta: "Al principio me costó soltar el orgullo, pero aprender a peinar a mi hija y organizar sus meriendas me acercó a ella como nunca." ¿Qué tono predomina en sus palabras?',
    answer: 'Reflexivo, sincero y afectuoso sobre su crecimiento como padre',
    distractors: [
      'Sarcástico y resentido hacia las obligaciones cotidianas de la paternidad',
      'Indiferente y distante frente a las necesidades escolares de su hija',
      'Autoritario y nostálgico de las reglas familiares estrictas del pasado',
    ],
    rationale: 'Reconocer su dificultad inicial ("me costó soltar el orgullo") y celebrar la cercanía ganada transmite honestidad emocional y afecto genuino hacia la crianza compartida.',
    wrongReasons: [
      'el hablante expresa gratitud y cercanía en lugar de ironía o resentimiento.',
      'sus acciones concretas (peinar, preparar meriendas) prueban implicación atenta.',
      'el padre valora haber superado viejas rigideces en lugar de defenderlas.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota de boletín comunitario en Buenos Aires: "Las familias monoparentales encabezadas por madres o padres solos acceden desde marzo a horarios ampliados en comedores y talleres deportivos." ¿A quién beneficia directamente esta medida?',
    answer: 'A hogares sostenidos por un solo progenitor con hijos a cargo',
    distractors: [
      'Exclusivamente a parejas jubiladas sin hijos ni nietos en la ciudad',
      'Únicamente a empresas deportivas privadas que cobran cuotas altas',
      'Solamente a escuelas internacionales cerradas durante el mes de marzo',
    ],
    rationale: 'El término "familias monoparentales" designa hogares donde una sola madre o un solo padre asume la crianza, quienes reciben respaldo práctico mediante horarios extendidos.',
    wrongReasons: [
      'la medida especifica hogares con hijos encabezados por una madre o padre solo.',
      'se trata de un programa comunitario de apoyo familiar y no de subsidios privados.',
      'el boletín anuncia la apertura de beneficios en marzo y no el cierre de planteles.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En una novela contemporánea ambientada en Oaxaca, el hijo menor decide estudiar enfermería aunque su padre esperaba que heredara el taller mecánico; finalmente el padre le regala su primer estetoscopio. ¿Qué evolución refleja este desenlace?',
    answer: 'El respeto a la vocación individual por encima de expectativas tradicionales',
    distractors: [
      'La ruptura definitiva del vínculo familiar por desacuerdos profesionales',
      'El desprecio absoluto del hijo hacia el oficio manual de su padre',
      'La obligación de abandonar los estudios médicos para reparar automóviles',
    ],
    rationale: 'El gesto simbólico de regalar el estetoscopio muestra cómo el afecto familiar y la apertura generacional permiten respaldar nuevas trayectorias profesionales sin romper la armonía.',
    wrongReasons: [
      'el obsequio confirma reconciliación y apoyo mutuo en vez de ruptura familiar.',
      'el relato no muestra desprecio sino una diferencia legítima de vocación personal.',
      'el padre respalda el ingreso a enfermería en lugar de imponer el taller mecánico.',
    ],
  },

  // Topic 1.3 Customs, Values, and Traditions (6 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Guía cultural de Pátzcuaro, Michoacán: "Las familias decoran los altares con flor de cempasúchil, velas y los platillos favoritos de sus difuntos para darles la bienvenida cada noviembre." ¿Qué perspectiva cultural expresa esta tradición?',
    answer: 'La muerte se integra con gratitud y hospitalidad en la memoria familiar',
    distractors: [
      'Los ancestros son vistos como amenazas que deben ahuyentarse con miedo',
      'La festividad prohíbe compartir música o alimentos en torno a las tumbas',
      'La costumbre nació como imitación comercial reciente de desfiles extranjeros',
    ],
    rationale: 'Preparar velas, flores luminosas y platillos preferidos expresa hospitalidad simbólica y continuidad afectiva hacia los seres queridos fallecidos, eje del Día de los Muertos.',
    wrongReasons: [
      'la ofrenda invita y recibe con cariño a los difuntos en lugar de rechazarlos por temor.',
      'la comida y las velas forman parte central de la convivencia afectiva de la fecha.',
      'la celebración hunde sus raíces en tradiciones mesoamericanas y sincréticas centenarias.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'Crónica andina (Cusco, Perú): "Cuando una familia necesita techar su vivienda, los vecinos acuden en minga con herramientas y chicha; semanas después, la misma familia retribuye ayudando en la cosecha ajena." ¿En qué principio se apoya la minga?',
    answer: 'En la reciprocidad solidaria entre vecinos para el bien común',
    distractors: [
      'En contratos bancarios con altos intereses mensuales por cada jornada',
      'En la competencia individual para impedir que los vecinos prosperen',
      'En sanciones municipales contra quienes comparten herramientas agrícolas',
    ],
    rationale: 'La crónica describe un ciclo recíproco de ayuda mutua (hoy techar una casa, luego apoyar una cosecha), núcleo del principio andino del ayni y la minga comunitaria.',
    wrongReasons: [
      'el intercambio se basa en apoyo mutuo vecinal y no en préstamos financieros con interés.',
      'la cooperación colectiva busca el bienestar compartido y no la rivalidad individual.',
      'el relato celebra la colaboración libre de los vecinos sin mencionar multas estatales.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Invitación comunitaria (Valencia, España): "¡Ven a descubrir el arte efímero de las Fallas! Durante cuatro días, cada barrio exhibe esculturas satíricas antes de la emotiva cremà." ¿Qué significa la expresión "arte efímero" en este contexto?',
    answer: 'Obras creadas para disfrutarse brevemente antes de arder en la celebración',
    distractors: [
      'Monumentos de granito diseñados para permanecer intactos durante siglos',
      'Pinturas digitales guardadas bajo llave en bóvedas museísticas privadas',
      'Artesanías defectuosas descartadas por falta de talento de los escultores',
    ],
    rationale: 'El adjetivo "efímero" significa pasajero o de corta duración; en las Fallas, monumentos meticulosos se exhiben brevemente y culminan en el fuego ritual de la cremà.',
    wrongReasons: [
      'lo efímero se opone exactamente a monumentos permanentes de piedra o granito.',
      'las fallas se exponen al aire libre en las calles del barrio y no en bóvedas cerradas.',
      'las esculturas requieren meses de maestría artesanal y se queman por tradición festiva.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dos comentarios sobre fiestas patronales: Persona A: "Traen ingresos vitales a artesanos y cocineras locales." Persona B: "Si no gestionamos los residuos y el ruido, agotamos la convivencia vecinal." ¿Qué síntesis integra mejor ambas posturas?',
    answer: 'Fomentar celebraciones tradicionales incorporando planes ambientales y horarios claros',
    distractors: [
      'Cancelar definitivamente toda festividad cultural en pueblos y ciudades',
      'Ignorar por completo el manejo de basura para maximizar ganancias rápidas',
      'Prohibir que cocineras y artesanos locales vendan productos en la plaza',
    ],
    rationale: 'Integrar ambas perspectivas permite conservar el impulso económico y cultural de las fiestas tradicionales mientras se protege la limpieza y el descanso vecinal mediante buena gestión.',
    wrongReasons: [
      'cancelar las fiestas eliminaría los ingresos y el patrimonio valorados por la Persona A.',
      'desatender residuos y ruido pasaría por alto la preocupación legítima de la Persona B.',
      'excluir a los productores locales contradice directamente el beneficio comunitario citado.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En una entrevista, una joven mexicana comenta que eligió celebrar sus quince años organizando un viaje cultural con sus abuelos en vez de una gran recepción tradicional. ¿Qué tendencia cultural ilustra su decisión?',
    answer: 'La reinterpretación personal de ritos tradicionales preservando el vínculo familiar',
    distractors: [
      'El rechazo total a cualquier convivencia con generaciones mayores de la familia',
      'La desaparición legal de las celebraciones de quinceañera en América Latina',
      'La obligatoriedad de gastar sumas elevadas en salones de baile formales',
    ],
    rationale: 'Muchos jóvenes adaptan tradiciones como la quinceañera a sus intereses actuales —viajes o proyectos— manteniendo vivo el propósito central de honrar la transición junto a la familia.',
    wrongReasons: [
      'la joven incluye precisamente a sus abuelos como protagonistas centrales del viaje.',
      'el relato habla de una elección familiar libre y no de ninguna prohibición legal.',
      'su decisión demuestra flexibilidad frente al formato tradicional de salón de fiestas.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SPL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En un cuento costarricense, la anfitriona recibe a un invitado diciendo: "Pase adelante, siéntese que esta es su casa." ¿Qué función comunicativa cumple la frase "esta es su casa"?',
    answer: 'Expresar hospitalidad cálida haciendo que el visitante se sienta bienvenido',
    distractors: [
      'Transferir legalmente la escritura de propiedad de la vivienda al huésped',
      'Pedir con impaciencia al visitante que abandone la sala cuanto antes',
      'Indicar que el huésped debe pagar un alquiler diario por sentarse allí',
    ],
    rationale: '"Esta es su casa" es una fórmula idiomática panhispánica de cortesía y hospitalidad que transmite confianza y acogida afectuosa, nunca una transacción jurídica literal.',
    wrongReasons: [
      'interpretar la expresión como cesión legal ignora su carácter idiomático de cortesía.',
      'el gesto invita a pasar y sentarse con calidez, justo lo contrario de expulsar a alguien.',
      'la hospitalidad familiar descrita es gratuita y afectuosa, no un trato comercial.',
    ],
  },

  // Topic 1.4 Education and Youth in Communities (6 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Aviso en la cartelera de un instituto de Santiago de Chile: "Se invita a estudiantes de secundaria a asistir al colegio el sábado para restaurar los bancos del patio y sembrar árboles nativos." ¿Qué deben hacer los interesados?',
    answer: 'Acudir a la escuela el sábado para colaborar en mejoras comunitarias',
    distractors: [
      'Enviar una solicitud de admisión a una universidad extranjera por correo',
      'Ayudar a los directivos a redactar los exámenes de matemáticas del lunes',
      'Pagar una matrícula extraordinaria para obtener libros de biología nuevos',
    ],
    rationale: 'Evitando los falsos cognados "asistir" (acudir) y "colegio" (escuela), el anuncio convoca a los estudiantes a presentarse en su escuela para participar en una jornada ecológica.',
    wrongReasons: [
      'esa interpretación cae en el falso cognado de traducir "colegio" como universidad.',
      'la jornada consiste en restaurar bancos y sembrar árboles, no en preparar pruebas.',
      'el aviso describe una actividad voluntaria y no menciona cuotas ni compra de libros.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Informe educativo (Buenos Aires): "Mediante el aprendizaje-servicio, alumnos de biología analizan la calidad del agua de un arroyo barrial y presentan recomendaciones prácticas al municipio." ¿Qué distingue a esta metodología?',
    answer: 'Integra contenidos curriculares rigurosos con servicio útil para el vecindario',
    distractors: [
      'Sustituye las clases de ciencias por tareas recreativas sin evaluación académica',
      'Aísla el aprendizaje escolar dentro del aula lejos de problemas reales locales',
      'Prohíbe que los estudiantes compartan sus hallazgos con autoridades locales',
    ],
    rationale: 'El aprendizaje-servicio une la formación científica rigurosa (análisis de agua) con la participación ciudadana activa orientada a resolver una necesidad concreta del entorno.',
    wrongReasons: [
      'el proyecto aplica conocimientos formales de biología en vez de eliminar el rigor escolar.',
      'la actividad saca precisamente el saber científico al arroyo y al diálogo municipal.',
      'los estudiantes presentan formalmente sus recomendaciones prácticas al municipio.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL4', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Resumen de datos escolares rurales (región andina): tras habilitar transporte escolar gratuito y almuerzos calientes, la asistencia secundaria subió de 71% a 92% en tres años. ¿Qué factor explica mejor este avance?',
    answer: 'Reducir barreras logísticas y nutricionales facilita la permanencia estudiantil',
    distractors: [
      'Los jóvenes rurales carecían antes de interés por terminar sus estudios',
      'El aumento se debió únicamente a eliminar todas las tareas escolares escritas',
      'Las escuelas urbanas cerraron y obligaron a los estudiantes a mudarse al campo',
    ],
    rationale: 'Al atender dos obstáculos materiales concretos —distancia de traslado y alimentación diaria—, el programa permitió que un veintiún por ciento más de jóvenes asistiera regularmente.',
    wrongReasons: [
      'el fuerte salto de asistencia demuestra alto interés una vez removidas las barreras materiales.',
      'el informe atribuye la mejora al transporte y los almuerzos, no a cambios en tareas.',
      'los datos corresponden a estudiantes de la propia región rural sin migración forzada.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Diálogo entre compañeros en Puebla: —¿Qué carrera piensas estudiar al salir de la preparatoria? —Todavía dudo entre arquitectura y veterinaria. ¿Qué significa "carrera" en esta conversación?',
    answer: 'La profesión o programa de estudios universitarios elegido',
    distractors: [
      'Una competencia deportiva de velocidad alrededor de la pista escolar',
      'Una autopista interurbana recién pavimentada cerca del campus',
      'Una excursión breve de fin de semana organizada por el club de lectura',
    ],
    rationale: 'En el ámbito educativo hispanohablante, "estudiar una carrera" equivale a cursar una licenciatura o grado universitario orientado a una profesión como arquitectura o veterinaria.',
    wrongReasons: [
      'aunque "carrera" puede significar competición atlética, el contexto alude a estudios superiores.',
      'la palabra "carretera" designa una autopista, no el sustantivo "carrera" en este diálogo.',
      'arquitectura y veterinaria son profesiones universitarias y no paseos recreativos.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL2', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Editorial estudiantil (Valencia): "Las casas de la cultura municipales ofrecen talleres gratuitos de teatro, ajedrez y guitarra que igualan oportunidades para jóvenes cuyas familias no pueden costear academias privadas." ¿Cuál es la tesis principal?',
    answer: 'Los centros culturales públicos democratizan el desarrollo creativo juvenil',
    distractors: [
      'Las academias privadas deben prohibirse en todos los barrios de la ciudad',
      'Los talleres extracurriculares distraen a los adolescentes de sus notas escolares',
      'Únicamente el ajedrez aporta beneficios cognitivos reales a los estudiantes',
    ],
    rationale: 'El editorial defiende el financiamiento de centros públicos gratuitos porque garantizan que el talento artístico y recreativo juvenil no dependa del ingreso económico familiar.',
    wrongReasons: [
      'el texto elogia la oferta pública gratuita sin pedir el cierre de academias privadas.',
      'la postura presenta los talleres como complemento formativo valioso y no como distracción.',
      'el autor enumera teatro, ajedrez y guitarra por igual como opciones enriquecedoras.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'Entrevista a una mentora universitaria en Lima: "Cuando un estudiante es el primero de su familia en ingresar a la universidad, las tutorías entre pares reducen el temor a pedir ayuda académica." ¿Qué aporte destaca la mentora?',
    answer: 'El acompañamiento entre compañeros brinda confianza para navegar la universidad',
    distractors: [
      'Los estudiantes de primera generación rinden mejor sin ningún apoyo docente',
      'Las tutorías reemplazan las clases magistrales y los laboratorios oficiales',
      'El único obstáculo universitario es la distancia hasta la biblioteca central',
    ],
    rationale: 'La mentora señala que contar con pares con experiencia hace más accesible el entorno universitario y anima a los recién llegados a buscar orientación oportuna.',
    wrongReasons: [
      'la cita enfatiza justamente cuánto beneficia el apoyo guiado a quienes llegan primero.',
      'las tutorías acompañan y orientan sin sustituir las asignaturas regulares.',
      'el foco de la entrevista es la confianza académica y no la ubicación de la biblioteca.',
    ],
  },

  // Topic 1.5 Citizenship, Belonging, and Social Networks (6 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Noticia local (Córdoba, Argentina): "Más de cien vecinos votaron en el presupuesto participativo juvenil para iluminar senderos peatonales y renovar canchas comunitarias." ¿Qué permite el presupuesto participativo descrito?',
    answer: 'Que los ciudadanos decidan directamente en qué mejoras locales invertir fondos',
    distractors: [
      'Que empresas extranjeras administren en secreto los impuestos del municipio',
      'Que únicamente los concejales mayores de cincuenta años propongan obras',
      'Que se eliminen las zonas deportivas para construir estacionamientos privados',
    ],
    rationale: 'El presupuesto participativo es un mecanismo democrático directo en el cual los propios vecinos —incluidos jóvenes— eligen proyectos concretos financiados con recursos municipales.',
    wrongReasons: [
      'la decisión recae públicamente en los vecinos locales y no en gestores secretos externos.',
      'la noticia especifica que se trata de un presupuesto participativo juvenil abierto.',
      'los votantes eligieron precisamente renovar canchas e iluminar caminos peatonales.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un pódcast comunitario de San Juan, Puerto Rico, una voluntaria comenta: "Tras el huracán, fueron las redes vecinales y las cocinas solidarias las que primero aseguraron agua y apoyo a los ancianos." ¿Qué valor cívico resalta?',
    answer: 'La organización solidaria de base como pilar de resiliencia comunitaria',
    distractors: [
      'La inutilidad de coordinar ayuda entre vecinos durante emergencias climáticas',
      'La preferencia de los ancianos por aislarse sin comunicarse con su barrio',
      'La sustitución permanente de los hospitales por comedores comunitarios',
    ],
    rationale: 'La experiencia destaca cómo la confianza vecinal y la acción autogestionada responden con rapidez ante emergencias protegiendo especialmente a las personas más vulnerables.',
    wrongReasons: [
      'la cita prueba la eficacia inmediata de la coordinación solidaria entre vecinos.',
      'el relato destaca el apoyo cercano hacia los mayores en lugar de su aislamiento.',
      'las cocinas solidarias brindan alimento y apoyo básico sin pretender sustituir hospitales.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Mensaje de bienvenida en un club deportivo de Bilbao: "Aquí no importa de dónde vengas ni cuánto corras; quien respeta las reglas y anima al equipo ya forma parte de esta cuadrilla." ¿Qué matiz aporta la palabra "cuadrilla"?',
    answer: 'Un grupo cercano de amigos unidos por compañerismo y pertenencia',
    distractors: [
      'Un tribunal disciplinario encargado de imponer multas a los corredores lentos',
      'Una empresa internacional dedicada a vender camisetas deportivas caras',
      'Un reglamento estricto que excluye a nuevos residentes de la ciudad',
    ],
    rationale: 'En el País Vasco y varias regiones de España, "cuadrilla" designa afectuosamente a la pandilla o grupo estable de amigos unidos por la lealtad y la vida social compartida.',
    wrongReasons: [
      'el mensaje promueve inclusión y aliento mutuo en lugar de castigos competitivos.',
      'el contexto es un club comunitario de compañerismo y no un negocio textil.',
      'la frase "no importa de dónde vengas" subraya expresamente la bienvenida abierta.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Estudio sobre voluntariado juvenil en España y México: los jóvenes que participan en asociaciones locales reportan mayor confianza cívica (+24%) y menor sensación de soledad (-19%). ¿Qué inferencia respalda el estudio?',
    answer: 'El compromiso comunitario fortalece a la vez la democracia y el bienestar personal',
    distractors: [
      'El voluntariado eleva el aislamiento emocional al restar tiempo frente a pantallas',
      'Solo quienes confían plenamente en el gobierno deciden participar en su barrio',
      'Las asociaciones locales perjudican el rendimiento académico de los participantes',
    ],
    rationale: 'Los dos indicadores combinados —más confianza cívica y menos soledad— muestran beneficios simultáneos tanto para la cohesión democrática como para la salud emocional juvenil.',
    wrongReasons: [
      'la cifra de menos diecinueve por ciento indica reducción, no aumento, de la soledad.',
      'el estudio vincula la participación con mayor confianza, sin exigir confianza previa absoluta.',
      'el resumen no reporta ningún impacto negativo sobre las calificaciones escolares.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Anuncio de asociación vecinal (Bogotá): "Este domingo realizaremos una jornada de trueque de libros y reparación gratuita de bicicletas en el parque central. ¡Trae lo que ya no uses!" ¿Cuál es el propósito del evento?',
    answer: 'Fomentar el intercambio solidario y la reutilización entre vecinos',
    distractors: [
      'Subastar libros antiguos al mejor postor para financiar una autopista',
      'Vender bicicletas nuevas importadas con descuento exclusivo para socios',
      'Recoger firmas para prohibir el ciclismo recreativo dentro del parque',
    ],
    rationale: 'Un "trueque" consiste en intercambiar bienes sin dinero y la reparación gratuita promueve el cuidado comunitario y la reutilización colaborativa en el espacio público.',
    wrongReasons: [
      'el trueque es intercambio sin dinero y el anuncio no habla de subastas ni autopistas.',
      'el evento repara bicicletas existentes de forma gratuita en vez de vender modelos nuevos.',
      'la jornada apoya abiertamente el uso comunitario de la bicicleta en el parque.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una estudiante inmigrante en Madrid escribe en el periódico escolar: "El coro del instituto fue el primer lugar donde dejé de sentirme visitante y empecé a sentir que esta ciudad también era mía." ¿Qué papel desempeñó el coro?',
    answer: 'Actuó como puente de integración cultural y sentido de pertenencia',
    distractors: [
      'Exigió que la estudiante olvidara el acento y la música de su país natal',
      'La aisló de sus compañeros al limitar los ensayos a estudiantes locales',
      'Sirvió exclusivamente para obtener créditos obligatorios de matemáticas',
    ],
    rationale: 'La experiencia muestra cómo las actividades artísticas compartidas crean vínculos afectivos horizontales que ayudan a los recién llegados a integrarse en su nueva comunidad.',
    wrongReasons: [
      'el testimonio celebra la acogida inclusiva y no menciona renuncia a sus raíces.',
      'el coro fue justamente el espacio que la conectó con compañeros y con la ciudad.',
      'la participación coral responde a convivencia artística y pertenencia, no a matemáticas.',
    ],
  },

  // Topic 1.6 Changing Families Across Generations (6 items)
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reportaje en Salamanca: "El programa Convive une a estudiantes universitarios con adultos mayores que viven solos: los jóvenes no pagan alquiler y a cambio comparten cenas, charlas y recados." ¿Qué busca principalmente este programa?',
    answer: 'Combatir la soledad de los mayores y facilitar alojamiento estudiantil',
    distractors: [
      'Construir residencias universitarias lujosas fuera del casco urbano',
      'Contratar enfermeros profesionales con salarios altos durante la noche',
      'Trasladar a los adultos mayores a dormitorios estudiantiles compartidos',
    ],
    rationale: 'La vivienda intergeneracional atiende dos necesidades contemporáneas complementarias: ofrece compañía cotidiana a ancianos solos y reduce el gasto de vivienda de los jóvenes.',
    wrongReasons: [
      'el programa aprovecha viviendas existentes de mayores en vez de edificar residencias.',
      'los estudiantes aportan compañía y recados cotidianos, no atención clínica profesional.',
      'son los jóvenes quienes se mudan a casa de los mayores y no al revés.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista con una madre salvadoreña en Houston y su madre en Santa Ana: "Todos los domingos cocinamos la misma receta de pupusas por videollamada para que los nietos escuchen la voz de su abuela." ¿Qué fenómeno ilustra esta escena?',
    answer: 'La preservación afectiva y cultural dentro de familias transnacionales',
    distractors: [
      'La pérdida inevitable de tradiciones culinarias tras emigrar al exterior',
      'La resistencia de los adultos mayores a utilizar cualquier herramienta digital',
      'La prohibición de hablar español con niños nacidos fuera de Centroamérica',
    ],
    rationale: 'Las familias transnacionales aprovechan la tecnología cotidiana para sostener rituales compartidos —cocina, idioma y afecto— pese a vivir separadas por fronteras internacionales.',
    wrongReasons: [
      'la escena prueba justo lo contrario: la continuidad activa de la receta y el idioma.',
      'la abuela participa cada domingo mediante videollamada con entusiasmo.',
      'la madre busca precisamente que los nietos escuchen y practiquen el español familiar.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparativa demográfica resumida: en 1975 el promedio de hijos por mujer en España era 2,8; en 2024 cayó a 1,12, mientras la esperanza de vida superó los 83 años. ¿Qué desafío de política pública deriva directamente de estos datos?',
    answer: 'Sostener pensiones, cuidados de mayores y apoyos a la crianza joven',
    distractors: [
      'Ampliar urgentemente escuelas primarias ante una explosión de natalidad',
      'Reducir los servicios geriátricos porque disminuye la población mayor',
      'Restringir los permisos de maternidad y guarderías públicas asequibles',
    ],
    rationale: 'La combinación de baja natalidad y longevidad creciente acelera el envejecimiento poblacional, exigiendo equilibrio financiero para cuidados mayores junto a apoyos para familias jóvenes.',
    wrongReasons: [
      'una tasa de 1,12 hijos indica descenso de nacimientos y no una explosión infantil.',
      'superar los 83 años de esperanza de vida incrementa la demanda de atención geriátrica.',
      'recortar apoyos a la crianza dificultaría aún más que los jóvenes formen familias.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un foro juvenil, Diego comenta: "Mi abuelo dice que antes todo era más sencillo sin celulares, aunque ayer me pidió ayuda para enviar fotos del huerto al grupo familiar." ¿Qué tono emplea Diego?',
    answer: 'Afectuoso y ligeramente humorístico ante la contradicción cotidiana del abuelo',
    distractors: [
      'Hostil y despectivo hacia las costumbres rurales de sus antepasados',
      'Solemnemente trágico por la incapacidad de comunicarse con su familia',
      'Puramente técnico e impersonal como un manual de telefonía móvil',
    ],
    rationale: 'Al contrastar con cariño la crítica nostálgica del abuelo con su entusiasmo por compartir fotos en el grupo familiar, Diego muestra humor cercano y ternura intergeneracional.',
    wrongReasons: [
      'Diego ayuda con afecto a su abuelo sin expresar desprecio ni hostilidad.',
      'el tono es ligero y cotidiano, lejos de una lamentación trágica.',
      'se trata de una anécdota familiar personal y no de un texto técnico neutro.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Artículo económico sobre Centroamérica: "Las remesas enviadas por familiares en el extranjero financian en numerosos hogares el techo escolar, medicamentos y pequeños comercios locales." ¿Cuál es el impacto señalado de las remesas?',
    answer: 'Sostienen necesidades básicas educativas, sanitarias y microeconómicas',
    distractors: [
      'Se destinan exclusivamente a adquirir artículos de lujo importados',
      'Eliminan por completo la necesidad de escuelas y clínicas públicas',
      'Se envían únicamente desde municipios rurales hacia bancos europeos',
    ],
    rationale: 'El artículo explica que las transferencias solidarias de migrantes contribuyen directamente a gastos esenciales de educación, salud y emprendimientos familiares locales.',
    wrongReasons: [
      'el texto menciona gastos básicos esenciales y comercio local, no bienes suntuarios.',
      'las remesas apoyan a las familias sin sustituir los servicios públicos estatales.',
      'el flujo descrito procede de familiares emigrados hacia sus hogares de origen.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un taller comunitario en Montevideo reúne a adolescentes para grabar entrevistas de historia oral con sus abuelos y subirlas al archivo municipal. ¿Qué doble beneficio persigue el proyecto?',
    answer: 'Preservar la memoria comunitaria y estrechar el diálogo entre edades',
    distractors: [
      'Sustituir los libros de historia nacionales por grabaciones sin verificar',
      'Enseñar a los adolescentes a evitar conversaciones largas con ancianos',
      'Vender historias privadas familiares a cadenas comerciales de televisión',
    ],
    rationale: 'Registrar testimonios orales valoriza la experiencia vital de los mayores para el archivo público mientras fortalece la escucha y la empatía intergeneracional de los jóvenes.',
    wrongReasons: [
      'los archivos de historia oral enriquecen las fuentes locales en lugar de borrar libros.',
      'el taller fomenta exactamente la escucha atenta y el diálogo prolongado con abuelos.',
      'las grabaciones se destinan a un archivo municipal público y no a fines comerciales.',
    ],
  },

  // ==================== UNIT 2 (37 items) ====================
  // Topic 2.1 Personal and Public Identities (7 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Carta de presentación estudiantil (Lima): "Como voluntaria bilingüe y estudiante de arquitectura, busco aportar mi sensibilidad cultural al proyecto de señalización inclusiva del museo." ¿Cuál es el propósito principal de esta frase?',
    answer: 'Destacar competencias personales relevantes para un rol público concreto',
    distractors: [
      'Criticar la gestión anterior del museo por errores de diseño interior',
      'Solicitar un préstamo bancario personal para abrir un estudio privado',
      'Contar anécdotas informales de vacaciones dirigidas a amigos cercanos',
    ],
    rationale: 'La remitente vincula deliberadamente su identidad lingüística y formación académica con la misión específica del museo, recurso propio de una presentación profesional formal.',
    wrongReasons: [
      'la oración adopta un tono constructivo de colaboración sin formular críticas.',
      'el objetivo es sumarse a un proyecto museístico y no tramitar un crédito.',
      'el vocabulario y el registro corresponden a una postulación pública formal.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Ensayo breve sobre los apellidos en el mundo hispano: "Conservar tanto el apellido paterno como el materno inscribe en el nombre propio la continuidad visible de ambas ramas familiares." ¿Qué valor cultural refleja esta costumbre?',
    answer: 'El reconocimiento explícito del linaje materno y paterno en la identidad legal',
    distractors: [
      'La obligación de abandonar el apellido materno al contraer matrimonio',
      'La prohibición legal de elegir el orden de los apellidos en cualquier país',
      'La preferencia por ocultar los orígenes familiares en documentos oficiales',
    ],
    rationale: 'El sistema hispano de doble apellido visibiliza legal y socialmente ambas líneas familiares a lo largo de la vida, reforzando la memoria genealógica dentro de la identidad pública.',
    wrongReasons: [
      'las mujeres y los hijos conservan tradicionalmente su apellido materno tras casarse.',
      'países como España, México y Argentina permiten incluso acordar el orden de apellidos.',
      'mantener ambos apellidos hace visible la herencia familiar en vez de ocultarla.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Un estudiante escribe al alcalde de su ciudad: "Estimado Sr. Alcalde: Le escribo para solicitar su apoyo... Espero que tú puedas venir pronto." ¿Qué fallo pragmático debe corregir antes de enviar el correo?',
    answer: 'La ruptura de registro al cambiar bruscamente de "usted" a "tú"',
    distractors: [
      'El uso innecesario de un saludo cortés al principio de la carta formal',
      'El haber expresado con claridad el motivo de su solicitud ciudadana',
      'El haber utilizado la palabra "apoyo" en una comunicación municipal',
    ],
    rationale: 'En la correspondencia formal en español —incluido el FRQ 1 del examen AP— es indispensable mantener coherencia absoluta con "usted" ("Espero que usted pueda asistir") de principio a fin.',
    wrongReasons: [
      'el saludo "Estimado Sr. Alcalde" es completamente apropiado para una autoridad pública.',
      'exponer el propósito desde el inicio constituye una buena práctica comunicativa.',
      'el sustantivo "apoyo" es estándar y correcto en cartas institucionales.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dos testimonios juveniles: Voz 1: "Mi identidad pública como atleta exige disciplina visible." Voz 2: "Fuera de la cancha necesito espacios privados donde equivocarme sin cámaras." ¿Qué tensión refleja el conjunto?',
    answer: 'El equilibrio entre las expectativas públicas y la autenticidad privada',
    distractors: [
      'El deseo de abandonar el deporte para convertirse en periodista televisivo',
      'La imposibilidad de practicar deportes respetando normas de entrenamiento',
      'La convicción de que toda la vida privada debe transmitirse en directo',
    ],
    rationale: 'Ambas voces ilustran la frontera entre la imagen pública cuidada y el derecho personal a un espacio íntimo donde crecer y cometer errores sin escrutinio constante.',
    wrongReasons: [
      'ninguna de las voces propone dejar el deporte ni dedicarse al periodismo.',
      'la Voz 1 valora precisamente la disciplina deportiva dentro de la cancha.',
      'la Voz 2 defiende justo lo opuesto: preservar privacidad lejos de las cámaras.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: 'Artículo biográfico: "Al mudarse de Caracas a Madrid, el chef Andrés conservó sus arepas familiares y sumó ingredientes mediterráneos, creando una cocina que refleja sus dos hogares." ¿Cómo define el artículo su identidad?',
    answer: 'Como una síntesis dinámica que integra raíces previas y nuevas vivencias',
    distractors: [
      'Como una renuncia completa a la gastronomía venezolana de su infancia',
      'Como una negativa inflexible a probar productos frescos de su nueva ciudad',
      'Como una identidad estática que nunca cambia tras vivir en otro país',
    ],
    rationale: 'Combinar arepas tradicionales con ingredientes mediterráneos simboliza una identidad abierta y evolutiva que suma experiencias sin borrar el origen cultural.',
    wrongReasons: [
      'el chef conserva explícitamente sus arepas familiares como base de su propuesta.',
      'él incorpora deliberadamente ingredientes locales mediterráneos en sus platos.',
      'la fusión descrita demuestra transformación creativa más que rigidez estática.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un taller de orientación vocacional en Bogotá, la consejera dice: "Tu profesión forma parte de tu identidad pública, pero nunca agota quién eres como persona y ciudadano." ¿Qué idea central transmite?',
    answer: 'La identidad humana abarca dimensiones afectivas y cívicas más allá del empleo',
    distractors: [
      'Elegir una carrera universitaria carece de importancia para la vida adulta',
      'El trabajo remunerado debe ser la única fuente de autoestima personal',
      'Los ciudadanos deben ocultar su oficio cuando participan en su comunidad',
    ],
    rationale: 'La consejera invita a los jóvenes a valorar su vocación sin reducir su dignidad ni su identidad integral exclusivamente al título o puesto laboral.',
    wrongReasons: [
      'ella reconoce que la profesión sí forma parte relevante de la identidad pública.',
      'su mensaje advierte precisamente contra medir todo el valor personal solo por el empleo.',
      'la frase fomenta amplitud personal y no secretismo sobre la ocupación laboral.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En una entrevista, una escritora chilena afirma: "Escribo bajo mi propio nombre porque ocultar mi firma sería borrar a las mujeres que me precedieron." ¿Qué efecto logra la metáfora "borrar a las mujeres"?',
    answer: 'Subraya que la visibilidad personal honra también una genealogía colectiva',
    distractors: [
      'Acusa a las imprentas actuales de perder manuscritos por descuido técnico',
      'Recomienda que las autoras jóvenes utilicen seudónimos masculinos siempre',
      'Sugiere que la literatura anterior al siglo XXI carece de valor histórico',
    ],
    rationale: 'La metáfora conecta su firma pública individual con la memoria histórica de escritoras anteriores que lucharon por ser reconocidas con nombre propio.',
    wrongReasons: [
      'el verbo "borrar" tiene sentido simbólico e histórico, no de fallo de imprenta.',
      'la escritora defiende exactamente lo contrario: firmar abiertamente con su nombre.',
      'su declaración honra con gratitud el legado de las mujeres que la precedieron.',
    ],
  },

  // Topic 2.2 Language, Dialect, and Cultural Heritage (6 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Infografía lingüística del Instituto Cervantes: "Un mismo vehículo urbano se llama autobús en España, camión en México, guagua en Puerto Rico y colectivo en Argentina; todos pertenecen al español correcto." ¿Qué principio ilustra?',
    answer: 'La riqueza léxica policéntrica y legítima del español panhispánico',
    distractors: [
      'La necesidad de prohibir regionalismos para que los viajeros se entiendan',
      'La superioridad gramatical de un único país sobre veinte naciones hermanas',
      'La separación del español en cuatro idiomas mutuamente incomprensibles',
    ],
    rationale: 'Las academias de la lengua validan los sinónimos regionales cultos como muestra de vitalidad compartida dentro de una sola lengua policéntrica y mutuamente inteligible.',
    wrongReasons: [
      'la infografía celebra la validez de todas las variantes en lugar de prohibirlas.',
      'el texto declara explícitamente que los cuatro términos son igualmente correctos.',
      'diferencias de vocabulario cotidiano no impiden la comprensión panhispánica.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Artículo etimológico: "Vocablos cotidianos como almohada, ojalá y ajedrez llegaron al español tras ocho siglos de convivencia árabe en la península ibérica, mientras chocolate, aguacate y papa provienen del náhuatl y del quechua." ¿Qué demuestra este hecho?',
    answer: 'El vocabulario español refleja siglos de contacto histórico multicultural',
    distractors: [
      'El español moderno procede exclusivamente del latín sin aportes externos',
      'Las lenguas indígenas americanas no dejaron ninguna huella en el español',
      'Los diccionarios oficiales rechazan palabras con raíces árabes o quechuas',
    ],
    rationale: 'La presencia cotidiana de arabismos e indigenismos demuestra que el español se construyó históricamente mediante intercambios profundos con culturas mediterráneas y americanas.',
    wrongReasons: [
      'los ejemplos citados demuestran aportes directos del árabe, el náhuatl y el quechua.',
      'palabras universales como chocolate, aguacate y papa son de origen indígena americano.',
      'todos esos vocablos figuran plenamente integrados en el diccionario panhispánico.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Diálogo en una librería de Buenos Aires: —Disculpá, ¿vos tenés la nueva edición de cuentos de Cortázar? —Sí, pasá por acá que te la muestro enseguida. ¿Cómo debe clasificarse el uso de "vos tenés" y "pasá"?',
    answer: 'Voseo rioplatense estándar y cotidiano en Argentina y Uruguay',
    distractors: [
      'Error ortográfico grave impropio de hablantes nativos alfabetizados',
      'Tratamiento ultraceremonial reservado únicamente para discursos jurídicos',
      'Préstamo reciente del inglés estadounidense adoptado en redes sociales',
    ],
    rationale: 'El voseo verbal y pronominal ("vos tenés", "pasá") forma parte de la norma culta y cotidiana del español rioplatense y está plenamente reconocido por la RAE y la ASALE.',
    wrongReasons: [
      'es una conjugación histórica legítima y culta en millones de hablantes nativos.',
      'el voseo cumple la función de cercanía equivalente al tuteo, no de ceremonia jurídica.',
      'el voseo desciende del español clásico peninsular y no de préstamos ingleses.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comentario de una actriz colombiana en una entrevista: "Antes me pedían neutralizar mi acento para la televisión; hoy las series celebran nuestras entonaciones reales de Cali, Oaxaca o Sevilla." ¿Qué cambio cultural sugiere?',
    answer: 'Creciente valoración mediática de la autenticidad dialectal regional',
    distractors: [
      'Desaparición de los acentos locales debido al cine internacional',
      'Imposición de un acento artificial único en todas las plataformas actuales',
      'Rechazo del público hispanohablante hacia series producidas en su región',
    ],
    rationale: 'El contraste entre "antes me pedían neutralizar" y "hoy celebran nuestras entonaciones reales" indica una mayor aceptación cultural de las voces regionales auténticas en los medios.',
    wrongReasons: [
      'la actriz observa justamente mayor presencia y prestigio de los acentos locales.',
      'el cambio descrito va en dirección contraria: abandona el acento artificial uniforme.',
      'el éxito de esas series demuestra recepción positiva del público panhispánico.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un colegio bilingüe de Nuevo México, los alumnos recopilan dichos y refranes de sus abuelos —como "en boca cerrada no entran moscas"— en un cuaderno ilustrado. ¿Qué objetivo cultural cumple esta tarea?',
    answer: 'Transmitir sabiduría popular y orgullo por el español de herencia',
    distractors: [
      'Traducir literalmente refranes para demostrar que carecen de sentido lógico',
      'Sustituir las clases de gramática por chistes improvisados sin contexto',
      'Impedir que los abuelos compartan historias orales con los docentes',
    ],
    rationale: 'Documentar refranes familiares valoriza la oralidad comunitaria, enseña lenguaje figurado en contexto real y fortalece la autoestima lingüística de hablantes de herencia.',
    wrongReasons: [
      'los refranes transmiten sentido figurado cultural que se empobrece al traducirse literal.',
      'el proyecto integra patrimonio oral y comprensión idiomática de modo estructurado.',
      'la actividad invita expresamente a la voz de los abuelos dentro del trabajo escolar.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un guía turístico en Granada comenta a un grupo de caminantes: "Con calzado cómodo, subir al mirador desde el barrio del Albaicín es pan comido." ¿Qué significa la expresión idiomática "ser pan comido"?',
    answer: 'Resultar muy sencillo y fácil de realizar sin esfuerzo excesivo',
    distractors: [
      'Costar una suma muy elevada de dinero en la entrada del monumento',
      'Exigir equipo profesional de montañismo y preparación física extrema',
      'Estar prohibido durante los meses calurosos del verano andaluz',
    ],
    rationale: 'La locución idiomática "ser pan comido" equivale en español a "ser muy fácil"; reconocer modismos cotidianos evita interpretaciones literales confusas.',
    wrongReasons: [
      'la expresión describe facilidad de ejecución y no tiene relación con precios altos.',
      'significa exactamente lo contrario de requerir esfuerzo físico extremo.',
      'el modismo no alude a restricciones estacionales ni a prohibiciones municipales.',
    ],
  },

  // Topic 2.3 Bilingualism and Cultural Hybridity (6 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reportaje cultural en Asunción: "En Paraguay, más de la mitad de la población se comunica tanto en español como en guaraní, lengua indígena que goza de estatus cooficial en escuelas y documentos públicos." ¿Qué destaca el reportaje?',
    answer: 'La vitalidad institucional y cotidiana del bilingüismo español-guaraní',
    distractors: [
      'La extinción completa del guaraní en las ciudades paraguayas modernas',
      'La prohibición de enseñar lenguas originarias en colegios públicos nacionales',
      'La sustitución total del español por el guaraní en el comercio exterior',
    ],
    rationale: 'Paraguay constituye un caso emblemático en América Latina donde una lengua indígena comparte cooficialidad jurídica y uso masivo cotidiano junto al español.',
    wrongReasons: [
      'más de la mitad de la población utiliza activamente el guaraní junto al español.',
      'el reportaje confirma que el guaraní se enseña oficialmente en las escuelas.',
      'ambas lenguas conviven de forma cooficial sin eliminarse mutuamente.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Una lingüista mexicana afirma en un congreso: "Cuando una joven bilingüe alterna entre español e inglés en la misma oración, obedece reglas sintácticas estrictas para expresar pertenencia a dos mundos." ¿Qué mito refuta esta declaración?',
    answer: 'La idea errónea de que la alternancia de códigos revela confusión mental',
    distractors: [
      'La creencia de que el bilingüismo fortalece la empatía intercultural',
      'El hecho de que millones de jóvenes hablen dos idiomas en Norteamérica',
      'La importancia de estudiar gramática formal en escuelas secundarias',
    ],
    rationale: 'La sociolingüística demuestra que el code-switching respeta fronteras gramaticales sistemáticas y funciona como recurso expresivo sofisticado de identidad bicultural.',
    wrongReasons: [
      'la declaración respalda la competencia bilingüe y no cuestiona la empatía.',
      'la ponente parte precisamente de la realidad cotidiana de jóvenes bilingües.',
      'reconocer la sistematicidad del habla bilingüe no se opone al estudio escolar.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Resumen de iniciativa en Oaxaca y Perú: jóvenes locutores producen pódcasts juveniles y música rap en zapoteco y quechua con subtítulos en español. ¿Qué estrategia de preservación lingüística ejemplifican?',
    answer: 'Vincular lenguas originarias con géneros digitales modernos para atraer jóvenes',
    distractors: [
      'Confinar las lenguas indígenas únicamente a museos históricos silenciosos',
      'Reemplazar las lenguas originarias con subtítulos en inglés exclusivamente',
      'Impedir que los músicos contemporáneos usen tecnología de grabación digital',
    ],
    rationale: 'Llevar el zapoteco y el quechua al pódcast y al rap demuestra que las lenguas originarias son vivas y contemporáneas, incentivando su transmisión entre nuevas generaciones.',
    wrongReasons: [
      'los creadores sacan las lenguas a plataformas juveniles activas, lejos de vitrinas estáticas.',
      'el proyecto utiliza el idioma originario como voz central con apoyo en español.',
      'la iniciativa aprovecha deliberadamente herramientas digitales para ganar audiencia.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota institucional sobre España: "Además del castellano en todo el territorio, el catalán, el euskera y el gallego son lenguas cooficiales en sus respectivas comunidades autónomas." ¿Qué realidad refleja esta nota?',
    answer: 'España es un Estado plurilingüe con varias lenguas reconocidas por ley',
    distractors: [
      'El castellano es la única lengua hablada o escrita en toda España',
      'El euskera y el gallego carecen de reconocimiento jurídico en sus regiones',
      'Las universidades catalanas tienen prohibido publicar obras en catalán',
    ],
    rationale: 'La Constitución española y los estatutos autonómicos consagran la diversidad lingüística oficial, protegiendo el uso público y educativo del catalán, el euskera y el gallego.',
    wrongReasons: [
      'la nota enumera explícitamente cuatro lenguas oficiales que conviven en el país.',
      'el texto confirma el estatus cooficial de esas lenguas en sus comunidades.',
      'la cooficialidad respalda precisamente la producción cultural y académica regional.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un poema bilingüe de frontera, una poeta escribe: "En mi cocina el cilantro huele a abuela y el calendario marca dos patrias que caben en un mismo abrazo." ¿Qué simboliza "un mismo abrazo"?',
    answer: 'La integración armónica y afectiva de dos herencias culturales',
    distractors: [
      'El conflicto irreconciliable que obliga a elegir una sola cultura',
      'La dificultad geográfica de cruzar aduanas con ingredientes frescos',
      'El olvido gradual de las recetas familiares aprendidas en la niñez',
    ],
    rationale: 'La imagen del abrazo une ambas herencias culturales con ternura y plenitud, expresando una identidad híbrida enriquecida en lugar de dividida.',
    wrongReasons: [
      'la metáfora expresa síntesis amorosa y no ruptura irreconciliable.',
      'el verso emplea "cilantro" y "dos patrias" en sentido poético identitario, no aduanero.',
      'el olor a abuela confirma memoria viva y cariño por las tradiciones familiares.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Estudio educativo sobre programas de inmersión dual (español-inglés): los alumnos participantes igualan o superan en lectura a grupos monolingües y desarrollan mayor flexibilidad cognitiva. ¿Qué modelo describe esto?',
    answer: 'Bilingüismo aditivo que suma un segundo idioma sin restar el primero',
    distractors: [
      'Asimilación sustractiva diseñada para borrar la lengua materna del hogar',
      'Aislamiento lingüístico que retrasa permanentemente la comprensión lectora',
      'Enseñanza exclusiva de vocabulario turístico sin alfabetización académica',
    ],
    rationale: 'El bilingüismo aditivo cultiva el dominio académico en ambas lenguas simultáneamente, produciendo ventajas cognitivas y preservando la lengua de herencia.',
    wrongReasons: [
      'la inmersión dual fortalece ambos idiomas en lugar de suprimir la lengua familiar.',
      'los resultados muestran rendimiento igual o superior en lectura y flexibilidad mental.',
      'el estudio mide alfabetización lectora académica completa, no frases turísticas.',
    ],
  },

  // Topic 2.4 National, Regional, and Ethnic Identities (6 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota aclaratoria de un libro de estudios culturales: "Una ciudadana de São Paulo es latinoamericana pero no hispanohablante, mientras un vecino de Sevilla es hispano pero no latinoamericano." ¿Qué distinción aclara la nota?',
    answer: '"Hispano" remite a la lengua española y "latinoamericano" a la geografía',
    distractors: [
      'Ambos términos son sinónimos exactos aplicables a los mismos países',
      'Brasil forma parte del conjunto de países cuya lengua oficial es el español',
      'España pertenece geográficamente a América del Sur desde el siglo XIX',
    ],
    rationale: 'Distinguir el criterio lingüístico ("hispano": lengua española) del geográfico-regional ("latinoamericano": países de América Latina) evita imprecisiones frecuentes en ensayos culturales.',
    wrongReasons: [
      'los dos ejemplos demuestran precisamente que ambos conjuntos no coinciden del todo.',
      'en Brasil la lengua oficial es el portugués, por lo que no es país hispanohablante.',
      'España se ubica en Europa y se incluye en lo hispano por el idioma, no por geografía americana.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Noticia sobre el censo nacional mexicano de 2020: "Por primera vez se incluyó una pregunta directa de autoidentificación afromexicana, visibilizando a más de dos millones y medio de personas." ¿Por qué fue trascendental esta inclusión?',
    answer: 'Reconoce oficialmente la diversidad afrodescendiente para orientar políticas',
    distractors: [
      'Demuestra que la población afromexicana llegó al país apenas en el año 2020',
      'Sustituye la nacionalidad mexicana por una ciudadanía extranjera aparte',
      'Elimina las preguntas censales sobre lenguas indígenas y vivienda rural',
    ],
    rationale: 'Medir estadísticamente la presencia afromexicana corrige siglos de invisibilización institucional y brinda datos necesarios para programas educativos, sanitarios y culturales equitativos.',
    wrongReasons: [
      'las comunidades afrodescendientes forman parte de la historia de México desde el siglo XVI.',
      'la autoidentificación reconoce herencia cultural dentro de la misma ciudadanía mexicana.',
      'la nueva pregunta complementó las categorías censales existentes sin borrarlas.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un escritor peruano de origen japonés-peruano (nikkei) comenta: "Mi ceviche lleva un toque de sillao y mi abuela rezaba en dos idiomas; ser peruano cabe en muchas historias." ¿Qué visión de la nación promueve?',
    answer: 'Una identidad nacional plural enriquecida por diversas migraciones',
    distractors: [
      'Una visión uniforme que excluye a las comunidades de origen asiático',
      'La separación estricta de recetas tradicionales sin ningún intercambio',
      'La nostalgia por abandonar el Perú y renunciar a su cultura culinaria',
    ],
    rationale: 'La gastronomía nikkei y la historia familiar bilingüe ilustran el carácter pluricultural del Perú, donde herencias indígenas, africanas, europeas y asiáticas se entrelazan.',
    wrongReasons: [
      'el escritor afirma con orgullo que la herencia asiática forma parte genuina del Perú.',
      'el ceviche con sillao celebra precisamente el mestizaje culinario creativo.',
      'su frase "ser peruano cabe en muchas historias" expresa pertenencia profunda.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Panel cultural en Colombia: la cocina del Pacífico aporta coco y marimba, los Andes aportan arepas de maíz y bambuco, y el Caribe aporta vallenato y yuca. ¿Qué error analítico corrige esta panorámica?',
    answer: 'Tratar a un país hispano como un bloque monocultural sin regiones',
    distractors: [
      'Reconocer que la geografía influye en la música y los ingredientes locales',
      'Estudiar las conexiones entre instrumentos tradicionales y fiestas populares',
      'Valorar la diversidad ecológica de costas, montañas y selvas nacionales',
    ],
    rationale: 'Mostrar tres regiones colombianas tan distintas demuestra que incluso dentro de una sola nación coexisten múltiples identidades regionales, musicales y gastronómicas.',
    wrongReasons: [
      'vincular geografía y cultura local es un acierto analítico, no un error.',
      'explorar instrumentos y celebraciones enriquece la comprensión cultural.',
      'reconocer la variedad ecológica explica precisamente la diversidad de tradiciones.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Folleto de museo en Cartagena de Indias: "La música de tambor, la gastronomía costera y la historia de San Basilio de Palenque testimonian la profunda herencia africana en el Caribe colombiano." ¿Qué celebra la exposición?',
    answer: 'El legado cultural e histórico de las comunidades afrocolombianas',
    distractors: [
      'Únicamente la arquitectura militar europea sin mención a sus habitantes',
      'La desaparición total de la lengua palenquera en el siglo XVIII',
      'La exclusividad de la música de cuerdas andinas en el litoral caribeño',
    ],
    rationale: 'San Basilio de Palenque —primer pueblo libre de América— junto con la percusión y la cocina costera son pilares reconocidos del patrimonio afrocolombiano.',
    wrongReasons: [
      'la exposición centra la atención en tradiciones vivas afrodescendientes, no en fuertes militares.',
      'la lengua criolla palenquera se preserva activamente hoy en programas comunitarios.',
      'el texto destaca el tambor caribeño y no los instrumentos de cuerda andinos.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En Bolivia y Ecuador, las constituciones contemporáneas definen al Estado como "plurinacional e intercultural". ¿Qué principio cívico consagra esta definición?',
    answer: 'La convivencia igualitaria de pueblos indígenas, afrodescendientes y mestizos',
    distractors: [
      'La división del territorio en países enemigos con fronteras cerradas',
      'La imposición de una sola lengua oficial prohibiendo las lenguas nativas',
      'La exclusión de las comunidades rurales de la representación parlamentaria',
    ],
    rationale: 'El carácter plurinacional e intercultural reconoce derechos colectivos, lenguas y saberes diversos dentro de un mismo Estado democrático compartido.',
    wrongReasons: [
      'la plurinacionalidad busca unidad respetuosa en la diversidad, no fragmentación hostil.',
      'estas constituciones oficializan precisamente numerosas lenguas indígenas.',
      'el marco intercultural amplía la representación política rural e indígena.',
    ],
  },

  // Topic 2.5 Heroes, Historical Figures, and Collective Memory (6 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Semblanza histórica: "En el siglo XVII, Sor Juana Inés de la Cruz escribió la Respuesta a Sor Filotea defendiendo con brillante erudición el derecho de las mujeres a estudiar ciencias, filosofía y letras." ¿Por qué se la recuerda como pionera?',
    answer: 'Defendió tempranamente la igualdad intelectual y educativa de las mujeres',
    distractors: [
      'Dirigió campañas militares navales durante las guerras de independencia',
      'Prohibió la entrada de libros científicos en los conventos de la Nueva España',
      'Rechazó escribir poesía en español para publicar solo en francés moderno',
    ],
    rationale: 'Sor Juana Inés de la Cruz es un referente clave de la memoria intelectual hispánica por reivindicar el derecho femenino al conocimiento en una época que lo restringía.',
    wrongReasons: [
      'Sor Juana fue escritora y erudita del siglo XVII, no comandante militar.',
      'ella reunió una de las bibliotecas científicas y literarias más ricas de su tiempo.',
      'sus sonetos, redondillas y ensayos figuran entre las cumbres del español barroco.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica de Santiago de Chile: "Miles de estudiantes visitan cada año el Museo de la Memoria y los Derechos Humanos para escuchar testimonios reales y reflexionar sobre el cuidado diario de la democracia." ¿Qué función cumple este espacio?',
    answer: 'Usar la memoria histórica como aprendizaje cívico contra la intolerancia',
    distractors: [
      'Fomentar el olvido de los conflictos del pasado para evitar debates',
      'Exhibir únicamente objetos antiguos anteriores a la época contemporánea',
      'Restringir la entrada exclusivamente a historiadores con título doctoral',
    ],
    rationale: 'Los museos de la memoria en el Cono Sur buscan que las nuevas generaciones comprendan las violaciones pasadas de derechos humanos y defiendan activamente los valores democráticos.',
    wrongReasons: [
      'su misión explícita es recordar activamente para que no se repitan abusos.',
      'se enfoca en testimonios y documentos de la historia reciente de derechos humanos.',
      'la crónica destaca la visita masiva de estudiantes escolares cada año.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un ensayo estudiantil sobre héroes cotidianos se lee: "No todos los héroes llevan estatua de bronce en la plaza; muchos visten bata de maestra rural o conducen ambulancias bajo la tormenta." ¿Qué recurso retórico emplea el autor?',
    answer: 'Contrasta el monumento tradicional con la entrega cívica anónima diaria',
    distractors: [
      'Pide derribar todas las estatuas históricas de las plazas latinoamericanas',
      'Afirma que los maestros rurales ganan más prestigio que los líderes nacionales',
      'Sugiere que el heroísmo existió únicamente en épocas anteriores al siglo XX',
    ],
    rationale: 'La oposición simbólica entre "estatua de bronce" y "bata de maestra rural" amplía la definición de heroísmo para valorar el servicio cotidiano indispensable de la comunidad.',
    wrongReasons: [
      'la frase amplía el concepto de héroe sin proponer destruir monumentos existentes.',
      'el ensayo reivindica reconocimiento cívico para oficios esenciales, no superioridad salarial.',
      'el autor subraya precisamente la presencia viva de héroes contemporáneos.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota cultural: "En 1945, la poeta y educadora chilena Gabriela Mistral se convirtió en la primera persona de América Latina en recibir el Premio Nobel de Literatura, dedicando su vida a la infancia y a la escuela rural." ¿Qué facetas unió Mistral?',
    answer: 'La excelencia poética internacional y la vocación pedagógica social',
    distractors: [
      'La ingeniería aeroespacial y el diseño de autopistas sudamericanas',
      'La pintura muralista en México y la arquitectura modernista en Cataluña',
      'La dirección exclusiva de bancos privados europeos tras 1945',
    ],
    rationale: 'Gabriela Mistral combinó una voz poética universalmente reconocida con décadas de trabajo docente y reformas educativas rurales en Chile y México.',
    wrongReasons: [
      'su trayectoria perteneció a la literatura y la educación, no a la ingeniería.',
      'esos movimientos corresponden a otros creadores como Rivera o Gaudí.',
      'Mistral sirvió como maestra, poeta y diplomática cultural, nunca como banquera.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Debate municipal en una ciudad hispana sobre renombrar calles: un grupo propone honrar a científicas y lideresas indígenas olvidadas; otro prefiere conservar los nombres antiguos y añadir placas explicativas. ¿Qué preocupación comparten ambos?',
    answer: 'Cómo el paisaje urbano educa y representa la memoria colectiva',
    distractors: [
      'El deseo de eliminar todas las señales viales para confundir a los visitantes',
      'El desinterés total por la historia local de las mujeres y los pueblos nativos',
      'La convicción de que los nombres de calles nunca influyen en la identidad',
    ],
    rationale: 'Aunque discrepan en el método (renombrar vs. contextualizar con placas), ambos grupos parten del mismo reconocimiento: el callejero urbano transmite valores históricos a la ciudadanía.',
    wrongReasons: [
      'ambas propuestas buscan mayor claridad histórica y educativa en las calles.',
      'las dos posturas dialogan precisamente sobre cómo incluir mejor esa memoria histórica.',
      'el propio debate confirma que todos consideran influyente la simbología urbana.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Biografía breve: "El médico cubano Carlos Finlay propuso en 1881 que el mosquito transmitía la fiebre amarilla, hallazgo inicialmente ignorado que luego salvó millones de vidas en América." ¿Qué enseñanza ilustra su historia?',
    answer: 'La perseverancia científica latinoamericana frente al escepticismo inicial',
    distractors: [
      'La ausencia histórica de investigación médica rigurosa en el Caribe',
      'La aceptación inmediata de toda hipótesis médica sin pruebas experimentales',
      'La irrelevancia de la salud pública en el desarrollo de las ciudades americanas',
    ],
    rationale: 'Carlos Finlay ejemplifica las contribuciones científicas cruciales nacidas en América Latina y la importancia de persistir en evidencia verificable pese a dudas iniciales.',
    wrongReasons: [
      'su descubrimiento demuestra precisamente excelencia científica caribeña de impacto global.',
      'el texto señala que su teoría fue ignorada al principio antes de comprobarse.',
      'controlar la fiebre amarilla transformó radicalmente la salud y vida urbana americana.',
    ],
  },

  // Topic 2.6 Personal Beliefs, Self-Image, and Media (6 items)
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Guía escolar de ciudadanía digital (Bogotá): "Antes de publicar una foto o comentario, pregúntate cómo reflejará tu huella digital dentro de cinco años y si respeta la dignidad de quienes aparecen." ¿Qué promueve la guía?',
    answer: 'Responsabilidad reflexiva y empatía al construir la presencia en línea',
    distractors: [
      'Publicar en tiempo real cada conflicto personal para ganar seguidores',
      'Desconectar de por vida el internet en bibliotecas y centros escolares',
      'Compartir fotografías de compañeros sin pedir nunca su consentimiento',
    ],
    rationale: 'Pensar en la permanencia de la huella digital y en el respeto hacia los demás fomenta una participación en línea consciente, ética y cuidadosa de la identidad pública.',
    wrongReasons: [
      'la guía invita a reflexionar con calma en lugar de buscar polémica impulsiva.',
      'se trata de educación digital responsable y no de una prohibición permanente.',
      'respetar la dignidad ajena implica pedir consentimiento antes de exponer a otros.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo juvenil en México: "Cada vez más ilustradoras y fotógrafas hispanas impulsan campañas sin retoques digitales para celebrar pieles, cabellos rizados y cuerpos reales frente a filtros irreales." ¿Qué busca este movimiento?',
    answer: 'Ampliar cánones diversos y saludables de autoimagen en medios digitales',
    distractors: [
      'Imponer un único estándar estético rígido editado mediante algoritmos',
      'Prohibir que los jóvenes estudien fotografía artística en la universidad',
      'Convencer al público de que la autoestima depende del número de seguidores',
    ],
    rationale: 'Mostrar diversidad real sin retoques confronta estándares artificiales que generan ansiedad adolescente y promueve una relación más sana y representativa con la propia imagen.',
    wrongReasons: [
      'las campañas cuestionan justamente la uniformidad artificial creada por filtros.',
      'las protagonistas son fotógrafas e ilustradoras que utilizan el arte con sentido crítico.',
      'el enfoque desvincula el valor personal de la aprobación numérica en redes.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Encuesta a adolescentes (España, 2025): 62% dice encontrar comunidades afines (lectura, música, deporte) en redes sociales; al mismo tiempo, 47% admite compararse negativamente con perfiles editados. ¿Qué conclusión matizada se desprende?',
    answer: 'Las redes ofrecen pertenencia real pero exigen sentido crítico protector',
    distractors: [
      'Las plataformas digitales solo causan daño sin aportar ningún vínculo útil',
      'Ningún adolescente experimenta presión estética al navegar por redes sociales',
      'Exactamente todos los jóvenes rechazan los clubes virtuales de lectura',
    ],
    rationale: 'Los dos porcentajes coexisten: las redes facilitan comunidades de afinidad auténtica para una mayoría, pero casi la mitad sufre comparación nociva, lo que respalda la alfabetización emocional.',
    wrongReasons: [
      'el sesenta y dos por ciento encuentra comunidades positivas de interés compartido.',
      'casi la mitad de los encuestados reconoce comparaciones negativas con perfiles editados.',
      'los clubes de lectura figuran justamente entre las comunidades valoradas por el 62%.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un blog educativo, una psicóloga aconseja: "No midas tu día con el termómetro ajeno de los aplausos virtuales; cultiva metas propias fuera de la pantalla." ¿Qué significa la metáfora "termómetro ajeno"?',
    answer: 'La validación externa cambiante reflejada en reacciones y "me gusta"',
    distractors: [
      'Un instrumento meteorológico escolar usado en clases de geografía',
      'Una enfermedad febril provocada por leer libros impresos por la noche',
      'Un reglamento oficial que mide las calificaciones de educación física',
    ],
    rationale: 'La psicóloga usa "termómetro ajeno" en sentido figurado para advertir contra depender del juicio fluctuante de desconocidos en línea para evaluar el propio bienestar.',
    wrongReasons: [
      'la expresión alude figuradamente a los aplausos virtuales, no al clima físico.',
      'no describe fiebre médica ni lectura impresa, sino dependencia emocional de redes.',
      'el consejo trata de autoestima personal y no de evaluaciones deportivas escolares.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Protocolo escolar contra el ciberacoso (Chile): "Ante cualquier mensaje ofensivo repetido, guarda capturas de pantalla, bloquea al agresor y avisa de inmediato a un adulto de confianza." ¿Qué acción recomienda el protocolo?',
    answer: 'Conservar pruebas, cortar contacto con el agresor y buscar apoyo adulto',
    distractors: [
      'Responder con insultos públicos más fuertes para defender la reputación',
      'Borrar toda evidencia sin contárselo nunca a padres ni profesores',
      'Reenviar los mensajes ofensivos a otros grupos escolares por diversión',
    ],
    rationale: 'Documentar el acoso, bloquear al remitente y acudir a adultos responsables protege la seguridad emocional del estudiante y permite intervención escolar oportuna.',
    wrongReasons: [
      'escalar los insultos agrava el conflicto y contradice las pautas de protección.',
      'guardar capturas y pedir ayuda son pasos opuestos al silencio y al borrado.',
      'reenviar agresiones amplifica el daño en lugar de detener el ciberacoso.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista a un podcaster adolescente de Quito: "Cuando empecé a reseñar novelas ecuatorianas en español, descubrí a decenas de jóvenes lectores que pensaban que eran los únicos apasionados por los libros." ¿Qué ilustra su testimonio?',
    answer: 'El potencial de los medios digitales para conectar intereses culturales locales',
    distractors: [
      'La desaparición total de la literatura ecuatoriana entre el público joven',
      'El rechazo absoluto de los adolescentes a escuchar pódcasts en español',
      'La imposibilidad de comentar libros si no se pertenece a una gran editorial',
    ],
    rationale: 'El testimonio muestra cómo los medios independientes permiten visibilizar pasiones culturales locales y crear comunidad entre jóvenes con gustos compartidos.',
    wrongReasons: [
      'decenas de lectores jóvenes se reunieron precisamente alrededor de novelas nacionales.',
      'el pódcast en español logró convocar una audiencia entusiasta de su edad.',
      'un adolescente independiente logró impulsar el diálogo literario sin respaldo editorial.',
    ],
  },
];

module.exports = { APSPL_ITEMS_U1_U2 };

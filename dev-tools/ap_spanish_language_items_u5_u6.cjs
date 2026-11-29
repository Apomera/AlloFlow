#!/usr/bin/env node
'use strict';

// 72 original AP Spanish Language and Culture items:
// Unit 5 (36 items: 5.1=6, 5.2=6, 5.3=6, 5.4=6, 5.5=6, 5.6=6)
// Unit 6 (36 items: 6.1=6, 6.2=6, 6.3=6, 6.4=6, 6.5=6, 6.6=6)

const APSPL_ITEMS_U5_U6 = [
  // ==================== UNIT 5 (36 items) ====================
  // Topic 5.1 Contemporary Life and Work-Life Balance (6 items)
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Artículo laboral en Madrid: "Diversas asociaciones cívicas proponen sustituir la jornada partida —con pausas de dos horas al mediodía y salidas cerca de las ocho— por horarios continuos que faciliten la vida familiar." ¿Qué buscan estas asociaciones?',
    answer: 'Salir más temprano del empleo para mejorar descanso y tiempo familiar',
    distractors: [
      'Alargar las jornadas laborales hasta la medianoche todos los días hábiles',
      'Obligar a todos los trabajadores urbanos a dormir siestas de tres horas',
      'Eliminar los derechos de vacaciones pagadas durante todo el verano',
    ],
    rationale: 'La racionalización horaria busca acortar la pausa intermedia para concluir el trabajo antes, ganando horas efectivas de descanso, conciliación familiar y salud.',
    wrongReasons: [
      'la propuesta busca terminar la jornada más temprano y no prolongarla hasta la noche.',
      'el debate refuta precisamente el mito de la siesta larga en oficinas urbanas modernas.',
      'no plantea recortar vacaciones sino ordenar racionalmente el horario diario.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Ensayo sobre bienestar contemporáneo (Uruguay): "Medir la calidad de vida solo por ingresos ignora la pobreza de tiempo: quien pasa tres horas diarias en el autobús dispone de menos horas para cuidar su salud y sus vínculos." ¿Qué concepto introduce el ensayo?',
    answer: 'El tiempo libre disponible es un indicador esencial del bienestar humano',
    distractors: [
      'El salario mensual constituye el único criterio válido para medir felicidad',
      'Los traslados diarios de tres horas favorecen la salud física y familiar',
      'El transporte público carece de influencia sobre la vida cotidiana urbana',
    ],
    rationale: 'El concepto de "pobreza de tiempo" demuestra que el bienestar requiere horas reales para descanso, ejercicio y convivencia, no solo cifras monetarias.',
    wrongReasons: [
      'el ensayo critica explícitamente evaluar el bienestar únicamente por ingresos.',
      'el autor señala que tres horas en tránsito restan tiempo vital para salud y afectos.',
      'el tiempo de viaje en autobús aparece justamente como factor determinante.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Encuesta laboral en Buenos Aires y Ciudad de México (2025): 72% de empleados de oficina accede al teletrabajo parcial, frente a solo 8% en comercio, salud y construcción. ¿Qué desigualdad revela esta comparación?',
    answer: 'Los beneficios del trabajo remoto se concentran en ocupaciones administrativas',
    distractors: [
      'La mayoría de trabajadores de la construcción teletrabaja desde casa',
      'Todos los sectores económicos comparten idéntica flexibilidad laboral',
      'El teletrabajo ha desaparecido por completo en las oficinas urbanas',
    ],
    rationale: 'El contraste entre 72% en oficinas y 8% en oficios presenciales muestra que las políticas de conciliación deben incluir también horarios justos y transporte digno para trabajadores presenciales.',
    wrongReasons: [
      'apenas el ocho por ciento en comercio, salud y construcción dispone de trabajo remoto.',
      'existe una brecha de sesenta y cuatro puntos entre empleos de oficina y presenciales.',
      'casi tres de cada cuatro empleados administrativos sí utilizan el teletrabajo parcial.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista a una arquitecta en Valencia: "En nuestra ciudad el paseo vespertino no es tiempo perdido; saludar al panadero y charlar en la plaza recarga las pilas más que cualquier pantalla." ¿Qué significa "recarga las pilas"?',
    answer: 'Renueva el ánimo, la energía emocional y la serenidad cotidiana',
    distractors: [
      'Conecta teléfonos móviles a enchufes públicos ubicados en las panaderías',
      'Aumenta el cansancio físico al caminar demasiado rápido por el centro',
      'Exige pagar una tarifa eléctrica mensual por caminar en la plaza',
    ],
    rationale: 'La locución idiomática "recargar las pilas" significa recuperar energía y vitalidad, reflejando el valor cultural hispano del paseo social al aire libre.',
    wrongReasons: [
      'la expresión es figurada y alude al bienestar personal, no a baterías telefónicas.',
      'el paseo se describe como fuente de descanso y vigor, no de agotamiento.',
      'el texto celebra la convivencia gratuita cotidiana en las calles del barrio.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota de prensa chilena: "La reducción gradual de la semana laboral a cuarenta horas busca elevar el bienestar mental de las familias sin disminuir el salario mensual acordado." ¿Qué objetivo central persigue esta ley?',
    answer: 'Ampliar el tiempo personal y familiar manteniendo el ingreso salarial',
    distractors: [
      'Recortar proporcionalmente los sueldos mensuales de todos los empleados',
      'Incrementar la semana laboral obligatoria hasta sesenta horas semanales',
      'Prohibir las empresas pequeñas que contraten personal a tiempo completo',
    ],
    rationale: 'La reforma laboral de 40 horas apunta a equilibrar productividad y salud mental devolviendo horas semanales a las familias sin penalizar el salario base.',
    wrongReasons: [
      'la nota especifica explícitamente que se mantiene intacto el salario acordado.',
      'la reforma reduce la jornada hacia cuarenta horas en lugar de aumentarla.',
      'no prohíbe pequeñas empresas sino que aplica la reducción de modo gradual.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un foro sobre vida contemporánea, un sociólogo español aclara: "El estereotipo extranjero de que España duerme siesta todos los días ignora que la gran mayoría trabaja jornadas urbanas intensas sin regresar a casa al mediodía." ¿Qué logra esta aclaración?',
    answer: 'Corrige un cliché cultural mediante datos sobre la rutina laboral real',
    distractors: [
      'Niega que existan diferencias climáticas entre verano e invierno en España',
      'Afirma que los trabajadores urbanos españoles prefieren jornadas sin descanso',
      'Confirma que casi toda la población adulta duerme tres horas cada tarde',
    ],
    rationale: 'Contrastar estereotipos turísticos con la realidad laboral contemporánea es una destreza clave de interpretación cultural en AP Spanish.',
    wrongReasons: [
      'el sociólogo analiza horarios urbanos modernos sin negar el clima estacional.',
      'él describe una realidad laboral exigente, no un rechazo al descanso saludable.',
      'su frase refuta exactamente la idea de una siesta masiva cotidiana.',
    ],
  },

  // Topic 5.2 Housing, Urbanization, and Public Spaces (6 items)
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reportaje urbano de Barcelona: "Las supermanzanas desvían el tráfico motorizado rápido hacia avenidas exteriores, convirtiendo las calles interiores en zonas verdes con bancos, juegos infantiles y menos ruido." ¿Qué prioridad urbanística reflejan?',
    answer: 'Recuperar el espacio callejero para peatones, árboles y encuentro vecinal',
    distractors: [
      'Ampliar carriles de alta velocidad junto a patios escolares y viviendas',
      'Eliminar árboles urbanos para multiplicar estacionamientos en la acera',
      'Prohibir que familias con niños caminen por las calles del vecindario',
    ],
    rationale: 'Las supermanzanas invierten la jerarquía tradicional centrada en el automóvil, reduciendo contaminación acústica y atmosférica para devolver el barrio a sus habitantes.',
    wrongReasons: [
      'el tráfico motorizado rápido se desvía precisamente fuera de las calles interiores.',
      'el proyecto multiplica zonas verdes y bancos en vez de estacionamientos.',
      'los espacios recuperados incluyen expresamente juegos infantiles y paseos peatonales.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica dominical en Bogotá: "Cada domingo y festivo desde 1974, la Ciclovía cierra más de ciento veinte kilómetros de avenidas al automóvil para que más de un millón de personas pedaleen, patinen y caminen juntas." ¿Qué valor cívico encarna?',
    answer: 'La democratización semanal del espacio público para salud y convivencia',
    distractors: [
      'El acceso exclusivo a clubes deportivos privados con matrícula costosa',
      'La suspensión permanente del transporte público durante toda la semana',
      'El desinterés ciudadano por actividades físicas gratuitas al aire libre',
    ],
    rationale: 'La Ciclovía bogotana —replicada hoy en decenas de ciudades— simboliza el derecho colectivo a disfrutar las avenidas urbanas como parque lineal gratuito e igualitario.',
    wrongReasons: [
      'la Ciclovía es totalmente gratuita y abierta a personas de todos los ingresos.',
      'opera los domingos y festivos sin suspender el tránsito laboral semanal.',
      'más de un millón de asistentes semanales prueban enorme entusiasmo ciudadano.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe sobre vivienda en centros históricos de España y México: el auge de apartamentos turísticos de corta estancia elevó los alquileres locales 38% en cinco años, dificultando que jóvenes y familias permanezcan en su barrio. ¿Qué dilema plantea?',
    answer: 'Equilibrar los ingresos turísticos con el derecho a la vivienda asequible',
    distractors: [
      'Aumentar todavía más los alquileres para vaciar los barrios de familias',
      'Suponer que el turismo masivo nunca afecta los precios inmobiliarios',
      'Cerrar todas las escuelas primarias porque nadie desea vivir en el centro',
    ],
    rationale: 'El incremento del 38% ilustra cómo el turismo no regulado presiona el mercado habitacional, obligando a los municipios a buscar regulación que proteja a los residentes.',
    wrongReasons: [
      'desplazar familias erosiona la vida vecinal y agrava la crisis habitacional.',
      'el dato del treinta y ocho por ciento demuestra un impacto directo claro.',
      'los jóvenes y familias desean permanecer en su barrio, pero los precios los expulsan.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un artículo sobre arquitectura hispana, la autora llama a la plaza mayor "la sala de estar abierta de la ciudad". ¿Qué sugiere esta metáfora?',
    answer: 'La plaza funciona como punto cotidiano de encuentro social para todas las edades',
    distractors: [
      'Los vecinos colocan sofás privados en la plaza para dormir durante el invierno',
      'La plaza mayor está cerrada con llave y reservada para una sola familia',
      'Las ciudades hispanas carecen de viviendas interiores con salas propias',
    ],
    rationale: 'Llamarla "sala de estar abierta" destaca la calidez comunitaria de la plaza hispana: un espacio compartido donde niños, jóvenes y mayores conversan a diario.',
    wrongReasons: [
      'la expresión es figurada y describe hospitalidad cívica, no muebles literales.',
      'precisamente el adjetivo "abierta" indica acceso libre para toda la ciudad.',
      'el sentido alude a la vida social exterior compartida, no a la falta de viviendas.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Noticia de urbanismo en Medellín: "Las Unidades de Vida Articulada (UVA) transformaron terrenos cerrados alrededor de tanques de agua potable en parques iluminados con anfiteatros, fuentes y salas comunitarias." ¿Qué logró esta intervención?',
    answer: 'Convirtió infraestructuras aisladas en espacios cívicos vivos para el barrio',
    distractors: [
      'Demolió los tanques de agua potable dejando sin suministro a la ciudad',
      'Privatizó el acceso al agua cobrando entrada para entrar a las plazas',
      'Cerró los terrenos con muros más altos para impedir reuniones vecinales',
    ],
    rationale: 'Las UVA ejemplifican el urbanismo social: abren espacios antes cercados e inseguros alrededor de infraestructuras públicas para brindar recreación, luz y cultura gratuita.',
    wrongReasons: [
      'los tanques continúan abasteciendo agua mientras su entorno se integra al barrio.',
      'las UVA son parques públicos abiertos y gratuitos para toda la comunidad.',
      'el proyecto derribó barreras visuales y físicas en vez de levantar muros nuevos.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Iniciativa climática urbana en Sevilla y Buenos Aires: municipios plantan corredores de árboles nativos y toldos textiles sobre calles peatonales ante olas de calor veraniegas. ¿Qué busca esta adaptación?',
    answer: 'Mitigar islas de calor urbano y proteger la salud al caminar por la ciudad',
    distractors: [
      'Elevar la temperatura del asfalto para acelerar el tránsito de camiones',
      'Impedir que los comerciantes abran sus tiendas durante el verano',
      'Reemplazar las aceras sombreadas por estacionamientos de cemento abierto',
    ],
    rationale: 'Sombra vegetal y toldos tradicionales bajan varios grados la sensación térmica en calles peatonales, resguardando a mayores, niños y transeúntes frente al calentamiento urbano.',
    wrongReasons: [
      'el arbolado y los toldos reducen justamente el calor acumulado en el pavimento.',
      'las calles frescas y sombreadas favorecen el paseo y el comercio local veraniego.',
      'la estrategia sustituye calor mineral por sombra verde y diseño bioclimático.',
    ],
  },

  // Topic 5.3 Education Access and Career Pathways (6 items)
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Folleto educativo en España: "La Formación Profesional (FP) dual combina clases técnicas con prácticas remuneradas en empresas de energías renovables, salud o gastronomía, alcanzando altas tasas de inserción laboral." ¿Qué destaca el folleto?',
    answer: 'La educación técnica práctica ofrece empleabilidad sólida y formación real',
    distractors: [
      'Los programas de FP carecen de contacto práctico con empresas del sector',
      'Únicamente las carreras teóricas largas conducen a empleos bien valorados',
      'La formación dual prohíbe remunerar a los aprendices durante sus prácticas',
    ],
    rationale: 'La Formación Profesional dual conecta directamente el aprendizaje técnico con experiencia laboral remunerada, ampliando trayectorias dignas más allá de la universidad tradicional.',
    wrongReasons: [
      'el modelo dual se basa precisamente en combinar aulas con prácticas en empresas.',
      'el folleto resalta las altas tasas de empleo logradas por graduados técnicos.',
      'el texto señala explícitamente que las prácticas empresariales son remuneradas.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje sobre universidades públicas gratuitas en Argentina y México (UBA, UNAM): "Para miles de jóvenes hijos de obreros o agricultores, la universidad pública representa un puente real de movilidad social." ¿Qué papel institucional resalta?',
    answer: 'La educación superior accesible amplía oportunidades más allá del origen familiar',
    distractors: [
      'Las universidades públicas reservan plazas solo para familias de altos ingresos',
      'El acceso gratuito impide que los egresados trabajen en ciencia o medicina',
      'La movilidad social depende exclusivamente de heredar fortunas privadas',
    ],
    rationale: 'Las universidades públicas gratuitas o de matrícula simbólica han sido históricamente pilares de igualdad de oportunidades y desarrollo científico en América Latina.',
    wrongReasons: [
      'el reportaje subraya expresamente la llegada de hijos de obreros y agricultores.',
      'instituciones como la UBA y la UNAM forman científicos y profesionales de primer nivel.',
      'la cita presenta la educación pública precisamente como motor de movilidad social.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe educativo regional: aunque la matrícula universitaria creció 35% en una década, la deserción en primer año alcanza 32% entre estudiantes que trabajan jornada completa sin becas de transporte ni comedor. ¿Qué sugiere este dato?',
    answer: 'Garantizar acceso inicial exige también apoyos económicos de permanencia',
    distractors: [
      'Aumentar el número de plazas basta para asegurar que todos se gradúen',
      'Los estudiantes que trabajan abandonan por falta de capacidad intelectual',
      'Las becas de comedor y transporte carecen de efecto sobre la graduación',
    ],
    rationale: 'Los números demuestran que abrir puertas de ingreso no es suficiente: sostener la permanencia de alumnos trabajadores requiere becas de manutención, horarios flexibles y tutorías.',
    wrongReasons: [
      'una deserción del treinta y dos por ciento prueba que el ingreso por sí solo no basta.',
      'el informe vincula el abandono con presiones laborales y económicas, no con capacidad.',
      'precisamente la ausencia de apoyos de transporte y comedor agrava el abandono.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Consejo de una orientadora escolar en Costa Rica: "Elegir profesión no es firmar una sentencia de por vida; la formación continua permite reinventarse con nuevas habilidades a cualquier edad." ¿Qué tono y mensaje comunica?',
    answer: 'Alentador y flexible hacia el aprendizaje a lo largo de toda la vida',
    distractors: [
      'Rígido y pesimista ante la idea de cambiar de área profesional',
      'Irónico para burlarse de quienes asisten a cursos de capacitación adulta',
      'Indiferente respecto al valor de adquirir nuevas competencias laborales',
    ],
    rationale: 'Rechazar la metáfora de "sentencia de por vida" alivia la ansiedad vocacional adolescente y promueve el aprendizaje permanente como estrategia moderna de carrera.',
    wrongReasons: [
      'la orientadora anima explícitamente a adaptarse y reinventarse profesionalmente.',
      'su mensaje es cálido y motivador, sin ningún matiz de burla.',
      'destaca precisamente la utilidad práctica de adquirir nuevas habilidades continuas.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Convocatoria de becas bilingües (Perú): "El programa Beca Vocación de Maestro financia matrícula, libros y manutención a jóvenes destacados de zonas rurales que deseen regresar a enseñar en sus regiones." ¿Qué busca fortalecer?',
    answer: 'La calidad y el arraigo local del profesorado en escuelas rurales',
    distractors: [
      'La migración definitiva de todos los maestros rurales hacia el extranjero',
      'El cierre de escuelas rurales reemplazándolas por cursos privados caros',
      'La formación exclusiva de abogados corporativos en la capital nacional',
    ],
    rationale: 'Formar y respaldar económicamente a futuros docentes originarios de zonas rurales combate la escasez de maestros y refuerza la pertinencia cultural de la educación local.',
    wrongReasons: [
      'la beca incentiva expresamente que los egresados regresen a enseñar en sus regiones.',
      'su propósito es fortalecer las escuelas rurales, nunca cerrarlas.',
      'el programa está orientado específicamente a la vocación docente rural.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un programa de intercambio universitario iberoamericano, estudiantes de Colombia cursan un semestre en Salamanca mientras jóvenes españoles estudian en Bogotá. ¿Qué competencia clave desarrolla esta movilidad?',
    answer: 'Sensibilidad intercultural, autonomía y redes profesionales panhispánicas',
    distractors: [
      'Rechazo hacia los dialectos y costumbres de otros países hispanohablantes',
      'Aislamiento académico que impide comparar métodos de estudio distintos',
      'Pérdida del idioma español por estudiar en otra universidad hispana',
    ],
    rationale: 'La movilidad académica iberoamericana amplía horizontes culturales, enriquece el conocimiento de variedades del español y teje lazos científicos y laborales duraderos.',
    wrongReasons: [
      'convivir y estudiar en otro país hispano fomenta respeto y apertura dialectal.',
      'el intercambio expone precisamente a nuevas metodologías y redes colaborativas.',
      'ambas universidades imparten clases en español fortaleciendo el dominio panhispánico.',
    ],
  },

  // Topic 5.4 Gastronomy, Nutrition, and Public Health (6 items)
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Noticia de salud pública (Chile y México): "Los envases con exceso de azúcares, sodio o grasas saturadas llevan octágonos negros visibles en el frente, lo que impulsó a numerosas empresas a reducir azúcar en cereales y bebidas." ¿Qué logró la política?',
    answer: 'Facilitó decisiones informadas y motivó reformulaciones más saludables',
    distractors: [
      'Prohibió penalmente vender cualquier alimento empacado en supermercados',
      'Ocultó la información nutricional para simplificar las etiquetas traseras',
      'Elevó el contenido de azúcar en las bebidas dirigidas al público infantil',
    ],
    rationale: 'El etiquetado frontal claro empoderó a las familias en segundos de compra y generó un incentivo de mercado para que la industria redujera ingredientes nocivos.',
    wrongReasons: [
      'los sellos informan y regulan publicidad infantil, sin prohibir toda venta adulta.',
      'los octágonos hacen la advertencia más visible en el frente del envase.',
      'el efecto documentado fue precisamente la reducción de azúcar en muchos productos.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo agronómico sobre Mesoamérica: "La milpa tradicional siembra juntos maíz, frijol y calabaza: el frijol fija nitrógeno en el suelo, el maíz le da soporte y juntos aportan proteínas vegetales completas." ¿Qué evidencia la milpa?',
    answer: 'Una sinergia ancestral que une nutrición equilibrada y cuidado ecológico',
    distractors: [
      'Un monocultivo industrial dependiente de fertilizantes químicos costosos',
      'Una dieta pobre carente de proteínas vegetales y valor agronómico',
      'Una técnica moderna importada de Europa durante el siglo XX',
    ],
    rationale: 'El policultivo mesoamericano de la milpa demuestra profundo conocimiento agrícola y nutricional desarrollado durante milenios por pueblos indígenas de México y Centroamérica.',
    wrongReasons: [
      'la milpa es un policultivo complementario que fertiliza naturalmente la tierra.',
      'combinar maíz y frijol proporciona precisamente aminoácidos esenciales equilibrados.',
      'su origen es indígena mesoamericano milenario, muy anterior al siglo XX.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Guía sanitaria en España: "La dieta mediterránea tradicional —rica en aceite de oliva virgen, legumbres, verduras de temporada, pescado y comidas compartidas— se asocia con menor riesgo cardiovascular." ¿Qué dos aspectos combina?',
    answer: 'Ingredientes frescos equilibrados junto a hábitos alimentarios convivenciales',
    distractors: [
      'Consumo diario elevado de refrescos azucarados y comida ultraprocesada',
      'Ayunos extremos prolongados evitando verduras, legumbres y aceite de oliva',
      'Alimentación rápida solitaria frente al televisor en menos de diez minutos',
    ],
    rationale: 'Reconocida también como patrimonio cultural, la dieta mediterránea destaca tanto por sus alimentos frescos ricos en grasas saludables como por comer despacio y en compañía.',
    wrongReasons: [
      'se caracteriza por ingredientes frescos y legumbres, opuestos a los ultraprocesados.',
      'verduras, legumbres y aceite de oliva son justamente su base diaria esencial.',
      'la guía resalta explícitamente las comidas compartidas y no el apuro solitario.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Estudio nutricional en ciudades latinoamericanas: en barrios con mercados municipales frescos cerca, las familias consumen 30% más frutas y verduras que en zonas dominadas solo por tiendas de comestibles ultraprocesados. ¿Qué indica el estudio?',
    answer: 'El entorno urbano y el acceso físico influyen decisivamente en la dieta',
    distractors: [
      'La alimentación depende únicamente de fuerza de voluntad sin importar el barrio',
      'Los mercados municipales reducen el consumo familiar de productos frescos',
      'Las tiendas de ultraprocesados ofrecen más frutas frescas que los mercados',
    ],
    rationale: 'El dato del 30% muestra que las políticas de salud pública deben proteger mercados locales asequibles y no limitarse solo a consejos individuales de alimentación.',
    wrongReasons: [
      'la diferencia entre barrios prueba que la disponibilidad física condiciona los hábitos.',
      'cerca de mercados frescos el consumo de frutas y verduras aumenta un treinta por ciento.',
      'el contraste evidencia justo lo opuesto: mayor acceso fresco en mercados municipales.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un festival gastronómico en Lima, una cocinera explica: "Al rescatar papas nativas de los Andes y quinua orgánica en nuestros menús, defendemos tanto el paladar como la biodiversidad campesina." ¿Qué vínculo establece?',
    answer: 'La cocina tradicional puede sostener la economía rural y la agrobiodiversidad',
    distractors: [
      'La alta cocina peruana debe emplear únicamente ingredientes importados',
      'Las papas nativas y la quinua carecen de interés gastronómico contemporáneo',
      'La gastronomía moderna destruye inevitablemente los cultivos andinos',
    ],
    rationale: 'La declaración conecta el prestigio culinario peruano con mercados estables para agricultores andinos que custodian miles de variedades nativas de papa y granos.',
    wrongReasons: [
      'la chef valora ingredientes nativos peruanos en lugar de importaciones.',
      'el rescate culinario eleva precisamente su prestigio y demanda actual.',
      'la alianza entre cocineros y agricultores protege activamente la biodiversidad.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Escuelas públicas de México y Uruguay eliminaron bebidas azucaradas de sus cafeterías escolares e instalaron bebederos de agua potable y huertos pedagógicos. ¿Qué enfoque sanitario aplican?',
    answer: 'Prevención temprana que educa hábitos saludables desde el entorno escolar',
    distractors: [
      'Tratamiento hospitalario tardío ignorando la nutrición infantil diaria',
      'Promoción comercial de golosinas dentro de las aulas de primaria',
      'Eliminación del agua potable para sustituirla por jugos artificiales',
    ],
    rationale: 'Transformar la oferta alimentaria en la escuela crea hábitos saludables duraderos y previene enfermedades crónicas como la diabetes desde la infancia.',
    wrongReasons: [
      'actuar en cafeterías escolares es prevención temprana, no espera hospitalaria.',
      'la medida retiró justamente los productos azucarados del entorno escolar.',
      'los planteles instalaron bebederos de agua potable como opción principal gratuita.',
    ],
  },

  // Topic 5.5 Leisure, Sports, and Community Wellness (6 items)
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Noticia comunitaria (Rosario, Argentina): "Los clubes de barrio organizan torneos mixtos de fútbol, natación y ajedrez con cuotas simbólicas, ofreciendo un espacio seguro para jóvenes después de clase." ¿Qué función social cumplen?',
    answer: 'Promueven recreación inclusiva, amistad y protección juvenil accesible',
    distractors: [
      'Exigen pagos elevados que excluyen a las familias trabajadoras del barrio',
      'Permiten participar únicamente a deportistas profesionales con contrato',
      'Cierran sus instalaciones justo cuando terminan las clases escolares',
    ],
    rationale: 'Los clubes sociales y deportivos de barrio en el Río de la Plata son pilares históricos de integración juvenil, salud física y vida comunitaria a bajo costo.',
    wrongReasons: [
      'las cuotas simbólicas aseguran acceso amplio para las familias del vecindario.',
      'los torneos mixtos y abiertos están pensados para jóvenes del barrio, no solo profesionales.',
      'la noticia destaca precisamente su actividad segura después del horario escolar.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje sobre fútbol femenino en España y Colombia: "Los estadios llenos y el crecimiento de escuelas infantiles femeninas están rompiendo prejuicios históricos sobre qué deportes pertenecen a niñas y niños." ¿Qué transformación refleja?',
    answer: 'Mayor equidad de género y visibilidad para las mujeres en el deporte',
    distractors: [
      'Desinterés general del público por asistir a partidos femeninos',
      'Cierre de ligas juveniles para niñas en España y América Latina',
      'Confirmación de que el deporte colectivo es exclusivo para varones',
    ],
    rationale: 'El lleno en estadios y el auge de academias infantiles reflejan un cambio cultural profundo que amplía referentes deportivos femeninos y derriba estereotipos.',
    wrongReasons: [
      'los estadios llenos prueban entusiasmo creciente y apoyo masivo del público.',
      'las escuelas infantiles femeninas están creciendo en vez de cerrarse.',
      'el reportaje documenta exactamente la superación de viejos prejuicios excluyentes.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Testimonio en un taller de salud mental juvenil en Chile: "Durante años nos enseñaron a aguantar en silencio; hoy hablar con un orientador o caminar en grupo al aire libre se reconoce como señal de valentía." ¿Qué cambio de actitud describe?',
    answer: 'La superación del estigma en torno al cuidado de la salud emocional',
    distractors: [
      'La obligación de ocultar cualquier tristeza o estrés para parecer fuerte',
      'El rechazo juvenil hacia el ejercicio al aire libre y el acompañamiento',
      'La idea de que pedir orientación psicológica demuestra debilidad personal',
    ],
    rationale: 'Redefinir el acto de pedir ayuda como "señal de valentía" ilustra el avance cultural contemporáneo hacia el diálogo abierto sobre bienestar emocional juvenil.',
    wrongReasons: [
      'el testimonio deja atrás la vieja norma de "aguantar en silencio".',
      'caminar en grupo y conversar con orientadores se presentan como hábitos positivos.',
      'el hablante invierte ese estigma al llamar valentía a buscar apoyo.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe sanitario sobre senderismo urbano en Costa Rica y España: los barrios situados a menos de diez minutos a pie de un parque verde registran 27% más caminata semanal y menores niveles de estrés reportado. ¿Qué recomienda esta evidencia a los alcaldes?',
    answer: 'Distribuir parques verdes cercanos en todos los distritos, no solo en zonas ricas',
    distractors: [
      'Concentrar todos los parques en las afueras accesibles solo en automóvil',
      'Sustituir áreas verdes barriales por centros comerciales sin ventilación',
      'Asumir que la distancia hasta los parques no influye en la actividad física',
    ],
    rationale: 'La cercanía peatonal (<10 minutos) impulsa directamente la actividad física y reduce el estrés, convirtiendo la equidad de áreas verdes en una prioridad sanitaria urbana.',
    wrongReasons: [
      'alejar los parques exige automóvil y elimina el beneficio de caminar diez minutos.',
      'eliminar espacios verdes reduciría justamente los beneficios físicos y emocionales.',
      'el aumento del veintisiete por ciento demuestra la fuerte influencia de la proximidad.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Programa municipal de deporte adaptado (Madrid): "Polideportivos públicos ofrecen baloncesto en silla de ruedas, natación adaptada y guías voluntarios para corredores con discapacidad visual." ¿Qué principio guía este programa?',
    answer: 'El derecho inclusivo de toda persona al ocio activo y al deporte comunitario',
    distractors: [
      'La exclusión de personas con discapacidad de los polideportivos públicos',
      'La limitación del deporte comunitario únicamente a competencias sin apoyos',
      'El cobro de tarifas triples a deportistas que requieran adaptaciones',
    ],
    rationale: 'El deporte adaptado integrado en instalaciones municipales públicas garantiza participación plena, salud y comunidad para ciudadanos con diversas capacidades.',
    wrongReasons: [
      'el programa abre y adapta precisamente las instalaciones públicas para incluirlos.',
      'ofrece guías voluntarios y modalidades adaptadas para facilitar la participación.',
      'se trata de un servicio municipal inclusivo, no de barreras tarifarias punitivas.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En numerosos pueblos de México y Perú, las plazas cobran vida al caer la tarde con clases gratuitas de baile comunitario —danzón, salsa o marinera— que reúnen a jubilados y jóvenes. ¿Qué aporte combinan estas tardes de baile?',
    answer: 'Ejercicio cardiovascular alegre, patrimonio musical y cohesión intergeneracional',
    distractors: [
      'Aislamiento silencioso que separa estrictamente a mayores y adolescentes',
      'Competencia comercial privada con entradas inaccesibles para el vecindario',
      'Abandono de las músicas tradicionales en favor del sedentarismo',
    ],
    rationale: 'El baile en plaza pública une salud física, disfrute emocional, transmisión viva de ritmos regionales y convivencia espontánea entre generaciones.',
    wrongReasons: [
      'la escena reúne precisamente a jubilados y jóvenes en una actividad compartida.',
      'las clases en la plaza se describen expresamente como gratuitas y abiertas.',
      'danzón, salsa y marinera celebran ritmos vivos y movimiento activo.',
    ],
  },

  // Topic 5.6 Economic Opportunity and Social Mobility (6 items)
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Reportaje económico en Colombia: "Las cooperativas cafetaleras de comercio justo garantizan un precio mínimo por encima de las caídas del mercado y reinvierten una prima social en escuelas y caminos rurales." ¿Qué protege el comercio justo?',
    answer: 'La estabilidad de ingresos campesinos y el desarrollo comunitario rural',
    distractors: [
      'La compra del café al precio más bajo posible sin transparencia alguna',
      'El abandono de las escuelas rurales para maximizar ganancias intermediarias',
      'La sustitución de pequeños caficultores por intermediarios anónimos',
    ],
    rationale: 'El comercio justo ofrece un piso salarial estable frente a la volatilidad internacional y destina fondos transparentes a infraestructura educativa y comunitaria.',
    wrongReasons: [
      'el precio mínimo garantizado protege precisamente contra precios ruinosos.',
      'la prima social se reinvierte de forma directa en escuelas y caminos del pueblo.',
      'el sistema fortalece cooperativas de pequeños productores reduciendo intermediación.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Informe económico latinoamericano: "Más de la mitad del empleo urbano en varios países pertenece a la economía informal, lo que permite ingresos inmediatos pero deja a las familias sin seguro médico contributivo ni pensión." ¿Qué desafío central señala?',
    answer: 'Crear vías accesibles de formalización que brinden protección social real',
    distractors: [
      'Suponer que los vendedores informales rechazan tener seguro médico o pensión',
      'Asegurar que la economía informal ofrece las pensiones más altas del mercado',
      'Ignorar que las familias informales trabajan largas jornadas para subsistir',
    ],
    rationale: 'Simplificar trámites, reducir costos iniciales y ofrecer crédito justo ayuda a pequeños negocios a formalizarse y acceder a salud y jubilación sin perder su sustento.',
    wrongReasons: [
      'las barreras suelen ser trámites costosos y falta de empleos formales, no desinterés.',
      'el informe aclara precisamente que el empleo informal carece de pensión contributiva.',
      'el sector informal sostiene a millones mediante esfuerzo diario sin red de seguridad.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Caso de emprendimiento social en Guatemala y Perú: una cooperativa de mujeres tejedoras recibe microcrédito con tasa solidaria y capacitación contable; en tres años triplican sus ventas y matriculan a sus hijas en secundaria. ¿Qué relación evidencian estos resultados?',
    answer: 'El acceso financiero equitativo para mujeres multiplica el bienestar educativo familiar',
    distractors: [
      'Los microcréditos con capacitación impiden que los talleres artesanales crezcan',
      'Las ganancias lideradas por mujeres rara vez benefician la educación de sus hijos',
      'Las cooperativas rurales son incapaces de administrar presupuestos contables',
    ],
    rationale: 'El caso confirma un hallazgo bien documentado en desarrollo social: fortalecer la autonomía económica femenina repercute directamente en escolaridad, nutrición y estabilidad familiar.',
    wrongReasons: [
      'triplicar ventas en tres años demuestra crecimiento empresarial concreto y sólido.',
      'los ingresos permitieron precisamente matricular a las hijas en educación secundaria.',
      'la formación contable fortaleció la gestión exitosa de la cooperativa femenina.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista a una joven emprendedora en Monterrey: "No montamos una empresa solo para cuadrar balances; cada mochila reciclada que vendemos financia un taller de oficio para jóvenes del barrio." ¿Qué tipo de iniciativa describe?',
    answer: 'Emprendimiento social con doble meta: sostenibilidad financiera e impacto comunitario',
    distractors: [
      'Negocio tradicional enfocado exclusivamente en lucro sin fin social',
      'Donación ocasional sin modelo productivo ni venta de productos propios',
      'Empresa industrial que descarta el reciclaje por resultar poco rentable',
    ],
    rationale: 'Combinar viabilidad comercial (vender mochilas recicladas) con una misión social medible (talleres juveniles) define con precisión el emprendimiento social contemporáneo.',
    wrongReasons: [
      'la fundadora aclara que el propósito trasciende "solo cuadrar balances".',
      'la iniciativa produce y vende mochilas de forma autosostenible, no solo pide donativos.',
      'utiliza precisamente materiales reciclados como base de su propuesta ecológica.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Boletín económico iberoamericano: "Las pequeñas y medianas empresas (pymes) generan más del sesenta por ciento del empleo formal en España y América Latina, sosteniendo economías de barrio y oficios locales." ¿Qué importancia tienen las pymes?',
    answer: 'Constituyen el principal motor de empleo y cohesión económica local',
    distractors: [
      'Representan menos del cinco por ciento de los puestos de trabajo regionales',
      'Destruyen los oficios tradicionales al operar solo fuera del país',
      'Carecen de impacto relevante sobre la vitalidad comercial de los barrios',
    ],
    rationale: 'Las pymes —panaderías, talleres, clínicas, estudios técnicos— vertebran la mayor parte del empleo formal y mantienen el dinero circulando en las comunidades locales.',
    wrongReasons: [
      'el boletín indica más del sesenta por ciento del empleo formal, no menos del cinco.',
      'las pymes sostienen precisamente oficios y comercios arraigados localmente.',
      'su actividad diaria es el sostén principal de las economías vecinales.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un banco comunitario rural en Ecuador concede préstamos a tasas bajas a jóvenes agricultores para instalar riego por goteo y vender directamente en ferias urbanas. ¿Cómo combate esta medida la desigualdad?',
    answer: 'Aumenta la productividad agrícola y reduce intermediarios que recortan ingresos',
    distractors: [
      'Obliga a los agricultores jóvenes a abandonar el campo hacia la capital',
      'Desperdicia más agua mediante inundación abierta sin tecnología eficiente',
      'Impide que los productores conozcan el precio final pagado por el consumidor',
    ],
    rationale: 'El riego por goteo ahorra agua y mejora cosechas, mientras la venta directa en ferias urbanas permite que un mayor porcentaje del precio final llegue a las familias campesinas.',
    wrongReasons: [
      'la inversión hace viable y digno el proyecto agrícola rural sin forzar éxodo.',
      'el riego por goteo es justamente una técnica de alta eficiencia hídrica.',
      'vender directamente en ferias acerca al productor con el comprador final.',
    ],
  },

  // ==================== UNIT 6 (36 items) ====================
  // Topic 6.1 Climate Change and Ecosystem Conservation (6 items)
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Informe ambiental de Naciones Unidas: "Desde fines de los años ochenta, Costa Rica revirtió la deforestación y duplicó su superficie boscosa combinando áreas protegidas, ecoturismo y pagos por servicios ambientales a propietarios rurales." ¿Cuál fue la clave del logro?',
    answer: 'Alinear incentivos económicos locales con la protección duradera del bosque',
    distractors: [
      'Prohibir cualquier ingreso turístico sostenible en las zonas rurales del país',
      'Talar bosques nativos para sustituirlos por ganadería extensiva sin control',
      'Dejar la conservación exclusivamente sin financiación ni participación local',
    ],
    rationale: 'Compensar a propietarios rurales por conservar bosques e impulsar ecoturismo demostró que la protección ecológica puede generar empleo estable y prosperidad local.',
    wrongReasons: [
      'el ecoturismo responsable fue precisamente uno de los motores económicos del éxito.',
      'la política revirtió la deforestación ganadera recuperando bosque nativo.',
      'el pago por servicios ambientales brindó respaldo económico directo a los dueños rurales.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Estudio satelital sobre la cuenca amazónica (Perú, Colombia, Ecuador y Bolivia): los territorios gestionados por pueblos indígenas registran tasas de deforestación significativamente menores que áreas sin protección comunitaria. ¿Qué demuestra esto?',
    answer: 'La custodia territorial indígena es una defensa probada de la biodiversidad',
    distractors: [
      'La protección forestal funciona solo si se expulsa a todos los habitantes locales',
      'La Amazonía pertenece geográficamente a un único país sudamericano',
      'Los saberes ecológicos indígenas carecen de eficacia verificable por satélite',
    ],
    rationale: 'La evidencia satelital confirma que reconocer derechos territoriales indígenas protege bosques tropicales, almacenamiento de carbono y especies amenazadas de manera sumamente eficaz.',
    wrongReasons: [
      'los datos prueban que la presencia y gestión indígena fortalecen la conservación.',
      'la cuenca amazónica abarca varios países hispanohablantes además de Brasil.',
      'precisamente los estudios satelitales validan la eficacia del manejo comunitario.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo ecológico sobre el Caribe: "Los arrecifes de coral funcionan como guarderías marinas y muros vivos que amortiguan huracanes; perderlos por el calentamiento oceánico golpea a la vez la pesca y la seguridad costera." ¿Qué expresa "muros vivos"?',
    answer: 'Barreras biológicas naturales que protegen las costas frente al oleaje extremo',
    distractors: [
      'Paredes de hormigón construidas sobre la playa para reemplazar corales',
      'Fronteras políticas militares trazadas en medio del mar Caribe',
      'Acuarios cerrados diseñados para exhibir peces tropicales en hoteles',
    ],
    rationale: 'La metáfora "muros vivos" muestra que los corales no son solo belleza submarina: son ecosistemas vivos cuya estructura disipa la energía de tormentas protegiendo pueblos costeros.',
    wrongReasons: [
      'el adjetivo "vivos" subraya que son organismos biológicos naturales, no cemento.',
      'el artículo trata de protección ecológica costera y no de fronteras militares.',
      'se refiere a arrecifes oceánicos abiertos que sostienen pesca y costas.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Constitución de Ecuador (2008): reconoció por primera vez en el mundo derechos propios a la Naturaleza (Pachamama), permitiendo exigir judicialmente la restauración de ríos y ecosistemas dañados. ¿Qué cambio jurídico representa?',
    answer: 'Pasa de ver la naturaleza solo como recurso explotable a sujeto de protección',
    distractors: [
      'Impide legalmente cultivar alimentos o aprovechar agua potable en Ecuador',
      'Elimina toda responsabilidad judicial de las industrias que contaminen ríos',
      'Declara que los ecosistemas carecen de valor propio fuera del mercado',
    ],
    rationale: 'Reconocer Derechos de la Naturaleza inspiró un enfoque jurídico ecocéntrico —arraigado en la cosmovisión andina de la Pachamama— para exigir prevención y restauración ecológica.',
    wrongReasons: [
      'la norma promueve uso sostenible y respeto ecológico, no prohíbe alimentarse.',
      'por el contrario, amplía las vías judiciales para sancionar daños ambientales.',
      'precisamente otorga valor intrínseco a ecosistemas más allá de su precio comercial.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Campaña juvenil ambiental (España y México): "Participa en la reforestación con especies autóctonas resistentes a la sequía; plantar árboles adaptados al clima local multiplica su supervivencia y protege polinizadores." ¿Por qué elegir especies autóctonas?',
    answer: 'Se adaptan mejor al ecosistema local y sostienen fauna nativa',
    distractors: [
      'Consumen el triple de agua que las especies exóticas invasoras',
      'Expulsan a abejas y aves locales de los parques y laderas',
      'Resultan incapaces de sobrevivir a las temperaturas propias de la región',
    ],
    rationale: 'Las plantas nativas han evolucionado junto al suelo, la lluvia y los polinizadores de cada región, asegurando mayor resistencia a sequías y equilibrio ecológico.',
    wrongReasons: [
      'las especies autóctonas requieren menos riego adicional por estar adaptadas al clima.',
      'la campaña señala explícitamente que protegen a los polinizadores locales.',
      'su ventaja principal es justamente resistir las condiciones climáticas de su territorio.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reserva de la biosfera de la mariposa monarca (Michoacán, México): cada otoño millones de mariposas viajan miles de kilómetros desde Canadá y Estados Unidos hasta los bosques de oyamel, exigiendo protección conjunta de tres países. ¿Qué ilustra esta migración?',
    answer: 'La conservación de especies migratorias exige cooperación internacional continua',
    distractors: [
      'Las fronteras políticas detienen el desplazamiento natural de la fauna',
      'Basta proteger un solo bosque mexicano aunque desaparezca el alimento en ruta',
      'Las mariposas monarca habitan todo el año en un único municipio sin migrar',
    ],
    rationale: 'Proteger a la mariposa monarca requiere conservar a la vez los bosques de hibernación en México y los corredores de algodoncillo en Estados Unidos y Canadá.',
    wrongReasons: [
      'la migración continental cruza precisamente tres naciones sin reconocer fronteras.',
      'si falta hábitat o alimento en cualquier etapa del viaje, toda la población corre riesgo.',
      'el texto describe explícitamente un viaje anual de miles de kilómetros.',
    ],
  },

  // Topic 6.2 Water, Agriculture, and Resource Management (6 items)
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Informe científico andino: "El acelerado retroceso de glaciares tropicales en la Cordillera Blanca de Perú amenaza el caudal estacional que abastece de agua potable, riego e hidroelectricidad a valles enteros durante la estación seca." ¿Cuál es el riesgo central?',
    answer: 'Escasez crítica de agua potable, agrícola y energética en temporadas secas',
    distractors: [
      'Aumento permanente e ilimitado de reservas de hielo en las cumbres andinas',
      'Desaparición de toda necesidad de agua dulce en los valles agrícolas peruanos',
      'Impacto confinado únicamente al turismo alpino sin afectar a las ciudades',
    ],
    rationale: 'Los glaciares tropicales actúan como reservorios naturales que liberan agua en meses sin lluvia; su pérdida compromete consumo humano, cosechas y generación eléctrica.',
    wrongReasons: [
      'el informe reporta retroceso acelerado del hielo, no incremento de reservas.',
      'valles y ciudades dependen vitalmente de ese caudal durante la estación seca.',
      'el impacto alcanza agua potable, agricultura e hidroelectricidad para millones.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica agrícola en Andalucía y Murcia: "Ante sequías recurrentes, cooperativas agrícolas combinan riego localizado por goteo, sensores de humedad y reutilización de aguas depuradas para producir alimentos con la mitad de agua." ¿Qué enfoque demuestran?',
    answer: 'Innovación hídrica eficiente para adaptar la agricultura al estrés climático',
    distractors: [
      'Despilfarro deliberado de acuíferos subterráneos sin medición técnica',
      'Abandono total de la agricultura mediterránea frente a años secos',
      'Rechazo a reutilizar agua tratada con estándares sanitarios rigurosos',
    ],
    rationale: 'Sensores, goteo y agua regenerada permiten mantener la producción alimentaria reduciendo a la mitad la presión sobre ríos y acuíferos amenazados.',
    wrongReasons: [
      'el objetivo explícito de los sensores es evitar el despilfarro y ahorrar agua.',
      'las cooperativas se adaptan tecnológicamente en lugar de abandonar el campo.',
      'la reutilización segura de aguas depuradas forma parte esencial de su solución.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Comparativa alimentaria de la FAO en América Latina: cerca de un tercio de los alimentos producidos se pierde en transporte deficiente o se desperdicia en hogares y comercios, mientras millones padecen inseguridad alimentaria. ¿Qué acción aborda esta paradoja?',
    answer: 'Mejorar cadenas de frío, bancos de alimentos y consumo doméstico planificado',
    distractors: [
      'Aumentar el desperdicio comercial para mantener los estantes siempre llenos',
      'Ignorar las pérdidas en transporte porque la producción global ya es suficiente',
      'Prohibir que supermercados donen alimentos aptos cercanos a su fecha límite',
    ],
    rationale: 'Atacar pérdidas postcosecha (refrigeración y caminos) junto con desperdicio urbano (bancos de alimentos y planificación familiar) mejora la nutrición sin talar más tierras.',
    wrongReasons: [
      'incrementar desperdicios agrava tanto el hambre como las emisiones agrícolas.',
      'perder un tercio en transporte y comercios es precisamente el fallo por corregir.',
      'facilitar donaciones seguras a bancos de alimentos rescata comida nutritiva.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Testimonio de una agricultora agroecológica en Chiapas: "La tierra no es una fábrica que se exprime hasta secarla; si la alimentas con composta y rotación de cultivos, te cuida durante generaciones." ¿Qué actitud expresa la metáfora?',
    answer: 'Cuidado regenerativo del suelo a largo plazo frente a explotación extractiva',
    distractors: [
      'Búsqueda de ganancia máxima inmediata sin importar el agotamiento del suelo',
      'Desprecio hacia la composta orgánica y la rotación tradicional de cultivos',
      'Convicción de que la agricultura debe reemplazarse por fábricas químicas',
    ],
    rationale: 'Oponer la metáfora de la "fábrica que se exprime" a un ser vivo que "te cuida si lo alimentas" sintetiza la ética agroecológica de reciprocidad y fertilidad duradera.',
    wrongReasons: [
      'la agricultora rechaza expresamente exprimir el suelo para beneficio pasajero.',
      'ella defiende la composta y la rotación como claves de fertilidad duradera.',
      'su frase critica justamente tratar el campo como una fábrica mecánica.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Proyecto comunitario en Ciudad de México: "Miles de viviendas en alcaldías con cortes de agua han instalado sistemas de captación de agua de lluvia con filtros sencillos que cubren necesidades domésticas durante meses." ¿Qué ventaja ofrece esta técnica?',
    answer: 'Aprovecha la lluvia estacional reduciendo la presión sobre acuíferos urbanos',
    distractors: [
      'Agota más rápido los pozos profundos subterráneos de la capital',
      'Prohíbe el uso del agua filtrada en viviendas sin red constante',
      'Funciona únicamente en regiones donde nunca llueve durante el año',
    ],
    rationale: 'La cosecha doméstica de lluvia alivia la escasez en colonias periféricas, ahorra gastos en pipas y disminuye la sobreexplotación del acuífero del valle.',
    wrongReasons: [
      'captar agua de lluvia reduce precisamente la extracción de pozos subterráneos.',
      'los sistemas están diseñados expresamente para hogares con suministro intermitente.',
      'se apoya justamente en las intensas lluvias estivales del valle de México.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En Perú, ingenieros e historiadores rehabilitan las "amunas", canales preincaicos que infiltran agua de lluvia en las montañas altas para que brote meses después en manantiales de los valles secos. ¿Qué enseña esta iniciativa?',
    answer: 'La ingeniería ancestral puede complementar soluciones hídricas modernas',
    distractors: [
      'Las técnicas hidráulicas preincaicas resultan obsoletas e inútiles hoy',
      'Solo las represas gigantes de concreto sirven para almacenar agua andina',
      'La ciencia moderna rechaza aprender de sistemas comunitarios antiguos',
    ],
    rationale: 'Recuperar las amunas demuestra que la "siembra y cosecha de agua" ancestral ofrece soluciones basadas en la naturaleza de bajo costo y altísimo valor ante el cambio climático.',
    wrongReasons: [
      'su rehabilitación actual prueba su vigencia técnica frente al estrés hídrico.',
      'las amunas almacenan agua naturalmente en el subsuelo complementando represas.',
      'ingenieros contemporáneos colaboran activamente con comunidades para restaurarlas.',
    ],
  },

  // Topic 6.3 Migration, Borders, and Humanitarian Response (6 items)
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Informe demográfico regional: "En la última década, Colombia, Perú, Chile, Ecuador, Costa Rica y España han acogido a millones de migrantes latinoamericanos, consolidando grandes flujos migratorios intrarregionales." ¿Qué matiz aporta este informe?',
    answer: 'Una enorme parte de la migración ocurre entre países vecinos hispanohablantes',
    distractors: [
      'Toda migración latinoamericana se dirige exclusivamente hacia un solo país',
      'Los países de Sudamérica nunca reciben poblaciones migrantes ni refugiadas',
      'España ha dejado por completo de recibir estudiantes y familias americanas',
    ],
    rationale: 'Comprender los flujos intrarregionales corrige la simplificación de creer que la movilidad latinoamericana ocurre únicamente en dirección hacia Norteamérica.',
    wrongReasons: [
      'el informe enumera seis destinos principales dentro de América Latina y España.',
      'Colombia, Perú, Chile y Ecuador acogen millones de personas migrantes hermanas.',
      'España figura explícitamente entre los grandes países receptores mencionados.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje sobre el Corredor Seco de Centroamérica: "Tres cosechas perdidas consecutivas por sequía extrema empujaron a familias agricultoras de Guatemala y Honduras a migrar hacia ciudades y otros países." ¿Qué fenómeno ejemplifica?',
    answer: 'La migración climática provocada por crisis ambientales y pérdida agrícola',
    distractors: [
      'El turismo voluntario de verano en regiones costeras prósperas',
      'La ausencia total de relación entre clima extremo y movilidad humana',
      'El exceso de lluvias estables que triplicó las cosechas campesinas',
    ],
    rationale: 'Cuando sequías prolongadas o huracanes destruyen el sustento agrícola reiteradamente, el cambio climático se convierte en factor directo de expulsión migratoria.',
    wrongReasons: [
      'las familias abandonan su tierra por necesidad de sustento y no por ocio turístico.',
      'el reportaje vincula directamente la sequía extrema con el desplazamiento familiar.',
      'la causa descrita fueron tres cosechas perdidas por sequía, no abundancia.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica de Veracruz, México: "Desde 1995, el grupo ciudadano Las Patronas cocina arroz y frijoles cada mañana y entrega bolsas de comida y agua a personas migrantes en tránsito por las vías férreas." ¿Qué actitud expresa su labor?',
    answer: 'Solidaridad humanitaria cotidiana que afirma la dignidad de cada persona',
    distractors: [
      'Indiferencia comunitaria ante el sufrimiento de viajeros vulnerables',
      'Actividad comercial lucrativa para vender alimentos caros en estaciones',
      'Campaña política para cerrar albergues humanitarios en el sureste mexicano',
    ],
    rationale: 'Reconocidas internacionalmente con premios de derechos humanos, Las Patronas encarnan la empatía civil de base hacia personas en situación de tránsito vulnerable.',
    wrongReasons: [
      'cocinar diariamente durante décadas refleja compromiso solidario, no indiferencia.',
      'la entrega de alimento y agua es completamente gratuita y desinteresada.',
      'su ejemplo inspira y respalda la red de apoyo humanitario en toda la región.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Evaluación del Estatuto Temporal de Protección en Colombia: regularizar la situación migratoria permitió a cientos de miles de familias acceder a vacunación, matrícula escolar y contratos formales tributarios. ¿Qué muestra esta experiencia?',
    answer: 'La integración regular beneficia tanto a migrantes como a la sociedad receptora',
    distractors: [
      'La regularización impide que los niños migrantes asistan a escuelas locales',
      'Mantener a las familias sin documentos mejora la recaudación fiscal pública',
      'Los programas de protección temporal carecen de efectos sanitarios positivos',
    ],
    rationale: 'Permitir empleo formal, escolaridad y salud preventiva fortalece la cohesión social, la salud pública colectiva y los aportes fiscales locales.',
    wrongReasons: [
      'el estatuto facilitó expresamente la matrícula escolar de los niños migrantes.',
      'los contratos formales tributarios aumentan la contribución fiscal frente a la irregularidad.',
      'el acceso a vacunación mejoró la salud comunitaria general del país receptor.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Guía de acogida escolar (Madrid): "El aula de enlace acompaña a estudiantes recién llegados durante sus primeros meses con refuerzo lingüístico, mediación familiar y actividades conjuntas con sus compañeros." ¿Qué busca el aula de enlace?',
    answer: 'Facilitar una adaptación académica y social cálida dentro de la escuela',
    distractors: [
      'Separar permanentemente a los alumnos recién llegados durante años',
      'Evaluar a los estudiantes con exámenes punitivos desde su primer día',
      'Impedir que las familias migrantes se comuniquen con el profesorado',
    ],
    rationale: 'El apoyo transitorio combinado con actividades compartidas y mediación familiar acelera la integración escolar sin estigmatizar a los recién llegados.',
    wrongReasons: [
      'la guía aclara que es un acompañamiento inicial temporal con actividades conjuntas.',
      'el enfoque es formativo y de acogida, no punitivo.',
      'la mediación familiar fortalece explícitamente el puente entre hogar y escuela.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un encuentro binacional de alcaldes fronterizos, ambos ediles coinciden en que invertir en empleos locales, escuelas técnicas y agricultura resiliente en comunidades de origen hace que migrar sea una opción y no una obligación desesperada. ¿Qué principio defienden?',
    answer: 'Atender las causas estructurales en origen para garantizar el derecho a elegir',
    distractors: [
      'Ignorar las condiciones económicas de las regiones rurales expulsoras',
      'Prohibir el desarrollo educativo en comunidades pequeñas fronterizas',
      'Afirmar que el desarrollo local nunca influye en la decisión de migrar',
    ],
    rationale: 'Abordar las raíces estructurales —empleo digno, educación y adaptación climática— amplía la libertad real de las familias para quedarse con dignidad o migrar de forma segura.',
    wrongReasons: [
      'los alcaldes proponen precisamente invertir en oportunidades dentro de las regiones de origen.',
      'las escuelas técnicas figuran entre las inversiones prioritarias defendidas.',
      'ambos sostienen que mejorar oportunidades locales transforma la necesidad en elección libre.',
    ],
  },

  // Topic 6.4 Human Rights, Equity, and Civic Participation (6 items)
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Nota jurídica internacional (Convenio 169 de la OIT): "Los Estados deben realizar una consulta previa, libre e informada con los pueblos indígenas antes de aprobar proyectos mineros o de infraestructura que afecten sus tierras." ¿Qué garantiza esta consulta?',
    answer: 'El derecho indígena a participar con voz vinculante en su territorio',
    distractors: [
      'El permiso de iniciar obras sin avisar jamás a las comunidades vecinas',
      'La obligación de aceptar todo proyecto industrial sin leer estudios ambientales',
      'La anulación de los derechos territoriales de las comunidades originarias',
    ],
    rationale: 'La consulta previa, libre e informada reconoce a los pueblos indígenas como titulares de derechos colectivos que deben recibir información transparente antes de cualquier intervención.',
    wrongReasons: [
      'la palabra "previa" exige diálogo antes de aprobar o iniciar cualquier obra.',
      '"Libre e informada" garantiza evaluar riesgos sin presiones ni imposiciones.',
      'el convenio protege y afirma los derechos territoriales y culturales indígenas.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica parlamentaria (México y España): "Las leyes de paridad de género en listas electorales elevaron la representación femenina en congresos y ayuntamientos, incorporando agendas de cuidados y equidad salarial al debate público." ¿Qué efecto político documenta?',
    answer: 'La representación diversa amplía los temas sociales atendidos por la ley',
    distractors: [
      'La paridad electoral redujo la presencia de mujeres en los parlamentos',
      'Las legisladoras evitaron debatir asuntos de cuidados o salarios justos',
      'Las leyes de paridad eliminaron el derecho al voto de los varones',
    ],
    rationale: 'La participación equitativa en espacios legislativos enriquece la agenda democrática al visibilizar políticas de corresponsabilidad, brecha salarial y protección social.',
    wrongReasons: [
      'la crónica señala precisamente un aumento significativo de mujeres electas.',
      'esas agendas entraron con fuerza al debate gracias a una representación más plural.',
      'la paridad busca equilibrio entre mujeres y hombres sin restringir el voto de nadie.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Discurso de una estudiante en un modelo juvenil de Naciones Unidas (Montevideo): "La democracia no se guarda en una urna cada cuatro años; se practica cada lunes escuchando al que piensa distinto." ¿Cuál es la idea clave de su discurso?',
    answer: 'La ciudadanía democrática requiere diálogo respetuoso y acción continua diaria',
    distractors: [
      'Las elecciones periódicas son innecesarias y deberían suspenderse',
      'La participación cívica termina por completo al salir del colegio electoral',
      'Debatir con personas de opiniones distintas debilita la convivencia',
    ],
    rationale: 'Al contrastar la urna cuatrienal con el "cada lunes", la oradora subraya que el voto es solo el inicio de una cultura democrática viva basada en escucha y pluralismo.',
    wrongReasons: [
      'el discurso valora ir más allá del voto sin proponer eliminar elecciones.',
      'la frase afirma exactamente lo opuesto: la democracia continúa todos los días.',
      'escuchar a quien piensa distinto se presenta como hábito cívico esencial.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe sobre libertad de prensa en América Latina: los municipios donde existen radios comunitarias y periódicos locales independientes registran menor corrupción presupuestaria y mayor rendición de cuentas. ¿Qué función democrática cumplen estos medios?',
    answer: 'Ejercen vigilancia ciudadana y transparencia sobre el uso de fondos públicos',
    distractors: [
      'Ocultan los presupuestos municipales para evitar preguntas vecinales',
      'Reemplazan los parlamentos locales imponiendo leyes sin debate',
      'Demuestran que el periodismo independiente perjudica la rendición de cuentas',
    ],
    rationale: 'El periodismo local independiente investiga licitaciones, informa a los vecinos y fortalece los controles cívicos que disuaden el mal uso de recursos públicos.',
    wrongReasons: [
      'su labor consiste precisamente en transparentar presupuestos ante la ciudadanía.',
      'la prensa fiscaliza e informa sin sustituir los órganos legislativos.',
      'el informe asocia expresamente la prensa independiente con mayor rendición de cuentas.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Ordenanza de accesibilidad urbana (Buenos Aires y Madrid): "Todas las nuevas paradas de autobús deben incluir rampas, señalización en braille y avisos sonoros de llegada para garantizar movilidad autónoma." ¿Qué derecho protege esta ordenanza?',
    answer: 'La igualdad de acceso al espacio y transporte público para personas con discapacidad',
    distractors: [
      'La exclusión del transporte público para usuarios de sillas de ruedas',
      'La eliminación de señales visuales y auditivas en las avenidas urbanas',
      'La reserva exclusiva de las paradas de autobús para automóviles privados',
    ],
    rationale: 'Rampas, braille y avisos sonoros aplican el diseño universal en el transporte urbano, asegurando dignidad y desplazamiento independiente a toda la población.',
    wrongReasons: [
      'las rampas garantizan precisamente el abordaje seguro en silla de ruedas.',
      'la norma suma señales táctiles y sonoras en lugar de eliminarlas.',
      'las mejoras fortalecen el transporte colectivo público accesible.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Un colectivo estudiantil universitario en Lima organiza clínicas jurídicas gratuitas los sábados para orientar a trabajadores y vecinos sobre derechos laborales y arrendamiento. ¿Qué valor cívico ilustra?',
    answer: 'El servicio profesional solidario para ampliar el acceso real a la justicia',
    distractors: [
      'El cobro de honorarios privados elevados a vecinos de bajos ingresos',
      'La desvinculación total de las facultades de derecho respecto a su comunidad',
      'La sustitución de los jueces oficiales por asambleas estudiantiles',
    ],
    rationale: 'Las clínicas jurídicas universitarias acercan orientación legal comprensible a personas que no pueden costear abogados, fortaleciendo a la vez la ética social de los estudiantes.',
    wrongReasons: [
      'el texto señala expresamente que las asesorías sabatinas son gratuitas.',
      'el proyecto enlaza directamente el aula universitaria con necesidades barriales.',
      'los alumnos brindan orientación ciudadana sin arrogarse funciones judiciales.',
    ],
  },

  // Topic 6.5 Media Literacy and Public Discourse (6 items)
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Guía de plataformas de verificación como Chequeado (Argentina) y Maldita (España): "Antes de reenviar un audio alarmante en grupos familiares, verifica quién lo emite, su fecha real y si existe una fuente primaria oficial." ¿Cuál es el objetivo de esta guía?',
    answer: 'Frenar la propagación impulsiva de bulos y noticias falsas mediante verificación',
    distractors: [
      'Animar a reenviar cadenas urgentes cuanto antes sin comprobar su origen',
      'Rechazar cualquier informe médico o científico emitido por fuentes oficiales',
      'Suponer que todo mensaje reenviado muchas veces es automáticamente cierto',
    ],
    rationale: 'Detenerse a comprobar autoría, fecha y fuente primaria rompe el ciclo emocional del rumor viral y promueve un discurso público más responsable.',
    wrongReasons: [
      'la guía pide exactamente lo opuesto: verificar antes de reenviar mensajes.',
      'consulta precisamente fuentes primarias oficiales para contrastar afirmaciones.',
      'la popularidad viral de una cadena no garantiza jamás su veracidad factual.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comparación periodística: Texto A: "El Ayuntamiento aprobó hoy el presupuesto anual con 19 votos a favor y 11 en contra." Texto B: "Esta decisión miope hipoteca el futuro de nuestros parques." ¿Cómo se distinguen ambos textos?',
    answer: 'El Texto A informa un hecho verificable; el Texto B expresa una opinión editorial',
    distractors: [
      'Ambos fragmentos son reportes estrictamente neutrales sin adjetivos valorativos',
      'El Texto A emplea lenguaje emocional mientras el Texto B solo aporta cifras',
      'Ninguno de los dos textos guarda relación con decisiones municipales',
    ],
    rationale: 'Distinguir verbos y cifras neutrales ("aprobó con 19 votos") de juicios valorativos ("decisión miope", "hipoteca") es esencial para la alfabetización mediática y las preguntas AP.',
    wrongReasons: [
      'el Texto B contiene claramente calificativos valorativos propios de opinión.',
      'la distribución es exactamente inversa: el Texto A aporta el dato y el B opina.',
      'ambos se refieren a la aprobación de una decisión del Ayuntamiento.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Estudio sobre consumo informativo juvenil en español: 69% conoce las noticias primero mediante videos breves en redes, pero solo 24% abre el enlace del artículo completo para revisar las fuentes citadas. ¿Qué vulnerabilidad revela este dato?',
    answer: 'El riesgo de quedarse en titulares sensacionalistas sin contexto ni evidencia',
    distractors: [
      'El hecho de que la mayoría verifica siempre las fuentes originales completas',
      'La ausencia total de noticias sobre actualidad en redes sociales juveniles',
      'La garantía de que un video de treinta segundos agota todos los matices',
    ],
    rationale: 'Informarse solo por clips breves sin consultar fuentes completas expone a los usuarios a recortes sacados de contexto, errores y manipulación emocional.',
    wrongReasons: [
      'apenas el veinticuatro por ciento abre el artículo completo para comprobar fuentes.',
      'el sesenta y nueve por ciento sí recibe noticias a través de redes sociales.',
      'un clip breve rara vez ofrece datos primarios, metodología o posturas contrarias.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Taller de alfabetización mediática en colegios de Colombia: los estudiantes analizan una foto viral de una inundación mediante búsqueda inversa y descubren que fue tomada hace ocho años en otro continente. ¿Qué destreza practican?',
    answer: 'Comprobación visual de contexto temporal y geográfico ante imágenes recicladas',
    distractors: [
      'Creación de montajes engañosos para confundir a los vecinos de la ciudad',
      'Aceptación automática de toda fotografía impactante publicada sin fecha',
      'Prohibición del periodismo fotográfico en medios escolares y locales',
    ],
    rationale: 'Reciclar fotografías reales de otros años o lugares es una táctica habitual de desinformación; la búsqueda inversa enseña a verificar contexto antes de creer o compartir.',
    wrongReasons: [
      'el taller entrena pensamiento crítico verificador, no fabricación de engaños.',
      'los alumnos cuestionaron y comprobaron la imagen en lugar de aceptarla sin más.',
      'el ejercicio promueve periodismo visual riguroso y bien contextualizado.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Manual de estilo periodístico (Iberoamérica): "Cuando una noticia aborda un tema polémico de salud o ambiente, el periodista debe consultar especialistas independientes y evitar equiparar evidencia científica sólida con rumores sin sustento." ¿Qué norma defiende?',
    answer: 'Rigor informativo basado en fuentes expertas y evidencia comprobable',
    distractors: [
      'Publicar rumores anónimos con igual peso que estudios médicos revisados',
      'Omitir por completo la consulta a científicos en temas de salud pública',
      'Redactar titulares engañosos que contradigan el cuerpo de la noticia',
    ],
    rationale: 'El periodismo ético distingue el falso equilibrio (dar igual tribuna a rumores infundados) del rigor profesional respaldado por evidencia verificada.',
    wrongReasons: [
      'el manual advierte explícitamente contra igualar rumores con evidencia científica.',
      'exige justamente consultar especialistas independientes en temas técnicos.',
      'el rigor periodístico exige coherencia fiel entre titular y hechos comprobados.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En un foro cívico en Chile, moderadores acuerdan normas claras de debate: responder a los argumentos con datos, evitar ataques personales y conceder tiempo igual a todas las posturas. ¿Qué efecto busca este formato?',
    answer: 'Elevar la calidad del diálogo público sustituyendo agravios por razones',
    distractors: [
      'Impedir que los ciudadanos expresen desacuerdos legítimos sobre políticas',
      'Favorecer los gritos e insultos personales para captar más audiencia',
      'Conceder la palabra únicamente a un participante eliminando réplicas',
    ],
    rationale: 'Las reglas deliberativas protegen el pluralismo constructivo: permiten discrepar con firmeza sobre ideas mientras preservan el respeto hacia las personas.',
    wrongReasons: [
      'el foro protege el debate plural dando tiempo igual a distintas posturas.',
      'las normas prohíben explícitamente los ataques personales y el agravio.',
      'otorgar tiempo equitativo garantiza diálogo abierto y derecho de réplica.',
    ],
  },

  // Topic 6.6 Global Cooperation and Sustainable Futures (6 items)
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Informe sobre economía circular (España y América Latina): "En vez de fabricar aparatos imposibles de abrir que terminan en vertederos, las leyes de derecho a reparar exigen piezas de repuesto y diseños modulares duraderos." ¿Qué combate esta política?',
    answer: 'La obsolescencia rápida y la acumulación creciente de residuos electrónicos',
    distractors: [
      'La existencia de talleres locales dedicados a reparar aparatos domésticos',
      'La fabricación de productos duraderos que funcionen durante muchos años',
      'El ahorro económico familiar logrado al arreglar un equipo averiado',
    ],
    rationale: 'El derecho a reparar es un pilar de la economía circular que extiende la vida útil de electrodomésticos y dispositivos, apoyando técnicos locales y recortando basura electrónica.',
    wrongReasons: [
      'exigir piezas de repuesto fortalece precisamente a los talleres locales de reparación.',
      'la política promueve la durabilidad y el diseño modular reparable.',
      'reparar un aparato ahorra dinero a las familias frente a comprar uno nuevo.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comunicado de la Cumbre Iberoamericana: "Veintidós países coordinan becas universitarias, redes científicas contra enfermedades tropicales y archivos digitales de patrimonio común en español y portugués." ¿Qué ilustra esta iniciativa?',
    answer: 'La cooperación multilateral basada en lazos culturales y metas compartidas',
    distractors: [
      'El aislamiento científico de cada país negándose a compartir investigaciones',
      'La exclusión de las universidades latinoamericanas de programas de becas',
      'La competencia hostil para cerrar archivos históricos públicos regionales',
    ],
    rationale: 'El espacio iberoamericano demuestra cómo el idioma y la historia compartida facilitan alianzas multilaterales concretas en educación superior, salud pública y cultura.',
    wrongReasons: [
      'veintidós países colaboran abiertamente compartiendo becas, ciencia y archivos.',
      'las universidades latinoamericanas son protagonistas centrales de estas redes.',
      'el proyecto digitaliza y abre el patrimonio común en lugar de cerrarlo.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Dos comentarios sobre acción climática: Joven A: "Sin tratados internacionales vinculantes que reduzcan emisiones industriales, no frenaremos el calentamiento." Vecina B: "Nuestros huertos urbanos y carriles bici locales también cambian hábitos y presionan gobiernos." ¿Qué síntesis integra mejor ambas visiones?',
    answer: 'La transformación sostenible requiere tratados globales y acción local a la vez',
    distractors: [
      'Las iniciativas locales hacen totalmente innecesarios los acuerdos internacionales',
      'Los ciudadanos comunes no deben hacer nada hasta que firmen todos los países',
      'Los tratados climáticos prohíben crear huertos urbanos o ciclovías locales',
    ],
    rationale: 'Ambas escalas se refuerzan mutuamente: los acuerdos globales fijan metas estructurales industriales mientras la acción vecinal genera cultura ecológica y respaldo político.',
    wrongReasons: [
      'el Joven A recuerda con razón que las emisiones industriales exigen pactos globales.',
      'la Vecina B muestra que la acción cotidiana transforma hábitos e impulsa políticas.',
      'las metas climáticas internacionales alientan expresamente movilidad limpia y huertos.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En una conferencia sobre océanos en Chile, una oceanógrafa declara: "El Pacífico no reconoce mapas políticos; si no protegemos juntos las rutas de ballenas y pesquerías, perderemos todos." ¿Qué recurso persuasivo utiliza?',
    answer: 'Apela a la interdependencia ecológica compartida por encima de fronteras',
    distractors: [
      'Propone eliminar la pesca artesanal sostenible en toda la costa sudamericana',
      'Afirma que los océanos se regeneran solos sin ninguna regulación conjunta',
      'Defiende que cada país explote libremente especies migratorias sin acuerdos',
    ],
    rationale: 'Personificar el océano que "no reconoce mapas políticos" hace evidente la interdependencia compartida y persuade sobre la necesidad urgente de corredores marinos internacionales.',
    wrongReasons: [
      'la científica pide proteger pesquerías sostenibles, no destruir la pesca artesanal.',
      'advierte precisamente que sin protección conjunta todas las naciones perderán.',
      'su argumento defiende acuerdos multilaterales frente a la explotación sin control.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Proyecto transfronterizo entre Ecuador y Perú: "Guardaparques y científicos de ambos países monitorean juntos bosques de neblina compartidos, intercambiando datos de fauna y programas escolares de educación ambiental." ¿Qué refleja este proyecto?',
    answer: 'Diplomacia ambiental práctica que protege ecosistemas compartidos',
    distractors: [
      'Conflicto fronterizo que impide el intercambio de datos científicos',
      'Explotación acelerada de bosques de neblina sin vigilancia ecológica',
      'Exclusión de las escuelas locales de las actividades de conservación',
    ],
    rationale: 'El monitoreo conjunto de bosques transfronterizos muestra cómo la ciencia y la educación ambiental fortalecen la paz regional y la preservación ecológica.',
    wrongReasons: [
      'ambos países cooperan estrechamente compartiendo personal y datos científicos.',
      'el proyecto vigila y conserva los bosques de neblina en lugar de explotarlos.',
      'los programas escolares ambientales forman parte explícita de la iniciativa.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Foro juvenil iberoamericano sobre futuros sostenibles (2025): jóvenes de quince países presentan prototipos de filtros solares de agua, apps de lenguas indígenas y cooperativas textiles limpias. ¿Qué visión del futuro hispanohablante proyecta este foro?',
    answer: 'Una juventud protagonista que une innovación técnica, diversidad y sostenibilidad',
    distractors: [
      'Una generación pasiva desconectada de los retos ambientales y culturales',
      'La oposición inevitable entre tecnología moderna y lenguas originarias',
      'La imposibilidad de colaborar entre jóvenes de distintos países hispanos',
    ],
    rationale: 'Los proyectos juveniles integran ciencia aplicada, preservación lingüística y economía verde, mostrando creatividad colaborativa frente a los desafíos del siglo XXI.',
    wrongReasons: [
      'los prototipos concretos demuestran iniciativa activa y compromiso social.',
      'las aplicaciones de lenguas indígenas demuestran alianza positiva con la tecnología.',
      'reunir quince países prueba la vitalidad de la colaboración juvenil panhispánica.',
    ],
  },
];

module.exports = { APSPL_ITEMS_U5_U6 };

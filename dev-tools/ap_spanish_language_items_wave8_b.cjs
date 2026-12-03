#!/usr/bin/env node
'use strict';

// AP Spanish Language and Culture Wave 8 Deepening Items Part B (60 original UTF-8 Spanish items):
// Unit 4 (Science & Technology):   20 items (4.1:3, 4.2:4, 4.3:4, 4.4:3, 4.5:3, 4.6:3)
// Unit 5 (Quality of Life):        20 items (5.1:4, 5.2:4, 5.3:3, 5.4:3, 5.5:3, 5.6:3)
// Unit 6 (Global Challenges):      20 items (6.1:4, 6.2:4, 6.3:3, 6.4:3, 6.5:3, 6.6:3)

const APSPL_ITEMS_WAVE8_B = [
  // ==================== UNIT 4: SCIENCE & TECHNOLOGY IN OUR LIVES (20) ====================
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje rural (Oaxaca / Andes): "Cuando llegó la antena comunitaria de internet libre, los artesanos comenzaron a vender sin intermediarios y los estudiantes dejaron de caminar tres kilómetros para descargar tareas." ¿Qué impacto principal muestra el reportaje?',
    answer: 'La conectividad asequible reduce barreras educativas y fortalece la autonomía económica rural',
    distractors: [
      'El acceso a internet obligó a cerrar las escuelas locales y talleres artesanales',
      'La antena comunitaria sirvió únicamente para videojuegos nocturnos sin utilidad escolar',
      'Los intermediarios comerciales duplicaron sus comisiones gracias a la red libre',
    ],
    rationale: 'El texto muestra dos beneficios directos de cerrar la brecha digital rural: ahorro de tiempo y acceso escolar para estudiantes junto con comercio más justo para artesanos locales.',
    wrongReasons: [
      'la conectividad apoyó tanto las tareas escolares como las ventas artesanales en el pueblo.',
      'el reportaje destaca fines educativos y productivos concretos, no ocio aislado.',
      'vender directamente permitió prescindir de intermediarios abusivos en lugar de enriquecerlos.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Tabla de conectividad (América Latina): Hogares con banda ancha fija: zonas urbanas 78%, zonas rurales 34%; alfabetización digital en adultos mayores de 65 años: 29%. ¿Qué revela el análisis conjunto?',
    answer: 'La brecha digital es doble: combina desigualdad geográfica de infraestructura y brecha generacional',
    distractors: [
      'El acceso digital rural ya superó ampliamente la cobertura de las capitales urbanas',
      'Los adultos mayores dominan las plataformas digitales con mayor soltura que los jóvenes',
      'Basta regalar teléfonos sin capacitación ni antenas rurales para cerrar toda brecha',
    ],
    rationale: 'La distancia entre el 78% urbano y el 34% rural evidencia una brecha territorial, mientras el 29% de alfabetización digital en mayores de 65 añade una dimensión etaria que requiere formación.',
    wrongReasons: [
      'las zonas rurales (34%) siguen más de cuarenta puntos porcentuales por debajo de las urbanas (78%).',
      'un 29% de alfabetización digital en mayores señala la necesidad de acompañamiento formativo.',
      'los datos exigen simultáneamente infraestructura rural y capacitación accesible para adultos mayores.',
    ],
  },
  {
    unit: 4, topicId: '4.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Carta escolar (Montevideo): "Agradecemos las tabletas recibidas, pero insistimos en que el hardware sin mantenimiento ni formación docente pronto queda guardado en un armario." ¿Qué actitud expresa la carta?',
    answer: 'Reconocimiento cortés combinado con realismo crítico sobre la sostenibilidad tecnológica',
    distractors: [
      'Rechazo absoluto a utilizar dispositivos digitales dentro del aula moderna',
      'Conformismo pasivo que asume que entregar equipos garantiza aprendizaje inmediato',
      'Enojo agresivo que niega cualquier agradecimiento por el aporte recibido',
    ],
    rationale: 'La carta inicia agradeciendo el recurso pero advierte con criterio pedagógico que la tecnología educativa exige capacitación docente y soporte técnico continuo.',
    wrongReasons: [
      'los docentes aceptan las tabletas y piden las condiciones necesarias para aprovecharlas bien.',
      'el mensaje cuestiona precisamente la ilusión de que el equipo solo baste para enseñar.',
      'abre con un agradecimiento respetuoso manteniendo un registro institucional equilibrado.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota médica (Costa Rica / Chile): "Gracias a las consultas de telemedicina en postas rurales, pacientes con hipertensión ajustan su tratamiento con cardiólogos de la capital sin perder un día entero de viaje." ¿Cuál es el mayor beneficio señalado?',
    answer: 'Acerca la atención médica especializada a comunidades alejadas ahorrando tiempo y traslados',
    distractors: [
      'Elimina la necesidad de contar con enfermeras locales en las clínicas rurales',
      'Sustituye todas las cirugías de urgencia por llamadas telefónicas breves',
      'Encarece el acceso al seguimiento preventivo de enfermedades crónicas',
    ],
    rationale: 'La telemedicina conecta postas rurales con especialistas urbanos para seguimiento crónico oportuno, reduciendo costos de transporte y jornadas laborales perdidas.',
    wrongReasons: [
      'el personal local de la posta colabora presencialmente con el especialista remoto.',
      'el texto aborda el control ambulatorio de la hipertensión y no operaciones quirúrgicas.',
      'evitar viajes largos reduce barreras económicas y facilita la adherencia terapéutica.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje científico (España): "Equipos universitarios imprimen prótesis de mano en 3D a bajo costo y comparten los planos abiertos para que talleres comunitarios de América Latina los adapten a cada niño." ¿Qué principio científico ilustra?',
    answer: 'La ciencia abierta y colaborativa orientada a resolver necesidades humanas concretas',
    distractors: [
      'El monopolio secreto de patentes comerciales inaccesibles para familias de bajos recursos',
      'La fabricación de piezas rígidas idénticas que impiden ajustar el tamaño infantil',
      'La competencia aislada entre laboratorios que prohíben intercambiar diseños',
    ],
    rationale: 'Publicar planos abiertos de prótesis 3D personalizables muestra cómo la innovación tecnológica solidaria democratiza el acceso a dispositivos de salud.',
    wrongReasons: [
      'compartir planos abiertos hace justo lo contrario de encerrar diseños tras patentes costosas.',
      'el reportaje subraya que cada taller adapta la prótesis al tamaño específico de cada niño.',
      'el modelo se fundamenta en cooperación internacional abierta entre universidades y talleres.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Diálogo en clínica (Bogotá): "—Doctora, leí en un video viral que esa infusión cura la diabetes en tres días. —Comprendo tu esperanza, pero ninguna bebida reemplaza la insulina ni la evidencia clínica." ¿Cómo maneja la médica la desinformación?',
    answer: 'Con empatía serena y firmeza científica para proteger la salud del paciente',
    distractors: [
      'Ridiculizando al paciente por consultar videos educativos en internet',
      'Aprobando el remedio viral siempre que se suspenda el medicamento recetado',
      'Evitando opinar sobre tratamientos virales por temor a contradecir al paciente',
    ],
    rationale: 'Validar la emoción del paciente ("Comprendo tu esperanza") antes de corregir el mito con claridad médica protege la adherencia segura sin romper la confianza terapéutica.',
    wrongReasons: [
      'la doctora responde con respeto empático y nunca se burla del paciente.',
      'advierte categóricamente que ninguna bebida sustituye la insulina recetada.',
      'asume su deber ético de desmentir afirmaciones sanitarias peligrosas con rigor.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe sanitario (Uruguay): Tras unificar historiales clínicos electrónicos interoperables en hospitales públicos y privados, los análisis duplicados bajaron 31% y las alertas por alergias medicamentosas evitaron miles de errores. ¿Qué concluye esta evidencia?',
    answer: 'La interoperabilidad digital segura mejora tanto la eficiencia diagnóstica como la seguridad clínica',
    distractors: [
      'Compartir historiales electrónicos aumentó las repeticiones innecesarias de laboratorios',
      'Los registros digitales impiden detectar alergias previas antes de recetar fármacos',
      'Mantener carpetas de papel aisladas resulta más seguro ante urgencias hospitalarias',
    ],
    rationale: 'Reducir en 31% pruebas repetidas y prevenir errores alérgicos demuestra que historiales interoperables optimizan recursos sanitarios y salvan vidas.',
    wrongReasons: [
      'los análisis duplicados disminuyeron 31% en vez de aumentar.',
      'las alertas automáticas de alergias redujeron errores de medicación de manera directa.',
      'el informe respalda la integración electrónica frente a expedientes fragmentados.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Guía ciudadana de ciberseguridad (España / México): "Antes de aceptar una aplicación gratuita, revisa qué permisos solicita: una linterna digital no necesita leer tus contactos ni rastrear tu ubicación." ¿Qué competencia fomenta la guía?',
    answer: 'La gestión crítica de permisos para proteger los datos personales en dispositivos móviles',
    distractors: [
      'La instalación automática de todas las aplicaciones gratuitas sin leer condiciones',
      'La entrega voluntaria de agendas privadas para mejorar el brillo de la pantalla',
      'La prohibición legal de utilizar teléfonos inteligentes en actividades laborales',
    ],
    rationale: 'El ejemplo concreto de la linterna enseña el principio de minimización de datos: otorgar únicamente permisos estrictamente necesarios para la función declarada de cada programa.',
    wrongReasons: [
      'la guía aconseja exactamente lo opuesto: revisar cada permiso antes de aceptar.',
      'una linterna no requiere contactos ni geolocalización para encender el flash.',
      'el objetivo es usar dispositivos de manera informada y segura, no prohibirlos.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo de opinión (Buenos Aires): "Cuando un servicio en línea no te cobra dinero, conviene preguntarse si tus hábitos, clics y preferencias son el verdadero producto." ¿Qué recurso retórico emplea el autor?',
    answer: 'Una reflexión crítica que revela la economía oculta de la recolección de datos',
    distractors: [
      'Un elogio ingenuo a la generosidad desinteresada de las plataformas comerciales',
      'Una instrucción técnica para reparar cables dañados de fibra óptica',
      'Una solicitud formal para subir las tarifas mensuales de telefonía fija',
    ],
    rationale: 'La formulación aforística invita al lector a examinar cómo el modelo de negocio basado en publicidad dirigida monetiza los datos conductuales del usuario.',
    wrongReasons: [
      'el autor adopta una mirada escéptica e informada, lejos de la ingenuidad.',
      'el tema es la privacidad comercial en plataformas digitales, no reparaciones físicas.',
      'no solicita tarifas telefónicas, sino conciencia crítica sobre la monetización de datos.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Debate parlamentario (Unión Europea / Chile): "El derecho a la desconexión digital reconoce que los trabajadores no están obligados a responder correos ni mensajes laborales fuera de su horario." ¿Qué derecho protege esta legislación?',
    answer: 'El descanso personal, la salud mental y la frontera entre trabajo y vida familiar',
    distractors: [
      'La obligación de permanecer conectado las veinticuatro horas desde teléfonos personales',
      'La prohibición total del teletrabajo para empleos administrativos modernos',
      'El derecho empresarial a sancionar a quienes apaguen sus alertas durante vacaciones',
    ],
    rationale: 'Legislar la desconexión digital responde a la hiperconectividad móvil para resguardar el tiempo familiar, el sueño y el bienestar psicológico de las personas trabajadoras.',
    wrongReasons: [
      'la norma prohíbe precisamente exigir disponibilidad constante fuera de jornada.',
      'regula horarios saludables tanto en trabajo presencial como remoto, sin prohibir el teletrabajo.',
      'el propósito es proteger al empleado frente a sanciones por respetar su descanso.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Encuesta universitaria (México): 83% admite aceptar políticas de privacidad sin leerlas por ser extensas; 76% afirma preocuparse mucho por el uso de sus datos personales. ¿Qué paradoja ilustran estas cifras?',
    answer: 'La paradoja de la privacidad: alta preocupación declarada acompañada de escasa revisión práctica',
    distractors: [
      'La mayoría de los estudiantes lee cada cláusula legal antes de crear una cuenta',
      'Casi ningún joven universitario muestra inquietud por la protección de su privacidad',
      'Los contratos digitales breves eliminan por completo todo riesgo cibernético',
    ],
    rationale: 'El contraste entre el 76% de inquietud y el 83% de aceptación sin lectura ilustra la brecha entre la preocupación ciudadana y las barreras prácticas de contratos opacos.',
    wrongReasons: [
      'el 83% reconoce aceptar sin leer, contradiciendo la idea de lectura minuciosa.',
      'tres de cada cuatro expresan gran preocupación por el destino de sus datos.',
      'la encuesta señala la extensión excesiva de políticas actuales, sin afirmar que la brevedad elimine todo riesgo.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Coloquio de bioética (Madrid): "Los algoritmos de selección de personal entrenados con historiales antiguos pueden reproducir sesgos previos si no se auditan con transparencia humana." ¿Qué principio ético subraya el coloquio?',
    answer: 'La automatización exige supervisión ética y auditoría de datos para evitar discriminaciones',
    distractors: [
      'Los programas informáticos son siempre perfectamente neutrales porque usan matemáticas',
      'Reemplazar toda evaluación humana por algoritmos garantiza equidad laboral automática',
      'Los datos históricos nunca reflejan desigualdades sociales del pasado',
    ],
    rationale: 'Los sistemas automatizados aprenden patrones presentes en sus datos de entrenamiento; sin auditorías transparentes y criterio humano, pueden amplificar sesgos históricos.',
    wrongReasons: [
      'el coloquio refuta el mito de la neutralidad automática cuando los datos arrastran sesgos.',
      'la intervención y supervisión humana resultan indispensables para corregir inequidades.',
      'los historiales antiguos frecuentemente reflejan brechas de género, edad u origen.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Editorial universitario (Ciudad de México): "Las herramientas de inteligencia artificial pueden agilizar la búsqueda bibliográfica, pero jamás sustituyen el pensamiento crítico ni la autoría honesta del estudiante." ¿Qué postura defiende el editorial?',
    answer: 'Un uso ético y complementario que preserve el rigor intelectual y la integridad académica',
    distractors: [
      'Entregar ensayos generados íntegramente por máquinas sin revisión ni cita',
      'Prohibir las bibliotecas digitales universitarias en todas las carreras científicas',
      'Evaluar la calidad de un ensayo únicamente por la rapidez con que se teclea',
    ],
    rationale: 'El editorial diferencia el apoyo instrumental lícito de la suplantación intelectual, defendiendo la responsabilidad crítica y honesta del autor.',
    wrongReasons: [
      'el texto rechaza explícitamente sustituir la autoría honesta por producción automatizada.',
      'reconoce la utilidad de la búsqueda bibliográfica sin proponer cerrar recursos digitales.',
      'prioriza el pensamiento crítico profundo frente a la mera velocidad mecánica.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'SPL3', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Entrevista a investigadora genética (Barcelona): "Que hoy podamos editar un gen no responde automáticamente a la pregunta de si debemos hacerlo; ciencia y ética deben caminar de la mano." ¿Qué implica "caminar de la mano"?',
    answer: 'El avance científico debe acompañarse continuamente de deliberación moral y responsabilidad pública',
    distractors: [
      'Los comités de ética deben prohibir toda investigación médica orientada a curar enfermedades',
      'La capacidad técnica por sí sola justifica aplicar cualquier experimento sin debate',
      'Los científicos deben trabajar aislados de la sociedad y de las normas legales',
    ],
    rationale: 'La metáfora "caminar de la mano" expresa cooperación inseparable: distinguir entre lo técnicamente posible y lo éticamente deseable exige diálogo permanente entre ciencia y sociedad.',
    wrongReasons: [
      'la investigadora aboga por el equilibrio responsable, no por frenar toda medicina.',
      'cuestiona expresamente que poder hacer algo equivalga a deber hacerlo.',
      'unir ciencia y ética promueve rendición de cuentas social en lugar de aislamiento.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica energética (Atacama, Chile): "Al aprovechar la altísima radiación solar del desierto con plantas termosolares de sales fundidas, la región suministra electricidad limpia incluso varias horas después del anochecer." ¿Qué problema técnico resuelve este sistema?',
    answer: 'La intermitencia solar mediante almacenamiento térmico que genera energía nocturna',
    distractors: [
      'La falta total de luz solar en el norte chileno durante los meses de verano',
      'La necesidad de quemar carbón adicional para enfriar los paneles fotovoltáicos',
      'La imposibilidad de transportar electricidad limpia a ciudades vecinas',
    ],
    rationale: 'Almacenar calor en sales fundidas permite continuar produciendo electricidad renovable tras la puesta del sol, superando la principal limitación intermitente de la energía solar.',
    wrongReasons: [
      'el desierto de Atacama se caracteriza precisamente por una radiación solar excepcionalmente alta.',
      'el sistema almacena energía térmica limpia sin depender de combustión de carbón.',
      'la crónica destaca que las plantas suministran electricidad a la red regional.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos energéticos (Uruguay): Entre 2010 y 2024, la electricidad renovable (eólica, hidráulica, biomasa y solar) superó el 90% de la matriz eléctrica nacional y redujo en 65% las importaciones de petróleo para generación. ¿Qué demuestra el caso?',
    answer: 'Diversificar fuentes limpias locales refuerza tanto la descarbonización como la soberanía energética',
    distractors: [
      'Depender únicamente de combustibles fósiles importados resulta más estable a largo plazo',
      'Las energías renovables resultan inviables para cubrir la mayoría de la demanda de un país',
      'Aumentar parques eólicos elevó la compra extranjera de petróleo para electricidad',
    ],
    rationale: 'Alcanzar más del 90% de generación renovable mientras caen 65% las importaciones fósiles demuestra beneficios ambientales y económicos concretos de una matriz limpia diversificada.',
    wrongReasons: [
      'reducir en 65% la importación petrolera disminuyó la vulnerabilidad externa en vez de aumentarla.',
      'superar el 90% de la electricidad nacional prueba la plena viabilidad a escala país.',
      'las compras de petróleo para generación bajaron drásticamente en lugar de subir.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota de ingeniería ecológica (Costa Rica): "La arquitectura bioclimática aprovecha vientos cruzados, aleros profundos y materiales locales como el bambú tratado para reducir el consumo de aire acondicionado." ¿Qué principio sintetiza?',
    answer: 'Diseñar edificaciones en armonía con el clima local para ahorrar energía de modo sostenible',
    distractors: [
      'Construir torres cerradas de vidrio que dependan de refrigeración artificial constante',
      'Descartar materiales renovables regionales por considerarlos poco resistentes',
      'Ignorar la orientación solar y las corrientes de aire al planear viviendas',
    ],
    rationale: 'La arquitectura bioclimática adapta orientación, ventilación natural y materiales locales renovables para maximizar el confort térmico con mínima huella energética.',
    wrongReasons: [
      'el enfoque bioclimático busca exactamente disminuir la dependencia de climatización artificial.',
      'utilizar bambú tratado demuestra confianza técnica en materiales renovables locales.',
      'los vientos cruzados y aleros parten de estudiar cuidadosamente el microclima local.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje de movilidad (Santiago de Chile / Bogotá): "La incorporación de flotas de autobuses eléctricos silenciosos disminuyó la contaminación acústica y las partículas finas en los corredores más transitados." ¿Qué doble ventaja destaca?',
    answer: 'Mejora la calidad del aire urbano y reduce el ruido cotidiano en vías congestionadas',
    distractors: [
      'Duplicó las emisiones de diésel a cambio de ampliar la capacidad de pasajeros',
      'Eliminó por completo el transporte público colectivo en favor de autos privados',
      'Incrementó el ruido vehicular nocturno en barrios residenciales céntricos',
    ],
    rationale: 'Electrificar el transporte público ataca simultáneamente la contaminación atmosférica por partículas finas y el estrés auditivo de las avenidas urbanas.',
    wrongReasons: [
      'los autobuses eléctricos eliminan emisiones locales de escape de diésel.',
      'modernizar la flota fortalece el transporte colectivo masivo en lugar de suprimirlo.',
      'el reportaje subraya que los motores eléctricos silenciosos redujeron el ruido urbano.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comentario laboral (Ciudad de México): "El trabajo híbrido me devolvió dos horas diarias que antes perdía en el tráfico, aunque exijo disciplina para no confundir la sala con la oficina." ¿Qué perspectiva transmite el trabajador?',
    answer: 'Valoración equilibrada que celebra el ahorro de traslados mientras reconoce retos de límites',
    distractors: [
      'Rechazo rotundo a volver a trabajar desde casa bajo cualquier modalidad',
      'Afirmación de que el trabajo remoto carece de desafíos organizativos personales',
      'Preferencia por pasar más tiempo diario en congestionamientos vehiculares',
    ],
    rationale: 'El conector concesivo "aunque" articula una evaluación matizada: recupera tiempo personal valioso evitando tráfico, pero exige autogestión para separar el espacio doméstico del laboral.',
    wrongReasons: [
      'el hablante aprecia claramente las dos horas diarias ganadas con la modalidad híbrida.',
      'reconoce explícitamente la necesidad de disciplina para mantener fronteras en casa.',
      'describe el tiempo en el tráfico como tiempo perdido y no deseado.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Boletín técnico (España): "La formación profesional dual combina teoría en el instituto con prácticas remuneradas en talleres y laboratorios, facilitando la inserción laboral juvenil en sectores tecnológicos." ¿Por qué resulta eficaz este modelo?',
    answer: 'Conecta directamente el aprendizaje académico con experiencia laboral supervisada real',
    distractors: [
      'Sustituye toda formación teórica por tareas repetitivas sin remuneración ni tutoría',
      'Aísla a los institutos educativos de las necesidades técnicas de la comunidad',
      'Impide que los egresados continúen estudios superiores tras graduarse',
    ],
    rationale: 'Alternar aula y práctica remunerada construye competencias aplicables, confianza profesional y puentes concretos hacia el empleo calificado.',
    wrongReasons: [
      'el boletín especifica claramente que combina teoría escolar con prácticas remuneradas.',
      'la modalidad dual promueve una colaboración estrecha entre centros educativos y talleres.',
      'la formación profesional fortalece trayectorias laborales sin cerrar puertas académicas.',
    ],
  },

  // ==================== UNIT 5: FACTORS IMPACTING QUALITY OF LIFE (20) ====================
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Artículo cultural (España / Argentina): "Aunque el ritmo urbano acelera horarios, muchos trabajadores defienden la pausa del almuerzo compartido con colegas como espacio de salud mental y cohesión humana." ¿Qué perspectiva laboral refleja?',
    answer: 'El bienestar emocional y las relaciones humanas forman parte esencial de la productividad',
    distractors: [
      'Almorzar rápidamente solo frente al teclado mejora siempre la salud comunitaria',
      'Los descansos laborales están prohibidos en todas las empresas urbanas hispanas',
      'La cohesión entre compañeros carece de influencia sobre el clima laboral',
    ],
    rationale: 'Valorar la comida compartida como pausa restauradora refleja una perspectiva cultural que equilibra el rendimiento laboral con la convivencia y el cuidado de la salud mental.',
    wrongReasons: [
      'el texto defiende la pausa compartida precisamente frente a la prisa solitaria.',
      'las pausas de almuerzo siguen siendo una práctica cultural y laboral ampliamente defendida.',
      'el artículo vincula directamente compartir el almuerzo con mayor cohesión humana.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Estudio piloto laboral (Valencia): Al reducir la jornada a 36 horas semanales sin recorte salarial en 40 empresas de servicios, el agotamiento laboral bajó 28% y la productividad por hora subió 11%. ¿Qué sugiere el piloto?',
    answer: 'Horarios más sostenibles pueden mejorar el bienestar laboral sin sacrificar resultados económicos',
    distractors: [
      'Trabajar más horas diarias garantiza automáticamente mayor rendimiento y salud',
      'Reducir la jornada provocó un desplome generalizado de la productividad empresarial',
      'El agotamiento laboral aumentó drásticamente al contar con más tiempo libre',
    ],
    rationale: 'La caída del 28% en desgaste emocional acompañada del aumento del 11% en productividad por hora indica que el descanso adecuado favorece el enfoque y la eficacia laboral.',
    wrongReasons: [
      'los datos muestran que menos horas bien organizadas elevaron la productividad horaria.',
      'la productividad por hora aumentó 11% en vez de desplomarse.',
      'el agotamiento disminuyó casi un tercio gracias a la jornada más equilibrada.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Entrevista (San José, Costa Rica): "Aquí decimos \'pura vida\' no para negar los problemas, sino para recordar que el disfrute sencillo, la naturaleza y la familia importan más que la prisa constante." ¿Qué expresa esta frase cultural?',
    answer: 'Una filosofía cotidiana centrada en la gratitud, la calma y la calidad de las relaciones',
    distractors: [
      'La indiferencia absoluta ante cualquier dificultad económica o familiar',
      'Un saludo técnico usado únicamente en documentos bancarios oficiales',
      'El deseo de vivir bajo un ritmo acelerado sin pausas ni convivencia',
    ],
    rationale: 'En la cultura costarricense, "pura vida" sintetiza una actitud optimista y agradecida que prioriza el bienestar comunitario y la armonía por encima del estrés materialista.',
    wrongReasons: [
      'el hablante aclara que la expresión no niega problemas, sino que orienta prioridades vitales.',
      '"pura vida" es una expresión popular cálida de uso diario, no jerga bancaria.',
      'valora explícitamente la calma y la familia frente a la prisa constante.',
    ],
  },
  {
    unit: 5, topicId: '5.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Correo a Recursos Humanos (Madrid): "Estimada directora: Quisiera proponer un ajuste flexible de entrada a las 8:00 para recoger a mi hijo del colegio a las 16:30 cumpliendo íntegramente mis horas." ¿Qué estrategia persuasiva emplea?',
    answer: 'Combina registro respetuoso con garantía explícita de responsabilidad laboral completa',
    distractors: [
      'Exige una reducción unilateral de horas laborales sin avisar al equipo',
      'Utiliza tono amenazante para presionar a la dirección de la empresa',
      'Oculta el motivo familiar y solicita trabajar únicamente los domingos',
    ],
    rationale: 'Presentar una propuesta concreta y cortés aclarando que se cumplirá la jornada íntegra facilita la conciliación familiar con profesionalismo.',
    wrongReasons: [
      'el remitente propone desplazar el horario manteniendo completas todas sus horas de trabajo.',
      'la fórmula "Estimada directora" y "Quisiera proponer" reflejan cortesía colaborativa.',
      'expone con transparencia su necesidad de cuidado infantil en horario escolar.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica urbana (Barcelona): "Las \'supermanzanas\' pacíficas restringen el tráfico motorizado de paso en bloques residenciales, devolviendo las esquinas a juegos infantiles, bancos sombreados y comercios vecinales." ¿Qué prioridad urbana representa?',
    answer: 'Recuperar el espacio público para peatones, infancia, salud ambiental y vida barrial',
    distractors: [
      'Construir autopistas rápidas de ocho carriles junto a las escuelas primarias',
      'Eliminar los comercios locales pequeños para ampliar estacionamientos subterráneos',
      'Prohibir que los vecinos se reúnan o descansen en las plazas del barrio',
    ],
    rationale: 'El modelo de supermanzanas prioriza la escala humana, la seguridad infantil, el aire limpio y el encuentro comunitario sobre el tránsito vehicular acelerado.',
    wrongReasons: [
      'restringir el tráfico de paso reduce carriles veloces en áreas residenciales.',
      'las calles pacificadas impulsan justamente el comercio de proximidad a pie.',
      'instalar bancos sombreados y zonas de juego fomenta activamente la convivencia vecinal.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje sobre vivienda (Ciudad de México / Lisboa): "El auge de alquileres turísticos a corto plazo desplazó a familias residentes de barrios céntricos, encareciendo tiendas y debilitando el tejido vecinal." ¿Qué fenómeno urbano describe?',
    answer: 'La gentrificación turística que afecta el acceso habitacional y la cohesión del barrio',
    distractors: [
      'El abaratamiento repentino de los alquileres familiares en el centro histórico',
      'La creación de viviendas públicas gratuitas financiadas por hoteles',
      'El fortalecimiento de relaciones vecinales permanentes gracias a estancias de dos noches',
    ],
    rationale: 'Convertir viviendas residenciales en alojamientos turísticos breves eleva rentas y precios locales, desplazando a habitantes históricos del barrio (gentrificación).',
    wrongReasons: [
      'el reportaje señala desplazamiento por encarecimiento, no rebaja de alquileres.',
      'no describe construcción de vivienda social gratuita sino presión comercial turística.',
      'la rotación constante de visitantes debilita, en lugar de fortalecer, las redes vecinales estables.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos de transporte (Medellín / La Paz): Tras inaugurar líneas de teleférico urbano conectadas al metro en barrios de ladera, el tiempo promedio de viaje al centro bajó de 75 a 24 minutos y subió 22% el empleo formal local. ¿Qué confirma esta síntesis?',
    answer: 'La inversión en movilidad pública inclusiva amplía el acceso equitativo a oportunidades urbanas',
    distractors: [
      'Los teleféricos sirven únicamente para paseos turísticos sin impacto laboral real',
      'Reducir el tiempo de traslado dificultó que los residentes encontraran empleos formales',
      'Los barrios de ladera quedaron más aislados tras integrarse al sistema de metro',
    ],
    rationale: 'Recortar en más de dos tercios el traslado diario junto con un alza del 22% en empleo formal demuestra cómo el transporte integrado combate la segregación geográfica.',
    wrongReasons: [
      'la reducción del trayecto laboral y el aumento del 22% en empleo formal prueban impacto socioeconómico real.',
      'acortar el viaje en 51 minutos facilitó, en lugar de dificultar, la inserción laboral.',
      'conectar las laderas al metro integró esos barrios con el resto de la ciudad.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Aviso municipal (Sevilla): "Cuidar los árboles de la avenida es cuidar tu propia sombra en julio: reporta cualquier alcorque dañado en la aplicación ciudadana." ¿Qué recurso persuasivo emplea el aviso?',
    answer: 'Apela al beneficio cotidiano compartido para fomentar corresponsabilidad cívica',
    distractors: [
      'Amenaza con multas severas a quienes caminen por la sombra durante el verano',
      'Pide talar los árboles urbanos para facilitar el paso de camiones grandes',
      'Indica que el cuidado del arbolado excluye cualquier participación vecinal',
    ],
    rationale: 'Conectar directamente el cuidado de los árboles con la sombra veraniega que disfruta cada vecino transforma la protección ambiental urbana en interés propio compartido.',
    wrongReasons: [
      'el mensaje utiliza persuasión positiva y colaborativa sin mencionar sanciones ni multas.',
      'promueve proteger y mantener los árboles, jamás talarlos.',
      'invita activamente a los vecinos a reportar daños mediante la aplicación.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota universitaria (Buenos Aires / Ciudad de México): "Las universidades públicas gratuitas y los sistemas de becas de transporte permiten que miles de estudiantes sean primera generación universitaria en sus familias." ¿Qué efecto social destacan?',
    answer: 'La educación superior accesible actúa como motor concreto de equidad y movilidad social',
    distractors: [
      'El acceso gratuito impide que estudiantes de bajos ingresos terminen una carrera',
      'Solo los hijos de graduados universitarios aprovechan las becas de transporte',
      'Las becas estudiantiles reducen el número de jóvenes interesados en estudiar',
    ],
    rationale: 'Eliminar matrículas prohibitivas y cubrir gastos de traslado abre la educación superior a estudiantes de primera generación, impulsando la movilidad socioeconómica.',
    wrongReasons: [
      'el texto señala justamente que la gratuidad y las becas permiten el ingreso de primera generación.',
      'el foco consiste en abrir puertas a familias sin historial universitario previo.',
      'reducir costos de transporte facilita la permanencia estudiantil en lugar de desincentivarla.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje educativo (Colombia / Perú): "Las bibliotecas ambulantes en lancha o bicicleta llevan literatura infantil y diccionarios a veredas remotas donde antes ningún niño tenía libros propios en casa." ¿Qué necesidad atienden?',
    answer: 'El derecho equitativo a la lectura y la imaginación en comunidades geográficamente aisladas',
    distractors: [
      'La venta comercial de enciclopedias costosas a bibliotecas universitarias urbanas',
      'La sustitución de los docentes rurales por repartidores de paquetes postales',
      'La prohibición de leer cuentos ilustrados fuera de las capitales departamentales',
    ],
    rationale: 'Adaptar el transporte bibliotecario a ríos y caminos rurales garantiza que la infancia aislada acceda a libros y vocabulario esenciales para su desarrollo académico.',
    wrongReasons: [
      'se trata de préstamos gratuitos comunitarios en veredas rurales, no ventas urbanas.',
      'los bibliobuses y biblio-lanchas complementan la labor docente con acceso a libros.',
      'el proyecto amplía justamente el disfrute de la literatura infantil hacia zonas remotas.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Carta de orientación vocacional (Santiago): "Querido estudiante: Elegir carrera no equivale a firmar una sentencia vitalicia; muchas trayectorias combinan saberes distintos a lo largo de la vida." ¿Qué busca transmitir la metáfora?',
    answer: 'Aliviar la ansiedad juvenil recordando que las rutas profesionales admiten evolución',
    distractors: [
      'Advertir que cualquier cambio posterior de especialidad resulta legalmente imposible',
      'Desaconsejar por completo cursar estudios técnicos o universitarios',
      'Afirmar que todas las profesiones exigen abandonar intereses personales',
    ],
    rationale: 'Negar que la elección sea una "sentencia vitalicia" tranquiliza al estudiante con cercanía afectuosa ("Querido estudiante") y promueve una visión flexible del aprendizaje continuo.',
    wrongReasons: [
      'la carta afirma exactamente lo contrario: las trayectorias se enriquecen y evolucionan con el tiempo.',
      'no desaconseja estudiar, sino elegir sin pánico paralizante.',
      'combinar saberes distintos integra intereses personales en vez de anularlos.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Informe de salud pública (México / Chile): "Los sellos negros octogonales frontales (\'Exceso de azúcares\', \'Exceso de sodio\') ayudan a las familias a comparar productos en segundos y motivaron a empresas a reformular recetas." ¿Qué doble impacto logra esta política?',
    answer: 'Empodera decisiones informadas del consumidor e incentiva alimentos menos ultraprocesados',
    distractors: [
      'Confunde a los compradores ocultando la composición nutricional en letra diminuta',
      'Prohíbe vender frutas frescas y legumbres tradicionales en los mercados',
      'Aumentó el contenido de azúcar en bebidas escolares tras aprobarse la ley',
    ],
    rationale: 'El etiquetado frontal claro reduce barreras de alfabetización nutricional para las familias y genera presión competitiva para que la industria reduzca azúcares y sodio.',
    wrongReasons: [
      'los sellos frontales visibles sustituyen tablas confusas de letra pequeña para decidir en segundos.',
      'las frutas y legumbres frescas no llevan sellos de advertencia y se promueven en salud pública.',
      'la política impulsó reformulaciones para bajar azúcares y sodio en vez de elevarlos.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Artículo gastronómico (España / Cuenca Mediterránea): "La dieta mediterránea tradicional —basada en aceite de oliva, legumbres, verduras de estación y comidas pausadas en familia— trasciende los nutrientes para incluir hábitos sociales." ¿Qué abarca este patrimonio?',
    answer: 'Tanto la selección de alimentos frescos locales como la convivencia en torno a la mesa',
    distractors: [
      'El consumo exclusivo de suplementos sintéticos en cápsulas sin cocinar en casa',
      'Una lista rígida de carnes ultraprocesadas rápidas para comer caminando',
      'Un menú costoso reservado únicamente a banquetes hoteleros de lujo',
    ],
    rationale: 'Reconocida por la UNESCO como patrimonio inmaterial, la dieta mediterránea integra productos vegetales locales saludables con prácticas sociales de cocina y sobremesa compartida.',
    wrongReasons: [
      'se fundamenta en ingredientes frescos locales como legumbres y verduras, no cápsulas sintéticas.',
      'promueve comidas pausadas y frescas opuestas a la comida rápida ultraprocesada.',
      'sus pilares históricos (legumbres, verduras de estación, aceite de oliva) provienen de la cocina popular cotidiana.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Estudio comunitario (Oaxaca / Lima): Hogares que compran semanalmente en mercados locales de productores gastan 18% menos en verduras frescas y desperdician 25% menos alimentos que quienes adquieren grandes paquetes ultraprocesados. ¿Qué respaldo brindan las cifras?',
    answer: 'Los mercados locales favorecen a la vez ahorro familiar, nutrición y menos desperdicio',
    distractors: [
      'Comprar directamente a productores locales siempre resulta más caro para las familias',
      'Los mercados tradicionales incrementan el desperdicio semanal de alimentos frescos',
      'Los alimentos ultraprocesados empacados garantizan mayor ahorro y mejor nutrición',
    ],
    rationale: 'Ahorrar 18% en productos frescos mientras se reduce 25% el desperdicio alimentario demuestra ventajas económicas, nutricionales y ecológicas de las cadenas cortas locales.',
    wrongReasons: [
      'los datos muestran un ahorro del 18% frente a las compras de paquetes procesados.',
      'el desperdicio disminuyó 25% al comprar porciones frescas ajustadas al consumo real.',
      'la comparación evidencia mejores resultados en costo y frescura en el mercado de productores.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica deportiva (Bogotá): "Cada domingo, la Ciclovía cierra más de 120 kilómetros de avenidas al automóvil para que familias en bicicleta, corredores y personas mayores se apropien alegremente de la ciudad." ¿Qué promueve esta tradición?',
    answer: 'Actividad física gratuita, equidad en el uso del espacio urbano y convivencia cívica',
    distractors: [
      'Competencias profesionales pagas exclusivas para ciclistas olímpicos federados',
      'La expansión permanente del tráfico automovilístico durante los fines de semana',
      'El aislamiento de los adultos mayores dentro de sus viviendas los domingos',
    ],
    rationale: 'La Ciclovía bogotana —replicada en numerosas ciudades del mundo— democratiza el deporte, reduce emisiones dominicales y reúne a todas las edades en el espacio público.',
    wrongReasons: [
      'está abierta gratuitamente a familias, peatones y personas mayores de cualquier nivel físico.',
      'cierra precisamente más de 120 km al tránsito automotor cada domingo.',
      'los adultos mayores participan activamente caminando y ejercitándose en las avenidas.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota cultural (Argentina / Uruguay): "Los clubes de barrio siguen siendo mucho más que canchas de fútbol o baloncesto: ofrecen bibliotecas, bailes vecinales y redes de contención para niños después de clase." ¿Qué rol comunitario destacan?',
    answer: 'Actúan como centros integrales de recreación, inclusión social y cuidado juvenil',
    distractors: [
      'Funcionan únicamente como estadios comerciales dedicados a transmitir partidos televisados',
      'Excluyen las actividades culturales y lectoras fuera del entrenamiento deportivo',
      'Cierran sus puertas a niños en edad escolar durante los horarios vespertinos',
    ],
    rationale: 'Combinar deporte amateur, bibliotecas y acompañamiento vespertino convierte a los clubes de barrio rioplatenses en pilares de cohesión comunitaria y protección infantil.',
    wrongReasons: [
      'su alcance trasciende las canchas comerciales al abarcar lectura, bailes y contención social.',
      'integran expresamente bibliotecas y actividades vecinales junto al deporte.',
      'ofrecen precisamente espacios seguros de apoyo para los niños al salir de la escuela.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Invitación comunitaria (Málaga): "No necesitas experiencia previa ni equipo costoso: únete a nuestra caminata saludable de los miércoles al atardecer y despeja la mente en compañía." ¿Cuál es el tono del mensaje?',
    answer: 'Acogedor e inclusivo, diseñado para eliminar barreras de intimidación',
    distractors: [
      'Excluyente y competitivo, dirigido únicamente a atletas de alto rendimiento',
      'Severo y médico, advirtiendo sanciones si se falta a una sesión',
      'Irónico, sugiriendo que caminar en grupo resulta aburrido e inútil',
    ],
    rationale: 'Aclarar que no se exige experiencia ni equipo caro invita cordialmente a personas de cualquier condición física a disfrutar actividad saludable y socialización.',
    wrongReasons: [
      'el mensaje derriba explícitamente las barreras de experiencia y costo para incluir a todos.',
      'promueve bienestar voluntario sin lenguaje punitivo ni obligaciones médicas.',
      'resalta con calidez el alivio mental y la buena compañía del grupo.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje económico (Quito / San Salvador): "Mediante microcréditos solidarios y asesoría contable en cooperativas de mujeres, decenas de panaderías y talleres textiles lograron formalizarse y duplicar sus ingresos familiares." ¿Qué factores impulsaron el éxito?',
    answer: 'La combinación de financiamiento accesible con capacitación financiera y respaldo cooperativo',
    distractors: [
      'La eliminación de toda formación contable para acelerar trámites informales',
      'El endeudamiento individual con prestamistas informales de intereses abusivos',
      'El cierre de pequeños talleres familiares para importar pan industrial',
    ],
    rationale: 'Acompañar el microcrédito con formación contable dentro de cooperativas permite pasar de la informalidad vulnerable a emprendimientos sostenibles que mejoran el bienestar familiar.',
    wrongReasons: [
      'la asesoría contable figura explícitamente como factor clave del fortalecimiento.',
      'las cooperativas solidarias constituyen justamente una alternativa justa a prestamistas abusivos.',
      'el programa potenció y formalizó las panaderías y talleres locales en lugar de cerrarlos.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nota regional (Mendoza / Cafeteros de Colombia): "El comercio justo con certificación de origen garantiza un precio mínimo estable al pequeño productor agrícola, permitiéndole invertir en escuelas y cultivos orgánicos." ¿Qué principio económico refleja?',
    answer: 'Cadenas de valor éticas que vinculan consumo responsable con desarrollo comunitario rural',
    distractors: [
      'Competencia desregulada que reduce al mínimo el pago al agricultor rural',
      'Abandono del cultivo local para especular únicamente en bolsas financieras',
      'Eliminación de controles de origen para abaratar productos a cualquier costo',
    ],
    rationale: 'El comercio justo protege al productor frente a caídas bruscas del mercado y canaliza ingresos estables hacia prácticas agrícolas sostenibles y educación local.',
    wrongReasons: [
      'el precio mínimo estable evita precisamente pagar montos insuficientes al campesino.',
      'fortalece la producción agrícola orgánica arraigada en la comunidad rural.',
      'la certificación de origen garantiza transparencia y valor agregado en vez de suprimir controles.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Resumen estadístico (América Latina): Empleo informal concentra aún cerca del 48% de la fuerza laboral; quienes acceden a seguridad social y formación técnica registran 37% menos vulnerabilidad ante crisis sanitarias. ¿Qué implica esta brecha?',
    answer: 'La formalización laboral y la protección social resultan decisivas para la estabilidad familiar',
    distractors: [
      'El empleo informal ofrece mayor protección financiera durante emergencias médicas',
      'Casi ningún trabajador latinoamericano labora actualmente fuera del sector formal',
      'La capacitación técnica incrementa la vulnerabilidad económica de los hogares',
    ],
    rationale: 'Con casi la mitad de trabajadores en la informalidad, el descenso del 37% en vulnerabilidad entre trabajadores formales subraya la importancia de seguridad social y formación técnica.',
    wrongReasons: [
      'los datos muestran exactamente mayor vulnerabilidad para quienes carecen de seguridad social.',
      'un 48% representa casi la mitad de toda la fuerza laboral de la región.',
      'la formación técnica junto con la formalidad reduce en 37% el riesgo ante crisis.',
    ],
  },

  // ==================== UNIT 6: GLOBAL CHALLENGES (20) ====================
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Informe ambiental (Costa Rica / Panamá): "Los manglares costeros almacenan hasta cuatro veces más carbono por hectárea que los bosques terrestres y amortiguan marejadas ciclónicas, protegiendo pueblos pesqueros." ¿Qué doble función desempeñan?',
    answer: 'Mitigan el cambio climático capturando carbono y defienden las costas frente a tormentas',
    distractors: [
      'Aumentan la erosión costera impidiendo la reproducción de peces juveniles',
      'Emiten grandes cantidades de gases contaminantes que aceleran huracanes',
      'Resultan inútiles para proteger a las comunidades humanas frente al oleaje',
    ],
    rationale: 'Los manglares actúan simultáneamente como sumideros excepcionales de "carbono azul" y como barreras naturales vivas que reducen daños de inundaciones y marejadas.',
    wrongReasons: [
      'las raíces de los manglares frenan la erosión y funcionan como criaderos marinos esenciales.',
      'almacenan carbono en lugar de intensificar emisiones o tormentas.',
      'amortiguan directamente marejadas ciclónicas resguardando aldeas pesqueras.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica amazónica (Ecuador / Perú): "Las guardias indígenas territoriales patrullan con sensores satelitales y conocimientos ancestrales de flora para frenar la tala ilegal y proteger la biodiversidad." ¿Qué enfoque ambiental ejemplifica?',
    answer: 'La alianza entre ciencia moderna de monitoreo y gobernanza ecológica indígena',
    distractors: [
      'El rechazo absoluto de los pueblos amazónicos hacia herramientas tecnológicas útiles',
      'La tala comercial indiscriminada promovida por comunidades locales',
      'La idea de que solo satélites remotos bastan sin presencia humana en el territorio',
    ],
    rationale: 'Combinar alertas satelitales con el conocimiento ecológico ancestral fortalece la defensa efectiva de los bosques tropicales y la biodiversidad global.',
    wrongReasons: [
      'las guardias indígenas integran sensores satelitales de manera estratégica y eficaz.',
      'el propósito declarado consiste precisamente en frenar la tala ilegal.',
      'el éxito combina monitoreo remoto con patrullaje territorial conocedor del ecosistema.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Datos ecológicos (Andes tropicales): Los glaciares andinos perdieron cerca del 40% de su superficie desde 1980; más de 15 millones de habitantes urbanos y agrícolas dependen de su deshielo estacional en época seca. ¿Qué riesgo crítico surge?',
    answer: 'El retroceso glaciar amenaza directamente el abastecimiento hídrico y alimentario andino',
    distractors: [
      'La desaparición de los glaciares aumentará indefinidamente el agua en estaciones secas',
      'Las ciudades andinas carecen por completo de dependencia respecto a las montañas',
      'La superficie glaciar se ha duplicado desde 1980 mejorando las reservas hídricas',
    ],
    rationale: 'Los glaciares funcionan como reservorios naturales que liberan agua en meses secos; perder 40% de su masa compromete agua potable, riego agrícola y energía hidroeléctrica regional.',
    wrongReasons: [
      'tras un aumento pasajero inicial, el retroceso glaciar reduce severamente el caudal en época seca.',
      'el texto indica que más de 15 millones de habitantes dependen de ese deshielo.',
      'los glaciares perdieron 40% de su superficie en lugar de duplicarse.',
    ],
  },
  {
    unit: 6, topicId: '6.1', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Discurso juvenil en cumbre climática (ONU en español): "No heredamos la Tierra de nuestros antepasados; la tomamos prestada de quienes aún no nacen." ¿Qué efecto retórico produce este proverbio citado?',
    answer: 'Despierta responsabilidad ética intergeneracional hacia la conservación planetaria',
    distractors: [
      'Justifica explotar todos los recursos naturales sin pensar en futuras décadas',
      'Niega cualquier valor a las tradiciones ecológicas de generaciones anteriores',
      'Sugiere que los jóvenes carecen de voz en las decisiones ambientales actuales',
    ],
    rationale: 'Replantear el planeta como un "préstamo" de las generaciones futuras invierte la idea de propiedad absoluta y exige custodia ambiental sostenible.',
    wrongReasons: [
      'la metáfora del préstamo obliga a devolver el ecosistema en buen estado, no a agotarlo.',
      'el proverbio enfatiza deber hacia el futuro sin despreciar saberes pasados.',
      'el discurso pronunciado por jóvenes afirma su protagonismo ético en la cumbre.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Documental agrícola (Perú / México): "Sistemas prehispánicos como las amunas andinas que infiltran agua de lluvia en la montaña y las chinampas lacustres inspiran hoy soluciones modernas contra la sequía." ¿Qué enseña el documental?',
    answer: 'La ingeniería hidráulica ancestral ofrece técnicas vigentes y sostenibles de adaptación climática',
    distractors: [
      'Los métodos agrícolas antiguos resultan obsoletos e inaplicables en el siglo veintiuno',
      'Las chinampas y amunas provocan desecación rápida de suelos fértiles',
      'Solo represas gigantes de concreto pueden gestionar el agua en América Latina',
    ],
    rationale: 'Recuperar la "siembra y cosecha de agua" andina (amunas) y la agricultura lacustre (chinampas) demuestra que los saberes hidráulicos ancestrales siguen aportando resiliencia hoy.',
    wrongReasons: [
      'el documental muestra justamente su recuperación y validez ante las sequías actuales.',
      'ambas técnicas conservan humedad, recargan acuíferos y sostienen suelos productivos.',
      'soluciones basadas en la naturaleza complementan eficazmente la infraestructura convencional.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reporte agrícola (Almería / Mendoza): "Cambiar del riego por inundación abierta al riego por goteo con sensores de humedad redujo el consumo de agua agrícola en 45% manteniendo el rendimiento de las cosechas." ¿Qué logro técnico describe?',
    answer: 'Optimiza el uso eficiente del agua dulce sin sacrificar la producción alimentaria',
    distractors: [
      'Duplicó la evaporación innecesaria de agua en terrenos semiáridos',
      'Redujo casi a la mitad las cosechas locales para ahorrar electricidad',
      'Demostró que los sensores de humedad impiden regar oportunamente los cultivos',
    ],
    rationale: 'Entregar agua gota a gota directamente a la raíz según humedad real ahorra 45% de agua dulce —un recurso crítico en regiones semiáridas— preservando la productividad agrícola.',
    wrongReasons: [
      'el riego por goteo minimiza la evaporación superficial que caracteriza al riego por inundación.',
      'el reporte confirma que el rendimiento de las cosechas se mantuvo intacto.',
      'los sensores permiten precisar exactamente cuándo y cuánto regar cada parcela.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Campaña comunitaria de agua (Ciudad de México): "Cada gota que captamos del tejado durante las lluvias de julio es un camión cisterna menos que necesitaremos en abril." ¿Qué relación de causa y consecuencia subraya?',
    answer: 'La captación pluvial doméstica alivia el desabasto estacional en los meses secos',
    distractors: [
      'El agua de lluvia no puede almacenarse ni filtrarse para usos domésticos',
      'Los camiones cisterna resultan gratuitos e inagotables durante las sequías',
      'Las lluvias de julio impiden por completo instalar sistemas de recolección',
    ],
    rationale: 'Vincular de forma concreta la cosecha de lluvia estival con menor dependencia de pipas en temporada seca motiva la acción doméstica preventiva.',
    wrongReasons: [
      'la campaña promueve expresamente captar y aprovechar el agua pluvial de los tejados.',
      'reducir la necesidad de camiones cisterna alivia costos y escasez en abril.',
      'julio es justamente la temporada pluvial idónea para recolectar y almacenar reservas.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe FAO en español: Cerca de un tercio de los alimentos producidos mundialmente se pierde en cosecha/transporte o se desperdicia en hogares, mientras persiste inseguridad alimentaria. ¿Qué conclusión sintetiza este informe?',
    answer: 'Combatir el hambre requiere mejorar distribución y reducir desperdicios además de producir',
    distractors: [
      'La inseguridad alimentaria obedece exclusivamente a la imposibilidad técnica de cultivar suficiente',
      'El desperdicio doméstico carece de relación con el aprovechamiento global de recursos',
      'Aumentar el desperdicio en supermercados abarata la nutrición en comunidades rurales',
    ],
    rationale: 'Perder o desperdiciar un tercio de la comida evidencia que el acceso equitativo, la logística poscosecha y el consumo responsable son tan cruciales como el volumen cultivado.',
    wrongReasons: [
      'la enorme pérdida poscosecha y doméstica demuestra que el problema incluye distribución y desperdicio.',
      'desperdiciar alimentos malgasta también el agua, el suelo y la energía empleados al producirlos.',
      'tirar alimentos agrava ineficiencias económicas y ecológicas sin mejorar la nutrición rural.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica humanitaria (Frontera norte / Tapachula): "Albergues gestionados por voluntarios civiles ofrecen comedor caliente, asesoría jurídica gratuita y aulas temporales para que niños migrantes no pierdan el año escolar." ¿Qué necesidad integral cubren?',
    answer: 'Asistencia básica digna, orientación legal y continuidad educativa infantil en tránsito',
    distractors: [
      'Trámites turísticos comerciales para cruceros internacionales de recreo',
      'Suspensión obligatoria de clases hasta que los menores alcancen la adultez',
      'Rechazo sistemático de familias migrantes fuera de las ciudades fronterizas',
    ],
    rationale: 'Los albergues comunitarios responden de forma humanitaria a necesidades inmediatas (alimento y techo) junto con derechos fundamentales como educación y orientación jurídica.',
    wrongReasons: [
      'la crónica describe atención humanitaria a población migrante, no turismo recreativo.',
      'las aulas temporales buscan exactamente evitar que los niños pierdan continuidad escolar.',
      'el trabajo voluntario brinda acogida digna en lugar de exclusión.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Análisis regional (Centroamérica / Caribe): "Además de motivos económicos y violencia, las sequías prolongadas en el Corredor Seco obligan a familias campesinas a migrar cuando pierden dos cosechas seguidas." ¿Qué factor migratorio destaca el análisis?',
    answer: 'La migración climática ligada a la vulnerabilidad agrícola frente al calentamiento global',
    distractors: [
      'El deseo puramente recreativo de conocer climas fríos durante el invierno',
      'El exceso repentino de cosechas que vuelve innecesario el trabajo rural',
      'La ausencia total de relación entre cambios climáticos y desplazamientos humanos',
    ],
    rationale: 'El análisis incorpora el estrés climático y la pérdida repetida de cultivos como causas crecientes de desplazamiento forzado junto a factores económicos y de seguridad.',
    wrongReasons: [
      'perder dos cosechas por sequía fuerza el desplazamiento por supervivencia, no por recreo.',
      'la causa señalada es la pérdida crítica de cultivos, no la abundancia.',
      'el texto vincula explícitamente las sequías prolongadas con la migración familiar.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Entrevista radial (Madrid): "Cuando hablamos de migrantes únicamente como \'cifras en un gráfico\', olvidamos que detrás de cada número hay una médica, un panadero o una abuela buscando dignidad." ¿Qué critica la entrevistada?',
    answer: 'La deshumanización discursiva que invisibiliza las historias y aportes reales de las personas',
    distractors: [
      'La publicación de cualquier estadística demográfica seria en universidades',
      'La existencia de profesiones médicas o artesanales entre la población migrante',
      'El interés periodístico por entrevistar testimonios humanos directos',
    ],
    rationale: 'Contrastar "cifras en un gráfico" con oficios y vínculos familiares recuerda que el lenguaje público debe reconocer la dignidad humana y contribuciones concretas de cada migrante.',
    wrongReasons: [
      'la crítica recae en reducir personas exclusivamente a cifras frías, no en investigar demografía.',
      'la entrevistada cita médica, panadero y abuela justamente para resaltar su diversidad humana.',
      'su planteamiento favorece, en lugar de criticar, los testimonios cercanos y humanizados.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Declaración cívica (ONU / América Latina): "Garantizar la igualdad educativa y salarial para niñas y mujeres no solo cumple un derecho humano básico, sino que fortalece el desarrollo económico y comunitario." ¿Qué argumento articula la declaración?',
    answer: 'La equidad de género es simultáneamente imperativo ético y motor de bienestar colectivo',
    distractors: [
      'La igualdad salarial perjudica el crecimiento económico de las familias locales',
      'Los derechos educativos femeninos resultan secundarios frente a metas industriales',
      'La brecha salarial desapareció por completo en todos los países hispanohablantes',
    ],
    rationale: 'La declaración une la fundamentación de derechos humanos con evidencia socioeconómica: incluir plenamente a niñas y mujeres beneficia a toda la sociedad.',
    wrongReasons: [
      'el texto sostiene explícitamente que la equidad fortalece el desarrollo económico y comunitario.',
      'la educación femenina se presenta como derecho básico fundamental y no secundario.',
      'llamar a garantizarla implica que aún existen brechas pendientes de cerrar.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Crónica de accesibilidad (España / Chile): "La instalación de rampas, semáforos sonoros y subtítulos en vivo en actos municipales permite a personas con discapacidad ejercer su ciudadanía en igualdad de condiciones." ¿Qué principio cívico encarnan estas medidas?',
    answer: 'El diseño universal que elimina barreras físicas y comunicativas para la participación plena',
    distractors: [
      'Un privilegio opcional reservado únicamente para instalaciones médicas privadas',
      'La segregación de personas con discapacidad en eventos separados del resto',
      'La idea de que la accesibilidad beneficia exclusivamente a un grupo mínimo',
    ],
    rationale: 'Adaptar el entorno urbano e informativo mediante diseño universal asegura derechos cívicos iguales y facilita además la movilidad para familias con carriolas y personas mayores.',
    wrongReasons: [
      'la accesibilidad en actos públicos es un derecho ciudadano fundamental y no un favor privado.',
      'el objetivo es la participación conjunta en igualdad, nunca la segregación.',
      'rampas, subtítulos y avisos sonoros mejoran la claridad y movilidad para toda la población.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Informe electoral regional: Al abrir mesas de votación accesibles en comunidades rurales y difundir guías en lenguas originarias, la participación cívica en esos municipios subió del 52% al 71%. ¿Qué demuestran los resultados?',
    answer: 'Eliminar barreras geográficas e idiomáticas fortalece concretamente la participación democrática',
    distractors: [
      'Las comunidades rurales muestran indiferencia crónica hacia los procesos electorales',
      'Publicar información electoral en lenguas originarias redujo la asistencia a las urnas',
      'La distancia a los centros de votación no influye en la participación ciudadana',
    ],
    rationale: 'El salto de 19 puntos porcentuales (52% a 71%) confirma que acercar centros de votación y ofrecer información en lengua materna empodera el ejercicio efectivo del voto.',
    wrongReasons: [
      'un 71% de participación refuta cualquier estereotipo de apatía cívica rural.',
      'las guías en lenguas originarias contribuyeron directamente al incremento electoral.',
      'acercar mesas a las comunidades rurales fue uno de los detonantes clave del aumento.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Manual de verificación periodística (Argentina / Colombia): "Antes de reenviar una alerta alarmante por mensajería, comprueba quién la firma, la fecha original de la foto y si al menos dos medios confiables la corroboran." ¿Qué hábito promueve?',
    answer: 'La alfabetización mediática activa para frenar la propagación de desinformación viral',
    distractors: [
      'El reenvío instantáneo de rumores emocionales antes de leer el enlace completo',
      'La desconfianza ciega que rechaza incluso comunicados científicos verificados',
      'La creencia de que toda imagen acompañada de texto urgente refleja hechos actuales',
    ],
    rationale: 'Verificar autoría, fecha de origen y fuentes independientes contrastadas constituye la práctica central de la alfabetización mediática frente a bulos y noticias falsas.',
    wrongReasons: [
      'el manual pide detenerse a comprobar evidencias antes de reenviar mensajes alarmantes.',
      'propone corroboración crítica mediante fuentes confiables, no cinismo indiscriminado.',
      'comprobar la fecha original detecta precisamente fotografías viejas sacadas de contexto.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Columna sobre debate público (España): "Cuando los algoritmos nos encierran en \'cámaras de eco\' donde solo escuchamos a quienes opinan igual, perdemos el músculo democrático del diálogo respetuoso." ¿Qué advierte el autor?',
    answer: 'El aislamiento informativo refuerza la polarización y debilita la capacidad de debatir con respeto',
    distractors: [
      'Leer únicamente opiniones idénticas a las propias enriquece el pensamiento crítico',
      'El debate democrático funciona mejor cuando nadie escucha argumentos distintos',
      'Los algoritmos digitales promueven automáticamente consensos serenos sin intervención humana',
    ],
    rationale: 'La metáfora "cámaras de eco" y "músculo democrático" alerta que exponerse solo a opiniones afines atrofia la empatía cívica y el intercambio argumentado.',
    wrongReasons: [
      'encerrarse en opiniones idénticas limita el análisis crítico en lugar de enriquecerlo.',
      'el autor defiende el diálogo plural como base indispensable de una democracia sana.',
      'la columna señala que los algoritmos tienden a segmentar burbujas en vez de generar consenso automático.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Reportaje comunitario (Bolivia / Guatemala): "Las radios comunitarias bilingües siguen siendo el medio más confiable en zonas montañosas para anunciar campañas de vacunación, alertas meteorológicas y asambleas vecinales." ¿Por qué conservan tanta vigencia?',
    answer: 'Combinan cobertura geográfica rural, cercanía lingüística y credibilidad comunitaria directa',
    distractors: [
      'Porque el internet satelital de alta velocidad ya cubre gratis cada aldea montañosa',
      'Porque transmiten exclusivamente anuncios comerciales extranjeros sin noticias locales',
      'Porque los habitantes rurales rechazan enterarse de alertas climáticas y sanitarias',
    ],
    rationale: 'En áreas con conectividad limitada y diversidad lingüística, la radio comunitaria en lenguas locales ofrece información vital, participativa y altamente confiable.',
    wrongReasons: [
      'su gran utilidad persiste justamente donde las redes digitales siguen siendo limitadas o costosas.',
      'difunden avisos sanitarios, climáticos y cívicos estrechamente vinculados a la vida local.',
      'su alta credibilidad demuestra la enorme valoración ciudadana por esa información vital.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Acuerdo científico iberoamericano: "Universidades de México, España, Chile y Colombia comparten datos abiertos de telescopios, sismógrafos y alertas de tsunamis en tiempo real para proteger poblaciones costeras." ¿Qué demuestra esta red?',
    answer: 'La cooperación científica internacional multiplica la prevención ante riesgos compartidos',
    distractors: [
      'Cada país enfrenta desastres naturales con mayor eficacia ocultando sus mediciones',
      'Las universidades latinoamericanas carecen de capacidad técnica para colaborar globalmente',
      'Compartir alertas sísmicas retrasa la evacuación preventiva de ciudades costeras',
    ],
    rationale: 'Intercambiar datos abiertos de monitoreo sísmico y oceánico acelera las alertas tempranas y demuestra el valor de la diplomacia científica iberoamericana.',
    wrongReasons: [
      'ocultar datos científicos retrasaría alertas cruciales ante fenómenos que cruzan fronteras.',
      'la red muestra liderazgo activo conjunto de universidades de ambos lados del Atlántico.',
      'los datos en tiempo real agilizan las evacuaciones en lugar de retrasarlas.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Foro juvenil iberoamericano (ONU): "La economía circular sustituye el modelo de \'extraer, usar y tirar\' por reparar, reutilizar y reciclar materiales en cooperativas urbanas con empleo digno." ¿Qué transformación propone?',
    answer: 'Rediseñar la producción para reducir residuos y crear empleos verdes inclusivos',
    distractors: [
      'Acelerar la obsolescencia programada para desechar aparatos cada pocos meses',
      'Prohibir talleres locales de reparación electrónica y textil en las ciudades',
      'Incrementar los vertederos abiertos como única vía de crecimiento económico',
    ],
    rationale: 'La economía circular cierra ciclos de materiales mediante reparación y reutilización, uniendo sostenibilidad ambiental con generación de empleo digno en cooperativas.',
    wrongReasons: [
      'reparar y reutilizar combate directamente la obsolescencia programada y el modelo lineal.',
      'el modelo impulsa talleres locales de reparación y reciclaje en vez de prohibirlos.',
      'reducir residuos busca disminuir la saturación de vertederos contaminantes.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'SPL4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Resumen de cooperación (América Latina / Caribe): Proyectos transfronterizos de corredores biológicos que unen parques nacionales de tres países aumentaron en 29% las poblaciones de aves migratorias y generaron ecoturismo comunitario sostenible. ¿Qué concluye?',
    answer: 'Proteger ecosistemas compartidos entre países beneficia simultáneamente biodiversidad y economías locales',
    distractors: [
      'Las especies migratorias respetan estrictamente las fronteras políticas entre Estados',
      'La conservación ambiental conjunta impide todo sustento económico a pueblos vecinos',
      'Aislar parques pequeños sin conectividad biológica favorece más a las aves migratorias',
    ],
    rationale: 'Conectar hábitats a través de fronteras políticas respeta las rutas reales de la fauna (+29% aves) y demuestra que el ecoturismo gestionado localmente alinea conservación y prosperidad.',
    wrongReasons: [
      'las aves migratorias cruzan fronteras nacionales, haciendo indispensable la cooperación transfronteriza.',
      'el ecoturismo comunitario sostenible generó ingresos compatibles con la conservación.',
      'los corredores biológicos superan justamente los límites de parques fragmentados y aislados.',
    ],
  },
];

module.exports = { APSPL_ITEMS_WAVE8_B };

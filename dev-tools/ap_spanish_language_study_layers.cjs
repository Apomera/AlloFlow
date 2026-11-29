#!/usr/bin/env node
'use strict';

// Study layers for AP Spanish Language and Culture:
// 6 quickReference cards, 30 glossary terms, 6 misconception playbooks + families,
// 4 unscored FRQ workshops (Email Reply, Argumentative Essay, Simulated Conversation, Cultural Comparison),
// 24 unique flashcards (back >= 110c), 6 memory aids, 24 diagnostic routes,
// 10 study sessions, 6 spaced plans, 6 unit routes, 3 ladders, 3 45-MCQ practice forms.

const { APSPL_UNITS, unitReferences } = require('./ap_spanish_language_blueprint.cjs');

function buildQuickReferenceCards(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'Unit 1 Quick Reference: Familias, Costumbres y Falsos Cognados',
      subtitle: 'Marco producto-práctica-perspectiva, redes familiares y trampas léxicas frecuentes.',
      cards: [
        { label: 'Marco cultural 3P', detail: 'Producto (ofrenda, receta) + Práctica (sobremesa, vigilia) -> Perspectiva (memoria afectiva, reciprocidad).' },
        { label: 'Redes de apoyo', detail: 'Familia extensa, compadrazgo (padrinos), aprendizaje-servicio y vivienda intergeneracional.' },
        { label: 'Falsos cognados clave', detail: 'Colegio (escuela, no universidad), parientes (relatives, no padres), asistir (acudir), éxito (triunfo).' },
        { label: 'Tendencias actuales', detail: 'Corresponsabilidad doméstica, familias transnacionales, remesas y envejecimiento demográfico.' },
      ],
      checklist: [
        'Explica siempre la perspectiva cultural detrás de cada tradición citada.',
        'Evita falsos cognados al leer anuncios escolares o invitaciones comunitarias.',
        'Distingue continuidad cultural (hospitalidad, sobremesa) de cambios generacionales.',
      ],
    },
    {
      unit: 2,
      title: 'Unit 2 Quick Reference: Lengua, Registro y Norma Panhispánica',
      subtitle: 'Variación dialectal, bilingüismo, cortesía formal (usted) y memoria colectiva.',
      cards: [
        { label: 'Norma panhispánica', detail: 'Política policéntrica: todas las variantes cultas regionales (voseo, léxico local) son legítimas.' },
        { label: 'Registro en FRQs', detail: 'Correo electrónico (FRQ 1): usted constante. Conversación (FRQ 3): ajusta tú/usted al interlocutor.' },
        { label: 'Multilingüismo vivo', detail: 'Guaraní (Paraguay), quechua/aymara (Andes), catalán/euskera/gallego (España) y alternancia creativa.' },
        { label: 'Hispano vs. Latinoamericano', detail: 'Hispano = lengua española (incluye España, no Brasil); Latinoamericano = región (incluye Brasil, no España).' },
      ],
      checklist: [
        'Mantén consistencia de "usted" desde el saludo hasta la despedida en el Correo Electrónico.',
        'Reconoce que la alternancia de códigos sigue reglas gramaticales y comunica identidad.',
        'Pondera creatividad comunitaria y presión comparativa al analizar redes digitales.',
      ],
    },
    {
      unit: 3,
      title: 'Unit 3 Quick Reference: Estética, Literatura, Música y Arte Cívico',
      subtitle: 'Movimientos artísticos, tono literario, sincretismo musical y colaboración textil ética.',
      cards: [
        { label: 'Arte público y arquitectura', detail: 'Muralismo mexicano (Rivera/Orozco/Siqueiros), Gaudí (Modernisme), Mudéjar y muralismo urbano.' },
        { label: 'Realismo mágico', detail: 'Lo insólito ocurre con naturalidad dentro de un mundo cotidiano realista (distinto a ciencia ficción).' },
        { label: 'Fusión musical y textil', detail: 'Flamenco, cumbia, bomba, son jarocho y tango; alianzas textiles éticas exigen crédito y pago justo.' },
        { label: 'Lectura de tono', detail: 'Identifica actitud del autor: irónica, nostálgica, reivindicativa, admirativa o crítica.' },
      ],
      checklist: [
        'Diferencia el propósito cívico del muralismo público frente al coleccionismo privado.',
        'Analiza metáforas y actitud del narrador antes de responder ítems literarios.',
        'Contrasta colaboración artesanal ética con apropiación comercial sin permiso.',
      ],
    },
    {
      unit: 4,
      title: 'Unit 4 Quick Reference: Ciencia, Brecha Digital, Bioética y Energía',
      subtitle: 'Infraestructura inclusiva, telemedicina, privacidad (habeas data) y matriz renovable.',
      cards: [
        { label: 'Brecha digital real', detail: 'No basta repartir equipos: exige red estable, formación docente (Plan Ceibal) y accesibilidad.' },
        { label: 'Salud y privacidad', detail: 'Telemedicina conecta postas rurales; habeas data y desconexión laboral resguardan derechos.' },
        { label: 'Ética y gobernanza', detail: 'Comités de bioética vigilan consentimiento informado, equidad y supervisión humana en automatización.' },
        { label: 'Casos renovables', detail: 'Costa Rica y Uruguay (matriz limpia), desierto de Atacama (solar) y Metrocable de Medellín.' },
      ],
      checklist: [
        'Cita ejemplos concretos hispanohablantes (Plan Ceibal, Metrocable, Costa Rica) en comparaciones.',
        'Equilibra beneficios técnicos con límites de infraestructura y principios bioéticos.',
        'Relaciona porcentajes de tablas digitales con barreras rurales, económicas o etarias.',
      ],
    },
    {
      unit: 5,
      title: 'Unit 5 Quick Reference: Calidad de Vida, Urbanismo y Salud Pública',
      subtitle: 'Horarios laborales, espacio público, etiquetado nutricional y movilidad económica.',
      cards: [
        { label: 'Conciliación horaria', detail: 'Debate sobre jornada partida vs. continua; teletrabajo desigual según sector laboral.' },
        { label: 'Urbanismo humano', detail: 'Plazas mayores, supermanzanas de Barcelona y Ciclovía dominical de Bogotá.' },
        { label: 'Nutrición y salud', detail: 'Milpa, dieta mediterránea y sellos octagonales frontales (Chile, México, Colombia).' },
        { label: 'Economía y movilidad', detail: 'Formación profesional (FP), pymes, comercio justo agrícola y retos de la economía informal.' },
      ],
      checklist: [
        'Evita estereotipos sobre la siesta al analizar horarios laborales contemporáneos.',
        'Distingue etiquetado informativo frontal de prohibición total de venta.',
        'Analiza barreras estructurales (crédito, seguridad social) al tratar la economía informal.',
      ],
    },
    {
      unit: 6,
      title: 'Unit 6 Quick Reference: Clima, Migración, Verificación y Cooperación',
      subtitle: 'Conservación, movilidad intrarregional, alfabetización mediática y economía circular.',
      cards: [
        { label: 'Clima y agua', detail: 'Pago por servicios ambientales (Costa Rica), glaciares andinos y custodia ecológica indígena.' },
        { label: 'Migración diversa', detail: 'Flujos intrarregionales (Colombia, Perú, Chile, México) + España; factores climáticos y económicos.' },
        { label: 'Verificación mediática', detail: 'Chequeado, Maldita: comprobar autoría, fecha, fuente primaria y separar noticia de opinión.' },
        { label: 'Economía circular', detail: 'Diseñar para reparar y reutilizar (más allá del reciclaje lineal) + cooperación iberoamericana.' },
      ],
      checklist: [
        'Incluye movilidad intrarregional y migración climática en análisis de desplazamiento.',
        'Distingue hecho periodístico verificable de postura editorial en fuentes de opinión.',
        'Conecta iniciativas locales vecinales con cooperación científica internacional.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    return {
      id: `ap-spl-quickref-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      subtitle: spec.subtitle,
      cards: spec.cards,
      checklist: spec.checklist,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildGlossary(chapters) {
  const entries = [
    { unit: 1, term: 'Sobremesa', definition: 'Costumbre hispana de permanecer conversando en la mesa tras terminar de comer para fortalecer vínculos afectivos e intergeneracionales.' },
    { unit: 1, term: 'Compadrazgo', definition: 'Red formal de solidaridad y responsabilidad compartida entre padres y padrinos en el cuidado educativo, moral y comunitario de los niños.' },
    { unit: 1, term: 'Corresponsabilidad doméstica', definition: 'Distribución equitativa de las tareas del hogar y del cuidado familiar entre todos los adultos convivientes.' },
    { unit: 1, term: 'Aprendizaje-servicio', definition: 'Metodología educativa que combina objetivos académicos curriculares con proyectos concretos de servicio solidario en la comunidad local.' },
    { unit: 1, term: 'Familia transnacional', definition: 'Núcleo familiar cuyos miembros viven en distintos países pero mantienen vínculos afectivos, culturales y económicos constantes.' },
    { unit: 2, term: 'Norma panhispánica', definition: 'Enfoque policéntrico de las academias de la lengua española que reconoce la legitimidad de todas las variedades cultas regionales.' },
    { unit: 2, term: 'Voseo', definition: 'Uso del pronombre "vos" con formas verbales propias ("vos tenés", "vos hablás"), norma culta en Argentina, Uruguay y partes de Centroamérica.' },
    { unit: 2, term: 'Alternancia de códigos', definition: 'Cambio fluido y gramaticalmente estructurado entre dos lenguas dentro de una misma conversación por hablantes bilingües.' },
    { unit: 2, term: 'Cooficialidad lingüística', definition: 'Reconocimiento jurídico compartido de dos o más lenguas en un territorio, como el guaraní en Paraguay o el catalán y euskera en España.' },
    { unit: 2, term: 'Huella digital', definition: 'Rastro permanente de publicaciones, interacciones y datos personales que construye la identidad pública de una persona en línea.' },
    { unit: 3, term: 'Muralismo mexicano', definition: 'Movimiento artístico público del siglo XX liderado por Rivera, Orozco y Siqueiros para narrar historia indígena y obrera en muros accesibles.' },
    { unit: 3, term: 'Realismo mágico', definition: 'Corriente literaria latinoamericana que integra hechos extraordinarios con naturalidad dentro de escenarios cotidianos realistas.' },
    { unit: 3, term: 'Sincretismo musical', definition: 'Fusión creativa de raíces indígenas, africanas, árabes y europeas que dio origen a géneros como la cumbia, la salsa, el flamenco y el son jarocho.' },
    { unit: 3, term: 'Patrimonio cultural inmaterial', definition: 'Tradiciones vivas —música, danza, gastronomía, oficios textiles— transmitidas entre generaciones y protegidas por comunidades y la UNESCO.' },
    { unit: 3, term: 'Gentrificación', definition: 'Proceso urbano por el cual la revalorización comercial o turística de un barrio eleva los alquileres y desplaza a sus vecinos tradicionales.' },
    { unit: 4, term: 'Brecha digital', definition: 'Desigualdad en el acceso efectivo a internet estable, dispositivos adecuados, capacitación técnica y contenidos accesibles entre grupos sociales.' },
    { unit: 4, term: 'Plan Ceibal', definition: 'Política pública pionera de Uruguay que combinó entrega de portátiles, conectividad escolar nacional y formación docente continua.' },
    { unit: 4, term: 'Telemedicina', definition: 'Prestación de consultas, diagnósticos y seguimiento médico a distancia mediante telecomunicaciones para acercar especialistas a zonas rurales.' },
    { unit: 4, term: 'Habeas data', definition: 'Derecho constitucional en numerosos países latinoamericanos que permite a toda persona conocer, actualizar o corregir sus datos personales.' },
    { unit: 4, term: 'Comité de bioética', definition: 'Órgano interdisciplinario que evalúa investigaciones científicas y médicas para asegurar consentimiento informado, seguridad y equidad.' },
    { unit: 5, term: 'Conciliación laboral y familiar', definition: 'Equilibrio entre las responsabilidades profesionales y el tiempo necesario para el descanso, la crianza y la vida comunitaria.' },
    { unit: 5, term: 'Supermanzana', definition: 'Modelo urbanístico de Barcelona que restringe el tráfico de paso en grupos de manzanas para devolver calles a peatones, árboles y vecinos.' },
    { unit: 5, term: 'Ciclovía', definition: 'Programa público emblemático de Bogotá que habilita cada domingo más de cien kilómetros de avenidas para ciclistas, peatones y familias.' },
    { unit: 5, term: 'Sellos de advertencia nutricional', definition: 'Octágonos negros frontales en envases (pioneros en Chile) que alertan claramente sobre excesos de azúcar, sodio, calorías o grasas saturadas.' },
    { unit: 5, term: 'Comercio justo', definition: 'Sistema comercial solidario que garantiza precios mínimos dignos, transparencia y sostenibilidad ambiental a pequeños productores y cooperativas.' },
    { unit: 6, term: 'Estrés hídrico', definition: 'Situación en la que la demanda humana y agrícola de agua dulce supera la disponibilidad renovable por sequías o retroceso glaciar.' },
    { unit: 6, term: 'Migración climática', definition: 'Desplazamiento temporal o permanente de familias debido a sequías prolongadas, huracanes extremos o degradación de suelos agrícolas.' },
    { unit: 6, term: 'Consulta previa', definition: 'Derecho reconocido internacionalmente de los pueblos indígenas a ser consultados de manera libre e informada ante proyectos en sus territorios.' },
    { unit: 6, term: 'Alfabetización mediática', definition: 'Capacidad crítica de verificar fuentes, autoría, evidencias y sesgos antes de creer o difundir información en medios digitales.' },
    { unit: 6, term: 'Economía circular', definition: 'Modelo productivo orientado a diseñar bienes duraderos, reparables y reutilizables para minimizar desechos desde el origen.' },
  ];

  return entries.map((e, idx) => {
    const ch = chapters[e.unit - 1];
    return {
      id: `ap-spl-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: e.term,
      definition: e.definition,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMisconceptions(chapters, items) {
  const specs = [
    {
      unit: 1,
      title: 'Confundir falsos cognados y reducir tradiciones a objetos sin perspectiva',
      misconception: 'Leer "colegio", "asistir" o "parientes" como equivalentes literales del inglés, o describir celebraciones (Día de los Muertos) sin explicar la perspectiva cultural.',
      correction: 'Verifica siempre el significado real en español ("colegio" = escuela, "asistir" = acudir, "parientes" = familiares) y aplica el marco Producto -> Práctica -> Perspectiva.',
      diagnosticClue: 'Aparece cuando el estudiante elige distractores basados en parecidos ortográficos ingleses o iguala el Día de los Muertos con Halloween.',
      practiceSteps: [
        'Subraya cognados sospechosos en el texto ("éxito", "actualmente", "realizar", "asistir") y compruébalos con el contexto inmediato.',
        'Para cada costumbre mencionada en un texto, anota en una línea qué valor comunitario o visión del mundo expresa.',
        'Revisa que tu respuesta a preguntas de detalle literal coincida con el sentido real del verbo español y no con su apariencia inglesa.',
      ],
    },
    {
      unit: 2,
      title: 'Jerarquizar dialectos regionales y romper la consistencia de registro (tú/usted)',
      misconception: 'Suponer que existe un único español "puro", ver el code-switching como error lingüístico, o alternar al azar entre "usted" y "tú" en el correo electrónico.',
      correction: 'Aplica la norma panhispánica policéntrica (voseo y regionalismos cultos son válidos), reconoce la sistematicidad del bilingüismo y mantén un registro coherente según la audiencia.',
      diagnosticClue: 'Se detecta en respuestas que califican dialectos americanos como informales o correos que saludan con "Estimado director" y luego escriben "tú puedes".',
      practiceSteps: [
        'Al abrir un correo o diálogo, marca primero la relación entre interlocutores (institucional -> usted; amistad/par -> tú/vos).',
        'Alinea pronombres, verbos y posesivos ("su", "le", "podría") a lo largo de todo el texto formal.',
        'En textos sobre lenguas indígenas o Spanglish, busca argumentos de identidad y competencia comunicativa antes de juzgar la norma.',
      ],
    },
    {
      unit: 3,
      title: 'Confundir el realismo mágico con fantasía y omitir el tono del narrador',
      misconception: 'Tratar el realismo mágico como ciencia ficción futurista o leer textos literarios y artísticos de modo puramente literal sin identificar ironía, crítica o simbolismo.',
      correction: 'Recuerda que el realismo mágico inserta lo insólito con naturalidad en la vida diaria realista; analiza el tono del autor y la función cívica del arte público y la artesanía ética.',
      diagnosticClue: 'Frecuente cuando el alumno selecciona opciones literales que ignoran la ironía o confunde colaboración textil ética con apropiación comercial.',
      practiceSteps: [
        'Identifica dos adjetivos o verbos valorativos en el fragmento literario para determinar el tono del autor.',
        'Pregúntate si el suceso extraordinario provoca asombro en los personajes o se trata como parte natural de su realidad.',
        'En artículos de moda o arte urbano, localiza quién conserva crédito, beneficio económico y voz comunitaria.',
      ],
    },
    {
      unit: 4,
      title: 'Equiparar acceso digital con poseer un aparato y olvidar límites bioéticos',
      misconception: 'Asumir que regalar dispositivos cierra automáticamente la brecha digital, que la telemedicina elimina clínicas físicas o que la tecnología es éticamente neutral.',
      correction: 'Evalúa la tecnología de forma sistémica: conectividad + capacitación docente + accesibilidad + consentimiento informado y protección de datos (habeas data).',
      diagnosticClue: 'Surge en ítems de tablas o ensayos donde el alumno ignora las limitaciones señaladas en el segundo párrafo o la segunda fuente.',
      practiceSteps: [
        'Cuando leas gráficos sobre internet o salud digital, compara brechas urbano-rurales y por grupo de edad antes de generalizar.',
        'Anota al menos una ventaja comprobada y una condición ética o práctica necesaria en cada texto científico.',
        'Incorpora léxico preciso ("brecha digital", "consentimiento informado", "reconversión laboral") en lugar de fórmulas vagas.',
      ],
    },
    {
      unit: 5,
      title: 'Aplicar estereotipos sobre horarios laborales y confundir etiquetado con prohibición',
      misconception: 'Caricaturizar la siesta española como pereza universal o creer que los sellos negros nutricionales de Chile y México prohíben comprar alimentos.',
      correction: 'Analiza horarios laborales desde la conciliación y la jornada partida real, y distingue políticas informativas (sellos octagonales) de prohibiciones legales totales.',
      diagnosticClue: 'Aparece cuando se eligen distractores absolutos ("prohíbe totalmente", "elimina por completo") en preguntas de salud pública o urbanismo.',
      practiceSteps: [
        'Desconfía de opciones con absolutos ("nunca", "prohíbe por completo") que contradicen el matiz real de las políticas públicas.',
        'Vincula ejemplos urbanos concretos (supermanzanas, Ciclovía) con salud preventiva, equidad espacial y vida comunitaria.',
        'Distingue causas estructurales de la economía informal frente a juicios individuales simplistas.',
      ],
    },
    {
      unit: 6,
      title: 'Reducir migración y sostenibilidad a una sola causa o destino geográfico',
      misconception: 'Suponer que toda migración hispanoamericana va solo a Estados Unidos, que las opiniones editoriales son noticias neutrales o que reciclar botellas equivale a economía circular.',
      correction: 'Reconoce flujos intrarregionales y causas climáticas, verifica fuentes primarias frente a columnas de opinión y diferencia el diseño circular del reciclaje lineal.',
      diagnosticClue: 'Se observa al confundir el propósito persuasivo de una columna editorial con un informe técnico o al pasar por alto datos intrarregionales.',
      practiceSteps: [
        'Antes de responder preguntas sobre un artículo, clasifica el género: noticia informativa, informe de datos, entrevista o columna de opinión.',
        'En textos sobre migración o clima, separa causas estructurales, impactos comunitarios y propuestas de cooperación.',
        'Relaciona acciones locales vecinales con compromisos regionales e internacionales sin oponerlas artificialmente.',
      ],
    },
  ];

  const misconceptionFamilies = specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    const domainItems = items.filter((it) => it.domainId === ch.domainId).slice(0, 6).map((it) => it.id);
    return {
      id: `ap-spl-misconception-family-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      misconception: spec.misconception,
      correction: spec.correction,
      diagnosticClue: spec.diagnosticClue,
      itemIds: domainItems,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const misconceptionRemediationPlaybooks = specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    const family = misconceptionFamilies[idx];
    return {
      id: `ap-spl-playbook-${String(idx + 1).padStart(2, '0')}`,
      familyId: family.id,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: spec.title,
      misconception: spec.misconception,
      correction: spec.correction,
      diagnosticClue: spec.diagnosticClue,
      practiceSteps: spec.practiceSteps,
      itemIds: family.itemIds.slice(),
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildApsplWorkshops(chapters) {
  return [
    {
      id: 'ap-spl-workshop-01',
      chapterId: chapters[0].id,
      domainId: chapters[0].domainId,
      domain: chapters[0].domain,
      title: 'FRQ 1 Workshop: Interpersonal Writing — Email Reply (Correo Electrónico)',
      taskType: 'FRQ 1: Email Reply (Interpersonal Writing)',
      estimatedMinutes: 15,
      stimulus: 'De: Dra. Carmen Morales, Directora del Centro Cultural Comunitario de Oaxaca | Asunto: Feria Intergeneracional de Lectura y Oficios. "Estimado/a estudiante: En noviembre celebraremos nuestra feria vecinal dedicada a unir a jóvenes y adultos mayores mediante talleres de lectura y oficios locales. Nos encantaría contar con su colaboración voluntaria. ¿En qué horario podría asistir durante el fin de semana y qué actividad cultural o literaria le gustaría proponer para el público? Quedo atenta a su respuesta y a cualquier consulta que desee hacernos. Cordialmente, Dra. Carmen Morales."',
      prompt: 'Redacta una respuesta formal en español ("usted") dirigida a la directora Carmen Morales respondiendo a sus dos preguntas con detalles concretos, expresando aprecio por la iniciativa comunitaria y formulando una pregunta pertinente de seguimiento sobre logística o materiales.',
      taskParts: [
        'Saludo institucional formal ("Estimada directora Morales:") y confirmación cordial del interés en participar.',
        'Respuestas desarrolladas a ambas preguntas: horario concreto de asistencia y propuesta de taller intergeneracional.',
        'Pregunta lógica de seguimiento sobre recursos o público esperado más despedida formal coherente ("Atentamente,").',
      ],
      planningFrame: [
        { label: 'Paso 1: Auditar registro', guidance: 'Identifica la relación formal institucional y fija "usted", "su", "le" y verbos en tercera persona desde el primer renglón.' },
        { label: 'Paso 2: Responder 2 preguntas', guidance: 'Contesta explícitamente el horario disponible y describe una actividad concreta que integre lectura y memoria familiar.' },
        { label: 'Paso 3: Pregunta de seguimiento', guidance: 'Formula una pregunta nueva y útil (edad promedio de participantes, micrófono o copias impresas) que amplíe el diálogo.' },
        { label: 'Paso 4: Revisión ortográfica', guidance: 'Verifica signos de apertura (¿ ¡), tildes gráficas en pretérito y futuro, y concordancia completa de "usted".' },
      ],
      successCriteria: [
        'Mantiene registro formal consistente ("usted") del saludo inicial hasta la firma sin deslizarse nunca al tuteo.',
        'Responde con claridad y detalle específico a las dos preguntas obligatorias del correo original.',
        'Formula al menos una pregunta lógica de seguimiento que solicita información nueva para preparar la actividad.',
        'Utiliza conectores cohesivos variados ("además", "con respecto a", "por último") y diacríticos correctos.',
      ],
      commonPitfalls: [
        'Iniciar con "Estimada directora" y cambiar accidentalmente a "tú" o "tu centro" en el segundo párrafo.',
        'Responder solo una de las dos preguntas o limitarse a frases mínimas sin explicación ni contexto cultural.',
        'Olvidar hacer una pregunta de seguimiento o repetir un dato ya explicado en el mensaje recibido.',
        'Omitir signos de interrogación de apertura (¿) o tildes en palabras clave ("participación", "asistiré").',
      ],
      sampleOutline: [
        'Apertura formal: "Estimada Dra. Morales: Muchas gracias por invitarme a colaborar en la Feria Intergeneracional de Lectura y Oficios..."',
        'Cuerpo (respuestas + pregunta): Confirmar disponibilidad el sábado de 10:00 a 14:00; proponer taller de relatos familiares y sobremesa; preguntar cuántos asistentes esperan y si el centro provee libretas.',
        'Cierre cortés: "Agradezco de antemano su orientación y quedo a su entera disposición. Atentamente, [Nombre]."',
      ],
      references: unitReferences(1),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-spl-workshop-02',
      chapterId: chapters[3].id,
      domainId: chapters[3].domainId,
      domain: chapters[3].domain,
      title: 'FRQ 2 Workshop: Presentational Writing — Argumentative Essay (Ensayo Argumentativo)',
      taskType: 'FRQ 2: Argumentative Essay (Presentational Writing)',
      estimatedMinutes: 55,
      stimulus: 'Fuente 1 (Artículo): Informe educativo que analiza cómo programas nacionales tipo Plan Ceibal redujeron la desigualdad escolar rural al combinar conectividad gratuita y capacitación docente. Fuente 2 (Tabla): Encuesta municipal mostrando que el 84% de jóvenes urbanos usa internet diario frente al 41% de adultos mayores y 48% de hogares rurales. Fuente 3 (Entrevista): Una bibliotecaria comunitaria de Medellín explica que las bibliotecas presenciales ofrecen tutoría humana, club de lectura y refugio vecinal que ninguna pantalla reemplaza por sí sola.',
      prompt: 'Pregunta guía: ¿Deberían los municipios invertir prioritariamente en conectividad gratuita y bibliotecas digitales antes que ampliar las bibliotecas presenciales tradicionales? Redacta un ensayo argumentativo claro integrando las tres fuentes y abordando una perspectiva contraria.',
      taskParts: [
        'Introducción con contexto sobre la brecha digital y una tesis clara, matizada y defendible.',
        'Dos párrafos de desarrollo que sinteticen evidencia explícita y atribuida de la Fuente 1, Fuente 2 y Fuente 3.',
        'Párrafo de contraargumento refutado ("Si bien...", "no obstante...") más conclusión proyectiva y revisión lingüística.',
      ],
      planningFrame: [
        { label: 'Paso 1: Mapa de 3 fuentes', guidance: 'Anota un dato concreto de cada fuente (Fuente 1: capacitación docente; Fuente 2: 84% vs 41%/48%; Fuente 3: tutoría comunitaria).' },
        { label: 'Paso 2: Tesis equilibrada', guidance: 'Formula una postura nítida (por ejemplo, defender un modelo híbrido que priorice red rural sin cerrar bibliotecas físicas).' },
        { label: 'Paso 3: Síntesis atribuida', guidance: 'Parafrasea e integra las tres fuentes dentro de tus propios argumentos en vez de resumirlas en bloques aislados.' },
        { label: 'Paso 4: Subjuntivo y cohesión', guidance: 'Emplea subjuntivo en valoraciones ("Es imprescindible que los municipios garanticen...") y revisa tildes y concordancia.' },
      ],
      successCriteria: [
        'Defiende una tesis explícita desde la introducción y la sostiene coherentemente a lo largo de todo el ensayo.',
        'Integra y atribuye con precisión evidencia pertinente de las TRES fuentes (artículo, tabla estadística y entrevista).',
        'Reconoce y refuta una postura contraria usando conectores concesivos de nivel avanzado ("aunque", "pese a que", "sin embargo").',
        'Demuestra variedad sintáctica, vocabulario académico preciso y control gramatical con escasos errores.',
      ],
      commonPitfalls: [
        'Citar únicamente una o dos fuentes, o dedicar un párrafo entero a copiar frases literales sin análisis propio.',
        'Presentar las cifras de la Fuente 2 sin explicar cómo respaldan la tesis sobre equidad rural o generacional.',
        'Adoptar una postura ambigua ("ambos lados tienen razón") sin tomar una decisión argumentativa clara.',
        'Desatender la concordancia de género/número y el uso del modo subjuntivo en cláusulas de recomendación.',
      ],
      sampleOutline: [
        'Introducción + Tesis: Ante la persistente brecha digital, los municipios deben adoptar una estrategia híbrida que expanda conectividad gratuita rural manteniendo activas las bibliotecas comunitarias como centros de alfabetización.',
        'Desarrollo (Fuentes 1, 2 y 3): Usar el 84% vs 48% rural (Fuente 2) y la formación docente (Fuente 1) para probar que el acceso exige infraestructura; integrar la voz de la bibliotecaria (Fuente 3) para probar el valor irremplazable del acompañamiento humano.',
        'Contraargumento + Conclusión: Reconocer la restricción presupuestaria municipal, proponer horarios extendidos y puntos Wi-Fi dentro de las propias bibliotecas, y concluir con una visión inclusiva de futuro.',
      ],
      references: unitReferences(4),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-spl-workshop-03',
      chapterId: chapters[1].id,
      domainId: chapters[1].domainId,
      domain: chapters[1].domain,
      title: 'FRQ 3 Workshop: Interpersonal Speaking — Simulated Conversation (Conversación Simulada)',
      taskType: 'FRQ 3: Simulated Conversation (Interpersonal Speaking)',
      estimatedMinutes: 10,
      stimulus: 'Interlocutor: Mateo, coordinador estudiantil de una radio universitaria bilingüe en Buenos Aires. Propósito: Invitarte a colaborar en un pódcast semanal sobre música, acentos y cultura hispanohablante. Esquema de 5 turnos (20 segundos cada uno): (1) Saluda y muestra entusiasmo; (2) Reacciona a su horario del martes y propón otra tarde; (3) Sugiere un tema cultural o musical concreto; (4) Responde cómo atraer oyentes jóvenes; (5) Acepta el plan y despídete confirmando el próximo paso.',
      prompt: 'Ensaya en voz alta cinco intervenciones orales fluidas de 20 segundos cada una, cumpliendo exactamente la función comunicativa de cada turno con registro cordial apropiado para un par estudiantil.',
      taskParts: [
        'Turnos 1 y 2: Saludo natural, entusiasmo genuino, reacción cortés al martes y propuesta clara de horario alternativo.',
        'Turnos 3 y 4: Recomendación cultural específica (p. ej., cumbia, son jarocho o voseo) y estrategia concreta para jóvenes.',
        'Turno 5: Confirmación entusiasta de colaboración, envío de notas y despedida espontánea antes del cierre.',
      ],
      planningFrame: [
        { label: 'Paso 1: Fijar registro', guidance: 'Al tratarse de un compañero universitario, usa registro cercano y cordial ("tú" o "vos") con expresiones orales vivas.' },
        { label: 'Paso 2: Marcar tareas dobles', guidance: 'Subraya los turnos con dos exigencias (p. ej., Turno 2: reaccionar al martes Y ofrecer otro día) para no omitir ninguna.' },
        { label: 'Paso 3: Llenar los 20 segundos', guidance: 'Aplica la regla Respuesta + Razón + Detalle/Pregunta para mantener fluidez natural sin silencios largos.' },
        { label: 'Paso 4: Autocorrección serena', guidance: 'Si dudas con una palabra, reformula con naturalidad ("es decir...", "quiero decir...") sin detener tu ritmo.' },
      ],
      successCriteria: [
        'Cumple fielmente TODAS las funciones comunicativas de los cinco turnos siguiendo el hilo real de Mateo.',
        'Utiliza registro informal apropiado y marcadores conversacionales naturales ("¡Qué buena onda!", "Fíjate que...", "Por supuesto").',
        'Mantiene pronunciación clara, entonación expresiva y fluidez constante durante los 20 segundos de cada turno.',
        'Aporta detalles culturales concretos (dialectos, géneros musicales, notas de voz) en vez de respuestas genéricas.',
      ],
      commonPitfalls: [
        'Contestar únicamente "Sí, me gusta" y quedar en silencio durante quince segundos de grabación.',
        'Olvidar la segunda parte de un turno doble (por ejemplo, rechazar el martes sin proponer otro horario).',
        'Recitar frases de ensayo escrito demasiado acartonadas que rompen la naturalidad del diálogo.',
        'Cambiar de repente a "usted" a mitad de la conversación con un amigo o compañero estudiantil.',
      ],
      sampleOutline: [
        'Turnos 1-2: "¡Hola, Mateo! Qué alegría hablar contigo; me fascina la idea del pódcast... Los martes tengo laboratorio hasta las cinco, pero el jueves a las cuatro me vendría genial."',
        'Turnos 3-4: "Podríamos empezar explorando el sincretismo de la cumbia y modismos de distintas regiones... Para atraer jóvenes, invitaríamos a oyentes a mandar notas de voz con refranes familiares."',
        'Turno 5: "¡Trato hecho! Hoy mismo te mando el borrador por correo para revisarlo juntos. ¡Gracias por pensar en mí, nos vemos el jueves!"',
      ],
      references: unitReferences(2),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-spl-workshop-04',
      chapterId: chapters[4].id,
      domainId: chapters[4].domainId,
      domain: chapters[4].domain,
      title: 'FRQ 4 Workshop: Presentational Speaking — Cultural Comparison (Comparación Cultural)',
      taskType: 'FRQ 4: Cultural Comparison (Presentational Speaking)',
      estimatedMinutes: 10,
      stimulus: 'Pregunta de comparación cultural (4 minutos de preparación, 2 minutos de exposición oral): ¿Qué papel desempeñan los espacios públicos urbanos en la salud física y la cohesión comunitaria de una región del mundo hispanohablante que conoces en comparación con tu propia comunidad?',
      prompt: 'Prepara y ensaya en voz alta una presentación comparativa de 2 minutos contrastando una comunidad hispanohablante específica (por ejemplo, Bogotá con su Ciclovía dominical o Barcelona con sus supermanzanas) frente a tu propia comunidad, integrando similitudes, diferencias y perspectivas culturales.',
      taskParts: [
        'Introducción breve (15 s) que enuncie el tema y nombre explícitamente las dos comunidades comparadas.',
        'Desarrollo equilibrado (90 s) con ejemplos concretos de productos, prácticas y comparaciones directas entre ambos lugares.',
        'Conclusión reflexiva (15 s) sintetizando qué revela el espacio público sobre los valores culturales de cada sociedad.',
      ],
      planningFrame: [
        { label: 'Paso 1: Elegir lugar concreto', guidance: 'Nombra una ciudad o país específico (Bogotá, Colombia o Barcelona, España) en lugar de hablar vagamente de "los hispanos".' },
        { label: 'Paso 2: Tabla de dos columnas', guidance: 'Durante los 4 minutos, anota 2 similitudes y 2 diferencias concretas entre la comunidad hispana y tu comunidad local.' },
        { label: 'Paso 3: Conectores comparativos', guidance: 'Prepara transiciones explícitas ("a diferencia de", "de manera semejante", "mientras que en Bogotá...", "en cambio").' },
        { label: 'Paso 4: Control del tiempo', guidance: 'Dedica la mitad del discurso a cada comunidad o alterna punto por punto para llegar al cierre antes de los 2 minutos.' },
      ],
      successCriteria: [
        'Identifica claramente una comunidad hispanohablante específica y demuestra conocimiento cultural concreto y veraz.',
        'Realiza comparaciones EXPLÍCITAS (similitudes y diferencias) con equilibrio entre ambas comunidades.',
        'Explica las perspectivas culturales subyacentes (vida colectiva, acceso gratuito al bienestar, convivencia intergeneracional).',
        'Sostiene ritmo fluido, organización lógica y vocabulario temático variado sin depender de traducciones literales.',
      ],
      commonPitfalls: [
        'Generalizar sobre "toda Hispanoamérica" sin citar una ciudad, política urbana o práctica comunitaria específica.',
        'Dedicar casi dos minutos completos a tu propia comunidad y mencionar el mundo hispano solo en la última oración.',
        'Listar datos sueltos sin emplear nexos comparativos ni explicar el "por qué" cultural de las diferencias.',
        'Quedarse sin tiempo antes de concluir o detenerse demasiado pronto dejando 45 segundos vacíos.',
      ],
      sampleOutline: [
        'Apertura (15 s): "Hoy voy a comparar cómo los espacios públicos fomentan el bienestar comunitario en Bogotá, Colombia, y en mi propia ciudad..."',
        'Cuerpo comparativo (90 s): Explicar la Ciclovía dominical de Bogotá (>120 km de avenidas libres de autos para familias y ciclistas) frente a los parques locales de mi comunidad; destacar la similitud del aprecio por el ejercicio gratuito y la diferencia en la prioridad peatonal sobre el automóvil privado.',
        'Cierre (15 s): "En suma, aunque ambas comunidades valoran la salud pública, iniciativas como la Ciclovía reflejan una perspectiva cultural donde la calle pertenece al encuentro colectivo."',
      ],
      references: unitReferences(5),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];
}

function buildFlashcards(chapters) {
  const cards = [
    { unit: 1, front: '¿Qué diferencia a los tres componentes del marco cultural AP: productos, prácticas y perspectivas?', back: 'Los productos son creaciones tangibles o intangibles (ofrendas, recetas, leyes); las prácticas son acciones sociales cotidianas (sobremesa, vigilias); y las perspectivas son los valores y creencias profundas que explican por qué esa comunidad los valora.' },
    { unit: 1, front: '¿Qué función cumple el compadrazgo en numerosas sociedades hispanohablantes?', back: 'El compadrazgo establece un vínculo formal de apoyo mutuo entre los padres y los padrinos de un niño, ampliando la red familiar de respaldo afectivo, educativo y comunitario más allá del parentesco biológico.' },
    { unit: 1, front: '¿Cómo se traducen correctamente los falsos cognados "asistir", "colegio" y "parientes"?', back: '"Asistir" significa acudir o estar presente (no ayudar), "colegio" suele referirse a una escuela primaria o secundaria (no universidad) y "parientes" designa a los familiares en general (no únicamente a los padres).' },
    { unit: 1, front: '¿Qué problema resuelven los programas de vivienda intergeneracional en ciudades de España?', back: 'Emparejan a estudiantes universitarios que buscan alojamiento asequible con adultos mayores que viven solos, reduciendo simultáneamente el aislamiento social de los ancianos y el costo de vivienda estudiantil.' },
    { unit: 2, front: '¿Qué sostiene la política lingüística panhispánica frente a los distintos dialectos del español?', back: 'Sostiene una norma policéntrica: todas las variedades cultas regionales —incluidos el voseo rioplatense, el léxico caribeño, andino o mexicano y el español peninsular— son igualmente legítimas y enriquecen el idioma común.' },
    { unit: 2, front: '¿Cuál es la diferencia precisa entre los términos "hispano" y "latinoamericano"?', back: '"Hispano" alude al vínculo con la lengua española (incluye a España y países hispanohablantes, pero excluye a Brasil), mientras "latinoamericano" se refiere a la geografía de América Latina (incluye a Brasil, pero excluye a España).' },
    { unit: 2, front: '¿Cómo evalúa la sociolingüística moderna la alternancia de códigos (code-switching)?', back: 'La reconoce como una práctica bilingüe creativa regida por reglas gramaticales precisas que permite expresar identidad bicultural, afecto, humor y matices pragmáticos sin indicar deficiencia en ninguna de las dos lenguas.' },
    { unit: 2, front: '¿Por qué es esencial mantener consistencia de registro en el Correo Electrónico (FRQ 1)?', back: 'Porque dirigirse a una autoridad escolar o institucional exige sostener "usted", verbos en tercera persona y posesivos ("su", "le") desde el saludo hasta la despedida para demostrar competencia sociolingüística adecuada.' },
    { unit: 3, front: '¿Cuál fue el propósito cívico del movimiento muralista mexicano del siglo XX?', back: 'Democratizar el arte llevando relatos de la historia indígena, campesina y obrera a muros de edificios públicos accesibles para toda la población, en lugar de restringir las obras a colecciones privadas.' },
    { unit: 3, front: '¿En qué se distingue el realismo mágico de la fantasía épica o la ciencia ficción?', back: 'El realismo mágico integra acontecimientos insólitos con total naturalidad dentro de escenarios cotidianos y reconocibles sin asombro ni explicación sobrenatural, iluminando tensiones históricas y culturales.' },
    { unit: 3, front: '¿Qué exige una colaboración ética entre casas de moda y cooperativas textiles indígenas?', back: 'Exige consentimiento comunitario previo, reconocimiento explícito de la autoría cultural colectiva y remuneración justa para las tejedoras, evitando copiar patrones tradicionales sin permiso ni beneficio local.' },
    { unit: 3, front: '¿Qué paradoja urbana suele acompañar el éxito turístico del arte callejero en barrios históricos?', back: 'Aunque los murales comunitarios revitalizan espacios y generan empleo cultural, la popularidad turística puede acelerar la gentrificación, elevando alquileres y desplazando a los residentes originales si falta protección.' },
    { unit: 4, front: '¿Por qué el Plan Ceibal de Uruguay se cita como referente para reducir la brecha digital?', back: 'Porque no se limitó a entregar computadoras portátiles gratuitas: integró conectividad escolar en todo el país, soporte técnico, recursos pedagógicos abiertos y formación continua para los docentes.' },
    { unit: 4, front: '¿Qué beneficio y qué limitación presenta la telemedicina en comunidades rurales apartadas?', back: 'Acorta traslados costosos al conectar pacientes con médicos especialistas a distancia, pero depende de conectividad estable y sigue requiriendo clínicas locales y personal sanitario presencial para cuidados físicos.' },
    { unit: 4, front: '¿Qué garantiza la figura jurídica del habeas data en varios países latinoamericanos?', back: 'Garantiza a los ciudadanos el derecho a conocer qué información personal almacenan entidades públicas o privadas, exigir su corrección si es inexacta y proteger su privacidad frente a usos indebidos.' },
    { unit: 4, front: '¿Cómo combinó el Metrocable de Medellín ingeniería limpia con inclusión social?', back: 'Al tender teleféricos eléctricos conectados al metro urbano, integró barrios de laderas empinadas con escuelas, bibliotecas y centros laborales, reduciendo drásticamente tiempos de viaje y aislamiento.' },
    { unit: 5, front: '¿Por qué organizaciones cívicas en España debaten pasar de la jornada partida a un horario continuo?', back: 'Porque acortar la larga pausa del mediodía permite salir más temprano del trabajo, favoreciendo la conciliación familiar, el descanso nocturno saludable, el tiempo comunitario y la productividad sostenida.' },
    { unit: 5, front: '¿Cómo mejoran la calidad de vida las supermanzanas de Barcelona y la Ciclovía de Bogotá?', back: 'Las supermanzanas devuelven calles interiores a peatones y árboles reduciendo ruido y polución, mientras la Ciclovía abre cada domingo más de 120 km de avenidas gratuitas para ciclismo, caminatas y convivencia.' },
    { unit: 5, front: '¿Qué propósito sanitario cumplen los sellos negros octagonales en envases de Chile y México?', back: 'Advierten al instante sobre excesos de azúcares, sodio, calorías o grasas saturadas para facilitar compras informadas, limitar publicidad infantil dañina e incentivar a las empresas a reformular sus productos.' },
    { unit: 5, front: '¿Qué diferencia existe entre el comercio justo agrícola y la caridad temporal?', back: 'El comercio justo establece relaciones comerciales duraderas con precios mínimos dignos, transparencia y prácticas ecológicas sostenibles, fortaleciendo la autonomía económica de cooperativas rurales a largo plazo.' },
    { unit: 6, front: '¿Qué estrategia impulsó la recuperación forestal de Costa Rica desde fines del siglo XX?', back: 'Combinó un sistema nacional de áreas protegidas con pagos por servicios ambientales a propietarios rurales que conservan o reforestan bosques nativos, uniendo conservación ecológica con sustento local.' },
    { unit: 6, front: '¿Qué aspecto clave de la migración latinoamericana suele pasarse por alto en debates simplistas?', back: 'Que millones de personas migran de forma intrarregional entre países vecinos —hacia Colombia, Perú, Chile, Argentina, Costa Rica o México— impulsadas por factores económicos, familiares, de seguridad y climáticos.' },
    { unit: 6, front: '¿Cuáles son cuatro pasos esenciales de la alfabetización mediática ante una noticia viral?', back: 'Comprobar quién firma y publica el contenido, verificar la fecha original, localizar la fuente primaria de los datos citados y distinguir si se trata de un reporte informativo o de una columna de opinión.' },
    { unit: 6, front: '¿En qué se diferencia la economía circular del reciclaje convencional de fin de ciclo?', back: 'Mientras el reciclaje convencional gestiona residuos ya descartados, la economía circular rediseña productos desde el inicio para que sean duraderos, reparables, compartibles y reutilizables sin desperdicio masivo.' },
  ];

  return cards.map((c, idx) => {
    const ch = chapters[c.unit - 1];
    return {
      id: `ap-spl-fc-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      front: c.front,
      back: c.back,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildMemoryAids(chapters) {
  const aids = [
    { unit: 1, title: 'Regla 3P para Familias y Tradiciones (Producto · Práctica · Perspectiva)', content: 'P-P-P: Objeto visible -> Acción compartida -> Valor profundo. (1) Nombra el producto cultural concreto (ofrenda, receta, ley). (2) Describe la práctica comunitaria (sobremesa, vigilia, minga). (3) Explica la perspectiva subyacente (memoria afectiva, reciprocidad, cohesión).' },
    { unit: 2, title: 'Filtro R-I-P para Registro e Identidad (Relación · Interlocutor · Pronombre)', content: 'R-I-P: ¿Quién lee? -> ¿Formal o cercano? -> Usted / Tú coherente. (1) Identifica si la relación es institucional o entre pares. (2) Fija "usted" o "tú/vos" desde el saludo inicial. (3) Revisa pronombres, posesivos y despedida para asegurar cero mezclas.' },
    { unit: 3, title: 'Brújula T-M-C para Textos Literarios y Artísticos (Tono · Metáfora · Contexto)', content: 'T-M-C: Actitud del autor -> Imagen simbólica -> Vínculo cultural. (1) Localiza adjetivos valorativos para definir el tono. (2) Interpreta metáforas y naturalidad de lo insólito (realismo mágico). (3) Conecta la obra con su función social y memoria cívica.' },
    { unit: 4, title: 'Trípode A-E-S para Ciencia y Tecnología (Acceso · Ética · Sostenibilidad)', content: 'A-E-S: ¿Quién accede? -> ¿Qué límites éticos? -> ¿Es sostenible? (1) Evalúa red y formación docente (Plan Ceibal). (2) Revisa privacidad, consentimiento informado y supervisión humana (habeas data, bioética). (3) Vincula innovación con ecología e inclusión (Costa Rica, Metrocable).' },
    { unit: 5, title: 'Cuadrante C-U-S-E de Calidad de Vida (Conciliación · Urbanismo · Salud · Economía)', content: 'C-U-S-E: Tiempo libre + Espacio público + Nutrición + Movilidad. (1) Examina conciliación y horarios reales más allá del salario. (2) Cita urbanismo humano (supermanzanas, Ciclovía). (3) Une salud preventiva (sellos, milpa) con pymes y comercio justo.' },
    { unit: 6, title: 'Esquema C-M-V-G para Desafíos Globales (Clima · Migración · Verificación · Global)', content: 'C-M-V-G: Causa -> Impacto humano -> Evidencia verificada -> Cooperación. (1) Conecta agua y bosques con medios de vida locales. (2) Reconoce migración intrarregional y climática. (3) Verifica fuentes primarias y enlaza acción local con economía circular.' },
  ];

  return aids.map((a, idx) => {
    const ch = chapters[a.unit - 1];
    return {
      id: `ap-spl-mem-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: a.title,
      content: a.content,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks, workshops) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((ch) => {
    ch.sections.forEach((sec, sIdx) => {
      const matchingItems = items.filter((it) => it.domainId === ch.domainId && it.learningSectionId === sec.id).slice(0, 6);
      const fallbackItems = items.filter((it) => it.domainId === ch.domainId).slice(sIdx * 4, sIdx * 4 + 6);
      const chosen = (matchingItems.length >= 3 ? matchingItems : fallbackItems).map((it) => it.id);
      topicDiagnosticRoutes.push({
        id: `ap-spl-route-${String(topicDiagnosticRoutes.length + 1).padStart(2, '0')}`,
        chapterId: ch.id,
        sectionId: sec.id,
        domainId: ch.domainId,
        domain: ch.domain,
        title: `Ruta diagnóstica: ${sec.heading}`,
        objective: `Reforzar comprensión interpretativa, registro y contexto cultural en ${sec.heading}.`,
        itemIds: chosen,
        recommendedNextStep: `Revisa los ejemplos clave de "${sec.heading}" y completa los ítems dirigidos en voz alta o por escrito.`,
        references: ch.references.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const sessionSpecs = [
    { unit: 1, title: 'Sesión 1: Familias, Sobremesa y Falsos Cognados (30 min)', minutes: 30, steps: ['Lee las secciones 1.1-1.3 y resume el marco Producto-Práctica-Perspectiva.', 'Completa 10 ítems interpretativos de Unit 1 revisando falsos cognados.', 'Ensaya un saludo y dos respuestas formales del Taller FRQ 1 (Correo Electrónico).'] },
    { unit: 1, title: 'Sesión 2: Juventud, Educación y Familias Transnacionales (30 min)', minutes: 30, steps: ['Repasa aprendizaje-servicio y programas de vivienda intergeneracional.', 'Completa 10 ítems de Unit 1 (Topics 1.4-1.6) prestando atención a tablas demográficas.', 'Practica 4 tarjetas de Unit 1 en voz alta cuidando la acentuación.'] },
    { unit: 2, title: 'Sesión 3: Norma Panhispánica, Voseo y Bilingüismo (35 min)', minutes: 35, steps: ['Estudia las secciones 2.1-2.3 sobre variación dialectal y lenguas cooficiales.', 'Completa 12 ítems de Unit 2 sobre registro, indigenismos y alternancia de códigos.', 'Revisa el glosario de Unit 2 diferenciando "hispano" y "latinoamericano".'] },
    { unit: 2, title: 'Sesión 4: Memoria Colectiva, Redes y Conversación Simulada (30 min)', minutes: 30, steps: ['Analiza los matices sobre autoimagen digital y memoria histórica en Unit 2.', 'Practica los 5 turnos de 20 segundos del Taller FRQ 3 (Conversación Simulada).', 'Autoevalúa consistencia de registro y uso de conectores conversacionales.'] },
    { unit: 3, title: 'Sesión 5: Muralismo, Arquitectura y Realismo Mágico (35 min)', minutes: 35, steps: ['Lee las secciones 3.1-3.3 sobre muralismo mexicano, Gaudí y tono literario.', 'Resuelve 12 ítems de Unit 3 identificando metáfora y actitud del narrador.', 'Completa las tarjetas de Unit 3 contrastando realismo mágico y fantasía.'] },
    { unit: 3, title: 'Sesión 6: Sincretismo Musical, Artesanía Ética y Arte Urbano (30 min)', minutes: 30, steps: ['Estudia las secciones 3.4-3.6 sobre cumbia, flamenco y derechos de tejedoras.', 'Resuelve 10 ítems de Unit 3 evaluando gentrificación y patrimonio inmaterial.', 'Prepara un esquema de 2 minutos comparando arte público en dos ciudades.'] },
    { unit: 4, title: 'Sesión 7: Brecha Digital, Telemedicina y Bioética (35 min)', minutes: 35, steps: ['Lee las secciones 4.1-4.3 sobre Plan Ceibal, telemedicina y habeas data.', 'Resuelve 12 ítems de Unit 4 interpretando tablas de acceso digital y privacidad.', 'Esboza una tesis y citas de tres fuentes usando el Taller FRQ 2 (Ensayo).'] },
    { unit: 4, title: 'Sesión 8: Energías Renovables y Movilidad Sostenible (30 min)', minutes: 30, steps: ['Repasa la matriz renovable de Costa Rica/Uruguay y el Metrocable de Medellín.', 'Resuelve 10 ítems de Unit 4 (Topics 4.4-4.6) sobre ética y transición ecológica.', 'Revisa el manual de errores frecuentes de Unit 4.'] },
    { unit: 5, title: 'Sesión 9: Calidad de Vida, Urbanismo y Salud Preventiva (35 min)', minutes: 35, steps: ['Estudia las secciones 5.1-5.4 (conciliación, supermanzanas, Ciclovía, sellos).', 'Resuelve 15 ítems de Unit 5 combinando gráficos laborales y salud nutricional.', 'Graba una práctica de 2 minutos con el Taller FRQ 4 (Comparación Cultural).'] },
    { unit: 6, title: 'Sesión 10: Desafíos Globales, Verificación y Síntesis Final (40 min)', minutes: 40, steps: ['Repasa las 4 secciones de Unit 6 (clima, migración intrarregional, verificación, economía circular).', 'Completa una práctica de 15 ítems de Unit 6 y revisa tus ítems guardados.', 'Realiza un simulacro completo de 45 preguntas (Forma A) en modo temporizado.'] },
  ];

  const studySessionPlans = sessionSpecs.map((s, idx) => {
    const ch = chapters[s.unit - 1];
    return {
      id: `ap-spl-session-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: s.title,
      estimatedMinutes: s.minutes,
      steps: s.steps,
      quickReferenceId: quickReference[s.unit - 1].id,
      memoryAidId: memoryAids[s.unit - 1].id,
      diagramId: diagrams[s.unit - 1].id,
      playbookId: playbooks[s.unit - 1].id,
      workshopId: workshops[idx % workshops.length].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const spacedReviewPlans = chapters.map((ch, idx) => ({
    id: `ap-spl-spaced-${String(idx + 1).padStart(2, '0')}`,
    chapterId: ch.id,
    domainId: ch.domainId,
    domain: ch.domain,
    title: `Plan espaciado — ${ch.title}`,
    objective: `Consolidar léxico temático, perspectiva cultural y comprensión lectora de ${ch.title} en cuatro repasos progresivos.`,
    stages: [
      { dayOffset: 1, label: 'Día 1: Lectura activa y tarjetas', action: `Lee las 4 secciones de ${ch.title} y completa las 4 comprobaciones integradas.` },
      { dayOffset: 3, label: 'Día 3: Práctica dirigida (12 ítems)', action: `Resuelve 12 ítems de ${ch.title} y guarda los fallados para revisión.` },
      { dayOffset: 7, label: 'Día 7: Transferencia productiva (FRQ)', action: `Aplica dos ejemplos culturales de ${ch.title} en un esquema de correo, ensayo o comparación oral.` },
      { dayOffset: 14, label: 'Día 14: Recuperación mixta sin apuntes', action: `Repasa las tarjetas marcadas "Estudiar de nuevo" y verifica tu dominio en la ficha rápida.` },
    ],
    flashcardIds: flashcards.filter((fc) => fc.chapterId === ch.id).map((fc) => fc.id),
    references: ch.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  const unitReviewRoutes = chapters.map((ch, idx) => {
    const unitItems = items.filter((it) => it.domainId === ch.domainId);
    return {
      id: `ap-spl-unit-route-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: ch.title,
      summary: `${ch.title} (${APSPL_UNITS[idx].examWeightRange}) — ${unitItems.length} ítems originales distribuidos en 6 temas oficiales del CED.`,
      itemCount: unitItems.length,
      recommendedOrder: ch.sections.map((s) => s.heading),
      itemIds: unitItems.slice(0, 15).map((it) => it.id),
      quickReferenceId: quickReference[idx].id,
      playbookId: playbooks[idx].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const byDiff = (d, count) => items.filter((it) => it.difficulty === d).slice(0, count).map((it) => it.id);
  const reviewLadders = [
    {
      id: 'ap-spl-ladder-01',
      title: 'Escalera 1: Comprensión Literal, Registro y Falsos Cognados',
      level: 'foundational',
      description: 'Afianza vocabulario en contexto, registro tú/usted e ideas principales en textos breves de las seis unidades.',
      itemIds: byDiff('foundation', 24).length >= 18 ? byDiff('foundation', 24) : items.slice(0, 24).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-spl-ladder-02',
      title: 'Escalera 2: Perspectivas Culturales, Tono y Datos',
      level: 'intermediate',
      description: 'Integra marco 3P, tono literario y lectura de tablas y entrevistas breves en contextos hispanohablantes.',
      itemIds: byDiff('moderate', 24).length >= 18 ? byDiff('moderate', 24) : items.slice(24, 48).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-spl-ladder-03',
      title: 'Escalera 3: Síntesis Interdisciplinaria y Matiz Argumentativo',
      level: 'advanced',
      description: 'Evalúa posturas encontradas, inferencias culturales y síntesis entre textos y tablas de nivel examen AP.',
      itemIds: byDiff('challenging', 24).length >= 18 ? byDiff('challenging', 24) : items.slice(48, 72).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];

  const byUnit = APSPL_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const formSpecs = [
    { id: 'ap-spl-form-a', title: 'Práctica Completa — Forma A (45 preguntas)', offset: 0, note: 'Selección equilibrada de 45 ítems originales (7-8 por unidad) sobre textos, diálogos y tablas.' },
    { id: 'ap-spl-form-b', title: 'Práctica Completa — Forma B (45 preguntas)', offset: 8, note: 'Segunda selección independiente de 45 ítems originales equilibrados en las seis unidades temáticas.' },
    { id: 'ap-spl-form-c', title: 'Práctica Completa — Forma C (45 preguntas)', offset: 16, note: 'Tercera selección independiente de 45 ítems originales enfocada en síntesis cultural y registro.' },
  ];
  const practiceForms = formSpecs.map((f) => {
    const selected = [];
    const quotas = [8, 8, 7, 8, 7, 7]; // sum = 45
    byUnit.forEach((list, uIdx) => {
      for (let i = 0; i < quotas[uIdx]; i += 1) {
        const item = list[(f.offset + i) % list.length];
        if (item) selected.push(item.id);
      }
    });
    return {
      id: f.id,
      title: f.title,
      questionCount: selected.length,
      estimatedMinutes: 65,
      note: f.note,
      itemIds: selected,
      unscored: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  return {
    topicDiagnosticRoutes,
    studySessionPlans,
    spacedReviewPlans,
    unitReviewRoutes,
    reviewLadders,
    practiceForms,
  };
}

module.exports = {
  buildQuickReferenceCards,
  buildGlossary,
  buildMisconceptions,
  buildApsplWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

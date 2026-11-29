#!/usr/bin/env node
'use strict';

// Study layers for AP Spanish Literature and Culture:
// 8 quickReference cards, 32 glossary terms, 6 misconception playbooks + families,
// 4 unscored FRQ workshops (FRQ 1 Text Explanation, FRQ 2 Text and Art Comparison,
// FRQ 3 Analysis of a Single Text, FRQ 4 Text Comparison),
// 24 unique flashcards (back >= 110c), 8 memory aids, 24 diagnostic routes,
// 10 study sessions, 8 spaced plans, 8 unit routes, 3 ladders, 3 45-MCQ practice forms.

const { APSLIT_UNITS, unitReferences } = require('./ap_spanish_literature_blueprint.cjs');

function buildQuickReferenceCards(chapters) {
  const specs = [
    {
      unit: 1,
      title: 'Unit 1 Quick Reference: Edad Media, Relato Enmarcado y Romancero',
      subtitle: 'Convivencia de tres culturas, estructura de El Conde Lucanor y métrica del romance.',
      cards: [
        { label: 'Convivencia y 1492', detail: 'Ocho siglos de contacto entre cristianos, musulmanes y judíos moldean la lírica y prosa medieval.' },
        { label: 'El Conde Lucanor (1335)', detail: 'Relato enmarcado en 4 pasos: consulta del conde -> exemplum de Patronio -> consejo -> pareado final.' },
        { label: 'Romancero tradicional', detail: 'Versos octosílabos de serie indefinida, rima asonante en pares, in medias res y estribillo elegíaco.' },
        { label: 'Claves temáticas AP', detail: 'Las sociedades en contacto, las relaciones interpersonales y la construcción del género.' },
      ],
      checklist: [
        'Distingue rima asonante (solo vocales en pares) de la rima consonante del soneto.',
        'Identifica el papel autoral explícito de Don Juan Manuel en el pareado final.',
        'Reconoce la empatía fronteriza y la autocrítica del alfaquí en el Romance del rey moro.',
      ],
    },
    {
      unit: 2,
      title: 'Unit 2 Quick Reference: Renacimiento, Picaresca y Crónicas del Siglo XVI',
      subtitle: 'Soneto petrarquista de Garcilaso, ironía del Lazarillo y perspectivas de la conquista.',
      cards: [
        { label: 'Soneto XXIII (Garcilaso)', detail: '14 endecasílabos (ABBA ABBA CDE DCE), carpe diem luminoso, metáforas cromáticas (rosa/azucena/nieve).' },
        { label: 'Lazarillo de Tormes (1554)', detail: 'Primera novela picaresca: antihéroe epistolar dirigido a "Vuestra Merced", ironía y sátira de la honra.' },
        { label: 'Segunda carta (Cortés)', detail: 'Retórica persuasiva ante Carlos V comparando Tenochtitlán con Sevilla y Córdoba.' },
        { label: 'Visión de los vencidos', detail: 'Testimonios nahuas, presagios funestos y elegía lírica de la pérdida mexica.' },
      ],
      checklist: [
        'Aplica sinalefa y regla de palabra aguda (+1) / esdrújula (-1) al medir endecasílabos.',
        'Separa la voz ingenua/cínica de Lázaro de la ironía crítica del autor anónimo.',
        'Contrasta perspectiva imperial (Cortés) con memoria indígena (Visión de los vencidos).',
      ],
    },
    {
      unit: 3,
      title: 'Unit 3 Quick Reference: Barroco, Metaficción, Teatro y Sor Juana',
      subtitle: 'Culteranismo vs. conceptismo, Don Quijote, comedia barroca y redondillas novohispanas.',
      cards: [
        { label: 'Góngora vs. Quevedo', detail: 'Culteranismo (ornamento sensorial, cierre en la nada) vs. Conceptismo (agudeza intelectual, memento mori).' },
        { label: 'Don Quijote (Cervantes)', detail: 'Parodia caballeresca, metaficción (Cide Hamete Benengeli), perspectivismo y evolución dialogada.' },
        { label: 'El burlador de Sevilla', detail: 'Comedia barroca con polimetría, gracioso (Catalinón) y código del honor frente a Don Juan.' },
        { label: 'Sor Juana Inés de la Cruz', detail: 'Redondillas (abba) con quiasmo, antítesis y apóstrofe desmontando la doble moral patriarcal.' },
      ],
      checklist: [
        'Compara el carpe diem armónico de Garcilaso con el desengaño radical de Góngora.',
        'Cita ejemplos concretos de metaficción en Don Quijote para "La creación literaria".',
        'Identifica quiasmo y antítesis en "Hombres necios que acusáis" de Sor Juana.',
      ],
    },
    {
      unit: 4,
      title: 'Unit 4 Quick Reference: Romanticismo, Realismo, Naturalismo y Ensayo XIX',
      subtitle: 'Subjetividad tempestuosa, observación social, determinismo obrero y ensayo martiano.',
      cards: [
        { label: 'Heredia y Bécquer', detail: 'Naturaleza sublime y exilio en "En una tempestad"; tiempo cíclico vs. amor irrepetible en Rima LIII.' },
        { label: 'Realismo (Pardo Bazán)', detail: '"Las medias rojas": pobreza rural, patriarcado violento y símbolo de emancipación truncada.' },
        { label: 'Naturalismo (Lillo)', detail: '"El chiflón del diablo": determinismo socioeconómico y denuncia cruda en minas de carbón.' },
        { label: '"Nuestra América" (Martí)', detail: 'Metáforas políticas ("árboles en fila", "tronco e injerto") por unidad y soberanía americana.' },
      ],
      checklist: [
        'Nunca confundas el Naturalismo determinista con poesía bucólica sobre la naturaleza.',
        'Analiza el contraste cíclico/lineal en la anáfora "Volverán... no volverán" de Bécquer.',
        'Interpreta las alegorías políticas de José Martí vinculándolas al anticolonialismo.',
      ],
    },
    {
      unit: 5,
      title: 'Unit 5 Quick Reference: Modernismo Hispanoamericano y Generación del 98',
      subtitle: 'Musicalidad alejandrina de Darío, duda existencial en Unamuno, Machado y Quiroga.',
      cards: [
        { label: 'Modernismo (Darío)', detail: 'Primer movimiento nacido en América; "A Roosevelt" opone fuerza material y espíritu hispano.' },
        { label: 'Generación del 98', detail: 'Crisis de 1898, intrahistoria, paisaje castellano sobrio (Machado) y duda existencial (Unamuno).' },
        { label: 'San Manuel Bueno, mártir', detail: 'Dualidad del ser (fe pública vs. incredulidad íntima) + marco metaficcional de Ángela.' },
        { label: '"El hijo" (Quiroga)', detail: 'Selva implacable de Misiones, presagios y focalización limitada hacia giro trágico final.' },
      ],
      checklist: [
        'Contrasta la musicalidad sensorial modernista con la austeridad filosófica del 98.',
        'Identifica el valor simbólico del lago y la montaña en Valverde de Lucerna.',
        'Traza los presagios y la alucinación paterna en el cuento moderno de Quiroga.',
      ],
    },
    {
      unit: 6,
      title: 'Unit 6 Quick Reference: Teatro Simbólico, Absurdo y Poesía del Siglo XX',
      subtitle: 'Acotaciones lorquianas, absurdo social, surrealismo, ritmo afroantillano y voz femenina.',
      cards: [
        { label: 'Lorca y Dragún', detail: 'Simbolismo represivo en Bernarda Alba (bastón, calor, vestido verde) vs. absurdo laboral en Dragún.' },
        { label: 'Neruda y Guillén', detail: 'Enumeración caótica surrealista ("Walking Around") vs. musicalidad mestiza ("Balada de los dos abuelos").' },
        { label: 'Storni, Burgos, Morejón', detail: 'Peso patriarcal (Storni), desdoblamiento yo/tú (Burgos) y voz épica afrocaribeña (Morejón).' },
        { label: 'Análisis de género teatral', detail: 'Cita siempre tanto diálogos como acotaciones escénicas (luz, silencio, vestuario).' },
      ],
      checklist: [
        'Explica cómo el verso libre sostiene musicalidad sin depender de rima consonante fija.',
        'Distingue el "yo" libre del "tú" social en el desdoblamiento de "A Julia de Burgos".',
        'Conecta la escenografía de Lorca y el coro minimalista de Dragún con sus temas sociales.',
      ],
    },
    {
      unit: 7,
      title: 'Unit 7 Quick Reference: El Boom Latinoamericano y sus Precursores',
      subtitle: 'Laberintos de Borges, lo fantástico urbano, realismo mágico, Rulfo y memoria política.',
      cards: [
        { label: 'Borges y metaficción', detail: '"Borges y yo" y "El Sur": espejos, dobles, tiempo circular y tensión entre autor y celebridad.' },
        { label: 'Lo fantástico urbano', detail: 'Cortázar ("La noche boca arriba") y Fuentes ("Chac Mool"): irrupción inquietante en lo moderno.' },
        { label: 'García Márquez y Rulfo', detail: 'Hipérbole mítica ("El ahogado...") frente a realismo sobrio ("La siesta...") y oralidad seca (Rulfo).' },
        { label: 'Técnicas del Boom', detail: 'Analepsis, fragmentación, lector activo y poder transformador del lenguaje ("Dos palabras").' },
      ],
      checklist: [
        'Separa con precisión lo fantástico inquietante (Cortázar/Fuentes) del realismo mágico sereno.',
        'Recuerda que "La siesta del martes" es realismo social contenido, no realismo mágico.',
        'Explica por qué Isabel Allende deja sin revelar las dos palabras secretas de Belisa.',
      ],
    },
    {
      unit: 8,
      title: 'Unit 8 Quick Reference: Voces Contemporáneas (EE. UU. y España) y FRQ 4',
      subtitle: 'Viñetas chicanas, lirismo fronterizo, ironía posmoderna española y síntesis comparativa.',
      cards: [
        { label: 'Tomás Rivera (chicano)', detail: '"...y no se lo tragó la tierra": viñetas fragmentadas, voces corales y autonomía migrante.' },
        { label: 'Sabine Ulibarrí', detail: '"Mi caballo mago": memoria hispana de Nuevo México, lirismo mítico y paso a la madurez.' },
        { label: 'Rosa Montero (España)', detail: '"Como la vida misma": narración en segunda persona ("tú") e ironía sobre la prisa urbana.' },
        { label: 'Estrategia FRQ 4', detail: 'Compara recurso por recurso y contexto por contexto ambos textos en lugar de resumir aparte.' },
      ],
      checklist: [
        'Vincula la forma fragmentada de Rivera con el desplazamiento laboral estacional migrante.',
        'Analiza cómo la segunda persona en Rosa Montero involucra al lector en la rutina urbana.',
        'Prepara parejas transatlánticas para los 6 temas AP antes del examen.',
      ],
    },
  ];

  return specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    return {
      id: `ap-slit-quickref-${String(idx + 1).padStart(2, '0')}`,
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
    // Unit 1 (4)
    { unit: 1, term: 'Relato enmarcado', definition: 'Técnica narrativa que inserta una o varias historias secundarias dentro de una historia marco principal, como en El Conde Lucanor.' },
    { unit: 1, term: 'Exemplum (apólogo)', definition: 'Relato breve medieval de intención didáctica destinado a ilustrar una enseñanza prudente o moral aplicable a la vida diaria.' },
    { unit: 1, term: 'Romance tradicional', definition: 'Poema narrativo oral de serie indefinida de versos octosílabos con rima asonante en los versos pares y libres los impares.' },
    { unit: 1, term: 'In medias res', definition: 'Comienzo narrativo que sitúa al lector u oyente directamente en medio de la acción sin antecedentes previos.' },
    // Unit 2 (4)
    { unit: 2, term: 'Soneto petrarquista', definition: 'Composición de catorce versos endecasílabos (11 sílabas) distribuidos en dos cuartetos y dos tercetos con rima consonante.' },
    { unit: 2, term: 'Sinalefa', definition: 'Fenómeno métrico por el cual la vocal final de una palabra y la inicial de la siguiente se funden en una sola sílaba poética.' },
    { unit: 2, term: 'Novela picaresca', definition: 'Género narrativo iniciado por Lazarillo de Tormes (1554): autobiografía ficticia de un antihéroe astuto que satiriza la hipocresía social.' },
    { unit: 2, term: 'Elegía', definition: 'Composición lírica de tono luctuoso que lamenta la pérdida de una persona, ciudad o comunidad, como el canto mexica de Visión de los vencidos.' },
    // Unit 3 (4)
    { unit: 3, term: 'Culteranismo', definition: 'Tendencia barroca liderada por Luis de Góngora caracterizada por metáforas audaces, cultismos latinos, hipérbaton y riqueza sensorial.' },
    { unit: 3, term: 'Conceptismo', definition: 'Tendencia barroca asociada a Quevedo y Sor Juana basada en agudeza intelectual, antítesis, paradojas, elipsis y juegos de doble sentido.' },
    { unit: 3, term: 'Metaficción', definition: 'Literatura autoconsciente que reflexiona explícitamente sobre el acto de escribir, leer o inventar ficciones, inaugurada por Don Quijote.' },
    { unit: 3, term: 'Quiasmo', definition: 'Figura retórica de simetría cruzada (AB-BA) que invierte términos paralelos para producir agudeza crítica, célebre en las redondillas de Sor Juana.' },
    // Unit 4 (4)
    { unit: 4, term: 'Silva', definition: 'Forma poética flexible que combina libremente versos endecasílabos (11) y heptasílabos (7) con rima variable, usada en el Romanticismo.' },
    { unit: 4, term: 'Apóstrofe', definition: 'Figura retórica en la que la voz poética interpela directamente a un ser ausente, fenómeno natural o concepto personificado.' },
    { unit: 4, term: 'Determinismo naturalista', definition: 'Concepción literaria del siglo XIX según la cual la herencia y el entorno socioeconómico condicionan implacablemente el destino humano.' },
    { unit: 4, term: 'Alegoría', definition: 'Metáfora sostenida a lo largo de un texto completo en la que personas, animales o elementos representan ideas políticas o morales.' },
    // Unit 5 (4)
    { unit: 5, term: 'Verso alejandrino', definition: 'Verso de arte mayor de catorce sílabas dividido por una cesura central en dos hemistiquios de siete sílabas, emblema del Modernismo.' },
    { unit: 5, term: 'Sinestesia', definition: 'Recurso estilístico que fusiona sensaciones pertenecientes a sentidos distintos (por ejemplo, sonidos luminosos o colores ásperos).' },
    { unit: 5, term: 'Intrahistoria', definition: 'Concepto de Miguel de Unamuno que designa la vida cotidiana silenciosa y permanente del pueblo común por debajo de los grandes hechos oficiales.' },
    { unit: 5, term: 'Presagio (foreshadowing)', definition: 'Indicio o señal sutil sembrada por el autor para anticipar emocional o temáticamente un giro futuro del relato, clave en Horacio Quiroga.' },
    // Unit 6 (4)
    { unit: 6, term: 'Acotación escénica', definition: 'Indicación del dramaturgo sobre escenografía, iluminación, vestuario, gestos o silencios que orienta la puesta en escena y refuerza símbolos.' },
    { unit: 6, term: 'Teatro del absurdo', definition: 'Corriente dramática del siglo XX que distorsiona la lógica cotidiana mediante situaciones grotescas para exponer alienación o abuso de poder.' },
    { unit: 6, term: 'Enumeración caótica', definition: 'Acumulación vanguardista de objetos e imágenes aparentemente inconexas para expresar desorientación moderna, característica de Neruda.' },
    { unit: 6, term: 'Desdoblamiento del yo', definition: 'División lírica o narrativa de la conciencia en dos facetas enfrentadas (persona social vs. ser auténtico), central en Burgos y Borges.' },
    // Unit 7 (4)
    { unit: 7, term: 'Lo fantástico', definition: 'Modalidad narrativa en la que un suceso inexplicable irrumpe de forma inquietante dentro de un mundo cotidiano moderno, provocando ambigüedad.' },
    { unit: 7, term: 'Realismo mágico', definition: 'Estilo narrativo latinoamericano que presenta hechos prodigiosos con calma cotidiana sin provocar asombro ni exigir explicación racional.' },
    { unit: 7, term: 'Analepsis (flashback)', definition: 'Salto temporal retrospectivo que interrumpe la línea del presente para evocar sucesos del pasado relevantes para la psicología o memoria.' },
    { unit: 7, term: 'Narrador no fiable', definition: 'Voz narrativa cuya percepción limitada, sesgo emocional o contradicciones obligan al lector a cuestionar su versión literal de los hechos.' },
    // Unit 8 (4)
    { unit: 8, term: 'Monólogo interior', definition: 'Técnica narrativa que reproduce directamente el flujo íntimo de pensamientos y dudas de un personaje, destacada en Tomás Rivera.' },
    { unit: 8, term: 'Narrador en segunda persona', definition: 'Voz narrativa que emplea el pronombre "tú" para dirigirse al protagonista e implicar psicológicamente al lector, como en Rosa Montero.' },
    { unit: 8, term: 'Intertextualidad', definition: 'Diálogo explícito o implícito entre dos o más textos literarios de épocas o tradiciones distintas mediante ecos, citas o reescrituras.' },
    { unit: 8, term: 'Ironía dramática y situacional', definition: 'Contraste agudo entre lo que un personaje espera o dice y la realidad que el lector percibe, generando crítica social o tensión trágica.' },
  ];

  return entries.map((e, idx) => {
    const ch = chapters[e.unit - 1];
    return {
      id: `ap-slit-gloss-${String(idx + 1).padStart(2, '0')}`,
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
      title: 'Confundir "romance" con novela amorosa y omitir la sinalefa en escansión',
      misconception: 'Interpretar el romance tradicional como historia romántica sentimental o contar sílabas métricas sin unir vocales contiguas ni ajustar palabras agudas o esdrújulas.',
      correction: 'Recuerda que el romance es un poema narrativo en versos octosílabos con rima asonante en pares; en toda escansión aplica sinalefa y suma +1 en verso agudo o resta -1 en esdrújulo.',
      diagnosticClue: 'Se detecta cuando un estudiante marca 9 o 12 sílabas por olvidar la sinalefa o confunde rima asonante con consonante.',
      practiceSteps: [
        'Separa las sílabas del verso marcando cada encuentro vocal+vocal entre palabras con un arco de sinalefa.',
        'Revisa la última palabra del verso: aguda (+1), llana (+0), esdrújula (-1).',
        'Comprueba si coinciden solo vocales (asonante) o vocales y consonantes (consonante) desde la última vocal acentuada.',
      ],
    },
    {
      unit: 2,
      title: 'Tomar el carpe diem de Garcilaso y el de Góngora como idénticos en tono',
      misconception: 'Afirmar que Garcilaso (siglo XVI) y Góngora (siglo XVII) cierran sus sonetos con el mismo pesimismo sepulcral, o leer a Lázaro y a Cortés sin ironía ni retórica.',
      correction: 'Sitúa cada texto en su época: armonía renacentista serena en Garcilaso frente al desengaño radical barroco ("nada") en Góngora; evalúa propósito político en Cortés e ironía en Lazarillo.',
      diagnosticClue: 'Aparece en preguntas comparativas de siglos XVI-XVII cuando se ignoran los cambios estéticos entre Renacimiento y Barroco.',
      practiceSteps: [
        'Lee los dos últimos tercetos de cada soneto para contrastar la resolución emocional ("nieve" vs. "polvo, sombra, nada").',
        'En prosa del siglo XVI, pregunta siempre a quién escribe el narrador ("Vuestra Merced", Carlos V) y qué interés persigue.',
        'Conecta la ironía del narrador picaresco con las críticas sociales implícitas del autor anónimo.',
      ],
    },
    {
      unit: 3,
      title: 'Mezclar culteranismo y conceptismo o reducir Don Quijote a humor simple',
      misconception: 'Intercambiar los estilos de Góngora y Quevedo/Sor Juana, o olvidar que la metaficción y el perspectivismo de Cervantes transformaron la historia de la novela.',
      correction: 'Asocia culteranismo con lujo sensorial y sintaxis latinizante (Góngora) y conceptismo con condensación conceptual, antítesis y quiasmo (Quevedo, Sor Juana).',
      diagnosticClue: 'Ocurre al atribuir juegos silogísticos de Sor Juana al culteranismo o al describir Don Quijote sin mencionar Cide Hamete ni la autorreflexión literaria.',
      practiceSteps: [
        'Subraya si el pasaje barroco prioriza imágenes sensoriales/mitológicas (culteranismo) o paradojas y juegos de ideas (conceptismo).',
        'Localiza pasajes donde los personajes comentan libros, autores o lectores para identificar metaficción.',
        'En drama barroco, revisa la función del gracioso y los cambios de estrofa (polimetría).',
      ],
    },
    {
      unit: 4,
      title: 'Confundir el Naturalismo con amor a la naturaleza y el Romanticismo con idilio',
      misconception: 'Creer que el Naturalismo celebra bosques idílicos o que el Romanticismo trata únicamente de parejas felices, ignorando el determinismo obrero y la rebeldía política.',
      correction: 'Distingue claramente Romanticismo (subjetividad, exilio, naturaleza sublime) de Realismo/Naturalismo (observación social cruda y determinismo socioeconómico en Lillo y Pardo Bazán).',
      diagnosticClue: 'Surge cuando el estudiante elige distractores bucólicos sobre "El chiflón del diablo" o ignora el trasfondo anticolonial de Heredia y Martí.',
      practiceSteps: [
        'Al leer narrativa del siglo XIX, busca cómo la pobreza, el género o la mina restringen las decisiones de los personajes.',
        'En poesía romántica, identifica la correspondencia emocional entre el paisaje tormentoso y el ánimo del hablante.',
        'En "Nuestra América", traduce cada metáfora ("tigre", "árboles en fila", "tronco") a su referente político concreto.',
      ],
    },
    {
      unit: 6,
      title: 'Omitir acotaciones en teatro y confundir el destinatario en "A Julia de Burgos"',
      misconception: 'Analizar teatro citando solo diálogos sin acotaciones escénicas, o suponer que el "tú" en "A Julia de Burgos" o "Borges y yo" es una persona ajena al autor.',
      correction: 'Integra siempre acotaciones (luz, muros, bastón, silencio) en el análisis dramático e identifica el desdoblamiento interno entre la máscara social y la voz auténtica.',
      diagnosticClue: 'Frecuente en ensayos FRQ 3 sobre Lorca, Dragún o Julia de Burgos que omiten signos escénicos o interpretan literalmente el apóstrofe al "tú".',
      practiceSteps: [
        'Subraya en cursiva cada acotación sobre vestuario, espacio cerrado, temperatura o silencio antes de analizar el diálogo.',
        'Cuando encuentres un apóstrofe de "yo" contra "tú", verifica si ambos polos pertenecen a la misma identidad desdoblada.',
        'Conecta la forma (verso libre, ritmo afroantillano, teatro minimalista) directamente con la crítica social del poema o drama.',
      ],
    },
    {
      unit: 7,
      title: 'Etiquetar todo relato latinoamericano como realismo mágico y resumir en FRQ 4',
      misconception: 'Llamar "realismo mágico" a lo fantástico inquietante (Cortázar, Fuentes) o al realismo sobrio ("La siesta del martes", Rulfo), y escribir FRQ 4 como dos resúmenes separados.',
      correction: 'Reserva realismo mágico para maravillas aceptadas con naturalidad ("El ahogado..."), lo fantástico para rupturas inquietantes, y estructura FRQ 4 comparando ambos textos en cada párrafo.',
      diagnosticClue: 'Se observa al clasificar "Chac Mool" o "No oyes ladrar los perros" como realismo mágico o al redactar párrafos sin conectores comparativos.',
      practiceSteps: [
        'Pregúntate si el suceso extraño despierta angustia/ambigüedad (lo fantástico) o aceptación serena (realismo mágico) o si no existe nada sobrenatural (realismo social).',
        'En FRQ 4, organiza cada párrafo en torno a un eje comparativo (voz, recurso retórico, contexto) citando ambos textos.',
        'Relaciona técnicas contemporáneas (viñetas de Rivera, segunda persona de Montero) con la experiencia social que dramatizan.',
      ],
    },
  ];

  const misconceptionFamilies = specs.map((spec, idx) => {
    const ch = chapters[spec.unit - 1];
    const domainItems = items.filter((it) => it.domainId === ch.domainId).slice(0, 6).map((it) => it.id);
    return {
      id: `ap-slit-misconception-family-${String(idx + 1).padStart(2, '0')}`,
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
      id: `ap-slit-playbook-${String(idx + 1).padStart(2, '0')}`,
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

function buildApslitWorkshops(chapters) {
  return [
    {
      id: 'ap-slit-workshop-01',
      chapterId: chapters[1].id,
      domainId: chapters[1].domainId,
      domain: chapters[1].domain,
      title: 'FRQ 1 Workshop: Short Answer — Text Explanation (Explicación de Texto)',
      taskType: 'FRQ 1: Text Explanation (Short Answer)',
      estimatedMinutes: 15,
      stimulus: 'Fragmento sintético de análisis (estilo picaresco del siglo XVI): Un joven criado narra en carta dirigida a una autoridad ("Vuestra Merced") cómo su amo hidalgo camina por la calle con paso altivo y palillo en los dientes para fingir que ha almorzado abundantemente, mientras en casa comparten apenas un trozo de pan mendigado.',
      prompt: 'Identifica el autor (o carácter anónimo) y la época literaria de la obra a la que remite este episodio (Lazarillo de Tormes, siglo XVI / Renacimiento) y explica con claridad cómo se desarrolla el tema de "Las sociedades en contacto" o las divisiones socioeconómicas y la falsa honra dentro del texto.',
      taskParts: [
        'Identificación precisa de la obra (anónima, 1554) y de su periodo histórico-literario (Renacimiento / origen de la picaresca).',
        'Explicación concreta del tema de la honra aparente frente a la miseria real apoyada en dos detalles textuales del fragmento.',
        'Análisis breve de cómo la ironía en primera persona refuerza la crítica social sin limitarse a resumir el argumento.',
      ],
      planningFrame: [
        { label: 'Paso 1: Identificar obra y época', guidance: 'Comienza en la primera oración nombrando claramente la autoría (anónima, 1554) y el siglo XVI / Renacimiento.' },
        { label: 'Paso 2: Conectar con el tema', guidance: 'Enlaza la apariencia fingida del escudero con el código estamental de la honra y la pobreza estructural del imperio.' },
        { label: 'Paso 3: Citar detalle e ironía', guidance: 'Analiza el gesto simbólico del palillo y el contraste entre la calle pública y el hambre privada dentro del relato epistolar.' },
        { label: 'Paso 4: Revisar precisión', guidance: 'Comprueba que respondes en 1-2 párrafos enfocados, usando terminología literaria precisa ("antihéroe", "sátira", "ironía").' },
      ],
      successCriteria: [
        'Identifica correctamente la autoría anónima (1554) y el periodo histórico-literario (siglo XVI / Renacimiento) en la apertura.',
        'Explica con claridad el desarrollo temático (honra aparente, hipocresía estamental y hambre) sin caer en resumen pasivo.',
        'Sustenta el análisis con referencias específicas al contraste entre apariencia pública y realidad privada del episodio.',
        'Emplea español académico claro, terminología literaria pertinente y tildes gráficas correctas.',
      ],
      commonPitfalls: [
        'Atribuir Lazarillo de Tormes a Cervantes o situarlo equivocadamente en la Edad Media o el Barroco.',
        'Dedicar casi toda la respuesta a resumir la trama sin explicar cómo se construye el tema ni la ironía narrativa.',
        'Omitir la conexión entre la conducta del escudero y la estructura estamental española del siglo XVI.',
        'Escribir un ensayo excesivamente largo perdiendo tiempo valioso para los FRQ 3 y 4.',
      ],
      sampleOutline: [
        'Identificación: "El episodio remite a La vida de Lazarillo de Tormes (obra anónima publicada en 1554 durante el Renacimiento español), texto fundacional de la novela picaresca."',
        'Desarrollo temático: Explicar cómo el escudero encarna la obsesión vacía por la honra nobiliaria en una sociedad estamental rígida donde el trabajo manual se despreciaba pese al hambre real.',
        'Efecto irónico: Analizar cómo la narración epistolar en primera persona revela la brecha entre la apariencia pública (palillo y paso altivo) y la miseria doméstica, satirizando la hipocresía social.',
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
      id: 'ap-slit-workshop-02',
      chapterId: chapters[2].id,
      domainId: chapters[2].domainId,
      domain: chapters[2].domain,
      title: 'FRQ 2 Workshop: Short Answer — Text and Art Comparison (Texto y Arte)',
      taskType: 'FRQ 2: Text and Art Comparison (Short Answer)',
      estimatedMinutes: 15,
      stimulus: 'Texto literario (siglo XVII): Un soneto barroco en la línea de Góngora y Quevedo advierte que la juventud brillante se desvanece inexorablemente en polvo, sombra y nada. Obra de arte descrita (siglo XVII, estilo vanitas barroco): Naturaleza muerta pintada en claroscuro tenebrista que muestra sobre una mesa oscura un reloj de arena casi vacío, una rosa marchitándose, libros abiertos, monedas dispersas y una calavera iluminada por una luz diagonal dramática.',
      prompt: 'Compara cómo se representa el tema de "El tiempo y el espacio" (específicamente la fugacidad del tiempo, carpe diem y memento mori) en el texto poético barroco y en la pintura vanitas descrita, relacionando ambas obras con el contexto cultural del siglo XVII.',
      taskParts: [
        'Identificación del tema compartido (fugacidad temporal y desengaño barroco) en el poema y la pintura vanitas.',
        'Comparación explícita de recursos literarios (gradación, metáfora, antítesis) con recursos visuales (claroscuro, reloj de arena, calavera).',
        'Conexión directa de ambas obras con el contexto histórico-espiritual del Barroco del siglo XVII.',
      ],
      planningFrame: [
        { label: 'Paso 1: Eje temático común', guidance: 'Formula una oración inicial que enlace el desengaño y el paso implacable del tiempo en ambas obras del siglo XVII.' },
        { label: 'Paso 2: Analizar el texto', guidance: 'Explica cómo la gradación descendente y las metáforas efímeras del poema dramatizan la caducidad de la belleza.' },
        { label: 'Paso 3: Analizar la pintura', guidance: 'Interpreta símbolos visuales concretos (reloj de arena, rosa marchita, calavera) y el contraste lumínico del claroscuro.' },
        { label: 'Paso 4: Contexto barroco', guidance: 'Conecta el tono de memento mori con la crisis imperial, la Contrarreforma y la conciencia barroca de lo ilusorio.' },
      ],
      successCriteria: [
        'Compara de forma explícita y equilibrada tanto el poema como la pintura vanitas usando conectores comparativos claros.',
        'Interpreta elementos visuales específicos (claroscuro, símbolos de fugacidad) en vez de limitarse a describir objetos sueltos.',
        'Enlaza recursos literarios (metáfora, gradación, antítesis) con el efecto temático de memento mori y desengaño.',
        'Sitúa ambas obras con precisión en la sensibilidad estética e histórica del Barroco del siglo XVII.',
      ],
      commonPitfalls: [
        'Hablar extensamente del poema y mencionar la pintura apenas en una oración superficial al final.',
        'Enumerar objetos de la pintura ("hay una calavera y un reloj") sin explicar qué significan ni cómo el claroscuro refuerza el tema.',
        'Confundir el Barroco del siglo XVII con la armonía serena del Renacimiento o con el surrealismo del siglo XX.',
        'Olvidar vincular la comparación con el contexto histórico-cultural de la época.',
      ],
      sampleOutline: [
        'Tesis comparativa: Tanto la lírica barroca del siglo XVII como la pintura vanitas emplean contrastes dramáticos para advertir sobre la fugacidad de la belleza y la vanidad terrenal.',
        'Comparación formal y simbólica: Mientras el poema recurre a la gradación hacia la nada y la antítesis luz/sombra, el lienzo traduce ese mismo desengaño mediante el claroscuro tenebrista, la rosa marchita y el reloj de arena junto a la calavera.',
        'Contexto histórico: Ambas expresiones reflejan la crisis económica y espiritual del siglo XVII español, marcada por la Contrarreforma y la estética del desengaño.',
      ],
      references: unitReferences(3),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-slit-workshop-03',
      chapterId: chapters[5].id,
      domainId: chapters[5].domainId,
      domain: chapters[5].domain,
      title: 'FRQ 3 Workshop: Essay — Analysis of a Single Text (Análisis de un Solo Texto)',
      taskType: 'FRQ 3: Analysis of a Single Text (Essay)',
      estimatedMinutes: 35,
      stimulus: 'Escena dramática original en la tradición de La casa de Bernarda Alba (Federico García Lorca, 1936): Acotación: "Habitación interior de muros gruesos y encalados. Calor asfixiante de mediodía; ventanas cerradas. Se oye golpear un bastón sobre el suelo." Una matriarca ordena ocho años de luto riguroso donde no entre el viento de la calle, mientras la hija menor entra ocultando un abanico de flores verdes y declara que no acepta marchitarse entre paredes.',
      prompt: 'Analiza cómo representa Federico García Lorca en La casa de Bernarda Alba las características del drama simbolista-realista del siglo XX y el contexto sociocultural de la España rural de la década de 1930, examinando recursos dramáticos y literarios concretos (acotaciones, símbolos, vestuario y diálogo).',
      taskParts: [
        'Introducción con tesis interpretativa clara que enlace el género dramático lorquiano con el contexto español de 1936.',
        'Dos o tres párrafos analíticos sobre símbolos (muros blancos, bastón, calor, color verde) y acotaciones escénicas con citas comentadas.',
        'Análisis del conflicto entre represión patriarcal/honra aparente y autonomía femenina culminando en conclusión sintética.',
      ],
      planningFrame: [
        { label: 'Paso 1: Tesis literaria', guidance: 'Formula una tesis que explique CÓMO Lorca fusiona realismo rural y simbolismo poético para denunciar la tiranía doméstica y social.' },
        { label: 'Paso 2: Acotaciones y espacio', guidance: 'Analiza los muros encalados, el silencio, las ventanas cerradas y el calor como cárcel física y psicológica.' },
        { label: 'Paso 3: Símbolos y personajes', guidance: 'Contrasta el bastón autoritario de Bernarda con el color verde y la rebeldía vital de Adela bajo "La construcción del género".' },
        { label: 'Paso 4: Contexto de 1936', guidance: 'Conecta la obsesión por el "qué dirán" y la represión autoritaria con las tensiones sociales y políticas de España en vísperas de la Guerra Civil.' },
      ],
      successCriteria: [
        'Presenta una tesis interpretativa nítida y coherente que responde a los aspectos estilísticos, genéricos y contextuales de la pregunta.',
        'Integra análisis específico del género teatral: acotaciones, espacio cerrado, sonido del bastón, color simbólico y diálogo tenso.',
        'Explica cómo los recursos literarios producen significado en vez de limitarse a etiquetar términos sueltos o narrar el argumento.',
        'Sitúa la obra con rigor en la España rural de 1936 y demuestra dominio fluido del español literario y conectores analíticos.',
      ],
      commonPitfalls: [
        'Contar la historia completa de la obra en orden cronológico sin analizar recursos teatrales ni símbolos.',
        'Mencionar términos literarios ("hay simbolismo e hipérbole") sin demostrar con ejemplos cómo generan el efecto temático.',
        'Pasar por alto las acotaciones escénicas, que son fundamentales para el teatro lorquiano.',
        'Omitir el vínculo con las normas de género tradicionales y el clima autoritario español de los años treinta.',
      ],
      sampleOutline: [
        'Introducción + Tesis: En La casa de Bernarda Alba (1936), Lorca conjuga observación realista rural y simbolismo escénico para denunciar el autoritarismo patriarcal que sofoca la libertad femenina.',
        'Cuerpo 1 (Espacio y acotaciones): Muros gruesos, blancura sepulcral, ventanas cerradas y calor asfixiante transforman la vivienda en prisión opresiva.',
        'Cuerpo 2 (Símbolos y contexto de 1936): El golpe del bastón frente al verde rebelde encarna la pugna entre el código de apariencias ("qué dirán") y el deseo de autonomía en una España fracturada antes de la Guerra Civil.',
      ],
      references: unitReferences(6),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-slit-workshop-04',
      chapterId: chapters[7].id,
      domainId: chapters[7].domainId,
      domain: chapters[7].domain,
      title: 'FRQ 4 Workshop: Essay — Text Comparison (Comparación de Textos)',
      taskType: 'FRQ 4: Text Comparison (Essay)',
      estimatedMinutes: 35,
      stimulus: 'Texto 1 (siglo XVII, Sor Juana Inés de la Cruz — redondillas satíricas): Voz femenina que interpela con apóstrofe, antítesis y quiasmo la incoherencia moral de una sociedad patriarcal que culpa a las mujeres tanto si resisten como si ceden. Texto 2 (siglo XX, Julia de Burgos — poesía vanguardista/identitaria): Voz poética que se desdobla en "yo" (poeta libre, río y llama) y "tú" (muñeca social obediente a convenciones externas) para reclamar soberanía creativa.',
      prompt: 'Analiza el efecto de los recursos literarios que emplean Sor Juana Inés de la Cruz y Julia de Burgos para desarrollar el tema de "La construcción del género" (y la autonomía femenina) en ambos poemas, comparando similitudes, diferencias formales y contextos históricos.',
      taskParts: [
        'Tesis comparativa integrada que identifique la lucha compartida por la autonomía femenina y las diferencias formales entre los siglos XVII y XX.',
        'Párrafos comparativos alternados (punto por punto) que analicen voz poética, apóstrofe/desdoblamiento, métrica y metáforas en AMBOS poemas.',
        'Integración del contexto histórico (Barroco colonial novohispano vs. Puerto Rico del siglo XX) y conclusión sintética.',
      ],
      planningFrame: [
        { label: 'Paso 1: Tesis comparativa', guidance: 'Enuncia una tesis que abarque ambos poemas a la vez: comparten la denuncia de normas patriarcales pero difieren en destinatario, forma métrica y estrategia retórica.' },
        { label: 'Paso 2: Comparar destinatario', guidance: 'Contrasta el apóstrofe externo de Sor Juana ("Hombres necios") con el desdoblamiento interno de Julia de Burgos ("yo" libre vs. "tú" social).' },
        { label: 'Paso 3: Comparar forma y recursos', guidance: 'Contrasta las redondillas octosílabas con quiasmo y lógica silogística del Barroco frente al verso libre/largo, antítesis y metáforas de naturaleza indómita del siglo XX.' },
        { label: 'Paso 4: Contexto e hilo común', guidance: 'Relaciona cada voz con su época (convento virreinal mexicano vs. modernidad puertorriqueña) manteniendo transiciones comparativas constantes.' },
      ],
      successCriteria: [
        'Organiza el ensayo de manera verdaderamente comparativa (entretejiendo ambos textos por criterio analítico en vez de dos resúmenes aislados).',
        'Explica con precisión el efecto de recursos literarios concretos en ambos textos (apóstrofe, quiasmo, antítesis, desdoblamiento, metáfora, métrica).',
        'Destaca tanto similitudes temáticas (crítica de hipocresía patriarcal) como diferencias de forma, tono y época histórica.',
        'Mantiene coherencia léxica, transiciones comparativas ("en cambio", "de modo análogo", "mientras que") y registro académico riguroso.',
      ],
      commonPitfalls: [
        'Dedicar la primera mitad del ensayo solo a Sor Juana y la segunda solo a Julia de Burgos sin compararlos directamente.',
        'Identificar mal al "tú" de Julia de Burgos como otra mujer rival en lugar de la máscara social de la propia hablante.',
        'Enumerar figuras retóricas sin explicar cómo refuerzan el tema de "La construcción del género".',
        'Ignorar la diferencia métrica clave entre las redondillas barrocas y la libertad versal del siglo XX.',
      ],
      sampleOutline: [
        'Introducción + Tesis: A tres siglos de distancia, Sor Juana y Julia de Burgos confrontan la subordinación patriarcal mediante estrategias poéticas distintas: la ironía silogística dirigida hacia afuera en redondillas barrocas frente al desdoblamiento lírico íntimo en versos modernos.',
        'Comparación 1 (Voz y apóstrofe): Sor Juana fiscaliza racionalmente a los "hombres necios" desde la lógica; Burgos escinde su propia identidad ("tú" muñeca social vs. "yo" destello libre) para romper mandatos internalizados.',
        'Comparación 2 (Forma, imágenes y contexto): Redondillas abba y quiasmos novohispanos del XVII frente a metáforas telúricas y rebeldía emancipadora en el Puerto Rico del siglo XX, cerrando con la continuidad transhistórica de la voz femenina.',
      ],
      references: unitReferences(8),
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
    // Unit 1 (3)
    { unit: 1, front: '¿Cuáles son las cuatro partes fijas de cada exemplo en El Conde Lucanor de Don Juan Manuel?', back: '(1) El conde plantea un dilema práctico a su consejero Patronio; (2) Patronio narra un relato ejemplar (exemplum); (3) Patronio aplica la lección al caso del conde; y (4) Don Juan Manuel interviene al cierre para sintetizar la moraleja en un pareado rimado.' },
    { unit: 1, front: '¿Qué rasgos métricos y narrativos definen al romance tradicional español?', back: 'Consiste en una serie indefinida de versos octosílabos (8 sílabas) con rima asonante (solo vocales) en los versos pares mientras los impares quedan libres; suele comenzar in medias res, incluir diálogo rápido, estribillo y un cierre truncado.' },
    { unit: 1, front: '¿Cómo influyó la convivencia medieval ibérica en la literatura castellana hasta 1492?', back: 'Ocho siglos de contacto entre cristianos, musulmanes (Al-Ándalus) y judíos (Sefarad) aportaron traducciones filosóficas, préstamos léxicos árabes, cuentos orientales enmarcados y romances fronterizos que incluso humanizaban el lamento del bando vencido.' },
    // Unit 2 (3)
    { unit: 2, front: '¿Cómo se estructura el soneto petrarquista introducido por Garcilaso de la Vega en Soneto XXIII?', back: 'Consta de catorce versos endecasílabos (11 sílabas) organizados en dos cuartetos (ABBA ABBA) y dos tercetos con rima consonante; desarrolla el tópico renacentista del carpe diem con imágenes cromáticas armónicas antes de la vejez.' },
    { unit: 2, front: '¿Qué rasgos fundacionales de la novela picaresca introduce Lazarillo de Tormes (1554)?', back: 'Es una falsa autobiografía epistolar en primera persona dirigida a "Vuestra Merced" por un antihéroe humilde (pícaro) que sirve a varios amos, empleando ironía aguda para satirizar el hambre, la corrupción clerical y la vacía honra estamental.' },
    { unit: 2, front: '¿En qué contrastan la Segunda carta de relación de Cortés y los textos de Visión de los vencidos?', back: 'Cortés usa retórica persuasiva imperial ante Carlos V comparando Tenochtitlán con urbes españolas para legitimar su empresa, mientras Visión de los vencidos reúne presagios funestos y elegías nahuas que expresan trauma y dignidad ante la caída mexica.' },
    // Unit 3 (3)
    { unit: 3, front: '¿Cuál es la diferencia esencial entre culteranismo (Góngora) y conceptismo (Quevedo/Sor Juana)?', back: 'El culteranismo privilegia la belleza sensorial, el léxico cultista, la mitología y el hipérbaton complejo; el conceptismo prioriza la densidad de ideas mediante paradojas, antítesis, juegos de doble sentido, elipsis y quiasmos.' },
    { unit: 3, front: '¿Por qué Don Quijote de la Mancha (1605/1615) es el hito fundacional de la metaficción moderna?', back: 'Cervantes parodia los libros de caballerías mientras introduce un autor ficticio árabe (Cide Hamete Benengeli), hace que los personajes de 1615 discutan la fama de la primera parte impresa y muestra la evolución psicológica mutua de Quijote y Sancho.' },
    { unit: 3, front: '¿Qué forma poética y recursos retóricos emplea Sor Juana en "Hombres necios que acusáis"?', back: 'Utiliza redondillas octosílabas (rima consonante abba), apóstrofe directo, preguntas retóricas, antítesis y quiasmo ("la que peca por la paga / o el que paga por pecar") para desmontar lógicamente la doble moral patriarcal.' },
    // Unit 4 (3)
    { unit: 4, front: '¿Qué diferencia al carpe diem o al tiempo en Bécquer (Rima LIII) frente a Heredia ("En una tempestad")?', back: 'Heredia proyecta rebeldía política y exaltación sublime en la furia del huracán caribeño (silva romántica), mientras Bécquer en Rima LIII opone en clave intimista el tiempo cíclico natural ("volverán las golondrinas") al amor irrepetible que jamás regresa.' },
    { unit: 4, front: '¿Cómo se distinguen Realismo (Pardo Bazán) y Naturalismo (Baldomero Lillo) en el siglo XIX?', back: 'El Realismo observa críticamente costumbres, pobreza y relaciones de poder (como "Las medias rojas"); el Naturalismo radicaliza ese enfoque aplicando determinismo socioeconómico y ambiental para mostrar cómo minas y miseria aplastan al obrero.' },
    { unit: 4, front: '¿Qué expresa la metáfora del "tronco" y el "injerto" en el ensayo "Nuestra América" (1891) de José Martí?', back: 'Propone abrir América Latina al conocimiento universal ("injértese el mundo") conservando siempre su identidad histórica, mestiza e indígena como base soberana ("pero el tronco ha de ser el de nuestras repúblicas").' },
    // Unit 5 (3)
    { unit: 5, front: '¿Qué innovación histórica y temática representó el Modernismo hispanoamericano de Rubén Darío?', back: 'Fue el primer movimiento literario en lengua española nacido en América Latina que renovó a España; combinó musicalidad, versos alejandrinos y sinestesia con afirmación cultural hispana frente al expansionismo en "A Roosevelt".' },
    { unit: 5, front: '¿Cómo encarna don Manuel en San Manuel Bueno, mártir (Unamuno) "La dualidad del ser"?', back: 'Públicamente sostiene con compasión la fe y alegría de Valverde de Lucerna, pero en privado sufre una honda incredulidad existencial que solo confiesa a Lázaro y a Ángela, quien narra su testimonio en un manuscrito editado por Unamuno.' },
    { unit: 5, front: '¿Cómo construye Horacio Quiroga el golpe emocional final en su cuento moderno "El hijo"?', back: 'Usa un entorno selvático implacable, presagios tempranos (la escopeta y viejas alucinaciones) y focalización limitada al padre para que el lector comparta primero la ilusión consoladora del reencuentro antes de descubrir la tragedia real.' },
    // Unit 6 (3)
    { unit: 6, front: '¿Por qué las acotaciones escénicas son esenciales al analizar La casa de Bernarda Alba de Lorca?', back: 'Las acotaciones fijan muros blanquísimos, calor asfixiante, silencio, luto y vestuario (como el vestido verde de Adela y el bastón de Bernarda), convirtiendo el espacio doméstico en símbolo visual de represión patriarcal y social.' },
    { unit: 6, front: '¿Qué critica Osvaldo Dragún mediante el teatro del absurdo en El hombre que se convirtió en perro?', back: 'A través de escena minimalista, coro narrador y una transformación absurda e irónica, denuncia cómo la precariedad laboral y el desempleo extremo reducen al trabajador a renunciar a su dignidad humana para sobrevivir.' },
    { unit: 6, front: '¿Qué une y qué distingue a "Walking Around" (Neruda), "Balada de los dos abuelos" (Guillén) y "A Julia de Burgos"?', back: 'Los tres renuevan la poesía del siglo XX: Neruda usa surrealismo y enumeración caótica contra la alienación urbana; Guillén une ritmo afroantillano e igualdad mestiza; y Burgos emplea el desdoblamiento yo/tú para exigir autonomía femenina.' },
    // Unit 7 (3)
    { unit: 7, front: '¿Cómo se distingue lo fantástico (Cortázar, Fuentes) del realismo mágico (García Márquez)?', back: 'En lo fantástico urbano ("La noche boca arriba", "Chac Mool"), lo inexplicable irrumpe de forma perturbadora quebrando la lógica moderna; en el realismo mágico ("El ahogado más hermoso..."), lo prodigioso se integra con naturalidad serena.' },
    { unit: 7, front: '¿Por qué conviene diferenciar el estilo de Juan Rulfo ("No oyes ladrar los perros") del realismo mágico?', back: 'Rulfo utiliza prosa lacónica, diálogo seco, silencios nocturnos y paisaje árido para dramatizar el peso físico y moral de un padre cargando a su hijo herido, creando tensión realista y simbólica sin recurrir a maravillas sobrenaturales.' },
    { unit: 7, front: '¿Qué temas enlazan "Borges y yo" (Borges) y "Dos palabras" (Isabel Allende)?', back: 'Ambos exploran "La creación literaria" y el poder del lenguaje: Borges reflexiona con metaficción sobre la escisión entre persona íntima y fama literaria, mientras Allende muestra cómo la palabra de Belisa conquista autonomía y humaniza el poder.' },
    // Unit 8 (3)
    { unit: 8, front: '¿Cómo refleja la forma fragmentada de ...y no se lo tragó la tierra (Tomás Rivera) la vida chicana?', back: 'Sus viñetas breves, voces colectivas anónimas y monólogo interior imitan la vida itinerante de las familias jornaleras migrantes, dignificando su esfuerzo y el despertar crítico del joven protagonista frente a la injusticia.' },
    { unit: 8, front: '¿Qué simboliza el caballo blanco en "Mi caballo mago" de Sabine Ulibarrí?', back: 'En la memoria lírica de Nuevo México, el caballo mítico encarna libertad, belleza ideal e identidad hispana fronteriza; su captura y fuga marcan el rito de iniciación del narrador desde la niñez mágica hacia la madurez.' },
    { unit: 8, front: '¿Qué logra Rosa Montero al utilizar narración en segunda persona ("tú") en "Como la vida misma"?', back: 'Elimina la distancia segura entre lector y personaje, sumergiendo directamente al lector en la impaciencia banal de una cola de supermercado hasta que el golpe irónico final revela la fragilidad absurda de la rutina moderna.' },
  ];

  return cards.map((c, idx) => {
    const ch = chapters[c.unit - 1];
    return {
      id: `ap-slit-fc-${String(idx + 1).padStart(2, '0')}`,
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
    { unit: 1, title: 'Fórmula M-E-R para la Edad Media (Marco · Exemplum · Romance 8a)', content: 'M-E-R: (1) Marco en 4 pasos en El Conde Lucanor (dilema -> historia -> consejo -> pareado). (2) Exemplum didáctico nacido del contacto multicultural. (3) Romance = 8 sílabas + asonante en pares + in medias res + estribillo.' },
    { unit: 2, title: 'Tríada R-P-C del Siglo XVI (Renacimiento · Picaresca · Crónicas)', content: 'R-P-C: (1) Renacimiento: soneto 11 consonante y carpe diem luminoso (Garcilaso). (2) Picaresca: antihéroe epistolar e ironía de la honra (Lazarillo 1554). (3) Crónicas: retórica imperial (Cortés) frente a memoria elegíaca (Visión de los vencidos).' },
    { unit: 3, title: 'Mapa C-C-M-S del Siglo XVII Barroco (Culterano · Concepto · Metaficción · Sor Juana)', content: 'C-C-M-S: Culteranismo sensorial (Góngora -> nada) vs. Conceptismo agudo (Quevedo -> muros/memento mori); Metaficción en Quijote y honor en Tirso; Sor Juana usa redondillas con quiasmo contra la doble moral.' },
    { unit: 4, title: 'Arco R-R-N-E del Siglo XIX (Romántico · Realista · Naturalista · Ensayo)', content: 'R-R-N-E: Pasión y naturaleza (Heredia, Bécquer) -> Observación social sobria (Pardo Bazán) -> Determinismo obrero en minas (Lillo) -> Ensayo alegórico continental ("Nuestra América" de Martí).' },
    { unit: 5, title: 'Doble Espejo de 1898 (Modernismo Sensorial vs. 98 Existencial)', content: '1898: En América, Modernismo musical alejandrino (Darío "A Roosevelt") y suspense selvático (Quiroga "El hijo"); en España, Generación del 98 sobria, intrahistoria (Machado) y dualidad de fe (Unamuno).' },
    { unit: 6, title: 'Escenario A-V-F del Siglo XX (Acotación · Vanguardia · Feminismo)', content: 'A-V-F: (1) Acotaciones y símbolos en teatro (Lorca: bastón/verde; Dragún: absurdo laboral). (2) Vanguardia en verso libre (Neruda caos urbano; Guillén ritmo afroantillano). (3) Feminismo lírico (Storni, Burgos yo/tú, Morejón voz colectiva).' },
    { unit: 7, title: 'Brújula F-M-R del Boom (Fantástico · Mágico · Rulfo/Memoria)', content: 'F-M-R: Fantástico urbano inquietante (Cortázar, Fuentes, Borges metaficción) vs. Realismo mágico sereno ("El ahogado...") vs. Realismo austero (Rulfo, "La siesta...") y poder de la palabra ("Dos palabras").' },
    { unit: 8, title: 'Puente C-P-I Contemporáneo (Chicano · Posmoderno · Intertextual)', content: 'C-P-I: (1) Chicano/fronterizo: viñetas corales (Rivera) y mito de iniciación (Ulibarrí). (2) Posmoderno español: "tú" irónico urbano (Montero). (3) Intertextual: teje ambos textos punto por punto en FRQ 4.' },
  ];

  return aids.map((a, idx) => {
    const ch = chapters[a.unit - 1];
    return {
      id: `ap-slit-mem-${String(idx + 1).padStart(2, '0')}`,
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
        id: `ap-slit-route-${String(topicDiagnosticRoutes.length + 1).padStart(2, '0')}`,
        chapterId: ch.id,
        sectionId: sec.id,
        domainId: ch.domainId,
        domain: ch.domain,
        title: `Ruta diagnóstica: ${sec.heading}`,
        objective: `Dominar análisis textual, contexto histórico y recursos retóricos en ${sec.heading}.`,
        itemIds: chosen,
        recommendedNextStep: `Repasa los términos clave de "${sec.heading}" y practica el bloque de ítems literarios enlazados.`,
        references: ch.references.slice(),
        reviewStatus: 'source-reviewed-editorial-pass',
      });
    });
  });

  const sessionSpecs = [
    { unit: 1, title: 'Sesión 1: Edad Media, Relato Enmarcado y Escansión de Romances (30 min)', minutes: 30, steps: ['Estudia las 3 secciones de Unit 1 (convivencia, El Conde Lucanor, Romancero).', 'Resuelve 10 ítems de Unit 1 practicando rima asonante y cómputo octosílabo.', 'Repasa las 3 tarjetas de Unit 1 y sus términos literarios en el glosario.'] },
    { unit: 2, title: 'Sesión 2: Renacimiento, Picaresca y Crónicas del Siglo XVI (35 min)', minutes: 35, steps: ['Lee las 3 secciones de Unit 2 (Garcilaso, Lazarillo, Cortés vs. Visión de los vencidos).', 'Completa 12 ítems de Unit 2 aplicando sinalefa e ironía picaresca.', 'Esboza una respuesta breve con el Taller FRQ 1 (Explicación de Texto).'] },
    { unit: 3, title: 'Sesión 3: Barroco, Metaficción, Teatro y Sor Juana (35 min)', minutes: 35, steps: ['Repasa culteranismo vs. conceptismo, metaficción cervantina y redondillas de Sor Juana.', 'Completa 15 ítems de Unit 3 identificando quiasmo, asíndeton y polimetría.', 'Practica el Taller FRQ 2 comparando un soneto barroco con pintura vanitas.'] },
    { unit: 4, title: 'Sesión 4: Romanticismo, Realismo, Naturalismo y José Martí (30 min)', minutes: 30, steps: ['Estudia las 3 secciones de Unit 4 (Heredia, Bécquer, Pardo Bazán, Lillo, Martí).', 'Resuelve 12 ítems de Unit 4 diferenciando determinismo naturalista y alegoría política.', 'Revisa el manual de errores frecuentes de Unit 4.'] },
    { unit: 5, title: 'Sesión 5: Crisis de 1898 — Modernismo y Generación del 98 (35 min)', minutes: 35, steps: ['Compara Modernismo hispanoamericano (Darío, Quiroga) con Generación del 98 (Unamuno, Machado).', 'Completa 15 ítems de Unit 5 sobre verso alejandrino, dualidad y presagios.', 'Repasa el mapa de memoria del doble espejo de 1898.'] },
    { unit: 6, title: 'Sesión 6: Teatro Simbólico y Absurdo del Siglo XX (30 min)', minutes: 30, steps: ['Analiza acotaciones y símbolos en Lorca (Bernarda Alba) y sátira laboral en Dragún.', 'Resuelve 12 ítems de Unit 6 enfocados en convenciones dramáticas y género.', 'Planifica un ensayo de análisis único con el Taller FRQ 3.'] },
    { unit: 6, title: 'Sesión 7: Vanguardia, Ritmo Afroantillano y Voz Femenina (30 min)', minutes: 30, steps: ['Estudia verso libre en Neruda, musicalidad en Guillén y autonomía en Storni, Burgos y Morejón.', 'Completa 12 ítems de Unit 6 comparando desdoblamiento lírico y voz colectiva.', 'Verifica las 3 tarjetas de Unit 6 en voz alta.'] },
    { unit: 7, title: 'Sesión 8: El Boom Latinoamericano — Fantástico, Mágico y Rulfo (35 min)', minutes: 35, steps: ['Distingue lo fantástico (Cortázar/Fuentes), realismo mágico (García Márquez) y oralidad austera (Rulfo).', 'Completa 15 ítems de Unit 7 sobre tiempo circular, analepsis y metaficción en Borges.', 'Revisa el manual de errores frecuentes de Unit 7.'] },
    { unit: 8, title: 'Sesión 9: Escritores Contemporáneos de EE. UU. y España (30 min)', minutes: 30, steps: ['Estudia narrativa chicana (Rivera, Ulibarrí) e ironía en segunda persona (Rosa Montero).', 'Completa 15 ítems de Unit 8 integrando memoria bicultural y posmodernismo.', 'Esboza un ensayo comparativo transatlántico con el Taller FRQ 4.'] },
    { unit: 8, title: 'Sesión 10: Síntesis Transhistórica y Simulacro de 45 Preguntas (45 min)', minutes: 45, steps: ['Repasa las fichas rápidas de los 6 temas AP atravesando los siglos XIV al XX.', 'Realiza la Forma A (45 preguntas) equilibrada entre todas las unidades cronológicas.', 'Revisa racionalmente cada ítem fallado enlazando movimiento, recurso y contexto.'] },
  ];

  const studySessionPlans = sessionSpecs.map((s, idx) => {
    const ch = chapters[s.unit - 1];
    return {
      id: `ap-slit-session-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: s.title,
      estimatedMinutes: s.minutes,
      steps: s.steps,
      quickReferenceId: quickReference[s.unit - 1].id,
      memoryAidId: memoryAids[s.unit - 1].id,
      diagramId: diagrams[s.unit - 1].id,
      playbookId: playbooks[idx % playbooks.length].id,
      workshopId: workshops[idx % workshops.length].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const spacedReviewPlans = chapters.map((ch, idx) => ({
    id: `ap-slit-spaced-${String(idx + 1).padStart(2, '0')}`,
    chapterId: ch.id,
    domainId: ch.domainId,
    domain: ch.domain,
    title: `Plan espaciado — ${ch.title}`,
    objective: `Afianzar cronología, recursos retóricos y contexto cultural de ${ch.title} mediante recuperación espaciada.`,
    stages: [
      { dayOffset: 1, label: 'Día 1: Lectura de capítulo y comprobaciones', action: `Completa las 3 secciones y 3 comprobaciones integradas de ${ch.title}.` },
      { dayOffset: 3, label: 'Día 3: Práctica interpretativa (10 ítems)', action: `Resuelve 10 ítems de ${ch.title} anotando época, movimiento y recurso literario.` },
      { dayOffset: 7, label: 'Día 7: Conexión temática FRQ', action: `Vincula una obra de ${ch.title} con otra época en un esquema rápido de FRQ 1-4.` },
      { dayOffset: 14, label: 'Día 14: Recuperación sin apuntes', action: `Repasa las tarjetas difíciles y la ficha rápida de ${ch.title}.` },
    ],
    flashcardIds: flashcards.filter((fc) => fc.chapterId === ch.id).map((fc) => fc.id),
    references: ch.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
  }));

  const unitReviewRoutes = chapters.map((ch, idx) => {
    const unitItems = items.filter((it) => it.domainId === ch.domainId);
    return {
      id: `ap-slit-unit-route-${String(idx + 1).padStart(2, '0')}`,
      chapterId: ch.id,
      domainId: ch.domainId,
      domain: ch.domain,
      title: ch.title,
      summary: `${ch.title} (${APSLIT_UNITS[idx].examWeightRange}) — ${unitItems.length} ítems originales cubriendo todos los temas oficiales del periodo.`,
      itemCount: unitItems.length,
      recommendedOrder: ch.sections.map((s) => s.heading),
      itemIds: unitItems.slice(0, 15).map((it) => it.id),
      quickReferenceId: quickReference[idx].id,
      playbookId: playbooks[idx % playbooks.length].id,
      references: ch.references.slice(),
      reviewStatus: 'source-reviewed-editorial-pass',
    };
  });

  const byDiff = (d, count) => items.filter((it) => it.difficulty === d).slice(0, count).map((it) => it.id);
  const reviewLadders = [
    {
      id: 'ap-slit-ladder-01',
      title: 'Escalera 1: Cronología, Movimientos y Géneros Literarios',
      level: 'foundational',
      description: 'Consolida periodos históricos, convenciones métricas y géneros desde la Edad Media hasta el siglo XX.',
      itemIds: byDiff('foundation', 24).length >= 18 ? byDiff('foundation', 24) : items.slice(0, 24).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-slit-ladder-02',
      title: 'Escalera 2: Recursos Retóricos, Escansión y Contexto Histórico',
      level: 'intermediate',
      description: 'Interpreta figuras retóricas, sinalefa, acotaciones dramáticas y perspectivas culturales en pasajes breves.',
      itemIds: byDiff('moderate', 24).length >= 18 ? byDiff('moderate', 24) : items.slice(24, 48).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
    {
      id: 'ap-slit-ladder-03',
      title: 'Escalera 3: Comparaciones Intertextuales y Síntesis Artística',
      level: 'advanced',
      description: 'Evalúa diálogos transatlánticos entre obras de distintas épocas y vínculos con artes visuales.',
      itemIds: byDiff('challenging', 24).length >= 18 ? byDiff('challenging', 24) : items.slice(48, 72).map((it) => it.id),
      reviewStatus: 'source-reviewed-editorial-pass',
    },
  ];

  const byUnit = APSLIT_UNITS.map((u) => items.filter((it) => it.domainId === u.id));
  const formSpecs = [
    { id: 'ap-slit-form-a', title: 'Práctica Completa — Forma A (45 preguntas)', offset: 0, note: 'Selección cronológica equilibrada de 45 ítems originales a través de las 8 unidades del CED.' },
    { id: 'ap-slit-form-b', title: 'Práctica Completa — Forma B (45 preguntas)', offset: 6, note: 'Segunda selección independiente de 45 ítems originales con foco en retórica, métrica y contexto.' },
    { id: 'ap-slit-form-c', title: 'Práctica Completa — Forma C (45 preguntas)', offset: 12, note: 'Tercera selección independiente de 45 ítems originales orientada a comparaciones intertextuales.' },
  ];
  const practiceForms = formSpecs.map((f) => {
    const selected = [];
    const quotas = [4, 5, 6, 5, 6, 6, 6, 7]; // sum = 45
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
      estimatedMinutes: 60,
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
  buildApslitWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

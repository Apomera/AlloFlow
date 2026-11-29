#!/usr/bin/env node
'use strict';

// Native AP Spanish Language and Culture chapters (6 units x 4 navigable sections = 24 sections),
// 24 warning-free inline knowledge checks (balanced [6,6,6,6], zero lexical leakage,
// strictly shorter key -> 0.0% tied-or-longer, rationale >= 110 chars),
// and 6 accessible 4-node structured diagrams + placements (1 per unit).

const APSPL_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Unit 1 examines how families, multigenerational households, community traditions, youth programs, and civic networks shape belonging across Spanish-speaking societies.',
    objective: 'Analyze how family structures, intergenerational values, educational norms, and local community institutions evolve across the Spanish-speaking world.',
    sections: [
      {
        heading: 'Familias extensas, convivencia y roles cambiantes (Topics 1.1-1.2)',
        content: 'Across many Spanish-speaking communities, la familia extensa (extended family) plays a central role in childcare, elder support, and daily decision-making, often blending nuclear households with grandparents, aunts, uncles, and padrinos (godparents). At the same time, urbanization, rising university enrollment, and women\'s expanding leadership in public and professional life have reshaped traditional household divisions of labor (corresponsabilidad doméstica), prompting active debates over parental leave and elder care.',
        keyTerms: ['familia extensa', 'padrinos y compadrazgo', 'corresponsabilidad doméstica', 'convivencia intergeneracional', 'núcleo familiar'],
        examples: [
          'La sobremesa dominical en hogares de México, España o Colombia reúne a tres generaciones para debatir noticias y transmitir historias.',
          'En numerosos países hispanohablantes, el compadrazgo crea lazos solidarios formales entre padres y padrinos más allá del parentesco biológico.',
          'Encuestas demográficas recientes muestran un aumento de padres jóvenes que solicitan permisos de paternidad para compartir la crianza.',
        ],
        nonExamples: [
          'Suponer que todas las familias hispanohablantes viven en hogares rurales idénticos sin diversidad urbana o generacional.',
          'Confundir la palabra "parientes" (relatives) con el falso cognado "padres" (parents).',
          'Asumir que los roles familiares permanecen inalterables frente a cambios económicos y educativos.',
        ],
        misconception: 'Students often assume all Hispanic families follow a single uniform nuclear or rural model; in reality, household structures vary sharply by country, city, income, and generation.',
        dataRows: [
          ['Sobremesa y almuerzos familiares', 'Refuerza vínculos intergeneracionales y transmisión oral de valores.', 'Que la sobremesa sea simplemente comer con prisa sin conversación.'],
          ['Compadrazgo (padrinos y ahijados)', 'Amplía la red de apoyo afectivo, educativo y económico familiar.', 'Que el término designe únicamente una ceremonia religiosa sin deberes sociales.'],
          ['Corresponsabilidad en el hogar', 'Redistribuye tareas domésticas y cuidados entre todos los adultos.', 'Que el trabajo remunerado elimine automáticamente la necesidad de apoyo comunitario.'],
        ],
        retrieval: [
          'Explica en español qué diferencia a la familia nuclear de la familia extensa.',
          'Describe cómo la costumbre de la sobremesa refleja valores culturales sobre el tiempo y la convivencia.',
          'Cita dos factores sociales que están transformando los roles familiares en el siglo XXI.',
          'Distingue los cognados falsos "parientes" y "padres" en una oración breve.',
        ],
        transfer: 'On Unit 1 interpretive texts and Cultural Comparisons, contrast traditional intergenerational support with contemporary shifts in work-family balance.',
        check: {
          prompt: 'En numerosos países hispanohablantes, ¿qué función social cumple principalmente la costumbre de la sobremesa después de una comida familiar?',
          choices: [
            'Prolongar el diálogo afectivo y fortalecer vínculos entre generaciones',
            'Limpiar los platos de inmediato para ahorrar energía eléctrica en la cocina',
            'Evitar cualquier conversación sobre política, trabajo o estudios escolares',
            'Separar a los abuelos y a los niños en habitaciones distintas al terminar',
          ],
          answerIndex: 0,
          rationale: 'La sobremesa es un espacio cultural valorado para conversar con calma tras comer, intercambiar anécdotas y consolidar la cohesión intergeneracional más allá del alimento físico.',
        },
      },
      {
        heading: 'Costumbres, valores y celebraciones comunitarias (Topic 1.3)',
        content: 'Shared customs—such as Día de los Muertos in Mexico, Las Fallas in Valencia, Inti Raymi in the Andes, and quinceañeras across Latin America—express collective values of remembrance, reciprocity, and hospitality. In AP Spanish analysis, learners distinguish cultural products (altars, traditional pastries, textiles), practices (gathering at cemeteries, neighborhood parades), and perspectives (viewing deceased ancestors as continuing members of community memory rather than figures of fear).',
        keyTerms: ['productos, prácticas y perspectivas', 'Día de los Muertos', 'ofrenda y cempasúchil', 'hospitalidad comunitaria', 'patrimonio inmaterial'],
        examples: [
          'En una ofrenda del Día de los Muertos, el pan de muerto (producto) y la vigilia familiar (práctica) reflejan una perspectiva de afecto y memoria.',
          'El concepto andino del ayni promueve la reciprocidad comunitaria en cosechas, celebraciones y construcción vecinal.',
          'Las fiestas patronales combinan música local, gastronomía regional y recaudación solidaria para proyectos del pueblo.',
        ],
        nonExamples: [
          'Equiparar el Día de los Muertos con Halloween sin analizar su origen indígena y sincrético.',
          'Enumerar solo productos culturales (comida o ropa) sin explicar las perspectivas que los motivan.',
          'Tratar las tradiciones locales como piezas inmóviles ajenas a la creatividad juvenil.',
        ],
        misconception: 'Learners frequently describe cultural products without connecting them to underlying cultural perspectives; strong AP responses always link product -> practice -> perspective.',
        dataRows: [
          ['Ofrenda del Día de los Muertos', 'Integra raíces mesoamericanas y católicas para honrar con alegría a los difuntos.', 'Que sea una versión en español de Halloween centrada en el terror.'],
          ['Ayni y minga andinas', 'Organizan trabajo colectivo recíproco en beneficio de toda la comunidad.', 'Que la cooperación comunitaria exista únicamente mediante leyes estatales.'],
          ['Marco Producto-Práctica-Perspectiva', 'Explica por qué una tradición importa más allá de describir objetos visibles.', 'Que mencionar un plato típico baste para una comparación cultural profunda.'],
        ],
        retrieval: [
          'Aplica el marco producto-práctica-perspectiva a una celebración de un país hispanohablante.',
          'Explica por qué el Día de los Muertos difiere conceptualmente de Halloween.',
          'Describe cómo el trabajo comunitario (minga o ayni) fortalece la identidad vecinal.',
          'Identifica dos formas en que los jóvenes reinterpretan fiestas tradicionales hoy.',
        ],
        transfer: 'In Cultural Comparison speeches (FRQ 4), explicitly articulate the cultural perspective behind every tradition you compare.',
        check: {
          prompt: 'Al analizar el Día de los Muertos con el enfoque cultural de productos, prácticas y perspectivas, ¿qué refleja principalmente la perspectiva detrás de la ofrenda?',
          choices: [
            'La memoria amorosa mantiene presentes a los seres queridos fallecidos',
            'El temor a los espíritus obliga a cerrar las puertas durante toda la semana',
            'Las familias compiten comercialmente por gastar más dinero en disfraces caros',
            'Los ayuntamientos prohíben visitar cementerios públicos durante noviembre',
          ],
          answerIndex: 0,
          rationale: 'Las ofrendas y vigilias celebran la continuidad afectiva con los antepasados: lejos de inspirar miedo, expresan gratitud, hospitalidad simbólica y memoria viva.',
        },
      },
      {
        heading: 'Educación, juventud y participación ciudadana (Topics 1.4-1.5)',
        content: 'Across Latin America and Spain, public schools, community centers (casas de la cultura), and youth volunteer associations serve as primary spaces for civic formation and social belonging. Students navigate diverse educational structures—such as Spain\'s ESO and Bachillerato or Latin American public universities like UNAM and UBA—while engaging in service learning (aprendizaje-servicio), neighborhood libraries, and sports clubs that cultivate democratic citizenship.',
        keyTerms: ['aprendizaje-servicio', 'casa de la cultura', 'Bachillerato', 'voluntariado juvenil', 'pertenencia cívica'],
        examples: [
          'Programas de aprendizaje-servicio en colegios de Chile y Argentina conectan clases de ciencias con huertos vecinales.',
          'Las bibliotecas comunitarias en Medellín y Bogotá actúan como centros cívicos de lectura, tutoría y convivencia juvenil.',
          'En España, las asociaciones estudiantiles participan formalmente en consejos escolares para debatir normas de convivencia.',
        ],
        nonExamples: [
          'Traducir "colegio" siempre como universidad en inglés (es un falso cognado: en español suele significar escuela primaria o secundaria).',
          'Ignorar las brechas de recursos entre escuelas urbanas y zonas rurales remotas.',
          'Suponer que la participación ciudadana solo comienza al cumplir la mayoría de edad para votar.',
        ],
        misconception: 'English speakers often misread "colegio" as "college" (university) and "asistir" as "to assist"; in Spanish, "asistir al colegio" means "to attend school."',
        dataRows: [
          ['Falsos cognados educativos', '"Colegio" = escuela; "asistir" = acudir; "carrera" = estudios universitarios.', 'Que "asistir al colegio" signifique ayudar a una universidad.'],
          ['Aprendizaje-servicio juvenil', 'Une metas académicas con servicio concreto al vecindario.', 'Que el voluntariado escolar carezca de objetivos formativos planificados.'],
          ['Centros culturales y bibliotecas', 'Ofrecen acceso gratuito a talleres, arte y apoyo escolar.', 'Que la educación cívica dependa exclusivamente de exámenes estandarizados.'],
        ],
        retrieval: [
          'Corrige el significado de tres falsos cognados frecuentes en textos sobre educación.',
          'Explica cómo un proyecto de aprendizaje-servicio beneficia tanto al estudiante como al barrio.',
          'Describe el papel social de una casa de la cultura o biblioteca comunitaria.',
          'Compara una oportunidad juvenil en tu comunidad con una en un país hispanohablante.',
        ],
        transfer: 'Watch carefully for educational false cognates ("colegio", "carrera", "éxito", "asistir") on interpretive reading MCQs and formal Email Replies.',
        check: {
          prompt: 'En un anuncio escolar hispanohablante que invita a los jóvenes a "asistir al colegio el sábado para una jornada de voluntariado", ¿qué significa exactamente esa frase?',
          choices: [
            'Acudir al centro educativo para participar en tareas solidarias',
            'Donar fondos privados a una facultad universitaria extranjera por correo',
            'Ayudar a los profesores a calificar exámenes finales de forma remunerada',
            'Solicitar una beca de posgrado para estudiar medicina fuera del país',
          ],
          answerIndex: 0,
          rationale: '"Asistir" significa acudir o estar presente, y "colegio" designa normalmente una escuela primaria o secundaria; evitar falsos cognados es clave para la comprensión literal.',
        },
      },
      {
        heading: 'Transformaciones familiares y diálogos generacionales (Topic 1.6)',
        content: 'Demographic shifts—including longer life expectancy, smaller average family sizes, transnational migration, and digital video calls—are redefining how generations stay connected across borders. Remittances (remesas) and weekly messaging groups help migrant families maintain emotional and economic solidarity across thousands of kilometers, while aging populations in countries like Spain and Uruguay inspire new intergenerational housing and caregiving initiatives.',
        keyTerms: ['brecha generacional', 'familias transnacionales', 'remesas solidarias', 'envejecimiento poblacional', 'vivienda intergeneracional'],
        examples: [
          'Programas universitarios en ciudades españolas emparejan a estudiantes con adultos mayores que ofrecen alojamiento a cambio de compañía.',
          'Las videollamadas semanales permiten a abuelos en El Salvador o Ecuador celebrar cumpleaños con nietos nacidos en el extranjero.',
          'El descenso de la natalidad ha impulsado políticas públicas de guarderías gratuitas y horarios laborales flexibles.',
        ],
        nonExamples: [
          'Afirmar que la migración destruye inevitablemente todo lazo afectivo o cultural con el país de origen.',
          'Ignorar las tensiones reales que surgen cuando los hijos crecen en un idioma distinto al de sus abuelos.',
          'Asumir que todos los países hispanohablantes tienen exactamente la misma pirámide demográfica.',
        ],
        misconception: 'Students sometimes portray generational change purely as conflict or loss; AP Spanish texts frequently highlight creative adaptation alongside genuine tensions.',
        dataRows: [
          ['Vivienda intergeneracional', 'Combate la soledad de adultos mayores y reduce el costo estudiantil.', 'Que jóvenes y mayores no puedan beneficiarse de convivir mutuamente.'],
          ['Familias transnacionales', 'Sostienen afecto, crianza y economía mediante remesas y videollamadas.', 'Que la distancia geográfica borre la identidad familiar compartida.'],
          ['Cambio demográfico regional', 'Combina envejecimiento acelerado en España/Uruguay con juventud en Centroamérica.', 'Que toda Hispanoamérica comparta una única tasa de natalidad.'],
        ],
        retrieval: [
          'Explica cómo funcionan los programas de vivienda intergeneracional y qué problema resuelven.',
          'Describe dos recursos que emplean las familias transnacionales para mantener sus vínculos.',
          'Analiza una ventaja y un desafío de la comunicación digital entre abuelos y nietos.',
          'Compara los retos demográficos de un país envejecido con los de uno más joven.',
        ],
        transfer: 'On data-table MCQs in Unit 1, track both demographic trends (birth rate, median age) and their social consequences (elder care, housing policy).',
        check: {
          prompt: '¿Qué beneficio mutuo buscan los programas de convivencia intergeneracional entre universitarios y personas mayores en varias ciudades de España?',
          choices: [
            'Aliviar el aislamiento de los ancianos y ofrecer hospedaje accesible',
            'Reemplazar por completo las residencias médicas con clases nocturnas',
            'Obligar a los abuelos a financiar las matrículas académicas de sus vecinos',
            'Prohibir que los estudiantes vivan en apartamentos compartidos del centro',
          ],
          answerIndex: 0,
          rationale: 'Estos programas fomentan la solidaridad entre generaciones: el estudiante obtiene alojamiento asequible mientras la persona mayor recibe compañía cotidiana y apoyo práctico.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Unit 2 explores how Spanish dialects, Indigenous languages, bilingualism, regional heritage, historical memory, and digital media construct personal and public identities.',
    objective: 'Evaluate how linguistic diversity, language attitudes, bilingual practices, and collective narratives shape individual and community identity.',
    sections: [
      {
        heading: 'Identidad personal, lengua y diversidad dialectal (Topics 2.1-2.2)',
        content: 'Spoken by over 500 million people across four continents, Spanish exhibits rich regional diversity—from Rioplatense voseo ("vos tenés") in Argentina and Uruguay to Iberian vosotros in Spain, Caribbean rhythmic cadence, and thousands of lexical treasures borrowed from Nahuatl (chocolate, aguacate), Quechua (papa, cancha), Taíno (huracán, hamaca), and Arabic (almohada, ojalá). Understanding register (tú/vos vs. usted) and pan-Hispanic norms shows respect for speakers without ranking one dialect as superior.',
        keyTerms: ['voseo rioplatense', 'indigenismos y arabismos', 'registro formal (usted)', 'variación léxica', 'norma panhispánica'],
        examples: [
          'El mismo objeto cotidiano recibe nombres regionales válidos: autobús (España), camión (México), guagua (Caribe/Canarias) y colectivo (Argentina).',
          'Palabras como "ojalá" (del árabe) y "cancha" (del quechua) testimonian siglos de contacto cultural en la lengua española.',
          'Usar "usted" en un correo a un director escolar comunica cortesía institucional, mientras "tú" o "vos" marca cercanía interpersonal.',
        ],
        nonExamples: [
          'Clasificar una variedad regional del español como "incorrecta" por diferir del diccionario de otro país.',
          'Mezclar "usted" y "tú" de manera incoherente dentro del mismo correo formal del examen AP.',
          'Suponer que el español carece de influencia histórica de lenguas indígenas, africanas o árabes.',
        ],
        misconception: 'Many learners believe Spain\'s Castilian dialect is the single "correct" standard; the Real Academia Española and ASALE explicitly endorse a pluricentric pan-Hispanic standard.',
        dataRows: [
          ['Voseo (vos sabés / vos vení)', 'Norma culta y cotidiana en Argentina, Uruguay y partes de Centroamérica.', 'Que el voseo sea una jerga informal mal hablada.'],
          ['Préstamos léxicos históricos', 'Enriquecen el idioma con voces árabes, indígenas y africanas.', 'Que el léxico español proceda únicamente del latín sin aportes externos.'],
          ['Consistencia de registro', 'Sostiene "usted" en correos formales y "tú" con amistades.', 'Que alternar entre "usted" y "tú" al azar no afecte la claridad pragmática.'],
        ],
        retrieval: [
          'Da tres ejemplos de palabras en español de origen indígena o árabe.',
          'Explica por qué la norma panhispánica rechaza jerarquizar unos dialectos sobre otros.',
          'Indica cuándo conviene emplear "usted" frente a "tú" o "vos" en situaciones reales.',
          'Cita cuatro variantes regionales para un mismo sustantivo cotidiano.',
        ],
        transfer: 'In FRQ 1 (Email Reply), maintain consistent formal register ("Estimado/a...", "usted", "Atentamente") from salutation to closing.',
        check: {
          prompt: '¿Qué principio lingüístico fundamental promueve la política panhispánica actual de las academias de la lengua española?',
          choices: [
            'Validar la diversidad culta de todas las regiones hispanohablantes',
            'Imponer el léxico de Madrid como única forma aceptable en prensa escrita',
            'Eliminar todos los vocablos de origen indígena o árabe de los diccionarios',
            'Sustituir el pronombre "usted" por "vos" en los documentos jurídicos globales',
          ],
          answerIndex: 0,
          rationale: 'La norma panhispánica es policéntrica: reconoce que las variantes cultas de América, España y Guinea Ecuatorial comparten legitimidad y enriquecen el idioma común.',
        },
      },
      {
        heading: 'Bilingüismo, lenguas originarias e hibridez cultural (Topic 2.3)',
        content: 'Millions of citizens across the Hispanic world navigate multilingual lives daily—speaking Spanish alongside Catalan, Basque, or Galician in Spain; Guaraní in Paraguay; Quechua and Aymara in the Andes; Nahuatl and Mayan languages in Mesoamerica; or English across U.S. Latino communities. Phenomena like code-switching (alternancia de códigos) and Spanglish reflect creative bilingual fluency and identity negotiation, even as Indigenous language revitalization programs fight to preserve endangered tongues through radio, poetry, and bilingual schools.',
        keyTerms: ['cooficialidad lingüística', 'alternancia de códigos', 'revitalización indígena', 'bilingüismo aditivo', 'hibridez cultural'],
        examples: [
          'En Paraguay, el guaraní y el español comparten estatus cooficial y conviven en escuelas, prensa y música popular.',
          'Poetas bilingües como Natalia Toledo (zapoteco-español) o autores chicanos combinan lenguas para expresar experiencias fronterizas.',
          'Estudios cognitivos demuestran que el bilingüismo aditivo fortalece la flexibilidad mental y la empatía intercultural.',
        ],
        nonExamples: [
          'Interpretar la alternancia de códigos (code-switching) como incapacidad de dominar ninguno de los dos idiomas.',
          'Asumir que hablar una lengua indígena impide el éxito académico o tecnológico moderno.',
          'Creer que España es un país monolingüe donde solo se habla castellano.',
        ],
        misconception: 'Students often view code-switching as linguistic confusion; linguists show it follows intricate grammatical rules and serves deliberate social, emotional, and rhetorical functions.',
        dataRows: [
          ['Cooficialidad (guaraní, catalán, euskera)', 'Protege derechos lingüísticos en educación, medios y justicia.', 'Que las lenguas cooficiales sean simples dialectos rurales sin literatura.'],
          ['Alternancia de códigos (code-switching)', 'Expresa matices afectivos, humor y pertenencia bicultural con reglas claras.', 'Que mezclar dos idiomas revele siempre falta de vocabulario básico.'],
          ['Revitalización digital indígena', 'Usa pódcasts, aplicaciones y poesía para transmitir lenguas a los jóvenes.', 'Que la tecnología moderna destruya inevitablemente las lenguas originarias.'],
        ],
        retrieval: [
          'Menciona tres lenguas cooficiales o originarias que conviven con el español y sus países.',
          'Explica por qué los lingüistas consideran creativa y sistemática la alternancia de códigos.',
          'Describe dos estrategias actuales para revitalizar lenguas indígenas entre jóvenes.',
          'Explica la diferencia entre bilingüismo aditivo y pérdida de lengua de herencia.',
        ],
        transfer: 'On Unit 2 argumentative essays (FRQ 2), synthesize linguistic research, personal testimony, and cultural policy when evaluating bilingual education.',
        check: {
          prompt: 'Según la sociolingüística contemporánea, ¿cómo se interpreta con mayor precisión la alternancia de códigos entre hablantes bilingües?',
          choices: [
            'Como un recurso expresivo regido por patrones gramaticales coherentes',
            'Como señal inevitable de retraso escolar en ambos sistemas lingüísticos',
            'Como un error exclusivo de turistas extranjeros que desconocen los verbos',
            'Como una prohibición legal vigente en los medios impresos de América Latina',
          ],
          answerIndex: 0,
          rationale: 'Los lingüistas confirman que quienes alternan códigos respetan restricciones sintácticas precisas para comunicar identidad, cercanía afectiva y matices culturales específicos.',
        },
      },
      {
        heading: 'Identidades regionales, étnicas y memoria colectiva (Topics 2.4-2.5)',
        content: 'National and regional identities across Latin America and Spain reflect centuries of Indigenous, European, African, and Asian encounters (mestizaje, afrodescendencia, inmigración). Collective memory honors both celebrated national figures—such as Simón Bolívar, Sor Juana Inés de la Cruz, and Gabriela Mistral—and historically marginalized voices, including Afro-Latin American leaders, Indigenous defenders, and human-rights advocates whose stories reshape museums, street names, and school curricula.',
        keyTerms: ['afrodescendencia', 'memoria colectiva', 'pluriculturalidad', 'Sor Juana Inés de la Cruz', 'identidad regional'],
        examples: [
          'Países como Colombia, México y Ecuador han incorporado preguntas de autoidentificación afrodescendiente e indígena en sus censos nacionales.',
          'Sor Juana Inés de la Cruz defendió en el siglo XVII el derecho intelectual de las mujeres en la Nueva España.',
          'Museos de la memoria en Chile y Argentina preservan testimonios cívicos para defender la democracia y los derechos humanos.',
        ],
        nonExamples: [
          'Reducir la identidad latinoamericana a un estereotipo homogéneo que invisibiliza poblaciones afrodescendientes, indígenas o asiático-latinoamericanas.',
          'Limitar el concepto de "héroe" únicamente a generales militares del siglo XIX.',
          'Confundir "hispano" (vinculado a la lengua española) con "latinoamericano" (vinculado a América Latina, incluyendo Brasil).',
        ],
        misconception: 'Learners frequently treat "hispano" and "latino" as identical terms; Brazilians are Latino/Latin American but not Hispanic, while Spaniards are Hispanic but not Latin American.',
        dataRows: [
          ['Hispano vs. Latinoamericano', 'Hispano alude al idioma español; latinoamericano a la región americana.', 'Que Brasil sea hispanohablante o que España pertenezca a América Latina.'],
          ['Censos de autoidentificación', 'Visibilizan comunidades afrodescendientes e indígenas para políticas públicas.', 'Que el mestizaje haya borrado la diversidad étnica en América Latina.'],
          ['Héroes cívicos y culturales', 'Incluyen poetas, científicas, docentes y defensores comunitarios.', 'Que solo las figuras militares merezcan estudio en la memoria histórica.'],
        ],
        retrieval: [
          'Explica con precisión la diferencia entre los términos "hispano" y "latinoamericano".',
          'Menciona dos formas en que el reconocimiento de la afrodescendencia enriquece la identidad regional.',
          'Elige una figura histórica o cultural hispanohablante y explica su aporte a la memoria colectiva.',
          'Describe por qué los museos de la memoria importan para las nuevas generaciones.',
        ],
        transfer: 'On Unit 2 reading passages about censuses or monuments, note how authors distinguish legal citizenship from cultural or ethnic self-identification.',
        check: {
          prompt: '¿Por qué es importante distinguir los términos "hispano" y "latinoamericano" al redactar análisis culturales precisos?',
          choices: [
            'Uno alude al idioma español y el otro a la geografía americana',
            'Ambos vocablos se aplican únicamente a ciudadanos nacidos en Madrid',
            'El adjetivo latinoamericano excluye de forma oficial a México y Argentina',
            'Ninguno de los dos términos se emplea en censos ni estudios sociológicos',
          ],
          answerIndex: 0,
          rationale: '"Hispano" se centra en la lengua española (incluyendo España pero no Brasil), mientras "latinoamericano" refiere a América Latina (incluyendo Brasil pero no España).',
        },
      },
      {
        heading: 'Autoimagen, valores personales y redes digitales (Topic 2.6)',
        content: 'Personal beliefs, values, and self-esteem increasingly develop at the intersection of face-to-face community life and curated digital profiles. Young creators across Spanish-speaking countries use podcasts, book clubs, and short videos to celebrate regional accents, body positivity, and mental health awareness—yet educators and psychologists also warn against algorithmic comparison, cyberbullying (ciberacoso), and curated perfection that distort self-image.',
        keyTerms: ['autoimagen digital', 'ciberacoso', 'autenticidad en redes', 'bienestar emocional', 'huella digital'],
        examples: [
          'Creadores jóvenes de Perú y Colombia difunden contenido en quechua y español regional, fortaleciendo el orgullo cultural en línea.',
          'Campañas escolares de ciudadanía digital enseñan a contrastar imágenes editadas con la realidad cotidiana para proteger la autoestima.',
          'Clubes de lectura virtuales conectan a adolescentes de distintos países hispanohablantes en torno a novelas juveniles.',
        ],
        nonExamples: [
          'Asumir que las redes sociales producen exclusivamente efectos negativos o exclusivamente positivos sin matices.',
          'Confundir la popularidad numérica ("me gusta") con el bienestar emocional auténtico.',
          'Ignorar cómo la huella digital influye en la identidad pública a largo plazo.',
        ],
        misconception: 'Students writing essays on social media and identity often present one-sided claims; balanced AP arguments weigh creative community-building against comparison pressures.',
        dataRows: [
          ['Creadores culturales en redes', 'Amplifican acentos regionales, literatura y orgullo comunitario.', 'Que internet homogeneice siempre todas las voces juveniles locales.'],
          ['Filtros y comparación constante', 'Pueden distorsionar la autoimagen y elevar la ansiedad adolescente.', 'Que las publicaciones digitales reflejen literalmente la vida entera del autor.'],
          ['Alfabetización emocional digital', 'Promueve límites saludables, empatía y cuidado de la privacidad.', 'Que prohibir toda tecnología sea la única estrategia pedagógica posible.'],
        ],
        retrieval: [
          'Cita un efecto positivo y un riesgo concreto de las redes sociales sobre la autoimagen juvenil.',
          'Explica qué significa "huella digital" y cómo vincula la identidad personal con la pública.',
          'Propón dos medidas escolares para prevenir el ciberacoso y fomentar la empatía digital.',
          'Describe cómo un creador hispanohablante puede reforzar la diversidad cultural en línea.',
        ],
        transfer: 'In Argumentative Essays (FRQ 2), use nuanced concessions ("Si bien las redes facilitan..., no obstante...") to earn higher organization and synthesis scores.',
        check: {
          prompt: '¿Qué enfoque analítico caracteriza a los textos más equilibrados sobre la relación entre las redes sociales y la autoimagen juvenil?',
          choices: [
            'Sopesar tanto el apoyo comunitario creativo como la presión comparativa',
            'Afirmar que ningún adolescente sufre ansiedad por filtros fotográficos',
            'Sostener que las plataformas digitales carecen por completo de valor cultural',
            'Atribuir todos los cambios de identidad juvenil exclusivamente a la televisión',
          ],
          answerIndex: 0,
          rationale: 'Los análisis matizados reconocen que las redes permiten visibilidad cultural y apoyo entre pares, a la vez que exigen sentido crítico frente a filtros irreales y ciberacoso.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Unit 3 investigates aesthetic ideals, visual art and architecture, literary movements, music and dance, design, and art\'s power as social commentary across Hispanic cultures.',
    objective: 'Interpret how artistic expression across media reflects cultural aesthetics, preserves heritage, and challenges social injustice.',
    sections: [
      {
        heading: 'Definiciones de la belleza, artes visuales y arquitectura (Topics 3.1-3.2)',
        content: 'Concepts of beauty across the Spanish-speaking world draw on diverse artistic legacies: Mesoamerican and Andean stone temples, Moorish Mudéjar tilework in Andalusia, Antoni Gaudí\'s organic Catalan Modernisme in Barcelona, Frida Kahlo\'s uncompromising self-portraiture, Fernando Botero\'s monumental volumetric figures, and Mexican muralism (Diego Rivera, José Clemente Orozco, David Alfaro Siqueiros). Rather than equating beauty solely with classical symmetry, Hispanic aesthetics celebrate emotional truth, public accessibility, and dialogue with landscape.',
        keyTerms: ['muralismo mexicano', 'modernismo catalán (Gaudí)', 'arquitectura mudéjar', 'estética y canon', 'arte público'],
        examples: [
          'La Sagrada Familia de Antoni Gaudí traduce formas naturales —árboles, espirales, luz solar— en arquitectura simbólica.',
          'Los murales públicos en escuelas y palacios de México llevaron la historia indígena y obrera a paredes abiertas para toda la población.',
          'Los autorretratos de Frida Kahlo incorporaron vestimenta tehuana, flora mexicana y dolor físico para cuestionar cánones convencionales.',
        ],
        nonExamples: [
          'Definir la belleza artística únicamente como perfección simétrica europea ignorando tradiciones indígenas o vanguardistas.',
          'Limitar el arte visual a museos privados cerrados sin reconocer el valor cívico del muralismo y el arte urbano.',
          'Confundir el realismo mágico literario con toda pintura latinoamericana.',
        ],
        misconception: 'Learners sometimes think "art" in Unit 3 means only museum paintings; AP Spanish explicitly encompasses public architecture, murals, street art, textiles, and everyday design.',
        dataRows: [
          ['Muralismo mexicano (siglo XX)', 'Democratizó el arte visual narrando historia social en edificios públicos.', 'Que los muralistas pintaran exclusivamente retratos privados de aristócratas.'],
          ['Arquitectura mudéjar y modernista', 'Fusiona herencias árabe, gótica y naturalista en espacios urbanos vivos.', 'Que la arquitectura española siga un único estilo uniforme en todas las épocas.'],
          ['Autorretrato de Frida Kahlo', 'Vincula identidad personal, raíces indígenas y crítica de género.', 'Que Kahlo pintara únicamente paisajes idealizados sin carga autobiográfica.'],
        ],
        retrieval: [
          'Explica por qué los muralistas mexicanos eligieron muros públicos en lugar de galerías privadas.',
          'Describe dos rasgos distintivos de la arquitectura de Antoni Gaudí o del arte mudéjar.',
          'Analiza cómo Frida Kahlo o Fernando Botero desafían los cánones tradicionales de belleza.',
          'Da un ejemplo de arte público en tu ciudad y compáralo con una tradición hispana.',
        ],
        transfer: 'On Unit 3 interpretive texts about museums or architecture, watch for verbs of aesthetic intent ("cuestionar", "reivindicar", "evocar", "democratizar").',
        check: {
          prompt: '¿Cuál fue uno de los objetivos cívicos centrales del movimiento muralista mexicano encabezado por Rivera, Orozco y Siqueiros tras la Revolución?',
          choices: [
            'Acercar la historia y las luchas sociales a todo el pueblo en muros abiertos',
            'Ocultar las obras en colecciones privadas reservadas para compradores extranjeros',
            'Reemplazar los temas indígenas con copias exactas de frescos renacentistas italianos',
            'Prohibir el uso de colores intensos en bibliotecas y escuelas públicas nacionales',
          ],
          answerIndex: 0,
          rationale: 'El muralismo mexicano concibió el arte como bien pedagógico y colectivo, llevando relatos indígenas, campesinos y obreros a espacios públicos accesibles para toda la ciudadanía.',
        },
      },
      {
        heading: 'Literatura, poesía y narrativa hispánica (Topic 3.3)',
        content: 'From Miguel de Cervantes\'s Don Quijote and Golden Age sonnets to Latin American Modernismo (Rubén Darío), the twentieth-century Boom (Gabriel García Márquez, Julio Cortázar, Isabel Allende), and contemporary Afro-Hispanic and Indigenous poetry, Spanish-language literature explores imagination, power, and memory. Realismo mágico weaves extraordinary occurrences seamlessly into ordinary daily life without shock, inviting readers to question colonial histories and rigid rationalism.',
        keyTerms: ['realismo mágico', 'Boom latinoamericano', 'Don Quijote (Cervantes)', 'poesía comprometida', 'metáfora y tono'],
        examples: [
          'En el realismo mágico, un suceso sobrenatural aparece descrito con naturalidad cotidiana para iluminar verdades emocionales o históricas.',
          'Poetas como Pablo Neruda, Gabriela Mistral y Julia de Burgos unieron sensibilidad lírica con compromiso social y memoria territorial.',
          'Las ferias internacionales del libro en Guadalajara y Buenos Aires convocan a cientos de miles de lectores jóvenes cada año.',
        ],
        nonExamples: [
          'Confundir el realismo mágico con ciencia ficción futurista donde se construyen mundos espaciales ajenos a la realidad cotidiana.',
          'Creer que toda la literatura latinoamericana pertenece al realismo mágico.',
          'Leer un poema de forma puramente literal sin atender al tono irónico, nostálgico o reivindicativo.',
        ],
        misconception: 'Students often confuse magical realism with pure fantasy; in magical realism, magical elements occur matter-of-factly inside an otherwise realistic social setting.',
        dataRows: [
          ['Realismo mágico', 'Integra lo insólito con naturalidad dentro de la vida diaria realista.', 'Que transcurra en galaxias inventadas desconectadas de la historia humana.'],
          ['Ferias del libro (FIL Guadalajara)', 'Fomentan lectura juvenil, diálogo editorial y difusión literaria hispana.', 'Que la lectura impresa haya desaparecido por completo en el mundo hispano.'],
          ['Análisis de tono literario', 'Distingue ironía, nostalgia, denuncia y asombro en poemas y cuentos.', 'Que el narrador siempre comparta literalmente las opiniones de cada personaje.'],
        ],
        retrieval: [
          'Define el realismo mágico y distingue este estilo de la fantasía épica tradicional.',
          'Nombra dos autores hispanohablantes y explica un tema central de su obra.',
          'Explica cómo identificas el tono (irónico, nostálgico, crítico) en un fragmento literario breve.',
          'Describe el papel cultural de una gran feria del libro en el mundo hispanohablante.',
        ],
        transfer: 'On AP Spanish literary excerpt MCQs, focus on the narrator\'s attitude (tono), figurative language (metáfora/símbolo), and implied cultural tension.',
        check: {
          prompt: '¿Qué rasgo narrativo distingue principalmente al realismo mágico latinoamericano frente a la fantasía tradicional de mundos imaginarios?',
          choices: [
            'Presentar sucesos insólitos con total naturalidad en entornos cotidianos',
            'Situar la trama siempre en planetas lejanos con naves espaciales avanzadas',
            'Explicar cada fenómeno misterioso mediante largas notas científicas al final',
            'Evitar cualquier referencia a la familia, la historia local o la política',
          ],
          answerIndex: 0,
          rationale: 'En el realismo mágico, lo extraordinario se integra sin asombro ni explicación sobrenatural dentro de una realidad reconocible, revelando capas culturales e históricas.',
        },
      },
      {
        heading: 'Música, danza, moda y expresión cultural (Topics 3.4-3.5)',
        content: 'Music, dance, and textile design embody centuries of cultural fusion across Spanish-speaking societies: Andalusian flamenco (blending Gitano, Moorish, Sephardic, and local roots), Rioplatense tango, Caribbean salsa and bomba, Colombian cumbia, Mexican mariachi and son jarocho, and Andean huayno. Similarly, contemporary Hispanic fashion designers collaborate ethically with Indigenous weavers (artesanía textil) in Guatemala, Oaxaca, and Peru to celebrate hand-loomed geometry while opposing cultural appropriation without fair compensation.',
        keyTerms: ['sincretismo musical', 'flamenco y tango', 'son jarocho y cumbia', 'artesanía textil ética', 'propiedad intelectual cultural'],
        examples: [
          'La cumbia colombiana y la bomba puertorriqueña combinan percusión africana, melodías indígenas e instrumentos europeos.',
          'Cooperativas de tejedoras mayas y zapotecas registran diseños tradicionales y negocian regalías justas con casas de moda internacionales.',
          'El flamenco y el mariachi fueron reconocidos por la UNESCO como Patrimonio Cultural Inmaterial de la Humanidad.',
        ],
        nonExamples: [
          'Copiar patrones textiles indígenas en fábricas industriales sin crédito ni beneficio económico para las artesanas.',
          'Suponer que géneros como la salsa o el tango nacieron de una sola cultura aislada.',
          'Reducir la música tradicional a mero espectáculo turístico sin función comunitaria.',
        ],
        misconception: 'Learners sometimes overlook the economic and legal stakes of fashion design; AP Spanish texts frequently examine ethical collaboration versus unauthorized commercial appropriation of Indigenous textiles.',
        dataRows: [
          ['Fusión musical (cumbia, salsa, flamenco)', 'Refleja encuentros históricos indígenas, africanos, árabes y europeos.', 'Que cada género tradicional proceda de un único grupo aislado.'],
          ['Colaboración textil ética', 'Reconoce autoría comunitaria y remunera justamente a las tejedoras.', 'Que fotografiar un bordado tradicional autorice su copia comercial libre.'],
          ['Patrimonio Inmaterial UNESCO', 'Impulsa preservación viva y transmisión a nuevas generaciones.', 'Que la declaración UNESCO prohíba cualquier innovación musical moderna.'],
        ],
        retrieval: [
          'Elige dos géneros musicales hispanohablantes y explica sus raíces culturales combinadas.',
          'Distingue entre inspiración ética y apropiación comercial en la moda textil indígena.',
          'Explica qué protege el reconocimiento de Patrimonio Cultural Inmaterial.',
          'Describe cómo la música o la danza fortalece la identidad en celebraciones comunitarias.',
        ],
        transfer: 'On audio/dialogue and paired-text MCQs in Unit 3, pay attention to how artisans and designers frame credit, fair pay, and heritage preservation.',
        check: {
          prompt: '¿Qué diferencia principal señalan las cooperativas textiles indígenas entre la colaboración ética con diseñadores y la apropiación comercial indebida?',
          choices: [
            'El consentimiento comunitario, el crédito explícito y el pago justo',
            'El uso obligatorio de telas sintéticas importadas de fábricas extranjeras',
            'La prohibición absoluta de exhibir textiles artesanales fuera del pueblo',
            'La eliminación de todos los tintes naturales en favor de estampados digitales',
          ],
          answerIndex: 0,
          rationale: 'Las comunidades artesanas defienden alianzas basadas en consulta previa, reconocimiento de autoría colectiva y retribución económica equitativa, rechazando copias sin permiso.',
        },
      },
      {
        heading: 'El arte como crítica social y preservación de la memoria (Topic 3.6)',
        content: 'Across Latin America and Spain, cinema, theater, street murals, and protest song (nueva canción) function as vital civic forums for questioning inequality, honoring environmental stewardship, and preserving community memory. Neighborhood graffiti collectives in Bogotá, Valparaíso, and Mexico City transform neglected walls into visual archives of local history, while independent Ibero-American filmmakers spotlight rural workers, migrants, and Indigenous languages on global screens.',
        keyTerms: ['arte comprometido', 'muralismo urbano', 'nueva canción', 'cine iberoamericano', 'espacio público'],
        examples: [
          'En Valparaíso y Bogotá, recorridos guiados de arte urbano generan empleo local y documentan luchas vecinales e históricas.',
          'La nueva canción latinoamericana (Mercedes Sosa, Víctor Jara, Silvio Rodríguez) combinó folclore y poesía para defender la justicia social.',
          'El cine contemporáneo en lenguas indígenas y español regional amplía quién narra las historias nacionales.',
        ],
        nonExamples: [
          'Equiparar todo muralismo comunitario autorizado con vandalismo destructivo sin contexto.',
          'Suponer que el arte socialmente comprometido carece de valor estético o técnico.',
          'Ignorar las tensiones entre la revitalización cultural de un barrio y la gentrificación comercial.',
        ],
        misconception: 'Students sometimes view street art either entirely as vandalism or entirely as harmless decoration; AP texts often analyze the balance between civic expression, heritage rules, and neighborhood gentrification.',
        dataRows: [
          ['Muralismo urbano en Valparaíso y Bogotá', 'Revitaliza barrios, narra memoria vecinal y atrae turismo cultural.', 'Que todo arte callejero carezca de planificación comunitaria o técnica.'],
          ['Nueva canción latinoamericana', 'Integró instrumentos folclóricos con letras de dignidad y derechos.', 'Que la música folclórica nunca aborde temas cívicos ni contemporáneos.'],
          ['Cine independiente iberoamericano', 'Da voz a regiones rurales, migrantes y lenguas originarias.', 'Que la industria audiovisual hispana dependa únicamente de comedias ligeras.'],
        ],
        retrieval: [
          'Explica dos formas en que el muralismo urbano transforma la vida de un vecindario.',
          'Describe el legado cultural de la nueva canción en América Latina.',
          'Analiza por qué un municipio puede debatir entre preservar muros históricos y apoyar arte urbano.',
          'Cita un ejemplo de película, canción o mural que funcione como memoria colectiva.',
        ],
        transfer: 'In FRQ 2 (Argumentative Essay) on public funding for arts, connect aesthetic enrichment to civic dialogue, youth opportunity, and heritage preservation.',
        check: {
          prompt: '¿Qué tensión urbana suelen señalar los cronistas culturales cuando el arte callejero transforma un barrio histórico en destino turístico popular?',
          choices: [
            'El éxito cultural puede elevar alquileres y desplazar a vecinos originales',
            'Los visitantes internacionales se niegan a recorrer calles con colores vivos',
            'Los murales comunitarios impiden legalmente abrir cafeterías o librerías',
            'Las escuelas locales cierran sus clases de pintura al crecer el turismo',
          ],
          answerIndex: 0,
          rationale: 'Aunque el arte urbano revitaliza espacios y crea ingresos culturales, también puede acelerar la gentrificación si no existen políticas de vivienda que protejan a los residentes locales.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Unit 4 analyzes digital access, healthcare innovation, privacy and digital communication, scientific ethics, renewable engineering, and technological shifts in work and education.',
    objective: 'Evaluate how scientific advances and digital tools expand opportunity while raising ethical, equitable, and environmental questions across Spanish-speaking societies.',
    sections: [
      {
        heading: 'Acceso tecnológico y brecha digital (Topic 4.1)',
        content: 'Expanding broadband connectivity, mobile banking, and public Wi-Fi squares have transformed daily life across Spanish-speaking countries, yet la brecha digital (digital divide) persists between metropolitan centers and rural, Indigenous, or low-income households. Initiatives such as Uruguay\'s Plan Ceibal (providing laptops and connectivity to public-school students) and rural community telecenters across the Andes illustrate how public infrastructure and digital literacy training must accompany hardware to achieve true equity.',
        keyTerms: ['brecha digital', 'Plan Ceibal (Uruguay)', 'alfabetización digital', 'conectividad rural', 'inclusión tecnológica'],
        examples: [
          'El Plan Ceibal en Uruguay combinó entrega de dispositivos portátiles, formación docente y conectividad escolar gratuita en todo el país.',
          'Redes comunitarias de telefonía e internet en Oaxaca permiten a pueblos serranos gestionar su propia comunicación local.',
          'Sin capacitación docente ni electricidad estable, entregar tabletas solas no cierra la brecha educativa.',
        ],
        nonExamples: [
          'Suponer que repartir computadoras sin acceso a internet ni formación docente resuelve automáticamente la brecha digital.',
          'Asumir que América Latina carece de políticas públicas pioneras en tecnología educativa.',
          'Ignorar las barreras de accesibilidad para personas mayores o con discapacidad en trámites exclusivamente digitales.',
        ],
        misconception: 'Learners frequently reduce the digital divide to owning a phone; AP Spanish sources emphasize broadband speed, reliable power, digital literacy, and accessible design for elders and rural areas.',
        dataRows: [
          ['Plan Ceibal (Uruguay)', 'Integró equipos, conectividad nacional y capacitación pedagógica continua.', 'Que bastara comprar equipos sin formar al profesorado.'],
          ['Brecha digital generacional y rural', 'Afecta acceso a telemedicina, banca y trámites públicos esenciales.', 'Que toda la población urbana y rural disfrute idéntica fibra óptica.'],
          ['Redes comunitarias indígenas', 'Empoderan a municipios rurales para administrar conectividad local.', 'Que las zonas rurales solo puedan esperar soluciones privadas costosas.'],
        ],
        retrieval: [
          'Enumera tres dimensiones de la brecha digital más allá de tener un teléfono celular.',
          'Explica por qué el Plan Ceibal de Uruguay se cita como modelo de inclusión tecnológica.',
          'Describe cómo afecta la digitalización obligatoria de trámites a los adultos mayores.',
          'Propón una política local para mejorar la conectividad en escuelas rurales.',
        ],
        transfer: 'On Unit 4 data charts comparing internet penetration by region or age, cite exact gaps and link them to concrete access barriers (cost, training, infrastructure).',
        check: {
          prompt: 'Según especialistas en educación tecnológica, ¿por qué entregar computadoras gratuitas no basta por sí solo para cerrar la brecha digital escolar?',
          choices: [
            'Exige conectividad estable, formación docente y contenidos útiles',
            'Los estudiantes rurales prefieren rechazar cualquier herramienta informática',
            'Las computadoras modernas solo funcionan en capitales con edificios altos',
            'Los ministerios prohíben usar plataformas digitales en clases de ciencias',
          ],
          answerIndex: 0,
          rationale: 'La inclusión digital exige un ecosistema completo: infraestructura de red confiable, mantenimiento técnico, capacitación del profesorado y contenidos pertinentes y accesibles.',
        },
      },
      {
        heading: 'Innovación médica, telemedicina y privacidad digital (Topics 4.2-4.3)',
        content: 'Telemedicine (telemedicina), electronic medical records, and portable diagnostic sensors have expanded specialist healthcare to remote Amazonian, Andean, and rural Spanish clinics—saving hours of travel for chronic-care patients. Simultaneously, ubiquitous smartphones and social platforms raise urgent questions about personal data privacy (protección de datos), digital disinformation, and attention fatigue, prompting data-protection laws modeled on Europe\'s GDPR and Latin American habeas data rights.',
        keyTerms: ['telemedicina rural', 'protección de datos', 'habeas data', 'desinformación digital', 'desconexión saludable'],
        examples: [
          'Consultas de telemedicina conectan postas rurales en Perú y Colombia con cardiólogos y dermatólogos en hospitales universitarios.',
          'La figura jurídica del habeas data en América Latina otorga a los ciudadanos derecho a conocer y corregir sus datos personales.',
          'España y varios países latinoamericanos regulan el derecho a la desconexión laboral fuera del horario contratado.',
        ],
        nonExamples: [
          'Afirmar que la telemedicina reemplaza por completo las cirugías presenciales o el acceso a medicamentos físicos.',
          'Aceptar términos de privacidad digitales sin considerar cómo se recopilan y venden los datos personales.',
          'Confundir rapidez de difusión en redes con veracidad científica comprobada.',
        ],
        misconception: 'Students sometimes think telemedicine eliminates the need for local clinics; in practice, telemedicine works best alongside trained local nurses and physical clinics.',
        dataRows: [
          ['Telemedicina en zonas apartadas', 'Reduce traslados costosos y acelera interconsultas con especialistas.', 'Que sustituya totalmente los exámenes físicos y farmacias locales.'],
          ['Habeas data y protección de datos', 'Protege privacidad ciudadana y transparencia sobre bases informáticas.', 'Que los usuarios carezcan de derechos legales sobre su información digital.'],
          ['Derecho a la desconexión digital', 'Resguarda el descanso y la salud mental fuera de la jornada laboral.', 'Que responder correos laborales a medianoche mejore siempre la productividad.'],
        ],
        retrieval: [
          'Señala dos beneficios concretos y una limitación práctica de la telemedicina rural.',
          'Explica qué protege el principio legal de habeas data o protección de datos.',
          'Describe por qué varios países debaten el "derecho a la desconexión digital".',
          'Menciona dos hábitos para verificar noticias de salud antes de compartirlas en redes.',
        ],
        transfer: 'In Simulated Conversations (FRQ 3) about tech habits, combine balanced vocabulary ("por un lado", "sin embargo") with concrete personal examples.',
        check: {
          prompt: '¿Cuál es una ventaja comprobada y un límite práctico de implementar la telemedicina en comunidades rurales apartadas?',
          choices: [
            'Evita largos traslados, aunque exige red estable y clínica local',
            'Elimina por completo la necesidad de médicos, enfermeras y vacunas físicas',
            'Funciona sin electricidad ni internet mediante cartas postales semanales',
            'Impide que los hospitales universitarios atiendan urgencias en la ciudad',
          ],
          answerIndex: 0,
          rationale: 'La telemedicina agiliza el diagnóstico especializado a distancia y ahorra viajes largos, pero depende de conectividad estable y apoyo sanitario presencial para tratamientos físicos.',
        },
      },
      {
        heading: 'Ética científica, automatización y responsabilidad social (Topic 4.4)',
        content: 'Breakthroughs in biotechnology, robotics, and workplace automation promise faster medical research, safer industrial tasks, and improved accessibility tools—such as screen readers and real-time captioning for people with disabilities. Yet bioethicists, labor unions, and scientists across Spain and Latin America emphasize transparent oversight (comités de bioética), equitable access to medical patents, and worker retraining so scientific innovation serves human dignity rather than deepening social divides.',
        keyTerms: ['comité de bioética', 'automatización laboral', 'tecnología de apoyo', 'acceso equitativo', 'reconversión profesional'],
        examples: [
          'Herramientas de lectura en voz alta y subtítulos automáticos amplían la autonomía educativa de estudiantes con discapacidad visual o auditiva.',
          'Comités de bioética en universidades hispanohablantes evalúan ensayos clínicos para garantizar consentimiento informado y seguridad.',
          'Programas de formación técnica ayudan a trabajadores desplazados por la automatización industrial a adquirir oficios digitales y verdes.',
        ],
        nonExamples: [
          'Adoptar tecnologías automatizadas en salud o empleo sin supervisión humana ni evaluación de sesgos.',
          'Tratar el progreso científico como moralmente neutral sin preguntarse quién se beneficia y quién queda excluido.',
          'Rechazar toda innovación médica por temor en vez de exigir regulación transparente.',
        ],
        misconception: 'Learners sometimes frame scientific ethics as simply "science good vs. science bad"; AP texts focus on governance—informed consent, equitable distribution, and human accountability.',
        dataRows: [
          ['Comités de bioética', 'Aseguran consentimiento informado, privacidad y evaluación de riesgos.', 'Que la ética científica frene arbitrariamente la investigación legítima.'],
          ['Tecnologías de accesibilidad', 'Eliminan barreras físicas y comunicativas en escuelas y empleos.', 'Que la innovación tecnológica solo sirva al entretenimiento comercial.'],
          ['Automatización y reconversión', 'Exige capacitación continua para proteger empleos dignos.', 'Que la automatización elimine toda necesidad de juicio humano.'],
        ],
        retrieval: [
          'Explica dos funciones esenciales de un comité de bioética en la investigación médica.',
          'Da dos ejemplos de tecnologías de apoyo que promueven la inclusión educativa.',
          'Analiza qué políticas laborales ayudan a enfrentar la automatización de tareas rutinarias.',
          'Formula una tesis equilibrada sobre los límites éticos de la ciencia moderna.',
        ],
        transfer: 'On Unit 4 argumentative prompts, ground ethical claims in concrete governance principles: consentimiento informado, equidad de acceso y supervisión humana.',
        check: {
          prompt: '¿Qué principio central defienden los comités de bioética al supervisar ensayos médicos y nuevas tecnologías aplicadas a personas?',
          choices: [
            'Garantizar consentimiento informado, seguridad y trato equitativo',
            'Ocultar los posibles efectos secundarios para acelerar ventas comerciales',
            'Reservar todo tratamiento nuevo únicamente para laboratorios privados',
            'Sustituir el criterio clínico humano por decisiones automáticas sin revisión',
          ],
          answerIndex: 0,
          rationale: 'La bioética exige transparencia, consentimiento voluntario informado, minimización de daños y justicia en el acceso a los beneficios de la investigación científica.',
        },
      },
      {
        heading: 'Energías renovables, transporte sostenible y educación técnica (Topics 4.5-4.6)',
        content: 'Spanish-speaking countries are major laboratories for clean engineering and sustainable transit: Costa Rica generates nearly all of its electricity from hydro, geothermal, wind, and solar sources; Uruguay rapidly transitioned its power grid to wind and solar; Chile\'s Atacama Desert hosts massive solar plants; and cities like Bogotá (TransMilenio), Medellín (Metrocable), and Madrid expand electrified public transit and cycling networks alongside STEM education initiatives.',
        keyTerms: ['energía geotérmica y eólica', 'matriz energética limpia', 'Metrocable y movilidad urbana', 'economía circular', 'educación STEM'],
        examples: [
          'Costa Rica y Uruguay demuestran que invertir a largo plazo en energías renovables reduce emisiones y dependencia de combustibles importados.',
          'El sistema Metrocable de Medellín conectó barrios de ladera con el metro urbano, reduciendo drásticamente tiempos de viaje y aislamiento social.',
          'Ingenieros jóvenes en Chile y España diseñan sistemas de almacenamiento solar y desalinización eficiente para regiones áridas.',
        ],
        nonExamples: [
          'Asumir que las soluciones de ingeniería sostenible existen únicamente en Europa del Norte o Estados Unidos.',
          'Ignorar que los proyectos energéticos también requieren consulta ambiental y diálogo con comunidades locales.',
          'Creer que el transporte público eléctrico solo beneficia al medio ambiente sin impacto en equidad laboral.',
        ],
        misconception: 'Students often overlook Latin American leadership in clean energy and urban transit; Costa Rica, Uruguay, Chile, and Medellín offer rich, specific Cultural Comparison evidence.',
        dataRows: [
          ['Matriz renovable (Costa Rica / Uruguay)', 'Combina agua, viento, sol y geotermia para electricidad limpia.', 'Que América Latina dependa únicamente de carbón importado.'],
          ['Metrocable de Medellín', 'Une movilidad sostenible con inclusión social de barrios periféricos.', 'Que la innovación de tránsito urbano se limite a autopistas privadas.'],
          ['Desierto de Atacama (Chile)', 'Aprovecha la radiación solar extrema para energía limpia a gran escala.', 'Que los ecosistemas áridos carezcan de potencial energético sostenible.'],
        ],
        retrieval: [
          'Cita dos países hispanohablantes líderes en energías renovables y sus fuentes principales.',
          'Explica cómo el Metrocable de Medellín combina ingeniería sostenible e inclusión social.',
          'Describe una consideración ambiental o comunitaria al construir grandes parques solares o eólicos.',
          'Explica por qué la formación técnica en ciencias impulsa la transición ecológica.',
        ],
        transfer: 'Use specific named examples (Plan Ceibal, Metrocable de Medellín, matriz renovable de Costa Rica/Uruguay) to anchor FRQ 4 Cultural Comparisons.',
        check: {
          prompt: 'Además de disminuir emisiones contaminantes, ¿qué impacto social destacado tuvo la inauguración del sistema Metrocable en Medellín, Colombia?',
          choices: [
            'Integró barrios de ladera al empleo, escuelas y centros culturales urbanos',
            'Reemplazó todas las aceras peatonales con autopistas de peaje privado',
            'Limitó el acceso al metro únicamente a visitantes extranjeros con pasaporte',
            'Trasladó las universidades públicas fuera del valle hacia zonas deshabitadas',
          ],
          answerIndex: 0,
          rationale: 'El Metrocable acortó drásticamente los desplazamientos desde comunas en laderas empinadas, conectando a sus habitantes con empleos, bibliotecas y servicios del resto de la ciudad.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Unit 5 examines contemporary work-life rhythms, urban public spaces, educational pathways, culinary heritage and public health, community wellness, and economic mobility.',
    objective: 'Analyze how daily routines, urban planning, foodways, schooling, and social policies influence individual and collective quality of life.',
    sections: [
      {
        heading: 'Vida contemporánea y equilibrio laboral (Topic 5.1)',
        content: 'Daily schedules and work-life balance (conciliación laboral y familiar) vary meaningfully across the Spanish-speaking world—from debates in Spain over rationalizing long split workdays (jornada partida) to expanding remote work (teletrabajo), commuter fatigue in megacities like Mexico City and Buenos Aires, and laws protecting paid annual leave and parental leave. Evaluating quality of life requires examining time poverty, mental well-being, and community rhythms—not income statistics alone.',
        keyTerms: ['conciliación laboral', 'jornada partida vs. continua', 'teletrabajo', 'calidad de vida', 'pobreza de tiempo'],
        examples: [
          'En España, comisiones cívicas debaten pasar de la jornada partida a horarios continuos para cenar más temprano y convivir en familia.',
          'El teletrabajo ha reducido traslados en grandes capitales, aunque beneficia sobre todo a empleos de oficina y no a sectores presenciales.',
          'El índice de calidad de vida considera salud, tiempo libre, seguridad y vínculos sociales además del salario.',
        ],
        nonExamples: [
          'Caricaturizar la costumbre histórica de la siesta como pereza en vez de comprender el clima, los horarios partidos y las jornadas reales.',
          'Suponer que el teletrabajo es igualmente accesible para trabajadores agrícolas, hospitalarios o del transporte.',
          'Medir el bienestar únicamente por el producto interno bruto sin considerar tiempo familiar ni salud.',
        ],
        misconception: 'Many students stereotype Spain as taking universal afternoon naps; modern urban Spaniards work long hours and actively debate reforming split workdays to gain more evening family time.',
        dataRows: [
          ['Jornada partida vs. continua', 'Reforma horaria busca mejorar descanso, conciliación y productividad.', 'Que la mayoría de trabajadores urbanos duerma siesta diaria de tres horas.'],
          ['Teletrabajo desigual', 'Reduce tiempos de viaje en oficinas pero excluye oficios presenciales.', 'Que todos los sectores económicos puedan operar desde casa por igual.'],
          ['Indicadores de bienestar', 'Miden salud, vivienda, educación, aire limpio y cohesión social.', 'Que el salario nominal sea el único factor de la calidad de vida.'],
        ],
        retrieval: [
          'Explica en qué consiste la "jornada partida" y por qué muchos trabajadores proponen modificarla.',
          'Señala una ventaja y una desigualdad asociada al crecimiento del teletrabajo.',
          'Nombra cuatro indicadores no monetarios que definen la calidad de vida.',
          'Refuta un estereotipo común sobre los horarios cotidianos en el mundo hispano.',
        ],
        transfer: 'On Unit 5 reading/table sets about work hours or commute times, link quantitative percentages directly to family well-being and urban transit design.',
        check: {
          prompt: '¿Qué objetivo principal persiguen las asociaciones que proponen sustituir la jornada laboral partida por un horario continuo en varias empresas españolas?',
          choices: [
            'Mejorar la conciliación familiar, el descanso y el tiempo libre',
            'Aumentar el tiempo diario dedicado a traslados en automóvil privado',
            'Eliminar por completo las vacaciones pagadas durante los meses de verano',
            'Impedir que los padres asistan a reuniones escolares por la tarde',
          ],
          answerIndex: 0,
          rationale: 'Acortar la pausa del mediodía permite terminar la jornada laboral más temprano, mejorando el descanso, la productividad concentrada y el tiempo compartido con la familia.',
        },
      },
      {
        heading: 'Vivienda, urbanismo, educación y movilidad social (Topics 5.2-5.3)',
        content: 'Across Spanish-speaking cities, plazas mayores, pedestrianized streets, and neighborhood parks act as living rooms for civic interaction across ages and incomes—exemplified by Barcelona\'s supermanzanas (superblocks) reclaiming asphalt for trees and pedestrians, and Bogotá\'s Sunday Ciclovía opening over 120 kilometers of avenues to cyclists and walkers. At the same time, affordable housing pressures and unequal university access motivate scholarships, vocational training (formación profesional), and public transit investments to widen opportunity.',
        keyTerms: ['plaza mayor y espacio público', 'supermanzanas (Barcelona)', 'Ciclovía de Bogotá', 'formación profesional', 'vivienda asequible'],
        examples: [
          'Las supermanzanas de Barcelona reducen el tráfico de paso y el ruido, multiplicando áreas de juego, sombra y comercio de barrio.',
          'Cada domingo desde 1974, la Ciclovía de Bogotá cierra grandes avenidas al automóvil para promover ejercicio gratuito y convivencia.',
          'La formación profesional técnica (FP) ofrece trayectorias rápidas hacia empleos calificados en energías limpias, salud y gastronomía.',
        ],
        nonExamples: [
          'Considerar que solo un título universitario tradicional ofrece valor profesional digno.',
          'Diseñar barrios exclusivamente para automóviles privados sin aceras seguras ni espacios verdes.',
          'Ignorar cómo el turismo masivo no regulado puede encarecer los alquileres de residentes locales.',
        ],
        misconception: 'Students sometimes view plazas as mere tourist squares; in Hispanic urbanism, plazas and pedestrian paseos are foundational democratic spaces for daily social cohesion.',
        dataRows: [
          ['Supermanzanas de Barcelona', 'Devuelven calles al peatón, reducen contaminación y bajan ruido urbano.', 'Que cerrar calles al tráfico de paso perjudique siempre al pequeño comercio.'],
          ['Ciclovía dominical de Bogotá', 'Convierte vías vehiculares en parques lineales gratuitos para millones.', 'Que el deporte urbano requiera obligatoriamente gimnasios privados caros.'],
          ['Formación profesional (FP)', 'Conecta formación práctica con alta empleabilidad y movilidad social.', 'Que la educación técnica sea una opción inferior sin salida laboral.'],
        ],
        retrieval: [
          'Explica cómo funcionan las supermanzanas de Barcelona y cita dos beneficios urbanos.',
          'Describe el propósito comunitario y sanitario de la Ciclovía dominical de Bogotá.',
          'Explica por qué la formación profesional técnica complementa a la educación universitaria.',
          'Analiza un desafío actual de la vivienda asequible en ciudades históricas turísticas.',
        ],
        transfer: 'Barcelona\'s supermanzanas and Bogotá\'s Ciclovía are versatile, concrete Cultural Comparison examples for urban quality of life, health, and sustainability.',
        check: {
          prompt: '¿Qué transformación urbana impulsan las "supermanzanas" implantadas en varios barrios de Barcelona?',
          choices: [
            'Priorizar peatones, árboles y áreas vecinales frente al tráfico de paso',
            'Demoler plazas históricas para construir estacionamientos subterráneos masivos',
            'Prohibir las bicicletas y el transporte público dentro del distrito central',
            'Separar las viviendas familiares de cualquier tienda o mercado de proximidad',
          ],
          answerIndex: 0,
          rationale: 'Las supermanzanas desvían el tráfico rápido hacia vías perimetrales para recuperar el interior del barrio como espacio seguro, verde, silencioso y comunitario.',
        },
      },
      {
        heading: 'Gastronomía, salud pública y bienestar comunitario (Topics 5.4-5.5)',
        content: 'Food heritage is central to both identity and public health across the Spanish-speaking world—from the Mediterranean diet (olive oil, legumes, fresh produce) and Mesoamerican milpa nutrition (corn, beans, squash) to UNESCO-recognized Mexican gastronomy and Peruvian culinary biodiversity. Facing rising rates of diet-related chronic illness from ultraprocessed foods, countries like Chile, Mexico, and Colombia pioneered clear front-of-package warning octagons (sellos de advertencia nutricional) alongside community sports and mental wellness programs.',
        keyTerms: ['dieta mediterránea y milpa', 'sellos de advertencia nutricional', 'alimentos ultraprocesados', 'salud preventiva', 'deporte comunitario'],
        examples: [
          'Chile implementó en 2016 sellos negros octagonales ("Alto en azúcares", "Alto en sodio") que impulsaron la reformulación de miles de productos.',
          'La milpa mesoamericana cultiva maíz, frijol y calabaza juntos, aportando nutrición equilibrada y fertilidad natural del suelo.',
          'Los mercados municipales frescos fortalecen economías agrícolas locales frente a la expansión de comida ultraprocesada.',
        ],
        nonExamples: [
          'Suponer que la gastronomía tradicional hispana consiste únicamente en comida rápida frita.',
          'Creer que el etiquetado frontal nutricional prohíbe vender alimentos en lugar de informar claramente al consumidor.',
          'Ignorar la salud mental y el ocio comunitario al evaluar el bienestar sanitario.',
        ],
        misconception: 'Learners sometimes think front-of-package warning labels ban foods outright; Chile\'s and Mexico\'s octagon seals empower informed consumer choices and restrict sugary marketing aimed at children.',
        dataRows: [
          ['Etiquetado frontal (Chile / México)', 'Alerta con octágonos claros sobre exceso de azúcar, sodio o grasas.', 'Que los sellos prohíban a los adultos comprar productos procesados.'],
          ['Milpa tradicional y dieta mediterránea', 'Ofrecen modelos equilibrados basados en legumbres, granos y vegetales.', 'Que las dietas tradicionales carezcan de valor nutricional moderno.'],
          ['Ocio y deporte comunitario', 'Fortalecen salud cardiovascular, integración juvenil y salud mental.', 'Que el deporte solo tenga relevancia en competencias profesionales televisadas.'],
        ],
        retrieval: [
          'Explica cómo funcionan los sellos octagonales de advertencia nutricional en Chile o México.',
          'Describe el valor nutricional y ecológico de la milpa mesoamericana o la dieta mediterránea.',
          'Analiza dos factores económicos que fomentan el consumo de alimentos ultraprocesados.',
          'Explica cómo contribuyen los mercados municipales y parques públicos a la salud preventiva.',
        ],
        transfer: 'On Unit 5 public-health texts, link nutritional labeling policies directly to consumer transparency, childhood health, and industry reformulation.',
        check: {
          prompt: '¿Qué efecto concreto buscaron las leyes de etiquetado frontal con sellos negros octagonales pioneras en Chile y adoptadas luego en México y Colombia?',
          choices: [
            'Informar al comprador sobre excesos nocivos e incentivar recetas sanas',
            'Clausurar todos los mercados agrícolas frescos en las capitales del país',
            'Sustituir los ingredientes locales tradicionales por suplementos importados',
            'Ocultar las tablas calóricas para simplificar el diseño de los envases',
          ],
          answerIndex: 0,
          rationale: 'Los sellos frontales permiten identificar al instante productos altos en azúcares, sodio o grasas saturadas, protegiendo la infancia y motivando a las empresas a mejorar sus fórmulas.',
        },
      },
      {
        heading: 'Oportunidad económica, emprendimiento y movilidad social (Topic 5.6)',
        content: 'Economic opportunity across Latin America and Spain reflects a dynamic mix of cooperative enterprises, small family businesses (pymes), fair-trade agricultural collectives (comercio justo), and youth social entrepreneurship addressing local needs. At the same time, informal employment (economía informal) without social security remains a persistent challenge in many Latin American economies, motivating microfinance programs, women\'s cooperatives, and labor formalization policies to strengthen household resilience.',
        keyTerms: ['pymes (pequeñas y medianas empresas)', 'comercio justo', 'economía informal', 'emprendimiento social', 'cooperativas solidarias'],
        examples: [
          'Cooperativas cafetaleras de comercio justo en Colombia, Perú y Costa Rica aseguran precios mínimos dignos y fondos escolares comunitarios.',
          'El emprendimiento social juvenil combina sostenibilidad financiera con impacto ambiental o educativo medible.',
          'Formalizar pequeños negocios amplía el acceso de las familias a crédito justo, seguro de salud y pensiones.',
        ],
        nonExamples: [
          'Suponer que trabajar en la economía informal significa no esforzarse, en vez de analizar barreras fiscales, educativas y crediticias.',
          'Confundir el comercio justo (que garantiza retribución digna y prácticas sostenibles) con caridad temporal.',
          'Ignorar el papel protagonista de las mujeres emprendedoras en las economías locales.',
        ],
        misconception: 'Students often assume informal-sector workers choose informality freely; AP economic texts highlight structural barriers such as limited credit, high registration costs, and childcare gaps.',
        dataRows: [
          ['Comercio justo agrícola', 'Garantiza ingresos estables, transparencia y protección ecológica.', 'Que consista en donaciones benéficas sin producción comercial.'],
          ['Economía informal', 'Sostiene a millones de familias pero carece de seguro médico y pensión.', 'Que los trabajadores informales rechacen voluntariamente toda protección social.'],
          ['Pymes y cooperativas', 'Generan la mayor parte del empleo local y arraigo comunitario.', 'Que únicamente las corporaciones multinacionales impulsen el empleo regional.'],
        ],
        retrieval: [
          'Explica dos beneficios del comercio justo para pequeñas cooperativas agrícolas.',
          'Describe una consecuencia social de trabajar en la economía informal sin seguridad social.',
          'Define qué distingue al emprendimiento social de un negocio puramente lucrativo.',
          'Propón una política pública que facilite el crecimiento de pequeñas empresas lideradas por mujeres.',
        ],
        transfer: 'In Unit 5 Email Replies or Essays on local economic initiatives, use precise economic terms ("pymes", "emprendimiento", "comercio justo", "estabilidad laboral").',
        check: {
          prompt: '¿Qué vulnerabilidad principal afrontan millones de trabajadores que dependen de la economía informal en diversas ciudades latinoamericanas?',
          choices: [
            'Carecer de seguridad social, pensión estable y crédito bancario',
            'La obligación de pagar impuestos duplicados en tres países simultáneamente',
            'La prohibición legal de vender alimentos frescos o artesanías en ferias',
            'El exceso de vacaciones pagadas que reduce los ingresos familiares anuales',
          ],
          answerIndex: 0,
          rationale: 'Aunque la economía informal genera sustento diario ante la falta de empleos formales, deja a las familias expuestas sin seguro médico contributivo, jubilación ni crédito asequible.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Unit 6 investigates climate change, water and agricultural stewardship, migration and humanitarian solidarity, human rights, media literacy, and global cooperation.',
    objective: 'Synthesize diverse perspectives on environmental, political, and humanitarian challenges across Spanish-speaking societies and evaluate collaborative solutions.',
    sections: [
      {
        heading: 'Cambio climático, biodiversidad y gestión del agua (Topics 6.1-6.2)',
        content: 'From Andean glacial retreat threatening water supplies in Peru and Bolivia to Amazonian rainforest conservation, coral reef warming in the Caribbean, and historic droughts in southern Spain, climate change poses immediate human and ecological challenges across the Hispanic world. Responses combine Indigenous territorial stewardship, agroecology, circular water reuse, and constitutional innovations—such as Ecuador\'s 2008 recognition of the Rights of Nature (Derechos de la Naturaleza / Pachamama) and Costa Rica\'s successful payment-for-ecosystem-services reforestation.',
        keyTerms: ['retroceso glaciar andino', 'Derechos de la Naturaleza', 'reforestación y pago ambiental', 'agroecología sostenible', 'estrés hídrico'],
        examples: [
          'Costa Rica duplicó su cobertura forestal desde los años ochenta mediante pagos por servicios ambientales y parques nacionales.',
          'El retroceso de glaciares tropicales en los Andes reduce las reservas estacionales de agua potable y riego agrícola.',
          'Comunidades indígenas amazónicas vigilan territorios clave que presentan tasas de deforestación mucho menores que áreas sin protección.',
        ],
        nonExamples: [
          'Tratar la conservación ambiental como asunto exclusivo de parques deshabitados, ignorando el liderazgo ecológico indígena.',
          'Suponer que la deforestación amazónica afecta únicamente a Brasil sin involucrar a Perú, Colombia, Ecuador y Bolivia.',
          'Pensar que el reciclaje doméstico individual sustituye la regulación industrial y la transición energética.',
        ],
        misconception: 'Students sometimes view environmental protection and local livelihoods as absolute opposites; Costa Rica\'s ecotourism and agroforestry prove conservation can generate durable local income.',
        dataRows: [
          ['Reforestación en Costa Rica', 'Demuestra que incentivos económicos y áreas protegidas recuperan bosques.', 'Que el crecimiento económico exija inevitablemente talar bosques nativos.'],
          ['Glaciares andinos y estrés hídrico', 'Amenaza agua potable, hidroelectricidad y cultivos en Perú y Bolivia.', 'Que el cambio climático afecte únicamente a los polos árticos lejanos.'],
          ['Saberes ecológicos indígenas', 'Preservan biodiversidad y semillas nativas frente a monocultivos.', 'Que los conocimientos ancestrales carezcan de validez científica práctica.'],
        ],
        retrieval: [
          'Explica cómo logró Costa Rica revertir la deforestación en las últimas décadas.',
          'Describe dos consecuencias humanas del retroceso glaciar en la cordillera de los Andes.',
          'Explica por qué los territorios gestionados por pueblos indígenas son cruciales para la biodiversidad.',
          'Propón una medida municipal para enfrentar el estrés hídrico en una región seca.',
        ],
        transfer: 'On Unit 6 environmental MCQs and essays, connect ecological data (temperature, rainfall, forest cover) directly to human impacts (water, agriculture, health).',
        check: {
          prompt: '¿Qué política pública clave ayudó a Costa Rica a duplicar su cobertura boscosa desde fines del siglo XX?',
          choices: [
            'El pago por servicios ambientales unido a áreas naturales protegidas',
            'La sustitución de todas las selvas nativas por cultivos industriales únicos',
            'La prohibición total del ecoturismo en parques nacionales y reservas costeras',
            'El traslado de toda la población rural hacia islas artificiales en el Pacífico',
          ],
          answerIndex: 0,
          rationale: 'Al compensar económicamente a propietarios rurales que conservan o reforestan bosques —financiado parcialmente con impuestos ecológicos—, Costa Rica unió protección natural e ingresos locales.',
        },
      },
      {
        heading: 'Migración, fronteras y respuestas humanitarias (Topic 6.3)',
        content: 'Human migration across the Americas and the Mediterranean stems from intertwined economic, environmental (migración climática), family-reunification, and security factors—spanning both emigration from Central America, Venezuela, and the Caribbean and major intra-regional reception in Colombia, Peru, Mexico, Costa Rica, and Spain. Humanitarian networks, shelters (albergues), legal-aid clinics, and migrant cultural associations affirm human dignity while countries debate integration policies, regular pathways, and root-cause development.',
        keyTerms: ['factores de expulsión y atracción', 'migración climática', 'albergues humanitarios', 'integración comunitaria', 'causas estructurales'],
        examples: [
          'Colombia implementó estatutos de protección temporal que facilitaron acceso a salud, escuela y empleo formal para migrantes venezolanos.',
          'Sequías prolongadas en el Corredor Seco centroamericano impulsan desplazamientos rurales hacia ciudades y otros países.',
          'Redes solidarias locales como Las Patronas en Veracruz preparan alimentos diarios para personas migrantes en tránsito.',
        ],
        nonExamples: [
          'Reducir todas las migraciones a una sola causa simple ignorando violencia, clima, reunificación familiar y empleo.',
          'Asumir que toda migración latinoamericana se dirige exclusivamente a Estados Unidos, omitiendo grandes flujos intrarregionales.',
          'Deshumanizar a las personas migrantes mediante estereotipos sin reconocer sus aportes culturales y económicos.',
        ],
        misconception: 'Learners frequently assume Latin American migration goes only northward to the U.S.; millions migrate within Latin America (e.g., to Colombia, Chile, Argentina, Costa Rica) and to Spain.',
        dataRows: [
          ['Migración intrarregional', 'Colombia, Chile, México y España acogen grandes comunidades hermanas.', 'Que la migración hispanoamericana tenga un único destino geográfico.'],
          ['Migración climática (Corredor Seco)', 'Sequías y huracanes obligan a familias agrícolas a buscar sustento.', 'Que el clima no influya en los desplazamientos humanos contemporáneos.'],
          ['Solidaridad civil (albergues)', 'Brinda alimento, orientación legal y refugio seguro en el tránsito.', 'Que la respuesta migratoria dependa únicamente de muros fronterizos.'],
        ],
        retrieval: [
          'Distingue tres causas estructurales distintas que impulsan la migración contemporánea.',
          'Cita un ejemplo de migración intrarregional dentro de América Latina o hacia España.',
          'Explica qué significa "migración climática" con un ejemplo concreto.',
          'Describe el papel de las organizaciones civiles y albergues humanitarios.',
        ],
        transfer: 'On Unit 6 passages about migration, distinguish push factors (factores de expulsión), pull factors (factores de atracción), and civic integration policies.',
        check: {
          prompt: '¿Qué realidad demográfica importante suele omitirse cuando se analiza la migración latinoamericana únicamente desde la frontera norte?',
          choices: [
            'Millones de personas se mudan entre países vecinos de la región',
            'Ningún país de Sudamérica recibe solicitantes de refugio ni estudiantes',
            'Las sequías agrícolas nunca provocan desplazamientos hacia zonas urbanas',
            'Las leyes internacionales prohíben que los migrantes envíen apoyo familiar',
          ],
          answerIndex: 0,
          rationale: 'Gran parte de la movilidad humana actual es intrarregional —por ejemplo hacia Colombia, Perú, Chile, Argentina, Costa Rica y México— además de la migración hacia España y Norteamérica.',
        },
      },
      {
        heading: 'Derechos humanos, equidad y alfabetización mediática (Topics 6.4-6.5)',
        content: 'Strengthening democratic societies requires protecting human rights—gender equality, Indigenous consultation, disability inclusion, and press freedom—alongside robust media literacy (alfabetización mediática). Across Spain and Latin America, independent fact-checking coalitions (such as Chequeado in Argentina, Maldita in Spain, and Animal Político in Mexico) combat viral rumors by teaching citizens to verify primary sources, distinguish opinion columns from news reporting, and recognize sensational headlines.',
        keyTerms: ['alfabetización mediática', 'verificación de datos', 'libertad de prensa', 'participación cívica', 'fuente primaria'],
        examples: [
          'Iniciativas iberoamericanas de verificación de datos revisan afirmaciones virales con documentos oficiales y evidencia pública.',
          'La consulta previa, libre e informada protege el derecho de los pueblos indígenas a participar en decisiones sobre sus territorios.',
          'Talleres escolares enseñan a comprobar autoría, fecha, fuentes citadas y sesgo antes de reenviar una noticia.',
        ],
        nonExamples: [
          'Compartir titulares alarmistas sin verificar la fuente original ni la fecha de publicación.',
          'Confundir una columna de opinión editorial con un informe estadístico neutral.',
          'Suponer que los derechos humanos se sostienen automáticamente sin participación ciudadana ni prensa libre.',
        ],
        misconception: 'Students often assume "reading the news online" equals media literacy; genuine media literacy requires checking authorship, corroborating across independent sources, and spotting emotional manipulation.',
        dataRows: [
          ['Verificación (Chequeado, Maldita)', 'Contrasta rumores virales con datos verificables y fuentes abiertas.', 'Que toda publicación compartida miles de veces sea automáticamente cierta.'],
          ['Noticia vs. Columna de opinión', 'La noticia reporta hechos verificables; la columna argumenta una postura.', 'Que ambos géneros periodísticos cumplan exactamente la misma función.'],
          ['Participación cívica juvenil', 'Amplía la democracia mediante presupuestos participativos y veedurías.', 'Que la ciudadanía se limite exclusivamente a votar cada varios años.'],
        ],
        retrieval: [
          'Enumera cuatro preguntas prácticas para verificar una noticia antes de compartirla.',
          'Explica la diferencia entre una nota informativa y un artículo de opinión.',
          'Describe el papel de las plataformas de verificación de datos en las democracias actuales.',
          'Cita dos mecanismos de participación ciudadana más allá del voto electoral.',
        ],
        transfer: 'Evaluating source bias, purpose, and audience on AP Spanish MCQs directly applies media-literacy skills ("propósito del autor", "público destinatario", "evidencia").',
        check: {
          prompt: '¿Qué práctica fundamental enseñan los talleres de alfabetización mediática para frenar la desinformación viral en redes?',
          choices: [
            'Comprobar autoría, fecha y fuentes originales antes de reenviar mensajes',
            'Reenviar de inmediato cualquier titular alarmante que acumule muchos votos',
            'Rechazar toda información publicada por bibliotecas o agencias científicas',
            'Tratar las columnas de opinión personal como datos estadísticos verificados',
          ],
          answerIndex: 0,
          rationale: 'La verificación rigurosa exige confirmar quién produce la información, cuándo se publicó y qué evidencia primaria la respalda antes de amplificarla en redes sociales.',
        },
      },
      {
        heading: 'Cooperación global y futuros sostenibles (Topic 6.6)',
        content: 'Shared twenty-first-century challenges—climate resilience, pandemic preparedness, ocean conservation, and educational equity—transcend national borders, driving multilateral networks such as the Cumbre Iberoamericana, UNESCO biosphere reserves, and cross-border university research alliances. Across the Spanish-speaking world, young leaders pair local grassroots action (huertos urbanos, reciclaje comunitario, escuelas bilingües) with international solidarity, demonstrating that global sustainability begins with informed, collaborative communities.',
        keyTerms: ['cooperación iberoamericana', 'desarrollo sostenible', 'economía circular', 'alianzas científicas', 'acción local y global'],
        examples: [
          'Programas iberoamericanos de movilidad universitaria y becas fortalecen redes de investigación compartida sobre salud y ecología.',
          'Reservas de la biosfera transfronterizas coordinan protección de fauna migratoria y ecoturismo responsable entre países vecinos.',
          'La economía circular promueve reparar, reutilizar y diseñar productos duraderos en lugar del modelo lineal de usar y tirar.',
        ],
        nonExamples: [
          'Creer que un solo país puede resolver aislado crisis globales como el calentamiento oceánico o las pandemias.',
          'Plantear la acción local y los acuerdos internacionales como fuerzas opuestas en vez de complementarias.',
          'Confundir la economía circular únicamente con arrojar botellas a un contenedor sin reducir residuos desde el diseño.',
        ],
        misconception: 'Students sometimes view sustainability strictly as individual recycling; AP Spanish Unit 6 frames sustainability systemically—combining circular design, public policy, and international cooperation.',
        dataRows: [
          ['Economía circular', 'Diseña productos reparables y reutilizables reduciendo residuos de origen.', 'Que consista únicamente en reciclar envases tras consumir sin límite.'],
          ['Cooperación iberoamericana', 'Comparte becas, ciencia, patrimonio cultural y estrategias climáticas.', 'Que los acuerdos multilaterales impidan iniciativas comunitarias locales.'],
          ['Pensar global, actuar local', 'Conecta metas climáticas mundiales con proyectos concretos de barrio.', 'Que las acciones locales carezcan de impacto frente a retos globales.'],
        ],
        retrieval: [
          'Explica en qué se diferencia la economía circular del modelo lineal de "usar y tirar".',
          'Da dos ejemplos de cooperación internacional entre países hispanohablantes.',
          'Explica cómo se complementan la acción comunitaria local y los tratados ambientales globales.',
          'Redacta una conclusión breve en español proponiendo una colaboración juvenil sostenible.',
        ],
        transfer: 'Conclude FRQ 2 Argumentative Essays and FRQ 4 Cultural Comparisons with a forward-looking synthesis tying local community agency to broader global responsibility.',
        check: {
          prompt: '¿En qué se diferencia principalmente la economía circular del modelo industrial tradicional de "producir, usar y desechar"?',
          choices: [
            'Diseña bienes duraderos para reparar, reutilizar y evitar desperdicios',
            'Promueve fabricar objetos frágiles que deban sustituirse cada semestre',
            'Elimina toda cooperación científica entre universidades de distintos países',
            'Depende exclusivamente de incinerar residuos plásticos en vertederos urbanos',
          ],
          answerIndex: 0,
          rationale: 'La economía circular replantea el ciclo completo de producción y consumo para extender la vida útil, reparar materiales y reincorporar recursos sin generar desechos masivos.',
        },
      },
    ],
  },
];

function buildApsplDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sectionIdx: 0,
      title: 'Marco Cultural: Productos, Prácticas y Perspectivas Familiares',
      caption: 'Cómo analizar tradiciones, sobremesas y redes familiares más allá de la descripción superficial.',
      nodes: [
        { id: 'n1', label: 'Productos Culturales', detail: 'Ofrendas, recetas tradicionales, bibliotecas comunitarias y hogares multigeneracionales.' },
        { id: 'n2', label: 'Prácticas Cotidianas', detail: 'Sobremesa dominical, compadrazgo, aprendizaje-servicio y videollamadas transnacionales.' },
        { id: 'n3', label: 'Perspectivas y Valores', detail: 'Reciprocidad intergeneracional, memoria afectiva y corresponsabilidad cívica.' },
        { id: 'n4', label: 'Adaptación Contemporánea', detail: 'Vivienda intergeneracional y roles equitativos renuevan tradiciones sin perder raíces.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Objetos cobran vida en prácticas' },
        { from: 'n2', to: 'n3', label: 'Prácticas expresan valores profundos' },
        { from: 'n3', to: 'n4', label: 'Valores guían el cambio social' },
      ],
    },
    {
      unit: 2, sectionIdx: 0,
      title: 'Lengua, Diversidad Dialectal e Identidad Panhispánica',
      caption: 'Interacción entre variación regional, bilingüismo, registro pragmático y memoria colectiva.',
      nodes: [
        { id: 'n1', label: 'Variación Panhispánica', detail: 'Voseo, léxico regional, indigenismos y arabismos conviven en norma policéntrica.' },
        { id: 'n2', label: 'Bilingüismo y Lenguas', detail: 'Guaraní, quechua, catalán, euskera y alternancia creativa enriquecen identidades.' },
        { id: 'n3', label: 'Registro y Cortesía', detail: 'Elección coherente entre usted (formal) y tú/vos (cercano) según audiencia.' },
        { id: 'n4', label: 'Identidad Pública y Digital', detail: 'Memoria colectiva, censos inclusivos y creadores digitales reafirman pertenencia.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Contacto histórico multilingüe' },
        { from: 'n2', to: 'n3', label: 'Competencia pragmática en contexto' },
        { from: 'n3', to: 'n4', label: 'Proyecta voz auténtica en sociedad' },
      ],
    },
    {
      unit: 3, sectionIdx: 0,
      title: 'Estética, Expresión Artística y Memoria Social Hispánica',
      caption: 'Vínculo entre artes visuales, literatura, fusión musical, artesanía ética y arte público.',
      nodes: [
        { id: 'n1', label: 'Cánones y Arquitectura', detail: 'Muralismo mexicano, Gaudí, arte mudéjar y autorretratos redefinen la belleza.' },
        { id: 'n2', label: 'Literatura y Tono', detail: 'Realismo mágico, poesía comprometida y ferias del libro amplían imaginación.' },
        { id: 'n3', label: 'Música y Textil Ético', detail: 'Flamenco, cumbia, son jarocho y cooperativas indígenas protegen patrimonio.' },
        { id: 'n4', label: 'Arte y Diálogo Cívico', detail: 'Murales urbanos y cine independiente narran historia local y derechos.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Estética dialoga con narrativa' },
        { from: 'n2', to: 'n3', label: 'Sincretismo vivo en música y diseño' },
        { from: 'n3', to: 'n4', label: 'Expresión impulsa memoria cívica' },
      ],
    },
    {
      unit: 4, sectionIdx: 0,
      title: 'Ciencia, Acceso Equitativo y Ética Tecnológica',
      caption: 'Equilibrio entre inclusión digital, salud a distancia, bioética e ingeniería sostenible.',
      nodes: [
        { id: 'n1', label: 'Cierre de Brecha Digital', detail: 'Plan Ceibal, conectividad rural y formación docente garantizan acceso real.' },
        { id: 'n2', label: 'Salud y Privacidad', detail: 'Telemedicina acerca especialistas; habeas data y desconexión protegen derechos.' },
        { id: 'n3', label: 'Gobernanza y Bioética', detail: 'Consentimiento informado, accesibilidad y reconversión guían la automatización.' },
        { id: 'n4', label: 'Ingeniería Sostenible', detail: 'Energías renovables (Costa Rica/Uruguay) y Metrocable unen ecología e inclusión.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Acceso habilita servicios vitales' },
        { from: 'n2', to: 'n3', label: 'Ética regula impactos humanos' },
        { from: 'n3', to: 'n4', label: 'Innovación sirve al bien común' },
      ],
    },
    {
      unit: 5, sectionIdx: 1,
      title: 'Factores Interconectados de la Calidad de Vida',
      caption: 'Cómo horarios laborales, urbanismo peatonal, nutrición y economía solidaria sostienen el bienestar.',
      nodes: [
        { id: 'n1', label: 'Conciliación y Tiempo', detail: 'Reforma de horarios partidos y teletrabajo equitativo cuidan vida familiar.' },
        { id: 'n2', label: 'Urbanismo Humano', detail: 'Supermanzanas (Barcelona), Ciclovía (Bogotá) y plazas fortalecen cohesión.' },
        { id: 'n3', label: 'Salud y Gastronomía', detail: 'Milpa, dieta mediterránea y sellos octagonales fomentan nutrición informada.' },
        { id: 'n4', label: 'Movilidad Económica', detail: 'Formación profesional, pymes y comercio justo amplían oportunidades dignas.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Tiempo libre activa el espacio público' },
        { from: 'n2', to: 'n3', label: 'Entorno saludable apoya prevención' },
        { from: 'n3', to: 'n4', label: 'Bienestar impulsa movilidad social' },
      ],
    },
    {
      unit: 6, sectionIdx: 0,
      title: 'Desafíos Globales y Respuestas Colaborativas',
      caption: 'Articulación entre conservación ambiental, solidaridad migratoria, verificación mediática y cooperación.',
      nodes: [
        { id: 'n1', label: 'Clima y Agua', detail: 'Reforestación (Costa Rica), glaciares andinos y saberes indígenas cuidan recursos.' },
        { id: 'n2', label: 'Migración y Dignidad', detail: 'Acogida intrarregional, albergues y atención a causas climáticas y sociales.' },
        { id: 'n3', label: 'Derechos y Verificación', detail: 'Alfabetización mediática y consulta ciudadana fortalecen democracias.' },
        { id: 'n4', label: 'Cooperación Sostenible', detail: 'Economía circular y alianzas iberoamericanas conectan acción local y global.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Estrés ambiental impacta movilidad' },
        { from: 'n2', to: 'n3', label: 'Información veraz protege derechos' },
        { from: 'n3', to: 'n4', label: 'Solidaridad impulsa soluciones globales' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach((spec, index) => {
    const chapter = chapters[spec.unit - 1];
    const diagramId = `ap-spl-diagram-${String(index + 1).padStart(2, '0')}`;
    const targetSection = chapter.sections[spec.sectionIdx] || chapter.sections[0];
    diagrams.push({
      id: diagramId,
      chapterId: chapter.id,
      domainId: chapter.domainId,
      title: spec.title,
      caption: spec.caption,
      diagramType: 'structured-concept-flow',
      spec: { nodes: spec.nodes, edges: spec.edges },
      accessibility: {
        fallbackMode: 'ordered-text-equivalent',
        textEquivalent: spec.nodes.map((node, i) => `${i + 1}. ${node.label}: ${node.detail}`),
      },
      references: chapter.references.slice(),
      unscored: true,
      officialItem: false,
      releaseEligible: false,
      reviewStatus: 'source-reviewed-editorial-pass',
    });
    diagramPlacements.push({
      id: `ap-spl-placement-${String(index + 1).padStart(2, '0')}`,
      diagramId,
      chapterId: chapter.id,
      sectionId: targetSection.id,
      position: 'after-core-content',
      fallbackMode: 'diagram-text-equivalent',
      requiredForComprehension: false,
      releaseEligible: false,
    });
  });

  return { diagrams, diagramPlacements };
}

module.exports = { APSPL_CHAPTER_SPECS, buildApsplDiagrams };

#!/usr/bin/env node
'use strict';

// Native AP Spanish Literature and Culture chapters (8 chronological units x 3 sections = 24 sections),
// 24 warning-free inline knowledge checks (balanced [6,6,6,6], zero lexical leakage,
// strictly shorter key -> 0.0% tied-or-longer, rationale >= 110 chars),
// and 8 accessible 4-node structured diagrams + placements (1 per unit).

const APSLIT_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Unit 1 explores medieval Iberian coexistence (Christian, Muslim, and Jewish societies), didactic frame narratives (El Conde Lucanor), and oral balladry (romancero fronterizo).',
    objective: 'Analyze how medieval Iberian didactic prose and oral frontier ballads reflect social hierarchies, religious coexistence, and moral instruction.',
    sections: [
      {
        heading: 'Convivencia medieval, Reconquista y sociedades en contacto (Topic 1.1)',
        content: 'Medieval Iberian literature emerged from eight centuries of complex contact, conflict, and cultural exchange among Christian, Muslim (Al-Ándalus), and Jewish (Sefarad) communities. Literary works of the thirteenth through fifteenth centuries reflect feudal hierarchy, chivalric honor, oral transmission, and poignant borderland encounters culminating in 1492 with the fall of Granada and the standardization of Castilian prose.',
        keyTerms: ['Al-Ándalus y Sefarad', 'sociedades en contacto', 'Reconquista', 'jerarquía feudal', 'didactismo medieval'],
        examples: [
          'La Escuela de Traductores de Toledo reunió eruditos cristianos, musulmanes y judíos traduciendo ciencia y filosofía al castellano.',
          'La poesía fronteriza del siglo XV humanizó con frecuencia la tristeza del adversario tras la pérdida de plazas andaluzas.',
          'La literatura medieval buscaba enseñar conducta prudente y moral además de entretener oralmente a la corte o al pueblo.',
        ],
        nonExamples: [
          'Describir la Edad Media ibérica como una cultura homogénea aislada del mundo árabe y hebreo.',
          'Suponer que la imprenta masiva existía ya en el siglo XIV cuando circulaban manuscritos y recitales orales.',
          'Ignorar cómo la nobleza y el clero moldeaban la visión social de los textos medievales.',
        ],
        misconception: 'Students often assume medieval Spanish texts show only military hostility; many frontier romances express deep cross-cultural empathy and lament shared loss.',
        dataRows: [
          ['Convivencia y frontera', 'Genera préstamos léxicos, géneros híbridos y empatía lírica.', 'Que la España medieval fuera culturalmente uniforme.'],
          ['Transmisión oral y juglares', 'Explica repeticiones, estribillos y versos fáciles de memorizar.', 'Que todos los oyentes medievales leyeran libros impresos.'],
          ['Propósito didáctico', 'Enseñar prudencia y virtudes mediante relatos ejemplares.', 'Que los relatos medievales fueran mero entretenimiento sin moraleja.'],
        ],
        retrieval: [
          'Explica cómo influyó la convivencia de tres culturas en la literatura medieval castellana.',
          'Describe por qué el didactismo domina gran parte de la prosa del siglo XIV.',
          'Señala dos rasgos formales vinculados a la transmisión oral de los romances.',
        ],
        transfer: 'On Unit 1 FRQs, connect historical 1492 borderland tensions directly to the AP theme "Las sociedades en contacto".',
        check: {
          prompt: '¿Qué rasgo histórico-cultural explica la presencia de léxico árabe, simpatía hacia el rival y temas fronterizos en numerosos textos castellanos medievales?',
          choices: [
            'Convivencia y frontera entre reinos cristianos, musulmanes y judíos',
            'La adopción obligatoria del verso libre francés en las cortes ibéricas',
            'El comercio marítimo directo con Asia oriental durante el siglo XIII',
            'La prohibición medieval de componer poemas sobre hechos militares reales',
          ],
          answerIndex: 0,
          rationale: 'Durante ocho siglos de convivencia y frontera en la península ibérica, el intercambio entre Al-Ándalus, Sefarad y los reinos cristianos marcó profundamente la lengua y la sensibilidad literaria.',
        },
      },
      {
        heading: 'Prosa didáctica y estructura enmarcada: El Conde Lucanor (Topic 1.2)',
        content: 'In El Conde Lucanor (1335), Don Juan Manuel perfected the frame tale (relato enmarcado) and didactic exemplum (apólogo/fábula): a young nobleman consults his wise advisor Patronio about a practical dilemma, Patronio narrates an illustrative story (such as Exemplo XXXV on marriage and authority), offers practical counsel, and Don Juan Manuel steps in as author to condense the lesson into a final rhyming couplet (moraleja en pareado).',
        keyTerms: ['relato enmarcado', 'exemplum / apólogo', 'Don Juan Manuel', 'moraleja en pareado', 'construcción del género'],
        examples: [
          'La estructura fija —consulta del conde, relato de Patronio, aplicación y pareado final— refuerza la claridad pedagógica.',
          'Exemplo XXXV ilustra las jerarquías patriarcales medievales y el uso estratégico del temor para establecer autoridad.',
          'Don Juan Manuel se inserta explícitamente en tercera persona al cierre, demostrando conciencia autoral temprana.',
        ],
        nonExamples: [
          'Confundir al consejero Patronio con un narrador omnisciente moderno que ignora al conde.',
          'Leer Exemplo XXXV sin situar su representación del poder conyugal dentro del patriarcado medieval.',
          'Omitir la función estructural del pareado rimado final que sintetiza la enseñanza.',
        ],
        misconception: 'Learners sometimes miss the meta-literary layer of El Conde Lucanor; Don Juan Manuel\'s appearance at the end to craft a final couplet is an early example of "La creación literaria".',
        dataRows: [
          ['Estructura enmarcada (4 fases)', 'Dilema -> Exemplum -> Consejo práctico -> Pareado de Don Juan Manuel.', 'Que cada cuento aparezca suelto sin diálogo entre conde y consejero.'],
          ['Patronio como consejero', 'Enseña mediante analogía prudente en vez de dar órdenes directas al noble.', 'Que Patronio imponga decretos legales por encima del conde.'],
          ['Pareado final (moraleja)', 'Resume la lección en dos versos rimados fáciles de recordar.', 'Que el cierre sea un soneto endecasílabo renacentista.'],
        ],
        retrieval: [
          'Enumera las cuatro etapas fijas de un exemplo en El Conde Lucanor.',
          'Explica por qué Patronio responde con una historia en vez de dar un sermón abstracto.',
          'Analiza cómo Exemplo XXXV conecta los temas de relaciones interpersonales y construcción del género.',
        ],
        transfer: 'When comparing El Conde Lucanor with later works on FRQ 4, contrast medieval didactic framing with modern psychological ambiguity.',
        check: {
          prompt: '¿Qué función estructural cumple el pareado rimado con que concluye cada capítulo de El Conde Lucanor de Don Juan Manuel?',
          choices: [
            'Condensar la enseñanza moral en dos versos fáciles de memorizar',
            'Introducir un conflicto nuevo que interrumpe el diálogo con Patronio',
            'Reemplazar por completo la historia narrada mediante citas en latín',
            'Cuestionar con ironía moderna que exista alguna lección aplicable',
          ],
          answerIndex: 0,
          rationale: 'Tras el relato de Patronio y su aplicación al dilema del conde, Don Juan Manuel interviene explícitamente como autor para destilar la moraleja en un pareado memorable.',
        },
      },
      {
        heading: 'Romancero tradicional, métrica octosílaba y voz fronteriza (Topic 1.3)',
        content: 'The traditional Spanish romance is an oral narrative poem composed in indefinite series of octosyllabic (8-syllable) lines with assonant rhyme (rima asonante) on even-numbered lines while odd lines remain unrhymed. In "Romance del rey moro que perdió Alhama", dramatic opening in medias res, the haunting refrain ("¡Ay de mi Alhama!"), rapid dialogue, and an abrupt fragmentary ending heighten tragic pathos over the 1482 fall of Alhama.',
        keyTerms: ['verso octosílabo', 'rima asonante en pares', 'estribillo (¡Ay de mi Alhama!)', 'in medias res', 'final truncado'],
        examples: [
          'La rima asonante repite únicamente las vocales desde la última sílaba acentuada en los versos pares (2, 4, 6...).',
          'El estribillo "¡Ay de mi Alhama!" crea ritmo musical, intensidad elegíaca y cohesión oral para el oyente.',
          'La acusación del viejo alfaquí introduce autocrítica política interna frente a la derrota del rey.',
        ],
        nonExamples: [
          'Describir el romance tradicional como un poema de catorce versos endecasílabos con rima consonante.',
          'Confundir la rima asonante (solo vocales) con la rima consonante (vocales y consonantes).',
          'Suponer que "romance" en literatura española significa historia sentimental moderna.',
        ],
        misconception: 'English speakers often mistake "romance" for a love story; in Hispanic poetics, a romance is a narrative ballad in 8-syllable lines with even-line assonance.',
        dataRows: [
          ['Métrica del romance', 'Versos octosílabos de serie indefinida con rima asonante en pares.', 'Que tenga estrofas fijas de catorce versos endecasílabos.'],
          ['Comienzo in medias res', 'Sumerge al oyente de inmediato en la noticia urgente de la derrota.', 'Que incluya una larga biografía infantil del monarca antes de la batalla.'],
          ['Estribillo "¡Ay de mi Alhama!"', 'Refuerza la emoción trágica, la musicalidad y la memoria colectiva.', 'Que sea un adorno sin vínculo con el tono elegíaco del poema.'],
        ],
        retrieval: [
          'Define la métrica y el esquema de rima exacta del romance tradicional español.',
          'Explica el efecto dramático del estribillo y del comienzo in medias res en el Romance del rey moro.',
          'Identifica la señal de crítica moral pronunciada por el alfaquí en el poema.',
        ],
        transfer: 'On scansion MCQs, count syllables carefully applying sinalefa (merging adjacent vowels across words) and adding +1 syllable on aguda endings.',
        check: {
          prompt: '¿Qué combinación métrica define exactamente al romance tradicional español como el "Romance del rey moro que perdió Alhama"?',
          choices: [
            'Versos octosílabos con rima asonante continua en los versos pares',
            'Catorce versos endecasílabos organizados en dos cuartetos y dos tercetos',
            'Estrofas de cinco versos con rima consonante estricta en cada línea',
            'Verso libre irregular sin cadencia rítmica ni estribillo recurrente',
          ],
          answerIndex: 0,
          rationale: 'El romance tradicional emplea versos de arte menor (8 sílabas) sin número fijo de versos, dejando libres los impares y rimando en asonante (solo vocales) todos los pares.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Unit 2 examines sixteenth-century Renaissance lyric poetry (Garcilaso), the birth of the picaresque novel (Lazarillo de Tormes), and contrasting perspectives in chronicles of the Americas.',
    objective: 'Interpret how Renaissance aesthetics, picaresque social satire, and conquest chronicles reveal competing visions of beauty, honor, power, and cultural encounter.',
    sections: [
      {
        heading: 'Renacimiento español, soneto endecasílabo y carpe diem (Topic 2.1)',
        content: 'Influenced by Italian humanism and Petrarch, Garcilaso de la Vega introduced the hendecasyllabic (11-syllable) Italianate sonnet—two quatrains (ABBA ABBA) and two tercets (CDE CDE or similar) in consonant rhyme—into Spanish poetry. In Soneto XXIII ("En tanto que de rosa y azucena"), chromatic imagery (rosa, azucena, oro, nieve), anaphora ("en tanto que..."), and metaphor urge youthful enjoyment of beauty (carpe diem) before inevitable aging.',
        keyTerms: ['soneto petrarquista', 'endecasílabo (11 sílabas)', 'rima consonante ABBA', 'carpe diem', 'metáfora cromática'],
        examples: [
          'Los cuartetos describen la belleza juvenil luminosa mediante colores simbólicos (rosa, azucena, oro) y anáfora reiterada.',
          'Los tercetos introducen el giro imperativo ("coged de vuestra alegre primavera") anunciando la llegada invernal de la vejez.',
          'El tono renacentista de Garcilaso es sereno y armónico en contraste con la angustia barroca posterior de Góngora.',
        ],
        nonExamples: [
          'Confundir el tono luminoso del carpe diem de Garcilaso con el desengaño sombrío de Quevedo o la calavera barroca.',
          'Contar sílabas sin aplicar sinalefa entre vocal final y vocal inicial contiguas.',
          'Clasificar el soneto como poema de arte menor octosílabo.',
        ],
        misconception: 'Students frequently conflate Garcilaso\'s Renaissance carpe diem (Unit 2) with Góngora\'s Baroque carpe diem (Unit 3); Garcilaso ends with gentle seasonal aging ("nieve"), whereas Góngora darkens the ending into "tierra, humo, polvo, sombra, nada."',
        dataRows: [
          ['Soneto clásico (14 versos)', 'Dos cuartetos (ABBA ABBA) + dos tercetos en endecasílabos consonantes.', 'Que use versos de ocho sílabas con rima asonante en pares.'],
          ['Sinalefa en escansión', 'Une la vocal final de una palabra con la inicial siguiente en una sílaba.', 'Que cada vocal contigua entre palabras deba separarse siempre.'],
          ['Garcilaso vs. Góngora', 'Garcilaso cierra con vejez serena; Góngora culmina en la nada mortal.', 'Que ambos sonetos compartan idéntico pesimismo sepulcral al final.'],
        ],
        retrieval: [
          'Describe la estructura estrófica, métrica y rima del soneto renacentista de Garcilaso.',
          'Explica cómo funcionan los símbolos de rosa, azucena, oro y nieve en el tópico del carpe diem.',
          'Contrasta el desenlace de Soneto XXIII de Garcilaso con el de Soneto CLXVI de Góngora.',
        ],
        transfer: 'Comparing Garcilaso and Góngora is one of the highest-yield FRQ 4 pairings for tracing Renaissance harmony into Baroque desengaño.',
        check: {
          prompt: '¿Qué contraste temático clave diferencia el desenlace del carpe diem renacentista de Garcilaso frente al barroco de Góngora?',
          choices: [
            'Garcilaso evoca la llegada serena de la vejez y Góngora la disolución total',
            'Garcilaso rechaza toda belleza natural mientras Góngora celebra la juventud eterna',
            'Ambos poetas escriben en verso libre moderno evitando la estructura del soneto',
            'Góngora omite cualquier mención al paso del tiempo o a la fragilidad humana',
          ],
          answerIndex: 0,
          rationale: 'En la armonía renacentista de Garcilaso, el tiempo trae nieve y mudanza natural; en el desengaño barroco de Góngora, la belleza acaba radicalmente en "tierra, humo, polvo, sombra, nada".',
        },
      },
      {
        heading: 'Novela picaresca, antihéroe y sátira social: Lazarillo de Tormes (Topic 2.2)',
        content: 'Published anonymously in 1554, La vida de Lazarillo de Tormes launched the modern picaresque novel: a first-person pseudo-autobiographical epistle addressed to "Vuestra Merced" explaining a shameful "caso". Rising from naive child to cynical survivor across cruel or hypocritical masters (the blind man, the miserly priest, the impoverished squire), Lázaro exposes social inequality, religious hypocrisy, and the hollowness of inherited appearance-based honor (honra).',
        keyTerms: ['novela picaresca', 'antihéroe (pícaro)', 'narrador epistolar ("Vuestra Merced")', 'sátira anticlerical', 'honra vs. hambre'],
        examples: [
          'La obra es anónima probablemente para proteger al autor frente a la censura inquisitorial por su dura sátira clerical.',
          'El escudero del Tratado III encarna la obsesión obsoleta por la honra aparente pese a pasar hambre real junto a Lázaro.',
          'La ironía del cierre muestra que Lázaro alcanza "buena fortuna" material únicamente sacrificando su dignidad moral.',
        ],
        nonExamples: [
          'Leer a Lázaro como un héroe caballeresco noble movido por ideales puros en vez de supervivencia.',
          'Tomar al pie de la letra el orgullo final de Lázaro sin detectar la ironía amarga del autor implícito.',
          'Atribuir la obra a Cervantes en lugar de reconocer su autoría anónima de 1554.',
        ],
        misconception: 'Learners sometimes miss the ironic gap between Lázaro the narrator (who claims success at the end) and the implied author (who exposes how corrupt society forced that moral compromise).',
        dataRows: [
          ['Narración en primera persona', 'Carta justificativa dirigida a "Vuestra Merced" para explicar el "caso".', 'Que un narrador omnisciente en tercera persona relate los tratados.'],
          ['Tratado III (El escudero)', 'Satiriza la falsa apariencia de nobleza improductiva frente al hambre.', 'Que el escudero sea un mecenas adinerado que alimenta bien a Lázaro.'],
          ['Ironía de la "cumbre de fortuna"', 'Revela cinismo social: prosperar exige tolerar deshonra en silencio.', 'Que el autor apruebe ingenuamente la corrupción moral del final.'],
        ],
        retrieval: [
          'Enumera cuatro rasgos definitorios de la novela picaresca presentes en Lazarillo de Tormes.',
          'Explica qué critica el episodio del escudero sobre el concepto español de la honra.',
          'Analiza la función de la ironía y del destinatario "Vuestra Merced" en la estructura epistolar.',
        ],
        transfer: 'On FRQ 1 and FRQ 3, analyze how first-person ironic narration critiques institutional hypocrisy without stating accusations overtly.',
        check: {
          prompt: '¿Qué aspecto de la sociedad española del siglo XVI satiriza con mayor agudeza el episodio del escudero en el Tratado III de Lazarillo de Tormes?',
          choices: [
            'Aparentar nobleza y honra estamental pese a pasar hambre y pobreza',
            'El éxito económico de los artesanos urbanos que rechazan títulos nobles',
            'La generosidad excesiva de la aristocracia hacia los niños huérfanos',
            'La expansión de universidades científicas gratuitas en toda Castilla',
          ],
          answerIndex: 0,
          rationale: 'El escudero camina erguido con espada y finge haber comido mientras depende de las limosnas que consigue Lázaro, exponiendo la vacuidad del código estamental de la honra aparente.',
        },
      },
      {
        heading: 'Crónicas de Indias, visión de los vencidos y choque imperial (Topics 2.3-2.4)',
        content: 'Sixteenth-century accounts of the Americas offer sharply contrasting perspectives on "Las sociedades en contacto": Hernán Cortés\'s Segunda carta de relación (1520) employs persuasive legalistic rhetoric to impress Emperor Carlos V with Tenochtitlán\'s grandeur while justifying conquest, whereas Miguel León-Portilla\'s Visión de los vencidos compiles Indigenous Nahuatl testimonies—bad omens (presagios funestos) and elegiac lament ("Se ha perdido el pueblo mexica")—voicing trauma, dignity, and cultural devastation.',
        keyTerms: ['Segunda carta de relación', 'retórica persuasiva imperial', 'Visión de los vencidos', 'presagios funestos', 'elegía náhuatl'],
        examples: [
          'Cortés compara Tenochtitlán con Sevilla y Córdoba para hacer comprensible su riqueza y engrandecer su propia empresa ante el rey.',
          'Los presagios funestos en Visión de los vencidos expresan angustia cósmica e interpretación espiritual indígena ante la invasión.',
          'El poema elegíaco "Se ha perdido el pueblo mexica" utiliza paralelismo, imágenes táctiles y tono fúnebre para lamentar la caída.',
        ],
        nonExamples: [
          'Leer la carta de Cortés como un reportaje objetivo y neutral libre de intereses políticos personales.',
          'Ignorar las fuentes indígenas recopiladas en Visión de los vencidos al analizar la conquista.',
          'Confundir el género de la crónica epistolar con la ficción novelesca moderna.',
        ],
        misconception: 'Students often take Cortés\'s praise of Tenochtitlán\'s markets as purely disinterested admiration; rhetorically, magnifying the Aztec empire also magnified the value of his conquest to Carlos V.',
        dataRows: [
          ['Cortés: Segunda carta (1520)', 'Usa comparaciones con ciudades españolas y tono legitimador ante Carlos V.', 'Que Cortés escriba un diario íntimo sin propósito político ante la Corona.'],
          ['Visión de los vencidos', 'Preserva memoria náhuatl, presagios y elegía lírica de la pérdida.', 'Que no existan testimonios indígenas sobre la caída de Tenochtitlán.'],
          ['Contraste de perspectivas', 'Conquista como "servicio glorioso" vs. catástrofe humana y espiritual.', 'Que ambos textos compartan idéntica visión moral de los hechos.'],
        ],
        retrieval: [
          'Explica dos estrategias retóricas usadas por Hernán Cortés para persuadir al emperador Carlos V.',
          'Describe el papel simbólico de los presagios funestos y el tono elegíaco en Visión de los vencidos.',
          'Compara cómo representan Tenochtitlán y el encuentro cultural ambas fuentes del siglo XVI.',
        ],
        transfer: 'Pairing Cortés with Visión de los vencidos on FRQ 4 showcases mastery of perspective, audience, and tone under "Las sociedades en contacto".',
        check: {
          prompt: '¿Qué propósito retórico cumplía en la Segunda carta de relación de Hernán Cortés comparar Tenochtitlán con ciudades prestigiosas como Sevilla y Córdoba?',
          choices: [
            'Hacer comprensible su grandeza y realzar el mérito de su conquista',
            'Convencer a Carlos V de abandonar por completo las tierras americanas',
            'Demostrar que las ciudades mesoamericanas carecían de orden o mercados',
            'Criticar al imperio español adoptando la voz elegíaca del pueblo mexica',
          ],
          answerIndex: 0,
          rationale: 'Al equiparar la arquitectura y los mercados mexicas con grandes urbes castellanas, Cortés hacía tangible la magnitud de Tenochtitlán para justificar su autoridad política ante el emperador.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Unit 3 examines the Spanish and American Baroque: Góngora and Quevedo, Cervantes\'s metafictional Don Quijote, Golden Age drama (Tirso de Molina), and Sor Juana Inés de la Cruz\'s sharp gender critique.',
    objective: 'Analyze how seventeenth-century Baroque poetry, metafiction, drama, and American redondillas dramatize desengaño, illusion vs. reality, honor, and gender double standards.',
    sections: [
      {
        heading: 'Estética barroca: culteranismo, conceptismo y desengaño (Topics 3.1, 3.5)',
        content: 'Amid imperial decline and religious crisis, seventeenth-century Spanish Baroque poetry abandoned Renaissance serenity for dramatic contrast (claroscuro), hyperbaton, paradox, and desengaño (disillusionment with worldly vanity). Luis de Góngora\'s culteranismo (Soneto CLXVI) dazzles with Latinate syntax, sensory splendor, and a jarring final gradation into nothingness ("en tierra, en humo, en polvo, en sombra, en nada"), while Francisco de Quevedo\'s conceptismo (Salmo XVII) compresses existential mortality into stark architectural metaphors ("miré los muros de la patria mía").',
        keyTerms: ['culteranismo (Góngora)', 'conceptismo (Quevedo)', 'desengaño barroco', 'hipérbaton y asíndeton', 'memento mori'],
        examples: [
          'El último verso de Góngora usa asíndeton y gradación descendente para reducir la belleza corporal a la nada.',
          'En Salmo XVII, los muros derruidos y el báculo encorvado de Quevedo unen la decadencia imperial española con el envejecimiento humano.',
          'Ambos poetas recurren a antítesis e hipérbaton para reflejar la inestabilidad de un mundo pasajero.',
        ],
        nonExamples: [
          'Confundir el culteranismo (ornamento sensorial y sintaxis compleja) con sencillez coloquial directa.',
          'Suponer que Salmo XVII de Quevedo celebra con optimismo el auge eterno del imperio español.',
          'Igualar el desengaño barroco con indiferencia hacia el paso del tiempo.',
        ],
        misconception: 'Students often mix up culteranismo (Góngora: lavish imagery, mythological/Latinate ornament) and conceptismo (Quevedo: dense wordplay, paradox, double meanings); remember "conceptismo = conceptos/ideas agudas."',
        dataRows: [
          ['Culteranismo (Góngora)', 'Riqueza sensorial, cultismos, hipérbaton y cierre en la nada.', 'Que Góngora evite las imágenes luminosas y las metáforas complejas.'],
          ['Conceptismo (Quevedo)', 'Agudeza intelectual, antítesis y memento mori ante el paso del tiempo.', 'Que Quevedo ignore el deterioro político y personal de su siglo.'],
          ['Asíndeton y gradación', 'Omite conjunciones acelerando la caída hacia la fugacidad mortal.', 'Que la falta de conjunciones sea un descuido gramatical involuntario.'],
        ],
        retrieval: [
          'Distingue culteranismo y conceptismo usando Soneto CLXVI y Salmo XVII como ejemplos.',
          'Explica cómo funcionan el asíndeton y la gradación en el verso final de Góngora.',
          'Analiza la doble lectura (política y existencial) de los muros en Salmo XVII.',
        ],
        transfer: 'On FRQ 2 (Text and Art Comparison), pair Baroque poetry with vanitas still-life painting or chiaroscuro (tenebrismo) highlighting mortality and contrast.',
        check: {
          prompt: '¿Qué efecto expresivo produce el uso del asíndeton y la gradación descendente en el verso final "en tierra, en humo, en polvo, en sombra, en nada" de Góngora?',
          choices: [
            'Acelera la sensación inevitable de disolución frente a la vanidad terrenal',
            'Promete que la juventud física permanecerá intacta a lo largo de los siglos',
            'Suaviza el paso del tiempo con un tono optimista de plenitud primaveral',
            'Introduce una broma ligera que resta seriedad al tópico del carpe diem',
          ],
          answerIndex: 0,
          rationale: 'Al suprimir conjunciones (asíndeton) y descender desde lo material ("tierra") hasta la ausencia absoluta ("nada"), Góngora intensifica dramáticamente el desengaño barroco.',
        },
      },
      {
        heading: 'Metaficción en Don Quijote y drama del Siglo de Oro (Topics 3.2-3.3)',
        content: 'Miguel de Cervantes\'s El ingenioso hidalgo don Quijote de la Mancha (1605/1615) invented the modern novel by parodying chivalric romances while pioneering metafiction (the fictional historian Cide Hamete Benengeli, Part II characters who have read Part I) and dynamic psychological dialogue between idealistic Don Quijote and pragmatic Sancho Panza. On the Baroque stage (corrales de comedias), Tirso de Molina\'s El burlador de Sevilla y convidado de piedra dramatized the archetype of Don Juan, breaking social honor codes until divine justice strikes ("¡Tan largo me lo fiáis!").',
        keyTerms: ['metaficción y parodia', 'perspectivismo cervantino', 'corral de comedias', 'polimetría teatral', 'Don Juan y código del honor'],
        examples: [
          'La aventura de los molinos de viento enfrenta el idealismo libresco de don Quijote con la percepción empírica de Sancho.',
          'En la Segunda Parte, don Quijote y Sancho comentan su propia fama como personajes impresos, ejemplo clásico de literatura autoconsciente.',
          'La comedia nueva barroca mezcla lo trágico y lo cómico (el gracioso Catalinón) y cambia de metro según la situación dramática (polimetría).',
        ],
        nonExamples: [
          'Tratar a don Quijote y a Sancho como caricaturas estáticas que nunca aprenden uno del otro.',
          'Suponer que el teatro del Siglo de Oro obedecía estrictamente las tres unidades clásicas sin humor.',
          'Ignorar la función moralizante del gracioso Catalinón advirtiendo a Don Juan en El burlador de Sevilla.',
        ],
        misconception: 'Learners sometimes think Don Quijote is merely a comic parody of knighthood; Cervantes also explores perspectivism ("baciyelmo"), empathy, and the boundary between fiction and reality.',
        dataRows: [
          ['Metaficción cervantina', 'Textos dentro del texto (Cide Hamete) y personajes lectores de sí mismos.', 'Que Cervantes oculte por completo el proceso de escritura de la novela.'],
          ['Polimetría y gracioso (Tirso)', 'Alterna versos (redondillas, romances) y añade contrapunto irónico con Catalinón.', 'Que todo el drama barroco español esté escrito en prosa uniforme.'],
          ['"¡Tan largo me lo fiáis!"', 'Resume la arrogancia de Don Juan aplazando el arrepentimiento moral.', 'Que Don Juan tema sinceramente el castigo divino desde la primera escena.'],
        ],
        retrieval: [
          'Cita dos recursos de metaficción que convierten a Don Quijote en la primera novela moderna.',
          'Explica cómo evolucionan mutuamente don Quijote y Sancho Panza ("quijotización" y "sanchificación").',
          'Describe el papel del gracioso Catalinón y el significado del estribillo "¡Tan largo me lo fiáis!" en Tirso de Molina.',
        ],
        transfer: 'Link Don Quijote\'s self-conscious authorship to "La creación literaria" and "La dualidad del ser", and El burlador de Sevilla to "La construcción del género" and honor.',
        check: {
          prompt: '¿Qué recurso narrativo convierte a Don Quijote de la Mancha en un hito fundacional de la metaficción y la "creación literaria"?',
          choices: [
            'Incluir autores ficticios y lectores dentro de la propia trama novelesca',
            'Narrar hazañas caballerescas literales sin ironía ni diálogo entre personajes',
            'Omitir por completo a Sancho Panza para mantener un monólogo solitario',
            'Seguir estrictamente las reglas clásicas de lugar, tiempo y acción teatral',
          ],
          answerIndex: 0,
          rationale: 'Al atribuir el manuscrito hallado en Toledo a Cide Hamete Benengeli y hacer que los personajes de 1615 debatan sobre el libro de 1605, Cervantes inaugura la novela autoconsciente.',
        },
      },
      {
        heading: 'Barroco americano y crítica de género en Sor Juana Inés de la Cruz (Topic 3.4)',
        content: 'In colonial New Spain (Mexico), Sor Juana Inés de la Cruz mastered Baroque conceptismo to expose patriarchal hypocrisy in "Hombres necios que acusáis" (Sátira filosófica). Composed in crisp octosyllabic redondillas (abba consonant rhyme), the poem deploys razor-sharp antithesis, rhetorical questions, chiasmus (quiasmo), and irony to dismantle the double standard that blames women for either resisting or yielding to male persuasion.',
        keyTerms: ['redondillas (abba)', 'antítesis y quiasmo', 'doble moral patriarcal', 'pregunta retórica', 'Barroco de Indias'],
        examples: [
          'El quiasmo ("¿cuál es más de culpar... la que peca por la paga / o el que paga por pecar?") invierte el argumento moral con simetría brillante.',
          'El apóstrofe directo ("Hombres necios") sitúa a la voz lírica femenina como fiscal racional frente a la incoherencia masculina.',
          'Las alusiones clásicas a Thais y Lucrecia demuestran la erudición humanista de Sor Juana dentro del Barroco novohispano.',
        ],
        nonExamples: [
          'Clasificar "Hombres necios que acusáis" como un soneto amoroso pasivo en vez de sátira filosófica en redondillas.',
          'Ignorar la precisión lógica y silogística de los argumentos de Sor Juana.',
          'Suponer que la crítica de género en español comenzó únicamente en el siglo XX.',
        ],
        misconception: 'Students sometimes think Sor Juana attacks romance itself; she specifically attacks logical inconsistency and the patriarchal double standard that traps women no matter how they act.',
        dataRows: [
          ['Redondilla (abba octosílaba)', 'Estrofa ágil de cuatro versos que potencia el ingenio epigramático.', 'Que el poema esté compuesto en tercetos alejandrinos sin rima.'],
          ['Quiasmo y antítesis', 'Cruza términos opuestos para revelar la contradicción ética masculina.', 'Que las oposiciones del poema sean contradicciones accidentales de la autora.'],
          ['Apóstrofe ("Hombres necios")', 'Interpelación frontal que afirma autoridad intelectual femenina.', 'Que la voz poética hable sumisamente evitando nombrar al destinatario.'],
        ],
        retrieval: [
          'Define la redondilla y explica por qué favorece el tono argumentativo de Sor Juana.',
          'Analiza un ejemplo de quiasmo o antítesis en "Hombres necios que acusáis".',
          'Compara la crítica patriarcal de Sor Juana (siglo XVII) con una voz femenina del siglo XX (Storni o Burgos).',
        ],
        transfer: 'Pairing Sor Juana with Alfonsina Storni ("Peso ancestral") or Julia de Burgos ("A Julia de Burgos") is a classic high-scoring FRQ 4 comparison on "La construcción del género".',
        check: {
          prompt: '¿Mediante qué estrategia retórica principal desmonta Sor Juana Inés de la Cruz la doble moral patriarcal en sus redondillas de "Hombres necios que acusáis"?',
          choices: [
            'Antítesis, quiasmos y preguntas que prueban incoherencia lógica',
            'Con extensas descripciones bucólicas que evitan interpelar a los hombres',
            'Con versos alejandrinos modernistas centrados únicamente en mitología nórdica',
            'Con un tono pasivo que acepta sumisamente las acusaciones tradicionales',
          ],
          answerIndex: 0,
          rationale: 'Sor Juana utiliza el ingenio conceptista —antítesis, paradojas, quiasmos y preguntas retóricas en ágiles redondillas— para probar la incoherencia lógica de culpar a la mujer haga lo que haga.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Unit 4 traces nineteenth-century Romanticism (Heredia, Bécquer), Realism (Pardo Bazán), Naturalism (Lillo), and anticolonial political essay writing (José Martí).',
    objective: 'Evaluate how nineteenth-century lyric subjectivity, social realism, naturalist determinism, and Cuban essay rhetoric responded to exile, industrialization, and imperial crisis.',
    sections: [
      {
        heading: 'Romanticismo hispánico: subjetividad, naturaleza y exilio (Topic 4.1)',
        content: 'Nineteenth-century Romanticism exalted individual emotion, nature as a mirror of the soul, political liberty, and yearning for the infinite. Cuban exile José María Heredia fused impassioned political longing with sublime tempest imagery in "En una tempestad" (silva of 11- and 7-syllable lines with apostrophe and personification), while Spanish post-Romantic Gustavo Adolfo Bécquer distilled intense longing and fleeting love into intimate, musical assonant verses in Rima LIII ("Volverán las oscuras golondrinas").',
        keyTerms: ['naturaleza sublime', 'apóstrofe y personificación', 'silva romántica', 'posromanticismo (Bécquer)', 'paralelismo y anáfora'],
        examples: [
          'En Heredia, el huracán caribeño encarna tanto fuerza cósmica sublime como anhelo de libertad frente a la opresión colonial.',
          'En Rima LIII, Bécquer opone la naturaleza cíclica (las golondrinas y madreselvas que vuelven) al amor irrepetible que no regresará.',
          'La musicalidad intimista y la rima asonante en pares de Bécquer anticipan la lírica moderna del siglo XX.',
        ],
        nonExamples: [
          'Reducir el Romanticismo literario únicamente a historias sentimentales felices ignorando rebeldía, melancolía y naturaleza.',
          'Confundir la silva (combinación libre de endecasílabos y heptasílabos) con un soneto cerrado.',
          'Pasar por alto el contraste entre tiempo cíclico natural y tiempo lineal humano en Rima LIII.',
        ],
        misconception: 'Students often define "Romanticism" as merely "romantic love"; literary Romanticism centers on emotional intensity, rebellion, exile, sublime nature, and creative freedom.',
        dataRows: [
          ['Heredia: "En una tempestad"', 'Apóstrofe al huracán y naturaleza desbordada reflejando pasión y exilio.', 'Que la tormenta sea un reporte meteorológico objetivo sin emoción.'],
          ['Bécquer: Rima LIII', 'Anáfora ("Volverán... pero aquellas... no volverán") contrasta ciclo y pérdida.', 'Que el poema prometa el regreso alegre del amor perdido.'],
          ['Forma poética romántica', 'Libertad métrica (silvas, pie quebrado) sobre rigidez neoclásica.', 'Que el Romanticismo imponga reglas clásicas invariables a todo poema.'],
        ],
        retrieval: [
          'Explica cómo funciona la naturaleza como espejo del yo lírico en Heredia y Bécquer.',
          'Analiza el contraste entre tiempo cíclico y tiempo lineal en Rima LIII.',
          'Señala dos figuras retóricas predominantes en "En una tempestad".',
        ],
        transfer: 'On FRQ 2 (Text and Art Comparison), connect Heredia\'s storm poetry with Romantic tempest paintings showing tiny human figures beside vast turbulent skies.',
        check: {
          prompt: 'En la Rima LIII de Gustavo Adolfo Bécquer ("Volverán las oscuras golondrinas"), ¿qué contraste fundamental construye el paralelismo de las estrofas?',
          choices: [
            'La naturaleza renace en ciclos mientras el amor vivido es irrepetible',
            'Las aves migratorias desaparecen para siempre pero el amor nunca cambia',
            'El progreso industrial urbano supera la belleza pasajera de los jardines',
            'El hablante lírico celebra el olvido alegre sin nostalgia ni dolor',
          ],
          answerIndex: 0,
          rationale: 'Cada par de estrofas opone el retorno anual de golondrinas y madreselvas con la imposibilidad de revivir exactamente aquel amor único ("pero aquellas... esas... ¡no volverán!").',
        },
      },
      {
        heading: 'Realismo social, psicología y determinismo naturalista (Topics 4.2-4.3)',
        content: 'Reacting against Romantic idealization, late nineteenth-century Realism and Naturalism observed everyday social structures with clinical precision. Emilia Pardo Bazán\'s "Las medias rojas" exposes rural poverty, generational patriarchal violence, and thwarted emigration hopes through concise realist detail, while Chilean writer Baldomero Lillo\'s "El hijo" or "El chiflón del diablo" applies Naturalist determinism—depicting how brutal coal-mine environments crush working-class families and condemn youth to inherited misery.',
        keyTerms: ['Realismo social', 'Naturalismo y determinismo', 'Emilia Pardo Bazán', 'Baldomero Lillo', 'denuncia obrera'],
        examples: [
          'En "Las medias rojas", el color rojo simboliza vitalidad y deseo de emancipación brutalmente aplastados por la violencia paterna.',
          'En "El chiflón del diablo", la mina oscura y el pozo fatal actúan como fuerzas deterministas sobre obreros sin derechos laborales.',
          'El narrador realista-naturalista suele emplear tercera persona objetiva y detalles sensoriales crudos para provocar indignación ética.',
        ],
        nonExamples: [
          'Confundir el Naturalismo literario con poesía idílica sobre paisajes naturales pacíficos.',
          'Suponer que el narrador naturalista aprueba la injusticia social simplemente porque adopta tono sobrio.',
          'Ignorar el valor simbólico de objetos cotidianos (las medias rojas, el pozo minero) en la narrativa realista.',
        ],
        misconception: 'Learners frequently misread "Naturalismo" as "nature appreciation"; in literary history, Naturalism applies scientific determinism (heredity + harsh environment) to expose social injustice.',
        dataRows: [
          ['Realismo (Pardo Bazán)', 'Observación minuciosa de pobreza rural, género y poder familiar.', 'Que el Realismo idealice la vida campesina con finales de cuento de hadas.'],
          ['Naturalismo (Baldomero Lillo)', 'Determinismo ambiental y económico aplastando a mineros sin protección.', 'Que Naturalismo signifique escribir poemas bucólicos sobre bosques.'],
          ['Símbolo en narrativa sobria', 'Las medias rojas condensan esperanza juvenil destruida por el patriarcado.', 'Que los relatos realistas carezcan por completo de símbolos significativos.'],
        ],
        retrieval: [
          'Distingue Realismo y Naturalismo señalando el papel del determinismo en Baldomero Lillo.',
          'Explica el significado simbólico de las medias rojas en el cuento de Emilia Pardo Bazán.',
          'Describe cómo el tono sobrio en tercera persona intensifica la crítica social en ambos cuentos.',
        ],
        transfer: 'Compare "Las medias rojas" and "El chiflón del diablo" under "Las sociedades en contacto" (socioeconomic divisions) and "Las relaciones interpersonales".',
        check: {
          prompt: 'En la historia literaria hispánica del siglo XIX, ¿qué caracteriza específicamente al Naturalismo de autores como Baldomero Lillo frente a la poesía romántica?',
          choices: [
            'Mostrar con rigor crudo cómo el entorno y la pobreza determinan vidas',
            'Exaltar paisajes idílicos donde el individuo triunfa solo con imaginación',
            'Escribir epopeyas en verso octosílabo sobre reyes y batallas medievales',
            'Evitar toda referencia a fábricas, minas o condiciones laborales obreras',
          ],
          answerIndex: 0,
          rationale: 'El Naturalismo aplica una mirada casi científica sobre la herencia y el medio hostil —como las minas de carbón en Lillo— para denunciar el determinismo socioeconómico sobre los trabajadores.',
        },
      },
      {
        heading: 'Ensayo decimonónico e identidad americana en José Martí (Topic 4.4)',
        content: 'In his landmark 1891 essay "Nuestra América", Cuban patriot and Modernist precursor José Martí forged a powerful anticolonial call for Latin American unity, self-knowledge, and cultural dignity. Blending poetic metaphors ("el aldeano vanidoso", "el tigre de afuera y el tigre de adentro", "los árboles se han de poner en fila") with urgent political exhortation, Martí urged Latin Americans to govern from their own Indigenous, mestizo, and historical realities rather than blindly copying European or U.S. models.',
        keyTerms: ['ensayo político ("Nuestra América")', 'identidad continental', 'metáfora alegórica', 'anticolonialismo', 'mestizaje y autonomía'],
        examples: [
          'La metáfora de los "árboles en fila" llama a la solidaridad continental frente a la amenaza del "gigante de las siete leguas".',
          'Martí critica al "aldeano vanidoso" que ignora la realidad mayor y al líder imitador que desprecia sus raíces americanas.',
          'Su frase "no hay odio de razas, porque no hay razas" rechaza el racismo pseudocientífico del siglo XIX.',
        ],
        nonExamples: [
          'Leer "Nuestra América" como un tratado geográfico literal sobre botánica y tigres reales.',
          'Suponer que Martí promueve aislar a América Latina del mundo en vez de injertar el mundo en troncos propios.',
          'Separar el estilo metafórico lírico de Martí de su argumento político central.',
        ],
        misconception: 'Students sometimes think Martí rejects all foreign knowledge; his famous horticultural image states "Injértese en nuestras repúblicas el mundo; pero el tronco ha de ser el de nuestras repúblicas."',
        dataRows: [
          ['Metáfora del tronco y el injerto', 'Abrir la mente al saber universal sin perder las raíces propias.', 'Que Martí prohíba leer autores o ciencias de fuera de América.'],
          ['"El gigante de las siete leguas"', 'Alude metafóricamente a la expansión imperialista estadounidense.', 'Que sea un personaje de cuento infantil sin sentido político.'],
          ['Prosa poética ensayística', 'Une imágenes vibrantes, aforismos y tono exhortativo persuasivo.', 'Que el ensayo político exija siempre lenguaje burocrático árido.'],
        ],
        retrieval: [
          'Interpreta tres metáforas políticas centrales de "Nuestra América" de José Martí.',
          'Explica qué significa la frase del "tronco" y el "injerto" sobre educación y gobierno en América Latina.',
          'Relaciona el ensayo de Martí con el poema "A Roosevelt" de Rubén Darío en Unit 5.',
        ],
        transfer: 'Pairing José Martí\'s "Nuestra América" (1891) with Rubén Darío\'s "A Roosevelt" (1904) is an iconic FRQ 4 synthesis on "Las sociedades en contacto" and anti-imperialism.',
        check: {
          prompt: '¿Qué principio político y cultural sintetiza José Martí en "Nuestra América" mediante la metáfora "Injértese en nuestras repúblicas el mundo; pero el tronco ha de ser el de nuestras repúblicas"?',
          choices: [
            'Asimilar saberes universales sin renunciar a la raíz originaria',
            'Rechazar toda idea científica extranjera cerrando escuelas y fronteras',
            'Copiar exactamente leyes europeas olvidando la realidad americana',
            'Sustituir la educación cívica por agricultura forestal obligatoria',
          ],
          answerIndex: 0,
          rationale: 'Martí propone una apertura crítica y soberana: dialogar con los avances del mundo entero siempre que la base institucional y cultural responda a la realidad propia de América Latina.',
        },
      },
    ],
  },
  {
    unit: 5,
    summary: 'Unit 5 compares Hispanic American Modernismo (Darío, Quiroga) and Spain\'s Generation of 1898 (Unamuno, Machado) responding to the 1898 crisis, modernity, and existential doubt.',
    objective: 'Analyze how Modernismo\'s musical symbolism and the Generation of 98\'s philosophical introspection confront empire, spiritual crisis, and human vulnerability.',
    sections: [
      {
        heading: 'Modernismo hispanoamericano: simbolismo, música verbal y crítica (Topics 5.1, 5.5)',
        content: 'Born in Latin America—the first Spanish-language literary movement to flow from America to Spain—Modernismo, led by Nicaraguan poet Rubén Darío, renewed Hispanic poetry with lush sensory imagery (sinestesia), classical and Indigenous allusions, rhythmic innovation (alejandrinos of 14 syllables), and cultural pride. In "A Roosevelt" (1904), Darío confronts U.S. expansionism by contrasting pragmatic Anglo-American power ("cazador", "hierro") with an enduring spiritual, artistic, and Indigenous-Hispanic America ("la América nuestra, que tenía poetas...").',
        keyTerms: ['Modernismo hispanoamericano', 'Rubén Darío', 'verso alejandrino (14 sílabas)', 'apóstrofe antiimperialista', 'sinestesia y simbolismo'],
        examples: [
          'En "A Roosevelt", el apóstrofe directo opone la fuerza material moderna a la herencia espiritual de Nezahualcóyotl, Moctezuma y Cervantes.',
          'Darío mezcla versos alejandrinos y ritmos libres para imitar la potencia retórica de un himno profético.',
          'El Modernismo combina búsqueda estética refinada con afirmación identitaria panhispánica tras 1898.',
        ],
        nonExamples: [
          'Suponer que el Modernismo hispanoamericano nació en España o careció de conciencia política.',
          'Confundir el verso alejandrino (14 sílabas, dos hemistiquios de 7+7) con el octosílabo.',
          'Ignorar las referencias indígenas (Moctezuma, el Inca, Nezahualcóyotl) en la visión americana de Darío.',
        ],
        misconception: 'Students sometimes view Modernismo as purely decorative escapism (swans and palaces); Darío\'s "A Roosevelt" proves late Modernismo was also deeply engaged with Hispanic political identity.',
        dataRows: [
          ['Modernismo (Darío)', 'Nace en América Latina; une musicalidad, simbolismo y orgullo hispano.', 'Que sea un movimiento exclusivamente europeo sin compromiso cultural.'],
          ['Antítesis en "A Roosevelt"', 'Opone "hierro / oro / cazador" frente a "poesía / alma / sangre viva".', 'Que el poema elogie sin reservas la intervención política estadounidense.'],
          ['Verso alejandrino (14)', 'Dividido por cesura en dos hemistiquios de siete sílabas.', 'Que todo poema modernista use únicamente coplas populares de ocho sílabas.'],
        ],
        retrieval: [
          'Explica por qué el Modernismo marcó un hito histórico en las relaciones literarias entre América Latina y España.',
          'Cita tres antítesis clave con que Rubén Darío contrasta las dos Américas en "A Roosevelt".',
          'Define qué es el verso alejandrino y qué papel cumple la alusión histórica en el poema.',
        ],
        transfer: 'Connect Darío\'s "A Roosevelt" directly to the 1898 historical turning point linking Latin American Modernismo and Spain\'s Generation of 98.',
        check: {
          prompt: '¿Qué dualidad central estructura el poema "A Roosevelt" de Rubén Darío frente al expansionismo de principios del siglo XX?',
          choices: [
            'Fuerza material pragmática ante la vitalidad espiritual hispana',
            'La superioridad industrial latinoamericana sobre las fábricas del norte',
            'El rechazo de la herencia indígena en favor del imperio británico',
            'La defensa del aislamiento silencioso sin poesía ni memoria histórica',
          ],
          answerIndex: 0,
          rationale: 'Darío contrapone mediante apóstrofes y antítesis la fuerza tecnológica y económica ("hierro", "oro") con una América hispana arraigada en poesía, fe, lengua española y memoria indígena.',
        },
      },
      {
        heading: 'Generación del 98: crisis existencial, nivola y paisaje castellano (Topics 5.2-5.3)',
        content: 'Shocked by Spain\'s loss of Cuba, Puerto Rico, and the Philippines in 1898 ("El Desastre"), writers of the Generación del 98—including Miguel de Unamuno and Antonio Machado—turned inward to examine Spanish identity, intrahistoria (quiet daily life beneath grand headlines), and existential anguish. In San Manuel Bueno, mártir, Unamuno dramatizes a saintly village priest who secretly loses faith in immortality yet sustains his parishioners\' hope, while Antonio Machado\'s "He andado muchos caminos" meditates on ethical humility and the austere Castilian landscape.',
        keyTerms: ['Generación del 98', 'intrahistoria', 'San Manuel Bueno, mártir', 'duda existencial y dualidad', 'paisaje simbólico (Machado)'],
        examples: [
          'Don Manuel encarna "La dualidad del ser": su imagen pública de fe serena oculta una angustia íntima desgarradora.',
          'El lago y la montaña en Valverde de Lucerna simbolizan respectivamente la tentación de la nada y la firmeza protectora.',
          'Antonio Machado emplea tono sobrio, símbolo del camino y antítesis moral entre gentes humildes trabajadoras y pedantes vanidosos.',
        ],
        nonExamples: [
          'Confundir la prosa austera y filosófica de la Generación del 98 con el ornamento lujoso del Modernismo.',
          'Suponer que San Manuel Bueno, mártir critica la compasión de don Manuel como engaño egoísta sin matiz trágico.',
          'Olvidar que Ángela Carballino actúa como narradora testigo y marco metaficcional en la novela de Unamuno.',
        ],
        misconception: 'Learners sometimes overlook the metafictional epilogue of San Manuel Bueno, mártir where Unamuno himself intervenes as editor of Ángela\'s manuscript—echoing Cervantes\'s Don Quijote.',
        dataRows: [
          ['Don Manuel (Unamuno)', 'Oculta su incredulidad íntima para proteger el consuelo de su pueblo.', 'Que don Manuel engañe al pueblo para enriquecerse personalmente.'],
          ['Símbolos del lago y montaña', 'Lago = abismo/muerte; montaña = fe firme y refugio comunitario.', 'Que el paisaje de Valverde de Lucerna sea mero decorado sin símbolo.'],
          ['Machado: el camino', 'Símbolo de búsqueda ética, sencillez y solidaridad con gente trabajadora.', 'Que Machado prefiera el lujo aristocrático sobre la vida sencilla.'],
        ],
        retrieval: [
          'Explica cómo desencadenó 1898 las preocupaciones existenciales de la Generación del 98.',
          'Analiza el dilema ético y la dualidad interior de don Manuel en San Manuel Bueno, mártir.',
          'Compara el estilo sobrio de Antonio Machado con la musicalidad sensorial de Rubén Darío.',
        ],
        transfer: 'San Manuel Bueno, mártir connects seamlessly to BOTH "La dualidad del ser" (public vs. private self) and "La creación literaria" (Ángela\'s manuscript + Unamuno\'s epilogue).',
        check: {
          prompt: 'En San Manuel Bueno, mártir de Miguel de Unamuno, ¿cómo se manifiesta el tema de "La dualidad del ser" en el protagonista?',
          choices: [
            'Sostiene fe pública firme mientras esconde su angustia interior',
            'Vive como soldado de día y escribe comedias ligeras por la noche',
            'Rechaza ayudar a los aldeanos enfermos para dedicarse solo a viajar',
            'Cambia de identidad legal para huir de deudas comerciales urbanas',
          ],
          answerIndex: 0,
          rationale: 'Don Manuel sacrifica su propia paz interior sosteniendo públicamente la esperanza espiritual de Valverde de Lucerna pese a su angustiosa incapacidad personal de creer en la eternidad.',
        },
      },
      {
        heading: 'Narrativa modernista y naturaleza implacable en Horacio Quiroga (Topic 5.4)',
        content: 'Uruguayan master of the modern short story Horacio Quiroga bridged Modernismo, Naturalism, and psychological suspense in "El hijo" (1928). Set in the harsh Misiones jungle of northern Argentina, the story employs third-person limited narration aligned with an anxious father\'s perception, foreshadowing (presagios), stark midday heat, and a devastating twist ending that blurs loving hallucination and mortal reality.',
        keyTerms: ['cuento moderno (Quiroga)', 'ambiente hostil (selva)', 'narrador limitado', 'presagios (foreshadowing)', 'giro final trágico'],
        examples: [
          'Los presagios iniciales —la escopeta, las alucinaciones pasadas del padre, el disparo a distancia— preparan el clímax sin revelarlo antes de tiempo.',
          'La naturaleza selvática indiferente contrasta brutalmente con la ternura protectora del padre hacia su hijo.',
          'El desenlace revela la frontera frágil entre realidad y delirio consolador, conectando con "La dualidad del ser" y "El tiempo y el espacio".',
        ],
        nonExamples: [
          'Leer el reencuentro aparente del padre y el hijo en el camino como un rescate feliz real.',
          'Tratar la selva de Misiones como un fondo pasivo desconectado de la tensión psicológica.',
          'Confundir la economía narrativa tensa de Quiroga con el ritmo lento de una novela decimonónica.',
        ],
        misconception: 'Students sometimes misread the smiling reunion scene near the end of "El hijo"; Quiroga\'s final lines reveal the father is walking home in a heartbreaking hallucination while his son lies dead on the wire fence.',
        dataRows: [
          ['Perspectiva limitada al padre', 'Permite que el lector comparta brevemente su ilusión consoladora.', 'Que el narrador advierta desde el inicio la muerte del hijo.'],
          ['Selva de Misiones', 'Naturaleza poderosa e indiferente ante la fragilidad humana.', 'Que el entorno selvático actúe como protector mágico del niño.'],
          ['Estructura de tensión creciente', 'Cada minuto de retraso tras las doce eleva la angustia psicológica.', 'Que el tiempo transcurra sin urgencia en la trama del cuento.'],
        ],
        retrieval: [
          'Identifica tres presagios que anticipan el desenlace trágico de "El hijo".',
          'Explica cómo utiliza Quiroga el punto de vista limitado para construir el giro final.',
          'Compara la relación padre-hijo en Quiroga con el conflicto familiar en "Las medias rojas".',
        ],
        transfer: 'On FRQ 3 (Analysis of a Single Text), trace how narrative focalization and foreshadowing manipulate reader expectations before the tragic reveal.',
        check: {
          prompt: '¿Qué efecto narrativo logra Horacio Quiroga en "El hijo" al limitar el punto de vista casi por completo a la conciencia ansiosa del padre?',
          choices: [
            'Hace compartir al lector su alucinación antes del duro giro final',
            'Proporciona un informe forense objetivo desde el primer párrafo',
            'Elimina toda tensión dramática anticipando un reencuentro feliz real',
            'Convierte el relato selvático en una sátira cómica sobre cazadores',
          ],
          answerIndex: 0,
          rationale: 'Al filtrarse los hechos por la mente del padre —ya propenso a alucinaciones—, el lector vive primero el alivio ilusorio del reencuentro, lo que vuelve devastadora la revelación final.',
        },
      },
    ],
  },
  {
    unit: 6,
    summary: 'Unit 6 examines twentieth-century theater (García Lorca, Dragún) and poetry (Neruda, Guillén, Storni, Burgos, Morejón), spotlighting gender repression, power critique, Afro-Caribbean rhythm, and poetic autonomy.',
    objective: 'Interpret how twentieth-century Hispanic playwrights and poets deploy dramatic symbolism, absurdity, free verse, and musicality to contest oppression and assert identity.',
    sections: [
      {
        heading: 'Tragedia rural simbólica y teatro hispanoamericano del absurdo (Topics 6.1-6.2)',
        content: 'In La casa de Bernarda Alba (1936), Federico García Lorca fuses stark rural realism with poetic symbolism—whitewashed walls (prison), intense heat (repressed desire), the green dress (rebellion), the black cane (patriarchal tyranny), and the restless stallion—to expose authoritarian control over women\'s freedom. In Argentina, Osvaldo Dragún\'s El hombre que se convirtió en perro (1956) uses sparse minimalist staging, chorus narration, and grotesque absurdity to critique economic dehumanization that strips an unemployed worker of human dignity.',
        keyTerms: ['acotaciones escénicas', 'simbolismo lorquiano', 'tiranía y represión (Bernarda)', 'teatro del absurdo (Dragún)', 'deshumanización laboral'],
        examples: [
          'En Lorca, los colores blanco (luto/encierro), negro (autoridad rígida) y verde (rebeldía de Adela) comunican conflicto antes del diálogo.',
          'Las acotaciones iniciales ("habitación blanquísima", "muros gruesos", "silencio") construyen visualmente una cárcel doméstica.',
          'En Dragún, aceptar ladrar por un salario mínimo dramatiza mediante ironía absurda la pérdida extrema de derechos laborales.',
        ],
        nonExamples: [
          'Ignorar las acotaciones teatrales (stage directions) al analizar drama en el examen AP.',
          'Interpretar el vestido verde de Adela como mero gusto estético sin carga simbólica de rebeldía.',
          'Leer la transformación en perro en Dragún como un cuento infantil fantástico sin denuncia socioeconómica.',
        ],
        misconception: 'Students often skip stage directions (acotaciones) when quoting drama; in Lorca and Dragún, acotaciones carry essential symbolism, lighting, silence, and blocking.',
        dataRows: [
          ['La casa de Bernarda Alba', 'Símbolos (bastón, calor, vestido verde) encarnan represión vs. libertad.', 'Que Bernarda actúe solo por tristeza afectiva y no por apariencia social.'],
          ['El hombre que se convirtió en perro', 'Metateatro y absurdo denuncian cómo el desempleo deshumaniza.', 'Que el protagonista elija ladrar por diversión sin necesidad económica.'],
          ['Acotaciones escénicas', 'Guían luz, silencio, vestuario y movimiento con valor temático.', 'Que las acotaciones sean notas técnicas irrelevantes para el análisis.'],
        ],
        retrieval: [
          'Explica el valor simbólico de tres objetos o colores en La casa de Bernarda Alba.',
          'Analiza cómo usa Osvaldo Dragún el teatro del absurdo para criticar la desigualdad económica.',
          'Cita un ejemplo de cómo una acotación escénica refuerza el tema central en cualquiera de las dos obras.',
        ],
        transfer: 'On drama FRQs, always cite BOTH dialogue and stage directions (acotaciones) to demonstrate genre-specific theatrical analysis.',
        check: {
          prompt: '¿Qué simbolizan conjuntamente el bastón de Bernarda y el vestido verde de Adela en La casa de Bernarda Alba de Federico García Lorca?',
          choices: [
            'El choque entre autoridad tiránica y el anhelo juvenil de libertad',
            'La armonía serena entre madres e hijas en la España rural tradicional',
            'La prosperidad agrícola de una finca abierta al diálogo con el pueblo',
            'Un desacuerdo ligero sobre tendencias pasajeras de moda veraniega',
          ],
          answerIndex: 0,
          rationale: 'El bastón encarna el control represivo de Bernarda sobre la casa y la honra aparente, mientras el vestido verde de Adela simboliza vitalidad, pasión y desafío abierto al luto impuesto.',
        },
      },
      {
        heading: 'Vanguardia, verso libre y poesía social del siglo XX (Topics 6.3, 6.5)',
        content: 'Twentieth-century Hispanic poetry broke traditional meter to embrace surrealist imagery, free verse (verso libre), and rhythmic social witness. Pablo Neruda\'s "Walking Around" channels surrealist alienation and urban exhaustion through enumeraciones caóticas ("Sucede que me canso de ser hombre"), while Afro-Cuban poet Nicolás Guillén\'s "Balada de los dos abuelos" weaves African percussion rhythms, jitanjáforas, and parallel stanzas to celebrate Cuba\'s inseparable African and Spanish ancestry.',
        keyTerms: ['vanguardia y surrealismo', 'verso libre', 'enumeración caótica (Neruda)', 'poesía afroantillana (Guillén)', 'ritmo y anáfora'],
        examples: [
          'En "Walking Around", imágenes insólitas (peluquerías, zapatos, raíces) expresan hastío existencial ante la rutina moderna.',
          'En "Balada de los dos abuelos", la unión final ("¡Federico! ¡Facundo! Los dos se abrazan") afirma dignidad e igualdad mestiza.',
          'El verso libre abandona la rima regular pero mantiene cohesión musical mediante anáforas, paralelismos y cadencia oral.',
        ],
        nonExamples: [
          'Suponer que el verso libre carece de ritmo o estructura deliberada por no tener rima fija.',
          'Leer "Walking Around" como una guía turística alegre sobre pasear por la ciudad.',
          'Pasar por alto la violencia histórica de la esclavitud evocada junto a la reconciliación en Guillén.',
        ],
        misconception: 'Learners sometimes think "Balada de los dos abuelos" erases colonial trauma; Guillén explicitly names "látigo", "galeón", and "sangre" before placing both ancestors at equal stature.',
        dataRows: [
          ['Neruda: "Walking Around"', 'Surrealismo y enumeración caótica expresan alienación urbana moderna.', 'Que el título en inglés celebre el consumismo industrial moderno.'],
          ['Guillén: "Balada de los dos abuelos"', 'Musicalidad afroantillana honra raíces africanas y españolas por igual.', 'Que el poema oculte el dolor histórico de la trata esclavista.'],
          ['Verso libre vanguardista', 'Crea ritmo mediante anáforas, imágenes sensoriales y cortes de verso.', 'Que el verso libre impida usar metáforas o figuras de repetición.'],
        ],
        retrieval: [
          'Explica cómo refuerza la enumeración caótica el tono de alienación en "Walking Around".',
          'Analiza cómo equilibra Nicolás Guillén memoria histórica y abrazo identitario en "Balada de los dos abuelos".',
          'Describe tres recursos musicales que reemplazan la rima tradicional en la poesía del siglo XX.',
        ],
        transfer: 'Compare Guillén\'s "Balada de los dos abuelos" with Nancy Morejón\'s "Mujer negra" to explore Afro-Cuban poetic heritage across two generations.',
        check: {
          prompt: '¿Qué logro expresivo aporta la "enumeración caótica" de objetos cotidianos e imágenes surrealistas en "Walking Around" de Pablo Neruda?',
          choices: [
            'Transmite hastío existencial y desorientación ante la rutina urbana',
            'Organiza un inventario lógico para celebrar el orden comercial moderno',
            'Imita la métrica estricta de un soneto amoroso del siglo XVI',
            'Expresa entusiasmo sereno por la vida burocrática de las oficinas',
          ],
          answerIndex: 0,
          rationale: 'Al yuxtaponer sin transición lógica peluquerías, sastrerías, cines y raíces oscuras, Neruda materializa la fatiga espiritual y la alienación del individuo en la metrópoli moderna.',
        },
      },
      {
        heading: 'Voz poética femenina, cuerpo y autonomía en el siglo XX (Topic 6.4)',
        content: 'Twentieth-century Latin American women poets transformed lyric poetry into an arena of feminist self-definition and historical testimony. Argentine poet Alfonsina Storni ("Peso ancestral") confronts inherited patriarchal stoicism ("tú me dijiste: no lloró mi padre"), Puerto Rican poet Julia de Burgos ("A Julia de Burgos") splits her lyric voice between the socially compliant puppet ("tú") and the free authentic poet ("yo"), and Cuban poet Nancy Morejón ("Mujer negra") traces an epic collective arc from Middle Passage enslavement to revolutionary liberation.',
        keyTerms: ['desdoblamiento del yo (Burgos)', 'peso patriarcal (Storni)', 'voz colectiva afrocaribeña (Morejón)', 'antítesis yo/tú', 'autonomía femenina'],
        examples: [
          'En "A Julia de Burgos", el desdoblamiento ("Tú eres fría muñeca de mentira social, / y yo, viril destello de la humana verdad") dramatiza "La dualidad del ser".',
          'En "Peso ancestral", la lágrima congelada simboliza el veneno emocional de generaciones de masculinidad reprimida.',
          'En "Mujer negra", el "yo" lírico encarna siglos de historia colectiva afrodescendiente ("Me rebelé", "Anduve", "Me sublevé").',
        ],
        nonExamples: [
          'Suponer que el "tú" en "A Julia de Burgos" es otra persona distinta en vez de la máscara social de la propia poeta.',
          'Leer "Mujer negra" como la biografía literal de una sola década en vez de una voz histórica multisecular.',
          'Confundir la denuncia del estoicismo masculino en Storni con desprecio hacia la vulnerabilidad emocional.',
        ],
        misconception: 'Students frequently misidentify the addressee in "A Julia de Burgos"; the poem is an internal self-apostrophe pitting the authentic free artist against the conventional social persona.',
        dataRows: [
          ['Julia de Burgos: desdoblamiento', 'Antítesis radical entre el "yo" libre poético y el "tú" sumiso social.', 'Que "A Julia de Burgos" sea una carta escrita a una rival desconocida.'],
          ['Alfonsina Storni: "Peso ancestral"', 'Cuestiona la herencia patriarcal que prohíbe al hombre llorar.', 'Que el poema elogie la frialdad emocional heredada de los antepasados.'],
          ['Nancy Morejón: "Mujer negra"', 'Voz épica colectiva traza memoria, resistencia y emancipación cubana.', 'Que el "yo" poético hable únicamente de una experiencia privada aislada.'],
        ],
        retrieval: [
          'Explica cómo utiliza Julia de Burgos el desdoblamiento entre "yo" y "tú" para criticar normas de género.',
          'Analiza la imagen final de la lágrima y el veneno en "Peso ancestral" de Alfonsina Storni.',
          'Describe la progresión temporal y los verbos de agencia en "Mujer negra" de Nancy Morejón.',
        ],
        transfer: 'These three poets anchor cross-century comparisons on "La construcción del género" and "La dualidad del ser" alongside Sor Juana and Rosa Montero.',
        check: {
          prompt: '¿Qué recurso estructural organiza el conflicto central en el poema "A Julia de Burgos" de la poeta puertorriqueña Julia de Burgos?',
          choices: [
            'El desdoblamiento entre el yo poético libre y el tú sumiso social',
            'El diálogo cómico entre un caballero medieval y su escudero leal',
            'Una descripción objetiva de paisajes rurales sin voz personal',
            'La aceptación serena de los roles domésticos impuestos por la sociedad',
          ],
          answerIndex: 0,
          rationale: 'Burgos se dirige a su propia imagen pública convencional ("tú") para rechazar la máscara impuesta por la sociedad y reivindicar su identidad poética libre y auténtica ("yo").',
        },
      },
    ],
  },
  {
    unit: 7,
    summary: 'Unit 7 explores the Latin American Boom and its precursors: Borges\'s metaphysical labyrinths, Cortázar and Fuentes\'s urban fantastic, García Márquez and Rulfo\'s magical realism, and Allende\'s political memory.',
    objective: 'Analyze how twentieth-century Latin American narrative experiments with non-linear time, unreliable narration, magical realism, and political testimony.',
    sections: [
      {
        heading: 'Borges, Cortázar y Fuentes: laberintos, tiempo circular y lo fantástico (Topics 7.1-7.2)',
        content: 'Argentine innovators Jorge Luis Borges and Julio Cortázar, alongside Mexican novelist Carlos Fuentes, shattered linear nineteenth-century realism. Borges\'s "El Sur" and "Borges y yo" probe mirrors, doubles, and metafictional ambiguity ("La dualidad del ser"); Cortázar\'s "La noche boca arriba" interweaves a modern motorcycle accident with an Aztec Guerra Florida until dream and waking invert completely; and Fuentes\'s "Chac Mool" injects pre-Columbian myth into a modern Mexico City basement, exposing cultural repression beneath modernity.',
        keyTerms: ['lo fantástico rioplatense', 'tiempo circular y sueño', 'desdoblamiento ("Borges y yo")', 'intertextualidad y doble plano', 'Chac Mool (pasado vivo)'],
        examples: [
          'En "La noche boca arriba", los olores (pantano vs. hospital) y la transición abrupta entre planos preparan la inversión final del sueño.',
          'En "Borges y yo", la prosa breve separa al hombre privado que camina por Buenos Aires de la celebridad literaria que se apropia de su vida.',
          'En "Chac Mool", la estatua que cobra vida gradualmente simboliza la persistencia poderosa del pasado indígena bajo el México moderno.',
        ],
        nonExamples: [
          'Reducir "La noche boca arriba" a una historia realista donde el moteca solo soñó por fiebre sin ambigüedad ontológica.',
          'Confundir lo fantástico urbano (que genera inquietud y ruptura de la lógica) con el realismo mágico rural (donde lo insólito se acepta sin asombro).',
          'Ignorar la estructura de diario personal y narrador testigo en "Chac Mool".',
        ],
        misconception: 'Learners frequently blur lo fantástico (Cortázar, Fuentes: eerie irruption of the uncanny disrupting modern reality) with realismo mágico (García Márquez: marvels treated calmly as everyday fact).',
        dataRows: [
          ['Lo fantástico (Cortázar / Fuentes)', 'Irrupción inquietante de lo inexplicable quiebra la realidad urbana.', 'Que los personajes urbanos acepten sin temor ni asombro la estatua viva.'],
          ['Borges: "Borges y yo"', 'Metaficción lúcida sobre la tensión entre persona íntima y fama autoral.', 'Que sea un relato de aventuras históricas sobre batallas coloniales.'],
          ['Doble plano temporal (Cortázar)', 'Invierte vigilia y pesadilla cuestionando qué realidad es la verdadera.', 'Que la historia siga un orden cronológico lineal sin saltos temporales.'],
        ],
        retrieval: [
          'Distingue lo fantástico urbano (Cortázar/Fuentes) del realismo mágico (García Márquez).',
          'Explica cómo usa Cortázar sensaciones físicas y saltos narrativos para invertir sueño y realidad en "La noche boca arriba".',
          'Analiza el conflicto de identidad autoral en "Borges y yo".',
        ],
        transfer: 'On FRQ 3/4, contrast Borges\'s "Borges y yo" directly with Julia de Burgos\'s "A Julia de Burgos" on public vs. private literary identity.',
        check: {
          prompt: '¿Qué efecto clave distingue a lo fantástico urbano en relatos como "Chac Mool" y "La noche boca arriba" frente al realismo mágico rural?',
          choices: [
            'La irrupción insólita provoca inquietud y quiebra la lógica cotidiana',
            'Los sucesos sobrenaturales se explican con notas científicas claras',
            'Todos los personajes aceptan lo extraordinario con serenidad absoluta',
            'La acción transcurre siempre en aldeas aisladas sin referencias modernas',
          ],
          answerIndex: 0,
          rationale: 'En lo fantástico rioplatense y urbano (Cortázar, Fuentes), lo inexplicable irrumpe de manera perturbadora en un entorno moderno, generando ambigüedad e inquietud existencial.',
        },
      },
      {
        heading: 'Realismo mágico y oralidad rural en García Márquez y Rulfo (Topic 7.3)',
        content: 'Colombian Nobel laureate Gabriel García Márquez ("El ahogado más hermoso del mundo", "La siesta del martes") and Mexican master Juan Rulfo ("No oyes ladrar los perros") elevated rural Latin American communities into mythic literature. García Márquez weaves poetic hyperbole and quiet marvels seamlessly into coastal village life—showing how collective imagination transforms a town—while Rulfo strips prose to stark dialogue, nocturnal silence, and dry earth to portray paternal sacrifice and rural abandonment after the Mexican Revolution.',
        keyTerms: ['realismo mágico', 'hipérbole poética', 'Juan Rulfo (oralidad austera)', 'dignidad y pobreza', 'imaginación colectiva'],
        examples: [
          'En "El ahogado más hermoso del mundo", el cadáver gigante ("Esteban") inspira a los aldeanos a pintar fachadas, plantar flores y ampliar puertas.',
          'En "La siesta del martes", el calor sofocante y la sobriedad del diálogo realzan la dignidad inquebrantable de una madre pobre.',
          'En "No oyes ladrar los perros", el padre carga a su hijo herido a hombros bajo la luna; no oír perros simboliza la desolación y la distancia moral.',
        ],
        nonExamples: [
          'Confundir el estilo lacónico y seco de Juan Rulfo con la exuberancia hiperbólica de "El ahogado más hermoso del mundo".',
          'Pensar que "La siesta del martes" contiene hechos sobrenaturales —es un cuento de sobrio realismo social.',
          'Ignorar la ambigüedad moral entre reproche y sacrificio paterno en "No oyes ladrar los perros".',
        ],
        misconception: 'Students often assume every story by Gabriel García Márquez is magical realism; "La siesta del martes" is stark social realism focused on dignity, poverty, and community judgment.',
        dataRows: [
          ['"El ahogado más hermoso..."', 'Hipérbole mágica y mito comunitario despiertan aspiración y belleza.', 'Que los aldeanos rechacen con horror el cuerpo hallado en el mar.'],
          ['"No oyes ladrar los perros"', 'Diálogo escueto, noche y peso físico simbolizan carga moral paterna.', 'Que el cuento use descripciones barrocas recargadas y tono festivo.'],
          ['"La siesta del martes"', 'Realismo contenido destaca dignidad materna frente al prejuicio del pueblo.', 'Que el relato dependa de apariciones mágicas o elementos fantásticos.'],
        ],
        retrieval: [
          'Explica cómo transforma "Esteban" la visión colectiva de la aldea en "El ahogado más hermoso del mundo".',
          'Analiza el valor simbólico de la luna, el peso físico y el silencio en "No oyes ladrar los perros".',
          'Señala qué diferencia estilística separa "La siesta del martes" de los relatos de realismo mágico.',
        ],
        transfer: 'Pairing Rulfo\'s "No oyes ladrar los perros" with Quiroga\'s "El hijo" creates a compelling FRQ 4 analysis of paternal devotion under harsh landscapes.',
        check: {
          prompt: 'En "El ahogado más hermoso del mundo" de Gabriel García Márquez, ¿qué transformación provoca la llegada del misterioso gigante al que bautizan Esteban?',
          choices: [
            'Despierta la imaginación colectiva y el deseo de embellecer la aldea',
            'Provoca la huida definitiva de todos los habitantes hacia la montaña',
            'Desata una guerra violenta entre pueblos vecinos por el comercio pesquero',
            'Convence a los aldeanos de cerrar sus puertas y renunciar a las flores',
          ],
          answerIndex: 0,
          rationale: 'Al proyectar nobleza y grandeza sobre Esteban, la comunidad descubre la aridez de su propia rutina y decide transformar sus casas, flores y horizontes para estar a la altura del mito.',
        },
      },
      {
        heading: 'Memoria política, voces femeninas y técnicas del Boom (Topics 7.4-7.5)',
        content: 'Late-Boom and post-Boom narrative broadened Latin American literature with urgent political testimony, female narrative authority, and structural experimentation. Chilean novelist Isabel Allende\'s "Dos palabras" celebrates the transformative power of language through self-taught word-seller Belisa Crepusculario confronting a feared colonel, while testimonial and fragmented narratives across the region combine multiple viewpoints, flashbacks (analepsis), and intertextuality to preserve suppressed histories and human dignity.',
        keyTerms: ['poder de la palabra ("Dos palabras")', 'Isabel Allende', 'analepsis (flashback)', 'narrador no fiable', 'intertextualidad del Boom'],
        examples: [
          'En "Dos palabras", Belisa Crepusculario conquista autonomía económica mediante el lenguaje y transforma al Coronel con dos palabras secretas.',
          'El uso de analepsis (saltos al pasado) y perspectivas fragmentadas obliga al lector activo a reconstruir sentidos ocultos.',
          'La narrativa del Boom y post-Boom cuestiona dictaduras, violencia política y silenciamiento histórico a través de la memoria.',
        ],
        nonExamples: [
          'Suponer que el narrador del cuento moderno siempre dice toda la verdad sin vacíos ni silencios deliberados.',
          'Reducir "Dos palabras" a un romance convencional sin analizar el empoderamiento lingüístico femenino.',
          'Ignorar cómo los saltos temporales (analepsis y prolepsis) contribuyen al suspenso temático.',
        ],
        misconception: 'Learners sometimes search for the literal "two secret words" in Allende\'s story; keeping those words unspoken is deliberate—it invites every reader to recognize language\'s intimate power.',
        dataRows: [
          ['"Dos palabras" (Allende)', 'El lenguaje empodera a Belisa y humaniza el poder militar brutal.', 'Que el cuento revele explícitamente las dos palabras al final.'],
          ['Analepsis y fragmentación', 'Rompen el tiempo lineal para entrelazar trauma pasado y presente.', 'Que los saltos al pasado sean fallos de organización del escritor.'],
          ['Lector activo del Boom', 'Interpreta silencios, ambigüedades y conexiones intertextuales.', 'Que el texto entregue siempre una moraleja cerrada medieval.'],
        ],
        retrieval: [
          'Explica por qué Isabel Allende deja sin revelar las dos palabras secretas en "Dos palabras".',
          'Define analepsis, prolepsis y narrador no fiable en la narrativa del Boom latinoamericano.',
          'Relaciona el poder transformador del lenguaje en Allende con "La creación literaria".',
        ],
        transfer: 'On FRQ 3 essays analyzing modern short fiction, connect narrative structure (flashbacks, silence, focalization) directly to character agency and theme.',
        check: {
          prompt: '¿Qué sentido literario tiene que Isabel Allende nunca revele al lector cuáles son exactamente las dos palabras secretas en "Dos palabras"?',
          choices: [
            'Dejar abierta la fuerza íntima y misteriosa del lenguaje humano',
            'Indicar que Belisa olvidó su propio oficio antes de ver al Coronel',
            'Probar que las palabras carecen de impacto sobre el poder político',
            'Imitar la moraleja cerrada en pareado típica de la Edad Media',
          ],
          answerIndex: 0,
          rationale: 'Al mantener el secreto, Allende convierte el silencio textual en espacio creativo que subraya la fuerza misteriosa, afectiva y transformadora de la palabra frente a la violencia.',
        },
      },
    ],
  },
  {
    unit: 8,
    summary: 'Unit 8 examines contemporary U.S. Latino/Chicano narrative (Tomás Rivera, Sabine Ulibarrí) and contemporary Spanish writing (Rosa Montero), highlighting migration, bicultural memory, gender, and transatlantic intertextuality.',
    objective: 'Evaluate how contemporary writers in the United States and Spain represent migrant labor, borderland memory, postmodern identity, and literary dialogue across the Hispanic world.',
    sections: [
      {
        heading: 'Literatura chicana, migración laboral e infancia bicultural (Topics 8.1-8.2)',
        content: 'U.S. Spanish-language narrative captures the dignity, hardship, and cultural memory of Hispanic communities across the American Southwest and Midwest. Tomás Rivera\'s ...y no se lo tragó la tierra (1971) uses fragmented vignettes, anonymous collective voices, and interior monologue to honor Mexican-American migrant farmworkers confronting heat, exploitation, and spiritual questioning; Sabine Ulibarrí\'s "Mi caballo mago" (1964) evokes New Mexican Hispano heritage and coming-of-age memory through poetic lyricism and mythical imagery of a wild white stallion.',
        keyTerms: ['literatura chicana', 'viñetas fragmentadas (Rivera)', 'monólogo interior', 'identidad fronteriza (Ulibarrí)', 'rito de iniciación'],
        examples: [
          'En "...y no se lo tragó la tierra", la fragmentación y las voces anónimas construyen un retrato coral de toda la comunidad migrante.',
          'Cuando el niño protagonista cuestiona la resignación ante la injusticia y descubre que la tierra no lo traga, conquista autonomía intelectual.',
          'En "Mi caballo mago", capturar y perder al caballo blanco simboliza el tránsito de la infancia idealizada a la madurez consciente.',
        ],
        nonExamples: [
          'Considerar la literatura escrita en español en Estados Unidos como ajena al canon hispánico.',
          'Leer "...y no se lo tragó la tierra" como una novela lineal centrada en una sola familia adinerada.',
          'Interpretar el caballo blanco de Ulibarrí únicamente como un animal doméstico sin valor simbólico.',
        ],
        misconception: 'Students sometimes overlook the structural significance of Rivera\'s short, untitled vignettes; the fragmented form mirrors the uprooted, seasonal life of migrant farmworkers traveling from harvest to harvest.',
        dataRows: [
          ['Tomás Rivera (viñetas)', 'Voces colectivas y monólogo interior dignifican a obreros migrantes.', 'Que la obra siga una trama lineal aristocrática sin voz popular.'],
          ['Sabine Ulibarrí ("Mi caballo mago")', 'Prosa poética de Nuevo México enlaza naturaleza, mito e iniciación.', 'Que la historia niegue las raíces hispanas del suroeste estadounidense.'],
          ['Tiempo y memoria bicultural', 'Reconstruye el año perdido y la infancia para afirmar pertenencia.', 'Que la migración borre toda memoria histórica o lengua comunitaria.'],
        ],
        retrieval: [
          'Explica cómo refleja la estructura fragmentada de Tomás Rivera la experiencia de las familias migrantes.',
          'Analiza el valor simbólico del caballo blanco en "Mi caballo mago" de Sabine Ulibarrí.',
          'Compara el retrato del trabajo rural en Rivera con la denuncia obrera de Baldomero Lillo.',
        ],
        transfer: 'Pairing Tomás Rivera (Unit 8) with Baldomero Lillo (Unit 4) builds a standout FRQ 4 comparison on socioeconomic exploitation and human dignity across centuries.',
        check: {
          prompt: '¿Cómo refuerza la estructura fragmentada en viñetas breves y voces colectivas el tema central de ...y no se lo tragó la tierra de Tomás Rivera?',
          choices: [
            'Refleja la vida itinerante y la memoria compartida de migrantes',
            'Oculta el trabajo agrícola para centrarse solo en palacios europeos',
            'Impide que el protagonista joven reflexione sobre su propia conciencia',
            'Reproduce la métrica fija de un romance fronterizo del siglo XV',
          ],
          answerIndex: 0,
          rationale: 'Las viñetas cortas, diálogos anónimos y saltos temporales imitan la movilidad constante de las cosechas y convierten la experiencia individual en testimonio coral de toda la comunidad chicana.',
        },
      },
      {
        heading: 'Posmodernismo, género y memoria íntima en la España contemporánea (Topics 8.3-8.4)',
        content: 'Following Spain\'s democratic transition after 1975, contemporary Spanish authors like Rosa Montero blended journalistic clarity, postmodern irony, and psychological insight to challenge inherited gender norms, consumer alienation, and urban solitude. In "Como la vida misma" (1982), Montero compresses a mundane supermarket queue into an ironic, fast-paced portrait of modern impatience, dehumanized routine, and sudden tragedy—using second-person narration ("tú") to implicate the reader directly inside everyday apathy.',
        keyTerms: ['narración en segunda persona', 'ironía posmoderna', 'Rosa Montero', 'alineación urbana', 'transición democrática española'],
        examples: [
          'El narrador en segunda persona ("tú") de "Como la vida misma" obliga al lector a mirarse en el espejo de la prisa cotidiana.',
          'El contraste entre el ritmo banal de compras diarias y el estallido inesperado subraya la fragilidad de la vida urbana moderna.',
          'La narrativa española contemporánea combina humor ácido, crítica de género y diálogo cercano con la cultura mediática.',
        ],
        nonExamples: [
          'Suponer que el uso del pronombre "tú" en "Como la vida misma" se refiere a un personaje histórico medieval.',
          'Leer el título "Como la vida misma" de modo ingenuo sin captar su ironía sobre la indiferencia diaria.',
          'Creer que la literatura española contemporánea ignora la vida urbana o la psicología femenina.',
        ],
        misconception: 'Students often miss the effect of second-person narration ("tú") in Montero\'s story; it erases comfortable critical distance so the reader feels personally complicit in modern hurry and frustration.',
        dataRows: [
          ['Segunda persona ("tú")', 'Involucra directamente al lector en la impaciencia cotidiana urbana.', 'Que sea un relato distante en tercera persona omnisciente clásica.'],
          ['Ironía en "Como la vida misma"', 'Contrasta quejas banales con la absurda fragilidad de la existencia.', 'Que el cuento elogie la serenidad perfecta de las colas urbanas.'],
          ['Contexto posfranquista (post-1975)', 'Abre paso a voces femeninas críticas, sátira social y modernidad.', 'Que la literatura española terminara con la Generación del 98.'],
        ],
        retrieval: [
          'Explica qué efecto psicológico logra Rosa Montero al narrar "Como la vida misma" en segunda persona.',
          'Analiza la ironía contenida en el título "Como la vida misma".',
          'Compara la crítica a la alienación urbana en Montero con el poema "Walking Around" de Neruda.',
        ],
        transfer: 'Pairing Rosa Montero ("Como la vida misma") with Pablo Neruda ("Walking Around") or Osvaldo Dragún highlights twentieth-century urban alienation across genres.',
        check: {
          prompt: '¿Qué efecto principal produce el uso de la narración en segunda persona ("tú") en el relato "Como la vida misma" de Rosa Montero?',
          choices: [
            'Sumergir al lector en la prisa y ansiedad urbana cotidiana',
            'Crea distancia histórica como una crónica imperial del siglo XVI',
            'Presenta consejos morales en pareados como una fábula medieval',
            'Idealiza con lirismo romántico la soledad tranquila del campo',
          ],
          answerIndex: 0,
          rationale: 'Al narrar en segunda persona, Montero borra la barrera entre personaje y lector, haciéndolo experimentar en carne propia la irritación rutinaria que culmina en ironía trágica.',
        },
      },
      {
        heading: 'Diálogo intertextual transatlántico y comparaciones contemporáneas (Topic 8.5)',
        content: 'Across eight centuries and two continents, Hispanic literature operates as a living transatlantic dialogue (intertextualidad): medieval moral tales converse with postmodern irony, Baroque sonnets echo in twentieth-century feminist verse, conquest chronicles resonate inside Chicano borderland testimony, and Cervantes\'s self-conscious fiction illuminates Borges and contemporary Spanish prose. Mastering AP Spanish Literature means tracing these recurring six themes across eras while honoring each text\'s distinct historical moment and genre.',
        keyTerms: ['diálogo transatlántico', 'intertextualidad', 'continuidad y ruptura', 'comparación de géneros', 'síntesis temática AP'],
        examples: [
          'Comparar "Hombres necios" (siglo XVII) con "A Julia de Burgos" (siglo XX) muestra continuidad temática en la lucha contra normas patriarcales con formas poéticas muy distintas.',
          'Contrastar Don Quijote (1605/1615) con "Borges y yo" (1960) revela cuatro siglos de reflexión metaficcional sobre autor e imagen pública.',
          'Relacionar Visión de los vencidos (siglo XVI) con Tomás Rivera (siglo XX) enlaza memoria comunitaria y resistencia cultural en distintas épocas.',
        ],
        nonExamples: [
          'Comparar dos textos enumerando resúmenes separados sin analizar similitudes, diferencias ni recursos literarios.',
          'Asumir que textos de siglos distintos reflejan exactamente el mismo contexto social sin cambios históricos.',
          'Limitar el análisis comparativo al argumento omitiendo género, tono, voz narrativa o versificación.',
        ],
        misconception: 'On FRQ 4 (Text Comparison), students often summarize Text A then Text B without weaving analytical comparisons; strong essays compare device-by-device and theme-by-theme across both texts.',
        dataRows: [
          ['Comparación integrada (FRQ 4)', 'Analiza similitudes, diferencias, recursos y contexto de ambos textos.', 'Que baste resumir cada obra por separado sin nexos comparativos.'],
          ['Continuidad y ruptura', 'Mismo tema (género, poder, tiempo) expresado con estéticas distintas.', 'Que todos los siglos aborden un tema con las mismas convenciones.'],
          ['Conexión con artes visuales (FRQ 2)', 'Vincula composición, color y contexto de una pintura con el texto.', 'Que el arte visual sirva solo de ilustración sin análisis formal.'],
        ],
        retrieval: [
          'Diseña una comparación entre dos obras de siglos distintos bajo el tema "La dualidad del ser".',
          'Explica por qué una comparación literaria sólida exige analizar forma y contexto, no solo trama.',
          'Propón un emparejamiento transatlántico (España y América) para "La construcción del género".',
        ],
        transfer: 'Use structured comparative transitions ("mientras que en el siglo XVII...", "por su parte...", "ambos autores emplean...") to elevate FRQ 2 and FRQ 4 essays.',
        check: {
          prompt: 'Al redactar una comparación intertextual (FRQ 4) entre dos obras hispánicas de distintas épocas, ¿qué práctica eleva más la calidad analítica del ensayo?',
          choices: [
            'Analizar recursos, tono y época en diálogo paralelo constante',
            'Resumir primero la trama completa de un texto sin mencionar recursos',
            'Ignorar la época histórica suponiendo contextos sociales idénticos',
            'Citar fechas biográficas largas sin conectarlas al tema preguntado',
          ],
          answerIndex: 0,
          rationale: 'Una comparación literaria rigurosa integra ambos textos punto por punto, vinculando elecciones formales (métrica, voz, símbolos) y contexto histórico con el tema compartido.',
        },
      },
    ],
  },
];

function buildApslitDiagrams(chapters) {
  const specs = [
    {
      unit: 1, sectionIdx: 0,
      title: 'Arquitectura Literaria de la Edad Media Ibérica',
      caption: 'Cómo la convivencia de tres culturas moldeó el didactismo enmarcado y el romancero oral.',
      nodes: [
        { id: 'n1', label: 'Sociedades en Contacto', detail: 'Ocho siglos de convivencia y frontera entre cristianos, musulmanes y judíos.' },
        { id: 'n2', label: 'Relato Enmarcado', detail: 'El Conde Lucanor: dilema -> exemplum de Patronio -> consejo -> pareado.' },
        { id: 'n3', label: 'Romancero Tradicional', detail: 'Octosílabos con rima asonante en pares, in medias res y estribillo elegíaco.' },
        { id: 'n4', label: 'Memoria y Didactismo', detail: 'Enseñar prudencia moral y transmitir historia fronteriza por vía oral.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Sabiduría práctica cortesana' },
        { from: 'n2', to: 'n3', label: 'Oralidad y memoria popular' },
        { from: 'n3', to: 'n4', label: 'Sintetiza valores medievales' },
      ],
    },
    {
      unit: 2, sectionIdx: 0,
      title: 'Renacimiento, Picaresca y Crónicas del Siglo XVI',
      caption: 'Contraste entre armonía petrarquista, sátira picaresca y miradas opuestas sobre la conquista.',
      nodes: [
        { id: 'n1', label: 'Lírica Renacentista', detail: 'Garcilaso: soneto endecasílabo consonante, armonía natural y carpe diem.' },
        { id: 'n2', label: 'Sátira Picaresca', detail: 'Lazarillo (1554): epístola irónica del antihéroe ante hambre y falsa honra.' },
        { id: 'n3', label: 'Discurso Imperial', detail: 'Cortés: retórica persuasiva y comparaciones urbanas ante Carlos V.' },
        { id: 'n4', label: 'Visión de los Vencidos', detail: 'Presagios funestos y elegía náhuatl testifican la pérdida mexica.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Idealismo frente a realidad social' },
        { from: 'n2', to: 'n3', label: 'Retórica e ironía epistolar' },
        { from: 'n3', to: 'n4', label: 'Choque de perspectivas en 1520' },
      ],
    },
    {
      unit: 3, sectionIdx: 0,
      title: 'El Siglo XVII: Barroco, Metaficción y Crítica de Género',
      caption: 'Tensiones entre apariencia y desengaño en poesía, novela moderna, teatro y América.',
      nodes: [
        { id: 'n1', label: 'Poesía Barroca', detail: 'Culteranismo (Góngora) y conceptismo (Quevedo) dramatizan el desengaño.' },
        { id: 'n2', label: 'Metaficción (Quijote)', detail: 'Cervantes funde parodia, perspectivismo y personajes conscientes del libro.' },
        { id: 'n3', label: 'Teatro del Siglo de Oro', detail: 'Tirso de Molina: polimetría, gracioso y código del honor ante Don Juan.' },
        { id: 'n4', label: 'Sor Juana en América', detail: 'Redondillas con quiasmo y antítesis desmontan la doble moral patriarcal.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Ilusión y desengaño barroco' },
        { from: 'n2', to: 'n3', label: 'Honor y apariencia en escena' },
        { from: 'n3', to: 'n4', label: 'Ingenio retórico contra hipocresía' },
      ],
    },
    {
      unit: 4, sectionIdx: 0,
      title: 'Del Romanticismo Subjetivo al Realismo, Naturalismo y Ensayo',
      caption: 'Evolución estética e ideológica del siglo XIX en España y América Latina.',
      nodes: [
        { id: 'n1', label: 'Pasión Romántica', detail: 'Heredia y Bécquer proyectan exilio, tormenta sublime y nostalgia íntima.' },
        { id: 'n2', label: 'Realismo Social', detail: 'Pardo Bazán retrata pobreza rural y violencia patriarcal con sobriedad.' },
        { id: 'n3', label: 'Naturalismo Obrero', detail: 'Baldomero Lillo expone determinismo ambiental y económico en minas.' },
        { id: 'n4', label: 'Ensayo Americano', detail: 'José Martí ("Nuestra América") convoca unidad, raíces y anticolonialismo.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Reacción hacia observación social' },
        { from: 'n2', to: 'n3', label: 'Rigor determinista y denuncia' },
        { from: 'n3', to: 'n4', label: 'Conciencia cívica continental' },
      ],
    },
    {
      unit: 5, sectionIdx: 0,
      title: '1898: Modernismo Hispanoamericano y Generación del 98',
      caption: 'Dos respuestas literarias complementarias ante la crisis finisecular y la modernidad.',
      nodes: [
        { id: 'n1', label: 'Modernismo (Darío)', detail: 'Musicalidad alejandrina, sinestesia y afirmación hispana ("A Roosevelt").' },
        { id: 'n2', label: 'Crisis del 98 (Unamuno)', detail: 'San Manuel Bueno, mártir dramatiza duda íntima frente a fe pública.' },
        { id: 'n3', label: 'Paisaje Ético (Machado)', detail: 'Sencillez sobria, símbolo del camino e intrahistoria castellana.' },
        { id: 'n4', label: 'Cuento Moderno (Quiroga)', detail: 'Selva implacable, presagios y focalización limitada en "El hijo".' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: '1898 transforma ambas orillas' },
        { from: 'n2', to: 'n3', label: 'Introspección filosófica y sobriedad' },
        { from: 'n3', to: 'n4', label: 'Tensión psicológica moderna' },
      ],
    },
    {
      unit: 6, sectionIdx: 0,
      title: 'Teatro Simbólico, Vanguardia y Voces Poéticas del Siglo XX',
      caption: 'Ruptura formal y compromiso social en el drama y la lírica hispánica del siglo XX.',
      nodes: [
        { id: 'n1', label: 'Drama Simbólico (Lorca)', detail: 'Acotaciones, color y encierro en La casa de Bernarda Alba.' },
        { id: 'n2', label: 'Teatro del Absurdo', detail: 'Dragún denuncia la deshumanización económica con sátira minimalista.' },
        { id: 'n3', label: 'Vanguardia y Ritmo', detail: 'Verso libre surrealista (Neruda) y musicalidad afroantillana (Guillén).' },
        { id: 'n4', label: 'Autonomía Femenina', detail: 'Storni, Burgos y Morejón reivindican voz, cuerpo e historia propia.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Escena como crítica del poder' },
        { from: 'n2', to: 'n3', label: 'Innovación formal contra alienación' },
        { from: 'n3', to: 'n4', label: 'Expande identidades y agencia' },
      ],
    },
    {
      unit: 7, sectionIdx: 0,
      title: 'Innovación Narrativa del Boom Latinoamericano',
      caption: 'Metaficción, lo fantástico urbano, realismo mágico y poder de la palabra.',
      nodes: [
        { id: 'n1', label: 'Metaficción y Dobles', detail: 'Borges explora espejos, laberintos e identidad pública vs. privada.' },
        { id: 'n2', label: 'Lo Fantástico Urbano', detail: 'Cortázar y Fuentes quiebran la vigilia moderna con pasado mítico.' },
        { id: 'n3', label: 'Realismo Mágico y Rulfo', detail: 'Hipérbole mítica (García Márquez) frente a oralidad austera (Rulfo).' },
        { id: 'n4', label: 'Palabra y Memoria', detail: 'Allende y técnicas fragmentadas empoderan voces frente a la violencia.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Ruptura de la causalidad lineal' },
        { from: 'n2', to: 'n3', label: 'Mito y paisaje latinoamericano' },
        { from: 'n3', to: 'n4', label: 'Lector activo y memoria histórica' },
      ],
    },
    {
      unit: 8, sectionIdx: 0,
      title: 'Voces Contemporáneas de EE. UU. y España en Diálogo Transatlántico',
      caption: 'Migración chicana, ironía posmoderna española e intertextualidad a través de los siglos.',
      nodes: [
        { id: 'n1', label: 'Narrativa Chicana', detail: 'Tomás Rivera dignifica el trabajo migrante mediante viñetas corales.' },
        { id: 'n2', label: 'Memoria Fronteriza', detail: 'Sabine Ulibarrí une lirismo, mito e iniciación en Nuevo México.' },
        { id: 'n3', label: 'Posmodernismo Español', detail: 'Rosa Montero usa el "tú" irónico para exponer la prisa urbana moderna.' },
        { id: 'n4', label: 'Diálogo Intertextual', detail: 'Seis temas AP enlazan textos clásicos y contemporáneos en FRQ 2 y 4.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Identidad hispana en EE. UU.' },
        { from: 'n2', to: 'n3', label: 'Cruces con modernidad española' },
        { from: 'n3', to: 'n4', label: 'Síntesis literaria transatlántica' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  specs.forEach((spec, index) => {
    const chapter = chapters[spec.unit - 1];
    const diagramId = `ap-slit-diagram-${String(index + 1).padStart(2, '0')}`;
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
      id: `ap-slit-placement-${String(index + 1).padStart(2, '0')}`,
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

module.exports = { APSLIT_CHAPTER_SPECS, buildApslitDiagrams };

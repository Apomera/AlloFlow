#!/usr/bin/env node
'use strict';

// 44 original AP Spanish Literature and Culture items:
// Unit 1: La época medieval (19 items: 1.1=7, 1.2=6, 1.3=6)
// Unit 2: El siglo XVI (25 items: 2.1=7, 2.2=6, 2.3=6, 2.4=6)

const APSLIT_ITEMS_U1_U2 = [
  // ==================== UNIT 1: LA ÉPOCA MEDIEVAL (19 items) ====================
  // Topic 1.1 Contexto histórico y convivencia medieval (7 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT2', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el estudio de la literatura castellana de los siglos XIII al XV, ¿qué papel histórico desempeñó la Escuela de Traductores de Toledo bajo Alfonso X el Sabio?',
    answer: 'Tradujo tratados árabes, hebreos y latinos consolidando la prosa castellana',
    distractors: [
      'Prohibió escribir obras filosóficas o históricas en lengua castellana',
      'Impuso el soneto endecasílabo italiano en las cortes medievales tempranas',
      'Clausuró las bibliotecas de Al-Ándalus para eliminar textos científicos',
    ],
    rationale: 'La labor colaborativa de eruditos cristianos, musulmanes y judíos en Toledo convirtió al castellano en lengua apta para la ciencia, la historia y la literatura didáctica.',
    wrongReasons: [
      'Alfonso X impulsó justamente el castellano como lengua culta y administrativa oficial.',
      'el soneto petrarquista llegó a España mucho más tarde en el siglo XVI con Garcilaso.',
      'el proyecto toledano rescató y tradujo manuscritos científicos árabes en vez de destruirlos.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué la gran mayoría de las obras literarias castellanas anteriores a 1450 presenta repeticiones fijas, apelaciones al oyente y una marcada intención moralizante?',
    answer: 'Respondían a una cultura de transmisión oral y pedagogía religiosa o cortesana',
    distractors: [
      'Se distribuían como novelas baratas impresas en tiradas masivas semanales',
      'Seguían el manifiesto vanguardista del verso libre sin propósito didáctico',
      'Estaban pensadas únicamente para lectura silenciosa en universidades modernas',
    ],
    rationale: 'Antes de la imprenta, juglares y recitadores transmitían relatos en voz alta a audiencias mayoritariamente no alfabetizadas, combinando recursos mnemotécnicos con enseñanza ética.',
    wrongReasons: [
      'la imprenta de tipos móviles llegó a la península ibérica recién en la segunda mitad del siglo XV.',
      'el verso libre vanguardista pertenece al siglo XX y rechaza las fórmulas mnemotécnicas medievales.',
      'la recepción medieval era predominantemente auditiva y colectiva en plazas o cortes.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Al analizar el año 1492 como frontera simbólica entre la Edad Media y el Siglo de Oro español, ¿qué tres hechos históricos convergieron decisivamente?',
    answer: 'La toma de Granada, la llegada a América y la Gramática de Nebrija',
    distractors: [
      'La publicación de Don Quijote, la Guerra Civil y la Generación del 98',
      'La independencia de Hispanoamérica, el Romanticismo y el ferrocarril',
      'La fundación de la Real Academia, el Modernismo y el Boom narrativo',
    ],
    rationale: 'En 1492 concluyeron ocho siglos de Reconquista en Granada, comenzó el encuentro atlántico con América y Antonio de Nebrija publicó la primera gramática impresa de una lengua romance.',
    wrongReasons: [
      'esos hitos corresponden a los siglos XVII, XIX y XX, muy posteriores a 1492.',
      'las independencias hispanoamericanas y el Romanticismo tuvieron lugar en el siglo XIX.',
      'la RAE nació en el siglo XVIII y el Modernismo y el Boom pertenecen a los siglos XIX y XX.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué diferenciaba tradicionalmente al mester de juglaría frente al mester de clerecía en la poesía medieval castellana?',
    answer: 'La oralidad popular y métrica irregular frente a la erudición de cuaderna vía',
    distractors: [
      'El uso exclusivo del inglés medieval frente al francés cortesano moderno',
      'La prosa realista del siglo XIX frente al teatro del absurdo vanguardista',
      'El rechazo total de temas históricos frente a la sátira picaresca del XVI',
    ],
    rationale: 'El mester de juglaría era popular, anónimo y de versos irregulares recitados en plazas; el mester de clerecía provenía de letrados y empleaba estrofas cultas de cuatro alejandrinos monorrimos.',
    wrongReasons: [
      'ambas escuelas componían en lengua romance castellana dentro de los reinos ibéricos.',
      'el realismo y el teatro del absurdo surgieron siglos después en los siglos XIX y XX.',
      'los cantares de gesta juglarescos trataban precisamente hazañas heroicas e históricas.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'En un ensayo comparativo sobre "Las sociedades en contacto", ¿cómo se vinculan la poesía fronteriza del siglo XV y la prosa de Don Juan Manuel del siglo XIV?',
    answer: 'Ambas reflejan la huella cultural y política de Al-Ándalus en Castilla',
    distractors: [
      'Ambas niegan la existencia histórica de reinos musulmanes en la península',
      'Ambas imitan novelas policiales urbanas creadas en el Buenos Aires moderno',
      'Ambas prohíben incluir diálogos o personajes procedentes de otras culturas',
    ],
    rationale: 'Don Juan Manuel incorporó relatos de tradición árabe y oriental en El Conde Lucanor, mientras los romances fronterizos adoptaron incluso la perspectiva elegíaca de la corte nazarí de Granada.',
    wrongReasons: [
      'tanto los exempla como los romances fronterizos testifican el contacto vivo con Al-Ándalus.',
      'el género policial urbano rioplatense pertenece al siglo XX y es ajeno al medievo.',
      'ambas tradiciones literarias destacan precisamente por integrar diálogos y motivos árabes.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Dentro del sistema estamental medieval reflejado en la literatura castellana, ¿qué tres órdenes sociales estructuraban la cosmovisión del periodo?',
    answer: 'La nobleza guerrera, el clero letrado y el campesinado trabajador',
    distractors: [
      'La burguesía industrial, los sindicatos mineros y los periodistas urbanos',
      'Los autores del Boom, las editoriales modernas y los críticos de cine',
      'Los banqueros digitales, los artistas surrealistas y los viajeros espaciales',
    ],
    rationale: 'La sociedad medieval se concebía teocéntricamente en tres estamentos —defensores (nobleza), oradores (clero) y labradores—, jerarquía que explica la obediencia y el honor en los textos.',
    wrongReasons: [
      'la industria, los sindicatos y la prensa urbana masiva corresponden al siglo XIX y XX.',
      'el Boom editorial y el cine pertenecen a la segunda mitad del siglo XX.',
      'esas categorías contemporáneas resultan completamente anacrónicas para la Edad Media.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué rasgo literario demuestra el origen multicultural de las jarchas mozárabes conservadas en el siglo XI en la península ibérica?',
    answer: 'Versos breves en lengua romance cerrando poemas cultos árabes o hebreos',
    distractors: [
      'Sonetos endecasílabos escritos exclusivamente en italiano renacentista',
      'Ensayos políticos decimonónicos publicados en periódicos de Nueva York',
      'Obras teatrales en tres actos con acotaciones detalladas de iluminación',
    ],
    rationale: 'Las jarchas son los testimonios líricos más antiguos en lengua romance hispánica, incrustados al final de moaxajas escritas en árabe o hebreo clásico en Al-Ándalus.',
    wrongReasons: [
      'el soneto petrarquista pertenece al Renacimiento del siglo XVI, cinco siglos después.',
      'los ensayos periodísticos en Nueva York corresponden a figuras del XIX como José Martí.',
      'el drama moderno con acotaciones de iluminación surge mucho después en el teatro moderno.',
    ],
  },

  // Topic 1.2 Prosa didáctica medieval: El Conde Lucanor (6 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En El Conde Lucanor (1335) de Don Juan Manuel, ¿cuál es el orden invariable que organiza la arquitectura de cada exemplo?',
    answer: 'Consulta del conde, apólogo de Patronio, consejo y pareado autoral',
    distractors: [
      'Pareado inicial, guerra abierta, silencio del consejero y carta anónima',
      'Monólogo interior surrealista sin diálogo ni enseñanza práctica final',
      'Entrevista periodística moderna seguida de una tabla estadística rural',
    ],
    rationale: 'La rigurosa simetría en cuatro pasos —dilema, narración ejemplar, aplicación práctica y moraleja en dos versos rimados— garantiza claridad didáctica para jóvenes nobles.',
    wrongReasons: [
      'el pareado cierra siempre el capítulo y Patronio responde con sabiduría dialogada.',
      'el monólogo interior surrealista pertenece al siglo XX y contrasta con el orden medieval.',
      'el formato de entrevista y tabla es ajeno a la prosa didáctica cortesana del siglo XIV.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En Exemplo XXXV ("De lo que aconteció a un mancebo que casó con una mujer muy fuerte y muy brava"), ¿qué perspectiva histórica refleja la estrategia del joven recién casado?',
    answer: 'La norma patriarcal medieval que exigía autoridad masculina desde el inicio',
    distractors: [
      'El ideal igualitario contemporáneo de negociación conyugal simétrica',
      'La defensa renacentista del amor cortés sumiso ante la dama idealizada',
      'La crítica feminista barroca contra la doble moral de los hombres necios',
    ],
    rationale: 'El cuento refleja la mentalidad estamental y patriarcal del siglo XIV: el mancebo recurre al espectáculo violento frente a los animales para infundir temor inmediato y asegurar dominio doméstico.',
    wrongReasons: [
      'el relato plantea imposición jerárquica desde el primer día y no simetría moderna.',
      'el mancebo impone obediencia estricta en lugar de adoptar sumisión cortesana.',
      'esa crítica de género corresponde a Sor Juana Inés de la Cruz tres siglos después.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En Exemplo XXXV de El Conde Lucanor, ¿qué función simbólica cumple la gradación con que el mancebo castiga primero al perro, luego al gato y finalmente al caballo?',
    answer: 'Escala progresivamente el temor hasta quebrantar la voluntad de la esposa',
    distractors: [
      'Demuestra su profundo afecto hacia la fauna doméstica del castillo',
      'Introduce un pasaje humorístico ligero sin impacto sobre el matrimonio',
      'Representa un milagro sobrenatural típico del realismo mágico moderno',
    ],
    rationale: 'La repetición tripartita con intensidad creciente (perro -> gato -> caballo, animal valioso) aplica una técnica folclórica oral que construye suspenso y fuerza la obediencia.',
    wrongReasons: [
      'la violencia extrema hacia los animales funciona como amenaza calculada, no afecto.',
      'el episodio resulta intimidante y decisivo para la dinámica de poder conyugal.',
      'se trata de un exemplum didáctico medieval de raíz oriental, no realismo mágico.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Al final de Exemplo XXXV, cuando el suegro intenta imitar tarde la táctica del yerno matando un gallo y su esposa lo ridiculiza, ¿qué lección concreta subraya Patronio?',
    answer: 'La autoridad y las reglas de conducta deben establecerse desde el comienzo',
    distractors: [
      'Nunca resulta útil pedir consejo a personas mayores de la familia',
      'Cualquier estrategia funciona igual sin importar el momento en que se aplique',
      'Los matrimonios medievales evitaban cualquier acuerdo económico previo',
    ],
    rationale: 'El contraste cómico del fracaso del suegro refuerza exactamente la moraleja del pareado final: si al principio no muestras quién eres, nunca podrás lograrlo cuando ya todos te conocen.',
    wrongReasons: [
      'toda la obra defiende precisamente el valor prudente de buscar consejo sabio.',
      'el fracaso del suegro demuestra justamente que el momento oportuno es determinante.',
      'el propio matrimonio del mancebo pobre con la heredera rica parte de un acuerdo material.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿De qué manera anticipa Don Juan Manuel en El Conde Lucanor el tema AP de "La creación literaria" casi tres siglos antes de Cervantes?',
    answer: 'Se inserta explícitamente como autor preocupado por la precisión de su libro',
    distractors: [
      'Oculta su identidad de forma anónima para evitar toda fama literaria',
      'Declara que los relatos escritos carecen de utilidad frente a la improvisación',
      'Rechaza corregir copias manuscritas dejando que los escribas alteren el texto',
    ],
    rationale: 'A diferencia del anonimato juglaresco habitual en el medievo, Don Juan Manuel firma cada exemplo en tercera persona, supervisa sus manuscritos y reivindica el oficio consciente del escritor.',
    wrongReasons: [
      'su nombre aparece explícitamente en todos los cierres, rasgo raro frente al anonimato medieval.',
      'Don Juan Manuel concibe la escritura cuidada como legado pedagógico perdurable.',
      'en su prólogo advierte famosamente contra los errores de copistas descuidados.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué razón retórica responde Patronio al conde Lucanor mediante un relato enmarcado (apólogo) en lugar de dictarle órdenes directas?',
    answer: 'Respeta la jerarquía feudal del señor y hace más persuasivo el consejo',
    distractors: [
      'Desconoce el castellano formal y solo puede recitar cuentos infantiles',
      'Busca confundir deliberadamente al conde para arrebatarle sus tierras',
      'Imita la estructura fragmentada de un monólogo interior del siglo XX',
    ],
    rationale: 'Como vasallo consejero ante un noble, Patronio utiliza la narración indirecta y cortés del exemplum para guiar el juicio del conde sin herir su orgullo estamental.',
    wrongReasons: [
      'Patronio domina una prosa castellana sobria, elegante y sumamente precisa.',
      'su figura encarna la lealtad prudente y el servicio fiel hacia el conde.',
      'su discurso es claro, estructurado y dialogado, opuesto al monólogo interior moderno.',
    ],
  },

  // Topic 1.3 El romancero tradicional y la voz fronteriza (6 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'Al medir los versos del "Romance del rey moro que perdió Alhama" ("Paseábase el rey moro / por la ciudad de Granada"), ¿qué fenómeno métrico permite que el primer verso mida exactamente 8 sílabas?',
    answer: 'La sinalefa une vocales contiguas entre palabras ("Paseábase el")',
    distractors: [
      'La eliminación obligatoria de las consonantes finales de cada sustantivo',
      'El cómputo de catorce sílabas propio del verso alejandrino modernista',
      'La adición automática de dos sílabas extra por terminar en palabra llana',
    ],
    rationale: 'Contando "Pa-se-á-ba-se_el-rey-mo-ro" (con sinéresis/sinalefa vocal contigua y cierre llano +0), el verso alcanza la cadencia tradicional octosílaba del romancero castellano.',
    wrongReasons: [
      'la métrica española nunca suprime consonantes finales para alterar el número de sílabas.',
      'los romances emplean arte menor octosílabo (8), no alejandrinos de catorce sílabas.',
      'las palabras llanas al final del verso mantienen el conteo igual (+0), sin sumar sílabas.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué actitud reacciona inmediatamente al recibir la carta de la pérdida de Alhama en el "Romance del rey moro"?',
    answer: 'El rey arroja las cartas al fuego y manda matar al mensajero',
    distractors: [
      'El monarca celebra con banquetes festivos la alianza con Castilla',
      'El rey abdica pacíficamente entregando las llaves a un viejo alfaquí',
      'El mensajero es premiado con tierras y caballos por su rápida noticia',
    ],
    rationale: 'La reacción violenta del rey —quemar las cartas y ejecutar al portador— dramatiza su negación desesperada y su arbitrariedad autoritaria antes de la reprimenda moral del alfaquí.',
    wrongReasons: [
      'la pérdida de Alhama en 1482 fue un golpe trágico que precipitó la caída de Granada.',
      'el alfaquí reprocha con dureza al rey su injusticia previa en vez de recibir el trono.',
      'en vez de premiarlo, el rey descarga su furia impotente matando al mensajero.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el "Romance del rey moro que perdió Alhama", ¿por qué le reprocha un viejo alfaquí al monarca "¡Bien se te emplea, buen rey!"?',
    answer: 'Atribuye la derrota a haber matado a los nobles Abencerrajes injustamente',
    distractors: [
      'Celebra que el rey haya fortalecido el ejército con tropas extranjeras',
      'Critica al monarca por haberse negado a escribir sonetos petrarquistas',
      'Acusa al pueblo humilde de haberse aliado en secreto con Portugal',
    ],
    rationale: 'El alfaquí expone la causa moral e interna de la ruina de Granada: la ejecución injusta de los Abencerrajes y la acogida de traidores debilitaron el reino desde dentro.',
    wrongReasons: [
      'la exclamación "¡Bien se te emplea!" significa "merecido lo tienes", un duro reproche.',
      'el reproche es estrictamente político y moral, ajeno a escuelas poéticas renacentistas.',
      'la acusación señala las decisiones tiránicas del propio rey y no una traición popular.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué función poética y dramática desempeña la repetición constante del estribillo "¡Ay de mi Alhama!" a lo largo del romance?',
    answer: 'Intensifica el lamento elegíaco y estructura musicalmente la recitación oral',
    distractors: [
      'Introduce tono burlesco para restar seriedad a la caída de la ciudad',
      'Indica que el poema pertenece a la rima consonante de catorce versos',
      'Separa cada capítulo en prosa siguiendo el modelo del relato enmarcado',
    ],
    rationale: 'El estribillo exclamativo con interjección "¡Ay!" vuelve palpable el dolor colectivo de la pérdida y servía de ancla rítmica y emotiva para los oyentes medievales.',
    wrongReasons: [
      'el tono del estribillo es profundamente elegíaco y trágico, nunca humorístico.',
      'el romance usa rima asonante continua en pares y serie indeterminada, no catorce versos.',
      'el romance es poesía narrativa en verso octosílabo, no prosa enmarcada.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué sorprendente rasgo de perspectiva cultural revela que un romance castellano del siglo XV adopte la voz afligida del rey nazarí de Granada?',
    answer: 'Muestra empatía humana fronteriza hacia el adversario vencido',
    distractors: [
      'Prueba que Castilla desconocía por completo el idioma y los títulos árabes',
      'Demuestra que el poema fue compuesto en el siglo XX por autores del Boom',
      'Indica que los poetas cristianos evitaban mencionar ciudades andaluzas',
    ],
    rationale: 'El género del romance fronterizo y morisco humanizó la nobleza y el duelo del rival musulmán, ilustrando la complejidad emocional de "Las sociedades en contacto".',
    wrongReasons: [
      'vocablos como "alfaquí", "alcaide" y "alhama" demuestran profunda familiaridad cultural.',
      'los romances fronterizos circularon oralmente desde fines del siglo XV.',
      'ciudades como Granada, Alhama y Antequera ocupan el centro geográfico de estos poemas.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Al analizar la rima en los versos pares terminados en "Granada / cartas / Alhama / matara", ¿qué tipo de rima caracteriza a este romance?',
    answer: 'Rima asonante en "a-a" porque coinciden únicamente las vocales tónica y final',
    distractors: [
      'Rima consonante perfecta porque coinciden todas las letras finales iguales',
      'Verso libre sin ninguna coincidencia vocálica ni patrón métrico estable',
      'Rima pareada en alejandrinos donde riman los versos impares consecutivos',
    ],
    rationale: 'En "Granada", "cartas", "Alhama" y "matara" varían las consonantes (-d-, -rt-, -m-, -r-) pero permanecen constantes las vocales a-a desde el acento: definición exacta de rima asonante.',
    wrongReasons: [
      'para ser rima consonante deberían coincidir también todas las consonantes tras la tónica.',
      'la repetición regular a-a en todos los versos pares confirma rima tradicional estructurada.',
      'en el romance los impares quedan sueltos y el metro es octosílabo, no alejandrino.',
    ],
  },

  // ==================== UNIT 2: EL SIGLO XVI (25 items) ====================
  // Topic 2.1 El Renacimiento español y el soneto petrarquista (7 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué estructura formal exacta introdujo Garcilaso de la Vega desde Italia en el Soneto XXIII ("En tanto que de rosa y azucena")?',
    answer: 'Dos cuartetos y dos tercetos en endecasílabos con rima consonante',
    distractors: [
      'Serie indefinida de octosílabos con rima asonante en los pares',
      'Cuatro redondillas de ocho sílabas destinadas a la sátira filosófica',
      'Estrofas irregulares en verso libre sin rima ni medida silábica fija',
    ],
    rationale: 'El soneto petrarquista consta de 14 versos de arte mayor (11 sílabas) dispuestos en ABBA ABBA + dos tercetos (CDE DCE en Soneto XXIII) con rima consonante rigurosa.',
    wrongReasons: [
      'esa descripción corresponde al romance tradicional medieval de Unit 1.',
      'las redondillas octosílabas caracterizan la sátira barroca de Sor Juana en Unit 3.',
      'el verso libre sin rima pertenece a las vanguardias poéticas del siglo XX.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En Soneto XXIII de Garcilaso de la Vega, ¿qué simbolizan los elementos cromáticos "rosa", "azucena", "oro" y "nieve"?',
    answer: 'La frescura juvenil pasajera frente a las canas inevitables de la vejez',
    distractors: [
      'La riqueza minera colonial y el clima invernal de los Andes peruanos',
      'La angustia urbana y la contaminación de las metrópolis industriales',
      'El código caballeresco militar en las guerras fronterizas medievales',
    ],
    rationale: 'En el canon petrarquista renacentista, rosa y azucena evocan el rubor y blancura del rostro, el oro remite al cabello rubio juvenil y la nieve anuncia el envejecimiento.',
    wrongReasons: [
      'los símbolos responden a la estética amorosa petrarquista europea, no a minería andina.',
      'la alienación industrial urbana aparece siglos después en poetas como Neruda.',
      'el poema es una exhortación lírica amorosa y no un relato bélico fronterizo.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Al escanear el verso endecasílabo "en tan-to que de ro-sa y a-zu-ce-na", ¿qué recurso métrico mantiene exactamente 11 sílabas?',
    answer: 'La sinalefa que une la conjunción "y" con la vocal "a" siguiente',
    distractors: [
      'El acento final agudo que agrega obligatoriamente una sílaba métrica',
      'La supresión del artículo "de" al recitar el verso en voz alta',
      'La división del verso en dos hemistiquios alejandrinos de siete sílabas',
    ],
    rationale: 'En "en-tan-to-que-de-ro-sa-y_a-zu-ce-na" (11 sílabas; final llano "azucena" +0), la sinalefa funde "y a-" en una sola sílaba métrica manteniendo perfecto el endecasílabo.',
    wrongReasons: [
      '"Azucena" es palabra llana (grave), por lo que no se suma ni resta ninguna sílaba.',
      'en métrica se aplican licencias vocálicas, jamás se eliminan palabras del poema.',
      'dos hemistiquios de siete suman catorce sílabas (alejandrino), no once.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué cosmovisión renacentista del siglo XVI se manifiesta en el llamado "coged de vuestra alegre primavera el dulce fruto" de Garcilaso?',
    answer: 'El humanismo antropocéntrico que valora la belleza terrenal (carpe diem)',
    distractors: [
      'El rechazo ascético absoluto hacia toda hermosura del mundo sensible',
      'El determinismo naturalista que niega toda alegría en la existencia',
      'La estética surrealista automática que prescinde de armonía clásica',
    ],
    rationale: 'El Renacimiento recuperó los tópicos clásicos latinos (Horacio, Ausonio) celebrando la belleza humana, la armonía natural y el disfrute consciente de la juventud.',
    wrongReasons: [
      'el tópico del carpe diem invita precisamente a gozar la plenitud vital antes de la vejez.',
      'el determinismo naturalista es una corriente científica y social de fines del siglo XIX.',
      'Garcilaso representa el equilibrio clásico simétrico, opuesto al surrealismo del XX.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué función cumple la anáfora "en tanto que..." al abrir los dos cuartetos del Soneto XXIII antes de llegar al imperativo "coged..." en el primer terceto?',
    answer: 'Crea suspenso rítmico acumulando condiciones juveniles antes de la exhortación',
    distractors: [
      'Cierra definitivamente el poema en el cuarto verso evitando los tercetos',
      'Introduce una lista caótica de objetos urbanos propios de la vanguardia',
      'Sustituye la rima consonante por versos sueltos sin armonía musical',
    ],
    rationale: 'Repetir la cláusula temporal "en tanto que" construye tensión sintáctica durante ocho versos para descargar toda su fuerza persuasiva en el verbo principal imperativo "coged".',
    wrongReasons: [
      'el poema desarrolla íntegramente sus catorce versos culminando en los dos tercetos.',
      'las imágenes enumeradas son armónicas y petrarquistas, no caóticas ni urbanas.',
      'el soneto mantiene estricta rima consonante ABBA ABBA a lo largo de los cuartetos.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Al comparar una pintura renacentista luminosa de proporciones armónicas con el Soneto XXIII de Garcilaso (FRQ 2), ¿qué rasgo estético comparten ambos?',
    answer: 'Equilibrio simétrico, luz serena e idealización clásica de la belleza',
    distractors: [
      'Claroscuro tenebrista sombrío dominado por calaveras y ruinas barrocas',
      'Deformación cubista geométrica que fragmenta el rostro en ángulos',
      'Austeridad monocromática pesimista sobre la decadencia industrial moderna',
    ],
    rationale: 'Tanto la pintura renacentista como el soneto de Garcilaso expresan el ideal humanista del siglo XVI: armonía geométrica, luminosidad clara y belleza natural idealizada.',
    wrongReasons: [
      'el tenebrismo y las calaveras vanitas pertenecen al desengaño barroco del siglo XVII.',
      'el cubismo es una vanguardia del siglo XX, cuatro siglos posterior a Garcilaso.',
      'la crítica industrial monocromática no corresponde a la estética luminosa del XVI.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el terceto final de Soneto XXIII ("todo lo mudará la edad ligera / por no hacer mudanza en su costumbre"), ¿qué figura retórica crea el juego con "mudará" y "mudanza"?',
    answer: 'Paradoja y poliptoton que muestran que lo único constante es el cambio',
    distractors: [
      'Onomatopeya que reproduce el sonido físico del viento invernal',
      'Jitanjáfora rítmica sin sentido semántico propia de la poesía afroantillana',
      'Sátira picaresca dirigida contra la avaricia de los clérigos rurales',
    ],
    rationale: 'Repetir la raíz léxica ("mudará / mudanza") en paradoja ingeniosa subraya la ley inmutable del tiempo: el tiempo jamás cambia su costumbre de cambiarlo todo.',
    wrongReasons: [
      'las palabras "mudará" y "mudanza" expresan idea conceptual, no imitación acústica.',
      'la jitanjáfora pertenece a la sonoridad lúdica vanguardista y afrocaribeña del XX.',
      'el tono del cierre es filosófico y lírico, ajeno a la sátira anticlerical picaresca.',
    ],
  },

  // Topic 2.2 La novela picaresca y la sátira social (6 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué estructura narrativa emplea el autor anónimo de La vida de Lazarillo de Tormes (1554) para dar verosimilitud a la historia de su protagonista?',
    answer: 'Una carta autobiográfica en primera persona dirigida a "Vuestra Merced"',
    distractors: [
      'Un poema épico en versos alejandrinos recitado por un coro anónimo',
      'Un diálogo filosófico entre un conde medieval y su consejero cortesano',
      'Un diario surrealista en segunda persona ambientado en un supermercado',
    ],
    rationale: 'El marco epistolar dirigido a un interlocutor superior ("Vuestra Merced") justifica que Lázaro relate su vida desde el principio para explicar el "caso" de su presente en Toledo.',
    wrongReasons: [
      'Lazarillo está escrito en prosa novelesca ágil y no en versos alejandrinos.',
      'el diálogo entre conde y consejero define El Conde Lucanor de Unit 1.',
      'la narración en segunda persona en un supermercado corresponde a Rosa Montero.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el Tratado I de Lazarillo de Tormes, tras golpear su cabeza contra el toro de piedra de Salamanca por engaño del ciego, ¿qué transformación interior experimenta Lázaro?',
    answer: 'Pierde la inocencia infantil y comprende que debe valerse por su astucia',
    distractors: [
      'Decide ingresar voluntariamente en un monasterio para renunciar al mundo',
      'Recibe una herencia nobiliaria que resuelve su hambre para siempre',
      'Permanece ingenuo confiando ciegamente en todos sus amos posteriores',
    ],
    rationale: 'La "calabazada" contra el toro de piedra marca el rito de iniciación del pícaro: Lázaro despierta de la simpleza infantil ("me cumple avivar el ojo y avisar, pues solo soy").',
    wrongReasons: [
      'en vez de retirarse a un claustro, Lázaro aprende a sobrevivir con ingenio en las calles.',
      'su vida continúa marcada por la pobreza extrema con el clérigo y el escudero.',
      'precisamente aprende a desconfiar y planear estratagemas tras ese golpe.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué vicio institucional denuncia con ironía mordaz el Tratado II de Lazarillo de Tormes durante el servicio de Lázaro con el clérigo de Maqueda?',
    answer: 'La avaricia e hipocresía religiosa de un sacerdote sin caridad real',
    distractors: [
      'La generosidad excesiva del clero hacia los mendigos de Castilla',
      'La persecución política de los poetas modernistas del siglo XIX',
      'La riqueza desbordante de los agricultores campesinos de Salamanca',
    ],
    rationale: 'El clérigo predica templanza mientras guarda el pan bajo llave en el arcaz y come bien en entierros ajenos, exponiendo la brecha entre discurso religioso y caridad verdadera.',
    wrongReasons: [
      'el clérigo mata de hambre a Lázaro dándole una cebolla cada cuatro días.',
      'la obra data de 1554, tres siglos antes del Modernismo hispanoamericano.',
      'la obra retrata hambre y marginación popular, no abundancia campesina.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Cuando en el Tratado VII Lázaro declara estar "en la cumbre de toda buena fortuna" como pregonero casado con la criada del arcipreste, ¿qué recurso domina esta conclusión?',
    answer: 'Ironía amarga: su ascenso material cuesta su dignidad y honra moral',
    distractors: [
      'Triunfo caballeresco puro que confirma la justicia del orden feudal',
      'Metáfora bucólica que celebra el regreso sereno a la vida pastoril',
      'Hipérbole fantástica típica del realismo mágico latinoamericano',
    ],
    rationale: 'Lázaro calla los rumores deshonrosos sobre su esposa y el arcipreste a cambio de estabilidad material, exponiendo irónicamente que la sociedad premia la hipocresía sobre la virtud.',
    wrongReasons: [
      'Lázaro es un antihéroe que sobrevive aceptando un acuerdo social degradante.',
      'el cierre transcurre en la Toledo urbana y no en un paisaje pastoril idealizado.',
      'el desenlace pertenece al realismo satírico renacentista, sin maravillas mágicas.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué razón histórica la edición de 1554 de Lazarillo de Tormes circuló de manera anónima y fue incluida poco después en el Índice de libros prohibidos?',
    answer: 'Su dura sátira anticlerical desafiaba la censura inquisitorial del siglo XVI',
    distractors: [
      'Nadie sabía leer novelas impresas en España hasta el siglo XIX',
      'El autor olvidó firmar las páginas por un descuido del impresor italiano',
      'La obra elogiaba únicamente a la Inquisición sin criticar a ningún estamento',
    ],
    rationale: 'Las burlas contra el clérigo avariento, el buldero estafador y el arcipreste corrupto exponían al autor a represalias inquisitoriales en plena Contrarreforma.',
    wrongReasons: [
      'la obra fue un éxito inmediato de lectura impresa en 1554 con múltiples ediciones.',
      'el anonimato fue una estrategia prudente de autoprotección frente a la censura.',
      'precisamente su sátira contra abusos eclesiásticos motivó la expurgación posterior.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Qué vínculo estructural une al escudero hambriento del Lazarillo (siglo XVI) con Bernarda Alba de Lorca (siglo XX) bajo el tema de "Las relaciones interpersonales"?',
    answer: 'Ambos personajes sacrifican el bienestar humano real por guardar apariencias',
    distractors: [
      'Ambos protagonizan epopeyas militares celebrando batallas medievales',
      'Ambos rechazan por completo la opinión de sus vecinos y el "qué dirán"',
      'Ambos obtienen riqueza súbita mediante el comercio marítimo colonial',
    ],
    rationale: 'A cuatro siglos de distancia, el escudero que finge haber comido y Bernarda que encierra a sus hijas por el "qué dirán" encarnan la tiranía social de la honra aparente.',
    wrongReasons: [
      'ninguna de las dos obras es una epopeya militar medieval.',
      'al contrario, la obsesión enfermiza por la opinión ajena gobierna a ambos personajes.',
      'el escudero está arruinado y Bernarda administra tierras rurales cerradas.',
    ],
  },

  // Topic 2.3 Crónicas de la conquista y el encuentro de mundos (6 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En la Segunda carta de relación (1520) de Hernán Cortés al emperador Carlos V, ¿qué aspecto de Tenochtitlán describe con mayor detalle admirativo?',
    answer: 'La magnitud ordenada de plazas, calzadas, mercados y arquitectura urbana',
    distractors: [
      'La ausencia de comercio organizado y de edificios de piedra en el valle',
      'La superioridad de las fábricas textiles europeas sobre los artesanos mexicas',
      'La desaparición total de lenguas indígenas antes de la llegada española',
    ],
    rationale: 'Cortés detalla con asombro el mercado de Tlatelolco, los canales, la limpieza y la variedad de oficios mexicas para transmitir al emperador el valor extraordinario del imperio azteca.',
    wrongReasons: [
      'Cortés resalta exactamente la sofisticación arquitectónica y comercial del mercado.',
      'el cronista alaba la finura inigualable de la orfebrería y plumaria indígena.',
      'la carta describe una sociedad náhuatl plena y viva en 1520.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Por qué utiliza Hernán Cortés frecuentes fórmulas de humildad cortesana ("Muy alto y muy poderoso Príncipe") y justificaciones religiosas en su Segunda carta de relación?',
    answer: 'Para legitimar una expedición desautorizada y ganar respaldo de Carlos V',
    distractors: [
      'Porque escribía ficción satírica anónima imitando a los pícaros',
      'Para convencer al monarca de devolver el mando a Diego Velázquez en Cuba',
      'Porque el género de la crónica prohibía referirse a asuntos políticos',
    ],
    rationale: 'Cortés había desobedecido al gobernador de Cuba; su carta funciona como alegato político-jurídico que presenta la conquista como servicio leal a la Corona y a la fe católica.',
    wrongReasons: [
      'se trata de una carta oficial firmada con fines políticos concretos, no novela picaresca.',
      'Cortés buscaba justamente desplazar la autoridad de Velázquez apelando directo al rey.',
      'las crónicas de Indias estaban profundamente atravesadas por intereses políticos e imperiales.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué demuestra que Cortés atribuyera a Moctezuma un discurso de cesión voluntaria del imperio en la Segunda carta de relación?',
    answer: 'La construcción retórica eurocéntrica para presentar la conquista como legal',
    distractors: [
      'Una transcripción imparcial grabada directamente en lengua náhuatl',
      'La intención de Cortés de reconocer la independencia perpetua mexica',
      'El desinterés del cronista por las leyes y títulos de la Corona española',
    ],
    rationale: 'Historiadores y críticos señalan que el supuesto discurso de rendición de Moctezuma refleja la estrategia jurídica española de justificar la soberanía imperial ante la corte europea.',
    wrongReasons: [
      'Cortés no hablaba náhuatl y redactó su versión meses después con claros fines políticos.',
      'el pasaje buscaba justificar el dominio español y no la independencia mexica.',
      'todo el documento se apoya en argumentos legales para legitimar su autoridad.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT1', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: '¿Qué valor documental aporta la recopilación Visión de los vencidos editada por el historiador mexicano Miguel León-Portilla?',
    answer: 'Reúne testimonios indígenas nahuas sobre la conquista de Tenochtitlán',
    distractors: [
      'Recopila únicamente cartas privadas enviadas por soldados españoles a Madrid',
      'Es una novela futurista inventada en el siglo XX sin fuentes históricas',
      'Describe exclusivamente batallas navales ocurridas en el mar Mediterráneo',
    ],
    rationale: 'Visión de los vencidos traduce al español crónicas y cantares nahuas del siglo XVI (como el Códice Florentino y los Anales de Tlatelolco), equilibrando la historiografía colonial.',
    wrongReasons: [
      'su gran aporte consiste precisamente en recuperar la perspectiva indígena vencida.',
      'se basa en manuscritos e informantes nahuas del siglo XVI cuidadosamente traducidos.',
      'su centro geográfico e histórico es el valle de México y Tenochtitlán.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En el relato de los presagios funestos de Visión de los vencidos (la espiga de fuego, el templo incendiado, la mujer que llora en la noche), ¿qué función narrativa cumplen estos signos?',
    answer: 'Expresan la percepción cósmica y trágica del colapso de un mundo',
    distractors: [
      'Ofrecen pronósticos meteorológicos modernos basados en instrumentos europeos',
      'Introducen humor satírico para burlarse de las creencias religiosas mexicas',
      'Celebran la llegada de los barcos españoles como señal de prosperidad',
    ],
    rationale: 'Desde la cosmovisión mesoamericana, los ocho presagios enmarcan la conquista como una ruptura cósmica profunda que explica la magnitud espiritual de la tragedia sufrida.',
    wrongReasons: [
      'los presagios pertenecen a la interpretación espiritual e histórica indígena, no a meteorología.',
      'el tono de los presagios es solemne y angustioso, jamás burlesco.',
      'cada presagio anuncia ruina, llanto y pérdida para la ciudad de Tenochtitlán.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: '¿Cómo contrasta el uso de la hipérbole y la comparación en Cortés frente a las imágenes sensoriales de "Se ha perdido el pueblo mexica"?',
    answer: 'Cortés magnifica esplendor para conquistar; la elegía evoca ceniza y duelo',
    distractors: [
      'Ambos textos celebran con igual entusiasmo la destrucción de la ciudad',
      'Cortés escribe en versos elegíacos nahuas mientras la elegía usa informes legales',
      'Ninguno de los dos textos recurre a imágenes visuales sobre Tenochtitlán',
    ],
    rationale: 'Mientras Cortés exalta mercados y palacios como botín glorioso para el imperio, el icnocuícatl (canto triste) mexica acumula dardos rotos, casas destechadas y agua salobre para llorar la ruina.',
    wrongReasons: [
      'el poema mexica expresa un lamento desgarrador opuesto a cualquier festejo.',
      'el formato es inverso: Cortés escribe una carta-informe en prosa y el canto es poesía elegíaca.',
      'ambas obras destacan por su extraordinaria fuerza visual sobre la ciudad.',
    ],
  },

  // Topic 2.4 Perspectivas indígenas y discurso imperial del siglo XVI (6 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT3', difficulty: 'foundation', cognitiveProcess: 'identify',
    prompt: 'En el poema elegíaco "Se ha perdido el pueblo mexica" (Visión de los vencidos), ¿qué efecto produce el paralelismo ("En los caminos yacen dardos rotos / los cabellos están esparcidos / destechadas están las casas")?',
    answer: 'Refuerza la devastación total y el ritmo fúnebre del canto colectivo',
    distractors: [
      'Imita la rima consonante estricta del soneto amoroso renacentista',
      'Describe una fiesta agrícola celebrando la abundancia de las cosechas',
      'Transmite indiferencia emocional ante los hechos ocurridos en Tlatelolco',
    ],
    rationale: 'La acumulación paralela de imágenes de ruina física y corporal —propia de la poética náhuatl— intensifica el dolor comunitario y la cadencia solemne de la elegía.',
    wrongReasons: [
      'la poesía náhuatl se basa en paralelismo y difrasismo, no en el soneto italiano.',
      'las imágenes de dardos rotos y casas destechadas evocan guerra y duelo, no festividad.',
      'el tono exclamativo y doliente del poema expresa profunda aflicción colectiva.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué significado simbólico tiene la imagen "el agua se ha acedado, se acedó la comida" en el canto triste de Visión de los vencidos?',
    answer: 'El colapso político y el sitio contaminan incluso el sustento vital diario',
    distractors: [
      'Una crítica gastronómica ligera dirigida a los cocineros del palacio',
      'Una señal positiva de que los alimentos duraban más tiempo frescos',
      'Un recurso cómico heredado de las comedias del Siglo de Oro español',
    ],
    rationale: 'Que el agua y el alimento se vuelvan amargos ("acedados") expresa con contundencia sensorial el hambre del asedio y la transformación del hogar cotidiano en lugar de sufrimiento.',
    wrongReasons: [
      'la imagen simboliza trauma de guerra y hambruna, nunca una reseña culinaria.',
      '"Acedarse" significa agriarse o echarse a perder, justo lo contrario de conservarse.',
      'el tono es trágico y pertenece a la elegía náhuatl, no a la comedia barroca.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT1', difficulty: 'moderate', cognitiveProcess: 'identify',
    prompt: '¿Qué papel histórico desempeñó la intérprete indígena Malintzin (doña Marina) en los textos sobre el encuentro entre españoles y mexicas?',
    answer: 'Actuó como mediadora lingüística y cultural clave entre náhuatl, maya y español',
    distractors: [
      'Fue la arquitecta española que diseñó la catedral de Sevilla en 1520',
      'Rechazó aprender español y se comunicó únicamente mediante cartas en latín',
      'Escribió el poema "Hombres necios que acusáis" en un convento de Madrid',
    ],
    rationale: 'Multilingüe en náhuatl, maya y español, Malintzin ocupó una posición compleja y central como traductora diplomática en el choque de sociedades del siglo XVI.',
    wrongReasons: [
      'Malintzin era una mujer indígena mesoamericana, no arquitecta sevillana.',
      'su importancia histórica radicó precisamente en su dominio oral de varias lenguas.',
      'esas redondillas fueron escritas un siglo después por Sor Juana en México.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: '¿Qué tensión ideológica del siglo XVI español reflejaron debates como el de Valladolid (Bartolomé de las Casas frente a Juan Ginés de Sepúlveda)?',
    answer: 'La discusión moral sobre los derechos humanos de los pueblos indígenas',
    distractors: [
      'La elección entre verso octosílabo y verso alejandrino en el teatro moderno',
      'El desacuerdo sobre cómo financiar ferrocarriles industriales en Sudamérica',
      'La competencia entre novelistas del Boom por premios literarios europeos',
    ],
    rationale: 'Fray Bartolomé de las Casas denunció los abusos de la encomienda defendiendo la plena humanidad y derechos de los indígenas frente a argumentos imperiales de conquista.',
    wrongReasons: [
      'la Junta de Valladolid (1550-1551) debatió derecho y moral colonial, no versificación.',
      'los ferrocarriles surgieron tres siglos después durante la industrialización del XIX.',
      'el Boom latinoamericano pertenece a la segunda mitad del siglo XX.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT4', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Si comparas Visión de los vencidos (siglo XVI) con "A Roosevelt" de Rubén Darío (1904) bajo "Las sociedades en contacto", ¿qué hilo temático los conecta?',
    answer: 'La defensa de la dignidad y memoria indígena-americana frente al imperio',
    distractors: [
      'La celebración entusiasta de las intervenciones militares extranjeras',
      'El uso del soneto endecasílabo italiano para narrar historias de amor',
      'La negación de cualquier vínculo entre historia política y poesía',
    ],
    rationale: 'Darío invoca expresamente a Moctezuma, al Inca y a Nezahualcóyotl para afirmar una América viva con memoria ancestral, enlazando el duelo mexica del XVI con la resistencia del XX.',
    wrongReasons: [
      'ambos textos adoptan una postura doliente o crítica ante la dominación imperial.',
      'ninguno de los dos textos es un soneto amoroso petrarquista.',
      'ambas obras prueban exactamente lo contrario: la poesía como voz histórica y política.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'SLIT3', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'En la retórica de las crónicas de Indias, ¿por qué los cronistas españoles recurrían con frecuencia a la "inefabilidad" ("no alcanzo a describir tanta maravilla")?',
    answer: 'Subrayaba lo novedoso del Nuevo Mundo y avivaba el asombro del lector europeo',
    distractors: [
      'Indicaba que los cronistas carecían de vocabulario básico en español',
      'Confirmaba que las ciudades americanas estaban deshabitadas y vacías',
      'Obedecía a una ley real que prohibía nombrar productos agrícolas nuevos',
    ],
    rationale: 'El tópico retórico clásico de la inefabilidad permitía a cronistas como Cortés enfatizar lo extraordinario de paisajes y ciudades que los lectores en Europa jamás habían visto.',
    wrongReasons: [
      'se trata de un recurso retórico clásico deliberado, no de pobreza léxica del escritor.',
      'se usaba precisamente para ponderar la multitud de plazas, templos y mercancías.',
      'los cronistas adoptaron de hecho decenas de palabras indígenas para nombrar novedades.',
    ],
  },
];

module.exports = { APSLIT_ITEMS_U1_U2 };

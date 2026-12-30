// Bilingual Academic Cognate Bridge & False-Friend Watchout Engine (Wave 14).
// 60 curated K-12 academic English <-> Spanish / French / Portuguese true cognate families
// + 15 high-frequency Spanish-English False-Friend Watchouts (zero deficit, zero AI, zero network).
// Plain UMD module (window.AlloPacketCognateBridge / module.exports).
(function (root) {
  'use strict';

  var VERSION = 'alloflow-cognate-bridge/1.0.0';

  function cg(en, es, fr, pt, domain, rootInfo, def) {
    return { en: en, es: es, fr: fr, pt: pt, domain: domain, root: rootInfo, def: def };
  }

  var COGNATES = [
    // Science (18)
    cg('analyze', 'analizar', 'analyser', 'analisar', 'Science', 'Greek ana- + lyein (break apart)', 'to study something carefully part by part'),
    cg('atmosphere', 'atm\u00f3sfera', 'atmosph\u00e8re', 'atmosfera', 'Science', 'Greek atmos (vapor) + sphaira (sphere)', 'the layer of gases surrounding a planet'),
    cg('cell', 'c\u00e9lula', 'cellule', 'c\u00e9lula', 'Science', 'Latin cella (small room)', 'the basic living building block of an organism'),
    cg('climate', 'clima', 'climat', 'clima', 'Science', 'Greek klima (region / zone)', 'the usual weather pattern of a place over many years'),
    cg('cycle', 'ciclo', 'cycle', 'ciclo', 'Science', 'Greek kyklos (circle)', 'a repeating series of events or stages'),
    cg('density', 'densidad', 'densit\u00e9', 'densidade', 'Science', 'Latin densus (thick / compact)', 'how much mass is packed into a given space'),
    cg('ecosystem', 'ecosistema', '\u00e9cosyst\u00e8me', 'ecossistema', 'Science', 'Greek oikos (house) + systema', 'living organisms interacting with their nonliving environment'),
    cg('energy', 'energ\u00eda', '\u00e9nergie', 'energia', 'Science', 'Greek energeia (activity / work)', 'the ability to do work or cause change'),
    cg('evaporation', 'evaporaci\u00f3n', '\u00e9vaporation', 'evapora\u00e7\u00e3o', 'Science', 'Latin e- (out) + vapor (steam)', 'the change of liquid water into water vapor gas'),
    cg('experiment', 'experimento', 'exp\u00e9rience', 'experimento', 'Science', 'Latin experiri (to try / test)', 'a planned test used to discover or check a scientific idea'),
    cg('gravity', 'gravedad', 'gravit\u00e9', 'gravidade', 'Science', 'Latin gravis (heavy)', 'the pulling force between objects that have mass'),
    cg('habitat', 'h\u00e1bitat', 'habitat', 'habitat', 'Science', 'Latin habitare (to dwell)', 'the natural home where a plant or animal lives'),
    cg('hypothesis', 'hip\u00f3tesis', 'hypoth\u00e8se', 'hip\u00f3tese', 'Science', 'Greek hypo- (under) + thesis (placing)', 'a testable prediction based on evidence and observation'),
    cg('migrate', 'migrar', 'migrer', 'migrar', 'Science', 'Latin migrare (to move)', 'to travel from one region to another with the seasons'),
    cg('observe', 'observar', 'observer', 'observar', 'Science', 'Latin ob- + servare (to watch)', 'to notice and record details carefully using your senses'),
    cg('organism', 'organismo', 'organisme', 'organismo', 'Science', 'Greek organon (instrument / living body)', 'any individual living thing such as a plant, animal, or microbe'),
    cg('photosynthesis', 'fotos\u00edntesis', 'photosynth\u00e8se', 'fotoss\u00edntese', 'Science', 'Greek photo- (light) + synthesis (putting together)', 'the process plants use to turn sunlight into food energy'),
    cg('temperature', 'temperatura', 'temp\u00e9rature', 'temperatura', 'Science', 'Latin temperatura (measure of heat)', 'a measure of how warm or cold something is'),
    cg('biology', 'biolog\u00eda', 'biologie', 'biologia', 'Science', 'Greek bios (life) + logia (study)', 'the scientific study of living things'),
    cg('bacteria', 'bacteria', 'bact\u00e9rie', 'bact\u00e9ria', 'Science', 'Greek bakterion (tiny rod)', 'microscopic single-celled organisms found everywhere on Earth'),
    cg('erosion', 'erosi\u00f3n', '\u00e9rosion', 'eros\u00e3o', 'Science', 'Latin e- + rodere (wear away)', 'the wearing away and movement of rock or soil by wind, water, or ice'),
    cg('fossil', 'f\u00f3sil', 'fossile', 'f\u00f3ssil', 'Science', 'Latin fossilis (dug up)', 'the preserved remains or trace of an ancient organism in rock'),
    cg('glacier', 'glaciar', 'glacier', 'geleira', 'Science', 'Latin glacies (ice)', 'a huge slow-moving mass of compacted ice and snow'),
    cg('magnet', 'im\u00e1n / magn\u00e9tico', 'aimant / magn\u00e9tique', '\u00edm\u00e3 / magn\u00e9tico', 'Science', 'Greek magnes (stone of Magnesia)', 'an object that pulls iron and creates a magnetic field'),
    cg('molecule', 'mol\u00e9cula', 'mol\u00e9cule', 'mol\u00e9cula', 'Science', 'Latin moles (mass) + -cula (tiny)', 'two or more atoms bonded together as a tiny chemical unit'),
    cg('oxygen', 'ox\u00edgeno', 'oxyg\u00e8ne', 'oxig\u00eanio', 'Science', 'Greek oxys + genes (acid-former)', 'a vital gas in air that living things use for respiration'),
    cg('planet', 'planeta', 'plan\u00e8te', 'planeta', 'Science', 'Greek planetes (wanderer)', 'a large celestial body that orbits a star'),
    cg('volcano', 'volc\u00e1n', 'volcan', 'vulc\u00e3o', 'Science', 'Latin Vulcanus (Roman god of fire)', 'an opening in Earth\'s crust where molten rock and gas erupt'),

    // ELA & Literacy (15)
    cg('argument', 'argumento', 'argument', 'argumento', 'ELA', 'Latin arguere (to make clear / prove)', 'a claim backed by reasons and evidence'),
    cg('author', 'autor', 'auteur', 'autor', 'ELA', 'Latin auctor (creator)', 'the writer of a book, article, or story'),
    cg('character', 'car\u00e1cter / personaje', 'caract\u00e8re', 'car\u00e1ter', 'ELA', 'Greek kharakter (distinctive mark)', 'a person or figure in a story, or a person\'s qualities'),
    cg('compare', 'comparar', 'comparer', 'comparar', 'ELA', 'Latin com- (together) + par (equal)', 'to examine how two or more things are alike and different'),
    cg('conclusion', 'conclusi\u00f3n', 'conclusion', 'conclus\u00e3o', 'ELA', 'Latin con- + claudere (to close)', 'a final decision or ending idea reached from evidence'),
    cg('conflict', 'conflicto', 'conflit', 'conflito', 'ELA', 'Latin con- + fligere (to strike)', 'the main problem or struggle in a story or debate'),
    cg('describe', 'describir', 'd\u00e9crire', 'descrever', 'ELA', 'Latin de- + scribere (to write)', 'to tell what something looks, sounds, or feels like using details'),
    cg('detail', 'detalle', 'd\u00e9tail', 'detalhe', 'ELA', 'French d\u00e9tailler (to cut in pieces)', 'a small specific fact or feature that supports a main idea'),
    cg('dialogue', 'di\u00e1logo', 'dialogue', 'di\u00e1logo', 'ELA', 'Greek dia- (across) + logos (speech)', 'spoken conversation between characters in a text'),
    cg('evidence', 'evidencia', '\u00e9vidence', 'evid\u00eancia', 'ELA', 'Latin e- + videre (to see clearly)', 'facts, quotes, or examples that prove a point'),
    cg('infer', 'inferir', 'inf\u00e9rer', 'inferir', 'ELA', 'Latin in- + ferre (to bring in)', 'to figure out an unstated idea using text clues and background knowledge'),
    cg('metaphor', 'met\u00e1fora', 'm\u00e9taphore', 'met\u00e1fora', 'ELA', 'Greek meta- (across) + pherein (carry)', 'a comparison describing one thing as if it were another'),
    cg('narrator', 'narrador', 'narrateur', 'narrador', 'ELA', 'Latin narrare (to tell)', 'the voice that tells a story'),
    cg('paragraph', 'p\u00e1rrafo', 'paragraphe', 'par\u00e1grafo', 'ELA', 'Greek para- (beside) + graphein (write)', 'a group of sentences focused on one connected idea'),
    cg('perspective', 'perspectiva', 'perspective', 'perspectiva', 'ELA', 'Latin per- (through) + specere (look)', 'a particular way of viewing or thinking about a topic'),
    cg('biography', 'biograf\u00eda', 'biographie', 'biografia', 'ELA', 'Greek bios (life) + graphein (write)', 'the written account of a real person\'s life'),
    cg('chronological', 'cronol\u00f3gico', 'chronologique', 'cronol\u00f3gico', 'ELA', 'Greek khronos (time) + logos (order)', 'arranged in the order in which events happened in time'),
    cg('context', 'contexto', 'contexte', 'contexto', 'ELA', 'Latin con- + texere (weave together)', 'the surrounding words or situation that help explain meaning'),
    cg('contrast', 'contrastar', 'contraster', 'contrastar', 'ELA', 'Latin contra- (against) + stare (stand)', 'to show clear differences between two or more things'),
    cg('fiction', 'ficci\u00f3n', 'fiction', 'fic\u00e7\u00e3o', 'ELA', 'Latin fingere (to shape / invent)', 'stories created from imagination rather than strict fact'),
    cg('figurative', 'figurativo', 'figuratif', 'figurativo', 'ELA', 'Latin figura (form / image)', 'language that goes beyond literal meaning to create vivid images'),
    cg('genre', 'g\u00e9nero', 'genre', 'g\u00eanero', 'ELA', 'Latin genus (kind / category)', 'a category of writing such as poetry, fiction, or informational text'),
    cg('narrative', 'narrativa', 'narratif', 'narrativa', 'ELA', 'Latin narrare (to recount)', 'a spoken or written story of connected events'),
    cg('persuade', 'persuadir', 'persuader', 'persuadir', 'ELA', 'Latin per- + suadere (advise / urge)', 'to convince someone to accept an idea or take action'),
    cg('symbol', 's\u00edmbolo', 'symbole', 's\u00edmbolo', 'ELA', 'Greek symbolon (sign / token)', 'an object, mark, or image that stands for a deeper idea'),

    // Social Studies & Civics (14)
    cg('citizen', 'ciudadano', 'citoyen', 'cidad\u00e3o', 'Social Studies', 'Latin civitas (city / community)', 'a legal member of a community or nation with rights and duties'),
    cg('community', 'comunidad', 'communaut\u00e9', 'comunidade', 'Social Studies', 'Latin communis (shared)', 'a group of people living or working together in one area'),
    cg('constitution', 'constituci\u00f3n', 'constitution', 'constitui\u00e7\u00e3o', 'Social Studies', 'Latin con- + statuere (to set up)', 'the foundational written rules of a government'),
    cg('culture', 'cultura', 'culture', 'cultura', 'Social Studies', 'Latin cultura (tending / way of life)', 'the shared traditions, art, language, and beliefs of a group'),
    cg('democracy', 'democracia', 'd\u00e9mocratie', 'democracia', 'Social Studies', 'Greek demos (people) + kratos (power)', 'a government where people choose leaders and share power'),
    cg('economy', 'econom\u00eda', '\u00e9conomie', 'economia', 'Social Studies', 'Greek oikos (house) + nomos (manage)', 'how a society makes, trades, and uses goods and services'),
    cg('geography', 'geograf\u00eda', 'g\u00e9ographie', 'geografia', 'Social Studies', 'Greek geo- (earth) + graphein (write)', 'the study of Earth\'s landforms, places, and people'),
    cg('government', 'gobierno', 'gouvernement', 'governo', 'Social Studies', 'Greek kybernan (to steer)', 'the system and leaders that make and carry out laws'),
    cg('history', 'historia', 'histoire', 'hist\u00f3ria', 'Social Studies', 'Greek historia (inquiry / account)', 'the study and record of past events'),
    cg('independence', 'independencia', 'ind\u00e9pendance', 'independ\u00eancia', 'Social Studies', 'Latin in- (not) + dependere (hang from)', 'freedom to govern or make choices on one\'s own'),
    cg('justice', 'justicia', 'justice', 'justi\u00e7a', 'Social Studies', 'Latin justus (fair / lawful)', 'fair treatment and upholding what is right under law'),
    cg('migration', 'migraci\u00f3n', 'migration', 'migra\u00e7\u00e3o', 'Social Studies', 'Latin migrare (to move)', 'the movement of people from one place to settle in another'),
    cg('region', 'regi\u00f3n', 'r\u00e9gion', 'regi\u00e3o', 'Social Studies', 'Latin regio (direction / area)', 'an area sharing common geography, climate, or traits'),
    cg('resource', 'recurso', 'ressource', 'recurso', 'Social Studies', 'Latin re- + surgere (rise again)', 'a useful supply such as water, soil, tools, or materials'),
    cg('agriculture', 'agricultura', 'agriculture', 'agricultura', 'Social Studies', 'Latin ager (field) + cultura (tending)', 'the practice of farming crops and raising livestock'),
    cg('civilization', 'civilizaci\u00f3n', 'civilisation', 'civiliza\u00e7\u00e3o', 'Social Studies', 'Latin civis (citizen)', 'an organized human society with cities, government, and culture'),
    cg('colony', 'colonia', 'colonie', 'col\u00f4nia', 'Social Studies', 'Latin colonia (settlement)', 'a territory settled and governed by a distant country'),
    cg('commerce', 'comercio', 'commerce', 'com\u00e9rcio', 'Social Studies', 'Latin com- + merx (merchandise)', 'the buying, selling, and trading of goods and services'),
    cg('continent', 'continente', 'continent', 'continente', 'Social Studies', 'Latin continere (hold together)', 'one of Earth\'s seven major landmasses'),
    cg('document', 'documento', 'document', 'documento', 'Social Studies', 'Latin docere (to teach / show)', 'a written or printed record that provides official information'),
    cg('emigrate', 'emigrar', '\u00e9migrer', 'emigrar', 'Social Studies', 'Latin e- (out) + migrare (move)', 'to leave one country or region to settle in another'),
    cg('industry', 'industria', 'industrie', 'ind\u00fastria', 'Social Studies', 'Latin industria (diligence / production)', 'the production of goods or services within an economy'),
    cg('legislature', 'legislatura', 'l\u00e9gislature', 'legislatura', 'Social Studies', 'Latin lex (law) + ferre (bring)', 'an elected assembly that debates and passes laws'),
    cg('revolution', 'revoluci\u00f3n', 'r\u00e9volution', 'revolu\u00e7\u00e3o', 'Social Studies', 'Latin re- + volvere (roll back / turn)', 'a major, rapid change in government, society, or technology'),

    // Math & General Academic (13)
    cg('calculate', 'calcular', 'calculer', 'calcular', 'Academic', 'Latin calculus (counting pebble)', 'to find an exact value using mathematics'),
    cg('cause', 'causa', 'cause', 'causa', 'Academic', 'Latin causa (reason)', 'the event or reason that makes something else happen'),
    cg('classify', 'clasificar', 'classifier', 'classificar', 'Academic', 'Latin classis (group) + facere (make)', 'to sort items into groups based on shared traits'),
    cg('effect', 'efecto', 'effet', 'efeito', 'Academic', 'Latin ex- + facere (make / produce)', 'the result produced by a cause'),
    cg('equal', 'igual', '\u00e9gal', 'igual', 'Academic', 'Latin aequalis (level / same)', 'having the exact same value, size, or amount'),
    cg('estimate', 'estimar', 'estimer', 'estimar', 'Academic', 'Latin aestimare (to value)', 'to make a careful, reasonable approximation'),
    cg('evaluate', 'evaluar', '\u00e9valuer', 'avaliar', 'Academic', 'Latin ex- + valere (be worth)', 'to judge the quality, accuracy, or value of something using criteria'),
    cg('factor', 'factor', 'facteur', 'fator', 'Academic', 'Latin facere (to do / make)', 'a number multiplied to get a product, or an element contributing to a result'),
    cg('fraction', 'fracci\u00f3n', 'fraction', 'fra\u00e7\u00e3o', 'Academic', 'Latin frangere (to break)', 'a number representing equal parts of a whole'),
    cg('pattern', 'patr\u00f3n', 'patron', 'padr\u00e3o', 'Academic', 'Latin patronus (model)', 'a repeated or predictable arrangement of numbers, shapes, or events'),
    cg('predict', 'predecir', 'pr\u00e9dire', 'prever', 'Academic', 'Latin pre- (before) + dicere (say)', 'to state what is likely to happen next using clues'),
    cg('solution', 'soluci\u00f3n', 'solution', 'solu\u00e7\u00e3o', 'Academic', 'Latin solvere (to loosen / solve)', 'an answer to a problem, or a liquid mixture'),
    cg('structure', 'estructura', 'structure', 'estrutura', 'Academic', 'Latin struere (to build)', 'the way parts are arranged and connected to form a whole'),
    cg('area', '\u00e1rea', 'aire', '\u00e1rea', 'Academic', 'Latin area (level ground)', 'the amount of flat space inside a two-dimensional shape'),
    cg('category', 'categor\u00eda', 'cat\u00e9gorie', 'categoria', 'Academic', 'Greek kategoria (class / group)', 'a group of items that share common characteristics'),
    cg('decimal', 'decimal', 'd\u00e9cimal', 'decimal', 'Academic', 'Latin decimus (tenth)', 'a number based on powers of ten using a decimal point'),
    cg('equation', 'ecuaci\u00f3n', '\u00e9quation', 'equa\u00e7\u00e3o', 'Academic', 'Latin aequare (make equal)', 'a mathematical statement showing two expressions are equal'),
    cg('function', 'funci\u00f3n', 'fonction', 'fun\u00e7\u00e3o', 'Academic', 'Latin fungi (perform)', 'the specific role a part plays, or a math rule mapping inputs to outputs'),
    cg('information', 'informaci\u00f3n', 'information', 'informa\u00e7\u00e3o', 'Academic', 'Latin informare (shape / instruct)', 'facts, data, or knowledge gathered about a topic'),
    cg('method', 'm\u00e9todo', 'm\u00e9thode', 'm\u00e9todo', 'Academic', 'Greek meta- + hodos (way / path)', 'an organized step-by-step procedure for doing something'),
    cg('organize', 'organizar', 'organiser', 'organizar', 'Academic', 'Greek organon (tool / system)', 'to arrange parts or ideas in a clear, structured order'),
    cg('perimeter', 'per\u00edmetro', 'p\u00e9rim\u00e8tre', 'per\u00edmetro', 'Academic', 'Greek peri- (around) + metron (measure)', 'the total distance around the outer edge of a shape'),
    cg('variable', 'variable', 'variable', 'vari\u00e1vel', 'Academic', 'Latin variare (to change)', 'a symbol or factor that can change or take different values'),
  ];

  // 15 high-frequency Spanish-English False-Friend Watchouts (zero deficit, explicit clarity)
  var FALSE_FRIENDS = [
    { en: 'actual', esLookalike: 'actual', enMeaning: 'real or true in fact', esMeaning: 'current / happening now (English: current)', note: 'English "actual" means real/true; Spanish "actual" means current.' },
    { en: 'library', esLookalike: 'librer\u00eda', enMeaning: 'a place where you borrow books for free', esMeaning: 'bookstore (where you buy books; biblioteca = library)', note: 'English "library" is "biblioteca" in Spanish; "librer\u00eda" means bookstore.' },
    { en: 'embarrassed', esLookalike: 'embarazada', enMeaning: 'feeling shy or uncomfortable after a mistake', esMeaning: 'pregnant (avergonzado/a = embarrassed)', note: 'English "embarrassed" means shy/awkward; Spanish "embarazada" means pregnant.' },
    { en: 'sensible', esLookalike: 'sensible', enMeaning: 'practical and showing good judgment', esMeaning: 'sensitive / easily affected (sensato = sensible)', note: 'English "sensible" means practical; Spanish "sensible" means sensitive.' },
    { en: 'exit', esLookalike: '\u00e9xito', enMeaning: 'a way out of a room or building', esMeaning: 'success (salida = exit)', note: 'English "exit" means way out (salida); Spanish "\u00e9xito" means success.' },
    { en: 'fabric', esLookalike: 'f\u00e1brica', enMeaning: 'woven cloth or textile material', esMeaning: 'factory (tela = fabric)', note: 'English "fabric" is cloth (tela); Spanish "f\u00e1brica" means factory.' },
    { en: 'rope', esLookalike: 'ropa', enMeaning: 'thick twisted cord used for tying', esMeaning: 'clothing / clothes (cuerda = rope)', note: 'English "rope" is cord (cuerda); Spanish "ropa" means clothes.' },
    { en: 'assist', esLookalike: 'asistir', enMeaning: 'to help someone do a task', esMeaning: 'to attend an event (ayudar = assist)', note: 'English "assist" means to help (ayudar); Spanish "asistir" usually means to attend.' },
    { en: 'attend', esLookalike: 'atender', enMeaning: 'to be present at school or an event', esMeaning: 'to take care of or pay attention to (asistir = attend)', note: 'English "attend" means to go to / be present at; Spanish "atender" means to help or pay attention.' },
    { en: 'carpet', esLookalike: 'carpeta', enMeaning: 'a woven floor covering or rug', esMeaning: 'folder or binder (alfombra = carpet)', note: 'English "carpet" is a rug (alfombra); Spanish "carpeta" is a folder.' },
    { en: 'contest', esLookalike: 'contestar', enMeaning: 'a competition or game', esMeaning: 'to answer (concurso = contest)', note: 'English "contest" is a competition; Spanish "contestar" means to answer.' },
    { en: 'record', esLookalike: 'recordar', enMeaning: 'a written account or audio capture', esMeaning: 'to remember (grabar / registro = record)', note: 'English "record" means to capture/log; Spanish "recordar" means to remember.' },
    { en: 'realize', esLookalike: 'realizar', enMeaning: 'to suddenly understand or notice something', esMeaning: 'to carry out or accomplish (darse cuenta = realize)', note: 'English "realize" means to come to understand; Spanish "realizar" means to accomplish.' },
    { en: 'soap', esLookalike: 'sopa', enMeaning: 'cleanser used with water to wash', esMeaning: 'soup (jab\u00f3n = soap)', note: 'English "soap" is for washing (jab\u00f3n); Spanish "sopa" is soup.' },
    { en: 'pie', esLookalike: 'pie', enMeaning: 'a baked pastry with fruit or filling', esMeaning: 'foot (pastel / tarta = pie)', note: 'English "pie" is a baked dessert; Spanish "pie" means foot.' },
    { en: 'compromise', esLookalike: 'compromiso', enMeaning: 'a mutual agreement where each side gives a little', esMeaning: 'commitment or obligation (acuerdo mutuo = compromise)', note: 'English "compromise" means meeting in the middle; Spanish "compromiso" means commitment.' },
    { en: 'sympathetic', esLookalike: 'simp\u00e1tico', enMeaning: 'showing care and understanding for someone\'s difficulty', esMeaning: 'friendly / nice (compasivo = sympathetic)', note: 'English "sympathetic" means compassionate; Spanish "simp\u00e1tico" means friendly.' },
    { en: 'success', esLookalike: 'suceso', enMeaning: 'achieving a desired goal or positive outcome', esMeaning: 'event or happening (\u00e9xito = success)', note: 'English "success" is "\u00e9xito"; Spanish "suceso" means an event.' },
    { en: 'college', esLookalike: 'colegio', enMeaning: 'a university or higher-education institution', esMeaning: 'elementary/secondary school (universidad = college)', note: 'English "college" is higher education; Spanish "colegio" usually means K-12 school.' },
    { en: 'introduce', esLookalike: 'introducir', enMeaning: 'to present someone or a new topic for the first time', esMeaning: 'to insert or put inside (presentar = introduce)', note: 'English "introduce" a person is "presentar"; Spanish "introducir" often means to insert.' },
  ];

  // 15 high-frequency French-English False-Friend Watchouts (zero deficit, explicit clarity)
  var FALSE_FRIENDS_FR = [
    { en: 'actually', lookalike: 'actuellement', enMeaning: 'in fact or really', homeMeaning: 'currently / right now (en fait = actually)', note: 'English "actually" means in fact (en fait); French "actuellement" means currently.' },
    { en: 'library', lookalike: 'librairie', enMeaning: 'a place where you borrow books for free', homeMeaning: 'bookstore (biblioth\u00e8que = library)', note: 'English "library" is "biblioth\u00e8que" in French; "librairie" means bookstore.' },
    { en: 'attend', lookalike: 'attendre', enMeaning: 'to be present at school or an event', homeMeaning: 'to wait for (assister \u00e0 = attend)', note: 'English "attend" means to be present at; French "attendre" means to wait.' },
    { en: 'assist', lookalike: 'assister', enMeaning: 'to help someone complete a task', homeMeaning: 'to attend / witness (aider = assist)', note: 'English "assist" means to help (aider); French "assister \u00e0" means to attend.' },
    { en: 'sensible', lookalike: 'sensible', enMeaning: 'practical and showing sound judgment', homeMeaning: 'sensitive / easily affected (raisonnable = sensible)', note: 'English "sensible" means practical; French "sensible" means sensitive.' },
    { en: 'demand', lookalike: 'demander', enMeaning: 'to ask forcefully or insist on something', homeMeaning: 'to ask politely (exiger = demand)', note: 'English "demand" is forceful (exiger); French "demander" simply means to ask.' },
    { en: 'deception', lookalike: 'd\u00e9ception', enMeaning: 'tricking someone into believing something false', homeMeaning: 'disappointment (tromperie = deception)', note: 'English "deception" means trickery; French "d\u00e9ception" means disappointment.' },
    { en: 'eventually', lookalike: '\u00e9ventuellement', enMeaning: 'in the end / finally after some time', homeMeaning: 'possibly / perhaps (finalement = eventually)', note: 'English "eventually" means finally; French "\u00e9ventuellement" means possibly.' },
    { en: 'journey', lookalike: 'journ\u00e9e', enMeaning: 'a trip or travel from one place to another', homeMeaning: 'a whole day (voyage = journey)', note: 'English "journey" is a trip (voyage); French "journ\u00e9e" means day.' },
    { en: 'resume', lookalike: 'r\u00e9sumer', enMeaning: 'to start again after a pause', homeMeaning: 'to summarize (reprendre = resume)', note: 'English "resume" means continue again; French "r\u00e9sumer" means summarize.' },
    { en: 'comprehensive', lookalike: 'compr\u00e9hensif', enMeaning: 'thorough and covering all important parts', homeMeaning: 'understanding / empathetic (complet = comprehensive)', note: 'English "comprehensive" means complete/thorough; French "compr\u00e9hensif" means understanding.' },
    { en: 'bless', lookalike: 'blesser', enMeaning: 'to wish good fortune or express gratitude', homeMeaning: 'to injure or hurt (b\u00e9nir = bless)', note: 'English "bless" is positive (b\u00e9nir); French "blesser" means to hurt or injure.' },
    { en: 'coin', lookalike: 'coin', enMeaning: 'a flat metal piece of money', homeMeaning: 'a corner (pi\u00e8ce de monnaie = coin)', note: 'English "coin" is metal money; French "coin" means corner.' },
    { en: 'location', lookalike: 'location', enMeaning: 'a specific place or position on a map', homeMeaning: 'rental / renting (emplacement = location)', note: 'English "location" means place; French "location" means rental.' },
    { en: 'pass', lookalike: 'passer un examen', enMeaning: 'to succeed on a test with a passing score', homeMeaning: 'to take an exam (r\u00e9ussir = pass)', note: 'English "pass an exam" means succeed (r\u00e9ussir); French "passer un examen" means to take it.' },
  ];

  // 15 high-frequency Portuguese-English False-Friend Watchouts (zero deficit, explicit clarity)
  var FALSE_FRIENDS_PT = [
    { en: 'actual', lookalike: 'atual', enMeaning: 'real or true in fact', homeMeaning: 'current / happening now (real = actual)', note: 'English "actual" means real/true; Portuguese "atual" means current.' },
    { en: 'library', lookalike: 'livraria', enMeaning: 'a place where you borrow books for free', homeMeaning: 'bookstore (biblioteca = library)', note: 'English "library" is "biblioteca" in Portuguese; "livraria" means bookstore.' },
    { en: 'pretend', lookalike: 'pretender', enMeaning: 'to act as if something is true when it is not', homeMeaning: 'to intend or plan (fingir = pretend)', note: 'English "pretend" means make-believe (fingir); Portuguese "pretender" means intend.' },
    { en: 'push', lookalike: 'puxar', enMeaning: 'to press forward away from yourself', homeMeaning: 'to pull toward yourself (empurrar = push)', note: 'English "push" means empurrar; Portuguese "puxar" means pull!' },
    { en: 'parents', lookalike: 'parentes', enMeaning: 'one\'s mother and father', homeMeaning: 'extended relatives (pais = parents)', note: 'English "parents" means pais; Portuguese "parentes" means relatives.' },
    { en: 'college', lookalike: 'col\u00e9gio', enMeaning: 'a university or higher-education school', homeMeaning: 'high school / K-12 school (faculdade = college)', note: 'English "college" is higher education (faculdade); Portuguese "col\u00e9gio" means school.' },
    { en: 'fabric', lookalike: 'f\u00e1brica', enMeaning: 'woven cloth or textile material', homeMeaning: 'factory (tecido = fabric)', note: 'English "fabric" is cloth (tecido); Portuguese "f\u00e1brica" means factory.' },
    { en: 'novel', lookalike: 'novela', enMeaning: 'a long fictional book', homeMeaning: 'a television soap opera (romance = novel)', note: 'English "novel" is a book (romance); Portuguese "novela" usually means TV drama.' },
    { en: 'realize', lookalike: 'realizar', enMeaning: 'to suddenly understand or notice something', homeMeaning: 'to accomplish or carry out (perceber = realize)', note: 'English "realize" means come to understand; Portuguese "realizar" means accomplish.' },
    { en: 'attend', lookalike: 'atender', enMeaning: 'to be present at a class or event', homeMeaning: 'to answer or serve someone (frequentar / participar = attend)', note: 'English "attend" means go to/be present at; Portuguese "atender" means serve or answer.' },
    { en: 'assist', lookalike: 'assistir', enMeaning: 'to help someone do a task', homeMeaning: 'to watch or attend (ajudar = assist)', note: 'English "assist" means help (ajudar); Portuguese "assistir" usually means watch.' },
    { en: 'compromise', lookalike: 'compromisso', enMeaning: 'a mutual agreement where each side gives a little', homeMeaning: 'an appointment or commitment (acordo m\u00fatuo = compromise)', note: 'English "compromise" means meet in the middle; Portuguese "compromisso" means commitment.' },
    { en: 'exit', lookalike: '\u00eaxito', enMeaning: 'a way out of a room or building', homeMeaning: 'success (sa\u00edda = exit)', note: 'English "exit" means way out (sa\u00edda); Portuguese "\u00eaxito" means success.' },
    { en: 'lunch', lookalike: 'lanche', enMeaning: 'the midday meal eaten around noon', homeMeaning: 'a light snack (almo\u00e7o = lunch)', note: 'English "lunch" is almo\u00e7o; Portuguese "lanche" means snack.' },
    { en: 'balcony', lookalike: 'balc\u00e3o', enMeaning: 'an outdoor platform extending from an upper floor', homeMeaning: 'a counter in a store (sacada / varanda = balcony)', note: 'English "balcony" is sacada/varanda; Portuguese "balc\u00e3o" is a store counter.' },
  ];

  var FALSE_FRIENDS_BY_LANG = {
    es: FALSE_FRIENDS,
    fr: FALSE_FRIENDS_FR,
    pt: FALSE_FRIENDS_PT,
  };

  var AUDIO_URI_RE = /^data:audio\/[a-z0-9.+-]+(?:;[a-z0-9=.+-]+)*;base64,[A-Za-z0-9+/=]+$/i;
  var _cgWordIdx = null;
  var _cgShardCache = Object.create(null);

  function isValidAudioUri(val) {
    return typeof val === 'string' && AUDIO_URI_RE.test(val);
  }

  function resolveBundledWordClips(words, explicitClips) {
    var out = Object.create(null);
    if (explicitClips && typeof explicitClips === 'object') {
      Object.keys(explicitClips).forEach(function (k) {
        if (isValidAudioUri(explicitClips[k])) out[String(k).toLowerCase()] = explicitClips[k];
      });
      return out;
    }
    if (typeof require !== 'function' || typeof process === 'undefined' || !process.versions || !process.versions.node) return out;
    try {
      var fs = require('node:fs');
      var path = require('node:path');
      var rootDir = typeof __dirname === 'string' ? __dirname : process.cwd();
      if (!_cgWordIdx) {
        var idxPath = path.join(rootDir, 'word_audio_shards', 'index.json');
        if (fs.existsSync(idxPath)) _cgWordIdx = JSON.parse(fs.readFileSync(idxPath, 'utf8'));
      }
      if (!_cgWordIdx || !_cgWordIdx.words || !_cgWordIdx.shards) return out;
      (Array.isArray(words) ? words : []).forEach(function (rawW) {
        var w = String(rawW || '').trim().toLowerCase();
        if (!w || out[w]) return;
        var sk = Object.prototype.hasOwnProperty.call(_cgWordIdx.words, w) ? _cgWordIdx.words[w] : null;
        var sh = typeof sk === 'string' && Object.prototype.hasOwnProperty.call(_cgWordIdx.shards, sk) ? _cgWordIdx.shards[sk] : null;
        if (!sh || !sh.file) return;
        if (!_cgShardCache[sh.file]) {
          var fp = path.join(rootDir, 'word_audio_shards', sh.file);
          if (fs.existsSync(fp)) _cgShardCache[sh.file] = JSON.parse(fs.readFileSync(fp, 'utf8'));
        }
        var bag = _cgShardCache[sh.file];
        var map = bag && bag.words && typeof bag.words === 'object' ? bag.words : bag;
        var clip = map && Object.prototype.hasOwnProperty.call(map, w) ? map[w] : '';
        if (isValidAudioUri(clip)) out[w] = clip;
      });
    } catch (_) {}
    return out;
  }

  function findCognatesInText(text, lang) {
    var tokens = String(text || '').toLowerCase().match(/[a-z]{3,}/g) || [];
    var set = Object.create(null);
    tokens.forEach(function (t) { set[t] = true; });
    var l = (lang === 'fr' || lang === 'pt') ? lang : 'es';
    var matched = COGNATES.filter(function (c) {
      return set[c.en] || set[c.en + 's'] || set[c.en + 'ed'] || set[c.en + 'ing'];
    }).map(function (c) {
      return { en: c.en, cognate: c[l], lang: l, domain: c.domain, root: c.root, def: c.def };
    });
    var ffPool = FALSE_FRIENDS_BY_LANG[l] || FALSE_FRIENDS;
    var falseHits = ffPool.filter(function (f) { return set[f.en] || set[f.en + 's']; });
    return { cognates: matched, falseFriends: falseHits };
  }

  function buildPassageCognateMap(text, lang) {
    var l = (lang === 'fr' || lang === 'pt') ? lang : 'es';
    var res = findCognatesInText(text, l);
    var map = Object.create(null);
    (res.cognates || []).forEach(function (c) {
      map[c.en] = { en: c.en, cognate: c.cognate, lang: l, def: c.def, root: c.root };
    });
    return map;
  }

  function buildCognateBridgePacket(opts) {
    var o = opts || {};
    var g = root || (typeof globalThis !== 'undefined' ? globalThis : {});
    var loader = o.loader || g.AlloWordSoundsTakeHome || null;
    if (!loader || typeof loader.buildHtml !== 'function' || !loader.CHECK_ADAPTERS || !loader.CHECK_ADAPTERS.cognate_match) {
      throw new Error('buildCognateBridgePacket requires AlloWordSoundsTakeHome loader with cognate_match.');
    }
    var lang = (o.lang === 'fr' || o.lang === 'pt') ? o.lang : 'es';
    var langLabel = lang === 'fr' ? 'French' : (lang === 'pt' ? 'Portuguese' : 'Spanish');
    var isCheck = o.mode === 'check' || o.mode === 'probe';
    var domain = String(o.domain || 'all');
    var pool = domain !== 'all' ? COGNATES.filter(function (c) { return c.domain.toLowerCase() === domain.toLowerCase(); }) : COGNATES.slice();
    if (Array.isArray(o.words) && o.words.length) {
      var wantSet = Object.create(null);
      o.words.forEach(function (w) { wantSet[String(w || '').toLowerCase().trim()] = true; });
      var narrowed = COGNATES.filter(function (c) { return wantSet[c.en]; });
      if (narrowed.length >= 2) pool = narrowed;
    }
    var selected = pool.slice(0, Math.min(8, Math.max(4, Number(o.count) || 6)));
    var ffList = (o.includeFalseFriends !== false) ? (FALSE_FRIENDS_BY_LANG[lang] || FALSE_FRIENDS).slice(0, 2) : [];
    var wordsWanted = selected.map(function (e) { return e.en; }).concat(ffList.map(function (f) { return f.en; }));
    var clips = resolveBundledWordClips(wordsWanted, o.clips);
    var audio = {};
    var adapter = loader.CHECK_ADAPTERS.cognate_match;
    var items = [];
    var clippedItems = 0;

    selected.forEach(function (entry, idx) {
      var distractors = COGNATES.filter(function (other) { return other.en !== entry.en && other.def !== entry.def; })
        .slice((idx * 3) % Math.max(1, COGNATES.length - 4), ((idx * 3) % Math.max(1, COGNATES.length - 4)) + 3)
        .map(function (d) { return d.def; });
      var choices = [entry.def].concat(distractors.slice(0, 3));
      // Deterministic rotation
      var rot = idx % choices.length;
      choices = choices.slice(rot).concat(choices.slice(0, rot));
      var wk = entry.en.toLowerCase();
      var clipId = '';
      if (isValidAudioUri(clips[wk])) {
        clipId = 'cm_' + wk.replace(/[^a-z0-9]/g, '_');
        audio[clipId] = clips[wk];
        clippedItems++;
      }
      var raw = {
        id: 'cm-' + (idx + 1),
        word: entry.en,
        cognateWord: entry[lang],
        langLabel: langLabel,
        kind: 'true_cognate',
        rootNote: entry.root + ' — ' + entry.en + ' (' + entry[lang] + ') means: ' + entry.def + '.',
        wordAudio: clipId,
        prompt: 'Use the ' + langLabel + ' cognate "' + entry[lang] + '" to choose the best meaning of "' + entry.en + '":',
        choices: choices,
        answer: entry.def,
        check: isCheck,
      };
      var prep = adapter.prepare(raw);
      if (prep && prep.item) items.push(isCheck ? raw : Object.assign({ id: raw.id }, prep.item, { target: prep.item.answer }));
    });

    if (ffList.length) {
      ffList.forEach(function (ff, fi) {
        var look = ff.lookalike || ff.esLookalike || '';
        var otherMean = ff.homeMeaning || ff.esMeaning || '';
        var choices = [
          ff.enMeaning,
          otherMean,
          'a musical instrument played in a band',
          'a steep mountain trail in winter',
        ];
        var rot = (fi + 1) % choices.length;
        choices = choices.slice(rot).concat(choices.slice(0, rot));
        var wk = ff.en.toLowerCase();
        var clipId = '';
        if (isValidAudioUri(clips[wk])) {
          clipId = 'cm_' + wk.replace(/[^a-z0-9]/g, '_');
          audio[clipId] = clips[wk];
          clippedItems++;
        }
        var raw = {
          id: 'cm-ff-' + (fi + 1),
          word: ff.en,
          cognateWord: look,
          langLabel: langLabel,
          kind: 'false_friend',
          rootNote: ff.note,
          wordAudio: clipId,
          prompt: 'Watch out! "' + ff.en + '" looks like ' + langLabel + ' "' + look + '", but they mean different things. What does English "' + ff.en + '" mean?',
          choices: choices,
          answer: ff.enMeaning,
          check: isCheck,
        };
        var prep = adapter.prepare(raw);
        if (prep && prep.item) items.push(isCheck ? raw : Object.assign({ id: raw.id }, prep.item, { target: prep.item.answer }));
      });
    }

    var needCheckReadAloud = isCheck && (o.allowReadAloudInCheck === true || clippedItems < items.length);
    var title = String(o.title || ('Bilingual Cognate Detective (' + langLabel + '–English)')).slice(0, 100);
    var lesson = {
      schema: 'alloflow-take-home-lesson/v2',
      player: 'alloflow-word-sounds-take-home/2',
      lessonId: 'cognate-bridge-' + lang + (isCheck ? '-check' : '-practice'),
      revision: 'r1',
      language: 'en',
      title: title,
      mode: isCheck ? 'probe' : 'practice',
      deviceVoice: true,
      blocks: [{ activity: 'cognate_match', items: items }],
      audio: audio,
      images: {},
      submit: null,
    };
    if (isCheck) {
      lesson.form = 'Form A';
      lesson.check = { measure: 'cognate_match_items', scoreUnit: 'items_correct', scoringVersion: 1, formVersion: 1, allowSkip: false };
      if (needCheckReadAloud) lesson.check.readAloudAccommodation = true;
    }
    var html = loader.buildHtml(lesson, {
      learner: o.learner || '',
      readAloud: !isCheck || needCheckReadAloud,
      core: isCheck ? undefined : { soundAnswerMatches: function (a, b) { return String(a).toLowerCase() === String(b).toLowerCase(); } },
    });
    return {
      html: html,
      fileName: 'bilingual-cognate-detective-' + lang + '.html',
      lesson: lesson,
      itemCount: items.length,
      audioClipCount: Object.keys(audio).length,
    };
  }

  var api = {
    VERSION: VERSION,
    COGNATES: COGNATES,
    FALSE_FRIENDS: FALSE_FRIENDS,
    FALSE_FRIENDS_FR: FALSE_FRIENDS_FR,
    FALSE_FRIENDS_PT: FALSE_FRIENDS_PT,
    FALSE_FRIENDS_BY_LANG: FALSE_FRIENDS_BY_LANG,
    findCognatesInText: findCognatesInText,
    buildPassageCognateMap: buildPassageCognateMap,
    buildCognateBridgePacket: buildCognateBridgePacket,
  };

  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root && (typeof root === 'object' || typeof root === 'function')) root.AlloPacketCognateBridge = api;
})((typeof window === 'object' && window !== null) ? window
  : ((typeof globalThis === 'object' && globalThis !== null) ? globalThis
    : ((typeof self === 'object' && self !== null) ? self : null)));

#!/usr/bin/env node
'use strict';

// AP African American Studies Original Item Bank: Unit 1 (38 items, topics 1.1-1.11, min 3/topic)
// Unit 1: Origins of the African Diaspora

const APAAS_ITEMS_U1 = [
  // Topic 1.1 (4 items)
  {
    unit: 1, topicId: '1.1', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'During the 1968-1969 strike at San Francisco State College led by the Black Student Union and Third World Liberation Front, what core transformation did student organizers achieve for American higher education?',
    answer: 'Creation of the first formal Black Studies department uniting scholarship and community service',
    distractors: [
      'Replacement of all state university humanities courses with federal military training academies',
      'Elimination of African literature and sociology from public California library collections',
      'Transfer of campus curriculum governance exclusively to private corporate banking boards',
    ],
    rationale: 'Five months of multiracial student organizing at San Francisco State established the first Department of Black Studies in 1968-1969, spurring hundreds of interdisciplinary programs nationwide.',
    wrongReasons: [
      'the strikers demanded culturally relevant academic departments and broader admissions rather than converting humanities into military training.',
      'organizers fought specifically to add African and diaspora literature, history, and sociology into university curricula rather than removing them.',
      'student leaders sought democratic community-connected scholarship rather than turning academic departments over to corporate banking trustees.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why is African American Studies defined as an interdisciplinary field rather than a narrow subfield of political history?',
    answer: 'It synthesizes history, literature, visual art, music, sociology, and data analysis',
    distractors: [
      'It restricts student research strictly to congressional statutes passed after 1865',
      'It excludes oral traditions, photography, and archaeology as unreliable historical evidence',
      'It studies European diplomatic treaties without examining African diaspora communities',
    ],
    rationale: 'Because vital dimensions of Black life were omitted from biased official archives, African American Studies combines written records, visual art, oral traditions, literature, music, and quantitative social science.',
    wrongReasons: [
      'the field spans ancient African civilizations through contemporary global life across diverse genres rather than solely post-1865 statutes.',
      'oral history, griot epics, spirituals, photography, and archaeology are foundational primary evidence within African American Studies.',
      'the discipline deliberately centers African-descended people across Africa, the Americas, and Europe rather than European diplomacy.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A scholar researching nineteenth-century Black communities reads a freedwoman\'s quilt pattern, a spiritual lyric, an 1870 census schedule, and an AME church minutes book side by side. What disciplinary principle guides this method?',
    answer: 'Cross-disciplinary triangulation uncovers Black agency missed by single-source archives',
    distractors: [
      'Textiles and church minutes must be discarded whenever federal census tables exist',
      'Quantitative census numbers cannot be paired legitimately with artistic or musical evidence',
      'Primary sources from religious institutions carry zero verifiable historical context',
    ],
    rationale: 'Pairing material culture, music, institutional records, and demographic statistics allows African American Studies researchers to reconstruct fuller community perspectives than any single source type permits.',
    wrongReasons: [
      'census schedules capture broad demographics while quilts and church records reveal intimate cultural memory and local leadership.',
      'AP African American Studies explicitly trains students to integrate quantitative data with literary, musical, and visual sources.',
      'independent Black churches preserved some of the richest surviving community archives of nineteenth-century education and mutual aid.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which evidence best supports the claim that African American Studies built upon decades of Black intellectual labor prior to the 1968 campus strikes?',
    answer: 'Early archives and sociology by Arturo Schomburg, W.E.B. Du Bois, and Carter G. Woodson',
    distractors: [
      'Congressional funding mandates creating Black Studies chairs across universities in 1920',
      'Absence of any Black-authored history books or libraries before the late 1960s',
      'Federal census rules requiring colleges to teach African languages starting in 1890',
    ],
    rationale: 'Long before formal 1968 campus departments, Du Bois\'s Philadelphia Negro (1899), Woodson\'s ASALH (1915), and Schomburg\'s Harlem archive built the rigorous research foundation of Black Studies.',
    wrongReasons: [
      'Congress did not mandate Black Studies chairs in 1920; formal campus departments emerged from late-1960s student activism.',
      'Black historians, librarians, and sociologists published major books and journals throughout the nineteenth and early twentieth centuries.',
      'federal census statutes never required American universities to offer African language courses in 1890.',
    ],
  },
  // Topic 1.2 (4 items)
  {
    unit: 1, topicId: '1.2', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which sequence accurately moves from north to south across Africa\'s major ecological zones shaping early human settlement and trade?',
    answer: 'Mediterranean coast, Sahara Desert, semi-arid Sahel, grassy savanna, and equatorial rainforest',
    distractors: [
      'Equatorial rainforest, frozen tundra steppe, Sahara Desert, and Arctic ice plateau',
      'Uniform coastal jungle stretching unbroken from Morocco south to the Cape of Good Hope',
      'Arid sandy desert spanning the entire Congo Basin with zero navigable river systems',
    ],
    rationale: 'Africa\'s latitudinal climate symmetry creates distinct zones—Mediterranean coast, Sahara, Sahel borderland, expansive savanna, and tropical rainforest—each supporting specialized agriculture, herding, and commerce.',
    wrongReasons: [
      'Africa lies across tropical and temperate latitudes and contains neither frozen Arctic tundra steppes nor polar ice plateaus.',
      'southern, eastern, and northern Africa encompass mountains, deserts, grasslands, and Mediterranean coasts rather than unbroken jungle.',
      'the central Congo Basin features lush equatorial rainforest and vast navigable river networks rather than arid sandy desert.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the semi-arid Sahel region along the southern rim of the Sahara Desert foster the rise of wealthy West African cities such as Timbuktu, Gao, and Djenne?',
    answer: 'Its transitional ecology linked Saharan salt caravans to savanna grain and forest gold',
    distractors: [
      'Dense coastal cedar forests supplied European shipyards directly via Atlantic canals',
      'Perpetual winter frost prevented southern livestock from crossing the Niger River',
      'Thick volcanic mountain walls sealed Sahel towns completely from North African traders',
    ],
    rationale: 'Acting as a cultural and commercial "shore" (sahel) beside the Sahara and Niger River, Sahel cities served as bustling exchange hubs where northern salt and books met southern gold, ivory, and crops.',
    wrongReasons: [
      'the inland Sahel lies far from Mediterranean cedar forests and lacked engineered Atlantic shipping canals.',
      'tropical West African climate has wet and dry seasons rather than perpetual freezing frost across the Niger Valley.',
      'open overland caravan corridors across the Sahara actively connected Sahel cities to North Africa rather than walling them off.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comparing two West African ecological maps—one showing ancient gold deposits in southern forest belts and another showing Taghaza rock-salt mines in the Sahara—what economic pattern explains early state growth?',
    answer: 'Geographic separation of vital salt and gold created sustained interregional interdependence',
    distractors: [
      'Every West African village possessed equal local salt and gold mines beneath its fields',
      'Saharan miners refused to trade salt with Niger River grain growers before 1600',
      'Rainforest societies relied exclusively on European silver coins to buy daily food',
    ],
    rationale: 'Because forest communities urgently needed dietary salt while Mediterranean and Islamic economies prized West African gold, rulers who taxed the meeting points along the Niger amassed immense state revenue.',
    wrongReasons: [
      'unequal distribution—salt in the desert north, gold in the forest south—was precisely what powered long-distance trans-Saharan trade.',
      'caravans moved massive slabs of Saharan salt southward regularly for centuries to acquire grain, kola nuts, and gold.',
      'indigenous gold dust, cowrie shells, and salt bars functioned as robust African currencies centuries before European silver arrived.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do major African river systems—especially the Nile, Niger, Congo, and Zambezi—challenge outdated stereotypes describing precolonial Africa as geographically isolated?',
    answer: 'Navigable river basins nourished dense cities, floodplain farming, and interior trade arteries',
    distractors: [
      'African rivers flowed strictly underground, preventing boat transport before steam engines',
      'Rivers barred agricultural societies from developing iron metallurgy or ceramic crafts',
      'All four rivers emptied directly into the Mediterranean Sea near Roman Italy',
    ],
    rationale: 'The Niger Inland Delta, Nile floodplain, and Zambezi corridors generated rich agricultural surpluses, sustained urban centers like Djenne-Jeno and Meroe, and connected interior producers to coastal markets.',
    wrongReasons: [
      'canoes and riverboats actively carried grain, fish, copper, and scholars along surface waterways like the Niger and Nile for millennia.',
      'river valleys such as the Niger and Nile were premier cradles of African metallurgy, pottery, and urban architecture.',
      'only the Nile reaches the Mediterranean; the Niger and Congo enter the Atlantic, while the Zambezi flows into the Indian Ocean.',
    ],
  },
  // Topic 1.3 (4 items)
  {
    unit: 1, topicId: '1.3', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Originating around 1500 BCE near modern Cameroon and eastern Nigeria, how did Bantu-speaking migrations transform the cultural map of sub-Saharan Africa?',
    answer: 'Gradual settlement spread Bantu language roots, farming crops, and ironworking southward',
    distractors: [
      'A single unified imperial army conquered the entire continent within twenty years',
      'Migrants abandoned settled agriculture to rely exclusively on Mediterranean sea fishing',
      'Bantu speakers adopted Latin script exclusively and erased all local oral traditions',
    ],
    rationale: 'Over roughly two millennia, Bantu-speaking farmers and ironworkers migrated gradually across Central, Eastern, and Southern Africa, integrating with indigenous groups and giving rise to over 500 related languages.',
    wrongReasons: [
      'archaeology and linguistics prove the Bantu expansion was a slow, decentralized multi-century demographic movement rather than a rapid conquest.',
      'settled cultivation of yams, bananas, sorghum, and millet alongside iron hoes drove Bantu community growth across inland territories.',
      'Bantu-speaking peoples sustained vibrant indigenous oral traditions and linguistic diversity without adopting Roman Latin.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did iron metallurgy give migrating Bantu-speaking communities a decisive ecological advantage across tropical forests and savannas?',
    answer: 'Durable iron axes and hoes cleared dense woodland efficiently for expanded farming',
    distractors: [
      'Iron tools were imported cheaply by Portuguese steamships sailing down the Congo',
      'Soft iron bars melted in sunlight to form watertight roofs for nomadic desert tents',
      'Iron smelting eliminated the need for growing staple crops or tending livestock',
    ],
    rationale: 'Smelting abundant African iron ore produced tough agricultural blades and axes that cleared heavy forest soils far faster than stone implements, boosting food yields and steady population growth.',
    wrongReasons: [
      'sub-Saharan iron smelting began over two thousand years before Portuguese maritime vessels or industrial steamships existed.',
      'iron melts at over 1,500 degrees Celsius inside clay blast furnaces rather than softening under ordinary tropical sunlight.',
      'iron tools expanded agricultural productivity and village food surpluses dramatically rather than replacing farming.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'A linguist compares core vocabulary across Zulu in South Africa, Swahili in Tanzania, and Kikongo in Angola, discovering closely related words for "person," "water," and "iron." What historical conclusion does this linguistic evidence support?',
    answer: 'Shared ancestral descent from early Bantu-speaking migrations across sub-Saharan Africa',
    distractors: [
      'Uniform nineteenth-century British colonial schooling imposed identical African grammar',
      'Ancient Greek sailors taught one shared dialect across southern African deserts',
      'Accidental coincidence lacking any archaeological support from pottery or metallurgy',
    ],
    rationale: 'Comparative linguistics pairs with archaeological ironwork and ceramic trails to trace how hundreds of modern sub-Saharan languages evolved from ancestral Proto-Bantu communities.',
    wrongReasons: [
      'Bantu grammatical structures and cognate words predate nineteenth-century European colonial empires by over two thousand years.',
      'ancient Greek navigation never penetrated inland Central or Southern Africa to establish Bantu grammar.',
      'archaeological iron furnaces and pottery horizons closely corroborate the linguistic migration chronology across the continent.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the arrival of Southeast Asian bananas and plantains via Indian Ocean trade reinforce population growth among Bantu-speaking societies in Central and East Africa?',
    answer: 'High-calorie bananas thrived in moist rainforests where savanna grains struggled to grow',
    distractors: [
      'Bananas grew strictly inside arid Saharan dunes lacking freshwater oases',
      'Plantains replaced iron metallurgy completely as the primary tool-making material',
      'Bananas were cultivated solely as ornamental flowers for Mediterranean emperors',
    ],
    rationale: 'Well-adapted to humid tropical shade and requiring modest labor once planted, bananas unlocked dense Central African rainforest ecologies for permanent settlement and demographic expansion.',
    wrongReasons: [
      'bananas require high rainfall and tropical warmth, flourishing in equatorial forests rather than dry desert dunes.',
      'agricultural crops complemented iron axes and hoes as a calorie foundation rather than replacing metalworking.',
      'bananas and plantains served as vital everyday African staple foods sustaining growing local communities.',
    ],
  },
  // Topic 1.4 (4 items)
  {
    unit: 1, topicId: '1.4', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What major political milestone did the ancient Nubian Kingdom of Kush achieve during the eighth century BCE under rulers such as Piye and Taharqa?',
    answer: 'Kushite kings conquered and ruled unified Egypt as its Twenty-Fifth Dynasty',
    distractors: [
      'Kush abandoned the Nile Valley to colonize Mediterranean islands near Greece',
      'Kushite scribes destroyed Egyptian temples to outlaw hieroglyphic writing forever',
      'Kush remained a small isolated hunting band lacking urban stone architecture',
    ],
    rationale: 'From their capital at Napata, Nubian monarchs united the Nile Valley for nearly a century as Egypt\'s Twenty-Fifth Dynasty, reviving monumental pyramid building and restoring ancient temples.',
    wrongReasons: [
      'Kushite expansion moved northward along the fertile Nile River Valley rather than across open Greek sea lanes.',
      'Kushite pharaohs deeply revered Amun and actively restored Egyptian temple complexes while also later developing Meroitic script.',
      'Napata and Meroe boasted iron foundries, grand temples, and more royal stone pyramids than Egypt itself.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did the ancient East African Kingdom of Aksum (in modern Ethiopia and Eritrea) stand out globally between the first and seventh centuries CE?',
    answer: 'It linked Red Sea commerce, minted gold coins, developed Ge\'ez script, and embraced Christianity',
    distractors: [
      'It rejected maritime trade to seal the Horn of Africa off from Arabia and India',
      'It remained under continuous Roman military governors until the sixteenth century',
      'It outlawed written manuscripts in favor of purely unwritten stone cairns',
    ],
    rationale: 'Ranked alongside Rome, Persia, and China by ancient writers, Aksum controlled vital Red Sea ports, adopted Christianity independently under King Ezana (c. 330 CE), and sustained Ge\'ez liturgical literature.',
    wrongReasons: [
      'Aksum\'s Red Sea port of Adulis thrived specifically as a cosmopolitan trade hub connecting Mediterranean, Arabian, and Indian Ocean merchants.',
      'Aksum remained an independent sovereign African empire interacting with Rome as a commercial partner rather than a conquered province.',
      'Aksumite rulers erected inscribed multilingual granite stelae and fostered Africa\'s enduring Ge\'ez written tradition.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Excavated across central Nigeria and dating from c. 500 BCE to 200 CE, hollow terracotta Nok sculptures display refined hair coiffures, perforated eyes, and intricate beaded jewelry alongside iron-smelting furnaces. What do these artifacts prove about ancient West Africa?',
    answer: 'Complex settled Nigerian societies mastered ceramic sculpture and ironworking early',
    distractors: [
      'Ancient Nigerians imported finished fired terracotta portraits from Roman workshops',
      'West African metalworking began only after fifteenth-century Portuguese ships landed',
      'Nok villages lacked specialized artisans capable of controlling high kiln temperatures',
    ],
    rationale: 'The Nok archaeological record demonstrates indigenous West African mastery of high-temperature iron smelting and monumental life-sized ceramic artistry two millennia before European Atlantic arrival.',
    wrongReasons: [
      'petrographic clay analysis and distinctive stylized facial canons confirm local indigenous Nigerian production.',
      'radiocarbon dates from Nok iron furnaces predate Portuguese Atlantic voyages by nearly two thousand years.',
      'firing thick, hollow, life-sized clay sculptures without cracking required expert clay tempering and skilled kiln heat control.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Compare ancient Nubian Kush (Meroe) and the Kingdom of Aksum as early African civilizations. What vital economic and cultural strength did both share?',
    answer: 'Strategic trade corridors, indigenous ironworking or minting, and distinct written scripts',
    distractors: [
      'Dependence on transatlantic sugar plantations financed by European banks',
      'Complete isolation from neighboring Nilotic, Arabian, and Mediterranean economies',
      'Total reliance on imported European marble to build domed cathedral vaults',
    ],
    rationale: 'Both Kush (iron-rich Meroe and Meroitic script) and Aksum (Red Sea gold coinage and Ge\'ez script) combined African urban innovation with lucrative international trade networks.',
    wrongReasons: [
      'both kingdoms flourished millennia before transatlantic plantation economies or modern European banking existed.',
      'each kingdom sat astride major crossroads connecting interior African commodities with Nile, Red Sea, and Mediterranean trade.',
      'Kushite sandstone pyramids and Aksumite granite stelae used local African stone traditions rather than European marble domes.',
    ],
  },
  // Topic 1.5 (4 items)
  {
    unit: 1, topicId: '1.5', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the three successive Sudanic empires—Ghana, Mali, and Songhai—build extraordinary political and financial power between roughly 700 and 1591 CE?',
    answer: 'By taxing and securing trans-Saharan trade routes linking goldfields to North Africa',
    distractors: [
      'By conquering southern European port cities across Spain and Italy by navy',
      'By monopolizing Atlantic steamship shipping between Brazil and Portugal',
      'By outlawing foreign Muslim merchants from entering West African river towns',
    ],
    rationale: 'Controlling key Niger River entrepots and desert caravan gateways enabled rulers of Ghana, Mali, and Songhai to collect customs duties in gold and salt, funding cavalry armies and imperial administration.',
    wrongReasons: [
      'the Sudanic empires were inland West African cavalry-and-river powers rather than Mediterranean naval conquerors of Italy.',
      'all three empires flourished prior to or independently of nineteenth-century Atlantic steamship lines.',
      'Sudanic rulers actively welcomed North African Muslim merchants and scholars to boost commerce and diplomatic literacy.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During his famous 1324-1325 hajj to Mecca, Emperor Mansa Musa of Mali spent and distributed so much gold in Cairo that Egyptian gold prices stayed depressed for over a decade. Beyond wealth, what lasting cultural impact did his pilgrimage leave on Mali?',
    answer: 'He recruited scholars, jurists, and architects who elevated Timbuktu and Gao',
    distractors: [
      'He sold Mali\'s goldfields to Cairo sultans to abandon West African sovereignty',
      'He returned to abolish Islamic prayer and burn Arabic scrolls across Mali',
      'He shifted Mali\'s capital across the Sahara permanently into coastal Egypt',
    ],
    rationale: 'Mansa Musa\'s pilgrimage forged diplomatic ties across the Islamic world and brought back renowned scholars and architect Abu Ishaq al-Sahili, helping transform Timbuktu into a premier center of learning.',
    wrongReasons: [
      'Mali retained full sovereign command over its lucrative trade networks and grew even more influential after Mansa Musa\'s return.',
      'Mansa Musa championed Islamic scholarship, funding major mosques and madrasas in Timbuktu and Gao.',
      'Mali remained firmly centered in the West African Niger River basin rather than relocating its capital to Egypt.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Askia Muhammad (r. 1493-1528) consolidate the Songhai Empire into the largest territorial state in West African history?',
    answer: 'He standardized weights, appointed provincial governors, and patronized Timbuktu\'s judges',
    distractors: [
      'He dismantled Songhai\'s Niger river fleet and surrendered Gao to desert raiders',
      'He banned Arabic literacy to replace courts with Portuguese royal charters',
      'He ended all trans-Saharan commerce to seal Songhai borders permanently',
    ],
    rationale: 'Building on Sunni Ali\'s military expansion, Askia Muhammad created a professional bureaucracy, standardized commercial measures, and allied closely with Timbuktu\'s Islamic scholars to unify a vast multiethnic empire.',
    wrongReasons: [
      'Songhai relied on an elite Niger River canoe navy and cavalry to project imperial stability from Gao to Jenne.',
      'Askia Muhammad actively honored Timbuktu\'s Arabic-literate jurists (qadis) and scholars rather than imposing Portuguese charters.',
      'Songhai\'s prosperity depended directly on flourishing caravan and river commerce across West and North Africa.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'What combination of military and economic shifts triggered the decline of the Songhai Empire following the 1591 Battle of Tondibi?',
    answer: 'Moroccan firearm forces fractured Songhai as Atlantic trade redirected coastal wealth',
    distractors: [
      'Sudden drying of the Atlantic Ocean halted all West African river agriculture',
      'Voluntary union with ancient Aksum dissolved Songhai\'s cities peacefully',
      'Peaceful democratic elections split Gao into British colonial provinces in 1592',
    ],
    rationale: 'Moroccan troops armed with European-style arquebuses defeated Songhai\'s larger cavalry army at Tondibi just as expanding Atlantic maritime trade gradually eroded trans-Saharan commercial dominance.',
    wrongReasons: [
      'the Atlantic Ocean never dried up; rather, growing coastal Atlantic commerce shifted trade gravity away from inland desert caravans.',
      'Aksum had declined centuries earlier in East Africa and never merged with sixteenth-century Songhai.',
      'European colonial partitioning of West Africa occurred three centuries later during the late nineteenth century.',
    ],
  },
  // Topic 1.6 (3 items)
  {
    unit: 1, topicId: '1.6', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What breadth of intellectual scholarship did the hundreds of thousands of surviving Timbuktu manuscripts (14th-17th centuries) preserve in Arabic and Ajami (African languages written in Arabic script)?',
    answer: 'Works spanning astronomy, medicine, law, mathematics, poetry, and diplomatic history',
    distractors: [
      'Exclusively brief shipping receipts copied by visiting European merchants',
      'Solely military invasion plans translated directly from ancient Roman generals',
      'Only simple elementary alphabet drills lacking advanced scientific analysis',
    ],
    rationale: 'Timbuktu\'s private family libraries and Sankore circle produced original African scholarship across jurisprudence, optics, astronomy, ethics, and grammar—often commanding higher prices than luxury textiles.',
    wrongReasons: [
      'Timbuktu\'s scholarly treatises were authored primarily by West African intellectuals rather than casual European shipping clerks.',
      'the manuscripts reflected rich Islamic and African scholarly disciplines rather than ancient Roman military manuals.',
      'surviving texts document sophisticated university-level debates in law, mathematics, and astronomy.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Mande West African societies, why did royal courts and communities revere griots (jeliw) as vital institutional authorities rather than mere entertainers?',
    answer: 'Griots preserved multi-generational genealogies, diplomacy, law, and epics like Sundiata',
    distractors: [
      'Griots commanded armored artillery regiments during trans-Saharan sieges',
      'Griots enforced strict bans prohibiting music or storytelling at weddings',
      'Griots replaced written Timbuktu libraries by burning Arabic books publicly',
    ],
    rationale: 'Serving as living libraries, royal counselors, and peacemakers, griots (and female jelimusow) safeguarded dynastic memory, moral codes, and foundational narratives such as the Epic of Sundiata.',
    wrongReasons: [
      'griots exercised moral, historical, and diplomatic authority through memory and music rather than commanding artillery.',
      'music—especially kora, balafon, and vocal praise—was central to how griots honored weddings, treaties, and royal inaugurations.',
      'oral griot traditions and written Timbuktu scholarship coexisted respectfully as complementary pillars of West African knowledge.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Sixteenth-century traveler Leo Africanus marveled that in Timbuktu, "more profit is made from the book trade than from any other line of business." What does this primary-source observation confirm?',
    answer: 'Literacy and manuscript scholarship enjoyed immense social prestige and economic demand',
    distractors: [
      'Timbuktu residents possessed zero interest in gold, salt, or cotton textiles',
      'European printing presses operated inside every Timbuktu household by 1510',
      'Songhai rulers outlawed reading among ordinary urban merchants and students',
    ],
    rationale: 'Leo Africanus\'s eyewitness account underscores how thriving commercial wealth in Songhai supported an extraordinary book market, private libraries, and esteemed West African jurists and teachers.',
    wrongReasons: [
      'Timbuktu remained a bustling crossroads for gold, salt, and cloth while also prizing scholarly manuscripts extraordinarily highly.',
      'Timbuktu\'s celebrated book market relied on skilled handwritten calligraphic copying rather than European movable-type presses.',
      'Askia Muhammad actively honored scholars and students, fostering widespread intellectual prestige across Timbuktu.',
    ],
  },
  // Topic 1.7 (3 items)
  {
    unit: 1, topicId: '1.7', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did indigenous African spiritual traditions such as Yoruba Orisha veneration and Fon Vodun interact with Islam and Christianity across Africa and the Americas?',
    answer: 'Through religious syncretism blending ancestral cosmologies with new sacred practices',
    distractors: [
      'By vanishing instantaneously the moment any foreign trader reached the coast',
      'By refusing all musical rhythm, healing knowledge, or community ritual memory',
      'By adopting strict uniform European church liturgy with zero African aesthetics',
    ],
    rationale: 'African spiritual frameworks proved remarkably adaptive: communities integrated Muslim or Christian devotion alongside ancestral reverence, later sustaining vibrant syncretic traditions like Santeria, Candomble, Vodou, and Black Christian praise.',
    wrongReasons: [
      'indigenous African cosmologies persisted dynamically across centuries both within Africa and throughout the Atlantic diaspora.',
      'polyrhythmic drumming, herbal healing, and ancestral remembrance remained central anchors of African and diasporic spirituality.',
      'even within Catholic and Protestant communities, African-descended believers infused distinct music, movement, and spiritual meaning.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In West African Ifa divination and Bakongo dikenga cosmograms, what foundational worldview connects living people, ancestors, and the natural world?',
    answer: 'An interconnected cosmos where living communities maintain balance with ancestors and spirit',
    distractors: [
      'A strict separation asserting departed ancestors hold zero link to living kin',
      'Rejection of ethical community harmony in favor of solitary material accumulation',
      'Belief that physical rivers, trees, and land lack any spiritual or moral meaning',
    ],
    rationale: 'Across diverse African cosmologies, the living and ancestral realms form a continuous moral cycle—guided by divination, ritual reciprocity, and ecological respect to sustain social harmony.',
    wrongReasons: [
      'ancestral veneration and ongoing dialogue between living descendants and elders sit at the core of indigenous African cosmologies.',
      'communal well-being, kinship obligations, and ethical balance take precedence over isolated individual wealth.',
      'sacred groves, rivers, and earth spirits frequently embodied moral presence across West and Central African worldviews.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why did West African Sudanic kings such as Mansa Musa often practice Islam devoutly at court while still respecting traditional spiritual customs among rural subjects?',
    answer: 'Accommodating both boosted Muslim trade diplomacy while preserving domestic royal legitimacy',
    distractors: [
      'Because kings were unaware that Islamic jurisprudence differed from local rites',
      'Because rural gold miners refused to mine ore unless European priests blessed pits',
      'Because desert caravans prohibited rulers from building mosques in savanna cities',
    ],
    rationale: 'Rulers balanced international Islamic prestige and literacy with local ancestral authority—knowing that coercing rural gold producers could disrupt both political stability and vital gold supplies.',
    wrongReasons: [
      'educated courts hosting Timbuktu jurists understood Islamic theology deeply and navigated plural religious communities deliberately.',
      'West African gold production relied on indigenous spiritual protocols and local labor long before European clergy arrived.',
      'North African Muslim merchants eagerly supported mosque construction in Kumbi Saleh, Timbuktu, and Gao.',
    ],
  },
  // Topic 1.8 (3 items)
  {
    unit: 1, topicId: '1.8', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Along East Africa\'s Swahili Coast between 1000 and 1500 CE, how did city-states such as Kilwa Kisiwani, Mombasa, and Sofala flourish economically?',
    answer: 'By brokering interior African gold and ivory into Indian Ocean maritime trade',
    distractors: [
      'By operating exclusively as inland Saharan salt mines cut off from sea ports',
      'By importing enslaved laborers from nineteenth-century American cotton states',
      'By banning Arabian and Indian merchant dhows from anchoring in coastal harbors',
    ],
    rationale: 'Guided by reversing Indian Ocean monsoons, cosmopolitan Swahili port cities exchanged interior gold, ivory, and mangrove timber for Chinese porcelain, Indian cottons, and Persian ceramics.',
    wrongReasons: [
      'Swahili cities were maritime Indian Ocean ports rather than landlocked Saharan desert salt mines.',
      'Swahili commercial prosperity peaked centuries before nineteenth-century American cotton plantations existed.',
      'Swahili ports thrived specifically by welcoming seasonal Arabian, Persian, and South Asian trading vessels.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Archaeologists excavating Great Zimbabwe\'s mortarless granite enclosures uncovered Chinese Ming porcelain shards, Persian glazed bowls, and glass beads alongside indigenous Shona soapstone birds. What does this assemblage reveal?',
    answer: 'Indigenous Shona builders anchored prosperous interior trade tied to Indian Ocean markets',
    distractors: [
      'Chinese naval armies occupied southern Africa and erected Great Zimbabwe\'s walls',
      'Great Zimbabwe remained totally cut off from coastal Swahili exchange networks',
      'Shona artisans abandoned local soapstone carving to manufacture European glass',
    ],
    rationale: 'Imported Asian luxury goods inside indigenous Shona stone architecture confirm Great Zimbabwe\'s elite status as an interior trade powerhouse supplying gold to coastal Swahili ports like Sofala and Kilwa.',
    wrongReasons: [
      'stratigraphic evidence confirms local Shona architectural authorship; Chinese porcelain arrived via Indian Ocean commerce, not military occupation.',
      'finding Persian bowls and Ming porcelain deep inland proves robust trade linkages with coastal Swahili ports.',
      'Shona carvers created iconic indigenous soapstone birds right alongside acquiring imported luxury beads and ceramics.',
    ],
  },
  {
    unit: 1, topicId: '1.8', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'What linguistic feature refutes outdated claims that medieval Swahili civilization was simply an Arab Middle Eastern colony transplanted to East Africa?',
    answer: 'Swahili retains Bantu African grammar enriched selectively with Arabic trade vocabulary',
    distractors: [
      'Swahili uses strictly ancient Greek syntax with zero indigenous African roots',
      'Swahili speakers never engaged in maritime trade or Islamic scholarship',
      'Coastal East African architecture rejected local coral stone for imported timber',
    ],
    rationale: 'Because Swahili\'s core grammatical structure and noun-class system are unmistakably Bantu, linguists confirm coastal Africans drove cultural synthesis rather than acting as passive colonial subjects.',
    wrongReasons: [
      'Swahili belongs to the Niger-Congo Bantu family rather than Indo-European Greek syntax.',
      'Swahili cities embraced both vibrant maritime commerce and cosmopolitan coastal Islamic scholarship.',
      'Swahili masons innovated distinctive local coral-rag stone masonry quarried straight from East African reefs.',
    ],
  },
  // Topic 1.9 (3 items)
  {
    unit: 1, topicId: '1.9', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did King Nzinga a Nkuwu and his son King Afonso I of the Kingdom of Kongo voluntarily embrace Catholicism around 1491-1506?',
    answer: 'To strengthen diplomatic ties, literacy, and royal authority in Atlantic exchange',
    distractors: [
      'Because Portuguese armored armies had already conquered and annexed Mbanza Kongo',
      'Because Kongo lacked any centralized monarchy or provincial tax system before 1491',
      'Because Lisbon promised to hand Kongo direct governance over southern Portugal',
    ],
    rationale: 'Operating as a proud, centralized West Central African sovereign state, Kongo\'s rulers adopted Catholicism strategically to access European diplomatic recognition, literacy, and trade while integrating Christian symbols into Kongo culture.',
    wrongReasons: [
      'Kongo remained fully independent during early Portuguese contact; conversion was a deliberate royal diplomatic initiative.',
      'Kongo already governed a sophisticated, centralized confederation of provinces with tribute, weaving, and metallurgy.',
      'Kongo sought equal sovereign trade and technical alliances with Portugal rather than ruling Iberian provinces.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his famous 1526 letters to King Joao III of Portugal, King Afonso I warned that rogue Portuguese merchants were "depopulating" his realm by seizing freeborn nobles and citizens. What broader historical turning point do these letters expose?',
    answer: 'How escalating Atlantic slave demand undermined equal African-European diplomacy',
    distractors: [
      'That Kongo kings eagerly invited unregulated kidnapping of their own royal court',
      'That Portuguese kings immediately abolished the transatlantic slave trade in 1527',
      'That Kongo rulers had no literacy or diplomatic correspondence with Europe',
    ],
    rationale: 'Afonso I\'s eloquent Portuguese-language letters prove that Kongo sought regulated diplomatic commerce and actively resisted Portuguese merchants\' growing violation of Kongo sovereignty to feed Sao Tome and Brazilian plantations.',
    wrongReasons: [
      'Afonso I explicitly demanded Portuguese authorities stop kidnapping freeborn Kongo citizens and respect royal legal controls.',
      'Portugal ignored Afonso\'s pleas and expanded West Central African slaving massively over the next three centuries.',
      'Kongo maintained literate Catholic court scribes and even sent ambassadors directly to Rome and Lisbon.',
    ],
  },
  {
    unit: 1, topicId: '1.9', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Kongo\'s Afro-Catholic culture later influence enslaved African American communities in colonial British North America?',
    answer: 'Baptized Kongolese captives carried Christian-Kongo symbols, naming, and leadership to Carolina',
    distractors: [
      'Kongo captives arrived strictly in New England whaling towns without southern presence',
      'Portuguese bans kept all West Central African captives out of mainland North America',
      'Kongolese traditions vanished without influencing colonial resistance or spirituality',
    ],
    rationale: 'Because West Central Africa was the single largest departure region for enslaved people brought to British North America, Kongolese Afro-Catholic traditions shaped Lowcountry spirituality and the 1739 Stono Rebellion.',
    wrongReasons: [
      'huge numbers of West Central African captives disembarked in South Carolina, Virginia, and Louisiana rather than solely New England.',
      'roughly one quarter of all enslaved Africans brought directly to mainland North America came from West Central Africa.',
      'Kongolese cosmological motifs, Christian literacy, and military experience visibly shaped colonial resistance like Stono.',
    ],
  },
  // Topic 1.10 (3 items)
  {
    unit: 1, topicId: '1.10', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did matrilineal kinship systems in several precolonial West and Central African societies—such as the Akan and Mbundu—shape political leadership?',
    answer: 'Royal succession and status traced through maternal lines, empowering queen mothers',
    distractors: [
      'Matrilineal rules barred women completely from advising kings or holding estates',
      'Succession passed exclusively to foreign European diplomats appointed by treaties',
      'Kinship networks eliminated all extended family responsibilities across villages',
    ],
    rationale: 'In matrilineal societies, lineage, inheritance, and royal eligibility flowed through mothers, granting queen mothers and female nobles major authority in selecting rulers, counseling courts, and owning land.',
    wrongReasons: [
      'matrilineal kinship elevated women\'s institutional political standing rather than barring them from court influence.',
      'royal succession was rooted deeply in indigenous African maternal clans rather than foreign European appointments.',
      'extended kinship obligations formed the cooperative social backbone of precolonial African governance.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the seventeenth century, Queen Njinga of Ndongo and Matamba famously used one of her attendants as a living seat during a 1622 Luanda meeting after the Portuguese governor denied her a chair. What strategic message did this diplomatic act convey?',
    answer: 'Uncompromising assertion of equal African royal sovereignty against colonial disrespect',
    distractors: [
      'Humility signaling Ndongo\'s immediate unconditional surrender to Portuguese governors',
      'Rejection of diplomatic talks in favor of withdrawing permanently into desert caves',
      'Acceptance of European stereotypes dismissing female African state leadership',
    ],
    rationale: 'Refusing to sit lower than the Portuguese governor, Queen Njinga projected commanding diplomatic equality—then led decades of military alliances with Dutch and Imbangala forces while making Matamba a sanctuary for escaped captives.',
    wrongReasons: [
      'Njinga\'s bold gesture directly defied Portuguese attempts to subordinate her diplomatically and launched decades of fierce resistance.',
      'she negotiated shrewdly with both Portugal and the Dutch Republic while establishing a powerful state in Matamba.',
      'Njinga commanded armies personally and asserted full sovereign authority, shattering European patriarchal assumptions.',
    ],
  },
  {
    unit: 1, topicId: '1.10', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the sixteenth-century Kingdom of Benin, why did Oba Esigie honor his mother Queen Idia with the unprecedented title of Iyoba (Queen Mother) and iconic carved ivory hip pendants?',
    answer: 'She mobilized vital political, spiritual, and military support securing his reign',
    distractors: [
      'She ruled Britain\'s Royal Navy and financed Benin\'s palace walls from London',
      'She abolished Benin\'s royal brass-casting guild to promote European canvas oils',
      'She surrendered Benin\'s independence to neighboring rivals to avoid warfare',
    ],
    rationale: 'Queen Idia marshaled armies, spiritual counsel, and diplomatic loyalty to help Oba Esigie defeat internal rivals and Igala invaders, earning her own palace court and immortalization in Benin\'s celebrated ivory masks.',
    wrongReasons: [
      'Queen Idia was an indigenous Edo royal strategist in West Africa with zero tie to Britain\'s Royal Navy.',
      'Benin\'s royal brass and ivory guilds flourished magnificently under Esigie and Idia\'s patronage.',
      'her decisive strategic and military backing actually preserved and expanded Benin\'s royal power.',
    ],
  },
  // Topic 1.11 (3 items)
  {
    unit: 1, topicId: '1.11', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the life of sixteenth-century Afro-Spanish humanist Juan Latino challenge later racial myths about Africans in early modern Europe?',
    answer: 'Rising from bondage, he earned a doctorate and taught Latin poetry at Granada',
    distractors: [
      'He led Portuguese slave ships hauling captives across the Indian Ocean',
      'He argued European universities should exclude all classical Roman literature',
      'He never learned Spanish or Latin and worked solely on Caribbean sugar estates',
    ],
    rationale: 'Born into slavery and educated alongside his master\'s son, Juan Latino won freedom, became a celebrated university professor in Renaissance Granada, and published proud Latin verse affirming African dignity.',
    wrongReasons: [
      'Juan Latino was an esteemed Renaissance humanist scholar and poet in Spain rather than a maritime slave-ship captain.',
      'he mastered classical Latin rhetoric and verse, authoring celebrated poems including the Austriad.',
      'he achieved elite fluency in Latin and Spanish inside Granada\'s cathedral school and university.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Diego Velazquez\'s celebrated 1650 portrait of his Afro-Spanish studio assistant Juan de Pareja, Pareja wears a fine lace collar and meets the viewer with poised dignity; shortly afterward he gained his freedom and painted his own major religious canvases. What does his biography illuminate?',
    answer: 'Urban Afro-Iberians participated actively in European guilds, art, and legal manumission',
    distractors: [
      'No people of African descent lived in Spain or Italy during the seventeenth century',
      'Spanish law prohibited freedmen from painting religious art or signing canvases',
      'Pareja traveled directly from Massachusetts plantations to Madrid in 1649',
    ],
    rationale: 'Juan de Pareja\'s artistic mastery and eventual freedom reflect the significant presence of free and enslaved Africans across early modern Iberian cities who navigated guilds, courts, and cultural institutions.',
    wrongReasons: [
      'tens of thousands of free and enslaved Africans lived across sixteenth- and seventeenth-century Seville, Lisbon, and Madrid.',
      'after manumission in 1650, Pareja enjoyed a respected career as an independent Madrid painter, even inserting his own self-portrait in religious works.',
      'Pareja was born in southern Spain around 1606 rather than migrating from colonial Massachusetts.',
    ],
  },
  {
    unit: 1, topicId: '1.11', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why is studying "Global Africans" in fifteenth- and sixteenth-century Iberia, Italy, and the Mediterranean essential to understanding the origins of the African diaspora in the Americas?',
    answer: 'Multilingual Afro-Iberians (ladinos) arrived in the Americas a century before 1619',
    distractors: [
      'Because African presence in the Western Hemisphere began exclusively in Jamestown in 1619',
      'Because Mediterranean Europe abolished slavery completely across Spain by 1450',
      'Because Atlantic voyages barred free Africans from crossing into Spanish Mexico',
    ],
    rationale: 'Free and enslaved Africans who knew Iberian languages, Christianity, and colonial law traveled to the Caribbean, Mexico, and Florida starting in the early 1500s—reframing diaspora history well before 1619 Virginia.',
    wrongReasons: [
      'free and enslaved Africans lived in Hispaniola, Mexico, and Spanish Florida more than a century before 1619 Virginia.',
      'enslavement of Africans persisted across sixteenth-century Spain and Portugal alongside vibrant free Afro-Iberian communities.',
      'free Afro-Iberian explorers such as Juan Garrido joined early sixteenth-century expeditions to Puerto Rico, Florida, and Mexico.',
    ],
  },
];

module.exports = { APAAS_ITEMS_U1 };

#!/usr/bin/env node
'use strict';

// Additive deepening module for AP World History: Modern — Units 1-5 (+65 original items).
// Unit 1: +12 (1.1-1.7), Unit 2: +12 (2.1-2.7), Unit 3: +13 (3.1-3.4),
// Unit 4: +14 (4.1-4.8), Unit 5: +14 (5.1-5.10).
// Every item preserves choice-length parity (<1.25x max distractor), rationale >= 115c (>=15 words),
// 3 distinct item-specific wrongReasons (lowercase start, >=10 words), zero mojibake, zero overlaps.

const APWH_DEEPENING_U1_U5 = [
  // ================= UNIT 1: THE GLOBAL TAPESTRY (+12 items, 1.1-1.7) =================
  {
    unit: 1, topicId: '1.1', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A thirteenth-century Song fiscal register notes booming iron output in Hebei, porcelain kilns in Jingdezhen, and paper jiaozi bills circulating among tea brokers. Which broader East Asian development does this register illustrate?',
    answer: 'Proto-industrial commercialization supported by unified currency and transport networks.',
    distractors: [
      'The complete abandonment of agrarian rice taxation in favor of nomadic herding.',
      'A ban on private artisan workshops imposed by Mongol garrison commanders.',
      'Immediate industrial mechanization powered by coal-fired steam turbines.',
    ],
    rationale: 'Song China experienced dramatic proto-industrialization, expanding steel, silk, and porcelain production for domestic and overseas markets while paper bills and canal networks lowered transaction costs.',
    wrongReasons: [
      'Song emperors continued taxing wet-rice agriculture heavily while commercial taxes supplemented state revenue.',
      'private urban kilns and iron foundries flourished under Song rule rather than being closed by Mongol garrisons.',
      'coal-fired steam mechanization emerged centuries later in eighteenth-century Britain rather than Song China.',
    ],
  },
  {
    unit: 1, topicId: '1.1', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did the Neo-Confucian revival during the Song dynasty shape gender norms among elite Chinese households compared with rural peasant households?',
    answer: 'Foot binding spread among urban elite women as a status marker, while peasant women still worked fields.',
    distractors: [
      'Foot binding became mandatory for farm laborers to increase wet-rice transplanting speed.',
      'Neo-Confucian academies admitted elite women equally into imperial jinshi examinations.',
      'Rural women abandoned textile spinning completely after silk workshops replaced home looms.',
    ],
    rationale: 'Neo-Confucian emphasis on patriarchal hierarchy normalized foot binding among aristocratic and wealthy urban families as a symbol of leisure, whereas peasant households depended on women\'s agricultural and textile labor.',
    wrongReasons: [
      'restricted mobility from foot binding hindered wet-rice field work, so peasant laborers largely avoided the practice.',
      'imperial civil service examinations remained restricted exclusively to male scholars throughout imperial China.',
      'household silk reeling and cotton spinning remained central to rural women\'s economic contributions across Song China.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A scholar writing in thirteenth-century Córdoba describes Muslim, Jewish, and Christian translators collaborating on Arabic astronomical tables and Greek medical treatises. What historical process in Dar al-Islam does this reflect?',
    answer: 'Cross-cultural intellectual preservation and scientific synthesis across Islamic scholarly centers.',
    distractors: [
      'The forced destruction of classical Hellenistic manuscripts across all Mediterranean libraries.',
      'Total isolation of Iberian scholars from mathematical discoveries made in Baghdad and Cairo.',
      'Immediate replacement of Arabic script with Latin across Abbasid courts in Persia.',
    ],
    rationale: 'Centers of learning from Baghdad\'s House of Wisdom to Al-Andalus preserved classical texts, integrated Indian numerals, and advanced algebra, optics, and medicine through multilingual collaboration.',
    wrongReasons: [
      'Islamic scholars actively translated and expanded Greek and Persian manuscripts rather than destroying them.',
      'Iberian centers such as Córdoba and Toledo stayed tightly connected to intellectual networks spanning Cairo and Baghdad.',
      'Arabic remained the premier scholarly language of Dar al-Islam rather than being replaced by Latin in Persia.',
    ],
  },
  {
    unit: 1, topicId: '1.2', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'As the Abbasid Caliphate fragmented politically between 1200 and 1450, why did Turkic states such as the Seljuk Empire and Mamluk Sultanate nonetheless preserve cultural continuity across Dar al-Islam?',
    answer: 'They adopted Islamic law, patronized madrasas and Sufi orders, and protected pilgrimage routes.',
    distractors: [
      'They abolished Arabic religious scholarship and replaced Islam with Byzantine Orthodox liturgy.',
      'They closed all caravan trade between Egypt, Syria, and Mesopotamia to prevent urban growth.',
      'They dismantled sharia courts completely in favor of hereditary European feudal charters.',
    ],
    rationale: 'Even as Arab political unity gave way to Turkic military dynasties, new rulers legitimized authority by funding madrasas, supporting jurists, safeguarding Mecca and Medina, and fostering shared Islamic cultural norms.',
    wrongReasons: [
      'Seljuk and Mamluk rulers embraced Sunni Islam and Arabic legal scholarship rather than Byzantine Orthodoxy.',
      'Mamluk Egypt prospered specifically by taxing and protecting thriving Red Sea and Levantine caravan commerce.',
      'sharia jurisprudence remained the legal backbone of Mamluk and Seljuk governance rather than feudal charters.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did the Delhi Sultanate in northern India and the Vijayanagara Empire in southern India contrast in state legitimacy between 1200 and 1450?',
    answer: 'Delhi rulers governed a Hindu majority through Islamic administration; Vijayanagara championed Hindu temple patronage.',
    distractors: [
      'Both states enforced uniform Theravada Buddhist monastic law across every village in India.',
      'Delhi abolished all land taxes on Hindu farmers while Vijayanagara outlawed Sanskrit inscriptions.',
      'Both realms rejected maritime commerce completely and sealed every port along the Indian coast.',
    ],
    rationale: 'Turko-Persian sultans in Delhi balanced Islamic legal frameworks with local Hindu tax intermediaries, while Vijayanagara emerged in the south as a powerful Hindu state legitimized by grand temple complexes and trade.',
    wrongReasons: [
      'Theravada Buddhism prevailed primarily in Sri Lanka and mainland Southeast Asia rather than governing Delhi or Vijayanagara.',
      'Delhi collected land revenue and jizya while Vijayanagara actively patronized Sanskrit, Telugu, and Tamil traditions.',
      'southern Indian ports under Vijayanagara and Gujarat thrived as vital hubs of Indian Ocean maritime trade.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'How did the Bhakti movement in South Asia and Sufi mysticism across South and Southeast Asia similarly broaden religious participation between 1200 and 1450?',
    answer: 'Both emphasized personal devotion in vernacular languages, appealing across caste and gender boundaries.',
    distractors: [
      'Both restricted worship strictly to hereditary royal priests reading ancient court scriptures.',
      'Both demanded military conquest of maritime ports before permitting devotional poetry.',
      'Both rejected poetic music and community shrines in favor of written bureaucratic exams.',
    ],
    rationale: 'Bhakti poets and Sufi orders bypassed rigid ritual hierarchies by composing accessible devotional songs in local languages, attracting artisans, women, and lower-caste groups while encouraging syncretic blending.',
    wrongReasons: [
      'both movements explicitly opened direct spiritual devotion beyond elite hereditary priesthoods and classical elites.',
      'Sufi missionaries and Bhakti saints spread primarily through peaceful teaching, shrines, and poetry rather than conquest.',
      'music, devotional verse, and popular saint shrines were central vehicles for both Bhakti and Sufi outreach.',
    ],
  },
  {
    unit: 1, topicId: '1.3', practiceId: 'HTS4', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why did Southeast Asian maritime states such as Srivijaya and Majapahit rely on sea-lane tolls, whereas the land-based Khmer Empire at Angkor relied on hydraulic reservoirs (barays)?',
    answer: 'Geography favored chokepoint shipping taxes in island straits versus intensive wet-rice irrigation inland.',
    distractors: [
      'Island states lacked navigable harbors while Angkor controlled direct access to the Strait of Malacca.',
      'Khmer kings banned rice farming completely to specialize strictly in spice piracy.',
      'Srivijaya built giant mountain terrace walls while Majapahit depended solely on nomadic cattle.',
    ],
    rationale: 'Island states commanding the Strait of Malacca and Java Sea extracted wealth by taxing passing spice and silk vessels, whereas mainland Angkor harnessed massive reservoir networks for multi-crop rice surpluses.',
    wrongReasons: [
      'Srivijaya and Majapahit directly controlled key island straits while inland Angkor sat around Cambodia\'s Mekong basin.',
      'Angkor\'s immense temple economy depended directly on irrigated wet-rice agriculture rather than maritime piracy.',
      'Srivijaya and Majapahit were maritime archipelagic trade realms rather than highland pastoral states.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Compare how the Mexica (Aztec) Empire and the Inca Empire mobilized labor and wealth across their subject territories before 1500.',
    answer: 'Mexica rulers extracted tribute goods from autonomous city-states; Incas organized direct mit\'a labor.',
    distractors: [
      'Incas relied on gold coin taxes from independent merchants; Mexica rulers abolished tribute lists.',
      'Both empires relied solely on enslaved European sailors to cultivate highland potato terraces.',
      'Mexica governors eliminated local rulers everywhere while Incas refused to build imperial roads.',
    ],
    rationale: 'The Mexica Triple Alliance demanded scheduled tribute quotas (cacao, textiles, captives) while leaving local rulers intact, whereas the centralized Inca state managed mit\'a rotational labor, storehouses, and the Qhapaq Ñan road system.',
    wrongReasons: [
      'the Inca economy operated without coinage through state redistribution and mit\'a labor, while Mexica codices tracked tribute.',
      'both Mesoamerican and Andean empires flourished independently before sustained post-1492 European contact.',
      'Inca administrators built roughly 25,000 miles of mountain roads while Mexica rule was notably decentralized.',
    ],
  },
  {
    unit: 1, topicId: '1.4', practiceId: 'HTS2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did chinampa floating gardens in Lake Texcoco and waru waru / terrace farming in the Andes demonstrate ecological adaptation in the pre-1450 Americas?',
    answer: 'Both engineered microclimates and nutrient-rich soil to expand harvests in challenging landscapes.',
    distractors: [
      'Both depended on iron plows pulled by imported Eurasian draft horses to clear plains.',
      'Both drained entire mountain basins permanently to build dry stone pasturelands for sheep.',
      'Both produced strictly ornamental flowers without supplying staple calories to urban populations.',
    ],
    rationale: 'Chinampas dredged fertile lakebed silt for year-round maize and squash harvests around Tenochtitlan, while Andean terraces and raised fields stabilized steep slopes and buffered frost for potato and quinoa yields.',
    wrongReasons: [
      'draft horses and iron moldboard plows were absent in the Americas before the post-1492 Columbian Exchange.',
      'Andean and Mesoamerican farmers engineered water retention for crops rather than draining basins for Eurasian sheep.',
      'both agricultural systems yielded massive staple food surpluses sustaining dense cities like Tenochtitlan and Cuzco.',
    ],
  },
  {
    unit: 1, topicId: '1.5', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did the Christian Kingdom of Ethiopia and the southern African kingdom of Great Zimbabwe similarly use monumental stone architecture between 1200 and 1450?',
    answer: 'Both built durable stone monuments to project royal legitimacy, spiritual authority, and commercial prestige.',
    distractors: [
      'Both copied Gothic flying buttresses imported directly by French crusader architects.',
      'Both abandoned trade with Indian Ocean ports to isolate their capitals from foreign merchants.',
      'Both carved monuments strictly as coastal lighthouses guiding transatlantic caravels.',
    ],
    rationale: 'Ethiopia\'s rock-hewn churches at Lalibela asserted Solomonic Christian kingship, while Great Zimbabwe\'s dry-stone enclosures symbolized royal control over inland gold and cattle networks linked to Swahili ports.',
    wrongReasons: [
      'Lalibela\'s monolithic rock churches and Great Zimbabwe\'s mortarless granite walls were indigenous architectural traditions.',
      'Great Zimbabwe channeled gold directly toward coastal ports like Kilwa, while Ethiopia traded across the Red Sea.',
      'both kingdoms lay inland rather than operating Atlantic caravel lighthouses prior to European voyages.',
    ],
  },
  {
    unit: 1, topicId: '1.6', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did the growth of chartered medieval European towns and craft guilds between 1200 and 1450 gradually weaken classical feudal manorialism?',
    answer: 'Expanding cash markets, guild autonomy, and urban migration gave peasants alternatives to serfdom.',
    distractors: [
      'Town guilds forced urban merchants to surrender their shops and become bound manor serfs.',
      'Papal decrees outlawed coin currency across Italy and Flanders to restore pure barter.',
      'Nobles voluntarily distributed all landed estates equally among landless rural cottagers.',
    ],
    rationale: 'Revived long-distance trade and commercial towns like Venice, Bruges, and Hanseatic ports introduced wage labor, royal town charters, and monetized rents that steadily eroded rigid serf obligations in Western Europe.',
    wrongReasons: [
      'urban charters often freed runaway serfs after a year and a day rather than forcing merchants into serfdom.',
      'Italian and Flemish banking centers expanded gold florins, bills of exchange, and monetized credit.',
      'European nobles resisted losing labor obligations rather than voluntarily gifting away hereditary estates.',
    ],
  },
  {
    unit: 1, topicId: '1.7', practiceId: 'HTS6', cognitiveProcess: 'compare', difficulty: 'challenge',
    prompt: 'Which broad cross-regional comparison accurately describes state-building across Afro-Eurasia and the Americas between 1200 and 1450?',
    answer: 'China and the Andes built centralized states, while Europe and kin-based Africa remained decentralized.',
    distractors: [
      'Every populated continent consolidated under a single unified constitutional republic by 1400.',
      'Religious institutions played zero role in legitimizing kingship anywhere outside Western Europe.',
      'Agrarian taxation disappeared worldwide as all states lived solely off transatlantic silver bullion.',
    ],
    rationale: 'Between 1200 and 1450, state forms ranged widely from bureaucratic Song/Ming and Inca systems to feudal Western Europe, Swahili city-states, and West African kin-based networks—yet nearly all combined taxation with religious legitimacy.',
    wrongReasons: [
      'monarchies, empires, sultanates, and city-states dominated the period rather than continental republics.',
      'Confucianism, Islam, Hinduism, Buddhism, Christianity, and solar cults legitimized rulers across all major regions.',
      'transatlantic bullion flows did not begin until after 1492, and agrarian tribute anchored most premodern states.',
    ],
  },

  // ================= UNIT 2: NETWORKS OF EXCHANGE (+12 items, 2.1-2.7) =================
  {
    unit: 2, topicId: '2.1', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An oasis merchant contract dated 1310 records two silk traders lodging camels at a fortified stone caravanserai outside Samarkand and settling balances via written credit notes. What effect did these institutions have on Silk Road exchange?',
    answer: 'They reduced physical risk and weight of bullion, stimulating high-value luxury commerce.',
    distractors: [
      'They eliminated overland caravans completely by shifting all silk exclusively onto Atlantic galleons.',
      'They banned foreign merchants from entering Central Asian oasis cities under penalty of exile.',
      'They standardized bulk grain shipments from Europe directly into rural Sichuan villages.',
    ],
    rationale: 'Walled caravanserais spaced a day\'s journey apart offered water, shelter, and security, while bills of exchange and banking houses let merchants transfer credit safely without hauling heavy silver across deserts.',
    wrongReasons: [
      'Atlantic galleon trade emerged after 1492; overland Silk Roads thrived during the thirteenth and fourteenth centuries.',
      'Central Asian oasis cities actively welcomed multilingual caravans to collect customs duties and market fees.',
      'high overland transport costs restricted Silk Roads mainly to lightweight luxury goods rather than bulky grain.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why did Silk Road merchants prioritize luxury commodities such as silk textiles, porcelain, spices, and horses rather than bulky staples like timber or wheat?',
    answer: 'High transport costs across deserts and mountains favored light goods with high profit per pound.',
    distractors: [
      'Imperial edicts prohibited farmers across Asia from growing wheat or cutting timber.',
      'Pack camels could only carry fragile ceramic plates and refused wooden crates.',
      'Maritime monsoon vessels carried strictly silk while overland routes carried only timber.',
    ],
    rationale: 'Overland caravan logistics across arid steppes and mountain passes incurred steep feed, guard, and toll expenses, making compact luxury goods far more profitable than heavy low-value agricultural staples.',
    wrongReasons: [
      'timber and wheat remained vital local staples transported mainly by river barges or coastal ships.',
      'camels easily hauled heavy loads, yet transport cost per mile made cheap bulky staples unprofitable overland.',
      'maritime dhow and junk hulls actually handled bulky staples like timber and grain far better than caravans.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How did the Pax Mongolica (c. 1250–1350) transform long-distance technological and cultural exchange across Eurasia?',
    answer: 'Unified steppe security accelerated overland movement of printing, gunpowder, medicine, and artisans.',
    distractors: [
      'Mongol khans outlawed all foreign merchants and destroyed every bridge linking Persia to China.',
      'Mongol conquest immediately industrialized Western Europe with steam-driven cotton factories.',
      'Steppe rulers enforced one single mandatory Buddhist creed across Russia, Persia, and China.',
    ],
    rationale: 'Despite brutal initial conquests, Mongol protection of Yam postal stations, merchant paiza passports, and relocated skilled artisans knitted East Asia, Persia, and Eastern Europe into unprecedented technological and commercial exchange.',
    wrongReasons: [
      'Mongol rulers prized trade revenues and issued protective passports rather than shutting down Eurasian bridges.',
      'steam-driven cotton factories arose in Britain over four centuries after the collapse of the Mongol khanates.',
      'Mongol rulers practiced broad religious toleration and often assimilated into local faiths such as Islam in Persia.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'challenge',
    prompt: 'Compare Mongol governance under the Yuan dynasty in China with the Golden Horde in Russia.',
    answer: 'Yuan rulers governed directly from a Chinese capital; the Golden Horde ruled indirectly via Russian tributary princes.',
    distractors: [
      'The Golden Horde adopted Confucian exams while Yuan rulers abandoned cities for steppe tents only.',
      'Both khanates were swiftly expelled within five years of Genghis Khan\'s death in 1227.',
      'Yuan rulers converted China to Eastern Orthodoxy while the Golden Horde forced Russian boyars into Shinto.',
    ],
    rationale: 'Kublai Khan established a Chinese-style imperial court at Dadu (Beijing) while keeping Mongol social hierarchy, whereas the Golden Horde extracted tribute indirectly through Russian princes—inadvertently aiding Moscow\'s rise.',
    wrongReasons: [
      'Confucian traditions existed in China (not steppe Russia), and Yuan rulers governed directly from urban capitals.',
      'Yuan rule lasted nearly a century (1271–1368) and Golden Horde hegemony over Russia persisted past 1450.',
      'neither khanate imposed Orthodoxy in China or Shinto in Russia; the Golden Horde later adopted Islam.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A fifteenth-century Arab pilot\'s logbook notes departing Kilwa in April on southwest winds and timing the return from Calicut after November\'s wind reversal. What environmental factor structured this Indian Ocean schedule?',
    answer: 'Predictable seasonal monsoon winds dictating annual sailing windows and port layovers.',
    distractors: [
      'Year-round polar icebergs blocking the Persian Gulf throughout every summer month.',
      'Steam-powered paddle wheels allowing dhows to ignore wind direction entirely.',
      'Permanent Atlantic trade winds blowing strictly westward across central Africa.',
    ],
    rationale: 'Seasonal monsoon reversals enabled reliable round-trip voyages linking East Africa, Arabia, India, and Southeast Asia, while waiting months for winds to shift fostered permanent diasporic merchant quarters in port cities.',
    wrongReasons: [
      'the tropical Indian Ocean and Persian Gulf remained ice-free year-round.',
      'steamships did not exist in the fifteenth century; dhows and junks relied on lateen sails and monsoon rhythms.',
      'Atlantic trade winds operate across the Atlantic basin rather than driving East African-Indian monsoon timetables.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'HTS3', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'What primary political purpose drove the early Ming dynasty\'s treasure fleet voyages led by Admiral Zheng He between 1405 and 1433?',
    answer: 'Displaying Ming imperial prestige and enrolling Indian Ocean states into the Chinese tribute system.',
    distractors: [
      'Establishing permanent Chinese settler colonies across western Europe and Brazil.',
      'Spreading militant Christian crusades against Muslim sultanates in Arabia.',
      'Purchasing European steam engines to defend northern Mongolia against Portugal.',
    ],
    rationale: 'Emperor Yongle dispatched Zheng He\'s massive treasure junks to awe foreign rulers, collect exotic tribute, and assert Ming primacy across Asia and East Africa before court Confucians ended the costly expeditions.',
    wrongReasons: [
      'Zheng He\'s voyages focused on Indian Ocean prestige and tribute diplomacy rather than settling Europe or Brazil.',
      'Zheng He was a Muslim Ming eunuch admiral acting for Chinese imperial diplomacy, not Christian crusades.',
      'neither European steam engines nor Portuguese presence in Mongolia existed during the early 1400s.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the introduction of Arabian camel saddles and oasis networks transform Trans-Saharan trade by the era of the Mali Empire (c. 1235–1450)?',
    answer: 'Heavy caravan loads crossed arid dunes reliably, linking West African gold to Mediterranean salt and goods.',
    distractors: [
      'Camels replaced riverboats along the Mediterranean Sea, ending Venetian maritime commerce.',
      'Salt mines in the Sahara ran completely empty by 1250, collapsing Mali\'s tax base immediately.',
      'West African rulers banned Islamic scholars from entering Timbuktu to prevent literacy.',
    ],
    rationale: 'Sturdy camel saddles boosted cargo capacity across vast Saharan stretches, allowing Mali to tax booming gold-for-salt commerce and invest revenue in Islamic universities, mosques, and royal administration at Timbuktu.',
    wrongReasons: [
      'Mediterranean maritime trade remained ship-based and actually grew by receiving Saharan gold.',
      'Saharan rock-salt mines like Taghaza remained central commodities fueling Mali and Songhai wealth past 1500.',
      'Mansa Musa actively recruited Islamic jurists and architects, making Timbuktu a renowned center of learning.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'When Mansa Musa distributed vast quantities of gold during his 1324 hajj through Cairo, what economic and diplomatic consequences followed?',
    answer: 'Cairo experienced sharp gold inflation while Mali gained renowned diplomatic prestige across Afro-Eurasia.',
    distractors: [
      'Mamluk sultans annexed Mali immediately and converted Timbuktu into a Mediterranean shipyard.',
      'European cartographers erased West Africa from maps after concluding Mali lacked wealth.',
      'Gold became worthless permanently worldwide, ending metal coinage across Europe and Asia.',
    ],
    rationale: 'Mansa Musa\'s lavish generosity temporarily depressed gold prices in Egypt for over a decade while placing Mali prominently on the Catalan Atlas and deepening scholarly ties between West Africa and Dar al-Islam.',
    wrongReasons: [
      'Mali retained full sovereignty and sat thousands of miles inland across the Sahara from Mamluk territory.',
      'European mapmakers famously highlighted Mansa Musa holding a gold orb on the 1375 Catalan Atlas.',
      'Egyptian bullion inflation was regional and temporary; gold remained a premier global monetary metal.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'HTS2', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How do the travel accounts of Marco Polo (late thirteenth century) and Ibn Battuta (fourteenth century) reflect the cultural geography of Afro-Eurasian exchange networks?',
    answer: 'Both reveal how shared legal, commercial, or imperial networks enabled safe travel across vast distances.',
    distractors: [
      'Both travelers sailed exclusively across the Atlantic Ocean searching for American silver.',
      'Both wrote strictly about isolated hunter-gatherer bands with zero urban trade.',
      'Both accounts prove Christians and Muslims never traded inside the same port cities.',
    ],
    rationale: 'Ibn Battuta leveraged shared Dar al-Islam sharia courts from Morocco to Kilwa and Delhi, while Marco Polo traveled across Pax Mongolica routes—both documenting cosmopolitan markets and occasional cultural bias.',
    wrongReasons: [
      'both travelers journeyed across Afro-Eurasia long before the 1492 Atlantic crossings.',
      'their accounts vividly describe thriving cosmopolitan metropolises such as Cairo, Kilwa, Quanzhou, and Hangzhou.',
      'Mediterranean and Indian Ocean ports regularly hosted multifaith merchant communities conducting cross-cultural trade.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why did diasporic merchant communities—such as Arab and Persian traders in Kilwa or Chinese merchants in Malacca—commonly form along Indian Ocean routes?',
    answer: 'Long monsoon layovers encouraged settled enclaves that introduced languages, faiths, and commercial trust.',
    distractors: [
      'Port sultans forced visiting captains to burn their vessels immediately upon landing.',
      'Every merchant enclave rejected intermarriage and refused to speak local trade dialects.',
      'European colonial navies relocated Asian merchants into Africa during the thirteenth century.',
    ],
    rationale: 'Waiting months for monsoon wind reversals led traders to build mosques, temples, and family ties in host ports, creating vibrant syncretic cultures like Swahili while lubricating long-distance credit trust.',
    wrongReasons: [
      'merchants kept their ships seaworthy for the seasonal return voyage while establishing permanent port agents.',
      'intermarriage and bilingual exchange actively produced syncretic languages such as Bantu-Arabic Swahili.',
      'European colonial navies did not enter the Indian Ocean until Vasco da Gama\'s voyage in 1498.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Beyond devastating mortality across China, the Middle East, and Europe, what major socioeconomic consequence followed the fourteenth-century Black Death in Western Europe?',
    answer: 'Acute labor shortages raised peasant wages and accelerated the decline of rigid serfdom.',
    distractors: [
      'Population boomed rapidly, driving daily farm wages down to historic lows.',
      'Surviving monarchs abolished all urban guilds and banned silver currency.',
      'European kingdoms immediately halted maritime commerce across the Mediterranean permanently.',
    ],
    rationale: 'Killing roughly a third to half of affected populations, bubonic plague spreading along Mongol trade arteries created severe labor scarcity in Western Europe, giving surviving workers leverage to demand cash wages and freer tenures.',
    wrongReasons: [
      'catastrophic plague mortality shrank the labor force sharply rather than triggering an immediate population boom.',
      'monarchs attempted wage ceilings (like England\'s Statute of Labourers) rather than banning currency or guilds.',
      'Italian maritime republics quickly resumed Mediterranean spice and textile commerce after epidemic waves.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'HTS6', cognitiveProcess: 'compare', difficulty: 'challenge',
    prompt: 'Comparing Silk Roads, Indian Ocean trade, and Trans-Saharan caravans from 1200 to 1450, which statement captures both a major similarity and a key difference?',
    answer: 'All spread Islam and wealth, yet monsoon shipping hauled bulk staples far cheaper than caravans.',
    distractors: [
      'All relied strictly on camel transport, while only Trans-Saharan routes traded woven textiles.',
      'Indian Ocean routes carried exclusively luxury silk while Silk Roads hauled bulky timber logs.',
      'None of the three networks experienced cultural syncretism or state customs taxation.',
    ],
    rationale: 'All three networks fueled state revenue and religious diffusion (especially Islam and Buddhism), yet ship hulls on monsoon seas transported bulky staples like timber, grain, and cotton textiles far more economically than overland pack animals.',
    wrongReasons: [
      'Indian Ocean routes relied on dhows and junks rather than camels, and textiles moved across all three networks.',
      'bulky timber moved across Indian Ocean sea lanes, whereas overland Silk Roads favored lightweight luxury silk.',
      'taxing trade funded empires like Mali, Srivijaya, and the Mongols while fostering vibrant cultural syncretism.',
    ],
  },

  // ================= UNIT 3: LAND-BASED EMPIRES (+13 items, 3.1-3.4) =================
  {
    unit: 3, topicId: '3.1', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the adoption of gunpowder artillery and disciplined infantry enable the Ottoman, Safavid, and Mughal empires to consolidate large territories after 1450?',
    answer: 'Siege cannons breached medieval stone walls while firearm corps strengthened central royal authority.',
    distractors: [
      'Gunpowder weapons forced rulers to disband standing armies in favor of unpaid feudal levies.',
      'All three empires relied strictly on wooden sailing galleons rather than overland siege forces.',
      'Artillery eliminated imperial tax bureaus because cannons cost almost nothing to cast.',
    ],
    rationale: 'Heavy siege guns (like those breaching Constantinople in 1453) and musket infantry (such as Ottoman Janissaries) overcame decentralized noble fortresses, though financing gunpowder forces demanded centralized taxation.',
    wrongReasons: [
      'gunpowder warfare accelerated the growth of professional salaried standing armies rather than feudal levies.',
      'the Ottoman, Safavid, and Mughal realms were primarily land-based gunpowder empires projecting overland power.',
      'casting bronze cannons and paying musket corps was enormously expensive, driving stronger central tax collection.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did Manchu rulers of the Qing dynasty (1644–1911) balance ethnic distinction with political legitimacy while ruling a vast Han Chinese majority?',
    answer: 'They retained Confucian exams and bureaucracy while reserving top military posts and requiring the queue.',
    distractors: [
      'They banned Confucian texts permanently and forced Han peasants to adopt nomadic herding.',
      'They granted complete provincial independence to southern Chinese warlords under treaties.',
      'They replaced Chinese script with Cyrillic letters imported from Moscow advisors.',
    ],
    rationale: 'Qing emperors like Kangxi and Qianlong mastered Confucian scholarship and sponsored civil exams to win scholar-gentry support while enforcing Manchu banner privilege and the shaved-forehead queue hairstyle as loyalty markers.',
    wrongReasons: [
      'Qing emperors enthusiastically patronized Confucian scholarship and intensive agriculture to stabilize tax revenues.',
      'after crushing the Three Feudatories rebellion, the Qing tightly centralized provincial administration.',
      'the Qing used Manchu and classical Chinese in official records rather than Russian Cyrillic script.',
    ],
  },
  {
    unit: 3, topicId: '3.1', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'What strategic and economic goal motivated Russian tsars from Ivan IV through Peter the Great to expand eastward across Siberia between 1550 and 1725?',
    answer: 'Securing lucrative fur tribute (yasak), frontier buffer zones, and Pacific trade access.',
    distractors: [
      'Capturing tropical sugar plantations capable of competing with Caribbean islands.',
      'Converting Siberian Cossacks into maritime spice merchants sailing to Brazil.',
      'Abandoning Moscow permanently to relocate the Russian capital to Vladivostok by 1650.',
    ],
    rationale: 'Cossack expeditions pushed rapidly across Siberia to harvest sable and fox pelts ("soft gold") taxed from Indigenous peoples as yasak, funding Muscovite military modernization and projecting power to the Pacific.',
    wrongReasons: [
      'subarctic Siberian climates could not grow tropical sugar cane plantations.',
      'Cossack frontiersmen operated overland along Siberian rivers rather than sailing spice fleets to Brazil.',
      'Peter the Great moved the imperial capital westward to St. Petersburg in 1703 to open a Baltic "window to Europe."',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Compare how Louis XIV of France and the Tokugawa shoguns of Japan curbed the autonomy of hereditary regional nobles during the seventeenth century.',
    answer: 'Louis XIV drew nobles to court at Versailles; Tokugawa required daimyo alternate attendance (sankin-kotai) in Edo.',
    distractors: [
      'Both abolished hereditary nobility entirely and instituted universal democratic parliamentary elections.',
      'Louis XIV delegated royal taxes to provincial warlords while Tokugawa abolished the samurai class in 1603.',
      'Both relocated their capitals overseas to maritime colonies to avoid noble revolts.',
    ],
    rationale: 'Both courts neutralized feudal rebellion through mandatory noble presence and lavish court expenses—Louis XIV via Versailles rituals and royal intendants, Tokugawa via sankin-kotai keeping daimyo families as hostages in Edo.',
    wrongReasons: [
      'both Bourbon France and Tokugawa Japan were hierarchical authoritarian regimes rather than democratic republics.',
      'Louis XIV curbed noble power via salaried intendants, and Tokugawa kept samurai as salaried stipended retainers.',
      'Versailles lay outside Paris and Edo stood in central Japan—neither ruler moved overseas.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An Ottoman imperial decree describes levying Christian youths from Balkan villages, educating them in palace schools, and enrolling top graduates in the Janissary corps or grand vizierate. What administrative purpose did this devshirme system serve?',
    answer: 'Building a salaried military and bureaucratic elite loyal solely to the sultan.',
    distractors: [
      'Returning full feudal sovereignty over Anatolia to independent Byzantine noble dukes.',
      'Recruiting strictly Venetian bankers to manage Ottoman provincial sharia courts.',
      'Replacing firearm infantry with nomadic bowmen exempt from imperial discipline.',
    ],
    rationale: 'Because devshirme recruits were cut off from rival aristocratic lineages and owed their rise exclusively to the sultan, they functioned as a counterweight to hereditary Turkish nobility until later gaining political leverage of their own.',
    wrongReasons: [
      'the Ottomans extinguished Byzantine noble authority after 1453 rather than restoring Byzantine dukes.',
      'devshirme conscripted Balkan Christian subjects into imperial service rather than hiring Venetian bankers for sharia courts.',
      'Janissaries were specifically trained as disciplined firearms infantry rather than unregulated steppe horsemen.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did Ottoman tax farming (iltizam) and Mughal zamindar revenue collection share a long-term structural vulnerability by the eighteenth century?',
    answer: 'Tax intermediaries amassed wealth and regional autonomy, weakening central treasury control.',
    distractors: [
      'Both systems completely eliminated peasant agricultural taxes by printing paper bonds.',
      'Both required European parliaments to approve every annual harvest tax assessment.',
      'Both transferred all farmland directly to landless industrial factory workers.',
    ],
    rationale: 'Delegating tax collection to private tax farmers or hereditary zamindars yielded quick cash initially, yet allowed intermediaries to overtax peasants, build local patronage armies, and withhold revenue from central courts.',
    wrongReasons: [
      'both empires drew the bulk of state revenue from taxing rural peasant harvests rather than paper bonds.',
      'Ottoman and Mughal revenue structures operated independently of European parliaments.',
      'industrial factory workforces did not exist in seventeenth- or early-eighteenth-century Ottoman or Mughal lands.',
    ],
  },
  {
    unit: 3, topicId: '3.2', practiceId: 'HTS2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why did early modern rulers commission monumental architecture such as the Taj Mahal, the Palace of Versailles, and the Sun Temple of Cuzco?',
    answer: 'Grand monuments visually projected divine favor, material wealth, and unquestioned sovereign legitimacy.',
    distractors: [
      'Monumental courts were built primarily as low-cost public housing for rural peasants.',
      'Rulers constructed them strictly to conceal imperial bankruptcy from foreign tourists.',
      'Religious law prohibited emperors from minting coins unless they built stone palaces.',
    ],
    rationale: 'Across South Asia, Europe, and the Americas, awe-inspiring palaces, mosques, and temples displayed imperial command over labor, artistry, and sacred cosmology to intimidate rivals and bind subjects.',
    wrongReasons: [
      'royal palaces and mausoleums showcased elite prestige rather than providing housing for rural peasants.',
      'monumental complexes were funded by heavy state revenue and tribute to broadcast strength, not attract tourists.',
      'imperial coinage functioned independently of architectural patronage across early modern empires.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did the sixteenth-century Protestant Reformation spread far more rapidly across northern and central Europe than earlier medieval reform movements?',
    answer: 'Movable-type printing presses multiplied vernacular pamphlets and Bibles while princes backed reform.',
    distractors: [
      'The Catholic Church enthusiastically adopted Martin Luther\'s Ninety-Five Theses at Rome in 1518.',
      'Ottoman navies forced German electors to close every Catholic monastery by treaty.',
      'Universal public railroads distributed Latin manuscripts to every European village overnight.',
    ],
    rationale: 'Johannes Gutenberg\'s movable-type press let Lutheran and Calvinist tracts reach literate urban readers rapidly, while German princes saw Protestantism as a means to seize church lands and assert autonomy from Habsburg emperors.',
    wrongReasons: [
      'Rome excommunicated Luther and launched the Catholic Counter-Reformation at the Council of Trent.',
      'Ottoman pressure distracted Charles V militarily but never mandated closing German monasteries by treaty.',
      'railroads were invented three centuries later during the nineteenth-century Industrial Revolution.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How did Shah Ismail\'s establishment of Twelver Shi\'a Islam as the official religion of the Safavid Empire reshape Middle Eastern geopolitics after 1501?',
    answer: 'It deepened sectarian rivalry and border wars with the neighboring Sunni Ottoman Empire.',
    distractors: [
      'It unified the Ottoman, Safavid, and Mughal empires into a single peaceful federation.',
      'It ended Persian artistic traditions in favor of strict European Calvinist austerity.',
      'It convinced Ottoman sultans to adopt Twelver Shi\'a Islam at the Battle of Chaldiran.',
    ],
    rationale: 'Enforcing Twelver Shi\'ism unified Safavid Persia internally yet sharpened ideological hostility against Sunni Ottomans, triggering recurring conflicts (like Chaldiran in 1514) over Mesopotamia and Anatolia.',
    wrongReasons: [
      'sectarian and territorial disputes divided Safavid Persia sharply from its Sunni Ottoman neighbors.',
      'Safavid courts under Shah Abbas famously patronized Persian miniature painting, carpet weaving, and Isfahan mosques.',
      'the Sunni Ottomans defeated Safavid cavalry at Chaldiran and reinforced Sunni orthodoxy across their realm.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS4', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the Ottoman millet system manage religious diversity across Greek Orthodox, Armenian, and Jewish communities between 1450 and 1750?',
    answer: 'Protected communities governed family law and worship autonomously while paying the jizya tax.',
    distractors: [
      'Sultans outlawed all non-Muslim worship and expelled every Jewish and Christian artisan.',
      'Religious minorities held equal military command alongside Muslim generals with zero taxes.',
      'European bishops appointed every Ottoman grand vizier and collected all imperial land taxes.',
    ],
    rationale: 'Under Islamic dhimmi status, the Ottoman millet system granted Jewish and Christian leaders internal legal and religious self-governance in exchange for loyalty and the jizya poll tax, stabilizing a vast multiethnic empire.',
    wrongReasons: [
      'Ottoman sultans notably welcomed Sephardic Jewish refugees expelled from Spain in 1492 rather than outlawing non-Muslim communities.',
      'non-Muslim dhimmis paid the jizya tax and generally remained outside top Muslim military command unless converted.',
      'Ottoman sultans appointed their own Muslim grand viziers and provincial revenue officials rather than deferring to European bishops.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS2', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'How did the rise of Sikhism in the Punjab region during the sixteenth century reflect religious dynamics in South Asia?',
    answer: 'Founded by Guru Nanak, it articulated monotheistic devotion rejecting rigid caste hierarchies.',
    distractors: [
      'It merged European Protestantism with Confucian ancestor veneration brought by Ming fleets.',
      'It required strict allegiance to the Ottoman caliph in Istanbul for all Indian merchants.',
      'It restricted followers to isolated Himalayan caves with zero community service.',
    ],
    rationale: 'Emerging in a region shaped by both Hinduism and Islam, Guru Nanak\'s teachings emphasized one universal Creator, equality across caste and gender, and communal langar meals—evolving into a distinct faith tradition.',
    wrongReasons: [
      'Sikhism arose organically in South Asia\'s Punjab rather than from European Protestantism or Ming voyages.',
      'Sikh communities were independent of Ottoman authority and later resisted Mughal persecution.',
      'Sikhism prized active family life, honest labor, and inclusive communal dining (langar) over cave isolation.',
    ],
  },
  {
    unit: 3, topicId: '3.3', practiceId: 'HTS3', cognitiveProcess: 'evaluate', difficulty: 'challenge',
    prompt: 'What central objective united the Council of Trent (1545–1563) and the newly founded Society of Jesus (Jesuits) during the Catholic Counter-Reformation?',
    answer: 'Reforming clerical abuses, reaffirming Catholic doctrine, and expanding global missionary education.',
    distractors: [
      'Accepting salvation by faith alone and dissolving papal authority across Italy and Spain.',
      'Prohibiting Catholic missionaries from sailing to Latin America, India, or East Asia.',
      'Closing all Catholic universities to prevent priests from studying theology or astronomy.',
    ],
    rationale: 'The Council of Trent curbed indulgences and seminary neglect while upholding traditional sacraments and papal primacy, and disciplined Jesuit educators spread Catholicism across Europe, the Americas, and Asia.',
    wrongReasons: [
      'the Council of Trent explicitly rejected Luther\'s faith-alone doctrine and affirmed papal supremacy.',
      'Jesuits like Francis Xavier and Matteo Ricci became premier global missionaries in Asia and the Americas.',
      'Jesuit colleges became renowned across Europe for rigorous humanistic and scientific education.',
    ],
  },
  {
    unit: 3, topicId: '3.4', practiceId: 'HTS6', cognitiveProcess: 'compare', difficulty: 'challenge',
    prompt: 'Which broad synthesis best characterizes land-based empires (Ottoman, Safavid, Mughal, Qing, Russian) between 1450 and 1750?',
    answer: 'All paired gunpowder armies, central taxes, and sacred legitimation to rule diverse subjects.',
    distractors: [
      'All abandoned overland territories after 1550 to govern strictly Caribbean sugar islands.',
      'All eliminated multiethnic diversity completely by expelling every linguistic minority.',
      'All adopted constitutional parliamentary democracy modeled on Britain\'s 1689 Bill of Rights.',
    ],
    rationale: 'Despite distinct faiths and geographies, early modern Eurasian land-based empires shared a core toolkit: firearm-backed expansion, salaried or delegated tax extraction, monumental propaganda, and pragmatic management of multiethnic populations.',
    wrongReasons: [
      'these five Eurasian empires remained overwhelmingly continental rather than Caribbean island powers.',
      'all five governed vast multiethnic populations through systems like Ottoman millets, Qing banners, or Russian tribute.',
      'absolute or autocratic imperial monarchies—not constitutional parliaments—defined all five Eurasian empires.',
    ],
  },

  // ================= UNIT 4: TRANSOCEANIC INTERCONNECTIONS (+14 items, 4.1-4.8) =================
  {
    unit: 4, topicId: '4.1', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'How did the cross-cultural transfer of maritime technologies enable Portuguese and Spanish ocean crossings in the fifteenth century?',
    answer: 'Combining Asian compasses, Islamic astrolabes, and lateen sails on caravels enabled open-ocean navigation.',
    distractors: [
      'European shipyards invented ironclad steam cruisers powered by New World coal in 1440.',
      'Iberian captains sailed strictly along coastal rivers without entering open Atlantic currents.',
      'Medieval Viking longships replaced caravels as the standard Spanish treasure galleon.',
    ],
    rationale: 'Iberian mariners synthesized Chinese magnetic compasses, Islamic astrolabes and lateen rigging, and sturdy Atlantic hulls (caravels and carracks) with detailed wind-gyre charts to sail safely beyond sight of land.',
    wrongReasons: [
      'ironclad steam vessels did not appear until the mid-nineteenth-century Industrial Revolution.',
      'Portuguese and Spanish explorers mastered open-ocean gyres (volta do mar) far from coastal rivers.',
      'high-sided caravels, carracks, and Manila galleons—not shallow Viking longships—carried transatlantic cargo.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did the Portuguese Empire in the sixteenth-century Indian Ocean differ structurally from the Spanish Empire in the Americas?',
    answer: 'Portugal built a coastal trading-post network (cartaz passes); Spain conquered vast inland territories.',
    distractors: [
      'Portugal conquered inland China completely while Spain operated strictly one small island fort.',
      'Spain banned Catholic missionaries from Mexico while Portugal prohibited spice trading in Goa.',
      'Both powers refused royal sponsorship and relied exclusively on independent Japanese merchants.',
    ],
    rationale: 'Lacking manpower to annex Asian empires, Portugal seized fortified maritime chokepoints (Goa, Malacca, Hormuz) to tax shipping via cartaz passes, whereas Spain toppled the Mexica and Inca states to rule continental viceroyalties.',
    wrongReasons: [
      'Portugal held small trading posts like Macau rather than conquering China, while Spain ruled vast American continents.',
      'Catholic conversion was central to Spanish America, and spice commerce anchored Portuguese Goa.',
      'both Iberian maritime empires were heavily state-sponsored by the Portuguese and Spanish crowns.',
    ],
  },
  {
    unit: 4, topicId: '4.2', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did the Dutch East India Company (VOC) and British East India Company outcompete Portugal in the Indian Ocean during the seventeenth century?',
    answer: 'Joint-stock pooling of private capital and state monopoly charters funded larger, better-armed fleets.',
    distractors: [
      'Dutch and British companies rejected commercial profit to distribute free pepper across Europe.',
      'Portugal voluntarily gifted all Spice Islands forts to Amsterdam in 1602.',
      'The VOC operated without ships, relying strictly on Siberian overland sleighs.',
    ],
    rationale: 'Limited-liability joint-stock shares let Amsterdam and London mobilize far deeper private capital than the debt-strained Portuguese crown, empowering companies to wage war, negotiate treaties, and monopolize spice routes.',
    wrongReasons: [
      'the VOC and EIC pursued aggressive commercial monopolies and investor dividends rather than charity.',
      'the Dutch seized Maluku spice islands and Malacca from Portugal through sustained naval warfare.',
      'the VOC built the world\'s premier seventeenth-century merchant and naval fleet across the Indian Ocean.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How did the transfer of New World calorie crops—especially potatoes, maize, and cassava—reshape Afro-Eurasian demography between 1500 and 1800?',
    answer: 'Higher caloric yields on marginal soils triggered sustained population growth in Europe, China, and Africa.',
    distractors: [
      'American crops poisoned Afro-Eurasian farmland and caused population collapse across Qing China.',
      'Potatoes grew strictly in tropical deserts while maize failed to take root anywhere in Africa.',
      'European monarchs banned potato cultivation permanently to protect medieval rye guilds.',
    ],
    rationale: 'Nutrient-dense American tubers and grains thrived in soils poorly suited to wheat or rice—fueling dramatic demographic expansion across Ireland, northern Europe, upland China, and cassava-growing regions of Africa.',
    wrongReasons: [
      'sweet potatoes and maize actually fueled Qing China\'s massive eighteenth-century population boom.',
      'cool-climate potatoes flourished in northern Europe and maize/cassava became vital staples across Africa.',
      'Prussian and French rulers actively promoted potato cultivation as a reliable famine buffer.',
    ],
  },
  {
    unit: 4, topicId: '4.3', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why did Old World pathogens such as smallpox, measles, and influenza cause catastrophic demographic collapse (often 50%–90%) among Indigenous peoples of the Americas after 1492?',
    answer: 'Millennia of hemispheric isolation left Indigenous populations without acquired immunity to Eurasian crowd diseases.',
    distractors: [
      'Indigenous American societies lacked agriculture and lived exclusively in frozen polar regions.',
      'Spanish ships brought zero domesticated animals, preventing any contact with animal-borne diseases.',
      'European physicians possessed modern mRNA vaccines that protected every conquistador.',
    ],
    rationale: 'Because the Americas lacked most Eurasian domesticated herd animals (cattle, pigs, sheep) that bred zoonotic crowd diseases, Indigenous peoples had no prior exposure, and forced labor worsened epidemic mortality.',
    wrongReasons: [
      'dense agrarian civilizations like Tenochtitlan and Cuzco were vibrant urban centers—making crowd epidemics even deadlier.',
      'Spanish fleets introduced pigs, cattle, and horses, which transformed American ecology and disease environments.',
      'modern immunology and vaccines did not exist in the sixteenth century; Europeans simply had prior childhood exposure.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A 1595 customs ledger from Manila records Peruvian silver pesos exchanged directly for Ming silk damask, porcelain bowls, and Fujian tea. What global economic shift does this ledger demonstrate?',
    answer: 'A global silver circuit linking American mines directly to Ming China\'s tax demand.',
    distractors: [
      'Ming China\'s refusal to accept silver bullion in exchange for any Asian textiles.',
      'The total collapse of trans-Pacific navigation between Acapulco and the Philippines.',
      'A European embargo halting all Peruvian silver mining at Potosí after 1571.',
    ],
    rationale: 'Ming China\'s Single Whip Tax Reform required taxes in silver, turning Potosí and Mexican silver shipped across both the Atlantic and the Manila Galleon route into the first truly global currency.',
    wrongReasons: [
      'Ming China had the world\'s strongest appetite for silver bullion to supply its monetized tax system.',
      'annual Spanish Manila Galleons sailed reliably between Acapulco and Manila for over two centuries.',
      'Spanish colonial extraction at Potosí surged rapidly after mercury amalgamation expanded output in the 1570s.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Under European mercantilist policy between 1500 and 1750, what economic role were overseas colonies expected to perform for the mother country?',
    answer: 'Supply raw materials and bullion while purchasing finished manufactures exclusively from the imperial power.',
    distractors: [
      'Build rival steel factories exporting finished weapons freely to competing foreign empires.',
      'Abolish all customs tariffs immediately under laissez-faire free-trade treaties.',
      'Retain all gold and silver inside local colonial banks without shipping bullion to Europe.',
    ],
    rationale: 'Mercantilism viewed global wealth as finite bullion; states restricted colonial trade (such as Britain\'s Navigation Acts) so colonies exported cheap raw commodities and imported taxed metropolitan manufactures.',
    wrongReasons: [
      'mercantilist laws actively discouraged colonial manufacturing that might compete with metropolitan workshops.',
      'laissez-faire free-trade critiques emerged later with Adam Smith in 1776, challenging mercantilist monopolies.',
      'accumulating bullion in the mother country\'s treasury was the core goal of mercantilist colonial trade.',
    ],
  },
  {
    unit: 4, topicId: '4.4', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did the rise of the Atlantic slave trade alter political and demographic dynamics inside West and Central African kingdoms such as Dahomey, Asante, and Kongo?',
    answer: 'Firearms-for-captives trades boosted coastal states while raids skewed sex ratios inland.',
    distractors: [
      'Every West African kingdom peacefully abolished warfare and grew evenly in male population.',
      'European armies directly colonized the entire African interior from Senegal to Congo by 1600.',
      'King Afonso I of Kongo enthusiastically requested unlimited enslavement of Kongo nobles.',
    ],
    rationale: 'The "gun-slave cycle" enriched centralized coastal states like Asante and Dahomey with imported firearms while devastating inland societies, skewing sex ratios (as mostly young men were shipped), and prompting protests like Afonso I\'s 1526 letters.',
    wrongReasons: [
      'demand for captives intensified slave raiding and removed millions of mostly young men, skewing local gender balances.',
      'tropical diseases and strong African states confined Europeans mostly to coastal forts until the late nineteenth century.',
      'King Afonso I of Kongo famously wrote protesting Portuguese slave merchants seizing free Kongo citizens and nobles.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Compare Spanish colonial labor systems in the Americas—encomienda, repartimiento/mit\'a, and chattel slavery—between 1500 and 1750.',
    answer: 'Encomienda and adapted mit\'a coerced Indigenous labor, whereas hereditary chattel slavery relied increasingly on enslaved Africans.',
    distractors: [
      'All three systems paid free European factory wages negotiated through elected trade unions.',
      'Encomienda freed Indigenous peasants immediately while mit\'a imported only Dutch farmers.',
      'Chattel slavery was restricted strictly to Andean silver mines while Indigenous labor worked all Brazilian sugar mills.',
    ],
    rationale: 'As Indigenous populations collapsed from epidemics, Spain modified encomienda into state-managed draft labor (including the brutal Potosí silver mit\'a), while Caribbean and Brazilian sugar plantations turned massively to hereditary African chattel slavery.',
    wrongReasons: [
      'all three were coercive labor regimes rather than free unionized wage employment.',
      'encomienda extracted forced Indigenous labor and tribute, and Spain adapted the Inca mit\'a for Andean mining.',
      'enslaved Africans formed the overwhelming backbone of Brazilian and Caribbean sugar plantations.',
    ],
  },
  {
    unit: 4, topicId: '4.5', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did religious syncretism in the Americas—such as Our Lady of Guadalupe in Mexico and Vodou or Candomblé in the Caribbean and Brazil—emerge from transoceanic encounters?',
    answer: 'Indigenous and enslaved African peoples blended ancestral beliefs and rituals with Catholic figures and liturgy.',
    distractors: [
      'Colonial bishops officially replaced Catholicism with Aztec solar cults in Madrid cathedrals.',
      'Enslaved Africans completely abandoned all West African rhythms, deities, and healing customs upon arrival.',
      'Spanish inquisitors encouraged pure public worship of non-Christian deities without Catholic forms.',
    ],
    rationale: 'Faced with coercive evangelization, Indigenous Mesoamericans and enslaved Africans preserved core spiritual meanings by linking ancestral deities, sacred sites, and healing rituals to Catholic saints and Virgin imagery.',
    wrongReasons: [
      'colonial authorities upheld official Catholicism in Europe and America rather than adopting Aztec rites in Madrid.',
      'African spiritual cosmologies, drumming, and Yoruba/Fon traditions survived powerfully inside Vodou, Santería, and Candomblé.',
      'inquisitorial authorities persecuted open non-Christian worship, which is precisely why syncretic camouflage developed.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'What common pattern links Maroon societies in Jamaica and Brazil (Palmares), the Pueblo Revolt of 1680, and Metacom\'s (King Philip\'s) War in New England?',
    answer: 'Sustained Indigenous and enslaved resistance challenging European colonial land seizure and coerced labor.',
    distractors: [
      'Voluntary military alliances aiding Spain and England to expand sugar plantations inland.',
      'Peaceful European withdrawal from the Western Hemisphere before 1700.',
      'Industrial labor strikes organized inside mechanized cotton mills along the Amazon.',
    ],
    rationale: 'Across North America, the Caribbean, and South America, enslaved Africans forged autonomous Maroon strongholds while Indigenous coalitions mounted coordinated armed resistance against missionary coercion and settler encroachment.',
    wrongReasons: [
      'all three movements fought directly against colonial domination, land theft, and forced labor.',
      'European empires expanded colonial holdings further rather than withdrawing from the Americas by 1700.',
      'mechanized cotton factories did not exist in seventeenth-century colonial Americas.',
    ],
  },
  {
    unit: 4, topicId: '4.6', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'challenge',
    prompt: 'How did internal resistance movements in Eurasia—such as the Fronde in France, Cossack revolts in Russia, and the Maratha uprising in India—similarly respond to early modern state-building?',
    answer: 'Regional nobles, peasants, or autonomous warriors resisted growing royal taxation and centralization.',
    distractors: [
      'All three demanded the immediate installation of direct rule by the Ming emperor.',
      'All three succeeded in abolishing monarchy and establishing universal women\'s suffrage.',
      'All three protested industrialization caused by steam locomotives in the 1650s.',
    ],
    rationale: 'As absolutist and gunpowder courts expanded war taxes, serfdom, and central bureaucracy, aristocratic Frondeurs in France, Pugachev\'s Cossack-peasant rebels in Russia, and Hindu Marathas in Mughal India pushed back fiercely.',
    wrongReasons: [
      'none of these regional movements sought Ming imperial rule over France, Russia, or India.',
      'these pre-1789 uprisings defended regional autonomy, noble privilege, or peasant relief rather than modern suffrage.',
      'steam locomotives were nineteenth-century inventions unavailable during the 1650s–1770s.',
    ],
  },
  {
    unit: 4, topicId: '4.7', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How did the Spanish colonial casta system in Latin America reorganize social hierarchy differently from traditional European estate divisions?',
    answer: 'It ranked legal privileges explicitly by racial ancestry and European birthplace alongside wealth.',
    distractors: [
      'It granted identical governing offices to peninsulares, mestizos, and enslaved Africans.',
      'It eliminated European-born officials entirely in favor of Indigenous Mexica monarchs.',
      'It restricted marriage strictly to maritime sailors visiting Manila ports.',
    ],
    rationale: 'Placing Iberian-born peninsulares at the apex above American-born creoles, mestizos, mulattoes, Indigenous peoples, and enslaved Africans, the casta framework fused race and birth status into colonial power—sparking later creole resentment.',
    wrongReasons: [
      'highest imperial offices were systematically reserved for peninsulares, excluding lower castas and enslaved peoples.',
      'Spanish viceroys ruled in the name of Madrid rather than restoring Indigenous monarchs.',
      'casta categories classified intermarriage and mixed ancestry across entire urban and rural colonial societies.',
    ],
  },
  {
    unit: 4, topicId: '4.8', practiceId: 'HTS6', cognitiveProcess: 'evaluate', difficulty: 'challenge',
    prompt: 'Which statement accurately balances BOTH continuity and change in global trade networks between 1450 and 1750?',
    answer: 'Asian artisans still led global manufacture, yet European maritime links newly joined the Americas into one world economy.',
    distractors: [
      'Europe immediately produced 90% of global silk and porcelain while Indian Ocean ports shut down completely.',
      'Nothing changed after 1492 because the Americas remained completely cut off from Afro-Eurasian silver.',
      'Traditional Muslim and Gujarati merchants vanished instantly from Indian Ocean trade in 1500.',
    ],
    rationale: 'While European ships forged the first permanent transatlantic and transpacific links carrying American silver and plantation crops, Chinese and Indian artisans still dominated global textile and ceramic output and Asian merchants remained vital across Indian Ocean waters.',
    wrongReasons: [
      'India and China remained the premier global manufacturers of cottons, silks, and porcelain until after 1750.',
      'the Columbian Exchange and global silver circuit fundamentally transformed global ecology, demography, and finance.',
      'Gujarati, Arab, Malay, and Chinese merchants continued conducting extensive regional commerce alongside European companies.',
    ],
  },

  // ================= UNIT 5: REVOLUTIONS (+14 items, 5.1-5.10) =================
  {
    unit: 5, topicId: '5.1', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A 1791 pamphlet by Olympe de Gouges argues that if women share legal obligations and punishment equally with men, they must equally possess civic representation and property rights. Which broader Enlightenment tension does this illustrate?',
    answer: 'Universal natural-rights rhetoric inspired women and abolitionists to challenge revolutionary exclusions.',
    distractors: [
      'Enlightenment thinkers unanimously supported absolute divine-right monarchy without parliaments.',
      'French revolutionaries immediately granted full voting rights to women in 1789.',
      'Natural-rights philosophy rejected all written constitutions and legal equality.',
    ],
    rationale: 'Thinkers like Olympe de Gouges and Mary Wollstonecraft exposed the contradiction between Enlightenment claims of universal human reason and male-only citizenship—catalyzing early feminist and abolitionist advocacy.',
    wrongReasons: [
      'Enlightenment social-contract theorists like Locke, Montesquieu, and Rousseau directly challenged divine-right absolutism.',
      'revolutionary French assemblies excluded women from voting and executed de Gouges during the Reign of Terror.',
      'Enlightenment jurisprudence centered specifically on written constitutional rights and equality before the law.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did the Haitian Revolution (1791–1804) stand apart from both the American Revolution and Spanish American independence movements?',
    answer: 'It was the only successful slave-led revolution that permanently abolished slavery and created an independent Black republic.',
    distractors: [
      'It was led exclusively by French royalist planters seeking to preserve sugar slavery under Louis XVI.',
      'It immediately received warm diplomatic recognition and free trade grants from Southern U.S. planters.',
      'It ended without warfare through a peaceful parliamentary bill passed in London.',
    ],
    rationale: 'Led by Toussaint Louverture and Jean-Jacques Dessalines, enslaved Saint-Domingue rebels defeated French, Spanish, and British forces to forge Haiti—terrifying slaveholders across the Americas and inspiring abolitionists.',
    wrongReasons: [
      'Haitian revolutionaries overthrew colonial planters and defeated Napoleon\'s expedition to permanently abolish slavery.',
      'U.S. and European slaveholding powers ostracized Haiti diplomatically and France later imposed a crushing indemnity.',
      'independence required over a decade of intense revolutionary warfare rather than a peaceful London statute.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In his 1815 Letter from Jamaica, Simón Bolívar lamented that Spanish Americans held neither Indigenous sovereignty nor European governing authority. Which social group\'s grievances drove Spanish American independence most directly?',
    answer: 'American-born creole elites resenting peninsular monopoly over high office and mercantilist trade.',
    distractors: [
      'Peninsular viceroys campaigning to abolish Spanish rule and redistribute estates to peasants.',
      'British coal miners migrating to Peru to establish communist collectives.',
      'Portuguese monarchs seeking to annex Mexico into Brazil in 1810.',
    ],
    rationale: 'Sparked by Napoleon\'s 1808 invasion of Spain, wealthy creole leaders seized independence to end Iberian trade restrictions and political exclusion—though social inequality for Indigenous and mestizo majorities largely persisted.',
    wrongReasons: [
      'peninsulares were loyal royal officials defending Spanish imperial control rather than leading anti-colonial revolts.',
      'British miners and twentieth-century communist collectives played no role in early nineteenth-century Spanish America.',
      'Portugal\'s royal court fled to Brazil in 1807 without attempting to annex Mexico.',
    ],
  },
  {
    unit: 5, topicId: '5.2', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did nineteenth-century nationalism act as BOTH a unifying force and a destabilizing force across Europe between 1815 and 1900?',
    answer: 'It unified fractured German and Italian states while threatening multiethnic Ottoman and Austro-Hungarian empires.',
    distractors: [
      'It dissolved Britain and France into medieval duchies while uniting the Ottoman Empire peacefully.',
      'It eliminated all linguistic and cultural identities across Europe in favor of Latin.',
      'It prevented Germany and Italy from forming unified national governments until 1950.',
    ],
    rationale: 'Shared language and national ideology enabled Bismarck and Cavour to forge unified Germany and Italy by 1871, yet simultaneously fueled separatist movements among Slavs, Greeks, and Hungarians inside multiethnic empires.',
    wrongReasons: [
      'Britain and France remained strong centralized nation-states, whereas Balkan nationalism fractured Ottoman territory.',
      'nineteenth-century nationalism celebrated vernacular languages and folklore rather than replacing them with Latin.',
      'Italian unification completed by 1870 and German unification was proclaimed in 1871.',
    ],
  },
  {
    unit: 5, topicId: '5.3', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why did the first phase of the Industrial Revolution begin in eighteenth-century Great Britain rather than equally early in China or India?',
    answer: 'Accessible coal, canals, high wages, trade capital, and secure property sped mechanization.',
    distractors: [
      'Britain possessed far larger total population and warmer tropical cotton fields than India.',
      'Parliament prohibited private banks and closed all Atlantic shipping lanes after 1750.',
      'British artisans rejected steam power completely until French engineers conquered London.',
    ],
    rationale: 'Britain\'s rare convergence of shallow coal seams, navigable waterways, agricultural enclosure freeing labor, relatively high wages making machines profitable, and Atlantic trade capital catalyzed mechanized textile factories.',
    wrongReasons: [
      'Qing China and Mughal India vastly outnumbered Britain in population, and raw cotton grew overseas in India and the U.S. South.',
      'British financial institutions like the Bank of England and Atlantic shipping actively mobilized industrial investment.',
      'British inventors like Watt, Arkwright, and Hargreaves pioneered steam and spinning innovations domestically.',
    ],
  },
  {
    unit: 5, topicId: '5.4', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How did Britain\'s industrial mechanization of cotton textiles reshape India\'s traditional artisan economy during the nineteenth century?',
    answer: 'Cheap British mill cloth deindustrialized Indian weavers and shifted India to raw cotton.',
    distractors: [
      'British tariffs subsidized Indian handloom exports so India doubled its share of global textile output.',
      'Indian village spinners rapidly bought steam turbines and dominated London department stores.',
      'Britain halted all cotton imports from India to preserve traditional Bengali textile guilds.',
    ],
    rationale: 'Protected at home while opening colonial India to duty-free Lancashire mill cloth, Britain reversed centuries of Indian textile dominance—turning India from the world\'s leading cloth exporter into a raw-cotton supplier.',
    wrongReasons: [
      'British commercial policies favored Lancashire mills over Indian handloom exports, shrinking India\'s manufacturing share.',
      'colonial policy discouraged heavy Indian industrial competition while prioritizing raw material extraction.',
      'Britain heavily imported Indian raw cotton (especially during the U.S. Civil War) while displacing finished Bengali cloth.',
    ],
  },
  {
    unit: 5, topicId: '5.5', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the Second Industrial Revolution (c. 1870–1914) differ technologically from the First Industrial Revolution (c. 1760–1840)?',
    answer: 'It shifted from coal, iron, and textiles toward Bessemer steel, electricity, chemicals, oil, and telegraphs.',
    distractors: [
      'It abandoned factory machinery in favor of rural waterwheels and wooden handlooms.',
      'It occurred exclusively inside rural Portugal and Spain without spreading to Germany or the U.S.',
      'It replaced global ocean shipping entirely with overland camel caravans.',
    ],
    rationale: 'Mass-produced Bessemer steel, synthetic dyes, internal-combustion engines, electrical grids, and submarine telegraph cables propelled Germany and the United States to industrial parity with—and beyond—Britain.',
    wrongReasons: [
      'the Second Industrial Revolution accelerated large-scale corporate factories rather than returning to rural handlooms.',
      'Germany and the United States—not Portugal or Spain—led Second Industrial Revolution steel and chemical breakthroughs.',
      'steel-hulled steamships and the Suez Canal expanded maritime shipping dramatically rather than reviving camel caravans.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'challenge',
    prompt: 'Why did Meiji Japan\'s state-sponsored industrialization (1868–1912) succeed more rapidly than the Ottoman Tanzimat or Qing Self-Strengthening reforms?',
    answer: 'Meiji abolished feudal domains swiftly, modernized schools, and avoided foreign debt traps.',
    distractors: [
      'Japan possessed vast domestic oil reserves and ruled all of South America as a colony.',
      'Meiji leaders rejected Western railways, banks, and modern steam navies completely.',
      'Qing and Ottoman empires faced zero European imperial pressure or internal rebellions.',
    ],
    rationale: 'Abolishing hereditary samurai domains, enacting universal schooling, financing model factories later sold to zaibatsu, and unifying national politics let Meiji Japan industrialize without crippling European capitulations or massive rebellions like the Taiping.',
    wrongReasons: [
      'Japan actually lacked domestic oil and iron ore, making rapid export-led industrialization and later resource drives pivotal.',
      'Meiji reformers selectively adopted Western railroads, telegraph lines, modern banking, and conscript armed forces.',
      'both Qing China (Opium Wars, Taiping Rebellion) and the Ottoman Empire (Balkan wars, capitulations) faced severe crises.',
    ],
  },
  {
    unit: 5, topicId: '5.6', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What strategic aim drove Muhammad Ali\'s early nineteenth-century reforms in Egypt—such as state cotton monopolies, textile mills, and European-trained troops?',
    answer: 'Building autonomous military and industrial strength independent of direct Ottoman control.',
    distractors: [
      'Converting Egypt into a tax-free British agricultural colony voluntarily in 1810.',
      'Abolishing Nile irrigation agriculture to focus strictly on Saharan salt mining.',
      'Restoring medieval Mamluk cavalry elites to permanent control over Cairo.',
    ],
    rationale: 'After eliminating Mamluk rivals, Muhammad Ali harnessed long-staple cotton revenues to finance state factories, shipyards, and a conscript army—challenging Ottoman supremacy until European intervention forced tariff reductions.',
    wrongReasons: [
      'Muhammad Ali actively pursued Egyptian autonomy against both Istanbul and European commercial domination.',
      'expanding perennial Nile irrigation for commercial cotton was the financial engine of his modernization drive.',
      'Muhammad Ali famously massacred Mamluk leaders in 1811 to consolidate central power.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'In his 1776 treatise The Wealth of Nations, Adam Smith argued that lifting guild monopolies and mercantilist trade barriers would expand national prosperity. Which economic framework did Smith pioneer?',
    answer: 'Laissez-faire free-market capitalism guided by competition and division of labor.',
    distractors: [
      'State-owned five-year central planning eliminating all private enterprise.',
      'Medieval feudal manorialism banning cash wages and overseas trade.',
      'Absolute bullion hoarding requiring royal licenses for every artisan shop.',
    ],
    rationale: 'Smith critiqued state mercantilist monopolies, contending that self-interested market competition, specialization, and open trade generated wealth far more efficiently than royal trading charters.',
    wrongReasons: [
      'central five-year state planning characterized twentieth-century Soviet communism, not Smith\'s free-market liberalism.',
      'Smith promoted commercial division of labor and wage markets rather than medieval feudal serfdom.',
      'bullion hoarding and royal trade monopolies were the exact mercantilist practices Smith attacked.',
    ],
  },
  {
    unit: 5, topicId: '5.7', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did limited-liability stock corporations and transnational banks (such as HSBC) transform global business organization after 1850?',
    answer: 'They lowered individual investor risk, mobilizing huge capital for railroads, mines, and global trade.',
    distractors: [
      'They required every small shareholder to pay a bankrupt firm\'s entire debt personally.',
      'They restricted corporate investments strictly within one single town parish.',
      'They ended overseas telegraph finance by returning banks strictly to gold barter.',
    ],
    rationale: 'Limited liability capped an investor\'s potential loss at their share purchase, attracting massive public capital into transcontinental railroads, steel trusts, and transnational commercial banks financing Asian and Atlantic trade.',
    wrongReasons: [
      'limited liability specifically protected shareholders from personal liability beyond their invested stock.',
      'transnational banks like HSBC and firms like Unilever operated directly across multiple continents.',
      'modern commercial banks expanded paper credit, foreign exchange bills, and telegraph-linked international finance.',
    ],
  },
  {
    unit: 5, topicId: '5.8', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did reformist labor unions in nineteenth-century Britain and Germany differ from Karl Marx\'s revolutionary socialism?',
    answer: 'Unions bargained for wages and suffrage inside capitalism; Marx urged class revolution.',
    distractors: [
      'Unions opposed factory safety laws while Marx praised aristocratic industrial factory owners.',
      'Both labor unions and Marx demanded returning factory workers to medieval rural serfdom.',
      'Marx founded Britain\'s Conservative Party while unions outlawed all collective strikes.',
    ],
    rationale: 'While Marx and Engels predicted unavoidable class revolution abolishing private capital, mainstream trade unions and social-democratic parties increasingly won ten-hour workdays, child-labor limits, pensions, and expanded male suffrage.',
    wrongReasons: [
      'trade unions campaigned vigorously for factory safety and wage gains, whereas Marx harshly critiqued capitalist owners.',
      'neither unions nor Marx advocated reviving feudal serfdom; both addressed industrial working-class conditions.',
      'Marx was a radical revolutionary theorist outside British party politics, and unions used strikes as core leverage.',
    ],
  },
  {
    unit: 5, topicId: '5.9', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An 1842 British parliamentary testimony describes ten-year-old girls hauling coal carts twelve hours daily while middle-class etiquette manuals praise domestic homemaking ("cult of domesticity"). What industrial social shift does this contrast reveal?',
    answer: 'Sharp class divergence: working-class women and children labored in mines/mills while middle-class women stayed home.',
    distractors: [
      'Industrialization erased all wealth gaps between factory owners and urban coal miners.',
      'Middle-class mothers worked eighteen-hour mine shifts while working-class children attended Oxford.',
      'Factory towns eliminated coal mining completely in favor of rural cottage farming.',
    ],
    rationale: 'Industrial capitalism sharpened class stratification: bourgeois families idealized separate domestic spheres supported by one male salary, while working-class families relied on low-paid female and child labor until factory acts curbed abuses.',
    wrongReasons: [
      'early industrial cities dramatically widened inequality between industrial capitalists and urban wage laborers.',
      'working-class families—not affluent middle-class households—sent children into mines and textile mills.',
      'rapid urbanization pulled millions into coal towns and mills rather than returning them to cottage farms.',
    ],
  },
  {
    unit: 5, topicId: '5.10', practiceId: 'HTS6', cognitiveProcess: 'evaluate', difficulty: 'challenge',
    prompt: 'Which overall judgment best captures continuity and change across global societies between 1750 and 1900?',
    answer: 'Industry and constitutionalism remade power, yet farming and empires still endured widely.',
    distractors: [
      'By 1890 every continent had become 95% urban with zero monarchies or empires remaining.',
      'Industrialization had zero effect on global military balance or European overseas expansion.',
      'Women achieved full equal voting rights in every independent country worldwide by 1848.',
    ],
    rationale: 'Steam power, factories, and Enlightenment revolutions remade Western Europe, the U.S., and Meiji Japan—dramatically shifting global military power—yet most of humanity still farmed rural land under imperial or monarchical rule in 1900.',
    wrongReasons: [
      'outside industrial pockets like Britain, rural agrarian life and major empires remained widespread in 1900.',
      'steam gunboats, rifles, and quinine directly accelerated European imperialism across Africa and Asia.',
      'with rare exceptions like New Zealand (1893), women\'s national suffrage was won mainly during the twentieth century.',
    ],
  },
];

module.exports = { APWH_DEEPENING_U1_U5 };

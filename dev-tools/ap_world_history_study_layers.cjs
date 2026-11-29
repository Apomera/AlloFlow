#!/usr/bin/env node
'use strict';

// Full AP World History: Modern study layers:
// - 9 Quick Reference Cards (1 per unit)
// - 36 Glossary Terms (4 per unit)
// - 6 Misconception Families & 4-stage Remediation Playbooks
// - 9 Unscored SAQ / DBQ / LEQ Written-Response Planning Workshops (100% unique frames/criteria/outlines)
// - Builders for flashcards (27), memoryAids (9), topicDiagnosticRoutes (27),
//   studySessionPlans (11), spacedReviewPlans (9), unitReviewRoutes (9),
//   reviewLadders (3), and practiceForms (3).

const { APWH_UNITS, unitReferences } = require('./ap_world_history_blueprint.cjs');

const WORKSHOP_REVIEW_NOTE = 'Original unscored AP World History: Modern written-response planning workshop with a synthetic historical stimulus. AlloFlow does not score SAQs, DBQs, or LEQs. Not an official College Board prompt, rubric, or score; independent subject-expert, accessibility, and rights review remain pending.';

function buildQuickReferenceCards() {
  const specs = [
    {
      unit: 1,
      title: 'Global Tapestry State Building & Belief Systems (c. 1200-1450)',
      purpose: 'Anchors comparative governance, agrarian engineering, and religious legitimation across Song China, Dar al-Islam, South/Southeast Asia, the Americas, Africa, and Europe.',
      checklist: [
        'Anchor every state to its exact geographic region and chronological window (1200-1450) before ruling out post-1492 anachronisms.',
        'Separate political-military feudalism (king-lord-vassal) from economic manorialism (lord-serf estate) in Western Europe.',
        'Pair Mexica indirect city-state tribute + chinampas against Inca centralized provinces + mit\'a labor + quipu.',
      ],
      formulas: [
        'East Asia: Song Neo-Confucian civil service exams + Champa rice double-cropping + Grand Canal commercialization.',
        'Dar al-Islam: Post-1258 political fragmentation (Seljuks, Mamluks, Delhi) + cultural unity via Arabic, sharia, Sufism, and translation.',
        'Americas & Africa: Mexica tribute/chinampas, Inca mit\'a/quipu/terraces; Mali gold-salt/Timbuktu, Ethiopia Christianity, Swahili/Hausa city-states, Great Zimbabwe.',
        'South/Southeast Asia: Delhi Sultanate jizya + Bhakti/Sufi devotion; Srivijaya/Majapahit strait tolls + Khmer Angkor Wat.',
      ],
      decisionRules: [
        'When a prompt compares Korea, Japan, and Vietnam -> emphasize selective borrowing from China while preserving local social/political structures.',
        'When asked why European serfdom weakened in the late 1300s -> trace Black Death mortality to farm labor shortages and peasant wage leverage.',
        'When comparing rulers across 1200-1450 -> pair shared religious legitimation with differing centralization levels.',
      ],
      cautions: [
        'No New World crops (potatoes, maize) existed in Afro-Eurasia during Unit 1 (1200-1450).',
        'Abbasid collapse in 1258 did not end Islamic science, trade, or cultural connectivity.',
        'Do not confuse Mexica indirect tribute with Inca centralized mit\'a administration.',
      ],
    },
    {
      unit: 2,
      title: 'Networks of Exchange & Connectivity (c. 1200-1450)',
      purpose: 'Compares Silk Roads, Indian Ocean, and Trans-Saharan routes across transport innovations, Pax Mongolica, diasporas, and biological consequences.',
      checklist: [
        'Match transport physics to cargo: overland camels carried compact luxuries; large Indian Ocean hulls moved both bulk staples and spices.',
        'Balance Mongol conquest destruction against Pax Mongolica commercial security, artisan relocation, and khanate differences.',
        'Verify that biological transfers in Unit 2 stay strictly within Afro-Eurasia (Champa rice, bananas, citrus, Black Death).',
      ],
      formulas: [
        'Silk Roads: Caravanserais + flying cash/bills of exchange + Pax Mongolica (Yam/paiza) -> silk, porcelain, spices via Samarkand & Kashgar.',
        'Indian Ocean: Seasonal monsoons + lateen sails + compass/astrolabe + sternpost rudder -> merchant diasporas, Swahili culture, Zheng He (1405-33).',
        'Trans-Saharan: Arabian camels + saddles -> West African gold north for Saharan rock salt, horses, and textiles -> Mali & Songhai wealth.',
        'Mongol Khanates: Yuan (kept distinct from Han), Il-Khanate (converted to Islam in Persia), Golden Horde (indirect Russian tribute).',
      ],
      decisionRules: [
        'When asked why diaspora communities grew around Indian Ocean ports -> cite multi-month waits for seasonal monsoon wind reversals.',
        'When evaluating Zheng He\'s voyages -> identify tributary prestige diplomacy, NOT overseas settler colonization.',
        'When asked for unintended connectivity effects -> link Silk Roads + Black Sea ships directly to the 1340s Black Death.',
      ],
      cautions: [
        'Do not place American silver, potatoes, or smallpox epidemics inside Unit 2.',
        'Indian Ocean trade was NOT ruled by one single land empire before 1450.',
        'Silk Roads merchants rarely hauled bulk grain or timber over long desert distances.',
      ],
    },
    {
      unit: 3,
      title: 'Eurasian Land-Based Empires (c. 1450-1750)',
      purpose: 'Organizes gunpowder expansion, elite-control systems, taxation reforms, and religious policies across Ottoman, Safavid, Mughal, Qing, Russian, Japanese, and French states.',
      checklist: [
        'Distinguish Ottoman Sunni accommodation (millets) from Safavid Twelver Shi\'a enforcement and Akbar vs. Aurangzeb in Mughal India.',
        'Match each elite-control tool to its state: devshirme (Ottoman), sankin-kotai (Tokugawa), Versailles (France), Table of Ranks (Russia), exams/banners (Qing).',
        'Remember Asian land empires (Qing, Mughal) still dominated global population and manufacturing through 1750.',
      ],
      formulas: [
        'Gunpowder Expansion: 1453 Ottoman Constantinople, 1514 Chaldiran, 1526 Mughal Panipat, 1591 Morocco-Songhai Tondibi, 1644 Qing Banners, Cossacks in Siberia.',
        'Revenue Systems: Ottoman iltizam tax farming, Mughal zamindars, Ming Single Whip silver tax, Russian yasak Siberian fur tribute.',
        'Belief Shifts: 1517 Luther Reformation -> Counter-Reformation (Trent/Jesuits) -> 1648 Peace of Westphalia (sovereign states); Guru Nanak Sikhism in Punjab.',
      ],
      decisionRules: [
        'When comparing Versailles and Tokugawa Edo -> cite mandatory noble court attendance draining aristocratic funds and preventing rebellion.',
        'When evaluating Ming Single Whip taxes -> link Chinese silver demand directly to Potosi and Japanese mines.',
        'When analyzing Peter the Great -> pair military/Baltic westernization with TIGHTENED (not abolished) Russian serfdom.',
      ],
      cautions: [
        'Peter the Great did NOT emancipate Russian serfs (emancipation occurred in 1861).',
        'Do not confuse tolerant Mughal Emperor Akbar (repealed jizya) with orthodox Aurangzeb (restored jizya).',
        'The 1648 Peace of Westphalia fractured Catholic imperial unity rather than uniting Europe under one monarch.',
      ],
    },
    {
      unit: 4,
      title: 'Transoceanic Interconnections & Maritime Empires (c. 1450-1750)',
      purpose: 'Synthesizes European maritime technologies, Columbian Exchange transfers, mercantilism, Manila silver, coerced labor, casta hierarchies, and colonial resistance.',
      checklist: [
        'Check Columbian Exchange direction carefully: Disease/horses/cattle/sugar went East->West; potatoes/maize/cassava/tobacco went West->East.',
        'Keep European African presence in 1450-1750 anchored to coastal forts—interior African partition waits until Unit 6 (late 1800s).',
        'Distinguish Spanish-born peninsulares from American-born Spanish creoles and mixed-ancestry mestizos/mulattoes.',
      ],
      formulas: [
        'Maritime Tools: Caravel + Dutch fluyt + volta do mar wind gyres + borrowed compass/astrolabe/lateen sail.',
        'Global Circuits: Potosi/Zacatecas silver -> Acapulco-Manila galleons -> China silk/porcelain; Atlantic Triangular Trade & Middle Passage.',
        'Labor Regimes: Repurposed Andean mit\'a, encomienda/hacienda, indentured servitude, Russian serfdom, lifelong racialized chattel slavery.',
        'Resistance & Syncretism: Maroons (Jamaica, Palmares), Pueblo Revolt (1680), Ana Nzinga, Metacom; Vodun, Santeria, Virgin of Guadalupe.',
      ],
      decisionRules: [
        'When contrasting Portugal in Asia vs. Spain in America -> contrast coastal trading-post cartaz forts against vast inland territorial viceroyalties.',
        'When asked how VOC/EIC mobilized fleets -> emphasize joint-stock limited liability pooling private capital under state charters.',
        'When evaluating 1450-1750 continuity/change -> pair revolutionary oceanic trade with enduring Asian manufacturing and peasant farming.',
      ],
      cautions: [
        'Europe did NOT conquer interior sub-Saharan Africa during 1450-1750.',
        'Chattel slavery was lifelong and hereditary—unlike time-limited European indentured servitude.',
        'Asian merchants remained active major players across the Indian Ocean despite armed European forts.',
      ],
    },
    {
      unit: 5,
      title: 'Enlightenment, Revolutions & Industrialization (c. 1750-1900)',
      purpose: 'Connects Enlightenment natural rights and Atlantic revolutions to British industrial takeoff, Second Industrial Revolution tech, state-led modernization, and labor reform.',
      checklist: [
        'Separate First Industrial Revolution (coal, iron, textiles, Watt steam) from Second Industrial Revolution (Bessemer steel, electricity, oil, chemicals, telegraphs).',
        'Distinguish private capital-led industrialization (Britain, U.S.) from state-sponsored modernization (Meiji Japan, Witte\'s Russia, Muhammad Ali\'s Egypt).',
        'Verify how nationalism acted BOTH to unify (Germany, Italy) and to fracture multiethnic empires (Ottoman, Habsburg).',
      ],
      formulas: [
        'Enlightenment -> Revolutions: Locke/Montesquieu/Rousseau/Wollstonecraft -> U.S. (1776), France (1789), Haiti (1791-1804), Latin America (Bolivar).',
        'Industrial Shift: Agricultural Enclosure + Coal/Waterways -> Centralized Factories -> Free Trade (1846 Corn Laws) + Corporations/HSBC/Gold Standard.',
        'Reactions: Luddites (craft defense), Marx/Engels (proletarian revolution), Unions/Factory Acts/Bismarck insurance (reform within states).',
      ],
      decisionRules: [
        'When asked what set Haiti apart -> cite the only successful mass revolt by enslaved people establishing an independent Black republic.',
        'When comparing Japan vs. Qing/Ottoman reforms -> highlight Meiji abolition of feudalism and rapid state rail/school/military modernization.',
        'When evaluating middle-class "cult of domesticity" -> note working-class women and children still performed paid factory/domestic labor.',
      ],
      cautions: [
        'Adam Smith championed laissez-faire free markets—NOT mercantilist monopolies or Marxist state planning.',
        'Industrial Britain\'s cheap textiles triggered Indian deindustrialization rather than industrializing Indian handlooms.',
        'Atlantic revolutions left women, colonized peoples, and many workers excluded from voting throughout the 1800s.',
      ],
    },
    {
      unit: 6,
      title: 'New Imperialism, Export Economies & Global Migration (c. 1750-1900)',
      purpose: 'Links industrial resource demand and imperial ideologies to African partition, economic imperialism, indigenous resistance, and mass steamship/indentured migrations.',
      checklist: [
        'Separate formal territorial colonies (British Raj, Berlin Africa, Algeria) from informal economic imperialism (China treaty ports, Latin American corporate/rail leverage).',
        'Remember why interior Africa fell rapidly after 1870: quinine + river gunboats + breech-loading/Maxim firepower.',
        'Analyze migration on BOTH ends: home-village women/remittances AND host-country enclaves + racial exclusion laws.',
      ],
      formulas: [
        'Imperial Tools & Ideologies: Social Darwinism + civilizing mission + quinine + Maxim guns -> 1884-85 Berlin Conference (no African delegates).',
        'Resistance Modes: Modernizing army (Menelik II at Adwa 1896), rebellions (1857 India, Zulu), constitutional law (Cherokee), spiritual renewal (Xhosa, Ghost Dance, Maji Maji).',
        'Global Migration (1840-1914): Steamships -> European settlers, Italian golondrinas, Australian convicts, Indian/Chinese indentured labor -> enclaves & 1882 Chinese Exclusion / 1901 White Australia.',
      ],
      decisionRules: [
        'When explaining why Asian indentured migration surged after 1834 -> connect emancipation\'s end of legal slavery to Caribbean/Pacific sugar labor demand.',
        'When interpreting colonial African/Indian rail maps -> note dendritic lines from interior mines directly to coastal export ports.',
        'When evaluating Opium Wars -> highlight Britain reversing its silver deficit via Indian opium and unequal treaty ports.',
      ],
      cautions: [
        'Latin America was politically independent after the 1820s, yet experienced heavy British/U.S. economic imperialism.',
        'Ethiopia (Adwa 1896) and Liberia remained independent during the Scramble for Africa.',
        'Emancipation did not eliminate coerced labor—indentured contracts and colonial rubber quotas replaced legal slavery.',
      ],
    },
    {
      unit: 7,
      title: 'Global Conflict, Depression & Mass Atrocities (c. 1900-present)',
      purpose: 'Traces early-1900s dynastic revolutions, WWI/WWII total war, Great Depression state interventions, interwar anticolonialism, and twentieth-century genocides.',
      checklist: [
        'Connect WWI\'s unresolved legacies (Versailles, Mandates, Shandong) + 1929 Depression directly to Axis aggression and WWII.',
        'Compare state Depression interventions cleanly: democratic New Deal vs. Soviet command Five-Year Plans vs. fascist corporatist rearmament.',
        'Remember Unit 7 mass atrocities encompass the Holocaust alongside the Armenian Genocide, Holodomor, Khmer Rouge, and Rwanda.',
      ],
      formulas: [
        'Dynastic Falls (1910-1923): Mexican Revolution (1917 Const.), Qing fall (1911), Bolshevik USSR (1917), Ataturk\'s secular Turkey (1923).',
        'WWI: MAIN (Militarism, Alliances, Imperialism, Nationalism) -> Total War (rationing, propaganda, colonial troops, women\'s work -> suffrage).',
        'WWII Turning Points: Stalingrad (1942-43), Midway (1942), El Alamein, Normandy (1944) + Allied industrial output -> atomic bombs & Nuremberg/1948 Genocide Convention.',
      ],
      decisionRules: [
        'When asked why China\'s May Fourth Movement (1919) erupted -> cite Versailles giving German Shandong to Japan.',
        'When evaluating Munich (1938) -> link appeasement directly to Hitler\'s emboldened seizure of Czechoslovakia and Poland.',
        'When analyzing WWII\'s global geopolitical outcome -> cite exhausted European empires giving way to U.S.-Soviet Cold War and decolonization.',
      ],
      cautions: [
        'WWI and WWII killed millions across colonial Asia, Africa, and the Pacific—not solely in Europe.',
        'League of Nations Mandates extended British/French control rather than freeing Arab lands in 1919.',
        'Nuremberg rejected "obeying orders" as a legal defense for war crimes and crimes against humanity.',
      ],
    },
    {
      unit: 8,
      title: 'Cold War, Decolonization & Soviet Collapse (c. 1900-present)',
      purpose: 'Integrates bipolar deterrence, proxy conflicts, Maoist communism, negotiated vs. armed decolonization, global resistance movements, and the 1989-1991 end of the Cold War.',
      checklist: [
        'Contrast European tense nuclear deterrence (MAD) with deadly Cold War proxy wars in Korea, Vietnam, Angola, and Afghanistan.',
        'Link settler presence (Algeria) or Cold War stakes (Vietnam) to armed liberation vs. negotiated independence (India, Ghana).',
        'Separate 1989-1991 Soviet political dissolution (glasnost/perestroika) from Deng\'s China (market SEZs + strict CCP control).',
      ],
      formulas: [
        'Cold War Blocs: Containment (Truman Doctrine, Marshall Plan, NATO 1949) vs. Warsaw Pact (1955) vs. Bandung Non-Aligned Movement (1955).',
        'Postcolonial Traumas: 1947 India-Pakistan Partition (>10M refugees, Kashmir); 1948 Israel/Nakba; Nasser Suez nationalization (1956).',
        'Resistance & Collapse: Gandhi/King/Mandela anti-apartheid (1994), 1968 protests, Poland Solidarity -> 1989 Berlin Wall -> 1991 USSR dissolution.',
      ],
      decisionRules: [
        'When comparing Mao vs. classical Marxism -> emphasize Mao\'s mobilization of rural peasants before Great Leap communes and Cultural Revolution.',
        'When asked why postwar former colonial migrants moved to UK/France -> cite shared colonial languages, citizenship links, and European labor shortages.',
        'When explaining 1991 Soviet collapse -> combine economic stagnation, arms/Afghan costs, glasnost/perestroika, and non-intervention in 1989.',
      ],
      cautions: [
        'Bandung Non-Aligned states actively avoided joining either NATO or the Warsaw Pact.',
        'The USSR collapsed internally without a NATO ground invasion.',
        '1991 did not end violent regional wars—ethnic conflict erupted in Yugoslavia, Chechnya, and Rwanda.',
      ],
    },
    {
      unit: 9,
      title: 'Globalization, Rights, Climate & Institutions (c. 1900-present)',
      purpose: 'Synthesizes modern communications/containers, Green Revolution, global health, neoliberal markets, multidirectional culture, anti-globalization protests, and UN/NGO governance.',
      checklist: [
        'Evaluate technology and trade as double-edged: poverty reduction and longevity gains alongside climate warming, pandemics, and inequality.',
        'Recognize cultural globalization as multidirectional (Bollywood, K-pop, anime, reggae, World Cup)—not solely one-way Westernization.',
        'Verify that international bodies (UN, WTO, NGOs) coexist with enduring sovereign nation-states.',
      ],
      formulas: [
        'Tech & Health: Shipping containers + Internet + Green Revolution (high-yield grains/fertilizer) + WHO smallpox eradication (1980) vs. 1918 flu/HIV/COVID-19.',
        'Global Economy: Thatcher/Reagan deregulation + Deng SEZs + EU/NAFTA/ASEAN/WTO -> Asian/Mexican manufacturing & Western knowledge economies.',
        'Rights & Resistance: 1948 UDHR -> caste/voting/anti-apartheid/feminist gains; 1999 WTO Seattle protests, IMF austerity critique, Fair Trade, Paris Climate debates.',
      ],
      decisionRules: [
        'When asked why developing countries debate climate treaties -> cite "common but differentiated responsibilities" (historical Western emissions vs. development needs).',
        'When comparing UN vs. NGOs -> note UN P5 Security Council veto limits vs. independent rapid aid/advocacy by Doctors Without Borders or Amnesty.',
        'When comparing Unit 2 (1200-1450) and Unit 9 -> highlight the enduring link among transport tech, expanded trade, cultural exchange, and pandemics.',
      ],
      cautions: [
        'The Green Revolution was high-input industrial agronomy—not an organic anti-fertilizer movement.',
        'Globalization did NOT abolish the sovereign nation-state or erase wealth inequality.',
        'Antibiotics cure bacterial infections, not viral pandemics like influenza, HIV, or COVID-19.',
      ],
    },
  ];

  return specs.map((spec) => {
    const unit = APWH_UNITS[spec.unit - 1];
    return {
      id: `ap-wh-reference-${String(spec.unit).padStart(2, '0')}`,
      domainId: unit.id,
      domainLabel: unit.shortLabel,
      title: spec.title,
      purpose: spec.purpose,
      checklistLabel: 'Before answering',
      formulasLabel: 'Core timelines, frameworks & comparisons',
      checklist: spec.checklist,
      formulas: spec.formulas,
      decisionRules: spec.decisionRules,
      cautions: spec.cautions,
      originalStudyAid: true,
      officialExamReference: false,
      releaseEligible: false,
    };
  });
}

function buildGlossary(chapters) {
  const rawTerms = [
    // Unit 1
    { unit: 1, sec: 1, term: 'Neo-Confucianism', aliases: ['Song Confucian synthesis'], definition: 'Philosophical synthesis led by Zhu Xi blending Buddhist/Daoist metaphysics with renewed Confucian filial piety, hierarchy, and civil service meritocracy.' },
    { unit: 1, sec: 1, term: 'Dar al-Islam', aliases: ['House of Islam'], definition: 'Cultural and commercial sphere across Afro-Eurasia unified by Islamic law (sharia), Arabic scholarship, madrasas, Sufi brotherhoods, and merchant networks.' },
    { unit: 1, sec: 2, term: 'Mit\'a labor system', aliases: ['Inca mit\'a'], definition: 'Rotational public-service labor obligation used by the Inca Empire to build roads, terraces, and storehouses—later co-opted by Spain for Potosi silver mining.' },
    { unit: 1, sec: 3, term: 'Manorialism', aliases: ['manorial economy'], definition: 'Medieval European rural economic system organizing agricultural production on largely self-sufficient noble estates worked by legally bound peasant serfs.' },
    // Unit 2
    { unit: 2, sec: 1, term: 'Pax Mongolica', aliases: ['Mongol Peace'], definition: 'Era of relative overland security across Eurasia under thirteenth- and fourteenth-century Mongol khanates that revitalized Silk Roads trade and diffusion.' },
    { unit: 2, sec: 1, term: 'Caravanserai', aliases: ['roadside inn'], definition: 'Fortified roadside lodging spaced roughly a day\'s travel apart along Silk Roads and Saharan routes offering water, security, stables, and market exchange.' },
    { unit: 2, sec: 2, term: 'Merchant diaspora community', aliases: ['diasporic enclave'], definition: 'Settlement of foreign traders living in host trade cities (such as Arab/Persian merchants along Swahili coasts) who intermarried and fostered cultural syncretism.' },
    { unit: 2, sec: 3, term: 'Black Death', aliases: ['bubonic plague'], definition: 'Catastrophic mid-fourteenth-century pandemic of Yersinia pestis transmitted along Mongol-era overland and maritime routes, killing 30-50% of Europe\'s population.' },
    // Unit 3
    { unit: 3, sec: 1, term: 'Gunpowder empires', aliases: ['early modern land empires'], definition: 'Large Eurasian land-based empires (Ottoman, Safavid, Mughal, Qing, Russian) that expanded and centralized authority using heavy siege artillery and musket infantry.' },
    { unit: 3, sec: 2, term: 'Devshirme', aliases: ['Janissary levy'], definition: 'Ottoman imperial levy recruiting Christian Balkan boys for conversion and palace education to serve as salaried administrators and elite Janissary soldiers.' },
    { unit: 3, sec: 2, term: 'Sankin-kotai', aliases: ['alternate attendance'], definition: 'Tokugawa shogunate policy forcing Japanese daimyo to reside in Edo every other year while leaving families behind, draining noble budgets and curbing rebellion.' },
    { unit: 3, sec: 3, term: 'Peace of Westphalia (1648)', aliases: ['Treaty of Westphalia'], definition: 'Treaty ending Europe\'s Thirty Years\' War that affirmed territorial state sovereignty and allowed German rulers to choose their realm\'s Christian confession.' },
    // Unit 4
    { unit: 4, sec: 1, term: 'Columbian Exchange', aliases: ['transatlantic biological exchange'], definition: 'Sustained post-1492 transfer of crops, livestock, human populations, and pathogens between the previously isolated Americas and Afro-Eurasia.' },
    { unit: 4, sec: 2, term: 'Mercantilism', aliases: ['bullionist trade policy'], definition: 'Early modern European economic policy aiming to hoard gold/silver bullion by maximizing exports, enforcing exclusive colonial trade, and limiting colonial manufacturing.' },
    { unit: 4, sec: 2, term: 'Chattel slavery', aliases: ['Atlantic plantation slavery'], definition: 'Lifelong, hereditary, racially codified bondage defining enslaved Africans and their descendants as buyable legal property powering American plantations.' },
    { unit: 4, sec: 3, term: 'Casta system', aliases: ['Spanish colonial hierarchy'], definition: 'Ancestry- and birthplace-based social hierarchy in colonial Spanish America ranking Iberian peninsulares above creoles, mestizos, mulattoes, indigenous, and African peoples.' },
    // Unit 5
    { unit: 5, sec: 1, term: 'Haitian Revolution (1791-1804)', aliases: ['Saint-Domingue revolt'], definition: 'The only successful mass uprising by enslaved people in world history, defeating European armies to abolish slavery and establish the independent republic of Haiti.' },
    { unit: 5, sec: 2, term: 'Meiji Restoration (1868)', aliases: ['Japanese defensive modernization'], definition: 'State-directed Japanese reform program abolishing feudal domains, building railways, zaibatsu factories, universal schools, and a modern military to preserve sovereignty.' },
    { unit: 5, sec: 2, term: 'Bessemer process', aliases: ['mass steelmaking'], definition: '1856 metallurgical breakthrough blasting air through molten pig iron to produce strong, inexpensive steel powering Second Industrial Revolution rails, bridges, and ships.' },
    { unit: 5, sec: 3, term: 'Cult of domesticity', aliases: ['separate spheres ideal'], definition: 'Nineteenth-century middle-class Western gender ideology portraying women primarily as moral homemakers even as working-class women labored in factories and service.' },
    // Unit 6
    { unit: 6, sec: 1, term: 'Social Darwinism', aliases: ['pseudoscientific imperialism'], definition: 'Misapplication of biological evolution ("survival of the fittest") to human societies used by nineteenth-century imperialists to rationalize territorial conquest.' },
    { unit: 6, sec: 1, term: 'Berlin Conference (1884-1885)', aliases: ['Scramble for Africa summit'], definition: 'Diplomatic summit of European powers setting rules to partition Africa with no African representation, drawing arbitrary borders across ethnic communities.' },
    { unit: 6, sec: 2, term: 'Economic imperialism', aliases: ['informal empire'], definition: 'Asymmetric foreign commercial dominance exercised over formally sovereign states through unequal treaties, treaty ports, debt, or corporate export monopolies.' },
    { unit: 6, sec: 3, term: 'Ethnic enclave', aliases: ['migrant neighborhood'], definition: 'Urban neighborhood formed by international migrants (such as Chinatowns or Little Italies) supplying mutual aid, language networks, press, and cultural continuity.' },
    // Unit 7
    { unit: 7, sec: 1, term: 'Total war', aliases: ['industrialized mass warfare'], definition: 'Modern warfare mobilizing entire civilian economies, factories, rationing, propaganda, conscription, and colonial empires while erasing combatant-civilian boundaries.' },
    { unit: 7, sec: 2, term: 'League Mandate System', aliases: ['interwar mandates'], definition: 'Post-WWI arrangement placing former Ottoman Arab provinces and German colonies under British and French tutelage rather than granting immediate independence.' },
    { unit: 7, sec: 2, term: 'Appeasement', aliases: ['Munich policy'], definition: 'Interwar British and French diplomatic strategy of conceding territory (such as Czechoslovakia\'s Sudetenland in 1938) to Nazi Germany in a failed bid to avoid war.' },
    { unit: 7, sec: 3, term: 'Holocaust (Shoah)', aliases: ['Final Solution'], definition: 'Nazi Germany\'s state-organized, industrialized genocide murdering six million European Jews alongside Roma, disabled people, Soviet POWs, and political dissidents.' },
    // Unit 8
    { unit: 8, sec: 1, term: 'Containment', aliases: ['Cold War strategy'], definition: 'Post-1945 U.S. foreign policy seeking to check Soviet communist expansion through alliances (NATO), economic aid (Marshall Plan), deterrence, and regional interventions.' },
    { unit: 8, sec: 1, term: 'Non-Aligned Movement', aliases: ['Bandung coalition'], definition: 'Coalition of newly independent Asian, African, and Latin American states launched after the 1955 Bandung Conference refusing subordination to either Cold War superpower.' },
    { unit: 8, sec: 2, term: 'Partition of India (1947)', aliases: ['South Asian Partition'], definition: 'British withdrawal dividing colonial India into India and Pakistan, triggering >10 million refugees, mass communal violence, and enduring Kashmir conflict.' },
    { unit: 8, sec: 3, term: 'Glasnost and perestroika', aliases: ['Gorbachev reforms'], definition: 'Late-1980s Soviet reforms introducing political openness (glasnost) and economic restructuring (perestroika) that inadvertently accelerated nationalist collapse of the USSR.' },
    // Unit 9
    { unit: 9, sec: 1, term: 'Green Revolution', aliases: ['high-yield agronomy'], definition: 'Mid-twentieth-century agricultural movement combining dwarf hybrid grains, synthetic fertilizers, and irrigation to avert famine in Asia and Latin America with ecological trade-offs.' },
    { unit: 9, sec: 2, term: 'Special Economic Zones (SEZs)', aliases: ['Deng Xiaoping market zones'], definition: 'Designated Chinese coastal districts opened after 1978 to foreign direct investment, market incentives, and export manufacturing under continued CCP political rule.' },
    { unit: 9, sec: 2, term: 'Glocalization', aliases: ['localized global branding'], definition: 'Adaptation of global products, media, or retail chains to fit local cultural tastes, languages, and religious customs while participating in global markets.' },
    { unit: 9, sec: 3, term: 'Non-governmental organization (NGO)', aliases: ['transnational civil society'], definition: 'Independent civilian organization (such as Doctors Without Borders or Amnesty International) delivering cross-border humanitarian relief, rights monitoring, and advocacy.' },
  ];

  return rawTerms.map((entry, idx) => {
    const chapter = chapters[entry.unit - 1];
    const section = chapter.sections[entry.sec - 1];
    return {
      id: `ap-wh-gloss-${String(idx + 1).padStart(2, '0')}`,
      term: entry.term,
      definition: entry.definition,
      aliases: entry.aliases,
      chapterIds: [chapter.id],
      domainIds: [chapter.domainId],
      linkage: {
        occurrences: [
          {
            chapterId: chapter.id,
            chapterTitle: chapter.title,
            domainId: chapter.domainId,
            domain: chapter.title,
            sectionId: section.id,
            sectionHeading: section.heading,
            occurrences: 1,
          },
        ],
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      references: unitReferences(entry.unit),
    };
  });
}

function buildMisconceptions(items) {
  const byUnit = (unitNums) => items.filter((item) => unitNums.includes(Number(item.id.match(/-u(\d+)-/)[1]))).slice(0, 12).map((item) => item.id);

  const specs = [
    {
      slug: 'pre-post-1492-anachronism',
      label: 'Pre-1492 vs. Post-1492 Biological & Silver Anachronisms',
      description: 'Learners place American crops (potatoes, maize), Potosi silver, or European horses into Unit 1-2 (1200-1450) networks, or confuse Afro-Eurasian transfers (Champa rice, bananas, Black Death) with the Columbian Exchange.',
      remediationMove: 'Check the date ceiling first: before 1492 = Afro-Eurasia only (Champa rice, bananas, citrus, plague); after 1492 = hemispheric Columbian Exchange (smallpox west; potatoes/maize/silver east).',
      title: 'Eliminating 1492 Chronological Boundary Errors in Trade & Ecology',
      recognitionCue: 'You picked an option putting potatoes in Song China, horses in pre-contact Aztec farming, or smallpox in 1340s Europe.',
      repairQuestion: 'Did this crop, metal, or pathogen cross the Atlantic/Pacific BEFORE or AFTER 1492?',
      units: [1, 2, 4],
    },
    {
      slug: 'european-dominance-too-early',
      label: 'Assuming European Global Dominance Before 1750',
      description: 'Learners overstate European power in 1450-1750—assuming Europeans colonized interior Africa, conquered Ming/Qing China, or outproduced Mughal India before the Industrial Revolution.',
      remediationMove: 'Anchor global power by era: 1450-1750 = European coastal forts in Africa/Asia while Qing/Mughal led manufacturing; 1800-1914 = Industrial Great Divergence enabled interior African conquest and China treaty ports.',
      title: 'Distinguishing Early Modern Maritime Footholds from Nineteenth-Century Industrial Empire',
      recognitionCue: 'You chose an option claiming Europe conquered interior Africa in 1600 or outproduced Chinese/Indian textiles in 1650.',
      repairQuestion: 'Is the prompt set in 1450-1750 (pre-industrial maritime forts) or 1750-1900 (industrial gunboats, quinine, and factories)?',
      units: [3, 4, 5, 6],
    },
    {
      slug: 'mercantilism-vs-free-trade',
      label: 'Confusing Mercantilism, Laissez-Faire Capitalism, and Socialism',
      description: 'Learners mix up early modern bullionist mercantilism (tariffs, royal colonial monopolies) with nineteenth-century Adam Smith laissez-faire free trade or Marxist collective ownership.',
      remediationMove: 'Match economic system to state role: Mercantilism = state tariffs & colonial monopolies (1500-1750); Laissez-Faire = minimal tariffs & private corporations (1800s); Marxism = abolition of private productive property.',
      title: 'Separating Economic Ideologies Across Early Modern and Industrial Eras',
      recognitionCue: 'You attributed free trade to mercantilist monarchs or attributed state-owned five-year plans to Adam Smith.',
      repairQuestion: 'Does this economic system want royal trade monopolies, unregulated private markets, reformist laws, or collective ownership?',
      units: [4, 5, 9],
    },
    {
      slug: 'direct-vs-economic-imperialism',
      label: 'Direct Territorial Colonization vs. Informal Economic Imperialism',
      description: 'Learners assume Qing China and Latin American republics were formal European settler colonies during the 1800s, missing how unequal treaties, spheres of influence, and foreign corporations exercised informal control.',
      remediationMove: 'Check formal sovereignty: British Raj, Berlin Africa, and Java = direct colonies; Qing China (treaty ports) and independent Latin America (rail bonds, United Fruit) = informal economic imperialism.',
      title: 'Distinguishing Formal Colonial Annexation from Informal Economic Leverage',
      recognitionCue: 'You selected an answer saying Britain annexed all of China directly or Spain reconquered South America in 1880.',
      repairQuestion: 'Did the local government retain formal sovereign borders while losing tariff, rail, or export control to foreign powers?',
      units: [6],
    },
    {
      slug: 'decolonization-cold-war-agency',
      label: 'Uniform Decolonization & Passive Global South Stereotypes',
      description: 'Learners treat decolonization as uniformly peaceful or assume newly independent Asian and African states passively obeyed Washington or Moscow during the Cold War.',
      remediationMove: 'Test two axes: settler/strategic stakes (negotiated India/Ghana vs. armed Algeria/Vietnam) and Non-Aligned agency (Bandung 1955, Nasser\'s Suez diplomacy).',
      title: 'Recognizing Varied Decolonization Pathways and Non-Aligned Agency',
      recognitionCue: 'You picked an option saying all colonies gained peaceful freedom in 1945 or that Bandung nations joined NATO/Warsaw Pact.',
      repairQuestion: 'Did large European settler populations or Cold War stakes trigger armed war, and how did local leaders assert independent agency?',
      units: [7, 8],
    },
    {
      slug: 'one-way-globalization-and-green-rev',
      label: 'One-Way Cultural Westernization & Misreading the Green Revolution',
      description: 'Learners assume cultural globalization only exports U.S. media outward, claim globalization abolished nation-states, or mistake the industrial Green Revolution for organic eco-farming.',
      remediationMove: 'Verify three Unit 9 anchors: Culture flows multidirectionally (Bollywood, K-pop, anime); Nation-states remain sovereign; Green Revolution = hybrid high-yield seeds + synthetic fertilizers + irrigation.',
      title: 'Refining Causation and Nuance in Contemporary Globalization',
      recognitionCue: 'You chose an option claiming Hollywood erased Asian cinema, nation-states vanished by 2000, or the Green Revolution banned synthetic fertilizers.',
      repairQuestion: 'What counter-flow, continuity, or unintended trade-off complicates the simple headline about globalization?',
      units: [9],
    },
  ];

  const misconceptionFamilies = specs.map((spec) => ({
    id: `ap-wh-mf-${spec.slug}`,
    label: spec.label,
    description: spec.description,
    remediationMove: spec.remediationMove,
    remediationPlaybookId: `ap-wh-pb-${spec.slug}`,
    itemIds: byUnit(spec.units),
  }));

  const misconceptionRemediationPlaybooks = specs.map((spec) => ({
    id: `ap-wh-pb-${spec.slug}`,
    familyId: `ap-wh-mf-${spec.slug}`,
    familyLabel: spec.label,
    title: spec.title,
    recognitionCue: spec.recognitionCue,
    repairQuestion: spec.repairQuestion,
    stages: [
      {
        order: 1,
        id: 'recognize',
        label: 'Recognize',
        instruction: `Re-read the missed item and underline the exact chronological period, region, and historical claim behind "${spec.label}".`,
        requiredOutput: 'A short note naming the chronological or geographic clue that disqualified the tempting distractor.',
      },
      {
        order: 2,
        id: 'repair',
        label: 'Repair',
        instruction: spec.remediationMove,
        requiredOutput: 'A two-column chart contrasting the confused eras, regions, or historical systems with one concrete example in each.',
      },
      {
        order: 3,
        id: 'practice',
        label: 'Targeted practice',
        instruction: 'Compare two related AP World items from adjacent units and explain why one historical reasoning process (Comparison, Causation, or CCOT) governs each.',
        requiredOutput: 'Two brief written justifications naming the winning evidence and rejecting all three distractors.',
      },
      {
        order: 4,
        id: 'retry',
        label: 'Retry & transfer',
        instruction: 'Re-attempt the missed item and answer a fresh item in the same historical theme without notes.',
        requiredOutput: 'Correct answers on both items backed by a one-sentence chronological verification check.',
      },
    ],
    status: 'internal-remediation-playbook',
    reviewStatus: 'source-reviewed-editorial-pass',
    releaseEligible: false,
  }));

  return { misconceptionFamilies, misconceptionRemediationPlaybooks };
}

function buildApwhWorkshops() {
  const specs = [
    {
      unit: 1, topicIds: ['1.1', '1.4', '1.7'], taskType: 'SAQ Workshop: Cross-Regional State Building',
      title: 'Compare Song China and Inca Empire governance strategies (c. 1200-1450)',
      prompt: 'Plan a three-part Short-Answer Question (SAQ) comparing how Song China and the Inca Empire organized administration, mobilized labor or revenue, and adapted their environments. Planning exercise only; not an official AP prompt or rubric.',
      stimulus: 'Original synthetic historical synthesis: Between 1200 and 1450, two widely separated states—Song China in East Asia and the Inca Empire in the South American Andes—sustained dense populations and centralized political authority without any direct diplomatic or commercial contact. Both engineered specialized agricultural systems and maintained structured administrative records to manage diverse provinces.',
      taskParts: [
        'Identify ONE specific similarity in how Song China and the Inca Empire organized administrative record keeping or agricultural engineering to support central rule.',
        'Explain ONE major difference in how Song China recruited officials compared with how the Inca Empire mobilized labor and provincial administration.',
        'Explain ONE way religious or philosophical traditions legitimized rulers in either Song China OR the Inca Empire between 1200 and 1450.',
      ],
      planningFrame: [
        { label: 'Identify (Part A)', guidance: 'Name one shared pattern explicitly (e.g., intensive state-supported agriculture: Champa rice/Grand Canal vs. Andean terraces/qullqa storehouses).' },
        { label: 'Contrast (Part B)', guidance: 'Contrast Song meritocratic Neo-Confucian civil service exams with Inca provincial governors and rotational mit\'a labor recorded on quipu.' },
        { label: 'Legitimize (Part C)', guidance: 'Connect Neo-Confucian filial hierarchy/Mandate of Heaven OR Inca Sun-deity (Inti) royal rituals directly to political obedience.' },
        { label: 'Chronology Check', guidance: 'Verify every example falls within c. 1200-1450 with zero post-1492 Spanish colonial anachronisms.' },
      ],
      successCriteria: [
        'Part A names a concrete, accurate similarity supported by specific Song and Inca examples.',
        'Part B clearly distinguishes Song Confucian examination recruitment from Inca mit\'a labor and quipu bureaucracy.',
        'Part C explicitly explains HOW belief systems reinforced political legitimacy rather than merely naming a religion.',
        'All named institutions stay strictly accurate to pre-1450 East Asia and the Andes.',
      ],
      commonPitfalls: [
        'Confusing Inca mit\'a/quipu administration with Mexica (Aztec) indirect tribute and chinampas.',
        'Listing European horses, potatoes in China, or Spanish silver mining prior to 1492.',
        'Stating a similarity without naming concrete evidence for BOTH Song China and the Inca.',
        'Merely naming "Confucianism" without explaining how filial loyalty or exams stabilized imperial rule.',
      ],
      sampleOutline: [
        'Part A: Both engineered intensive agriculture and logistics—Song Champa rice/Grand Canal and Inca mountain terraces/Qhapaq Nan roads—to feed urban centers.',
        'Part B: Song rulers staffed ministries via competitive written Neo-Confucian exams, whereas Inca rulers lacked an alphabet and mobilized rotational mit\'a labor tracked on knotted quipu.',
        'Part C: Neo-Confucianism taught hierarchical social harmony and obedience to righteous rulers holding the Mandate of Heaven, reinforcing scholar-gentry loyalty.',
      ],
    },
    {
      unit: 2, topicIds: ['2.2', '2.3', '2.6'], taskType: 'LEQ Workshop: Causation in Networks of Exchange',
      title: 'Evaluate the extent to which Pax Mongolica transformed Afro-Eurasian exchange (1200-1450)',
      prompt: 'Plan a Long Essay Question (LEQ) thesis, contextualization, and evidence outline evaluating how Mongol rule transformed Afro-Eurasian commercial, technological, and biological exchange relative to maritime networks. Planning exercise only.',
      stimulus: 'Original synthetic prompt framing: Historians debate whether the rise of the Mongol Empire in the thirteenth century was the primary driver of Afro-Eurasian integration between 1200 and 1450, or whether independent Indian Ocean and trans-Saharan commercial developments played an equally decisive role.',
      taskParts: [
        'Draft a 2-3 sentence contextualization paragraph situating Mongol expansion within pre-1200 Afro-Eurasian trade and political fragmentation.',
        'Write a defensible, nuanced thesis statement establishing a clear line of reasoning weighing Mongol overland impact against maritime Indian Ocean growth.',
        'Outline two body paragraphs using at least four specific historical examples (e.g., Yam/paiza, artisan relocation, Black Death, monsoon dhows/Swahili diasporas).',
      ],
      planningFrame: [
        { label: 'Context', guidance: 'Connect pre-1200 Abbasid/Song commercial vitality and nomadic steppe rivalries to the rise of Genghis Khan.' },
        { label: 'Thesis', guidance: 'Claim Mongol rule greatly accelerated overland Silk Roads trade and diffusion, while Indian Ocean monsoons independently drove massive bulk sea trade.' },
        { label: 'Overland Evidence', guidance: 'Cite Pax Mongolica paiza passports, Yam relays, relocated Persian/Chinese specialists, and unintended Black Death transmission.' },
        { label: 'Complexity Nuance', guidance: 'Qualify the argument by comparing thriving autonomous Indian Ocean ports (Kilwa, Malacca, Calicut) outside direct Mongol control.' },
      ],
      successCriteria: [
        'Contextualization sets broader regional background clearly before 1200 without simply repeating the prompt.',
        'Thesis takes a clear evaluative stance with an explicit line of reasoning ("to a great extent overland, yet...").',
        'Specific named evidence supports both positive commercial/tech diffusion and destructive conquest/plague effects.',
        'Complexity counterbalances overland Pax Mongolica against maritime Indian Ocean and trans-Saharan autonomy.',
      ],
      commonPitfalls: [
        'Writing a vague thesis like "The Mongols had both good and bad effects" without an evaluative line of reasoning.',
        'Portraying the Mongols solely as ruthless destroyers while omitting paiza, Yam relays, and scientific exchange.',
        'Crediting the Mongols with inventing Indian Ocean monsoon navigation or trans-Saharan camel caravans.',
        'Including post-1492 Columbian Exchange crops inside a 1200-1450 essay.',
      ],
      sampleOutline: [
        'Context: Before 1200, Song commercialization and Dar al-Islam expanded trade, yet fragmented steppe borders made overland caravans perilous.',
        'Thesis: Although Mongol unification dramatically revitalized overland Silk Roads security, technological diffusion, and disease transmission, independent Indian Ocean maritime networks remained equally vital engines of Afro-Eurasian integration.',
        'Evidence: Body 1 (Pax Mongolica paiza/Yam, artisan transfers, Caffa-to-Europe Black Death); Body 2 (Monsoon dhows, Swahili/Malacca merchant diasporas, and trans-Saharan gold-salt Mali outside Mongol borders).',
      ],
    },
    {
      unit: 3, topicIds: ['3.1', '3.2', '3.3'], taskType: 'SAQ Workshop: Imperial Legitimacy & Administration',
      title: 'Analyze elite control and religious policy in Ottoman and Mughal empires (1450-1750)',
      prompt: 'Plan an SAQ comparing how early modern Islamic land-based empires managed aristocratic power and religious diversity across multiethnic frontiers. Planning exercise only.',
      stimulus: 'Original synthetic comparative note: Between 1450 and 1750, both Ottoman sultans ruling diverse Balkan and Middle Eastern populations and Mughal emperors ruling a Hindu-majority Indian subcontinent faced the recurring challenge of securing provincial tax revenue and political loyalty without triggering regional rebellions.',
      taskParts: [
        'Describe ONE institutional method Ottoman sultans used to build a loyal military or administrative corps independent of hereditary Turkish nobles.',
        'Explain ONE way Mughal Emperor Akbar\'s religious policies promoted political stability across northern India.',
        'Explain ONE reason political or religious tensions increased in the Mughal Empire under Emperor Aurangzeb OR in the Ottoman-Safavid borderlands.',
      ],
      planningFrame: [
        { label: 'Ottoman Staffing', guidance: 'Describe the devshirme levy recruiting Balkan Christian boys as salaried palace officials and Janissary musketeers.' },
        { label: 'Akbar\'s Policy', guidance: 'Link repeal of the jizya, sulh-i-kul interfaith dialogue, and Rajput military/marriage alliances directly to imperial stability.' },
        { label: 'Rising Tensions', guidance: 'Connect Aurangzeb\'s reinstated jizya and Deccan wars to Maratha/Sikh resistance OR Safavid Shi\'ism to Chaldiran rivalry.' },
        { label: 'Precision Check', guidance: 'Keep Ottoman (Sunni, Anatolia/Balkans), Safavid (Shi\'a, Persia), and Mughal (India) details strictly separate.' },
      ],
      successCriteria: [
        'Accurately explains how devshirme and Janissaries reduced reliance on hereditary Anatolian cavalry elites.',
        'Links Akbar\'s specific religious accommodation measures (jizya repeal, Rajput integration) to political loyalty.',
        'Traces a clear causal chain showing why Aurangzeb\'s orthodoxy or Safavid sectarian enforcement heightened conflict.',
        'Maintains sharp geographic and sectarian accuracy across Ottoman, Safavid, and Mughal realms.',
      ],
      commonPitfalls: [
        'Confusing the Ottoman millet system (communal autonomy) with the devshirme levy (youth recruitment).',
        'Mixing up Safavid Twelver Shi\'a Persia with Sunni Ottoman Anatolia.',
        'Claiming Akbar converted the Mughal Empire to Hinduism or abolished Islam.',
        'Omitting causal explanation of WHY an institution increased or decreased stability.',
      ],
      sampleOutline: [
        'Part A: The Ottoman devshirme recruited Christian Balkan youths, educating them in palace schools to form loyal salaried Janissary musketeers and viziers owing allegiance solely to the sultan.',
        'Part B: Akbar abolished the jizya tax on non-Muslims and married Rajput princesses, winning Hindu elite participation in Mughal military and provincial governance.',
        'Part C: Aurangzeb reinstated the jizya, restricted Hindu temple patronage, and waged costly Deccan wars, provoking fierce Maratha and Sikh uprisings that drained the treasury.',
      ],
    },
    {
      unit: 4, topicIds: ['4.3', '4.4', '4.5'], taskType: 'DBQ Workshop: Sourcing the Global Silver Trade',
      title: 'Practice HAPP sourcing on early modern global silver circuits (1550-1700)',
      prompt: 'Plan a Document-Based Question (DBQ) sourcing and argument outline analyzing how American silver transformed economies and societies in Ming China, Spain, and Andean South America. Planning exercise only.',
      stimulus: 'Original synthetic document set summary: (Doc 1) A 1585 Spanish royal treasury officer in Potosi urges expansion of indigenous mit\'a mining quotas to finance Habsburg armies in Europe; (Doc 2) A 1590s Ming county magistrate complains that rural peasants must sell grain cheaply to acquire scarce silver coins required under Single Whip taxes; (Doc 3) A 1620 Manila merchant log records Mexican silver bars exchanged directly for Chinese silk bolts bound for Acapulco.',
      taskParts: [
        'Write a DBQ thesis explaining how global silver flows simultaneously integrated world markets and created severe social or fiscal strains in producing and receiving regions.',
        'Apply HAPP sourcing (Historical situation, Audience, Purpose, or Point of View) to BOTH Doc 1 (Spanish officer) and Doc 2 (Ming magistrate).',
        'Identify ONE piece of outside historical evidence beyond the three documents that strengthens the argument (such as Spanish Price Revolution inflation or Japanese silver mines).',
      ],
      planningFrame: [
        { label: 'DBQ Thesis', guidance: 'Connect trans-Pacific/Atlantic silver integration (Manila galleons, Ming taxes) directly to coerced Andean labor and fiscal instability.' },
        { label: 'Source Doc 1', guidance: 'Analyze the Spanish officer\'s purpose/POV: maximizing imperial bullion for European wars while minimizing indigenous mining suffering.' },
        { label: 'Source Doc 2', guidance: 'Analyze the Ming magistrate\'s historical situation/POV: witnessing rural peasant vulnerability after the Single Whip silver tax mandate.' },
        { label: 'Outside Evidence', guidance: 'Bring in concrete outside evidence like Spanish Price Revolution inflation/bankruptcies or Potosi mercury amalgamation.' },
      ],
      successCriteria: [
        'Thesis integrates economic connectivity with specific regional social/fiscal consequences.',
        'HAPP sourcing explains HOW each author\'s role or situation shapes what they emphasize or omit—not merely summarizing the text.',
        'Outside evidence adds new specific historical facts not stated in Docs 1-3 and ties directly to the thesis.',
        'Documents are grouped analytically rather than listed mechanically one by one.',
      ],
      commonPitfalls: [
        'Summarizing what Doc 1 says without explaining why the Spanish officer\'s imperial job biases his view of mit\'a labor.',
        'Forgetting to connect Ming China\'s Single Whip reform to global silver demand.',
        'Claiming silver stayed solely inside Europe instead of flowing massively to China via Manila and the Indian Ocean.',
        'Name-dropping outside evidence ("Price Revolution") without explaining how excess silver inflated Spanish prices.',
      ],
      sampleOutline: [
        'Thesis: Between 1550 and 1700, American silver forged the first truly global trade circuit linking Potosi, Manila, and Ming China, yet imposed devastating coerced mining on Andeans while exposing both Spain and China to severe monetary strain.',
        'Sourcing: Doc 1\'s royal official prioritizes Habsburg war finance (purpose), rationalizing harsh mit\'a drafts; Doc 2\'s Ming magistrate views Single Whip taxation from rural administration (POV), highlighting peasant cash vulnerability.',
        'Outside Evidence: Floods of Potosi silver fueled Spain\'s Price Revolution inflation and repeated royal defaults despite massive bullion imports.',
      ],
    },
    {
      unit: 5, topicIds: ['5.3', '5.6', '5.8'], taskType: 'LEQ Workshop: Comparing Industrialization Pathways',
      title: 'Compare British private industrialization with Meiji Japanese state modernization (1750-1900)',
      prompt: 'Plan a comparative LEQ outline examining similarities and differences in how Great Britain and Meiji Japan industrialized between 1750 and 1900. Planning exercise only.',
      stimulus: 'Original synthetic comparative prompt: During the eighteenth and nineteenth centuries, Great Britain pioneered private capital-led industrialization whereas Meiji Japan rapidly transformed an agrarian feudal realm into an industrial military power after 1868.',
      taskParts: [
        'Write a contextualization statement linking Western industrial military pressure (such as the Opium Wars and Commodore Perry) to Meiji Japan\'s urgency.',
        'Draft a comparative thesis naming ONE major similarity and ONE major difference between British and Meiji Japanese industrialization.',
        'Supply specific supporting evidence for both Britain (coal/enclosure/Watt steam/private mills) and Japan (abolished domains/state railways/zaibatsu/Iwakura Mission).',
      ],
      planningFrame: [
        { label: 'Context', guidance: 'Situate Meiji 1868 reforms inside Britain\'s Great Divergence, China\'s Opium War defeat, and Perry\'s 1853 gunboat diplomacy.' },
        { label: 'Thesis', guidance: 'Contrast Britain\'s gradual private-capital takeoff with Japan\'s rapid defensive state-directed modernization while noting shared textile exports and rail infrastructure.' },
        { label: 'Similarity Proof', guidance: 'Cite mechanized textile mills (relying heavily on young female workers), coal-powered railways, and overseas resource drives in both states.' },
        { label: 'Difference Proof', guidance: 'Contrast Britain\'s abundant domestic coal/enclosure and bottom-up private investors with Meiji state-built factories later sold to zaibatsu.' },
      ],
      successCriteria: [
        'Context accurately links global Western industrial pressure to Japan\'s 1868 turning point.',
        'Thesis makes a direct, balanced comparative claim addressing both similarity and difference.',
        'Evidence includes specific named British and Meiji institutions rather than generic "machines and factories."',
        'Comparison analyzes WHY their pathways differed (resource endowment and external imperial threat).',
      ],
      commonPitfalls: [
        'Claiming Japan industrialized before Britain or without studying Western engineering.',
        'Treating British and Japanese industrialization as identical while ignoring state sponsorship in Meiji Japan.',
        'Forgetting that young rural women formed a huge share of early mechanized silk/cotton mill labor in BOTH Britain and Japan.',
        'Confusing Tokugawa isolation with Meiji modernization.',
      ],
      sampleOutline: [
        'Context: Britain\'s post-1750 coal-and-steam revolution created an industrial-military gap exposed when Britain defeated Qing China (1842) and Perry opened Japan (1853).',
        'Thesis: While both Britain and Meiji Japan built mechanized textile industries, railways, and urban workforces, Britain industrialized gradually via private capital and domestic coal whereas Meiji Japan used urgent state planning to preserve sovereignty.',
        'Evidence: Britain (Enclosure Acts, Watt steam, private Lancashire mills, free trade); Japan (abolition of daimyo domains, state railways/schools, Iwakura Mission, zaibatsu conglomerates, silk/cotton exports).',
      ],
    },
    {
      unit: 6, topicIds: ['6.1', '6.3', '6.7'], taskType: 'DBQ Workshop: Indigenous Resistance & Migration Backlash',
      title: 'Analyze imperial ideology, indigenous agency, and racial exclusion (1850-1905)',
      prompt: 'Plan a DBQ analysis connecting European imperial rationales to indigenous resistance and host-country backlash against global migrants in the late nineteenth century. Planning exercise only.',
      stimulus: 'Original synthetic document set summary: (Doc 1) An 1885 European colonial editorial invokes Social Darwinism to celebrate the Berlin Conference\'s partition of Africa; (Doc 2) An 1895 proclamation by Ethiopian Emperor Menelik II calls on regional leaders to unite with modern rifles against Italian invasion; (Doc 3) An 1882 U.S. labor petition demands banning Chinese railway and mining workers under racial exclusion.',
      taskParts: [
        'Formulate an analytical thesis showing how racialized nineteenth-century ideologies justified BOTH overseas imperial conquest and domestic immigration exclusion, while provoking active resistance.',
        'Explain how the intended audience and purpose of Doc 1 (European editorial) contrast with Doc 2 (Menelik II\'s proclamation).',
        'Connect Doc 3 (1882 U.S. petition) to ONE additional global example of nineteenth-century migration or exclusion (such as White Australia 1901 or Caribbean Indian indentured labor).',
      ],
      planningFrame: [
        { label: 'Thesis', guidance: 'Link racial hierarchies (Social Darwinism/exclusion) across empire and labor markets while highlighting organized Ethiopian and migrant agency.' },
        { label: 'Contrast Sourcing', guidance: 'Contrast Doc 1\'s metropolitan audience (justifying colonial budgets/prestige) with Doc 2\'s Ethiopian regional audience (mobilizing sovereign defense).' },
        { label: 'Global Link', guidance: 'Pair the 1882 U.S. Chinese Exclusion Act with Australia\'s 1901 White Australia Policy or migrant mutual-aid Chinatowns.' },
        { label: 'Corroboration', guidance: 'Explain how industrial steamships and labor demand tied colonial extraction directly to global migration backlash.' },
      ],
      successCriteria: [
        'Thesis unifies imperial conquest, indigenous resistance, and migration exclusion under one clear line of reasoning.',
        'Sourcing explicitly contrasts audience and persuasive purpose across Doc 1 and Doc 2.',
        'Additional global evidence (White Australia, ethnic enclaves, or indentured sugar migration) directly corroborates the argument.',
        'Avoids treating colonized peoples or migrants as passive figures lacking agency.',
      ],
      commonPitfalls: [
        'Treating the Berlin Conference and U.S. Chinese Exclusion as completely unrelated topics without linking racialized labor/imperial ideology.',
        'Claiming Ethiopia lost the Battle of Adwa or lacked modern weapons.',
        'Describing Doc 3 without noting that Chinese workers had just built key transcontinental rail infrastructure.',
        'Summarizing documents without analyzing author audience or purpose.',
      ],
      sampleOutline: [
        'Thesis: Between 1850 and 1905, racialized hierarchies like Social Darwinism justified both European partition of Africa and exclusion of Asian laborers in settler nations, yet met fierce resistance from sovereign African leaders and resilient migrant communities.',
        'Sourcing: Doc 1 targets European voters to build patriotic support for colonial outlays; Doc 2 addresses Ethiopian noble armies to forge unity that won the 1896 Battle of Adwa.',
        'Extension: Like the 1882 U.S. Chinese Exclusion Act, Australia\'s 1901 White Australia Policy barred Asian migrants even as ethnic Chinatowns sustained community survival.',
      ],
    },
    {
      unit: 7, topicIds: ['7.2', '7.4', '7.6'], taskType: 'SAQ Workshop: Interwar Crisis & Causation of WWII',
      title: 'Trace causal links from World War I and the Great Depression to World War II',
      prompt: 'Plan an SAQ tracing how unresolved WWI settlements and the 1929 Great Depression fueled interwar political extremism and Axis expansionism. Planning exercise only.',
      stimulus: 'Original synthetic historian excerpt: "The twenty years separating the 1918 armistice from the 1939 invasion of Poland were not a stable peace, but an economic and diplomatic pressure cooker in which bruised imperial ambitions met global deflation."',
      taskParts: [
        'Identify ONE specific unresolved political or territorial grievance from the 1919 Paris Peace Conference that undermined interwar stability in Europe OR Asia.',
        'Explain ONE causal pathway by which the 1929 Great Depression strengthened authoritarian or militarist movements in Germany OR Japan.',
        'Explain ONE reason Western democratic responses (such as League of Nations inaction or Munich appeasement) failed to halt Axis expansion in the 1930s.',
      ],
      planningFrame: [
        { label: '1919 Grievance', guidance: 'Cite German Versailles war-guilt/reparations/territory OR Japan\'s rejected racial equality clause / China\'s Shandong outrage / Arab Mandates.' },
        { label: 'Depression Link', guidance: 'Trace mass unemployment and trade collapse in Weimar Germany (Nazi surge) OR collapsed silk exports in Japan (Manchuria 1931 militarist grab).' },
        { label: 'Failed Deterrence', guidance: 'Explain WWI trauma and lack of League enforcement backing up Manchuria (1931), Ethiopia (1935), and Munich (1938) appeasement.' },
        { label: 'Chain Check', guidance: 'Ensure every part states an explicit cause-and-effect link ("because... therefore...").' },
      ],
      successCriteria: [
        'Names a concrete 1919 settlement grievance and connects it to interwar instability.',
        'Shows the exact economic-to-political mechanism linking the 1929 slump to fascist or militarist ascendance.',
        'Explains why appeasement or League weakness emboldened—rather than satisfied—expansionist regimes.',
        'Stays accurately anchored in 1918-1939 interwar chronology.',
      ],
      commonPitfalls: [
        'Confusing World War I causes (1914 Sarajevo) with World War II interwar causes (Versailles, Depression, appeasement).',
        'Claiming the League of Nations had a standing army that stopped Japan or Italy.',
        'Stating "the Depression was bad" without connecting unemployment or export collapse to Nazi or Japanese militarist appeal.',
        'Omitting Asia when discussing 1930s Axis expansion (Manchuria 1931, China 1937).',
      ],
      sampleOutline: [
        'Part A: Article 231 war-guilt, heavy reparations, and lost borders in the Treaty of Versailles bred nationalist bitterness in Weimar Germany exploited by Hitler.',
        'Part B: After 1929, recalled U.S. loans drove German unemployment near 30%, discrediting moderate parties and surging Nazi electoral support (or Japan\'s silk-export collapse emboldened officers seizing Manchuria).',
        'Part C: Haunted by WWI casualties, Britain and France conceded the Sudetenland at Munich (1938), convincing Hitler that democracies would not fight to defend Eastern Europe.',
      ],
    },
    {
      unit: 8, topicIds: ['8.3', '8.5', '8.8'], taskType: 'LEQ Workshop: Cold War & Decolonization Intersection',
      title: 'Evaluate how Cold War rivalry shaped decolonization and postcolonial states (1945-1991)',
      prompt: 'Plan an LEQ analyzing how U.S.-Soviet rivalry altered pathways of decolonization, proxy wars, and non-aligned diplomacy across Asia and Africa between 1945 and 1991. Planning exercise only.',
      stimulus: 'Original synthetic essay prompt: Between 1945 and 1991, dozens of former European colonies in Asia and Africa achieved independence at the exact moment the United States and Soviet Union competed for global ideological supremacy.',
      taskParts: [
        'Write a contextualization explaining how WWII weakened European empires while elevating the U.S. and USSR to superpower status.',
        'Draft an evaluative thesis weighing superpower Cold War intervention against indigenous nationalist and non-aligned agency.',
        'Outline specific evidence across two contrasting regions (e.g., Vietnam/Angola proxy escalation vs. India/Egypt Bandung non-alignment and Suez diplomacy).',
      ],
      planningFrame: [
        { label: 'Context', guidance: 'Connect WWII bankruptcy of Britain/France and wartime anticolonial mobilization to post-1945 U.S.-Soviet bipolarity.' },
        { label: 'Thesis', guidance: 'Argue Cold War arms and coups escalated postcolonial conflicts like Vietnam and Angola, yet leaders in India, Egypt, and Ghana asserted vital independent agency.' },
        { label: 'Intervention Evidence', guidance: 'Cite U.S./Soviet/Chinese roles in Korea, Vietnam, Angola, Afghanistan, or covert coups in Iran (1953) and Chile (1973).' },
        { label: 'Agency Evidence', guidance: 'Cite the 1955 Bandung Conference, Non-Aligned Movement, Nasser\'s Suez nationalization, and Kwame Nkrumah\'s Pan-Africanism.' },
      ],
      successCriteria: [
        'Context clearly bridges WWII\'s end (1945) to both bipolar superpower rise and colonial liberation.',
        'Thesis makes a nuanced evaluative judgment acknowledging both superpower pressure and postcolonial agency.',
        'Specific regional examples span at least two continents (Asia, Africa, or Latin America/Middle East).',
        'Distinguishes local nationalist roots from Cold War ideological overlays.',
      ],
      commonPitfalls: [
        'Treating Ho Chi Minh or Nasser purely as Soviet puppets while ignoring deep local anticolonial nationalism.',
        'Discussing only Europe (Berlin Wall, NATO) when the prompt asks about decolonization and postcolonial states.',
        'Confusing 1947 negotiated Indian independence with armed Cold War proxy wars like Vietnam.',
        'Failing to connect specific evidence back to the thesis\'s evaluative claim.',
      ],
      sampleOutline: [
        'Context: WWII bankrupted Britain and France and shattered imperial prestige, triggering rapid decolonization just as ideological Cold War rivalry split the globe.',
        'Thesis: Although Cold War arms and covert interventions transformed local liberation struggles into devastating proxy wars in Vietnam and Angola, postcolonial leaders in India, Egypt, and Ghana actively forged non-aligned diplomacy to safeguard sovereignty.',
        'Evidence: Body 1 (Superpower escalation in Vietnam, Angola, and 1953 Iran/1954 Guatemala); Body 2 (Bandung 1955, Non-Aligned Movement, Nasser\'s 1956 Suez nationalization, and Nkrumah\'s Ghana).',
      ],
    },
    {
      unit: 9, topicIds: ['9.1', '9.4', '9.7', '9.9'], taskType: 'LEQ Workshop: Continuity & Change in Globalization',
      title: 'Evaluate economic, cultural, and political continuity and change since 1900',
      prompt: 'Plan a capstone Continuity and Change Over Time (CCOT) essay evaluating how technological and economic globalization transformed human societies since 1900 while leaving key continuities intact. Planning exercise only.',
      stimulus: 'Original synthetic capstone prompt: Since 1900, shipping containers, the Internet, multinational supply chains, and international institutions have connected human societies more tightly than in any previous era, yet debates persist over how thoroughly globalization has altered culture, inequality, and state sovereignty.',
      taskParts: [
        'Draft a contextualization linking nineteenth-century industrial steamships, telegraphs, and empires to twentieth-century accelerated globalization.',
        'Write a balanced CCOT thesis identifying TWO major transformations and ONE enduring continuity since 1900.',
        'Provide specific historical evidence spanning technology/economics (containers, Deng\'s SEZs, WTO), culture/resistance (K-pop/Bollywood, 1999 Seattle protests), and sovereign nation-states/inequality.',
      ],
      planningFrame: [
        { label: 'Context', guidance: 'Bridge nineteenth-century railways, steamships, and global commodity empires to post-1945 decolonization and digital/container scale.' },
        { label: 'CCOT Thesis', guidance: 'Argue containers, digital networks, and market shifts radically reorganized global manufacturing and culture, yet sovereign nation-states and global wealth inequalities endured.' },
        { label: 'Change Evidence', guidance: 'Cite shipping containers, Internet, Green Revolution, WTO/EU/NAFTA, Asian export booms (China SEZs, South Korea), and multidirectional K-pop/Bollywood.' },
        { label: 'Continuity Evidence', guidance: 'Cite enduring nation-state borders/militaries/UN P5 vetoes, persistent income gaps, WTO/IMF backlash (1999 Seattle), and trade-linked pandemics (COVID-19).' },
      ],
      successCriteria: [
        'Contextualization explicitly situates twentieth-century globalization as an acceleration of pre-1900 industrial/imperial links.',
        'Thesis explicitly addresses BOTH major changes AND enduring continuities with clear categories.',
        'Evidence integrates concrete named post-1945 institutions, technologies, and cultural/economic examples.',
        'Complexity weighs real poverty reduction in Asia against climate strain, inequality, and anti-globalization resistance.',
      ],
      commonPitfalls: [
        'Writing only about change while ignoring enduring continuities like nation-states, inequality, and trade-borne pandemics.',
        'Describing global culture as strictly one-way Westernization while overlooking Bollywood, anime, or K-pop.',
        'Making vague modern generalizations without citing specific historical milestones (1948 UDHR, 1978 SEZs, 1995 WTO, 1999 Seattle, 2015 Paris).',
        'Claiming the UN or multinational corporations abolished sovereign nation-states.',
      ],
      sampleOutline: [
        'Context: Nineteenth-century steamships, telegraphs, and colonial export routes knit global markets together, laying groundwork for far faster post-1945 integration.',
        'Thesis: Since 1900, containerization, digital networks, and free-market reforms dramatically shifted global manufacturing toward Asia and created multidirectional global culture, yet sovereign nation-states and stark economic inequalities persisted.',
        'Evidence: Changes (shipping containers, Internet, Deng\'s SEZs, WTO/EU, Green Revolution, K-pop/Bollywood); Continuities & Pushback (UN P5 state sovereignty, persistent wealth gaps, 1999 Seattle WTO protests, IMF critiques, and pandemic vulnerability).',
      ],
    },
  ];

  return specs.map((spec) => {
    const chapterId = `ap-wh-ch-${String(spec.unit).padStart(2, '0')}`;
    return {
      id: `ap-wh-workshop-${String(spec.unit).padStart(2, '0')}`,
      taskType: spec.taskType,
      title: spec.title,
      prompt: spec.prompt,
      stimulus: spec.stimulus,
      taskParts: spec.taskParts.slice(),
      planningFrame: spec.planningFrame.map((step) => ({ label: step.label, guidance: step.guidance })),
      successCriteria: spec.successCriteria.slice(),
      commonPitfalls: spec.commonPitfalls.slice(),
      sampleOutline: spec.sampleOutline.slice(),
      unitIds: [spec.unit],
      chapterId,
      topicIds: spec.topicIds.slice(),
      references: unitReferences(spec.unit),
      unscored: true,
      automatedScoring: false,
      scorePrediction: false,
      officialItem: false,
      syntheticStimulus: true,
      expertReviewStatus: 'pending',
      releaseEligible: false,
      rights: {
        secureCollegeBoardContentUsed: false,
        copiedOrRephrasedOfficialPrompt: false,
        copiedOfficialRubric: false,
        originalStimulus: true,
        status: 'pending-independent-rights-review',
      },
      accessibility: {
        textFirst: true,
        linearReadingOrder: true,
        promptPartsIndependentlyNavigable: true,
        visualDependence: false,
        handsFreeContentCompatible: true,
      },
      reviewStatus: 'source-reviewed-editorial-pass',
      reviewNote: WORKSHOP_REVIEW_NOTE,
    };
  });
}

function buildFlashcards(chapters) {
  return chapters.flatMap((chapter, chIndex) =>
    chapter.sections.map((section, secIndex) => ({
      id: secIndex === 0
        ? `ap-wh-card-${String(chIndex + 1).padStart(2, '0')}`
        : `ap-wh-card-${String(chIndex + 1).padStart(2, '0')}-s${secIndex + 1}`,
      chapterId: chapter.id,
      sectionId: section.id,
      domainId: chapter.domainId,
      domain: chapter.domain,
      front: secIndex === 0
        ? `Unit ${chIndex + 1} Core Synthesis: ${chapter.objectives[0]}`
        : `What defining historical developments, comparisons, and boundaries anchor ${section.heading}?`,
      back: `${(section.content || '').split('. ').slice(0, 2).join('. ').replace(/\.+$/, '')}.`,
      reviewStatus: 'source-reviewed-editorial-pass',
      references: chapter.references.slice(),
      reviewNote: 'Original AP World History: Modern foundation study card; independent subject-expert review remains pending.',
    }))
  );
}

function buildMemoryAids(chapters) {
  const cues = [
    'Unit 1 (1200-1450): Song = exams + Champa rice; Dar al-Islam = fragmented states, united culture; Mexica = indirect tribute + chinampas vs. Inca = centralized mit\'a + quipu; Europe = feudalism (political) + manorialism (economic).',
    'Unit 2 (1200-1450): Overland Silk Roads/Sahara = camels + compact luxuries; Sea Indian Ocean = monsoons + bulk staples + diasporas; Pax Mongolica = security + tech diffusion + 1340s Black Death.',
    'Unit 3 (1450-1750): Gunpowder land empires (Ottoman, Safavid, Mughal, Qing, Russia) tamed nobles (devshirme, sankin-kotai, Versailles, Table of Ranks) and kept Asian manufacturing #1 through 1750.',
    'Unit 4 (1450-1750): 1492 divides history—Disease/horses/sugar went West; Potatoes/maize/Potosi silver went East (Manila galleons to China); Coastal forts in Africa, territorial conquest in Americas.',
    'Unit 5 (1750-1900): Enlightenment -> U.S., France, Haiti (only slave revolt republic), Latin America; 1st Ind. Rev = coal/steam/textiles, 2nd = steel/electricity/oil/telegraphs; Meiji Japan modernized via state planning.',
    'Unit 6 (1750-1900): Quinine + gunboats + Maxim guns unlocked interior Africa (Berlin 1884-85); Direct colonies (Raj, Congo) vs. Economic imperialism (China treaty ports, Latin America); Emancipation -> Asian indentured migration & exclusion bans.',
    'Unit 7 (1900-present): Dynasties fell (Qing, Romanov, Ottoman, Diaz); MAIN -> WWI total war -> Versailles/Mandate grievances + 1929 Depression -> Axis expansion & failed appeasement -> WWII, Holocaust/genocides, UN law.',
    'Unit 8 (1900-present): Bipolar Cold War (NATO vs. Warsaw Pact, MAD, proxies) + Bandung Non-Alignment; Settlers/Cold War -> armed liberation (Algeria, Vietnam) vs. negotiated (India, Ghana); 1989 Wall & 1991 USSR fall vs. Deng\'s market CCP.',
    'Unit 9 (1900-present): Containers + Internet + Green Revolution (high-input grains) + vaccines; Multidirectional culture (K-pop, Bollywood, anime); WTO/IMF backlash & climate equity debates alongside enduring nation-states.',
  ];
  return chapters.map((chapter, index) => ({
    id: `ap-wh-memory-${String(index + 1).padStart(2, '0')}`,
    chapterId: chapter.id,
    type: 'reasoning cue',
    title: `${APWH_UNITS[index].shortLabel}: chronological & comparative anchor`,
    content: cues[index],
    tags: chapter.sections[0].keyTerms.slice(0, 4),
    domain: chapter.domain,
    references: chapter.references.slice(),
    reviewStatus: 'source-reviewed-editorial-pass',
    reviewNote: 'Original AP World History: Modern retrieval cue; independent subject-expert and accessibility validation remain pending.',
  }));
}

function buildRoutingAndStudyPlans(chapters, items, flashcards, memoryAids, quickReference, diagrams, playbooks) {
  const topicDiagnosticRoutes = [];
  chapters.forEach((chapter, chIdx) => {
    const unit = APWH_UNITS[chIdx];
    const memoryAidId = memoryAids[chIdx].id;
    chapter.sections.forEach((section, secIdx) => {
      const group = unit.sectionGroups[secIdx];
      const secItems = items.filter((item) => item.learningSectionId === section.id);
      const secItemIds = secItems.map((item) => item.id);
      const third = Math.max(1, Math.floor(secItemIds.length / 3));
      const fIds = secItemIds.slice(0, third);
      const dIds = secItemIds.slice(third, third * 2);
      const tIds = secItemIds.slice(third * 2);
      const card = flashcards.find((c) => c.sectionId === section.id);
      const check = chapter.knowledgeChecks[secIdx];
      const pb = playbooks[chIdx % playbooks.length];
      const routeId = `ap-wh-diagnostic-u${unit.number}-s${secIdx + 1}`;
      topicDiagnosticRoutes.push({
        id: routeId,
        unitId: unit.id,
        unitNumber: unit.number,
        chapterId: chapter.id,
        sectionIds: [section.id],
        flashcardIds: card ? [card.id] : [],
        memoryAidIds: [memoryAidId],
        knowledgeCheckIds: check ? [check.id] : [],
        topicRouteId: group.topics[0],
        topicLabel: section.heading,
        frameworkTopicIds: group.topics.slice(),
        learningObjectiveId: `ap-wh-lo-${group.topics[0].replace('.', '-')}`,
        itemIds: secItemIds,
        diagnosticSets: [
          {
            id: `${routeId}-foundation`,
            stage: 'foundation',
            label: 'Foundation developments check',
            purpose: 'Verify core chronological anchors, regional developments, and historical definitions.',
            sectionId: section.id,
            itemIds: fIds,
            secureAction: 'Continue to the depth set.',
            needsRepairAction: `Open ${pb.id} at the recognize/repair stage, review ${section.heading}, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-depth`,
            stage: 'depth',
            label: 'Depth, causation, and sourcing check',
            purpose: 'Verify historical causation, cross-regional comparison, and primary-source context.',
            sectionId: section.id,
            itemIds: dIds.length ? dIds : fIds,
            secureAction: 'Continue to the transfer set.',
            needsRepairAction: `Open ${pb.id} at the practice stage, rework the section evidence table, and retry this set.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
          {
            id: `${routeId}-transfer`,
            stage: 'transfer',
            label: 'Transfer and CCOT synthesis check',
            purpose: 'Evaluate historical continuity, change over time, and complex thesis argumentation.',
            sectionId: section.id,
            itemIds: tIds.length ? tIds : secItemIds.slice(-1),
            secureAction: 'Record a reflection and advance to the next section route.',
            needsRepairAction: `Open ${pb.id} at the retry stage and re-check the transfer move for ${section.heading}.`,
            evidenceUse: 'Learner reflection and deterministic formative routing only.',
            unscored: true,
            automatedScoring: false,
            officialScore: false,
            readinessInference: false,
            releaseEligible: false,
          },
        ],
        requiredSetOrder: [`${routeId}-foundation`, `${routeId}-depth`, `${routeId}-transfer`],
        misconceptionBoundary: section.commonMisconceptions[0],
        studyMove: section.transferMove,
        remediationPlaybookId: pb.id,
        routingRules: [
          { signal: 'foundation-needs-repair', action: 'Complete recognize and repair steps, then retry the foundation set.' },
          { signal: 'depth-needs-repair', action: 'Rework the section evidence table and regional comparisons, then retry.' },
          { signal: 'transfer-needs-repair', action: 'Complete transfer reflection and chronological boundary check, then retry.' },
          { signal: 'set-secure', action: 'Advance to the next required set; after transfer, choose the next route.' },
        ],
        routingMode: 'learner-controlled-deterministic-formative',
        unscored: true,
        automatedScoring: false,
        officialScore: false,
        readinessInference: false,
        psychometricInference: false,
        reviewStatus: 'source-reviewed-editorial-pass',
        releaseEligible: false,
      });
    });
  });

  const studySessionPlans = chapters.map((chapter, idx) => {
    const unit = APWH_UNITS[idx];
    const unitItems = items.filter((item) => item.domainId === unit.id).slice(0, 12).map((item) => item.id);
    const refCard = quickReference[idx];
    const diagram = diagrams[idx];
    const pb = playbooks[idx % playbooks.length];
    return {
      id: `ap-world-history-modern-foundation-pilot-session-ch-${String(unit.number).padStart(2, '0')}`,
      title: `${unit.label} guided study session`,
      sessionType: 'unit-launch',
      purpose: `Work through "${unit.label}" (${unit.shortLabel}) from chronological orientation and concept flow to evidence tables, targeted MCQ drill, and misconception repair in 40 minutes.`,
      durationMinutes: 40,
      chapterId: chapter.id,
      itemIds: unitItems,
      steps: [
        { order: 1, id: 'orient', label: 'Orient', durationMinutes: 5, action: `Read chapter takeaways for "${unit.label}" and review the "${refCard.title}" quick-reference checklist.` },
        { order: 2, id: 'study-visual', label: 'Core study and diagram', durationMinutes: 10, action: `Study the three chapter sections and trace "${diagram.title}" with its ordered text equivalent.` },
        { order: 3, id: 'applied-retrieval', label: 'Applied retrieval', durationMinutes: 10, action: `Work through the evidence tables and complete the three inline knowledge checks across "${unit.shortLabel}".` },
        { order: 4, id: 'targeted-drill', label: 'Targeted question drill', durationMinutes: 10, action: `Complete ${unitItems.length} linked practice items for "${unit.label}" and check chronological boundaries.` },
        { order: 5, id: 'repair-reflect', label: 'Trap repair and reflection', durationMinutes: 5, action: `For any missed item, run "${pb.title}" and record one chronological or comparative rule.` },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  // Add 2 cumulative cross-period synthesis sessions (11 total)
  const earlyModernSample = APWH_UNITS.slice(0, 4).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 4).map((i) => i.id));
  const modernGlobalSample = APWH_UNITS.slice(4, 9).flatMap((u) => items.filter((i) => i.domainId === u.id).slice(0, 3).map((i) => i.id));
  studySessionPlans.push(
    {
      id: 'ap-world-history-modern-foundation-pilot-session-mixed-01',
      title: 'Units 1-4 Premodern Networks to Transoceanic Empires Synthesis (1200-1750)',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave Global Tapestry, Afro-Eurasian Exchange, Land-Based Empires, and Maritime Interconnections across a 45-minute cross-period block.',
      durationMinutes: 45,
      chapterId: chapters[0].id,
      itemIds: earlyModernSample,
      steps: [
        { order: 1, id: 'orient', label: 'Chronological sweep', durationMinutes: 5, action: 'Review the 1492 boundary separating Units 1-2 Afro-Eurasian exchange from Units 3-4 global silver and Columbian Exchange.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 16 interleaved items spanning Units 1-4 without unit hints.' },
        { order: 3, id: 'repair', label: 'Cross-period review', durationMinutes: 15, action: 'Audit missed items and outline one Unit 4 DBQ sourcing workshop.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-world-history-modern-foundation-pilot-session-mixed-02',
      title: 'Units 5-9 Revolutions, Imperialism, Global Conflicts & Globalization (1750-present)',
      sessionType: 'cumulative-mixed',
      purpose: 'Interleave Atlantic revolutions, industrialization, New Imperialism, WWI/WWII, Cold War decolonization, and globalization in a 45-minute capstone block.',
      durationMinutes: 45,
      chapterId: chapters[8].id,
      itemIds: modernGlobalSample,
      steps: [
        { order: 1, id: 'orient', label: 'Modern timeline sweep', durationMinutes: 5, action: 'Review key turning points: 1750 industry, 1884 Berlin, 1914/1939 total wars, 1947/1955 decolonization, 1989-91 Cold War end.' },
        { order: 2, id: 'mixed-drill', label: 'Interleaved practice', durationMinutes: 25, action: 'Complete the 15 interleaved items spanning Units 5-9.' },
        { order: 3, id: 'repair', label: 'Capstone CCOT outline', durationMinutes: 15, action: 'Outline the unscored Unit 9 LEQ workshop balancing globalization changes with enduring continuities.' },
      ],
      status: 'internal-study-session',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    }
  );

  const spacedReviewPlans = chapters.map((chapter, idx) => {
    const unit = APWH_UNITS[idx];
    return {
      id: `ap-world-history-modern-foundation-pilot-spaced-ch-${String(unit.number).padStart(2, '0')}`,
      topicId: chapter.id,
      topicLabel: `${unit.number}. ${unit.label}`,
      unitId: unit.id,
      chapterId: chapter.id,
      cadenceStages: [
        { order: 1, id: 'same-day-retry', label: 'Same-day retry', intervalHours: 0, action: 'Retry missed checks and trace the unit historical flow diagram', completionEvidence: `Record one corrected historical rationale for "${unit.label}".` },
        { order: 2, id: 'next-day-recall', label: 'Next-day recall', intervalHours: 24, action: 'Recall chapter takeaways, glossary terms, and flashcards without notes', completionEvidence: 'Retrieve major empires, dates, and comparisons from memory.' },
        { order: 3, id: 'three-day-transfer', label: 'Three-day transfer', intervalHours: 72, action: 'Draft a quick SAQ/LEQ thesis and evidence outline for the unit workshop', completionEvidence: 'State one clear historical causation or CCOT claim with two named examples.' },
        { order: 4, id: 'seven-day-mixed', label: 'Seven-day mixed check', intervalHours: 168, action: 'Run a mixed-unit practice set and verify chronological boundaries hold', completionEvidence: 'Confirm independent accuracy across interleaved AP World periods.' },
      ],
      intervalHours: [0, 24, 72, 168],
      status: 'internal-spaced-review-plan',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const unitReviewRoutes = chapters.map((chapter, idx) => {
    const unit = APWH_UNITS[idx];
    const unitItemIds = items.filter((i) => i.domainId === unit.id).map((i) => i.id);
    return {
      id: `ap-world-history-modern-foundation-pilot-unit-review-${String(unit.number).padStart(2, '0')}`,
      unitId: unit.id,
      unitNumber: unit.number,
      unitLabel: unit.label,
      chapterId: chapter.id,
      topicDiagnosticRouteIds: chapter.sections.map((s) => s.id),
      itemIds: unitItemIds,
      mixedPracticeItemIds: unitItemIds.slice(0, 12),
      purpose: `Consolidate "${unit.label}" (${unit.shortLabel}) across 3 lessons and ${unitItemIds.length} linked practice items.`,
      status: 'internal-unit-review-route',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    };
  });

  const foundationalIds = items.filter((i) => i.difficulty === 'foundational').slice(0, 45).map((i) => i.id);
  const moderateIds = items.filter((i) => i.difficulty === 'moderate').slice(0, 45).map((i) => i.id);
  const challengingIds = items.filter((i) => i.difficulty === 'challenging' || i.practiceId === 'HTS5' || i.practiceId === 'HTS6').slice(0, 45).map((i) => i.id);

  const reviewLadders = [
    {
      id: 'ap-world-history-modern-foundation-pilot-ladder-01-foundation',
      order: 1,
      label: 'Foundation developments and chronological anchors',
      studyMode: 'foundation',
      purpose: 'Build reliable mastery of key states, trade networks, technologies, and turning points from c. 1200 to the present.',
      focus: ['Global Tapestry', 'Networks of Exchange', 'Land-Based Empires', 'Transoceanic Interconnections'],
      itemIds: foundationalIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-world-history-modern-foundation-pilot-ladder-02-depth',
      order: 2,
      label: 'Contextualization, sourcing, and regional comparisons',
      studyMode: 'depth',
      purpose: 'Strengthen historical sourcing, regional comparison, and causation across revolutions, imperialism, global wars, and decolonization.',
      focus: ['Revolutions', 'Consequences of Industrialization', 'Global Conflict', 'Cold War & Decolonization'],
      itemIds: moderateIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
    {
      id: 'ap-world-history-modern-foundation-pilot-ladder-03-transfer',
      order: 3,
      label: 'Cross-period CCOT and historical argumentation',
      studyMode: 'transfer',
      purpose: 'Master high-rigor continuity and change over time, comparative synthesis, and thesis corroboration across all nine units.',
      focus: ['Making Connections', 'Argumentation', 'Globalization'],
      itemIds: challengingIds,
      status: 'internal-review-ladder',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
    },
  ];

  // Build 3 balanced 55-item internal practice forms (matching official 55-MCQ Section I length!)
  const practiceForms = ['A', 'B', 'C'].map((letter, formIdx) => {
    const formItems = [];
    for (let i = formIdx; i < items.length && formItems.length < 55; i += 3) {
      formItems.push(items[i].id);
    }
    return {
      id: `ap-world-history-modern-foundation-pilot-form-internal-${letter.toLowerCase()}`,
      title: `Internal practice form ${letter} (AP World History: Modern Foundation Pilot)`,
      formType: 'internal-selected-response-form',
      itemIds: formItems,
      topicIds: chapters.map((c) => c.id),
      unitIds: APWH_UNITS.map((u) => u.id),
      status: 'internal-practice-form',
      reviewStatus: 'source-reviewed-editorial-pass',
      releaseEligible: false,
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
  buildApwhWorkshops,
  buildFlashcards,
  buildMemoryAids,
  buildRoutingAndStudyPlans,
};

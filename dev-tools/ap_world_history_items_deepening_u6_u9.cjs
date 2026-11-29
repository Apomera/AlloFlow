#!/usr/bin/env node
'use strict';

// Additive deepening module for AP World History: Modern — Units 6-9 (+55 original items).
// Unit 6: +13 (6.1-6.8), Unit 7: +14 (7.1-7.9), Unit 8: +14 (8.1-8.9), Unit 9: +14 (9.1-9.9).
// Every item preserves choice-length parity (<1.25x max distractor), rationale >= 115c (>=15 words),
// 3 distinct item-specific wrongReasons (lowercase start, >=10 words), zero mojibake, zero overlaps.

const APWH_DEEPENING_U6_U9 = [
  // ================= UNIT 6: CONSEQUENCES OF INDUSTRIALIZATION (+13 items, 6.1-6.8) =================
  {
    unit: 6, topicId: '6.1', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'An 1898 European editorial argues that "advanced industrial nations hold a natural biological duty to govern less developed tropical peoples." Which nineteenth-century ideological rationale does this quote exemplify?',
    answer: 'Social Darwinism fused with the paternalistic "civilizing mission" justifying imperial conquest.',
    distractors: [
      'Enlightenment anti-colonial self-determination supporting sovereign African republics.',
      'Marxist internationalism urging European soldiers to dismantle all colonial armies.',
      'Mercantilist neutrality banning European states from signing African treaties.',
    ],
    rationale: 'Imperialist writers misapplied Charles Darwin\'s biological evolution ("survival of the fittest") to human societies alongside racialized "civilizing mission" rhetoric to rationalize territorial domination and resource extraction.',
    wrongReasons: [
      'the editorial denies colonized peoples self-determination rather than defending African sovereignty.',
      'Social Darwinism glorified imperial hierarchy rather than advocating anti-colonial Marxist solidarity.',
      'nineteenth-century imperial powers aggressively raced to sign unequal treaties rather than staying neutral.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What diplomatic outcome resulted from the Berlin Conference of 1884–1885 convened by Otto von Bismarck?',
    answer: 'European powers set partition rules for Africa without African representation, ignoring ethnic borders.',
    distractors: [
      'African monarchs negotiated binding mutual-defense borders guaranteed by Europe.',
      'King Leopold II was forced to grant immediate democratic independence to the Congo.',
      'European states agreed to withdraw every colonial garrison from Africa by 1890.',
    ],
    rationale: 'The Berlin Conference established "effective occupation" rules to prevent war among rival European powers during the Scramble for Africa, carving arbitrary lines that split ethnic communities and recognized Leopold II\'s brutal Congo Free State.',
    wrongReasons: [
      'no African leaders were invited to the Berlin Conference; borders were drawn strictly by European diplomats.',
      'the conference actually recognized Leopold II\'s personal control over the Congo Free State rather than freeing it.',
      'rather than withdrawing, European powers partitioned over 90% of Africa within two decades of 1885.',
    ],
  },
  {
    unit: 6, topicId: '6.2', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Compare colonial governance in the Belgian Congo Free State under King Leopold II with British settler colonies such as Australia and New Zealand.',
    answer: 'Leopold\'s Congo relied on violent forced rubber extraction; Australia/New Zealand displaced Indigenous peoples via European settlement.',
    distractors: [
      'Both territories granted full parliamentary equality to Indigenous majorities from the outset.',
      'Leopold II encouraged millions of Belgian farmers to settle Congo permanently while Britain barred settlers from Australia.',
      'Both regions escaped European rule entirely until after the Second World War.',
    ],
    rationale: 'Extraction colonies like the Congo Free State used terror quotas to harvest wild rubber with minimal European settlement, whereas settler colonies like Australia and New Zealand brought large British migrant populations that marginalized Aboriginal and Maori societies.',
    wrongReasons: [
      'both extraction and settler regimes systematically stripped Indigenous peoples of sovereignty and land rights.',
      'few Europeans settled the tropical Congo Free State, whereas Britain actively encouraged settler migration to Oceania.',
      'British colonization of Australia began in 1788 and Leopold\'s Congo regime operated from 1885 to 1908.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'What shared motivation united the 1857 Indian Rebellion (Sepoy Mutiny), the Asante War of the Golden Stool (1900), and the Xhosa Cattle-Killing Movement (1856–1857)?',
    answer: 'Indigenous resistance defending cultural autonomy and sovereignty against British rule.',
    distractors: [
      'Coordinated campaigns demanding direct incorporation into the Russian Imperial state.',
      'Pro-imperial movements celebrating faster British railway construction across sacred lands.',
      'Urban factory strikes by European expatriates protesting high colonial tea prices.',
    ],
    rationale: 'Whether through armed uprising (Indian sepoys, Yaa Asantewaa\'s Asante defenders) or millenarian spiritual renewal (Xhosa prophecy), colonized societies resisted threats to sacred symbols, land, and self-rule.',
    wrongReasons: [
      'none of these South Asian or African resistance movements sought annexation by Russia.',
      'all three directly opposed British political, cultural, and territorial domination.',
      'these movements were led by Indigenous soldiers, rulers, and rural communities—not European factory workers.',
    ],
  },
  {
    unit: 6, topicId: '6.3', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the 1857 Indian Rebellion immediately alter the structure of British rule in South Asia?',
    answer: 'Parliament dissolved British East India Company rule and placed India under direct Crown authority (the Raj).',
    distractors: [
      'Britain immediately granted full national independence to a unified Indian republic in 1858.',
      'The Mughal Empire defeated British armies and regained tax authority over Bengal.',
      'France purchased British Indian ports under the Treaty of Calcutta.',
    ],
    rationale: 'Shocked by the scale of the 1857 revolt, London ended East India Company governance in 1858, exiled the last Mughal emperor, and established direct British Crown administration under a viceroy and Indian Civil Service.',
    wrongReasons: [
      'Indian independence was achieved nearly ninety years later in 1947 after sustained nationalist organizing.',
      'British forces crushed the uprising and permanently ended the Mughal dynasty by exiling Bahadur Shah II.',
      'Britain consolidated supreme control over India rather than selling its holdings to France.',
    ],
  },
  {
    unit: 6, topicId: '6.4', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A nineteenth-century shipping manifest lists raw palm oil from West Africa, copper from Chile, guano from Peru, and cotton from Egypt bound for Liverpool and Hamburg. How did colonial railroads reinforce this export pattern?',
    answer: 'Lines ran from interior mines and plantations directly to ports rather than linking local cities.',
    distractors: [
      'Colonial railways connected local African workshops primarily to foster domestic heavy steel mills.',
      'European empires built zero railways outside Europe until after 1950.',
      'Imperial ports exported finished European locomotives from Peru back to Britain.',
    ],
    rationale: 'Imperial infrastructure was engineered as extraction arteries—funneling single cash crops and minerals swiftly from inland estates to coastal steamers while leaving colonized economies vulnerable to world price swings.',
    wrongReasons: [
      'imperial rail networks prioritized export extraction to coasts rather than internal regional industrialization.',
      'Britain, France, and Germany built extensive export rail corridors across India, Africa, and Latin America before 1914.',
      'Latin American ports exported raw minerals and guano while importing finished European industrial goods.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did the First Opium War (1839–1842) and the resulting Treaty of Nanjing mark a turning point in Qing China\'s relationship with Western powers?',
    answer: 'China ceded Hong Kong, opened treaty ports, and lost tariff control under unequal extraterritoriality.',
    distractors: [
      'Qing fleets defeated the Royal Navy and banned British trade across Asia permanently.',
      'Britain recognized full Chinese legal jurisdiction over all foreign merchants in Canton.',
      'The treaty immediately ended all opium sales and restored silver surpluses to Beijing.',
    ],
    rationale: 'British steam gunboats defeated Qing forces after Commissioner Lin Zexu destroyed illicit opium stocks, forcing unequal treaties that eroded Chinese sovereignty and opened European spheres of economic influence.',
    wrongReasons: [
      'British mechanized naval power overwhelmed Qing junks, opening China forcibly to expanded Western access.',
      'extraterritoriality clauses specifically exempted British citizens from Chinese legal courts.',
      'opium trade actually expanded afterward, worsening Qing fiscal and social crises.',
    ],
  },
  {
    unit: 6, topicId: '6.5', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did "economic imperialism" in nineteenth-century Latin America (such as British railways in Argentina or U.S. banana enclaves in Central America) differ from direct colonization in Africa?',
    answer: 'Latin American nations kept formal political independence while foreign capital dominated exports and infrastructure.',
    distractors: [
      'Britain and the United States annexed Argentina and Brazil as direct crown colonies in 1885.',
      'Latin American governments prohibited all foreign investment in mines, banks, and railroads.',
      'African states kept full sovereign independence everywhere while Latin America lost all constitutions.',
    ],
    rationale: 'Although Latin American republics had won political independence from Spain and Portugal, foreign corporations and creditors exercised immense leverage over railroads, meatpacking, copper, and tropical fruit exports.',
    wrongReasons: [
      'Argentina and Brazil remained formally independent sovereign states rather than direct British or U.S. colonies.',
      'nineteenth-century Latin American elites actively courted British and U.S. loans and corporate concessions.',
      'nearly all of Africa was formally partitioned under direct European rule, whereas Latin America stayed formally sovereign.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did millions of Indian and Chinese indentured laborers migrate to Caribbean sugar islands, Fiji, Mauritius, and Southeast Asian tin mines between 1834 and 1914?',
    answer: 'Planters sought cheap contract labor after slavery\'s abolition while Asian rural poverty pushed migrants abroad.',
    distractors: [
      'Asian emperors forced wealthy aristocrats to work on Caribbean sugar estates as diplomatic envoys.',
      'Britain abolished all global sugar production in 1834, eliminating plantation labor demand.',
      'Indentured workers received free ownership of colonial plantations upon disembarking.',
    ],
    rationale: 'Following British emancipation (1833–1834), colonial planters recruited millions of South Asian and Chinese workers under multi-year indentured contracts—driven by famine, land displacement, and steamship networks.',
    wrongReasons: [
      'indentured migrants were overwhelmingly poor rural laborers seeking survival rather than imperial aristocrats.',
      'global sugar, rubber, and tin demand surged during the nineteenth century, fueling intense labor recruitment.',
      'indentured contracts paid meager wages under strict penal codes rather than gifting plantations to arrivals.',
    ],
  },
  {
    unit: 6, topicId: '6.6', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'How did the Irish Potato Famine (1845–1852) and steamship affordability combine to reshape nineteenth-century Atlantic migration?',
    answer: 'Crop blight pushed over a million Irish abroad while faster steamships enabled mass transatlantic relocation.',
    distractors: [
      'Famine forced Irish farmers to relocate exclusively to inland Siberia via overland wagons.',
      'Steamships tripled ocean ticket prices, halting European migration to the Americas completely.',
      'Irish migration stopped after 1846 when potato blight doubled rural harvests.',
    ],
    rationale: 'Severe potato blight combined with British export policies devastated rural Ireland, while steel steamships lowered crossing times and fares—driving massive migration to North America, Britain, and Australia.',
    wrongReasons: [
      'Irish emigrants moved overwhelmingly across the Atlantic to the United States, Canada, Britain, and Australia.',
      'steel-hulled steamships steadily reduced crossing times and ticket costs, accelerating mass migration.',
      'blight destroyed staple subsistence crops repeatedly across the late 1840s, spurring sustained emigration.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'What common political reaction did the U.S. Chinese Exclusion Act (1882) and Australia\'s White Australia Policy (1901) represent in receiving societies?',
    answer: 'Nativist backlash and racialized legislation restricting Asian immigration amid labor competition.',
    distractors: [
      'Open-border treaties welcoming unlimited Chinese and Japanese citizenship across the Pacific.',
      'Policies designed to recruit more Chinese miners into California and Victoria goldfields.',
      'Military alliances granting Asian immigrant communities autonomous territorial provinces.',
    ],
    rationale: 'Despite relying heavily on Asian migrants to build transcontinental railroads and mine gold, white settler legislatures passed explicitly discriminatory exclusion laws fueled by racial prejudice and wage fears.',
    wrongReasons: [
      'both laws explicitly barred Asian immigration and naturalization rather than creating open borders.',
      'exclusion laws cut off Asian migration after major rail and gold booms had already relied on their labor.',
      'settler states restricted political rights and residency rather than granting autonomous provinces.',
    ],
  },
  {
    unit: 6, topicId: '6.7', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'When large numbers of young men migrated long distances for work in mines, railroads, or overseas ports between 1750 and 1900, how did gender roles frequently shift in their home communities?',
    answer: 'Women assumed greater household, agricultural, and financial authority while managing remittances.',
    distractors: [
      'Home villages banned women from farming or handling cash remittances completely.',
      'All migrant women abandoned children permanently to join European colonial armies.',
      'Male out-migration eliminated all family ties between overseas workers and home towns.',
    ],
    rationale: 'Because nineteenth-century labor migration skewed heavily male, women remaining in home villages frequently took on farm management, local trade, and family finances—expanding autonomy even amid economic strain.',
    wrongReasons: [
      'male absence required women to sustain household farms and manage incoming cash remittances.',
      'women rarely served in European colonial armies; most managed rural households or migrated in family chains.',
      'regular cash remittances and letters sustained tight economic and cultural links across diasporas.',
    ],
  },
  {
    unit: 6, topicId: '6.8', practiceId: 'HTS6', cognitiveProcess: 'evaluate', difficulty: 'challenge',
    prompt: 'Which causal chain best links the Industrial Revolution (Unit 5) to global imperial expansion and migration (Unit 6) between 1750 and 1900?',
    answer: 'Industrial hunger for raw inputs and markets drove imperial conquest, which restructured land and global labor flows.',
    distractors: [
      'Anti-imperial rebellions caused Britain to invent steam engines strictly to retreat from overseas trade.',
      'Mass migration ended factory urbanization completely by emptying European cities back into feudal manors.',
      'Industrialization reduced European demand for rubber, copper, palm oil, and cotton to near zero.',
    ],
    rationale: 'Industrial factories demanded raw commodities (rubber, cotton, minerals) and export outlets while supplying steamships, railways, and rifles that enabled imperial conquest—displacing rural producers and powering unprecedented global migration.',
    wrongReasons: [
      'industrial steam technology predated late-century scramble conquests and accelerated rather than reversed expansion.',
      'nineteenth-century migration fed booming industrial cities and plantation frontiers rather than reviving feudal manors.',
      'industrial mechanization massively multiplied global demand for tropical oils, rubber, copper, and raw cotton.',
    ],
  },

  // ================= UNIT 7: GLOBAL CONFLICT (+14 items, 7.1-7.9) =================
  {
    unit: 7, topicId: '7.1', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'What common internal crisis weakened the Qing Empire (1911), the Russian Empire (1917), and the Ottoman Empire (1922) in the early twentieth century?',
    answer: 'Autocratic rigidity, military defeats, ethnic/regional unrest, and stalled economic modernization.',
    distractors: [
      'All three peacefully merged into a single federal empire under League of Nations rule.',
      'All three collapsed because industrial workers achieved the world\'s highest wages by 1905.',
      'All three had already completed stable multi-party democracy before 1880.',
    ],
    rationale: 'Long-standing imperial dynasties struggled to reform taxation, manage nationalist separatism, and withstand mechanized warfare—collapsing into revolutionary republics (China, Turkey) or the Bolshevik Soviet state (Russia).',
    wrongReasons: [
      'these three empires fractured into separate republics and successor states rather than merging into one federation.',
      'acute peasant poverty, inflation, and war exhaustion—not high industrial wages—sparked revolutionary collapse.',
      'all three remained autocratic or weakly constitutional monarchies prior to their early twentieth-century falls.',
    ],
  },
  {
    unit: 7, topicId: '7.1', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the Mexican Revolution (1910–1920) address grievances accumulated under Porfirio Díaz\'s long dictatorship?',
    answer: 'The 1917 Constitution mandated land reform, labor rights, and national subsoil control.',
    distractors: [
      'Revolutionaries restored Spanish colonial viceroys and repealed all Mexican labor laws.',
      'Emiliano Zapata campaigned to hand all communal peasant lands to foreign oil companies.',
      'The revolution ended Mexican independence by annexing Mexico into the Soviet Union.',
    ],
    rationale: 'Popular peasant and worker mobilization under leaders like Zapata and Villa toppled Díaz\'s foreign-investor oligarchy, producing the progressive 1917 Constitution promising ejido land reform, an eight-hour workday, and national resource sovereignty.',
    wrongReasons: [
      'Mexican revolutionaries fought for national economic sovereignty and worker rights rather than Spanish colonial restoration.',
      'Emiliano Zapata\'s Plan of Ayala demanded returning stolen communal lands directly to rural peasants.',
      'Mexico established an independent nationalist constitutional republic under the PRI rather than joining the USSR.',
    ],
  },
  {
    unit: 7, topicId: '7.2', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why did the assassination of Archduke Franz Ferdinand in Sarajevo in June 1914 escalate rapidly from a regional Balkan crisis into World War I?',
    answer: 'Rigid mobilization timetables and interlocking alliances pulled major European powers into continental war.',
    distractors: [
      'The United Nations Security Council ordered every European empire to attack Serbia immediately.',
      'Austria-Hungary possessed zero diplomatic allies and fought strictly alone against Japan.',
      'European generals had dismantled all conscript armies and railroads by 1913.',
    ],
    rationale: 'Militarism, competing Triple Entente and Triple Alliance pledges, imperial rivalry, and Balkan nationalism meant Austria-Hungary\'s ultimatum to Serbia triggered automatic Russian, German, French, and British mobilizations.',
    wrongReasons: [
      'the United Nations was founded in 1945 after World War II, over thirty years after the July Crisis.',
      'Germany backed Austria-Hungary via its "blank check" alliance, drawing Russia, France, and Britain into war.',
      'massive standing armies and rail-based war plans (like Germany\'s Schlieffen Plan) accelerated escalation.',
    ],
  },
  {
    unit: 7, topicId: '7.3', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A 1916 French military dispatch notes Senegalese tirailleurs holding trenches near the Somme alongside Indian and ANZAC divisions fighting in Mesopotamia and Gallipoli. What global dimension of World War I does this reflect?',
    answer: 'Imperial powers mobilized millions of colonized troops and laborers for industrial total war.',
    distractors: [
      'World War I combat remained restricted strictly to professional European aristocrats in Belgium.',
      'Britain and France granted immediate independence to all African colonies before 1915.',
      'Colonial soldiers refused to participate outside Europe and never saw battlefield casualties.',
    ],
    rationale: 'Total war pulled entire overseas empires into the conflict—drafting millions of Indian, African, Caribbean, Canadian, and Australasian soldiers and laborers whose wartime sacrifice later energized anti-colonial independence demands.',
    wrongReasons: [
      'World War I spanned Europe, the Middle East, Africa, and the Pacific with mass conscription across empires.',
      'Britain and France actually expanded Middle Eastern holdings via mandates after 1918 rather than freeing colonies in 1915.',
      'hundreds of thousands of colonial troops fought and died across the Western Front, East Africa, and Gallipoli.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Compare how the United States (New Deal), the Soviet Union (Five-Year Plans), and Nazi Germany responded economically to the interwar era and Great Depression.',
    answer: 'All expanded state control—U.S. welfare, Soviet command plans, and German rearmament.',
    distractors: [
      'All three adopted pure laissez-faire policies banning public works and central economic agencies.',
      'The Soviet Union privatized all collective farms while the U.S. abolished private property.',
      'Nazi Germany disbanded all military industry to pursue pacifist international free trade.',
    ],
    rationale: 'The 1929 collapse discredited pure laissez-faire worldwide, prompting activist state economies ranging from Roosevelt\'s regulated welfare capitalism to Stalin\'s brutal state-planned industrialization and Hitler\'s militarized corporatism.',
    wrongReasons: [
      'all three governments intervened heavily in employment, finance, or production rather than embracing pure laissez-faire.',
      'Stalin brutally collectivized agriculture while the U.S. New Deal reformed—rather than abolished—private capitalism.',
      'Nazi economic recovery centered heavily on aggressive deficit-funded rearmament and war preparation.',
    ],
  },
  {
    unit: 7, topicId: '7.4', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What human and economic toll resulted from Joseph Stalin\'s First Five-Year Plan and forced agricultural collectivization (1928–1933)?',
    answer: 'Rapid heavy-industry growth came at the cost of mass peasant resistance and devastating famine (Holodomor).',
    distractors: [
      'Voluntary family farms doubled grain exports peacefully with zero rural starvation.',
      'Soviet steel production collapsed completely while consumer luxuries flooded rural villages.',
      'Stalin invited Wall Street banks to own half of Soviet hydroelectric dams.',
    ],
    rationale: 'Stalin rapidly built steel mills, dams, and tractor factories to catch up militarily, yet seizing peasant grain and targeting "kulaks" triggered catastrophic famine—especially across Ukraine (the Holodomor)—killing millions.',
    wrongReasons: [
      'collectivization was enforced violently, provoking peasant slaughter of livestock and devastating famine.',
      'heavy industry surged sharply under Five-Year Plans while basic consumer goods and food remained desperately scarce.',
      'Soviet command planning abolished private foreign ownership in favor of complete state control.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why did the League of Nations Mandate System established after 1919 deeply disillusion Arab nationalists and colonized leaders across Asia and Africa?',
    answer: 'Former Ottoman and German territories were placed under British and French rule instead of promised self-determination.',
    distractors: [
      'The mandate charters immediately granted full sovereign independence to Syria, Iraq, and Palestine in 1919.',
      'Wilson\'s Fourteen Points forced Britain to transfer India directly to German control.',
      'Japan and Italy voluntarily dissolved all overseas empires under League directives.',
    ],
    rationale: 'Despite wartime pledges of Arab independence and Woodrow Wilson\'s self-determination rhetoric, the Sykes-Picot framework and League mandates transferred Syria, Lebanon, Iraq, Palestine, and German colonies to Allied oversight.',
    wrongReasons: [
      'League mandates delayed independence under British and French trusteeship rather than freeing Middle Eastern states in 1919.',
      'Germany lost all overseas colonies at Versailles; Britain retained India under the Raj.',
      'Japan and Italy actually pursued aggressive new imperial conquests in Manchuria and Ethiopia during the 1930s.',
    ],
  },
  {
    unit: 7, topicId: '7.5', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did Mahatma Gandhi\'s 1930 Salt March and homespun khadi boycott reshape the Indian National Congress movement between the world wars?',
    answer: 'Civil disobedience built a mass popular movement challenging British colonial revenue.',
    distractors: [
      'Gandhi urged Indians to rely strictly on armed guerrilla raids supplied by Nazi Germany.',
      'The Salt March persuaded Indian peasants to purchase far more British factory cloth.',
      'The movement restricted participation exclusively to British-trained lawyers in London.',
    ],
    rationale: 'By targeting the British salt monopoly and imported Lancashire cloth through nonviolent satyagraha, Gandhi mobilized millions of rural peasants and women, exposing the moral and economic illegitimacy of colonial rule.',
    wrongReasons: [
      'Gandhi anchored his strategy in strict nonviolent resistance (ahimsa/satyagraha) rather than Axis-armed warfare.',
      'the swadeshi khadi boycott explicitly rejected British mill textiles in favor of Indian homespun cloth.',
      'Gandhi transformed the Congress from an urban elite club into a mass nationwide movement.',
    ],
  },
  {
    unit: 7, topicId: '7.6', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'foundational',
    prompt: 'Why did Western democracies\' policy of appeasement—culminating in the 1938 Munich Agreement—fail to prevent World War II?',
    answer: 'Conceding the Sudetenland emboldened Hitler to seize the rest of Czechoslovakia and invade Poland.',
    distractors: [
      'The Munich Agreement immediately stationed Soviet and U.S. armies along the Rhine River.',
      'Hitler honored every territorial pledge permanently after receiving Czech borders.',
      'Britain and France had already defeated Nazi Germany militarily in 1937.',
    ],
    rationale: 'Haunted by WWI casualties and economic strain, Britain and France yielded Czechoslovakia\'s Sudetenland at Munich, convincing Hitler that Western leaders lacked resolve to halt further Axis aggression in Eastern Europe.',
    wrongReasons: [
      'neither the USSR nor the U.S. was party to Munich, and no Allied forces garrisoned the Rhine.',
      'Hitler violated the Munich pact within six months by occupying Prague before invading Poland in September 1939.',
      'no war existed between Britain, France, and Germany until September 1939.',
    ],
  },
  {
    unit: 7, topicId: '7.6', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'What economic and strategic ambition drove Imperial Japan\'s 1931 seizure of Manchuria and 1937–1941 expansion across China and Southeast Asia?',
    answer: 'Securing oil, rubber, and iron for an autarkic Asian Co-Prosperity Sphere.',
    distractors: [
      'Joining the League of Nations peacekeeping force to defend Chinese sovereignty.',
      'Relocating Japan\'s industrial factories permanently into European Switzerland.',
      'Disbanding the Imperial Japanese Navy in compliance with U.S. oil embargoes.',
    ],
    rationale: 'Resource-poor industrial Japan sought secure access to Manchurian coal/iron and Southeast Asian oil and rubber—clashing with Chinese nationalism and U.S. trade embargoes, culminating in Pearl Harbor (1941).',
    wrongReasons: [
      'Japan actually withdrew from the League of Nations in 1933 after the League condemned its invasion of Manchuria.',
      'Japanese expansion aimed at an Asian resource empire rather than moving factories to landlocked Switzerland.',
      'U.S. oil embargoes in 1941 prompted Tokyo\'s strike southward rather than naval disarmament.',
    ],
  },
  {
    unit: 7, topicId: '7.7', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'How did military technologies and home-front mobilization in World War II escalate civilian vulnerability far beyond earlier wars?',
    answer: 'Strategic firebombing, blitzkrieg occupation, and atomic weapons erased boundaries between front lines and cities.',
    distractors: [
      'International treaties successfully prevented aerial bombing of any industrial cities after 1940.',
      'World War II returned strictly to fixed cavalry charges far away from urban centers.',
      'Women were excluded completely from wartime munitions factories in the U.S., Britain, and USSR.',
    ],
    rationale: 'Total industrial mobilization targeted enemy morale and factories directly—through the London Blitz, Dresden and Tokyo firebombings, brutal occupations, and atomic bombs on Hiroshima and Nagasaki—causing unprecedented civilian deaths.',
    wrongReasons: [
      'aerial bombardment devastated major cities across Europe, China, and Japan throughout World War II.',
      'mechanized tanks, aircraft carriers, radar, and strategic bombers defined WWII combat rather than cavalry.',
      'millions of women entered defense plants, nursing, and (in the USSR) active combat roles during WWII.',
    ],
  },
  {
    unit: 7, topicId: '7.8', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'What common political condition enabled twentieth-century mass atrocities such as the Armenian Genocide (1915), the Holocaust (1941–1945), and the Rwandan Genocide (1994)?',
    answer: 'Extremist exclusionary ideology combined with state/paramilitary organization and wartime crisis.',
    distractors: [
      'Spontaneous natural disasters unrelated to government propaganda or ethnic scapegoating.',
      'Strict enforcement of international human-rights treaties by armed global peacekeepers.',
      'Stable multiethnic democratic institutions protecting minority judicial rights.',
    ],
    rationale: 'In each tragedy, radicalized regimes or extremist factions used dehumanizing propaganda, bureaucratic or militia mobilization, and wartime upheaval to target minority populations while international intervention failed.',
    wrongReasons: [
      'all three genocides were deliberate, state- or faction-orchestrated campaigns rather than natural disasters.',
      'delayed or absent international intervention allowed perpetrators to murder millions.',
      'genocides unfolded under authoritarian collapse or extremist capture of state power, not stable rights-protecting democracies.',
    ],
  },
  {
    unit: 7, topicId: '7.8', practiceId: 'HTS3', cognitiveProcess: 'evaluate', difficulty: 'moderate',
    prompt: 'How did the Nuremberg Trials (1945–1946) and the 1948 UN Genocide Convention establish a new precedent in international law?',
    answer: 'They affirmed individual criminal responsibility for crimes against humanity even when following state orders.',
    distractors: [
      'They ruled that sovereign military officers enjoy permanent legal immunity for wartime atrocities.',
      'They abolished all international courts in favor of secret diplomatic pardons.',
      'They applied strictly to nineteenth-century maritime piracy rather than human rights.',
    ],
    rationale: 'By prosecuting Nazi leaders for war crimes and crimes against humanity—and codifying genocide as an international crime—post-1945 law established that state orders cannot excuse mass atrocities.',
    wrongReasons: [
      'the Nuremberg Principles explicitly rejected the "just following orders" defense for war crimes and genocide.',
      'Nuremberg inspired permanent international tribunals and later the International Criminal Court rather than secret pardons.',
      'both legal milestones directly addressed state-sponsored atrocities and civilian protection.',
    ],
  },
  {
    unit: 7, topicId: '7.9', practiceId: 'HTS6', cognitiveProcess: 'evaluate', difficulty: 'challenge',
    prompt: 'Which overarching shift in global power resulted directly from the two World Wars between 1914 and 1945?',
    answer: 'Western European imperial dominance collapsed, leaving the United States and Soviet Union as rival superpowers.',
    distractors: [
      'Britain and France emerged financially stronger and expanded colonial control through 1990.',
      'The Ottoman and Austro-Hungarian empires doubled their territories across Central Europe.',
      'Global decolonization stalled permanently because European armies remained undefeated.',
    ],
    rationale: 'Two catastrophic wars bankrupted Western European empires, shattered myths of imperial invincibility, catalyzed Afro-Asian independence movements, and inaugurated the bipolar U.S.–Soviet Cold War order.',
    wrongReasons: [
      'war debts and physical devastation forced Britain and France into rapid post-1945 decolonization.',
      'both the Ottoman and Austro-Hungarian empires dissolved completely right after World War I.',
      'WWII accelerated rapid decolonization across Asia and Africa during the late 1940s–1970s.',
    ],
  },

  // ================= UNIT 8: COLD WAR AND DECOLONIZATION (+14 items, 8.1-8.9) =================
  {
    unit: 8, topicId: '8.1', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'At the 1955 Bandung Conference in Indonesia, delegates from twenty-nine newly independent Asian and African nations pledged mutual sovereignty and neutrality between Washington and Moscow. What movement did Bandung launch?',
    answer: 'The Non-Aligned Movement pursuing autonomy outside both Cold War superpower blocs.',
    distractors: [
      'The Warsaw Pact military alliance placing Indonesia under direct Soviet command.',
      'A restoration of European colonial rule across South and Southeast Asia.',
      'The North Atlantic Treaty Organization (NATO) collective nuclear umbrella.',
    ],
    rationale: 'Spearheaded by leaders like Sukarno, Nehru, Nasser, and Nkrumah, the Non-Aligned Movement asserted Afro-Asian solidarity against colonialism and refused automatic subservience to either U.S. or Soviet alliances.',
    wrongReasons: [
      'the Warsaw Pact was the Soviet-led Eastern European bloc, whereas Bandung explicitly opposed superpower bloc alignment.',
      'Bandung delegates strongly condemned colonialism and championed rapid self-determination.',
      'NATO was the Western U.S.-European military alliance rather than an Afro-Asian non-aligned coalition.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the U.S. Marshall Plan (1948–1951) serve both economic reconstruction and Cold War containment strategy in Western Europe?',
    answer: 'Rebuilding Western European industry curbed poverty and weakened domestic Communist party appeal.',
    distractors: [
      'It funded Soviet heavy tank factories across East Germany and Poland.',
      'It dismantled all Western European railroads to force rural agricultural self-sufficiency.',
      'It required France and Italy to adopt Soviet-style state collectivization.',
    ],
    rationale: 'By injecting roughly $13 billion in recovery aid into war-torn Western Europe, Washington revived industrial growth, stabilized democratic allies, and countered communist electoral momentum—while Moscow blocked Eastern bloc participation.',
    wrongReasons: [
      'Stalin rejected Marshall Plan participation for Eastern Europe and created Comecon as a rival Soviet framework.',
      'Marshall Plan grants actively rebuilt European railways, factories, and power grids.',
      'the plan promoted market-oriented democratic recovery directly opposed to Soviet collectivization.',
    ],
  },
  {
    unit: 8, topicId: '8.2', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Why did the doctrine of Mutually Assured Destruction (MAD) prevent direct full-scale warfare between the United States and Soviet Union despite intense rivalry?',
    answer: 'Both superpowers possessed second-strike nuclear arsenals guaranteeing catastrophic mutual annihilation.',
    distractors: [
      'Both superpowers abolished nuclear weapons completely at the 1945 Potsdam Conference.',
      'Neither superpower built ballistic missiles, bombers, or overseas bases after 1950.',
      'The United Nations immediately dissolved both NATO and the Warsaw Pact in 1955.',
    ],
    rationale: 'Because any first nuclear strike would trigger devastating retaliation from surviving missiles and submarines, Washington and Moscow avoided direct battlefield war—channeling rivalry into proxy conflicts, espionage, and the Space Race.',
    wrongReasons: [
      'both superpowers massively expanded nuclear stockpiles throughout the 1950s–1980s.',
      'ICBMs, strategic bombers, and nuclear submarines formed the core triad of Cold War deterrence.',
      'NATO and the Warsaw Pact faced off across Europe throughout the entire Cold War.',
    ],
  },
  {
    unit: 8, topicId: '8.3', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'What common dynamic characterized Cold War proxy conflicts in Korea (1950–1953), Vietnam (1955–1975), and Angola (1975–2002)?',
    answer: 'Local civil or anti-colonial struggles drew heavy superpower arms, funds, or troops, prolonging devastation.',
    distractors: [
      'Direct nuclear exchanges between U.S. and Soviet homelands ended all three conflicts within weeks.',
      'Local political factions played zero role because only American and Soviet soldiers fought.',
      'All three conflicts ended immediately with peaceful democratic unification under UN treaties.',
    ],
    rationale: 'Washington, Moscow, and Beijing backed opposing local nationalist, socialist, or anti-communist factions in decolonizing regions—turning local struggles into protracted, bloody ideological battlegrounds.',
    wrongReasons: [
      'no nuclear weapons were detonated in Korea, Vietnam, or Angola, and each conflict dragged on for years.',
      'local armies and nationalist movements (such as the Viet Minh, Korean forces, and MPLA/UNITA) were central actors.',
      'Korea remains divided, Vietnam unified through communist victory in 1975, and Angola endured decades of civil war.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did Mao Zedong\'s Great Leap Forward (1958–1962) result in severe economic disruption and one of the deadliest famines in human history?',
    answer: 'Forced rural communes, backyard steel quotas, and inflated grain reports devastated food harvests.',
    distractors: [
      'Mao privatized all collective farms and imported surplus grain freely from the United States.',
      'China abandoned rural farming completely to specialize strictly in software exports.',
      'Massive European Marshall Plan shipments flooded Chinese villages with excess wheat.',
    ],
    rationale: 'Diverting peasant labor into useless backyard furnaces, abolishing private plots, and requisitioning grain based on falsified local quota reports triggered catastrophic famine killing tens of millions.',
    wrongReasons: [
      'the Great Leap Forward abolished private plots in favor of giant communes rather than privatizing farms.',
      'modern software exports emerged decades later after Deng Xiaoping\'s post-1978 market reforms.',
      'China received zero Marshall Plan aid and split ideologically with the Soviet Union during this era.',
    ],
  },
  {
    unit: 8, topicId: '8.4', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did twentieth-century land-reform initiatives in newly communist China, post-1959 Cuba, and Shah-era Iran (White Revolution) similarly attempt to reshape rural society?',
    answer: 'States redistributed landlord estates to curb aristocratic power and win peasant loyalty.',
    distractors: [
      'All three returned communal peasant land directly to hereditary feudal noble lords.',
      'All three abolished rural villages entirely and relocated 100% of farmers to Antarctica.',
      'All three succeeded with zero opposition from landlords, clergy, or displaced elites.',
    ],
    rationale: 'Across both revolutionary socialist regimes and modernizing monarchies like Iran\'s White Revolution, breaking entrenched landlord estates aimed to boost rural loyalty and agricultural productivity—often sparking fierce backlash.',
    wrongReasons: [
      'land reforms intentionally dismantled large aristocratic estates rather than restoring feudal landlords.',
      'rural farming populations remained vital inside all three countries.',
      'land reform provoked intense resistance from landlords, clerical endowments (in Iran), and exiled elites (in Cuba).',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'Why did decolonization unfold mostly through negotiated constitutional transition in Ghana (1957) and India (1947), yet through protracted armed war in Algeria (1954–1962) and Kenya (Mau Mau)?',
    answer: 'Large European settler populations clinging to land and privilege resisted majority-rule handover fiercely.',
    distractors: [
      'Britain and France peacefully withdrew from Algeria and Kenya before 1946 with zero fighting.',
      'Ghana and India possessed zero nationalist political parties prior to independence.',
      'Algeria contained no French settlers, whereas millions of British farmers settled Ghana.',
    ],
    rationale: 'Where few European settlers held farmland (like Gold Coast/Ghana), imperial powers negotiated exits more readily; where entrenched European settlers (pieds-noirs in Algeria, white highlands farmers in Kenya) dominated land, decolonization turned violently prolonged.',
    wrongReasons: [
      'both Algeria\'s FLN war and Kenya\'s Mau Mau emergency involved years of brutal counterinsurgency.',
      'Kwame Nkrumah\'s CPP in Ghana and the Indian National Congress led vigorous mass independence movements.',
      'over one million French settlers lived in Algeria, whereas Ghana was a non-settler West African colony.',
    ],
  },
  {
    unit: 8, topicId: '8.5', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What immediate humanitarian crisis accompanied the 1947 Partition of British India into independent India and Pakistan?',
    answer: 'Over ten million Hindus, Muslims, and Sikhs fled across hasty borders amid widespread sectarian violence.',
    distractors: [
      'Peaceful border agreements kept all religious communities stationary with zero displacement.',
      'Britain retained military governance over Punjab and Bengal continuously until 1991.',
      'India and Pakistan merged immediately into a single federal monarchy under Delhi.',
    ],
    rationale: 'Rapid colonial withdrawal and hastily drawn Radcliffe boundaries divided Punjab and Bengal along religious lines, triggering massive cross-border refugee migrations, hundreds of thousands of deaths, and enduring Kashmir tensions.',
    wrongReasons: [
      'Partition caused one of the largest and bloodiest forced migrations of the twentieth century.',
      'British rule ended on August 14–15, 1947, transferring power directly to India and Pakistan.',
      'India and Pakistan became two separate sovereign states that later fought multiple wars.',
    ],
  },
  {
    unit: 8, topicId: '8.6', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Why did substantial postcolonial migration flow from South Asia and the Caribbean to Britain, and from Algeria and West Africa to France, after 1945?',
    answer: 'Shared colonial languages, citizenship links, and postwar European labor shortages drew migrants to metropoles.',
    distractors: [
      'Britain and France had zero postwar reconstruction jobs and deported all former colonial subjects immediately.',
      'Newly independent Asian and African nations banned all international air and sea travel.',
      'Migrants spoke strictly Russian and settled exclusively in rural Siberia.',
    ],
    rationale: 'War-ravaged European economies actively recruited workers from former colonies (such as the Windrush generation in Britain and Maghrebi workers in France), sustaining linguistic, cultural, and remittance links between former metropoles and colonies.',
    wrongReasons: [
      'postwar European transport, hospitals, and factories faced acute labor shortages and actively welcomed colonial workers.',
      'postwar migration surged across expanding commercial shipping and airline networks.',
      'migrants followed existing English and French imperial language and administrative ties to Western Europe.',
    ],
  },
  {
    unit: 8, topicId: '8.6', practiceId: 'HTS2', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did leaders of newly independent states—such as Gamal Abdel Nasser in Egypt and Jawaharlal Nehru in India—similarly use the state to drive postcolonial economic development?',
    answer: 'They combined nationalization of key assets (like the Suez Canal) with state-guided industrial planning.',
    distractors: [
      'They handed all national banks and canals back to European private companies permanently.',
      'They abolished public education and rural electrification to cut government budgets to zero.',
      'They joined the Warsaw Pact and abolished national elections across India.',
    ],
    rationale: 'Seeking economic independence to match political sovereignty, postcolonial leaders built mixed or state-led economies—funding hydroelectric dams (Aswan High Dam), steel plants, and nationalized infrastructure while staying non-aligned.',
    wrongReasons: [
      'Nasser famously nationalized the Suez Canal in 1956 specifically to end European corporate control.',
      'both leaders expanded public universities, dams, and rural development programs aggressively.',
      'India maintained parliamentary democracy and both Egypt and India championed the Non-Aligned Movement.',
    ],
  },
  {
    unit: 8, topicId: '8.7', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did Nelson Mandela and the African National Congress (ANC) combine domestic and international strategies to dismantle South African apartheid by 1994?',
    answer: 'Civic strikes, township protests, and armed pressure paired with global economic sanctions and sports boycotts.',
    distractors: [
      'Apartheid leaders voluntarily granted universal voting rights in 1960 with zero domestic protest.',
      'The ANC relied strictly on a direct Soviet amphibious invasion of Cape Town.',
      'International banks doubled loans to Pretoria in 1986 to end racial segregation.',
    ],
    rationale: 'Relentless domestic mobilization (Soweto uprising, COSATU strikes, civic boycotts) combined with mounting international divestment, trade sanctions, and diplomatic isolation forced negotiations ending white minority rule in 1994.',
    wrongReasons: [
      'the apartheid regime violently suppressed dissent (Sharpeville 1960, Soweto 1976) for decades before negotiating.',
      'no Soviet military invasion occurred; grassroots domestic struggle and global sanctions drove reform.',
      'global divestment and financial sanctions—not increased bank loans—pressured Pretoria economically.',
    ],
  },
  {
    unit: 8, topicId: '8.7', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'challenge',
    prompt: 'Why did Cold War geopolitics intensify military dictatorships in parts of Latin America and Africa (such as Augusto Pinochet in Chile or Mobutu Sese Seko in Zaire) during the 1960s–1980s?',
    answer: 'Superpowers often backed authoritarian regimes that pledged staunch ideological alignment over democracy.',
    distractors: [
      'Both superpowers strictly cut off all weapons sales to any non-democratic ruler worldwide.',
      'Military regimes outlawed foreign mining firms and dismantled all police forces.',
      'Global Cold War tensions ended completely in 1962, leaving zero foreign involvement.',
    ],
    rationale: 'Viewing regional politics through an anti-communist or anti-capitalist lens, Cold War superpowers frequently tolerated or financed repressive military regimes that protected strategic bases, mines, or bloc loyalty.',
    wrongReasons: [
      'both the U.S. and USSR routinely armed authoritarian clients during the Cold War.',
      'regimes like Pinochet\'s Chile actively welcomed foreign capital while strengthening internal security forces.',
      'Cold War interventions persisted fiercely across Latin America, Africa, and Afghanistan through the 1980s.',
    ],
  },
  {
    unit: 8, topicId: '8.8', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did Mikhail Gorbachev\'s twin reforms of glasnost (openness) and perestroika (economic restructuring) unintentionally accelerate the 1991 collapse of the Soviet Union?',
    answer: 'Political openness unleashed long-suppressed nationalist dissent while partial market shifts deepened shortages.',
    distractors: [
      'Gorbachev ordered Red Army tanks to crush Eastern European protests in 1989.',
      'Perestroika instantly doubled Soviet consumer abundance and ended Baltic independence movements.',
      'Glasnost banned all independent newspapers and restored Stalinist purges.',
    ],
    rationale: 'Combined with unsustainable arms spending and the costly Afghan War, Gorbachev\'s refusal to use force in Eastern Europe plus glasnost critiques and faltering perestroika unraveled Communist Party control and dissolved the USSR in 1991.',
    wrongReasons: [
      'Gorbachev explicitly abandoned the Brezhnev Doctrine, allowing peaceful 1989 revolutions across Eastern Europe.',
      'awkward hybrid reforms triggered inflation and empty shelves while Baltic republics pushed swiftly for sovereignty.',
      'glasnost expanded press freedom and open historical criticism rather than reviving Stalinist terror.',
    ],
  },
  {
    unit: 8, topicId: '8.9', practiceId: 'HTS6', cognitiveProcess: 'evaluate', difficulty: 'challenge',
    prompt: 'Which overarching synthesis connects Cold War rivalry with post-1945 decolonization across Units 8.1–8.8?',
    answer: 'New decolonized states forged diverse paths shaped—yet not wholly controlled—by Cold War rivalry.',
    distractors: [
      'Cold War superpowers prevented any African or Asian colony from achieving independence before 1991.',
      'Newly independent nations uniformly copied identical U.S. or Soviet constitutions without local agency.',
      'Superpower conflict remained strictly confined to European border walls with zero global reach.',
    ],
    rationale: 'While superpower arms, aid, and proxy wars intervened heavily across Asia, Africa, and Latin America, postcolonial leaders actively exercised agency through non-alignment, mixed economies, and indigenous nationalist movements.',
    wrongReasons: [
      'over eighty nations achieved formal independence across Asia and Africa between 1945 and 1980.',
      'postcolonial states forged diverse models—from Indian democracy to Non-Aligned socialism and Islamic republics.',
      'major Cold War battles and interventions spanned Korea, Vietnam, Cuba, Chile, Angola, and Afghanistan.',
    ],
  },

  // ================= UNIT 9: GLOBALIZATION (+14 items, 9.1-9.9) =================
  {
    unit: 9, topicId: '9.1', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How did the mid-twentieth-century Green Revolution transform agriculture in Mexico, India, and Southeast Asia—and what environmental trade-off accompanied it?',
    answer: 'Hybrid grains averted famine, yet chemical fertilizers and irrigation strained soils and small farms.',
    distractors: [
      'Organic hand-tool farming eliminated all synthetic fertilizers and cut global grain output in half.',
      'High-yield wheat seeds required zero water, eliminating irrigation canals across Punjab.',
      'The Green Revolution occurred exclusively inside Western European factories without touching Asia.',
    ],
    rationale: 'Pioneered by agronomists like Norman Borlaug, dwarf wheat and rice hybrids paired with fertilizers and pesticides multiplied harvests dramatically, though higher input costs favored wealthier farms and depleted groundwater.',
    wrongReasons: [
      'the Green Revolution dramatically increased global grain yields specifically through synthetic inputs and hybrid seeds.',
      'high-yield varieties actually demanded intensive reliable irrigation, drawing down aquifers in regions like Punjab.',
      'Mexico, India, Pakistan, and the Philippines were primary epicenters of Green Revolution crop expansion.',
    ],
  },
  {
    unit: 9, topicId: '9.1', practiceId: 'HTS5', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'Why did standardized intermodal shipping containers (introduced in the 1950s–1960s) paired with digital telecommunications dramatically accelerate economic globalization?',
    answer: 'Containers slashed port loading costs and times while real-time data coordinated global supply chains.',
    distractors: [
      'Shipping containers forced factories to relocate strictly back into medieval village guilds.',
      'Container ships banned manufactured electronics from crossing the Pacific Ocean.',
      'Digital telecommunications replaced physical ocean cargo completely by teleporting raw steel.',
    ],
    rationale: 'Uniform steel containers moving seamlessly across ships, trains, and trucks cut freight handling costs over 80%, letting multinational firms split design, component fabrication, and assembly across continents.',
    wrongReasons: [
      'low-cost container freight drove sprawling global assembly networks rather than reviving local guilds.',
      'consumer electronics became one of the largest cargo categories moving across transpacific container routes.',
      'telecommunications coordinated logistics and finance, while physical goods still moved overwhelmingly by container ship.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How do leading health challenges in high-income aging nations differ from persistent disease burdens in lower-income regions in the late twentieth and twenty-first centuries?',
    answer: 'Aging wealthy nations face chronic illness; lower-income regions still combat malaria and cholera.',
    distractors: [
      'Antibiotics and vaccines eradicated all infectious diseases permanently worldwide by 1975.',
      'Wealthy nations suffer zero heart disease or diabetes while tropical regions experience zero malaria.',
      'Global average life expectancy declined steadily worldwide between 1950 and 2020.',
    ],
    rationale: 'Medical breakthroughs (penicillin, smallpox eradication, vaccines) doubled global life expectancy, creating longer-lived chronic-disease profiles in wealthy nations while poverty and clean-water gaps sustain infectious burdens elsewhere.',
    wrongReasons: [
      'while smallpox was eradicated in 1980, HIV/AIDS, malaria, tuberculosis, and COVID-19 remained major global threats.',
      'chronic non-communicable illnesses dominate aging wealthy societies while malaria persists in tropical developing zones.',
      'global average life expectancy rose dramatically from under 50 in 1950 to over 70 by 2020.',
    ],
  },
  {
    unit: 9, topicId: '9.2', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did global pandemics such as the 1918 influenza and the 2020 COVID-19 outbreak spread rapidly across every inhabited continent?',
    answer: 'Dense urban hubs, mass troop or airline travel, and interconnected trade accelerated rapid transmission.',
    distractors: [
      'Both outbreaks remained isolated inside a single rural mountain valley with zero travel links.',
      'Modern commercial jetliners completely blocked airborne respiratory viruses from crossing oceans.',
      'Vaccines prevented the 1918 influenza from reaching Europe, Africa, or Asia.',
    ],
    rationale: 'Tight global connectivity—WWI troop ships in 1918 and commercial aviation in 2020—turned regional respiratory pathogens into worldwide health and economic shocks within weeks.',
    wrongReasons: [
      'both pandemics reached virtually every continent and remote island communities rapidly.',
      'global air travel actually accelerated intercontinental pathogen movement dramatically.',
      'no influenza vaccine existed in 1918, and the pandemic infected roughly a third of humanity.',
    ],
  },
  {
    unit: 9, topicId: '9.3', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'A 2015 international climate accord signed in Paris commits nearly all nations to submit voluntary carbon-reduction pledges while wealthy states pledge climate finance for developing nations. What global tension makes environmental treaties difficult to enforce?',
    answer: 'Balancing urgent emissions cuts against developing nations\' demand for affordable energy and industrial growth.',
    distractors: [
      'Fossil-fuel combustion produces zero measurable greenhouse gases in the atmosphere.',
      'Deforestation and urban expansion have completely halted across the Amazon and Southeast Asia.',
      'Every country shares identical historical carbon emissions and identical per-capita wealth.',
    ],
    rationale: 'Because wealthy countries industrialized early on cheap coal and oil, developing economies argue for fair growth space and climate adaptation financing—making binding global emissions targets politically contentious.',
    wrongReasons: [
      'scientific consensus confirms fossil-fuel burning is the primary driver of rising atmospheric carbon dioxide.',
      'tropical deforestation for ranching, palm oil, and logging remains an active global environmental pressure.',
      'historical emissions and per-capita income differ sharply between developed and developing economies.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How did Deng Xiaoping\'s post-1978 economic reforms in China compare with free-market neoliberal reforms championed by Ronald Reagan and Margaret Thatcher in the 1980s?',
    answer: 'Both expanded private enterprise and global trade, yet China retained strict one-party Communist political control.',
    distractors: [
      'Deng Xiaoping abolished the Chinese Communist Party while Reagan nationalized U.S. banks.',
      'Thatcher expanded state ownership of British coal mines while China banned all foreign investment.',
      'Both rejected international export manufacturing in favor of closed agrarian self-sufficiency.',
    ],
    rationale: 'While Reagan and Thatcher deregulated finance, cut taxes, and privatized state firms inside Western democracies, Deng created Special Economic Zones and private farming to unleash export growth under intact Communist Party authority.',
    wrongReasons: [
      'China retained firm Communist Party rule (suppressing Tiananmen protesters in 1989) while Reagan deregulated private markets.',
      'Thatcher famously privatized British state industries, and China eagerly welcomed foreign factories into coastal zones.',
      'both shifts massively expanded global trade integration and cross-border corporate investment.',
    ],
  },
  {
    unit: 9, topicId: '9.4', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'How has the global division of labor shifted since the 1970s between older industrial economies (like the U.S. and Western Europe) and emerging Asian economies (like China, Vietnam, and Bangladesh)?',
    answer: 'Older economies shifted toward knowledge/service sectors while labor-intensive manufacturing expanded in Asia.',
    distractors: [
      'Western Europe closed all banks and universities to specialize strictly in manual textile sewing.',
      'East and South Asia banned multinational electronics and apparel factories after 1980.',
      'Global manufacturing vanished completely as humanity returned to hunting and gathering.',
    ],
    rationale: 'Multinational corporations shifted routine apparel and electronics assembly toward lower-wage, container-connected Asian hubs while high-income regions specialized increasingly in finance, software, research, and advanced services.',
    wrongReasons: [
      'Western Europe and North America moved steadily into finance, engineering, software, and healthcare services.',
      'Asian export zones became the primary global hub of electronics, apparel, and machinery assembly.',
      'global industrial output reached historic highs across redistributed international supply chains.',
    ],
  },
  {
    unit: 9, topicId: '9.5', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'moderate',
    prompt: 'Adopted by the UN General Assembly in 1948, how did the Universal Declaration of Human Rights (UDHR) influence post-1945 global reform movements?',
    answer: 'It provided a shared international moral benchmark cited by civil rights, feminist, and anti-apartheid activists.',
    distractors: [
      'It immediately created a single global police army that ended all dictatorships by 1950.',
      'It legally guaranteed colonial empires permanent ownership of African and Asian territories.',
      'It excluded women and religious minorities from basic educational and legal protections.',
    ],
    rationale: 'Although non-binding as a treaty itself, the UDHR articulated universal civil, political, and social rights—inspiring subsequent conventions on women\'s rights (CEDAW), indigenous dignity, and anti-apartheid solidarity.',
    wrongReasons: [
      'the UDHR lacked an automatic enforcement army, so abuses persisted even as activists used it for pressure.',
      'the UDHR affirmed equal human dignity and fueled anti-colonial demands rather than defending empires.',
      'the declaration explicitly affirmed equal rights regardless of race, sex, language, or religion.',
    ],
  },
  {
    unit: 9, topicId: '9.5', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'What shared cultural and political goal drove the Négritude movement (led by Aimé Césaire and Léopold Sédar Senghor) and post-1950 Indigenous rights advocacy across the Americas and Oceania?',
    answer: 'Reclaiming cultural pride, ancestral languages, and legal equality against colonial assimilation.',
    distractors: [
      'Erasing African and Indigenous languages permanently in favor of European colonial norms.',
      'Expanding European settler land seizures inside African and Amazonian homelands.',
      'Replacing international human-rights forums with absolute monarchies.',
    ],
    rationale: 'Both movements challenged Eurocentric hierarchies—affirming Black artistic heritage, Indigenous land treaties, and linguistic survival as vital foundations of political dignity and postcolonial identity.',
    wrongReasons: [
      'both movements explicitly fought colonial cultural erasure by celebrating ancestral languages and heritage.',
      'Indigenous advocacy actively defended ancestral land rights against commercial and state encroachment.',
      'both movements used literature, international law, and civic mobilization for egalitarian human rights.',
    ],
  },
  {
    unit: 9, topicId: '9.6', practiceId: 'HTS2', cognitiveProcess: 'analyze', difficulty: 'foundational',
    prompt: 'How do global phenomena such as FIFA World Cup broadcasts, K-pop, Bollywood cinema, and regional adaptations of global fast-food menus illustrate cultural globalization?',
    answer: 'Mass media spreads shared global culture while local societies adapt and export their own distinct traditions.',
    distractors: [
      'Cultural influence flows strictly one way from Europe to Asia with zero Asian cultural exports.',
      'Every nation worldwide has banned foreign films, music, and international sports since 1995.',
      'Global consumer brands sell identical unmodified menus everywhere regardless of dietary laws.',
    ],
    rationale: 'Cultural globalization is multidirectional and hybridized: Korean pop, Japanese anime, Nollywood, and Bollywood reach global audiences while multinational chains localize menus (e.g., vegetarian dishes in India).',
    wrongReasons: [
      'K-pop, anime, Bollywood, reggae, and Latin music prove global cultural flow is strongly multidirectional.',
      'streaming platforms and satellite broadcasts have massively expanded cross-border entertainment exchange.',
      'global brands routinely localize ingredients and menus to respect regional dietary customs and tastes.',
    ],
  },
  {
    unit: 9, topicId: '9.7', practiceId: 'HTS5', cognitiveProcess: 'explain', difficulty: 'moderate',
    prompt: 'Why did the 1999 "Battle in Seattle" protests against the World Trade Organization (WTO) and subsequent anti-globalization movements draw a broad coalition of unions, environmentalists, and small farmers?',
    answer: 'Critics argued unregulated corporate trade depressed wages, weakened labor/ecological rules, and undercut local farms.',
    distractors: [
      'Protesters demanded abolishing all environmental standards and banning labor unions worldwide.',
      'Demonstrators campaigned to eliminate tariffs completely so multinational banks could write national laws.',
      'Protesters sought to dissolve the internet and restore nineteenth-century colonial empires.',
    ],
    rationale: 'Critics of neoliberal institutions (WTO, IMF structural adjustment) contended that free-trade rules prioritized corporate investors over domestic manufacturing jobs, small-scale farmers, public services, and ecological safeguards.',
    wrongReasons: [
      'labor and green coalitions rallied specifically TO strengthen environmental and worker protections.',
      'anti-WTO demonstrators opposed unchecked corporate deregulation rather than demanding tariff elimination.',
      'protesters actively used early internet networks to demand fairer democratic trade rather than colonial empires.',
    ],
  },
  {
    unit: 9, topicId: '9.7', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How do economic nationalism (such as Brexit or protective tariffs) and local "fair-trade" / Buy Local movements represent two distinct responses to globalization?',
    answer: 'Economic nationalism reasserts state border/tariff control; fair-trade networks seek ethical cross-border equity.',
    distractors: [
      'Both advocate abolishing national sovereignty completely under one single global government.',
      'Fair-trade labels prohibit purchasing coffee or cocoa grown by developing-world farmers.',
      'Brexit aimed to expand European Union parliamentary authority over British trade law.',
    ],
    rationale: 'Backlash against globalization splits along multiple lines: populist nationalism withdraws from supranational integration (like the UK leaving the EU), while fair-trade advocates reform global supply chains to guarantee living producer wages.',
    wrongReasons: [
      'economic nationalism explicitly strengthens national borders and sovereignty rather than creating a world government.',
      'fair-trade certification actively connects consumers with developing-world farmers at fairer guaranteed prices.',
      'Brexit specifically withdrew the United Kingdom from European Union institutions and single-market rules.',
    ],
  },
  {
    unit: 9, topicId: '9.8', practiceId: 'HTS4', cognitiveProcess: 'compare', difficulty: 'moderate',
    prompt: 'How do the United Nations (UN), the World Bank/IMF, and regional blocs such as the European Union (EU) and ASEAN serve distinct roles in post-1945 global governance?',
    answer: 'The UN coordinates diplomacy/peacekeeping, Bretton Woods banks guide finance, and regional blocs deepen trade.',
    distractors: [
      'The EU operates strictly as a military alliance inside South America with zero shared currency.',
      'The World Bank deploys combat peacekeepers while ASEAN writes binding U.S. tax codes.',
      'All international organizations dissolved immediately after the Soviet Union fell in 1991.',
    ],
    rationale: 'Postwar international architecture layered global diplomatic forums (UN), financial stability and development lenders (IMF, World Bank), and regional economic communities (EU single market/euro, ASEAN, African Union).',
    wrongReasons: [
      'the European Union is a European political-economic union featuring a single market and euro currency.',
      'peacekeeping belongs to the UN Security Council, while ASEAN coordinates Southeast Asian regional diplomacy.',
      'the EU, WTO (1995), ASEAN, and UN expanded their roles substantially after 1991.',
    ],
  },
  {
    unit: 9, topicId: '9.9', practiceId: 'HTS6', cognitiveProcess: 'evaluate', difficulty: 'challenge',
    prompt: 'Looking across the entire AP World History: Modern span (1200 CE–Present), which synthesis best captures both long-term continuity and radical change in the twenty-first century?',
    answer: 'Trade endures, yet digital speed, fossil-fuel scale, and global rights mark radical change.',
    distractors: [
      'Modern globalization erased all religious, linguistic, and national identities by 2010.',
      'Global connectivity has declined steadily since 1450 as nations sealed every ocean lane.',
      'Economic inequality between and within nations disappeared completely after 1945.',
    ],
    rationale: 'From Silk Road caravans to fiber-optic cables and container fleets, cross-regional exchange has continuously reshaped societies—yet twenty-first-century velocity, planetary climate impact, universal rights norms, and global institutions operate on a wholly new scale.',
    wrongReasons: [
      'religious, ethnic, and national identities remain powerful political and cultural forces worldwide.',
      'transoceanic trade, migration, and digital exchange have expanded dramatically since 1450.',
      'while extreme poverty declined sharply in parts of Asia, stark wealth inequalities persist both between and within nations.',
    ],
  },
];

module.exports = { APWH_DEEPENING_U6_U9 };

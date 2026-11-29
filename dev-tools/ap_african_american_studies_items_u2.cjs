#!/usr/bin/env node
'use strict';

// AP African American Studies Original Item Bank: Unit 2 (76 items, topics 2.1-2.24, min 3/topic)
// Unit 2: Freedom, Enslavement, and Resistance

const APAAS_ITEMS_U2 = [
  // Topic 2.1 (4 items)
  {
    unit: 2, topicId: '2.1', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What distinction does West African-born free conquistador and settler Juan Garrido hold in early sixteenth-century North American and Mexican history?',
    answer: 'He joined expeditions to Florida and Mexico and pioneered early wheat farming',
    distractors: [
      'He commanded the first British Royal Navy squadron landing at Jamestown in 1619',
      'He drafted Virginia\'s 1662 hereditary maternal slavery statute in Williamsburg',
      'He led the 1839 shipboard mutiny aboard the Spanish schooner La Amistad',
    ],
    rationale: 'Born in West Africa and migrating via Lisbon and Seville, free Afro-Iberian Juan Garrido participated in expeditions to Puerto Rico, Florida (1513), and Mexico, later petitioning the Spanish crown for a pension.',
    wrongReasons: [
      'Garrido sailed with Spanish expeditions a full century before 1619 English Jamestown arrivals.',
      'Virginia\'s 1662 partus sequitur ventrem law was passed more than a century after Garrido lived in Mexico City.',
      'Sengbe Pieh (Cinque) led the 1839 Amistad rebellion three hundred years after Garrido\'s sixteenth-century travels.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did enslaved Moroccan-born explorer Estevanico (Mustafa Azemmouri) play a decisive role during the 1528-1539 Spanish expeditions across the Gulf Coast and American Southwest?',
    answer: 'He served as a skilled multilingual healer, scout, and diplomat with Indigenous nations',
    distractors: [
      'He governed Spanish St. Augustine as viceroy and founded Fort Mose in 1738',
      'He drafted anti-slavery petitions inside colonial Philadelphia\'s Quaker meetings',
      'He mapped the northern St. Lawrence River exclusively for French fur trappers',
    ],
    rationale: 'One of only four survivors of the Narvaez expedition, Estevanico mastered Indigenous languages and diplomacy across Texas and New Mexico before leading scouts ahead of Fray Marcos de Niza toward Zuni.',
    wrongReasons: [
      'Fort Mose was established two centuries later in 1738 under Francisco Menendez rather than sixteenth-century Estevanico.',
      'Philadelphia was not founded until 1682, nearly 150 years after Estevanico traversed the Southwest.',
      'Estevanico explored Florida, Texas, northern Mexico, and New Mexico under Spanish expeditions rather than French Canada.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his 1538 probanza de merito (petition of merit) submitted to the Spanish crown, Juan Garrido enumerated thirty years of military service and agricultural labor in New Spain. What does this primary source reveal about early Atlantic Africans?',
    answer: 'Free ladinos actively navigated Spanish imperial legal channels to claim rewards',
    distractors: [
      'Spanish royal courts refused to accept written petitions from Afro-Iberian residents',
      'Every person of African descent in sixteenth-century Mexico worked strictly on sugar mills',
      'Free Africans possessed zero literacy or familiarity with Iberian legal procedures',
    ],
    rationale: 'Garrido\'s surviving royal petition shows how multilingual Atlantic creoles used established Iberian legal customs to document military service, assert free status, and seek land or pensions.',
    wrongReasons: [
      'the survival of Garrido\'s official petition in Spain\'s Archives of the Indies proves Afro-Iberian men used crown legal processes.',
      'while many enslaved Africans labored on estates and mines, free Black soldiers, artisans, and farmers also inhabited New Spain.',
      'ladinos like Garrido understood Spanish law, Catholicism, and administrative petitioning intimately.',
    ],
  },
  {
    unit: 2, topicId: '2.1', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why does beginning Unit 2 with sixteenth-century figures like Juan Garrido and Estevanico significantly alter traditional narratives of Black history in North America?',
    answer: 'It shows Africans entered North America as free and enslaved actors well before 1619',
    distractors: [
      'It proves chattel slavery never developed inside Spanish Florida or colonial Mexico',
      'It confirms English Virginia settlers treated all 1619 arrivals as permanent peers',
      'It demonstrates Indigenous nations never encountered Africans before the Civil War',
    ],
    rationale: 'Highlighting Afro-Iberians in 1513 Florida and 1530s Texas broadens Black American origins beyond a single English Virginia date while illustrating the complex spectrum between free ladinos and enslaved explorers.',
    wrongReasons: [
      'chattel slavery already existed across early Spanish colonies—Estevanico himself was enslaved even while serving as a vital scout.',
      'racialized laws tightened steadily in seventeenth-century Virginia rather than granting permanent equal standing to African arrivals.',
      'Estevanico and early Afro-Iberians interacted extensively with Indigenous communities across Florida and the Southwest in the 1530s.',
    ],
  },
  // Topic 2.2 (4 items)
  {
    unit: 2, topicId: '2.2', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which African coastal regions supplied the largest shares of enslaved captives brought directly to British North America and the United States during the transatlantic slave trade?',
    answer: 'West Central Africa, Senegambia, Sierra Leone, the Gold Coast, and Bight of Biafra',
    distractors: [
      'Mediterranean Morocco, Tunisia, and coastal Egypt along the Nile Delta',
      'Exclusively Madagascar and southern South Africa around the Cape of Good Hope',
      'Inland highland Ethiopia and Aksumite Red Sea ports north of Somalia',
    ],
    rationale: 'Voyage records show West Central Africa (Angola/Kongo) supplied roughly a quarter of direct U.S. arrivals, alongside large cohorts from Senegambia, Sierra Leone, the Gold Coast, and the Bight of Biafra.',
    wrongReasons: [
      'North African Mediterranean states lay outside the primary sub-Saharan Atlantic slaving departure zones.',
      'Madagascar and the Cape supplied only a tiny fraction compared with West Central and West African embarkation ports.',
      'northeastern highland Ethiopia was not a major source of transatlantic voyages bound for British North America.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Eighteenth-century South Carolina newspaper broadsides frequently advertised incoming slaving ships specifically from the "Windward and Rice Coast" (Senegambia and Sierra Leone). Why did Lowcountry planters target captives from this exact departure zone?',
    answer: 'To exploit West Africans\' specialized tidal-irrigation and rice-cultivation expertise',
    distractors: [
      'Because English planters already knew how to engineer tropical rice paddies unaided',
      'Because Senegambian captives spoke fluent Dutch and preferred cold mountain wheat',
      'Because British law banned Virginia and Carolina ports from receiving Kongo captives',
    ],
    rationale: 'Enslaved growers from Senegambia and Sierra Leone possessed centuries-old knowledge of sluice gates, salt-water drainage, and mortar-and-pestle milling that turned South Carolina\'s coastal swamps into immense rice wealth.',
    wrongReasons: [
      'English colonists lacked prior tropical wet-rice agricultural knowledge and depended directly on West African ecological expertise.',
      'planters targeted the Rice Coast for agricultural engineering skills suited to hot coastal wetlands rather than cold mountain wheat.',
      'West Central African (Kongo/Angola) captives arrived in huge numbers in South Carolina alongside Senegambian rice growers.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Roughly 12.5 million Africans embarked on transatlantic slave ships, yet only about 10.7 million survived to disembark in the Americas. What primary cause accounts for the roughly 1.8 million people lost during the oceanic crossing?',
    answer: 'Extreme overcrowding, dysentery, scurvy, violence, and despair aboard Middle Passage ships',
    distractors: [
      'Voluntary disembarkation onto Pacific islands halfway through the Atlantic crossing',
      'Rapid European medical campaigns ending infectious outbreaks on slaving decks by 1650',
      'Natural volcanic eruptions destroying nearly every coastal harbor in Brazil',
    ],
    rationale: 'Chained tightly below decks with minimal air, tainted water, epidemic disease, and brutal discipline during the 6-to-12-week Middle Passage produced catastrophic mortality averaging roughly 15 percent.',
    wrongReasons: [
      'transatlantic voyages crossed the Atlantic between Africa and the Americas without visiting Pacific islands.',
      'profit-driven "tight-packing" maximized cargo density at the deliberate cost of severe disease and human death.',
      'mortality resulted from inhumane shipboard conditions and brutality rather than volcanic harbor eruptions.',
    ],
  },
  {
    unit: 2, topicId: '2.2', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the geographic origins of enslaved Africans disembarking in Charleston, South Carolina differ from those arriving in Virginia\'s Chesapeake tobacco ports, shaping regional Black culture?',
    answer: 'Larger West Central African and Rice Coast cohorts sustained deep Gullah linguistic ties',
    distractors: [
      'Chesapeake planters imported zero captives from the Bight of Biafra before 1800',
      'South Carolina stopped importing Africans entirely before 1700 while Virginia continued',
      'Both colonies received identical percentages solely from East African Swahili ports',
    ],
    rationale: 'High concentrations of Senegambian, Sierra Leonean, and Kongolese captives on isolated Lowcountry coastal islands nurtured the distinct Gullah Geechee creole language, basketry, and ring shouts, while Igbo (Bight of Biafra) cohorts strongly shaped Virginia.',
    wrongReasons: [
      'the Bight of Biafra (including Igbo peoples) was actually one of the top departure zones supplying colonial Virginia.',
      'South Carolina imported massive numbers of Africans well into the late eighteenth century and briefly reopened trade in 1804-1807.',
      'both mainland colonies drew overwhelmingly from West and West Central Africa rather than Swahili Indian Ocean ports.',
    ],
  },
  // Topic 2.3 (4 items)
  {
    unit: 2, topicId: '2.3', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did escalating European demand for captives in exchange for firearms and manufactured goods destabilize West and West Central African societies between 1500 and 1850?',
    answer: 'Gun-slave cycles fueled regional warfare, raids, and severe demographic loss',
    distractors: [
      'Transatlantic slaving fostered lasting peace and balanced urban growth across West Africa',
      'African states universally refused European firearms and ended coastal forts by 1600',
      'Slave trading removed only elderly retirees without affecting young adult labor',
    ],
    rationale: 'States facing armed neighbors felt pressured to acquire European muskets by raiding interior populations—draining millions of prime-age young men and women and fracturing long-standing political and agricultural stability.',
    wrongReasons: [
      'historians document severe warfare, community displacement, and economic distortion across major slaving corridors.',
      'intense competition among rival kingdoms made resisting imported firearms nearly impossible for many coastal states.',
      'transatlantic buyers overwhelmingly targeted healthy young adults, robbing West African communities of vital farmers and parents.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his 1789 autobiography, Olaudah Equiano described being kidnapped as a boy from his Igbo village, marched through inland trading stations, and held inside coastal stone dungeons before boarding a ship. What three-stage ordeal does his account document?',
    answer: 'Interior capture and march, coastal barracoon confinement, and oceanic Middle Passage',
    distractors: [
      'Voluntary apprenticeship in London followed by paid farming in Barbados',
      'Peaceful overland pilgrimage across the Sahara Desert to Cairo universities',
      'Immediate manumission upon reaching coastal European trading castles',
    ],
    rationale: 'Before ships even sailed, millions endured violent interior capture, grueling chained coffle marches to coastal castles like Elmina or Cape Coast, and prolonged terror inside dark dungeons awaiting embarkation.',
    wrongReasons: [
      'Equiano\'s narrative recounts traumatic childhood kidnapping and brutal commodification rather than voluntary paid apprenticeship.',
      'the transatlantic ordeal moved captives westward from African interiors toward coastal forts rather than across Saharan pilgrimage routes.',
      'coastal forts functioned as holding prisons branding and selling captives onto slavers rather than granting freedom.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the skewed gender ratio of the transatlantic slave trade—which took roughly two men for every woman—reshape family and social structures inside West Africa?',
    answer: 'Greater proportions of women stayed behind, expanding female agricultural work and polygyny',
    distractors: [
      'West African populations became predominantly male across coastal farming towns',
      'Women were excluded from village farming and market trading after 1700',
      'Equal numbers of men and women left Africa, leaving local ratios unchanged',
    ],
    rationale: 'Because American plantation buyers preferred male laborers while African domestic markets valued female labor, demographic imbalances in several West African regions expanded women\'s economic burdens and altered marriage patterns.',
    wrongReasons: [
      'removing roughly twice as many males as females tilted remaining West African coastal adult demographics toward women.',
      'women assumed even greater agricultural and commercial market leadership inside affected West African communities.',
      'ship manifests consistently show roughly a 2:1 male-to-female embarkation ratio across major Atlantic routes.',
    ],
  },
  {
    unit: 2, topicId: '2.3', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did some West African communities actively resist capture during the height of the transatlantic slave trade?',
    answer: 'Relocating to fortified hilltop towns, marshlands, and defensive architectural compounds',
    distractors: [
      'Surrendering voluntarily to coastal captains to obtain free European passages',
      'Dismantling village walls and dispersing all agricultural food supplies openly',
      'Forming a single pan-continental African naval fleet blocking Lisbon harbor',
    ],
    rationale: 'Archaeology across West Africa reveals ingenious defensive adaptations—fortified clay walls, thorny tree barriers, hidden lacustrine stilt villages like Ganvie, and rugged highland retreats protecting families from slave raiders.',
    wrongReasons: [
      'communities resisted capture fiercely through flight, fortification, and armed defense rather than surrendering willingly.',
      'defensive resistance relied on strengthening walls, hidden granaries, and natural swamp barriers rather than lowering defenses.',
      'no unified continental navy existed to blockade Portugal; resistance operated locally through terrain, diplomacy, and armed defense.',
    ],
  },
  // Topic 2.4 (4 items)
  {
    unit: 2, topicId: '2.4', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In 1839, Mende captive Sengbe Pieh (Cinque) led fellow Africans to seize control of the Spanish schooner La Amistad off Cuba before the vessel drifted into U.S. waters. What landmark ruling did the U.S. Supreme Court issue in 1841?',
    answer: 'Because Spain banned Atlantic imports, the kidnapped Africans were free to resist and return home',
    distractors: [
      'The court ordered the Mende captives returned immediately to Cuban sugar planters',
      'The ruling abolished domestic chattel slavery across all southern U.S. states in 1841',
      'Justices ruled African captives lacked legal standing to testify inside any federal court',
    ],
    rationale: 'Defended by abolitionists and former President John Quincy Adams, the Mende captives won a 7-1 Supreme Court victory recognizing their illegal kidnapping under Spanish treaties and securing their return to Sierra Leone.',
    wrongReasons: [
      'the Supreme Court rejected Spanish diplomatic demands and freed the surviving Mende captives.',
      'the ruling applied narrowly to illegal transatlantic kidnapping under international treaties and left U.S. domestic slavery untouched.',
      'through Mende interpreters recruited by abolitionists, Sengbe Pieh and companions testified powerfully in federal court.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When British abolitionists circulated the 1788 architectural engraving Description of a Slave Ship (the Brooks), showing 454 tightly packed human figures lying head-to-toe below decks, why did this visual source become a watershed for antislavery organizing?',
    answer: 'Clinical schematic precision made the dehumanizing cruelty of tight-packing undeniable',
    distractors: [
      'Its festive watercolor scenes portrayed Middle Passage decks as comfortable cabins',
      'It proved slave captains obeyed humane spacing regulations without crowding decks',
      'It remained sealed inside secret British naval vaults until the twentieth century',
    ],
    rationale: 'Drawing upon Parliament\'s own measurements of the Liverpool ship Brooks, the stark overhead diagram stripped away pro-slavery euphemisms, turning abstract shipping tonnage into shocking moral evidence across Britain and the United States.',
    wrongReasons: [
      'the stark black-and-white technical schematic exposed horrific crowding rather than painting comfortable passenger cabins.',
      'even showing the legally reduced 1788 limit—less than the 600+ previously crammed aboard—the diagram horrified readers.',
      'abolitionists printed thousands of copies for pamphlets, posters, and public meetings across Europe and America.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Beyond armed mutinies, what everyday forms of shipboard resistance forced slaving captains to hire extra armed guards and install iron deck netting?',
    answer: 'Hunger strikes, jumping overboard, singing coded laments, and refusing obedience',
    distractors: [
      'Filing immediate civil breach-of-contract lawsuits with maritime insurance judges',
      'Voting out cruel ship captains during democratic mid-ocean crew assemblies',
      'Publishing daily printed newspapers from below-deck wooden printing presses',
    ],
    rationale: 'Captives resisted dehumanization relentlessly—forcing crews to use cruel force-feeding devices (speculum oris), mount anti-suicide netting, and maintain costly heavily armed crews that raised slaving overhead.',
    wrongReasons: [
      'chained captives aboard mid-Atlantic vessels had zero access to civil courts or insurance tribunals.',
      'violent armed coercion rather than democratic crew voting governed slave-ship decks.',
      'captives lacked printing presses below decks, relying instead on bodily defiance, coordinated mutiny, and oral song.',
    ],
  },
  {
    unit: 2, topicId: '2.4', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the economic cost of African shipboard resistance influence the broader history of the transatlantic slave trade?',
    answer: 'Higher security crews, iron barriers, and insurance rates reduced total numbers embarked',
    distractors: [
      'Rebellions made voyages far cheaper so captains carried twice as many ships annually',
      'Captains stopped carrying shackles and weapons altogether to lower cargo weights',
      'Shipboard revolts ended Portuguese trading to Brazil permanently by 1680',
    ],
    rationale: 'Historians estimate that armed guards, heavy barricado walls, firearms, and elevated marine-insurance premiums required to suppress constant African resistance prevented hundreds of thousands of additional people from being trafficked.',
    wrongReasons: [
      'rebellions increased crew payrolls, fortifications, and insurance premiums significantly, squeezing slaving profit margins.',
      'fear of insurrection caused captains to carry far more chains, cannons, and guards than ordinary merchant ships.',
      'Portuguese and Brazilian slaving persisted intensely until Brazil finally suppressed imports in 1850.',
    ],
  },
  // Topic 2.5 (3 items)
  {
    unit: 2, topicId: '2.5', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why do historians of African American Studies refer to the post-1808 U.S. domestic slave trade as the "Second Middle Passage"?',
    answer: 'Over one million enslaved people were forcibly torn from families and marched South',
    distractors: [
      'Congress reopened direct African slave imports into New Orleans after 1820',
      'Free Northern workers voluntarily relocated south to manage cotton gins',
      'Enslaved families traveled together intact aboard luxury passenger steamers',
    ],
    rationale: 'After the 1808 foreign import ban coincided with Eli Whitney\'s cotton gin and Deep South land seizures, interstate traders forcibly sold and coffle-marched over a million Upper South people to cotton and sugar states.',
    wrongReasons: [
      'the 1808 federal import ban remained law; the Second Middle Passage operated domestically within U.S. borders.',
      'the migration consisted of coerced chained coffles and auction sales of enslaved Black people, not voluntary wage relocation.',
      'domestic auctions routinely ripped spouses, parents, and children apart permanently across distant states.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his 1853 memoir Twelve Years a Slave, freeborn New Yorker Solomon Northup describes traders "blacking" gray hair, greasing skin, and drilling captives to smile and dance before buyers enter the auction pen. What does this practice expose?',
    answer: 'Domestic traders staged deceptive physical performances to inflate human market prices',
    distractors: [
      'Slave auctions were joyful community festivals celebrating family reunions',
      'Buyers paid strictly equal fixed wages regardless of an enslaved person\'s age',
      'Traders relied solely on voluntary written resumes submitted by enslaved artisans',
    ],
    rationale: 'Northup\'s eyewitness testimony unmasks the calculated commercial cruelty of the domestic trade—disguising age, illness, and grief to maximize cash bids at hubs like Richmond, Charleston, and New Orleans.',
    wrongReasons: [
      'coerced dancing and forced smiles masked profound trauma and terror of permanent family separation.',
      'auctions priced human beings strictly by perceived physical labor value and reproductive capacity rather than paying wages.',
      'enslaved people endured humiliating bodily inspection under threat of the whip rather than submitting voluntary resumes.',
    ],
  },
  {
    unit: 2, topicId: '2.5', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the domestic slave trade reshape the geographic distribution of the enslaved African American population between 1800 and 1860?',
    answer: 'Massive forced transfers shifted Black populations from Virginia/Maryland to the Deep South',
    distractors: [
      'Enslaved populations concentrated almost entirely inside New England factory towns',
      'Upper South tobacco estates expanded faster than Mississippi and Alabama cotton',
      'The total enslaved population in the United States shrank by half between 1808 and 1860',
    ],
    rationale: 'Soil exhaustion in the Chesapeake paired with booming cotton and sugar profits in Alabama, Mississippi, Louisiana, and Texas drove a relentless southwestward forced migration of enslaved labor.',
    wrongReasons: [
      'northern states enacted gradual emancipation by the early 1800s while slavery surged across the Gulf South.',
      'Deep South cotton expansion vastly outpaced declining Upper South tobacco demand, turning Virginia into a net exporter of captives.',
      'driven by natural increase and forced reproduction, the U.S. enslaved population quadrupled to nearly 4 million by 1860.',
    ],
  },
  // Topic 2.6 (3 items)
  {
    unit: 2, topicId: '2.6', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the "task system" of enslaved labor on Lowcountry South Carolina and Georgia rice plantations differ from the "gang system" on Deep South cotton plantations?',
    answer: 'Task laborers gained modest personal time after daily quotas; gang laborers worked dusk-to-dawn',
    distractors: [
      'Task laborers received full legal citizenship and salaries while gang laborers worked unpaid',
      'Gang system plantations operated strictly inside urban northern shipyards',
      'Task workers were banned from tending small family vegetable plots or baskets',
    ],
    rationale: 'While both systems rested on violent coercion, completing assigned daily rice tasks let Lowcountry families tend provision gardens, fish, weave sweetgrass baskets, and sustain tight-knit Gullah communities.',
    wrongReasons: [
      'both task and gang workers remained legally enslaved unpaid chattel without citizenship rights.',
      'the gang system—supervised continuously by drivers and overseers—dominated rural Deep South cotton and sugar plantations.',
      'after-task family gardens and craft production were a defining feature distinguishing Lowcountry task plantations.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Beyond field crops like cotton, rice, and tobacco, what vital economic roles did skilled enslaved artisans perform across antebellum Southern towns and plantations?',
    answer: 'Blacksmiths, carpenters, seamstresses, boat pilots, and ironworkers built Southern infrastructure',
    distractors: [
      'Slave laws prohibited enslaved workers from touching any iron forge or carpentry tool',
      'Skilled trades were reserved strictly for imported European guild masters on plantations',
      'Enslaved artisans kept full ownership of all wages earned when hired out',
    ],
    rationale: 'Skilled enslaved craftspeople—including famed Charleston ironworker Philip Simmons\'s predecessors, brickmasons, cooks, and seamstresses like Elizabeth Keckley—powered Southern urban and rural economies while sometimes negotiating modest mobility.',
    wrongReasons: [
      'plantations and Southern cities relied heavily on enslaved blacksmiths, coopers, and carpenters for daily economic operations.',
      'enslavers trained enslaved artisans specifically to avoid paying free white craftsmen high urban wages.',
      'when enslavers "hired out" skilled enslaved workers, owners legally claimed the vast majority—often all—of their wages.',
    ],
  },
  {
    unit: 2, topicId: '2.6', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Which economic evidence best demonstrates how enslaved Black labor propelled industrial and financial growth across the entire United States—not solely the plantation South?',
    answer: 'Raw slave-grown cotton fueled New England textile mills, New York banks, and shipping',
    distractors: [
      'Northern merchants refused to insure Southern cotton ships or sell plantation cloth',
      'Southern cotton exports accounted for less than one percent of total U.S. foreign trade',
      'Wall Street banks were legally barred from accepting enslaved people as loan collateral',
    ],
    rationale: 'Enslaved labor made cotton America\'s leading export (over half of all U.S. exports by 1860), enriching New England textile factories, Northern maritime insurers, and Wall Street lenders accepting enslaved mortgages.',
    wrongReasons: [
      'New York and Boston shippers, insurers, and manufacturers profited deeply from financing and weaving slave-grown cotton.',
      'cotton represented more than 50 percent of total U.S. export value on the eve of the Civil War.',
      'Northern and European banks routinely extended credit backed directly by mortgages on enslaved people and plantation land.',
    ],
  },
  // Topic 2.7 (3 items)
  {
    unit: 2, topicId: '2.7', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What primary legal function did colonial and antebellum "slave codes"—such as South Carolina\'s 1740 Negro Act—serve across slaveholding jurisdictions?',
    answer: 'Codifying enslaved people as chattel property while restricting movement, literacy, and assembly',
    distractors: [
      'Guaranteeing enslaved workers paid holidays, jury trials, and public literacy schools',
      'Outlawing physical punishment by plantation overseers across southern counties',
      'Establishing automatic emancipation after seven years of indentured plantation service',
    ],
    rationale: 'Expanded sharply after uprisings like Stono (1739) and Nat Turner (1831), slave codes policed Black mobility via passes, banned reading/writing and drums, and shielded enslavers from legal accountability.',
    wrongReasons: [
      'slave codes explicitly criminalized teaching enslaved people to read and denied them impartial jury rights or testimony against whites.',
      'colonial laws immunized enslavers and overseers even when extreme physical brutality caused death.',
      'unlike temporary European indentured servitude, chattel slave codes enforced lifelong hereditary bondage.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In Dred Scott v. Sandford (1857), Chief Justice Roger B. Taney ruled against Dred and Harriet Scott\'s decade-long freedom suit. What sweeping constitutional claim did Taney make beyond rejecting Scott\'s individual freedom?',
    answer: 'That no Black person—free or enslaved—could ever be a U.S. citizen under the Constitution',
    distractors: [
      'That free Northern Black men held full federal voting rights across every territory',
      'That Congress possessed total authority to abolish slavery immediately inside Missouri',
      'That Harriet Scott\'s residency in Wisconsin emancipated all Missouri families',
    ],
    rationale: 'Taney declared Black Americans had "no rights which the white man was bound to respect," stripped free Black people of federal citizenship, and struck down the Missouri Compromise—accelerating national crisis and later necessitating the 14th Amendment.',
    wrongReasons: [
      'Taney notoriously denied citizenship to freeborn Northern Black citizens as well as enslaved Southerners.',
      'Taney actually invalidated the 1820 Missouri Compromise, claiming Congress could not ban slavery in federal territories.',
      'both Dred and Harriet Scott lost their federal freedom suit before being manumitted privately shortly afterward.',
    ],
  },
  {
    unit: 2, topicId: '2.7', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the legal concept of "freedom suits" filed by enslaved women such as Elizabeth Freeman (Mum Bett) in 1781 Massachusetts demonstrate Black legal agency?',
    answer: 'Enslaved plaintiffs used state constitutional language to win court-ordered emancipation',
    distractors: [
      'Enslaved people never entered colonial or early republic courtrooms to challenge bondage',
      'Massachusetts judges ruled the 1780 state constitution protected hereditary slavery',
      'Elizabeth Freeman relied solely on violent urban riots rather than court petitions',
    ],
    rationale: 'Hearing the 1780 Massachusetts Constitution declare all people "born free and equal," Elizabeth Freeman sued in Brom and Bett v. Ashley (1781), winning her freedom and helping dismantle legal slavery in Massachusetts.',
    wrongReasons: [
      'hundreds of enslaved plaintiffs—especially women like Mum Bett and Quock Walker—filed persistent freedom suits across American courts.',
      'the Massachusetts courts agreed with Freeman and Walker that slavery conflicted directly with the 1780 state constitution.',
      'Freeman deliberately employed legal counsel and state constitutional arguments inside Berkshire County court.',
    ],
  },
  // Topic 2.8 (3 items)
  {
    unit: 2, topicId: '2.8', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did colonial lawmakers in Virginia pass the 1662 partus sequitur ventrem law and tighten racial boundaries sharply after Bacon\'s Rebellion (1676)?',
    answer: 'To lock African ancestry into lifelong bondage and divide Black workers from poor whites',
    distractors: [
      'Because seventeenth-century scientists discovered fixed biological differences in legal rights',
      'To merge European indentured servants and enslaved Africans into one multiracial guild',
      'Because England ordered Virginia to abolish racial distinctions across Chesapeake farms',
    ],
    rationale: 'Alarmed when enslaved Africans and poor white servants united during Bacon\'s Rebellion, planter elites constructed racial caste legally—granting poor whites modest privileges while cementing hereditary Black chattel status.',
    wrongReasons: [
      'race was socially and legally constructed by statutes to justify labor exploitation rather than grounded in biological destiny.',
      'planter elites deliberately broke up multiracial servant-slave solidarity by writing racial privilege into law.',
      'colonial Virginia burgesses actively enacted racialized slave codes with royal imperial tolerance to protect tobacco profits.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comparing seventeenth-century Virginia tax laws (1643, taxing African women\'s field labor unlike English women\'s) with later "one-drop" ancestry statutes across U.S. states demonstrates which core AP AAS concept?',
    answer: 'Racial classifications shifted across time and law to protect economic and social hierarchies',
    distractors: [
      'Racial categories remained scientifically identical across every U.S. state from 1619 to 1960',
      'Colonial lawmakers treated African and English women identically under tax statutes',
      'Free people of mixed ancestry automatically gained full white legal status everywhere',
    ],
    rationale: 'From early gendered labor taxes to varying state blood-quantum and "one-drop" rules, legal definitions of Blackness evolved deliberately to expand enslaved property and enforce white supremacy.',
    wrongReasons: [
      'state legal definitions of racial categories varied widely across jurisdictions and shifted repeatedly over three centuries.',
      'Virginia\'s 1643 tithable statute specifically singled out African women as taxable agricultural labor while exempting English women.',
      'matrilineal slave laws and later one-drop rules classified mixed-race children of enslaved mothers as Black and enslaved.',
    ],
  },
  {
    unit: 2, topicId: '2.8', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the 1662 partus sequitur ventrem statute compound both racial and gendered exploitation of enslaved Black women?',
    answer: 'It turned enslaved women\'s childbirth into enslavers\' profit while denying parental legal rights',
    distractors: [
      'It granted enslaved mothers legal custody and wages for raising plantation children',
      'It freed any child fathered by a white property owner across colonial Virginia',
      'It exempted enslaved women from field work after giving birth to one child',
    ],
    rationale: 'By making a child\'s enslaved status follow the mother regardless of paternity, the law legally incentivized sexual coercion by white enslavers while enriching estates with every birth.',
    wrongReasons: [
      'enslaved mothers possessed zero legal custody and could have their children sold away at any moment.',
      'reversing English patrilineal custom ensured that children fathered by white enslavers remained enslaved property.',
      'enslaved women endured relentless field and domestic labor right up to and immediately after childbirth.',
    ],
  },
  // Topic 2.9 (3 items)
  {
    unit: 2, topicId: '2.9', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Which set of cultural creations best illustrates how enslaved Africans blended diverse regional African traditions with American contexts to forge a distinct African American culture?',
    answer: 'Ring shouts, coded spirituals, banjo music, Gullah Geechee creole, and quilting',
    distractors: [
      'Purely Italian Renaissance oil frescoes, classical Latin operas, and German waltzes',
      'Uniform English parliamentary speeches rejecting rhythmic music and oral storytelling',
      'Unchanged single-kingdom African dialects spoken identically across every state',
    ],
    rationale: 'Drawing from West and Central African polyrhythm, call-and-response, lutes (akonting -> banjo), and communal circle worship, enslaved communities forged enduring uniquely African American arts and spirituality.',
    wrongReasons: [
      'African American folk culture rooted deeply in African musical, linguistic, and textile aesthetics rather than European court opera.',
      'polyrhythmic song, call-and-response preaching, and oral folktales stood at the vibrant core of enslaved cultural survival.',
      'mixing captives from multiple African ethnic groups produced dynamic creolized languages and pan-African cultural syntheses.',
    ],
  },
  {
    unit: 2, topicId: '2.9', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did enslaved spirituals such as "Wade in the Water" and "Steal Away to Jesus" carry layered meanings for Black congregations?',
    answer: 'They combined sincere Christian faith with double-voiced hope and coded escape cues',
    distractors: [
      'They proved enslaved people accepted lifelong bondage happily as divine will',
      'They were written by plantation overseers to teach cotton-picking speed',
      'They banned all African call-and-response rhythm in favor of silent reading',
    ],
    rationale: 'As Frederick Douglass explained, "sorrow songs" expressed profound spiritual longing, communal grief, solidarity, and veiled warnings about rivers, signals, and liberation hidden in plain earshot of enslavers.',
    wrongReasons: [
      'Douglass explicitly refuted pro-slavery myths that singing signaled contentment, revealing spirituals voiced deep sorrow and freedom yearning.',
      'enslaved communities composed and adapted spirituals organically in hush harbors and quarters rather than taking lyrics from overseers.',
      'call-and-response vocal phrasing and rhythmic handclapping linked spirituals directly to African musical roots.',
    ],
  },
  {
    unit: 2, topicId: '2.9', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the "ring shout" practiced in hush harbors and praise houses across the South, why did participants shuffle counter-clockwise without crossing their feet while clapping polyrhythms?',
    answer: 'It preserved West/Central African circle worship while navigating Protestant bans on dancing',
    distractors: [
      'Planters mandated circle shuffling to mimic French aristocratic ballroom minuets',
      'Participants lacked wooden floors capable of supporting ordinary walking',
      'It imitated silent Quaker contemplation forbidding handclapping or singing',
    ],
    rationale: 'Shuffling feet flat along the floor respected evangelical strictures against "crossed-foot dancing" while preserving sacred African circle choreography, ecstatic spirit possession, and call-and-response song.',
    wrongReasons: [
      'the ring shout drew on Kongolese and West African sacred circle cosmology rather than European aristocratic court dance.',
      'the deliberate flat-footed shuffle carried deep spiritual and cultural purpose rather than reflecting floor fragility.',
      'ecstatic polyrhythmic singing, shouting, and clapping defined the ring shout in stark contrast to silent contemplation.',
    ],
  },
  // Topic 2.10 (3 items)
  {
    unit: 2, topicId: '2.10', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did early free Black institutions founded between 1787 and 1820—such as the Free African Society, African Methodist Episcopal Church, and African Free School—proudly include the word "African" in their names?',
    answer: 'Founders honored ancestral heritage and unity across diverse African-descended communities',
    distractors: [
      'Because northern city mayors legally prohibited using the word "American" on churches',
      'Because every founder had arrived directly from Cairo universities that same year',
      'Because leaders sought to abandon U.S. residency immediately for Europe',
    ],
    rationale: 'In the early republic, free Black leaders like Richard Allen and Absalom Jones embraced "African" as a proud badge of shared heritage, dignity, and collective mutual aid against white exclusion.',
    wrongReasons: [
      'free Black founders chose the proud name "African" voluntarily rather than under municipal bans on "American."',
      'founders were primarily American-born and West African-descended Philadelphians and New Yorkers, not Egyptian scholars.',
      'these institutions built permanent schools, churches, and burial societies rooting Black families firmly in U.S. cities.',
    ],
  },
  {
    unit: 2, topicId: '2.10', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'At the 1831 National Negro Convention in Philadelphia, delegates debated replacing "African" with "Colored Americans" in community titles. What political threat prompted this strategic shift in self-naming?',
    answer: 'The American Colonization Society\'s push to deport free Black Americans to Liberia',
    distractors: [
      'Passage of the Fourteenth Amendment granting universal birthright citizenship in 1831',
      'Loss of all cultural memory regarding ancient African empires by 1830',
      'Federal abolition of slavery across every southern plantation state in 1831',
    ],
    rationale: 'Because colonizationists seized on the label "African" to argue Black people were alien outsiders, many northern Black conventions championed "Colored Americans" to assert undeniable American birthright.',
    wrongReasons: [
      'the Fourteenth Amendment was not ratified until 1868—thirty-seven years after the 1831 convention.',
      'Black writers continued honoring ancient Egypt, Ethiopia, and African roots even while asserting full American nationality.',
      'slavery was actually expanding dramatically across the Cotton Belt during the 1830s rather than ending.',
    ],
  },
  {
    unit: 2, topicId: '2.10', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How do nineteenth-century debates over "African," "Colored," and "Negro"—echoed later in twentieth-century shifts toward "Black" and "African American"—demonstrate a recurring theme in AP African American Studies?',
    answer: 'Self-naming acts as a deliberate political claim to dignity, heritage, and belonging',
    distractors: [
      'Changing ethnonyms proves Black communities lacked stable political goals',
      'White federal census bureaucrats solely decided every cultural term Black people used',
      'Black Americans stopped debating collective identity once the Civil War ended',
    ],
    rationale: 'Across every era, African-descended people contested imposed slurs and crafted evolving self-designations to balance ancestral pride, political solidarity, and full citizenship rights.',
    wrongReasons: [
      'thoughtful shifts in naming reflected strategic responses to colonization, Jim Crow, and Black Power rather than aimlessness.',
      'Black newspapers, churches, conventions, and artists actively led self-naming movements from within the community.',
      'naming debates remained vibrant through the New Negro era, 1960s Black Power, and late-1980s adoption of "African American."',
    ],
  },
  // Topic 2.11 (3 items)
  {
    unit: 2, topicId: '2.11', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Established in 1738 near St. Augustine under free Afro-Spanish militia leader Francisco Menendez, why was Gracia Real de Santa Teresa de Mose (Fort Mose) historically groundbreaking?',
    answer: 'It was the first legally sanctioned free Black town in what became the United States',
    distractors: [
      'It was the largest British cotton auction port inside colonial South Carolina',
      'It served as an exclusively European monastic abbey banning armed Black militia',
      'It was constructed by Union armies after the 1865 surrender at Appomattox',
    ],
    rationale: 'Spanish Florida offered freedom to enslaved people escaping British colonies who accepted Catholicism and militia defense, creating Fort Mose—a vital beacon of liberty drawing Carolina rebels southward.',
    wrongReasons: [
      'Fort Mose stood in Spanish Florida defending freedom against British Carolina rather than serving as a British auction port.',
      'free Black militia led by Francisco Menendez actively garrisoned Fort Mose to defend Spanish St. Augustine.',
      'Fort Mose dates to 1738, more than 125 years prior to the end of the American Civil War.',
    ],
  },
  {
    unit: 2, topicId: '2.11', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the 1739 Stono Rebellion near Charleston, South Carolina, rebels seized firearms, beat war drums, carried banners shouting "Liberty!", and marched southward. Why did many rebels share Kongolese Catholic backgrounds?',
    answer: 'Captured Kongo soldiers brought military skill and sought Catholic sanctuary in Spanish Florida',
    distractors: [
      'Because South Carolina banned Kongo captives from entering the colony before 1750',
      'Because Spanish troops secretly sailed upriver into Charleston to arm white planters',
      'Because rebels intended to march northward into French Quebec for winter furs',
    ],
    rationale: 'Recent Kongo civil wars sent veteran Afro-Catholic soldiers into South Carolina; knowing Spain offered freedom to Catholic escapees at Fort Mose, Jemmy and fellow rebels marched south with disciplined military tactics.',
    wrongReasons: [
      'West Central Africa was South Carolina\'s largest source of African captives during the 1730s.',
      'Spanish Florida offered sanctuary to self-emancipating Africans rather than arming rival British Carolina planters.',
      'Stono fighters deliberately headed south toward Spanish St. Augustine and Fort Mose rather than north to Quebec.',
    ],
  },
  {
    unit: 2, topicId: '2.11', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did South Carolina\'s colonial assembly respond legally in the aftermath of the 1739 Stono Rebellion?',
    answer: 'By enacting the 1740 Negro Act restricting assembly, drums, literacy, and manumission',
    distractors: [
      'By abolishing hereditary chattel slavery across the Lowcountry within five years',
      'By legalizing Fort Mose militia recruitment inside downtown Charleston',
      'By opening free public reading schools for all enslaved plantation children',
    ],
    rationale: 'Terrified by coordinated Kongolese resistance, Carolina lawmakers passed the harsh 1740 Negro Act—banning enslaved people from assembling, beating drums, learning to write, or earning personal money, and imposing a temporary import tariff.',
    wrongReasons: [
      'rather than ending slavery, Carolina tightened repressive policing laws that became a template across the colonial South.',
      'British Carolina viewed Spanish Fort Mose as a dangerous military rival and even attacked it in 1740.',
      'the 1740 Negro Act explicitly criminalized teaching enslaved people to write to prevent forged passes and rebellion.',
    ],
  },
  // Topic 2.12 (3 items)
  {
    unit: 2, topicId: '2.12', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Led by figures such as Dutty Boukman, Toussaint Louverture, and Jean-Jacques Dessalines between 1791 and 1804, what unprecedented global milestone did the Haitian Revolution achieve?',
    answer: 'The only enslaved uprising establishing an independent Black republic abolishing slavery',
    distractors: [
      'Restoring French royal sugar plantations across Saint-Domingue under Napoleon',
      'Persuading the U.S. Congress to recognize Haitian ambassadors immediately in 1804',
      'Creating a constitutional monarchy governed directly by Spanish Madrid nobles',
    ],
    rationale: 'Defeating French, Spanish, and British armies, Haiti became the Western Hemisphere\'s second independent nation and the world\'s first Black republic, proclaiming permanent universal abolition in its 1805 constitution.',
    wrongReasons: [
      'Haitian revolutionaries defeated Napoleon\'s expeditionary army decisively and ended French plantation slavery permanently.',
      'fearing Haitian inspiration for enslaved Southerners, the United States refused formal diplomatic recognition of Haiti until 1862.',
      'independent Haiti broke away from European colonial rule completely rather than installing Spanish monarchs.',
    ],
  },
  {
    unit: 2, topicId: '2.12', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the Haitian Revolution produce paradoxical effects on the expansion of slavery and Black freedom inside the United States?',
    answer: 'It inspired Black abolitionists and rebels while prompting Napoleon\'s Louisiana Purchase sale',
    distractors: [
      'It immediately ended cotton planting across Mississippi and Louisiana by 1805',
      'It ended white Southern fears of slave revolts across coastal port cities',
      'It prevented enslaved people in Charleston from ever hearing news of Haiti',
    ],
    rationale: 'Losing Saint-Domingue forced Napoleon to sell Louisiana to the U.S. (1803)—ironically opening vast territory for U.S. slavery\'s expansion—even as Haiti\'s triumph electrified Black resistance, emigration hopes, and abolitionism.',
    wrongReasons: [
      'acquiring Louisiana actually fueled massive expansion of cotton and sugar plantations across the Deep South.',
      'white Southern planters panicked over "Saint-Domingue fever," tightening slave patrols and censoring Caribbean sailors.',
      'sailors, refugees, and Black newspapers carried vivid news of Haitian liberation directly into Charleston, New Orleans, and Philadelphia.',
    ],
  },
  {
    unit: 2, topicId: '2.12', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did the Haitian Revolution shape African American visual arts, literature, and political memory well into the twentieth century?',
    answer: 'Artists like Jacob Lawrence and leaders like Frederick Douglass celebrated Haiti as freedom\'s beacon',
    distractors: [
      'Harlem Renaissance artists ignored Haiti as unrelated to African American heritage',
      'Frederick Douglass opposed Haitian sovereignty while serving as U.S. minister there',
      'Twentieth-century Black writers portrayed Napoleon as the hero of Saint-Domingue',
    ],
    rationale: 'From Frederick Douglass\'s 1893 Chicago World\'s Fair tribute to Jacob Lawrence\'s 41-panel Toussaint Louverture painting series (1938), Black intellectuals continually honored Haiti as proof of Black self-liberation.',
    wrongReasons: [
      'Jacob Lawrence, Langston Hughes, and Zora Neale Hurston all drew deep creative inspiration from Haitian history and culture.',
      'as U.S. Minister to Haiti (1889-1891), Douglass passionately defended Haitian independence and praised its global legacy.',
      'Black artists consistently elevated Toussaint Louverture and Haitian revolutionaries against Napoleonic re-enslavement.',
    ],
  },
  // Topic 2.13 (3 items)
  {
    unit: 2, topicId: '2.13', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Led in part by Charles Deslondes along the Mississippi River outside New Orleans, why does the 1811 German Coast Uprising hold a major place in U.S. resistance history?',
    answer: 'Mobilizing up to 500 armed rebels, it was the largest slave revolt in U.S. history',
    distractors: [
      'It convinced Louisiana planters to emancipate every sugar parish peacefully in 1812',
      'It involved fewer than five enslaved people protesting peacefully inside court',
      'It took place in colonial Massachusetts before the American Revolution',
    ],
    rationale: 'Inspired in part by Haitian revolutionary ideals, hundreds of disciplined enslaved fighters marched along the German Coast toward New Orleans before U.S. troops and militia crushed the uprising brutally.',
    wrongReasons: [
      'white authorities retaliated with brutal executions and severed heads displayed on poles while expanding sugar slavery.',
      'historians estimate between 200 and 500 rebels marched in organized companies carrying flags, drums, and weapons.',
      'the uprising erupted along Louisiana\'s sugar plantations just outside New Orleans in January 1811.',
    ],
  },
  {
    unit: 2, topicId: '2.13', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Comparing Gabriel Prosser\'s 1800 Richmond plot, Denmark Vesey\'s 1822 Charleston conspiracy, and Nat Turner\'s 1831 Virginia uprising, what shared resource empowered these leaders?',
    answer: 'Artisan mobility, religious networks, and Atlantic freedom debates',
    distractors: [
      'Direct military funding provided by southern state governors and sheriffs',
      'Complete isolation from urban newspapers, churches, and biblical scripture',
      'Unarmed reliance on polite petitions delivered strictly to plantation owners',
    ],
    rationale: 'Gabriel (a blacksmith), Vesey (a free carpenter tied to Charleston\'s AME church and Haiti), and Turner (a literate enslaved preacher) all leveraged relative mobility, scripture, and broad freedom rhetoric to organize resistance.',
    wrongReasons: [
      'southern governors mobilized state militias ruthlessly to suppress every plot and execute suspected participants.',
      'biblical Exodus imagery, urban port news, and independent Black religious gatherings actively nourished all three movements.',
      'all three planned or executed armed liberation strikes rather than passive polite appeals to enslavers.',
    ],
  },
  {
    unit: 2, topicId: '2.13', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Southern state legislatures react immediately following Nat Turner\'s August 1831 uprising in Southampton County, Virginia?',
    answer: 'By outlawing Black preaching, banning enslaved literacy, and silencing southern antislavery debate',
    distractors: [
      'By enacting gradual Virginia emancipation laws freeing all children born after 1832',
      'By granting free Black Virginians unrestricted voting rights and jury seats',
      'By dismantling local slave patrols to reduce tension across rural farms',
    ],
    rationale: 'After briefly debating emancipation in 1831-1832, Virginia and neighboring states rejected reform—passing strict bans against Black preachers, independent assemblies, abolitionist mail, and teaching enslaved people to read.',
    wrongReasons: [
      'Virginia\'s legislature narrowly rejected gradual emancipation proposals in 1832 and pivoted fiercely toward pro-slavery defense.',
      'post-1831 laws actually stripped remaining liberties from free Black Southerners as well as enslaved people.',
      'southern counties expanded armed slave patrols dramatically to monitor roads and quarters after 1831.',
    ],
  },
  // Topic 2.14 (3 items)
  {
    unit: 2, topicId: '2.14', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Excluded from white churches, schools, and burial grounds even in free northern states during the early 1800s, how did northern free Black communities build enduring autonomy?',
    answer: 'By founding independent churches, mutual-aid societies, schools, and Black newspapers',
    distractors: [
      'By relying exclusively on generous federal housing grants from Washington',
      'By abandoning urban neighborhoods permanently for remote rural plantations',
      'By surrendering church leadership to white municipal committees',
    ],
    rationale: 'Leaders like Richard Allen (AME Church), James Forten, Sarah Mapps Douglass, and Samuel Cornish created self-governing schools, literary societies, mutual-aid funds, and Freedom\'s Journal (1827) to sustain Black civic life.',
    wrongReasons: [
      'no federal housing grants existed for northern Black communities in the early nineteenth century.',
      'free Black Americans built dense, vibrant civic networks inside Philadelphia, Boston, New York, and Cincinnati.',
      'walkouts from segregated white pews—such as Richard Allen\'s at St. George\'s—created proud Black-governed denominations.',
    ],
  },
  {
    unit: 2, topicId: '2.14', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In the inaugural March 16, 1827 editorial of Freedom\'s Journal—the first Black-owned newspaper in the United States—editors Samuel Cornish and John Russwurm declared, "We wish to plead our own cause." What central purpose did this manifesto announce?',
    answer: 'Black Americans would speak for themselves to refute racist press slanders and unite communities',
    distractors: [
      'White colonization editors would manage Black political commentary nationwide',
      'The newspaper would print solely European fashion notices without discussing slavery',
      'Northern Black leaders abandoned literacy campaigns as unnecessary for freedom',
    ],
    rationale: 'Countering vitriolic anti-Black New York papers, Freedom\'s Journal published abolitionist essays, biographies of African leaders, Haitian news, and community announcements across eleven states and Haiti.',
    wrongReasons: [
      'Cornish and Russwurm specifically rejected white paternalism and racist distortion to establish independent Black journalism.',
      'abolition, African history, education, and defense of Black citizenship filled every issue.',
      'promoting Black education and reading literacy was one of Freedom\'s Journal\'s top explicit priorities.',
    ],
  },
  {
    unit: 2, topicId: '2.14', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'How did antebellum Black women educators and activists—including Maria W. Stewart, Sarah Mapps Douglass, and Charlotte Forten—connect women\'s rights directly to racial justice?',
    answer: 'They challenged both slavery and patriarchy through public lectures, literary societies, and teaching',
    distractors: [
      'They waited until white women founded Seneca Falls in 1848 before organizing societies',
      'They urged Black women to avoid public writing, classrooms, and abolitionist petitions',
      'They excluded working-class mothers from female literary and antislavery circles',
    ],
    rationale: 'Long before 1848, Black women formed the Female Literary Association of Philadelphia, lectured publicly in Boston, taught freedpeople in the Sea Islands, and articulated intersectional critiques of racism and sexism.',
    wrongReasons: [
      'Maria W. Stewart lectured publicly in 1832 and Sarah Mapps Douglass organized Philadelphia women in 1831—over a decade before Seneca Falls.',
      'Black women pioneered female abolitionist societies, classrooms, and public speeches despite intense racial and gender barriers.',
      'Black women\'s societies combined intellectual cultivation with mutual aid, antislavery boycotts, and broad community uplift.',
    ],
  },
  // Topic 2.15 (3 items)
  {
    unit: 2, topicId: '2.15', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What defined "maroon" societies across the Americas—from Quilombo dos Palmares in Brazil and Windward Maroons in Jamaica to Virginia\'s Great Dismal Swamp?',
    answer: 'Self-governing communities of self-emancipated Africans defending autonomy in rugged terrain',
    distractors: [
      'State-licensed colonial port prisons holding captives prior to slave auctions',
      'Planter-managed suburban neighborhoods housing paid European overseers',
      'Temporary one-night hideouts lacking permanent agriculture or leadership',
    ],
    rationale: 'Escaping into dense mountains, rainforests, or swamps, maroons built fortified settlements, cultivated crops, preserved African governance and spiritual rites, and forced colonial powers like Britain in Jamaica to sign formal peace treaties.',
    wrongReasons: [
      'maroon communities were liberated autonomous refuges built by freedom seekers, the opposite of coastal holding prisons.',
      'maroons defended their independence fiercely against colonial slave patrols and plantation overseers.',
      'grand marronage settlements like Palmares (lasting nearly a century) and Great Dismal Swamp sustained multigenerational communities.',
    ],
  },
  {
    unit: 2, topicId: '2.15', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Archaeologists excavating islands deep inside the Great Dismal Swamp along the Virginia-North Carolina border found reclaimed timber cabins, stone-flaked tools, and careful avoidance of plantation-made trade goods. What does this material evidence reveal?',
    answer: 'Interior maroons prioritized self-reliance and concealment over risky outside contact',
    distractors: [
      'Swamp residents shopped openly every week inside downtown Norfolk markets',
      'No enslaved people ever survived more than two weeks inside southern U.S. swamps',
      'Virginia planters built vacation lodges deep inside the impenetrable swamp interior',
    ],
    rationale: 'Daniel Sayers\'s archaeological digs reveal two distinct communities: peripheral laborers trading timber cautiously and deep-interior maroons crafting independent tools to remain completely invisible to slave catchers for generations.',
    wrongReasons: [
      'the striking absence of mass-produced colonial ceramics on deep interior islands shows intentional avoidance of outside markets.',
      'excavated postholes, hearths, and multi-layered deposits prove sustained multi-generational maroon habitation from the 1600s to 1860s.',
      'dense mosquito-ridden peat bogs were feared by planters yet offered life-saving refuge to freedom seekers.',
    ],
  },
  {
    unit: 2, topicId: '2.15', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Compare Queen Nanny\'s Windward Maroons in eighteenth-century Jamaica with Quilombo dos Palmares in seventeenth-century Brazil. What enduring diasporic legacy unites both communities?',
    answer: 'Decades of armed autonomy forcing European empires to negotiate or wage massive wars',
    distractors: [
      'Peaceful absorption into British and Portuguese sugar plantations without resistance',
      'Reliance on U.S. federal troops to establish independent Caribbean towns',
      'Complete erasure of West and Central African political and spiritual customs',
    ],
    rationale: 'Both Palmares (led by Ganga Zumba and Zumbi, uniting up to 20,000 people) and Queen Nanny\'s Jamaican Maroons (winning a 1739 British treaty) stood as powerful living proof of African military strategy and self-rule.',
    wrongReasons: [
      'both communities waged fierce guerrilla defense over decades rather than submitting peacefully to plantation bondage.',
      'both Palmares (1600s) and Queen Nanny\'s 1739 treaty occurred long before the United States even existed.',
      'Palmares reflected West Central African kilombo governance while Jamaican Maroons preserved Akan/Asante leadership and spirituality.',
    ],
  },
  // Topic 2.16 (3 items)
  {
    unit: 2, topicId: '2.16', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did thousands of free African Americans emigrate voluntarily to Haiti during the 1820s and again in the 1850s-1860s at the invitation of Haitian presidents?',
    answer: 'To seek full citizenship, land ownership, and diasporic solidarity inside a Black republic',
    distractors: [
      'Because Haiti offered high-paying industrial steel jobs under French colonial rule',
      'Because the U.S. Supreme Court ordered every free northern citizen deported to Haiti',
      'Because Haitian leaders required emigrants to restore sugarcane slavery',
    ],
    rationale: 'Frustrated by escalating U.S. disenfranchisement, Black codes, and the 1850 Fugitive Slave Act, thousands of African Americans accepted Haitian land offers seeking dignity, civic equality, and diasporic kinship.',
    wrongReasons: [
      'Haiti had won complete independence from France in 1804 and offered primarily agricultural land rather than French steel mills.',
      'emigration to Haiti was a voluntary diasporic movement organized by Black leaders and Haitian agents, not a court deportation.',
      'Haiti\'s constitution outlawed slavery permanently and guaranteed immediate citizenship to African-descended newcomers.',
    ],
  },
  {
    unit: 2, topicId: '2.16', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'During the 1850s, free Black entrepreneur and writer Mary Ann Shadd Cary relocated to Canada West (Ontario) and founded The Provincial Freeman newspaper. What core argument did she promote for African American refugees fleeing the 1850 Fugitive Slave Act?',
    answer: 'Self-reliant integration, education, and full British-Canadian civic rights over segregation',
    distractors: [
      'Mandatory return to southern U.S. plantations to avoid cold Canadian winters',
      'Permanent exclusion of Black women from editing newspapers or speaking publicly',
      'Total reliance on white philanthropic charity instead of Black-owned farms and schools',
    ],
    rationale: 'Becoming the first Black woman newspaper publisher in North America, Shadd Cary urged African Americans in Canada to build independent businesses, integrated schools, and dignified citizenship rather than dependent segregated settlements.',
    wrongReasons: [
      'Shadd Cary passionately urged freedom seekers to build secure, free lives in Canada away from U.S. slave catchers.',
      'she shattered gender barriers personally as editor, publisher, abolitionist lecturer, and later Howard University law graduate.',
      'she fiercely championed Black self-reliance and economic independence over paternalistic charity.',
    ],
  },
  {
    unit: 2, topicId: '2.16', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did Black sailor and entrepreneur Paul Cuffe\'s 1815 voyage settling thirty-eight free African Americans in Sierra Leone reflect early diasporic solidarity?',
    answer: 'He envisioned Black-led transatlantic commerce, Christian education, and West African uplift',
    distractors: [
      'He worked exclusively as a white-appointed officer enforcing British naval blockades',
      'He opposed any commercial trade or shipping owned by African-descended captains',
      'He sought to capture West Africans and sell them back into New England farms',
    ],
    rationale: 'A wealthy Afro-Indigenous Quaker shipowner from Massachusetts, Cuffe funded his own voyage to British Sierra Leone hoping Black-owned trade and skilled artisans could counter slaving and build mutual prosperity.',
    wrongReasons: [
      'Cuffe was a self-made Black-Wampanoag merchant captain pursuing independent community vision rather than a white colonial officer.',
      'building Black-owned transatlantic shipping and legitimate African trade stood directly at the center of Cuffe\'s plan.',
      'Cuffe fiercely opposed the slave trade and hoped legitimate commerce would help eradicate human trafficking.',
    ],
  },
  // Topic 2.17 (3 items)
  {
    unit: 2, topicId: '2.17', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did the relationship between African Americans and the Seminole Nation in Spanish and early U.S. Florida differ markedly from plantation slavery in Georgia?',
    answer: 'Black Seminoles lived as armed maroon allies in autonomous towns paying modest crop tribute',
    distractors: [
      'Seminole villages imposed harsher gang-labor cotton chains than Deep South planters',
      'Black Seminoles were barred from owning weapons, livestock, or speaking Muscogee',
      'U.S. armies protected Black Seminole freedom permanently inside northern Florida',
    ],
    rationale: 'Escaping Carolina and Georgia plantations into Florida, Black Seminoles (Estelusti) farmed their own livestock and fields, bore arms, served as vital multilingual interpreters, and fought beside Seminoles against U.S. military removal.',
    wrongReasons: [
      'unlike chattel cotton plantations, Black Seminoles lived in autonomous villages with families, arms, and military alliance.',
      'Black Seminoles famously bore firearms, spoke both Afro-Seminole Creole and Muscogee, and acted as key military leaders like John Horse.',
      'the U.S. fought three brutal Seminole Wars specifically to recapture Black Seminoles and forcibly remove the nation westward.',
    ],
  },
  {
    unit: 2, topicId: '2.17', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'When the federal Indian Removal Act (1830) forced the Cherokee, Choctaw, Chickasaw, Creek, and Seminole nations onto the Trail of Tears into Indian Territory (Oklahoma), why were thousands of African Americans marching alongside them?',
    answer: 'Some marched as Black Seminole allies while others were enslaved by wealthy Indigenous planters',
    distractors: [
      'All five nations had abolished slavery completely prior to 1800 without exception',
      'Federal soldiers emancipated every Black person crossing the Mississippi River automatically',
      'African Americans migrated to Oklahoma strictly as paid railroad executives in 1835',
    ],
    rationale: 'Black-Indigenous history in the South was deeply complex: Black Seminoles resisted removal as armed allies, whereas elite slaveholding planters among the Five Tribes forced enslaved Black families along the Trail of Tears and later debated Freedmen citizenship.',
    wrongReasons: [
      'wealthy elites in the Cherokee, Chickasaw, Choctaw, and Creek nations adopted plantation slavery before removal.',
      'enslaved African Americans remained in bondage inside Indian Territory until post-Civil War 1866 reconstruction treaties.',
      'no transcontinental railroads ran through 1830s Indian Territory; Black people arrived via forced removal or maroon alliance.',
    ],
  },
  {
    unit: 2, topicId: '2.17', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'What long-term legal and political legacy emerged from the 1866 Reconstruction treaties signed between the U.S. government and the Five Tribes in Indian Territory?',
    answer: 'Treaties abolished tribal slavery and affirmed citizenship debates surrounding Freedmen descendants',
    distractors: [
      'Treaties returned all Oklahoma land immediately to southern Confederate planters',
      'All Black Freedmen were barred permanently from owning farms or schools in Oklahoma',
      'Black Seminoles abandoned their heritage and ceased forming autonomous western towns',
    ],
    rationale: 'Following emancipation, Black Freedmen and Black Seminoles built thriving All-Black towns in Oklahoma and fought enduring legal battles—extending into the 21st century—over treaty-guaranteed tribal citizenship rights.',
    wrongReasons: [
      'the 1866 treaties forced formerly Confederate-allied tribal governments to end slavery rather than handing Oklahoma to white Confederates.',
      'Freedmen founded over fifty prosperous All-Black towns across Oklahoma Territory including Boley and Langston.',
      'Black Seminoles maintained proud distinct communities in Oklahoma, Texas, and Coahuila, Mexico (Mascogos).',
    ],
  },
  // Topic 2.18 (3 items)
  {
    unit: 2, topicId: '2.18', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Why did the overwhelming majority of free African Americans—mobilized at an 1817 Philadelphia meeting of 3,000 people—reject the white-led American Colonization Society (ACS)?',
    answer: 'They insisted America was their birthright home built by Black labor and refused exile',
    distractors: [
      'Because ACS promised immediate voting equality and land redistribution inside Virginia',
      'Because free Black Philadelphians wanted to preserve Southern slavery undisturbed',
      'Because ACS refused to admit white slaveholders onto its founding governing board',
    ],
    rationale: 'Seeing clearly that prominent ACS leaders like Henry Clay wished to expel free Black people so slavery would stay secure, Black communities declared they would never abandon enslaved kin or surrender their American birthright.',
    wrongReasons: [
      'ACS explicitly argued Black Americans could never achieve racial equality in the U.S. and pushed removal to Liberia instead.',
      'free Black abolitionists fought urgently to end slavery everywhere and refused to leave enslaved family members behind.',
      'many prominent ACS founders and presidents were themselves powerful Southern slaveholders.',
    ],
  },
  {
    unit: 2, topicId: '2.18', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In his famous 1852 speech "What to the Slave Is the Fourth of July?" and in debates against emigrationists, how did Frederick Douglass argue for Black belonging in the United States?',
    answer: 'He condemned American hypocrisy while claiming constitutional ideals as Black birthright',
    distractors: [
      'He urged every African American to move immediately to Liberia under ACS supervision',
      'He claimed the U.S. Constitution was permanently pro-slavery and could never change',
      'He praised July Fourth parades for already achieving equal justice for all Americans',
    ],
    rationale: 'Calling the Constitution a "glorious liberty document" betrayed by slaveholders, Douglass insisted African Americans had earned full U.S. citizenship through centuries of blood and toil and should stay to transform the nation.',
    wrongReasons: [
      'Douglass fiercely opposed ACS deportation and argued against Martin Delany\'s emigration plans throughout the 1850s.',
      'unlike William Lloyd Garrison, Douglass famously argued the Constitution\'s text was fundamentally antislavery when read faithfully.',
      'Douglass delivered scorching moral indictment exposing how July Fourth celebration mocked four million enslaved people.',
    ],
  },
  {
    unit: 2, topicId: '2.18', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'compare',
    prompt: 'Why did Black nationalist Martin Delany shift toward advocating Black-led emigration to Africa or Latin America during the 1850s, diverging from Frederick Douglass?',
    answer: 'The 1850 Fugitive Slave Act and Dred Scott convinced him white America would block equality',
    distractors: [
      'Delany agreed with white slaveholders that Black people were unfit for self-government',
      'Delany believed federal courts had already guaranteed full Black voting rights in 1857',
      'Delany opposed Black education and scientific advancement across the diaspora',
    ],
    rationale: 'Horrified by the Fugitive Slave Act, Harvard Medical School\'s expulsion of Black students, and Dred Scott, Delany concluded Black people needed sovereign Black-governed nations—even signing a 1859 Abeokuta settlement treaty in Yorubaland before later serving as a Union Army major.',
    wrongReasons: [
      'Delany championed proud Black self-determination and sovereignty—directly rejecting white supremacist inferiority claims.',
      'the 1857 Dred Scott ruling actually stripped Black citizenship, fueling Delany\'s urgent search for autonomous havens.',
      'a physician, editor, and author, Delany passionately promoted Black scientific, commercial, and educational excellence.',
    ],
  },
  // Topic 2.19 (3 items)
  {
    unit: 2, topicId: '2.19', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In his incendiary 1829 pamphlet Appeal to the Coloured Citizens of the World, how did Boston clothing-shop owner David Walker depart from moderate white antislavery rhetoric?',
    answer: 'He addressed Black readers directly, refuting racial inferiority and justifying self-defense',
    distractors: [
      'He urged enslaved people to wait patiently for gradual voluntary master reform',
      'He endorsed Thomas Jefferson\'s claims regarding natural racial hierarchy',
      'He restricted distribution strictly to polite private parlors in northern Maine',
    ],
    rationale: 'Using the Declaration of Independence and Christian moral judgment, Walker demolished Thomas Jefferson\'s racist Notes on Virginia, affirmed global Black unity, and defended enslaved people\'s natural right to resist tyranny.',
    wrongReasons: [
      'Walker scorned slow gradualism and passive submission, demanding urgent immediate emancipation.',
      'Walker systematically dismantled Jefferson\'s racial arguments word by word using historical and moral reasoning.',
      'Walker actively smuggled pamphlets into southern ports sewn inside sailors\' coat linings, triggering panic across southern legislatures.',
    ],
  },
  {
    unit: 2, topicId: '2.19', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Speaking at the 1843 National Negro Convention in Buffalo, Henry Highland Garnet delivered his controversial "Address to the Slaves of the United States" urging enslaved people to "Rather die freemen than live to be slaves." Why did delegates narrowly vote against endorsing it?',
    answer: 'Moderates including Frederick Douglass feared open calls for revolt risked lethal backlash',
    distractors: [
      'Delegates supported preserving Southern chattel slavery permanently',
      'Garnet opposed abolitionism and praised the 1793 Fugitive Slave Act',
      'No Black abolitionists in 1843 ever debated moral suasion versus armed resistance',
    ],
    rationale: 'Garnet\'s fiery address highlighted a pivotal strategic debate inside Black abolitionism between Garrisonian moral suasion (favored by Douglass in 1843 before he later embraced political action and self-defense) and militant resistance.',
    wrongReasons: [
      'every delegate at the Buffalo convention opposed slavery fiercely; they disagreed strictly over tactics and risk.',
      'Garnet was a formerly enslaved Presbyterian minister demanding radical immediate resistance against bondage.',
      'strategic tension between moral suasion, political voting, and armed self-defense animated nineteenth-century Black conventions.',
    ],
  },
  {
    unit: 2, topicId: '2.19', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did the passage of the harsh Fugitive Slave Act of 1850 shift Black political thought across northern cities?',
    answer: 'Vigilance committees increasingly embraced armed community defense to rescue targeted neighbors',
    distractors: [
      'Northern Black communities disbanded vigilance leagues and trusted federal marshals',
      'Black editors stopped publishing antislavery speeches across Boston and Syracuse',
      'The law freed all self-emancipated people living north of the Ohio River',
    ],
    rationale: 'Because the 1850 law denied accused fugitives jury trials and deputized northern citizens as slave catchers, Black vigilance committees in Boston, Syracuse (Jerry Rescue), and Christiana, Pennsylvania mobilized collective militant defense.',
    wrongReasons: [
      'federal commissioners received double fees for ruling people enslaved, prompting intense Black distrust and organized rescues.',
      'abolitionist print networks and conventions grew even bolder after 1850 rather than falling silent.',
      'the 1850 Act endangered even freeborn Northern Black citizens with kidnapping rather than granting emancipation.',
    ],
  },
  // Topic 2.20 (3 items)
  {
    unit: 2, topicId: '2.20', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How does modern AP African American Studies scholarship correct popular myths about the Underground Railroad?',
    answer: 'Freedom seekers and Black conductors—not solely white Quakers—drove most escapes',
    distractors: [
      'It operated literally via underground electric subway tunnels dug beneath Maryland',
      'It moved enslaved people solely westward into Texas cotton counties',
      'Black communities played no organized financial or shelter role in northern cities',
    ],
    rationale: 'Self-emancipated individuals initiated their own perilous flights, relying overwhelmingly on enslaved allies, free Black coastal sailors, vigilance committees, Harriet Tubman, and William Still\'s Philadelphia network.',
    wrongReasons: [
      '"Underground Railroad" was a metaphorical code for secret escape routes, safehouses, and maritime networks rather than literal subway tunnels.',
      'escape routes led northward to free states and Canada, southward to Mexico and Florida, and by sea to Caribbean islands.',
      'free Black churches, barbers, dockworkers, and vigilance societies supplied the core funding and safehouses.',
    ],
  },
  {
    unit: 2, topicId: '2.20', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did Philadelphia abolitionist William Still risk imprisonment to keep detailed secret journals recording the birthplaces, family names, and escape stories of hundreds of Underground Railroad passengers?',
    answer: 'To preserve family identities for postwar reunification and publish authentic Black resistance history',
    distractors: [
      'To turn escapees\' addresses over to federal fugitive-slave commissioners for bounties',
      'To prove white philanthropists deserved exclusive credit for every southern escape',
      'To catalog plantation crop prices for Southern agricultural newspapers',
    ],
    rationale: 'Having unexpectedly recognized his own long-lost brother Peter arriving at his Philadelphia office, Still documented roughly 800 passengers carefully—later publishing The Underground Rail Road (1872) to center Black heroism and reunite families.',
    wrongReasons: [
      'Still concealed his journals inside cemetery vaults specifically to protect passengers from federal slave catchers.',
      'Still deliberately foregrounded the ingenuity and bravery of Black freedom seekers themselves.',
      'his ledger recorded human biographies, disguises, and family ties rather than commercial cotton pricing.',
    ],
  },
  {
    unit: 2, topicId: '2.20', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Beyond guiding roughly seventy enslaved people to freedom across thirteen Maryland return trips, how did Harriet Tubman expand her liberation work during the Civil War?',
    answer: 'She served as a Union scout, spy, nurse, and leader of the 1863 Combahee River Raid',
    distractors: [
      'She retired completely from public activism after her first escape in 1849',
      'She campaigned against allowing Black men to enlist in Union regiments',
      'She emigrated permanently to England to avoid American military service',
    ],
    rationale: 'Applying her unmatched reconnaissance expertise in South Carolina, Tubman guided Union gunboats up the Combahee River in June 1863—becoming the first woman to lead a U.S. armed raid and freeing over 700 enslaved people.',
    wrongReasons: [
      'Tubman dedicated her entire life to liberation, military intelligence, women\'s suffrage, and elder care in Auburn, New York.',
      'she actively recruited Black soldiers and worked alongside the 54th Massachusetts Regiment.',
      'Tubman remained directly on the South Carolina front lines serving Union forces throughout the Civil War.',
    ],
  },
  // Topic 2.21 (3 items)
  {
    unit: 2, topicId: '2.21', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'Enslaved South Carolina potter David Drake ("Dave the Potter") threw massive stoneware jars and boldly incised signed rhyming couplets into the wet clay during the 1830s-1860s. Why was this artistic act also quiet resistance?',
    answer: 'Signing poetry on durable jars defied South Carolina\'s anti-literacy slave laws',
    distractors: [
      'He shipped finished jars secretly to French kings to purchase cannon',
      'His ceramics omitted words completely to obey plantation bans on writing',
      'Enslavers awarded automatic legal freedom to any potter who signed clay',
    ],
    rationale: 'Under harsh South Carolina laws penalizing Black literacy, Dave\'s signed dates, witty verses, and poignant lines mourning separated family members asserted undeniable intellect, authorship, and humanity.',
    wrongReasons: [
      'his massive alkaline-glazed jars served practical meat-and-grain storage across Edgefield plantations rather than buying French cannon.',
      'more than twenty surviving vessels bear Dave\'s crisp incised signatures, dates, and original poetic couplets.',
      'Dave remained enslaved until emancipation in 1865 despite producing extraordinary artistic work for decades.',
    ],
  },
  {
    unit: 2, topicId: '2.21', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'In her 1867 neoclassical marble sculpture Forever Free, Afro-Indigenous artist Edmonia Lewis portrayed a standing Black man lifting a broken chain toward heaven while a kneeling woman clasps her hands beside him. How did this sculpture intervene in post-emancipation art?',
    answer: 'It celebrated Black liberation in prestigious marble while probing ongoing gendered vulnerability',
    distractors: [
      'It copied degrading minstrel stereotypes popularized by antebellum print caricatures',
      'It excluded Black subjects completely in favor of ancient Greek Olympic athletes',
      'It argued emancipation had instantly erased all legal struggles for Black women',
    ],
    rationale: 'Working independently in Rome to escape U.S. racism, Lewis mastered elite neoclassical marble carving to honor the Thirteenth Amendment while visually suggesting Black women\'s continuing fight for full equality.',
    wrongReasons: [
      'Lewis dignified Black human subjects with heroic neoclassical grace directly refuting grotesque minstrel imagery.',
      'Forever Free centers proudly on a newly emancipated African American man and woman breaking iron shackles.',
      'scholars note the contrast between the standing man and kneeling woman highlights layered post-emancipation gender realities.',
    ],
  },
  {
    unit: 2, topicId: '2.21', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Why did abolitionist Sojourner Truth print and sell her own carte-de-visite studio portraits bearing the caption "I Sell the Shadow to Support the Substance"?',
    answer: 'She controlled her own dignified visual image while funding her independent activism',
    distractors: [
      'She allowed white photographers to copyright her likeness without her consent',
      'She posed in ragged stereotypical costume to entertain comic theater crowds',
      'She rejected photography as incompatible with nineteenth-century abolitionism',
    ],
    rationale: 'Posing serenely with spectacles, knitting, and flowers in crisp middle-class attire, Truth copyrighted her photographs to finance her lecture tours while asserting respectable Black female intellectual authority.',
    wrongReasons: [
      'Truth shrewdly registered copyright in her own name to prevent unauthorized commercial exploitation.',
      'she staged refined, composed Victorian domestic dignity deliberately countering racist plantation stereotypes.',
      'like Frederick Douglass, Truth harnessed affordable carte-de-visite photography strategically for abolition and women\'s rights.',
    ],
  },
  // Topic 2.22 (3 items)
  {
    unit: 2, topicId: '2.22', practiceId: 'AAS2', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'In Incidents in the Life of a Slave Girl (1861), writing under the pseudonym Linda Brent, what distinct dimension of enslavement did Harriet Jacobs confront that male narratives rarely foregrounded?',
    answer: 'Enslaved women\'s sexual vulnerability and fierce maternal protection',
    distractors: [
      'Physical boxing matches between enslaved women and plantation overseers',
      'Claiming enslaved women escaped plantation labor and suffered less than men',
      'Urging northern white mothers to ignore family separation under slavery',
    ],
    rationale: 'Hiding nearly seven years in a cramped attic crawlspace just to watch over her children and escape her enslaver\'s sexual predation, Jacobs exposed how slavery violated womanhood and appealed directly to northern women\'s moral conscience.',
    wrongReasons: [
      'unlike Frederick Douglass\'s famed physical fight with Edward Covey, Jacobs emphasized psychological strategy, concealment, and maternal sacrifice.',
      'Jacobs famously wrote that slavery was "terrible for men; but it is far more terrible for women" due to compounded sexual exploitation.',
      'Jacobs directly called upon free northern women readers to feel moral outrage over the destruction of enslaved motherhood.',
    ],
  },
  {
    unit: 2, topicId: '2.22', practiceId: 'AAS3', difficulty: 'moderate', cognitiveProcess: 'compare',
    prompt: 'Compare the narrative strategies of Frederick Douglass (1845 Narrative) and Harriet Jacobs (1861 Incidents). How did nineteenth-century gender expectations shape how each framed freedom?',
    answer: 'Douglass stressed solitary self-made manhood; Jacobs centered kinship networks and children\'s freedom',
    distractors: [
      'Douglass omitted literacy completely while Jacobs refused to discuss her grandmother',
      'Both writers published anonymously without ever naming northern abolitionist allies',
      'Jacobs endorsed Victorian judgment condemning enslaved women who resisted coercion',
    ],
    rationale: 'Douglass aligned with nineteenth-century ideals of autonomous self-made masculinity, whereas Jacobs challenged rigid "true womanhood" standards by highlighting collective female kinship (Grandmother Aunt Marthy) and survival choices.',
    wrongReasons: [
      'acquiring literacy is the central pivot of Douglass\'s 1845 Narrative, while Jacobs\'s free grandmother is a pillar of Incidents.',
      'Douglass named himself boldly on his title page, and both works carried authentication prefaces by abolitionists like Garrison and Lydia Maria Child.',
      'Jacobs boldly urged white women readers not to judge enslaved women by sheltered Victorian domestic standards.',
    ],
  },
  {
    unit: 2, topicId: '2.22', practiceId: 'AAS2', difficulty: 'challenging', cognitiveProcess: 'analyze',
    prompt: 'Why did many nineteenth-century slave narratives include introductory prefaces signed by prominent white abolitionists such as William Lloyd Garrison or Lydia Maria Child?',
    answer: 'To vouch for authenticity before skeptical white readers while Black authors claimed literary voice',
    distractors: [
      'Because federal law prohibited Black writers from printing titles on English books',
      'Because formerly enslaved authors never wrote their own words or edited drafts',
      'Because abolitionist publishers refused to sell narratives in northern bookstores',
    ],
    rationale: 'Confronting racist disbelief that formerly enslaved people could write eloquent prose, publishers added white attestations—even as authors like Douglass and Jacobs insisted on shaping their own compelling literary testimony.',
    wrongReasons: [
      'no federal statute barred Black authors from publishing books; prefaces addressed widespread social racial skepticism.',
      'Douglass, Jacobs, William Wells Brown, and Solomon Northup authored or directly directed extraordinarily powerful literary narratives.',
      'slave narratives became international bestsellers sold widely across northern U.S. and British abolitionist circuits.',
    ],
  },
  // Topic 2.23 (3 items)
  {
    unit: 2, topicId: '2.23', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'How did enslaved African Americans themselves help force the Union government to transform the Civil War from a war solely to preserve the Union into a war for emancipation?',
    answer: 'Tens of thousands fled to Union lines as "contrabands," undermining Confederate labor',
    distractors: [
      'By voting in Confederate elections to repeal southern secession ordinances',
      'By remaining passively on plantations until Congress passed the 15th Amendment',
      'By financing British warships to blockade northern Atlantic harbors',
    ],
    rationale: 'Starting at Fort Monroe in May 1861, massive self-emancipation deprived the Confederacy of vital agricultural and military labor while pressuring Congress and Lincoln toward Confiscation Acts and the Emancipation Proclamation.',
    wrongReasons: [
      'enslaved people had zero voting rights in the Confederacy and acted directly through flight, intelligence, and enlistment.',
      'hundreds of thousands self-emancipated during 1861-1865, years before the 1870 Fifteenth Amendment.',
      'Black communities overwhelmingly supported Union victory and enlisted to destroy Confederate slavery.',
    ],
  },
  {
    unit: 2, topicId: '2.23', practiceId: 'AAS1', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Nearly 200,000 Black soldiers and sailors—roughly 10 percent of the Union Army—served during the Civil War despite unequal pay and brutal Confederate threats. How did the 54th Massachusetts Regiment respond to discriminatory pay ($10 minus clothing fees vs. $13 for white troops)?',
    answer: 'Soldiers boycotted reduced pay for eighteen months until Congress granted retroactive equal pay',
    distractors: [
      'The regiment deserted immediately and refused to assault Fort Wagner in 1863',
      'White Union officers kept Black regiments strictly out of combat roles nationwide',
      'Congress lowered white soldiers\' wages to $7 instead of raising Black pay',
    ],
    rationale: 'Serving heroically at Fort Wagner while refusing humiliating unequal wages, the 54th Massachusetts—supported by Black families and advocates—forced Congress in June 1864 to equalize pay retroactively.',
    wrongReasons: [
      'the 54th Massachusetts fought with extraordinary valor at Fort Wagner in July 1863 while maintaining their dignified pay boycott.',
      'Black regiments fought bravely across major battles including Fort Wagner, Port Hudson, Milliken\'s Bend, and Petersburg.',
      'Congress equalized pay upward to match white soldiers\' full $13 monthly wage and clothing allowance.',
    ],
  },
  {
    unit: 2, topicId: '2.23', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'Beyond frontline combat regiments, how did Black women such as Susie King Taylor and Mary Richards Bowser contribute decisively to the Civil War freedom struggle?',
    answer: 'Serving as nurses, literacy teachers for Black troops, scouts, and Union intelligence agents',
    distractors: [
      'Commanding Confederate ironclad warships defending Charleston harbor',
      'Lobbying Union generals to return self-emancipated families back to owners',
      'Operating private northern munitions monopolies excluding Black soldiers',
    ],
    rationale: 'Self-emancipated educator Susie King Taylor taught 1st South Carolina Volunteers soldiers to read and nursed the wounded, while Union spy Mary Bowser gathered vital intelligence inside Confederate Richmond.',
    wrongReasons: [
      'Taylor, Bowser, and Tubman risked their lives for Union victory and Black liberation rather than Confederate defense.',
      'Black women organized contraband relief societies and pressed constantly for full emancipation and military rights.',
      'their service centered on frontline medical care, classroom literacy, espionage, and grassroots relief.',
    ],
  },
  // Topic 2.24 (3 items)
  {
    unit: 2, topicId: '2.24', practiceId: 'AAS1', difficulty: 'foundational', cognitiveProcess: 'analyze',
    prompt: 'What specific historical event on June 19, 1865 is commemorated annually by Juneteenth (recognized as a U.S. federal holiday in 2021)?',
    answer: 'Union General Gordon Granger issued General Order No. 3 announcing freedom in Galveston, Texas',
    distractors: [
      'President Lincoln signed the initial Emancipation Proclamation in Washington, D.C.',
      'The Supreme Court issued its Brown v. Board of Education school desegregation decision',
      'Massachusetts courts emancipated Elizabeth Freeman following her 1781 freedom suit',
    ],
    rationale: 'Because Texas lay isolated from Union occupation, over 250,000 enslaved Texans remained in bondage for two and a half years after Lincoln\'s 1863 proclamation until Union troops—including USCT regiments—enforced freedom on June 19, 1865.',
    wrongReasons: [
      'Lincoln issued the Emancipation Proclamation on January 1, 1863—more than two years before enforcement reached Texas.',
      'Brown v. Board of Education was decided nearly a century later on May 17, 1954.',
      'Elizabeth Freeman won her Massachusetts freedom suit eighty-four years earlier in August 1781.',
    ],
  },
  {
    unit: 2, topicId: '2.24', practiceId: 'AAS2', difficulty: 'moderate', cognitiveProcess: 'analyze',
    prompt: 'How did newly freed Texans ensure permanent community spaces for celebrating Juneteenth when Jim Crow segregation barred Black families from public city parks in the 1870s?',
    answer: 'Black communities pooled funds to buy their own land, such as Houston\'s Emancipation Park',
    distractors: [
      'They canceled all annual Juneteenth gatherings permanently until the 1990s',
      'They petitioned European monarchs to host parades overseas in London',
      'State governors donated free downtown parks exclusively to Black veterans',
    ],
    rationale: 'In 1872, formerly enslaved leaders led by Reverend Jack Yates raised $800 to purchase ten acres in Houston—creating Emancipation Park as a proud, self-funded monument to freedom and resilience.',
    wrongReasons: [
      'Texas Black communities sustained joyous Juneteenth gatherings, readings of General Order No. 3, and parades continuously across generations.',
      'freedpeople anchored freedom commemorations directly inside their own Texas towns and churches.',
      'local Jim Crow authorities excluded Black families from municipal parks, inspiring Black self-funded land purchases.',
    ],
  },
  {
    unit: 2, topicId: '2.24', practiceId: 'AAS3', difficulty: 'challenging', cognitiveProcess: 'evaluate',
    prompt: 'Why did Black communities across different states and Caribbean islands commemorate varied "Freedom Days"—such as January 1 (Watch Night), April 16 (D.C. Emancipation), June 19 (Juneteenth), and August 1 (West Indian Emancipation)?',
    answer: 'Emancipation unfolded unevenly across dates, laws, and military enforcement across the diaspora',
    distractors: [
      'Because historical records failed to record exact calendar dates for any abolition laws',
      'Because only Texas ever celebrated the end of chattel slavery in the Western Hemisphere',
      'Because slavery ended simultaneously worldwide on one single universal day',
    ],
    rationale: 'Abolition progressed in staggered milestones—from British West Indian emancipation (August 1, 1834) and D.C. (1862) to Watch Night (1863), Galveston (June 19, 1865), and ratification of the 13th Amendment (December 1865)—leaving vibrant regional freedom calendars.',
    wrongReasons: [
      'proclamations, statutes, and military orders have exact documented dates remembered proudly by each community.',
      'diverse regional Emancipation Days flourished from Washington, D.C., and Florida (May 20) to New England and Jamaica.',
      'emancipation stretched across decades—ending in Brazil in 1888—requiring ongoing vigilance and localized celebration.',
    ],
  },
];

module.exports = { APAAS_ITEMS_U2 };

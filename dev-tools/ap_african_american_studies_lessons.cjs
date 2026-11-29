#!/usr/bin/env node
'use strict';

// Native AP African American Studies chapters (4 units x 6 navigable sections = 24 sections),
// 24 warning-free inline knowledge checks (balanced [6,6,6,6], zero lexical leakage,
// zero asymmetric extremes, key strictly shorter than longest distractor -> 0.0% tied-or-longer,
// rationale >= 95 chars), and 8 accessible 4-node structured diagrams + placements (2 per unit).

const APAAS_CHAPTER_SPECS = [
  {
    unit: 1,
    summary: 'Unit 1 examines the interdisciplinary roots of African American Studies alongside the geographic, linguistic, political, spiritual, and intellectual richness of precolonial African civilizations and early global Africans.',
    objective: 'Analyze how diverse African environments, states, knowledge systems, kinship structures, and global interactions shaped the foundational origins of the African diaspora.',
    sections: [
      {
        heading: 'Interdisciplinary Field Foundations and African Geographic Diversity',
        content: 'African American Studies emerged in 1968 from Black student activism at San Francisco State College and nationwide campuses, synthesizing history, literature, visual arts, music, political science, and sociology to center Black agency and diaspora connections. Geographically, Africa spans five primary climate zones—Mediterranean coast, Sahara desert, Sahel transition belt, expansive savanna grasslands, and equatorial rainforest—whose varied ecologies fostered distinct agricultural surpluses, pastoralist routes, and interregional trade corridors long before European maritime contact.',
        keyTerms: ['interdisciplinary Black Studies', 'San Francisco State 1968', 'five African climate zones', 'Sahel trade corridor', 'diaspora lens'],
        examples: [
          'The 1968 Black Student Union strike at San Francisco State established the first Department of Black Studies.',
          'The Sahel linked Saharan salt caravans directly to savanna grain producers and southern rainforest goldfields.',
          'Early pioneers such as Carter G. Woodson and W.E.B. Du Bois laid scholarly foundations decades before campus departments formed.',
        ],
        nonExamples: [
          'Treating Africa as a single uniform jungle or desert lacking ecological diversity.',
          'Viewing African American Studies as a narrow single-discipline political biography course rather than an interdisciplinary field.',
          'Claiming serious African diaspora scholarship began only after the 1968 student strikes.',
        ],
        misconception: 'Students sometimes assume African American Studies studies only U.S. slavery and civil rights; the field starts with ancient African civilizations and links global Black communities across disciplines.',
        dataRows: [
          ['1968 campus strikes (San Francisco State, UC Berkeley).', 'Institutionalized Black Studies uniting community service with rigorous research.', 'That university trustees launched Black Studies spontaneously without student organizing.'],
          ['Sahel and Savanna transition zones across West Africa.', 'Supported horses, grain surpluses, and urban empires like Mali and Songhai.', 'That dense rainforests prevented overland state-building across West Africa.'],
          ['Interdisciplinary methodology across arts, history, and data.', 'Reads poetry, music, archaeology, and census data together for fuller truth.', 'That literary or musical sources lack analytical value beside statutes.'],
        ],
        retrieval: [
          'Explain how the 1968 student strikes shaped the mission of Black Studies departments.',
          'Name Africa\'s five major climate zones and match each to a distinct economic activity.',
          'Describe why studying literature and archaeology alongside written charters strengthens African diaspora research.',
          'Identify two pre-1968 scholars whose work anticipated formal Black Studies programs.',
        ],
        transfer: 'On Unit 1 conceptual items, connect Africa\'s ecological variety directly to trade specialization and state formation.',
        check: {
          prompt: 'How did the geographic transition across Africa\'s Sahara, Sahel, savanna, and rainforest zones encourage early state formation?',
          choices: [
            'Complementary regional resources drove lucrative overland trade routes',
            'Uniform desert conditions prevented farming across the entire continent',
            'Coastal barriers isolated interior villages from exchanging salt or gold',
            'European engineers built paved highways linking ancient African kingdoms',
          ],
          answerIndex: 0,
          rationale: 'Because salt lay in the Sahara, grain and cattle thrived on the savanna, and gold and kola nuts came from southern forests, ecological diversity powered rich trans-Saharan trade states.',
        },
      },
      {
        heading: 'Bantu Migrations, Ethnolinguistic Diversity, and Ancient African Societies',
        content: 'Beginning around 1500 BCE from West-Central Africa near modern Cameroon and Nigeria, Bantu-speaking peoples expanded gradually across Central, Eastern, and Southern Africa—spreading iron metallurgy, banana and yam cultivation, and linguistic roots shared by hundreds of modern languages including Swahili and Zulu. Simultaneously, ancient northeastern African civilizations—Nubia (Kush) along the upper Nile, Aksum in the Ethiopian highlands, and the ironworking Nok culture in Nigeria—forged monumental pyramids, Ge\'ez literacy, Christian churches, and life-sized terracotta sculpture.',
        keyTerms: ['Bantu expansion', 'iron metallurgy', 'Kingdom of Kush (Nubia)', 'Aksumite Ge\'ez script', 'Nok terracotta'],
        examples: [
          'Nubia\'s Kushite kings ruled as Egypt\'s Twenty-Fifth Dynasty and built steep sandstone pyramids at Meroe.',
          'Aksum adopted Christianity under King Ezana in the fourth century CE, minting gold coins and carving towering granite stelae.',
          'Nok artisans in central Nigeria crafted sophisticated hollow-fired terracotta heads alongside early sub-Saharan iron smelting.',
        ],
        nonExamples: [
          'Viewing the Bantu expansion as a single sudden military invasion rather than a gradual multi-century migration.',
          'Assuming ancient Nubia merely copied Egypt passively without ruling Egypt or inventing its own Meroitic script.',
          'Claiming sub-Saharan Africa lacked ironworking or written scripts prior to European contact.',
        ],
        misconception: 'Learners often think ancient Egypt stood completely apart from sub-Saharan Africa; Nubian Kush interacted intensely with Egypt, ruled it for nearly a century, and sustained thriving Nile urbanism.',
        dataRows: [
          ['Bantu-speaking migrants spread across Central and Southern Africa.', 'Diffused iron tools, farming, and shared roots across ~500 languages.', 'That Bantu speakers arrived in one rapid decade-long conquest.'],
          ['Kingdom of Aksum (Ethiopia/Eritrea, 1st-7th c. CE).', 'Controlled Red Sea commerce, adopted Christianity, and developed Ge\'ez writing.', 'That Christianity first entered Africa via sixteenth-century European colonists.'],
          ['Nok culture (Nigeria, c. 500 BCE-200 CE).', 'Demonstrates early indigenous iron smelting and refined terracotta portraiture.', 'That West African metallurgy waited for Portuguese coastal trade.'],
        ],
        retrieval: [
          'List three lasting cultural or technological effects of the multi-century Bantu migrations.',
          'Explain how Nubia (Kush) and Egypt influenced one another politically and artistically.',
          'Describe two achievements demonstrating Aksum\'s global prominence along the Red Sea.',
          'Identify what Nok terracotta sculptures reveal about early West African society.',
        ],
        transfer: 'On Unit 1 source prompts, pair archaeological evidence (Nok clay, Aksumite coins, Meroe pyramids) with indigenous African technological innovation.',
        check: {
          prompt: 'What major long-term transformation accompanied the gradual spread of Bantu-speaking peoples across Central and Southern Africa?',
          choices: [
            'Diffusion of iron tools, farming crops, and shared language roots',
            'Elimination of all regional dialects into one uniform royal tongue',
            'Replacement of settled village agriculture with desert caravan nomadism',
            'Construction of Greek marble theaters along Atlantic island ports',
          ],
          answerIndex: 0,
          rationale: 'Over more than a millennium, Bantu migrations introduced ironworking, new staple crops, and related linguistic families across much of sub-Saharan Africa.',
        },
      },
      {
        heading: 'Sudanic Empires (Ghana, Mali, Songhai) and Islamic-Oral Learning Traditions',
        content: 'From the seventh through sixteenth centuries, three successive West African Sudanic empires—Ghana, Mali, and Songhai—commanded trans-Saharan gold-and-salt commerce along the Niger River. Mali\'s Mansa Musa famously showcased immense West African wealth during his 1324 hajj to Mecca and patronized Timbuktu\'s Sankore scholars, while Songhai under Sunni Ali and Askia Muhammad expanded imperial administration. Across the region, West African societies balanced written Arabic manuscript libraries in Timbuktu with revered oral historians (griots/jeliw) preserving royal epics such as Sundiata.',
        keyTerms: ['trans-Saharan gold-salt trade', 'Mansa Musa 1324 hajj', 'Timbuktu Sankore manuscripts', 'Songhai Askia Muhammad', 'griot (jeli) oral history'],
        examples: [
          'The 1375 Catalan Atlas depicted Mansa Musa enthroned with a gold orb, proving Mali\'s global economic fame in Europe.',
          'Timbuktu housed hundreds of thousands of manuscripts covering astronomy, Islamic law, medicine, and poetry.',
          'Mande griots preserved multi-century lineages, diplomatic memory, and the Epic of Sundiata through kora-accompanied performance.',
        ],
        nonExamples: [
          'Claiming Mali and Songhai converted every rural villager uniformly to orthodox Islam overnight.',
          'Treating griot oral histories as casual folktales lacking disciplined genealogical accuracy.',
          'Assuming Timbuktu was an isolated desert myth rather than a major collegiate center of scholarship.',
        ],
        misconception: 'Students sometimes view oral history and written literacy as opposites; Mali and Songhai flourished by combining Sankore\'s written manuscript culture with rigorous griot oral archives.',
        dataRows: [
          ['Mansa Musa\'s 1324 pilgrimage through Cairo to Mecca.', 'Elevated Mali\'s diplomatic prestige and drew scholars and architects to Timbuktu.', 'That Mali\'s wealth depended on Atlantic slave ships rather than gold trade.'],
          ['Timbuktu manuscript libraries (14th-16th c.).', 'Preserved African-authored treatises on law, optics, astronomy, and poetry.', 'That precolonial West Africa possessed zero written scholarly archives.'],
          ['Mande griots (jeliw) serving royal courts and communities.', 'Maintained oral constitutions, mediation customs, and dynastic memory.', 'That griots were merely informal tavern musicians without civic authority.'],
        ],
        retrieval: [
          'Sequence Ghana, Mali, and Songhai chronologically and name one signature achievement of each.',
          'Explain how the 1375 Catalan Atlas documents European awareness of West African wealth.',
          'Describe the dual roles of Sankore manuscript scholars and griots in preserving knowledge.',
          'Explain why rulers in Mali and Songhai adopted Islam while accommodating traditional practices.',
        ],
        transfer: 'On source-analysis items featuring Timbuktu texts or the Catalan Atlas, highlight cosmopolitan scholarship and West Africa\'s integration into Afro-Eurasian trade.',
        check: {
          prompt: 'How did the 1375 Catalan Atlas reflect Mali\'s standing within the wider fourteenth-century Afro-Eurasian world?',
          choices: [
            'European cartographers drew Mansa Musa crowned and holding gold',
            'Spanish mapmakers erased West Africa as an empty unpopulated desert',
            'Cartographers charted Timbuktu exclusively as a Portuguese naval fort',
            'Mapmakers portrayed Mali requesting emergency silver loans from Venice',
          ],
          answerIndex: 0,
          rationale: 'Abraham Cresques\'s Catalan Atlas prominently illustrated Mansa Musa as the richest monarch known, confirming Mali\'s trans-Saharan gold fame across the Mediterranean.',
        },
      },
      {
        heading: 'Indigenous Cosmologies, Syncretism, Swahili Coast, and Great Zimbabwe',
        content: 'Across Africa, indigenous spiritual systems honored supreme creators, ancestral spirits, and community harmony—and often blended creatively with Islam and Christianity through religious syncretism (as seen in Vodun, Ifa/Orisha traditions, and Ethiopian Orthodox art). Along East Africa\'s Indian Ocean rim, Swahili city-states like Kilwa Kisiwani fused Bantu grammar with Arabic trade vocabulary and coral-stone architecture, linking interior Shona gold producers at Great Zimbabwe to Arabia, India, and China.',
        keyTerms: ['religious syncretism', 'Orisha and Ifa', 'Swahili Coast city-states', 'Kilwa Kisiwani', 'Great Zimbabwe granite enclosures'],
        examples: [
          'Swahili merchants traded interior gold, ivory, and timber for Chinese porcelain and Indian textiles via monsoon winds.',
          'Great Zimbabwe\'s mortarless granite walls and soapstone birds demonstrated indigenous Shona architectural wealth.',
          'Yoruba Orisha veneration and Fon Vodun later anchored resilient syncretic faiths across Brazil, Cuba, Haiti, and Louisiana.',
        ],
        nonExamples: [
          'Describing Swahili as an Arabic colonial dialect rather than a Bantu African language enriched by trade loanwords.',
          'Repeating debunked colonial claims that foreigners constructed Great Zimbabwe\'s stone walls.',
          'Treating indigenous African spirituality as static superstition untouched by philosophical cosmology.',
        ],
        misconception: 'Learners frequently assume Swahili civilization was an Arab outpost; Swahili is structurally a Bantu language developed by coastal Africans actively steering Indian Ocean trade.',
        dataRows: [
          ['Swahili city-states (Kilwa, Mombasa, Lamu).', 'Built coral-rag mosques and traded gold/ivory across Indian Ocean monsoons.', 'That Swahili merchants passively waited without owning ships or towns.'],
          ['Great Zimbabwe (Shona, c. 1100-1450 CE).', 'Connected interior cattle and gold networks to Kilwa\'s maritime ports.', 'That Great Zimbabwe was built by visiting Mediterranean colonists.'],
          ['Syncretic cosmology across West and Central Africa.', 'Allowed rulers and communities to bridge Islamic/Christian rites with ancestors.', 'That adopting Islam or Christianity instantly erased ancestral traditions.'],
        ],
        retrieval: [
          'Explain why linguists classify Swahili as a Bantu African language rather than Arabic.',
          'Describe the economic relationship between interior Great Zimbabwe and coastal Kilwa Kisiwani.',
          'Give two examples showing how indigenous African cosmologies practiced religious syncretism.',
          'Identify two archaeological goods found at Swahili and Zimbabwe sites proving Asian trade ties.',
        ],
        transfer: 'On Unit 1 comparison prompts, link Great Zimbabwe and Swahili ports through monsoon trade just as Mali and Timbuktu linked through trans-Saharan caravans.',
        check: {
          prompt: 'How did seasonal Indian Ocean monsoon winds shape the culture and economy of medieval Swahili city-states such as Kilwa?',
          choices: [
            'Regular maritime routes linked Bantu ports to Arabian and Asian trade',
            'Fierce ocean gales cut coastal East Africa off from Asian merchant fleets',
            'Monsoon floods forced Swahili residents to abandon masonry for desert tents',
            'Winds guided Portuguese galleons to construct Kilwa\'s earliest mosques in 1100',
          ],
          answerIndex: 0,
          rationale: 'Reversing monsoon winds enabled regular maritime voyages linking Swahili Bantu-speaking ports with Arabian, Persian, Indian, and Chinese merchants.',
        },
      },
      {
        heading: 'Kingdom of Kongo, Matrilineal Kinship, and Female Political Leadership',
        content: 'In West Central Africa, the Kingdom of Kongo centralized provinces around Mbanza Kongo and voluntarily adopted Catholicism under King Nzinga a Nkuwu and Afonso I (1491-1506), forging a distinct Afro-Catholic diplomatic court that later protested Portuguese slave-raiding abuses. Across numerous African societies—including the Akan, Bakongo, and Mbundu—matrilineal kinship networks vested political, economic, and military authority in women leaders, exemplified by Queen Idia of Benin (Iyoba) and Queen Njinga of Ndongo and Matamba, who resisted Portuguese encroachment for decades.',
        keyTerms: ['Kingdom of Kongo', 'King Afonso I 1526 letters', 'Afro-Catholic syncretism', 'matrilineal kinship', 'Queen Idia and Queen Njinga'],
        examples: [
          'Afonso I wrote pointed 1526 letters to King Joao III of Portugal protesting illegal enslavement of free Kongo nobles.',
          'Kongo artisans cast triple-figure brass crucifixes (Nkangi Kiditu) fusing Christian iconography with Bakongo cosmogram meanings.',
          'Queen Njinga outmaneuvered Portuguese governors diplomatically and militarily, sheltering escaped captives in Matamba.',
        ],
        nonExamples: [
          'Assuming Portuguese missionaries forced Catholicism onto Kongo at gunpoint in 1491.',
          'Claiming precolonial African states excluded women from royal political, diplomatic, or military leadership.',
          'Viewing Afonso I\'s conversion as surrender of Kongo sovereignty to Lisbon.',
        ],
        misconception: 'Students often assume early Kongo-Portugal contact began as European military conquest; Kongo initially engaged Portugal as a sovereign diplomatic peer before Portuguese slaving undermined that alliance.',
        dataRows: [
          ['King Afonso I\'s 1526 letters to Lisbon.', 'Documents sovereign African diplomacy demanding curbs on Portuguese slaving.', 'That African kings welcomed unlimited raiding of their own free subjects.'],
          ['Queen Idia (Benin) and Queen Njinga (Ndongo/Matamba).', 'Demonstrates institutionalized female royal power, strategy, and resistance.', 'That African monarchies operated under strictly male European feudal rules.'],
          ['Bakongo brass crucifixes (Nkangi Kiditu).', 'Blends Catholic salvation symbolism with Kongo dikenga cycle of life and spirit.', 'That Kongo Christianity abandoned all indigenous visual symbols.'],
        ],
        retrieval: [
          'Explain why King Afonso I adopted Catholicism and why he later wrote urgent protests to Portugal.',
          'Describe how Queen Njinga combined diplomacy, military alliances, and sanctuary to resist Portuguese control.',
          'Explain how matrilineal kinship empowered queen mothers such as Benin\'s Queen Idia.',
          'Analyze how Kongo brass crucifixes exemplify Afro-Catholic religious syncretism.',
        ],
        transfer: 'On Unit 1 primary-source questions citing Afonso I\'s letters, emphasize African diplomatic agency and the distinction between early sovereign trade and expanding slaving violence.',
        check: {
          prompt: 'What central grievance did King Afonso I of Kongo voice in his 1526 diplomatic letters to King Joao III of Portugal?',
          choices: [
            'Foreign merchants kidnapped free subjects, undermining royal order',
            'European merchants refused to teach Latin grammar to Kongo royal priests',
            'Portugal declined to import Kongo ivory or refined raffia textiles',
            'Catholic bishops ordered Kongo to dismantle all coastal harbor forts',
          ],
          answerIndex: 0,
          rationale: 'Afonso I wrote urgently to Lisbon condemning Portuguese merchants for bypassing royal oversight and illegally seizing freeborn Kongo citizens—including nobles—for the slave trade.',
        },
      },
      {
        heading: 'Global Africans in Early Atlantic, Mediterranean, and Iberian Worlds',
        content: 'Long before 1619 in Virginia, Africans lived, worked, studied, and traveled across Mediterranean Europe and the Iberian Peninsula as diplomats, scholars, artisans, soldiers, and free or enslaved residents—a population known as ladinos when fluent in Spanish or Portuguese and familiar with Christian Iberian customs. Figures such as scholar Juan Latino at Granada and portrait subject Juan de Pareja in Madrid illustrate how early modern Afro-Iberians navigated urban guilds, universities, and transatlantic voyages that carried free and enslaved Africans into the Americas by the early 1500s.',
        keyTerms: ['Global Africans', 'Atlantic creoles / ladinos', 'Juan Latino', 'Juan de Pareja', 'Afro-Iberian urban communities'],
        examples: [
          'Juan Latino rose from enslavement in Spain to become a celebrated professor of Latin poetry at the University of Granada.',
          'Enslaved Black Africans and free Afro-Iberians comprised substantial communities in Lisbon and Seville by the early 1500s.',
          'Spanish-speaking African ladinos like Juan Garrido accompanied early sixteenth-century expeditions across the Caribbean and Mexico.',
        ],
        nonExamples: [
          'Assuming African presence in the Americas began solely in 1619 at Point Comfort, Virginia.',
          'Treating early modern Europe as entirely devoid of African scholars, diplomats, or artisans.',
          'Confusing sixteenth-century ladinos with nineteenth-century U.S. cotton plantation laborers.',
        ],
        misconception: 'Students frequently learn 1619 as the sole starting date of African presence in the Americas; free and enslaved Africans arrived in Spanish Florida, Mexico, and the Caribbean a full century earlier.',
        dataRows: [
          ['African ladinos in sixteenth-century Seville and Lisbon.', 'Held multilingual legal and cultural fluency bridging Europe, Africa, and Americas.', 'That all early Atlantic Africans arrived directly without prior European ties.'],
          ['Juan Latino publishes Latin verse in 1573 Granada.', 'Demonstrates African humanist mastery inside Renaissance European universities.', 'That Afro-Iberians were universally excluded from European intellectual life.'],
          ['Black presence in Spanish Florida (1513, 1565) vs. Virginia (1619).', 'Corrects narrow Anglocentric timelines with a broader diasporic Atlantic chronology.', 'That no people of African descent entered North America before Jamestown.'],
        ],
        retrieval: [
          'Define the term "ladino" (Atlantic creole) in sixteenth-century Iberian and Atlantic history.',
          'Explain how Juan Latino\'s career challenges stereotypes about Renaissance Europe.',
          'Contrast the 1500s Afro-Iberian Atlantic timeline with the familiar 1619 Virginia milestone.',
          'Identify two roles free or enslaved Africans held in sixteenth-century Lisbon or Seville.',
        ],
        transfer: 'On chronological framing items, remember that African presence in Europe and the Americas predated 1619 by more than a century.',
        check: {
          prompt: 'Who were the ladinos in sixteenth-century Iberian and early Atlantic history?',
          choices: [
            'Africans fluent in Spanish or Portuguese who knew European customs',
            'Nomadic desert guides steering gold caravans across the central Sahara',
            'British parliamentarians drafting nineteenth-century abolition statutes',
            'Indigenous Caribbean boatbuilders navigating Pacific coral islands',
          ],
          answerIndex: 0,
          rationale: 'Ladinos were Afro-Iberians and Atlantic Africans who spoke Spanish or Portuguese and understood Iberian legal and religious institutions, playing pivotal roles in early Atlantic societies.',
        },
      },
    ],
  },
  {
    unit: 2,
    summary: 'Unit 2 traces the violent expansion of the transatlantic and domestic slave trades alongside enslaved and free Black people\'s legal battles, cultural resilience, maroon autonomy, abolitionist activism, and Civil War emancipation.',
    objective: 'Evaluate how racialized chattel slavery operated economically and legally while African-descended people forged enduring culture, organized resistance, and claimed freedom.',
    sections: [
      {
        heading: 'African Explorers, Transatlantic Departure Zones, Capture, and Shipboard Resistance',
        content: 'Free African explorer Juan Garrido helped establish early wheat farming in Mexico, while enslaved Moroccan guide Estevanico traversed the U.S. Southwest in the 1530s. Over three and a half centuries, roughly 12.5 million Africans were forced aboard transatlantic slavers—principally from West Central Africa (Angola/Kongo), Senegambia, the Bight of Biafra, and the Gold Coast—destabilizing West African politics and economies. Even amid the lethal Middle Passage, captives resisted through hunger strikes, shipboard rebellions (such as La Amistad in 1839), and antislavery testimony like Olaudah Equiano\'s 1789 autobiography.',
        keyTerms: ['Juan Garrido and Estevanico', 'West Central Africa departure zone', 'Middle Passage mortality', 'La Amistad 1839', 'Olaudah Equiano'],
        examples: [
          'Nearly half of all Africans brought directly to British North America departed from West Central Africa and Senegambia/Sierra Leone.',
          'Sengbe Pieh (Cinque) led Mende captives aboard La Amistad in 1839, winning U.S. Supreme Court freedom in 1841.',
          'Broadside diagrams of the slave ship Brooks galvanized British and American abolitionists by visualizing human overcrowding.',
        ],
        nonExamples: [
          'Assuming most enslaved Africans disembarked in British North America rather than Brazil and the Caribbean.',
          'Viewing Middle Passage captives as passive victims rather than active resisters.',
          'Treating transatlantic slaving as harmless to West African demographic and political stability.',
        ],
        misconception: 'Students often assume most transatlantic captives went to the United States; less than 5% (~388,000) disembarked directly in mainland North America, while Brazil and the Caribbean received over 80%.',
        dataRows: [
          ['Transatlantic Slave Trade Database distribution.', 'Brazil (~4.8M) and Caribbean (~4.5M) vastly exceeded U.S. direct arrivals (~388k).', 'That the majority of Atlantic slave ships landed in Virginia and Carolina.'],
          ['Sengbe Pieh and La Amistad revolt (1839-1841).', 'Proved kidnapped Africans retained natural legal right to resist illegal capture.', 'That U.S. courts returned the Mende captives to Cuban sugar planters.'],
          ['Senegambian and Sierra Leonean rice expertise.', 'Planters specifically targeted West African rice growers for Carolina Lowcountry.', 'That enslaved Africans arrived without specialized agricultural technology.'],
        ],
        retrieval: [
          'Compare direct transatlantic captive arrivals in Brazil, the Caribbean, and mainland North America.',
          'Identify two major African departure regions supplying British North America and explain why planters targeted them.',
          'Explain how the Brooks ship diagram and Equiano\'s narrative advanced antislavery organizing.',
          'Describe the legal outcome and significance of the 1839-1841 Amistad case.',
        ],
        transfer: 'On quantitative Unit 2 data questions, distinguish direct transatlantic arrivals (smallest share in U.S.) from later U.S. population growth via natural increase and domestic trade.',
        check: {
          prompt: 'What does quantitative data from the Transatlantic Slave Trade Database show about destinations of the roughly 12.5 million embarked Africans?',
          choices: [
            'Most landed in Brazil and the Caribbean; under five percent reached North America',
            'Nearly ninety percent disembarked directly at Virginia and Carolina ports before 1750',
            'Transatlantic voyages ended completely across the entire Americas immediately after 1776',
            'Equal shares of captives arrived in Canada, Argentina, and Massachusetts',
          ],
          answerIndex: 0,
          rationale: 'Sugar and coffee plantations in Brazil and the Caribbean absorbed the overwhelming majority of transatlantic captives, whereas less than 5% landed directly in mainland North America.',
        },
      },
      {
        heading: 'Domestic Slave Trade, Plantation Labor, Slave Codes, and Racial Construction',
        content: 'After the U.S. banned transatlantic slave imports in 1808, the cotton gin and Deep South expansion fueled the Second Middle Passage—forcibly marching and shipping over one million enslaved people from the Upper South to Alabama, Mississippi, and Louisiana, shattering families at slave auctions. Lawmakers codified racialized chattel slavery through slave codes—most infamously Virginia\'s 1662 partus sequitur ventrem law making slavery hereditary through enslaved mothers—while Dred Scott v. Sandford (1857) denied Black citizenship nationwide.',
        keyTerms: ['Second Middle Passage', 'gang vs. task labor', 'partus sequitur ventrem (1662)', 'slave codes', 'Dred Scott v. Sandford (1857)'],
        examples: [
          'Lowcountry South Carolina task labor allowed skilled rice workers limited after-task time to tend gardens and maintain Gullah culture.',
          'Virginia\'s 1662 statute broke English common law by tying a child\'s lifelong enslaved status to the mother\'s condition.',
          'Solomon Northup\'s Twelve Years a Slave exposed how kidnapping and domestic auctions tore free and enslaved families apart.',
        ],
        nonExamples: [
          'Assuming the 1808 federal import ban ended domestic buying, selling, or family separation inside the United States.',
          'Treating English common law as naturally determining hereditary maternal slavery without deliberate 1662 legal invention.',
          'Viewing all enslaved labor as identical cotton picking while ignoring skilled artisans, rice cultivation, and domestic work.',
        ],
        misconception: 'Learners sometimes think banning foreign slave imports in 1808 shrank U.S. slavery; instead, the domestic Second Middle Passage expanded enslaved populations from 1 million to nearly 4 million by 1860.',
        dataRows: [
          ['Virginia 1662 partus sequitur ventrem statute.', 'Ensured children of enslaved women remained enslaved, profiting enslavers legally.', 'That children historically followed the father\'s free status under Virginia law.'],
          ['Second Middle Passage (1808-1860).', 'Forcibly relocated >1 million Upper South people to Deep South cotton states.', 'That the 1808 import ban halted interstate slave auctions in the U.S.'],
          ['Lowcountry task system vs. Cotton Belt gang system.', 'Task system granted small post-quota autonomy; gang system imposed continuous surveillance.', 'That every plantation used identical labor schedules and crop knowledge.'],
        ],
        retrieval: [
          'Explain why historians call the post-1808 interstate slave trade the "Second Middle Passage."',
          'Describe how Virginia\'s 1662 partus sequitur ventrem law constructed hereditary racial slavery.',
          'Contrast the task labor system of coastal rice plantations with the gang labor system of Deep South cotton.',
          'Explain what Chief Justice Taney ruled in Dred Scott v. Sandford (1857) regarding Black citizenship.',
        ],
        transfer: 'On legal source prompts, connect 1662 maternal-inheritance law directly to economic incentives reproducing enslaved labor and constructing rigid racial categories.',
        check: {
          prompt: 'How did Virginia\'s 1662 partus sequitur ventrem statute break with traditional English common law to entrench chattel slavery?',
          choices: [
            'It tied lifelong bondage strictly to an enslaved mother\'s status',
            'It granted automatic freedom to any child baptized inside an Anglican church',
            'It banned interstate auctions across all British North American colonies',
            'It required plantation owners to pay equal hourly wages to rice workers',
          ],
          answerIndex: 0,
          rationale: 'Whereas English common law traced inheritance through fathers, Virginia\'s 1662 law decreed children followed their mother\'s status—turning enslaved women\'s fertility into perpetual property.',
        },
      },
      {
        heading: 'African American Cultural Creation, Naming, Stono Rebellion, Fort Mose, and Haiti',
        content: 'Across plantations and cities, enslaved Africans forged resilient new cultural forms—ring shouts, sorrow songs and spirituals encoding coded escape routes, Gullah Geechee creole language, sweetgrass baskets, and West African-rooted banjo music—while free Black communities debated self-naming ("African," "Colored," "Negro") to assert dignity and citizenship. Armed resistance shook Atlantic empires: Kongolese-born soldiers led South Carolina\'s 1739 Stono Rebellion aiming for Spanish Florida\'s free Black settlement of Fort Mose, and the Haitian Revolution (1791-1804) created the world\'s first Black republic, terrifying planters while inspiring enslaved people across the Americas.',
        keyTerms: ['ring shout and spirituals', 'Gullah Geechee culture', 'Black self-naming debates', 'Stono Rebellion & Fort Mose (1739)', 'Haitian Revolution (1791-1804)'],
        examples: [
          'Fort Mose (1738) near St. Augustine became the first legally sanctioned free Black town in what is now the United States.',
          'Stono rebels marched with drums and banners toward Spanish Florida, prompting South Carolina\'s harsh 1740 Negro Act.',
          'Haiti\'s 1804 independence inspired Denmark Vesey and prompted Napoleon to sell the Louisiana Territory to the U.S.',
        ],
        nonExamples: [
          'Assuming enslaved people lost all African linguistic, musical, and religious traditions upon reaching America.',
          'Treating the Haitian Revolution as a minor local riot with zero impact on U.S. slavery or Louisiana expansion.',
          'Assuming nineteenth-century Black Americans unanimously preferred one single ethnonym without spirited debate.',
        ],
        misconception: 'Students often overlook Fort Mose and the Kongo background of Stono rebels; many Stono fighters were literate Catholic Kongolese veterans deliberately heading to Spanish sanctuary.',
        dataRows: [
          ['Stono Rebellion (1739) & Fort Mose (1738).', 'Kongolese fighters sought Spanish freedom; South Carolina passed 1740 Negro Act.', 'That Stono rebels lacked prior military experience or a clear destination.'],
          ['Haitian Revolution (1791-1804).', 'Abolished slavery in Saint-Domingue and inspired Black liberation across the Americas.', 'That Haitian independence discouraged abolitionists in northern U.S. cities.'],
          ['1830s Black naming debates ("African" vs. "Colored Americans").', 'Shifted away from "African" as ACS colonization tried to expel Black citizens.', 'That Black naming choices were trivial preferences disconnected from politics.'],
        ],
        retrieval: [
          'Identify three specific African cultural retentions woven into African American music, language, or craft.',
          'Explain why many Black Americans shifted away from calling institutions "African" during the 1830s.',
          'Connect Spanish Florida\'s Fort Mose sanctuary directly to South Carolina\'s 1739 Stono Rebellion.',
          'Explain two major consequences of the Haitian Revolution for the United States and the diaspora.',
        ],
        transfer: 'On Unit 2 cultural prompts, connect naming choices ("Colored American" vs. "African") directly to resistance against American Colonization Society expulsion plans.',
        check: {
          prompt: 'Why did many free Northern Black leaders begin shifting away from the label "African" toward "Colored Americans" during the 1830s?',
          choices: [
            'Colonizationists claimed the term showed Black people were outsiders',
            'Federal laws banned any church or school from printing the word "African"',
            'Northern Black communities rejected all ancestral ties to African empires',
            'Haitian diplomats requested American abolitionists adopt strictly French names',
          ],
          answerIndex: 0,
          rationale: 'Because the American Colonization Society claimed Black people were foreigners who belonged in Liberia, many Black activists emphasized "American" identity to assert birthright citizenship.',
        },
      },
      {
        heading: 'U.S. Revolts, Northern Black Organizing, Maroon Autonomy, and Diasporic Solidarity',
        content: 'Organized resistance spanned armed uprisings—Gabriel Prosser (1800), the 1811 German Coast Uprising in Louisiana, Denmark Vesey (1822), and Nat Turner (1831)—alongside autonomous maroon communities hidden in Virginia\'s Great Dismal Swamp, Jamaica\'s Blue Mountains (Queen Nanny), and Brazil\'s Palmares. In northern cities, free Black citizens built independent churches (Richard Allen\'s AME Church), mutual aid societies, newspapers (Freedom\'s Journal, 1827), and women\'s activism led by Maria W. Stewart—the first American-born woman to lecture publicly to mixed-gender audiences on abolition and Black women\'s rights.',
        keyTerms: ['1811 German Coast & Nat Turner', 'maroon societies (Palmares/Dismal Swamp)', 'AME Church & Freedom\'s Journal', 'Maria W. Stewart', 'diasporic emigration solidarity'],
        examples: [
          'The 1811 German Coast Uprising mobilized hundreds of enslaved people marching toward New Orleans—the largest U.S. revolt.',
          'Maroons in the Great Dismal Swamp sustained hidden self-governing communities for generations inside Virginia and North Carolina.',
          'Maria W. Stewart\'s 1832 Boston speeches demanded Black women\'s educational, economic, and political empowerment.',
        ],
        nonExamples: [
          'Claiming maroon societies existed only in Brazil or Jamaica and never inside the United States.',
          'Overlooking Black women\'s public political speeches prior to Seneca Falls in 1848.',
          'Assuming northern free Black people enjoyed equal voting rights and integrated public schools.',
        ],
        misconception: 'Students often think Nat Turner\'s 1831 uprising was the largest slave revolt in U.S. history; the 1811 German Coast Uprising in Louisiana mobilized up to 500 fighters, far more participants.',
        dataRows: [
          ['Maroon communities (Palmares, Jamaica, Great Dismal Swamp).', 'Preserved autonomous African-derived governance, defense, and sanctuary.', 'That enslaved people never built lasting self-governing settlements in North America.'],
          ['Maria W. Stewart (1831-1833 Boston lectures).', 'Pioneered intersectional Black feminist advocacy sixteen years before Seneca Falls.', 'That women\'s public political speaking in America began with white suffragists in 1848.'],
          ['Freedom\'s Journal (1827, Samuel Cornish & John Russwurm).', '"We wish to plead our own cause"—launched the independent Black press.', 'That abolitionist newspapers were authored solely by white Boston editors.'],
        ],
        retrieval: [
          'Compare maroon communities in Jamaica or Brazil with Virginia\'s Great Dismal Swamp.',
          'Explain the historical significance of Maria W. Stewart\'s 1832 public addresses in Boston.',
          'Identify the founding purpose of Freedom\'s Journal (1827) and Richard Allen\'s AME Church.',
          'Contrast how the 1811 German Coast Uprising and Nat Turner\'s 1831 revolt affected southern slave laws.',
        ],
        transfer: 'On Unit 2 primary-source essays, pair Freedom\'s Journal and Maria W. Stewart to show Black intellectual self-representation in the antebellum North.',
        check: {
          prompt: 'What pioneering milestone did Boston writer and activist Maria W. Stewart achieve in 1832?',
          choices: [
            'First U.S.-born woman to address mixed crowds on abolition and rights',
            'First Black woman appointed to lead the federal Freedmen\'s Bureau in Georgia',
            'Founder of Jamaica\'s mountainous Windward Maroon defensive settlement',
            'Author of the 1857 Supreme Court majority ruling in Dred Scott',
          ],
          answerIndex: 0,
          rationale: 'Speaking boldly in Boston in 1832—sixteen years before Seneca Falls—Maria W. Stewart challenged racism and patriarchy while urging Black women toward education and community leadership.',
        },
      },
      {
        heading: 'Black-Indigenous Ties, Colonization Debates, Radical Thought, and Underground Railroad',
        content: 'African Americans and Indigenous nations forged complex, varied relationships—from Black Seminoles fighting alongside Seminole allies in Florida and Westward resettlement in Indian Territory, to painful entanglements where some Five Civilized Tribes held enslaved Black laborers. Meanwhile, Black intellectuals fiercely debated belonging: most rejected the white-led American Colonization Society\'s Liberia project while figures like Martin Delany later explored Black-led emigration, David Walker\'s 1829 Appeal urged radical resistance against slavery, and Harriet Tubman and William Still orchestrated Underground Railroad escapes.',
        keyTerms: ['Black Seminoles', 'American Colonization Society debate', 'Martin Delany emigrationism', 'David Walker\'s Appeal (1829)', 'Harriet Tubman & William Still'],
        examples: [
          'Black Seminoles lived as armed maroon allies in Florida before resisting removal alongside Seminoles to Indian Territory.',
          'David Walker sewed copies of his militant 1829 Appeal into sailors\' coat linings to smuggle antislavery arguments into southern ports.',
          'William Still\'s meticulous Philadelphia Underground Railroad records reunited separated Black families after emancipation.',
        ],
        nonExamples: [
          'Portraying Black-Indigenous history as purely harmonious or purely hostile without recognizing regional variation.',
          'Confusing white-led ACS colonization (removing free Black people to preserve slavery) with Black-led emigrationism seeking self-determination.',
          'Treating the Underground Railroad as a single literal train run solely by white Quakers.',
        ],
        misconception: 'Learners frequently equate the white-led American Colonization Society with Black emigrationists like Martin Delany; ACS sought to expel free Black citizens, whereas Delany sought sovereign Black self-rule.',
        dataRows: [
          ['Black Seminoles vs. enslaved people in Cherokee/Choctaw nations.', 'Shows nuanced spectrum from armed anti-U.S. alliance to Indigenous slaveholding.', 'That every Indigenous nation held identical policies toward African Americans.'],
          ['ACS Colonization (1816) vs. Martin Delany (1850s).', 'Contrasts white racial expulsion with Black-led Pan-African self-determination.', 'That Frederick Douglass and Martin Delany agreed on emigrating from the U.S.'],
          ['David Walker\'s Appeal (1829) & Underground Railroad.', 'Combined militant print networks with courageous Black-led escape routes.', 'That antislavery resistance relied solely on polite congressional petitions.'],
        ],
        retrieval: [
          'Explain two contrasting ways African Americans interacted with Indigenous nations in the 1800s.',
          'Distinguish the goals of the white-led American Colonization Society from Martin Delany\'s emigrationism.',
          'Describe how David Walker\'s 1829 Appeal circulated into the South and alarmed slaveholders.',
          'Explain why William Still\'s Underground Railroad records hold immense historical value.',
        ],
        transfer: 'On Unit 2 debate questions, contrast Frederick Douglass\'s fight for U.S. birthright citizenship with Martin Delany\'s post-1850 emigrationist pessimism.',
        check: {
          prompt: 'How did Black emigrationists such as Martin Delany differ fundamentally from the white-led American Colonization Society (ACS)?',
          choices: [
            'Delany pursued Black self-governance rather than forced deportation',
            'Delany urged free Black citizens to surrender voting rights permanently',
            'ACS advocated immediate uncompensated abolition across cotton states',
            'Both organizations opposed establishing any schools outside New England',
          ],
          answerIndex: 0,
          rationale: 'While many white ACS founders sought to deport free Black Americans to stabilize slavery, Delany pursued autonomous Black-governed communities free from U.S. racial oppression.',
        },
      },
      {
        heading: 'Art, Photography, Gendered Slave Narratives, Civil War Service, and Freedom Days',
        content: 'Black artists and writers wielded aesthetics as liberation tools: enslaved potter David Drake inscribed poignant poetry onto stoneware jars in South Carolina, sculptor Edmonia Lewis celebrated emancipation in marble, and Frederick Douglass—the most photographed American of the 19th century—used photography to refute racist caricatures. Harriet Jacobs\'s Incidents in the Life of a Slave Girl (1861) exposed the gendered sexual exploitation enslaved women faced. During the Civil War, nearly 200,000 Black soldiers and sailors (including the 54th Massachusetts and Harriet Tubman\'s Combahee River Raid) helped destroy slavery, commemorated enduringly in Juneteenth (June 19, 1865) and regional Freedom Days.',
        keyTerms: ['David Drake stoneware', 'Frederick Douglass photography', 'Harriet Jacobs gendered narrative', '54th Massachusetts & Combahee Raid', 'Juneteenth Freedom Days'],
        examples: [
          'Dave the Potter (David Drake) defied South Carolina anti-literacy laws by signing and incising verses onto massive storage jars.',
          'Frederick Douglass lectured that truthful portraiture humanized Black citizens against minstrel stereotypes.',
          'Harriet Tubman became the first woman to lead a U.S. armed military raid during the 1863 Combahee River Raid, freeing over 700 people.',
        ],
        nonExamples: [
          'Assuming male and female slave narratives emphasized identical experiences without gendered dangers of motherhood and sexual coercion.',
          'Believing Abraham Lincoln\'s Emancipation Proclamation ended slavery instantly everywhere on January 1, 1863.',
          'Ignoring Black military service and self-emancipation ("contrabands") in transforming the Civil War into a war for abolition.',
        ],
        misconception: 'Students often think Juneteenth celebrates the signing of the 1863 Emancipation Proclamation; it commemorates June 19, 1865, when Union General Granger announced emancipation in Galveston, Texas.',
        dataRows: [
          ['Frederick Douglass\'s lectures on photography (1860s).', 'Viewed truthful photographic portraiture as a democratic weapon for Black dignity.', 'That Douglass rejected modern cameras as harmful European technology.'],
          ['Harriet Jacobs (1861) vs. Frederick Douglass (1845).', 'Jacobs foregrounds motherhood, seven-year garret hiding, and sexual vulnerability.', 'That women\'s slave narratives simply repeated male physical-combat tropes.'],
          ['Combahee River Raid (1863) & Juneteenth (June 19, 1865).', 'Links Black armed liberation directly to delayed enforcement in Texas.', 'That slavery ended uniformly across Texas and border states in 1863.'],
        ],
        retrieval: [
          'Explain why Frederick Douglass valued photography so highly as an abolitionist medium.',
          'Contrast how Harriet Jacobs\'s 1861 narrative highlighted gendered experiences of enslavement.',
          'Describe the symbolic bravery of David Drake\'s inscribed South Carolina stoneware jars.',
          'Explain why Juneteenth is celebrated on June 19 rather than January 1.',
        ],
        transfer: 'On visual-source FRQs featuring Douglass portraits or Edmonia Lewis sculpture, link dignified artistic self-fashioning directly to challenging nineteenth-century racial stereotypes.',
        check: {
          prompt: 'Why did Frederick Douglass sit for more photographs than any other nineteenth-century American and lecture widely on photography?',
          choices: [
            'Dignified portraits refuted racist tropes and affirmed Black humanity',
            'He owned the sole commercial daguerreotype camera patent in Washington',
            'Abolitionist societies banned printed speeches in favor of silent albums',
            'Photography let him conceal his real appearance from Union generals',
          ],
          answerIndex: 0,
          rationale: 'Douglass praised photography as a democratic medium capable of presenting dignified, uncaricatured Black self-representation against widespread racist illustrations.',
        },
      },
    ],
  },
  {
    unit: 3,
    summary: 'Unit 3 examines Reconstruction\'s constitutional gains and violent overthrow alongside Black institution building, HBCUs, double consciousness, Harlem Renaissance arts, Great Migration transformations, and Garveyite Pan-Africanism.',
    objective: 'Analyze how African Americans exercised citizenship, built enduring educational and cultural institutions, and confronted Jim Crow violence and global migration between 1865 and 1940.',
    sections: [
      {
        heading: 'Reconstruction Amendments, Family Reunification, Freedmen\'s Bureau, and Labor',
        content: 'The Thirteenth (1865, abolishing slavery except for criminal punishment), Fourteenth (1868, birthright citizenship and equal protection), and Fifteenth (1870, banning racial voting barriers for men) Amendments reshaped the Constitution. Newly freed people immediately placed "Information Wanted" ads in Black newspapers to reunite torn families, legalized marriages, built schools alongside the Freedmen\'s Bureau, and elected over 1,500 Black officeholders. Yet Southern Black Codes, rescinded "40 acres" land promises (Special Field Orders No. 15), debt-trapping sharecropping, and convict leasing severely restricted economic autonomy.',
        keyTerms: ['13th/14th/15th Amendments', 'Information Wanted family ads', 'Freedmen\'s Bureau schools', 'Special Field Orders No. 15', 'sharecropping & convict leasing'],
        examples: [
          'Thousands of "Last Seen" newspaper ads ran for decades as freedpeople searched tirelessly for sold children and spouses.',
          'Special Field Orders No. 15 briefly granted Sea Island land to freed families before President Andrew Johnson returned estates to Confederates.',
          'The 13th Amendment\'s punishment loophole enabled Southern states to exploit Black prisoners through brutal convict leasing.',
        ],
        nonExamples: [
          'Claiming the 13th Amendment banned involuntary servitude unconditionally with zero criminal-punishment exception.',
          'Assuming the 15th Amendment enfranchised Black women alongside Black men in 1870.',
          'Crediting Reconstruction schools solely to northern teachers while ignoring Black communities\' own fundraising and labor.',
        ],
        misconception: 'Students often overlook the 13th Amendment\'s "except as a punishment for crime" clause; Southern states weaponized Black Codes and vagrancy laws to trap Black laborers in convict leasing.',
        dataRows: [
          ['13th Amendment criminal exception + Southern Black Codes.', 'Created legal pipeline for mass vagrancy arrests and brutal convict leasing.', 'That convict leasing vanished immediately after federal emancipation.'],
          ['Freedpeople\'s "Information Wanted" notices (1865-1900s).', 'Proves family reunification was an urgent grassroots priority of freedom.', 'That enslaved families lacked enduring kinship ties after auctions.'],
          ['Sharecropping debt cycles in the postbellum South.', 'Locked landless Black farmers into inflated landlord store credit.', 'That most freed families received permanent federal 40-acre deeds.'],
        ],
        retrieval: [
          'State the exact constitutional guarantee and one major limitation of the 13th, 14th, and 15th Amendments.',
          'Explain what "Information Wanted" newspaper ads reveal about freedpeople\'s immediate priorities.',
          'Describe how Black Codes and convict leasing undermined the promise of emancipation.',
          'Explain what happened to General Sherman\'s Special Field Orders No. 15 land promise.',
        ],
        transfer: 'On Unit 3 primary-source prompts, connect constitutional text (13th exception, 14th equal protection) directly to lived economic realities on southern land.',
        check: {
          prompt: 'How did Southern states exploit a specific loophole written into the Thirteenth Amendment after 1865?',
          choices: [
            'Broad vagrancy arrests funneled Black prisoners into convict leasing',
            'Requiring property deeds allowed states to reinstate hereditary auctions',
            'Amending local charters exempted coastal rice farms from federal law',
            'Taxing northern newspapers halted all family reunification notices',
          ],
          answerIndex: 0,
          rationale: 'Because the 13th Amendment permitted involuntary servitude "as a punishment for crime," Southern jurisdictions enacted vague vagrancy Black Codes to lease unpaid Black convicts to mines and railroads.',
        },
      },
      {
        heading: 'Rollback of Reconstruction, Jim Crow Disenfranchisement, and Red Summer Violence',
        content: 'Paramilitary white supremacist terror (Ku Klux Klan, Red Shirts), federal retreat finalized by the Compromise of 1877, and Supreme Court rulings culminating in Plessy v. Ferguson (1896, "separate but equal") dismantled Reconstruction. Southern states engineered grandfather clauses, poll taxes, and biased literacy tests to strip Black voting rights while enforcing rigid Jim Crow segregation. When Black veterans returned from World War I demanding dignity, anti-Black mobs unleashed the 1919 Red Summer riots and the 1921 Tulsa Race Massacre—met with courageous armed Black self-defense and Ida B. Wells\'s pioneering investigative anti-lynching journalism.',
        keyTerms: ['Compromise of 1877', 'Plessy v. Ferguson (1896)', 'poll taxes & grandfather clauses', 'Red Summer 1919 & Tulsa 1921', 'Ida B. Wells anti-lynching'],
        examples: [
          'Ida B. Wells\'s 1892 pamphlet Southern Horrors used empirical statistics to prove lynching targeted Black economic success, not crime.',
          'In 1921, white mobs bombed and burned Tulsa\'s prosperous Greenwood district ("Black Wall Street"), destroying hundreds of businesses.',
          'Claude McKay\'s 1919 sonnet "If We Must Die" voiced militant Black self-defense amid Red Summer mob attacks.',
        ],
        nonExamples: [
          'Assuming lynching was confined strictly to criminal accusations rather than economic and political intimidation.',
          'Treating Black communities during 1919 Red Summer as passive victims lacking organized self-defense.',
          'Claiming Jim Crow segregation existed only by informal habit without state statutes and Supreme Court backing.',
        ],
        misconception: 'Learners sometimes think Jim Crow disenfranchisement occurred overnight in 1877; Southern states systematically erected poll taxes, literacy tests, and white primaries across the 1890s-1900s.',
        dataRows: [
          ['Ida B. Wells\'s Southern Horrors (1892) & Red Record (1895).', 'Combined statistical data journalism with international anti-lynching pressure.', 'That lynching drew no systematic investigative response until the 1960s.'],
          ['1919 Red Summer & 1921 Tulsa Race Massacre.', 'Exposed nationwide white mob violence against Black prosperity and veterans.', 'That racial violence stayed strictly inside rural Deep South counties.'],
          ['Grandfather clauses, poll taxes, and literacy tests.', 'Circumvented the 15th Amendment\'s race ban through facially neutral barriers.', 'That states overtly repealed the 15th Amendment text in Congress.'],
        ],
        retrieval: [
          'Explain how poll taxes, literacy tests, and grandfather clauses sidestepped the 15th Amendment.',
          'Describe the evidence and strategies Ida B. Wells used in her anti-lynching campaign.',
          'Connect WWI Black veterans\' return and urban competition to the 1919 Red Summer and Tulsa 1921.',
          'Explain how Plessy v. Ferguson (1896) constitutionally entrenched Jim Crow segregation.',
        ],
        transfer: 'On Unit 3 source comparisons, pair Claude McKay\'s "If We Must Die" with Ida B. Wells\'s data journalism to highlight multifaceted Black resistance to racial terror.',
        check: {
          prompt: 'What key finding did journalist Ida B. Wells establish through empirical data in her 1890s anti-lynching pamphlets?',
          choices: [
            'Mob terror targeted Black economic prosperity and civic assertion',
            'Lynching declined sharply whenever Southern states adopted strict Jim Crow laws',
            'Federal troops actively arrested nearly every lynch mob across rural counties',
            'Violence occurred solely inside northern cities during industrial rail strikes',
          ],
          answerIndex: 0,
          rationale: 'Compiling newspaper records systematically, Ida B. Wells demolished false justifications by proving lynchings served to intimidate prosperous Black business owners and voters.',
        },
      },
      {
        heading: 'Double Consciousness, Black Women\'s Uplift, and Mutual-Aid Institutions',
        content: 'In The Souls of Black Folk (1903), W.E.B. Du Bois named the "color line" as the twentieth century\'s defining problem and articulated "double consciousness"—the tension of seeing oneself simultaneously as an American and through a hostile society\'s racial veil. While Booker T. Washington advocated industrial vocational training and gradual economic self-help (Tuskegee) and Du Bois championed classical higher education and immediate civil rights (Niagara Movement, NAACP), Black women forged vital uplift networks: Anna Julia Cooper\'s A Voice from the South (1892), Nannie Helen Burroughs, Mary Church Terrell\'s NACW ("Lifting as We Climb"), and entrepreneurs like Madam C.J. Walker.',
        keyTerms: ['double consciousness (Du Bois)', 'Washington vs. Du Bois debate', 'Anna Julia Cooper', 'NACW "Lifting as We Climb"', 'Madam C.J. Walker'],
        examples: [
          'Anna Julia Cooper argued in 1892 that Black women stood uniquely positioned to regenerate American democracy.',
          'The National Association of Colored Women (1896) founded kindergartens, hospitals, antilynching drives, and suffrage leagues.',
          'Madam C.J. Walker built a nationwide hair-care enterprise employing thousands of Black women sales agents and funding philanthropy.',
        ],
        nonExamples: [
          'Reducing early 1900s Black intellectual life exclusively to the male Washington-Du Bois debate while omitting Black women theorists.',
          'Assuming Booker T. Washington secretly supported Jim Crow permanently—he quietly funded anti-disenfranchisement lawsuits.',
          'Treating "double consciousness" as mental confusion rather than perceptive dual cultural insight.',
        ],
        misconception: 'Students often oversimplify Booker T. Washington as totally passive; while publicly accommodating segregation in 1895, he built Tuskegee\'s economic power and secretly financed legal challenges to Jim Crow.',
        dataRows: [
          ['W.E.B. Du Bois\'s double consciousness (1903).', 'Captures twoness of Black American identity plus critical "second-sight."', 'That Du Bois urged Black Americans to erase their African heritage.'],
          ['NACW ("Lifting as We Climb", 1896) & Anna Julia Cooper.', 'Centered Black women\'s education, suffrage, and grassroots institution building.', 'That Black clubwomen waited for white suffragists to organize them.'],
          ['Black churches, fraternal orders, and Madam C.J. Walker.', 'Circulated capital, insurance, leadership training, and community relief.', 'That Black entrepreneurs lacked independent business networks under Jim Crow.'],
        ],
        retrieval: [
          'Define W.E.B. Du Bois\'s concepts of the "veil" and "double consciousness."',
          'Contrast Booker T. Washington\'s and W.E.B. Du Bois\'s educational and political strategies—and name one shared goal.',
          'Explain how Anna Julia Cooper and the NACW expanded racial uplift beyond male-led debates.',
          'Describe how Black mutual-aid societies and entrepreneurs like Madam C.J. Walker strengthened community autonomy.',
        ],
        transfer: 'On Unit 3 argumentation essays, include Black women intellectuals (Cooper, Terrell, Burroughs, Wells) alongside Washington and Du Bois for richer analytical nuance.',
        check: {
          prompt: 'How did the National Association of Colored Women\'s motto "Lifting as We Climb" define Black women\'s uplift strategy in the Jim Crow era?',
          choices: [
            'Linking schooling, suffrage, and mutual aid to elevate entire communities',
            'Urging educated Black professionals to cut all ties with working-class families',
            'Opposing vocational training and higher education for southern Black girls',
            'Partnering with Jim Crow lawmakers to restrict urban Black business licenses',
          ],
          answerIndex: 0,
          rationale: 'Founded in 1896 under leaders like Mary Church Terrell and Ida B. Wells, the NACW linked Black women\'s moral authority, social services, suffrage, and education to collective racial advancement.',
        },
      },
      {
        heading: 'HBCUs, Black Greek Letter Organizations, and Black History Education',
        content: 'Barred from most white universities under segregation, African Americans founded and sustained Historically Black Colleges and Universities (HBCUs)—from pre-Civil War Cheyney and Wilberforce to Fisk, Howard, Tuskegee, Spelman, and Morehouse—training generations of teachers, doctors, lawyers, and civil rights leaders. Beginning with Alpha Phi Alpha at Cornell (1906) and Alpha Kappa Alpha at Howard (1908), the "Divine Nine" Black Greek Letter Organizations fostered scholarship, civic uplift, and lifelong organizing networks. Concurrently, historian Carter G. Woodson founded ASALH (1915) and launched Negro History Week (1926)—precursor to Black History Month—to dismantle racist textbooks and build African American Studies.',
        keyTerms: ['HBCUs (Fisk, Howard, Spelman)', 'Second Morrill Act (1890)', 'Divine Nine BGLOs', 'Carter G. Woodson & ASALH', 'Negro History Week (1926)'],
        examples: [
          'The Fisk Jubilee Singers toured globally in the 1870s, saving Fisk University financially while introducing spirituals to the world.',
          'Delta Sigma Theta\'s founders marched bravely in the 1913 Woman Suffrage Procession in Washington, D.C.',
          'Carter G. Woodson chose February for Negro History Week (1926) honoring Frederick Douglass\'s and Abraham Lincoln\'s birthdays.',
        ],
        nonExamples: [
          'Assuming all HBCUs were founded only after the Civil War—Cheyney (1837), Lincoln (1854), and Wilberforce (1856) began before 1861.',
          'Treating Black Greek Letter Organizations merely as social party clubs rather than serious public-service and civil rights engines.',
          'Thinking Black History Month originated spontaneously in the 1970s without Woodson\'s 1926 foundation.',
        ],
        misconception: 'Learners sometimes assume HBCUs taught only vocational trades; while Tuskegee emphasized industrial arts, Howard, Fisk, Spelman, and Morehouse delivered premier liberal arts, medical, and legal degrees.',
        dataRows: [
          ['Second Morrill Act (1890) & private HBCUs.', 'Expanded public land-grant HBCUs alongside liberal-arts hubs like Howard/Fisk.', 'That every HBCU followed identical single-track vocational curricula.'],
          ['Black Greek Letter Organizations (1906-1963).', 'Built nationwide civic service, scholarship funds, and civil rights mobilization.', 'That BGLOs served solely undergraduate campus recreation without community work.'],
          ['Carter G. Woodson launches Negro History Week (1926).', 'Equipped teachers with verified Black history curricula countering Dunning School myths.', 'That Woodson aimed to separate Black history from national American history.'],
        ],
        retrieval: [
          'Contrast pre-Civil War HBCUs, Reconstruction private HBCUs, and 1890 Morrill land-grant HBCUs.',
          'Explain how the Fisk Jubilee Singers transformed both HBCU survival and global appreciation of spirituals.',
          'Describe two civic or scholarly roles played by Black Greek Letter Organizations.',
          'Explain why Carter G. Woodson founded ASALH (1915) and Negro History Week (1926).',
        ],
        transfer: 'On Unit 3 continuity items, trace the direct line from Woodson\'s 1926 Negro History Week to 1968 Black Studies departments and modern Black History Month.',
        check: {
          prompt: 'Why did historian Carter G. Woodson establish Negro History Week in February 1926 through the Association for the Study of Negro Life and History?',
          choices: [
            'To counter textbook erasures with rigorous archival Black scholarship',
            'To discourage HBCUs from offering graduate degrees in science or law',
            'To replace Frederick Douglass\'s writings with Dunning School plantation myths',
            'To limit public study of Black achievements strictly to one brief week yearly',
          ],
          answerIndex: 0,
          rationale: 'Woodson sought to equip schools and communities with documented African and African American historical scholarship, hoping year-round study would eventually make a single week unnecessary.',
        },
      },
      {
        heading: 'New Negro Movement, Harlem Renaissance Arts, Photography, Poetry, and Performance',
        content: 'Sparked by urban migration and postwar pride, Alain Locke\'s 1925 anthology The New Negro heralded a cultural renaissance centered in Harlem yet spanning Chicago, Washington, and Paris. Photographers like James Van Der Zee crafted dignified middle-class studio portraits countering racial stereotypes; poets Langston Hughes, Countee Cullen, and Helene Johnson celebrated everyday Black speech while wrestling with ancestral ties to Africa ("Heritage"); Zora Neale Hurston gathered Southern Black folklore; and performers from Duke Ellington and Bessie Smith to Paul Robeson, Josephine Baker, and filmmaker Oscar Micheaux reshaped American music, theater, and independent cinema.',
        keyTerms: ['Alain Locke New Negro (1925)', 'James Van Der Zee photography', 'Envisioning Africa poetry', 'Blues, jazz & Florence Price', 'Oscar Micheaux race films'],
        examples: [
          'Langston Hughes\'s 1926 essay "The Negro Artist and the Racial Mountain" urged Black writers to embrace jazz, blues, and working-class beauty proudly.',
          'Countee Cullen\'s "Heritage" ("What is Africa to me?") explored poignant diasporic longing and distance from ancestral memory.',
          'James Van Der Zee\'s Harlem studio portraits documented proud weddings, UNIA parades, and everyday Black elegance.',
        ],
        nonExamples: [
          'Assuming Harlem Renaissance artists agreed on one single aesthetic formula—Hughes and Du Bois debated respectability vs. vernacular realism.',
          'Confining the New Negro Renaissance strictly to Manhattan while ignoring Chicago, Washington, D.C., and Paris.',
          'Overlooking independent Black filmmakers like Oscar Micheaux who challenged D.W. Griffith\'s racist Birth of a Nation.',
        ],
        misconception: 'Students often assume Harlem Renaissance writers spoke with one unified voice about Africa and class; lively internal debates divided "respectability" advocates from vernacular jazz-and-blues champions like Hughes and Hurston.',
        dataRows: [
          ['James Van Der Zee\'s Harlem studio portraits (1920s-30s).', 'Showcased Black bourgeois elegance, joy, and self-defined modernity.', 'That Van Der Zee photographed only rural sharecropping poverty.'],
          ['Langston Hughes vs. Countee Cullen on Africa and form.', 'Hughes embraced blues rhythm and pride; Cullen probed ancestral distance in classical meter.', 'That Harlem poets held identical nostalgic views of Africa.'],
          ['Oscar Micheaux\'s silent and sound race films (Within Our Gates).', 'Directly refuted Birth of a Nation by centering nuanced Black protagonists.', 'That Black directors had no presence in early twentieth-century U.S. cinema.'],
        ],
        retrieval: [
          'Explain how Alain Locke defined the "New Negro" in contrast to older minstrel stereotypes.',
          'Compare how Langston Hughes and Countee Cullen envisioned Africa in Harlem Renaissance poetry.',
          'Describe how James Van Der Zee\'s photography advanced social change during the 1920s.',
          'Identify two ways Black musicians or filmmakers (Ellington, Smith, Price, Micheaux) transformed modern arts.',
        ],
        transfer: 'On literary or visual source items from the 1920s, link vernacular pride, artistic autonomy, and diasporic imagination directly to New Negro cultural self-determination.',
        check: {
          prompt: 'In his landmark 1926 essay "The Negro Artist and the Racial Mountain," what creative stance did Langston Hughes urge young Black artists to adopt?',
          choices: [
            'Embracing jazz, blues, and working-class voices without apology',
            'Imitating European Victorian drawing-room styles to avoid racial themes',
            'Abandoning poetry and jazz completely to focus solely on industrial farming',
            'Submitting every Harlem manuscript to white patrons for ideological editing',
          ],
          answerIndex: 0,
          rationale: 'Hughes rejected pressure to whiten Black art for elite approval, championing blues rhythms, everyday Black voices, and fearless artistic authenticity.',
        },
      },
      {
        heading: 'The Great Migration, Afro-Caribbean Migration, and Garvey\'s UNIA',
        content: 'Between 1910 and 1970, over six million Black Southerners relocated to northern, midwestern, and western cities in the Great Migration—pushed by Jim Crow terror, disenfranchisement, and boll weevil agricultural collapse, and pulled by industrial war jobs, better schools, and railroad-distributed editions of the Chicago Defender. Simultaneously, tens of thousands of Afro-Caribbean immigrants arrived in New York and Florida, enriching Black political radicalism and cultural diversity—most visibly through Jamaican leader Marcus Garvey\'s Universal Negro Improvement Association (UNIA), the largest mass Pan-African movement in history, advocating Black economic independence, the Black Star Line, and pride under the red, black, and green flag.',
        keyTerms: ['Great Migration push/pull', 'Chicago Defender', 'Afro-Caribbean migration', 'Marcus Garvey & UNIA', 'Black Star Line & Pan-Africanism'],
        examples: [
          'Pullman porters discreetly smuggled the Chicago Defender across the South, sharing northern wage ads and train schedules.',
          'Afro-Caribbean intellectuals including Claude McKay, Arturo Schomburg, and Cyril Briggs transformed Harlem\'s cultural and political landscape.',
          'Garvey\'s UNIA enrolled millions globally across over 40 countries, inspiring later Pan-African and Black Power pride.',
        ],
        nonExamples: [
          'Assuming Great Migration newcomers escaped racial discrimination completely once crossing the Mason-Dixon Line.',
          'Viewing 1920s Black New York as culturally homogeneous without vibrant Afro-Caribbean immigration.',
          'Treating Marcus Garvey\'s UNIA solely as a literal plan to move every Black American instantly to Africa.',
        ],
        misconception: 'Students sometimes believe the Great Migration ended racism for Black migrants; northern cities imposed restrictive housing covenants, workplace segregation, and violent riots like Chicago 1919.',
        dataRows: [
          ['Pullman porters circulating the Chicago Defender.', 'Built an informal Black communication web fueling Great Migration routes.', 'That Southern Black migrants traveled blindly without news networks.'],
          ['Afro-Caribbean newcomers in 1920s Harlem (Schomburg, McKay).', 'Infused anti-colonial Pan-Africanism and archival scholarship into U.S. Black life.', 'That Black migration to New York came exclusively from the U.S. South.'],
          ['Marcus Garvey\'s UNIA & Black Star Line (1914-1920s).', 'Mobilized global working-class Black pride, businesses, and African liberation.', 'That Garvey\'s UNIA appealed only to a handful of wealthy professors.'],
        ],
        retrieval: [
          'Identify two push factors and two pull factors driving the Great Migration (1910-1970).',
          'Explain how Pullman porters and the Chicago Defender accelerated southern Black migration.',
          'Describe two cultural or political contributions of Afro-Caribbean migrants in early 1900s Harlem.',
          'Explain the core goals of Marcus Garvey\'s UNIA and why W.E.B. Du Bois clashed with Garvey.',
        ],
        transfer: 'On Unit 3 migration data prompts, examine both southern domestic migration AND Afro-Caribbean international migration reshaping northern Black political power.',
        check: {
          prompt: 'How did Black Pullman sleeping-car porters directly accelerate the Great Migration during the 1910s and 1920s?',
          choices: [
            'They distributed the Chicago Defender across southern towns along rail lines',
            'They financed federal housing grants eliminating northern neighborhood covenants',
            'They passed congressional tariffs ending boll weevil damage on cotton',
            'They operated ocean liners carrying migrants directly from Liberia to Chicago',
          ],
          answerIndex: 0,
          rationale: 'Working nationwide passenger rails, Pullman porters secretly circulated the Chicago Defender—spreading northern job openings, wage comparisons, and migration encouragement across the Jim Crow South.',
        },
      },
    ],
  },
  {
    unit: 4,
    summary: 'Unit 4 examines global anticolonial solidarity, World War II\'s Double V campaign, redlining, grassroots civil rights organizing, Black Power and Black Arts, Black feminism and intersectionality, musical innovation, STEM pioneers, and Afrofuturism.',
    objective: 'Evaluate how mid-twentieth-century freedom struggles, artistic movements, intersectional theories, and global diasporic networks reshaped Black politics, culture, and futures.',
    sections: [
      {
        heading: 'Negritude, Negrismo, Anticolonial Thought, Double V Campaign, and the G.I. Bill',
        content: 'Across the 1930s-1950s Atlantic world, Francophone writers Aime Cesaire, Leopold Sedar Senghor, and Suzanne Cesaire launched Negritude in Paris while Afro-Cuban and Afro-Puerto Rican artists (Nicolas Guillen, Wifredo Lam) forged Negrismo—both affirming African heritage against European colonialism and inspiring postwar African independence leaders like Kwame Nkrumah. Inside the United States during World War II, the Pittsburgh Courier\'s Double V Campaign demanded victory over fascism abroad AND Jim Crow at home, while A. Philip Randolph\'s 1941 March on Washington threat forced Executive Order 8802—yet local discriminatory administration of the 1944 G.I. Bill largely barred Black veterans from home loans and colleges.',
        keyTerms: ['Negritude & Negrismo', 'anticolonial Pan-Africanism', 'Double V Campaign (1942)', 'Executive Order 8802', 'G.I. Bill racial disparities'],
        examples: [
          'Aime Cesaire\'s Discourse on Colonialism linked European colonial brutality in Africa directly to the rise of fascism in Europe.',
          'The Tuskegee Airmen and 6888th Central Postal Directory Battalion shattered segregationist myths during World War II.',
          'Although the 1944 G.I. Bill was race-neutral on paper, local banks and southern registrars denied Black veterans home equity and admissions.',
        ],
        nonExamples: [
          'Assuming the 1944 G.I. Bill built white and Black suburban homeownership equally after WWII.',
          'Confining anticolonial Pan-Africanism strictly to English-speaking U.S. writers while ignoring Francophone Negritude and Caribbean Negrismo.',
          'Thinking WWII ended military segregation immediately—President Truman signed Executive Order 9981 in 1948.',
        ],
        misconception: 'Students often assume the G.I. Bill lifted Black and white WWII veterans equally into the middle class; local administration by white loan officers and segregated universities widened the racial wealth gap.',
        dataRows: [
          ['Negritude (Paris/Martinique/Senegal) & Negrismo (Cuba/PR).', 'Celebrated African rhythms and dignity to challenge European assimilationism.', 'That Pan-African cultural movements existed only inside Harlem.'],
          ['Double V Campaign (1942, Pittsburgh Courier).', 'Exposed hypocrisy of fighting Nazi racism abroad while upholding Jim Crow.', 'That Black newspapers postponed civil rights demands until after 1945.'],
          ['1944 G.I. Bill local administration.', 'Funded massive white suburban wealth while channeling Black vets away from loans.', 'That federal G.I. Bill text explicitly guaranteed equal local bank approvals.'],
        ],
        retrieval: [
          'Compare the linguistic regions and shared anticolonial aims of Negritude and Negrismo.',
          'Explain the two "V"s of the World War II Double V Campaign and name the newspaper that popularized it.',
          'Describe how A. Philip Randolph won Executive Order 8802 in 1941.',
          'Explain why a race-neutral 1944 G.I. Bill still widened the postwar racial wealth gap.',
        ],
        transfer: 'On Unit 4 policy-data prompts, look for the gap between race-neutral federal wording and discriminatory local implementation (G.I. Bill, FHA underwriting).',
        check: {
          prompt: 'Why did the race-neutral 1944 G.I. Bill widen rather than close the postwar racial wealth gap in the United States?',
          choices: [
            'Local banks and segregated schools denied Black veterans loans and seats',
            'Congress passed an explicit clause barring Black soldiers from all federal benefits',
            'Black WWII veterans refused federal tuition grants to protest military drafts',
            'The bill funded exclusively rural cotton farms in southern states',
          ],
          answerIndex: 0,
          rationale: 'Because G.I. Bill mortgages and college placements were administered locally under Jim Crow banks and segregated universities, most Black veterans were locked out of postwar home equity.',
        },
      },
      {
        heading: 'Redlining, Housing Discrimination, and Early Civil Rights Organizations',
        content: 'Beginning in the 1930s, federal HOLC maps drew red lines around predominantly Black neighborhoods as "hazardous," denying FHA-insured mortgages (redlining) and starving Black communities of generational home equity while subsidizing all-white suburbs. Confronting structural segregation, the "Big Four" civil rights organizations orchestrated complementary strategies: the NAACP (Thurgood Marshall, Charles Hamilton Houston) dismantled Plessy legally in Brown v. Board of Education (1954), SCLC mobilized churches and nonviolent direct action, CORE pioneered Freedom Rides, and SNCC empowered grassroots rural voting campaigns across the Deep South.',
        keyTerms: ['HOLC/FHA redlining', 'racial wealth gap', 'NAACP & Brown v. Board (1954)', 'SCLC, CORE, and SNCC', 'nonviolent direct action'],
        examples: [
          'HOLC "D-grade" red maps explicitly cited Black residency as grounds for denying low-interest federal home mortgages.',
          'Charles Hamilton Houston and Thurgood Marshall built decades of graduate-school precedents before winning Brown v. Board (1954).',
          'SNCC\'s 1964 Freedom Summer organized Mississippi Freedom Schools and voter registration despite lethal white backlash.',
        ],
        nonExamples: [
          'Treating redlining solely as private individual prejudice rather than federal HOLC/FHA lending policy.',
          'Assuming the NAACP, SCLC, CORE, and SNCC used identical organizational structures and tactics.',
          'Claiming Brown v. Board desegregated all southern public schools immediately in 1954.',
        ],
        misconception: 'Learners frequently think housing segregation resulted simply from personal choice; federal HOLC maps, FHA underwriting manuals, and restrictive covenants legally enforced residential segregation.',
        dataRows: [
          ['Federal HOLC redlining maps (1930s-1968).', 'Locked Black families out of federally backed equity, fueling lasting wealth gaps.', 'That federal housing agencies remained neutral observers of private lending.'],
          ['NAACP Legal Defense vs. SNCC Grassroots Organizing.', 'NAACP won courtroom precedents; SNCC built local youth-led rural voter power.', 'That one centralized organization directed every civil rights protest identically.'],
          ['Brown v. Board (1954) & Massive Resistance.', 'Overturned school "separate but equal," yet white resistance delayed enforcement.', 'That Brown ended public school segregation nationwide by autumn 1955.'],
        ],
        retrieval: [
          'Explain how federal HOLC maps and FHA lending rules created long-term racial wealth disparities.',
          'Distinguish the primary methods and constituencies of the NAACP, SCLC, CORE, and SNCC.',
          'Explain how Charles Hamilton Houston\'s legal roadmap culminated in Brown v. Board (1954).',
          'Describe the educational and voting mission of SNCC\'s 1964 Freedom Summer.',
        ],
        transfer: 'On map or economic data FRQs, connect 1930s HOLC redlining grades directly to modern disparities in property equity, school funding, and urban heat islands.',
        check: {
          prompt: 'How did 1930s federal Home Owners\' Loan Corporation (HOLC) maps structurally entrench twentieth-century housing inequality?',
          choices: [
            'Grading Black areas high-risk blocked federally backed property mortgages',
            'Mandating integrated apartment blocks forced white families out of suburban towns',
            'Providing zero-interest federal loans exclusively to rural sharecroppers',
            'Abolishing private real-estate deeds across northern industrial cities',
          ],
          answerIndex: 0,
          rationale: 'By grading Black neighborhoods "D" (redlined), federal agencies denied Black buyers FHA-backed mortgages, blocking generational wealth accumulation while subsidizing white suburbs.',
        },
      },
      {
        heading: 'Black Women\'s Grassroots Organizing, Faith, and Soundscapes of Civil Rights',
        content: 'Far beyond famous male podium speeches, Black women anchored the Civil Rights Movement\'s daily infrastructure: Ella Baker championed participatory "group-centered leadership" in founding SNCC; Fannie Lou Hamer electrified the 1964 Democratic National Convention with Mississippi Freedom Democratic Party testimony; Jo Ann Robinson and the Women\'s Political Council launched the Montgomery Bus Boycott; and Septima Clark\'s Citizenship Schools taught thousands to read and register to vote. Throughout marches and jail cells, Black churches and Freedom Songs—rooted in enslaved spirituals like "We Shall Overcome" and "Eyes on the Prize"—sustained morale, nonviolent discipline, and collective courage.',
        keyTerms: ['Ella Baker participatory leadership', 'Fannie Lou Hamer & MFDP', 'Septima Clark Citizenship Schools', 'Women\'s Political Council', 'Freedom Songs & Black church'],
        examples: [
          'Jo Ann Robinson and the Women\'s Political Council mimeographed over 50,000 leaflets overnight to launch the 1955 Montgomery Bus Boycott.',
          'Ella Baker urged young sit-in activists to form independent SNCC rather than becoming an SCLC youth auxiliary.',
          'Bernice Johnson Reagon and the SNCC Freedom Singers adapted sacred spirituals into unifying protest anthems.',
        ],
        nonExamples: [
          'Reducing Rosa Parks to a spontaneously tired seamstress while erasing her years as an NAACP investigator and Highlander trainee.',
          'Viewing Ella Baker\'s group-centered model as identical to charismatic top-down ministerial leadership.',
          'Treating civil rights songs as casual background entertainment rather than strategic organizing tools.',
        ],
        misconception: 'Students often learn Rosa Parks simply kept her seat out of spontaneous exhaustion; she was a veteran NAACP secretary trained at Highlander Folk School backed by Jo Ann Robinson\'s Women\'s Political Council.',
        dataRows: [
          ['Ella Baker\'s model ("Strong people don\'t need strong leaders").', 'Empowered local residents and youth to lead grassroots campaigns autonomously.', 'That civil rights organizing relied strictly on one charismatic national figure.'],
          ['Fannie Lou Hamer\'s 1964 MFDP testimony.', 'Exposed brutal Mississippi voter suppression on live national television.', 'That Black women held only passive clerical roles outside national politics.'],
          ['Freedom Songs adapted from sacred spirituals.', 'Sustained courage during arrests, unified crowds, and drew on Black church faith.', 'That protest songs discarded older African American spiritual traditions.'],
        ],
        retrieval: [
          'Contrast Ella Baker\'s "group-centered leadership" philosophy with SCLC\'s ministerial structure.',
          'Explain the historical significance of Fannie Lou Hamer\'s 1964 MFDP testimony.',
          'Describe how Septima Clark\'s Citizenship Schools linked adult literacy directly to voting power.',
          'Explain how Freedom Songs drew on enslaved spirituals to sustain civil rights organizing.',
        ],
        transfer: 'On Unit 4 argumentation essays about civil rights leadership, highlight grassroots Black women organizers (Baker, Hamer, Clark, Robinson, Parks) alongside national legislative wins.',
        check: {
          prompt: 'How did organizer Ella Baker\'s leadership philosophy shape the Student Nonviolent Coordinating Committee (SNCC) in 1960?',
          choices: [
            'She favored group-centered grassroots power over top-down hierarchy',
            'She merged student activists directly under SCLC\'s top ministerial board',
            'She discouraged local Mississippi farmers from speaking at national rallies',
            'She focused SNCC exclusively on Supreme Court appeals instead of voter drives',
          ],
          answerIndex: 0,
          rationale: 'Ella Baker advised student sit-in leaders to stay independent and cultivate participatory local leadership ("strong people don\'t need strong leaders"), shaping SNCC\'s democratic organizing ethos.',
        },
      },
      {
        heading: 'Black Power, Black Arts, the Black Panther Party, and Afrocentricity',
        content: 'By the mid-1960s, persistent northern poverty, urban police brutality, and slow desegregation spurred the Black Power Movement—rooted in Malcolm X\'s call for self-determination and global human rights and popularized by Stokely Carmichael (Kwame Ture) in 1966. In Oakland, Huey Newton and Bobby Seale founded the Black Panther Party (1966) with a Ten-Point Program pairing armed community self-defense with Free Breakfast for Children and free health clinics, led heavily by women like Elaine Brown and Kathleen Cleaver. Culturally, the Black Arts Movement (Amiri Baraka, Sonia Sanchez, Nikki Giovanni, AfriCOBRA) and "Black Is Beautiful" / Afrocentricity celebrated natural hair, African aesthetics, and Kwanzaa (1966).',
        keyTerms: ['Malcolm X human rights', 'Black Power (1966)', 'Black Panther Survival Programs', 'Black Arts Movement & AfriCOBRA', 'Black Is Beautiful & Kwanzaa'],
        examples: [
          'The Black Panther Party\'s Free Breakfast for Children fed tens of thousands of students daily, influencing federal school breakfast expansion.',
          'Chicago\'s AfriCOBRA artists painted radiant Kool-Aid colors and bold lettering celebrating Black pride for community walls.',
          'By 1970, Black women made up the majority of rank-and-file Black Panther Party members running clinics and schools.',
        ],
        nonExamples: [
          'Treating Black Power as the complete opposite of civil rights rather than an evolution addressing economic and urban justice.',
          'Describing the Black Panther Party solely through armed patrols while erasing its vital community survival programs.',
          'Viewing the Black Arts Movement as disconnected from political liberation struggles.',
        ],
        misconception: 'Learners frequently remember only Black Panther armed patrols; their Survival Programs—free breakfasts, sickle-cell testing, liberation schools, and clinics—formed the core of daily community organizing.',
        dataRows: [
          ['Black Panther Party Ten-Point Program & Survival Programs.', 'Combined anti-brutality patrols with free breakfasts, clinics, and schools.', 'That the Panthers engaged solely in armed confrontation without social aid.'],
          ['Black Arts Movement (Baraka, Sanchez, Giovanni, AfriCOBRA).', 'Served as the "aesthetic sister" of Black Power creating art by and for Black people.', 'That Black Arts writers sought validation primarily from white literary critics.'],
          ['"Black Is Beautiful," Afros, and Kwanzaa (1966).', 'Affirmed natural African beauty and Pan-African heritage against Eurocentric norms.', 'That Afrocentric pride rejected all connection to contemporary community life.'],
        ],
        retrieval: [
          'Explain how Malcolm X\'s late-life human-rights internationalism influenced Black Power activists.',
          'Describe three community "Survival Programs" operated by the Black Panther Party.',
          'Explain how the Black Arts Movement acted as the cultural counterpart to Black Power.',
          'Identify two ways the "Black Is Beautiful" movement transformed everyday aesthetics and holidays.',
        ],
        transfer: 'On Unit 4 visual or text prompts from 1966-1975, connect aesthetic pride (AfriCOBRA, natural hair, Black poetry) directly to political self-determination.',
        check: {
          prompt: 'Beyond monitoring police brutality, how did the Black Panther Party put its Ten-Point Program into everyday community practice?',
          choices: [
            'Running free children\'s breakfasts, health clinics, and youth schools',
            'Lobbying southern state legislatures to reinstate separate poll taxes',
            'Closing urban neighborhood centers to concentrate strictly on campus poetry',
            'Partnering with federal HOLC boards to redraw redlined mortgage zones',
          ],
          answerIndex: 0,
          rationale: 'The Black Panther Party\'s Survival Programs addressed immediate material needs—serving free breakfasts, screening for sickle-cell anemia, and running community clinics and schools.',
        },
      },
      {
        heading: 'Black Feminism, Womanism, Intersectionality, Representation, and Diversity',
        content: 'During the 1970s-1990s, Black women thinkers articulated frameworks addressing overlapping oppressions overlooked by both male-dominated Black nationalism and white-dominated feminism: the Combahee River Collective Statement (1977) introduced identity politics and interlocking oppression; Alice Walker coined "womanism" (1983) centering Black women\'s holistic cultural resilience; and legal scholar Kimberle Crenshaw coined "intersectionality" (1989) to analyze how race and gender compound legal discrimination. Meanwhile, the 1965 Voting Rights Act expanded Black political representation dramatically—from Shirley Chisholm and the Congressional Black Caucus to President Barack Obama—while post-1965 immigration broadened contemporary Black demographic, ideological, and religious diversity across the U.S.',
        keyTerms: ['Combahee River Collective (1977)', 'Alice Walker womanism', 'Kimberle Crenshaw intersectionality', 'Shirley Chisholm & CBC', 'contemporary Black diversity'],
        examples: [
          'Named for Harriet Tubman\'s 1863 raid, the Combahee River Collective argued freeing Black women would dismantle all interlocking oppressions.',
          'Kimberle Crenshaw\'s 1989 legal analysis showed how Black women workers fell through gaps when courts evaluated race and sex separately.',
          'Post-1965 African and Caribbean immigration increased foreign-born Black U.S. residents dramatically, enriching linguistic and religious diversity.',
        ],
        nonExamples: [
          'Treating Black Americans as a single political, socioeconomic, or religious monolith.',
          'Confusing intersectionality with ranking grievances rather than analyzing how overlapping systems compound disadvantage.',
          'Overlooking Shirley Chisholm\'s historic 1968 Congressional election and 1972 presidential campaign.',
        ],
        misconception: 'Students sometimes misunderstand intersectionality as merely listing personal labels; Kimberle Crenshaw developed it as a rigorous legal-analytical lens showing how race and gender systems interact structurally.',
        dataRows: [
          ['Combahee River Collective (1977) & Crenshaw (1989).', 'Analyzed interlocking racial, gender, and class barriers in law and organizing.', 'That Black feminism rejected solidarity with broader freedom struggles.'],
          ['Voting Rights Act (1965) -> CBC (1971) -> Obama (2008).', 'Multiplied Black elected mayors, legislators, and national leaders nationwide.', 'That Black political representation remained stagnant after 1965.'],
          ['Contemporary Black U.S. demographics (Pew/Census data).', 'Includes growing African/Caribbean immigrant shares, multiracial, and varied faiths.', 'That Black American communities share one identical geographic or religious profile.'],
        ],
        retrieval: [
          'Explain the core argument of the 1977 Combahee River Collective Statement and why it chose that name.',
          'Define Kimberle Crenshaw\'s legal concept of intersectionality and Alice Walker\'s concept of womanism.',
          'Describe how the 1965 Voting Rights Act transformed Black political representation.',
          'Identify two demographic or religious trends illustrating diversity within contemporary Black America.',
        ],
        transfer: 'On Unit 4 data and debate prompts, demonstrate how shared political cohesion coexists with rich regional, generational, immigrant, and ideological diversity.',
        check: {
          prompt: 'Why did legal scholar Kimberle Crenshaw introduce the analytical framework of "intersectionality" in 1989?',
          choices: [
            'To show how race and gender bias compound beyond single-axis law',
            'To argue civil rights courts should stop enforcing the 1965 Voting Rights Act',
            'To replace Alice Walker\'s literary essays with nineteenth-century slave codes',
            'To prove all Black voters hold identical economic and religious viewpoints',
          ],
          answerIndex: 0,
          rationale: 'Examining workplace discrimination rulings where Black women lost because courts checked race and sex separately, Crenshaw showed how intersecting structures produce distinct compounded harms.',
        },
      },
      {
        heading: 'Music from Spirituals to Hip-Hop, STEM Pioneers, Afrofuturism, and Global Diaspora',
        content: 'Across four centuries, Black musical innovation—spirituals, blues, ragtime, jazz, gospel, R&B, soul, funk, and hip-hop born in the 1973 South Bronx (DJ Kool Herc, Grandmaster Flash, MC Sha-Rock)—shaped global soundscapes through call-and-response, polyrhythm, and social testimony. Simultaneously, Black innovators transformed science, medicine, and technology (Charles Drew\'s blood plasma banks, Katherine Johnson\'s NASA orbital math, Patricia Bath\'s laser cataract surgery, Mae Jemison), while Afrofuturism—spanning Octavia Butler, Sun Ra, Wangechi Mutu, and contemporary cinema—blends African diaspora memory with speculative technology to envision liberated global Black futures.',
        keyTerms: ['spirituals to hip-hop continuum', '1973 Bronx hip-hop origins', 'Black STEM & medical pioneers', 'Afrofuturism (Octavia Butler)', '21st-century global diaspora'],
        examples: [
          'Call-and-response, syncopation, and lyrical testimony connect enslaved spirituals directly to blues, gospel, jazz, and Bronx hip-hop.',
          'Katherine Johnson calculated critical orbital trajectories for Project Mercury and Apollo 11 despite Jim Crow barriers at NASA.',
          'Octavia Butler\'s speculative novels (Kindred, Parable of the Sower) anchored literary Afrofuturism by fusing historical memory with future resilience.',
        ],
        nonExamples: [
          'Treating 1973 Bronx hip-hop as an isolated fad disconnected from Caribbean sound systems, jazz, funk, and oral griot traditions.',
          'Overlooking structural racial barriers faced by Black doctors, engineers, and scientists while crediting their breakthroughs.',
          'Assuming Afrofuturism erases African history—it consciously weaves ancestral memory directly into imagined futures.',
        ],
        misconception: 'Students often view Afrofuturism as purely futuristic sci-fi; its defining feature is uniting African ancestral aesthetics and diaspora history with speculative imagination and technology.',
        dataRows: [
          ['1973 South Bronx hip-hop (DJ Kool Herc, breakbeats, MCs).', 'Synthesized Jamaican sound-system toasting, funk breaks, and urban youth voice.', 'That hip-hop originated in corporate Hollywood studios in the 1990s.'],
          ['Black STEM pioneers (Drew, Johnson, Bath, Jemison).', 'Achieved world-changing medical and aerospace breakthroughs despite exclusion.', 'That Black contributions to U.S. culture were confined strictly to arts/sports.'],
          ['Afrofuturism (Sun Ra, Octavia Butler, contemporary art).', 'Reimagines Black agency across time by fusing ancestral roots with sci-fi vision.', 'That Afrofuturism abandons African heritage to focus solely on outer space.'],
        ],
        retrieval: [
          'Trace three musical features linking enslaved spirituals to blues, jazz, gospel, and hip-hop.',
          'Explain how Jamaican sound-system culture and 1970s Bronx urban conditions birthed hip-hop.',
          'Name three Black pioneers in science, medicine, or technology and describe each breakthrough.',
          'Define Afrofuturism and explain how Octavia Butler exemplifies its blend of past and future.',
        ],
        transfer: 'On Unit 4 synthesis essays, link musical continuities, STEM innovation, and Afrofuturist imagination to the enduring diaspora theme of creativity and resilience.',
        check: {
          prompt: 'How did 1970s South Bronx hip-hop demonstrate both diasporic exchange and continuity with earlier African American music?',
          choices: [
            'Jamaican sound systems fused with funk breaks and call-and-response',
            'Classical Viennese symphonies replaced rhythmic percussion across Bronx parks',
            'Record labels banned Caribbean DJs from using turntables at block parties',
            'Artists rejected spoken poetry in favor of silent instrumental ballads',
          ],
          answerIndex: 0,
          rationale: 'Jamaican-born DJ Kool Herc brought Caribbean sound-system culture to the 1973 Bronx, looping funk and soul percussion breaks beneath rhythmic MC wordplay rooted in oral traditions.',
        },
      },
    ],
  },
];

function buildApaasDiagrams(chapters) {
  const diagramSpecs = [
    // Unit 1 (2 diagrams -> sections 0 & 2)
    {
      unit: 1, sectionIdx: 0,
      title: 'African Climate Zones and Precolonial Trade Networks',
      caption: 'How Africa\'s ecological diversity powered complementary trans-Saharan and Indian Ocean trade empires.',
      nodes: [
        { id: 'n1', label: 'Ecological Diversity', detail: 'Mediterranean, Sahara salt mines, Sahel belt, savanna grainlands, and southern gold/kola forests.' },
        { id: 'n2', label: 'Trans-Saharan Caravans', detail: 'Camel caravans exchanged northern salt, horses, and manuscripts for West African gold.' },
        { id: 'n3', label: 'Sudanic & Coastal States', detail: 'Ghana, Mali, Songhai, Swahili ports (Kilwa), and Great Zimbabwe channeled trade wealth.' },
        { id: 'n4', label: 'Knowledge & Syncretism', detail: 'Timbuktu Sankore libraries, griot oral epics, and Afro-Islamic/Afro-Catholic courts flourished.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Regional surpluses drive exchange' },
        { from: 'n2', to: 'n3', label: 'Trade builds urban empires' },
        { from: 'n3', to: 'n4', label: 'Prosperity funds learning & arts' },
      ],
    },
    {
      unit: 1, sectionIdx: 4,
      title: 'Kongo Sovereignty, Kinship, and Early Atlantic Diplomacy',
      caption: 'How precolonial African political institutions engaged early Atlantic encounters on sovereign terms before escalating slaving.',
      nodes: [
        { id: 'n1', label: 'Matrilineal Kinship', detail: 'Akan, Bakongo, and Mbundu kinship structures empowered female rulers like Queen Idia and Njinga.' },
        { id: 'n2', label: 'Kongo Sovereign Diplomacy', detail: 'King Afonso I adopted Afro-Catholicism voluntarily and corresponded peer-to-peer with Lisbon.' },
        { id: 'n3', label: 'Escalating Slave Raiding', detail: 'Afonso I\'s 1526 protests condemned Portuguese merchants seizing freeborn Kongo citizens.' },
        { id: 'n4', label: 'Global Africans & Ladinos', detail: 'Multilingual Afro-Iberians (Juan Latino, Juan Garrido) bridged Europe, Africa, and early Americas.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Organized African statecraft' },
        { from: 'n2', to: 'n3', label: 'Trade strained by slaving' },
        { from: 'n3', to: 'n4', label: 'Shapes early Atlantic diaspora' },
      ],
    },
    // Unit 2 (2 diagrams -> sections 0 & 3)
    {
      unit: 2, sectionIdx: 0,
      title: 'Transatlantic and Domestic Slave Trade Systems',
      caption: 'Structural shift from Atlantic departure zones to the post-1808 Second Middle Passage inside the United States.',
      nodes: [
        { id: 'n1', label: 'African Departure Zones', detail: 'West Central Africa, Senegambia, and Bight of Biafra supplied specialized skills and cultures.' },
        { id: 'n2', label: 'Hemispheric Destinations', detail: 'Over 80% of 12.5M captives went to Brazil/Caribbean; <5% landed directly in North America.' },
        { id: 'n3', label: 'Hereditary Slave Law', detail: 'Virginia\'s 1662 partus sequitur ventrem law made maternal status perpetuate racialized bondage.' },
        { id: 'n4', label: 'Second Middle Passage', detail: 'After 1808, cotton expansion marched >1M Upper South enslaved people to Deep South auctions.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Forced oceanic crossings' },
        { from: 'n2', to: 'n3', label: 'Law codifies racial chattel' },
        { from: 'n3', to: 'n4', label: 'Domestic trade expands cotton' },
      ],
    },
    {
      unit: 2, sectionIdx: 3,
      title: 'Spectrum of Enslaved and Free Black Resistance',
      caption: 'Interconnected cultural, autonomous, legal, intellectual, and armed freedom strategies across the Atlantic world.',
      nodes: [
        { id: 'n1', label: 'Cultural & Everyday Agency', detail: 'Spirituals, ring shouts, Gullah Geechee, Dave Drake\'s poetry, and self-naming preserved dignity.' },
        { id: 'n2', label: 'Maroons & Armed Revolts', detail: 'Fort Mose, Stono (1739), Haiti (1791-1804), 1811 German Coast, and Great Dismal Swamp maroons.' },
        { id: 'n3', label: 'Print & Abolition Networks', detail: 'Freedom\'s Journal, David Walker, Maria Stewart, Harriet Jacobs, Douglass, Tubman, and Still.' },
        { id: 'n4', label: 'Civil War & Freedom Days', detail: 'Nearly 200,000 Black troops, Combahee Raid, and Juneteenth (June 19, 1865) secured emancipation.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Cultural solidarity fuels revolt' },
        { from: 'n2', to: 'n3', label: 'Organizing builds print & escape' },
        { from: 'n3', to: 'n4', label: 'Accelerates military emancipation' },
      ],
    },
    // Unit 3 (2 diagrams -> sections 0 & 4)
    {
      unit: 3, sectionIdx: 0,
      title: 'Reconstruction Gains, Jim Crow Rollback, and Institution Building',
      caption: 'Dialectical arc from constitutional citizenship through Jim Crow disenfranchisement to enduring Black institutions.',
      nodes: [
        { id: 'n1', label: 'Constitutional Breakthrough', detail: '13th, 14th, and 15th Amendments, family reunions, Freedmen\'s Bureau schools, and Black officeholders.' },
        { id: 'n2', label: 'Jim Crow & Terror Rollback', detail: '13th convict-leasing loophole, Compromise of 1877, Plessy (1896), poll taxes, and 1919 Red Summer.' },
        { id: 'n3', label: 'Uplift & Anti-Lynching', detail: 'Ida B. Wells data journalism, Du Bois double consciousness, Anna Julia Cooper, and NACW.' },
        { id: 'n4', label: 'HBCUs & History Education', detail: 'Howard, Fisk, Spelman, Divine Nine BGLOs, and Carter G. Woodson\'s 1926 Negro History Week.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Backlash erodes federal gains' },
        { from: 'n2', to: 'n3', label: 'Intellectual & civic resistance' },
        { from: 'n3', to: 'n4', label: 'Institutions anchor generations' },
      ],
    },
    {
      unit: 3, sectionIdx: 4,
      title: 'Great Migration, Harlem Renaissance, and Pan-Africanism',
      caption: 'How domestic and Caribbean migrations converged to ignite modern Black arts and global solidarity.',
      nodes: [
        { id: 'n1', label: 'Great Migration Networks', detail: 'Jim Crow push + industrial job pull + Pullman porters circulating the Chicago Defender.' },
        { id: 'n2', label: 'Afro-Caribbean Convergence', detail: 'Caribbean immigrants (McKay, Schomburg, Garvey) enriched Harlem with anticolonial perspectives.' },
        { id: 'n3', label: 'New Negro Arts Explosion', detail: 'Alain Locke, Van Der Zee portraits, Hughes/Cullen poetry, Ellington jazz, and Micheaux films.' },
        { id: 'n4', label: 'Mass Pan-Africanism', detail: 'Garvey\'s UNIA and Black Star Line mobilized millions worldwide around Black pride and autonomy.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Diaspora meets in urban hubs' },
        { from: 'n2', to: 'n3', label: 'Sparks modernist cultural boom' },
        { from: 'n3', to: 'n4', label: 'Expands global Black identity' },
      ],
    },
    // Unit 4 (2 diagrams -> sections 1 & 4)
    {
      unit: 4, sectionIdx: 1,
      title: 'Structural Barriers and Multi-Front Civil Rights Organizing',
      caption: 'How legal strategy, grassroots women\'s organizing, faith soundscapes, and Black Power confronted postwar inequality.',
      nodes: [
        { id: 'n1', label: 'Postwar Structural Barriers', detail: 'HOLC/FHA redlining, G.I. Bill loan exclusion, and segregated schooling widened wealth gaps.' },
        { id: 'n2', label: 'Legal & Direct-Action Fronts', detail: 'NAACP Brown (1954), SCLC churches, CORE Freedom Rides, and SNCC Freedom Summer.' },
        { id: 'n3', label: 'Grassroots Women & Faith', detail: 'Ella Baker, Fannie Lou Hamer, Septima Clark, Jo Ann Robinson, and Freedom Songs.' },
        { id: 'n4', label: 'Black Power & Survival', detail: 'Malcolm X, Black Panther breakfasts/clinics, Black Arts/AfriCOBRA, and Afrocentric pride.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Policy barriers spark campaigns' },
        { from: 'n2', to: 'n3', label: 'Grassroots networks sustain action' },
        { from: 'n3', to: 'n4', label: 'Deepens self-determination' },
      ],
    },
    {
      unit: 4, sectionIdx: 4,
      title: 'Intersectionality, Cultural Continuum, STEM, and Afrofuturism',
      caption: 'Contemporary analytical frameworks, global music/STEM breakthroughs, and speculative Black futures.',
      nodes: [
        { id: 'n1', label: 'Black Feminism & Theory', detail: 'Combahee River Collective (1977), Alice Walker womanism, and Crenshaw intersectionality (1989).' },
        { id: 'n2', label: 'Representation & Diversity', detail: '1965 VRA gains (Chisholm, CBC, Obama) alongside growing African/Caribbean immigrant diversity.' },
        { id: 'n3', label: 'Music & STEM Excellence', detail: 'Spirituals-to-1973-Bronx hip-hop continuum plus Drew, Katherine Johnson, Bath, and Jemison.' },
        { id: 'n4', label: 'Afrofuturism & 21st-C. Diaspora', detail: 'Octavia Butler and global Black creators weave ancestral memory into technological futures.' },
      ],
      edges: [
        { from: 'n1', to: 'n2', label: 'Broadens inclusive politics' },
        { from: 'n2', to: 'n3', label: 'Amplifies cultural & STEM impact' },
        { from: 'n3', to: 'n4', label: 'Imagines liberated Black futures' },
      ],
    },
  ];

  const diagrams = [];
  const diagramPlacements = [];
  diagramSpecs.forEach((spec, index) => {
    const chapter = chapters[spec.unit - 1];
    const diagramId = `ap-aas-diagram-${String(index + 1).padStart(2, '0')}`;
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
      id: `ap-aas-placement-${String(index + 1).padStart(2, '0')}`,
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

module.exports = { APAAS_CHAPTER_SPECS, buildApaasDiagrams };
